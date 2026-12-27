#!/usr/bin/env node
// 第三版（內框架構）的延伸審查：六位合成玩家、全部裝備、帳號隔離、失敗情境、版面（2026-12-23）。
// 用法：node tools/phase7/check-lab-extra.js <實驗站 repo> <版本>　　對照標準＝正式 core.js＋相容層 view-model.js，不用對方自己的規則判自己。
'use strict';
const fs = require('fs'), path = require('path'), { serve, launch, sleep } = require('./lab-browser.js'), { helper } = require('./check-lab-frame.js');
const ROOT = path.join(__dirname, '..', '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), [repo, ver] = process.argv.slice(2);
(0, eval)(read('schedule.js')); Object.assign(globalThis, new Function(read('content.js') + ';return { CHAPTERS, BOOKS, CHARACTERS };')());
const core = require('../../core.js'); core.resetChapterIndex(); const vm = require('./view-model.js');
const PL = JSON.parse(read('docs/integration/phase6-examples/players.json')).玩家, app = read('app.js'), ACH = new Function(app.slice(app.indexOf('const ACHIEVEMENTS = ['), app.indexOf('// Local unlocked state')) + ';return ACHIEVEMENTS;')();
const say = (ok, t, d = '') => console.log(`${ok === null ? '·' : ok ? '✔' : '✖'} ${t}${d ? '\n     ' + d : ''}`), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
async function on(q, fn, opt = {}, pg = {}) { const sv = await serve(repo, opt), b = await launch(); try { const h = helper(await b.page(`${sv.base}/${ver}/?${q}`, pg)); if (!opt.raw) await h.ready(); await sleep(200); await fn(h, b, sv); } catch (e) { say(false, '流程走不下去', e.message); } await b.close(); sv.close(); }
(async () => {
  // A. 六位合成玩家：畫面推導 vs 正式規則
  await on('who=guest', async h => { for (const [name, p] of Object.entries(PL)) {
    const id = name[0]; await h.s(`act('who:${id}')`); const un = ((p.雲端 || {})['achievements/data'] || {}).unlockedAt || {};
    const g = JSON.parse(await h.s(`JSON.stringify({s,days:days(),j:byDate(),un:unlocked(),w:Object.fromEntries(Object.keys(field).map(k=>[k,[!!worn()[k],candidates(k).length]])),a:awardList().filter(a=>account.unlocks[a.key]).map(a=>a.key).sort(),notes:Object.keys(account.notes)})`));
    const today = '2027-01-01', v = vm.buildHomeView(p.state, { today, achievements: ACH, unlockedAt: un }), bad = [];
    const strip = s => ({ ...s, items: s.items.map(({ desc, ...i }) => i) }); for (const k of Object.keys(p.state)) if (!eq(strip(p.state)[k], g.s[k])) bad.push('存檔欄位 ' + k);
    if (g.days !== v.days) bad.push('天數'); if (!eq(g.j, v.journey)) bad.push('旅程順序'); if (g.un !== v.wardrobe.homeEntry) bad.push('衣櫃門檻');
    for (const k of Object.keys(g.w)) { const o = v.outfit[k]; if (g.w[k][0] !== (o.status !== 'empty')) bad.push(`${k} 有沒有穿`); if (o.status !== 'empty' && g.w[k][1] !== o.sources.length) bad.push(`${k} 來源數`); }
    if (!eq(g.a, Object.keys(un).sort())) bad.push(`成就：畫面 ${g.a} ／正式 ${Object.keys(un)}`);
    say(!bad.length, `玩家 ${name}：${v.days} 天、${v.chaptersDone} 章、裝備 ${v.items.length} 件`, bad.join('；'));
  } });
  // B. 全部裝備逐件穿、卸
  await on('who=300', async h => {
    const all = CHAPTERS.flatMap(c => [c.baseItem, c.bonusItem].map(d => ({ ...core.resolveItem(d, 'n'), chapter: c.chapter }))).concat(['m', 'f', 'n'].flatMap(g => core.starterItems(g).map(i => ({ ...i, chapter: 'starter' })))).map(({ slot, name, emoji, chapter }) => ({ slot, name, emoji, chapter }));
    const r = JSON.parse(await h.s(`(()=>{const all=${JSON.stringify(all)},bad=[];const keep=s.items;s.items=all;act('traveler');act('closet');all.forEach((it,i)=>{slot=it.slot;picked=i;trial=worn();trial[slot]=it;dress('wardrobe');const n=root.textContent.includes(it.name);wear();const saved=s[field[it.slot]]===(it.slot==='title'?it.name:it.emoji),shown=!!worn()[it.slot],off=!!root.querySelector('[data-do="remove"]');if(place==='celebrate'){dress('wardrobe')}if(!n||!saved||!shown)bad.push([it.slot+it.emoji+it.name,it.chapter,!n&&'名字沒列',!saved&&'沒寫進存檔',!shown&&'穿了卻被當成沒穿'].filter(Boolean).join(' '))});s.items=keep;return JSON.stringify(bad)})()`));
    say(!r.length, `全部 ${all.length} 件逐件穿上：名字列得出、寫進存檔、畫面認得`, r.join('；'));
  });
  // C. 帳號隔離
  await on('who=member&day=2', async h => {
    const T = '甲的私密句子XYZ'; await h.tap('direct'); await h.tap('question'); await h.tap('choice:B'); await h.tap('confirm'); await h.tap('reflect'); await h.type('#note', T);
    await h.tap('help'); await h.tap('opt:mood:0'); await h.tap('opt:category:0'); await h.tap('opt:identity:1'); await h.tap('opt:reply:0'); await h.type('#feedback', T + '求助'); await h.tap('send'); await h.tap('close'); say(await h.s(`document.querySelector('#note').value`) === T, '中途求助再回來，默想草稿還在');
    await h.tap('settings'); await h.tap('size:lg'); await h.tap('settings'); say(await h.s(`document.querySelector('#note')?.value`) === T, '中途改字級再回來，默想草稿還在');
    await h.tap('submit'); await h.s(`act('home')`); await h.tap('players'); await h.tap('who:30'); let seen = '';
    for (const v of ['home', 'direct', 'history', 'diary', 'traveler', 'closet', 'awards', 'recap', 'continue', 'reflect']) { try { await h.s(`act('${v}')`); } catch {} await sleep(60); if ((await h.s(`document.documentElement.outerHTML+[...document.querySelectorAll('textarea')].map(e=>e.value)`)).includes(T)) seen += v + ' '; }
    await h.s(`act('home')`); await h.tap('help'); seen += await h.has('[data-do="inbox"]') ? '（丙有我的留言鈕）' : ''; await h.tap('inbox').catch(() => {}); if ((await h.voice()).includes(T)) seen += '我的留言 '; await h.tap('close');
    const dirty = await h.s(`JSON.stringify([!!run.note,s.completed.NUM9||'',account.threads.length])`); say(!seen.replace('（丙有我的留言鈕）', '') && dirty === '[false,"",0]', '甲寫到一半換成乙：乙的 10 個畫面與留言都看不到甲的字，也沒被算完成', seen + dirty);
  });
  await on('who=member&day=2', async h => { // 慢回應：甲的導讀還在下載就換人換章
    await h.s(`act('direct')`); await h.s(`act('who:guest')`); await h.s(`act('direct')`); const a = await h.text(); await sleep(3500); const b = await h.text();
    say(b.includes('出埃及記') && !b.includes('民數記 第9章'), '慢網路下換人換章，前一章的內容不會跑進新畫面', b.slice(0, 40));
  }, { delay: p => (/books\/NUM/.test(p) ? 1500 : 0) });
  await on('who=member&day=4', async h => { // 連點領取、同日兩章
    const g = () => h.s(`JSON.stringify([s.xp+100*s.level,days(),Object.keys(s.completed).length,s.items.length,account.stats.totalDays||0])`).then(JSON.parse), a = await g(); await h.tap('direct'); await h.tap('question'); await h.tap('choice:A'); await h.tap('confirm'); await h.tap('reflect'); await h.tap('submit');
    await h.s(`(()=>{const b=document.querySelector('[data-do=claim]');b.click();b.click();act('claim')})()`); const b = await g(); await h.s(`act('home')`); await h.finish('（虛構）', false); const c = await g();
    say(b[0] - a[0] === 20 && b[2] - a[2] === 1 && b[3] - a[3] === 1 && c[0] - b[0] === 35 && c[1] - a[1] === 1 && c[2] - a[2] === 2 && c[3] - b[3] === 2, '連點領取只算一次；同日兩章各自領獎、天數只加一', `[經驗,天,章,裝備,次數] ${a} → ${b} → ${c}`);
  });
  // D. 失敗情境
  const imgs = p => /\.(webp|png|svg)$/.test(p);
  await on('who=guest', async (h, b) => { await h.finish('（虛構）', true); const t = await h.text(); say(/今天的收藏/.test(t) && !b.errors.length, '圖片全部載不到：仍能從頭走到領獎', b.errors[0]); }, { block: imgs });
  await on('who=guest', async (h, b) => { await h.tap('direct'); await h.until(() => h.has('[data-do="readnow"]')); const t = await h.text(); say(/導讀尚未載入/.test(t) && t.includes('讀整章'), '單卷內容載不到：金句還在、可以重試', t.slice(-60)); await h.s(`act('question')`).catch(e => say(null, '　此時沒有「走進情境」按鈕，今天這章無法完成（正式版沒有這個相依）')); }, { block: p => /books\//.test(p) });
  await on('who=guest', async h => { await sleep(1500); const t = await h.text(); say(/重新整理/.test(t), '主目錄載不到：不是空白，有文字請人重新整理', t + '｜有沒有按鈕：' + await h.s(`!!document.querySelector('button')`)); }, { block: p => /catalog\.js/.test(p), raw: true });
  // E. 版面：三種寬度、最大字、各畫面
  for (const [w, hh] of [[390, 844], [360, 740], [320, 568], [844, 390]]) await on('who=E&size=lg', async h => { const bad = [];
    for (const v of ['home', 'week', 'players', 'history', 'traveler', 'closet', 'bag', 'awards', 'people', 'books', 'diary', 'settings', 'guide', 'direct', 'question', 'story:ROM2', 'recap', 'full']) { await h.s(`act('${v}')`); await sleep(v === 'direct' ? 700 : 60);
      const r = JSON.parse(await h.s(`(()=>{const vis=e=>e.getClientRects().length&&e.getBoundingClientRect().width>1;const small=[...document.querySelectorAll('button,a,summary')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.width<43.5||r.height<43.5}).map(e=>e.dataset.do||e.textContent.slice(0,8));const tiny=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<14).length;return JSON.stringify({small,tiny,over:document.documentElement.scrollWidth-innerWidth,alt:[...document.images].filter(i=>!i.hasAttribute('alt')).length})})()`));
      if (r.small.length || r.tiny || r.over > 0 || r.alt) bad.push(`${v} ${JSON.stringify(r)}`); }
    say(!bad.length, `版面 ${w}×${hh}、大字、18 個畫面：按鈕 ≥44、字 ≥14、不橫向溢出、圖有替代文字`, bad.join('\n     ')); }, {}, { w, h: hh });
  process.exit(0);
})();
