#!/usr/bin/env node
// 實驗站新版體驗 × 正式契約：用無畫面 Chrome 打開叩叩的版本，逐條核對資料對照第 11 節與整合契約（第七階段，2026-12-23）。
// ⚠️ 只適用遊戲直接在頁面上的版本（第六階段）。七日同行第三版起放在隔離內框裡，請用 check-lab-frame.js。
// 用法：node tools/phase7/check-lab.js <實驗站版本資料夾> [--json 輸出檔]
// 只讀對方的檔案、只在記憶體裡放合成玩家；不連正式站。結束碼：有不符＝1，探針跑不動＝2。
// 探針直接叫用對方的內部函式；第七階段若改了函式名稱，該條會列「探針要改寫」，不會當成通過。
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const { open, sleep } = require('../reliability/run-headless.js');
const dir = path.resolve(process.argv[2] || '.'), jsonOut = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, s) => {
  if (q.url === '/blank.html') { s.writeHead(200, { 'Content-Type': 'text/html' }); return s.end('<p>'); }
  const f = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(dir + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(s);
});
// 每條：id、對應規則、網址參數、在頁面裡跑的程式（回傳 [通過?, 實際看到的]）。throw＝前提不成立，列「探針要改寫」，不算通過也不算不符。
// off()＝用正式五個欄位讀穿戴；OBS＝只記錄、不判（正式版也一樣，或整合時沿用正式畫面即可）
const HELP = `const off=()=>({hat:s.hat,body:s.body,item:s.item,bg:s.bg,title:s.title});const need=(c,t)=>{if(!c)throw Error('前提不成立：'+t)};const text=()=>modal.textContent.replace(/\\s+/g,' ');const has=t=>text().includes(t);const wearNow=i=>{wear(i);return i};`;
const OBS = new Set(['L15', 'L16']);
const P = [
  ['L01', '資料對照 11-1、11-2／K28、K39：穿戴寫進正式欄位（手持是 item），存圖示；稱號存名稱', 'day=100', `const g=k=>s.items.find(x=>x.slot===k);need(g('hat')&&g('hand')&&g('title'),'要有帽子、手持、稱號');['hat','hand','title'].forEach(k=>wearNow(g(k)));const o=off();return [o.hat===g('hat').emoji&&o.item===g('hand').emoji&&o.title===g('title').name,'正式欄位：'+JSON.stringify(o)+'；另存 '+(s.equip?'equip='+s.equip.hat:'無')]`],
  ['L02', '資料對照 11-3／K38：卸下＝寫回沒穿時的值，不刪欄位', 'day=100', `const i=s.items.find(x=>x.slot==='hat');wearNow(i);need(worn().includes(i),'帽子要先戴上');pref().slot='hat';act('outfit');act('dress:none');need(!worn().includes(i),'卸下按鈕沒有作用');return [s.hat==='','卸下後 hat='+JSON.stringify(s.hat)+(s.equip&&!('hat' in s.equip)?'，equip.hat 被刪掉':'')]`],
  ['L03', '資料對照 11-4：初始裝備只入袋不穿上，經驗值從 10', 'day=first', `need(s.items.some(i=>i.chapter==='starter'),'背包要有初始裝備');const w=worn().filter(i=>i.chapter==='starter').map(i=>i.name);return [!w.length&&s.xp===10,'穿著 '+(w.join('、')||'無')+'，經驗值 '+s.xp]`],
  ['L04', '資料對照 11-5：旅程順序＝完成日，同一天照排程', 'day=first', `s.completed={NUM21:'2027-01-01',NUM6:'2026-12-14',NUM20:'2027-01-01',NUM5:'2026-12-13'};const a=completed().join(),b=byDate().join();return [a==='NUM21,NUM20,NUM6,NUM5'&&b==='NUM5,NUM6,NUM20,NUM21','清單（新到舊）'+a+'；回顧（舊到新）'+b]`],
  ['L05', '資料對照 11-6：已得的退役成就仍看得到', 'day=30', `const list=()=>[...modal.querySelectorAll('p')].filter(p=>!p.closest('details')).map(p=>p.textContent).join('｜');act('awards');need(list().includes('踏上旅程'),'成就頁沒有列出已得成就');need(!list().includes('分享祝福'),'還沒得到就出現');closeSheet();s.earned.push('first_share');act('awards');return [list().includes('分享祝福'),list().includes('分享祝福')?'已得清單裡有':'已得清單裡沒有「分享祝福」']`],
  ['L06', '資料對照 11-7：查無來源的舊裝備，不顯示背包裡的舊說明', 'day=30', `s.items.push({emoji:'🪞',name:'誠實的鏡子',desc:'【舊存檔的說明】',slot:'hat',chapter:'ROM2'});act('item:'+(s.items.length-1));need(has('誠實的鏡子'),'裝備頁沒有打開');const t=has('【舊存檔的說明】');return [!t,t?'照樣顯示舊說明':'沒有顯示']`],
  ['L07', '資料對照 11-8：有完成日、沒有章節紀錄時，手記不出錯，仍看得到日期與經文', 'day=first&as=member', `const verse=getChapter('NUM19').verse.slice(1,10);const read=async()=>{act('note:NUM19');await new Promise(r=>setTimeout(r,1500));return /12[^0-9]{1,3}31/.test(text())&&has(verse)};s.completed.NUM19='2026-12-31';s.records.NUM19={};need(await read(),'有紀錄時也打不開');closeSheet();delete s.records.NUM19;const r=await read();return [r,r?'打得開':'有紀錄打得開；沒有紀錄顯示：'+text().slice(0,30)]`],
  ['L08', '資料對照 11-9／K24：手記不顯示心情、不提供「再寫一則」', 'day=30', `const k=Object.keys(s.records)[0];s.records[k].mood='平靜';act('note:'+k);await new Promise(r=>setTimeout(r,1500));need(has(getChapter(k).verse.slice(1,10)),'手記沒有打開');const a=has('平靜'),b=!!modal.querySelector('[data-do^="write:"]');return [!a&&!b,[a&&'顯示心情',b&&'可以再寫一則'].filter(Boolean).join('、')||'都沒有']`],
  ['L09', '資料對照 11-10：暱稱上限 12 字；建角色後不能改名', 'day=30', `act('profile');const n=modal.querySelector('input');const edit=!!n;closeSheet();s.created=false;act('profile');const m=modal.querySelector('input')?.maxLength;need(m,'建角色頁沒有暱稱欄');return [m===12&&!edit,'上限 '+m+' 字；建角色後'+(edit?'還能改名':'不能改名')]`],
  ['L10', '資料對照 11-11：閱讀次數在完成時才加，不是按下就加', 'day=first', `const b=s.stats.readCount;mark('NUM20');const mid=s.stats.readCount;complete('NUM20');need(s.stats.readCount===b+1,'完成後次數也沒有增加');return [mid===b,'按下後 '+b+' → '+mid+'，完成後 '+s.stats.readCount]`],
  ['L11', '資料對照 11-12：「歡迎回來」由最近完成日推導，不靠模擬情境代號', 'day=return', `const a=welcome(false);need(/回來/.test(a),'久別情境沒有歡迎詞');s.id='x';const b=welcome(false);const d=new Date(s.date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);s.completed.NUM19=d.toISOString().slice(0,10);const y=welcome(false);return [/回來/.test(b)&&!/回來/.test(y),'拿掉代號：「'+b+'」；昨天剛讀過：「'+y+'」']`],
  ['L12', '資料對照 11-13／K43：視窗用正式圖層，不用原生 showModal（會蓋住登入擋板與求助表單）', 'day=30', `act('gear');need(has('衣櫃'),'衣櫃沒有打開');const n=document.querySelectorAll('dialog:modal').length;return [n===0,'原生視窗 '+n+' 個']`],
  ['L13', '資料對照 11-14／K30：第一天從領獎畫面可以試穿（一般衣櫃入口照舊三天）', 'day=first', `const out=complete('NUM20');need(out.loot.length,'沒有領到裝備');act('item:'+s.items.indexOf(out.loot[0]));const btn=[...modal.querySelectorAll('button')].filter(b=>/試穿|穿戴/.test(b.textContent)).map(b=>b.textContent);btn.length&&[...modal.querySelectorAll('button')].find(b=>/試穿|穿戴/.test(b.textContent)).click();const ok=worn().includes(out.loot[0]);return [ok,ok?'可以穿上':'領到的裝備頁沒有可用的穿戴鈕：'+text().slice(-60)]`],
  ['L14', '契約 6.3 C：表單標題「曠野呼聲・求助與回饋」並說明不是即時服務', 'day=30', `act('voice');const t=voiceBox.textContent;need(/曠野呼聲/.test(t),'表單沒有打開');const a=/曠野呼聲\\s*[・·]\\s*求助與回饋/.test(t),b=/(不是|並非|非|不會|無法).{0,6}(即時|馬上|立刻|線上)/.test(t);return [a&&b,(a?'標題符合':'標題不符')+'；'+(b?'有說明':'沒有說明不是即時服務')]`],
  ['L15', '觀察（K30；整合時沿用正式成就視窗即可）：解鎖成就的畫面有沒有經文', 'day=30', `celebrate(allAwards().slice(0,1));const t=$('.ceremony').textContent;return [/行道|雅各書/.test(t),t.replace(/\\s+/g,' ').slice(0,50)]`],
  ['L16', '觀察（正式版也一樣，待辦第 1 項）：當天沒有排程時，把別天的章寫成「今日」', 'day=30', `s.date='2027-01-16';chosen='';home();const t=root.textContent.replace(/\\s+/g,' ');return [!/今日靈修/.test(t),(/今日靈修/.test(t)?'會，':'不會，')+'畫面是 '+(t.match(/.{3,5}第[0-9 ]+章/)||[''])[0]]`],
  ['L17', '契約 4.4／K40：手機儲存只准碰 jr1: 開頭的鍵（從載入起記錄每次讀寫）', 'day=30&as=member', `act('gear');closeSheet();const i=s.items.findIndex(x=>x.slot==='hat');act('wear:'+i);complete('NUM20');need(window.__ls,'記錄器沒有裝上');localStorage.getItem('__probe');need(window.__ls.includes('getItem __probe'),'記錄器沒有作用');const bad=[...new Set(window.__ls)].filter(x=>!/ (jr1:|__probe)/.test(x));return [!bad.length,bad.join('、')||'沒有讀寫任何正式鍵']`],
  ['L18', '資料對照 8.2、11-1：同圖不同件（徒 26、羅 11 兩頂 👑）都找得到，不猜是哪一頂', 'day=100', `const pick=k=>{const d=getChapter(k);return {...[d.baseItem,d.bonusItem].find(i=>i.slot==='hat'&&i.emoji==='👑'),chapter:d.chapter}};const two=['26','ROM11'].map(pick);need(two.every(i=>i.name),'內容檔裡找不到兩頂 👑');s.items=s.items.filter(i=>i.emoji!=='👑');s.items.push(...two);s.completed.ACT26='2026-04-16';s.completed.ROM11='2026-04-28';if(s.equip)wear(two[1]);s.hat='👑';const seen=[];act('traveler');seen.push(text());const row=[...modal.querySelectorAll('.wearList button')].find(b=>two.some(i=>b.textContent.includes(i.name))||b.textContent.includes('👑'));need(row,'旅人頁看不到 👑');row.click();seen.push(text());const all=seen.join();const hit=two.filter(i=>all.includes(i.name)).map(i=>i.name);return [hit.length===2,'只看得到：'+hit.join('、')]`],
];
// 首頁版面：390×844、最大字級
const AUDIT = `(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const all=[...document.querySelectorAll('button,a,[onclick],[role=button]')].filter(vis);
const small=all.filter(e=>{const r=e.getBoundingClientRect();return r.width<44||r.height<44}).map(e=>(e.textContent.trim()||e.getAttribute('aria-label')||e.id).slice(0,14)+' '+Math.round(e.getBoundingClientRect().width)+'×'+Math.round(e.getBoundingClientRect().height));
const tiny=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<14).length;
return JSON.stringify({buttons:all.length,small,tiny,overflow:document.documentElement.scrollWidth-innerWidth,noAlt:[...document.images].filter(i=>!i.hasAttribute('alt')).length})})()`;
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const page = fs.existsSync(path.join(dir, 'preview.html')) ? 'preview.html' : 'index.html', base = `http://127.0.0.1:${srv.address().port}/${page}?`;
  const out = [];
  for (const [id, rule, q, code] of P) {
    const b = await open(`http://127.0.0.1:${srv.address().port}/blank.html`); let r;
    await b.cmd('Page.enable', {});
    await b.cmd('Page.addScriptToEvaluateOnNewDocument', { source: `window.__ls=[];for(const f of ['getItem','setItem','removeItem','clear']){const o=Storage.prototype[f];Storage.prototype[f]=function(k){window.__ls.push(f+' '+(k===undefined?'':k));return o.apply(this,arguments)}}` });
    await b.cmd('Page.navigate', { url: base + q });
    for (let n = 0; n < 40 && !(await b.ev(`typeof s==='object'&&!!document.querySelector('#app .base')`)); n++) await sleep(150);
    try { r = JSON.parse(await b.ev(`(async()=>{try{const r=await(async()=>{${HELP}${code}})();return JSON.stringify({ok:!!r[0],got:String(r[1])})}catch(e){return JSON.stringify({err:String(e)})}})()`)); } catch (e) { r = { err: '沒有回應' }; }
    await b.close(); if (OBS.has(id) && !r.err) r = { ok: null, got: r.got }; out.push({ id, rule, ...r });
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
