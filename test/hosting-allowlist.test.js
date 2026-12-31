// hosting 白名單部署守門（issue #1 長期收尾）：
// 2026-08-16 金鑰外洩事件後，hosting 改成「只上傳 public/ 白名單目錄」，公開是明確動作、不是預設。
// 這支測試把那條底線寫死：firebase.json 不能退回 "public": "."，public/ 與 admin/ 只能放清單內的檔案。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// 允許公開的檔案（新增要公開的檔案＝在這裡加一行，審過才上）
const PUBLIC_ALLOW = ['index.html', 'bible-game-v2.html', 'app.js', 'app.web.js', 'schedule.js', 'content.js', 'content-loader.js', 'core.js', 'shared/feedback-schema.js'];
// 書桌主畫面樣品（2026-12-11 James 同意上預覽站給目標朋友試走；靜態頁＋圖，不含金鑰、不連 Firebase）
PUBLIC_ALLOW.push('hub/index.html', 'hub/desk-v2.webp', 'hub/num-cover.webp', 'hub/book-cover.webp', 'hub/book-page-r.webp', 'hub/book-page-l.webp');
// 新閱讀頁模組（reader-num-spec §3.1、契約 K35）：只公開轉接器會載入的五個檔（第二輪加 cloud.css）；ui/reader/dev/ 測試頁與 fixture 不得出現在 public/
PUBLIC_ALLOW.push('ui/reader/reader.js', 'ui/reader/reader.css', 'ui/reader/cloud.css', 'ui/reader/scenes.js', 'ui/reader/verses.js');
// 新首頁模組（C1、C2a）：只公開轉接器會載入的八個檔
PUBLIC_ALLOW.push('ui/home/home.js', 'ui/home/home.css', 'ui/home/entry.css', 'ui/home/sheets.css', 'ui/home/view-model.js', 'ui/home/leaves.js', 'ui/home/leaves.css', 'ui/home/art.js', 'ui/home/read-text.js', 'ui/home/resume.js', 'ui/home/gear-refs.js', 'ui/home/flow.js', 'ui/home/wear.js', 'ui/home/flow.css', 'ui/home/pages-data.js', 'ui/home/calendar.js', 'ui/home/pages.js', 'ui/home/pages.css', 'ui/home/settings.js', 'ui/home/guide.js', 'ui/home/flow-data.js');
// A1 圖片目錄：public/img/ 只允許圖片檔（封面／人物立繪），由 deploy.sh 從根目錄 img/ 同步
const PUBLIC_IMG_DIR = 'img/';
const IMG_EXT = /\.(png|jpe?g|webp|gif|svg)$/i;
const ADMIN_ALLOW = ['index.html', 'list.html', 'detail.html', 'common.js', 'shared/feedback-schema.js'];

function listFiles(dir, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    if (e.name.startsWith('.')) return [];
    return e.isDirectory() ? listFiles(p, base) : [path.relative(base, p).split(path.sep).join('/')];
  });
}

test('firebase.json：hosting 兩個 target 都指向白名單目錄，不是 repo 根', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'firebase.json'), 'utf8'));
  const byTarget = Object.fromEntries(cfg.hosting.map(h => [h.target, h]));
  assert.equal(byTarget.main.public, 'public');
  assert.equal(byTarget.admin.public, 'admin');
  for (const h of cfg.hosting) assert.notEqual(h.public, '.', `${h.target} 退回整個 repo 根目錄上傳`);
});

test('public/ 只含白名單檔案（img/ 下只准圖片）', () => {
  const files = listFiles(path.join(ROOT, 'public'));
  const imgs = files.filter(f => f.startsWith(PUBLIC_IMG_DIR));
  const rest = files.filter(f => !f.startsWith(PUBLIC_IMG_DIR));
  assert.deepEqual(rest.sort(), [...PUBLIC_ALLOW].sort());
  for (const f of imgs) assert.match(f, IMG_EXT, `public/${f} 不是圖片檔，不該公開`);
});

test('deploy.sh 只同步新閱讀頁五個檔，不同步 ui/reader/dev/', () => {
  const sh = fs.readFileSync(path.join(ROOT, 'deploy.sh'), 'utf8');
  const fn = sh.slice(sh.indexOf('sync_public() {'), sh.indexOf('\n}\n', sh.indexOf('sync_public() {')));
  assert.match(fn, /cp -f ui\/reader\/reader\.js ui\/reader\/reader\.css ui\/reader\/cloud\.css ui\/reader\/scenes\.js ui\/reader\/verses\.js public\/ui\/reader\//);
  assert.doesNotMatch(fn.replace(/^\s*#.*$/gm, ''), /ui\/reader\/dev|(^|\s)ui\/reader\/?(\*|\s|$)|rsync[^\n]*ui\//m);
  assert.match(fn, /cp -f ui\/home\/home\.js ui\/home\/home\.css ui\/home\/entry\.css ui\/home\/sheets\.css ui\/home\/view-model\.js ui\/home\/leaves\.js ui\/home\/leaves\.css ui\/home\/art\.js ui\/home\/read-text\.js ui\/home\/resume\.js ui\/home\/gear-refs\.js ui\/home\/flow\.js ui\/home\/wear\.js ui\/home\/flow\.css ui\/home\/pages-data\.js ui\/home\/calendar\.js ui\/home\/pages\.js ui\/home\/pages\.css ui\/home\/settings\.js ui\/home\/guide\.js ui\/home\/flow-data\.js public\/ui\/home\//);
  // 圖檔 img/reader/*.webp、img/home/*.webp 由既有 img/ rsync 涵蓋
  assert.match(fn, /rsync -a --delete --exclude art img\/ public\/img\//);
});

// James 2026-12-31 放行：經文小檔進版本庫並公開；根目錄與 public/ 要是同一份，而且只有場景用到的 7 節
test('新閱讀頁經文小檔已放行：受版控、兩份相同、只有 7 節', () => {
  const tracked = require('node:child_process').execFileSync('git', ['ls-files', 'ui/reader', 'public/ui/reader'], { cwd: ROOT, encoding: 'utf8' }).split('\n');
  for (const f of ['ui/reader/verses.js', 'public/ui/reader/verses.js']) assert.ok(tracked.includes(f), f);
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.equal(rd('ui/reader/verses.js'), rd('public/ui/reader/verses.js'));
  assert.equal(Object.values(require('../ui/reader/verses.js').verses).reduce((n, v) => n + Object.keys(v).length, 0), 7);
  assert.match(rd('deploy.sh'), /^set -euo pipefail$/m);
});

// 分卷產物的供應方式待 James 核准（介面卡 A2 第 2.1 節）：核准前不追蹤、不同步、不部署
test('分卷產物不進 public/：版本庫沒有追蹤、部署腳本不複製，缺產物時兩條部署路都先擋下', () => {
  const { execFileSync } = require('node:child_process');
  assert.equal(execFileSync('git', ['ls-files', '--', 'content/', 'public/content/'], { cwd: ROOT, encoding: 'utf8' }), '');
  const sh = fs.readFileSync(path.join(ROOT, 'deploy.sh'), 'utf8');
  assert.match(sh, /cp -f [^\n]*\bcontent-loader\.js\b[^\n]* public\//);
  assert.doesNotMatch(sh, /^\s*(cp|rsync|node scripts\/build-content)[^\n]*\bcontent\//m);
  for (const cmd of ['hosting', 'channel']) {
    const body = sh.slice(sh.indexOf(`\n  ${cmd})`), sh.indexOf(';;', sh.indexOf(`\n  ${cmd})`)));
    assert.ok(body.indexOf('sync_public') < body.indexOf('check_content_supply') && body.indexOf('check_content_supply') < body.indexOf('firebase'), cmd);
  }
});

// 過渡組合（介面卡 A4）：公開的頁面直接讀整包，不能引用分卷；要的每一支腳本 public/ 都有，而且和根目錄正本相同
test('public/ 的頁面只引用 public/ 有的腳本，內容和正本相同', () => {
  const html = fs.readFileSync(path.join(ROOT, 'public/bible-game-v2.html'), 'utf8');
  const own = [...html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="(?!https?:|data:|#)([^"?]+\.js)/g)].map(m => m[1]);
  assert.ok(own.includes('content.js') && !own.some(f => f.startsWith('content/')));
  for (const f of ['bible-game-v2.html', ...new Set(own)])
    assert.ok(fs.readFileSync(path.join(ROOT, 'public', f)).equals(fs.readFileSync(path.join(ROOT, f))), f + ' 和正本不同，請跑 bash deploy.sh sync');
});

test('admin/ 只含白名單檔案', () => {
  assert.deepEqual(listFiles(path.join(ROOT, 'admin')).sort(), [...ADMIN_ALLOW].sort());
});

test('.gitignore 仍排除服務帳號金鑰', () => {
  const gi = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  for (const k of ['ga4-key.json', 'token.json']) assert.ok(gi.includes(k), `.gitignore 缺 ${k}`);
});

// 2026-12-21 回退演練發現：第二輪新增 cloud.css 時轉接器有載、deploy.sh 沒同步——用 deploy.sh 部署的站，新閱讀頁會整個打不開。
// 守門：轉接器載入清單裡的每個檔，都必須在 deploy.sh 的同步行與公開白名單裡。
test('轉接器會載入的閱讀模組檔，全部都在 deploy.sh 同步清單與公開白名單', () => {
  const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const m = app.match(/\b_rdF = \[([^\]]+)\]/);
  if (!app.includes('READER ADAPTER START')) return; // 沒有轉接器（例如 dev 分支）就不檢查
  assert.ok(m, '轉接器載入清單的寫法變了，這條守門抓不到——請一起更新本測試的比對方式');
  // 清單只有一份，所有載入點都用它（2026-12-30：新首頁也會載入閱讀模組）
  assert.deepEqual([...app.matchAll(/([^\s(]+)\.map\(_rdLd\)/g)].map(x => x[1]), ['_rdF', '_rdF']);
  assert.equal(app.split('_rdLd').length - 1, 3, '一處定義、兩處走清單，不得用別的寫法直接載檔');
  const loads = m[1].split(',').map(x => x.trim().replace(/^'|'$/g, ''));
  const sh = fs.readFileSync(path.join(ROOT, 'deploy.sh'), 'utf8');
  const line = sh.split('\n').find(l => /cp -f ui\/reader\//.test(l)) || '';
  for (const f of loads) {
    assert.ok(line.includes('ui/reader/' + f), 'deploy.sh 沒同步 ui/reader/' + f);
    assert.ok(PUBLIC_ALLOW.includes('ui/reader/' + f), '公開白名單缺 ui/reader/' + f);
  }
});
