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

const itemNow = (ch, f) => { const c = core.getChapter(ch); return { ...core.resolveItem(c[f], 'n'), chapter: c.chapter }; };
const base = extra => ({ setup: true, name: '合成', gender: 'n', level: 1, xp: 10, streak: 0, hat: '', body: '🧑', item: '', bg: '🌿', title: '', items: [], completed: {}, rewardClaimed: {}, rewardClaimedMigrated: true, ...extra });
const V = (state, today = '2027-01-01') => vm.buildHomeView(freeze(state), { today, achievements: ACH });

test('每位合成玩家：完成章、裝備、稱號、成就與日期都和推導結果相同，原存檔沒有被改', () => {
  for (const [name, p] of Object.entries(PLAYERS)) {
    const v = view(p), 推 = p.推導結果;   // 存檔已凍結，任何寫入都會丟錯
    assert.deepEqual(v.journey, 推.旅程順序, name); assert.equal(v.days, 推.累積天數, name); assert.equal(v.chaptersDone, 推.完成章數, name);
    assert.deepEqual(v.items.map(i => i.id), 推.裝備識別碼, name); assert.equal(v.wardrobe.homeEntry, 推.首頁衣櫃鈕, name);
    for (const [slot, w] of Object.entries(推.穿戴反查)) assert.deepEqual(v.outfit[slot].sources.map(i => i.id), w.背包裡對得上的, `${name} ${slot}`);
    assert.deepEqual(Object.fromEntries(v.achievements.filter(a => a.unlockedAt).map(a => [a.key, a.unlockedAt])), unlocked(p), name);
    v.items.forEach((i, n) => assert.equal(i.verse, core.currentItemVerse(p.state.items[n]), name));
  }
});

test('完走一卷：稱號掛著，經文與出處都有', () => {
  const v = view(PLAYERS.D_完走一卷), t = v.outfit.title;
  assert.equal(t.status, 'one'); assert.equal(t.value, '啟程者'); assert.match(t.sources[0].verse, /你要離開本地/); assert.equal(t.sources[0].verseRef, '創 12:1');
});

test('舊玩家：同圖兩頂帽子都列出、改名的舊裝備還在、退役成就還在、缺稱號欄位不出錯', () => {
  const v = view(PLAYERS.E_舊玩家);
  assert.equal(v.outfit.hat.status, 'many'); assert.deepEqual(v.outfit.hat.sources.map(s => s.chapter).sort(), ['ACT26', 'ROM11']);
  const old = v.items.find(i => i.name === '誠實的鏡子');
  assert.ok(old); assert.equal(old.verse, '', '查無來源的舊裝備不能顯示背包裡的舊經文'); assert.equal(old.chapter, 'ROM2');
  assert.ok(v.achievements.some(a => a.key === 'first_share' && a.unlockedAt)); assert.ok(!v.achievements.some(a => a.key === 'share_10'));
  assert.equal(v.outfit.title.status, 'empty');
});

test('手記三種狀態：可讀、有寫但當時沒存文字、沒有紀錄；都不當成錯誤', () => {
  const C = PLAYERS.C_合併日, E = PLAYERS.E_舊玩家, F = PLAYERS.F_訪客轉登入.state;
  assert.equal(vm.chapterMemory(C.state, 'NUM18', C.雲端['chapters（讀回）'].NUM18).note, 'available');
  assert.equal(vm.chapterMemory(E.state, 'ROM2', E.雲端['chapters（讀回）'].ROM2).note, 'written-not-kept');
  const a = vm.chapterMemory(F, 'NUM19', null);
  assert.equal(a.note, 'none'); assert.equal(a.doneDate, '2026-12-31'); assert.equal(a.items.length, 2); assert.equal(a.verse, core.getChapter('NUM19').verse);
});

test('旅程：同一天的兩章照排程，不照鍵順序；一天補讀三章也能開衣櫃', () => {
  assert.deepEqual(vm.journey({ NUM21: '2027-01-01', NUM20: '2027-01-01', NUM19: '2026-12-31' }), ['NUM19', 'NUM20', 'NUM21']);
  assert.deepEqual(vm.journey({ NUM10: '2027-01-01', NUM9: '2027-01-01' }), ['NUM9', 'NUM10'], '照排程，不是照字母');
  const v = V(base({ streak: 3, completed: { NUM17: '2026-12-31', NUM18: '2026-12-31', NUM19: '2026-12-31' } }));
  assert.equal(v.days, 1); assert.equal(v.wardrobe.homeEntry, true);
});

test('臉孔與裝備同圖（民 34「一個首領」是 🧔）：有這件裝備就認得，只有臉孔才算沒穿', () => {
  const leader = itemNow('NUM34', 'baseItem'); assert.equal(leader.emoji, '🧔');
  const f = V(base({ gender: 'f', body: '🧔', items: [leader] })).outfit.body, m = V(base({ gender: 'm', body: '🧔', items: [leader] })).outfit.body;
  assert.equal(f.status, 'one'); assert.equal(f.sources[0].chapter, 'NUM34'); assert.ok(!f.maybeFace);
  assert.equal(m.status, 'one'); assert.equal(m.maybeFace, true, '弟兄的臉孔也是 🧔，分不出來要標明');
  assert.equal(V(base({ gender: 'm', body: '🧔' })).outfit.body.status, 'empty');
});

test('舊存檔的怪形狀：內容檔沒有的章、數字字串章號、空洞的背包、壞日期，都不丟資料也不出錯', () => {
  const ghost = { emoji: '🧱', name: '還沒有內容的章', slot: 'bg', chapter: 'XXX1' }, act = { ...itemNow(26, 'baseItem'), chapter: '26' };
  const s = base({ items: [null, ghost, act, { slot: 'hat', name: '缺圖示', chapter: 'NUM1' }], completed: { XXX1: '2026-12-01', ACT26: '2026-04-16', NUM3: true } });
  const v = V(s);
  assert.deepEqual(v.journey, ['NUM3', 'ACT26', 'XXX1']); assert.equal(v.lastDone, '2026-12-01');
  const g = vm.chapterMemory(s, 'XXX1'); assert.equal(g.contentReady, false); assert.equal(g.items[0].name, '還沒有內容的章');
  for (const k of [26, '26', 'ACT26']) { const m = vm.chapterMemory(s, k); assert.equal(m.doneDate, '2026-04-16'); assert.equal(m.items.length, 1); }
  assert.equal(v.items.find(i => i.name === '缺圖示').wearable, false); assert.throws(() => vm.wearIntent(s, 'hat', 'NUM1|hat|缺圖示|undefined'));
  const bare = vm.buildHomeView({ items: {} }, { today: '2027-01-01' }); assert.equal(bare.level, 1); assert.deepEqual(bare.items, []); assert.equal(bare.outfit.body.value, '🧑');
});

test('換裝意圖：卸下是寫回沒穿時的值；和現在一樣就不送', () => {
  const s = base({ body: '🌿x', bg: '🏜️', hat: '👑', item: '⚔️', title: '客旅', items: [{ emoji: '⚔️', name: '劍', slot: 'hand', chapter: 'NUM1' }, { emoji: '🏕️', name: '同行者', slot: 'title', chapter: 'title' }] });
  assert.deepEqual(['hat', 'body', 'hand', 'bg', 'title'].map(k => vm.wearIntent(s, k, null)), [{ field: 'hat', value: '' }, { field: 'body', value: '🧑' }, { field: 'item', value: '' }, { field: 'bg', value: '🌿' }, { field: 'title', value: '' }]);
  assert.equal(vm.wearIntent(s, 'hand', 'NUM1|hand|劍|⚔️'), null);
  assert.deepEqual(vm.wearIntent(s, 'title', 'title|title|同行者|🏕️'), { field: 'title', value: '同行者' });
});

test('當天沒有可讀的章（沒排程，或有排程但內容還沒做）：不能寫成「今日」', () => {
  const last = Object.keys(SCHEDULE).sort().pop(), next = new Date(last + 'T12:00:00'); next.setDate(next.getDate() + 1);
  const d = core.dateStr(next);
  assert.equal(V(base(), last).isToday, true); assert.equal(V(base(), d).isToday, false);
  SCHEDULE[d] = ['XXX1'];
  try { const v = V(base(), d); assert.equal(v.isToday, false); assert.ok(v.chapter && v.chapter !== 'XXX1', '正式版會回落到別天的章'); } finally { delete SCHEDULE[d]; }
});

test('深層凍結獨立快照，不能從裝備、成就或章節帶出私人資料', () => {
  assert.equal(vm, require('../ui/home/view-model.js'));
  const player = structuredClone(PLAYERS.D_完走一卷.state);
  Object.assign(player, { uid: '私人', reflectionText: '私人', mood: '私人', choice: '私人', aiResponse: '私人' });
  player.items[0].desc = '私人';
  const before = structuredClone(player);
  const snap = vm.buildHomeView(player, { today: '2027-01-01', achievements: ACH, uid: '私人' });
  function check(value) {
    if (value && typeof value === 'object') {
      assert.ok(Object.isFrozen(value));
      Object.values(value).forEach(check);
    }
  }
  check(snap);
  check(vm.chapterMemory(player, 'NUM20'));
  assert.ok(snap.outfit.title.sources.length);
  assert.equal(Reflect.set(snap.outfit.title.sources[0], 'name', '修改'), false);
  assert.doesNotMatch(JSON.stringify(snap), /私人/);
  assert.deepEqual(player, before);
  assert.ok(!Object.isFrozen(player.items[0]));
  player.items[0].name = '修改';
  assert.notEqual(snap.items[0].name, '修改');
});

test('目錄模式可認章、合併日與數字章號，回顧經文等整章註冊才有', () => {
  const js = require('node:vm');
  const w = js.createContext({
    SCHEDULE: { '2027-01-01': [10, 'NUM1'] },
    CHAPTER_INDEX: [{ chapter: 10 }, { chapter: 'NUM1' }],
    BOOKS: [{ key: 'ACT', entries: [10] }, { key: 'NUM', prefix: 'NUM', name: '民數記', entries: ['NUM1'] }],
  });
  js.runInContext(read('core.js'), w);
  js.runInContext(read('ui/home/view-model.js'), w);
  const model = w.JourneyHomeModel, p = base({ completed: { ACT10: '2027-01-01' } });
  const v = model.buildHomeView(p, { today: '2027-01-01' });
  assert.ok(v.isToday && v.lit);
  assert.equal(v.chapter, 'NUM1');
  assert.deepEqual(Array.from(v.todayChapters, c => [c.key, c.done]), [['ACT10', true], ['NUM1', false]]);
  assert.equal(v.todayChapters[0].label, '使徒行傳 第10章');
  const memory = () => model.chapterMemory(p, '10');
  assert.equal(memory().contentReady, false);
  assert.equal(memory().verse, '');
  assert.equal(memory().verseRef, '');
  w.registerChapters([{ chapter: 10, verse: '合成文字', verseRef: '合成出處' }]);
  assert.equal(memory().contentReady, true);
  assert.equal(memory().verse, '合成文字');
  assert.equal(memory().verseRef, '合成出處');
});

test('新首頁換裝：第一天領到裝備就能穿脫；只有起始裝備還不行；老玩家滿 3 天照舊（James 2027-01-01）', () => {
  const ui = require('../ui/home/view-model.js'), env = { today: '2027-01-01', isGuest: true };
  const starter = { emoji: '🧢', name: '起始', slot: 'hat', chapter: 'starter' }, got = { emoji: '👑', name: '得到的', slot: 'hat', chapter: 'NUM20' };
  const of = o => ui.buildHomeView(base(o), env);
  assert.equal(of({ streak: 0, completed: {}, items: [starter] }).canDress, false);
  assert.equal(of({ streak: 1, completed: { NUM20: '2027-01-01' }, items: [starter, got] }).canDress, true);
  assert.equal(of({ streak: 3, completed: {}, items: [] }).canDress, true);
  assert.equal(of({ streak: 1, completed: { NUM20: '2027-01-01' }, items: [] }).veteran, false);
  assert.equal(of({ streak: 1, completed: { NUM19: '2026-12-31' }, items: [] }).veteran, true);
});
test('剛建好角色的人記下目前版號，下次打開不跳更新公告', () => {
  const app = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8'), fn = app.slice(app.indexOf('function finishSetup()'), app.indexOf('function showWelcomeScreen()'));
  assert.match(fn, /localStorage\.setItem\('last_seen_version', GAME_VERSION\)/);
});
