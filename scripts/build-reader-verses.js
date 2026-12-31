#!/usr/bin/env node
// 新閱讀頁經文小檔產生器（規格 docs/integration/reader-num-spec.md §7.5）
//
// 做什麼：讀 ui/reader/scenes.js 裡 relation.lead／relation.rules 與觀察點 cite（民 9「讀這一節」）用到的節號，
//   從 CUNP1 章頁快取取原文，寫成 ui/reader/verses.js（給轉接器用 <script> 載入，不需要 fetch）。
// 經文正本＝CUNP1 快取（與 npm run verify:scripture 同一套）；verses.js 是可重產的衍生檔，不手改。
// 快取頁必須含識別區塊「CUNP1|新標點和合本(神)」，否則中止（URL 對不代表版本對）。
// 正規化只用 verify:scripture 白名單：W1 去空白、W2 裏→裡、W3 去「」『』
//   （W3 是為了拿掉跨節講話留下的半邊引號，例如 26:53 開頭的「、26:56 結尾的」；除此之外不改任何字）。
//
// 用法：CUNP1_CACHE=~/bible-work/.cunp1-cache npm run build:reader-verses
//       （或 node scripts/build-reader-verses.js --cache <資料夾>）
'use strict';
const fs = require('fs');
const path = require('path');
const { createHash } = require('crypto');
const S = require('./scripture-strict');
const { READER_SCENES } = require('../ui/reader/scenes');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'ui/reader/verses.js');
const argCache = process.argv.indexOf('--cache');
const CACHE = path.resolve(argCache > 0 ? process.argv[argCache + 1] : (process.env.CUNP1_CACHE || path.join(ROOT, '.cache/cunp1-html')));

const die = msg => { console.error('✖ ' + msg); process.exit(1); };
const normalize = t => t.replace(/\s+/g, '').replace(/裏/g, '裡').replace(/[「」『』]/g, '');

// src：scenes.js 內所有 ref（觀察點、total、relation 各處）排序後直接串接的 SHA-256 前 8 碼。
// 與 test/reader-contract.test.js、app.js 轉接器的執行期比對用同一個算法。
function scenesRefSrc(scenes) {
  const all = [];
  JSON.stringify(scenes, (name, value) => { if (name === 'ref') all.push(value); return value; });
  return createHash('sha256').update(all.sort().join('')).digest('hex').slice(0, 8);
}

const pageCache = new Map();
function page(code, ch) {
  const id = code + '/' + ch;
  if (pageCache.has(id)) return pageCache.get(id);
  const file = path.join(CACHE, code, ch + '.html');
  if (!fs.existsSync(file)) die(`找不到快取章頁 ${file}（請設定 CUNP1_CACHE 或先跑 npm run verify:scripture 取頁）`);
  const p = S.parseChapter(fs.readFileSync(file, 'utf8'));
  if (!p.idOk) die(`${file} 缺識別區塊「${S.ID_BLOCK}」，不採用`);
  pageCache.set(id, p);
  return p;
}

const out = {};
for (const [key, scene] of Object.entries(READER_SCENES)) {
  const cites = [...(scene.relation ? [scene.relation.lead, ...scene.relation.rules] : []),
    ...scene.spots.flatMap(s => s.cite || [])];
  if (!cites.length) continue;
  const parsed = S.parseKey(key);
  if (!parsed || !parsed.code) die(`無法解析章節 key ${key}`);
  for (const { ref } of cites) {
    // ref 形如「民 26:53」：只收本章單一節（引語卡一張一節），跨節或別章一律中止
    const m = String(ref).match(/^\S+ (\d+):(\d+)$/);
    if (!m || +m[1] !== parsed.ch) die(`${key} 的引語出處「${ref}」不是本章單一節`);
    const n = +m[2];
    const unit = page(parsed.code, parsed.ch).units.find(u => u.nums.length === 1 && u.nums[0] === n);
    if (!unit || !unit.text.trim()) die(`${parsed.code} ${parsed.ch}:${n} 在快取找不到單一節原文（可能是合併節）`);
    (out[key] = out[key] || {})[m[1] + ':' + n] = normalize(unit.text);
  }
}
if (!Object.keys(out).length) die('scenes.js 沒有任何 relation／cite 引語，不產生空檔');

const bundle = { v: 1, src: scenesRefSrc(READER_SCENES), verses: out };
const body = `// 自動產生，請勿手改：npm run build:reader-verses（scripts/build-reader-verses.js）
// 來源：CUNP1 新標點和合本(神) 章頁快取（已核識別區塊）；正規化只做去空白、裏→裡、去「」『』。
// src＝ui/reader/scenes.js 所有 ref 排序串接的 SHA-256 前 8 碼；scenes 改了節號就要重產。
globalThis.READER_VERSES = Object.freeze(${JSON.stringify(bundle, null, 2)});
if (typeof module !== 'undefined') module.exports = globalThis.READER_VERSES;
`;
fs.writeFileSync(OUT, body);
const n = Object.values(out).reduce((s, v) => s + Object.keys(v).length, 0);
console.log(`✔ 已寫入 ${path.relative(ROOT, OUT)}：${n} 節，src=${bundle.src}`);
