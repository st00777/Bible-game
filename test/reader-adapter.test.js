// 新閱讀頁轉接器守門（reader-num-spec §4、§5.1、§7.2、§7.5）
// 1) 靜態：轉接器只在 START/END 區塊內，四個收掉時機都接上，不呼叫 selectChapter、不改存檔函式。
// 2) 執行：把區塊抽出來放進 vm，餵正式 content.js／core.js／scenes.js／verses.js，
//    確認執行期算出的指紋與測試期相同（三章 scene 都不是 null）、ctx 全凍結、經文只給本章用得到的節、
//    指紋不合時退回文字版、事件白名單會濾掉文字參數。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadContent } = require('../scripts/validate-content');

const root = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'bible-game-v2.html'), 'utf8');
const m = app.match(/\/\/ ==== READER ADAPTER START ====\n([\s\S]*?)\/\/ ==== READER ADAPTER END ====\n/);

test('轉接器區塊存在、只有一份，且不呼叫 selectChapter／不碰存檔與 Firebase', () => {
  assert.ok(m, '找不到 READER ADAPTER 區塊');
  assert.equal(app.split('READER ADAPTER START').length, 2);
  // 上限 6 KB（reader-num-spec §3 表；James 2026-12-20 同意由 3 KB 調整）
  assert.ok(Buffer.byteLength(m[0]) <= 6144, '轉接器區塊 ' + Buffer.byteLength(m[0]) + ' bytes 超過 6 KB');
  const block = m[1];
  // 試讀章清單只能是 NUM9／NUM20／NUM26 的子集（不准擴章）；空陣列或拿掉某章＝回退，必須仍能通過測試（2026-12-21 回退演練發現原本寫死三章、回退一行會讓測試失敗）
  const list = block.match(/var READER_CHAPTERS = \[([^\]]*)\];/);
  assert.ok(list, '找不到 READER_CHAPTERS 宣告');
  const keys = list[1].split(',').map(x => x.trim()).filter(Boolean).map(x => x.replace(/^'|'$/g, ''));
  assert.ok(keys.every(k => ['NUM9', 'NUM20', 'NUM26'].includes(k)), 'READER_CHAPTERS 只能是 NUM9／NUM20／NUM26 的子集：' + keys.join(','));
  assert.equal(new Set(keys).size, keys.length, 'READER_CHAPTERS 不得重複');
  assert.doesNotMatch(block, /selectChapter\s*\(|finalizeCompletion|saveState|saveChapterRecord|flush\w*Pending|\bdb\.|firebase|localStorage|sessionStorage|fetch\(/);
  // markAsRead 只被呼叫、不被改寫
  assert.doesNotMatch(block, /markAsRead\s*=|function markAsRead/);
});

test('四個收掉時機與選章同步都接上（各在函式第一行／最末）', () => {
  assert.match(app, /function switchToOwner\(owner\) \{\n  readerUnmount\(\);/);
  assert.match(app, /auth\.onAuthStateChanged\(async user => \{\n  readerUnmount\(\);/);
  assert.match(app, /function exitFocusMode\(opts\) \{\n  readerUnmount\(\);/);
  assert.match(app, /renderRewardRecovery\(ch\);[^\n]*\n  _restoreSession\(data\);\n  readerSync\(ch\);[^\n]*\n\}/);
  assert.match(app, /if \(e\.key === 'bible_state_owner'\) \{ readerUnmount\(\); homeUnmount\('owner'\); if \(_driftHeld && !_ownerDrifted\(\)\) _checkDrift\(\); else reloadForOwner\(\); return; \}/);
});

test('2026-12-24 新增的通知點：日期列、別的分頁存檔、雲端同步都會通知閱讀頁；同步那條和存檔分開', () => {
  assert.match(app, /function updateDayInfoBar\(ds, d\) \{\n  readerDay\(ds\);/);
  const st = app.slice(app.indexOf("window.addEventListener('storage'"));
  assert.match(st.slice(0, st.indexOf('\n});')), /state = loadState\(\);[\s\S]*_growWith\(mine\);[\s\S]*\n    readerRefresh\(\);[^\n]*\n  \} catch/);
  assert.match(app, /r = await _syncOnce\(uid\); _tellHome\('sync'\); Promise\.resolve\(\)\.then\(readerRefresh\)\.catch\(\(\) => \{\}\); \} while/);
  assert.match(app, /function refreshHome\(\) \{\n  readerRefresh\(\);/);
  // 返回列章名跟著選章換；舊頁面沒有這個元素時不能讓開章中斷
  assert.match(app, /const barCh = document\.getElementById\('focus-bar-ch'\);\n  if \(barCh\) barCh\.textContent = /);
  // 補讀後的捲動：已經返回或換章就不捲，不試讀的章照原本
  assert.match(app, /const session = _chapterSession, trial = _rd\.c;[^\n]*\n    setTimeout\(\(\) => \{\n      if \(session !== _chapterSession \|\| !document\.body\.classList\.contains\('focus-mode'\)\) return;[^\n]*\n\s*if \(trial\) return _rdTo\('reader-entry'\);[^\n]*\n\s*document\.querySelector\('\.verse-card'\)\.scrollIntoView/);
});

test('HTML 只加兩個空容器（在經文卡正上方）與一條 CSS', () => {
  assert.match(html, /<div id="reader-entry" hidden><\/div>[^\n]*\n\s*<div id="reader-host"><\/div>[^\n]*\n\s*<!-- Verse \+ Reading Steps card -->\n\s*<div class="verse-card" id="verse-card">/);
  assert.match(html, /body\.reader-open #verse-card \{ display: none; \}/);
  assert.equal(html.split('reader-open').length, 2);
});

test('背景清理（§11.4）：模組監聽全掛在同一個 AbortSignal、計時器與動畫在 unmount 清掉；轉接器自己沒有任何監看或計時器', () => {
  const js = fs.readFileSync(path.join(root, 'ui/reader/reader.js'), 'utf8');
  // 不准出現收不乾淨的背景工作（真瀏覽器實測紀錄見 docs/integration/reader-round1-acceptance-2026-12-20.md、round2）
  assert.doesNotMatch(js, /setInterval|requestAnimationFrame|IntersectionObserver|ResizeObserver|MutationObserver|new Image\b|\bwindow\.addEventListener/);
  // document 上只准一個「切到背景就停動畫」的監聽（民 9 雲彩，第二輪），且同樣帶 signal
  assert.equal([...js.matchAll(/\bdocument\.addEventListener\(/g)].length, 1);
  assert.match(js, /document\.addEventListener\('visibilitychange', [\s\S]*?, options\);/);
  const adds = [...js.matchAll(/addEventListener\(/g)].length;
  assert.equal([...js.matchAll(/addEventListener\([\s\S]*?, options\);/g)].length, adds, '每個 addEventListener 都要帶 options（signal）');
  assert.match(js, /const options = \{ signal: events\.signal \};/);
  assert.match(js, /mountCloud\(figure, ctx, actions, signal\) \{\n    const options = \{ signal \};/);
  assert.match(js, /cloudCleanup = mountCloud\(figure, ctx, actions, events\.signal\);/);
  // 計時器都要有名字、都要清：插畫逾時 timer（unmount 清）、雲彩逾時 deadline（cleanup 清，unmount 呼叫 cleanup）。
  // 2026-12-25：分段掛上內容（介面卡第 10 節 V1）可以多一個 stage，用了就必須在 unmount 清掉
  const timers = [...js.matchAll(/(\w+) = setTimeout\(/g)].map(x => x[1]);
  assert.equal([...js.matchAll(/setTimeout\(/g)].length, timers.length, '每個 setTimeout 都要存進變數，才清得掉');
  assert.ok(timers.every(n => ['timer', 'deadline', 'stage'].includes(n)), '多了沒登記的計時器：' + timers);
  assert.equal(new Set(timers).size, timers.length, '同一個變數排兩個計時器，前一個就清不掉');
  assert.ok(timers.includes('timer') && timers.includes('deadline'));
  const un = js.slice(js.lastIndexOf('\n      unmount() {')); assert.ok(un.includes('events.abort()'), '找不到模組的 unmount');
  if (timers.includes('stage')) assert.match(un.slice(0, un.indexOf('\n      },')), /clearTimeout\(stage\);/);
  assert.match(js, /deadline = setTimeout\(/);
  assert.match(js, /function cleanup\(\) \{\n      stop\(\);\n      clearTimeout\(deadline\);/);
  assert.match(js, /unmount\(\) \{[\s\S]*?events\.abort\(\);[\s\S]*?clearTimeout\(timer\);\n\s*cloudCleanup\?\.\(\);/);
  // Web Animations：每個 .animate( 的結果都收進 motions，stop() 全部 cancel
  const anims = [...js.matchAll(/\.animate\(/g)].length;
  assert.equal(anims, 2);
  assert.match(js, /motions\.push\(gait, stride\);/);
  assert.match(js, /function stop\(\) \{\n      for \(const item of motions\) item\.cancel\(\);/);
  // 2026-12-24：字級全走 CSS 變數，轉接器不再監看、不再重掛（原本要靠 disconnect 收掉的監看整個拿掉，比原斷言更嚴）
  assert.doesNotMatch(m[1], /MutationObserver|ResizeObserver|setInterval|addEventListener/);
  // 2026-12-25：唯一允許的 setTimeout 是「讓出主執行緒」那一個；它只解開等待，之後一律重新核對 t，收掉後不會再動畫面
  assert.equal([...m[1].matchAll(/setTimeout/g)].length, 1);
  assert.match(m[1], /const _rdY = \(\) => new Promise\(r => setTimeout\(r\)\);/);
});

// ── 執行期：在 vm 裡跑轉接器的 _rdCtx 與 actions ──
// 功能測試一律自己帶三章清單：正式程式用回退開關（清空或拿掉某章）時，這些測試仍要能跑（2026-12-21 演練、2026-12-24 叩叩對帳）
function sandbox(list = ['NUM9', 'NUM20', 'NUM26']) {
  const c = loadContent(path.join(root, 'content.js'));
  const ctx = {
    console, setTimeout, crypto: globalThis.crypto, TextEncoder, Promise, JSON, Object, Number, Date,
    matchMedia: () => ({ matches: false }),
    document: { documentElement: { classList: { contains: k => k === 'fs-md' } }, getElementById: () => null, body: { classList: { add() {}, remove() {}, contains: () => false } } },
    state: { completed: { NUM9: '2026-12-22' } }, chapterReadDone: false, currentUser: null, tracked: [], read: [],
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'core.js'), 'utf8'), ctx);
  Object.assign(ctx, { CHAPTERS: c.CHAPTERS, BOOKS: c.BOOKS, SCHEDULE: c.SCHEDULE, BIBLE_LINKS: c.BIBLE_LINKS, BOOK_INTRO: c.BOOK_INTRO });
  vm.runInContext(`
    for (const f of ['getChapter','chapterKey','chapterLabel','chapterFull','bookOfChapter','findScheduleDate','getScheduleChapters','isChapterDoneIn'])
      if (typeof globalThis[f] !== 'function' && typeof Core !== 'undefined') globalThis[f] = Core[f];
    function isChapterDone(ch) { return isChapterDoneIn(ch, state.completed); }
    function readXpAvailable(ch) { return !isChapterDone(ch); }
    let _drift = false; function _ownerDrifted() { return _drift; }
    function track(n, p) { tracked.push([n, p]); }
    function markAsRead(s) { read.push(s); }
  `, ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'ui/reader/scenes.js'), 'utf8'), ctx);
  vm.runInContext(require('./helpers-reader-verses').versesSource(), ctx);
  vm.runInContext(app.match(/^var _show = .*\nconst _nightHour = .*\nconst _sysCalm = .*\nfunction _showReset.*$/m)[0], ctx);   // 閱讀顯示的開關，緊鄰在轉接器前面
  vm.runInContext(m[1], ctx);
  ctx.READER_CHAPTERS = list;
  return ctx;
}

const deepFrozen = o => !o || typeof o !== 'object' || (Object.isFrozen(o) && Object.values(o).every(deepFrozen));

test('執行期指紋與測試期一致：三章都拿到插畫版，ctx 全凍結，經文只給本章', async () => {
  const s = sandbox();
  assert.equal(typeof s.getChapter, 'function', 'core.js 函式沒有掛到全域，請調整測試');
  for (const key of ['NUM9', 'NUM20', 'NUM26']) {
    const c = await vm.runInContext(`_rdCtx('${key}')`, s);
    assert.ok(c.scene, key + ' 執行期 src 比對失敗，退回了文字版');
    assert.ok(deepFrozen(c), key + ' ctx 沒有全部凍結');
    assert.equal(c.key, key);
    assert.equal(c.verse, s.getChapter(key).verse);
    assert.equal(c.bookKey, 'NUM');
    assert.deepEqual(JSON.parse(JSON.stringify(c.merged)), key === 'NUM20' ? { siblings: ['NUM21'] } : null);
    assert.deepEqual(Object.keys(c.verses).sort(), { NUM26: ['26:53', '26:54', '26:55', '26:56'], NUM9: ['9:16', '9:17', '9:22'] }[key] || []);
    assert.equal(c.done, key === 'NUM9');
    assert.equal(c.xpReady, key !== 'NUM9', '已完成的章不能再承諾 +15');
    assert.equal(c.doneDate, key === 'NUM9' ? '2026-12-22' : null);
    for (const banned of ['state', 'uid', 'reflection', 'choices']) assert.ok(!(banned in c), banned);
  }
});

test('指紋或經文不合 → scene:null、verses:{}（不擋啟動）', async () => {
  const s = sandbox();
  vm.runInContext(`READER_SCENES.NUM26 = Object.assign({}, READER_SCENES.NUM26, { src: 'deadbeef' })`, s);
  let c = await vm.runInContext(`_rdCtx('NUM26')`, s);
  assert.equal(c.scene, null);
  assert.deepEqual({ ...c.verses }, {});
  const s2 = sandbox();
  vm.runInContext(`READER_VERSES = { v: 1, src: READER_VERSES.src, verses: { NUM26: { '26:53': '' } } }`, s2);
  c = await vm.runInContext(`_rdCtx('NUM26')`, s2);
  assert.equal(c.scene, null);
  assert.deepEqual({ ...c.verses }, {});
  // NUM9 不需要經文，但 verses.js 的 src 不合也一律退回文字版（§7.5 第 4 步）
  const s3 = sandbox();
  vm.runInContext(`READER_VERSES = { v: 1, src: 'deadbeef', verses: READER_VERSES.verses }`, s3);
  c = await vm.runInContext(`_rdCtx('NUM9')`, s3);
  assert.equal(c.scene, null);
});

test('actions：markRead 只收兩種來源；track 只放行 §5.2 事件與數字／列舉參數', async () => {
  const s = sandbox();
  const c = await vm.runInContext(`_rdCtx('NUM26')`, s);
  let acts;
  s.JourneyReader = { mount: (h, ctx, a) => { acts = a; return { unmount() {} }; } };
  s.document.getElementById = () => ({ hidden: false, replaceChildren() {}, scrollIntoView() {}, style: {} });
  s.__c = c;
  assert.equal(vm.runInContext(`_rdMount(__c)`, s), 1);
  assert.ok(Object.isFrozen(acts));
  assert.deepEqual(Object.keys(acts).sort(), ['close', 'markRead', 'openBookIntro', 'openFeedback', 'openFontSize', 'proceed', 'track']);
  acts.markRead('bible_com'); acts.markRead('already'); acts.markRead('hack');
  assert.deepEqual(s.read, ['bible_com', 'already']);
  acts.track('reader_spot', { chapter: 'X', idx: 2, text: '玩家文字' });
  acts.track('reader_close', { dwellSec: '12秒' });
  acts.track('reader_art_fail', { reason: 'load' });
  acts.track('reader_art_fail', { reason: '別的字' });
  acts.track('reader_open', { chapter: 'NUM26' });
  acts.track('read_chapter', {});
  assert.deepEqual(JSON.parse(JSON.stringify(s.tracked)), [
    ['reader_spot', { chapter: 'NUM26', idx: 2 }],
    ['reader_close', { chapter: 'NUM26' }],
    ['reader_art_fail', { chapter: 'NUM26', reason: 'load' }],
    ['reader_art_fail', { chapter: 'NUM26' }],
  ]);
});

test('帳號未定時打不開：登入擋板在、或別的分頁換了人', async () => {
  const s = sandbox(); let guard = null, loaded = 0;
  s.selectedChapter = 'NUM9';
  s.document.getElementById = id => (id === 'login-busy' ? guard : null);
  s.document.createElement = () => { loaded++; return {}; }; s.document.head = { append() {} };
  guard = {}; await vm.runInContext('_rdOpen()', s); assert.equal(loaded, 0);
  guard = null; vm.runInContext('_drift = true', s); await vm.runInContext('_rdOpen()', s); assert.equal(loaded, 0);
  vm.runInContext('_drift = false; void _rdOpen()', s); assert.ok(loaded > 0, '對照：帳號確定就會開始載入');
});

// ── 2026-12-24 準備③ ──
function dom(s, missing = []) {   // 最小假頁面：入口、掛載點、焦點列
  const make = id => ({ id, hidden: false, innerHTML: '', style: {}, offsetHeight: 54, scrolled: 0, replaceChildren() {}, scrollIntoView() { this.scrolled++; } });
  const els = Object.fromEntries(['reader-entry', 'reader-host', 'focus-bar', 'scenario-lbl'].filter(i => !missing.includes(i)).map(i => [i, make(i)]));
  s.document.getElementById = id => els[id] || null;
  s.mounts = [];
  s.updates = [];
  s.JourneyReader = { mount: (h, ctx, a) => { s.mounts.push(ctx); s.acts = a; return { unmount() { s.unmounted = (s.unmounted || 0) + 1; }, update(n) { s.updates.push(JSON.parse(JSON.stringify(n))); if (s.updateThrows) throw new Error('畫面壞掉'); } }; } };
  s.document.createElement = () => { const e = {}; setTimeout(() => e.onload?.(), s.loadDelay || 0); return e; };
  s.document.head = { append() {} };
  return els;
}
const wait = (ms = 40) => new Promise(r => setTimeout(r, ms));

test('舊頁面配新程式（沒有容器）：開章、換日期、收掉、通知都不丟錯，也不顯示入口', async () => {
  for (const missing of [['reader-entry', 'reader-host'], ['reader-entry'], ['reader-host']]) {
    const s = sandbox(); dom(s, missing); s.selectedChapter = 'NUM26';
    vm.runInContext(`readerSync('NUM26'); readerDay('2027-01-01'); readerDay('2027-01-06'); readerRefresh(); readerUnmount()`, s);
    assert.ok(!vm.runInContext('_rd.c', s), missing.join('、'));
  }
});

test('日曆改選別的日期：入口收起、開著的閱讀頁收掉；選回來入口再出現；真的換章後以新章為準', async () => {
  const s = sandbox(), el = dom(s); s.selectedChapter = 'NUM9';
  vm.runInContext(`readerSync('NUM9'); readerDay('2026-12-22')`, s);
  assert.equal(el['reader-entry'].hidden, false, '同一天：入口在');
  await vm.runInContext('_rdOpen()', s); assert.equal(s.mounts.length, 1);
  vm.runInContext(`readerDay('2026-12-22')`, s); assert.equal(s.unmounted, undefined, '同一天重畫日期列，不收正在讀的');
  vm.runInContext(`readerDay('2027-01-01')`, s);
  assert.equal(s.unmounted, 1); assert.equal(el['reader-entry'].hidden, true, '1/1 沒有民 9：入口收起');
  vm.runInContext(`readerDay('2026-12-22')`, s); assert.equal(el['reader-entry'].hidden, false, '選回民 9 那天');
  vm.runInContext(`readerDay('2027-01-01')`, s); s.selectedChapter = 'NUM20'; vm.runInContext(`readerSync('NUM20')`, s);
  assert.equal(el['reader-entry'].hidden, false, '點了民 20 的卡片');
  vm.runInContext(`readerDay('2027-01-01')`, s); assert.equal(el['reader-entry'].hidden, false, '合併日含民 20');
  s.selectedChapter = 'NUM21'; vm.runInContext(`readerSync('NUM21'); readerDay('2027-01-06'); readerDay('2027-01-01')`, s);
  assert.equal(el['reader-entry'].hidden, true, '非試讀章，選哪天都沒有入口');
});

test('還在載入時改選別的日期：載完也不會開出上一章', async () => {
  const s = sandbox(); dom(s); s.selectedChapter = 'NUM9'; s.loadDelay = 20;
  vm.runInContext(`readerSync('NUM9'); void _rdOpen(); readerDay('2027-01-01')`, s);
  await wait(80); assert.equal(s.mounts.length, 0);
  vm.runInContext(`readerDay('2026-12-22')`, s); await vm.runInContext('_rdOpen()', s);
  assert.equal(s.mounts.length, 1, '對照：選回來再按就開得了');
});

test('首次開啟分段：載檔、組資料、捲動不在同一個任務；掛上的資料是當下的；中途收掉不再捲（2026-12-25 長任務）', async () => {
  const s = sandbox(), el = dom(s); s.selectedChapter = 'NUM26'; const seen = [];
  let tick = 0, on = true; (function next() { tick++; if (on) setTimeout(next); })();
  s.document.createElement = () => { const e = {}; setTimeout(() => { seen.push(['load', tick]); e.onload?.(); }); return e; };
  const mount = s.JourneyReader.mount; s.JourneyReader = { mount: (...a) => { seen.push(['mount', tick]); return mount(...a); } };
  el['reader-host'].scrollIntoView = () => seen.push(['scroll', tick]);
  const ctx = s._rdCtx; s._rdCtx = async c => { seen.push(['ctx', tick]); return ctx(c); };
  vm.runInContext(`readerSync('NUM26')`, s); await vm.runInContext('_rdOpen()', s); on = false;
  const at = n => seen.filter(x => x[0] === n).pop()[1];
  assert.ok(at('load') < at('ctx') && at('mount') < at('scroll'), JSON.stringify(seen));
  // 組資料和掛載之間不再讓出：讀完狀態、進度取用後立刻掛上，沒有空檔可以過時（叩叩對帳）
  assert.match(m[1], /await _rdY\(\); c = await _rdCtx\(ch\); \} catch/);
  // 指紋算完、取快照「之前」才讓出：掛載前最後一次讀到的一定是當下的進度與已讀狀態
  assert.match(m[1], /await _rdY\(\);\n  return _rdZ\(\{ key: k,/);
  assert.equal([...m[1].matchAll(/await _rdY\(\)/g)].length, 3);
  // 掛上後、捲動前就收掉：不再捲
  const s2 = sandbox(), el2 = dom(s2); s2.selectedChapter = 'NUM9'; vm.runInContext(`readerSync('NUM9')`, s2);
  const m2 = s2.JourneyReader.mount; s2.JourneyReader = { mount: (...a) => { setTimeout(() => vm.runInContext('readerUnmount()', s2)); return m2(...a); } };
  await vm.runInContext('_rdOpen()', s2); assert.equal(el2['reader-host'].scrolled, 0);
  // 萬一重複打開：舊的那份一定先收掉，不留監聽
  const s3 = sandbox(); dom(s3); s3.selectedChapter = 'NUM9'; vm.runInContext(`readerSync('NUM9')`, s3);
  await vm.runInContext('_rdOpen()', s3); await vm.runInContext('_rdOpen()', s3); assert.equal(s3.unmounted, 1);
});

test('讓出主執行緒的空檔裡換章、換日期、換人、出現登入擋板：都不會掛上', async () => {
  for (const [name, act] of [['換章', `selectedChapter = 'NUM20'; readerSync('NUM20')`], ['換日期', `readerDay('2027-01-01')`], ['換帳號', 'readerUnmount()'], ['手機歸屬換人', '_drift = true']]) {
    const s = sandbox(); dom(s); s.selectedChapter = 'NUM9'; vm.runInContext(`readerSync('NUM9')`, s);
    const ctx = s._rdCtx; s._rdCtx = async c => { const r = await ctx(c); vm.runInContext(act, s); return r; };   // 資料組好、還沒掛上的那一刻
    await vm.runInContext('_rdOpen()', s); assert.equal(s.mounts.length, 0, name); assert.deepEqual(s.tracked, [], name + '：不該送 reader_open');
  }
});

test('載入途中在原本的經文卡按了「已讀」或完成這章：掛上的是最新狀態', async () => {
  const s = sandbox(); dom(s); s.selectedChapter = 'NUM26'; vm.runInContext(`readerSync('NUM26')`, s);
  let n = 0;
  vm.runInContext('globalThis.__done = () => { chapterReadDone = true; state.completed.NUM26 = "2026-12-25"; }', s);
  const sub = globalThis.crypto.subtle; s.crypto = { subtle: { digest: async (...a) => { const r = await sub.digest(...a); if (++n === 2) setTimeout(() => s.__done()); return r; } } };
  await vm.runInContext('_rdOpen()', s); assert.equal(n, 2);
  assert.equal(s.mounts[0].readDone, true); assert.equal(s.mounts[0].done, true); assert.equal(s.mounts[0].xpReady, false);
});

test('進度變了（這頁、別的分頁、雲端合併）：只叫模組換字，不重畫；收掉後、帳號未定時不叫；模組出錯不外漏', async () => {
  const s = sandbox(); dom(s); s.selectedChapter = 'NUM26';
  vm.runInContext(`readerSync('NUM26'); readerRefresh()`, s); assert.deepEqual(s.updates, [], '還沒打開');
  await vm.runInContext('_rdOpen()', s); assert.equal(s.mounts[0].xpReady, true);
  s.state.completed.NUM26 = '2026-12-24'; vm.runInContext('readerRefresh()', s); await wait();
  assert.equal(s.mounts.length, 1, '不可以重畫');
  assert.deepEqual(s.updates, [{ xpReady: false, done: true, doneDate: '2026-12-24' }]);
  vm.runInContext('_drift = true; readerRefresh(); _drift = false', s); assert.equal(s.updates.length, 1, '手機歸屬已換人：不更新');
  s.updateThrows = true; assert.doesNotThrow(() => vm.runInContext('readerRefresh()', s));
  vm.runInContext('readerUnmount(); readerRefresh()', s); assert.equal(s.updates.length, 2, '收掉後不再叫');
});

test('選章時也核對日期列：開著跨過午夜、日期列還是昨天，不顯示入口', () => {
  const s = sandbox(), el = dom(s); s.selectedChapter = 'NUM9';
  vm.runInContext(`readerDay('2026-12-21'); readerSync('NUM9')`, s); assert.equal(el['reader-entry'].hidden, true);
  vm.runInContext(`readerDay('2026-12-22')`, s); assert.equal(el['reader-entry'].hidden, false);
});

test('回退開關：清空或拿掉任一章，那章就沒有入口，其他章照常', () => {
  const all = ['NUM9', 'NUM20', 'NUM26'];
  for (const list of [[], ...all.map(x => all.filter(k => k !== x))]) for (const k of all) {
    const s = sandbox(list), el = dom(s); s.selectedChapter = k;
    vm.runInContext(`readerSync('${k}')`, s);
    assert.equal(el['reader-entry'].hidden, !list.includes(k), `${list} / ${k}`);
  }
});

test('往下與收起：捲到定位時讓開 sticky 焦點列', async () => {
  const s = sandbox(), el = dom(s); s.selectedChapter = 'NUM26';
  vm.runInContext(`readerSync('NUM26')`, s); await vm.runInContext('_rdOpen()', s);
  s.acts.proceed(); assert.equal(el['scenario-lbl'].scrolled, 1); assert.equal(el['scenario-lbl'].style.scrollMarginTop, '70px');
  await vm.runInContext('_rdOpen()', s); s.acts.close(); assert.equal(el['reader-entry'].scrolled, 1); assert.equal(el['reader-entry'].hidden, false);
});

test('求助（契約 6.3、K26）：閱讀頁只有一顆、寫「求助」、貼在畫面底部；表單標題與「不是即時服務」', () => {
  const js = fs.readFileSync(path.join(root, 'ui/reader/reader.js'), 'utf8'), css = fs.readFileSync(path.join(root, 'ui/reader/reader.css'), 'utf8');
  assert.equal([...js.matchAll(/button\('feedback'/g)].length, 1);
  assert.match(js, /root\.append\(el\('div', 'help', button\('feedback', 'ask-help', '求助'\)\)\);/);
  assert.match(css, /\.jr-root \.jr-figure \{[^}]*min-height: 249px; max-width: 100%;/, '圖框撐寬頁面時，360 寬手機的求助會被推出畫面');
  assert.match(css, /\.jr-root \.jr-help \{\n  position: sticky;\n  bottom: 12px;/);
  assert.match(html, /<div class="sheet-title"><span class="en-e">🏜️ <\/span>曠野呼聲・求助與回饋<\/div>/);
  assert.match(html, /id="fb-care">急需有人陪，請直接聯絡牧者或小組長<\/p>\n\s*<p class="sheet-sub" id="fb-not-live">這裡不是即時服務<\/p>/);
});
