// 換帳號時的兩個缺口（2026-12-31，叩叩審查）：擋板期間不收別人的進度、日記不留給下一個人；離開前再搬一次進手機
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), vm = require('node:vm');
const app = require('node:fs').readFileSync(require('node:path').join(__dirname, '../app.js'), 'utf8');
const cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return app.slice(i, j); };
function tab() {
  let on; const w = vm.createContext({ window: { addEventListener: (n, f) => { on = f; } }, localStorage: {}, state: { completed: { NUM4: 'x' } }, disk: { completed: { NUM5: 'y' } }, drifted: false, _driftHeld: false, _memOwner: 'a', unlockedAchievements: { x: 1 }, _reflDrafts: new Map([['NUM4', '舊草稿']]), _reflDraftOwner: 'guest', _chapterSession: 1, _finalizing: {}, currentUser: { uid: 'a' }, mine: true, grew: 0, drew: 0,
    loadState: () => structuredClone(w.disk), _ownerDrifted: () => w.drifted, stateBelongsToCurrentUser: () => w.mine, _growWith: o => { w.grew++; Object.assign(w.state.completed, o.completed); }, homeChanged: () => { w.drew++; }, _checkDrift() {}, reloadForOwner() {}, console, structuredClone, document: { getElementById: () => ({ style: {} }) }, renderAvatar() {} });
  vm.runInContext(cut("window.addEventListener('storage'", '// ══ UTILS'), w); return { w, fire: (v = '1') => on({ key: 'bible_state', newValue: v }), keys: () => Object.keys(w.state.completed).sort().join() };
}
test('手機上已經是別人的：這一頁的進度一個字都不換', () => { const x = tab(); x.w.drifted = x.w._driftHeld = true; x.fire(); assert.equal(x.keys(), 'NUM4'); assert.equal(x.w.drew, 0); });
test('換回本人、登入通知還沒到：手機那份和這一頁沒存好的合在一起', () => { const x = tab(); x.w._driftHeld = true; x.w.currentUser = null; x.fire(); assert.equal(x.keys(), 'NUM4,NUM5'); });
test('平常：登入者合併；訪客照另一個分頁的（可能是重置）', () => { let x = tab(); x.fire(); assert.equal(x.keys(), 'NUM4,NUM5'); x = tab(); x.w.currentUser = null; x.fire(); assert.equal(x.keys(), 'NUM5'); });
test('換人：日記清空、收起；上一個人晚到的結果不畫', async () => {
  const els = {}, el = id => els[id] ||= { innerHTML: '', value: '', show: false, classList: { contains: () => els[id].show } }, asks = [];
  const q = { collection: () => q, doc: () => q, orderBy: () => q, get: () => new Promise((ok, no) => asks.push({ ok, no })) };
  const w = vm.createContext({ document: { getElementById: el }, currentUser: { uid: 'a' }, _authSeq: 1, _ownerDrifted: () => false, stateBelongsToCurrentUser: () => true, _withTimeout: p => p, MAIN_DOC_TIMEOUT_MS: 1, db: q, track() {}, showToast() {}, console: { warn() {} }, openOverlay: id => { el(id).show = true; }, closeOverlay: id => { el(id).show = false; }, renderDiaryList: l => { el('diary-list').innerHTML = l.map(e => e.reflectionText).join(); } });
  vm.runInContext(cut('let diaryData = []', 'function renderDiaryList('), w); const run = s => vm.runInContext(s, w), docs = t => ({ forEach: f => f({ id: 'NUM4', data: () => ({ reflectionText: t }) }) });
  let p = run('openDiary()'); asks.shift().ok(docs('甲的話')); await p; assert.equal(el('diary-list').innerHTML, '甲的話'); el('diary-detail-content').innerHTML = '甲的話'; el('diary-detail-overlay').show = true;
  run('_dropDiary()'); assert.deepEqual([el('diary-list').innerHTML, el('diary-detail-content').innerHTML, el('diary-overlay').show, el('diary-detail-overlay').show, run('diaryData.length')], ['', '', false, false, 0]);
  for (const bad of [false, true]) { p = run('openDiary()'); run('_dropDiary()'); const a = asks.shift(); bad ? a.no(Error('x')) : a.ok(docs('甲的話')); await p; assert.equal(run('diaryData.length'), 0); assert.ok(!/甲|失敗/.test(el('diary-list').innerHTML)); }
  assert.match(app, /_dropDiary\(\); _dropMessages\(prevUser\); _achRead = null;/);
});
test('離開頁面（切走、關掉、重新整理）前，只在記憶體的再搬一次', () => {
  const on = {}, log = [], w = vm.createContext({ document: { hidden: true, addEventListener: (n, f) => { on[n] = f; } }, window: { addEventListener: (n, f) => { on[n] = f; } }, flushReflPending: () => log.push('flush'), _saveLate: () => log.push('late'), _memToPhone: () => log.push('phone') });
  vm.runInContext(cut("window.addEventListener('online', flushReflPending);", '// ── 寫默想、問 AI'), w); on.visibilitychange(); on.pagehide(); assert.deepEqual(log, ['late', 'phone', 'late', 'phone']); w.document.hidden = false; on.visibilitychange(); assert.equal(log.at(-1), 'flush');
});
test('訪客在別的分頁重置：擋著的這一頁不把舊進度合併回去；全部重置連成就也收掉；登入者的不動', () => {
  let x = tab(); x.w._driftHeld = true; x.w._memOwner = 'guest'; x.fire(); assert.equal(x.keys(), 'NUM5');
  x = tab(); x.w._memOwner = 'guest'; x.w.disk = { completed: {} }; x.fire(null); assert.deepEqual([x.keys(), Object.keys(x.w.unlockedAchievements).length, x.w._reflDrafts.size, x.w._reflDraftOwner, x.w._chapterSession, x.w._finalizing], ['', 0, 0, null, 2, null]);
  x = tab(); x.fire(null); assert.equal(x.keys(), 'NUM4'); x = tab(); x.w._memOwner = 'guest'; x.w.drifted = true; x.fire(null); assert.equal(x.keys(), 'NUM4');
});
