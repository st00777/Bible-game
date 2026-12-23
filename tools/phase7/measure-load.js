#!/usr/bin/env node
// 弱網載入量測：正式版隔離建置 vs 實驗站版本（第七階段，2026-12-23）。
// 用法：node tools/phase7/measure-load.js 名稱=資料夾:頁面[?參數]:「可以開始讀」的判斷式 …（可多組，輪流各跑 5 次）
// 條件：gzip（GitHub Pages 也會壓）、下載 1.6 Mbps、往返 150 毫秒、處理器放慢 4 倍、無快取、390×844。桌機模擬，不等於真機。
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), zlib = require('zlib');
const { open, sleep } = require('../reliability/run-headless.js');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const sets = process.argv.slice(2).map(a => { const [, name, dir, page, ready] = a.match(/^([^=]+)=([^:]+):([^:]+):(.+)$/); return { name, dir: path.resolve(dir), page, ready, ms: [], kb: [], files: 0, late: 0 }; });
let cur, sent = 0, files = 0;
// 限速在伺服器做：全頁共用一條 200 KB/s 的管子（壓縮後的實際傳輸量），每個請求先等 150 毫秒。
// 不用 Chrome 內建限速：12/23 實測它照解壓後的大小算，會把有壓縮的檔案灌水約三倍。
const RATE = 1.6e6 / 8, CHUNK = 8192; let pipe = Promise.resolve();
const trickle = async (s, body) => { await sleep(150); for (let i = 0; i < body.length; i += CHUNK) { const c = body.subarray(i, i + CHUNK); await (pipe = pipe.then(() => sleep(c.length / RATE * 1000))); s.write(c); } s.end(); };
const srv = http.createServer((q, s) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p === '/blank.html') { s.writeHead(200, { 'Content-Type': 'text/html' }); return s.end('<p>'); }
  const f = path.join(cur.dir, p);
  if (!f.startsWith(cur.dir + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  const ext = path.extname(f), zip = /html|js|css|svg/.test(ext), body = zip ? zlib.gzipSync(fs.readFileSync(f)) : fs.readFileSync(f);
  sent += body.length; files++;
  s.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store', ...(zip && { 'Content-Encoding': 'gzip' }) }); trickle(s, body);
});
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/`;
  for (let n = 0; n < 5; n++) for (const x of sets) {
    cur = x; const b = await open(base + 'blank.html');
    await b.cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await b.cmd('Network.enable', {}); await b.cmd('Emulation.setCPUThrottlingRate', { rate: 4 });
    // 空白頁還沒載完就寫存檔會寫不進去（12/23 發生過一次，被當成遊戲卡住）→ 寫完要確認
    for (let k = 0; x.page.includes('guest') && k < 40 && !(await b.ev(`!!localStorage.getItem('bible_state')`)); k++) await b.ev(`localStorage.setItem('login_choice_made','1');localStorage.setItem('tut_done','1');localStorage.setItem('last_seen_version','x');localStorage.setItem('bible_state_owner','guest');localStorage.setItem('bible_state',${JSON.stringify(JSON.stringify({ setup: true, name: '合成', gender: 'n', level: 1, xp: 10, streak: 0, hat: '', body: '🧑', item: '', bg: '🌿', title: '', items: [], completed: {}, rewardClaimed: {}, rewardClaimedMigrated: true }))})`);
    sent = files = 0; const t0 = Date.now(); await b.cmd('Page.navigate', { url: base + x.page });
    while (Date.now() - t0 < 60000 && (await b.ev(`(()=>{try{return !!(${x.ready})}catch{return false}})()`)) !== true) await sleep(50);
    const took = Date.now() - t0;
    if (took >= 60000) console.log('  逾時時的畫面：', await b.ev(`JSON.stringify({存檔:!!localStorage.getItem('bible_state'),歡迎頁:getComputedStyle(document.getElementById('welcome-screen')||document.body).display,主畫面:document.getElementById('main-app')?.style.display,經文:document.querySelector('#verse-text')?.textContent.slice(0,8)})`)); if (took >= 60000) x.late++; else x.ms.push(took); await sleep(2500); x.kb.push(Math.round(sent / 1024)); x.files = files; await b.close();
  }
  for (const x of sets) { if (x.late) console.log(`✖ ${x.name}｜${x.late} 次 60 秒內沒有變成可讀，不列入統計`); if (!x.ms.length) continue; const m = x.ms.slice().sort((a, b) => a - b); console.log(`${x.name}｜可以開始讀：中位數 ${m[m.length >> 1]} 毫秒（${m[0]}–${m[m.length - 1]}，${m.length} 次）｜首次下載${[...new Set(x.kb)].join('／')} KB、${x.files} 個檔`); }
  srv.close(); process.exit(sets.some(x => x.late) ? 1 : 0);
})();
