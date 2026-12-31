// 登入頁與建角色頁的新樣式（2026-12-31）：只換外觀，登入動作與文字不變
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), css = read('ui/home/entry.css'), html = read('bible-game-v2.html');
test('每條樣式都要新首頁開著才生效；圖只用已核准的兩張', () => {
  const sel = [...css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]*\{/g, '').matchAll(/([^{}]+)\{/g)].flatMap(m => m[1].split(',')).map(s => s.trim());
  assert.ok(sel.length > 25); for (const s of sel) assert.match(s, /^\.entry-new /);
  assert.deepEqual([...new Set([...css.matchAll(/url\(([^)]+)\)/g)].map(m => m[1]))].sort(), ['../../img/home/arrival.webp', '../../img/home/wordmark.webp']);
});
test('四個動作與訪客提醒都還在', () => {
  const p = html.slice(html.indexOf('id="welcome-screen"'), html.indexOf('id="feedback-overlay"'));
  for (const f of ['chooseLineLogin()', 'chooseGoogleLogin()', 'chooseGuestMode()', 'finishSetup()']) assert.equal(p.split(`onclick="${f}"`).length, 2, f);
  const text = p.replace(/<span class="en-e">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, '');
  for (const t of ['使用 LINE 登入', '使用 Google 登入', '進度不共用', '換手機或清除快取後進度會消失', '弟兄', '姐妹', '不設定']) assert.ok(text.includes(t), t);
});
test('只在登入頁、建角色頁出現時載；開關關著不載；載不到不影響登入', async () => {
  const app = read('app.js'), i = app.indexOf('function _entryLook('), src = app.slice(i, app.indexOf('\n}', i) + 2);
  assert.equal(app.split('_entryLook();').length, 3); for (const f of ['showWelcomeScreen', 'showSetupScreen']) assert.match(app.slice(app.indexOf(`function ${f}(`)).split('\n}')[0], /_entryLook\(\)/);
  for (const [on, bad, want] of [[true, false, ['entry.css', true]], [true, true, ['entry.css', false]], [false, false, ['', false]]]) {
    const w = { got: '', cls: false, _entryHelp() {}, _homeEnabled: () => on, _homeFile: f => { w.got = f; return bad ? Promise.reject(Error('x')) : Promise.resolve(); }, _hBody: { remove: () => { w.cls = false; }, toggle: (_, v) => { w.cls = v; } } };
    require('node:vm').runInNewContext(src + ';_entryLook()', w); await new Promise(r => setImmediate(r)); assert.deepEqual([w.got, w.cls], want);
  }
});
