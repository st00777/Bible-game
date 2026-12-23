#!/usr/bin/env node
// 建角偶發「選了弟兄卻沒生效」的成因對照（2026-12-23）：打開建角頁就點，看觸控事件送到哪裡。
// 用法：node tools/phase7/check-first-tap.js <實驗站 repo> <版本> [每組次數] [同時開幾個] [點之前先等幾毫秒，可用逗號列多個]
// 有框＝正式入口；不套框＝同一版的 journey.html。兩組程式碼相同，只差外框。桌機模擬，不等於真機。
'use strict';
const { serve, launch, sleep } = require('./lab-browser.js'), [repo, ver, N = 60, PAR = 6, WAITS = '0,200,1000'] = process.argv.slice(2);
const LOG = `window.__ev=[];for(const t of ['touchstart','click'])addEventListener(t,e=>__ev.push([t,e.target.closest?.('[data-do]')?.dataset.do||e.target.tagName||'']),true);0`;
const limit = (p, ms) => Promise.race([p, sleep(ms).then(() => { throw Error('逾時'); })]);
async function once(sv, framed, wait) {
  let b; for (let i = 0; !b && i < 4; i++) b = await launch().catch(() => null); if (!b) return { err: 'Chrome 沒啟動' };
  try { return await limit((async () => {
    const p = await b.page(`${sv.base}/${ver}/${framed ? '' : 'journey.html'}?who=new`, { init: LOG }), run = framed ? p.inner : p.outer;
    if (!await p.until(() => run(`!!document.querySelector('[data-do="create"]')`), 30000)) throw Error('建角頁沒打開');
    if (framed) await run(LOG); await sleep(wait);
    const tap = async a => { const [x, y] = JSON.parse(await run(`(()=>{const e=document.querySelector('[data-do="${a}"]');e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()`)); await p.touch(x, y); await sleep(150); };
    await run(`document.querySelector('#name').value='合成'`); await tap('gender:m');
    const pressed = await run(`document.querySelector('[data-do="gender:m"]').getAttribute('aria-pressed')`), got = JSON.parse(await run(`JSON.stringify(__ev)`)).some(e => e[1] === 'gender:m'), outer = framed && JSON.parse(await p.outer(`JSON.stringify(__ev)`)).some(e => e[1] === 'IFRAME');
    await tap('create'); await sleep(150);
    const g = await run(`place==='home'?s.gender:'沒建立'`); return { g, shown: pressed === 'true', got, outer };
  })(), 60000); } catch (e) { return { err: e.message }; } finally { await b.close(); }
}
(async () => {
  const sv = await serve(repo); let bad2 = 0;
  for (const wait of WAITS.split(',').map(Number)) for (const framed of [true, false]) {
    const res = []; let k = 0; await Promise.all(Array.from({ length: +PAR }, async () => { while (k++ < +N) res.push(await once(sv, framed, wait)); }));
    const ok = res.filter(r => !r.err), bad = ok.filter(r => r.g !== 'm'), n = f => bad.filter(f).length;
    console.log(`${framed ? '有框　' : '不套框'}，等 ${wait} ms：完成 ${ok.length} 次，沒生效 ${bad.length} 次（內框沒收到、外框收走 ${n(r => !r.got && r.outer)}；內框收到卻沒反應 ${n(r => r.got && r.g !== '沒建立')}；選到了但「開始旅程」漏點 ${n(r => r.got && r.g === '沒建立')}；畫面顯示已選卻存錯 ${n(r => r.shown)}）${res.length - ok.length ? `；沒跑完 ${res.length - ok.length} 次：${res.find(r => r.err).err}` : ''}`);
    if (ok.length < N * 0.9 || (!framed && bad.length)) bad2++;
  }
  // 有效樣本不到九成，或不套框也漏點 → 失敗。有框漏點是已知現象，只列數字
  sv.close(); console.log(bad2 ? `\n✖ ${bad2} 組不合格` : '\n✔ 樣本足夠，不套框沒有漏點'); process.exit(bad2 ? 1 : 0);
})();
