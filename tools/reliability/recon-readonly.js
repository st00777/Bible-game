// 用法：node tools/reliability/recon-readonly.js [--since YYYY-MM-DD] [--compare 快照.json]
//   （需 scripts/ 數據腳本同一份唯讀憑證）。上線前後各跑一次比對。
//   --since：另數「這天（含）之後新增」的章節紀錄筆數、默想筆數與涉及人數（只數，不列人）；預設 2026-12-19（R1–R4 上線日）。
//   --compare：與上一次的輸出（JSON）比，印出各總數的增減。2026-12-20 James：12/26 對帳要另列實際新增紀錄數量及驗證限制。
// 唯讀對帳：只用 runQuery＋select 投影取「日期／布林／數字」欄位，不取默想文字欄位。不寫任何東西。輸出只有彙總數字。
const S = require('../../scripts/_shared.js');
const BASE = S.FIRESTORE_BASE.replace(/\/documents$/, '/documents');
async function groupQuery(t, collectionId, fields) {
  const out = []; let startAfter = null;
  for (;;) {
    const sq = { from: [{ collectionId, allDescendants: true }], select: { fields: fields.map(f => ({ fieldPath: f })) }, orderBy: [{ field: { fieldPath: '__name__' } }], limit: 500 };
    if (startAfter) sq.startAt = { values: [{ referenceValue: startAfter }], before: false };
    const r = await fetch(`${BASE}:runQuery`, { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery: sq }) });
    const j = await r.json();
    if (!Array.isArray(j)) throw new Error(JSON.stringify(j).slice(0, 300));
    const docs = j.filter(x => x.document).map(x => x.document);
    out.push(...docs);
    if (docs.length < 500) break;
    startAfter = docs[docs.length - 1].name;
  }
  return out;
}
const argOf = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const SINCE = argOf('--since') || '2026-12-19';
const COMPARE = argOf('--compare');
const tsDay = v => (v?.stringValue || v?.timestampValue || '').slice(0, 10);   // 章節 date 是 YYYY-MM-DD 字串；默想 submittedAt 是時間戳（UTC，取日期部分，跨午夜可能差一天）
const uidOf = name => name.split('/documents/users/')[1].split('/')[0];
(async () => {
  const t = await S.getAccessToken();
  const users = await S.fetchAllUsers(t);
  const chapters = await groupQuery(t, 'chapters', ['date', 'hasReflection']);
  const refls = await groupQuery(t, 'reflections', ['submittedAt']);
  const stats = await groupQuery(t, 'stats', ['totalDays', 'reflectionCount']);
  const profiles = await groupQuery(t, 'profile', ['totalDays']);
  // 主文件 completed：只取 completed 的 key 數（用 select 取 completed map，map 的值是日期字串，不含默想）
  const mains = await (async () => { const r = []; for (const u of users) { const x = await fetch(`${BASE}/users/${u.localId}?mask.fieldPaths=completed&mask.fieldPaths=setup`, { headers: { Authorization: 'Bearer ' + t } }).then(r => r.json()); r.push({ uid: u.localId, completed: Object.keys(((x.fields || {}).completed || {}).mapValue?.fields || {}).length, exists: !!x.fields }); } return r; })();
  const per = {};
  const g = uid => (per[uid] = per[uid] || { ch: 0, chRefl: 0, refl: 0, reflChapters: new Set(), chKeys: new Set() });
  chapters.filter(d => /\/users\/[^/]+\/chapters\/[^/]+$/.test(d.name)).forEach(d => { const p = g(uidOf(d.name)); p.ch++; p.chKeys.add(d.name.split('/').pop()); if (d.fields?.hasReflection?.booleanValue) p.chRefl++; });
  refls.forEach(d => { const p = g(uidOf(d.name)); p.refl++; p.reflChapters.add(d.name.split('/chapters/')[1].split('/')[0]); });
  stats.filter(d => d.name.endsWith('/stats/data')).forEach(d => { const p = g(uidOf(d.name)); p.statDays = +(d.fields?.totalDays?.integerValue ?? d.fields?.totalDays?.doubleValue ?? NaN); p.statRefl = +(d.fields?.reflectionCount?.integerValue ?? 0); });
  profiles.filter(d => d.name.endsWith('/profile/data')).forEach(d => { const p = g(uidOf(d.name)); p.profDays = +(d.fields?.totalDays?.integerValue ?? NaN); });
  mains.forEach(m => { const p = g(m.uid); p.completed = m.completed; });
  const rows = Object.values(per).filter(p => p.ch || p.statDays || p.completed || p.refl);
  const c = { players: rows.length };
  const inc = (k) => c[k] = (c[k] || 0) + 1;
  rows.forEach(p => {
    const sd = isNaN(p.statDays) || p.statDays === undefined ? null : p.statDays;
    if (sd === null) inc('no_stats_doc'); else if (sd > p.ch) inc('stats_gt_chapters'); else if (sd < p.ch) inc('stats_lt_chapters'); else inc('stats_eq_chapters');
    if ((p.completed || 0) > p.ch) inc('completed_gt_chapterDocs'); else if ((p.completed || 0) < p.ch) inc('completed_lt_chapterDocs'); else inc('completed_eq_chapterDocs');
    const orphanRefl = [...p.reflChapters].filter(k => !p.chKeys.has(k)).length; if (orphanRefl) { inc('has_reflection_without_chapterDoc'); c.orphan_refl_chapters = (c.orphan_refl_chapters || 0) + orphanRefl; }
    if (p.refl > p.chRefl) inc('reflDocs_gt_chapterHasReflection');
    if (p.statRefl !== undefined && p.statRefl !== p.chRefl) inc('statRefl_ne_chapterHasReflection');
    if (!isNaN(p.profDays) && sd !== null && p.profDays !== sd) inc('profileDays_ne_statsDays');
  });
  // 差距大小分布（stats − chapters）
  const diffs = rows.filter(p => p.statDays !== undefined && !isNaN(p.statDays)).map(p => p.statDays - p.ch);
  c.diff_hist = diffs.reduce((h, d) => { const b = d === 0 ? '0' : d > 0 ? (d <= 2 ? '+1~2' : '+3以上') : (d >= -2 ? '-1~-2' : '-3以下'); h[b] = (h[b] || 0) + 1; return h; }, {});
  const cd = rows.map(p => (p.completed || 0) - p.ch);
  c.completed_minus_chapterDocs_hist = cd.reduce((h, d) => { const b = d === 0 ? '0' : d > 0 ? (d <= 2 ? '+1~2' : '+3以上') : (d >= -2 ? '-1~-2' : '-3以下'); h[b] = (h[b] || 0) + 1; return h; }, {});
  c.totals = { chapterDocs: rows.reduce((a, p) => a + p.ch, 0), completedKeys: rows.reduce((a, p) => a + (p.completed || 0), 0), statsDays: rows.reduce((a, p) => a + (isNaN(p.statDays) || p.statDays === undefined ? 0 : p.statDays), 0), reflDocs: rows.reduce((a, p) => a + p.refl, 0), chaptersWithReflFlag: rows.reduce((a, p) => a + p.chRefl, 0) };
  // 上線後新增（只數筆數與人數，不列人、不讀內容）
  const newCh = chapters.filter(d => /\/users\/[^/]+\/chapters\/[^/]+$/.test(d.name) && tsDay(d.fields?.date) >= SINCE);
  const newRefl = refls.filter(d => tsDay(d.fields?.submittedAt) >= SINCE);
  c.since = { from: SINCE, chapterDocs: newCh.length, chapterPlayers: new Set(newCh.map(d => uidOf(d.name))).size, reflDocs: newRefl.length, reflPlayers: new Set(newRefl.map(d => uidOf(d.name))).size };
  console.log(JSON.stringify(c, null, 1));
  if (COMPARE) {
    const prev = JSON.parse(require('fs').readFileSync(COMPARE, 'utf8'));
    const d = (a, b) => (a ?? 0) - (b ?? 0);
    const sign = n => (n > 0 ? '+' : '') + n;
    console.log(`\n與 ${COMPARE} 比較：`);
    console.log(`  玩家 ${sign(d(c.players, prev.players))}　統計天數＝章節紀錄的人 ${sign(d(c.stats_eq_chapters, prev.stats_eq_chapters))}（退回判準：不一致的人數比快照多 ≥1）`);
    for (const k of Object.keys(c.totals)) console.log(`  ${k} ${sign(d(c.totals[k], prev.totals?.[k]))}`);
    const bad = (c.players - (c.stats_eq_chapters || 0)) - ((prev.players ?? 0) - (prev.stats_eq_chapters ?? 0));
    console.log(`  統計天數≠章節紀錄的人數變化 ${sign(bad)} → ${bad >= 1 ? '⚠ 觸發退回判準，先問 James' : '未觸發'}`);
  }
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
