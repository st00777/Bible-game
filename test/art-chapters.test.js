'use strict';
// 清單裡的章都真的存在（C5.md 5.1 第 5 點）：清單與 art.js 同時打錯章號，只有這裡擋得住。需要完整的 content.js，所以和 home-art.test.js 分開
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadContent } = require('../scripts/validate-content.js');
const { chapterKey } = require('../core.js');
const { active } = require('../tools/phase7/art-manifest.js');
const root = path.join(__dirname, '..');

test('素材清單寫到的章，content.js 都有內容', () => {
  const list = JSON.parse(fs.readFileSync(path.join(root, 'docs/integration/art-list-v9.json'), 'utf8'));
  const { CHAPTERS } = loadContent(path.join(root, 'content.js'));
  const keys = [...new Set(active(list).flatMap(r => (r.文字 || []).map(t => t.章)))];
  assert.ok(keys.length >= 22, String(keys.length));
  const have = new Set(CHAPTERS.map(c => chapterKey(c.chapter)));
  assert.deepEqual(keys.filter(k => !have.has(k)), []);
});
