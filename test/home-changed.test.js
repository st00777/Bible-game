// B1：實際通知、角色、補稱號與衣櫃。只替換 DOM、存檔與埋點，章節清單取正本。
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const app = require('node:fs').readFileSync(require.resolve('../app.js'), 'utf8');
const core = require('../core.js');
const { BOOKS, CHAPTERS } = require('../scripts/build-content.js').source();
const empty = { hat: '', body: '🧑', item: '', bg: '🌿', title: '' };

function section(start, end) {
  const i = app.indexOf(start), j = app.indexOf(end, i);
  assert.ok(i >= 0 && j > i, start);
  return app.slice(i, j);
}
const src = new vm.Script([
  section('function getBookProgress(', 'function itemCount('),
  section('function refreshHome()', '// 🔥 出席燈'),
  section('function renderAvatar()', '// ══ CHAPTER GRID'),
  section('function markAsRead(', 'function _paintRead('),
  section('function unlockAllItems()', '// ══ RESET'),
  section('function saveWardrobe()', '// ══ DEV MODE'),
].join('\n'));

function world() {
  const log = [], els = new Map();
  const element = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, appendChild() {} });
  const get = id => {
    if (!els.has(id)) els.set(id, element());
    return els.get(id);
  };
  els.set('login-busy', null);
  const w = {
    ...core, BOOKS, log, els, get, currentUser: { uid: 'a' }, _wornDirty: new Set(),
    state: { ...empty, name: '甲', items: [], completed: {}, xp: 10, level: 1 },
    console: { error: () => log.push('error') }, document: { getElementById: get, createElement: element },
    _ownerDrifted: () => w.drift, saveState: () => log.push('save'), devotionDays: () => 0,
    calSelectedDate: '2026-12-29', _syncRefl() {}, renderCalendar: () => log.push('calendar'),
    updateDayInfoBar: (ds, d) => log.push([ds, d]), renderCalEntry: () => log.push('entry'),
    renderAttendance: () => log.push('attendance'), track: (n, data) => log.push([n, data.hand]),
    closeOverlay() {}, showToast() {}, readerRefresh: () => { w.readerTold = (w.readerTold || 0) + 1; }, readerUnmount() {},
  };
  src.runInNewContext(w);
  const avatar = w.renderAvatar;
  w.renderAvatar = () => { log.push('avatar'); avatar(); };
  return w;
}

test('首頁通知：重畫順序、只傳原因、取消、出錯隔離與整頁刷新', () => {
  const w = world();
  const off = w.onHomeChanged(() => { throw Error('故障'); });
  w.onHomeChanged((...args) => w.log.push(args));
  w.homeChanged('sync');
  assert.deepEqual(w.log.splice(0), ['avatar', 'calendar', 'error', ['sync']]);
  off();
  w.refreshHome();
  assert.deepEqual(w.log, ['avatar', 'calendar', ['2026-12-29', 29], 'entry', 'attendance', ['refresh']]);
});

test('帳號切換：隱藏、登入擋板、分頁歸屬不符都不畫，恢復後只看到新玩家', () => {
  const w = world();
  w.onHomeChanged(() => w.log.push([w.currentUser.uid, w.state.name, w.get('av-name').textContent]));
  const main = w.get('main-app');
  main.style.display = 'none'; w.homeChanged('cloud');
  main.style.display = 'block'; w.els.set('login-busy', {}); w.homeChanged('sync');
  w.els.set('login-busy', null); w.drift = true; w.homeChanged('tab');
  assert.deepEqual(w.log, []);
  w.currentUser = { uid: 'b' }; w.state = { ...w.state, name: '乙' }; w.drift = false;
  w.homeChanged('save');
  assert.deepEqual(w.log, ['avatar', 'calendar', ['b', '乙', '乙']]);
});

test('稱號門檻：先補發再存一次，通知重入最多補一輪，下一次仍可正常通知', () => {
  const w = world();
  w.homeChanged('sync');
  assert.equal(w.booksCompleted(), 0);
  w.log.length = 0;
  w.state.completed.PHM1 = '2026-12-29';
  w.saveState = () => { w.log.push(['save', w.state.items.length]); w.homeChanged('save'); };
  const title = core.titlesForBooks(1)[0].name;
  const off = w.onHomeChanged(r => { w.log.push([r, w.state.title]); w.homeChanged('sync'); });
  w.homeChanged('cloud');
  assert.deepEqual(w.log.splice(0), ['avatar', ['save', 1], 'calendar', ['cloud', title], 'avatar', 'calendar', ['sync', title]]);
  off(); w.homeChanged('tab');
  assert.deepEqual(w.log, ['avatar', 'calendar']);
  assert.equal(w.state.items.length, 1);
});

test('換裝：五部位穿卸與沒換，拒收壞值，訪客不標記，多件只存一次', () => {
  const w = world();
  const worn = { hat: '👑', body: '🥼', item: '📖', bg: '🌄', title: '客旅' };
  w.onHomeChanged(r => w.log.push(r));
  const wear = (changes, expected) => {
    assert.deepEqual([...w.applyWear(changes).changed], expected);
    assert.deepEqual(w.log.splice(0), expected.length ? ['save', 'avatar', 'calendar', 'wear'] : []);
    assert.deepEqual([...w._wornDirty], w.currentUser ? expected : []);
    w._wornDirty.clear();
  };
  for (const bad of [null, undefined, 'hat', { hand: 'x', xp: '99', body: null, hat: undefined, item: 1, title: false, bg: {} }]) wear(bad, []);
  assert.equal(w.state.xp, 10);
  for (const [k, value] of Object.entries(worn)) {
    wear({ [k]: value }, [k]); assert.equal(w.state[k], value);
    wear({ [k]: value }, []);
    wear({ [k]: empty[k] }, [k]); assert.equal(w.state[k], empty[k]);
  }
  wear({ ...worn, name: '拒收' }, Object.keys(worn));
  assert.equal(w.state.name, '甲');
  w.currentUser = null;
  wear(empty, Object.keys(empty));
});

test('衣櫃：保留雲端新帽子，手持正確映射，沒換也照送一次事件', () => {
  const w = world();
  w.wardOpened = { ...empty, hand: '' };
  w.wardSel = { ...w.wardOpened, hand: '📖' };
  w.state.hat = '👑';
  w.saveWardrobe();
  assert.equal(w.state.hat, '👑');
  assert.equal(w.state.item, '📖');
  assert.deepEqual(w.log.splice(0), ['save', 'avatar', 'calendar', ['equipment_change', '📖']]);
  w.wardOpened = { ...w.wardSel };
  w.saveWardrobe();
  assert.deepEqual(w.log, [['equipment_change', '📖']]);
});

test('已讀與開發者解鎖：存檔後才畫，讀過不重送，通知失敗仍可再存', () => {
  const w = world();
  Object.assign(w, {
    chapterReadDone: false, selectedChapter: 'NUM4', sessionHasRead: false, _readXpGiven: new Set(),
    _readXpKey: k => k, readXpAvailable: () => true, _paintRead() { w.chapterReadDone = true; },
    allChapterInfo: () => [CHAPTERS[0]],
  });
  w.onHomeChanged(() => { throw Error('訂閱者故障'); });
  w.onHomeChanged(r => w.log.push(r));
  w.markAsRead('already'); w.markAsRead('already');
  assert.deepEqual(w.log.splice(0), [['read_chapter', undefined], 'save', 'avatar', 'calendar', 'error', 'read']);
  w.unlockAllItems();
  assert.deepEqual(w.log, ['save', 'avatar', 'calendar', 'error', 'unlock']);
});

test('全部章節：三種角色的基本與默想裝備逐件穿脫，與卸下同圖的值維持不變', t => {
  const w = world();
  let count = 0, same = 0;
  for (const ch of CHAPTERS) for (const g of ['m', 'f', 'n']) for (const data of [ch.baseItem, ch.bonusItem]) {
    const { slot, emoji } = core.resolveItem(data, g);
    const k = slot === 'hand' ? 'item' : slot;
    assert.ok(Object.hasOwn(empty, k));
    const expected = emoji === empty[k] ? [] : [k];
    if (!expected.length) same++;
    for (const value of [emoji, empty[k]]) {
      assert.deepEqual([...w.applyWear({ [k]: value }).changed], expected);
      assert.equal(w.state[k], value);
      assert.equal(w.log.splice(0).length, expected.length * 3);
    }
    count++;
  }
  assert.ok(count > 0);
  t.diagnostic(CHAPTERS.length + ' 章，' + count + ' 件次，含卸下同值 ' + same + ' 件次');
});

test('B1 接線 reset：訪客重置後訂閱者讀到空進度', async () => {
  const w = world();
  w.currentUser = null;
  w.state.completed.NUM4 = '2026-12-18';
  Object.assign(w, { getStateOwner: () => 'guest', _chapterSession: 1, allChapterInfo: () => [] });
  vm.runInContext(section('function canResetProgress()', '// ══ OVERLAY HELPERS'), w);
  const seen = [];
  w.onHomeChanged(reason => seen.push([reason, Object.keys(w.state.completed)]));
  await w.doReset('progress');
  assert.deepEqual(seen, [['reset', []]]);
});

test('B1 接線 tab：另一分頁更新後才通知並重畫', () => {
  const w = world();
  let receive;
  w.currentUser = null;
  w.window = { addEventListener(type, fn) { if (type === 'storage') receive = fn; } };
  w._driftHeld = false; w._memOwner = 'guest'; w._ownerDrifted = () => false;
  w.loadState = () => ({ ...w.state, name: '乙' });
  vm.runInContext(section("window.addEventListener('storage', e => {", '// ══ UTILS'), w);
  const seen = [];
  w.onHomeChanged(reason => seen.push([reason, w.get('av-name').textContent]));
  receive({ key: 'bible_state', newValue: '{}' });
  assert.deepEqual(seen, [['tab', '乙']]);
  assert.equal(w.readerTold, 1, '新閱讀頁也要收到');
});
