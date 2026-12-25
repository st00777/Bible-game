// 介面卡 U1–U4。以 npm test 擋住已知退步，實際幾何與每 50ms 取樣見 ui/reader/dev/verify.cjs。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '../ui/reader', name), 'utf8');
const reader = read('reader.js'), css = read('reader.css'), cloud = read('cloud.css');

test('U1 圖說沿用同一段文字及控制關係，焦點給說明，不捲到清單中央', () => {
  const toggle = reader.slice(reader.indexOf('function toggle(control)'), reader.indexOf("root.addEventListener('click'"));
  assert.match(toggle, /figure\.after\(note\)/);
  assert.match(toggle, /entry\.after\(note\)/);
  assert.match(toggle, /note\.focus\(\{ preventScroll: true \}\)/);
  assert.match(toggle, /figure\.scrollIntoView\(\{ block: 'start', behavior: 'instant' \}\)/);
  assert.doesNotMatch(toggle, /entry\.scrollIntoView|block:\s*['"]center/);
  assert.match(reader, /note\.tabIndex = -1/);
  assert.match(reader, /setAttribute\('aria-controls', note\.id\)/);
  assert.match(toggle, /setAttribute\('aria-expanded', String\(open\)\)/);
  assert.match(toggle, /seen\.textContent = '已看'/);
});

test('U2 切景時先撤標籤，跨過兩種轉場的中點才淡入，900 ms 內全顯', () => {
  const paint = reader.slice(reader.indexOf('function paint('), reader.indexOf('function stop('));
  assert.match(paint, /contains\('jr-moving'\)[\s\S]*name\.textContent = ''[\s\S]*offsetWidth[\s\S]*name\.textContent = visual/);
  assert.match(cloud, /\.jr-moving \.jr-callout:empty\s*\{\s*opacity:\s*0/);
  assert.match(cloud, /\.jr-moving \.jr-pillar,.*transition:transform 880ms/);
  assert.match(cloud, /\.jr-moving \.jr-white-cloud.*transition:opacity 780ms/);
  const [,fade,delay] = cloud.match(/opacity (\d+)ms linear (\d+)ms/);
  assert.ok(+delay >= 440 && +fade + +delay <= 900);
  assert.match(cloud, /prefers-reduced-motion: reduce[\s\S]*transition-property: none/);
});

test('U4 民 20 圖框置中裁切，兩點相對中心的距離按原圖比例換算', () => {
  // WebP VP8 格式，和 reader-contract.test.js 的格式檢查一起守住尺寸。
  const image = readImage();
  assert.equal(image.toString('ascii', 12, 16), 'VP8 ');
  const w = image.readUInt16LE(26) & 0x3fff, h = image.readUInt16LE(28) & 0x3fff;
  assert.ok(reader.includes('max(1cqw, ' + w + 'cqh / ' + h + ')'));
  assert.match(css, /\.jr-figure:not\(\.jr-banner\) \{ container-type: size/);
  function readImage() {
    return fs.readFileSync(path.join(__dirname,'../img/reader/num20-rock.webp'));
  }
});

test('V1 共用一個可取消的分段計時器，先求助後內容，焦點留給先操作的玩家', () => {
  const mount = reader.slice(reader.indexOf('function mount(host'));
  assert.match(mount, /root\.append\(el\('div', 'help'[\s\S]*host\.replaceChildren\(root\);\s+schedule\(\)/);
  assert.equal([...mount.matchAll(/stage = setTimeout\(/g)].length, 1);
  assert.match(mount, /unmount\(\) \{[\s\S]*clearTimeout\(stage\)/);
  assert.match(mount, /document\.activeElement === document\.body[\s\S]*root\.focus/);
  assert.match(mount, /artFailed && \(part === figure \|\| part === list\)/);
  assert.match(mount, /if \(reason\) \{\s+artFailed = true/);
});

test('V2、V3 千分位與正式經文卡字型，不呼叫本機數字格式化', () => {
  assert.doesNotMatch(reader, /toLocaleString|Intl\.NumberFormat/);
  assert.match(css, /--jr-serif: 'Noto Serif TC', serif;/);
  assert.doesNotMatch(css, /Songti TC/);
});

test('V4 先套用百分比再換算裁切位置，U3 使用主編定稿', () => {
  assert.match(reader, /marker\.style\.left = x \+ '%';[^\n]*\n\s+if \(!diagram\) marker\.style\.left = `calc/);
  assert.match(reader, /swap\.textContent = still \? '一次看一張' : '三張圖一起看'/);
});
