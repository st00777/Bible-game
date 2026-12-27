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

test('公開版本庫不可追蹤分卷產物，頁面只引用目錄，保留整包回退', () => {
  assert.equal(execFileSync('git', ['ls-files', '--', 'content/'], { cwd: root, encoding: 'utf8' }), '');
  assert.match(read('.gitignore'), /^\/content\/$/m);
  const html = read('bible-game-v2.html');
  for (const tag of ['<script src="app.js" defer></script>', '<script src="core.js"></script>'])
    assert.equal(html.split(tag).length, 2);
  assert.ok(html.indexOf('src="core.js"') < html.indexOf('src="content/index.js"'));
});

function lab({ legacy = false, index = true, partial = false, payload, fail = false, fallback = true, wrongHash = false } = {}) {
  const calls = [];
  const rows = [7, 8].map(chapter => ({ chapter, vol: 'BOOK-2', sceneEmoji: '+', reflectionTitle: '', baseItem: {}, bonusItem: {} }));
  const full = rows.map(({ chapter }) => ({ chapter, verse: 'v' + chapter }));
  const body = JSON.stringify(payload || { vol: 'BOOK-2', chapters: full });
  const file = 'vol/BOOK-2.json';
  const sha256 = createHash('sha256').update(wrongHash ? 'x' : body).digest('hex');
  const ctx = vm.createContext({
    setTimeout, clearTimeout, AbortController, TextDecoder, crypto: webcrypto,
    document: { createElement: () => ({}), head: { appendChild(script) {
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
      BIBLE_LINKS: {}, BOOK_INTRO: {}, CHARACTERS: {}, BOOKS: [{ key: 'BOOK', entries: [7, 8] }],
      CHAPTER_INDEX: partial ? rows.slice(0, 1) : rows, CONTENT_VOLUMES: { 'BOOK-2': { file, sha256, chapters: [7, 8] } },
    } : {}),
  });
  vm.runInContext(read('core.js'), ctx);
  if (legacy) vm.runInContext('Object.hasOwn = undefined', ctx);
  const store = vm.runInContext(read('content-loader.js') + '\nContentStore', ctx);
  return { ctx, store, calls, full };
}

test('目錄不冒充整章，三種 key、同卷併發與重複登記', async () => {
  const { ctx, store, calls, full } = lab();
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
  assert.deepEqual(calls, [['content/vol/BOOK-2.json', 'default']]);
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
    const { store, calls } = lab(fault);
    assert.ok((await store.load(7)).ok);
    assert.deepEqual(calls, [['content/vol/BOOK-2.json', 'default'], ['content/vol/BOOK-2.json', 'reload'], 'content.js']);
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
    getStateOwner: () => owner, getChapterInfo: ch => ch !== 'missing', getChapter: ch => ch === 'ready',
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
});

test('慢卷逾時中止兩次，整包逾時不拋例外，之後重試不重複注入', async () => {
  const { ctx, store } = lab();
  const timers = [], attempts = [];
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
  const { ctx, store, calls } = lab({ legacy: true });
  const today = ctx.todayChapterFor('day', {});
  assert.equal(today, 7);
  assert.ok((await store.load(today)).ok);
  assert.equal(ctx.getChapter(today).verse, 'v7');
  assert.deepEqual(calls, [['content/vol/BOOK-2.json', 'default']]);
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
    const html = read('bible-game-v2.html'), app = read('app.js');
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
    const tags = html.slice(html.indexOf('<script src="core.js"'), html.indexOf('<script src="app.js"'));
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
