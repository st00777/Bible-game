#!/usr/bin/env node
// 第七階段第三版（七日同行，內框隔離架構）× 正式契約：CC 獨立探針（2026-12-23）。
// 用法：node tools/phase7/check-lab-frame.js <實驗站 repo> <版本，如 v/2026-12-23-seven-days-r3> [--mutate] [--json 檔]
// 18 條編號與 check-lab.js 相同。差別：從正式入口打開、進到隔離內框、用觸控點畫面走流程；只在佈置合成玩家時寫 s。
// --mutate：每條另跑一次「把對方程式改壞」的版本，必須變成不符，證明探針抓得到錯。只改記憶體裡送出的內容，不動對方檔案。
'use strict';
const fs = require('fs'), path = require('path');
const { serve, launch, sleep } = require('./lab-browser.js');
const [repo, ver] = process.argv.slice(2), MUT = process.argv.includes('--mutate'), jsonOut = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;
const OBS = new Set(['L15', 'L16']);
const need = (c, t) => { if (!c) throw Error('前提不成立：' + t); };

function helper(p) {
  const h = { ...p, lost: [], s: x => p.inner(x), text: () => p.inner(`document.querySelector('#app').innerText.replace(/\\s+/g,' ')`), voice: () => p.inner(`document.querySelector('#voice').innerText.replace(/\\s+/g,' ')`) };
  h.has = sel => p.inner(`!![...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.getClientRects().length)`);
  // 真的觸控：捲到看得到、確認最上層就是它，再點。點不到就丟錯，不改用程式呼叫
  h.tap = async sel => {
    if (!sel.startsWith('[') && !sel.startsWith('#')) sel = `[data-do="${sel}"]`;
    const ok = await p.until(() => p.inner(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.getClientRects().length&&!e.disabled);if(!e)return false;e.scrollIntoView({block:'center',behavior:'instant'});return true})()`), 6000);
    if (!ok) throw Error('畫面上沒有可按的 ' + sel);
    await sleep(60);
    const r = JSON.parse(await p.inner(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.getClientRects().length&&!e.disabled),r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return JSON.stringify([x,y,!!t&&(e===t||e.contains(t))])})()`));
    if (!r[2]) throw Error(sel + ' 被別的東西蓋住');
    // 內框剛載入或剛改尺寸時，瀏覽器可能把這一下交給外框，內框完全收不到（2026-12-23 建角偶發的成因，見 check-first-tap.js）。
    // 記下來、補點一次；不記的話，會被誤判成對方程式沒反應。
    await p.inner(`window.__got=0;window.__cc||(window.__cc=addEventListener('pointerdown',()=>{window.__got=1},true)||1)`);
    await p.touch(r[0], r[1]); await sleep(120);
    if (!(await p.inner(`window.__got`))) { h.lost.push(sel); await sleep(300); await p.touch(r[0], r[1]); await sleep(120); if (!(await p.inner(`window.__got`))) throw Error(sel + ' 點兩下內框都沒收到'); }
  };
  h.type = (sel, v) => p.inner(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.focus();e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  h.ready = () => p.until(() => p.inner(`!!document.querySelector('[data-do="direct"],[data-do^="story:"],[data-do="create"],.gear,.row')`), 20000);
  // 讀一章走到領獎：note 有字就寫默想
  h.finish = async (note, mark) => {
    await h.tap('direct'); if (mark) await h.tap('mark'); await h.tap('question');
    if (await h.has('[data-do="skip"]')) await h.tap('skip'); else { await h.tap('choice:B'); await h.tap('confirm'); }
    await h.tap('reflect'); if (note) await h.type('#note', note); await h.tap('submit'); await h.tap('claim');
    if (await h.has('[data-do="after:prize"]')) await h.tap('after:prize');
  };
  h.dress = async (slot, i) => { await h.tap('slot:' + slot); await h.tap('pick:' + i); };
  return h;
}
const cut = (a, b) => (f, t) => { if (!f.includes(path.basename(ver) + '/')) return t; return t.split(a).join(b); };
// q＝網址參數；go(h)＝回傳 [通過?, 看到什麼]；bad＝把程式改壞的方式
const P = [
  { id: 'L01', rule: '資料對照 11-1、11-2／K28、K39：五個部位都寫進正式欄位（手持是 item），稱號存名稱，不另存欄位', q: 'who=300&view=wardrobe', bad: cut(`hand:'item'`, `hand:'hand'`), go: async h => {
    const before = JSON.parse(await h.s(`JSON.stringify(s)`)), got = {};
    for (const [slot, f] of Object.entries({ hat: 'hat', body: 'body', hand: 'item', bg: 'bg', title: 'title' })) {
      const v = slot === 'title' ? 'name' : 'emoji', i = before.items.findIndex(x => x.slot === slot && x[v] !== before[f] && x.chapter !== 'starter'); need(i >= 0, '沒有可換的 ' + slot);
      const first = before.items.findIndex(x => x.slot === slot && x[v] === before.items[i][v]);
      await h.dress(slot, first); await h.tap('wear'); if (await h.has('[data-do^="after:"]')) await h.tap('[data-do^="after:"]');
      got[f] = [await h.s(`s[${JSON.stringify(f)}]`), before.items[i][v]];
    }
    const extra = (await h.s(`Object.keys(s).join()`)).split(',').filter(k => !(k in before));
    return [Object.values(got).every(([a, b]) => a === b) && !extra.length, JSON.stringify(got) + (extra.length ? '；多出欄位 ' + extra : '')];
  } },
  { id: 'L02', rule: '資料對照 11-3／K38：卸下＝寫回沒穿時的值，不刪欄位', q: 'who=300&view=wardrobe', bad: cut(`s[field[slot]]=remove?empty[slot]:eqValue(it)`, `if(remove)delete s[field[slot]];else s[field[slot]]=eqValue(it)`), go: async h => {
    const E = { hat: '', body: '🧑', item: '', bg: '🌿', title: '' }, got = {};
    for (const [slot, f] of Object.entries({ hat: 'hat', body: 'body', hand: 'item', bg: 'bg', title: 'title' })) {
      await h.tap('slot:' + slot);
      if (!(await h.has('[data-do="remove"]'))) { await h.tap('[data-do^="pick:"]'); await h.tap('wear'); if (await h.has('[data-do^="after:"]')) { await h.tap('[data-do^="after:"]'); await h.tap('slot:' + slot); } }
      need(await h.s(`s[${JSON.stringify(f)}]`) !== E[f], slot + ' 要先穿上'); await h.tap('remove'); got[f] = await h.s(`s[${JSON.stringify(f)}]===undefined?'（欄位不見）':s[${JSON.stringify(f)}]`);
    }
    return [Object.keys(E).every(f => got[f] === E[f]), JSON.stringify(got)];
  } },
  { id: 'L03', rule: '資料對照 11-4：初始裝備只入袋不穿上，經驗值從 10', q: 'who=new', bad: cut(`level:1,xp:10`, `level:1,xp:0`), go: async h => {
    const out = [];
    for (const g of ['m', 'f', 'n']) { if (g !== 'm') await h.s(`act('who:new');account.created=false;setup()`); await h.type('#name', '合成'); await h.tap('gender:' + g); await h.tap('create');
      out.push(JSON.parse(await h.s(`JSON.stringify({g:s.gender,xp:s.xp,袋:s.items.map(i=>i.name).join('、'),穿:Object.values(worn()).filter(Boolean).length,衣:s.body})`))); }
    return [out.every((o, i) => o.g === 'mfn'[i] && o.xp === 10 && o.袋 && !o.穿), JSON.stringify(out)];
  } },
  { id: 'L04', rule: '資料對照 11-5：旅程順序＝完成日，同一天照排程', q: 'who=member', bad: cut(`||((ranking.get(a)??1e6)-(ranking.get(b)??1e6))`, ''), go: async h => {
    await h.s(`s.completed={NUM21:'2027-01-01',NUM6:'2026-12-14',NUM20:'2027-01-01',NUM5:'2026-12-13',ZZZ9:'2026-12-20'};home()`); await h.tap('history');
    const got = await h.s(`[...document.querySelectorAll('#app .row[data-do^="story:"]')].map(e=>e.dataset.do.slice(6)).join()`), pair = await h.has('.parallel');
    return [got === 'NUM21,NUM20,ZZZ9,NUM6,NUM5' && pair, '清單（新到舊）' + got + '；含查無章時兩頁並讀' + (pair ? '正常' : '不見了')];
  } },
  { id: 'L05', rule: '資料對照 11-6：已得的退役成就仍看得到；沒得到的不出現', q: 'who=E', bad: cut(`.filter(a=>!a.retired||account.unlocks[a.key])`, `.filter(a=>!a.retired)`), go: async h => {
    await h.tap('traveler'); await h.tap('awards'); const t = await h.text(); await h.s(`act('who:30')`); await h.tap('traveler'); await h.tap('awards'); const u = await h.text(); need(u.includes('踏上旅程'), '成就頁沒開');
    return [t.includes('分享祝福') && !t.includes('福音使者') && !u.includes('分享祝福'), `E 已得「分享祝福」：${t.includes('分享祝福') ? '看得到' : '看不到'}；沒得到的人：${u.includes('分享祝福') ? '也出現' : '不出現'}`];
  } },
  { id: 'L06', rule: '資料對照 11-7：查無來源的舊裝備，不顯示背包裡的舊說明，改放回到原章', q: 'who=E', bad: cut(`i.chapter==='starter'?'':currentItemVerse(i)`, `i.desc||currentItemVerse(i)`), go: async h => {
    await h.s(`s.items.forEach(i=>i.desc='【舊存檔的說明】')`); await h.tap('traveler'); await h.tap('bag'); const n = await h.s(`s.items.findIndex(i=>i.emoji==='🪞')`); await h.dress('hat', n); const t = await h.text(); need(t.includes('誠實的鏡子'), '裝備頁沒打開');
    let leak = t.includes('【舊存檔的說明】'); for (const k of ['story:ROM2', 'closet']) { await h.s(k === 'closet' ? `act('closet')` : `act('${k}')`); leak ||= (await h.text()).includes('【舊存檔的說明】'); }
    return [!leak && await h.s(`(act('bag'),act('slot:hat'),act('pick:${n}'),!!document.querySelector('[data-do="story:ROM2"]'))`), leak ? '照樣顯示舊說明' : '三個畫面都沒有顯示，有「回到這一章」'];
  } },
  { id: 'L07', rule: '資料對照 11-8：有完成日、沒有章節紀錄時不出錯，仍看得到日期、經文、裝備', q: 'who=F', bad: cut(`function story(k){\n const p=get(k)`, `function story(k){\n const p=account.notes[k]?get(k):null`), go: async h => {
    need(!(await h.s(`!!account.notes.NUM19`)), 'F 應該沒有章節紀錄'); await h.tap('history'); await h.tap('story:NUM19'); const t = await h.text();
    const a = t.includes('2026-12-31'), b = t.includes((await h.s(`getChapter('NUM19').verse.slice(1,9)`))), c = t.includes('倒上活水') && t.includes('灑水人的衣服'), d = /無法|遺失|不見/.test(t);
    await h.s(`act('diary')`); const e = await h.text(); return [a && b && c && !d && !/遺失|不見/.test(e), `日期${a}、經文${b}、兩件裝備${c}；日記頁：${e.slice(0, 40)}`];
  } },
  { id: 'L08', rule: '資料對照 11-9／K24：日記不顯示心情、不提供再寫一則；沒留文字時照實說', q: 'who=E', bad: cut(`<h2>我的默想</h2>`, `<p>'+E(n.mood||'')+'</p><h2>我的默想</h2>`), go: async h => {
    await h.s(`account.notes.ROM2.mood='心情測試字'`); await h.tap('history'); await h.tap('diary'); await h.tap('entry:ROM2'); await sleep(900); const t = await h.text(); need(t.includes('我的默想'), '日記沒打開');
    return [!/心情測試字|再寫一則/.test(t) && /沒有留存文字/.test(t), t.slice(0, 70)];
  } },
  { id: 'L09', rule: '資料對照 11-10：暱稱上限 12 字；建角色後不能改名', q: 'who=new', bad: cut(`maxlength="12"`, `maxlength="10"`), go: async h => {
    const m = await h.s(`document.querySelector('#name').maxLength`); await h.type('#name', '一二三四五六七八九十甲乙丙丁'); await h.tap('create'); const n = await h.s(`s.name`); let edit = false;
    for (const v of ['traveler', 'settings', 'home', 'players', 'who:new']) { await h.s(`act('${v}')`); edit ||= await h.s(`!!document.querySelector('#name,[data-do="setup"]')`); }
    return [m === 12 && [...n].length === 12 && !edit, `上限 ${m}，存成 ${[...n].length} 字；之後${edit ? '還能改名' : '找不到改名入口'}`];
  } },
  { id: 'L10', rule: '資料對照 11-11：按下只加經驗值，閱讀次數完成才加；同章重開與完成後不再加', q: 'who=member&day=5', bad: cut(`account.read.add(c.n)\n`, `account.stats.readCount=(account.stats.readCount||0)+1\n`), go: async h => {
    const g = () => h.s(`JSON.stringify([s.xp+100*s.level,account.stats.readCount||0])`).then(JSON.parse); const a = await g(); await h.tap('direct'); await h.tap('mark'); const b = await g();
    await h.tap('home'); await h.tap('enter:NUM5').catch(() => {}); await h.s(`act('home')`); await h.tap('direct'); const dis = await h.s(`document.querySelector('[data-do="mark"]').disabled`); if (!dis) await h.tap('mark'); const c = await g();
    await h.s(`act('who:30')`); await h.s(`act('who:member')`); await h.s(`day=4;chosen='NUM26';home()`); await h.tap('direct'); if (!(await h.s(`document.querySelector('[data-do="mark"]').disabled`))) await h.tap('mark'); const c2 = await g();
    await h.tap('home'); await h.finish('', false); const d = await g(); await h.s(`act('enter:NUM26')`); if (!(await h.s(`document.querySelector('[data-do="mark"]').disabled`))) await h.tap('mark'); const e = await g();
    return [b[0] === a[0] + 15 && b[1] === a[1] && c[0] === b[0] && c2[0] === b[0] && d[0] === b[0] + 20 && d[1] === a[1] + 1 && e[0] === d[0] && e[1] === d[1], `[經驗,次數] 起 ${a}；按 ${b}；重開再按 ${c}；換人再回來 ${c2}；完成 ${d}；完成後再按 ${e}`];
  } },
  { id: 'L11', rule: '資料對照 11-12：「歡迎回來」由最近完成日推導，不靠情境代號；不寫隔了幾天', q: 'who=return', bad: cut(`const returning=()=>`, `const returning=()=>who==='return'||false&&`), go: async h => {
    const a = await h.text(); need(a.includes('歡迎回來'), '久別情境沒有歡迎詞'); await h.s(`who='member';home()`); const b = await h.text(); await h.s(`s.completed.NUM25='2026-12-30';home()`); const c = await h.text();
    return [b.includes('歡迎回來') && !c.includes('歡迎回來') && !/隔了|離開了|\d+ ?天沒/.test(a), `拿掉代號仍${b.includes('歡迎回來') ? '有' : '沒有'}；昨天剛讀過${c.includes('歡迎回來') ? '還是有' : '就沒有'}`];
  } },
  { id: 'L12', rule: '資料對照 11-13／K43：不用原生視窗；求助開著時底下不可操作；擋板能蓋過它；關閉後回原位', q: 'who=E', bad: cut(`for(const el of [root,bar])el.inert=true`, ''), go: async h => {
    await h.tap('history'); await h.s(`scrollTo(0,300)`); const y = await h.s(`scrollY`); const r = JSON.parse(await h.s(`(()=>{const r=document.querySelector('[data-do=help]').getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()`)); await h.touch(...r); await sleep(200); need(await h.s(`voiceBox.open`), '求助沒打開');
    const native = await h.s(`document.querySelectorAll('dialog').length`); let out = 0; for (let i = 0; i < 40; i++) { await h.key('Tab'); if (!(await h.s(`voiceBox.contains(document.activeElement)`))) out++; }
    const under = await h.s(`(()=>{const b=[...document.querySelectorAll('#app button')].find(e=>e.getClientRects().length&&!e.closest('details'));b.focus();return document.activeElement===b})()`);
    const cover = await h.s(`(()=>{const d=document.createElement('div');d.id='login-busy';d.style='position:fixed;inset:0;z-index:100000;background:#fff';document.body.append(d);const t=document.elementFromPoint(195,422)===d;d.remove();return t})()`);
    await h.key('Escape'); await sleep(150); const back = await h.s(`!voiceBox.open&&!root.inert&&!bar.inert&&document.activeElement.dataset.do==='help'&&Math.abs(scrollY-${y})<3&&place==='history'`);
    return [!native && !out && !under && cover && back, `原生視窗 ${native}；Tab 40 次跑到底下 ${out} 次；底下按鈕${under ? '可' : '不可'}聚焦；擋板${cover ? '蓋得住' : '蓋不住'}；Escape 後${back ? '回到原位' : '沒回原位'}`];
  } },
  { id: 'L13', rule: '資料對照 11-14／K30：第一天從領獎可以試穿並存下；一般衣櫃仍三天；不寫倒數', q: 'who=guest', bad: cut(`function wear(remove=false){\n if(place!=='trial'&&!unlocked()||`, `function wear(remove=false){\n if(!unlocked()||`), go: async h => {
    await h.finish('（虛構）', false); const before = await h.s(`JSON.stringify([s.hat,s.body,s.item,s.bg])`); await h.tap('[data-do^="try:"]'); await h.tap('wear'); const after = await h.s(`JSON.stringify([s.hat,s.body,s.item,s.bg])`);
    await h.s(`act('traveler')`); await h.tap('closet'); const t = await h.text(); return [before !== after && await h.s(`place`) === 'locked' && !/再.{0,6}天/.test(t), `穿上前後 ${before} → ${after}；一般衣櫃：${t.slice(0, 60)}`];
  } },
  { id: 'L14', rule: '契約 6.3：求助每頁一步可達；標題與「不是即時服務」；匿名收不到回覆；附目前章節', q: 'who=guest', bad: cut(`這不是即時服務。`, ''), go: async h => {
    const miss = []; let t = '';
    for (const v of ['home', 'week', 'players', 'who:new', 'who:guest', 'direct', 'question', 'history', 'traveler', 'closet', 'bag', 'awards', 'people', 'books', 'diary', 'settings', 'guide', 'save', 'full']) { await h.s(`act('${v}')`); await h.s(`scrollTo(0,document.body.scrollHeight)`); await sleep(40);
      const vis = await h.s(`(()=>{const e=document.querySelector('[data-do="help"]');if(!e)return false;const r=e.getBoundingClientRect(),x=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.top>=0&&r.bottom<=innerHeight&&e.contains(x)})()`); if (!vis) miss.push(v); }
    await h.s(`act('home')`); await h.tap('help'); t = await h.voice(); await h.tap('opt:identity:0'); const lock = await h.s(`[...document.querySelectorAll('[data-do^="opt:reply"]')].every(b=>b.disabled)`);
    const a = /曠野呼聲\s*・\s*求助與回饋/.test(t), b = /不是即時服務/.test(t), c = t.includes(await h.s(`c.label`)); return [!miss.length && a && b && c && lock, `看不到求助的畫面：${miss.join('、') || '無（19 個畫面捲到底）'}；標題${a}、非即時${b}、附章節${c}、匿名鎖住回覆${lock}`];
  } },
  { id: 'L15', rule: '觀察（整合時沿用正式成就視窗）：解鎖成就的畫面有沒有經文', q: 'who=guest', go: async h => { await h.tap('direct'); await h.tap('question'); await h.tap('skip'); await h.tap('reflect'); await h.tap('submit'); await h.tap('claim'); const t = await h.text(); return [/行道|雅各書/.test(t), t.slice(0, 60)]; } },
  { id: 'L16', rule: '觀察（正式版也一樣，待辦第 1 項）：當天沒有排程時，會不會把別天的章寫成「今日」', q: 'who=member&schedule=on', go: async h => { await h.s(`visits[0]='2027-01-16';day=0;chosen='';home()`); const t = await h.text(); return [!/今日/.test(t), `${/今日/.test(t) ? '會：' : '不會：'}${(t.match(/.{0,8}可讀章節.{0,14}/) || [t.slice(0, 40)])[0]}`]; } },
  { id: 'L17', rule: '契約 4.4／K40：手機儲存只碰 jr1: 開頭；存的內容沒有任何文字；內框碰不到儲存', q: 'who=guest', init: `window.__ls=[];for(const f of ['getItem','setItem','removeItem','clear']){const o=Storage.prototype[f];Storage.prototype[f]=function(k,v){window.__ls.push([f,k===undefined?'':k,v]);return o.apply(this,arguments)}}`, bad: cut(`const {type,value}=event.data||{}`, `const {type,value}=event.data||{};localStorage.getItem('bible_state')`), go: async h => {
    await h.finish('這句默想不能被存下來', true); await h.s(`act('home')`); await h.tap('save'); await h.tap('remember'); await h.until(() => h.s(`place==='home'`)); await sleep(200); const n = await h.s(`JSON.stringify([days(),s.xp,s.items.length])`);
    const log = JSON.parse(await h.outer(`JSON.stringify(window.__ls)`)), val = await h.outer(`JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])))`); need(log.some(x => x[0] === 'setItem'), '沒有存到');
    const bad = [...new Set(log.map(x => x[1]))].filter(k => !k.startsWith('jr1:')), words = /[^\d,\[\]{}":.\sa-z_\-\\]/i.test(val); let inner = '可以'; try { await h.s(`localStorage.length`); } catch { inner = '不行'; }
    await h.reload(); await sleep(300); await h.ready(); await h.tap('resume'); await h.tap('load'); const m = await h.s(`JSON.stringify([days(),s.xp,s.items.length])`);
    return [!bad.length && !words && inner === '不行' && n === m, `碰過的鍵：${[...new Set(log.map(x => x[1]))].join('、')}；內容${words ? '含文字' : '只有數字'}；內框自己讀寫：${inner}；重整後接續 ${n} → ${m}`];
  } },
  { id: 'L18', rule: '資料對照 8.2、11-1：同圖不同件（兩頂 👑）都列出、都能回原章，不猜是哪一頂', q: 'who=E&view=wardrobe', bad: cut(`origins.map(id=>info(s.items[id],id)).join('')`, `info(s.items[origins[0]],origins[0])`), go: async h => {
    const n = await h.s(`s.items.findIndex(i=>i.emoji==='👑')`); await h.dress('hat', n); const t = await h.text(), a = ['亞基帕的王冠', '難測的智慧'].map(x => t.includes(x)), b = [await h.has('[data-do="story:ACT26"]'), await h.has('[data-do="story:ROM11"]')]; await h.s(`act('traveler')`); const u = await h.text();
    return [a.every(Boolean) && b.every(Boolean) && !u.includes('帶著這一頁'), `兩件名字 ${a}；兩章連結 ${b}；旅人頁${u.includes('帶著這一頁') ? '猜了其中一件' : '沒有亂猜'}`];
  } },
];
async function run(list, mutate) {
  const out = [], q = list.slice();
  await Promise.all(Array.from({ length: 4 }, async () => { for (let x; (x = q.shift());) {
    const sv = await serve(repo, mutate ? { mutate: x.bad } : {}), b = await launch(); let r;
    try { const h = helper(await b.page(`${sv.base}/${ver}/?${x.q}`, { init: x.init })); need(await h.ready(), '畫面沒有打開'); await sleep(200); need(await h.s('innerWidth') === 390, '內框寬度不是 390'); const [ok, got] = await x.go(h); r = { ok: !!ok, got }; if (h.lost.length) r.lost = h.lost; if (b.errors.length) { r.ok = false; r.got += '；程式錯誤：' + b.errors[0]; } } catch (e) { r = { err: e.message }; }
    if (OBS.has(x.id) && !r.err) r = { ok: null, got: r.got }; out.push({ id: x.id, rule: x.rule, ...r }); await b.close(); sv.close();
  } }));
  return out.sort((a, b) => a.id.localeCompare(b.id));
}
module.exports = { helper, P };
if (require.main === module) (async () => {
  const res = await run(P, false);
  if (MUT) for (const m of await run(P.filter(x => x.bad), true)) { const r = res.find(x => x.id === m.id); r.caught = m.ok === false || !!m.err; r.mutant = m.err ? '流程走不下去：' + m.err : m.got; }
  for (const r of res) console.log(`${r.err ? '？' : r.ok === null ? '·' : r.ok ? '✔' : '✖'} ${r.id} ${r.rule}\n     ${r.err || r.got}${r.lost ? `\n     第一下被外框收走、補點後完成：${r.lost.join('、')}` : ''}${'caught' in r ? `\n     改壞後：${r.caught ? '抓到' : '⚠ 沒抓到'}｜${String(r.mutant).slice(0, 130)}` : ''}`);
  const n = f => res.filter(f).length, sum = { pass: n(r => r.ok), fail: n(r => r.ok === false), obs: n(r => r.ok === null), broken: n(r => r.err), lostTaps: res.reduce((a, r) => a + (r.lost || []).length, 0), ...(MUT && { mutantsCaught: n(r => r.caught), mutants: n(r => 'caught' in r) }) };
  console.log('\n' + JSON.stringify(sum)); if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ version: path.basename(ver), sum, results: res }, null, 2) + '\n'); process.exit(sum.broken ? 2 : sum.fail ? 1 : 0);
})();
