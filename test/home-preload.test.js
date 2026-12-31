// 新首頁提早下載：和轉接器同一個開關、同一份檔名；關著時一個請求都不發
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const html = read('bible-game-v2.html');
const app = read('app.js');
const script = html.match(/<script>\s*(\/\/ 新首頁提早下載[\s\S]*?)<\/script>/)[1];

function run(stage, { search = '', saved = null, broken = false } = {}) {
  const links = [];
  const code = script.replace(/const stage = '[^']*'/, `const stage = '${stage}'`);
  vm.runInNewContext(code, {
    URLSearchParams, location: { search },
    localStorage: { getItem(k) { if (broken) throw Error('blocked'); return k === 'jr1:home' ? saved : null; } },
    document: { createElement: () => ({}), head: { append: el => links.push(el) } },
  });
  return links.map(l => [l.rel, l.as, l.href].join(' '));
}
const ALL = ['preload style ui/home/home.css', 'preload script ui/home/home.js', 'preload script ui/home/view-model.js'];

test('開關和轉接器相同，檔名和轉接器首次載入的三檔相同', () => {
  assert.equal(script.match(/const stage = '([^']*)'/)[1], app.match(/const HOME_STAGE = '([^']*)'/)[1]);
  const files = app.match(/_homeFiles = Promise\.all\(\[([^\]]*)\]/)[1].match(/[\w.-]+(?=')/g);
  assert.deepEqual(run('param', { search: '?home=new' }), ALL);
  assert.deepEqual(ALL.map(x => x.split('ui/home/')[1]), files);
});
test('關著、沒帶參數、沒選新首頁、讀不到儲存：都不下載', () => {
  assert.deepEqual(run('off', { search: '?home=new', saved: '1' }), []);
  assert.deepEqual(run('param', { search: '?home=old', saved: '1' }), []);
  assert.deepEqual(run('choice', { search: '?home=new' }), []);
  assert.deepEqual(run('choice', { broken: true }), []);
});
test('選了新首頁才提早下載', () => assert.deepEqual(run('choice', { saved: '1' }), ALL));
test('預設開：沒選過就下載，換回舊首頁的人不下載，讀不到儲存也不下載', () => {
  assert.deepEqual(run('on'), ALL);
  assert.deepEqual(run('on', { saved: '0' }), []);
  assert.deepEqual(run('on', { broken: true }), []);
  assert.deepEqual(run('on', { saved: 'bogus' }), []);
  assert.deepEqual(run('choice', { saved: '01' }), []);
  assert.deepEqual(run('param', { search: '?home=new', broken: true }), ALL);
});
