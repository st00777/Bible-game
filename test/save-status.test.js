// 存檔修復版（2026-12-27）：手機與雲端都存失敗時照實顯示、一直補送；默想領取時存最後一版。
// 這裡用假的手機儲存與假雲端跑 app.js 真正的函式；完整流程另有 tools/reliability/harness.html S20–S37。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const core = require('../core.js');
const ROOT = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8'), html = fs.readFileSync(path.join(ROOT, 'bible-game-v2.html'), 'utf8');
const between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i >= 0 && j > i, `app.js 找不到區段：${a}`); return app.slice(i, j); };
const SRC = [
  between('const CHAPTER_SAVE_TIMEOUT_MS', '// 一章一次交易'), between('// 新成就：手機寫不進', 'let achievementQueue = [];'),
  between('const REFL_SAVE_TIMEOUT_MS', '// 寫一篇到 reflections'), between('// ── 默想的每一版', '// ══ COMPLETE'),
  between('let _finalizing = null;', 'async function _finalizeOnce('),
].join('\n');
const wait = (ms = 0) => new Promise(r => setTimeout(r, ms));

function world({ uid = 'u1' } = {}) {
  const store = new Map(), net = { full: false, fail: false, docs: {} }, els = {}, calls = [];
  const el = id => (els[id] ||= { id, value: '', hidden: true, textContent: '', dataset: {}, readOnly: false });
  const w = {
    ...core, console: { warn() {} }, setTimeout: () => 1, clearTimeout() {}, Promise, JSON, Object, Map, Set, Math, Date, String,
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { if (net.full) throw new Error('quota'); store.set(k, String(v)); }, removeItem: k => store.delete(k) },
    document: { getElementById: el, body: { classList: { contains: () => false } } }, location: { reload: () => calls.push('reload') }, _loginBusy: m => { calls.push('busy:' + m); },
    currentUser: uid ? { uid } : null, selectedChapter: 'NUM4', _chapterSession: 1, _authSeq: 1, _localKept: true, _ownerVolatile: false, _memOwner: uid || 'guest', _mainDirty: false, _mainSaved: { uid: null, keys: new Set() },
    unlockedAchievements: {}, stateBelongsToCurrentUser: () => true, lastReflId: null, lastReflKey: null, _retryDelay: () => 1, SYNC_RETRY_MS: 1, _withTimeout: p => p, isChapterDone: () => false,
    flushReflPending: async () => {}, flushChapterPending: async () => {}, db: { collection: () => ({ doc: () => ({ collection: () => ({ doc: () => ({ set: async d => { if (net.fail) throw new Error('denied'); net.ach = d; } }) }) }) }) },
  };
  vm.createContext(w); vm.runInContext(SRC, w);
  const run = s => vm.runInContext(s, w);
  w._writeReflDoc = async (u, p) => { await wait(); if (net.fail) throw new Error('denied'); (net.docs[p.key] ||= {})[p.id] = p.text; run('_reflCloud').add(`${u}|${p.key}|${p.id}`); };
  return { w, run, net, store, els, calls, texts: k => Object.values(net.docs[k] || {}) };
}
const entry = (key, extra) => ({ key, opId: 'op' + key, date: '2026-12-27', hasReflection: false, statsInc: { totalDays: 1 }, ...extra });

test('同樣的字重按、改了又改回去：沿用同一個識別碼，雲端只有一篇；改過字才多一篇', async () => {
  const x = world(); const a = await x.run("saveReflVersion('甲')"), id = x.w.lastReflId;
  assert.equal(a, 'cloud'); await x.run("saveReflVersion('乙')"); assert.notEqual(x.w.lastReflId, id);
  await x.run("saveReflVersion('甲')"); assert.equal(x.w.lastReflId, id, '日記要記回這一版');
  assert.deepEqual(x.texts('NUM4'), ['甲', '乙']);
});
test('兩邊都失敗：回 false、不留在待送；恢復後同樣的字只多一篇', async () => {
  const x = world(); x.net.full = x.net.fail = true;
  for (let i = 0; i < 3; i++) assert.equal(await x.run("saveReflVersion('甲')"), false);
  assert.equal(x.run("_readReflPending('u1')").length, 0); x.net.fail = false;
  assert.equal(await x.run("saveReflVersion('甲')"), 'cloud'); assert.deepEqual(x.texts('NUM4'), ['甲']);
});
test('兩邊都失敗的默想留在這一頁、照帳號分開：算「只在記憶體」；手機有空間就搬進手機、雲端收到就放掉（2026-12-31）', async () => {
  const x = world(), mem = u => x.run(`(_reflMem['${u}'] || []).map(p => p.text).join()`); x.net.full = x.net.fail = true;
  assert.equal(x.run('_onlyInMemory()'), false); await x.run("saveReflVersion('甲')"); await x.run("saveReflVersion('甲')");
  assert.equal(mem('u1'), '甲', '同一版不重複'); assert.equal(x.run('_onlyInMemory()'), true); assert.equal(x.run('_needResend()'), true);
  x.w.currentUser = { uid: 'u2' }; assert.deepEqual([x.run("_allReflPending('u2').length"), x.run('_needResend()'), x.run('_onlyInMemory()')], [0, false, true], '換了人：不算乙的，但還不能放掉');
  x.net.full = false; x.run('reloadForOwner()'); assert.equal(x.calls.at(-1), 'reload'); assert.equal(mem('u1'), ''); assert.deepEqual(x.run("_readReflPending('u1').map(p => p.text).join()"), '甲'); assert.equal(x.run("_readReflPending('u2').length"), 0);
  const y = world(); y.net.full = y.net.fail = true; await y.run("saveReflVersion('乙')"); y.net.fail = false; assert.equal(await y.run("saveReflVersion('乙')"), 'cloud'); assert.equal(y.run('_onlyInMemory()'), false); assert.deepEqual(y.texts('NUM4'), ['乙']);
});
test('雲端失敗、手機正常：留在待送；默想滿 50 篇時不丟舊的，改說存不進', async () => {
  const x = world(); x.net.fail = true; assert.equal(await x.run("saveReflVersion('甲')"), 'phone'); assert.equal(x.run("_readReflPending('u1')").length, 1);
  x.run("_writeReflPending('u1', Array.from({ length: 50 }, (_, i) => ({ key: 'GEN1', id: 'q' + i, text: 't', ts: 1 })))");
  assert.equal(await x.run("saveReflVersion('乙')"), false); assert.equal(x.run("_readReflPending('u1')").length, 50);
});
test('識別碼維持時間字串（歷史照它排序），同一毫秒存兩版也不會撞號', () => {
  const x = world(); x.w.Date = { now: () => 1767000000000 };
  const ids = x.run('[_newReflId(), _newReflId(), _newReflId()].join()'); assert.equal(ids, '1767000000000,1767000000001,1767000000002');
});
test('章紀錄：手機寫不進就留在記憶體、照帳號分開；有空間後寫回手機；滿 200 筆不丟舊的', () => {
  const x = world(); x.net.full = true; const put = (u, e) => x.run(`_writeChapterPending('${u}', upsertChapterPending(_readChapterPending('${u}'), ${JSON.stringify(e)}))`);
  assert.equal(put('u1', entry('NUM4')), false); assert.deepEqual([x.run("_readChapterPending('u1').length"), x.run("_readChapterPending('u2').length"), x.run("_chapterInPhone('u1','NUM4')")], [1, 0, false]);
  x.net.full = false; assert.equal(put('u1', entry('NUM5')), true); assert.equal(x.run("_chapterInPhone('u1','NUM4') && _chapterInPhone('u1','NUM5')"), true);
  x.net.full = true; x.run("_writeChapterPending('u1', removeChapterPending(_readChapterPending('u1'), 'NUM4', 'opNUM4'))");
  assert.equal(x.run("_readChapterPending('u1').map(p => p.key).join()"), 'NUM5', '送達了但手機刪不掉：這一頁不再當成待送');
  x.net.full = false; x.run("_writeChapterPending('u1', Array.from({ length: 200 }, (_, i) => ({ key: 'K' + i, opId: 'o' + i, date: 'd', statsInc: {} })))");
  assert.equal(put('u1', entry('NEW')), false); assert.deepEqual([x.run("_readChapterPending('u1').length"), x.run("_chapterInPhone('u1','K0')"), x.run("_chapterInPhone('u1','NEW')")], [201, true, false]);
});
test('存好了沒：逐項判定、取最差的一項；只在記憶體也算還沒存好', () => {
  const x = world(), s = () => x.run('saveStateNow()'); assert.equal(s(), null);
  x.run("watchChapterSave('NUM4', 'r1')"); x.run(`_writeChapterPending('u1', [${JSON.stringify(entry('NUM4'))}]); _writeReflPending('u1', [{ key: 'NUM4', id: 'r1', text: 't', ts: 1 }])`);
  assert.equal(s(), 'phone'); x.w._mainSaved = { uid: 'u1', keys: new Set(['NUM4']) }; assert.equal(s(), 'phone', '只有主進度好了不能說全部存好');
  x.run("_writeChapterPending('u1', []); _markSaved('u1', 'NUM4')"); assert.equal(s(), 'phone', '默想還沒到');
  x.run("_writeReflPending('u1', []); _reflCloud.add('u1|NUM4|r1'); _saveWatch.checking = 1"); assert.equal(s(), 'checking', '新成就還沒判定完');
  x.run('_saveWatch.checking = 0'); assert.equal(s(), 'saved');
  x.w._mainSaved = { uid: 'u1', keys: new Set() }; x.w._localKept = false; assert.equal(s(), 'unsaved'); x.w._localKept = true; x.w._ownerVolatile = true; assert.equal(s(), 'unsaved', '進度寫進手機、但沒記住是誰的，不算');
});
test('舊的那次送達、補了默想的新版還在待送：不說已存好；雲端是沒有文字的舊紀錄：照實說日記看不到', () => {
  const x = world(), s = () => x.run('saveStateNow()'); x.w._mainSaved = { uid: 'u1', keys: new Set(['NUM4']) };
  x.run(`watchChapterSave('NUM4', 'r1'); _reflCloud.add('u1|NUM4|r1'); _markSaved('u1', 'NUM4', 'create'); _writeChapterPending('u1', [${JSON.stringify(entry('NUM4', { hasReflection: true, reflId: 'r1' }))}])`);
  assert.equal(s(), 'phone'); x.run("_writeChapterPending('u1', [])"); assert.equal(s(), 'saved');
  x.run("_saveWatch.saved.clear(); _markSaved('u1', 'NUM4', 'noop-notext')"); assert.equal(s(), 'partial'); assert.match(x.run('SAVE_TEXT.partial'), /日記列表會先顯示那一筆/);
});
test('斷網時同一筆不重複排隊；默想超過上限時，減少仍寫得進去', async () => {
  const x = world(); let n = 0, go; const send = () => { n++; return new Promise(r => { go = r; }); }; x.w.send = send;
  x.run("_sendOnce('a', send); _sendOnce('a', send); _sendOnce('b', send)"); assert.equal(n, 2); go(); await wait(); x.run("_sendOnce('b', send)"); assert.equal(n, 3);
  x.store.set('refl_pending_v1:u1', JSON.stringify(Array.from({ length: 52 }, (_, i) => ({ key: 'G', id: 'q' + i, text: 't', ts: 1 }))));
  assert.equal(x.run("_writeReflPending('u1', removeReflPending(_readReflPending('u1'), 'G', 'q0'))"), true); assert.equal(x.run("_readReflPending('u1').length"), 51);
});
test('擋板：歸屬變回自己就收起來並重跑登入處理；都存好了就重新整理', async () => {
  const x = world(); let drifted = true; const settle = []; Object.assign(x.w, { _ownerDrifted: () => drifted, _runSettle: async u => { settle.push(u.uid); } });
  x.net.full = true; x.run(`_writeChapterPending('u1', [${JSON.stringify(entry('NUM4'))}]); reloadForOwner()`); assert.deepEqual(x.calls, ['busy:drift']);
  x.run('_checkDrift()'); assert.deepEqual(x.calls, ['busy:drift'], '還沒存好、也還不是自己的：繼續擋');
  drifted = false; x.w.currentUser = { uid: 'u2' }; x.run('_checkDrift()'); assert.deepEqual([x.calls.length, settle.length], [1, 0], '歸屬先變回來、本頁還登入著別人：繼續擋，不能拿乙重跑登入');
  x.w.currentUser = { uid: 'u1' }; x.run('_checkDrift()'); assert.deepEqual([x.calls.at(-1), settle.join()], ['busy:null', 'u1']);
  drifted = true; x.run("reloadForOwner(); _chMem.u1 = []; _checkDrift()"); assert.equal(x.calls.at(-1), 'reload');
  const g = world(); g.w.state = { setup: true }; let back = 0; Object.assign(g.w, { _ownerDrifted: () => false, _whoNow: () => 'guest', _memOwner: 'guest', currentUser: null, _homeBack: () => { back++; } });
  g.run("_driftHeld = true; _checkDrift()"); assert.equal(back, 1, '訪客沒有登入流程可跑，要直接讓新首頁掛回來');
});
test('登出與 LINE 登入前都先查「只在記憶體裡的進度」', () => {
  const src = between('async function _askLogout(', 'let _lineLoginPending = false;');
  assert.equal((src.match(/_askLogout\(/g) || []).length, 3); assert.equal((src.match(/auth\.signOut\(\)/g) || []).length, 1, '登出只有這一個出口');
  assert.ok(src.indexOf('_onlyInMemory() && !confirm(') < src.indexOf('location.href =')); assert.match(src, /await resendNow\(\)/);
});
test('提示跟著帳號走：換人就看不到；訪客不說等待同步、不說已存好', () => {
  const x = world(); x.run("watchChapterSave('NUM4', null)"); x.w.currentUser = { uid: 'u2' }; assert.equal(x.run('saveStateNow()'), null);
  const g = world({ uid: null }); g.run("watchChapterSave('NUM4', 'guest'); renderSaveState()"); const t = g.els['save-state'].textContent;
  assert.match(t, /已存在這支手機/); assert.match(t, /默想不會保存/); assert.doesNotMatch(t, /補上|已存好/);
  g.w._localKept = false; g.run('renderSaveState()'); assert.match(g.els['save-bar'].textContent, /還沒存好/); assert.equal(g.els['save-bar'].hidden, false);
});
test('文字不得承諾「關掉也不會遺失」；存在手機的不能說已存好', () => {
  const T = world().run('SAVE_TEXT'); assert.match(T.unsaved, /先別關掉/); for (const k of ['unsaved', 'phone', 'guest', 'checking']) assert.doesNotMatch(T[k], /已存好|不會遺失|不會不見/);
});
test('成就：手機寫不進照樣送雲端；雲端失敗留著，之後補上才清掉', async () => {
  const x = world(); x.net.full = true; x.w.unlockedAchievements = { first_step: 't1' }; x.run("saveUnlocked(['first_step'])"); await wait(5);
  assert.equal(x.net.ach.unlockedAt.first_step, 't1'); assert.equal(x.run("Object.keys(_achPending.u1).length"), 0);
  x.net.fail = true; x.w.unlockedAchievements.streak_3 = 't2'; x.run("saveUnlocked(['streak_3'])"); await wait(5); assert.equal(x.run("Object.keys(_achPending.u1).join()"), 'streak_3');
  x.net.fail = false; await x.run('flushAchPending()'); assert.equal(x.run("Object.keys(_achPending.u1).length"), 0);
});
test('別的分頁換了帳號：這一頁有只在記憶體裡的東西就先擋下，沒有才重新整理', () => {
  const x = world(); x.run('reloadForOwner()'); assert.deepEqual(x.calls, ['reload']);
  x.net.full = true; x.run(`_writeChapterPending('u1', [${JSON.stringify(entry('NUM4'))}]); reloadForOwner()`); assert.deepEqual(x.calls, ['reload', 'busy:drift']);
  x.net.full = false; x.run('reloadForOwner()'); assert.equal(x.calls.at(-1), 'reload', '有空間了：先寫回手機再重新整理'); assert.equal(x.run("_phoneChapters('u1').length"), 1);
});
test('領取上鎖：同一次開章連點只跑一次；跑完或取消都解鎖，等待中不能改字', async () => {
  const x = world(); let go, n = 0; x.w.selectedChapter = 'NUM4'; x.w.isChapterDone = () => false; x.w._openUndone = true; x.w._reflWrote = x.w.reflSubmitted = false; x.w._reflEditStart = null; x.w.document.getElementById = id => (/^refl-(card|locked-note)$/.test(id) ? null : (x.els[id] ||= { value: '' })); x.run(app.slice(app.indexOf('function _lockRefl() {'), app.indexOf('let _chapterSession = 0;'))); x.w._finalizeOnce = () => { n++; return new Promise(r => { go = r; }); };
  const p = x.run('finalizeCompletion()'); assert.equal(await x.run('finalizeCompletion()'), false); assert.equal(n, 1); assert.equal(x.els['refl-text'].readOnly, true);
  go(false); assert.equal(await p, false); assert.equal(x.els['refl-text'].readOnly, false); x.run('finalizeCompletion()'); assert.equal(n, 2);
});
test('頁面：領獎畫面與頁面底部都有讀屏聽得到的狀態列', () => {
  for (const id of ['save-state', 'save-bar']) assert.match(html, new RegExp(`<div class="${id}" id="${id}" role="status" aria-live="polite" hidden></div>`));
  assert.ok(html.indexOf('id="save-bar"') > html.indexOf('id="reward-overlay"'));
});

// 補送用真正的 flushReflPending（world 其他測試把它換成空的）
const FLUSH = between('let _reflFlushing = null;', "window.addEventListener('online', flushReflPending);");
function flushWorld() {
  const x = world(); x.toasts = []; x.w.showToast = t => x.toasts.push(t); x.w._refusedOne = () => false; x.w._tellHome = () => {}; x.timers = 0; x.w.setTimeout = () => ++x.timers;
  x.w._reflLate = x.run('typeof _reflLate === "undefined" ? new Map() : _reflLate'); x.w._reflDraftOwner = 'u1'; vm.runInContext(FLUSH, x.w); x.as = u => { x.w.currentUser = u && { uid: u }; };
  x.sent = []; const real = x.w._writeReflDoc; x.w._writeReflDoc = async (u, p) => { x.sent.push([u, p.id]); return real(u, p); };
  return x;
}
test('默想兩邊都失敗後自動補送：會排重送、只送給本人、同一個識別碼、送完清乾淨；晚存那一版改成已存好', async () => {
  const x = flushWorld(); x.net.full = x.net.fail = true; x.w._reflLate.set('NUM4', { raw: '甲', bad: true });
  await x.run("saveReflVersion('甲')"); const id = x.w.lastReflId; assert.ok(x.timers > 0, '失敗就排重送'); assert.equal(x.run('saveStateNow()'), 'unsaved');
  x.as('u2'); x.net.fail = false; x.sent.length = 0; await x.run('flushReflPending()'); assert.deepEqual(x.sent, [], '乙登入時不送甲的'); assert.equal(x.run('_onlyInMemory()'), true);
  x.as('u1'); await x.run('flushReflPending()'); assert.deepEqual(x.sent, [['u1', id]]); assert.deepEqual(x.texts('NUM4'), ['甲']); assert.equal(x.run('_onlyInMemory() || _needResend()'), false); assert.equal(x.w._reflLate.get('NUM4').bad, false); assert.equal(x.toasts.length, 1);
  assert.equal(await x.run("saveReflVersion('甲')"), 'cloud'); assert.deepEqual(x.texts('NUM4'), ['甲'], '同樣的字再送不多一篇');
});
test('補送到一半換人就停，剩下的留著；換了人手機才有空間，也搬進本人的待送；重寫同一段字沿用識別碼', async () => {
  const x = flushWorld(); x.net.full = x.net.fail = true; await x.run("saveReflVersion('甲一')"); await x.run("saveReflVersion('甲二')"); const id2 = x.w.lastReflId;
  x.net.fail = false; x.sent.length = 0; const p = x.run('flushReflPending()'); x.as('u2'); await p; assert.equal(x.sent.length, 1); assert.deepEqual(x.run("_allReflPending('u1').map(q => q.text).join()"), '甲二');
  x.net.full = false; await x.run('flushReflPending()'); assert.equal(x.run('_onlyInMemory()'), false); assert.equal(x.run("_readReflPending('u1').map(q => q.text).join()"), '甲二'); assert.equal(x.run("_readReflPending('u2').length"), 0); assert.equal(x.sent.length, 1);
  x.as('u1'); x.run('_reflVersions.clear()'); await x.run("saveReflVersion('甲二')"); assert.equal(x.w.lastReflId, id2); assert.deepEqual(x.texts('NUM4'), ['甲一', '甲二']);
});
test('提示照實：別章的默想只在記憶體→未存；搬進手機→在手機，不說已存好；送上雲端才解除；手機滿但雲端成功不留警告', async () => {
  const x = flushWorld(), S = () => x.run('saveStateNow()'), bar = () => x.w.document.getElementById('save-bar');
  x.net.full = x.net.fail = true; await x.run("saveReflVersion('乙')"); assert.equal(S(), 'unsaved');
  x.net.full = false; x.run('_memToPhone()'); assert.equal(S(), 'phone'); assert.equal(bar().dataset.s, 'phone');
  x.net.fail = false; await x.run('flushReflPending()'); assert.equal(S(), null);
  const z = flushWorld(), seen = []; z.net.full = z.net.fail = true; await z.run("saveReflVersion('丁')"); z.w._spy = s => seen.push(s); z.run('{ const f = renderSaveState; renderSaveState = () => { f(); _spy(saveStateNow()); }; }'); await z.run("saveReflVersion('丁')"); assert.ok(seen.every(s => s === 'unsaved'), '重送等待中不能閃出已存好：' + seen); assert.equal(z.run("_reflMem.u1.length"), 1);
  z.net.full = z.net.fail = false; await z.run("saveReflVersion('丁')"); assert.equal(seen.at(-1), null, '成功後最後一次畫的是沒有警告');
  const y = flushWorld(); y.net.full = true; const real = y.w._writeReflDoc; y.w._writeReflDoc = async (...a) => { await real(...a); y.run('renderSaveState()'); }; await y.run("saveReflVersion('丙')"); assert.equal(y.run('saveStateNow()'), null); assert.equal(y.w.document.getElementById('save-bar').hidden, true);
});
