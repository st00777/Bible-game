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
  x.sent = []; x.w.__send = (n, d) => { if (/^tutorial/.test(n)) x.sent.push([n, plain(d || {})]); }; x.run('track = (n, d) => __send(n, d)');
  x.offer = async () => { x.run('_bootPrompts = false; _guideOffer()'); await tick(); };
  x.mounts = () => x.log.filter(l => l.startsWith('mount')).join();
  x.marks = () => [...x.store].filter(([k]) => k.startsWith('jr1:guide:'));
  return x;
};

test('公告還沒輪完不出現；輪完才開一次；進度逐欄不變', async () => {
  const x = await start(), before = plain(x.w.state); x.run('_guideOffer()'); await tick(); assert.equal(x.mounts(), '');
  await x.offer(); assert.equal(x.mounts(), 'mount welcome'); await x.offer(); assert.equal(x.mounts(), 'mount welcome'); assert.deepEqual(plain(x.w.state), before); assert.deepEqual(plain(x.marks()), [], '只是出現還不算看過');
  const g = plain(x.act.guide()); assert.deepEqual(Object.keys(g).sort(), ['auto', 'chapters', 'days', 'isGuest', 'items', 'upgrade']); assert.equal(g.auto, true); assert.equal(g.upgrade, g.chapters > 0);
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
  const x = await start(); await x.offer(); x.act.tour(); await tick(); assert.ok(x.log.includes('tour')); assert.ok(!x.run('_homeRun.pages')); assert.deepEqual(plain(Object.keys(x.tour)), ['isGuest', 'end']); assert.deepEqual(plain([x.marks(), x.sent]), [[], []]);
  x.run("_homeDraw(_homeRun, 'day')"); assert.ok(x.log.includes('tour update')); x.tour.end(); x.tour.end(); assert.equal(x.marks().length, 1); assert.equal(x.sent.length, 2);
  const y = await start({ page: 'guide' }); assert.equal(y.act.guide().auto, false); y.act.openGuide(); assert.deepEqual(y.sent, [['tutorial_open', { source: 'menu' }]]); y.act.tour(); await tick(); y.tour.end(); assert.deepEqual(plain([y.marks(), y.sent.length]), [[], 1]);
});
test('帶路中：開始讀、換人、收掉都立刻收；不記不送；晚到的結束無效', async () => {
  for (const how of ['_tourClose(_homeRun)', 'homeUnmount()', "_homeRun.actions.startChapter(_homeRun.view.primaryKey || 'NUM9')"]) { const x = await start(); await x.offer(); x.act.tour(); await tick(); x.run(how); assert.ok(x.log.includes('tour close'), how); x.tour.end(); assert.deepEqual(plain([x.marks(), x.sent]), [[], []], how); }
});
test('舊說明讓路：開機隊列與建完角色兩處，新首頁開著都不跳；隊列跑完才輪到教學', () => {
  assert.match(app, /when: \(\) => !localStorage\.getItem\('tut_done'\) && !_homeEnabled\(\)/); assert.match(app, /if \(!localStorage\.getItem\('tut_done'\) && !_homeEnabled\(\)\) openTutorial\('setup'\)/);
  assert.equal(app.match(/(?<!function )openTutorial\((?!source)/g).length, 2); assert.match(app, /if \(!p\) \{ _bootPrompts = false; _guideOffer\(\); return; \}/); assert.match(app, /_bootPrompts = true;\n    startupPromptNext\(\);/);
  const g = app.match(/HOME GUIDE START ====[\s\S]*?HOME GUIDE END/)[0]; assert.doesNotMatch(g, /saveState\(|\.set\(|fetch\(|innerHTML|state\.\w+\s*=[^=]|state\s*=[^=]/); assert.equal(g.match(/localStorage\.\w+\([^)]*/g).length, 2);
});
