#!/usr/bin/env node
// B-CC 真瀏覽器驗收（2026-12-28）：新舊兩版各走一次，玩家資料與事件要相同；再驗逾時、LINE 慢圖、成就彩帶、切章放回。
// 用法：node tools/phase8/check-session-split.js <舊版資料夾> <新版資料夾> [截圖資料夾]
//   舊版要用拆開之前的 e468793（2026-12-28 的對照底）；拿之後的正式版當舊版，「舊版會被拖住」那兩條本來就不成立
//   兩個資料夾都由 tools/reliability/build.sh 產生（假 Firebase、假 AI；不連正式站、不碰真實玩家資料）。
const { serve, launch, sleep } = require('../phase7/lab-browser.js');
const [OLD, NEW, SHOTS] = process.argv.slice(2);
if (!OLD || !NEW) { console.error('缺資料夾'); process.exit(2); }
let bad = 0; const ck = (n, ok, m = '') => { if (!ok) bad++; console.log(`${ok ? '✅' : '❌'} ${n}　${m}`); };
const J = x => `JSON.stringify(${x})`;

async function start(b, base, user, o = {}) {
  const p = await b.page(`${base}/index.html?device=${user || 'G'}${Math.random().toString(36).slice(2, 6)}`, o), r = p.outer;
  if (!await p.until(() => r("typeof finalizeCompletion==='function' && !!window.__fake && typeof GAME_VERSION==='string'"), 20000)) throw Error('頁面沒開好');
  await sleep(500);
  if (user) { await r(`__fake.login('${user}').then(()=>1)`); await p.until(() => r("!!currentUser && !document.getElementById('login-busy')"), 15000); await sleep(400); }
  await r("if(!state.setup){showSetupScreen();document.getElementById('setup-name').value='測試員';finishSetup()}"); await sleep(900);
  await r("localStorage.setItem('tut_done','1');document.querySelectorAll('.overlay.show').forEach(o=>closeOverlay(o.id))"); await sleep(1300);
  await r("document.querySelectorAll('.overlay.show').forEach(o=>closeOverlay(o.id));window.__ev=[];{const t=track;track=function(n,q){__ev.push([n,JSON.parse(JSON.stringify(q||{}))]);return t(n,q)}}");
  return Object.assign(p, { r });
}
const open = (p, ch, mood) => p.r(`_pendingChapterPick='${ch}';_pendingMood=${JSON.stringify(mood || null)};proceedToChapter().then(()=>1)`);
const type = (p, t) => p.r(`{const e=document.getElementById('refl-text');e.focus();e.value=${JSON.stringify(t)};e.dispatchEvent(new Event('input',{bubbles:true}))}`);
const shown = (p, id) => p.until(() => p.r(`document.getElementById('${id}').classList.contains('show')`), 14000);
const answer = async p => { if (await p.r("!document.getElementById('interact-container').hidden")) await p.r('interactSkip()'); else await p.r("document.getElementById('choice-B').click();document.getElementById('choice-B').click()"); };
const claim = async p => { const ok = await p.until(() => p.r("!!document.querySelector('#ai-resp .green-btn')"), 14000); if (ok) await p.r("document.querySelector('#ai-resp .green-btn').click()"); return ok; };
const FLOWS = {
  '有寫默想': async p => { await open(p, 'NUM4', '想安靜一下'); await answer(p); await p.r("markAsRead('already')"); await type(p, '第一版'); await p.r("document.getElementById('complete-btn').click()"); await claim(p); await shown(p, 'reward-overlay'); },
  '沒寫默想': async p => { await open(p, 'NUM4'); await answer(p); await p.r("document.getElementById('complete-btn').click()"); await shown(p, 'confirm-overlay'); await p.r("document.getElementById('cp-cancel').click()"); await shown(p, 'reward-overlay'); },
  '互動章': async p => { await open(p, 'NUM5'); await answer(p); await type(p, '互動章默想'); await p.r("document.getElementById('complete-btn').click()"); await claim(p); await shown(p, 'reward-overlay'); },
  '送出後改字': async p => { await open(p, 'NUM4'); await answer(p); await type(p, '第一版'); await p.r("document.getElementById('complete-btn').click()"); await p.until(() => p.r("!!document.querySelector('#ai-resp .green-btn')")); await type(p, '第二版'); await claim(p); await shown(p, 'reward-overlay'); },
  'AI 連不上': async p => { await p.r("window.fetch=()=>Promise.reject(new Error('down'))"); await open(p, 'NUM4'); await answer(p); await type(p, '甲'); await p.r("document.getElementById('complete-btn').click()"); await claim(p); await shown(p, 'reward-overlay'); },
};
// 時間與隨機識別碼每次都不同：換成固定字，其餘逐欄比。默想編號照先後換成 R1、R2…，指錯版本才看得出來
const norm = (s, ids = []) => ids.reduce((t, id, i) => t.split(id).join(`R${i + 1}`), s).replace(/"__tsval":\d+/g, '"__tsval":0').replace(/\b1[789]\d{11}(-[a-z0-9]{4,8})?\b/g, 'ID').replace(/"(elapsedSec|dwellSec|editDuration)":\d+/g, '"$1":0').replace(/"(sessionId|opId)":"[^"]*"/g, '"$1":"S"').replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, 'T');
async function record(b, base, user, flow) {
  const p = await start(b, base, user); await flow(p); await sleep(3200);
  const cards = []; for (let i = 0; i < 6 && await p.r("document.getElementById('ach-unlock-overlay').classList.contains('show')"); i++) { if (!i) await p.r('closeReward()'); cards.push(await p.r("document.querySelector('.ach-unlock-name').textContent")); await p.r("closeOverlay('ach-unlock-overlay')"); await sleep(700); }
  await sleep(2200);
  // 事件文件以時間當編號，換成固定字後會撞在一起，所以事件只比頁面送出的那一份；其餘文件逐欄比
  const db = JSON.parse(await p.r(J("Object.fromEntries(Object.entries(JSON.parse(__fake.realLS.getItem('__fakedb')||'{}')).filter(([k])=>k.includes(currentUser?currentUser.uid:'@@')&&!k.includes('/events/')))")));
  const ids = Object.keys(db).map(k => (k.match(/\/reflections\/(\d+)$/) || [])[1]).filter(Boolean).sort();
  const out = { db: norm(JSON.stringify(Object.entries(db).sort()), ids), st: norm(await p.r(J('state'))), ls: norm(await p.r("localStorage.getItem('local_stats')||''")), ev: norm(await p.r(J('__ev')), ids), docs: Object.keys(db).length, cards: cards.join('、'), n: cards.length,
    ui: await p.r("[document.getElementById('complete-btn').textContent,document.getElementById('done-banner-sub').textContent,document.getElementById('ai-resp-text').textContent,document.getElementById('share-text').innerText].join('｜')") };
  await p.r("__fake.realLS.clear()"); await p.close(); return out;
}

(async () => {
  const so = await serve(OLD), sn = await serve(NEW);
  // 每個流程、每一版各用一個乾淨的 Chrome（同一個瀏覽器共用假雲端會互相影響）；一次兩個
  const jobs = []; for (const user of ['test-A', null]) for (const n of Object.keys(FLOWS)) jobs.push([user, n]);
  await Promise.all([0, 1].map(async () => { while (jobs.length) {
    const [user, n] = jobs.shift(), b = await launch(); let o, w;
    try { o = await record(b, so.base, user, FLOWS[n]); w = await record(b, sn.base, user, FLOWS[n]); } catch (e) { ck(`${user ? '登入' : '訪客'}｜${n}`, false, e.message); await b.close(); continue; }
    const diff = ['db', 'st', 'ls', 'ev', 'ui', 'cards'].filter(k => o[k] !== w[k]), evs = JSON.parse(w.ev).length;
    ck(`${user ? '登入' : '訪客'}｜${n}：資料、事件、畫面文字和舊版相同`, !diff.length && evs > 5 && (user ? w.docs > 3 : /totalDays":1/.test(w.ls)) && w.n > 0 && !b.errors.length, diff.length ? diff.map(k => `${k}\n   舊 ${o[k].slice(0, 1500)}\n   新 ${w[k].slice(0, 1500)}`).join('\n') : `${w.docs} 份文件、${evs} 筆事件、成就 ${w.n} 張${b.errors.length ? ' 例外 ' + b.errors[0] : ''}`);
    await b.close();
  } }));

  const b = await launch();
  // 逾時：舊版一直等；新版 10 秒後可以領取，晚到的不改畫面
  const hang = async base => { const p = await start(b, base, null); await p.r("window.fetch=()=>new Promise(r=>{window.__late=r})"); await open(p, 'NUM4'); await answer(p); await type(p, '甲'); await p.r("document.getElementById('complete-btn').click()"); return p; };
  const [po, pn] = await Promise.all([hang(so.base), hang(sn.base)]); const t0 = Date.now(), has = p => p.r("!!document.querySelector('#ai-resp .green-btn')");
  await sleep(9000); ck('逾時：9 秒時還在等', !await has(pn)); await pn.until(() => has(pn), 4000); const sec = (Date.now() - t0) / 1000;
  ck('逾時：約 10 秒出現備用文字和領取鈕；舊版還卡著', await has(pn) && sec < 11.5 && !await has(po) && await pn.r("document.getElementById('ai-resp-text').textContent===AI_FALLBACK_TEXT"), `${sec.toFixed(1)} 秒`);
  await pn.r("__late(new Response(JSON.stringify({aiResponse:'晚到'})))"); await sleep(400);
  const last = JSON.parse(await pn.r(J("__ev.filter(e=>e[0]==='ai_response_received')")));
  ck('逾時：晚到的回應不改畫面、不多一筆事件', last.length === 1 && last[0][1].timedOut === true && await pn.r("document.getElementById('ai-resp-text').textContent===AI_FALLBACK_TEXT")); await claim(pn); ck('逾時：照常領到裝備', await shown(pn, 'reward-overlay')); await po.close(); await pn.close();

  // 新接口：只完成、不問 AI
  { const p = await start(b, sn.base, 'test-B'); await open(p, 'NUM4'); await answer(p); await p.r("setReflDraft('只寫不問')"); const res = await p.r('completeChapter().then(JSON.stringify)'); await sleep(2500);
    const c = JSON.parse(await p.r("__fake.realLS.getItem('__fakedb')")), k = Object.keys(c).find(x => /test-B\/chapters\/NUM4$/.test(x));
    ck('只完成不問 AI：請求 0 次、默想有存、沒有 AI 欄位', res === '{"ok":true,"reason":""}' && await p.r('__fake.aiCalls()') === 0 && c[k].reflectionText === '只寫不問' && !('aiResponse' in c[k]), res); await p.close(); }

  // 等 AI 時又改了字、這一章在別處完成了：最新版要存好、字要還在（叩叩 12/28 覆核第 1 條）
  { const p = await start(b, sn.base, 'test-B'); await p.r("window.fetch=()=>new Promise(r=>{window.__late=r})"); await open(p, 'NUM5'); await answer(p); await type(p, '甲'); await p.r("document.getElementById('complete-btn').click()"); await p.until(() => p.r('!!window.__late')); await type(p, '乙，改過'); await p.r("state.completed.NUM5='2026-12-28';__late(new Response(JSON.stringify({aiResponse:'晚'})))"); await sleep(1500);
    const c = JSON.parse(await p.r("__fake.realLS.getItem('__fakedb')")), t = Object.entries(c).filter(([k]) => /test-B\/chapters\/NUM5\/reflections\//.test(k)).map(([, v]) => v.reflectionText).sort();
    const V = "JSON.stringify([document.getElementById('refl-text').value,document.getElementById('done-banner').classList.contains('show'),document.getElementById('complete-btn').disabled])", mid = await p.r(V);
    ck('等 AI 時改字、別處先完成：兩版都存好，字還在，不打斷、可以再按（2026.12.30 起）', t.join('|') === '乙，改過|甲' && mid === '["乙，改過",false,false]', t.join('｜') + ' ' + mid);
    await type(p, '乙，改過，寫完'); await p.r("document.getElementById('complete-btn').click()"); await sleep(1500); const end = await p.r(V), d = JSON.parse(await p.r("__fake.realLS.getItem('__fakedb')")), u = Object.entries(d).filter(([k]) => /test-B\/chapters\/NUM5\/reflections\//.test(k)).map(([, v]) => v.reflectionText).sort();
    ck('……寫好再按一次：最後一版也存好，字還在，顯示已完成', u.join('|') === '乙，改過|乙，改過，寫完|甲' && end === '["乙，改過，寫完",true,true]', u.join('｜') + ' ' + end); await p.close(); }

  // 最長的提示在小手機上也要整句看得到
  { const p = await start(b, sn.base, null); const r = await p.r("(()=>{showToast('⚠️ 帖撒羅尼迦前書 第5章先前寫的默想沒存成功，請重新打開那一章');const t=document.body.lastElementChild,q=t.getBoundingClientRect();t.getAnimations().forEach(a=>{a.pause();a.currentTime=150});const m=t.getBoundingClientRect();t.getAnimations().forEach(a=>a.finish());const e=t.getBoundingClientRect();return JSON.stringify([Math.min(m.left,e.left),Math.max(m.right,e.right),innerWidth,t.scrollWidth,t.clientWidth])})()"), v = JSON.parse(r); ck('長提示不超出畫面（進場動畫中、動畫後）', v[0] >= 0 && v[1] <= v[2] && v[3] <= v[4], r); await p.close(); }

  // 訪客寫到一半去登入，回來照樣能寫、能完成；換人之後不會被歸屬核對擋住
  { const p = await start(b, sn.base, null); await open(p, 'NUM4'); await answer(p); await type(p, '訪客寫的'); await p.r("__fake.login('test-C').then(()=>1)"); await p.until(() => p.r("!!currentUser&&!document.getElementById('login-busy')&&!_notMine()"), 15000); await sleep(600);
    await open(p, 'NUM5'); await answer(p); await type(p, '登入後寫的'); await p.r("document.getElementById('complete-btn').click()"); await claim(p); const ok = await shown(p, 'reward-overlay'); await sleep(2500);
    const c = JSON.parse(await p.r("__fake.realLS.getItem('__fakedb')")), t = Object.entries(c).filter(([k]) => /\/reflections\//.test(k) && /test-C/.test(k)).map(([, v]) => v.reflectionText);
    ck('訪客寫到一半登入：之後照常完成，訪客沒完成的字不會跑進帳號', ok && t.join('|') === '登入後寫的', t.join('｜')); await p.close(); }

  // 切章再回來
  { const p = await start(b, sn.base, null); await open(p, 'NUM4', '想被看見'); await answer(p); await p.r("markAsRead('already')"); await open(p, 'NUM5'); await p.r('interactSkip()'); const n = await p.r('__ev.length'); await open(p, 'NUM4', '想被看見'); await sleep(300);
    ck('切章回來：選擇、已讀、回饋都在', await p.r("document.getElementById('choice-B').classList.contains('selected')&&document.getElementById('choice-A').disabled&&!document.getElementById('complete-btn').disabled&&chapterReadDone&&document.getElementById('choice-feedback').style.display==='block'"));
    if (SHOTS) { await p.r("document.body.classList.remove('day-mismatch');calSelectedDate=findScheduleDate('NUM4');calYear=2026;calMonth=11;updateDayInfoBar(calSelectedDate,+calSelectedDate.slice(8));document.getElementById('choice-feedback').scrollIntoView({block:'center'})"); await sleep(900); await p.shot(`${SHOTS}/back-choice.png`); }
    await open(p, 'NUM5'); await sleep(300); const ev = JSON.parse(await p.r(J(`__ev.slice(${n}).map(e=>e[0])`)));
    ck('切章回來：互動結果在、不重送選擇／互動／已讀事件', await p.r("sessionInteract.result==='skip'&&!!document.querySelector('.ia-result')") && !ev.some(e => /choice_confirm|interact_|read_chapter/.test(e)), ev.join(','));
    ck('切章回來：回饋不重播動畫（所以也不會自己捲下去）', await p.r("!/popIn/.test(document.getElementById('choice-feedback').style.animation)")); await p.close(); }

  // 成就彩帶
  { const p = await start(b, sn.base, null, { reduce: false }), conf = () => p.r("[...document.body.children].filter(e=>/confetti-fall/.test(e.style.cssText)).length");
    await p.r("achievementQueue.push(ACHIEVEMENTS[0],ACHIEVEMENTS[1]);showNextAchievement()"); await sleep(900); const a = await conf(); if (SHOTS) await p.shot(`${SHOTS}/confetti.png`);
    await p.r("closeOverlay('ach-unlock-overlay')"); await p.until(async () => await p.r("document.getElementById('ach-unlock-overlay').classList.contains('show')"), 3000); await sleep(300); const c = await conf(); await p.r("closeOverlay('ach-unlock-overlay')"); await sleep(6500);
    ck('彩帶：成就出現時有；兩張都播完後不留在頁面上', a > 5 && c > a && await conf() === 0, `第一張 ${a} 片、第二張出現後 ${c} 片、最後 0`);
    await p.r("unlockedAchievements[ACHIEVEMENTS[0].key]='2026-01-01';reviewAchievement(ACHIEVEMENTS[0].key)"); await sleep(700); ck('彩帶：回顧舊徽章沒有', await conf() === 0); await p.r("closeOverlay('ach-unlock-overlay')");
    await p.r("openOverlay('reward-overlay');achievementQueue.push(ACHIEVEMENTS[2]);showNextAchievement()"); await sleep(700); const u = await conf(); await p.r('closeReward()'); await sleep(700); ck('彩帶：成就卡被領獎畫面蓋住時先不放，關掉領獎才放', u === 0 && await conf() > 5); await p.close(); }
  ck('以上沒有程式例外', !b.errors.length, b.errors[0] || ''); await b.close(); so.close(); sn.close();

  // LINE 回來時一張圖慢 10 秒：量「頁面開始 → 送出換憑證」
  const slow = async root => { const s = await serve(root, { delay: p => (/\.(webp|png)$/.test(p) ? 10000 : 0) }), b = await launch();
    const p = await b.page(`${s.base}/index.html?code=c&state=s`, { init: "localStorage.setItem('line_state',JSON.stringify({v:'s',t:Date.now()}));localStorage.setItem('login_choice_made','1');addEventListener('DOMContentLoaded',()=>{const i=new Image();i.src='img/slow-test.png?'+Math.random();const im=document.querySelector('img');document.body.appendChild(i);const f=window.fetch;window.fetch=(u,o)=>{if(/line/i.test(String(u))&&!window.__at)window.__at=performance.now();return f(u,o)}},{capture:true,once:true})" });
    await p.until(() => p.outer('!!window.__at'), 15000); const at = await p.outer('window.__at'); await sleep(800); const wel = await p.outer("document.getElementById('welcome-screen').style.display!=='none'&&!document.getElementById('login-busy')&&location.search===''"); await b.close(); s.close(); return [at, wel]; };
for (const d of [OLD, NEW]) require('fs').writeFileSync(`${d}/img/slow-test.png`, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
  const [lo, ln] = await Promise.all([slow(OLD), slow(NEW)]);
  ck('LINE 回來：圖慢 10 秒，舊版被拖住、新版不等圖', lo[0] > 9500 && ln[0] < 3000, `舊 ${(lo[0] / 1000).toFixed(1)} 秒、新 ${(ln[0] / 1000).toFixed(1)} 秒`); ck('LINE 失敗、沒有角色：回到有登入鈕的歡迎畫面', ln[1]);
  console.log(bad ? `\n✖ ${bad} 項沒過` : '\n全部通過'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
