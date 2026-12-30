// 全部重置之前先存好、存不好先問（2026-12-31 存檔遺失修復）
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const app = require('node:fs').readFileSync(require('node:path').join(__dirname, '../app.js'), 'utf8');
const fn = n => { const i = app.indexOf('function ' + n + '('); assert.ok(i > 0, n); return (app.slice(i - 6, i) === 'async ' ? 'async ' : '') + app.slice(i, app.indexOf('\n}', i) + 2); };

const resetBox = (o = {}) => {
  const keys = app.match(/const LS_KEYS = \[[\s\S]*?\];/)[0], store = new Map([['bible_state', '{}'], ['refl_pending_v1:a', '[]'], ['sheepfold', 'x']]);
  const box = m => ({ removeItem: k => m.delete(k), getItem: k => m.get(k) ?? null });
  const w = vm.createContext({ localStorage: box(store), _whoNow: () => 'a', closeOverlay() {}, canResetProgress: () => true, location: { reload: () => w.reload++ }, reload: 0, moved: 0, asked: 0, sent: 0, yes: false, drift: false,
    currentUser: { uid: 'a' }, _authSeq: 1, _ownerDrifted: () => w.drift, _lastSynced: 'x', _syncShot: () => 'x', showToast() {}, resendNow: async () => { w.sent++; await null; w.during?.(); },
    _chMem: {}, _reflMem: {}, _achPending: {}, confirm: () => { w.asked++; w.asking?.(); return w.yes; }, _memToPhone: () => { w.moved = store.has('bible_state') ? -1 : 1; }, ...o });
  vm.runInContext(keys + '\nlet _resetting = false;\n' + fn('doReset'), w);
  return { w, store, go: () => vm.runInContext("doReset('all')", w), kept: () => [w.reload, store.size] };
};
test('全部清掉：待送的默想與別的遊戲的存檔留著；默想還沒存好先問', async () => {
  const x = resetBox({ _reflMem: { a: [{}] } }); await x.go(); assert.deepEqual([x.w.asked, ...x.kept()], [1, 0, 3], '默想還沒存好：先問，不要就什麼都不動');
  x.w.yes = true; await x.go(); assert.deepEqual([...x.store.keys()], ['refl_pending_v1:a', 'sheepfold']); assert.equal(x.w.reload, 1); assert.equal(x.w.moved, 1, '清完才把只在記憶體的待送搬進手機');
});
test('全部重置與主進度：都存好就不多問；沒上雲端先再存一次，還是不行才問；訪客不補送（2026-12-31）', async () => {
  let x = resetBox(); await x.go(); assert.deepEqual([x.w.sent, x.w.asked, x.w.reload], [0, 0, 1]);
  x = resetBox({ _lastSynced: '' }); x.w.during = () => { x.w._lastSynced = 'x'; }; await x.go(); assert.deepEqual([x.w.sent, x.w.asked, x.w.reload], [1, 0, 1], '補上了就不必嚇人');
  x = resetBox({ _lastSynced: '' }); await x.go(); assert.deepEqual([x.w.sent, x.w.asked, ...x.kept()], [1, 1, 0, 3], '只有主進度沒送到，也要問');
  x = resetBox({ _lastSynced: '', currentUser: null }); await x.go(); assert.deepEqual([x.w.sent, x.w.asked, x.w.reload], [0, 0, 1]);
});
test('全部重置等待時：連按只跑一次；換人、別的分頁換了帳號，一個字都不清（2026-12-31）', async () => {
  let x = resetBox({ _lastSynced: '' }); await Promise.all([x.go(), x.go()]); assert.deepEqual([x.w.sent, x.w.asked], [1, 1]); await x.go(); assert.equal(x.w.sent, 2, '等完可以再按');
  for (const change of [w => { w._whoNow = () => 'b'; }, w => { w._authSeq++; }, w => { w.drift = true; }]) {
    x = resetBox({ _lastSynced: '', yes: true }); x.w.during = () => change(x.w); await x.go(); assert.deepEqual([x.w.asked, ...x.kept()], [0, 0, 3]);
    x = resetBox({ _lastSynced: '', yes: true }); x.w.asking = () => change(x.w); await x.go(); assert.deepEqual([x.w.asked, ...x.kept()], [1, 0, 3], '問的時候才換人也不清');
  }
});
test('全部重置：還沒上雲端的成就會一起被清掉，所以先補存、不行就問', async () => {
  let x = resetBox({ _achPending: { a: { first: 1 } } }); await x.go(); assert.deepEqual([x.w.sent, x.w.asked, ...x.kept()], [1, 1, 0, 3]);
  x = resetBox({ _achPending: { a: { first: 1 } } }); x.w.during = () => { x.w._achPending = { a: {} }; }; await x.go(); assert.deepEqual([x.w.sent, x.w.asked, x.w.reload], [1, 0, 1]);
});
