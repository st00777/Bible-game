#!/usr/bin/env node
// 新閱讀頁「資料竄改／版本漂移」退路測試用：把隔離建置產物複製成幾份動過手腳的版本（reader-num-spec §11.4 失敗退路）。
// 只動「建置產物的複本」，不碰 repo 原始檔、不部署。CSP 擋 data: 腳本，所以退路只能用改過的檔案實測。
//
// 用法：node scripts/reader-tamper-variants.js <隔離產物資料夾（例 …/iso/test）> <輸出資料夾>
// 產出（每份都是完整可開的站）：
//   t1-scenes-src    scenes.js 民 26 的來源指紋改錯           → 民 26 退回文字版
//   t2-verses-src    verses.js 的參照指紋改錯（舊版經文小檔）   → 三章都退回文字版
//   t3-verse-empty   verses.js 民 26:54 原文清空              → 民 26 退回文字版
//   t4-content-edit  content.js 民 26 導言被改（圖文未重看）    → 民 26 退回文字版
//   t5-scene-gone    scenes.js 拿掉民 26 整筆                  → 三章都退回文字版（節號集合變了，經文小檔指紋跟著不合＝寧可全退）
//   t6-scenes-404    scenes.js 整個檔不見                      → 入口顯示「暫時打不開」＋再試一次
// 每一份都應該：遊戲照常（情境題、默想、領裝備），沒有未處理例外。
'use strict';
const fs = require('fs');
const path = require('path');

const [src, out] = process.argv.slice(2).map(p => p && path.resolve(p));
if (!src || !out) { console.error('用法：node scripts/reader-tamper-variants.js <產物資料夾> <輸出資料夾>'); process.exit(2); }
const repo = path.resolve(__dirname, '..');
if (src === repo || out.startsWith(repo + path.sep) || out === repo) { console.error('✖ 只能對 repo 外的建置產物操作'); process.exit(2); }
if (!fs.existsSync(path.join(src, 'isolated/firebase-shim.js'))) { console.error('✖ ' + src + ' 不是隔離建置產物（缺 isolated/firebase-shim.js）'); process.exit(2); }

function edit(dir, file, fn) {
  const p = path.join(dir, file), before = fs.readFileSync(p, 'utf8'), after = fn(before);
  if (after === before) throw new Error(dir + ' ' + file + '：沒有改到任何字，測試前提不成立');
  fs.writeFileSync(p, after);
}
const once = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('找不到唯一的「' + a + '」'); return s.replace(a, b); };

const variants = {
  't1-scenes-src': d => edit(d, 'ui/reader/scenes.js', s => s.replace(/(NUM26: \{\s*v: 1, src: ')[0-9a-f]{8}/, '$100000000')),
  't2-verses-src': d => edit(d, 'ui/reader/verses.js', s => s.replace(/("src": ")[0-9a-f]{8}/, '$100000000')),
  't3-verse-empty': d => edit(d, 'ui/reader/verses.js', s => s.replace(/("26:54": ")[^"]*/, '$1')),
  't4-content-edit': d => edit(d, 'content.js', s => once(s, '這份名單在回答：誰被數算、誰承接土地。', '這份名單在回答：誰被數算、誰承接土地（改）。')),
  't5-scene-gone': d => edit(d, 'ui/reader/scenes.js', s => s + '\ndelete READER_SCENES.NUM26;\n'),
  't6-scenes-404': d => fs.rmSync(path.join(d, 'ui/reader/scenes.js')),
};
fs.mkdirSync(out, { recursive: true });
for (const [name, apply] of Object.entries(variants)) {
  const d = path.join(out, name);
  fs.rmSync(d, { recursive: true, force: true });
  fs.cpSync(src, d, { recursive: true });
  apply(d);
  console.log('✔ ' + name);
}
