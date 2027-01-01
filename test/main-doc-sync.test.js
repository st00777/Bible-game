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
  between('async function saveChapterRecord(', '// ── 章節完成紀錄暫存與補送'),
  between('// 新成就：手機寫不進', 'let achievementQueue = [];'),
  between('function _runSettle(', '// Handle LINE OAuth callback'),
  between('function loadState() {', 'let state = loadState();'),
  between('function canResetProgress() {', '// ══ OVERLAY HELPERS'),
  between('const _readXpGiven = new Set();', 'function renderGuide(data) {'),
  between('let _lineLoginPending = false;', 'async function updateProfile('),
  between('let _chapterSession = 0;', '  sessionChoice = null;') + '}',
  between('// ── 寫默想、問 AI、完成，三件事分開', '// ══ COMPLETE'),
  between('async function completeDevotional() {', '// 完成計分的純函式'),
  between("let wardSel = {", 'function openWardrobe('),
  between('function saveWardrobe() {', '// ══ DEV MODE'),
  'function onStorageFromOtherTab() {' + between('    const mine = state;', "    if (typeof renderAvatar === 'function' && document.getElementById('main-app')") + '}',
  // 登入／登出處理：和 onAuthStateChanged 裡的順序相同（只取和進度有關的部分）
  `async function authChange(user) {
    const prevUser = currentUser; currentUser = user; if (user) _lineLoginPending = false;` + between("  const seq = ++_authSeq;\n", "  if (!user) {") + between("  if (!user) {\n    // R3：登出", "  await _runSettle(user, seq);") + `
    await _runSettle(user, seq);
  }`,
].join('\n').replace(/const MAIN_DOC_TIMEOUT_MS = \d+;/, 'const MAIN_DOC_TIMEOUT_MS = 150;').replace(/const SYNC_RETRY_MS = \d+;/, 'const SYNC_RETRY_MS = 200;').replace(/const AI_TIMEOUT_MS = \d+;/, 'const AI_TIMEOUT_MS = 150;');
globalThis.SCHEDULE = globalThis.SCHEDULE || {};   // core.js 的補讀判斷會讀
const tick = (ms = 0) => new Promise(r => setTimeout(r, ms));
// 沒存好會一直自動再試（2026-12-27）：測完把還排著的計時器清掉，測試程式才會結束
const timers = new Set(); let over = false;
const later = (f, ms) => { if (over) return 0; const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); return t; };
test.after(() => { over = true; timers.forEach(clearTimeout); });
const clone = v => JSON.parse(JSON.stringify(v));

// merge:true 的語意照真的 Firestore（模擬器實測）：undefined 丟錯、空物件整個蓋掉、陣列整份換掉
function merge(old, neu) {
  const out = { ...(old || {}) };
  for (const [k, v] of Object.entries(neu)) {
    if (v === undefined) throw Object.assign(new Error('undefined ' + k), { code: 'invalid-argument' });
    const isMap = v && typeof v === 'object' && !Array.isArray(v);
    out[k] = isMap && Object.keys(v).length ? merge(out[k], v) : clone(v);
  }
  return out;
}
// 假雲端：可給好幾支手機共用。net.up 斷網、net.reject 拒絕寫入、net.slow 讀取延遲、net.hold 寫入卡住（不逾時也不失敗）
function makeCloud(docs = {}) { return { docs: clone(docs), ver: {} }; }
function world({ local, owner, cloud = {}, flags = {}, shared, store: givenStore }) {
  const C = shared || makeCloud(cloud);
  const store = givenStore || new Map(Object.entries({ ...(local ? { bible_state: JSON.stringify(local) } : {}), ...(owner ? { bible_state_owner: owner } : {}), ...flags }));
  const net = { up: true, reject: false, slow: 0, hold: null, writes: 0, cache: {} };
  const els = {};
  const el = id => els[id] || (els[id] = { value: '', dataset: {}, style: {}, children: [], appendChild(c) { this.children.push(c); }, remove() {}, textContent: '', classList: { add() {}, remove() {}, contains: () => false } });
  const mk = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, classList: { add() {}, remove() {}, contains: () => false } });
  const core = require('../core.js');
  const calls = [], records = [], stats = {};
  const read = async () => { await tick(net.slow); if (!net.up) throw Object.assign(new Error('offline'), { code: 'unavailable' }); };
  const snap = id => ({ exists: !!C.docs[id], data: () => clone(C.docs[id]) });
  const w = {
    ...core, console: { warn() {}, log() {}, error() {} }, setTimeout: later, clearTimeout, Promise, JSON, Object, Error, Date, Set, Math,
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    document: { getElementById: el, querySelector: el, querySelectorAll: () => [], createElement: mk, body: mk() }, history: { replaceState() {} }, URLSearchParams,
    LINE_FUNCTION_URL: 'line', LINE_REDIRECT_URI: 'r', AI_FUNCTION_URL: 'ai', AI_FALLBACK_TEXT: 'fallback', reflSubmitted: false, pendingChoice: null, choiceConfirmed: false, _reflEditStart: null, profileCache: null, renderGroupChip() {}, loadProfile: null, updateAuthUI() {},
    chapterFull: c => c, getChapter: () => ({}), aiEquipment: () => [], _elapsed: o => o, _readReflPending: () => [], _writeReflPending: () => true, _writeReflDoc: async () => { if (net.reflHold) await net.reflHold; },
    finalizeCompletion: async () => { calls.push(['finalize', w.selectedChapter]); },
    fetch: async (u, o) => { const b = JSON.parse(o.body); calls.push(['fetch', u, b]); if (net.fetchHold) await net.fetchHold; return { ok: true, json: async () => u === 'line' ? { customToken: 'tok', displayName: '甲的LINE', pictureUrl: 'p' } : { aiResponse: 'reply-to:' + b.playerText } }; }, window: { addEventListener() {} }, readerUnmount() { calls.push(['readerUnmount']); }, readerRefresh() { calls.push(['readerRefresh']); if (net.refreshThrows) throw new Error('畫面壞掉'); },   // 新閱讀頁轉接器：換帳號時要先收掉
    firebase: { firestore: { FieldValue: { serverTimestamp: () => 'ts' } } },
    db: {
      collection: () => ({ doc: id => ({ id,
        // 斷網時預設的 get() 會回手機快取（可能殘缺）；只有 source:'server' 會老實失敗
        get: async o => { if (!net.up && !(o && o.source === 'server') && net.cache[id]) return { exists: true, data: () => clone(net.cache[id]) }; await read(); return snap(id); },
      }) }),
      runTransaction: async fn => {
        for (let n = 0; n < 5; n++) {
          let at, ops = [];
          await fn({ get: async ref => { await read(); at = [ref.id, C.ver[ref.id] || 0]; return snap(ref.id); }, set: (ref, d) => { merge({}, d); ops.push([ref.id, clone(d)]); } });
          if (!ops.length) return;
          net.writes++;
          if (net.hold) await net.hold;
          if (net.reject) throw new Error('denied');
          if (!net.up) throw new Error('offline');
          if ((C.ver[at[0]] || 0) !== at[1]) continue;   // 讀完之後別人寫過 → 重讀重算
          ops.forEach(([id, d]) => { C.docs[id] = merge(C.docs[id], d); C.ver[id] = (C.ver[id] || 0) + 1; });
          return;
        }
        throw new Error('contention');
      },
    },
    currentUser: null, unlockedAchievements: {}, firestoreSaveTimer: null, sessionHasRead: false, chapterReadDone: false, selectedChapter: 'NUM4', CHAPTERS: [{ chapter: 'GEN1' }],
    AbortController, _finalizing: null, _rewardGone() {}, _dropCeremony() {}, _tellHome() {}, homeSync() { calls.push(['back', w.currentUser && w.currentUser.uid, w.eval('getStateOwner()'), w.eval('state.name'), w.eval('_lineLoginPending')]); }, _reflDraftOwner: null, _draftOwnerNow: () => null, _openUndone: true,   // B-CC（2026-12-28）
    sessionMood: null, sessionInteract: null, lastAiResponse: '', lastAiIsFallback: false, lastReflId: null, lastReflKey: null,
    isChapterDone: ch => !!w.eval('state').completed[core.chapterKey(ch)], isMakeupChapter: () => false, todayStr: () => '2026-12-22', getTimeOfDay: () => 'morning',
    bumpLocalStats: f => Object.keys(f).forEach(k => { stats[k] = (stats[k] || 0) + f[k]; }),
    _chMem: {}, _sendOnce: (n, f) => f(), _chapterInPhone: () => true, CHAPTER_SAVE_TIMEOUT_MS: 150, _readChapterPending: () => [], _writeChapterPending: (uid, list) => { records.push(...list.map(e => ({ uid, ...clone(e) }))); return true; }, flushChapterPending: async () => true, flushReflPending: async () => {},
    showConfirm: async (...a) => { calls.push(['confirm', a[1]]); return false; },
    auth: { currentUser: null, signOut: async () => { await w.authChange(null); }, signInWithCustomToken: async () => { const u = { uid: 'line:A', updateProfile: async () => { if (net.profileHold) await net.profileHold; } }; w.auth.currentUser = u; w._authDone = w.authChange(u); } }, location: { search: '', pathname: '/', reload() { calls.push(['reload']); } },
  };
  ['showMainAppScreen', 'showSetupScreen', 'showWelcomeScreen', 'showToast', 'homeChanged', 'onHomeChanged', '_dropDiary', '_dropMessages', '_showReset', 'renderAvatar', 'renderChapterGrid', 'renderCalendar', 'applyFontSize', 'closeOverlay', 'openFeedback', 'selectChapter', 'openChapter', 'track'].forEach(f => { w[f] = (...a) => { calls.push([f, ...a]); }; });
  w.calls = calls;
  vm.createContext(w);
  w.eval = src => vm.runInContext(src, w);
  // 讀不到雲端時的對話框：net.onAsk 決定玩家選什麼（true＝再試一次）；預設先不登入
  w.askLogin = async mode => { calls.push(['busy', mode]); return mode === 'failed' ? !!(net.onAsk && await net.onAsk()) : false; };
  w.useRealDialog = () => { w.eval('_loginBusy = _realLoginBusy'); };
  w.eval('const LS_KEYS = [];\n' + SRC + '\nconst _realLoginBusy = _loginBusy; _loginBusy = askLogin;' + '\nlet state = loadState(); if (!state.rewardClaimed) state.rewardClaimed = {};');
  const x = {
    w, C, cloud: C.docs, net, store, calls, records, stats,
    login: async uid => { await w.authChange({ uid }); await tick(5); },
    logout: async () => { await w.authChange(null); await tick(5); },
    add: ch => w.eval(`state.completed['${ch}'] = '2026-12-22'; state.items.push({ emoji: 'x', name: '${ch}', slot: 'bg', chapter: '${ch}' }); state.xp += 20; _persistLocal();`),
    finish: async ch => { x.add(ch); const r = await w.eval('flushToFirestore()'); await tick(5); return r; },
    keys: id => Object.keys((C.docs[id] || {}).completed || {}).sort(),
    gear: id => ((C.docs[id] || {}).items || []).map(i => i.chapter).sort(),
    mine: () => Object.keys(w.eval('state').completed).sort(),
    state: () => clone(w.eval('state')),
    screen: () => (calls.filter(c => /^show(MainApp|Setup|Welcome)Screen$/.test(c[0])).pop() || [])[0],
  };
  return x;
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

// 內容目錄沒載到、正在改載整包時登入（2026-12-27 A2）
const settleWith = (x, contentReady) => { let done, up = contentReady; x.w.ContentStore = { available: () => up, ready: new Promise(r => { done = r; }) }; return ok => { up = ok; done(ok ? { ok: true } : { ok: false, reason: 'network' }); }; };
const lastBusy = x => x.calls.filter(c => c[0] === 'busy').pop()?.[1];

test('登入時目錄還沒就緒：先擋著等，歸屬與畫面都不動；就緒後照常登入', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest' }), finish = settleWith(x, false);
  const p = x.login('u1'); await tick(30);
  assert.equal(lastBusy(x), 'loading'); assert.equal(x.screen(), undefined); assert.equal(x.store.get('bible_state_owner'), 'guest'); assert.equal(x.cloud.u1, undefined);
  finish(true); await p;
  assert.deepEqual(x.keys('u1'), ['ROM1']); assert.equal(x.screen(), 'showMainAppScreen'); assert.equal(lastBusy(x), null);
});

test('登入時目錄與整包都載不到：停在「登入比平常久」，本機進度原封不動、不寫雲端', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest' }), finish = settleWith(x, false), before = x.store.get('bible_state');
  const p = x.login('u1'); finish(false); await p; await x.w.eval('flushToFirestore()');
  assert.equal(lastBusy(x), 'slow'); assert.equal(x.screen(), undefined); assert.equal(x.store.get('bible_state'), before); assert.equal(x.store.get('bible_state_owner'), 'guest');
  assert.equal(x.net.writes, 0); assert.equal(x.cloud.u1, undefined);
});

test('等目錄的途中登出或換人：舊的那次登入不再動歸屬與畫面', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest' }), finish = settleWith(x, false);
  const judged = x.w.judged = []; x.w.eval('const _judge = _settleOwnerForUser; _settleOwnerForUser = (u, q) => { judged.push(u.uid); return _judge(u, q); }');
  const old = x.login('u1'); await tick(5); const now = x.login('u2'); finish(true); await Promise.all([old, now]);
  assert.deepEqual([...judged], ['u2'], '過期的那次連判定都不能開始：判定一開始就會換掉手機上的歸屬');
  assert.equal(x.cloud.u1, undefined); assert.deepEqual(x.keys('u2'), ['ROM1']); assert.equal(x.store.get('bible_state_owner'), 'u2'); assert.equal(lastBusy(x), null);
});

test('目錄已就緒：登入不多等一輪，和以前同步進入判定', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest' }); settleWith(x, true);
  await x.login('u1'); assert.deepEqual(x.keys('u1'), ['ROM1']); assert.equal(x.calls.filter(c => c[0] === 'busy' && c[1] === 'loading').length, 1);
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

test('雲端有進度但缺 setup：當成已有進度的帳號，訪客那份不混進去', async () => {
  for (const owner of ['guest', undefined]) {   // undefined＝改版前留下、不知道是誰的
    const c = player(['GEN1', 'GEN2']); delete c.setup;
    const x = world({ local: OLD_GUEST, owner, cloud: { u1: c } });
    await x.login('u1');
    assert.deepEqual(x.keys('u1'), ['GEN1', 'GEN2'], String(owner)); assert.deepEqual(x.gear('u1'), ['GEN1', 'GEN2']); assert.equal(x.screen(), 'showSetupScreen');
  }
});

test('訪客登入已有進度的帳號：雲端不變，訪客那份收著', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest', cloud: { u1: player(['GEN1', 'GEN2']) } });
  await x.login('u1');
  assert.deepEqual(x.keys('u1'), ['GEN1', 'GEN2']); assert.deepEqual(x.mine(), ['GEN1', 'GEN2']);
  assert.deepEqual(Object.keys(JSON.parse(x.store.get('bible_state_stash_v1')).guest.state.completed), ['ROM1']);
});

// ---------- 雲端進度不得變少 ----------
test('慢網路：還沒讀到雲端就完成一章，舊背包不會蓋掉雲端', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1', 'GEN2', 'GEN3']) } });
  x.net.slow = 60;
  const p = x.login('u1'); await x.finish('NUM5'); await p; await tick(20);
  assert.deepEqual(x.keys('u1'), ['GEN1', 'GEN2', 'GEN3', 'NUM5']); assert.deepEqual(x.gear('u1'), ['GEN1', 'GEN2', 'GEN3', 'NUM5']);
});

test('兩個分頁／兩支手機都開著，輪流完成：誰都不會蓋掉誰', async () => {
  const C = makeCloud({ u1: player([]) });
  const a = world({ local: player([]), owner: 'u1', shared: C }), b = world({ local: player([]), owner: 'u1', shared: C });
  await a.login('u1'); await b.login('u1');
  await a.finish('NUM4');
  b.w.eval('saveState()'); await b.w.eval('flushToFirestore()');   // b 還不知道 NUM4，照樣存檔
  assert.deepEqual(a.keys('u1'), ['NUM4']); assert.deepEqual(a.gear('u1'), ['NUM4']);
  await b.finish('NUM5'); await a.finish('NUM6');
  assert.deepEqual(a.keys('u1'), ['NUM4', 'NUM5', 'NUM6']); assert.deepEqual(a.gear('u1'), ['NUM4', 'NUM5', 'NUM6']);
  await Promise.all([a.finish('NUM7'), b.finish('NUM8')]);   // 同時
  assert.deepEqual(a.keys('u1'), ['NUM4', 'NUM5', 'NUM6', 'NUM7', 'NUM8']); assert.equal(a.gear('u1').length, 5);
});

test('逾時的舊寫入之後才送達：不會清掉別支手機後來的進度', async () => {
  const C = makeCloud({ u1: player([]) });
  const a = world({ local: player([]), owner: 'u1', shared: C }), b = world({ local: player([], { hat: '🎩' }), owner: 'u1', shared: C });
  await a.login('u1'); await b.login('u1');
  let go; b.net.hold = new Promise(r => { go = r; });
  b.w.eval("state.hat = '👑'; _wornDirty.add('hat')");
  assert.equal(await b.w.eval('flushToFirestore()'), false);   // b 卡住、逾時
  await a.finish('NUM4');
  b.net.hold = null; go(); await tick(30);
  assert.deepEqual(a.keys('u1'), ['NUM4']); assert.deepEqual(a.gear('u1'), ['NUM4']);
});

test('斷網時手機快取是殘缺的（只存過字級）：不能當成雲端', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1', 'GEN2', 'GEN3']) } });
  x.net.up = false; x.net.cache.u1 = { fontSize: 'lg' };
  await x.login('u1'); await x.finish('NUM5');
  assert.deepEqual(x.gear('u1'), ['GEN1', 'GEN2', 'GEN3']);
  x.net.up = true; await x.w.eval('flushToFirestore()');
  assert.deepEqual(x.gear('u1'), ['GEN1', 'GEN2', 'GEN3', 'NUM5']); assert.equal(x.cloud.u1.name, '甲');
  const g = world({ local: OLD_GUEST, owner: 'guest', cloud: { u1: player(['GEN1', 'GEN2', 'GEN3']) } });
  g.net.up = false; g.net.cache.u1 = { fontSize: 'lg' };
  await g.login('u1'); await g.finish('NUM5');
  assert.equal(g.w.currentUser, null); assert.deepEqual(g.gear('u1'), ['GEN1', 'GEN2', 'GEN3']); assert.deepEqual(g.mine(), ['NUM5', 'ROM1']);
});

test('舊版重置過（手機空的＋記號）：更新後取聯集，雲端不被清空、重置後完成的章也在', async () => {
  const reset = { setup: true, name: '甲', gender: 'm', body: '🧔', level: 1, xp: 30, streak: 1, hat: '', item: '', bg: '🌿', title: '', items: [{ emoji: 'x', name: 'NUM9', slot: 'bg', chapter: 'NUM9' }], completed: { NUM9: '2026-12-22' } };
  const x = world({ local: reset, owner: 'u1', cloud: { u1: player(['GEN1', 'GEN2']) }, flags: { bible_state_nomerge: 'u1' } });
  await x.login('u1');
  assert.deepEqual(x.keys('u1'), ['GEN1', 'GEN2', 'NUM9']); assert.equal(x.store.has('bible_state_nomerge'), false);
});

test('使用中手機進度突然變空（舊分頁重置、儲存被清）：雲端不變，手機補回來', async () => {
  const x = world({ local: player(['GEN1', 'GEN2']), owner: 'u1', cloud: { u1: player(['GEN1', 'GEN2']) } });
  await x.login('u1');
  x.w.eval('state.completed = {}; state.items = []; delete state.rewardClaimed;');
  assert.equal(await x.w.eval('flushToFirestore()'), true);
  assert.deepEqual(x.gear('u1'), ['GEN1', 'GEN2']); assert.deepEqual(x.mine(), ['GEN1', 'GEN2']);
});

test('同步進行中又完成一章：手機上的新進度不會被剛讀回來的資料蓋掉，接著也會上雲端', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1', 'GEN2']) } });
  await x.login('u1');
  let go; x.net.hold = new Promise(r => { go = r; }); x.w.eval('state.xp += 5');
  const p = x.w.eval('flushToFirestore()'); await tick(10); x.add('NUM5'); const q = x.w.eval('flushToFirestore()');
  x.net.hold = null; go(); await p; assert.deepEqual(x.mine(), ['GEN1', 'GEN2', 'NUM5']); assert.ok(JSON.parse(x.store.get('bible_state')).completed.NUM5);
  await q; assert.deepEqual(x.keys('u1'), ['GEN1', 'GEN2', 'NUM5']); assert.deepEqual(x.gear('u1'), ['GEN1', 'GEN2', 'NUM5']);
});

// ---------- 失敗與恢復 ----------
test('斷網與拒絕寫入：不丟、不殘缺；失敗要老實回報，恢復後補齊', async () => {
  const x = world({ local: { ...OLD_GUEST }, owner: 'u1' });
  x.net.up = false; await x.login('u1'); assert.equal(await x.finish('NUM5'), false);
  assert.equal(x.cloud.u1, undefined);
  x.net.up = true; assert.equal(await x.finish('NUM6'), true);
  assert.deepEqual(x.keys('u1'), ['NUM5', 'NUM6', 'ROM1']); assert.deepEqual(x.gear('u1'), ['NUM5', 'NUM6', 'ROM1']);
  x.net.reject = true; assert.equal(await x.finish('NUM7'), false);
  assert.equal(x.gear('u1').length, 3); assert.ok(!x.calls.some(c => c[0] === 'showToast' && c[1].includes('也補上了')));
  assert.equal(x.w.eval('_mainDirty'), true);
  x.net.reject = false; assert.equal(await x.w.eval('flushToFirestore()'), true); assert.equal(x.gear('u1').length, 4); assert.equal(x.w.eval('_mainDirty'), false);
});

test('拒寫後登出再登入：手機上收著的進度會拿回來合併，不會被舊雲端蓋掉', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']) } });
  await x.login('u1'); x.net.reject = true; await x.finish('NUM4'); await x.logout();
  x.net.reject = false; await x.login('u1');
  assert.deepEqual(x.keys('u1'), ['GEN1', 'NUM4']); assert.deepEqual(x.mine(), ['GEN1', 'NUM4']);
});

test('早期訪客首次寫入被拒、登出再登入同帳號：補得上，不會要他重建角色', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest' });
  x.net.reject = true; await x.login('u1'); await tick(10); assert.equal(x.cloud.u1, undefined); await x.logout();
  x.net.reject = false; await x.login('u1'); await tick(10);
  assert.deepEqual(x.keys('u1'), ['ROM1']); assert.equal(x.screen(), 'showMainAppScreen');
});

test('首次登入讀不到雲端：擋住畫面讓玩家選。再試一次→成功；先不登入→回到訪客，什麼都沒丟', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest' });
  x.net.up = false; let asked = 0; x.net.onAsk = async () => { asked++; x.net.up = asked >= 2; return true; };
  await x.login('u1'); await tick(10);
  assert.equal(asked, 2); assert.deepEqual(x.keys('u1'), ['ROM1']);
  const y = world({ local: OLD_GUEST, owner: 'guest' });
  y.net.up = false; await y.login('u1');
  assert.equal(y.w.currentUser, null); assert.equal(y.store.get('bible_state_owner'), 'guest'); assert.deepEqual(y.mine(), ['ROM1']);
  y.net.up = true; await y.login('u1'); await tick(10); assert.deepEqual(y.keys('u1'), ['ROM1']);
  const z = world({ local: null, owner: 'guest', cloud: { u1: player(['GEN1']) } });   // 全新手機：讀到之前不讓他建立角色
  z.net.up = false; await z.login('u1'); assert.ok(!z.calls.some(c => c[0] === 'showSetupScreen')); assert.equal(z.screen(), 'showWelcomeScreen');
});

test('手機上已有這個帳號自己的進度：斷網也能登入先玩，恢復後合併', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1', 'GEN2']) } });
  await x.login('u1'); await x.logout(); x.net.up = false; await x.login('u1');
  assert.equal(x.screen(), 'showMainAppScreen'); await x.finish('NUM5');
  x.net.up = true; await x.w.eval('flushToFirestore()'); assert.deepEqual(x.keys('u1'), ['GEN1', 'GEN2', 'NUM5']);
});

test('寫入逾時、期間又完成一章：不必等玩家再操作，會自動再試補上；一直失敗就一直試到存好', async () => {
  const x = world({ local: player([]), owner: 'u1', cloud: { u1: player([]) } }); await x.login('u1');
  let go; x.net.hold = new Promise(r => { go = r; });
  x.add('NUM4'); x.w.eval('saveState()'); const p = x.w.eval('flushToFirestore()'); await tick(20); x.add('NUM5'); const q = x.w.eval('flushToFirestore()');
  assert.equal(await p, false); x.net.hold = null; go(); await q; await tick(350);
  assert.deepEqual(x.keys('u1'), ['NUM4', 'NUM5']);
  x.net.reject = true; x.add('NUM6'); x.w.eval('saveState()'); await x.w.eval('flushToFirestore()'); const n = x.net.writes; await tick(1500);
  assert.ok(x.net.writes - n >= 4 && x.net.writes - n <= 8, '原本只試 3 次；雲端壞久一點就再也不補');   // 200ms×4，之後拉長
  x.net.reject = false; await tick(500); assert.deepEqual(x.keys('u1'), ['NUM4', 'NUM5', 'NUM6'], '雲端恢復後不必玩家操作就補齊');
});

test('沒有新進度就不重複讀寫', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']) } }); await x.login('u1');
  x.net.up = false; assert.equal(await x.w.eval('flushToFirestore()'), true); assert.equal(x.net.writes, 0);
});

test('手機空間不足：收進度時先騰出空間，不會把還沒上雲端的進度弄丟', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']) } });
  await x.login('u1'); x.net.reject = true; await x.finish('NUM4');
  const set = x.w.localStorage.setItem, limit = x.store.get('bible_state').length + 400;
  x.w.localStorage.setItem = (k, v) => { let n = String(v).length; x.store.forEach((val, key) => { if (key !== k) n += val.length; }); if (n > limit) throw new Error('quota'); set(k, v); };
  await x.logout(); x.w.localStorage.setItem = set; x.net.reject = false; await x.login('u1');
  assert.deepEqual(x.keys('u1'), ['GEN1', 'NUM4']);
});

// ---------- 帳號隔離 ----------
test('換帳號：只看到、只寫到自己的', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']), u2: player(['NUM8'], { name: '乙' }) } });
  await x.login('u1'); await x.logout(); await x.login('u2');
  assert.deepEqual(x.mine(), ['NUM8']);
  await x.finish('NUM9');
  assert.deepEqual([x.keys('u1'), x.keys('u2')], [['GEN1'], ['NUM8', 'NUM9']]);
});

test('兩個分頁共用手機儲存，另一頁先換了帳號：這一頁不存、不送、重新整理', async () => {
  const C = makeCloud({ u1: player(['GEN1']), u2: player(['NUM5'], { name: '乙' }) });
  const a = world({ local: player(['GEN1']), owner: 'u1', shared: C }), b = world({ shared: C, store: a.store });
  await a.login('u1'); await b.login('u1');
  await a.login('u2');
  await b.login('u2'); b.w.eval('saveState()'); await b.w.eval('flushToFirestore()'); await tick(10);
  assert.ok(b.calls.some(c => c[0] === 'reload'));
  assert.deepEqual(a.keys('u2'), ['NUM5']); assert.deepEqual(a.keys('u1'), ['GEN1']); assert.deepEqual(Object.keys(JSON.parse(a.store.get('bible_state')).completed), ['NUM5']);
});

test('同帳號兩個分頁：拒絕寫入的那章不會被另一頁的存檔弄丟', async () => {
  const C = makeCloud({ u1: player([]) });
  const a = world({ local: player([]), owner: 'u1', shared: C }), b = world({ shared: C, store: a.store });
  await a.login('u1'); await b.login('u1');
  a.net.reject = true; await a.finish('NUM4'); a.w.eval('saveState()');
  b.w.eval('state.xp += 15; saveState()');                 // b 還不知道 NUM4
  assert.ok(JSON.parse(a.store.get('bible_state')).completed.NUM4, '手機儲存被另一頁蓋掉');
  a.store.set('bible_state', JSON.stringify(player([]))); a.w.eval('onStorageFromOtherTab()');   // 舊版分頁直接蓋掉
  a.net.reject = false; await a.w.eval('flushToFirestore()'); assert.deepEqual(a.keys('u1'), ['NUM4']); assert.deepEqual(a.gear('u1'), ['NUM4']);
});

test('全新手機：建立角色存檔後仍是訪客，不會變成「不知道是誰的」', async () => {
  const x = world({}); assert.equal(x.store.get('bible_state_owner'), 'guest');
  x.w.eval("state.setup = true; state.name = '新'; saveState()"); assert.equal(x.w.eval('getStateOwner()'), 'guest');
  await x.login('u1'); await x.finish('NUM4'); assert.deepEqual(x.keys('u1'), ['NUM4']);
});

test('還沒建角色就登出：不留空殼，之後的訪客進度照樣能轉給這個帳號', async () => {
  const x = world({ owner: 'guest' });
  await x.login('u1'); await x.logout();
  x.w.eval("state.setup = true; state.name = '訪'; saveState()"); x.add('NUM4'); await x.login('u1'); await tick(10);
  assert.deepEqual(x.keys('u1'), ['NUM4']); assert.equal(x.screen(), 'showMainAppScreen');
});

test('歸屬寫不進手機（空間滿）：不會一直重新整理', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest' }); const set = x.w.localStorage.setItem;
  x.w.localStorage.setItem = (k, v) => { if (k === 'bible_state_owner') throw new Error('quota'); set(k, v); };
  await x.login('u1'); x.w.eval('saveState()'); await tick(10);
  assert.ok(!x.calls.some(c => c[0] === 'reload')); assert.deepEqual(x.keys('u1'), ['ROM1']);
});

test('甲的讀取晚回來：不動乙的畫面與資料，也不吞掉乙的存檔', async () => {
  const x = world({ local: null, owner: 'u1', cloud: { u2: player(['NUM8'], { name: '乙' }) } });
  x.net.slow = 80; const pa = x.w.authChange({ uid: 'u1' }); await tick(5);
  x.net.slow = 0; await x.login('u2'); assert.equal(x.screen(), 'showMainAppScreen');
  await pa; await tick(20);
  assert.equal(x.screen(), 'showMainAppScreen'); assert.deepEqual(x.mine(), ['NUM8']);
  await x.finish('NUM5'); assert.deepEqual(x.keys('u2'), ['NUM5', 'NUM8']); assert.equal(x.cloud.u1, undefined);
});

test('讀取途中登出：不把雲端資料倒進訪客，也不留下錯的歸屬', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1', 'GEN2']) } });
  x.net.slow = 40; const p = x.w.authChange({ uid: 'u1' }); await tick(5); await x.logout(); await p; await tick(60);
  assert.deepEqual(x.mine(), []); assert.equal(x.store.get('bible_state_owner'), 'guest'); assert.deepEqual(x.gear('u1'), ['GEN1', 'GEN2']);
});

// ---------- 穿戴 ----------
test('衣櫃開著時雲端同步進來：只套用真的換過的那一件；換帳號後不會拿空值蓋掉', async () => {
  const x = world({ local: player(['GEN1'], { bg: '🌞', hat: '' }), owner: 'u1', cloud: { u1: player(['GEN1'], { bg: '🌈', hat: '' }) } });
  x.w.eval("wardOpened = { hat: '', body: state.body, hand: '', bg: '🌞', title: '' }; wardSel = { ...wardOpened, hat: '👑' }");
  await x.login('u1'); x.w.eval('saveWardrobe()'); await x.w.eval('flushToFirestore()');
  assert.deepEqual([x.cloud.u1.hat, x.cloud.u1.bg], ['👑', '🌈']);
  const g = world({ local: OLD_GUEST, owner: 'guest', cloud: { u1: player(['GEN1'], { hat: '🎩' }) } });
  g.w.eval("_wornDirty.add('hat')"); await g.login('u1'); await g.w.eval('flushToFirestore()'); assert.equal(g.cloud.u1.hat, '🎩');
});

test('穿戴：只有玩家真的換過的以手機為準，其餘以雲端為準；讀取途中換的也留得住', async () => {
  const x = world({ local: player(['GEN1'], { bg: '🌞', hat: '' }), owner: 'u1', cloud: { u1: player(['GEN1'], { bg: '🌈', hat: '' }) } });
  x.net.slow = 40; const p = x.login('u1'); await tick(5);
  x.w.eval("wardOpened = { hat: state.hat, body: state.body, hand: state.item, bg: state.bg, title: '' }; wardSel = { ...wardOpened, hat: '👑' }; saveWardrobe()");
  await p; await x.w.eval('flushToFirestore()');
  assert.deepEqual([x.cloud.u1.hat, x.cloud.u1.bg], ['👑', '🌈']); assert.deepEqual([x.state().hat, x.state().bg], ['👑', '🌈']);
  assert.equal(x.w.eval('_wornDirty.size'), 0);
});

// ---------- 重置、建角、閱讀 ----------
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
  await x.login('u1'); x.w.eval('saveState()'); await x.w.eval('flushToFirestore()'); await tick(20);
  assert.equal(x.cloud.u1, undefined); assert.equal(x.screen(), 'showSetupScreen');
});

test('閱讀勳章甲＋乙：第一次 +15；重開、已完成都不加；換帳號各自算；訪客轉成帳號不重複給', async () => {
  const x = world({ local: player([]), owner: 'u1', cloud: { u1: player([]) } }); await x.login('u1');
  const total = y => { const s = y.state(); return s.level * 1000 + s.xp; };
  const press = y => y.w.eval("chapterReadDone = false; sessionHasRead = false; markAsRead('already'); sessionHasRead");
  const a = total(x); assert.equal(press(x), true); assert.equal(total(x) - a, 15);
  assert.equal(press(x), true); assert.equal(total(x) - a, 15);
  x.w.selectedChapter = 'NUM5'; x.w.eval("state.completed.NUM5 = '2026-12-22'"); assert.equal(press(x), true); assert.equal(total(x) - a, 15);
  await x.logout(); await x.login('u2'); x.w.selectedChapter = 'NUM4'; const b = total(x); press(x); assert.equal(total(x) - b, 15);
  const g = world({ local: OLD_GUEST, owner: 'guest' }); press(g); const c = total(g); await g.login('u3'); press(g); assert.equal(total(g), c);
  await g.logout(); await g.login('u4'); const d = total(g); press(g); assert.equal(total(g) - d, 15, '前一位訪客領過的不能擋住下一個新帳號');
});

test('閱讀次數：不加分的那次，完成時仍算進閱讀次數', async () => {
  const x = world({ local: player([]), owner: 'u1', cloud: { u1: player([]) } }); await x.login('u1');
  const press = () => x.w.eval("chapterReadDone = false; sessionHasRead = false; markAsRead('already')");
  press(); press();   // 第二次沒加分
  x.add('NUM4'); await x.w.eval("saveChapterRecord('NUM4', 'A', false, sessionHasRead, '')");
  assert.equal(x.records[0].statsInc.readCount, 1); assert.equal(x.records[0].hasRead, true);
  const g = world({ local: OLD_GUEST, owner: 'guest' }); g.w.eval("markAsRead('already')"); await g.w.eval("saveChapterRecord('NUM4', 'A', false, sessionHasRead, '')");
  assert.equal(g.stats.readCount, 1);
});

test('AI 回覆不會帶進下一章或下一個帳號的完成紀錄', async () => {
  const x = world({ local: player([]), owner: 'u1', cloud: { u1: player([]) } }); await x.login('u1');
  x.w.lastAiResponse = 'reply-for-A'; x.add('NUM4');
  await x.w.eval("saveChapterRecord('NUM4', 'A', false, false, '')");
  assert.equal(x.records[0].hasReflection, false); assert.equal(x.records[0].aiResponse, undefined);
  const reset = between('function resetSessionState() {', "  sessionChoice = null;"); assert.match(reset, /lastAiResponse = ''/);
  });

test('等默想存檔或等 AI 的途中換章、換人：舊的那次不會完成新的章，也不會把前一個人的默想送給 AI', async () => {
  for (const hold of ['reflHold', 'fetchHold']) for (const change of ['chapter', 'account']) {
    const x = world({ local: player([]), owner: 'u1', cloud: { u1: player([]), u2: player([], { name: '乙' }) } }); await x.login('u1');
    let go; x.net[hold] = new Promise(r => { go = r; });
    x.w.document.getElementById('refl-text').value = '甲的默想';
    const p = x.w.eval('completeDevotional()'); await tick(10);
    if (change === 'account') { await x.logout(); await x.login('u2'); }
    x.w.selectedChapter = 'NUM5'; x.w.eval('resetSessionState()'); x.w.document.getElementById('ai-resp').children.length = 0;
    x.net[hold] = null; go(); await p; await tick(10);
    const tag = hold + '/' + change;
    assert.ok(!x.calls.some(c => c[0] === 'finalize'), tag); assert.equal(x.w.document.getElementById('ai-resp').children.length, 0, tag + ' 冒出領取鈕');
    assert.equal(x.w.lastAiResponse, '', tag); assert.ok(!x.calls.some(c => c[0] === 'fetch' && c[2].uid === 'u2'), tag);
  }
});

test('延遲的登出通知：另一頁已換成乙，這一頁不會把甲的進度收成乙的', async () => {
  const C = makeCloud({ u1: player(['GEN1']), u2: player(['NUM5'], { name: '乙' }) });
  const a = world({ local: player(['GEN1']), owner: 'u1', shared: C }), b = world({ shared: C, store: a.store });
  await a.login('u1'); await b.login('u1'); await a.logout(); await a.login('u2');
  await b.logout(); assert.ok(b.calls.some(c => c[0] === 'reload'));
  const again = world({ shared: C, store: a.store }); await again.login('u2'); await again.w.eval('flushToFirestore()');
  assert.deepEqual(a.keys('u2'), ['NUM5']); assert.deepEqual(a.gear('u2'), ['NUM5']);
});

test('另一頁同步回寫、或另一頁登出：都不會弄丟這一頁剛被拒寫的那章', async () => {
  for (const how of ['sync', 'logout']) {
    const C = makeCloud({ u1: player([]) });
    const a = world({ local: player([]), owner: 'u1', shared: C }), b = world({ shared: C, store: a.store });
    await a.login('u1'); await b.login('u1');
    let go; if (how === 'sync') { b.net.hold = new Promise(r => { go = r; }); b.w.eval('state.xp += 15'); }
    const p = how === 'sync' ? b.w.eval('flushToFirestore()') : null; await tick(10);
    a.net.reject = true; a.add('NUM4'); a.w.eval('saveState()'); await a.w.eval('flushToFirestore()');
    if (how === 'sync') { b.net.hold = null; go(); await p; } else await b.logout();
    const again = world({ shared: C, store: a.store }); await again.login('u1'); await tick(10);
    assert.deepEqual(a.keys('u1'), ['NUM4'], how); assert.deepEqual(a.gear('u1'), ['NUM4'], how);
  }
});

const quota = (x, limit) => { const set = x.w.localStorage.setItem; x.w.localStorage.setItem = (k, v) => { let n = k.length + String(v).length; x.store.forEach((val, key) => { if (key !== k) n += key.length + val.length; }); if (n > limit) throw new Error('quota'); set(k, v); }; return () => { x.w.localStorage.setItem = set; }; };
const used = x => [...x.store].reduce((n, [k, v]) => n + k.length + v.length, 0);

test('手機空間不足：有成就時先捨成就保進度；真的收不下就不換人，進度留著', async () => {
  for (const room of [200, 0]) {
    const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']) }, flags: { ach_unlocked: 'a'.repeat(209) } });
    await x.login('u1'); x.net.reject = true; await x.finish('NUM4');
    if (!room) x.store.set('other-app', 'z'.repeat(400));
    const restore = quota(x, room ? used(x) + room : used(x) - 300);
    await x.logout(); restore(); x.net.reject = false;
    await x.login('u1'); await tick(10); assert.deepEqual(x.keys('u1'), ['GEN1', 'NUM4'], '剩 ' + room);
  }
});

test('手機空間不足時登入：畫面不會空白，進度照樣上雲端；有空間後補上歸屬，不會轉給下一個帳號', async () => {
  const uid = 'account-with-a-long-id-28chars', x = world({ local: OLD_GUEST, owner: 'guest' });
  const restore = quota(x, used(x)); await x.login(uid); await x.finish('NUM4');
  assert.equal(x.store.get('bible_state_owner'), 'guest', '（前提）歸屬寫不進去'); restore();
  assert.equal(x.screen(), 'showMainAppScreen'); assert.deepEqual(x.keys(uid), ['NUM4', 'ROM1']);
  x.w.eval('saveState()'); assert.equal(x.store.get('bible_state_owner'), uid);
  const again = world({ shared: x.C, store: x.store }); await again.login(uid); await again.logout(); await again.login('u2');
  assert.equal(x.cloud.u2, undefined);
});

test('登入對話框被別的分頁登出中斷：不會一直卡著，後面的補送照常', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest' }); x.w.useRealDialog();
  x.net.up = false; const p = x.w.authChange({ uid: 'u1' }); await tick(30);
  let settled = false; x.w.eval('_ownerSettled').then(() => { settled = true; });
  await x.logout(); await p; await tick(10); assert.equal(settled, true);
});

test('LINE 登入途中換成別的帳號：LINE 名字照片不寫到別人那裡，也不顯示登入成功', async () => {
  const x = world({ local: OLD_GUEST, owner: 'guest', flags: { line_state: JSON.stringify({ v: 's', t: Date.now() }) } });
  const wrote = []; x.w.updateLineProfile = async () => { wrote.push(x.w.currentUser && x.w.currentUser.uid); };
  x.w.location.search = '?code=c&state=s'; let go; x.net.profileHold = new Promise(r => { go = r; });
  const p = x.w.eval('handleLineCallback()'); await tick(10); await x.logout(); await x.login('google:B'); go(); await p;
  assert.deepEqual(wrote, []); assert.ok(!x.calls.some(c => c[0] === 'showToast' && c[1].includes('登入成功')));
});

test('LINE 換憑證期間畫面擋住；驗證失敗或連線失敗都會放開', async () => {
  const mk = state => world({ owner: 'guest', flags: { line_state: JSON.stringify({ v: 's', t: Date.now() }) } });
  for (const kind of ['bad-state', 'network']) {
    const x = mk(); x.w.useRealDialog(); x.w.eval('_lineLoginPending = true');
    x.w.location.search = kind === 'bad-state' ? '?code=c&state=x' : '?code=c&state=s';
    if (kind === 'network') x.w.fetch = async () => { throw new Error('down'); };
    await x.w.eval('handleLineCallback()'); assert.equal(x.w.eval('_lineLoginPending'), false, kind);
  }
  assert.match(app, /if \(new URLSearchParams\(location\.search\)\.get\('code'\) && localStorage\.getItem\('line_state'\)\) \{ _lineLoginPending = true; _loginBusy\('loading'\); \}/);
});

test('換裝又立刻換回：雲端跟著最後的樣子', async () => {
  const x = world({ local: player([]), owner: 'u1', cloud: { u1: player([]) } }); await x.login('u1');
  let go; x.net.hold = new Promise(r => { go = r; });
  const wear = h => x.w.eval(`wardOpened = { hat: state.hat, body: state.body, hand: '', bg: state.bg, title: '' }; wardSel = { ...wardOpened, hat: '${h}' }; saveWardrobe()`);
  wear('👑'); const p = x.w.eval('flushToFirestore()'); await tick(10); wear(''); const q = x.w.eval('flushToFirestore()');
  x.net.hold = null; go(); await p; await q; assert.equal(x.cloud.u1.hat, ''); assert.equal(x.state().hat, '');
});

test('重新開啟後第一次補送失敗：也會自動再試', async () => {
  const x = world({ local: player(['GEN1', 'NUM4']), owner: 'u1', cloud: { u1: player(['GEN1']) } });
  x.net.reject = true; await x.login('u1'); assert.deepEqual(x.keys('u1'), ['GEN1']);
  x.net.reject = false; await tick(320); assert.deepEqual(x.keys('u1'), ['GEN1', 'NUM4']);
});

test('配到舊 core.js：升級後經驗值也不會憑空變多', async () => {
  const x = world({ local: player([], { level: 1, xp: 85 }), owner: 'u1', cloud: { u1: player([], { level: 1, xp: 85 }) } });
  x.w.mergeSyncState = (l, c, f) => { const m = require('../core.js').mergeSyncState(l, c, f); m.state.level = Math.max(l.level, c.level); m.state.xp = Math.max(l.xp, c.xp); return m; };
  await x.login('u1'); x.w.eval("markAsRead('already')"); await x.w.eval('flushToFirestore()');
  assert.deepEqual([x.cloud.u1.level, x.cloud.u1.xp], [2, 10]); assert.deepEqual([x.state().level, x.state().xp], [2, 10]);
});

test('LINE 回應只下載到一半就卡住：逾時會放開畫面，不會一直擋著', async () => {
  const x = world({ owner: 'guest', flags: { line_state: JSON.stringify({ v: 's', t: Date.now() }) } }); x.w.useRealDialog();
  x.w.eval('_lineLoginPending = true'); x.w.location.search = '?code=c&state=s';
  const real = x.w.setTimeout; x.w.setTimeout = (f, ms) => real(f, ms === 25000 ? 30 : ms);
  x.w.fetch = async () => ({ ok: true, json: () => new Promise(() => {}) });
  await x.w.eval('handleLineCallback()'); assert.equal(x.w.eval('_lineLoginPending'), false); assert.equal(x.w.currentUser, null);
});

test('換帳號：上一個人的個人資料快取要清掉；空間不足時不能在別人的進度上開始訪客', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']), u2: player([]) } });
  await x.login('u1'); x.w.profileCache = { groupName: '甲的小組' }; await x.logout(); assert.equal(x.w.profileCache, null);
  const src = between('async function openProfileSheet() {', 'async function saveProfileFromSheet'); assert.match(src, /if \(!profileCache\) await loadProfileData\(\)/);
  assert.equal((app.match(/if \(currentUser\?\.uid !== uid\) return;/g) || []).length >= 3, true);
  x.w.eval("function chooseGuestModeT() {" + between("  // 空間不足、上一個帳號的進度還沒能收好", "  localStorage.setItem('login_choice_made', '1');\n  track('login', { method: 'guest'") + " calls.push(['guest-ok']); }");
  await x.login('u1'); x.w.currentUser = null; x.w.eval('chooseGuestModeT()'); assert.ok(!x.calls.some(c => c[0] === 'guest-ok'));
  const g = world({ owner: 'guest' }); g.w.eval("function chooseGuestModeT() {" + between("  // 空間不足、上一個帳號的進度還沒能收好", "  localStorage.setItem('login_choice_made', '1');\n  track('login', { method: 'guest'") + " calls.push(['guest-ok']); }"); g.w.eval('chooseGuestModeT()'); assert.ok(g.calls.some(c => c[0] === 'guest-ok'));
});

test('登入流程裡出任何錯：都會落到主畫面或建立角色，不留空白', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']) } });
  x.w.homeChanged = reason => { if (reason === 'cloud') x.w.renderAvatar(); };
  let first = true; x.w.renderAvatar = () => { if (first) { first = false; throw new Error('boom'); } };
  await x.login('u1'); assert.equal(first, false); assert.equal(x.screen(), 'showMainAppScreen');
});

test('LINE 換憑證很慢：期間一直擋著，不會先放開、之後又把玩家切回 LINE 帳號', async () => {
  const x = world({ owner: 'guest', flags: { line_state: JSON.stringify({ v: 's', t: Date.now() }) } }); x.w.useRealDialog();
  x.w.updateLineProfile = async () => {}; x.w.eval('_lineLoginPending = true'); x.w.location.search = '?code=c&state=s';
  const real = x.w.setTimeout; x.w.setTimeout = (f, ms) => real(f, ms === 25000 ? 30 : ms);
  let go; const hold = new Promise(r => { go = r; }), sign = x.w.auth.signInWithCustomToken; x.w.auth.signInWithCustomToken = async t => { await hold; return sign(t); };
  const p = x.w.eval('handleLineCallback()'); await tick(80); assert.equal(x.w.eval('_lineLoginPending'), true, '還沒登入完就放開了');
  x.w.document.getElementById('login-busy-reload').onclick(); assert.ok(x.calls.some(c => c[0] === 'reload'), '太久時要有出路');
  go(); await p; assert.equal(x.w.currentUser.uid, 'line:A'); assert.equal(x.w.eval('_lineLoginPending'), false);
});

test('個人資料讀取途中換帳號：表單不會在下一個人的畫面上跳出來', async () => {
  const src = between('async function openProfileSheet() {', 'async function saveProfileFromSheet');
  const x = world({ local: player([]), owner: 'u1', cloud: { u1: player([]), u2: player([]) } }); await x.login('u1');
  let go; const hold = new Promise(r => { go = r; }); x.w.profileCache = null; x.w.openOverlay = id => x.calls.push(['open', id]);
  x.w.loadProfileData = async () => { await hold; x.w.profileCache = { groupName: 'x' }; };
  x.w.eval(src); const p = x.w.eval('openProfileSheet()'); await x.logout(); await x.login('u2'); go(); await p;
  assert.ok(!x.calls.some(c => c[0] === 'open')); await x.w.eval('openProfileSheet()'); assert.ok(x.calls.some(c => c[0] === 'open'));
});

test('LINE 換憑證太久：別的登入已接手畫面就不打斷；沒有角色的人失敗後回到有登入按鈕的歡迎畫面', async () => {
  const mk = () => { const x = world({ owner: 'guest', flags: { login_choice_made: '1', line_state: JSON.stringify({ v: 's', t: Date.now() }) } }); x.w.location.search = '?code=c&state=s'; x.w.eval('_lineLoginPending = true'); return x; };
  const x = mk(); const real = x.w.setTimeout; x.w.setTimeout = (f, ms) => real(f, ms === 25000 ? 40 : ms);
  x.w.auth.signInWithCustomToken = () => new Promise(() => {}); x.w.eval('handleLineCallback()'); await tick(10);
  x.net.up = false; let asked = 0; x.net.onAsk = () => { asked++; return new Promise(() => {}); }; x.w.authChange({ uid: 'google:B' }); await tick(80);
  assert.equal(asked, 1); assert.ok(!x.calls.some(c => c[0] === 'busy' && c[1] === 'slow')); assert.ok(x.w.currentUser);
  const y = mk(); y.w.fetch = async () => { throw new Error('down'); }; await y.w.eval('handleLineCallback()');
  assert.equal(y.screen(), 'showWelcomeScreen'); assert.equal(y.store.has('login_choice_made'), false);
  const z = mk(); z.w.useRealDialog(); z.w.eval("void _loginBusy('slow')"); z.w.document.getElementById('login-busy-reload').onclick(); assert.equal(z.store.has('login_choice_made'), false);
});

test('登入後連主畫面都打不開（內容檔沒載到）：給「重新整理」，不會永遠停在沒有按鈕的讀取中', async () => {
  const x = world({ local: null, owner: 'guest', cloud: { u1: player(['GEN1']) } });
  x.w.showMainAppScreen = () => { throw new Error('SCHEDULE is not defined'); };
  await x.login('u1');
  assert.deepEqual(x.calls.filter(c => c[0] === 'busy').pop(), ['busy', 'slow']);
  assert.deepEqual(x.keys('u1'), ['GEN1'], '雲端進度不受影響');
  const y = world({ local: null, owner: 'guest', cloud: { u1: player(['GEN1']) } }); await y.login('u1');
  assert.deepEqual(y.calls.filter(c => c[0] === 'busy').pop(), ['busy', null], '對照：正常時會放行');
});

test('登入擋板在的時候，底下整頁不能操作（鍵盤、讀屏）；關掉就恢復', () => {
  const x = world({ local: OLD_GUEST, owner: 'guest' }), page = { id: 'main-app' }, guard = { id: 'login-busy' };
  x.w.document.body.children = [page, guard];
  x.w.useRealDialog();
  x.w.eval("void _loginBusy('loading')"); assert.equal(page.inert, true); assert.ok(!guard.inert);
  x.w.eval("void _loginBusy('failed')"); assert.equal(page.inert, true);
  x.w.eval('_lineLoginPending = true; void _loginBusy(null)'); assert.equal(page.inert, true, 'LINE 登入還在進行，不能放行');
  x.w.eval('_lineLoginPending = false; void _loginBusy(null)'); assert.equal(page.inert, false);
});

test('新閱讀頁的通知：雲端同步完才通知；就算畫面更新出錯，存檔照樣成功（2026-12-24）', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']) } });
  await x.login('u1'); x.calls.length = 0;
  assert.equal(await x.finish('NUM9'), true);
  assert.ok(x.calls.some(c => c[0] === 'readerRefresh'), '同步後要通知');
  x.net.refreshThrows = true;
  assert.equal(await x.finish('NUM20'), true, '畫面出錯不影響存檔結果');
  assert.deepEqual(x.keys('u1'), ['GEN1', 'NUM20', 'NUM9']);
  x.net.refreshThrows = false; x.calls.length = 0;
  assert.equal(await x.finish('NUM26'), true); assert.ok(x.calls.some(c => c[0] === 'readerRefresh'), '之後照常通知');
});

test('applyWear：兩支手機同時換不同部位，同步後兩邊都保留', async () => {
  const a = world({ cloud: { u1: player(['GEN1']) } });
  const b = world({ shared: a.C });
  await a.login('u1'); await b.login('u1');
  a.net.slow = b.net.slow = 20;
  assert.equal(a.w.eval("applyWear({hat:'👑'}).changed.join()"), 'hat');
  assert.equal(b.w.eval("applyWear({item:'📖'}).changed.join()"), 'item');
  await Promise.all([a, b].map(x => x.w.eval('flushToFirestore()')));
  for (const x of [a, b]) await x.w.eval("loadFromFirestore('u1')");
  for (const s of [a.state(), b.state(), a.cloud.u1]) {
    assert.equal(s.hat, '👑');
    assert.equal(s.item, '📖');
  }
});

// ── 新首頁掛回來（C1 前置，2026-12-30）：每一條登入／未登入的路都要通知，而且通知時資料已經是現在這個人的 ──
const backs = x => x.calls.filter(c => c[0] === 'back');
test('同一個人回訪：不等雲端讀完就掛回來，讀完再通知一次', async () => {
  const x = world({ local: player(['NUM4']), owner: 'u1', cloud: { u1: player(['NUM4']) } }); x.net.slow = 60;
  const p = x.w.authChange({ uid: 'u1' }); await tick(5);
  assert.deepEqual(backs(x), [['back', 'u1', 'u1', '甲', false]]); await p; assert.equal(backs(x).length, 2);
});
test('訪客開啟、登出換回訪客、換成別的帳號：最後都有掛回來，過程中不會拿上一個人的資料', async () => {
  const x = world({ local: player(['NUM4'], { name: '訪客' }), owner: 'guest', cloud: { u1: player(['NUM5']), u2: player(['NUM6'], { name: '乙' }) } });
  await x.logout(); assert.deepEqual(backs(x), [['back', null, 'guest', '訪客', false]]);
  await x.login('u1'); assert.deepEqual(backs(x).at(-1), ['back', 'u1', 'u1', '甲', false]);
  await x.login('u2'); assert.deepEqual(backs(x).at(-1), ['back', 'u2', 'u2', '乙', false]);
  await x.logout(); assert.deepEqual(backs(x).at(-1), ['back', null, 'guest', '訪客', false]);
  for (const [, uid, owner] of backs(x)) assert.equal(owner, uid || 'guest');
  const last = x.calls.map(c => c[0]); assert.ok(last.lastIndexOf('back') > last.lastIndexOf('busy'), '擋板收掉之後才通知');
});
test('LINE 登入失敗：放開擋板後掛回來', async () => {
  const x = world({ local: player(['NUM4'], { name: '訪客' }), owner: 'guest', flags: { line_state: 'x' } });
  x.w.location.search = '?code=c&state=s'; x.w.eval('_lineLoginPending = true'); await x.w.eval('handleLineCallback()');
  assert.deepEqual(backs(x), [['back', null, 'guest', '訪客', false]]);
});
test('手上還是上一個人的進度時不掛回來：LINE 驗證失敗但登入通知還沒到、換人換到一半出錯', async () => {
  const x = world({ local: player(['NUM4']), owner: 'u1' });
  x.w.location.search = '?code=c&state=s'; x.w.eval('_lineLoginPending = true'); await x.w.eval('handleLineCallback()');
  assert.equal(x.w.eval('_lineLoginPending'), false); assert.deepEqual(backs(x), []);
  const y = world({ local: player(['NUM4']), owner: 'u1', cloud: { u2: player(['NUM6'], { name: '乙' }) } });
  y.w.eval('switchToOwner = () => { throw new Error("空間不足"); }'); await y.login('u2');
  assert.equal(y.state().name, '甲'); assert.deepEqual(backs(y), []);
});
