// 進版控的檔案不可以含近乎整章的經文（版本庫公開，正式站直接供應 main）。說明見 scripts/full-scripture-guard.js。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const G = require('../scripts/full-scripture-guard.js');

const ROOT = path.join(__dirname, '..');

test('版本庫裡沒有任何檔案含近乎整章的經文', () => {
  assert.deepEqual(G.scanRepo(), [], '把這個檔移到版本庫外（例如 ~/bible-work/evidence/），不要提交');
});

test('已移除的三個校對工作檔沒有回來', () => {
  const dir = path.join(ROOT, 'archive', 'content-gen');
  assert.deepEqual(fs.readdirSync(dir).filter(f => f.normalize('NFC').startsWith('P0-取材')), []);
});

test('守門真的會擋：整章擋、只引幾節不擋', () => {
  // 假經文，不放真的章節
  const base = 0x5000;
  const verse = i => Array.from({ length: 14 }, (_, k) => String.fromCharCode(base + i * 40 + k * 2)).join('');
  const verses = Array.from({ length: 12 }, (_, i) => verse(i));
  const fp = { map: new Map(verses.map(v => [G.head(G.han(v)), ['TST 1']])), size: { 'TST 1': 12 } };
  assert.equal(G.scanText(verses.map((v, i) => `${i + 1}｜尾"。"\n    ${v}`).join('\n'), fp).length, 1);
  assert.equal(G.scanText(verses.slice(0, 8).join('，'), fp).length, 1);
  assert.equal(G.scanText(verses.slice(0, 7).join('\n'), fp).length, 0);
});

test('雜湊檔只有雜湊，沒有經文', () => {
  const { chapters } = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'full-scripture-fp.json'), 'utf8'));
  assert.ok(Object.keys(chapters).length >= 340);
  for (const [k, v] of Object.entries(chapters)) { assert.match(k, /^[0-9A-Z]{3} \d+$/); assert.match(v, /^[0-9a-z ]+$/); }
});
