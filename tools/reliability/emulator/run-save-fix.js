#!/usr/bin/env node
// 存檔修復版（2026-12-27）：真的 Firebase 網頁套件＋本機模擬器。驗計畫第 5 節第 1、4、5、6、9 條，以及兩邊都失敗、逾時後晚成功。
// 前置同 run-real-sdk.js：模擬器已開、<資料夾>/new 是 build-emu.sh 的輸出。用法：node tools/reliability/emulator/run-save-fix.js <資料夾>
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const { open, sleep } = require('../run-headless.js');
const dir = path.resolve(process.argv[2]), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const srv = http.createServer((q, s) => { const f = path.join(dir, new URL(q.url, 'http://x').pathname); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(s); });
let proxy; const net = { on(delay) { proxy = spawn('python3', [path.join(__dirname, 'netproxy.py')], { stdio: 'ignore', env: { ...process.env, ...(delay ? { DELAY: String(delay) } : {}) } }); return sleep(900); }, off() { proxy.kill(); return sleep(400); } };
const rules = async f => { const r = await fetch('http://127.0.0.1:8080/emulator/v1/projects/demo-reltest:securityRules', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: fs.readFileSync(path.join(__dirname, f), 'utf8') }] } }) }); if (!r.ok) throw new Error('換規則失敗'); };
const get = async p => { const r = await fetch('http://127.0.0.1:8080/v1/projects/demo-reltest/databases/(default)/documents/users/' + p, { headers: { Authorization: 'Bearer owner' } }); return r.status === 404 ? null : r.json(); };
const str = (d, k) => d && d.fields && d.fields[k] && (d.fields[k].stringValue ?? d.fields[k].integerValue);
const refls = async (u, k) => ((await get(`${u}/chapters/${k}/reflections`)).documents || []).map(d => str(d, 'reflectionText'));
const chap = async (u, k) => str(await get(`${u}/chapters/${k}`), 'reflectionText');
const count = async u => { const m = await get(u), c = await get(`${u}/chapters?pageSize=300`), s = await get(`${u}/stats/data`); return [Object.keys(m?.fields?.completed?.mapValue?.fields || {}).length, (c.documents || []).length, +(str(s, 'totalDays') || 0), +(str(s, 'reflectionCount') || 0)].join('/'); };
let pass = 0, fail = 0;
const check = (n, ok, a) => { ok ? pass++ : fail++; console.log(`${ok ? '✔' : '✖'} ${n}${ok ? '' : '\n    ' + JSON.stringify(a).slice(0, 500)}`); };
const FULL = on => on ? `Storage.prototype.__s=Storage.prototype.__s||Storage.prototype.setItem;Storage.prototype.setItem=function(k){if(!String(k).startsWith('firebase'))throw new Error('quota');return Storage.prototype.__s.apply(this,arguments)};0` : `Storage.prototype.setItem=Storage.prototype.__s;0`;
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/new/index.html`; await rules('../../../firestore.rules'); await net.on();
  const phone = async (who, name) => { const b = await open(base); const ready = async x => { for (let i = 0; i < 150; i++) { if (await b.ev(`(()=>{try{return !!(${x})}catch(e){return false}})()`)) return; await sleep(200); } throw Error('頁面沒準備好：' + x); };
    await ready(`db&&typeof finalizeCompletion==='function'&&typeof SCHEDULE==='object'&&document.readyState==='complete'`); await sleep(800); b.uid = await b.ev(`__emu.login('${who}')`); await ready('currentUser&&!document.getElementById("login-busy")'); await sleep(1500); if (name) { await b.ev(`localStorage.setItem('tut_done','1');__emu.setup('${name}')`); await sleep(2500); }
    b.until = async (x, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await b.ev(`(()=>{try{return !!(${x})}catch(e){return false}})()`)) return true; await sleep(200); } return false; };
    b.btn = `[...document.querySelectorAll('#ai-resp .green-btn')].find(x=>x.textContent.includes('完成靈修'))`; b.on = `document.getElementById('reward-overlay').classList.contains('show')`;
    b.type = t => b.ev(`(()=>{const e=document.getElementById('refl-text');e.value='${t}';e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
    b.submit = async (ch, t) => { await b.ev(`document.querySelectorAll('.overlay.show').forEach(o=>o.classList.remove('show'));selectChapter('${ch}');sessionChoice='A';choiceConfirmed=true;0`); await b.type(t); await b.ev('void completeDevotional()'); return b.until(b.btn, 25000); };
    b.claim = async () => { await b.ev(`${b.btn}.click()`); return b.until(b.on, 20000); }; b.line = () => b.ev(`document.getElementById('save-state').dataset.s`);
    b.cloudIs = async (want, ms = 60000) => { const t = Date.now(); let c; while (Date.now() - t < ms) { c = await count(b.uid); if (c === want) return c; await sleep(1000); } return c; }; return b; };
  const id = Date.now().toString(36);
  let p = await phone('s' + id, '甲'), c;
  console.log('── 改字後領取'); await p.submit('NUM4', '第一版'); await p.type('第二版'); await p.claim(); c = await p.cloudIs('1/1/1/1');
  check('兩篇都在、日記是最後一版、統計一次', c === '1/1/1/1' && (await refls(p.uid, 'NUM4')).join() === '第一版,第二版' && await chap(p.uid, 'NUM4') === '第二版', [c, await refls(p.uid, 'NUM4')]);
  check('畫面最後寫已存好', await p.until(`document.getElementById('save-state').dataset.s==='saved'`), await p.line());
  console.log('── 改字後雲端拒寫、關掉重開'); await p.submit('NUM5', '甲一'); await rules('rules-deny.txt'); await p.type('甲二'); await p.claim(); await sleep(2500); check('不說已存好', (await p.line()) === 'phone', await p.line());
  await p.ev(`location.reload()`); await sleep(1000); await p.until(`currentUser&&state.setup`, 30000); await sleep(1500); await rules('../../../firestore.rules'); c = await p.cloudIs('2/2/2/2', 75000); check('不靠恢復連線事件，自動補上新版', c === '2/2/2/2' && await chap(p.uid, 'NUM5') === '甲二' && (await refls(p.uid, 'NUM5')).length === 2, [c, await chap(p.uid, 'NUM5')]);
  console.log('── 手機存不進、雲端正常，連點'); await p.submit('NUM6', '乙一'); await p.ev(FULL(true)); await p.type('乙二'); await p.ev(`for(let i=0;i<5;i++){${p.btn}.click();finalizeCompletion()}0`); await p.until(p.on); c = await p.cloudIs('3/3/3/3');
  check('只完成一次、日記是新版', c === '3/3/3/3' && await chap(p.uid, 'NUM6') === '乙二' && await p.ev(`state.items.filter(i=>i.chapter==='NUM6').length`) === 2, c);
  console.log('── 手機與雲端都失敗，之後雲端恢復'); await p.ev(`closeReward();0`); await rules('rules-deny.txt'); await p.ev(`__emu.complete('NUM7','')`); await sleep(2500);
  check('照常領獎、持續說還沒存好', (await p.line()) === 'unsaved', await p.line()); await p.ev('closeReward();0'); await sleep(300); check('首頁也看得到', await p.ev(`!document.getElementById('save-bar').hidden`), '');
  await rules('../../../firestore.rules'); c = await p.cloudIs('4/4/4/3', 75000); check('自動補齊且只算一次，最後說已存好', c === '4/4/4/3' && await p.until(`document.getElementById('save-state').dataset.s==='saved'`, 40000), [c, await p.line()]);
  console.log('── 斷網（真的斷）、手機存不進'); await p.ev(`document.querySelectorAll('.overlay.show').forEach(o=>o.classList.remove('show'));0`); await net.off(); await p.ev(`__emu.complete('NUM8','')`); await sleep(12000); check('逾時當下不說已存好', (await p.line()) === 'unsaved', await p.line());
  await net.on(); c = await p.cloudIs('5/5/5/3', 120000); check('網路回來自動補齊、統計不重複', c === '5/5/5/3', c); const errs = (await p.ev('__emuErrors')).filter(e => !/quota @index/.test(e)); check('沒有程式錯誤', !errs.length, errs);   // 關掉領獎 0.6 秒後的個人資料提示會寫「今天問過了」，手機寫不進時丟錯：既有行為、不影響存檔，另列小修 await p.close();
  console.log('── 兩支手機離線各寫一篇'); p = await phone('t' + id, '丁'); const q = await phone('t' + id); await net.off(); await Promise.all([p.ev(`__emu.complete('NUM4','手機一')`), q.ev(`__emu.complete('NUM4','手機二')`)]); await sleep(9000); await net.on(); await sleep(20000); c = await p.cloudIs('1/1/1/1', 90000); await sleep(15000);
  const two = (await refls(p.uid, 'NUM4')).sort().join(); check('兩篇都在、日記留一篇、統計一次', c === '1/1/1/1' && two === '手機一,手機二' && /^手機[一二]$/.test(await chap(p.uid, 'NUM4')) && await count(p.uid) === '1/1/1/1', [c, two]);
  check('兩支都沒有再留待送', await p.ev('__emu.pend().ch+__emu.pend().refl') === 0 && await q.ev('__emu.pend().ch+__emu.pend().refl') === 0, [await p.ev('__emu.pend()'), await q.ev('__emu.pend()')]); await p.close(); await q.close();
  console.log(`\n通過 ${pass}、失敗 ${fail}`); proxy.kill(); srv.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); if (proxy) proxy.kill(); process.exit(2); });
