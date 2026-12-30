// 設定、更新公告、求助與我的留言：CC 做的正式接口（介面卡 C3 第 4 節，2026-12-30）。真畫面的驗收另外做。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const app = read('app.js'), html = read('bible-game-v2.html');
const fn = n => { const i = app.indexOf('function ' + n + '('); assert.ok(i > 0, n); return (app.slice(i - 6, i) === 'async ' ? 'async ' : '') + app.slice(i, app.indexOf('\n}', i) + 2); };
const tick = async (n = 4) => { while (n--) await new Promise(r => setImmediate(r)); };
const plain = v => JSON.parse(JSON.stringify(v));
const env = { require, URLSearchParams, __dirname, structuredClone, setImmediate, queueMicrotask, console, setTimeout, clearTimeout, AbortController };
const { open } = vm.runInNewContext(`(() => {${read('test/home-pages.test.js').split("\ntest('")[0]}\nreturn { open }; })()`, env);

// ── 位置與預設：新首頁開放前，舊畫面看不到任何新東西 ──
test('四個求助視窗在主畫面外面、排在前面；新入口預設全藏著', () => {
  const at = s => { const i = html.indexOf(s); assert.ok(i > 0, s); return i; }, main = at('id="main-app"');
  for (const id of ['feedback-overlay', 'feedback-login-prompt', 'my-msgs-overlay', 'my-msg-thread-overlay']) { assert.ok(at(`id="${id}"`) < main, id); assert.equal(html.split(`id="${id}"`).length, 2); assert.ok(at(`id="${id}"`) > at('id="setup-screen"')); }
  assert.ok(at('id="confirm-overlay"') > main, '確認視窗要疊在求助上面');
  assert.equal((html.match(/class="sky-btn entry-help" hidden /g) || []).length, 2);
  assert.match(html, /id="fb-my-msgs" hidden /); assert.match(html, /id="more-menu-home" hidden>/); assert.match(html, /\.sky-btn\[hidden\], \.more-menu button\[hidden\] \{ display: none; \}/);
});
test('入口只在新首頁啟用時露出；我的留言還要登入；換新首頁只在選用階段', () => {
  for (const [stage, on, user, want] of [['off', false, 1, [true, true, true]], ['param', false, 1, [true, true, true]], ['param', true, 1, [false, false, true]], ['param', true, 0, [false, true, true]], ['choice', false, 1, [false, false, false]]]) {
    const b = {}, mine = {}, menu = {}, w = vm.createContext({ HOME_STAGE: stage, _homeEnabled: () => on, currentUser: user ? { uid: 'a' } : null, document: { querySelectorAll: () => [b], getElementById: id => ({ 'fb-my-msgs': mine, 'more-menu-home': menu })[id] } });
    vm.runInContext(fn('_entryHelp') + ';_entryHelp()', w); assert.deepEqual([b.hidden, mine.hidden, menu.hidden], want, stage + on + user);
  }
});

// ── 換人與晚回 ──
function msgs() {
  const nodes = {}, el = id => nodes[id] ||= { innerHTML: '', value: '', textContent: '', style: {}, disabled: false, show: false, classList: { contains: () => nodes[id].show } }, asks = [], log = [];
  const later = () => new Promise((ok, no) => asks.push({ ok, no })), q = { where: () => q, orderBy: () => q, limit: () => q, get: later, collection: () => q, doc: () => q, update: async () => log.push('read') };
  const w = vm.createContext({ document: { getElementById: el }, currentUser: { uid: 'a' }, _authSeq: 1, db: { collection: () => q, batch: () => ({ set() {}, update() {}, commit: later }) }, firebase: { firestore: { FieldValue: { serverTimestamp: () => 0, increment: () => 0 }, Timestamp: { now: () => 0 } } },
    playerReplyUpdate: () => ({}), playerMarkReadUpdate: () => ({}), normalizeUnread: () => true, normalizeFeedbackStatus: () => 'open', showToast: t => log.push(t), openOverlay: id => { el(id).show = true; }, closeOverlay: id => { el(id).show = false; log.push('close ' + id); },
    renderMyMessagesList: l => log.push('list ' + l.map(m => m.id)), renderThreadView: () => log.push('thread'), resetFeedbackForm: () => log.push('form'), _entryHelp() {}, _homeNote: () => log.push('note'), sessionStorage: { getItem: () => '1', setItem() {} }, UNREAD_TOAST_SESSION_KEY: 'k', console: { warn() {}, error() {} } });
  const run = s => vm.runInContext(s, w);
  run('let _unread = false, myMessagesData = [], currentThreadDocId = null, currentThreadData = null, currentThreadMessages = [], isThreadSending = false;\n' + ['setUnreadDots', '_dropMessages', '_sameUser', 'openMyMessages', 'openMyMessageThread', 'refreshMyMessagesList', 'checkUnreadFeedback', 'sendThreadMessage'].map(fn).join('\n'));
  const swap = to => { w.prev = w.currentUser; w._authSeq++; w.currentUser = to && { uid: to }; run('_dropMessages(prev)'); };
  return { w, run, el, asks, log, swap, docs: (...ids) => ({ empty: !ids.length, forEach: f => ids.forEach(id => f({ id, data: () => ({}) })) }), one: { exists: true, data: () => ({ status: 'open' }) } };
}
test('登出、換人：留言、對話、寫到一半的求助都清空收掉；訪客登入時求助表單留著', () => {
  const x = msgs(); for (const id of ['my-msgs-list', 'thread-body', 'thread-badge']) x.el(id).innerHTML = '甲的話'; x.el('thread-text').value = '甲沒送出的'; x.el('thread-text').disabled = true; x.run('setUnreadDots(true); isThreadSending = true; currentThreadDocId = "m1"');
  for (const id of ['my-msgs-overlay', 'my-msg-thread-overlay', 'feedback-overlay']) x.el(id).show = true;
  x.swap(null); for (const id of ['my-msgs-list', 'thread-body', 'thread-badge']) assert.equal(x.el(id).innerHTML, ''); assert.deepEqual([x.el('thread-text').value, x.el('thread-text').disabled, x.run('_unread'), x.run('isThreadSending'), x.run('currentThreadDocId')], ['', false, false, false, null]);
  for (const id of ['my-msgs-overlay', 'my-msg-thread-overlay', 'feedback-overlay']) assert.equal(x.el(id).show, false, id); assert.ok(x.log.includes('form'));
  x.log.length = 0; x.el('feedback-overlay').show = true; x.swap('b'); assert.ok(!x.log.includes('form')); assert.equal(x.el('feedback-overlay').show, true); x.swap('c'); assert.ok(x.log.includes('form')); assert.equal(x.el('feedback-overlay').show, false);
});
test('讀到一半換人：清單、對話、紅點、送出的結果晚到都不畫、不標已讀', async () => {
  for (const bad of [false, true]) for (const [call, n, good] of [['openMyMessages()', 1, x => x.docs('m1')], ['refreshMyMessagesList()', 1, x => x.docs('m1')], ['checkUnreadFeedback({ toast: true })', 1, x => x.docs('m1')], ['openMyMessageThread("m1")', 2, x => x.one], ['sendThreadMessage()', 1, () => {}]]) {
    const x = msgs(); if (call.startsWith('send')) x.run('currentThreadDocId = "m1"; currentThreadData = {}; document.getElementById("thread-text").value = "字"');
    const p = x.run(call); assert.equal(x.asks.length, n, call); x.swap('b'); x.log.length = 0; const before = plain([x.el('my-msgs-list').innerHTML, x.el('thread-body').innerHTML, x.el('thread-text').value]);
    x.asks.forEach((a, i) => bad ? a.no(Error('x')) : a.ok(i ? x.docs() : good(x))); await p; assert.deepEqual(plain([x.el('my-msgs-list').innerHTML, x.el('thread-body').innerHTML, x.el('thread-text').value]), before, call); assert.deepEqual(x.log, [], call + bad); assert.equal(x.run('_unread'), false);
  }
});
test('同一個人照常：清單、對話、紅點都畫；連開兩串只畫後面那一串；離開後才送失敗會說', async () => {
  const x = msgs(); let p = x.run('openMyMessages()'); x.asks.shift().ok(x.docs('m1', 'm2')); await p; assert.ok(x.log.includes('list m1,m2')); p = x.run('checkUnreadFeedback()'); x.asks.shift().ok(x.docs('m1')); await p; assert.equal(x.run('_unread'), true); assert.ok(x.log.includes('note'), '紅點變了通知新首頁'); assert.equal(x.el('fb-msgs-dot').style.display, 'inline-block');
  x.log.length = 0; p = x.run('openMyMessageThread("m1")'); const [a, b] = x.asks.splice(0), q = x.run('openMyMessageThread("m2")'); a.ok(x.one); b.ok(x.docs()); await p; assert.ok(!x.log.includes('thread')); x.asks[0].ok(x.one); x.asks[1].ok(x.docs()); await q; assert.deepEqual(x.log.filter(l => l === 'thread').length, 1); assert.equal(x.run('currentThreadData.id'), 'm2');
  x.asks.length = 0; x.el('thread-text').value = '字'; p = x.run('sendThreadMessage()'); x.run('currentThreadDocId = null'); x.asks[0].no(Error('x')); await p; assert.ok(x.log.includes('送出失敗，請稍後再試'));
});

// ── 重置 ──
test('全部清掉：連新首頁的選擇、自己的帶路記號、讀到哪裡都清；別人的帶路記號與其他鍵留著', async () => {
  const keys = app.match(/const LS_KEYS = \[[\s\S]*?\];/)[0], store = new Map([['jr1:home', '1'], ['jr1:guide:a', '1'], ['jr1:guide:b', '1'], ['bible_state', '{}'], ['sheepfold', 'x']]), sess = new Map([['jr1:resume', '{}']]); let reload = 0;
  const box = m => ({ removeItem: k => m.delete(k), getItem: k => m.get(k) ?? null }), w = vm.createContext({ localStorage: box(store), sessionStorage: box(sess), _resumeKey: 'jr1:resume', _whoNow: () => 'a', closeOverlay() {}, canResetProgress: () => true, location: { reload: () => reload++ } });
  vm.runInContext(keys + '\n' + fn('doReset'), w); await vm.runInContext("doReset('all')", w); assert.deepEqual([...store.keys()], ['jr1:guide:b', 'sheepfold']); assert.equal(sess.size, 0); assert.equal(reload, 1);
});

// ── 設定頁的資料與動作 ──
const page = (o = {}) => open({ page: 'settings', ...o });
test('設定：不含帳號代碼；訪客、LINE、Google 分得出來；名字小組字級新回覆都照正式版', async () => {
  const x = await page({ before: w => { w.groupName = () => '甲組'; w._unread = true; w.document.documentElement.classList = { contains: k => k === 'fs-lg' }; } }), v = plain(x.act.settings());
  assert.deepEqual([v.name, v.isGuest, v.account, v.group, v.unread, v.font, v.commit, v.homeSwitch, v.version], ['甲', false, 'Google', '甲組', true, 'lg', true, false, 'x']); assert.deepEqual(v.show, { night: false, calm: false, plain: false }); assert.ok(!/uid|email/.test(JSON.stringify(v))); assert.ok(Object.isFrozen(x.act.settings().show));
  x.w.currentUser = { uid: 'line:u1' }; x.w.owner = x.w._memOwner = 'line:u1'; assert.equal(plain(x.act.settings()).account, 'LINE'); x.w.currentUser = null; x.w.owner = x.w._memOwner = 'guest'; assert.deepEqual([plain(x.act.settings()).isGuest, plain(x.act.settings()).account], [true, '']); x.w.homeUnmount();
});
test('登入登出只叫正式動作；寫到一半先問，選留下就不動；方向不對不動', async () => {
  const x = await page({ guest: true }), L = () => plain(x.log.splice(0)).filter(l => /^(ask|line|auth)/.test(l)); L();
  await x.act.login('line'); assert.deepEqual(L(), ['line']); await x.act.login('google'); assert.deepEqual(L(), ['auth']); await x.act.logout(); assert.deepEqual(L(), []); x.draft = true; x.stay = true; await x.act.login('line'); assert.deepEqual(L(), ['ask true']); x.stay = false; await x.act.login('line'); assert.deepEqual(L(), ['ask true', 'line']); x.w.homeUnmount();
  for (const [uid, how] of [['a', 'auth'], ['line:u', 'line']]) { const y = await page({ before: w => { w.currentUser = { uid }; w.owner = w._memOwner = uid; } }); y.log.length = 0; await y.act.login('google'); assert.ok(!y.log.includes('auth')); await y.act.logout(); assert.equal(y.log.at(-1), how); y.draft = y.stay = true; y.log.length = 0; await y.act.logout(); assert.deepEqual([...y.log], ['ask false']); y.w.homeUnmount('owner'); }
});
test('閱讀顯示只在這次開啟有效：不寫手機；夜間、減少動態、不放插圖都傳到閱讀', async () => {
  const x = await page(), before = [...x.store.keys()].join(); assert.equal(x.run('_homeRun.actions.read("NUM9").plain'), false); for (const k of ['night', 'calm', 'plain']) x.act.setShow(k, true); x.act.setShow('別的', true); assert.deepEqual(plain(x.w._show), { night: true, calm: true, plain: true }); assert.ok(x.has('home-calm'));
  const r = plain(x.run('_homeRun.actions.read("NUM9")')); assert.deepEqual([r.isNight, r.plain], [true, true]); assert.equal([...x.store.keys()].join(), before); x.act.setShow('calm', false); assert.ok(!x.has('home-calm')); x.w.homeUnmount();
  assert.match(app, /const _rdCalm = \(\) => _show\.calm \|\| /); assert.match(app, /if \(!_show\.plain\) try \{/); assert.equal((app + read('ui/home/pages-data.js') + read('ui/home/flow-data.js')).match(/getHours\(\)(?:, sd)?[^;]*> 21/g)?.length ?? 0, 0, '夜間只在一處判斷');
});
test('其他動作：個人資料、留言、重置、字級、明天約定都開正式的；約定同值不動；換回舊首頁只在選用階段', async () => {
  const x = await page(); x.log.length = 0; x.act.openProfile(); x.act.openMessages(); x.act.openReset(); x.act.setFont('lg'); x.act.setFont('huge'); x.act.setCommit(true); x.act.setCommit(false); assert.deepEqual([...x.log], ['profile', 'messages', 'overlay reset-overlay', 'font lg', 'commit']); x.act.oldHome(); assert.ok(x.has('home-new'));
  x.host.inert = true; x.log.length = 0; for (const k of ['openProfile', 'openMessages', 'openReset', 'setFont', 'login', 'logout', 'setShow']) x.act[k]('lg', true); assert.deepEqual([...x.log], []); x.host.inert = false; const act = x.act; x.w.homeUnmount('owner'); for (const k of ['settings', 'changelog']) assert.equal(act[k](), null); act.logout(); assert.ok(!x.log.includes('auth'));
});
test('更新公告：照抄舊畫面那一份，版本、日期、標籤、內文都在', () => {
  const src = read('ui/home/pages-data.js'); assert.match(src, /#page-changelog \.log-entry/); assert.ok(html.indexOf('id="page-changelog"') > 0 && (html.match(/class="log-entry/g) || []).length > 10);
});
test('版本彈窗「查看完整更新公告」：新首頁沒開照舊；開著改開新的公告頁；沒開成退回舊的', async () => {
  const go = async run => { const log = [], w = vm.createContext({ setTimeout: f => setImmediate(f), switchPage: p => log.push('old ' + p), closeVersionNotice: () => log.push('close'), _pagesClose: () => log.push('shut'), track: (n, d) => log.push(n + d.page), _homeRun: run && { ...run, actions: { leaveReading: () => log.push('leave'), openPage: p => log.push('new ' + p) } } }); vm.runInContext(fn('openFullChangelog'), w); await vm.runInContext('openFullChangelog()', w); return log; };
  assert.deepEqual(await go(null), ['old changelog', 'close']); assert.deepEqual(await go({ module: {}, page: null }), ['close', 'shut', 'page_switchchangelog', 'new changelog']); assert.deepEqual(await go({ module: {}, page: {} }), ['close', 'leave', 'shut', 'page_switchchangelog', 'new changelog']); assert.deepEqual(await go({ module: null }), ['close', 'old changelog']);
  assert.match(html, /onclick="openFullChangelog\(\)"/);
});
