#!/usr/bin/env node
// 第六階段合成玩家範例（配合 docs/integration/phase6-data-contract.md）
// 全部是虛構資料：沒有任何真實玩家的紀錄。完成、計分、稱號、識別碼都呼叫正式 core.js 算出來，不手寫。
// 用法：node docs/integration/phase6-examples/build.js          重產 players.json
//       node docs/integration/phase6-examples/build.js --check  只核對，不寫檔（內容或規則改了會列出差異）
// 不列入 npm test：content.js 每週更新，這份範例不該擋內容發布。
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..', '..');
const OUT = path.join(__dirname, 'players.json');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const w = { console: { log() {}, warn() {}, error() {} } };
w.globalThis = w; w.self = w;
vm.createContext(w);
vm.runInContext(read('schedule.js'), w);
vm.runInContext(read('content.js') + ';Object.assign(globalThis,{CHAPTERS,BOOKS,CHARACTERS});', w);
vm.runInContext(read('core.js'), w);
// 性別初始裝備寫在 app.js（不能在 Node 直接載入），從原始碼取出同一份
vm.runInContext('globalThis.GENDER_ITEMS=' + read('app.js').match(/const GENDER_ITEMS = (\{[\s\S]*?\n\});/)[1], w);

// 建角色：照 app.js finishSetup()／giveGenderItems()
function newPlayer(name, gender) {
  const s = { setup: true, name, gender, level: 1, xp: 10, streak: 0, hat: '', body: { m: '🧔', f: '👩', n: '🧑' }[gender], item: '', bg: '🌿', title: '',
    items: [], completed: {}, rewardClaimed: {}, rewardClaimedMigrated: true };
  const seen = new Set();
  w.GENDER_ITEMS[gender].forEach(i => { if (!seen.has(i.emoji)) { s.items.push({ ...i, chapter: 'starter' }); seen.add(i.emoji); } });
  return s;
}
const booksDone = s => w.BOOKS.filter(b => w.bookProgress(b, s.completed).complete).length;
// 完成一章：照 app.js finalizeCompletion() 的套用順序（read＝有領閱讀勳章）
function finish(s, ch, date, { reflect = false, read: hasRead = false } = {}) {
  const data = w.getChapter(ch); ch = data.chapter;
  if (hasRead) Object.assign(s, w.applyXp(s.xp, s.level, 15));
  const before = booksDone(s), sd = w.findScheduleDate(ch);
  const r = w.computeCompletion({ data, chapter: ch, hasBonus: reflect, gender: s.gender, xp: s.xp, level: s.level, completed: s.completed,
    dayChapters: sd ? w.getScheduleChapters(sd) : [], today: date });
  s.items.push(r.newItem); if (r.bonusItem) s.items.push(r.bonusItem);
  s.xp = r.xp; s.level = r.level; s.streak += r.streakInc; s.completed[r.completedKey] = date;
  const t = w.titlesUnlockedBetween(before, booksDone(s)); t.forEach(x => s.items.push(x));
  if (t.length) s.title = t[t.length - 1].name;
  s.rewardClaimed[r.completedKey] = true;
}
// 旅程順序：完成日 → 同日照排程順序（不能靠 completed 的鍵順序）
function journey(completed) {
  const order = {}; let n = 0;
  Object.keys(w.SCHEDULE).sort().forEach(d => w.SCHEDULE[d].forEach(c => { order[w.chapterKey(c)] = n++; }));
  return Object.keys(completed).sort((a, b) => completed[a].localeCompare(completed[b]) || (order[a] ?? 1e9) - (order[b] ?? 1e9));
}
// 目前穿戴反查背包：正式版只存圖示（稱號存名稱），所以可能對到不只一件
function wornCandidates(s) {
  const worn = { hat: s.hat, body: s.body, hand: s.item, bg: s.bg, title: s.title }, out = {};
  Object.keys(worn).forEach(k => {
    if (!worn[k]) return;
    out[k] = { 存的值: worn[k], 背包裡對得上的: s.items.filter(i => i.slot === k && (k === 'title' ? i.name : i.emoji) === worn[k]).map(w.itemIdentity) };
  });
  return out;
}
function derive(s) {
  const days = w.totalDevotionDays(s.completed), n = booksDone(s);
  const isCurrent = i => { const c = w.getChapter(i.chapter); return !!c && ['baseItem', 'bonusItem'].some(k => { const d = w.resolveItem(c[k], s.gender); return d && d.slot === i.slot && d.name === i.name && d.emoji === i.emoji; }); };
  return { 累積天數: days, 完成章數: Object.keys(s.completed).length, 首頁衣櫃鈕: Math.max(days, s.streak || 0) >= 3, 完走卷數: n,
    應有稱號: w.titlesForBooks(n).map(t => t.name), 旅程順序: journey(s.completed), 裝備識別碼: s.items.map(w.itemIdentity), 穿戴反查: wornCandidates(s),
    內容檔已查無的舊裝備: s.items.filter(i => w.getChapter(i.chapter) && !isCurrent(i)).map(w.itemIdentity) };
}
const row = (說明, 身分, state, 其他) => ({ 說明, 身分, state, 推導結果: derive(state), ...(其他 || {}) });

// 雲端資料：每章照 planChapterWrite() 建立，統計由各章累加；讀回時多一個 completedAt
function cloud(list) {
  const chapters = {}, stats = {};
  list.forEach(e => {
    const statsInc = { totalDays: 1, ...(e.hasReflection && { reflectionCount: 1 }), ...(e.hasRead && { readCount: 1 }), ...(e.timeOfDay === 'morning' && { morningCount: 1 }) };
    const p = w.planChapterWrite(null, { opId: '合成', ...e, statsInc });
    chapters[e.key] = { ...p.chapterData, completedAt: '（伺服器時間戳記）' };
    Object.keys(p.statsInc).forEach(k => { stats[k] = (stats[k] || 0) + p.statsInc[k]; });
  });
  return { 'chapters（讀回）': chapters, 'stats/data': stats };
}

const P = {};
P.A_剛建角色 = row('弟兄，還沒完成任何一章。初始裝備只進背包、沒有穿上；body 是臉孔圖示，不是裝備', '訪客或登入皆同', newPlayer('合成甲', 'm'));
{ const s = newPlayer('合成乙', 'f'); finish(s, 'NUM19', '2026-12-31'); P.B_第一天 = row('完成一章、沒寫默想：只有基本裝備，仍未滿 3 天', '登入', s); }
{ const s = newPlayer('合成丙', 'n');
  finish(s, 'NUM18', '2026-12-30', { reflect: true, read: true }); finish(s, 'NUM19', '2026-12-31', { reflect: true });
  finish(s, 'NUM20', '2027-01-01', { reflect: true, read: true }); finish(s, 'NUM21', '2027-01-01');
  const refl = { hasReflection: true, reflectionText: '（合成範例文字，非玩家默想）', aiResponse: '（合成範例）', aiIsFallback: true }, at = { timeOfDay: 'morning', choiceSelected: 'B' };
  P.C_合併日 = row('同一天完成兩章：章數 +2、累積天數 +1，兩章裝備各自入袋', '登入', s, { 雲端: { ...cloud([
    { key: 'NUM18', date: '2026-12-30', ...at, ...refl, hasRead: true }, { key: 'NUM19', date: '2026-12-31', ...at, ...refl, hasRead: false },
    { key: 'NUM20', date: '2027-01-01', ...at, ...refl, hasRead: true }, { key: 'NUM21', date: '2027-01-01', ...at, hasReflection: false, hasRead: false }]),
    'achievements/data': { unlockedAt: { first_step: '2026-12-30T00:30:00.000Z', first_read: '2026-12-30T00:30:00.000Z', first_reflection: '2026-12-30T00:30:00.000Z', streak_3: '2027-01-01T00:30:00.000Z' }, progress: {} } } }); }
{ const s = newPlayer('合成丁', 'n');
  finish(s, 'PHM1', '2026-07-01'); P.D_完走一卷 = row('腓利門書只有一章：完成即完走，稱號入袋並自動掛上', '登入', s); }
{ const s = newPlayer('合成戊', 'n'); delete s.title; s.streak = 5;
  s.completed = { ROM2: '2026-04-19', ACT26: '2026-04-16', ROM11: '2026-04-28' };   // 刻意打亂鍵順序
  const now = (ch, k) => { const c = w.getChapter(ch); return { ...w.resolveItem(c[k], 'n'), chapter: c.chapter }; };
  const crown = ch => ['baseItem', 'bonusItem'].map(k => now(ch, k)).find(i => i.slot === 'hat' && i.emoji === '👑');
  s.items.push({ emoji: '🪞', name: '誠實的鏡子', desc: '（舊存檔的說明文字）', slot: 'hat', chapter: 'ROM2' }, now('ROM2', 'baseItem'), crown('ACT26'), crown('ROM11'));
  s.hat = '👑';
  P.E_舊玩家 = row('2026-04 就在玩：沒有 title 欄位、舊計數器 streak 大於累積天數、背包有內容檔已換掉的舊裝備、兩頂同圖的帽子只存「👑」', '登入（舊存檔）', s, { 雲端: {
    'chapters（讀回）': { ROM2: { date: '2026-04-19', timeOfDay: 'night', choiceSelected: 'A', hasReflection: true, hasRead: false, completedAt: '（伺服器時間戳記）' } },
    '說明': '羅 2 是「有寫默想、但沒有存文字」的早期紀錄；徒 26、羅 11 刻意沒有章節紀錄。first_share 是已退役成就，已得的要保留顯示',
    'achievements/data': { unlockedAt: { first_step: '2026-04-16T13:00:00.000Z', streak_3: '2026-04-28T13:00:00.000Z', first_share: '2026-04-19T13:00:00.000Z' }, progress: {} } } }); }
{ const s = newPlayer('合成己', 'n'); finish(s, 'NUM19', '2026-12-31', { reflect: true });
  P.F_訪客轉登入 = row('訪客完成一章並寫默想，之後第一次登入新帳號', '訪客 → 新帳號', s, { 轉入後的雲端: { '主文件 completed／items': '跟著本機寫上去', 'chapters/{key}': '不存在（日記是空的）', 'stats/data': '不存在（重新整理後次數歸零；登入當下可能沿用訪客快取）', 訪客寫的默想原文: '從未保存' } }); }

const json = JSON.stringify({ 說明: '全部為合成資料，由 build.js 呼叫正式 core.js 產生；不要手改', 內容版本: read('content.js').match(/GAME_VERSION = '([^']+)'/)[1], 玩家: P }, null, 2) + '\n';
if (process.argv.includes('--check')) {
  const old = fs.readFileSync(OUT, 'utf8');
  if (old === json) console.log('✔ players.json 與目前的 core.js／content.js 相符');
  else { const a = old.split('\n'), b = json.split('\n'); b.forEach((l, i) => { if (l !== a[i]) console.log(`行 ${i + 1}\n  檔案 ${a[i]}\n  現在 ${l}`); }); process.exitCode = 1; }
} else { fs.writeFileSync(OUT, json); console.log('已寫入', path.relative(ROOT, OUT)); }
