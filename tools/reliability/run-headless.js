#!/usr/bin/env node
// 用無畫面 Chrome 跑 harness.html（背景分頁會被放慢，用一般視窗跑可能卡很久）。2026-12-23
// 用法：node tools/reliability/run-headless.js <build.sh 的輸出資料夾> [情境,情境…]
// 每個情境各開一個乾淨的暫存設定檔，最多同時 4 個。結束碼：有失敗＝1。
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const dir = path.resolve(process.argv[2] || '.');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, s) => {
  const f = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(s);
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const live = new Set(); process.on('exit', () => live.forEach(p => p.kill()));   // 中途出錯也要把開過的 Chrome 收掉
async function open(url) {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'relh-'));
  const p = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--window-size=1200,900', url], { stdio: ['ignore', 'ignore', 'pipe'] });
  live.add(p); let err = ''; p.stderr.on('data', d => { err += d; });
  for (let i = 0; i < 600 && !/ws:\/\//.test(err); i++) await sleep(100);
  if (!/ws:\/\//.test(err)) { p.kill(); fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); throw Error('Chrome 60 秒內沒有啟動'); }   // 沒收掉會越積越多，拖慢後面的量測
  const port = err.match(/ws:\/\/127\.0\.0\.1:(\d+)/)[1];
  let page; for (let i = 0; i < 50 && !page; i++) { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page' && t.url.startsWith('http')); if (!page) await sleep(100); }
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
  let id = 0; const wait = new Map(); ws.onmessage = m => { const d = JSON.parse(m.data); if (wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id); } };
  const ev = expr => new Promise(r => { wait.set(++id, d => r(d.result && d.result.result ? d.result.result.value : undefined)); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: expr, awaitPromise: true, returnByValue: true } })); });
  const cmd = (method, params) => new Promise(r => { wait.set(++id, d => r(d.result)); ws.send(JSON.stringify({ id, method, params })); });
  // 存一張手機尺寸的截圖
  const shot = async (file, w = 390, h = 844) => { await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1.5, mobile: true }); await sleep(500); fs.writeFileSync(file, Buffer.from((await cmd('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };
  return { ev, cmd, shot, close: async () => { ws.close(); p.kill(); live.delete(p); await sleep(300); fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); } };
}
module.exports = { open, sleep };
if (require.main === module) (async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}/harness.html`;
  const all = [...fs.readFileSync(path.join(dir, 'harness.html'), 'utf8').matchAll(/^  async (S\w+)\(\)/gm)].map(m => m[1]);
  const names = process.argv[3] ? process.argv[3].split(',') : all;
  let pass = 0, fail = 0, obs = 0; const q = names.slice();
  await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) {
    const n = q.shift(), b = await open(`${base}?only=${n}`).catch(() => open(`${base}?only=${n}`)), t0 = Date.now();
    for (let i = 0; i < 40 && !(await b.ev('Array.isArray(window.__results)')); i++) { if (i === 20) await b.cmd('Page.navigate', { url: `${base}?only=${n}` }); await sleep(500); }   // 分頁偶爾整個沒載入：重開一次
    while (!(await b.ev('window.__done === true')) && Date.now() - t0 < 300000) await sleep(500);
    const rs = JSON.parse(await b.ev('JSON.stringify({ done: window.__done, r: window.__results })')); await b.close();
    if (!rs.done) { fail++; console.log(`✖ ${n}：逾時沒跑完`); }
    for (const r of rs.r || []) { if (r.ok === null) { obs++; console.log(`· 觀察 ${r.scn}｜${r.check}：${String(r.actual).slice(0, 160)}`); } else if (r.ok) pass++; else { fail++; console.log(`✖ ${r.scn}｜${r.check}\n    ${JSON.stringify(r.actual).slice(0, 400)}`); } }
    rs.r = rs.r || []; console.log(`${n}：${rs.r.filter(r => r.ok).length}/${rs.r.filter(r => r.ok !== null).length}（${Math.round((Date.now() - t0) / 1000)} 秒）`);
  } }));
  if (pass + fail === 0) { fail++; console.log('✖ 一項都沒跑到'); }
  console.log(`\n通過 ${pass}、失敗 ${fail}、觀察 ${obs}`); srv.close(); process.exit(fail ? 1 : 0);
})();
