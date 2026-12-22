#!/usr/bin/env node
// 實驗站新版體驗 × 正式契約：用無畫面 Chrome 打開叩叩的版本，逐條核對資料對照第 11 節與整合契約（第七階段，2026-12-23）。
// 用法：node tools/phase7/check-lab.js <實驗站版本資料夾> [--json 輸出檔]
// 只讀對方的檔案、只在記憶體裡放合成玩家；不連正式站。結束碼：有不符＝1，探針跑不動＝2。
// 探針直接叫用對方的內部函式；第七階段若改了函式名稱，該條會列「探針要改寫」，不會當成通過。
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const { open, sleep } = require('../reliability/run-headless.js');
const dir = path.resolve(process.argv[2] || '.'), jsonOut = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, s) => {
  const f = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(dir + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(s);
});
// 每條：id、對應規則、網址參數、在頁面裡跑的程式（回傳 [通過?, 實際看到的]）
const P = [
  ['L01', '資料對照 11-1／K28、K39：穿戴存圖示（稱號存名稱），不存識別碼', 'day=30', `const i=s.items.find(x=>x.slot==='hat');wear(i);const v=s.equip.hat;return [v===i.emoji,v]`],
  ['L02', '資料對照 11-3／K38：卸下＝寫回沒穿時的值，不刪欄位', 'day=30', `const n=s.items.findIndex(x=>x.slot==='hat');wear(s.items[n]);pref().slot='hat';act('outfit');act('dress:none');return ['hat' in s.equip,'hat 欄位'+('hat' in s.equip?'還在':'被刪掉')]`],
  ['L03', '資料對照 11-4：初始裝備只入袋不穿上，經驗值從 10', 'day=first', `const w=worn().filter(i=>i.chapter==='starter').map(i=>i.name);return [!w.length&&s.xp===10,'穿著 '+(w.join('、')||'無')+'，經驗值 '+s.xp]`],
  ['L04', '資料對照 11-5：旅程順序＝完成日＋排程，不靠鍵順序', 'day=first', `s.completed={NUM1:'2026-12-10',NUM6:'2026-12-14',NUM5:'2026-12-13'};const a=completed().join(),b=byDate().join();return [a==='NUM6,NUM5,NUM1','新到舊的清單 '+a+'；回顧用 '+b]`],
  ['L05', '資料對照 11-6：已得的退役成就仍看得到', 'day=30', `s.earned.push('first_share');act('awards');return [modal.textContent.includes('分享祝福'),modal.textContent.includes('分享祝福')?'有':'成就頁沒有「分享祝福」']`],
  ['L06', '資料對照 11-7：查無來源的舊裝備，不顯示背包裡的舊說明', 'day=30', `s.items.push({emoji:'🪞',name:'誠實的鏡子',desc:'【舊存檔的說明】',slot:'hat',chapter:'ROM2'});act('item:'+(s.items.length-1));const t=modal.textContent.includes('【舊存檔的說明】');return [!t,t?'照樣顯示舊說明':'沒有顯示']`],
  ['L07', '資料對照 11-8：有完成日、沒有章節紀錄時，手記不出錯', 'day=first&as=member', `const read=async()=>{act('note:NUM19');await new Promise(r=>setTimeout(r,1500));const t=modal.textContent;return !/無法載入|正翻到/.test(t)&&t.includes('2026-12-31')};s.completed.NUM19='2026-12-31';s.records.NUM19={};const ctl=await read();closeSheet();delete s.records.NUM19;const r=await read();if(!ctl)throw Error('對照組也打不開');return [r,'有紀錄：打得開；沒有紀錄：'+(r?'打得開':'顯示「目前無法載入」')]`],
  ['L08', '資料對照 11-9／K24：手記不顯示心情、不提供「再寫一則」', 'day=30', `const k=Object.keys(s.records)[0];s.records[k].mood='平靜';await loadContent(k);const h=journal(k);const a=h.includes('當時的心情'),b=h.includes('再寫一則');return [!a&&!b,(a?'顯示心情 ':'')+(b?'有再寫一則':'')]`],
  ['L09', '資料對照 11-10：暱稱上限 12 字', 'day=first', `act('profile');const m=$('#name').maxLength;return [m===12,m+' 字']`],
  ['L10', '資料對照 11-11：閱讀次數在完成時才加，不是按下就加', 'day=first', `const b=s.stats.readCount;mark('NUM20');return [s.stats.readCount===b,'按下後 '+b+' → '+s.stats.readCount]`],
  ['L11', '資料對照 11-12：「歡迎回來」由最近完成日推導，不靠模擬情境代號', 'day=return', `const a=welcome(false);s.id='x';const b=welcome(false);return [a===b,'拿掉情境代號後：'+b]`],
  ['L12', '資料對照 11-13／K43：視窗用正式圖層，不用原生 showModal（會蓋住登入擋板與求助表單）', 'day=30', `act('gear');const n=document.querySelectorAll('dialog:modal').length;return [n===0,'原生視窗 '+n+' 個']`],
  ['L13', '資料對照 11-14／K30：第一天領獎後就能試穿', 'day=first', `complete('NUM20');act('wear:'+s.items.findIndex(i=>i.chapter==='NUM20'));const ok=worn().some(i=>i.chapter==='NUM20');return [ok,ok?'可以':'被三天門檻擋下']`],
  ['L14', '契約 6.3 C：表單標題「曠野呼聲・求助與回饋」並寫明不是即時服務', 'day=30', `act('voice');const t=voiceBox.textContent;return [/曠野呼聲\\s*[・·]\\s*求助與回饋/.test(t)&&/不是即時/.test(t),(/求助與回饋/.test(t)?'標題有':'標題沒有')+'；'+(/不是即時/.test(t)?'有說明':'沒寫「不是即時服務」')]`],
  ['L15', 'K30：解鎖成就的畫面有經文與出處', 'day=30', `celebrate(allAwards().slice(0,1));const t=$('.ceremony').textContent;return [/雅各書/.test(t),t.replace(/\\s+/g,' ').slice(0,50)]`],
  ['L16', '觀察（正式版也一樣，待辦第 1 項）：當天沒有排程時，畫面會不會把別天的章寫成「今日」', 'day=30', `s.date='2027-01-16';chosen='';home();const t=root.textContent.replace(/\\s+/g,' ');return [!/今日靈修/.test(t),t.slice(0,70)]`],
  ['L17', '契約 4.4／K40：不碰手機儲存', 'day=30', `let n=0;try{n=localStorage.length+sessionStorage.length}catch{}return [n===0,n+' 個鍵']`],
  ['L18', '資料對照 8.2：同圖不同件列出所有來源', 'day=30', `s.items.push({emoji:'👑',name:'甲冠',slot:'hat',chapter:'ACT26',desc:''},{emoji:'👑',name:'乙冠',slot:'hat',chapter:'ROM11',desc:''});wear(s.items.at(-1));act('traveler');const t=modal.textContent;return [t.includes('甲冠')&&t.includes('乙冠'),'身上顯示：'+(t.match(/[甲乙]冠/g)||[]).join('、')]`],
];
// 首頁版面：390×844、最大字級
const AUDIT = `(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const all=[...document.querySelectorAll('button,a,[onclick],[role=button]')].filter(vis);
const small=all.filter(e=>{const r=e.getBoundingClientRect();return r.width<44||r.height<44}).map(e=>(e.textContent.trim()||e.getAttribute('aria-label')||e.id).slice(0,14)+' '+Math.round(e.getBoundingClientRect().width)+'×'+Math.round(e.getBoundingClientRect().height));
const tiny=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<14).length;
return JSON.stringify({buttons:all.length,small,tiny,overflow:document.documentElement.scrollWidth-innerWidth,noAlt:[...document.images].filter(i=>!i.hasAttribute('alt')).length})})()`;
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const page = fs.existsSync(path.join(dir, 'preview.html')) ? 'preview.html' : 'index.html', base = `http://127.0.0.1:${srv.address().port}/${page}?`;
  const out = [], OBS = new Set(['L16']);
  for (const [id, rule, q, code] of P) {
    const b = await open(base + q); let r;
    for (let n = 0; n < 40 && !(await b.ev(`typeof s==='object'&&!!document.querySelector('#app .base')`)); n++) await sleep(150);
    try { r = JSON.parse(await b.ev(`(async()=>{try{const r=await(async()=>{${code}})();return JSON.stringify({ok:!!r[0],got:String(r[1])})}catch(e){return JSON.stringify({err:String(e)})}})()`)); } catch (e) { r = { err: '沒有回應' }; }
    await b.close(); if (OBS.has(id) && !r.err) r = { ok: null, got: (r.ok ? '不會。' : '會。') + r.got }; out.push({ id, rule, ...r });
    console.log(`${r.err ? '？' : r.ok === null ? '·' : r.ok ? '✔' : '✖'} ${id} ${rule}\n     ${r.err ? '探針要改寫：' + r.err : r.got}`);
  }
  const b = await open(base + 'day=30&size=lg&as=member'); await b.shot(path.join(require('os').tmpdir(), 'lab-home.png')); const audit = JSON.parse(await b.ev(AUDIT)); await b.close();
  console.log('首頁版面（390×844、大字）', JSON.stringify(audit));
  const n = k => out.filter(k).length, sum = { pass: n(r => r.ok), fail: n(r => r.ok === false), broken: n(r => r.err), obs: n(r => r.ok === null) };
  console.log(`\n符合 ${sum.pass}、不符 ${sum.fail}、觀察 ${sum.obs}、探針要改寫 ${sum.broken}`);
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ version: path.basename(dir), sum, results: out, audit }, null, 2) + '\n');
  srv.close(); process.exit(sum.broken ? 2 : sum.fail ? 1 : 0);
})();
module.exports = { AUDIT };
