#!/usr/bin/env node
// 選日期＋默想草稿的實走檢查（2026-12-27）：照上線卡手機驗收的六步，用真的觸控點走一遍，訪客、不登入、不寫雲端。
// 用法：node tools/day-select/check-draft.js [遊戲資料夾，預設本版本庫] [截圖資料夾]
// 桌機的手機模擬，不等於真機；LINE 內建瀏覽器與登入另外驗。
'use strict';
const path = require('path'), { serve, launch, sleep } = require('../phase7/lab-browser.js');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..', '..')), shots = process.argv[3];
(async () => {
  const sv = await serve(root), b = await launch(); let bad = 0;
  const check = (name, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? '✔' : '✖'} ${name}${more ? '　' + more : ''}`); };
  try {
    const p = await b.page(`${sv.base}/bible-game-v2.html`), run = p.outer;
    const pos = sel => run(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed');if(!e)return '';e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return JSON.stringify([x,y,!!h&&(e.contains(h)||h.contains(e))])})()`);
    const tap = async sel => { let v; await p.until(async () => { const s = await pos(sel); v = s && JSON.parse(s); return v && v[2]; }, 6000); if (!v || !v[2]) throw Error('點不到 ' + sel + (v ? '，被擋住：' + await run(`(()=>{const h=document.elementFromPoint(${v[0]},${v[1]});return h&&(h.closest('[id]')||h).id+' '+h.className})()`) : '，畫面上沒有')); await p.touch(v[0], v[1]); await sleep(450); };
    const shot = n => shots && p.shot(path.join(shots, n + '.png'));
    const text = () => run(`document.getElementById('refl-text').value`), chap = () => run('String(selectedChapter)');
    const set = async v => { await tap('#refl-text'); await run(`(()=>{const e=document.getElementById('refl-text');e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}));e.blur()})()`); };
    const calOpen = async () => { if (!await run('_calOpen')) await tap('.cal-entry, #cal-entry'); };
    const goMonth = (y, m) => run(`calYear=${y};calMonth=${m};calWeek=calWeekOfMonth(${y},${m},1);calSelectedDate=null;renderCalendar()`);
    const day = async (y, m, d) => { await run(`calYear=${y};calMonth=${m};calWeek=calWeekOfMonth(${y},${m},${d});renderCalendar();[...document.querySelectorAll('#cal-grid .cal-day')].forEach(c=>c.id=c.querySelector('.cal-day-num')?.textContent==='${d}'?'t-day':'')`); await tap('#t-day'); };
    const start = async () => { await tap('#day-info-btn'); await run('skipMood()'); await sleep(500); };
    const back = async () => { if (await run(`document.body.classList.contains('focus-mode')`)) await tap('#focus-bar button'); await sleep(700); };
    if (!await p.until(() => run(`typeof selectChapter==='function'&&typeof SCHEDULE==='object'&&!!auth`), 20000)) throw Error('遊戲沒載入');
    await sleep(1500);
    // 直接建一個訪客，略過開場畫面與說明；之後的操作都走畫面
    await run(`state.setup=true;state.name='測試';state.gender='m';saveState();showMainAppScreen();document.querySelectorAll('.overlay.show').forEach(o=>closeOverlay(o.id));0`); await sleep(1200);
    await run(`document.querySelectorAll('.overlay.show').forEach(o=>closeOverlay(o.id));0`);
    const T = JSON.parse(await run(`JSON.stringify([calToday.getFullYear(),calToday.getMonth(),calToday.getDate()])`)), today = await chap();
    const other = T[2] > 1 ? [T[0], T[1], T[2] - 1] : [T[0], T[1], T[2] + 1];
    const draft = '今天的默想\n第二行，還沒寫完';

    await start(); await set(draft); check('1 開今天的章、打幾個字，不完成', await text() === draft, today);
    await back(); await calOpen(); await day(...other); await shot('2-other-day');
    const hidden = await run(`document.getElementById('verse-card').offsetParent===null`), note = await run(`document.getElementById('day-mismatch-note')?.textContent||''`);
    check('2 點別的日期：下面收起來，有說明', hidden && /先收起來/.test(note), note);
    await day(...T); check('3a 點回今天：文字還在、內容放回來', await text() === draft && await run(`document.getElementById('verse-card').offsetParent!==null`));
    await start(); await shot('3-back-today'); check('3b 按日期卡按鈕再進到默想：文字還在', await text() === draft, JSON.stringify(await text()));
    await back(); await calOpen(); await day(...other); await start(); const oc = await chap();
    check('4a 按別的日期的按鈕：打開那一天的章，不會出現今天寫的', oc !== today && await text() === '', oc);
    await set('別天的默想'); await back(); await calOpen(); await day(...T); await start();
    check('4b 再切回今天：今天寫的還在', await chap() === today && await text() === draft, JSON.stringify(await text()));
    await back(); await calOpen(); await day(...other); await start(); check('4c 別天寫的也還在', await text() === '別天的默想');
    await back(); await calOpen(); await day(2027, 0, 1); await shot('5-merged');
    const cards = await run(`document.querySelectorAll('.merged-day-card').length`); await tap('.merged-day-card:nth-child(1)'); await run('skipMood()'); await sleep(500); const m1 = await chap(), v1 = await run(`document.getElementById('verse-card').offsetParent!==null`); await set('第一章的');
    await back(); await calOpen(); await day(2027, 0, 1); await tap('.merged-day-card:nth-child(2)'); await run('skipMood()'); await sleep(500); const m2 = await chap(), v2 = await run(`document.getElementById('verse-card').offsetParent!==null`), e2 = await text();
    await back(); await calOpen(); await day(2027, 0, 1); await tap('.merged-day-card:nth-child(1)'); await run('skipMood()'); await sleep(500);
    check('5 1/1 同一天兩章都打得開，各自留著自己的草稿', cards === 2 && m1 !== m2 && v1 && v2 && e2 === '' && await text() === '第一章的', `${m1}／${m2}`);
    await back(); await run(`document.documentElement.style.setProperty('--fs-k','1.3');0`); await calOpen(); await day(...other); await shot('6-large');
    check('6 大字級：說明沒有被截掉', await run(`(()=>{const e=document.getElementById('day-mismatch-note');if(!e)return false;const r=e.getBoundingClientRect();return e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1&&r.right<=innerWidth&&r.height>40})()`));
    // 完成今天的章：默想要照送出的寫進去，之後不會再冒出舊草稿；別天的草稿不受影響
    await day(...T); await start(); await run(`choiceConfirmed=true;reflSubmitted=true;finalizeCompletion()`); await sleep(600);
    check('7 完成今天：有默想、拿到兩件', await run(`isChapterDone(selectedChapter)&&state.items.filter(i=>chapterKey(i.chapter)===chapterKey(selectedChapter)).length===2`));
    await run(`document.querySelectorAll('.overlay.show').forEach(o=>closeOverlay(o.id));exitFocusMode();0`); await sleep(2200);
    // 成就解鎖視窗會一個接一個跳出來，照玩家的做法按掉
    for (let i = 0; i < 6 && await run(`(()=>{const o=document.getElementById('ach-unlock-overlay');return !!o&&getComputedStyle(o).display!=='none'&&o.classList.contains('show')})()`); i++) await tap('#ach-unlock-overlay .green-btn').then(() => sleep(900));
    await calOpen(); await day(...other); await start(); const keep = await text(); await back(); await calOpen(); await day(...T); await start();
    check('8 完成後重看今天：不再冒出舊草稿；別天的還在', await text() === '' && keep === '別天的默想');
    const ls = await run(`JSON.stringify(localStorage)`); check('9 草稿沒有寫進手機儲存', !/別天的默想|還沒寫完|第一章的/.test(ls));
    check('10 沒有程式錯誤', !b.errors.length, b.errors.slice(0, 3).join('｜'));
  } catch (e) { bad++; console.log('✖ 中斷：' + e.message); }
  await b.close(); sv.close(); console.log(bad ? `\n✖ ${bad} 項不過` : '\n✔ 全部通過'); process.exit(bad ? 1 : 0);
})();
