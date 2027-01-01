#!/usr/bin/env node
// 新版內部驗收：放在既有預覽站的 /next/（James 2026-12-31：沿用原本的預覽網址，不另建服務）
//
// 既有預覽站沒有登入限制，知道網址就能開；而且根目錄那份 dev 預覽連的是正式資料庫。所以這裡：
//   1 新版用隔離建置（假資料庫、不能登入、不連 AI／分析），疊在 dev 預覽旁邊，不取代它
//   2 手機儲存加前綴 next:——同一個網域下兩份頁面共用手機儲存，不隔開的話，這裡的假進度會被 dev 預覽併進真帳號
//   3 還沒放行的經文（ui/reader/verses.js）不帶：民 9 少「讀這一節」、民 26 退回文字版
//   4 章節內容、進度檔必須和正式站（origin/main）相同（版號與公告可以不同），不多公開任何經文
// 用法：node scripts/preview-next.js <dev 工作樹> <輸出資料夾>；部署用 scripts/preview-next.sh
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');

const STORE = `(function(){
  // 內部驗收版：手機儲存一律加前綴，和同網域的 dev 預覽完全分開（放在所有程式之前）
  var P='next:',S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,k=S.key,
    n=Object.getOwnPropertyDescriptor(S,'length').get,e=Object.getOwnPropertyDescriptor(StorageEvent.prototype,'key').get;
  function own(t){var a=[],i,x;for(i=0;i<n.call(t);i++){x=k.call(t,i);if(x.indexOf(P)===0)a.push(x);}return a;}
  S.getItem=function(x){return g.call(this,P+x);};
  S.setItem=function(x,v){s.call(this,P+x,v);};
  S.removeItem=function(x){r.call(this,P+x);};
  S.key=function(i){var x=own(this)[i];return x===undefined?null:x.slice(P.length);};
  S.clear=function(){var t=this;own(t).forEach(function(x){r.call(t,x);});};
  Object.defineProperty(S,'length',{configurable:true,get:function(){return own(this).length;}});
  Object.defineProperty(StorageEvent.prototype,'key',{configurable:true,get:function(){var x=e.call(this);return x===null?null:x.indexOf(P)===0?x.slice(P.length):'(other)';}});
  window.__nextStore=true;
})();`;
const NOTE = '內部驗收版：不動正式紀錄';   // 要一行放得下，右上角有「求助」鈕

function swap(s, from, to) {
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(`應命中 1 處，實際 ${n} 處：${from.slice(0, 60)}`);
  return s.replace(from, () => to);
}
// 比對內容時不看版號、公告開關、公告文字與整行註解；章節內容差一個字都不行
const body = s => s.replace(/^\/\/.*\n/gm, '').replace(/^const GAME_VERSION = '[\d.]+';$/m, '').replace(/^const SUPPRESS_VERSION_POPUP = \w+;$/m, '').replace(/^const VERSION_NOTES = \[\n(?:  '[^'\n]*',?\n)*\];$/m, '');
const hash8 = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 8);

// 把一份 public 隔離產物改成驗收版（就地修改）
function patch(dir) {
  const rd = f => fs.readFileSync(path.join(dir, f), 'utf8'), wr = (f, s) => fs.writeFileSync(path.join(dir, f), s);
  for (const f of ['app.js', 'app.web.js']) {
    const s = rd(f);
    if (/(local|session)Storage\s*\[|Object\.\w+\((local|session)Storage/.test(s)) throw new Error(f + ' 有直接用屬性存取手機儲存的寫法，前綴隔不開');
    wr(f, "if (!window.__nextStore) throw new Error('手機儲存沒有隔開，停止');\n" + swap(s, s.match(/const HOME_STAGE = '\w+'/)[0], "const HOME_STAGE = 'on'"));
  }
  let html = rd('bible-game-v2.html');
  html = swap(html, html.match(/const stage = '\w+'/)[0], "const stage = 'on'");
  html = swap(html, '預覽測試版：不能登入、不會存到雲端、默想回覆是固定範例。', NOTE);
  const csp = html.match(/<meta http-equiv="Content-Security-Policy"[^>]*>/)[0];
  html = swap(html, csp, csp + `\n<meta name="robots" content="noindex">\n<script>${STORE}</script>`);
  wr('bible-game-v2.html', html);
  // 和正式站一樣預設新首頁：/next/、/next/bible-game-v2.html 有沒有帶 ?home=new 都會進新版，除非在這一份的設定裡換回過舊首頁（2027-01-01，之前直達不帶參數會開到舊首頁）
  wr('index.html', swap(swap(rd('index.html'), "location.replace('bible-game-v2.html' + location.search + location.hash)", "location.replace('bible-game-v2.html?home=new')"), 'url=bible-game-v2.html"', 'url=bible-game-v2.html?home=new"'));
  // 場景檔拿掉「讀這一節」；經文檔換成只有參照指紋、沒有任何經文的空檔（民 26 缺經文，會照既有規則退回文字版）
  const ctx = {}; require('vm').runInNewContext(rd('ui/reader/scenes.js') + '\n;globalThis.__s = READER_SCENES;', ctx);
  const scenes = JSON.parse(JSON.stringify(ctx.__s)), refs = [];
  for (const c of Object.values(scenes)) for (const p of c.spots || []) delete p.cite;
  JSON.stringify(scenes, (k, v) => (k === 'ref' && refs.push(v), v));
  wr('ui/reader/scenes.js', 'globalThis.READER_SCENES = ' + JSON.stringify(scenes, null, 1) + ';\n');
  wr('ui/reader/verses.js', `// 內部驗收版：經文尚未放行，這裡沒有任何經文\nglobalThis.READER_VERSES = Object.freeze({ v: 1, src: '${hash8(refs.sort().join(''))}', verses: {} });\n`);
}

function main(devTree, out) {
  devTree = path.resolve(devTree); out = path.resolve(out);
  if (fs.existsSync(out) && !fs.existsSync(path.join(out, '.preview-next'))) throw new Error('輸出位置已有不是這支工具建的東西：' + out);
  for (const f of ['content.js', 'schedule.js']) {
    const live = execFileSync('git', ['show', 'origin/main:' + f], { cwd: ROOT, maxBuffer: 1 << 28 });
    if (body(String(live)) !== body(fs.readFileSync(path.join(ROOT, f), 'utf8'))) throw new Error(f + ' 和正式站不同：會多公開還沒上線的內容，先停');
  }
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, '.preview-next'), '');
  const blank = path.join(out, '.blank-verses.js'); fs.writeFileSync(blank, 'globalThis.READER_VERSES = {};\n');
  const iso = path.join(out, 'iso', 'public');
  const env = { ...process.env, READER_VERSES_FILE: blank }; delete env.ISO_SRC_ROOT;
  execFileSync(process.execPath, [path.join(__dirname, 'build-isolated-preview.js'), 'public', iso], { stdio: 'inherit', env });
  patch(iso);
  // 根目錄＝dev 預覽原樣（dev 自己的 deploy.sh sync 產生）
  execFileSync('bash', ['deploy.sh', 'sync'], { cwd: devTree, stdio: 'inherit' });
  const site = path.join(out, 'public');
  fs.cpSync(path.join(devTree, 'public'), site, { recursive: true });
  if (fs.existsSync(path.join(site, 'next'))) throw new Error('dev 的 public/ 已經有 next/');
  fs.cpSync(iso, path.join(site, 'next'), { recursive: true, filter: f => !path.basename(f).startsWith('.') });
  const cfg = JSON.parse(fs.readFileSync(path.join(devTree, 'firebase.json'), 'utf8'));
  fs.writeFileSync(path.join(out, 'firebase.json'), JSON.stringify({ hosting: cfg.hosting.filter(h => h.target === 'main') }, null, 2));   // 只有預覽用的 hosting；沒有規則、函式
  fs.copyFileSync(path.join(devTree, '.firebaserc'), path.join(out, '.firebaserc'));
  console.log('✔ ' + site);
}
module.exports = { patch, STORE, body };
if (require.main === module) {
  if (process.argv.length !== 4) { console.error('用法：node scripts/preview-next.js <dev 工作樹> <輸出資料夾>'); process.exit(1); }
  try { main(process.argv[2], process.argv[3]); } catch (e) { console.error('✖ ' + e.message); process.exit(1); }
}
