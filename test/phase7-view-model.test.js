// 新版畫面相容層：六位合成玩家的進度、裝備、成就、手記狀態一件都不能少（第七階段，2026-12-23）。
// 不讀真實玩家資料。相容層原型在 tools/phase7/view-model.js，正式站沒有載入。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
(0, eval)(read('schedule.js'));
Object.assign(globalThis, new Function(read('content.js') + ';return { CHAPTERS, BOOKS, CHARACTERS };')());
const core = require('../core.js');
core.resetChapterIndex();
const vm = require('../tools/phase7/view-model.js');
const PLAYERS = JSON.parse(read('docs/integration/phase6-examples/players.json')).玩家;
const app = read('app.js'), cut = app.slice(app.indexOf('const ACHIEVEMENTS = ['), app.indexOf('// Local unlocked state'));
const ACH = new Function(cut + ';return ACHIEVEMENTS;')();
const freeze = v => { if (v && typeof v === 'object') { Object.values(v).forEach(freeze); Object.freeze(v); } return v; };
const unlocked = p => ((p.雲端 || {})['achievements/data'] || {}).unlockedAt || {};
const view = (p, today = '2027-01-01') => vm.buildHomeView(freeze(structuredClone(p.state)), { today, achievements: ACH, unlockedAt: unlocked(p) });

test('每位合成玩家：完成章、裝備、稱號、成就全部看得到，而且原存檔沒有被改', () => {
  for (const [name, p] of Object.entries(PLAYERS)) {
    const v = view(p);   // 存檔已凍結，任何寫入都會丟錯
    assert.deepEqual([...v.journey].sort(), Object.keys(p.state.completed).sort(), name);
    assert.deepEqual(v.items.map(i => i.id), p.state.items.map(core.itemIdentity), name);
    assert.equal(v.days, p.推導結果.累積天數, name); assert.equal(v.chaptersDone, p.推導結果.完成章數, name);
    assert.deepEqual(v.journey, p.推導結果.旅程順序, name); assert.equal(v.wardrobe.homeEntry, p.推導結果.首頁衣櫃鈕, name);
    assert.deepEqual(v.achievements.filter(a => a.unlockedAt).map(a => a.key).sort(), Object.keys(unlocked(p)).sort(), name);
  }
});

test('舊玩家：同圖兩頂帽子都列出、改名的舊裝備還在、退役成就還在、缺稱號欄位不出錯', () => {
  const p = PLAYERS.E_舊玩家, v = view(p);
  assert.equal(v.outfit.hat.status, 'many'); assert.deepEqual(v.outfit.hat.sources.map(s => s.chapter).sort(), ['ACT26', 'ROM11']);
  const old = v.items.find(i => i.name === '誠實的鏡子');
  assert.ok(old); assert.equal(old.verse, '', '查無來源的舊裝備不能顯示背包裡的舊經文'); assert.equal(old.chapter, 'ROM2');
  assert.ok(v.achievements.some(a => a.key === 'first_share' && a.unlockedAt)); assert.ok(!v.achievements.some(a => a.key === 'share_10'));
  assert.equal(v.outfit.title.status, 'empty'); assert.equal(v.wardrobe.homeEntry, true);
});

test('沒有章節紀錄（訪客轉登入）、有寫但沒存文字（早期玩家）：說得出狀態，不當成錯誤', () => {
  const guest = PLAYERS.F_訪客轉登入.state, old = PLAYERS.E_舊玩家;
  const a = vm.chapterMemory(guest, 'NUM19', null);
  assert.equal(a.note, 'none'); assert.equal(a.doneDate, '2026-12-31'); assert.equal(a.items.length, 2);
  assert.equal(vm.chapterMemory(old.state, 'ROM2', old.雲端['chapters（讀回）'].ROM2).note, 'written-not-kept');
});

test('臉孔不是裝備；卸下是寫回沒穿時的值，衣服不會變成空字串', () => {
  const s = PLAYERS.A_剛建角色.state;
  assert.equal(view(PLAYERS.A_剛建角色).outfit.body.status, 'empty');
  assert.deepEqual(vm.wearIntent(s, 'body', null), { field: 'body', value: '🧑' });
  assert.deepEqual(vm.wearIntent(s, 'bg', null), { field: 'bg', value: '🌿' });
  const sword = s.items.find(i => i.slot === 'hand');
  assert.deepEqual(vm.wearIntent(s, 'hand', core.itemIdentity(sword)), { field: 'item', value: '⚔️' });
  assert.throws(() => vm.wearIntent(s, 'hat', '沒有的東西'));
});

test('全內容：把每一章的裝備都放進背包，每一件都查得到來源章與現行經文', () => {
  const items = CHAPTERS.flatMap(c => [c.baseItem, c.bonusItem].map(d => ({ ...core.resolveItem(d, 'n'), chapter: c.chapter })));
  const v = items.map(vm.itemView);
  assert.equal(new Set(v.map(i => i.id)).size, items.length);
  assert.deepEqual(v.filter(i => !i.chapter || !i.verse).map(i => i.id), []);
});

test('當天沒有排程：標記出來，不能把別天的章寫成「今日」', () => {
  const p = PLAYERS.B_第一天, last = Object.keys(SCHEDULE).sort().pop();
  const next = new Date(last + 'T12:00:00'); next.setDate(next.getDate() + 1);
  assert.equal(view(p, core.dateStr(next)).scheduled, false); assert.equal(view(p, last).scheduled, true);
});
