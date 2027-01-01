'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash, webcrypto } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function splitPage() {
  const { generate, source, siteFiles } = require('../scripts/build-content.js');
  return siteFiles(generate(source())).get('bible-game-v2.html').toString();
}

test('公開版本庫不可追蹤分卷產物，庫外分卷頁只引用目錄，保留整包回退', () => {
  assert.equal(execFileSync('git', ['ls-files', '--', 'content/'], { cwd: root, encoding: 'utf8' }), '');
  assert.match(read('.gitignore'), /^\/content\/$/m);
  const html = splitPage();
  for (const file of ['app.web.js', 'core.js']) {
    const hash = createHash('sha256').update(read(file)).digest('hex').slice(0, 10);
    const tag = '<script src="' + file + '?v=' + hash + '"' + (file === 'app.web.js' ? ' defer' : '') + '></script>';
    assert.equal(html.split(tag).length, 2);
  }
  assert.ok(html.indexOf('src="core.js?') < html.indexOf('src="content/index.js?'));
});

function lab({ legacy = false, index = true, partial = false, payload, fail = false, fallback = true, wrongHash = false } = {}) {
  const calls = [];
  let boot;
  const rows = [7, 8].map(chapter => ({ chapter, vol: 'BOOK-2', sceneEmoji: '+', reflectionTitle: '', baseItem: {}, bonusItem: {} }));
  const full = rows.map(({ chapter }) => ({ chapter, verse: 'v' + chapter }));
  const body = JSON.stringify(payload || { vol: 'BOOK-2', chapters: full });
  const file = 'vol/BOOK-2.json';
  const sha256 = createHash('sha256').update(wrongHash ? 'x' : body).digest('hex');
  const ctx = vm.createContext({
    setTimeout, clearTimeout, AbortController, TextDecoder, crypto: webcrypto,
    document: {
      currentScript: { dataset: { extra: 'content/extra.js?v=1234567890', extraIntegrity: 'sha256-test' } },
      addEventListener(name, fn, options) {
        assert.equal(name, 'DOMContentLoaded');
        assert.ok(options.capture && options.once);
        boot = fn;
      },
      createElement: () => ({}), head: { appendChild(script) {
      calls.push(script.src);
      if (fallback) {
        vm.runInContext('const CHAPTERS = ' + JSON.stringify(full), ctx);
        script.onload();
      } else script.onerror();
    } } },
    async fetch(url, opts) {
      calls.push([url, opts.cache]);
      return new Response(body, { status: fail ? 404 : 200 });
    },
    SCHEDULE: { day: [7, 8] },
    ...(index ? {
      GAME_VERSION: '0', SUPPRESS_VERSION_POPUP: true, AI_FALLBACK_TEXT: '', VERSION_NOTES: [],
      BIBLE_LINKS: {}, BOOKS: [{ key: 'BOOK', entries: [7, 8] }],
      CHAPTER_INDEX: partial ? rows.slice(0, 1) : rows, CONTENT_VOLUMES: { 'BOOK-2': { file, sha256, chapters: [7, 8] } },
    } : {}),
  });
  vm.runInContext(read('core.js'), ctx);
  if (legacy) vm.runInContext('Object.hasOwn = undefined', ctx);
  const store = vm.runInContext(read('content-loader.js') + '\nContentStore', ctx);
  return { ctx, store, calls, full, boot, url: 'content/vol/BOOK-2.json?v=' + sha256.slice(0, 10) };
}

test('目錄不冒充整章，三種 key、同卷併發與重複登記', async () => {
  const { ctx, store, calls, full, url } = lab();
  assert.equal(store.status('absent'), 'none');
  assert.equal((await store.load('absent')).reason, 'none');
  for (const key of [7, '7', 'ACT7']) {
    assert.equal(ctx.getChapter(key), null);
    assert.equal(ctx.getChapterInfo(key).chapter, 7);
    assert.equal(store.status(key), 'listed');
  }
  assert.equal(ctx.todayChapterFor('day', {}), 7);
  assert.equal(ctx.choiceEmoji({ ref: 8 }), '+');
  assert.equal(calls.length, 0);
  const results = await Promise.all([store.load('ACT7'), store.load(8)]);
  assert.ok(results.every(r => r.ok));
  assert.deepEqual(calls, [[url, 'default']]);
  assert.deepEqual(structuredClone(ctx.getChapter('7')), full[0]);
  ctx.registerChapters(full);
  ctx.registerChapters(full);
  assert.equal(store.status(8), 'ready');
  await store.load(8);
  assert.equal(calls.length, 1);
  await store.loadWhole();
  assert.equal(ctx.getChapterInfo(7), ctx.getChapter(7));
  assert.equal(ctx.allChapterInfo()[0].verse, 'v7');
});

test('404、錯指紋、缺章、錯型、錯卷：略過快取重試一次才退整包', async () => {
  for (const fault of [{ fail: true }, { wrongHash: true },
    { payload: { vol: 'BOOK-2', chapters: [{ chapter: 7 }] } },
    { payload: { vol: 'BOOK-2', chapters: [{ chapter: '7' }, { chapter: 8 }] } },
    { payload: { vol: 'BOOK', chapters: [{ chapter: 7 }, { chapter: 8 }] } }]) {
    const { store, calls, url } = lab(fault);
    assert.ok((await store.load(7)).ok);
    assert.deepEqual(calls, [[url, 'default'], [url, 'reload'], 'content.js']);
  }
});

test('目錄缺失直接載整包，全部失敗保留 listed，可重新取卷但不重複注入', async () => {
  const partial = lab({ partial: true });
  assert.ok((await partial.store.ready).ok);
  assert.deepEqual(partial.calls, ['content.js']);
  assert.equal(partial.store.status(8), 'ready');
  const boot = lab({ index: false });
  assert.ok((await boot.store.ready).ok);
  assert.equal(boot.store.status('ACT7'), 'ready');
  assert.deepEqual(boot.calls, ['content.js']);
  const { store, ctx, calls, full } = lab({ fail: true, fallback: false });
  for (let n = 0; n < 2; n++) {
    assert.equal((await store.load(7)).reason, 'network');
    assert.equal(store.status(7), 'listed');
  }
  assert.equal(calls.filter(v => v === 'content.js').length, 1);
  assert.equal(calls.length, 5);
  ctx.fetch = async () => new Response(JSON.stringify({ vol: 'BOOK-2', chapters: full }));
  assert.ok((await store.load(7)).ok);
});

function chapterLab() {
  let finish, busy = false, owner = 'one';
  const calls = [], button = {};
  const ctx = vm.createContext({
    document: { getElementById: id => id === 'login-busy' ? busy : {
      querySelector: () => button, classList: { remove() {} },
    } },
    _dayBarDate: 'a', _authSeq: 1, _chapterSession: 1, _finalizing: null,
    getStateOwner: () => owner, _ownerDrifted: () => false, _ownerToast() {}, getChapterInfo: ch => ch !== 'missing', getChapter: ch => ch === 'ready',
    ContentStore: { load: () => new Promise(resolve => { finish = resolve; }) },
    selectChapter: ch => calls.push(ch),
  });
  const src = read('app.js');
  vm.runInContext(src.slice(src.indexOf('let _openSeq'), src.indexOf('function selectChapter(ch)')), ctx);
  return { ctx, calls, button, finish: () => { ctx.getChapter = () => true; finish({ ok: true }); },
    switchOwner() { owner = 'two'; }, block() { busy = true; } };
}

test('慢載中改日期、登入世代、歸屬、擋板、完成狀態或開另一章，都不能晚切', async () => {
  for (const change of [t => t.ctx._dayBarDate = 'b', t => t.ctx._authSeq++,
    t => t.switchOwner(), t => t.block(), t => t.ctx._finalizing = 1, t => t.ctx._chapterSession++]) {
    const t = chapterLab();
    const old = t.ctx.openChapter('slow', () => t.calls.push('focus'));
    change(t);
    t.finish();
    assert.equal(await old, 'stale');
    assert.deepEqual(t.calls, []);
  }
  const t = chapterLab();
  const old = t.ctx.openChapter('slow');
  const next = t.ctx.openChapter('ready', () => t.calls.push('focus'));
  assert.deepEqual(t.calls, ['ready', 'focus'], '已備妥的章要同步切換');
  t.finish();
  assert.equal(await old, 'stale');
  assert.equal(await next, 'opened');
  assert.deepEqual(t.calls, ['ready', 'focus']);
  t.ctx._finalizing = 1;
  assert.equal(await t.ctx.openChapter('slow'), 'stale');
  t.ctx._finalizing = null; t.ctx._ownerDrifted = () => true;
  assert.equal(await t.ctx.openChapter('ready'), 'stale', '別的分頁換了人：不換章');
  assert.deepEqual(t.calls, ['ready', 'focus']);
});

test('慢載或重試途中別的分頁換了人：不換章、提示一次；已被取代的舊請求不提示', async () => {
  const lab2 = () => { const t = chapterLab(); t.toast = 0; t.ctx._ownerToast = () => { t.toast++; }; return t; };
  const a = lab2(), slow = a.ctx.openChapter('slow');
  a.switchOwner(); a.ctx._ownerDrifted = () => true; a.finish();
  assert.equal(await slow, 'stale'); assert.deepEqual(a.calls, []); assert.equal(a.toast, 1);
  const b = lab2(); b.ctx.ContentStore.load = async () => ({ ok: false });
  assert.equal(await b.ctx.openChapter('slow'), 'failed');
  b.switchOwner(); b.ctx._ownerDrifted = () => true; b.button.onclick(); await null;
  assert.deepEqual(b.calls, []); assert.equal(b.toast, 1);
  const c = lab2(), old = c.ctx.openChapter('slow');
  await c.ctx.openChapter('ready'); c.switchOwner(); c.ctx._ownerDrifted = () => true; c.finish();
  assert.equal(await old, 'stale'); assert.deepEqual(c.calls, ['ready']); assert.equal(c.toast, 0);
});

test('慢卷逾時中止兩次，整包逾時不拋例外，之後重試不重複注入', async () => {
  const { ctx, store } = lab();
  const timers = [], attempts = [];
  let removed = 0;
  ctx.document.createElement = () => ({ remove() { removed++; } });
  ctx.setTimeout = (fn, delay) => {
    timers.push(delay);
    return setTimeout(fn, 1);
  };
  ctx.fetch = (url, opts) => new Promise((resolve, reject) => {
    attempts.push(opts.cache);
    opts.signal.addEventListener('abort', () => reject(new Error('timeout')));
  });
  ctx.document.head.appendChild = script => attempts.push(script.src);
  assert.equal((await store.load(7)).reason, 'network');
  assert.deepEqual(timers, [8000, 8000, 20000]);
  assert.equal(removed, 1);
  assert.deepEqual(attempts, ['default', 'reload', 'content.js']);
  assert.equal(store.status(7), 'listed');
  assert.equal((await store.load(7)).reason, 'network');
  assert.deepEqual(attempts.slice(3), ['default', 'reload']);
});

test('失敗只顯示重試，失效的重試不把先前的心情帶到別人帳號', async () => {
  const t = chapterLab();
  let loads = 0;
  t.ctx.ContentStore.load = async () => { ++loads; return { ok: false, reason: 'network' }; };
  assert.equal(await t.ctx.openChapter('missing'), 'none');
  assert.equal(await t.ctx.openChapter('slow', () => t.calls.push('focus')), 'failed');
  assert.deepEqual(t.calls, []);
  assert.equal(t.button.hidden, false);
  t.switchOwner();
  t.button.onclick();
  assert.equal(loads, 1);
  assert.deepEqual(t.calls, []);
});

test('沒有 Object.hasOwn 時，仍可由目錄選出今日章並載入該卷', async () => {
  const { ctx, store, calls, url } = lab({ legacy: true });
  const today = ctx.todayChapterFor('day', {});
  assert.equal(today, 7);
  assert.ok((await store.load(today)).ok);
  assert.equal(ctx.getChapter(today).verse, 'v7');
  assert.deepEqual(calls, [[url, 'default']]);
});

test('不認得 :has() 而丟棄整組選擇器後，四處收起規則仍有效', () => {
  const css = read('bible-game-v2.html').match(/<style>([\s\S]*?)<\/style>/)[1];
  const rules = [...css.matchAll(/([^{}]+)\{\s*display:\s*none\s*!important;\s*\}/g)]
    .map(m => m[1]).filter(group => !group.includes(':has(')).join('\n');
  for (const selector of ['#page-devotion #chapter-load:not([hidden]) ~ #day-mismatch-note',
    '#page-devotion.chapter-empty #chapter-load ~ *', '#page-devotion.index-pending > :not(#chapter-load)',
    '#main-app.index-pending .nav-tabs']) {
    assert.ok(rules.includes(selector), selector);
  }
});

for (const withIndex of [true, false]) {
  test('載入器失敗' + (withIndex ? '，目錄存在' : '且目錄失敗') + '：開機有提示、按鈕可重試', async () => {
    const html = splitPage(), app = read('app.js');
    const page = new Set(), main = new Set();
    const element = classes => ({ classList: {
      add(k) { classes.add(k); }, remove(k) { classes.delete(k); },
      toggle(k, on) { if (on) classes.add(k); else classes.delete(k); },
    } });
    const span = {}, button = {}, notice = { querySelector: sel => sel === 'span' ? span : button };
    let retries = 0;
    const ctx = vm.createContext({
      document: { getElementById(id) {
        if (id === 'chapter-load') return notice;
        if (id === 'login-busy') return null;
        if (id === 'page-devotion') return element(page);
        if (id === 'main-app') return element(main);
        return null;
      } },
      location: { reload() { retries++; } },
      selectedChapter: null, _draftOwnerNow: () => 'guest',
      renderAvatar() { assert.fail('載入器未就緒，不得進入一般開章流程'); },
    });
    // 同步標籤先執行，之後依序模擬 defer 的目錄、載入器缺檔、app 啟動。
    const tags = html.slice(html.indexOf('<script src="core.js?'), html.indexOf('<script src="app.web.js?'));
    for (const m of tags.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(m[1], ctx);
    if (withIndex) Object.assign(ctx, { GAME_VERSION: '1', CHAPTER_INDEX: [{ chapter: 7 }] });
    vm.runInContext(app.slice(app.indexOf('let _openSeq'), app.indexOf('function selectChapter(ch)')), ctx);
    vm.runInContext(app.slice(app.indexOf('function initApp()'), app.indexOf('\n}', app.indexOf('function initApp()')) + 2), ctx);
    ctx.initApp();
    await new Promise(resolve => setImmediate(resolve));
    assert.ok(page.has('chapter-empty') && page.has('index-pending'));
    assert.ok(main.has('index-pending'));
    assert.equal(notice.hidden, false);
    assert.match(span.textContent, /載入.*再試/);
    assert.equal(button.hidden, false);
    assert.equal(vm.runInContext('typeof GAME_VERSION', ctx), 'string');
    assert.equal(vm.runInContext('ContentStore.available()', ctx), false);
    button.onclick();
    assert.equal(retries, 1);
  });
}

test('舊頁面有整包、沒有等待區與新 core 介面時，沿用舊查詢', () => {
  const app = read('app.js');
  const ctx = vm.createContext({
    CHAPTERS: [{ chapter: 7 }], document: { getElementById: () => null },
  });
  ctx.getChapter = id => ctx.CHAPTERS.find(c => c.chapter === id);
  vm.runInContext(app.slice(0, app.indexOf('const firebaseConfig')), ctx);
  vm.runInContext(app.slice(app.indexOf('function chapterNotice('), app.indexOf('async function openChapter')), ctx);
  ctx.chapterNotice();
  assert.equal(ctx.SPLIT_APP, true);
  assert.equal(ctx.getChapterInfo(7), ctx.CHAPTERS[0]);
  assert.equal(ctx.allChapterInfo(), ctx.CHAPTERS);
});

test('新頁面只在舊主程式開機前暫停一次，等整包後才繼續', async () => {
  for (const current of [true, false]) {
    const { ctx, store, calls, boot } = lab();
    let stopped = 0, resumed = 0;
    ctx.SPLIT_APP = current;
    ctx.initApp = () => {};
    ctx.Event = Event;
    ctx.document.dispatchEvent = event => {
      assert.equal(event.type, 'DOMContentLoaded');
      assert.equal(store.status(7), 'ready');
      resumed++;
    };
    boot({ stopImmediatePropagation() { stopped++; } });
    assert.equal(stopped, current ? 0 : 1);
    assert.equal(resumed, 0);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(calls, current ? [] : ['content.js']);
    assert.equal(resumed, stopped);
  }
});

test('備援整包與附表即使 onload 成功，空章節或缺其中一表仍判失敗', async () => {
  const { ctx, store } = lab();
  ctx.document.head.appendChild = script => script.onload();
  ctx.CHAPTERS = [];
  assert.equal((await store.loadWhole()).ok, false);
  ctx.BOOK_INTRO = {};
  assert.equal((await store.loadExtra()).ok, false);
  delete ctx.BOOK_INTRO;
  ctx.CHARACTERS = {};
  assert.equal((await store.loadExtra()).ok, false);
});

test('閒置與開書共用請求，載入失敗後可重試，整包已到不再取附表', async () => {
  const { ctx, store, calls } = lab();
  let idle;
  ctx.requestIdleCallback = fn => { idle = fn; };
  const scripts = [];
  ctx.document.head.appendChild = s => scripts.push(s);
  store.deferExtra();
  assert.equal(scripts.length, 0);
  idle();
  const first = store.loadExtra();
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, 'content/extra.js?v=1234567890');
  assert.equal(scripts[0].integrity, undefined); // 即使舊頁面還傳入 extraIntegrity
  scripts[0].onerror();
  assert.equal((await first).ok, false);
  const retry = store.loadExtra();
  assert.equal(scripts.length, 2);
  ctx.BOOK_INTRO = {};
  ctx.CHARACTERS = {};
  scripts[1].onload();
  assert.ok((await retry).ok);
  assert.ok((await store.loadExtra()).ok);
  assert.equal(scripts.length, 2);
  assert.equal(calls.length, 0);
  const full = lab({ index: false });
  await full.store.ready;
  vm.runInContext('const BOOK_INTRO = {}, CHARACTERS = {}', full.ctx);
  assert.ok((await full.store.loadExtra()).ok);
  assert.deepEqual(full.calls, ['content.js']);
});

test('書卷慢載保留進度，切換書卷或關閉後舊請求不重畫，失敗按鈕能重試', async () => {
  const app = read('app.js');
  const title = {}, overlay = { classList: { contains: () => visible } };
  let visible = true, note, retry, finish, available = false;
  const body = {
    set innerHTML(s) {
      if (note) note.parentNode = null;
      this.html = s;
    },
    prepend(el) { note = el; el.parentNode = this; },
  };
  const ctx = vm.createContext({
    BOOKS: ['A', 'B'].map(key => ({ key, name: key, emoji: '+', entries: [7] })),
    getBookProgress: () => ({ done: 1, total: 1 }), state: { completed: { 7: true } },
    escapeHtmlMyMsg: String, chapterKey: String,
    ContentStore: { extraReady: () => available, loadExtra: () => new Promise(resolve => { finish = resolve; }) },
    document: {
      getElementById: id => ({ 'bd-title': title, 'book-detail-body': body, 'book-detail-overlay': overlay })[id],
      createElement: () => ({ setAttribute() {}, appendChild(b) { retry = b; } }),
    },
  });
  vm.runInContext(app.slice(app.indexOf('function renderBookDetail('), app.indexOf('// ── 分享次數')), ctx);
  ctx.renderBookDetail('A');
  assert.match(body.html, /1 \/ 1/);
  assert.equal(title.innerHTML.replace(/<[^>]+>/g, ''), '+ A');
  const stale = finish;
  ctx.renderBookDetail('B');
  stale({ ok: false });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(title.innerHTML.replace(/<[^>]+>/g, ''), '+ B');
  assert.equal(retry, undefined);
  visible = false;
  finish({ ok: false });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(retry, undefined);
  visible = true;
  ctx.renderBookDetail('B');
  finish({ ok: false });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(retry.textContent, '暫時無法載入，再試一次');
  retry.onclick();
  ctx.BOOK_INTRO = { B: { summary: 'sample' } };
  ctx.CHARACTERS = {};
  available = true;
  finish({ ok: true });
  await new Promise(resolve => setImmediate(resolve));
  assert.match(body.html, /bd-intro-summary">sample/);
});

test('人物冊拆分前後，全書卷未解鎖、部分解鎖與全解鎖的畫面逐字相同', () => {
  const { source, generate } = require('../scripts/build-content.js');
  const data = source(), files = generate(data);
  const app = read('app.js');
  const detail = app.slice(app.indexOf('function renderBookDetail('), app.indexOf('// ── 分享次數'));
  function render(split) {
    const body = {};
    const ctx = vm.createContext({
      state: { completed: {} }, document: { getElementById: () => body },
      getBookProgress: () => ({ done: 0, total: 0 }),
    });
    vm.runInContext(read('core.js'), ctx);
    if (split) {
      vm.runInContext(files.get('index.js').toString(), ctx);
      assert.equal(ctx.CHARACTERS, undefined);
      vm.runInContext(files.get('extra.js').toString(), ctx);
    } else vm.runInContext(read('content.js'), ctx);
    vm.runInContext(detail, ctx);
    const result = [];
    for (const portion of [0, 0.5, 1]) {
      for (const c of data.CHAPTERS.slice(0, Math.floor(data.CHAPTERS.length * portion))) {
        ctx.state.completed[ctx.chapterKey(c.chapter)] = true;
      }
      for (const book of data.BOOKS) {
        ctx.renderBookDetail(book.key);
        result.push(createHash('sha256').update(body.innerHTML).digest('hex'));
      }
    }
    return result;
  }
  assert.deepEqual(render(true), render(false));
});
