// 實驗站審查用的瀏覽器工具（2026-12-23）：站根是整個實驗站 repo，能進到 sandbox 內框，用真的觸控點。
// 和 reliability/run-headless.js 的差別：那支只看外頁；叩叩第三版的遊戲在不同來源的內框裡，要另外接上內框的工作階段。
'use strict';
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), zlib = require('zlib');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// opt.mutate(路徑, 內容)：改壞對照用；opt.rate＝每秒位元組（壓縮後）、opt.latency＝每個請求先等；opt.block(路徑)：回 404
async function serve(root, opt = {}) {
  root = path.resolve(root); const log = []; let pipe = Promise.resolve();
  const srv = http.createServer(async (q, s) => {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (p === '/blank.html') { s.writeHead(200, { 'Content-Type': 'text/html' }); return s.end('<p>'); }
    let f = path.join(root, p); if (p.endsWith('/')) f = path.join(f, 'index.html');
    if (!f.startsWith(root + path.sep) || (opt.block && opt.block(p)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { log.push([p, 404]); s.writeHead(404); return s.end(); }
    const ext = path.extname(f), text = /html|js|css|svg|json/.test(ext); let body = fs.readFileSync(f);
    if (opt.mutate && text) body = Buffer.from(opt.mutate(p, body.toString('utf8')));
    if (text) body = zlib.gzipSync(body);
    log.push([p, 200, body.length]);
    s.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*', ...(text && { 'Content-Encoding': 'gzip' }) });
    const extra = opt.delay ? opt.delay(p) : 0; if (extra) await sleep(extra);
    if (!opt.rate) return s.end(body);
    await sleep(opt.latency || 150);
    for (let i = 0; i < body.length; i += 4096) { const c = body.subarray(i, i + 4096); await (pipe = pipe.then(() => sleep(c.length / opt.rate * 1000))); if (s.destroyed) return; s.write(c); }
    s.end();
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  return { base: `http://127.0.0.1:${srv.address().port}`, log, close: () => { srv.closeAllConnections?.(); srv.close(); } };
}

async function launch() {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'labh-'));
  const p = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let err = ''; p.stderr.on('data', d => { err += d; });
  for (let i = 0; i < 300 && !/ws:\/\//.test(err); i++) await sleep(100);
  if (!/ws:\/\//.test(err)) { p.kill(); fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); throw Error('Chrome 30 秒內沒有啟動'); } // 沒收掉的話會越積越多，拖慢後面的量測
  const ws = new WebSocket(err.match(/ws:\/\/\S+/)[0]); await new Promise(r => { ws.onopen = r; });
  let id = 0; const wait = new Map(), sessions = [], errors = [];
  const raw = (method, params = {}, sessionId) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params, ...(sessionId && { sessionId }) })); });
  ws.onmessage = async m => {
    const d = JSON.parse(m.data);
    if (d.id) { wait.get(d.id)?.(d.result || { error: d.error }); wait.delete(d.id); return; }
    if (d.method === 'Target.attachedToTarget') {
      const t = d.params.targetInfo, sid = d.params.sessionId; sessions.push({ sid, type: t.type, target: t.targetId });
      raw('Runtime.enable', {}, sid); raw('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true }, sid);
    }
    if (d.method === 'Target.detachedFromTarget') { const i = sessions.findIndex(x => x.sid === d.params.sessionId); if (i >= 0) sessions.splice(i, 1); }
    if (d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).split('\n')[0]);
  };
  const page = async (url, o = {}) => {
    const { targetId } = await raw('Target.createTarget', { url: 'about:blank' }), { sessionId: top } = await raw('Target.attachToTarget', { targetId, flatten: true });
    await raw('Page.enable', {}, top); await raw('Runtime.enable', {}, top);
    await raw('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true }, top);
    // 像素倍率固定 1：設成 2 時，不同來源的內框會被算成一半寬（12/23 實測 195），版面判斷會全錯
    const size = (w, h, t) => raw('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true, screenOrientation: w > h ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 }, ...t }, top);
    await size(o.w || 390, o.h || 844); await raw('Emulation.setTouchEmulationEnabled', { enabled: true }, top);
    if (o.reduce !== false) await raw('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, top);
    if (o.cpu) await raw('Emulation.setCPUThrottlingRate', { rate: o.cpu }, top);
    if (o.init) await raw('Page.addScriptToEvaluateOnNewDocument', { source: o.init }, top);
    const evIn = async (sid, x) => { const r = await raw('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }, sid); if (r?.exceptionDetails) throw Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text).split('\n')[0]); return r?.result?.value; };
    const child = () => sessions.find(x => x.type === 'iframe')?.sid;
    const outer = x => evIn(top, x), inner = x => { const c = child(); if (!c) throw Error('內框還沒接上'); return evIn(c, x); };
    await raw('Page.navigate', { url }, top);
    const until = async (fn, ms = 15000) => { const t = Date.now(); for (;;) { try { if (await fn()) return true; } catch {} if (Date.now() - t > ms) return false; await sleep(40); } };
    const touch = async (x, y) => { await raw('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }, top); await raw('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }, top); };
    return { outer, inner, until, touch, size, key: async (key, code = key, mod = 0) => { for (const type of ['keyDown', 'keyUp']) await raw('Input.dispatchKeyEvent', { type, key, code, modifiers: mod, windowsVirtualKeyCode: { Tab: 9, Escape: 27, Enter: 13 }[key] || 0 }, top); },
      shot: async file => fs.writeFileSync(file, Buffer.from((await raw('Page.captureScreenshot', { format: 'png' }, top)).data, 'base64')),
      reload: () => raw('Page.reload', {}, top), nav: u => raw('Page.navigate', { url: u }, top), close: async () => { await raw('Target.closeTarget', { targetId }); await sleep(60); } };
  };
  return { page, errors, sessions, close: async () => { ws.close(); p.kill(); await sleep(300); fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); } };
}
module.exports = { serve, launch, sleep };
