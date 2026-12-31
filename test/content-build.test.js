'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { gzipSync } = require('node:zlib');
const { generate } = require('../scripts/build-content.js');

const root = path.resolve(__dirname, '..');
const script = path.join(root, 'scripts/build-content.js');
const tables = ['GAME_VERSION', 'SUPPRESS_VERSION_POPUP', 'AI_FALLBACK_TEXT', 'VERSION_NOTES',
  'BIBLE_LINKS', 'BOOK_INTRO', 'BOOKS', 'CHARACTERS'];
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'content-build-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function run(args, failure) {
  const result = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
  assert.ifError(result.error);
  assert.equal(result.status, failure ? 1 : 0, result.stderr);
  if (failure) assert.match(result.stderr, failure);
  return result.stderr;
}

function snapshot(dir) {
  return fs.readdirSync(dir, { recursive: true }).sort().map(file => {
    const full = path.join(dir, file);
    const stat = fs.lstatSync(full);
    return [file, stat.mtimeMs, stat.isFile() ? sha(fs.readFileSync(full)) : null];
  });
}

test('兩次產生逐位元組相同，--check 不寫入', t => {
  const a = temp(t);
  const b = path.join(temp(t), 'new', 'out');
  run(['--out', a]);
  run(['--out', b]);
  const before = snapshot(a);
  assert.deepEqual(before.map(x => x[0]), snapshot(b).map(x => x[0]));
  for (const [name, , hash] of before) {
    if (hash) assert.ok(fs.readFileSync(path.join(a, name)).equals(fs.readFileSync(path.join(b, name))), name);
  }
  run(['--check', a]);
  assert.deepEqual(snapshot(a), before);
});

test('從落盤的目錄與分卷獨立還原，八表及章節逐欄逐型別相等', t => {
  const dir = temp(t);
  run(['--out', dir]);
  const ctx = vm.createContext({});
  vm.runInContext(read('schedule.js'), ctx);
  vm.runInContext(read('content.js'), ctx);
  const original = structuredClone(vm.runInContext('({CHAPTERS,SCHEDULE,' + tables.join(',') + '})', ctx));

  const index = fs.readFileSync(path.join(dir, 'index.js'), 'utf8');
  const late = ['BOOK_INTRO', 'CHARACTERS'];
  const names = [...tables.filter(k => !late.includes(k)), 'CHAPTER_INDEX', 'CONTENT_VOLUMES'];
  assert.deepEqual(index.trimEnd().split('\n').map(line => line.match(/^globalThis\.(\w+) = .+;$/)?.[1]), names);
  assert.doesNotMatch(index, /\bCHAPTERS\b/);
  const globals = {};
  vm.runInNewContext(index, globals);
  assert.deepEqual(Object.keys(globals), names);
  const extra = fs.readFileSync(path.join(dir, 'extra.js'), 'utf8');
  assert.deepEqual(extra.trimEnd().split('\n').map(line => line.match(/^globalThis\.(\w+) = .+;$/)?.[1]), late);
  vm.runInNewContext(extra, globals);
  const parsed = structuredClone(globals);
  assert.deepEqual(Object.keys(parsed), [...names, ...late]);
  for (const key of tables) assert.deepEqual(parsed[key], original[key], key);

  const { CHAPTER_INDEX: rows, CONTENT_VOLUMES: volumes } = parsed;
  const records = new Map();
  const owner = new Map();
  for (const book of original.BOOKS) {
    for (const id of book.entries) owner.set(id, book.key);
  }
  const expectedFiles = ['extra.js', 'index.js', 'vol'];
  for (const [vol, meta] of Object.entries(volumes)) {
    assert.equal(meta.file, 'vol/' + vol + '.json');
    expectedFiles.push(meta.file);
    const bytes = fs.readFileSync(path.join(dir, meta.file));
    const file = JSON.parse(bytes);
    assert.equal(file.vol, vol);
    assert.ok(file.chapters.length);
    const ids = file.chapters.map(c => c.chapter);
    assert.deepEqual(meta, { file: meta.file, sha256: sha(bytes), chapters: ids });
    const key = vol.replace(/-\d+$/, '');
    for (const chapter of file.chapters) {
      const id = chapter.chapter;
      assert.equal(owner.get(id), key);
      assert.ok(!records.has(id), '重複章節 ' + id);
      records.set(id, { vol, chapter });
    }
  }
  assert.deepEqual(fs.readdirSync(dir, { recursive: true }).map(f => f.split(path.sep).join('/')).sort(),
    expectedFiles.sort());
  assert.equal(records.size, original.CHAPTERS.length);
  assert.equal(rows.length, original.CHAPTERS.length);
  for (const book of original.BOOKS) {
    const ids = original.CHAPTERS.map(c => c.chapter).filter(id => owner.get(id) === book.key);
    const actual = [...records.keys()].filter(id => owner.get(id) === book.key);
    assert.deepEqual(actual, ids, book.key);
  }
  const restored = rows.map((row, i) => {
    const { chapter, sceneEmoji, reflectionTitle, baseItem, bonusItem } = original.CHAPTERS[i];
    const entry = records.get(row.chapter);
    assert.deepEqual(row, { chapter, sceneEmoji, reflectionTitle, baseItem, bonusItem, vol: entry.vol });
    return entry.chapter;
  });
  assert.deepEqual(restored, original.CHAPTERS);
  for (const id of Object.values(original.SCHEDULE).flat()) assert.ok(records.has(id), String(id));
});

test('目錄後能載入整包，原先定義的函式會改讀整包的宣告', t => {
  const dir = temp(t);
  run(['--out', dir]);
  const ctx = vm.createContext({});
  vm.runInContext(read('schedule.js'), ctx);
  vm.runInContext(fs.readFileSync(path.join(dir, 'index.js'), 'utf8'), ctx);
  const before = vm.runInContext('() => BOOKS', ctx);
  assert.equal(before(), ctx.BOOKS);
  assert.equal(vm.runInContext('typeof CHAPTERS', ctx), 'undefined');
  vm.runInContext(read('content.js'), ctx);
  assert.notEqual(before(), ctx.BOOKS);
  assert.equal(before(), vm.runInContext('BOOKS', ctx));
  assert.equal(vm.runInContext('CHAPTERS.length', ctx), ctx.CHAPTER_INDEX.length);
});

test('--check 拒絕改字、改型別、刪章、移卷、改公告、多檔、缺檔，並列出檔名', t => {
  const dir = temp(t);
  run(['--out', dir]);
  const index = fs.readFileSync(path.join(dir, 'index.js'), 'utf8');
  const { CONTENT_VOLUMES: volumes, VERSION_NOTES: notes } = vm.runInNewContext(index + '\n;globalThis');
  const extra = path.join(dir, 'extra.js');
  const exact = fs.readFileSync(extra);
  fs.appendFileSync(extra, ' ');
  reject(['extra.js']);
  fs.writeFileSync(extra, exact);
  const list = Object.values(volumes);
  const a = list.find(v => v.chapters.some(id => typeof id === 'number'));
  const b = list.find(v => v !== a);
  const first = fs.readFileSync(path.join(dir, a.file));
  const second = fs.readFileSync(path.join(dir, b.file));
  function reject(files) {
    const before = snapshot(dir);
    const error = run(['--check', dir], /不符|多出|缺檔/);
    for (const file of files) assert.ok(error.includes(file), file);
    assert.deepEqual(snapshot(dir), before);
  }
  for (const mutate of [
    c => { c[0].verse = 'X' + c[0].verse.slice(1); },
    c => { const item = c.find(x => typeof x.chapter === 'number'); item.chapter = String(item.chapter); },
    c => { c.pop(); },
    (c, other) => { other.push(c.shift()); },
  ]) {
    const one = JSON.parse(first);
    const two = JSON.parse(second);
    mutate(one.chapters, two.chapters);
    fs.writeFileSync(path.join(dir, a.file), JSON.stringify(one) + '\n');
    fs.writeFileSync(path.join(dir, b.file), JSON.stringify(two) + '\n');
    reject(two.chapters.length === b.chapters.length ? [a.file] : [a.file, b.file]);
  }
  fs.writeFileSync(path.join(dir, a.file), first);
  fs.writeFileSync(path.join(dir, b.file), second);
  const changed = index.replace(JSON.stringify(notes), JSON.stringify(['X', ...notes.slice(1)]));
  fs.writeFileSync(path.join(dir, 'index.js'), changed);
  reject(['index.js']);
  fs.writeFileSync(path.join(dir, 'index.js'), index);
  fs.writeFileSync(path.join(dir, 'vol/extra.json'), '{}');
  reject(['vol/extra.json']);
  fs.unlinkSync(path.join(dir, 'vol/extra.json'));
  fs.unlinkSync(path.join(dir, a.file));
  reject([a.file]);
});

function fixture() {
  const row = { sceneEmoji: '', reflectionTitle: '', baseItem: {}, bonusItem: {} };
  return {
    GAME_VERSION: '0', SUPPRESS_VERSION_POPUP: false, AI_FALLBACK_TEXT: '', VERSION_NOTES: [],
    BIBLE_LINKS: {}, BOOK_INTRO: {}, CHARACTERS: {},
    BOOKS: [{ key: 'AB', entries: [7, 'XYZ', 'future'] }, { key: 'CD', entries: ['other'] }],
    CHAPTERS: [{ ...row, chapter: 7 }, { ...row, chapter: 'XYZ' }],
    SCHEDULE: { day: [7, 'XYZ'] },
  };
}

test('按 entries 歸卷，忽略預填章，超限時固定切點且章序、型別不變', () => {
  const data = fixture();
  assert.deepEqual([...generate(data).keys()], ['vol/AB.json', 'index.js', 'extra.js']);
  for (const c of data.CHAPTERS) {
    c.text = Array.from({ length: 2000 }, (_, i) => sha(String(c.chapter) + '-' + i)).join('');
  }
  const files = generate(data);
  assert.deepEqual(files, generate(data));
  const ctx = {};
  vm.runInNewContext(files.get('index.js').toString(), ctx);
  const { CONTENT_VOLUMES: volumes, CHAPTER_INDEX: rows } = structuredClone(ctx);
  assert.deepEqual(Object.keys(volumes), ['AB-1', 'AB-2']);
  rows.forEach(({ vol }, i) => {
    assert.equal(vol, 'AB-' + (i + 1));
    const meta = volumes[vol];
    const bytes = files.get(meta.file);
    assert.ok(gzipSync(bytes).length <= 100000);
    assert.equal(meta.sha256, sha(bytes));
    assert.deepEqual(meta.chapters, [data.CHAPTERS[i].chapter]);
    assert.deepEqual(JSON.parse(bytes), { vol, chapters: [data.CHAPTERS[i]] });
  });
  data.CHAPTERS[0].text += data.CHAPTERS[1].text;
  assert.throws(() => generate(data), /單章.*7/);
});

test('失真值列出章和欄位，孤兒、跨卷重複、重複內容、排程型別不符都拒絕', () => {
  for (const value of [undefined, NaN, Infinity, -0, () => {}, 1n, Symbol(), new Date()]) {
    const data = fixture();
    data.CHAPTERS[1].extra = [{ value }];
    assert.throws(() => generate(data), /CHAPTERS\[XYZ\]\.extra\.0\.value/);
  }
  const orphan = fixture();
  orphan.BOOKS[0].entries.shift();
  assert.throws(() => generate(orphan), /無所屬.*7/);
  const duplicate = fixture();
  duplicate.BOOKS[1].entries.push(7);
  assert.throws(() => generate(duplicate), /重複收錄 7/);
  const repeated = fixture();
  repeated.CHAPTERS.push(repeated.CHAPTERS[0]);
  assert.throws(() => generate(repeated), /章節重複 7/);
  const wrong = fixture();
  wrong.SCHEDULE.day[0] = '7';
  assert.throws(() => generate(wrong), /排程.*7/);
});

test('--out 必填，拒絕非空、庫內、經連結回庫與失效連結，拒絕時不寫檔', t => {
  const dir = temp(t);
  const repo = path.join(dir, 'repo');
  fs.mkdirSync(repo);
  fs.writeFileSync(path.join(repo, '.git'), 'gitdir: test');
  const link = path.join(dir, 'link');
  fs.symlinkSync(repo, link, 'dir');
  fs.mkdirSync(path.join(repo, 'child'));
  fs.symlinkSync(path.join(repo, 'child'), path.join(dir, 'sub'), 'dir');
  fs.symlinkSync(path.join(repo, 'absent'), path.join(dir, 'broken'), 'dir');
  const before = snapshot(dir);
  for (const args of [[], ['--out'], ['--out', dir, 'extra'], ['--other', dir]]) run(args, /用法/);
  run(['--out', root], /版本庫/);
  run(['--out', path.join(dir, 'sub', 'new')], /版本庫/);
  run(['--out', dir], /空的/);
  run(['--out', path.join(repo, 'new', 'dir')], /版本庫/);
  run(['--out', path.join(link, 'new')], /版本庫/);
  run(['--out', path.join(dir, 'broken', 'new')], /ENOENT/);
  assert.deepEqual(snapshot(dir), before);
});

// PR #333 審查留項
test('附表的 __proto__、數字與字串重複章、目錄缺欄都拒絕', () => {
  const proto = fixture();
  proto.BIBLE_LINKS = JSON.parse('{"__proto__":"x"}');
  assert.throws(() => generate(proto), /BIBLE_LINKS.*__proto__/);
  const dup = fixture();
  dup.BOOKS[0].entries.push('7');
  dup.CHAPTERS.push({ ...dup.CHAPTERS[0], chapter: '7' });
  assert.throws(() => generate(dup), /重複.*7/);
  const missing = fixture();
  delete missing.CHAPTERS[0].bonusItem;
  assert.throws(() => generate(missing), /7.*bonusItem/);
});

test('行分隔與段落分隔字元逐字保留，目錄仍一行一個全域', () => {
  const data = fixture();
  data.CHAPTERS[0].reflectionTitle = 'a\u2028b\u2029c';
  const files = generate(data);
  const index = files.get('index.js').toString();
  assert.doesNotMatch(index, /[\u2028\u2029]/);
  const ctx = {};
  vm.runInNewContext(index, ctx);
  assert.equal(ctx.CHAPTER_INDEX[0].reflectionTitle, data.CHAPTERS[0].reflectionTitle);
  assert.deepEqual(JSON.parse(files.get('vol/AB.json')).chapters, data.CHAPTERS);
});

test('gzip 恰好 100000 B 不切，100001 B 要切', () => {
  // 用可控的量尺只測臨界運算，另有真 gzipSync 的超限分卷測試。
  const src = fs.readFileSync(script, 'utf8');
  for (const size of [100000, 100001]) {
    const mod = { exports: {} };
    const mock = id => id === 'node:zlib' ? {
      gzipSync: bytes => ({ length: JSON.parse(bytes).chapters.length > 1 ? size : 50000 }),
    } : require(id.startsWith('.') ? path.join(path.dirname(script), id) : id);
    vm.runInNewContext(src, { require: mock, module: mod, __dirname: path.dirname(script), Buffer });
    assert.equal(mod.exports.generate(fixture()).size, size === 100000 ? 3 : 4);
  }
});

test('A3 庫外頁面可重建，靜態標籤與動態備援只用本站相對網址和實際指紋', t => {
  const dir = temp(t);
  run(['--site', dir]);
  const html = fs.readFileSync(path.join(dir, 'bible-game-v2.html'), 'utf8');
  assert.doesNotMatch(html, /rel="preload" as="script"/);
  const tags = [...html.matchAll(/<script src="(?!https:)([^"]+)"([^>]*)>/g)];
  const files = ['core.js', 'schedule.js', 'content/index.js', 'content-loader.js', 'shared/feedback-schema.js', 'app.web.js'];
  assert.deepEqual(tags.map(m => m[1].split('?')[0]), files);
  const bytes = file => fs.readFileSync(path.join(dir, file));
  const integrity = file => 'sha256-' + createHash('sha256').update(bytes(file)).digest('base64');
  for (const [, src, attrs] of tags) {
    const file = src.split('?')[0];
    assert.equal(src, file + '?v=' + sha(bytes(file)).slice(0, 10));
    assert.equal(attrs.includes('defer'), !['core.js', 'shared/feedback-schema.js'].includes(file));
    if (file === 'content/index.js') assert.ok(attrs.includes('integrity="' + integrity(file) + '"'));
  }
  assert.ok(html.indexOf('globalThis.ContentStore =') > html.indexOf('src="core.js?'));
  assert.ok(html.indexOf('globalThis.ContentStore =') < html.indexOf('src="content/index.js?'));
  for (const file of ['content.js', 'content/extra.js']) {
    assert.ok(html.includes(file + '?v=' + sha(bytes(file)).slice(0, 10)));
    assert.ok(!html.includes(integrity(file)));
  }
  assert.doesNotMatch(html, /data-(whole|extra)-integrity=/);
  const again = temp(t);
  run(['--site', again]);
  assert.ok(bytes('bible-game-v2.html').equals(fs.readFileSync(path.join(again, 'bible-game-v2.html'))));
  run(['--check', path.join(dir, 'content')]);
});

test('首次下載按每檔 gzip 與最大卷計，300000 提醒、320000 擋下，排除延後載入與整包', t => {
  const { budget, siteFiles, source } = require('../scripts/build-content.js');
  const files = siteFiles(generate(source()));
  const fixed = ['bible-game-v2.html', 'app.web.js', 'core.js', 'schedule.js', 'shared/feedback-schema.js', 'content-loader.js', 'content/index.js'];
  const total = fixed.reduce((n, f) => n + gzipSync(files.get(f)).length, 0)
    + Math.max(...[...files].filter(([f]) => f.startsWith('content/vol/')).map(([, b]) => gzipSync(b).length));
  assert.equal(budget(files).bytes, total);
  if (total >= 300000) t.diagnostic('首次下載提醒 ' + total + ' B');
  assert.ok(total < 320000);
  for (const [size, level] of [[299999, 'ok'], [300000, 'warn'], [319999, 'warn'], [320000, 'fail']]) {
    assert.equal(budget(files, b => b === files.get('app.web.js') ? size : 0).level, level);
  }
});

// 模擬同一路徑只回最新版。頁面、載入器的 data 屬性與目錄都取自實際建置。
function cachedPage(updatedAtBoot = false) {
  const { siteFiles } = require('../scripts/build-content.js');
  const data = fixture();
  data.BOOKS = [{ key: 'AB', entries: [7] }, { key: 'CD', entries: ['XYZ'] }];
  const old = siteFiles(generate(data));
  const html = old.get('bible-game-v2.html').toString();
  const tag = file => html.split('<script src="' + file + '?v=')[1].split('>')[0];
  const dataset = {};
  for (const [, key, value] of tag('content-loader.js').matchAll(/data-([a-z-]+)="([^"]+)"/g)) {
    dataset[key.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = value;
  }
  for (const row of data.CHAPTERS) row.reflectionTitle = 'updated';
  data.BOOK_INTRO.AB = { summary: 'new intro' };
  data.CHARACTERS.person = { name: 'new character' };
  const latest = siteFiles(generate(data));
  latest.set('content.js', Buffer.from('const CHAPTERS = ' + JSON.stringify(data.CHAPTERS)));
  let files = updatedAtBoot ? latest : old;
  const calls = [];
  const get = url => {
    const file = url.split('?')[0];
    calls.push(file);
    return files.get(file);
  };
  const matches = (bytes, integrity) => !integrity ||
    integrity === 'sha256-' + createHash('sha256').update(bytes).digest('base64');
  const ctx = vm.createContext({
    SCHEDULE: data.SCHEDULE, setTimeout, clearTimeout, AbortController, TextDecoder,
    crypto: require('node:crypto').webcrypto,
    fetch: async url => new Response(get(url)),
    document: {
      currentScript: { dataset }, createElement: () => ({}),
      head: { appendChild(script) {
        const bytes = get(script.src);
        if (!matches(bytes, script.integrity)) return script.onerror();
        vm.runInContext(bytes.toString(), ctx);
        script.onload();
      } },
    },
  });
  vm.runInContext(read('core.js'), ctx);
  const index = get('content/index.js');
  const integrity = tag('content/index.js').match(/integrity="([^"]+)"/)[1];
  if (matches(index, integrity)) vm.runInContext(index.toString(), ctx);
  vm.runInContext(read('content-loader.js'), ctx);
  return { ctx, store: ctx.ContentStore, calls, update() { files = latest; } };
}

test('舊頁面配新檔重新開啟，目錄指紋不符後用新整包開今日章', async () => {
  const { ctx, store, calls } = cachedPage(true);
  assert.ok((await store.ready).ok);
  assert.equal(ctx.CHAPTER_INDEX, undefined);
  const today = ctx.todayChapterFor('day', {});
  assert.equal(today, 7);
  assert.ok((await store.load(today)).ok);
  assert.equal(ctx.getChapter(today).reflectionTitle, 'updated');
  assert.deepEqual(calls, ['content/index.js', 'content.js']);
});

test('舊分頁更新後打開未載過的卷，兩次指紋不符後改讀新整包', async () => {
  const { ctx, store, calls, update } = cachedPage();
  assert.ok((await store.load(7)).ok);
  assert.equal(store.status('XYZ'), 'listed');
  update();
  assert.ok((await store.load('XYZ')).ok);
  assert.equal(ctx.getChapter('XYZ').reflectionTitle, 'updated');
  assert.deepEqual(calls, ['content/index.js', 'content/vol/AB.json',
    'content/vol/CD.json', 'content/vol/CD.json', 'content.js']);
});

test('舊分頁更新後能載入新版書卷導讀與人物冊，不必退回整包', async () => {
  const { ctx, store, calls, update } = cachedPage();
  assert.ok((await store.load(7)).ok);
  assert.equal(store.extraReady(), false);
  update();
  assert.ok((await store.loadExtra()).ok);
  assert.equal(ctx.BOOK_INTRO.AB.summary, 'new intro');
  assert.equal(ctx.CHARACTERS.person.name, 'new character');
  assert.deepEqual(calls, ['content/index.js', 'content/vol/AB.json', 'content/extra.js']);
});
