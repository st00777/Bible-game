// 新版畫面 × 交易存檔：接錯會怎樣、怎麼接才對（第七階段，2026-12-23）。
// 用 main-doc-sync.test.js 同一套假雲端跑 app.js 真的存檔函式；「接錯」的寫法取自實驗站第五、六階段的做法。
// 每一條「接錯」都斷言壞掉的結果：將來 app.js 改成擋得住時這裡會失敗，提醒更新整合契約 2.8 節。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, 'main-doc-sync.test.js');
const src = fs.readFileSync(file, 'utf8');
const head = src.slice(0, src.indexOf("\ntest('"));   // 只取前半的假環境，不重跑那邊的測試
const { world, makeCloud, player, tick } = new Function('require', '__dirname', head + '\nreturn { world, makeCloud, player, tick };')(p => (p.startsWith('.') ? require(path.join(__dirname, p)) : require(p)), __dirname);
const vm = require('../tools/phase7/view-model.js');
const crown = { emoji: '👑', name: 'c', slot: 'hat', chapter: 'GEN1' };
const withHat = hat => { const p = player(['GEN1'], { hat }); p.items.push(crown); return p; };
const relogin = async (C, uid) => { const x = world({ shared: C }); await x.login(uid); return x.state(); };   // 換一支全新的手機登入
// 正確寫法：意圖 → 改欄位＋標記「這支手機換過」→ saveState（和 saveWardrobe 相同）
const apply = (x, intent) => { if (!intent) return; const { field, value } = intent; x.w.eval(`state[${JSON.stringify(field)}] = ${JSON.stringify(value)}; if (currentUser) _wornDirty.add(${JSON.stringify(field)}); saveState();`); };

test('換裝接錯：只改 state 沒有標記 → 下一次同步被雲端舊的蓋回去', async () => {
  const x = world({ local: withHat(''), owner: 'u1', cloud: { u1: withHat('') } });
  await x.login('u1');
  x.w.eval("state.hat = '👑'; saveState();"); await x.w.eval('flushToFirestore()');
  assert.equal(x.state().hat, ''); assert.equal(x.cloud.u1.hat, '');
});

test('換裝接對：照 wearIntent 標記後存檔 → 雲端與另一支手機都看得到', async () => {
  const x = world({ local: withHat(''), owner: 'u1', cloud: { u1: withHat('') } });
  await x.login('u1');
  apply(x, vm.wearIntent(x.state(), 'hat', 'GEN1|hat|c|👑')); await x.w.eval('flushToFirestore()');
  assert.equal(x.cloud.u1.hat, '👑'); assert.equal((await relogin(x.C, 'u1')).hat, '👑');
});

test('卸下接錯：刪掉欄位（B 版的做法）→ 這支手機看似脫了，雲端沒變，重新登入又戴回來', async () => {
  const x = world({ local: withHat('👑'), owner: 'u1', cloud: { u1: withHat('👑') } });
  await x.login('u1');
  x.w.eval("delete state.hat; _wornDirty.add('hat'); saveState();"); const n = x.net.writes; await x.w.eval('flushToFirestore()'); await x.finish('NUM5');
  assert.equal(x.state().hat, undefined, '這支手機上看起來脫掉了'); assert.ok(x.net.writes > n, '確實寫過雲端');
  assert.equal(x.cloud.u1.hat, '👑'); assert.equal((await relogin(x.C, 'u1')).hat, '👑');
});

test('卸下接對：寫回沒穿時的值 → 兩邊都脫下來', async () => {
  const x = world({ local: withHat('👑'), owner: 'u1', cloud: { u1: withHat('👑') } });
  await x.login('u1');
  apply(x, vm.wearIntent(x.state(), 'hat', null)); await x.w.eval('flushToFirestore()');
  assert.equal(x.cloud.u1.hat, ''); assert.equal((await relogin(x.C, 'u1')).hat, '');
});

test('自己加欄位（例如 equip）：不會上雲端，換手機就不見', async () => {
  const x = world({ local: withHat(''), owner: 'u1', cloud: { u1: withHat('') } });
  await x.login('u1');
  x.w.eval("state.equip = { hat: 'GEN1|hat|c|👑' }; saveState();"); await x.w.eval('flushToFirestore()'); await x.finish('NUM5');
  assert.ok(x.state().equip, '這支手機上有'); assert.deepEqual(x.keys('u1'), ['GEN1', 'NUM5'], '其他進度確實上了雲端');
  assert.equal(x.cloud.u1.equip, undefined); assert.equal((await relogin(x.C, 'u1')).equip, undefined);
});

test('抓著舊的 state 不放：換帳號後那份還是上一個人的', async () => {
  const x = world({ local: player(['GEN1']), owner: 'u1', cloud: { u1: player(['GEN1']), u2: player(['NUM1'], { name: '乙' }) } });
  await x.login('u1');
  x.w.eval('globalThis.held = state');
  await x.logout(); await x.login('u2');
  assert.deepEqual(x.w.eval('Object.keys(held.completed)').join(), 'GEN1'); assert.deepEqual(x.mine(), ['NUM1']);   // 每次重畫都要重新取
  assert.deepEqual(Object.keys(x.cloud.u2.completed), ['NUM1']);
});

test('自己讀寫手機儲存：下次存檔會併進來的只有會增加的欄位，換裝會被蓋掉', async () => {
  const x = world({ local: withHat(''), owner: 'u1', cloud: { u1: withHat('') } });
  await x.login('u1');
  const mine = JSON.parse(x.store.get('bible_state')); mine.hat = '👑'; x.store.set('bible_state', JSON.stringify(mine));
  x.w.eval('saveState()');
  assert.equal(JSON.parse(x.store.get('bible_state')).hat, '');
});

test('沒有真的換就不能送：把畫面上的舊值再送一次，會脫掉另一支手機剛戴上的帽子', async () => {
  const run = async careful => {
    const C = makeCloud({ u1: withHat('') }), a = world({ local: withHat(''), owner: 'u1', shared: C }), b = world({ local: withHat(''), owner: 'u1', shared: C });
    await a.login('u1'); await b.login('u1');
    apply(b, vm.wearIntent(b.state(), 'hat', 'GEN1|hat|c|👑')); await b.w.eval('flushToFirestore()');
    apply(a, careful ? vm.wearIntent(a.state(), 'hat', null) : { field: 'hat', value: '' });   // a 還不知道 b 戴了帽子，本來就沒戴
    await a.finish('NUM4'); return C.docs.u1.hat;
  };
  assert.equal(await run(false), '', '接錯：帽子被脫掉'); assert.equal(await run(true), '👑', '接對：帽子還在');
});

test('雲端合併進來是原地改、不是換一份：不能靠「物件換了沒」判斷要不要重畫', async () => {
  const C = makeCloud({ u1: player(['GEN1']) }), a = world({ local: player(['GEN1']), owner: 'u1', shared: C }), b = world({ local: player(['GEN1']), owner: 'u1', shared: C });
  await a.login('u1'); await b.login('u1');
  a.w.eval('globalThis.held = state'); await b.finish('NUM4'); await a.finish('NUM5');
  assert.equal(a.w.eval('held === state'), true); assert.deepEqual(a.mine(), ['GEN1', 'NUM4', 'NUM5']);
});

test('同一帳號兩支手機：完成與換裝的寫入同時在路上，進度取聯集、換裝保留，兩支都看得到', async () => {
  const C = makeCloud({ u1: withHat('') });
  const a = world({ local: withHat(''), owner: 'u1', shared: C }), b = world({ local: withHat(''), owner: 'u1', shared: C });
  await a.login('u1'); await b.login('u1');
  a.net.slow = b.net.slow = 20;   // 兩邊都先讀到舊版，再搶著寫
  apply(b, vm.wearIntent(b.state(), 'hat', 'GEN1|hat|c|👑'));
  await Promise.all([a.finish('NUM4'), b.finish('NUM5')]); await a.finish('NUM6'); await b.finish('NUM7'); await a.finish('NUM8'); await tick(10);
  const all = ['GEN1', 'NUM4', 'NUM5', 'NUM6', 'NUM7', 'NUM8'];
  assert.deepEqual(a.keys('u1'), all); assert.equal(C.docs.u1.hat, '👑'); assert.deepEqual(a.mine(), all); assert.equal(a.state().hat, '👑');
  assert.deepEqual(b.mine(), all.slice(0, -1));   // b 最後一次同步在 NUM8 之前
});
