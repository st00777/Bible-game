#!/usr/bin/env node
// 整章經文守門（James 2026-12-27）：版本庫是公開的，正式站也直接供應 main 的檔案，
// 所以任何進版控的檔案都不可以含「近乎整章」的經文。起因：三個校對工作檔帶著 9 章全文放了四個月沒人發現。
//
// 做法：每節取開頭 10 個字算成 32 位元雜湊，存在 full-scripture-fp.json（只有雜湊，沒有經文）；
//       掃描時對每個檔案逐字滑動比對。同一個檔案命中某一章六成以上、而且至少 8 節，就算整章。
// 用法：node scripts/full-scripture-guard.js            掃描進版控的檔案
//       node scripts/full-scripture-guard.js --write    用本機章頁快取重產雜湊（CUNP1_CACHE；新書卷開工時跑）
// 限制：只認得雜湊檔裡有的章；不到 8 節的章不管；正式遊戲每章只引 3 節，不會碰到門檻。
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const S = require('./scripture-strict.js');

const ROOT = path.join(__dirname, '..');
const FP = path.join(__dirname, 'full-scripture-fp.json');
const LEN = 10, RATIO = 0.6, MIN = 8;
const TEXT = /\.(txt|md|js|cjs|mjs|json|html|css|csv|py|sh|toml|ya?ml|patch|svg|xml)$/i;

const han = t => (S.W(t).match(/[\u4e00-\u9fff]/g) || []).join('');
// 多項式滾動雜湊（模 2^32）：滑一格只要兩次乘法，全版本庫一秒內掃完
const B = 1000003;
let TOP = 1; for (let i = 1; i < LEN; i++) TOP = Math.imul(TOP, B);
function* windows(h) {
  if (h.length < LEN) return;
  let v = 0;
  for (let i = 0; i < h.length; i++) {
    if (i >= LEN) v = (v - Math.imul(h.charCodeAt(i - LEN), TOP)) | 0;
    v = (Math.imul(v, B) + h.charCodeAt(i)) | 0;
    if (i >= LEN - 1) yield v >>> 0;
  }
}
const head = h => windows(h.slice(0, LEN)).next().value;

function build(cache) {
  const out = {};
  for (const book of fs.readdirSync(cache).sort()) {
    const dir = path.join(cache, book);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir).filter(x => /^\d+\.html$/.test(x)).sort((a, b) => parseInt(a) - parseInt(b))) {
      const p = S.parseChapter(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (!p.idOk) continue;
      const fps = [...new Set(p.units.map(u => han(u.text)).filter(h => h.length >= LEN).map(head))];
      if (fps.length >= MIN) out[`${book} ${parseInt(f)}`] = fps.map(n => n.toString(36)).join(' ');
    }
  }
  return out;
}

function load(file = FP) {
  const chapters = JSON.parse(fs.readFileSync(file, 'utf8')).chapters;
  const map = new Map(), size = {};
  for (const [ch, s] of Object.entries(chapters)) {
    const list = s.split(' ').map(x => parseInt(x, 36));
    size[ch] = list.length;
    for (const n of list) (map.get(n) || map.set(n, []).get(n)).push(ch);
  }
  return { map, size };
}

function scanText(text, { map, size }) {
  const hit = {};
  for (const v of windows(han(text))) {
    const chs = map.get(v);
    if (chs) for (const c of chs) (hit[c] = hit[c] || new Set()).add(v);
  }
  return Object.entries(hit).filter(([c, s]) => s.size >= MIN && s.size / size[c] >= RATIO)
    .map(([c, s]) => `${c}（${s.size}/${size[c]} 節）`);
}

function scanRepo(root = ROOT, fp = load()) {
  const files = execFileSync('git', ['-C', root, 'ls-files', '-z'], { maxBuffer: 1 << 28 }).toString().split('\0')
    .filter(f => TEXT.test(f) && fs.existsSync(path.join(root, f)));
  return files.flatMap(f => scanText(fs.readFileSync(path.join(root, f), 'utf8'), fp).map(m => `${f}：${m}`));
}

module.exports = { build, load, scanText, scanRepo, head, han, LEN };

if (require.main === module) {
  if (process.argv.includes('--write')) {
    const chapters = build(process.env.CUNP1_CACHE || path.join(ROOT, '.cache', 'cunp1-html'));
    const old = fs.existsSync(FP) ? JSON.parse(fs.readFileSync(FP, 'utf8')).chapters : {};
    const all = { ...old, ...chapters };   // 快取不齊時不會弄丟舊的章
    fs.writeFileSync(FP, JSON.stringify({ note: '只有雜湊，沒有經文。重產：node scripts/full-scripture-guard.js --write', chapters: all }, null, 1) + '\n');
    console.log(`已寫入 ${Object.keys(all).length} 章`);
  } else {
    const bad = scanRepo();
    console.log(bad.length ? '✖ 含近乎整章經文：\n' + bad.join('\n') : '✔ 沒有檔案含近乎整章經文');
    process.exit(bad.length ? 1 : 0);
  }
}
