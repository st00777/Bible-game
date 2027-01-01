#!/usr/bin/env node
// 隔離預覽建置（docs/integration/reader-num-spec.md §10.5、§10.6）——由 scripts/build-isolated-preview.sh 呼叫。
// 2026-12-25 共用化：閱讀頁以外的分支也能用（模組檔案整組存在才帶）；美術先行分支另加「新／舊」切換鈕（scripts/iso-art-toggle.js）。
//
// 從 repo 根目錄的正本產生一份「另外的」靜態網站到指定資料夾（版控外），不碰 public/、不改 deploy.sh 的正式流程。
// 兩種模式：
//   public：給手機試讀。不能登入（點登入只顯示「預覽版不能登入」），產物裡沒有任何假登入程式。
//   test  ：本機整合測試。firebase-shim 允許假登入（網址加 ?fakeuser=a），讓「登入路徑」的寫入也被記錄。
// 共同替換（§10.5 表 1–7）：
//   1 三支 Firebase SDK → isolated/firebase-shim.js（記憶體版 Firestore＋寫入記錄器，不發網路請求）
//   2 刪 firebaseConfig（正式專案 ID、API 金鑰不留在產物）
//   3 AI_FUNCTION_URL／LINE_FUNCTION_URL 換成空字串，且在 fetch 前直接走正式程式既有的失敗退路（不對任何網址發請求）；
//     AI 回覆＝正式 AI_FALLBACK_TEXT，前面加「（預覽版：默想不會送出，這是固定範例回覆）」
//   4 移除 GA4 gtag；track() 只記到記錄器（window.__eventLog），另照正式程式呼叫 writeEventToFirestore——
//     那只會寫進假 Firestore（記憶體），訪客不寫的規則不變
//   5 CSP meta（逐字照 §10.5 第 5 項）
//   6 頁面頂端橫幅；曠野呼聲表單加「預覽版不會真的送出」
//   7 拿掉 Google 字型，改用系統字型
// 用法：node scripts/build-isolated-preview.js <public|test> <輸出資料夾>
'use strict';
const fs = require('fs');
const path = require('path');

// REPO＝這支腳本所在的版本庫，輸出保護永遠以它為準。
// ROOT＝來源根目錄，平常就是 REPO。ISO_SRC_ROOT 只給 test/isolated-preview.test.js 造「缺檔、雙樣式區塊」的案例用，
// 只收測試的假來源（判斷在 scripts/iso-out-guard.js）。
const { MARK, outputProblem, sourceProblem, sourceFileProblem, configFor } = require('./iso-out-guard.js');
const REPO = path.resolve(__dirname, '..');
const refuse = msg => { console.error('✖ ' + msg); process.exit(1); };
let ROOT = REPO;
if (process.env.ISO_SRC_ROOT) {
  ROOT = path.resolve(process.env.ISO_SRC_ROOT);
  const why = sourceProblem(ROOT, REPO, require('os').tmpdir());
  if (why) refuse(why);
}
const [mode, outArg] = process.argv.slice(2);
if (!['public', 'test'].includes(mode) || !outArg) { console.error('用法：node scripts/build-isolated-preview.js <public|test> <輸出資料夾>'); process.exit(1); }
const OUT = path.resolve(outArg);
// 建置會先清空輸出資料夾：不得在版本庫或來源裡、不得是它們的上層、只清自己建過的（有記號檔）
// 名字要和模式相同（…/public、…/test），所以 test 產物不會落在公開資料夾
{ const why = outputProblem(OUT, [REPO, ROOT], mode); if (why) refuse(why); }

// 規格 §10.5 第 5 項，逐字（test/isolated-preview.test.js I2 會比對）
const CSP = "default-src 'self'; connect-src 'self'; img-src 'self' data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'";
const BANNER = '預覽測試版：不能登入、不會存到雲端、默想回覆是固定範例。';
const AI_NOTE = '（預覽版：默想不會送出，這是固定範例回覆）';

// 各模組要帶進產物的檔案（與 deploy.sh 的公開清單一致；ui/reader/dev/ 永不進產物）
const MODULES = {
  reader: ['ui/reader/reader.js', 'ui/reader/reader.css', 'ui/reader/cloud.css', 'ui/reader/scenes.js'],   // 經文小檔另外處理，見下
  home: ['ui/home/home.js', 'ui/home/home.css', 'ui/home/entry.css', 'ui/home/sheets.css', 'ui/home/view-model.js', 'ui/home/leaves.js', 'ui/home/leaves.css', 'ui/home/art.js', 'ui/home/read-text.js', 'ui/home/resume.js', 'ui/home/gear-refs.js', 'ui/home/flow.js', 'ui/home/wear.js', 'ui/home/flow.css', 'ui/home/pages-data.js', 'ui/home/calendar.js', 'ui/home/pages.js', 'ui/home/pages.css', 'ui/home/settings.js', 'ui/home/guide.js', 'ui/home/flow-data.js'],
};
const { addArtToggle, hasArtFirst } = require('./iso-art-toggle.js');

// 來源一律要是版本庫裡的一般檔案、路徑上沒有連結
const src = f => { const why = sourceFileProblem(ROOT, f); if (why) refuse(why); return path.join(ROOT, f); };
const read = f => fs.readFileSync(src(f), 'utf8');
const write = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const copy = f => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.copyFileSync(src(f), p); };

// 每一處替換都必須剛好命中一次；正式程式改了位置就讓建置失敗，不默默漏改
function swap(src, from, to, label) {
  const n = typeof from === 'string' ? src.split(from).length - 1 : (src.match(new RegExp(from.source, from.flags.includes('g') ? from.flags : from.flags + 'g')) || []).length;
  if (n !== 1) { console.error(`✖ 替換「${label}」應命中 1 處，實際 ${n} 處——正式程式改過了，請更新 build-isolated-preview.js`); process.exit(1); }
  return src.replace(from, to);
}

// ── app.js ──
let app = read('app.js');
app = swap(app, /const firebaseConfig = \{[\s\S]*?\n\};\n/, 'const firebaseConfig = {};   // 隔離預覽：正式設定已刪除（reader-num-spec §10.5 第 2 項）\n', '刪 firebaseConfig');
app = swap(app, /const LINE_FUNCTION_URL = '[^']*';/, "const LINE_FUNCTION_URL = '';   // 隔離預覽：不連正式 LINE 登入函式", 'LINE_FUNCTION_URL');
app = swap(app, /const AI_FUNCTION_URL = '[^']*';/, "const AI_FUNCTION_URL = '';   // 隔離預覽：不連正式 AI 函式", 'AI_FUNCTION_URL');
app = swap(app, '    const res = await fetch(AI_FUNCTION_URL, {',
  "    if (!AI_FUNCTION_URL) throw new Error('iso-preview');   // 隔離預覽：不發請求，直接走下方既有失敗退路\n    const res = await fetch(AI_FUNCTION_URL, {", 'AI fetch 前退路');
app = swap(app, '  const fallback = AI_FALLBACK_TEXT;', `  const fallback = '${AI_NOTE}' + AI_FALLBACK_TEXT;   // 隔離預覽：固定範例回覆`, 'AI 退路文字');
app = swap(app, '    const { customToken, displayName, pictureUrl } = await _withTimeout(fetch(LINE_FUNCTION_URL, {',
  "    if (!LINE_FUNCTION_URL) throw new Error('iso-preview');   // 隔離預覽：不發請求\n    const { customToken, displayName, pictureUrl } = await _withTimeout(fetch(LINE_FUNCTION_URL, {", 'LINE fetch 前退路');
app = swap(app, '  const stateArr = new Uint8Array(16);',
  "  if (!LINE_FUNCTION_URL) { showToast('預覽版不能登入'); return; }   // 隔離預覽：LINE 登入一律關閉\n  const stateArr = new Uint8Array(16);", 'LINE 登入鈕');
app = swap(app, /https:\/\/access\.line\.me\/oauth2\/v2\.1\/authorize\?/, '#iso-no-line?', 'LINE 授權網址');

// ── bible-game-v2.html ──
let html = read('bible-game-v2.html');
html = swap(html, '<meta charset="UTF-8">', `<meta charset="UTF-8">\n<meta http-equiv="Content-Security-Policy" content="${CSP}">`, 'CSP meta');
html = swap(html, /<!-- Google Analytics GA4 -->\n<script async src="https:\/\/www\.googletagmanager\.com[^"]*"><\/script>\n<script>[\s\S]*?<\/script>\n/, `<script>
  // 隔離預覽：不載 GA4。track() 只記到本機記錄器（window.__eventLog，見 isolated/firebase-shim.js），不送任何分析。
  function track(name, params) {
    if (window.__isoTrack) window.__isoTrack(name, params);
    else (window.__isoEarly = window.__isoEarly || []).push([name, params]);
    // 與正式程式相同：登入者另寫事件流——在這裡只會寫進假 Firestore（記憶體），訪客不寫的規則不變
    if (typeof writeEventToFirestore === 'function') writeEventToFirestore(name, params);
  }
</script>
`, '移除 GA4');
html = swap(html, /<link href="https:\/\/fonts\.googleapis\.com[^"]*" rel="stylesheet">\n/, '', 'Google 字型');
html = swap(html, '</head>', `<style id="iso-style">
/* 隔離預覽：Google 字型已拿掉，改用系統字型；頂端橫幅與曠野呼聲提示 */
body, button, input, textarea, select { font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif; }
.iso-banner { background: #3D2B1F; color: #FFFDF8; font-size: calc(13px * var(--fs-k)); font-weight: 700; text-align: center; padding: 8px 12px; line-height: 1.5; }
.iso-note { background: #FFF4D6; color: #3D2B1F; border-radius: 10px; padding: 8px 10px; margin: 6px 0 10px; font-size: calc(13px * var(--fs-k)); }
</style>
</head>`, '系統字型與橫幅樣式（自成一個區塊，插在 </head> 前）');
html = swap(html, /(<body[^>]*>)/, `$1\n<div class="iso-banner" role="status">${BANNER}</div>`, '頂端橫幅');
if (hasArtFirst(html)) console.log('· 美術先行：頁面帶 af1 記號，加上「新／舊」切換鈕（只存在於隔離產物）');
html = addArtToggle(html);
html = swap(html, /(<div class="overlay" id="feedback-overlay" role="dialog" aria-modal="true" aria-label="曠野呼聲" tabindex="-1">\n  <div class="sheet">\n    <div class="sheet-handle"><\/div>\n    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">[\s\S]*?\n    <\/div>\n)/,
  '$1    <p class="iso-note" role="note">預覽版不會真的送出：留言只記在這台手機的測試紀錄裡，團隊收不到。</p>\n', '曠野呼聲提示');
html = swap(html, /<script defer src="https:\/\/www\.gstatic\.com\/firebasejs\/[^"]*firebase-app-compat\.js"><\/script>\n<script defer src="https:\/\/www\.gstatic\.com\/firebasejs\/[^"]*firebase-auth-compat\.js"><\/script>\n<script defer src="https:\/\/www\.gstatic\.com\/firebasejs\/[^"]*firebase-firestore-compat\.js"><\/script>\n/,
  '<script defer src="isolated/firebase-shim.js"></script>   <!-- 隔離預覽：取代三支 Firebase SDK -->\n', 'Firebase SDK → shim');

// 分卷產物不公開（介面卡 A2 第 2.1 節）：隔離預覽改回直接載整包，等於這一包的回退方式；分卷載入只在本機測試站驗（tools/reliability/build.sh）
if (html.includes('content/index.js')) html = swap(html, '<script src="content/index.js" defer></script>\n<script src="content-loader.js" defer></script>', '<script src="content.js" defer></script>', '分卷 → 整包');

// ── index.html（轉址頁）：只加 CSP ──
let index = read('index.html');
index = swap(index, '<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${CSP}">`, 'index CSP');

// ── shim：填模式；public 刪掉假登入整段 ──
let shim = read('isolated/firebase-shim.js');
shim = swap(shim, "'%%ISO_MODE%%'", `'${mode}'`, 'shim 模式');
if (mode === 'public') shim = swap(shim, /\n *\/\/ ISO-TEST-ONLY START\n[\s\S]*?\/\/ ISO-TEST-ONLY END\n/, '\n  // （public 產物：假登入程式已在建置時刪除）\n', '刪假登入');

// ── 模組檔案先檢查（共用化，2026-12-25）：整組都在才帶；一個都沒有＝這個分支沒有該模組，略過；
//    只有一部分＝直接失敗。檢查在寫出任何檔案之前，失敗時不留半套產物、也不清掉上一份。 ──
const moduleFiles = [];
for (const [name, files] of Object.entries(MODULES)) {
  const have = files.filter(f => fs.existsSync(path.join(ROOT, f)));
  if (have.length === 0) { console.log(`· 模組 ${name}：這個分支沒有，略過`); continue; }
  if (have.length !== files.length) { console.error(`✖ 模組 ${name} 檔案不齊：缺 ${files.filter(f => !have.includes(f)).join('、')}`); process.exit(1); }
  moduleFiles.push(...files);
}

// 整包過渡版（A4）頁面仍要載入器，跟著帶；分卷頁在上面已改回直接載整包，不需要
// ── 要原樣複製的檔案：先列清單、逐一檢查，全部沒問題才開始清空與寫出 ──
const copyFiles = [...(html.includes('src="content-loader.js') ? ['content-loader.js'] : []), 'schedule.js', 'content.js', 'core.js', 'shared/feedback-schema.js', ...moduleFiles];
// 圖片：同 deploy.sh（img/ 全部、排除 art/ 與隱藏檔）；連結一律拒絕
(function walk(rel) {
  const dir = path.join(ROOT, rel);
  if (!fs.lstatSync(dir, { throwIfNoEntry: false })) return;
  if (!fs.lstatSync(dir).isDirectory()) refuse('來源資料夾是連結或不是資料夾，不帶進產物：' + rel);
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || (rel === 'img' && e.name === 'art')) continue;
    const r = rel + '/' + e.name;
    if (e.isSymbolicLink()) refuse('來源裡有連結，不帶進產物：' + r);
    if (e.isDirectory()) walk(r); else if (/\.(png|jpe?g|webp|gif|svg)$/i.test(e.name)) copyFiles.push(r);
  }
})('img');
for (const f of copyFiles) src(f);
// 經文小檔不在版本庫裡（授權確認前）：用本機產生的，或由 READER_VERSES_FILE 指定（測試用佔位檔）
const versesFile = moduleFiles.includes('ui/reader/reader.js') ? process.env.READER_VERSES_FILE || path.join(ROOT, 'ui/reader/verses.js') : null;
if (versesFile && !fs.existsSync(versesFile)) refuse('缺 ui/reader/verses.js，請先跑 CUNP1_CACHE=~/bible-work/.cunp1-cache npm run build:reader-verses');

// ── 寫出 ──
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, MARK), '隔離預覽產物：由 scripts/build-isolated-preview.js 產生，下次建置會整個清掉重建。\n');   // 點開頭的檔案不會被部署（firebase.iso.json 的 ignore）
write('app.js', app);
write('app.web.js', require('./web-app.js').webApp(app));   // 頁面載的是這一份
write('bible-game-v2.html', html);
write('index.html', index);
write('isolated/firebase-shim.js', shim);
for (const f of copyFiles) copy(f);
if (versesFile) write('ui/reader/verses.js', fs.readFileSync(versesFile, 'utf8'));

// Firebase Hosting 設定（只有 hosting、沒有 rewrites；同一條 CSP＋no-cache）。放在產物的上一層，public 指向 public 產物。
// 只有建公開版時才寫：單建 test 不產生部署設定，免得設定檔指向一個不是這次建的 public
const cfg = configFor(CSP);
if (mode === 'public') fs.writeFileSync(path.join(path.dirname(OUT), 'firebase.iso.json'), JSON.stringify(cfg, null, 2) + '\n');
console.log(`✔ 隔離產物（${mode}）：${OUT}` + (process.env.ISO_SRC_ROOT ? `（來源：${ROOT}）` : ''));
