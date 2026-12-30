'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const { webApp, stripComments } = require('../scripts/web-app.js');

// Node 自帶的語法分析器（acorn）。逐個符號比：種類、原文、行號都要相同，而且產物裡只剩開頭那一行註解。
function tokens(list) {
  const code = `const { tokenizer } = require('internal/deps/acorn/acorn/dist/acorn');
    const list = JSON.parse(require('fs').readFileSync(0, 'utf8'));
    console.log(JSON.stringify(list.map(s => { const notes = [], out = [];
      for (const t of tokenizer(s, { ecmaVersion: 'latest', locations: true, onComment: notes })) out.push(t.type.label + ' ' + t.loc.start.line + ' ' + s.slice(t.start, t.end));
      return { out, notes: notes.length }; })));`;
  return JSON.parse(execFileSync(process.execPath, ['--expose-internals', '-e', code], { input: JSON.stringify(list), maxBuffer: 1 << 28 }));
}

test('app.web.js 和 app.js 是同一支程式：每個符號、每一行的位置都相同', () => {
  const src = readFileSync('app.js', 'utf8'), web = readFileSync('app.web.js', 'utf8');
  assert.equal(web, webApp(src), '請先跑 node scripts/build-content.js --write-whole');
  const [a, b] = tokens([src, web]);
  assert.ok(a.out.length > 40000);
  assert.deepEqual(b.out, a.out);
  assert.equal(b.notes, 1);
  assert.match(readFileSync('bible-game-v2.html', 'utf8'), /<script src="app\.web\.js\?v=[0-9a-f]{10}" defer><\/script>/);
});

test('字串、樣板、正規式裡像註解的字不會被拿掉', () => {
  const src = [
    "const a = 'http://x/*y*/'; // 走",
    'const b = `//留 ${ { c: `/*留*/${ 1 /* 走 */ }` }.c } //留`;',
    'const r = /[/"\'`]\\/\\/x/g.test(a) ? 6 / 2 / 1 : /\\/*留/; /* 走',
    '走 */ const z = (a.length) / 2; // `走',
    'function f() { return /"\\//.source; }',
    "const q = 'it\\'s // 留';",
    'const w = a.length                    / 2 / 1; // 走',
    'const v = [1].in / 2; // 走',
    'a = 1; // 走\u2028b = 2;',
  ].join('\n');
  const out = stripComments(src), [x, y] = tokens([src, out]);
  assert.deepEqual(y.out, x.out);
  assert.equal(y.notes, 0);
  assert.equal(out.match(/留/g).length, src.match(/留/g).length);
  assert.doesNotMatch(out, /走/);
  for (const bad of ["a = 'x", 'a = `x', 'a = `${1', 'a = /x', 'a /* x']) assert.throws(() => webApp(bad), bad);
});
