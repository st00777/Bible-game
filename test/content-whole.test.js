'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const { siteFiles } = require('../scripts/build-content.js');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const page = 'bible-game-v2.html';
const html = read(page);

test('提交頁是產生的 whole，只有排程與整包不帶版本；整包可換新，不綁完整指紋', () => {
  const files = siteFiles(undefined, 'whole');
  assert.ok(files.get(page).equals(Buffer.from(html)), '請重跑 node scripts/build-content.js --write-whole');
  const order = ['core.js', 'schedule.js', 'content.js', 'content-loader.js', 'shared/feedback-schema.js', 'app.web.js'];
  assert.deepEqual([...files.keys()].sort(), [page, ...order].sort());
  assert.doesNotMatch(html, /content\/|extra\.js/);
  const tags = [...html.matchAll(/<script\b([^>]*?)src="(?!https:)([^"]+)"([^>]*)>/g)];
  assert.deepEqual(tags.map(m => m[2].split('?')[0]), order);
  const preload = [...html.matchAll(/<link rel="preload" as="script" href="([^"]+)">/g)];
  assert.deepEqual(preload.map(m => m[1]), [tags.at(-1)[2]]);
  assert.ok(preload[0].index < html.indexOf('src="core.js?'));
  for (const [, prefix, src, suffix] of tags) {
    const file = src.split('?')[0];
    const hash = createHash('sha256').update(files.get(file)).digest('hex').slice(0, 10);
    assert.equal(src, ['schedule.js', 'content.js'].includes(file) ? file : file + '?v=' + hash);
    assert.equal(/\bdefer\b/.test(prefix + suffix), !['core.js', 'shared/feedback-schema.js'].includes(file));
    if (file === 'content.js') assert.doesNotMatch(prefix + suffix, /integrity/);
  }
  assert.match(html, /<script src="content-loader\.js\?v=\w{10}" data-mode="whole" defer>/);
  assert.ok(html.indexOf('globalThis.ContentStore =') < html.indexOf('src="content.js"'));
});

function boot(first, second) {
  const requests = ['content.js'];
  const ctx = vm.createContext({
    setTimeout, clearTimeout, SCHEDULE: { day: [7] },
    document: {
      currentScript: { dataset: { mode: 'whole' } },
      createElement: () => ({}),
      head: { appendChild(script) {
        requests.push(script.src);
        if (!second) return script.onerror();
        install(second);
        script.onload();
      } },
    },
    fetch(url) { requests.push(url); throw Error('整包不可讀分卷'); },
  });
  function install(revision) {
    vm.runInContext('const CHAPTERS = [{ chapter: 7, revision: ' + revision + ' }];' +
      'const BOOK_INTRO = {}, CHARACTERS = {};', ctx);
  }
  vm.runInContext(read('core.js'), ctx);
  if (first) install(first);
  vm.runInContext(read('content-loader.js'), ctx);
  return { requests, ctx, store: ctx.ContentStore };
}

for (const [first, second] of [[1, 0], [2, 0], [0, 2], [0, 0]]) {
  test('whole 首次版本 ' + first + '、自動再試版本 ' + second + '（0 表示失敗），分卷請求始終為零', async () => {
    const { requests, ctx, store } = boot(first, second);
    const ok = Boolean(first || second);
    assert.equal((await store.ready).ok, ok);
    assert.equal(store.available(), ok);
    assert.equal((await store.load(7)).ok, ok);
    if (ok) {
      assert.equal(ctx.todayChapterFor('day', {}), 7);
      assert.equal(ctx.getChapter(7).revision, first || second);
      assert.equal((await store.load('absent')).reason, 'none');
    }
    store.deferExtra();
    assert.equal((await store.loadExtra()).ok, ok);
    assert.equal((await store.loadWhole()).ok, ok);
    assert.deepEqual(requests, first ? ['content.js'] : ['content.js', 'content.js']);
  });
}

test('whole 即使整包缺導讀或人物冊也不發出附表請求', async () => {
  const { requests, ctx, store } = boot(0, 0);
  ctx.CHAPTERS = [{ chapter: 7 }];
  ctx.BOOK_INTRO = {};
  assert.equal((await store.loadExtra()).ok, false);
  assert.deepEqual(requests, ['content.js', 'content.js']);
});
