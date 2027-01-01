// 改版教學：CC 做的正式接口（介面卡 C4 第 4 節，2026-12-30）。什麼時候出現、看過沒有、帶路的收掉與暫停。畫面另外測。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const app = read('app.js');
const tick = async (n = 6) => { while (n--) await new Promise(r => setImmediate(r)); };
const plain = v => JSON.parse(JSON.stringify(v));
const env = { require, URLSearchParams, __dirname, structuredClone, setImmediate, queueMicrotask, console, setTimeout, clearTimeout, AbortController };
const { open } = vm.runInNewContext(`(() => {${read('test/home-pages.test.js').split("\ntest('")[0]}\nreturn { open }; })()`, env);

const start = async (o = {}) => {
  const x = await open({ page: null, ...o });
  x.sent = []; x.w.__send = (n, d) => { if (/^tutorial/.test(n)) x.sent.push([n, plain(d || {})]); }; x.run('var _tutShown = false, _guideShown = false; track = (n, d) => __send(n, d)');
  x.offer = async () => { x.run('_bootPrompts = false; _guideOffer()'); await tick(); };
  x.mounts = () => x.log.filter(l => l.startsWith('mount')).join();
  x.marks = () => [...x.store].filter(([k]) => k.startsWith('jr1:guide:'));
  return x;
};

test('公告還沒輪完不出現；輪完才開一次；進度逐欄不變', async () => {
  const x = await start(), before = plain(x.w.state); x.run('_guideOffer()'); await tick(); assert.equal(x.mounts(), '');
  await x.offer(); assert.equal(x.mounts(), 'mount welcome'); await x.offer(); assert.equal(x.mounts(), 'mount welcome'); assert.deepEqual(plain(x.w.state), before); assert.deepEqual(plain(x.marks()), [], '只是出現還不算看過');
  const g = plain(x.act.guide()); assert.deepEqual(Object.keys(g).sort(), ['auto', 'chapters', 'days', 'isGuest', 'items', 'upgrade']); assert.equal(g.auto, true); assert.equal(g.upgrade, Object.values(x.w.state.completed).some(d => d < '2027-01-01'));
});
test('略過或返回＝看過了：只記這個人、值只有版本；再也不出現；事件一組', async () => {
  const x = await start(); await x.offer(); x.act.home(); await tick(); assert.deepEqual(plain(x.marks()), [['jr1:guide:a', '1']]); assert.deepEqual(plain(x.sent).map(s => s[0]), ['tutorial_open', 'tutorial_close']); assert.equal(x.sent[0][1].source, Object.keys(x.w.state.completed).length ? 'upgrade' : 'first'); assert.equal(x.sent[1][1].noRepeat, true);
  x.run('_homeRun.offered = false'); await x.offer(); assert.equal(x.mounts(), 'mount welcome');
  const y = await start(); await y.offer(); y.emit('keydown', { key: 'Escape', preventDefault() {} }); await tick(); assert.equal(y.marks().length, 1, 'Esc 也算');
});
test('手機存不進去：這次記著、不報錯；讀不到當沒看過', async () => {
  const x = await start(); await x.offer(); x.w.localStorage.setItem = () => { throw Error('full'); }; x.act.home(); await tick(); assert.deepEqual(plain(x.marks()), []); assert.equal(x.run('guideSeen()'), true); const y = await start(); y.w.localStorage.getItem = () => { throw Error('x'); }; assert.equal(y.run('guideSeen()'), false);
});
test('不確定是誰：不讀不寫，也不出現', async () => {
  const x = await start(); x.w.owner = 'b'; let n = 0; x.w.localStorage.getItem = () => { n++; return null; }; assert.equal(x.run('guideSeen()'), true); await x.offer(); assert.equal(n, 0); assert.equal(x.mounts(), '');
  const y = await start(); await y.offer(); y.w.owner = 'b'; y.run('_pagesClose(_homeRun, true)'); assert.deepEqual(plain([y.marks(), y.sent]), [[], []]);
});
test('換人、收掉：不記、不送；下一個人看自己的記號', async () => {
  const x = await start(); await x.offer(); x.w._authSeq++; x.run('homeUnmount()'); assert.deepEqual(plain([x.marks(), x.sent]), [[], []]);
  const y = await start(); y.store.set('jr1:guide:b', '1'); assert.equal(y.run('guideSeen()'), false); y.w.currentUser = { uid: 'b' }; y.w.owner = y.w._memOwner = 'b'; assert.equal(y.run('guideSeen()'), true); y.w.currentUser = null; y.w.owner = y.w._memOwner = 'guest'; assert.equal(y.run('guideSeen()'), false);
});
test('已經開始讀、開了別頁、專心模式：這次不提；被視窗蓋住：等關掉', async () => {
  for (const how of ["_homeRun.started = true", "_homeRun.actions.openPage('calendar')", "document.body.classList.add('focus-mode')"]) { const x = await start(); x.run(how); await tick(); await x.offer(); assert.ok(!x.mounts().includes('welcome'), how); assert.equal(x.run('_homeRun.offered'), true, how); }
  const x = await start(); x.host.inert = true; await x.offer(); assert.equal(x.mounts(), ''); assert.ok(!x.run('_homeRun.offered')); x.host.inert = false; await x.offer(); assert.equal(x.mounts(), 'mount welcome');
});
test('檔案載不到：不擋人、不提示、不記看過', async () => {
  const x = await start(); const f = x.run("_homeFile"); x.w._homeFile = n => n === 'guide.js' ? Promise.reject(Error('x')) : f(n); await x.offer(); assert.deepEqual(plain([x.mounts(), x.marks()]), ['', []]);
});
test('帶路：回封面再開；走完才算看過、只送一次；從說明頁來的不碰記號', async () => {
  const x = await start(); await x.offer(); x.act.tour(); await tick(); assert.ok(x.log.includes('tour')); assert.ok(!x.run('_homeRun.pages')); assert.deepEqual(plain(Object.keys(x.tour)), ['isGuest', 'look', 'end', 'cancel']); assert.deepEqual(plain([x.marks(), x.sent]), [[], []]);
  x.run("_homeDraw(_homeRun, 'day')"); assert.ok(x.log.includes('tour update')); x.tour.end(); x.tour.end(); assert.equal(x.marks().length, 1); assert.equal(x.sent.length, 2);
  const y = await start({ page: 'guide' }); assert.equal(y.act.guide().auto, false); assert.equal(await y.act.openGuide(() => true), true); assert.deepEqual(y.sent, [['tutorial_open', { source: 'menu' }]]); y.act.tour(); await tick(); y.tour.end(); assert.deepEqual(plain([y.marks(), y.sent.length]), [[], 1]);
});
test('帶路中：換人、擋板、收掉、出錯都立刻收，不記不送；晚到的結束無效', async () => {
  for (const how of ['_tourClose(_homeRun)', 'homeUnmount()', "document.getElementById('login-busy') || (_homeVisible = () => false); homeReadingCheck()"]) { const x = await start(); await x.offer(); x.act.tour(); await tick(); x.run(how); assert.ok(x.log.includes('tour close'), how); x.tour.end(); assert.deepEqual(plain([x.marks(), x.sent]), [[], []], how); }
  const c = await start(); await c.offer(); c.act.tour(); await tick(); c.tour.cancel(); c.tour.end(); assert.deepEqual(plain([c.marks(), c.sent]), [[], []], '四處都找不到');
});
test('帶路中自己去開別頁或開始讀：收掉、算看過；之後還能再帶一次', async () => {
  for (const how of ["_homeRun.actions.openPage('calendar')", "_homeRun.actions.startChapter(_homeRun.view.primaryKey || 'NUM9')"]) { const x = await start(); await x.offer(); x.act.tour(); await tick(); x.run(how); await tick(); assert.ok(x.log.includes('tour close'), how); assert.equal(x.marks().length, 1, how); assert.equal(x.sent.length, 2, how); assert.equal(x.run('_homeRun.tour'), null); }
});
test('改版卡畫不出來、擋板出現、接續讀經：收掉、不記；回封面不再冒出來', async () => {
  const x = await start(); x.w.__boom = true; x.run('_pagesShow = () => { throw Error("x"); }'); await x.offer(); assert.deepEqual(plain([x.marks(), x.sent]), [[], []]); assert.ok(!x.run('_homeRun.pages'));
  const y = await start(); await y.offer(); y.run('_homeVisible = () => false; homeReadingCheck()'); assert.ok(!y.run('_homeRun.pages')); assert.deepEqual(plain(y.marks()), []);
  const z = await start(); await z.offer(); z.run("_homeRun.actions.startChapter('NUM9', { key: 'NUM9', readerOpen: true, scrollY: 0 })"); await tick(); assert.ok(!z.run('_homeRun.pages')); assert.deepEqual(plain(z.marks()), []);
});
test('打開說明：連按只算一次；等的時候開了視窗就不切、不記', async () => {
  const y = await start({ page: 'settings' }); assert.deepEqual([...await Promise.all([y.act.openGuide(() => true), y.act.openGuide(() => true)])], [true, false]); assert.equal(y.sent.length, 1);
  const x = await start({ page: 'settings' }), w = x.act.openGuide(() => true); x.host.inert = true; assert.equal(await w, false); assert.equal(x.sent.length, 0);
  const z = await start({ page: 'settings' }); assert.equal(await z.act.openGuide(() => false), false); assert.equal(z.sent.length, 0, '已經去了別頁');
});
test('教學檔載不到：月曆照開；從設定打開說明會提示、不記事件', async () => {
  const x = await start(), f = x.run('_homeFile'); x.w._homeFile = n => n === 'guide.js' ? Promise.reject(Error('x')) : f(n); x.run("_homeRun.actions.openPage('calendar')"); await tick(); assert.equal(x.mounts(), 'mount calendar'); assert.equal(await x.act.openGuide(() => true), false); assert.deepEqual(plain(x.sent), []);
});
test('舊說明讓路：開機隊列與建完角色兩處，新首頁開著都不跳；隊列跑完才輪到教學', () => {
  assert.match(app, /when: \(\) => !localStorage\.getItem\('tut_done'\) && !_tutByHome\(\)/); assert.match(app, /if \(!localStorage\.getItem\('tut_done'\) && !_tutByHome\(\)\) openTutorial\('setup'\)/);
  assert.match(app, /show: \(\) => _tutByHome\(\) \? startupPromptNext\(\) : openTutorial\(/); assert.equal(app.match(/(?<!function )openTutorial\((?!source)/g).length, 3);   // 第三處＝新首頁開不成時補開
  assert.match(app, /if \(!p\) \{ _bootPrompts = false; _guideOffer\(\); return; \}/); assert.match(app, /_bootPrompts = true;\n    startupPromptNext\(\);/);
  const g = app.match(/HOME GUIDE START ====[\s\S]*?HOME GUIDE END/)[0]; assert.doesNotMatch(g, /saveState\(|\.set\(|fetch\(|innerHTML|state\.\w+\s*=[^=]|state\s*=[^=]/); assert.equal(g.match(/localStorage\.\w+\([^)]*/g).length, 2);
});
// 新首頁開不成 → 退回舊首頁：舊說明補開一次；兩套教學不能都沒有，也不能重複（2026-12-31，D 階段）
test('新首頁開不成：還沒看過說明的人補看舊說明一次；看過的、靈修中、有視窗開著、開機隊列還在跑都不插隊', () => {
  const part = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
  const code = part('let _homeBroke', '// ==== HOME ADAPTER START') + part('function _homeFail(r)', 'function _homeDraw(') + '\nconst openTutorial = s => { _tutShown = true; opened.push(s); };';
  const go = (o = {}) => {
    const timers = [], w = require('node:vm').createContext({ opened: [], o, _homeRun: 'r', _bootPrompts: !!o.boot, state: { setup: o.setup !== false }, homeUnmount() { w._homeRun = null; }, showToast() {}, _homeEnabled: () => true, setTimeout: (f, ms, ...a) => timers.push(() => f(...a)),
      localStorage: { getItem: () => (o.done ? '1' : null) }, document: { querySelector: () => (o.overlay ? {} : null) }, _hBody: { contains: () => !!o.focus } });
    require('node:vm').runInContext(code, w);
    const run = s => require('node:vm').runInContext(s, w), step = (n = 1) => { while (n-- && timers.length) timers.shift()(); };
    assert.equal(run('_tutByHome()'), true, '沒壞時教學由新首頁負責'); run("_homeFail('r')"); assert.equal(run('_tutByHome()'), false, '壞了就還給舊說明');
    return { w, run, step, timers };
  };
  let x = go(); x.step(); assert.deepEqual([...x.w.opened], ['first']); x.w._homeRun = 'r2'; x.run("_homeFail('r2')"); x.step(); assert.equal(x.w.opened.length, 1, '再壞一次不重複');
  for (const o of [{ done: 1 }, { boot: 1 }, { setup: false }]) { x = go(o); x.step(5); assert.equal(x.w.opened.length, 0, JSON.stringify(o)); }
  for (const k of ['overlay', 'focus']) { const o = { [k]: 1 }; x = go(o); x.step(5); assert.equal(x.w.opened.length, 0, k); o[k] = 0; x.step(); assert.deepEqual([...x.w.opened], ['first'], k + ' 結束後補開'); }
  x = go(); x.w._homeRun = 'r2'; assert.equal(x.run('_tutByHome()'), true, '正在重試：先當作新首頁負責'); x.step(3); assert.equal(x.w.opened.length, 0, '重試中不開，免得蓋在新首頁上'); x.run('_homeBroken(false)'); x.step(3); assert.deepEqual([x.w.opened.length, x.timers.length], [0, 0], '後來開成了就不開舊說明');
  x = go(); x.run('_guideShown = true'); x.step(3); assert.equal(x.w.opened.length, 0, '這次已經看過新教學');
  x = go({ focus: 1 }); x.step(1000); assert.equal(x.timers.length, 1, '讀經再久也等得到');
  assert.match(app, /const busy = \(\) => _tutShown \|\|/);   // 同一次開啟不連教兩套
  x = go({ overlay: 1 }); x.step(1000); assert.equal(x.timers.length, 0, '不會無限等下去');
  assert.match(app, /_tutHold\(\)\) return;\n  try \{ if \(typeof homeSync/);
  assert.match(app, /host\.hidden = false;\n    _homeBroken\(false\);/);
});
