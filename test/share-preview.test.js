// 分享連結的預覽（2027-01-01）：遊戲頁與根網址都要有，圖要在、尺寸要對
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), og = f => Object.fromEntries([...fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/<meta property="(og:[\w:]+)" content="([^"]+)">/g)].map(m => [m[1], m[2]]));
test('遊戲頁與根網址的分享預覽相同，圖是正式站完整網址', () => {
  const a = og('bible-game-v2.html'); assert.deepEqual(a, og('index.html'));
  for (const k of ['og:title', 'og:description', 'og:url', 'og:image']) assert.ok(a[k], k);
  const base = 'https://st00777.github.io/Bible-game/'; assert.ok(a['og:image'].startsWith(base));
  const b = fs.readFileSync(path.join(ROOT, a['og:image'].slice(base.length))); assert.ok(b.length < 300 * 1024);
  let i = 2; while (!(b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2)) i += 2 + b.readUInt16BE(i + 2);   // JPEG 尺寸欄
  assert.deepEqual([b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)].map(String), [a['og:image:width'], a['og:image:height']]);
});
