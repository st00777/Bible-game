#!/usr/bin/env node
// 真的 Firebase 網頁套件＋本機模擬器（demo-reltest，連不到正式專案），用無畫面 Chrome 自動驗。2026-12-23
// 前置：模擬器已開（見 README），<資料夾>/new、<資料夾>/old 各是一份 build-emu.sh 的輸出（新版、目前正式版）。
// 用法：node tools/reliability/emulator/run-real-sdk.js <資料夾>
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const { open, sleep } = require('../run-headless.js');
const dir = path.resolve(process.argv[2]);
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const srv = http.createServer((q, s) => { const f = path.join(dir, new URL(q.url, 'http://x').pathname); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(s); });
let proxy; const net = { on() { proxy = spawn('python3', [path.join(__dirname, 'netproxy.py')], { stdio: 'ignore' }); return sleep(900); }, off() { proxy.kill(); return sleep(400); } };
const rules = async f => { const r = await fetch('http://127.0.0.1:8080/emulator/v1/projects/demo-reltest:securityRules', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: fs.readFileSync(path.join(__dirname, f), 'utf8') }] } }) }); if (!r.ok) throw new Error('換規則失敗'); };
const REST = 'http://127.0.0.1:8080/v1/projects/demo-reltest/databases/(default)/documents/users/';
const val = v => v.mapValue ? obj(v.mapValue.fields) : v.arrayValue ? (v.arrayValue.values || []).map(val) : v.integerValue !== undefined ? +v.integerValue : v.doubleValue !== undefined ? v.doubleValue : v.stringValue !== undefined ? v.stringValue : v.booleanValue !== undefined ? v.booleanValue : v.timestampValue || null;
const obj = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, val(v)]));
const get = async p => { const r = await fetch(REST + p, { headers: { Authorization: 'Bearer owner' } }); return r.status === 404 ? null : r.json(); };
// 雲端實況：主文件、章節紀錄、統計、默想文件數
async function cloud(uid) {
  const m = await get(uid), c = await get(`${uid}/chapters?pageSize=300`), st = await get(`${uid}/stats/data`); const main = m ? obj(m.fields) : null; const chs = (c.documents || []).map(d => d.name.split('/').pop()).sort();
  let refl = 0; for (const k of chs) refl += ((await get(`${uid}/chapters/${k}/reflections`)).documents || []).length;
  const s = st ? obj(st.fields) : {};
  return { completed: main ? Object.keys(main.completed || {}).sort() : null, items: main ? (main.items || []).map(i => `${i.chapter}|${i.name}`).sort() : null, xp: main && main.xp, level: main && main.level, name: main && main.name, chs, days: s.totalDays || 0, refl, reads: s.readCount || 0 };
}
const LOCAL = `(()=>({completed:Object.keys(state.completed).sort(),items:state.items.map(i=>i.chapter+'|'+i.name).sort(),xp:state.xp,level:state.level,name:state.name}))()`;
const OLD_GUEST = `localStorage.setItem('login_choice_made','1');localStorage.setItem('tut_done','1');localStorage.setItem('bible_state_owner','guest');localStorage.setItem('bible_state',JSON.stringify({setup:true,name:'早期訪客',gender:'m',level:1,xp:45,streak:1,hat:'',body:'🧔',item:'',bg:'🌿',items:[{emoji:'🧥',name:'先知的斗篷',desc:'x',slot:'body',chapter:'starter'},{emoji:'⚔️',name:'屬靈的寶劍',desc:'x',slot:'hand',chapter:'starter'},{emoji:'🌅',name:'羅馬一章',desc:'x',slot:'bg',chapter:'ROM1'}],completed:{ROM1:'2026-05-20'}}))`;
let pass = 0, fail = 0;
const check = (n, ok, a) => { ok ? pass++ : fail++; console.log(`${ok ? '✔' : '✖'} ${n}${ok ? '' : '\n    ' + JSON.stringify(a).slice(0, 600)}`); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const same = (l, c) => eq([l.completed, l.items, l.xp, l.level, l.name], [c.completed, c.items, c.xp, c.level, c.name]);
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;
  await net.on();
  const phone = async v => { const b = await open(`${base}/${v}/index.html`); await sleep(2500);
    b.go = async (vv = v) => { await b.ev(`location.href='${base}/${vv}/index.html?t='+Date.now()`); await sleep(3500); };
    b.login = async k => { const u = await b.ev(`__emu.login('${k}')`); await sleep(2500); return u; };
    b.do = (ch, t = '') => b.ev(`__emu.complete('${ch}','${t}')`).then(async r => { await sleep(3000); return r; });
    b.L = () => b.ev(LOCAL); b.setup = async n => { await b.ev(`localStorage.setItem('tut_done','1');__emu.setup('${n}')`); await sleep(2500); }; return b; };
  const id = Date.now().toString(36), A = 'a' + id, B = 'b' + id, C = 'c' + id, D = 'd' + id;
  let p, u, c, l;

  console.log('── 1 舊訪客首次登入新帳號'); p = await phone('new'); await p.ev(OLD_GUEST); await p.go(); const g0 = await p.L(); u = await p.login(A); c = await cloud(u);
  check('登入後雲端＝手機，進度與裝備沒變', same(await p.L(), c) && eq(g0.completed, c.completed) && eq(g0.items, c.items) && c.xp === g0.xp, { g0, c });
  await p.do('NUM5', '合成默想'); c = await cloud(u); l = await p.L();
  check('接著完成一章：主文件 2 章、章節紀錄 1、統計 1、默想 1', same(l, c) && eq(c.completed, ['NUM5', 'ROM1']) && eq(c.chs, ['NUM5']) && c.days === 1 && c.refl === 1, { l, c });
  check('沒有程式錯誤', eq(await p.ev('__emuErrors'), []), await p.ev('__emuErrors')); const uA = u, cA = c;

  console.log('── 4 帳號隔離（同一支手機換人）'); await p.ev('__emu.logout()'); await sleep(1500); const uB = await p.login(B); await p.setup('乙'); await p.do('NUM8'); const cB = await cloud(uB);
  check('乙只有自己的章', eq(cB.completed, ['NUM8']) && cB.name === '乙' && eq(cB.chs, ['NUM8']), cB); check('甲的雲端一個字都沒變', eq(await cloud(uA), cA), await cloud(uA));
  await p.ev('__emu.logout()'); await sleep(1500); await p.login(A); check('甲登回來：進度完整', eq((await p.L()).completed, ['NUM5', 'ROM1']) && eq(await cloud(uB), cB), await p.L()); await p.close();
  p = await phone('new'); await p.ev(OLD_GUEST); await p.go(); await p.login(B); check('訪客登入已有進度的乙：乙的雲端沒變、訪客那份收著', eq(await cloud(uB), cB) && eq((await p.L()).completed, ['NUM8']) && await p.ev(`!!JSON.parse(localStorage.bible_state_stash_v1).guest.state.completed.ROM1`), await p.L()); await p.close();

  console.log('── 2 已經卡住的玩家（先用目前正式版卡住，再換新版）'); p = await phone('old'); await p.ev(OLD_GUEST); await p.go(); u = await p.login(C); await p.do('NUM5', '卡住時的默想'); c = await cloud(u);
  check('（前提）正式版確實卡住：雲端沒有主文件，只有章節紀錄', c.completed === null && eq(c.chs, ['NUM5']) && c.days === 1, c); const l0 = await p.L(), c0 = c;
  await p.go('new'); await sleep(1500); c = await cloud(u); l = await p.L();
  check('換新版重開：自動補上，進度與裝備和之前一樣', same(l, c) && eq(l0.completed, c.completed) && eq(l0.items, c.items) && l0.xp === c.xp, { l0, c });
  check('章節紀錄、統計、默想沒有重複計算', eq([c.chs, c.days, c.refl], [c0.chs, c0.days, c0.refl]), { c0, c });

  console.log('── 5 斷網、恢復補送'); await net.off(); const r = await p.do('NUM6', '斷網默想'); check('斷網照樣完成、進度在手機', /^reward/.test(r) && (await p.L()).completed.includes('NUM6'), r);
  await p.go('new'); await sleep(9000); check('斷網中重開：進度還在，雲端沒有變少', (await p.L()).completed.length === 3 && eq((await cloud(u)).completed, ['NUM5', 'ROM1']), await p.L());
  await net.on(); await p.ev('__emu.online()'); for (let i = 0; i < 30; i++) { c = await cloud(u); if (c.completed.length === 3 && c.chs.length === 2 && c.refl === 2) break; await sleep(1500); }
  check('恢復後補齊：主文件 3 章、紀錄 2、統計 2、默想 2，裝備一致', same(await p.L(), c) && c.completed.length === 3 && c.chs.length === 2 && c.days === 2 && c.refl === 2, { l: await p.L(), c }); await p.close();

  console.log('── 3 訪客重置後再登入'); p = await phone('new'); await p.ev(`localStorage.setItem('login_choice_made','1');localStorage.setItem('tut_done','1');chooseGuestMode()`); await p.setup('訪客'); await p.do('NUM4'); await p.ev(`document.querySelectorAll('.overlay.show').forEach(o=>o.classList.remove('show'));void doReset('progress')`); await sleep(500);
  check('訪客重置有效', eq((await p.L()).completed, []), await p.L()); await p.do('NUM5'); u = await p.login(D); await p.do('NUM6'); c = await cloud(u); check('登入後存得上，之後的章也存得到', same(await p.L(), c) && eq(c.completed, ['NUM5', 'NUM6']), { l: await p.L(), c });

  console.log('── 5 雲端拒絕寫入、解除後補送'); await rules('rules-deny.txt'); const r2 = await p.do('NUM12', '被拒默想'); check('被拒時照樣完成，進度留在手機、雲端不殘缺', /^reward/.test(r2) && (await p.L()).completed.length === 3 && eq(await cloud(u), c), await cloud(u));
  await rules('../../../firestore.rules'); await p.go(); for (let i = 0; i < 20; i++) { c = await cloud(u); if (c.completed.length === 3 && c.chs.includes('NUM12') && c.refl === 1) break; await sleep(1500); }
  check('解除後重開補齊：主文件 3 章、紀錄 2、統計 2、默想 1', same(await p.L(), c) && c.completed.length === 3 && c.chs.length === 2 && c.days === 2 && c.refl === 1, { l: await p.L(), c });

  console.log('── 7 雲端不得被清空'); await p.ev(`document.querySelectorAll('.overlay.show').forEach(o=>o.classList.remove('show'));void doReset('progress')`); await sleep(2500); const cD = await cloud(u);
  check('登入玩家按重置：出現說明、雲端與手機都沒變', eq(cD, c) && await p.ev(`document.getElementById('cp-title').textContent.includes('不能只重置')`), cD); await p.ev(`document.getElementById('cp-cancel').click()`);
  const q = await phone('new'); await q.login(D); await p.do('NUM7'); await q.ev(`state.xp+=1;saveState()`); await sleep(4000); c = await cloud(u); check('另一支手機拿舊資料存檔：剛完成的章與裝備都還在', eq(c.completed, ['NUM12', 'NUM5', 'NUM6', 'NUM7']) && c.items.some(i => i.startsWith('NUM7|')), c);
  await Promise.all([p.do('NUM10'), q.do('NUM11')]); await sleep(2000); c = await cloud(u); check('兩支手機同時完成不同章：兩章與裝備都在，統計正確', c.completed.length === 6 && ['NUM10', 'NUM11'].every(k => c.items.some(i => i.startsWith(k + '|'))) && c.days === 5, c);
  await q.ev(`state.completed={};state.items=[];delete state.rewardClaimed;flushToFirestore()`); await sleep(3000); check('手機資料突然變空再存檔：雲端不變，手機補回來', eq((await cloud(u)).completed, c.completed) && (await q.L()).completed.length === 6, await cloud(u)); await q.close(); await p.close();

  console.log('── 7 舊版重置過的玩家更新後'); p = await phone('old'); u = await p.login('e' + id); await p.setup('戊'); await p.do('NUM4'); await p.do('NUM5'); const e0 = await cloud(u); await p.ev(`document.querySelectorAll('.overlay.show').forEach(o=>o.classList.remove('show'));void doReset('progress')`); await sleep(2500); await p.do('NUM9'); await p.go('new'); await sleep(1500); c = await cloud(u);
  check('雲端沒被清空，重置後完成的章也在', eq(c.completed, ['NUM4', 'NUM5', 'NUM9']) && e0.items.every(i => c.items.includes(i)) && c.items.some(i => i.startsWith('NUM9|')) && c.days === 3, { e0, c }); await p.close();
  console.log(`\n通過 ${pass}、失敗 ${fail}`); proxy.kill(); srv.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); if (proxy) proxy.kill(); process.exit(2); });
