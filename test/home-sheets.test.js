// 書卷介紹、曠野呼聲、我的留言的新樣式（2027-01-01）：只換外觀，選項、文字與送出動作不變
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), css = read('ui/home/sheets.css'), html = read('bible-game-v2.html'), app = read('app.js');
test('每條樣式都要新首頁開著才生效；不載圖、不動別的視窗', () => {
  let depth = 0, buf = ''; const sel = [];   // 選擇器裡的逗號有括號，不拆，只看每條規則開頭與頂層逗號後面
  for (const c of css.replace(/\/\*[\s\S]*?\*\//g, '')) { if (c === '{') { sel.push(buf); buf = ''; depth = 1; } else if (c === '}') { depth = 0; buf = ''; } else if (!depth) buf += c; else buf = ''; }
  assert.ok(sel.length > 60);
  for (const s of sel) { let d = 0, cur = '', parts = []; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) { parts.push(cur); cur = ''; } else cur += c; } parts.push(cur); for (const p of parts) assert.match(p.trim(), /^\.sheet-new[. ]/, p); }
  // 共用的外框類別（.sheet、.modal、.sheet-title…）一定要限定在這五個視窗，不然會改到個人資料等別的視窗
  for (const x of sel) if (/\.(sheet|modal|sheet-title|sheet-handle|sheet-sub|green-btn|sky-btn|sh-e)(?![\w-])/.test(x)) assert.match(x, /#(book-detail|feedback|my-msg|fb-|thread)/, x);
  assert.doesNotMatch(css, /url\(|@import/);
});
test('曠野呼聲：選項的值與順序、送出動作、求助提醒都沒變', () => {
  const p = html.slice(html.indexOf('id="feedback-overlay"'), html.indexOf('id="my-msgs-overlay"'));
  assert.deepEqual([...p.matchAll(/data-val="([^"]+)" onclick="selectFbOption\('([\w-]+)','(\w+)',this\)"/g)].map(m => m[3] + ':' + m[1]),
    ['mood:平靜', 'mood:有動力', 'mood:有點累', 'mood:經文太難', 'mood:其他', 'identity:anon', 'identity:named', 'wantReply:yes', 'wantReply:no', 'category:靈性感受', 'category:遊戲體驗', 'category:我的異象', 'category:其他']);
  for (const f of ['submitFeedback()', 'openMyMessages()', 'goToLoginFromFeedback()', 'switchToAnonFeedback()']) assert.equal(p.split(`onclick="${f}"`).length, 2, f);
  const text = p.replace(/<span class="sh-e">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, '');
  for (const t of ['曠野呼聲・求助與回饋', '急需有人陪，請直接聯絡牧者或小組長', '這裡不是即時服務', '匿名填寫', '具名留言', '我想收到回覆', '不用回覆', '靈性感受', '送出曠野呼聲']) assert.ok(text.includes(t), t);
});
test('選舊首頁不載；載不到維持舊樣式；切回舊首頁就拿掉', async () => {
  const i = app.indexOf('function _sheetLook('), src = app.slice(i, app.indexOf('\n}', i) + 2);
  for (const [on, bad, want] of [[true, false, ['sheets.css', true]], [true, true, ['', false]], [false, false, ['', false]]]) {
    let got = ''; const cls = new Set(on ? [] : ['sheet-new']);
    const w = { _isNight: () => false, _homeEnabled: () => on, _homeFile: f => { if (bad) return Promise.reject(Error('x')); got = f; return Promise.resolve(); }, _hBody: { remove: c => cls.delete(c), toggle: (c, v) => { v ? cls.add(c) : cls.delete(c); } } };
    vm.runInNewContext(src + ';_sheetLook()', w); await new Promise(r => setImmediate(r)); assert.deepEqual([got, cls.has('sheet-new')], want);
  }
  assert.match(app.slice(app.indexOf('function openBookDetail('), app.indexOf('function renderBookDetail(')), /_sheetLook\(\)/);
  assert.match(app.slice(app.indexOf('async function openMyMessages(')).split('\n}')[0], /_sheetLook\(\)/);   // 設定頁直接進「我的留言」也要換
  assert.match(app.slice(app.indexOf('function openFeedback(')).split('\n}')[0], /_entryHelp\(\)/);
});
