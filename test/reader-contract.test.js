const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { gzipSync } = require('node:zlib');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadContent } = require('../scripts/validate-content');
const { parseChapter } = require('../scripts/scripture-strict');
const { READER_SCENES } = require('../ui/reader/scenes');

const root = path.resolve(__dirname, '..');
const ui = path.join(root, 'ui/reader');
const read = file => fs.readFileSync(path.join(ui, file), 'utf8');
const { CHAPTERS, BIBLE_LINKS } = loadContent(path.join(root, 'content.js'));
const chapters = ['NUM9', 'NUM20', 'NUM26'];
const files = fs.readdirSync(ui);
const scenes = Object.entries(READER_SCENES);
const cache = process.env.CUNP1_CACHE || path.join(root, '.cache/cunp1-html');
const refs = [53, 54, 55, 56].map(n => '26:' + n);
const bundleFile = path.join(ui, 'verses.js');
const fixture = JSON.parse(read('dev/fixtures/NUM26.json'));

test('閱讀模組只暴露 v1 掛載介面，不碰儲存、後端或外部資源', () => {
  const window = {};
  assert.doesNotMatch(read('reader.js'), /READER_VERSES|READER_SCENES/);
  for (const file of files.filter(f => f.endsWith('.js'))) {
    const js = read(file);
    assert.doesNotMatch(js, /\b(?:fetch|import|gtag)\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|firebase|\.clear\s*\(|bible_state|_pending_v1|ach_unlocked|local_stats|wilderness|sinai|\b(?:db|auth)\b/i, file);
    // 第一輪零本機鍵，比允許 jr1: 位置鍵更嚴。
    assert.doesNotMatch(js, /localStorage|sessionStorage|indexedDB|\.cookie\b|https?:\/\/|innerHTML|\bonclick\b/i, file);
    vm.runInNewContext(js, { window }, { filename: file });
  }
  assert.deepEqual(Object.keys(window), ['JourneyReader']);
  assert.deepEqual(Object.keys(window.JourneyReader).sort(), ['mount', 'version']);
  assert.equal(window.JourneyReader.version, '1');
  assert.equal(typeof window.JourneyReader.mount, 'function');
  const calls = [...read('reader.js').matchAll(/actions\.track\(['"]([^'"]+)/g)].map(m => m[1]);
  assert.deepEqual(calls.sort(), ['reader_art_fail', 'reader_close', 'reader_proceed', 'reader_spot']);
});

test('CSS 限定 .jr-root，字級不跟視窗縮放', () => {
  for (const file of files.filter(f => f.endsWith('.css'))) {
    const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(css, /!\s*important|\d(?:[sld]?vw|vmin|vmax)\b|@import|url\s*\(/i);
    for (const [, selector] of css.matchAll(/([^{}]+)\{/g)) {
      if (/^\s*@(media|container|supports)\b/.test(selector)) continue;
      for (const s of selector.replace(/:where\([^()]*\)/g, ':where').split(',')) {
        assert.match(s.trim(), /^\.jr-root(?=$|[\s.:>+~])/, s);
      }
    }
    for (const [, name] of css.matchAll(/(--[\w-]+)\s*:/g)) assert.match(name, /^--jr-/);
  }
});

test('三章場景、觀察點、來源指紋與唯讀快照', () => {
  assert.deepEqual(Object.keys(READER_SCENES).sort(), [...chapters].sort());
  for (const [key, scene] of scenes) {
    const chapter = CHAPTERS.find(c => c.chapter === key);
    assert.ok(chapter, key);
    const { verse, verseRef, guide, readTime } = chapter;
    const src = createHash('sha256').update([verse, verseRef, guide.intro, guide.focus, guide.hard].join('\u0001')).digest('hex').slice(0, 8);
    assert.equal(scene.src, src, key + ' 的 content.js 改過了，請重看 scenes.js 的觀察點與 relation 文字是否仍然成立，再更新 src');
    assert.equal(scene.v, 1);
    assert.match(scene.art, /^num\d+-[a-z]+$/);
    assert.ok(scene.alt.trim());
    assert.doesNotMatch(JSON.stringify(scene), /"(pin|treasure|meaning|echo|voices|kind|wholeVerse|suppressedQuotes)"\s*:|留景|足跡|別針|留頁|拖動/);
    assert.ok(scene.spots.length >= 1 && scene.spots.length <= 4);
    const max = { NUM9: 23, NUM20: 29, NUM26: 65 }[key];
    for (const { x, y, title, ref, text } of scene.spots) {
      for (const v of [x, y]) assert.ok(Number.isFinite(v) && v > 0 && v < 100);
      assert.ok(title.trim() && text.trim());
      assert.match(ref, new RegExp('^民 ' + key.slice(3) + ':[0-9]+(?:[、–][0-9]+)*$'));
      assert.ok(ref.split(':')[1].split(/[、–]/).every(n => +n >= 1 && +n <= max));
    }
    assert.equal(!!scene.relation, key === 'NUM26');
    const fixture = JSON.parse(read('dev/fixtures/' + key + '.json'));
    for (const [field, value] of Object.entries({ key, verse, verseRef, guide, readTime, bibleLink: BIBLE_LINKS[key] })) {
      assert.deepEqual(fixture[field], JSON.parse(JSON.stringify(value)), key + ' 請重新產生 fixture ' + field);
    }
    assert.equal(fixture.scene, null);
    assert.deepEqual(fixture.merged, key === 'NUM20' ? { siblings: ['NUM21'] } : null);
  }
});

test('民 26 名單依原節序，利未另計，分地四節只存出處', () => {
  const { lead, rules, roster, total, after } = READER_SCENES.NUM26.relation;
  assert.deepEqual([lead, ...rules].map(r => r.ref), refs.map(ref => '民 ' + ref));
  assert.deepEqual(after.map(a => a.ref), ['民 26:57–62', '民 26:63–65']);
  assert.deepEqual(roster.map(r => r[2]), [7, 14, 18, 22, 25, 27, 34, 37, 41, 43, 47, 50]);
  assert.equal(new Set(roster.map(r => r[0])).size, 12);
  assert.ok(roster.every(([name, n]) => name !== '利未' && Number.isInteger(n) && n > 0));
  assert.equal(roster.reduce((sum, row) => sum + row[1], 0), total.n);
  assert.deepEqual(total, { n: 601730, ref: '民 26:51' });
  assert.deepEqual(Object.keys(fixture.verses).sort(), refs);
  if (!fs.existsSync(bundleFile)) {
    for (const ref of refs) assert.equal(fixture.verses[ref], '（經文待產生：' + ref + '）');
  }
});

test('民 26 用途與名單先於金句、插畫與導言，規則與交界隨後', () => {
  const js = read('reader.js');
  assert.match(js, /key === 'NUM26' && scene\?\.relation && relation\(scene\.relation, ctx\.verses\)/);
  assert.match(js, /body\.append\(diagram\.purpose, diagram\.roster, verse, figure\);[\s\S]*?body\.append\(el\('p', 'intro', guide\.intro\)\);[\s\S]*?body\.append\(diagram\.rules, diagram\.after\)/);
  assert.match(js, /if \(scene && !diagram\) root\.append\(figure\)/);
});

test('CC 經文小檔的參照指紋與 fixture 一致', t => {
  if (!fs.existsSync(bundleFile)) return t.skip('等待 CC 產生 verses.js');
  const bundle = require(bundleFile);
  assert.equal(bundle.v, 1);
  const all = [];
  JSON.stringify(READER_SCENES, (name, value) => {
    if (name === 'ref') all.push(value);
    return value;
  });
  assert.equal(bundle.src, createHash('sha256').update(all.sort().join('')).digest('hex').slice(0, 8));
  assert.deepEqual(bundle.verses.NUM26, fixture.verses);
});

function page26(t) {
  const file = path.join(cache, 'NUM/26.html');
  if (!fs.existsSync(file)) return t.skip('無 CUNP1 快取，請設定 CUNP1_CACHE');
  const page = parseChapter(fs.readFileSync(file, 'utf8'));
  assert.ok(page.idOk, 'NUM26 快取缺 CUNP1 識別區塊');
  return page;
}

test('CC 經文小檔逐字核對 CUNP1', t => {
  const page = page26(t);
  if (!page) return;
  if (!fs.existsSync(bundleFile)) return t.skip('等待 CC 產生 verses.js');
  const { verses } = require(bundleFile);
  const normalize = text => text.replace(/[\s「」『』]/g, '').replace(/裏/g, '裡');
  assert.deepEqual(Object.keys(verses), ['NUM26']);
  assert.deepEqual(Object.keys(verses.NUM26).sort(), refs);
  for (const ref of refs) {
    const unit = page.units.find(u => u.nums.length === 1 && u.nums[0] === Number(ref.split(':')[1]));
    assert.ok(unit?.text, ref);
    assert.equal(normalize(verses.NUM26[ref]), normalize(unit.text), ref);
  }
});

test('民 26 每列人數逐節核對 CUNP1', t => {
  const page = page26(t);
  if (!page) return;
  // 檢查每一列，避免兩筆互換仍通過加總。數詞只需涵蓋本章的整數人數。
  for (const [name, n, verse] of READER_SCENES.NUM26.relation.roster) {
    const unit = page.units.find(u => u.nums.includes(verse));
    const words = unit?.text.match(/共有([零一二三四五六七八九十百千萬]+)名/)?.[1];
    assert.ok(words, name);
    let count = 0, digit = 0;
    for (const ch of words) {
      const scale = { 十: 10, 百: 100, 千: 1000, 萬: 10000 }[ch];
      if (scale) {
        count += digit * scale;
        digit = 0;
      } else digit = '零一二三四五六七八九'.indexOf(ch);
    }
    assert.equal(count + digit, n, name + ' 第 ' + verse + ' 節人數');
  }
});

test('只打包本輪三圖，每張 WebP ≤ 250 KB、寬 ≤ 1280，三檔 gzip ≤ 40 KB', () => {
  const dir = path.join(root, 'img/reader');
  assert.deepEqual(fs.readdirSync(dir).filter(f => f.endsWith('.webp')).sort(), scenes.map(([, s]) => s.art + '.webp').sort());
  for (const [, scene] of scenes) {
    const img = fs.readFileSync(path.join(dir, scene.art + '.webp'));
    assert.ok(img.length <= 250000, scene.art);
    assert.equal(img.toString('ascii', 8, 12), 'WEBP');
    const type = img.toString('ascii', 12, 16);
    assert.ok(['VP8 ', 'VP8L', 'VP8X'].includes(type));
    const width = type === 'VP8 ' ? img.readUInt16LE(26) & 0x3fff
      : type === 'VP8L' ? (img.readUInt16LE(21) & 0x3fff) + 1 : img.readUIntLE(24, 3) + 1;
    assert.ok(width > 0 && width <= 1280, scene.art);
  }
  const gzip = ['reader.js', 'reader.css', 'scenes.js'].reduce((sum, file) => sum + gzipSync(read(file)).length, 0);
  assert.ok(gzip <= 40000, gzip + ' bytes');
});
