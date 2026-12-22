// 雲端主文件寫入把關（2026-12-22）：早期訪客存得上去、任何情況都不把雲端進度清空或變少。
// 做法：從 app.js 取出真的函式，在假的手機儲存與假的 Firestore（合併規則、遇 undefined 丟錯，都照真的 SDK）裡跑。
// 畫面與完整流程另有 tools/reliability/harness.html（S1–S17）與本機模擬器。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i >= 0 && j > i, `app.js 找不到區段：${a}`); return app.slice(i, j); };
const SRC = [
  between('const SYNC_FIELDS = [', 'function safeAvatarImg('),
  between('async function _settleOwnerForUser(user) {', '// Handle LINE OAuth callback'),
  between('function loadState() {', 'let state = loadState();'),
  between('function canResetProgress() {', '// ══ OVERLAY HELPERS'),
  between('const _readXpGiven = new Set();', 'function renderGuide(data) {'),
].join('\n');
const tick = (ms = 0) => new Promise(r => setTimeout(r, ms));
const clone = v => JSON.parse(JSON.stringify(v));

function merge(old, neu) {
  const out = { ...(old || {}) };
  for (const [k, v] of Object.entries(neu)) {
    if (v === undefined) throw Object.assign(new Error('undefined ' + k), { code: 'invalid-argument' });
    const isMap = v && typeof v === 'object' && !Array.isArray(v);
    out[k] = isMap && Object.keys(v).length ? merge(out[k], v) : v;   // 空物件會整個蓋掉，同真的 merge:true
  }
  return out;
}
function world({ local, owner, cloud = {}, flags = {} }) {
  const store = new Map(Object.entries({ ...(local ? { bible_state: JSON.stringify(local) } : {}), ...(owner ? { bible_state_owner: owner } : {}), ...flags }));
  const net = { up: true, reject: false, writes: 0 };
  const el = () => ({ style: {}, textContent: '', classList: { add() {}, remove() {}, contains: () => false } });
  const core = require('../core.js');
  const calls = [];
  const w = {
    ...core, console: { warn() {}, log() {} }, setTimeout, clearTimeout, Promise, JSON, Object, Error, Date, Set, calls,
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    document: { getElementById: el, querySelector: el }, window: { addEventListener() {} },
    firebase: { firestore: { FieldValue: { serverTimestamp: () => 'ts' } } },
    db: { collection: () => ({ doc: id => ({
      get: async () => { await tick(net.slow || 0); if (!net.up) throw new Error('offline'); return { exists: !!cloud[id], data: () => clone(cloud[id]) }; },
      set: (d) => { const next = merge(cloud[id], d); net.writes++; if (net.reject) return Promise.reject(new Error('denied')); if (!net.up) return new Promise(() => {}); cloud[id] = next; return Promise.resolve(); },
    }) }) },
    currentUser: null, unlockedAchievements: {}, firestoreSaveTimer: null, sessionHasRead: false, chapterReadDone: false, selectedChapter: 'NUM4', CHAPTERS: [{ chapter: 'GEN1' }],
    isChapterDone: ch => !!w.eval('state').completed[core.chapterKey(ch)],
    showConfirm: async (...a) => { calls.push(['confirm', a[1]]); return false; },
  };
  ['showMainAppScreen', 'showSetupScreen', 'showToast', 'renderAvatar', 'renderChapterGrid', 'renderCalendar', 'applyFontSize', 'closeOverlay', 'openFeedback', 'selectChapter', 'track'].forEach(f => { w[f] = (...a) => { calls.push([f, ...a]); }; });
  vm.createContext(w);
  w.eval = src => vm.runInContext(src, w);
  w.eval('const LS_KEYS = []; const location = { reload() {} };\n' + SRC + '\nlet state = loadState(); if (!state.rewardClaimed) state.rewardClaimed = {};');
  return {
    w, cloud, net, store, calls,
    login: async uid => { w.currentUser = { uid }; w.eval('_cloudSeen = null; _ownerSettled = _settleOwnerForUser(currentUser)'); await w.eval('_ownerSettled'); await tick(5); },
    finish: async (ch) => { w.eval(`state.completed['${ch}'] = '2026-12-22'; state.items.push({ emoji: 'x', name: '${ch}', slot: 'bg', chapter: '${ch}' }); localStorage.setItem('bible_state', JSON.stringify(state));`); const r = await Promise.race([w.eval('flushToFirestore()'), tick(60)]); await tick(5); return r; },
    keys: id => Object.keys((cloud[id] || {}).completed || {}).sort(),
    state: () => clone(w.eval('state')),
  };
}
const OLD_GUEST = { setup: true, name: '早期訪客', gender: 'm', level: 1, xp: 45, streak: 1, hat: '', body: '🧔', item: '', bg: '🌿', items: [{ emoji: '🌅', name: 'r1', slot: 'bg', chapter: 'ROM1' }], completed: { ROM1: '2026-05-20' } };
const player = (chs, extra = {}) => ({ ...OLD_GUEST, name: '甲', title: '', items: chs.map(c => ({ emoji: 'x', name: c, slot: 'bg', chapter: c })), completed: Object.fromEntries(chs.map(c => [c, '2026-12-01'])), rewardClaimed: Object.fromEntries(chs.map(c => [c, true])), rewardClaimedMigrated: true, ...extra });

test('早期訪客首次登入新帳號：進度與裝備上雲端，之後完成的章也存得到', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest' });
  await x.login('u1');
  assert.deepEqual(x.keys('u1'), ['ROM1']); assert.equal(x.cloud.u1.items.length, 1); assert.equal(x.cloud.u1.xp, 45);
  await x.finish('NUM5');
  assert.deepEqual(x.keys('u1'), ['NUM5', 'ROM1']);
});

test('已經卡住的玩家（歸屬已是帳號、雲端沒有主文件）：重開就補送', async () => {
  const x = world({ local: { ...OLD_GUEST, completed: { ROM1: '2026-05-20', NUM5: '2026-12-20' } }, owner: 'u1' });
  await x.login('u1');
  assert.deepEqual(x.keys('u1'), ['NUM5', 'ROM1']);
});

test('雲端只有字級設定：不影響早期訪客補送，字級保留', async () => {
  for (const owner of ['guest', 'u1']) {
    const x = world({ local: OLD_GUEST, owner, cloud: { u1: { fontSize: 'lg' } } });
    await x.login('u1');
    assert.deepEqual(x.keys('u1'), ['ROM1'], owner); assert.equal(x.cloud.u1.fontSize, 'lg');
  }
});

test('雲端有進度但缺 setup：取聯集，不拿訪客的蓋掉', async () => {
  const c = player(['GEN1', 'GEN2']); delete c.setup;
  const x = world({ local: OLD_GUEST, owner: 'guest', cloud: { u1: c } });
  await x.login('u1');
  assert.deepEqual(x.keys('u1'), ['GEN1', 'GEN2', 'ROM1']); assert.equal(x.cloud.u1.items.length, 3);
});

test('訪客登入已有進度的帳號：雲端不變，訪客那份收著', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest', cloud: { u1: player(['GEN1', 'GEN2']) } });
  await x.login('u1');
  assert.deepEqual(x.keys('u1'), ['GEN1', 'GEN2']); assert.deepEqual(Object.keys(x.state().completed), ['GEN1', 'GEN2']);
  assert.deepEqual(Object.keys(JSON.parse(x.store.get('bible_state_stash_v1')).guest.state.completed), ['ROM1']);
});

test('還沒和雲端對過就不准寫：先讀、取聯集再寫，舊背包不會蓋掉雲端', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1', 'GEN2', 'GEN3']) } });
  x.net.slow = 80;
  const p = x.login('u1'); await x.finish('NUM5');
  assert.equal(x.net.writes, 0, '雲端還沒讀到就寫了'); assert.equal(x.cloud.u1.items.length, 3);
  await p; await tick(120);
  assert.deepEqual(x.keys('u1'), ['GEN1', 'GEN2', 'GEN3', 'NUM5']); assert.equal(x.cloud.u1.items.length, 4);
});

test('舊版重置過（手機空的＋記號）：更新後取聯集，雲端不被清空、重置後完成的章也在', async () => {
  const reset = { setup: true, name: '甲', gender: 'm', body: '🧔', level: 1, xp: 30, streak: 1, hat: '', item: '', bg: '🌿', title: '', items: [{ emoji: 'x', name: 'NUM9', slot: 'bg', chapter: 'NUM9' }], completed: { NUM9: '2026-12-22' } };
  const x = world({ local: reset, owner: 'u1', cloud: { u1: player(['GEN1', 'GEN2']) }, flags: { bible_state_nomerge: 'u1' } });
  await x.login('u1');
  assert.deepEqual(x.keys('u1'), ['GEN1', 'GEN2', 'NUM9']); assert.equal(x.store.has('bible_state_nomerge'), false);
});

test('使用中手機進度突然變少（舊分頁重置、儲存被清）：不寫空的上去，先補回來', async () => {
  for (const flag of [true, false]) {
    const x = world({ local: player(['GEN1', 'GEN2']), owner: 'u1', cloud: { u1: player(['GEN1', 'GEN2']) } });
    await x.login('u1');
    if (flag) x.store.set('bible_state_nomerge', 'u1');
    x.w.eval("state.completed = {}; state.items = [];");
    await x.w.eval('flushToFirestore()'); await tick(10);
    assert.deepEqual(x.keys('u1'), ['GEN1', 'GEN2']); assert.equal(x.cloud.u1.items.length, 2); assert.equal(Object.keys(x.state().completed).length, 2);
  }
});

test('舊分頁重置後又完成一章（數量剛好一樣多）：靠重置記號擋下，雲端裝備不會被換掉', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']) } });
  await x.login('u1');
  x.store.set('bible_state_nomerge', 'u1');
  x.w.eval("state.completed = {}; state.items = []; state.rewardClaimed = {};");
  await x.finish('NUM9'); await tick(10);
  assert.deepEqual(x.keys('u1'), ['GEN1', 'NUM9']); assert.deepEqual(x.cloud.u1.items.map(i => i.chapter).sort(), ['GEN1', 'NUM9']);
});

test('斷網與拒絕寫入：不丟、不殘缺；恢復後補齊', async () => {
  const x = world({ local: { ...OLD_GUEST }, owner: 'u1' });
  x.net.up = false; await x.login('u1'); await x.finish('NUM5');
  assert.equal(x.cloud.u1, undefined);
  x.net.up = true; await x.finish('NUM6');
  assert.deepEqual(x.keys('u1'), ['NUM5', 'NUM6', 'ROM1']);
  x.net.reject = true; assert.equal(await x.finish('NUM7'), false); assert.equal(x.keys('u1').length, 3);
  x.net.reject = false; await x.finish('NUM8'); assert.equal(x.keys('u1').length, 5);
});

test('換帳號：沒和新帳號的雲端對過之前不寫，也不會把上一個人的帶過去', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']), u2: player(['NUM8'], { name: '乙' }) } });
  await x.login('u1'); await x.login('u2');
  assert.deepEqual(Object.keys(x.state().completed), ['NUM8']);
  await x.finish('NUM9');
  assert.deepEqual([x.keys('u1'), x.keys('u2')], [['GEN1'], ['NUM8', 'NUM9']]);
});

test('重置：登入玩家擋下、什麼都不變；訪客可以，且欄位齊全、之後登入存得上去', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']) } });
  await x.login('u1'); const before = JSON.stringify(x.state());
  await x.w.eval("doReset('progress')");
  assert.equal(JSON.stringify(x.state()), before); assert.ok(x.calls.some(c => c[0] === 'confirm')); assert.equal(x.store.has('bible_state_nomerge'), false);
  x.w.currentUser = null;   // 登入狀態還沒解算完，但手機資料屬於某個帳號 → 一樣擋
  await x.w.eval("doReset('progress')"); assert.equal(JSON.stringify(x.state()), before);
  const g = world({ local: OLD_GUEST, owner: 'guest' });
  await g.w.eval("doReset('progress')");
  assert.deepEqual(g.state().completed, {}); assert.deepEqual(g.state().rewardClaimed, {}); assert.equal(g.state().rewardClaimedMigrated, false);
  await g.login('u9'); await g.finish('NUM5'); assert.deepEqual(g.keys('u9'), ['NUM5']);
});

test('停在建立角色畫面的新帳號：不會先寫一份空的主文件', async () => {
  const x = world({ owner: 'guest' });
  await x.login('u1'); await tick(20);
  assert.equal(x.cloud.u1, undefined); assert.ok(x.calls.some(c => c[0] === 'showSetupScreen'));
});

test('閱讀勳章甲＋乙：第一次 +15；重開、已完成都不加，但仍算有讀；換帳號各自算', async () => {
  const x = world({ local: player([]), owner: 'u1', cloud: { u1: player([]) } }); await x.login('u1');
  const xp = () => { const s = x.state(); return s.level * 1000 + s.xp; };
  const press = () => x.w.eval("chapterReadDone = false; sessionHasRead = false; markAsRead('already'); sessionHasRead");
  const a = xp(); assert.equal(press(), true); assert.equal(xp() - a, 15);
  assert.equal(press(), true); assert.equal(xp() - a, 15);
  x.w.selectedChapter = 'NUM5'; x.w.eval("state.completed.NUM5 = '2026-12-22'"); assert.equal(press(), true); assert.equal(xp() - a, 15);
  x.w.selectedChapter = 'NUM4'; x.w.eval("setStateOwner('u2')"); press(); assert.equal(xp() - a, 30);
});
