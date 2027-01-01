// 新首頁借用閱讀模組的接口（介面卡 C2a 第 4 節，CC 寫）：READER IN HOME 區塊。
// 舊畫面的行為由 reader-adapter.test.js 守；這裡只驗「掛在別的節點」多出來的部分。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadContent } = require('../scripts/validate-content');
const { miniDom } = require('./helpers-mini-dom');

const root = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const cut = name => app.match(new RegExp('// ==== ' + name + ' START ====\\n([\\s\\S]*?)// ==== ' + name + ' END ====\\n'));
const adapter = cut('READER ADAPTER'), shell = cut('READER IN HOME');
if (adapter) adapter[1] = app.match(/^var _show = .*\nconst _nightHour = .*\nconst _sysCalm = .*\nfunction _showReset.*$/m)[0] + '\n' + adapter[1];   // 閱讀顯示的開關，緊鄰在轉接器前面

function sandbox(list = ['NUM9', 'NUM20', 'NUM26']) {
  const c = loadContent(path.join(root, 'content.js'));
  const { document, body } = miniDom();
  document.documentElement = { classList: { contains: () => false } };
  document.head = { append() {} };
  const make = id => { const n = document.createElement('div'); n.id = id; body.append(n); return n; };
  const entry = make('reader-entry'), oldHost = make('reader-host'), host = make('frame');
  make('focus-bar'); make('scenario-lbl');
  const s = {
    console, setTimeout: (f, ms) => setTimeout(f, ms > 5000 ? 30 : ms), clearTimeout, crypto: globalThis.crypto, TextEncoder, Promise, JSON, Object, Number, Date, document,
    matchMedia: () => ({ matches: false }), state: { completed: {} }, chapterReadDone: false, currentUser: null,
    choiceConfirmed: false, tracked: [], read: [], mounts: [], order: [], loads: [], failLoad: false,
  };
  vm.createContext(s);
  vm.runInContext(fs.readFileSync(path.join(root, 'core.js'), 'utf8'), s);
  Object.assign(s, { CHAPTERS: c.CHAPTERS, BOOKS: c.BOOKS, SCHEDULE: c.SCHEDULE, BIBLE_LINKS: c.BIBLE_LINKS, BOOK_INTRO: c.BOOK_INTRO });
  vm.runInContext(`
    function isChapterDone(ch) { return isChapterDoneIn(ch, state.completed); }
    function readXpAvailable(ch) { return !isChapterDone(ch); }
    let _drift = false; function _ownerDrifted() { return _drift; }
    function track(n, p) { tracked.push([n, p]); }
    function markAsRead(x) { read.push(x); order.push('read'); }
  `, s);
  vm.runInContext(fs.readFileSync(path.join(root, 'ui/reader/scenes.js'), 'utf8'), s);
  vm.runInContext(require('./helpers-reader-verses').versesSource(), s);
  vm.runInContext(adapter[1] + shell[1], s);
  s.READER_CHAPTERS = list;
  const create = document.createElement;
  document.createElement = tag => {
    const e = create(tag);
    if (tag === 'script' || tag === 'link') setTimeout(() => { s.loads.push(e.src || e.href); if (s.hang) return s.hang.push(e); s.failLoad ? e.onerror() : e.onload(); });
    return e;
  };
  s.JourneyReader = { mount(h, ctx, actions) {
    if (s.breakMount) { h.append(create('p')); throw new Error('壞掉'); }
    const one = { host: h, ctx, actions, gone: 0, updates: [] };
    s.mounts.push(one);
    return { unmount() { one.gone++; }, update(n) { one.updates.push(n); } };
  } };
  const pick = key => { s.selectedChapter = key; vm.runInContext(`readerSync('${key}')`, s); };
  const frame = (extra = {}) => ({ host, calls: s.order, proceed: () => s.order.push('proceed'), close: () => s.order.push('close'), ...extra });
  return { s, host, oldHost, entry, body, pick, frame, open: f => { s.__f = f; return vm.runInContext('readerOpenIn(__f)', s); } };
}
const deepFrozen = o => !o || typeof o !== 'object' || (Object.isFrozen(o) && Object.values(o).every(deepFrozen));

test('接口自成一塊、有自己的大小上限，不碰存檔、選章與手機儲存', () => {
  assert.ok(shell, '找不到 READER IN HOME 區塊');
  assert.equal(app.split('READER IN HOME START').length, 2);
  assert.ok(Buffer.byteLength(shell[0]) <= 3072, Buffer.byteLength(shell[0]) + ' bytes 超過 3 KB');
  assert.equal(shell[1].match(/setTimeout/g).length, 1, '只有載檔逾時可以用計時器');
  assert.doesNotMatch(shell[1], /selectChapter\s*\(|openChapter\s*\(|finalizeCompletion|saveState|saveChapterRecord|flush\w*Pending|\bdb\.|firebase|localStorage|sessionStorage|fetch\(|setInterval|addEventListener|MutationObserver/);
});

test('掛在外框給的節點：舊掛載點、舊入口、reader-open 都不動，資料凍結並帶 shell 與 nextText', async () => {
  const x = sandbox(); x.pick('NUM9');
  assert.equal(x.entry.hidden, false);
  assert.equal(await x.open(x.frame()), 'opened');
  const [one] = x.s.mounts;
  assert.equal(one.host, x.host);
  assert.equal(one.ctx.shell, true);
  assert.equal(one.ctx.nextText, '往下：今日情境 ↓');
  assert.ok(deepFrozen(one.ctx)); assert.ok(Object.isFrozen(one.actions));
  assert.ok(one.ctx.scene, '民 9 應該拿到圖文版');
  assert.equal(x.body.classList.contains('reader-open'), false);
  assert.equal(x.entry.hidden, false);
  assert.deepEqual(JSON.parse(JSON.stringify(x.s.tracked)), [['reader_open', { chapter: 'NUM9', mode: 'read', illustrated: true }]]);
});

test('舊畫面沒有新欄位、也沒有章節筆記動作', async () => {
  const x = sandbox(); x.pick('NUM9');
  await vm.runInContext('_rdOpen()', x.s);
  const [one] = x.s.mounts;
  assert.equal(one.host, x.oldHost);
  assert.ok(!('shell' in one.ctx) && !('nextText' in one.ctx));
  assert.ok(!('openNotes' in one.actions));
  assert.equal(x.body.classList.contains('reader-open'), true);
});

test('下一步、返回交給外框；章節筆記有給才有；track 與舊畫面同一套過濾', async () => {
  const x = sandbox(); x.pick('NUM20');
  await x.open(x.frame());
  let a = x.s.mounts[0].actions;
  a.proceed(); a.close();
  assert.deepEqual(x.s.order, ['proceed', 'close']);
  assert.ok(!('openNotes' in a));
  a.track('reader_spot', { idx: 1, text: '玩家文字' }); a.track('read_chapter', {});
  assert.deepEqual(JSON.parse(JSON.stringify(x.s.tracked.slice(1))), [['reader_spot', { chapter: 'NUM20', idx: 1 }]]);
  await x.open(x.frame({ openNotes: () => x.s.order.push('notes') }));
  a = x.s.mounts[1].actions; a.openNotes();
  assert.equal(x.s.order.at(-1), 'notes');
});

test('點外連：先讓外框記位置，再記已讀；記位置出錯也照樣記；別的來源不收', async () => {
  const x = sandbox(); x.pick('NUM9');
  await x.open(x.frame({ leave: () => x.s.order.push('leave') }));
  const a = x.s.mounts[0].actions;
  a.markRead('bible_com'); assert.deepEqual(x.s.order, ['leave', 'read']);
  a.markRead('already'); assert.deepEqual(x.s.order, ['leave', 'read', 'read']);
  a.markRead('hack'); assert.deepEqual(x.s.read, ['bible_com', 'already']);
  await x.open(x.frame({ leave() { throw new Error('滿了'); } }));
  x.s.mounts[1].actions.markRead('bible_com'); assert.equal(x.s.read.length, 3);
});

test('被收掉（換人、換章、外框自己收）只通知一次，之後進度更新不再叫', async () => {
  const x = sandbox(); x.pick('NUM26'); let gone = 0;
  await x.open(x.frame({ gone: () => gone++ }));
  vm.runInContext('readerRefresh()', x.s); assert.equal(x.s.mounts[0].updates.length, 1);
  vm.runInContext('readerUnmount(); readerUnmount(); readerRefresh()', x.s);
  assert.equal(gone, 1); assert.equal(x.s.mounts[0].gone, 1); assert.equal(x.s.mounts[0].updates.length, 1);
});

test('這章沒有圖文、清單清空、檔案載不到、掛載出錯：回 text，不丟例外、不送 reader_open', async () => {
  let x = sandbox(); x.pick('NUM21'); assert.equal(await x.open(x.frame()), 'text');
  x = sandbox([]); x.pick('NUM9'); assert.equal(await x.open(x.frame()), 'text');
  x = sandbox(); x.pick('NUM9'); x.s.failLoad = true; assert.equal(await x.open(x.frame()), 'text');
  x.s.failLoad = false; assert.equal(await x.open(x.frame()), 'opened', '再試一次就好');
  x = sandbox(); x.pick('NUM9'); x.s.breakMount = true; assert.equal(await x.open(x.frame()), 'text');
  assert.equal(x.host.children.length, 0, '掛到一半壞掉要清乾淨');
  assert.deepEqual(x.s.tracked, []);
});

test('檔案一直沒回應：逾時改用文字；晚到之後能開，而且沒有載第二份；中途斷掉的才重載', async () => {
  const x = sandbox(); x.pick('NUM9'); const late = x.s.hang = [];
  assert.equal(await x.open(x.frame()), 'text');
  assert.equal(await x.open(x.frame()), 'text');
  assert.equal(late.length, 5, '同一個檔不能載兩次');
  x.s.hang = null; late[0].onerror(); late.slice(1).forEach(e => e.onload());
  assert.equal(await x.open(x.frame()), 'opened');
  assert.equal(x.s.loads.length, 6);
});

test('載入失敗時人已經換了、或外框不見：回 stale，不是 text', async () => {
  for (const act of ['_drift = true', `document.getElementById('frame').remove()`]) {
    const x = sandbox(); x.pick('NUM9'); x.s.failLoad = true;
    const p = x.open(x.frame()); vm.runInContext(act, x.s); assert.equal(await p, 'stale', act);
  }
});

test('收掉上一頁時對方又開了一次：只有一次成功', async () => {
  const x = sandbox(); x.pick('NUM9'); let inner;
  await x.open(x.frame({ gone: () => { inner = x.open(x.frame()); } }));
  const outer = await x.open(x.frame());
  assert.deepEqual([outer, await inner], ['stale', 'opened']);
  assert.equal(x.s.mounts.length, 2); assert.equal(x.s.mounts[1].gone, 0);
  assert.equal(x.s.tracked.filter(t => t[0] === 'reader_open').length, 2);
});

test('外框開著時舊畫面掛載失敗：外框只收到一次通知', async () => {
  const x = sandbox(); x.pick('NUM9'); let gone = 0;
  await x.open(x.frame({ gone: () => gone++ })); x.s.breakMount = true;
  await vm.runInContext('_rdOpen()', x.s);
  assert.equal(gone, 1); assert.equal(x.s.mounts[0].gone, 1);
  assert.match(x.entry.innerHTML, /再試一次/); assert.equal(x.entry.hidden, false);
});

test('外框開著時日期列換日不收；收掉之後照舊規則', async () => {
  const x = sandbox(); x.pick('NUM9'); let gone = 0;
  const day = Object.keys(x.s.SCHEDULE).find(d => x.s.SCHEDULE[d].includes('NUM9'));
  const other = Object.keys(x.s.SCHEDULE).find(d => !x.s.SCHEDULE[d].includes('NUM9'));
  await x.open(x.frame({ gone: () => gone++ }));
  for (const d of [other, day, other]) vm.runInContext(`readerDay('${d}')`, x.s);
  assert.equal(gone, 0);
  vm.runInContext('readerUnmount()', x.s);
  assert.equal(gone, 1); assert.equal(x.entry.hidden, true);
  vm.runInContext(`readerDay('${day}')`, x.s); assert.equal(x.entry.hidden, false);
});

test('外框開著、舊畫面正在載入時換日：不會掛上日期不符的章', async () => {
  const x = sandbox(); x.pick('NUM9');
  const other = Object.keys(x.s.SCHEDULE).find(d => !x.s.SCHEDULE[d].includes('NUM9'));
  await x.open(x.frame());
  const p = vm.runInContext('_rdOpen()', x.s); vm.runInContext(`readerDay('${other}')`, x.s); await p;
  assert.equal(x.s.mounts.length, 1); assert.equal(x.s.mounts[0].gone, 1, '按舊入口就先收掉外框');
});

test('外框收到通知時同步換日或換章：舊畫面照換過之後的來', async () => {
  let x = sandbox(); x.pick('NUM9');
  const other = Object.keys(x.s.SCHEDULE).find(d => !x.s.SCHEDULE[d].includes('NUM9'));
  await x.open(x.frame({ gone: () => vm.runInContext(`readerDay('${other}')`, x.s) }));
  await vm.runInContext('_rdOpen()', x.s); assert.equal(x.s.mounts.length, 1);
  x = sandbox(); x.pick('NUM9');
  await x.open(x.frame({ gone: () => x.pick('NUM10') }));
  await vm.runInContext('_rdOpen()', x.s); assert.equal(x.s.mounts.length, 1, '不在試讀清單的章不開');
  x = sandbox(); x.pick('NUM9');
  await x.open(x.frame({ gone: () => x.pick('NUM20') }));
  await vm.runInContext('_rdOpen()', x.s); assert.equal(x.s.mounts.length, 1, '換章以後要重新按，不替玩家開');
  assert.equal(x.entry.hidden, false);
  x = sandbox(); x.pick('NUM9'); let again;
  await x.open(x.frame({ gone: () => { again = x.open(x.frame()); } }));
  await vm.runInContext('_rdOpen()', x.s); assert.equal(await again, 'opened');
  assert.equal(x.s.mounts.length, 2); assert.equal(x.s.mounts[1].host, x.host);
});

test('進度更新時，下一步的字跟著換；先收掉舊畫面再掛外框', async () => {
  const x = sandbox(); x.pick('NUM9');
  await vm.runInContext('_rdOpen()', x.s); assert.equal(x.entry.hidden, true);
  await x.open(x.frame()); assert.equal(x.s.mounts[0].gone, 1);
  assert.equal(x.body.classList.contains('reader-open'), false);
  x.s.state.completed.NUM9 = '2026-12-30'; vm.runInContext('readerRefresh()', x.s);
  assert.equal(x.s.mounts[1].updates[0].nextText, '往下：這一章的題目與默想 ↓');
});

test('等待中換章、收掉、換人、外框節點不見：回 stale，什麼都不掛', async () => {
  for (const act of [`selectedChapter='NUM20'; readerSync('NUM20')`, 'readerUnmount()', '_drift = true', `document.getElementById('frame').remove()`]) {
    const x = sandbox(); x.pick('NUM9');
    const p = x.open(x.frame()); vm.runInContext(act, x.s);
    assert.equal(await p, 'stale', act); assert.equal(x.s.mounts.length, 0, act);
  }
  const x = sandbox(); x.pick('NUM9'); vm.runInContext('_drift = true', x.s);
  assert.equal(await x.open(x.frame()), 'stale'); assert.equal(x.s.loads.length, 0);
});

test('下一步的字：完成、已回應、互動章、回顧章、一般章各一種', () => {
  const x = sandbox(), say = (key, set = '') => { x.s.selectedChapter = key; return vm.runInContext(set + ';readerNextText()', x.s); };
  const list = x.s.CHAPTERS;
  const inter = list.find(c => c.interact).chapter, review = list.find(c => c.type === 'review' && !c.interact).chapter;
  assert.equal(say('NUM9'), '往下：今日情境 ↓');
  assert.equal(say(inter), '往下：經文互動 ↓');
  assert.equal(say(review), '往下：本週回顧 ↓');
  assert.equal(say(inter, 'choiceConfirmed = true'), '往下：回到剛才那一題 ↓');
  assert.equal(say(inter, `state.completed[chapterKey(selectedChapter)] = '2026-12-30'`), '往下：這一章的題目與默想 ↓');
  assert.equal(say('NOPE1'), '');
});

test('整章副本：深層凍結、改不到正式內容；沒載到回 null', () => {
  const x = sandbox();
  const d = vm.runInContext(`chapterContent('NUM9')`, x.s);
  assert.ok(deepFrozen(d)); assert.equal(d.verse, x.s.getChapter('NUM9').verse);
  assert.notEqual(d.guide, x.s.getChapter('NUM9').guide);
  assert.equal(Object.isFrozen(x.s.getChapter('NUM9')), false);
  assert.equal(vm.runInContext(`chapterContent('NOPE1')`, x.s), null);
});
