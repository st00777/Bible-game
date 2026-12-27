#!/usr/bin/env node
// 第四版三項修正的獨立複審（2026-12-23）：月曆補讀、情境題鎖定、六處文字與求助提醒。
// 用法：node tools/phase7/check-lab-r4.js <實驗站 repo> <版本，如 v/2026-12-23-seven-days-r4> [截圖資料夾]
// 標準＝正式 core.js＋schedule.js＋content.js，不用對方自己的規則判自己；用觸控點畫面走。
'use strict';
const fs = require('fs'), path = require('path'), { serve, launch, sleep } = require('./lab-browser.js'), [repo, ver, shots] = process.argv.slice(2), { helper } = require('./check-lab-frame.js');
const ROOT = path.join(__dirname, '..', '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
(0, eval)(read('schedule.js')); Object.assign(globalThis, new Function(read('content.js') + ';return { CHAPTERS, BOOKS, CHARACTERS };')());
const core = require('../../core.js'); core.resetChapterIndex(); const { getScheduleChapters, getChapter, chapterKey, chapterFull, totalDevotionDays, findScheduleDate } = core;
let fails = 0; const say = (ok, t, d = '') => { if (!ok) fails++; console.log(`${ok ? '✔' : '✖'} ${t}${d ? '\n     ' + d : ''}`); };
async function on(q, fn, pg = {}, mutate) { const sv = await serve(repo, mutate ? { mutate } : {}), b = await launch(); try { const h = helper(await b.page(`${sv.base}/${ver}/?${q}`, pg)); if (!await h.ready()) throw Error('畫面沒有打開'); await sleep(200); await fn(h, b); if (b.errors.length) say(false, '程式錯誤', b.errors[0]); } catch (e) { say(false, '流程走不下去', e.message); } await b.close(); sv.close(); }
const shot = async (h, n) => { if (shots) { await sleep(400); await h.shot(path.join(shots, n + '.png')); } };
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

// 月曆逐日對照：回傳所有和正式規則不同的日期。每一天都真的打開那一天，再讀畫面上的字
async function calendarDiff(h) {
  const today = '2027-01-03', done = JSON.parse(await h.s(`JSON.stringify(s.completed)`)), days = Object.keys(SCHEDULE).sort(), first = days[0].slice(0, 7) + '-01', out = []; let n = 0;
  const list = []; for (let d = first; d <= '2027-01-31'; d = addDays(d, 1)) list.push(d);
  const got = JSON.parse(await h.s(`JSON.stringify(${JSON.stringify(list)}.map(d=>{calendar(d);const cell=document.querySelector('[data-do="pickDate:'+d+'"]'),cells=[...document.querySelectorAll('.calCell')];return {d,row:cell&&(cells.indexOf(cell)+[...document.querySelectorAll('.dateGrid > i')].length)%7,mark:cell&&(cell.classList.contains('complete')?'完成':cell.classList.contains('part')?'部分':''),now:cell&&cell.hasAttribute('aria-current'),rows:[...document.querySelectorAll('.calendarInfo [data-do^="calendarRead:"]')].map(e=>[e.dataset.do.slice(13),e.innerText.replace(/\\s+/g,' ').trim()]),text:document.querySelector('.calendarInfo').innerText,clock:date()}}))`));
  for (const g of got) { n++;
    const all = getScheduleChapters(g.d), av = all.filter(c => getChapter(c)), k = av.filter(c => done[chapterKey(c)]).length, bad = [];
    const verb = g.d < today ? '補讀' : g.d > today ? '提前靈修' : '開始靈修', rows = av.map(c => [chapterKey(c), chapterFull(c), done[chapterKey(c)] ? '已完成 · 重新閱讀' : verb]);
    if (g.row !== new Date(g.d + 'T00:00:00Z').getUTCDay()) bad.push('星期欄位'); if (g.mark !== (av.length && k === av.length ? '完成' : k ? '部分' : '')) bad.push('標記 ' + g.mark); if (g.now !== (g.d === today)) bad.push('今天標記');
    if (g.rows.length !== rows.length || rows.some(([a, b, c], i) => g.rows[i][0] !== a || !g.rows[i][1].includes(b) || !g.rows[i][1].includes(c))) bad.push('章節列 ' + JSON.stringify(g.rows)); if (!all.length && !/沒有讀經進度/.test(g.text)) bad.push('空白日沒說明'); if (g.clock !== today) bad.push('改到今天');
    if (bad.length) out.push(g.d + ' ' + bad.join('、')); }
  return { n, out };
}
(async () => {
  console.log('— 第 2 項：月曆與補讀');
  await on('who=member&day=4', async h => { // 完成紀錄故意做成：單章、合併日只讀一章、合併日全讀、數字鍵（徒）、提前讀
    await h.s(`Object.assign(s.completed,{'26':'2026-12-20',NUM18:'2026-12-31',NUM20:'2027-01-01',NUM21:'2027-01-02',NUM26:'2027-01-02'});home()`);
    const r = await calendarDiff(h); say(!r.out.length && r.n > 270, `逐日對照正式排程與完成狀態：${r.n} 天全部相同`, r.out.slice(0, 5).join('\n     '));
  });
  await on('who=member&day=4', async h => { const r = (await h.s(`Object.assign(s.completed,{NUM18:'2026-12-31'});home()`), await calendarDiff(h)); say(r.out.length > 0, `改壞對照：把「補讀」改成別的字，抓得到（${r.out.length} 天）`); }, {}, (f, t) => f.endsWith('calendar.js') ? t.replace(`?'補讀':`, `?'逾期':`) : t);
  await on('who=member&day=4', async h => {
    const lit = () => h.s(`JSON.stringify([...document.querySelectorAll('.recent li')].map(e=>[e.querySelector('time').dateTime,e.classList.contains('lit')]))`).then(JSON.parse);
    const before = JSON.parse(await h.s(`JSON.stringify([date(),s.completed])`)), a = await lit(), want = Array.from({ length: 7 }, (_, i) => addDays('2027-01-03', i - 6)); await shot(h, 'home');
    say(JSON.stringify(a.map(x => x[0])) === JSON.stringify(want) && a.every(x => x[1] === Object.values(before[1]).includes(x[0])), '首頁最近七天＝到今天為止的七個日期，亮燈＝那天有完成');
    say(await h.s(`(()=>{const b=JSON.stringify([date(),chosen,place]);document.querySelectorAll('.recent *').forEach(e=>e.click());return b===JSON.stringify([date(),chosen,place])&&!document.querySelector('.recent button,.recent [data-do]')})()`), '最近七天點了不會換日，也沒有按鈕');
    const tally = () => h.s(`JSON.stringify([days(),s.streak,Object.keys(s.completed).length])`).then(JSON.parse), t0 = await tally();
    await h.tap('calendar'); await shot(h, 'calendar'); await h.tap('month:-1'); await h.tap('pickDate:2026-12-31'); await shot(h, 'merged'); await h.tap('calendarRead:NUM18'); const t = await h.text(); say(/12\/31 排程\s*補讀/.test(t), '從月曆點過去的日子，閱讀頁標明「補讀」');
    await h.tap('question'); await h.tap('choice:B'); await h.tap('confirm'); await h.tap('reflect'); await h.tap('submit'); await h.tap('claim'); if (await h.has('[data-do="after:prize"]')) await h.tap('after:prize');
    const s1 = JSON.parse(await h.s(`JSON.stringify([date(),s.completed.NUM18,account.stats.makeupCount||0])`)); say(s1[0] === '2027-01-03' && s1[1] === '2027-01-03' && s1[2] === 1, '補讀完成記在今天，不改今天、補讀次數加一', JSON.stringify(s1));
    await h.tap('calendarRead:NUM19'); await h.tap('question'); if (await h.has('[data-do="skip"]')) await h.tap('skip'); else { await h.tap('choice:A'); await h.tap('confirm'); } await h.tap('reflect'); await h.tap('submit'); await h.tap('claim'); if (await h.has('[data-do="after:prize"]')) await h.tap('after:prize'); await h.tap('calendarBack:2026-12-31');
    const t1 = await tally(), at = JSON.parse(await h.s(`JSON.stringify([s.completed.NUM18,s.completed.NUM19])`)); say(at.every(x => x === '2027-01-03') && t1[0] - t0[0] === 1 && t1[1] - t0[1] === 1 && t1[2] - t0[2] === 2, '兩章都記在今天；累積天數與 streak 各只加一、章數加二', `[天,streak,章] ${t0} → ${t1}`);
    const done = JSON.parse(await h.s(`JSON.stringify(s.completed)`)), d = await h.s(`days()`), cell = await h.s(`document.querySelector('[data-do="pickDate:2026-12-31"]').className`); say(d === totalDevotionDays(done) && /complete/.test(cell), '合併日兩章補完：那格打勾，累積天數與正式算法相同', `${d} 天｜${cell}`);
    await h.tap('home'); const b = await lit(); say(b[6][1] && b.filter((x, i) => x[1] !== a[i][1]).length === (a[6][1] ? 0 : 1), '回首頁：只有今天那一格新亮');
  });
  await on('who=guest&day=2', async h => { // 正式入口的每一條路都找得到月曆
    const where = []; for (const v of ['home', 'history', 'week']) { await h.s(`act('${v}')`); if (await h.has('[data-do="calendar"]')) where.push(v); } say(where.length === 3, '首頁、旅程回顧、試玩工具都有月曆入口', where.join('、'));
  });

  console.log('— 第 4 項：情境題確認後鎖定');
  const locked = `(()=>JSON.stringify([place,run.choice,!!document.querySelector('[data-do^="choice:"],[data-do="confirm"]'),root.innerText.includes(c.d.responses.D)]))()`, isLocked = async h => { const [p, c, btn, txt] = JSON.parse(await h.s(locked)); return p === 'response' && c === 'D' && !btn && txt; };
  await on('who=member&day=2', async h => {
    await h.tap('direct'); await h.tap('question'); await h.tap('choice:B'); await h.tap('choice:D'); say(await h.s(`run.choice`) === 'D', '確認前可以改選'); await shot(h, 'question'); await h.tap('confirm'); await shot(h, 'response'); say(await isLocked(h), '確認後只剩 D 的回應，沒有「回去改選」');
    const key = await h.s(`c.n`), vol = key.replace(/\d+$/, ''), day = findScheduleDate(getChapter(key).chapter), bad = []; let steps = 0;
    // [點哪裡, 點完應該在哪個畫面]；只准點，不准用程式代替；每一步都驗畫面，中途沒到就算失敗
    const paths = { '返回再進': [['back', 'read'], ['question', 'response']], '回看經文再進': [['readnow', 'read'], ['question', 'response']], '進默想再返回': [['reflect', 'reflect'], ['back', 'response']], '首頁直接閱讀再進': [['home', 'home'], ['direct', 'read'], ['question', 'response']],
      '從月曆進同一章': [['home', 'home'], ['calendar', 'calendar'], ...(day.slice(0, 7) === '2027-01' ? [] : [['month:-1', 'calendar']]), ['pickDate:' + day, 'calendar'], ['calendarRead:' + key, 'read'], ['question', 'response']], '從書卷進同一章': [['home', 'home'], ['history', 'history'], ['books', 'books'], ['volume:' + vol, 'volume'], ['story:' + key, 'story'], ['enter:' + key, 'read'], ['question', 'response']],
      '繼續剛才的靈修再返回': [['home', 'home'], ['continue', 'reflect'], ['back', 'response']], '換字級': [['settings', 'settings'], ['size:lg', 'settings'], ['back', 'response']], '開關求助': [['help', 'response', true], ['close', 'response', false]] };
    for (const [name, list] of Object.entries(paths)) { try { for (const [a, place, box] of list) { await h.tap(a); steps++; const at = JSON.parse(await h.s(`JSON.stringify([place,c.n,voiceBox.open])`)); if (at[0] !== place || (place === 'read' && at[1] !== key) || (box !== undefined && at[2] !== box)) throw Error(`點 ${a} 後在 ${at}，應在 ${place}`); } if (!await isLocked(h)) throw Error('沒鎖住 ' + await h.s(locked)); } catch (e) { bad.push(name + '：' + e.message); await h.s(`act('close')`).catch(() => {}); await h.s(`response()`); } }
    say(!bad.length && steps > 25, `九條回頭路逐步點過（${steps} 步）都改不了：${Object.keys(paths).join('、')}`, bad.join('；'));
    await h.s(`act('choice:A');act('confirm');act('question');act('choice:B')`); say(await isLocked(h), '直接呼叫程式也改不了');
    await h.tap('home'); await h.tap('players'); await h.tap('who:30'); await h.s(`day=1;chosen=today();home()`); await h.tap('direct'); await h.tap('question'); say(await h.s(`place==='question'&&!run.choice`), '換成另一位旅人：可以自己選，看不到前一位的選擇');
    await h.s(`act('who:member');day=1;chosen=today();home()`); await h.tap('direct'); await h.tap('question'); say(await isLocked(h), '換回來仍是原本的選擇');
    await h.tap('reflect'); await h.tap('submit'); await h.tap('claim'); say(await h.s(`account.notes['${key}'].choiceSelected`) === 'D', '領取時存下的就是確認的那一項');
  });
  await on('who=member&day=2', async h => { await h.tap('direct'); await h.tap('question'); await h.tap('choice:D'); await h.tap('confirm'); await h.tap('back'); await h.tap('question'); say(!await isLocked(h), '改壞對照：拿掉記錄，抓得到'); }, {}, (f, t) => f.endsWith('r4/app.js') ? t.replace(`confirmations().set(c.n,run.choice);`, `run.confirmed=false;`).replace(`const choice=confirmations().get(c.n)`, `const choice=null`) : t);

  console.log('— 第 7 項：畫面上實際出現的字');
  const want = { PHM1: [['阿尼西謀'], ['阿尼西母']], COL4: [['阿尼西謀'], ['阿尼西母']], NUM20: [['因為你們不信我，不在以色列人眼前尊我為聖', '這裡不下結論'], ['聽到不能領會眾']], EXO14: [['耶和華用大東風使海水退去', '百姓走過乾地'], ['一夜東風過後']], LEV19: [['愛人如己', '愛他如己', '同居的外人'], ['讀到鄰舍']], ROM11: [['不是你托著根，乃是根托著你', '若不是長久不信'], ['默默托住你']], ROM12: [['3–8 節分工，13 節款待客人，20 節給仇敵吃喝'], ['9–13 節看待客']], NUM21: [['許多人被咬死'], []] };
  // 只算玩家看得見的字（innerText），導讀沒載完就算失敗；陪伴句要真的寫默想走到回應頁才看得到
  for (const [k, [yes, no]] of Object.entries(want)) await on('who=member', async h => {
    let t = ''; await h.s(`act('enter:${k}')`); if (!await h.until(() => h.s(`!!document.querySelector('#guide h2,#guide h3')&&!/尚未載入|正在/.test(document.querySelector('#guide').innerText)`), 10000)) throw Error(k + ' 導讀沒載完');
    await h.s(`document.querySelectorAll('details').forEach(d=>d.open=true)`); await sleep(150); t += await h.s(`root.innerText`);
    await h.tap('question'); t += await h.s(`root.innerText`); if (await h.has('[data-do="skip"]')) await h.tap('skip'); else { await h.tap('choice:A'); await h.tap('confirm'); } await h.tap('reflect'); await h.type('#note', '（虛構）'); await h.tap('submit'); if (await h.s(`place`) !== 'reply') throw Error(k + ' 沒走到回應頁'); t += await h.s(`root.innerText`);
    await h.s(`artPage('${k}')`); t += await h.s(`root.innerText`);
    const miss = yes.filter(x => !t.includes(x)), left = no.filter(x => t.includes(x)); say(!miss.length && !left.length, k + '：新句子看得到、舊句子不見了', [...miss.map(x => '缺「' + x + '」'), ...left.map(x => '還有「' + x + '」')].join('；'));
  });
  await on('who=member', async h => { await h.s(`act('enter:PHM1')`); await h.until(() => h.has('#guide h3,#guide h2')); await h.s(`document.querySelectorAll('details').forEach(d=>d.open=true)`); say(!(await h.s(`root.innerText`)).includes('阿尼西謀保') && (await h.s(`root.innerText`)).includes('阿尼西母'), '改壞對照：換回舊人名，抓得到'); }, {}, (f, t) => f.endsWith('r4/chapters.js') ? t.replaceAll('阿尼西謀', '阿尼西母') : t);

  console.log('— 求助提醒（ADR 0007 第十二輪）');
  const line = '急需有人陪，請直接聯絡牧者或小組長'; say(read('bible-game-v2.html').includes(line), '正式版 dev 用的是同一句');
  for (const [w, hh] of [[320, 568], [390, 844], [844, 390]]) await on('who=guest&size=lg', async h => { await h.tap('help'); await sleep(150); const r = JSON.parse(await h.s(`(()=>{const e=[...voiceBox.querySelectorAll('p')].find(e=>e.textContent.trim()==='${line}');if(!e)return '[]';const r=e.getBoundingClientRect(),v=voiceBox.getBoundingClientRect();return JSON.stringify([voiceBox.scrollTop,r.top>=v.top&&r.bottom<=Math.min(v.bottom,innerHeight)])})()`)); await shot(h, 'care' + w); say(r[0] === 0 && r[1], `${w}×${hh} 最大字：打開就看得到，不必捲動`); }, { w, h: hh });
  for (const [w, hh] of [[844, 390], [390, 844], [320, 568]]) await on('who=300&day=4&size=lg', async h => { await shot(h, 'home' + w); await h.tap('traveler'); await h.tap('closet'); await h.tap('slot:body'); await shot(h, 'gear' + w); await h.s(`act('calendar')`); await shot(h, 'cal' + w); }, { w, h: hh });
  console.log(fails ? `\n有 ${fails} 項不符` : '\n全部符合'); process.exit(fails ? 1 : 0);
})();
