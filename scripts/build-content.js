#!/usr/bin/env node
'use strict';

// --out 只產生內容，--site 組合庫外測試站，--check 唯讀比對內容目錄。
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { gzipSync } = require('node:zlib');
const { webApp } = require('./web-app.js');
const { createHash } = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const TABLES = ['GAME_VERSION', 'SUPPRESS_VERSION_POPUP', 'AI_FALLBACK_TEXT',
  'VERSION_NOTES', 'BIBLE_LINKS', 'BOOK_INTRO', 'BOOKS', 'CHARACTERS'];
const FIELDS = ['chapter', 'sceneEmoji', 'reflectionTitle', 'baseItem', 'bonusItem'];
const encode = value => JSON.stringify(value).replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');

// 在 JSON.stringify 靜默省略欄位或轉成 null 之前，指出正本中的位置。
// vm 的物件有自己的原型，不能直接和本檔的 Object.prototype 比。
function assertJson(value, at, ancestors = new Set()) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return;
  if (Number.isFinite(value) && !Object.is(value, -0)) return;
  if (typeof value !== 'object' || ancestors.has(value)) throw Error(at + ' 無法無損轉為 JSON');
  const array = Array.isArray(value);
  const proto = Object.getPrototypeOf(value);
  if ((!array && proto && Object.getPrototypeOf(proto)) || typeof value.toJSON === 'function') {
    throw Error(at + ' 不是純 JSON 資料');
  }
  ancestors.add(value);
  if (array && Object.keys(value).length !== value.length) throw Error(at + ' 陣列有空缺或額外欄位');
  for (const key of Reflect.ownKeys(value)) {
    if (array && key === 'length') continue;
    const prop = Object.getOwnPropertyDescriptor(value, key);
    const label = at + '.' + String(key);
    if (key === '__proto__' || typeof key !== 'string' || !prop.enumerable || !('value' in prop) ||
        (array && (!Number.isInteger(+key) || +key < 0 || +key >= value.length || String(+key) !== key))) {
      throw Error(label + ' 無法無損轉為 JSON');
    }
    assertJson(prop.value, label, ancestors);
  }
  ancestors.delete(value);
}

function source() {
  const ctx = vm.createContext({});
  for (const filename of ['schedule.js', 'content.js']) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, filename), 'utf8'), ctx, { filename });
  }
  return vm.runInContext('({SCHEDULE, CHAPTERS,' + TABLES.join(',') + '})', ctx);
}

function groupChapters({ BOOKS, CHAPTERS, SCHEDULE }) {
  const owners = new Map();
  const groups = new Map();
  for (const { key, entries } of BOOKS) {
    if (typeof key !== 'string' || !/^[A-Z0-9_]+$/.test(key) || groups.has(key)) {
      throw Error('書卷代碼不合法或重複 ' + key);
    }
    groups.set(key, []);
    for (const id of entries) {
      if (owners.has(id)) throw Error('書卷重複收錄 ' + id);
      owners.set(id, key);
    }
  }
  // entries 可能預填到全卷結束，只有實際提供的章節才產生分卷。
  const seen = new Set(), aliases = new Set();
  for (const chapter of CHAPTERS) {
    const id = chapter.chapter;
    assertJson(chapter, 'CHAPTERS[' + String(id) + ']');
    const alias = typeof id === 'number' || /^\d+$/.test(id) ? 'ACT' + id : id;
    if (aliases.has(alias)) throw Error('章節重複 ' + id);
    aliases.add(alias);
    if (!owners.has(id)) throw Error('章節無所屬書卷或型別錯誤 ' + id);
    seen.add(id);
    groups.get(owners.get(id)).push(chapter);
  }
  for (const [date, ids] of Object.entries(SCHEDULE)) {
    for (const id of ids) {
      if (!seen.has(id)) throw Error(date + ' 排程缺章或型別錯誤 ' + id);
    }
  }
  return groups;
}

// 先試整卷。切開時，連同實際卷號與 JSON 外層一起量測。
function split(key, chapters) {
  const parts = [];
  function append(list, whole) {
    const vol = whole ? key : key + '-' + (parts.length + 1);
    const bytes = Buffer.from(encode({ vol, chapters: list }) + '\n');
    if (gzipSync(bytes).length <= 100000) {
      parts.push({ vol, bytes, chapters: list.map(c => c.chapter) });
      return;
    }
    if (list.length === 1) throw Error('單章超過 100000 B ' + list[0].chapter);
    const mid = Math.ceil(list.length / 2);
    append(list.slice(0, mid), false);
    append(list.slice(mid), false);
  }
  if (chapters.length) append(chapters, true);
  return parts;
}

function generate(data) {
  const files = new Map();
  const volumes = Object.create(null);
  const locations = new Map();
  for (const key of TABLES) assertJson(data[key], key);
  for (const [key, list] of groupChapters(data)) {
    for (const { vol, bytes, chapters } of split(key, list)) {
      const file = 'vol/' + vol + '.json'; // 相對於 index.js
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      files.set(file, bytes);
      volumes[vol] = { file, sha256, chapters };
      for (const id of chapters) locations.set(id, vol);
    }
  }
  const rows = data.CHAPTERS.map(c => {
    const row = {};
    for (const key of FIELDS) {
      if (!Object.hasOwn(c, key)) throw Error('CHAPTERS[' + c.chapter + '] 缺少 ' + key);
      row[key] = c[key];
    }
    row.vol = locations.get(c.chapter);
    return row;
  });
  const late = ['BOOK_INTRO', 'CHARACTERS'];
  const globals = Object.fromEntries(TABLES.filter(k => !late.includes(k)).map(k => [k, data[k]]));
  globals.CHAPTER_INDEX = rows;
  globals.CONTENT_VOLUMES = volumes;
  const script = entries => Buffer.from(entries.map(([k, v]) => 'globalThis.' + k + ' = ' + encode(v) + ';').join('\n') + '\n');
  files.set('index.js', script(Object.entries(globals)));
  files.set('extra.js', script(late.map(k => [k, data[k]])));
  return files;
}

// 逐段解析現存的連結，先查完最近的祖先，再建立任何目錄。
// 不能直接 resolve(raw)，否則 link/.. 可能先被字串正規化吃掉。
function outputPath(raw) {
  const full = path.isAbsolute(raw) ? raw : process.cwd() + path.sep + raw;
  const root = path.parse(full).root;
  let dir = root;
  for (const part of full.slice(root.length).split(path.sep)) {
    if (!part || part === '.') continue;
    const next = path.join(dir, part);
    const info = fs.lstatSync(next, { throwIfNoEntry: false });
    dir = info ? fs.realpathSync.native(next) : next;
    if (info && !fs.statSync(dir).isDirectory()) throw Error('不是資料夾 ' + dir);
  }
  for (let p = dir; ; p = path.dirname(p)) {
    if (p === ROOT || fs.existsSync(path.join(p, '.git'))) throw Error('拒絕輸出到版本庫 ' + dir);
    if (p === path.dirname(p)) break;
  }
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw Error('輸出資料夾必須是空的 ' + dir);
  return dir;
}

function check(dir, files) {
  const errors = [];
  const missing = new Set(files.keys());
  function visit(prefix) {
    for (const entry of fs.readdirSync(path.join(dir, prefix), { withFileTypes: true })) {
      const name = prefix + entry.name;
      if (name === 'vol' && entry.isDirectory()) visit('vol/');
      else if (!entry.isFile() || !missing.delete(name)) errors.push('多出或非一般檔 ' + name);
      else if (!files.get(name).equals(fs.readFileSync(path.join(dir, name)))) errors.push('內容不符 ' + name);
    }
  }
  visit('');
  for (const file of missing) errors.push('缺檔 ' + file);
  if (errors.length) throw Error(errors.join('\n'));
}


// 版本庫只寫 whole。split 沿用同一份頁面與插入位置，在庫外產生。
const STATIC = ['core.js', 'schedule.js', 'content/index.js', 'content-loader.js', 'shared/feedback-schema.js', 'app.web.js'];   // app.web.js＝app.js 拿掉註解（web-app.js），頁面只載這一份
const PAGE = 'bible-game-v2.html';

function versionPage(html, files, mode) {
  const whole = mode === 'whole';
  function asset(file) {
    const hash = createHash('sha256').update(files.get(file)).digest();
    return { url: file + '?v=' + hash.toString('hex').slice(0, 10), integrity: 'sha256-' + hash.toString('base64') };
  }
  // 同步 core 會暫停頁面解析。整包版先下載 app，執行仍依原本的 defer 順序。
  html = html.replace(/<link rel="preload" as="script" href="app(?:\.web)?\.js\?v=[0-9a-f]{10}">\n/g, '');
  if (whole) {
    html = html.replace('</title>\n', '</title>\n<link rel="preload" as="script" href="' + asset('app.web.js').url + '">\n');
  }
  const seen = new Set();
  const result = html.replace(/<script src="([^"?]+)(?:\?[^"]*)?"[^>]*><\/script>/g, (tag, src) => {
    const slot = src === 'content.js' ? 'content/index.js' : src === 'app.js' ? 'app.web.js' : src;
    if (!STATIC.includes(slot)) return tag;
    if (seen.has(slot)) throw Error('重複的頁面標籤 ' + slot);
    seen.add(slot);
    const file = whole && slot === 'content/index.js' ? 'content.js' : slot;
    // 每週換內容或排程時不必重產整包頁，舊頁也能用新的整包。
    const stable = whole && (file === 'content.js' || file === 'schedule.js');
    let attrs = 'src="' + (stable ? file : asset(file).url) + '"';
    if (file === 'content/index.js') attrs += ' integrity="' + asset(file).integrity + '"';
    if (file === 'content-loader.js') {
      if (whole) attrs += ' data-mode="whole"';
      else attrs += ' data-whole="' + asset('content.js').url + '" data-extra="' + asset('content/extra.js').url + '"';
    }
    if (file !== 'core.js' && file !== 'shared/feedback-schema.js') attrs += ' defer';
    return '<script ' + attrs + '></script>';
  });
  for (const file of STATIC) if (!seen.has(file)) throw Error('缺少頁面標籤 ' + file);
  return result;
}

function siteFiles(content, mode = 'split') {
  if (!['whole', 'split'].includes(mode)) throw Error('未知的內容組合');
  const files = new Map();
  if (mode === 'split') {
    for (const [name, bytes] of content) files.set('content/' + name, bytes);
  }
  for (const name of [...STATIC, 'content.js']) {
    if (name === 'app.web.js') files.set(name, Buffer.from(webApp(fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8'))));   // 一律現做，不信任庫裡那份
    else if (name !== 'content/index.js') files.set(name, fs.readFileSync(path.join(ROOT, name)));
  }
  const html = fs.readFileSync(path.join(ROOT, PAGE), 'utf8');
  files.set(PAGE, Buffer.from(versionPage(html, files, mode)));
  return files;
}

function budget(files, size = b => gzipSync(b).length) {
  const fixed = [PAGE, ...STATIC].reduce((sum, f) => sum + size(files.get(f)), 0);
  const largest = Math.max(...[...files].filter(([f]) => f.startsWith('content/vol/')).map(([, b]) => size(b)));
  if (!Number.isFinite(largest)) throw Error('缺少分卷');
  const bytes = fixed + largest;
  return { bytes, level: bytes >= 320000 ? 'fail' : bytes >= 300000 ? 'warn' : 'ok' };
}

function main(args) {
  const [flag, raw, mode = 'split'] = args;
  if (args.length === 1 && flag === '--write-whole') {
    const files = siteFiles(undefined, 'whole');
    for (const name of ['app.web.js', PAGE]) fs.writeFileSync(path.join(ROOT, name), files.get(name));
    return;
  }
  const valid = flag === '--site' ? args.length <= 3 && ['whole', 'split'].includes(mode)
    : args.length === 2 && ['--out', '--check'].includes(flag);
  if (!valid || !raw || raw.startsWith('--')) {
    throw Error('用法 node scripts/build-content.js --write-whole | (--out | --check) <資料夾> | --site <資料夾> [whole|split]');
  }
  const dir = flag === '--check' ? raw : outputPath(raw);
  const whole = mode === 'whole';
  const data = whole ? null : source();
  const files = whole ? null : generate(data);
  if (flag === '--check') check(dir, files);
  else {
    const output = flag === '--site' ? siteFiles(files, mode) : files;
    if (flag === '--site' && !whole) {
      const { bytes, level } = budget(output);
      if (level === 'fail') throw Error('首次下載達上限 ' + bytes + ' B');
      console.log(level === 'warn' ? '首次下載提醒' : '首次下載', bytes, 'B');
    }
    for (const [name, bytes] of output) {
      const file = path.join(dir, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, bytes, { flag: 'wx' });
    }
  }
  if (whole) return console.log('整包測試站產生完成');
  console.log(flag === '--check' ? '比對通過' : '產生完成', data.CHAPTERS.length, '章，', files.size - 2, '分卷');
}

if (require.main === module) {
  try { main(process.argv.slice(2)); }
  catch (err) { console.error(err.message); process.exitCode = 1; }
}
module.exports = { generate, source, siteFiles, budget };
