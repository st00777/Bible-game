// 新版內部驗收（/next/）：開關打開、手機儲存隔開、沒有未放行經文、不連正式後端（scripts/preview-next.js）
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..'), { patch, STORE, body } = require('../scripts/preview-next.js');

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-next-')), dir = path.join(base, 'public');
test.after(() => fs.rmSync(base, { recursive: true, force: true }));
const verses = path.join(base, 'v.js'); fs.writeFileSync(verses, require('./helpers-reader-verses').versesSource());
const env = { ...process.env, READER_VERSES_FILE: verses }; delete env.ISO_SRC_ROOT;
execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-isolated-preview.js'), 'public', dir], { stdio: 'pipe', env });
patch(dir);
const rd = f => fs.readFileSync(path.join(dir, f), 'utf8');

test('新首頁開著，三處開關一致；原始碼的開關不動', () => {
  for (const f of ['app.js', 'app.web.js']) assert.match(rd(f), /const HOME_STAGE = 'param'/);
  assert.match(rd('bible-game-v2.html'), /const stage = 'param'/);
  assert.match(rd('index.html'), /bible-game-v2\.html\?home=new'/);
  assert.match(fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8'), /const HOME_STAGE = 'on'/);
});
test('經文小檔是空的，場景檔沒有「讀這一節」', () => {
  const c = {}; vm.runInNewContext(rd('ui/reader/verses.js'), c);
  assert.deepEqual(Object.keys(c.READER_VERSES.verses), []);
  assert.doesNotMatch(rd('ui/reader/scenes.js'), /"cite"/);
});
test('儲存隔離放在第一支程式；沒隔開時主程式不啟動', () => {
  const html = rd('bible-game-v2.html');
  assert.equal(html.indexOf('<script'), html.indexOf('<script>(function(){\n  // 內部驗收版'));
  for (const f of ['app.js', 'app.web.js']) assert.ok(rd(f).startsWith('if (!window.__nextStore) throw'), f);
});
test('前綴隔離：讀寫、列舉、清空都碰不到同網域的正式資料', () => {
  class Storage { constructor() { this.m = new Map(); } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v) { this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } key(i) { return [...this.m.keys()][i] ?? null; } clear() { this.m.clear(); } get length() { return this.m.size; } }
  class StorageEvent { constructor(k) { this.k = k; } get key() { return this.k; } }
  const ls = new Storage(); ls.setItem('bible_state', 'REAL');
  const w = { Storage, StorageEvent }; w.window = w; vm.runInNewContext(STORE, w);
  assert.equal(ls.getItem('bible_state'), null);
  ls.setItem('bible_state', 'TEST'); assert.equal(ls.getItem('bible_state'), 'TEST'); assert.equal(ls.length, 1); assert.equal(ls.key(0), 'bible_state'); assert.equal(ls.key(1), null);
  ls.clear(); assert.deepEqual([...ls.m], [['bible_state', 'REAL']]);
  assert.equal(new StorageEvent('next:bible_state').key, 'bible_state'); assert.equal(new StorageEvent('bible_state').key, '(other)'); assert.equal(new StorageEvent(null).key, null);
});
test('和正式站比內容：版號與公告不同可以，章節內容差一個字就停', () => {
  const s = fs.readFileSync(path.join(ROOT, 'content.js'), 'utf8');
  const v = s.replace(/(GAME_VERSION = ')[\d.]+/, '$12030.01.01').replace(/(VERSION_NOTES = \[\n)/, "$1  '新公告',\n");
  assert.notEqual(v, s); assert.equal(body(v), body(s));
  const i = s.indexOf('verse:'); assert.ok(i > 0); assert.notEqual(body(s.slice(0, i + 10) + '改' + s.slice(i + 10)), body(s));
});
