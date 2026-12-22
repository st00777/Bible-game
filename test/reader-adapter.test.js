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
  assert.match(app, /renderRewardRecovery\(ch\);[^\n]*\n  readerSync\(ch\);[^\n]*\n\}/);
});

test('HTML 只加兩個空容器（在經文卡正上方）與一條 CSS', () => {
  assert.match(html, /<div id="reader-entry" hidden><\/div>[^\n]*\n\s*<div id="reader-host"><\/div>[^\n]*\n\s*<!-- Verse \+ Reading Steps card -->\n\s*<div class="verse-card" id="verse-card">/);
  assert.match(html, /body\.reader-open #verse-card \{ display: none; \}/);
  assert.equal(html.split('reader-open').length, 2);
});

test('背景清理（§11.4）：模組監聽全掛在同一個 AbortSignal、計時器與動畫在 unmount 清掉；轉接器字級監看隨 readerUnmount 停止', () => {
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
  // 兩個計時器：插畫逾時 timer（unmount 清）、雲彩逾時 deadline（cleanup 清，unmount 呼叫 cleanup）
  assert.equal([...js.matchAll(/setTimeout\(/g)].length, 2);
  assert.match(js, /deadline = setTimeout\(/);
  assert.match(js, /function cleanup\(\) \{\n      stop\(\);\n      clearTimeout\(deadline\);/);
  assert.match(js, /unmount\(\) \{[\s\S]*?events\.abort\(\);[\s\S]*?clearTimeout\(timer\);\n\s*cloudCleanup\?\.\(\);/);
  // Web Animations：每個 .animate( 的結果都收進 motions，stop() 全部 cancel
  const anims = [...js.matchAll(/\.animate\(/g)].length;
  assert.equal(anims, 2);
  assert.match(js, /motions\.push\(gait, stride\);/);
  assert.match(js, /function stop\(\) \{\n      for \(const item of motions\) item\.cancel\(\);/);
  assert.match(m[1], /function readerUnmount\(\) \{[\s\S]*?_rd\.m\?\.disconnect\(\);/);
});

// ── 執行期：在 vm 裡跑轉接器的 _rdCtx 與 actions ──
function sandbox() {
  const c = loadContent(path.join(root, 'content.js'));
  const ctx = {
    console, crypto: globalThis.crypto, TextEncoder, Promise, JSON, Object, Number, Date,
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
  vm.runInContext(fs.readFileSync(path.join(root, 'ui/reader/verses.js'), 'utf8'), ctx);
  vm.runInContext(m[1], ctx);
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

test('閱讀頁開著時雲端合併進來、這章變成已完成：重畫一次，不再承諾 +15', async () => {
  const s = sandbox(), seen = [];
  s.selectedChapter = 'NUM26';
  s.JourneyReader = { mount: (h, ctx) => { seen.push(ctx.xpReady); return { unmount() {} }; } };
  s.document.getElementById = id => (id === 'login-busy' ? null : { hidden: false, replaceChildren() {}, scrollIntoView() {}, style: {} });
  s.__c = await vm.runInContext(`_rdCtx('NUM26')`, s); vm.runInContext('_rdMount(__c); readerRefresh()', s);
  await new Promise(r => setTimeout(r, 30)); assert.deepEqual(seen, [true], '沒有變就不重畫');
  s.state.completed.NUM26 = '2026-12-23'; vm.runInContext('readerRefresh()', s);
  await new Promise(r => setTimeout(r, 30)); assert.deepEqual(seen, [true, false]);
});
