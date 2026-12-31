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
  for (const [stage, on, user, want] of [['off', false, 1, [true, true, true]], ['param', false, 1, [true, true, true]], ['param', true, 1, [false, false, true]], ['param', true, 0, [false, true, true]], ['choice', false, 1, [false, false, false]], ['on', false, 1, [false, false, false]]]) {
    const b = {}, mine = {}, menu = {}, w = vm.createContext({ _homePick: stage === 'choice' || stage === 'on', _homeEnabled: () => on, currentUser: user ? { uid: 'a' } : null, document: { querySelectorAll: () => [b], getElementById: id => ({ 'fb-my-msgs': mine, 'more-menu-home': menu })[id] } });
    vm.runInContext('function _sheetLook(){};' + fn('_entryHelp') + ';_entryHelp()', w); assert.deepEqual([b.hidden, mine.hidden, menu.hidden], want, stage + on + user);
  }
});

// ── 換人與晚回 ──
function msgs() {
  const nodes = {}, el = id => nodes[id] ||= { innerHTML: '', value: '', textContent: '', style: {}, disabled: false, show: false, classList: { contains: () => nodes[id].show } }, asks = [], log = [];
  const later = () => new Promise((ok, no) => asks.push({ ok, no })), q = { where: () => q, orderBy: () => q, limit: () => q, get: later, collection: () => q, doc: () => q, update: async () => log.push('read') };
  const w = vm.createContext({ document: { getElementById: el }, currentUser: { uid: 'a' }, _authSeq: 1, db: { collection: () => q, batch: () => ({ set() {}, update() {}, commit: later }) }, firebase: { firestore: { FieldValue: { serverTimestamp: () => 0, increment: () => 0 }, Timestamp: { now: () => 0 } } },
    playerReplyUpdate: () => ({}), playerMarkReadUpdate: () => ({}), normalizeUnread: () => true, normalizeFeedbackStatus: () => 'open', showToast: t => log.push(t), openOverlay: id => { el(id).show = true; }, closeOverlay: id => { el(id).show = false; log.push('close ' + id); },
    renderMyMessagesList: l => log.push('list ' + l.map(m => m.id)), renderThreadView: () => log.push('thread'), resetFeedbackForm: () => log.push('form'), _entryHelp() {}, _sheetLook() {}, _homeNote: () => log.push('note'), sessionStorage: { getItem: () => '1', setItem() {} }, UNREAD_TOAST_SESSION_KEY: 'k', console: { warn() {}, error() {} } });
  const run = s => vm.runInContext(s, w);
  run('let _unread = false, myMessagesData = [], currentThreadDocId = null, currentThreadData = null, currentThreadMessages = [], isThreadSending = false, _threadSeq = 0;\n' + ['setUnreadDots', '_dropMessages', '_sameUser', 'openMyMessages', 'openMyMessageThread', 'refreshMyMessagesList', 'checkUnreadFeedback', 'sendThreadMessage'].map(fn).join('\n'));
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
  x.asks.length = x.log.length = 0; x.run('currentThreadDocId = "m1"; currentThreadData = {}; isThreadSending = false'); x.el('thread-text').value = '第一則'; p = x.run('sendThreadMessage()'); const sent = x.asks.shift(); x.run('openMyMessageThread("m1")'); x.el('thread-text').value = '正在打的'; sent.ok(); await p; assert.deepEqual([x.el('thread-text').value, x.log.includes('送出失敗，請稍後再試')], ['正在打的', false], '離開又點回同一串，前一次送成了也不動現在這份');
});

// ── 重置 ──
const resetBox = (o = {}) => {
  const keys = app.match(/const LS_KEYS = \[[\s\S]*?\];/)[0], store = new Map([['jr1:home', '1'], ['jr1:guide:a', '1'], ['jr1:guide:b', '1'], ['bible_state', '{}'], ['sheepfold', 'x']]), sess = new Map([['jr1:resume', '{}']]);
  const box = m => ({ removeItem: k => m.delete(k), getItem: k => m.get(k) ?? null });
  const w = vm.createContext({ localStorage: box(store), sessionStorage: box(sess), _resumeKey: 'jr1:resume', _whoNow: () => 'a', closeOverlay() {}, canResetProgress: () => true, location: { reload: () => w.reload++ }, reload: 0, moved: 0, asked: 0, sent: 0, yes: false, drift: false,
    currentUser: { uid: 'a' }, unlockedAchievements: {}, _achPending: {}, _achRead: 'a', _authSeq: 1, _ownerDrifted: () => w.drift, _lastSynced: 'x', _syncShot: () => 'x', showToast() {}, resendNow: async () => { w.sent++; await null; w.during?.(); },
    _chMem: {}, _reflMem: {}, confirm: () => { w.asked++; w.asking?.(); return w.yes; }, _memToPhone: () => { w.moved = store.has('bible_state') ? -1 : 1; }, ...o });
  vm.runInContext(keys + '\nlet _resetting = false;\n' + fn('doReset'), w);
  return { w, store, sess, go: () => vm.runInContext("doReset('all')", w), kept: () => [w.reload, store.size] };
};
test('全部清掉：連新首頁的選擇、自己的帶路記號、讀到哪裡都清；別人的帶路記號與其他鍵留著', async () => {
  const x = resetBox({ _reflMem: { a: [{}] } }); await x.go(); assert.deepEqual([x.w.asked, ...x.kept()], [1, 0, 5], '默想還沒存好：先問，不要就什麼都不動');
  x.w.yes = true; await x.go(); assert.deepEqual([...x.store.keys()], ['jr1:guide:b', 'sheepfold']); assert.equal(x.sess.size, 0); assert.equal(x.w.reload, 1); assert.equal(x.w.moved, 1, '清完才把只在記憶體的待送搬進手機');
});
test('全部重置與主進度：都存好就不多問；沒上雲端先再存一次，還是不行才問；訪客不補送（2026-12-31）', async () => {
  let x = resetBox(); await x.go(); assert.deepEqual([x.w.sent, x.w.asked, x.w.reload], [0, 0, 1]);
  x = resetBox({ _lastSynced: '' }); x.w.during = () => { x.w._lastSynced = 'x'; }; await x.go(); assert.deepEqual([x.w.sent, x.w.asked, x.w.reload], [1, 0, 1], '補上了就不必嚇人');
  x = resetBox({ _lastSynced: '' }); await x.go(); assert.deepEqual([x.w.sent, x.w.asked, ...x.kept()], [1, 1, 0, 5], '只有主進度沒送到，也要問');
  x = resetBox({ _lastSynced: '', currentUser: null }); await x.go(); assert.deepEqual([x.w.sent, x.w.asked, x.w.reload], [0, 0, 1]);
});
test('全部重置等待時：連按只跑一次；換人、別的分頁換了帳號，一個字都不清（2026-12-31）', async () => {
  let x = resetBox({ _lastSynced: '' }); await Promise.all([x.go(), x.go()]); assert.deepEqual([x.w.sent, x.w.asked], [1, 1]); await x.go(); assert.equal(x.w.sent, 2, '等完可以再按');
  for (const change of [w => { w._whoNow = () => 'b'; }, w => { w._authSeq++; }, w => { w.drift = true; }]) {
    x = resetBox({ _lastSynced: '', yes: true }); x.w.during = () => change(x.w); await x.go(); assert.deepEqual([x.w.asked, ...x.kept()], [0, 0, 5]);
    x = resetBox({ _lastSynced: '', yes: true }); x.w.asking = () => change(x.w); await x.go(); assert.deepEqual([x.w.asked, ...x.kept()], [1, 0, 5], '問的時候才換人也不清');
  }
});

// ── 設定頁的資料與動作 ──
const page = (o = {}) => open({ page: 'settings', ...o });
test('設定：不含帳號代碼；訪客、LINE、Google 分得出來；名字小組字級新回覆都照正式版', async () => {
  const x = await page({ before: w => { w.groupName = () => '甲組'; w._unread = true; w.document.documentElement.classList = { contains: k => k === 'fs-lg' }; } }), v = plain(x.act.settings());
  assert.deepEqual([v.name, v.isGuest, v.account, v.group, v.unread, v.font, v.commit, v.homeSwitch, v.version], ['甲', false, 'Google', '甲組', true, 'lg', true, false, 'x']); assert.deepEqual(v.show, { night: x.run('_nightHour()'), calm: false, plain: false }); assert.ok(!/uid|email/.test(JSON.stringify(v))); assert.ok(Object.isFrozen(x.act.settings().show));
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
  assert.match(app, /const _rdCalm = \(\) => _show\.calm \|\| /); for (const [sys, own, want] of [[true, true, true], [true, false, true], [false, true, false]]) { const y = await page({ before: w => { w.document.documentElement.classList = { contains: () => false }; w.matchMedia = () => ({ matches: sys }); } }); y.act.setShow('calm', own); assert.equal(plain(y.act.settings()).fixed.calm, want, sys + ' ' + own); y.w.homeUnmount(); } assert.match(app, /if \(!_show\.plain\) try \{/); assert.equal((app + read('ui/home/pages-data.js') + read('ui/home/flow-data.js')).match(/\b[a-z]\w* ?> ?21\b|getHours\(\) ?> ?21/g).length, 1, '夜間只在一處判斷');
});
test('其他動作：個人資料、留言、重置、字級、明天約定都開正式的；約定同值不動；換回舊首頁只在選用階段', async () => {
  const x = await page(); x.log.length = 0; x.act.openProfile(); x.act.openMessages(); x.act.openReset(); x.act.setFont('lg'); x.act.setFont('huge'); x.act.setCommit(true); x.act.setCommit(false); assert.deepEqual([...x.log], ['profile', 'messages', 'overlay reset-overlay', 'font lg', 'commit']); x.act.oldHome(); assert.ok(x.has('home-new'));
  x.host.inert = true; x.log.length = 0; for (const k of ['openProfile', 'openMessages', 'openReset', 'setFont', 'login', 'logout', 'setShow']) x.act[k]('lg', true); assert.deepEqual([...x.log], []); x.host.inert = false; const act = x.act; x.w.homeUnmount('owner'); for (const k of ['settings', 'changelog']) assert.equal(act[k](), null); act.logout(); assert.ok(!x.log.includes('auth'));
});
test('更新公告：照抄舊畫面那一份，版本、日期、標籤、內文都在', () => {
  // 用小解析器走一遍正式版那段 HTML，再和直接數出來的比
  const part = html.slice(html.indexOf('id="page-changelog"')), raw = part.slice(0, part.indexOf('<!-- /')  > 0 ? part.indexOf('<!-- /') : undefined).split('<div class="log-entry').slice(1), text = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
  const node = (s, tag) => ({ textContent: text(s), classList: { contains: c => c === tag } }), pick = (s, c) => (s.match(new RegExp(`class="${c}[^"]*"[^>]*>([\\s\\S]*?)</(?:div|span)>`)) || [])[1];
  const entries = raw.map(e => ({ querySelector: q => pick(e, q.slice(1)) == null ? null : node(pick(e, q.slice(1))), querySelectorAll: () => e.split('<div class="log-item"').slice(1).map(i => { const spans = [...i.split('</div>')[0].matchAll(/<span([^>]*)>([\s\S]*?)<\/span>/g)]; return { textContent: text('<div' + i.split('</div>')[0]), querySelector: () => spans[0] && /log-tag/.test(spans[0][1]) ? node(spans[0][2]) : null, lastElementChild: spans.length ? node(spans.at(-1)[2], /log-tag/.test(spans.at(-1)[1]) ? 'log-tag' : '') : null }; }) }));
  const src = read('ui/home/pages-data.js'), cut = src.slice(src.indexOf('let _news;'), src.indexOf('// 給畫面的動作')), w = vm.createContext({ document: { querySelectorAll: q => q === '#page-changelog .log-entry' ? entries : [] }, _rdZ: v => v }); vm.runInContext(cut, w);
  const all = entries.splice(0); assert.deepEqual(plain(vm.runInContext('changelogView()', w)), []); entries.push(...all); /* 空的不記住：再試一次讀得到 */ const list = plain(vm.runInContext('changelogView()', w)); assert.ok(list.length > 10); assert.deepEqual(list.filter(e => !(e.title && e.items.length && e.items.every(i => i.text && i.tag))), []); assert.ok(list.every(e => e.title && e.items.length && e.items.every(i => i.text && i.tag && i.text !== i.tag))); assert.equal(list.reduce((n, e) => n + e.items.length, 0), (html.match(/class="log-item"/g) || []).length); assert.match(list[0].title, /^\d{4}\.\d\d\.\d\d/);
});
test('版本彈窗「查看完整更新公告」：新首頁沒開照舊；開著改開新的公告頁；沒開成退回舊的', async () => {
  const go = async run => { const log = [], w = vm.createContext({ setTimeout: f => setTimeout(f, 5), switchPage: p => log.push('old ' + p), closeVersionNotice: () => log.push('close'), _pagesClose: () => log.push('shut'), track: (n, d) => log.push(n + d.page), _homeRun: run && { ...run, actions: { leaveReading: () => log.push('leave'), openPage: p => run.deny ? false : (log.push('new ' + p), true) } } }); w.w = w; if (run?.host?.inert) setTimeout(() => { w._homeRun.host.inert = false; log.push('free'); }, 30); vm.runInContext(fn('openFullChangelog'), w); await vm.runInContext('openFullChangelog()', w); return log; };
  assert.deepEqual(await go(null), ['old changelog', 'close']); assert.deepEqual(await go({ module: {}, page: null, host: {} }), ['close', 'shut', 'new changelog', 'page_switchchangelog']); assert.deepEqual(await go({ module: {}, page: {}, host: {} }), ['close', 'leave', 'shut', 'new changelog', 'page_switchchangelog']); assert.deepEqual(await go({ module: null }), ['close', 'old changelog']);
  assert.deepEqual(await go({ module: {}, deny: true, host: {} }), ['close', 'shut'], '沒開成不記事件'); assert.deepEqual(await go({ module: {}, host: { inert: true } }), ['close', 'free', 'shut', 'new changelog', 'page_switchchangelog'], '說明視窗蓋著就等它關');
  assert.match(html, /onclick="openFullChangelog\(\)"/);
});
test('登入登出前要不要問：真的草稿表。寫到一半、別處完成但字沒存，都要問；存好了、清空了、上一個人的不問', () => {
  const box = { value: '' }, w = vm.createContext({ document: { getElementById: () => box }, selectedChapter: 'NUM9', chapterKey: k => k, state: { completed: {} }, _otherOwner: () => !!w.other, _doneHere: () => !!w.state.completed.NUM9, _openUndone: true, _reflDrafts: new Map(), _reflLate: new Map() }); vm.runInContext(fn('_draftAtRisk'), w); const ask = () => vm.runInContext('_draftAtRisk()', w);
  assert.equal(ask(), false); box.value = '字'; assert.equal(ask(), true); w.state.completed.NUM9 = 'x'; assert.equal(ask(), true, '途中在別處完成'); w._openUndone = false; assert.equal(ask(), false, '在這裡完成、存好了');
  w._reflDrafts.set('NUM9', '舊的一半'); assert.equal(ask(), false, '目前這章以輸入欄為準'); w._reflDrafts.set('NUM8', '另一章一半'); assert.equal(ask(), true); w.state.completed.NUM8 = 'x'; assert.equal(ask(), true, '別章在別處完成，字還沒存'); w._reflDrafts.clear(); assert.equal(ask(), false); w._reflLate.set('NUM7', { bad: false }); assert.equal(ask(), false); w._reflLate.set('NUM7', { bad: true }); assert.equal(ask(), true, '上次沒存成'); w.other = true; assert.equal(ask(), false);
});
test('求助送出途中換了人、或重開了表單：晚到的結果不動現在這份；同一份才顯示感謝', async () => {
  for (const how of ['same', 'user', 'reopen']) for (const bad of [false, true]) {
    let go; const log = [], w = vm.createContext({ feedbackState: { mood: 'a', identity: 'anon', wantReply: 'no', category: 'b' }, currentUser: { uid: 'a' }, _authSeq: 1, _fbSeq: 1, selectedChapter: null, state: { setup: true }, document: { getElementById: () => ({ value: '' }) }, localStorage: { setItem() {} }, track() {}, console: { error() {} }, showToast: () => log.push('fail'), showFeedbackThanks: () => log.push('thanks'), checkAchievements: () => log.push('ach'), setTimeout: f => f(), firebase: { firestore: { FieldValue: { serverTimestamp: () => 0 } } }, db: { collection: () => ({ add: () => new Promise((y, n) => { go = bad ? () => n(Error()) : y; }) }) } });
    vm.runInContext(fn('_sameUser') + fn('submitFeedback'), w); const p = vm.runInContext('submitFeedback()', w); if (how === 'user') { w.currentUser = { uid: 'b' }; w._authSeq++; } if (how === 'reopen') w._fbSeq++; go(); await p; assert.deepEqual(log, how === 'user' ? [] : bad ? ['fail'] : how === 'same' ? ['thanks', 'ach'] : ['ach'], how + bad);
  }
});
test('換人、換回舊首頁：閱讀顯示恢復原樣', async () => {
  for (const go of [x => x.w.homeUnmount('owner'), x => x.run('setHomeChoice(false)')]) { const x = await page(); x.act.setShow('calm', true); x.act.setShow('plain', true); go(x); assert.deepEqual(plain(x.w._show), { night: false, calm: false, plain: false }); assert.ok(!x.has('home-calm')); x.w.homeUnmount('owner'); }
});
