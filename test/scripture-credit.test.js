// 譯本標示（James 2026-12-27 定字）：說明頁與頁尾都要有，且不能宣稱已獲許可
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'bible-game-v2.html'), 'utf8');
const LINE = '<p class="scripture-credit">經文取自《新標點和合本》（神版），版權由香港聖經公會代理。</p>';
test('譯本標示：遊戲說明一處、主畫面頁尾一處', () => {
  const tut = html.slice(html.indexOf('id="tut-overlay"'), html.indexOf('id="reset-overlay"'));
  const foot = html.slice(html.indexOf('id="page-changelog"'), html.indexOf('<!-- end main-app -->'));
  assert.match(html, /body\.home-new #main-app>\.scripture-credit\{display:none;\}/);   // 新首頁底下不能露出舊頁尾
  assert.equal(html.split(LINE).length - 1, 2); assert.ok(tut.includes(LINE)); assert.ok(foot.includes(LINE));
});
test('譯本標示：取得許可前，畫面上不寫「允准」「已獲授權」', () => {
  const seen = html.replace(/<!--[\s\S]*?-->/g, '');
  assert.ok(!/蒙允准|已獲授權|已獲許可/.test(seen));
});
test('譯本標示：新首頁的遊戲說明、設定各一處，用字和舊首頁相同', () => {
  const text = LINE.replace(/<[^>]+>/g, '');
  for (const f of ['guide.js', 'settings.js']) for (const dir of ['ui/home', 'public/ui/home']) {
    const js = fs.readFileSync(path.join(__dirname, '..', dir, f), 'utf8');
    assert.equal(js.split(text).length - 1, 1, dir + '/' + f); assert.ok(!/蒙允准|已獲授權|已獲許可/.test(js));
  }
});
