// 手機上一頁一次只退一層（BACK 區塊）：用假的瀏覽紀錄跑真正的程式
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const app = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
const code = app.match(/\/\/ ==== BACK START ====[\s\S]*?\/\/ ==== BACK END ====/)[0];
function world({ state = null, setup = true } = {}) {
  const on = {}, timers = [], calls = [], stack = [state], w = { top: null, focus: false, busy: false, left: false };
  let at = 0;
  const fire = (t, e) => on[t]?.(e);
  const history = { scrollRestoration: 'auto', get state() { return stack[at]; },
    pushState(s) { stack.length = at + 1; stack.push(s); at++; },
    go(n) { if (at + n < 0) { w.left = true; return; } at += n; w.queue.push(() => fire('popstate')); } };
  w.queue = [];
  const ctx = { history, console, setTimeout: (f, ms) => timers.push({ f, ms }), clearTimeout: id => { if (timers[id - 1]) timers[id - 1].f = null; },
    window: { addEventListener: (t, f) => { on[t] = f; } }, state: { setup }, _currentPage: 'devotion', _confirmBack: 'cp-ok', _homeRun: null, _pendingChapterPick: 'X', _pendingMood: 'M',
    document: { getElementById: id => id === 'main-app' ? { style: { display: 'block' } } : /^cp-/.test(id) ? { click: () => { calls.push(id); w.top = null; } } : null, querySelector: () => w.busy || null },
    _topDialog: () => w.top, closeOverlay: id => { calls.push('close ' + id); w.top = null; }, closeMoreMenu() {}, exitFocusMode: () => { calls.push('exit'); w.focus = false; }, switchPage() {}, _tourClose() {}, _pagesClose() {},
    _hBody: { contains: () => w.focus } };
  vm.runInNewContext(code, ctx);
  const settle = () => { for (let i = 0; i < 40; i++) { const t = timers.find(x => x.f && x.ms < 1500); if (!t) break; const f = t.f; t.f = null; f(); } while (w.queue.length) w.queue.shift()(); };
  const click = (text = '開始', trusted = true) => fire('click', { isTrusted: trusted, target: { closest: () => ({ textContent: text }) } });
  const back = () => { history.go(-1); while (w.queue.length) w.queue.shift()(); };
  return { w, ctx, calls, history, fire, click, back, settle, n: () => Number(history.state?.jrBack) || 0, depth: () => at };
}
const overlay = (id, buttons = []) => ({ id, querySelectorAll: () => buttons });
test('進焦點模式後按上一頁：退一層、沒有離開；首頁再按就離開', () => {
  const x = world(); x.w.focus = true; x.click(); x.settle(); assert.equal(x.n(), 1);
  x.back(); assert.deepEqual(x.calls, ['exit']); assert.equal(x.w.left, false); x.settle(); assert.equal(x.n(), 0);
  x.back(); assert.equal(x.w.left, true);
});
test('連按兩次：先關視窗、再退焦點，中間不用再點畫面', () => {
  const x = world(); x.w.focus = true; x.click(); x.w.top = overlay('fontsize-overlay'); x.click(); x.settle();
  x.back(); x.back(); assert.deepEqual(x.calls, ['close fontsize-overlay', 'exit']); assert.equal(x.w.left, false);
});
test('用畫面上的返回回到首頁：多的格子收掉，收的時候不會再退一層', () => {
  const x = world(); x.w.focus = true; x.click(); x.click(); x.click(); x.w.focus = false; x.click('返回'); x.settle();
  assert.equal(x.n(), 0); assert.equal(x.depth(), 0); assert.deepEqual(x.calls, []); assert.equal(x.history.scrollRestoration, 'auto');
});
test('確認視窗＝那個視窗指定的「留下」鈕；心情視窗只關掉、不開章；具名登入提示只關掉', () => {
  const x = world(); x.w.top = overlay('confirm-overlay'); x.click(); x.back(); assert.deepEqual(x.calls, ['cp-ok']);
  const k = world(); k.ctx._confirmBack = 'cp-cancel'; k.w.top = overlay('confirm-overlay'); k.click(); k.back(); assert.deepEqual(k.calls, ['cp-cancel']);
  const y = world(); y.w.top = overlay('mood-overlay'); y.click(); y.back(); assert.deepEqual(y.calls, ['close mood-overlay']); assert.equal(y.ctx._pendingChapterPick, null); assert.equal(y.ctx._pendingMood, null);
  const z = world(); z.w.top = overlay('feedback-login-prompt'); z.click(); z.back(); assert.deepEqual(z.calls, ['close feedback-login-prompt']);
});
test('章節還在下載：不收格子；載好了還在', () => {
  const x = world(); x.w.busy = true; x.click(); x.settle(); assert.equal(x.n(), 1);
});
test('按登入、程式自己的點按、還沒建角色：都不動瀏覽紀錄', () => {
  const x = world(); x.click('用 LINE 登入'); x.click('重新整理'); x.click('重試'); x.click('開始', false); x.settle(); assert.equal(x.depth(), 0);
  const y = world({ setup: false }); y.click(); y.settle(); assert.equal(y.depth(), 0);
});
test('格數有上限；重新整理後接著數', () => {
  const x = world(); x.w.focus = true; for (let i = 0; i < 30; i++) x.click(); assert.equal(x.n(), 10);
  const y = world({ state: { jrBack: 3 } }); y.w.focus = true; y.click(); assert.equal(y.n(), 4);
});
test('每個視窗都找得到關閉的做法', () => {
  const html = fs.readFileSync(path.join(__dirname, '../bible-game-v2.html'), 'utf8'), at = [...html.matchAll(/<div class="(?:overlay|month-picker-overlay)[^>]*? id="([\w-]+)"/g)];
  const special = ['confirm-overlay', 'mood-overlay', 'feedback-login-prompt'];
  assert.ok(at.length >= 20);
  at.forEach((m, i) => { const part = html.slice(m.index, at[i + 1]?.index ?? m.index + 4000); if (!special.includes(m[1])) assert.match(part, /onclick="(?:close|skipProfileNudge)/, m[1]); });
});
test('每個確認視窗，按上一頁都落在「留下、不動資料」那顆；新增視窗要先想清楚再加進來', () => {
  const calls = [...app.matchAll(/showConfirm\(([^\n]*)\)/g)].map(m => m[1]).filter(a => !a.startsWith('icon'));
  const stay = calls.map(a => { const q = [...a.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(m => m[1]); return /,\s*false$/.test(a) ? q.at(-1) : q.at(-2); });
  assert.deepEqual(stay.sort(), ['先不登入', '先不登出', '回去填默想', '回去寫', '知道了'].sort());
});
test('重新整理後人在首頁：剩下的格子自己收掉；正在離開時不收', () => {
  const x = world({ state: null }); x.history.pushState({ jrBack: 1 }); x.click(); x.w.focus = false; x.settle(); assert.equal(x.n(), 0);
  const y = world(); y.click(); y.fire('beforeunload'); y.settle(); assert.equal(y.n(), 1); y.fire('pageshow'); y.click(); y.settle(); assert.equal(y.n(), 0);
});
test('真的執行 showConfirm：沒特別指定時，上一頁按的那顆回答「留下」；指定 false 才是第二顆', async () => {
  const fn = app.match(/let _confirmBack = [\s\S]*?\nfunction showConfirm\([\s\S]*?\n\}/)[0], els = {};
  const ctx = { document: { getElementById: id => els[id] ||= {} }, openOverlay() {}, closeOverlay() {} };
  vm.runInNewContext(fn + '\nthis.ask = showConfirm; this.back = () => document.getElementById(_confirmBack).onclick();', ctx);
  const stay = ctx.ask('', '', '', '回去寫', '就這樣完成'); ctx.back(); assert.equal(await stay, true); assert.equal(els['cp-ok'].textContent, '回去寫');
  const know = ctx.ask('', '', '', '打開', '知道了', false); ctx.back(); assert.equal(await know, false); assert.equal(els['cp-cancel'].textContent, '知道了');
});
test('確認視窗只有這五處：多一處（含寫成多行、寫在 ui/ 裡）就先回來想上一頁算哪一顆', () => {
  const root = path.join(__dirname, '..'), files = ['app.js', 'content-loader.js', 'core.js', 'bible-game-v2.html', ...fs.readdirSync(path.join(root, 'ui'), { recursive: true }).filter(f => f.endsWith('.js')).map(f => 'ui/' + f)];
  const n = files.reduce((sum, f) => sum + (fs.readFileSync(path.join(root, f), 'utf8').match(/showConfirm\s*\(/g) || []).length, 0);
  assert.equal(n, 6);   // 五處呼叫＋函式本身
});
