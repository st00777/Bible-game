// 凍結欄位護欄（內容版本管理 P0，2026-12-20；設計 docs/content-versioning-design.md）
// ─────────────────────────────────────────────────────────────
// 白話：日記只存玩家選的「字母」，畫面拿字母去「現在的」content.js 查文字。
// 所以已上線章的選項、回應、默想題目、經文活動一改，舊日記的意思就被改掉。
// 這支測試把 315 章（含還沒到日期的章：可能有人提前做了）的這些欄位算成指紋，跟快照比；有變就失敗。
// 不擋：金句、裝備 desc、導讀、場景、題目（q）、節號——這些不在日記裡，或背包存的是領取當時的副本。
// 新章（快照裡還沒有）不算失敗，只提醒上正式站前把它加進快照。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadContent } = require('../scripts/validate-content.js');
// 真護欄一律讀版本庫裡那一份快照。FREEZE_SNAPSHOT_FILE 只給下方例外通道的子行程用；
// 跑測試的環境裡就算有這個變數，這裡也不理它（先清掉再載入模組，並且只用 REAL_SNAPSHOT）。
delete process.env.FREEZE_SNAPSHOT_FILE;
const { keyOf, REAL_SNAPSHOT: SNAPSHOT } = require('../scripts/content-freeze.js');
const V = require('../tools/content-versioning/versioning.js');

const ROOT = path.join(__dirname, '..');
const { CHAPTERS } = loadContent(path.join(ROOT, 'content.js'));
const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'));

const HOW_TO = [
  '',
  '怎麼辦（擇一）：',
  '  A. 只是錯字／標點、意思完全沒變（勘誤）：',
  '       npm run freeze:snapshot -- --update 章節KEY[,章節KEY] --reason "勘誤：……（為什麼意思沒變）"',
  '     並在 PR 說明貼上舊→新原文、寫明理由，讓審查的人能對照。',
  '  B. 意思有變（換立場、改回應、換默想題目、改經文活動）：現在不能改。',
  '     要等版本管理上線（P1，須 James 另行同意）後，走「升 rev＋舊版封存」。',
  '  C. 不是故意的：把 content.js 這幾章改回原樣。',
  '  D. 這幾章還沒有任何一般玩家完成，而且 James 已經對這一批的具體範圍核准（例外）：',
  '       npm run freeze:snapshot -- --exception 章節KEY[,章節KEY] --approved "James YYYY-MM-DD" --checked "查詢時間與結果" --reason "……"',
  '     發布前要重查完成紀錄；已有一般玩家完成的章把內容還原，再跑 --exception-withdraw。',
].join('\n');

const PART_NAME = { choice: '選項／情境回應', refl: '默想題目（標題或引導）', interact: '經文活動（種類、題項或回饋文字）' };

test('快照檔格式與演算法正確', () => {
  assert.equal(snapshot.algorithm, V.ALGORITHM, '快照演算法與程式不同：整份快照要用 --init --force 重產（會失去基準，先問清楚）');
  assert.ok(snapshot.chapters && typeof snapshot.chapters === 'object');
  assert.ok(snapshot.items && typeof snapshot.items === 'object');
  assert.ok(Array.isArray(snapshot.log) && snapshot.log.length >= 1, '快照 log 不可為空');
  snapshot.log.forEach((e, i) => {
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(e.date), `log 第 ${i + 1} 筆缺日期`);
    assert.ok(typeof e.reason === 'string' && e.reason.trim().length >= 6, `log 第 ${i + 1} 筆沒寫理由`);
  });
});

test('已上線章的凍結欄位沒被改（改了會改變舊日記的意思）', (t) => {
  const r = V.compareToSnapshot(CHAPTERS, snapshot, keyOf);
  if (r.added.length) t.diagnostic(`快照還沒有的新章 ${r.added.length} 章（上正式站前跑 npm run freeze:snapshot -- --add-new）：${r.added.join(' ')}`);
  const lines = r.changed.map(c => `  · ${c.key}：${c.parts.map(p => PART_NAME[p]).join('、')}`);
  assert.equal(r.changed.length, 0,
    '\n這些章的「日記會顯示的文字」被改了。玩家日記只存選項字母，改了文字，玩家回頭看日記時，' +
    '會以為自己當年選的是新的那句——這會改變舊日記的意思，要先走版本管理：\n' + lines.join('\n') + '\n' + HOW_TO);
});

test('快照裡的章沒有從 content.js 消失（刪章或改 key）', () => {
  const r = V.compareToSnapshot(CHAPTERS, snapshot, keyOf);
  assert.equal(r.removed.length, 0,
    `\n這些章從 content.js 不見了：${r.removed.join(' ')}\n` +
    '玩家的完成紀錄、日記、背包都以章節 key 為鍵（不變量 V1／V2），刪章或改 key 會讓這些紀錄找不到內容。');
});

test('裝備名稱／圖示／部位沒變（背包識別；desc 經文勘誤不在此限）', () => {
  const r = V.compareToSnapshot(CHAPTERS, snapshot, keyOf);
  assert.equal(r.itemChanged.length, 0,
    `\n這些章的裝備名稱、圖示或部位變了：${r.itemChanged.join(' ')}\n` +
    '背包合併、圖鑑「已擁有」、穿戴都靠「章｜部位｜名稱｜圖示」認裝備（不變量 V11），改了會出現重複或穿戴失效。' +
    '這一項沒有勘誤通道：請改回原樣。只修 desc 經文錯字不會觸發這條。');
});

test('版本管理上線前，章節不准帶 rev', () => {
  const r = V.compareToSnapshot(CHAPTERS, snapshot, keyOf);
  assert.equal(r.revProblems.length, 0,
    `\n這些章帶了 rev：${r.revProblems.map(p => `${p.key}=${p.rev}`).join(' ')}\n` +
    '目前遊戲程式不認得 rev，日記仍會用新文字顯示舊紀錄。版本管理（P1）須 James 另行同意後才能啟用。');
});

// ── 護欄自己會不會誤擋／漏擋（假資料）──────────────────────────
const base = () => ({
  chapter: 'GEN99', verse: '起初神創造天地。', verseRef: '創 1:1', q: '題目', scene: '場景', guide: { intro: '導讀' },
  choices: [{ k: 'A', text: '甲' }, { k: 'B', text: '乙' }, { k: 'C', text: '丙' }, { k: 'D', text: '丁' }],
  responses: { A: '回甲', B: '回乙', C: '回丙', D: '回丁' },
  reflectionTitle: '默想標題', reflection: '默想引導',
  baseItem: { emoji: '📖', name: '書卷', desc: '「經文一」', slot: 'hand' },
  bonusItem: { emoji: '🌿', name: '枝子', desc: '「經文二」', slot: 'bg' },
});
const snapOf = chs => ({
  chapters: Object.fromEntries(chs.map(c => [String(c.chapter), Object.assign({ rev: 0 }, V.frozenParts(c))])),
  items: Object.fromEntries(chs.map(c => [String(c.chapter), V.itemIdentityFingerprint(c)])),
});
const cmp = (orig, mutate) => { const c = base(); Object.assign(c, orig || {}); const s = snapOf([c]); const m = JSON.parse(JSON.stringify(c)); mutate(m); return V.compareToSnapshot([m], s); };

test('護欄不擋：金句、裝備 desc、導讀、場景、題目、回顧章 ref、互動節號、頭尾空白', () => {
  const ia = { interact: { kind: 'match', prompt: 'p', hint: 'h', doneText: 'd', skipText: 's', pairs: [{ l: '左', r: '右', ref: '15:13' }] } };
  [
    m => { m.verse = '起初，神創造天地。'; m.verseRef = '創世記 1:1'; },
    m => { m.baseItem.desc = '「經文一（已勘誤）」'; m.bonusItem.desc = '「經文二（已勘誤）」'; },
    m => { m.guide.intro = '新導讀'; m.scene = '新場景'; m.q = '新題目'; m.sceneEmoji = '🌊'; },
    m => { m.choices[0].ref = 'GEN1'; },
    m => { m.responses.A = '  回甲 '; },
  ].forEach((f, i) => { const r = cmp(null, f); assert.equal(r.changed.length + r.itemChanged.length, 0, `第 ${i + 1} 種不該擋`); });
  const r = cmp(ia, m => { m.interact.pairs[0].ref = '15:13; 15:28'; m.interact.prompt = '新說明'; m.interact.hint = '新提示'; });
  assert.equal(r.changed.length, 0, '互動題節號／說明／提示不該擋');
});

test('護欄要擋：選項、回應、默想標題與引導、互動題項與回饋、裝備識別、全形空白', () => {
  const ia = { interact: { kind: 'order', prompt: 'p', doneText: 'd', skipText: 's', items: [{ id: 'a', text: '一', ref: '1:1' }, { id: 'b', text: '二', ref: '1:2' }] } };
  assert.deepEqual(cmp(null, m => { m.choices[1].text = '乙改'; }).changed[0].parts, ['choice']);
  assert.deepEqual(cmp(null, m => { m.choices = [m.choices[1], m.choices[0], m.choices[2], m.choices[3]]; m.choices[0].k = 'A'; m.choices[1].k = 'B'; }).changed[0].parts, ['choice'], '字母對調');
  assert.deepEqual(cmp(null, m => { m.responses.D = '回丁改'; }).changed[0].parts, ['choice']);
  assert.deepEqual(cmp(null, m => { m.reflectionTitle = '新標題'; }).changed[0].parts, ['refl']);
  assert.deepEqual(cmp(null, m => { m.reflection = '新引導'; }).changed[0].parts, ['refl']);
  assert.deepEqual(cmp(ia, m => { m.interact.items.reverse(); }).changed[0].parts, ['interact'], '排序題順序');
  assert.deepEqual(cmp(ia, m => { m.interact.doneText = 'd2'; }).changed[0].parts, ['interact'], '重看時顯示的「當時的回饋」');
  assert.deepEqual(cmp(ia, m => { m.interact.kind = 'match'; }).changed[0].parts, ['interact']);
  assert.deepEqual(cmp(null, m => { m.responses.A = '回　甲'; }).changed[0].parts, ['choice'], '全形空白看得見，要擋');
  assert.deepEqual(cmp(null, m => { m.baseItem.name = '新名'; }).itemChanged, ['GEN99']);
  assert.deepEqual(cmp(null, m => { m.bonusItem.slot = 'hat'; }).itemChanged, ['GEN99']);
});

test('新章不算失敗；刪章算；未上線前帶 rev 算', () => {
  const a = base(); const b = Object.assign(base(), { chapter: 'GEN100' });
  const r1 = V.compareToSnapshot([a, b], snapOf([a]));
  assert.deepEqual(r1.added, ['GEN100']); assert.equal(r1.changed.length, 0);
  assert.deepEqual(V.compareToSnapshot([], snapOf([a])).removed, ['GEN99']);
  assert.equal(V.compareToSnapshot([Object.assign(base(), { rev: 1 })], snapOf([a])).revProblems.length, 1);
});

// ── 例外通道（2026-12-25）：還沒有一般玩家完成的章，James 逐批核准後才能改凍結欄位 ──
// 全部在作業系統暫存資料夾裡用假內容、假快照跑，不碰真的 content.js 與快照檔。
const os = require('os');
const { spawnSync } = require('child_process');

function exceptionFixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'freeze-exc-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const orig = fs.readFileSync(path.join(ROOT, 'content.js'), 'utf8');
  const at = orig.indexOf("chapter:'NUM36'");
  const r = orig.indexOf("reflection:'", at);
  assert.ok(at > 0 && r > at, '找得到 NUM36 的默想引導');
  const cut = r + "reflection:'".length;
  const changed = orig.slice(0, cut) + '測試用改動。' + orig.slice(cut);
  const file = n => path.join(dir, n);
  fs.writeFileSync(file('content.js'), changed);
  fs.copyFileSync(path.join(ROOT, 'schedule.js'), file('schedule.js'));
  // 真快照裡 NUM36 自 2026-12-25 起有一筆還沒撤回的例外；樣本要從「沒有例外紀錄」開始，所以假快照只留建立基準那一筆 log
  const { log, ...base } = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'));
  fs.writeFileSync(file('snap.json'), JSON.stringify({ ...base, log: log.slice(0, 1) }));
  const run = (...args) => spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'content-freeze.js'), '--content', file('content.js'), ...args],
    { encoding: 'utf8', env: { ...process.env, FREEZE_SNAPSHOT_FILE: file('snap.json') } });
  const snap = () => JSON.parse(fs.readFileSync(file('snap.json'), 'utf8'));
  const restore = () => fs.writeFileSync(file('content.js'), orig);
  const again = () => fs.writeFileSync(file('content.js'), orig.slice(0, cut) + '測試用第二次改動。' + orig.slice(cut));
  return { run, snap, restore, again, before: snapshot.chapters.NUM36 };
}
const OK_ARGS = ['--approved', 'James 2026-12-25（測試）', '--checked', '2026-12-25 14:10 一般玩家 0 人', '--reason', '測試用：例外通道'];

test('例外通道：缺核准人、缺完成紀錄查詢、缺理由都拒絕，快照不動', (t) => {
  const f = exceptionFixture(t);
  const raw = JSON.stringify(f.snap());
  for (const args of [
    ['--exception', 'NUM36', '--checked', '2026-12-25 一般玩家 0 人', '--reason', '測試用：例外通道'],
    ['--exception', 'NUM36', '--approved', '主編 2026-12-25', '--checked', '2026-12-25 一般玩家 0 人', '--reason', '測試用：例外通道'],
    ['--exception', 'NUM36', '--approved', 'James 2026-12-25', '--reason', '測試用：例外通道'],
    ['--exception', 'NUM36', '--approved', 'James 2026-12-25', '--checked', '2026-12-25 一般玩家 0 人'],
    ['--exception', '--approved', 'James 2026-12-25', '--checked', '2026-12-25 一般玩家 0 人', '--reason', '測試用：例外通道'],
  ]) {
    const r = f.run(...args);
    assert.equal(r.status, 1, args.join(' '));
    assert.equal(JSON.stringify(f.snap()), raw);
  }
});

test('例外通道：指名的章沒有真的改就拒絕；改了才記，紀錄寫明是例外、誰核准、查到什麼、改之前的指紋', (t) => {
  const f = exceptionFixture(t);
  assert.equal(f.run('--check').status, 1, '假內容改了 NUM36，護欄要先是紅的');
  assert.equal(f.run('--exception', 'NUM36,NUM35', ...OK_ARGS).status, 1, 'NUM35 沒改，不能順便帶進例外');
  assert.deepEqual(f.snap().chapters.NUM36, f.before);
  const r = f.run('--exception', 'NUM36', ...OK_ARGS);
  assert.equal(r.status, 0, r.stderr);
  const s = f.snap(); const e = s.log[s.log.length - 1];
  assert.equal(e.op, 'exception');
  assert.match(e.kind, /例外/);
  assert.doesNotMatch(e.kind, /勘誤/);
  assert.match(e.approved, /^James 2026-12-25/);
  assert.match(e.checked, /一般玩家 0 人/);
  assert.deepEqual(e.chapters, ['NUM36(refl)']);
  assert.deepEqual(e.prev.NUM36, { choice: f.before.choice, refl: f.before.refl, interact: f.before.interact });
  assert.notEqual(s.chapters.NUM36.refl, f.before.refl);
  assert.equal(f.run('--check').status, 0, '記下例外後護欄通過');
});

test('撤回例外：內容沒還原就拒絕；還原後指紋回到原樣；沒有例外紀錄的章不能撤回', (t) => {
  const f = exceptionFixture(t);
  assert.equal(f.run('--exception-withdraw', 'NUM36', '--reason', '測試用：沒有例外紀錄').status, 1);
  assert.equal(f.run('--exception', 'NUM36', ...OK_ARGS).status, 0);
  assert.equal(f.run('--exception-withdraw', 'NUM36', '--reason', '測試用：內容還沒還原').status, 1);
  f.restore();
  const r = f.run('--exception-withdraw', 'NUM36', '--reason', '測試用：已有一般玩家完成，還原');
  assert.equal(r.status, 0, r.stderr);
  const s = f.snap();
  assert.deepEqual(s.chapters.NUM36, f.before);
  assert.equal(s.log[s.log.length - 1].op, 'exception-withdraw');
  assert.equal(f.run('--check').status, 0);
  assert.equal(f.run('--exception-withdraw', 'NUM36', '--reason', '測試用：不能撤回兩次').status, 1);
});

test('真護欄讀的是版本庫裡的快照，不受測試用環境變數影響', () => {
  assert.equal(SNAPSHOT, path.join(ROOT, 'tools', 'content-versioning', 'frozen-snapshot.json'));
  assert.equal(process.env.FREEZE_SNAPSHOT_FILE, undefined);
});

test('同一章連續記兩次例外：第二筆沿用原稿指紋，撤回時回到原稿', (t) => {
  const f = exceptionFixture(t);
  assert.equal(f.run('--exception', 'NUM36', ...OK_ARGS).status, 0);
  f.again();
  const r = f.run('--exception', 'NUM36', ...OK_ARGS);
  assert.equal(r.status, 0, r.stderr);
  const s = f.snap();
  assert.deepEqual(s.log[s.log.length - 1].prev.NUM36, { choice: f.before.choice, refl: f.before.refl, interact: f.before.interact });
  f.restore();
  assert.equal(f.run('--exception-withdraw', 'NUM36', '--reason', '測試用：還原成原稿').status, 0);
  assert.deepEqual(f.snap().chapters.NUM36, f.before);
});

test('例外通道：旗標後面直接接另一個旗標，算沒填', (t) => {
  const f = exceptionFixture(t);
  const r = f.run('--exception', 'NUM36', '--approved', 'James 2026-12-25', '--checked', '2026-12-25 一般玩家 0 人', '--reason', '--approved');
  assert.equal(r.status, 1);
  assert.deepEqual(f.snap().chapters.NUM36, f.before);
});

test('測試用的快照位置只收暫存資料夾：指到版本庫裡一律拒絕（只用 --check，本來就不會寫檔）', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'content-freeze.js'), '--check'],
    { encoding: 'utf8', env: { ...process.env, FREEZE_SNAPSHOT_FILE: path.join(ROOT, 'test', '不存在的快照.json') } });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /只能指到暫存資料夾/);
});
