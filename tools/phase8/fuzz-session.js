// 亂數排列事件順序，檢查默想與完成（B-CC，2026-12-28）：打字、清空、切章、問 AI、完成、別處先完成、斷網、登入通知晚到、換帳號、別的分頁換帳號…
// 不變條件：不丟字（已完成的章恢復連線後一定要存到；沒完成的可以還在輸入欄）、不存錯人、不存錯章、已完成後的字不另存、同一版不存兩篇、
// 不重複計分、身分沒確認不計分、默想獎勵和有沒有寫一致、兩邊都存不進時看得到那一版、最後一定完成得了、原畫面的按鈕不會卡住、
// 背包和獎勵一致、自己清掉的字不再被存、沒有漏接的錯誤。
// 沒涵蓋：互動章、已讀、真的手機與雲端（另由 check-session-split.js 與存檔情境驗）。
// 用法：node tools/phase8/fuzz-session.js [秒數=60] [起始編號=1] [要測的 app.js]；失敗會印編號與步驟，同編號可重跑。
// 假環境直接取自 test/session-split.test.js，不另抄一份。
const fs = require('fs'), path = require('path');
const SEC = +(process.argv[2] || 60), FROM = +(process.argv[3] || 1), APP = process.argv[4];
const file = path.join(__dirname, '../../test/session-split.test.js'), src = fs.readFileSync(file, 'utf8');
let head = src.slice(0, src.indexOf("test('只完成、不問 AI"));
if (APP) head = head.replace("path.join(ROOT, 'app.js')", JSON.stringify(path.resolve(APP)));
const { world, tick } = new Function('require', '__dirname', head + '\nreturn { world, tick };')(p => require(p.startsWith('.') ? path.join(path.dirname(file), p) : p), path.dirname(file));
// mulberry32：相鄰的編號也會排出完全不同的順序
function rng(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const CH = ['NUM4', 'NUM5'], errs = [];
async function one(seed) {
  const R = rng(seed), pick = a => a[Math.floor(R() * a.length)], x = world({ uid: 'u1' }), bad = [], ok = [];
  const churn = R() < .4;
  let n = 0, holds = [], person = 'u1', opener = 'u1', told = false, openDone = false, seen, lastFin = null;
  const w = x.w, ta = x.el('refl-text'), cur = () => w.selectedChapter, sess = () => x.run('_chapterSession');
  // 假雲端與假手機：記下真正存成功的（人、章、編號、文字）
  const started = new Set(), gone = new Set();   // gone：還沒送出就被自己清掉或改掉的字，之後不該再被存
  const drop = () => { const t = ta.value.trim(); if (typed[t] && !started.has(t) && !openDone && !told && !w.isChapterDone(cur())) gone.add(t); };
  w._writeReflDoc = async (uid, it) => { started.add(it.text); if (x.net.hold) await new Promise(r => holds.push(r)); if (x.net.save !== 'cloud') throw Error('down'); ok.push([uid, it.text, it.id, it.key]); };
  w._writeReflPending = (uid, l) => { if (x.net.save === false) return false; if (l.length) { const it = l.at(-1); ok.push([uid, it.text, it.id, it.key]); } return true; };
  w.showConfirm = async () => { if (R() < .3) w.done.add(cur()); return R() < .5; };
  x.net.fetch = o => new Promise((res, rej) => { o.signal.addEventListener('abort', () => rej(Error('abort'))); holds.push(() => res({ json: async () => ({ aiResponse: 'AI' }) })); });
  const rel = () => { const h = holds; holds = []; h.forEach(f => f()); };
  const typed = {}, need = {}, rew = {};   // need：每人每章，最後一次在「還沒完成、也還沒被告知完成」時打的字
  const mem = { u1: { done: w.done, completed: w.state.completed, items: w.state.items } }, wrote = {};   // 每個人各自的進度，換回來還在
  // person＝這一頁記憶體裡的進度是誰；w.owner＝手機上記的是誰（別的分頁會改）；w.currentUser＝雲端登入的是誰。三個可以各自不同步
  w._ownerDrifted = () => w.owner !== person;
  const mine = () => person === opener && w.owner === person;
  // 畫面重開過（含完成後自動重畫）就重新看：誰開的、完成了沒。換了人才重開，前一個人沒存的字照規定丟掉
  const sync = () => { if (sess() === seen) return; seen = sess(); if (person !== opener) for (const k in need) delete need[k]; opener = person; openDone = w.isChapterDone(cur()); told = false; };
  // 走真的換章入口：正在完成、或歸屬對不上時不會換，畫面和字都不能動
  const open = c => { const s = sess(), t = ta.value, off = w.owner !== person; x.openReal(c); if (off && (sess() !== s || ta.value !== t)) bad.push('歸屬對不上還能換章'); sync(); };
  w.saveChapterRecord = (ch, c, has, read, t) => {
    const k = person + ch; rew[k] = (rew[k] || 0) + 1; lastFin = { has, t }; wrote[k] = !!ta.value.trim();
    if ((t || '') !== ta.value.trim()) bad.push('章紀錄和輸入欄不同 ' + t);
    if (w.done.has(ch)) bad.push('計分給已完成 ' + ch); if ((w.currentUser ? w.currentUser.uid : 'guest') !== person) bad.push('身分未定就計分'); if (!mine()) bad.push('替別人計分');
    if (has !== !!t) bad.push('有沒有寫不一致 ' + t); if (t && (typed[t].who !== person || typed[t].ch !== ch)) bad.push('章紀錄寫錯 ' + t); if (t && need[k] && need[k] !== t) bad.push('章紀錄不是最新版 ' + t);
    if (person === 'guest') delete need[k];   // 訪客沒有默想歷史，自己完成時字跟著章紀錄走
  };
  w.showReward = (item, bonus, has) => { if (!lastFin || !!has !== lastFin.has || !!bonus !== !!has) bad.push('發錯獎 ' + has); };
  sync();
  const acts = {
    type() { sync(); if (ta.readOnly || !mine()) return; const t = person + ':' + (++n), late = openDone || told || !!w.state.completed[cur()]; drop(); ta.value = t; typed[t] = { who: person, ch: cur(), late }; if (!late) need[person + cur()] = t; },
    clear() { sync(); if (ta.readOnly || !mine()) return; drop(); ta.value = ''; if (!openDone && !told) delete need[person + cur()]; else if (person === 'guest') delete need[person + cur()]; },
    pickA() { x.run("confirmChoice('A')"); }, go() { if (!x.el('complete-btn').disabled) x.run('completeDevotional()'); },
    claim() { const b = x.el('ai-resp').children.at(-1); if (b && b.onclick && x.el('ai-resp').classList.contains('show')) b.onclick(); },
    ask() { x.run('askCompanion()'); }, saveR() { x.run('saveReflection()'); },
    comp() { const s = sess(), p = person; x.run('completeChapter()').then(r => { if (r.reason === 'done' && s === sess() && p === opener) told = true; }); },
    sw() { open(cur() === 'NUM4' ? 'NUM5' : 'NUM4'); }, re() { open(cur()); }, elsewhere() { w.done.add(pick(CH)); if (R() < .7) x.run("homeChanged('sync')"); }, away() { w.document.hidden = true; w.events[pick(['pagehide', 'visibilitychange'])].forEach(f => f()); w.document.hidden = false; }, rel, hold() { x.net.hold = !x.net.hold; }, net() { x.net.save = pick(['cloud', 'phone', false]); },
    late() { const who = pick(person === 'guest' ? [null] : [null, person, person === 'u1' ? 'u2' : 'u1']); w.currentUser = who && { uid: who }; w._authSeq++; },   // 雲端登入還沒到、到了、或是另一個人
    tab() { w.owner = pick(['u1', 'u2']); },   // 別的分頁換了人，這一頁還沒跟上
    swap() {   // 換帳號、登出成訪客、再換回來；有時還沒重新開章就又做別的
      if (!churn && R() < .5) return; person = churn ? (person === 'u1' ? 'u2' : 'u1') : pick(['u1', 'u2', 'guest'].filter(p => p !== person)); w.currentUser = person === 'guest' ? null : { uid: person }; w.owner = person; w._authSeq++;
      const m = mem[person] ||= { done: new Set(churn || R() < .5 ? ['NUM4'] : []), completed: {}, items: [] }; w.done = m.done; w.state.completed = m.completed; w.state.items = m.items; x.run('_dropCeremony()'); if (!churn && R() < .5) open('NUM4');
    },
  };
  // 四成專門練「畫面沒重開就換到別人、再換回來」：換人多、開章少
  const names = churn ? ['type', 'type', 'clear', 'pickA', 'go', 'go', 'claim', 'claim', 'ask', 'comp', 'rel', 'rel', 'swap', 'swap', 'swap', 'tab', 'tab', 'elsewhere', 'sw', 'hold'] : Object.keys(acts), steps = [];
  for (let i = 0; i < 30; i++) { const a = pick(names); steps.push(a); acts[a](); await null; if (R() < .7) await tick(); sync(); }
  // 收尾：身分確認、手上的都放掉
  const settle = async () => { for (let i = 0; i < 4; i++) { rel(); await tick(); sync(); } };
  x.net.hold = false; w.showConfirm = async () => false; w.owner = person; if (person !== 'guest' && w.currentUser?.uid !== person) { w.currentUser = { uid: person }; w._authSeq++; }
  const saved = t => ok.some(o => o[1] === t);
  await settle();
  // 原畫面（還沒重開）：確認過選項、沒完成的，完成鈕或領取鈕一定有一個能按
  if (mine() && !w.isChapterDone(cur()) && x.run('choiceConfirmed')) { const b = x.el('ai-resp').children.at(-1); if (x.el('complete-btn').disabled && !(b && b.onclick && !b.disabled && x.el('ai-resp').classList.contains('show'))) bad.push('原畫面卡住'); }
  if (mine() && !w.isChapterDone(cur()) && !x.run('choiceConfirmed') && !x.run('_reflShown')) { x.run("confirmChoice('A')"); if (x.el('complete-btn').disabled) bad.push('完成鈕按不到'); }
  if (R() < .4) {   // 兩邊都存不進：重開幾次，沒存到的那一版都要看得到
    x.net.save = false; await settle();
    if (!mine()) open(cur());
    for (const c of CH) { const t = need[person + c]; for (let i = 0; i < 3; i++) { open(c); await settle(); if (t && !saved(t) && ta.value !== t) bad.push('存不進時看不到 ' + t); } }
  }
  x.net.save = 'cloud'; await settle();
  if (!mine()) open(cur());
  for (const c of [...CH, ...CH]) { open(c); await settle(); }
  for (const c of CH) { const t = need[person + c]; if (!t || saved(t)) continue; open(c); if (person !== 'guest' && w.isChapterDone(c)) bad.push('丟字：恢復後沒存 ' + t); else if (ta.value !== t) bad.push('丟字 ' + t); }
  for (const c of CH) { open(c); if (w.isChapterDone(c)) continue; x.run("confirmChoice('A')"); const r = await x.run('completeChapter()'); if (!r.ok) bad.push('完成不了 ' + r.reason); await settle(); }
  const ids = {};
  for (const [u, t, id, key] of ok) { const o = typed[t]; if (!o) { bad.push('存了沒打過的字 ' + t); continue; } if (o.who !== u) bad.push('存錯人 ' + t + '→' + u); if (o.ch !== key) bad.push('存錯章 ' + t + '→' + key); if (gone.has(t)) bad.push('清掉的字又被存 ' + t); if (o.late) bad.push('已完成後的字被存 ' + t); (ids[t] ||= new Set()).add(id); }
  for (const t in ids) if (ids[t].size > 1) bad.push('同版兩篇 ' + t);
  for (const k in rew) if (rew[k] > 1) bad.push('重複計分 ' + k);
  for (const k in wrote) { const p = CH.find(c => k.endsWith(c)), who = k.slice(0, -p.length), n = mem[who].items.filter(i => i.chapter === p).map(i => i.slot + i.name).sort().join(); if (n !== (wrote[k] ? 'bg景,hat帽' : 'hat帽')) bad.push('背包裝備不對 ' + k + ' ' + n); }
  while (errs.length) bad.push('漏接的錯誤 ' + errs.pop());
  return bad.length ? { seed, bad: [...new Set(bad)], steps: steps.join(' ') } : null;
}
(async () => {
  process.on('unhandledRejection', e => errs.push(String(e && e.message)));
  const T = Date.now(), kinds = {}; let i = 0, f = 0;
  for (; Date.now() - T < SEC * 1000; i++) { const r = await one(FROM + i).catch(e => ({ seed: FROM + i, bad: ['中斷 ' + e.message], steps: '' })); if (r) { f++; for (const b of r.bad) (kinds[b.split(' ')[0]] ||= []).push(r); } }
  console.log('跑', i, '失敗', f);
  for (const k in kinds) { console.log(k, kinds[k].length); kinds[k].sort((a, b) => a.steps.length - b.steps.length).slice(0, 2).forEach(r => console.log('  ', r.seed, r.bad.join('；'), '|', r.steps)); }
  process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
