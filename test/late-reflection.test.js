// 晚存的默想（這一章已在別處、或自己先沒寫就完成）：文字要完整留著、不蓋掉別版、不進別人名下、補送後還在（2026-12-30）。
// 用 app.js 真的存檔、佇列、補送、換章、完成函式，跑在假手機與共用的假雲端上；字串都是合成的。
// 只守「資料」：日記該不該列出來是畫面的事，不在這裡定。真瀏覽器的完整流程另記在當次的報告。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const core = require('../core.js');
const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i >= 0 && j > i, `app.js 找不到區段：${a}`); return app.slice(i, j); };
// 假頁面沿用 session-split.test.js 的前半（同 phase7-save-contract 的做法），再把被它換成假的存檔函式換回真的
const file = path.join(__dirname, 'session-split.test.js'), src = fs.readFileSync(file, 'utf8'), end = src.indexOf("test('只完成、不問 AI");
assert.ok(end > 0, 'session-split.test.js 的假頁面找不到');
const { world, tick } = new Function('require', '__dirname', src.slice(0, end) + '\nreturn { world, tick };')(p => require(p.startsWith('.') ? path.join(__dirname, p) : p), __dirname);
const REAL = ['window.addEventListener = document.addEventListener = () => {};',
  between('const REFL_SAVE_TIMEOUT_MS', '// ── 寫默想、問 AI、完成，三件事分開'),
  between('async function saveChapterRecord(', '// ── 成就文件初始化')].join('\n');

const LONG = '合成的字：第一行\n第二行「引號」<b>&amp;</b> 😀 ' + '很長'.repeat(900) + '　結尾', A = '合成甲：', B = '合成乙：';
const makeCloud = () => ({ docs: {}, ver: {}, writes: [] });
// 一支手機。cloud、store（手機儲存）可以共用：同一個 cloud＝另一支手機；同一個 store＝重開頁面
function phone(cloud, { uid = 'u1', store = new Map() } = {}) {
  const x = world({ uid }), w = x.w, net = { up: true }, waiting = [];
  const stamp = d => JSON.parse(JSON.stringify(d), (k, v) => (v === '@now' ? Date.now() : v));
  const put = (at, d, merge) => { const o = { ...(merge ? cloud.docs[at] : {}) }; for (const [k, v] of Object.entries(stamp(d))) o[k] = v && v.inc ? (o[k] || 0) + v.inc : v; cloud.docs[at] = o; cloud.ver[at] = (cloud.ver[at] || 0) + 1; cloud.writes.push([at, o]); };
  const snap = at => ({ id: at.split('/').pop(), exists: !!cloud.docs[at], data: () => cloud.docs[at] && { ...cloud.docs[at] } });
  const doc = at => ({ at, collection: n => col(at + '/' + n), get: async () => snap(at), set: (d, o) => (net.up ? Promise.resolve().then(() => put(at, d, o && o.merge)) : new Promise(r => waiting.push({ who: w.currentUser.uid, go() { put(at, d, o && o.merge); r(); } }))) });   // 斷網：真的 SDK 不會失敗，只會一直等，而且依帳號各排各的
  const col = at => ({ doc: id => doc(at + '/' + id) });
  Object.assign(w, {
    window: {}, localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { if (net.full) throw Error('full'); store.set(k, String(v)); }, removeItem: k => store.delete(k) },
    renderSaveState() {}, _reflCloud: new Set(), _markSaved() {}, _ownerSettled: Promise.resolve(), stateBelongsToCurrentUser: () => !!w.currentUser && w.owner === w.currentUser.uid,
    getTimeOfDay: () => 'morning', isMakeupChapter: () => false, bumpLocalStats() {},
    firebase: { firestore: { FieldValue: { serverTimestamp: () => '@now', increment: n => ({ inc: n }) } } },
    db: { collection: col, runTransaction: async fn => {
      for (let n = 0; n < 5; n++) {
        if (!net.up) throw Object.assign(Error('offline'), { code: 'unavailable' });
        const seen = {}, ops = [], out = await fn({ get: async r => { await tick(); seen[r.at] = cloud.ver[r.at] || 0; return snap(r.at); }, set: (r, d, o) => ops.push([r.at, d, o && o.merge]) });
        if (Object.keys(seen).some(k => (cloud.ver[k] || 0) !== seen[k])) continue;
        ops.forEach(o => put(...o)); return out;
      }
      throw Error('contention');
    } },
  });
  x.run(REAL);
  const settle = async () => { for (let i = 0; i < 6; i++) await tick(); };
  return Object.assign(x, { store, online: async on => { net.up = on; if (on) { const mine = waiting.filter(p => p.who === w.currentUser.uid); mine.forEach(p => { waiting.splice(waiting.indexOf(p), 1); p.go(); }); await settle(); await x.run('flushReflPending()'); await x.run('flushChapterPending()'); } await settle(); }, full: v => { net.full = v; }, settle,
    timeout: async () => { await settle(); x.pass(10001); await settle(); },
    write: t => { x.run("confirmChoice('A')"); x.type(t); }, finish: async (ok = false) => { w.goBack = ok; const r = x.run('completeChapter()'); await settle(); return r; },
    learn: () => { w.state.completed.NUM4 = '2026-12-28'; },   // 雲端的進度併進來：別處已經完成
    to: who => { w.currentUser = who && { uid: who }; w.owner = who || 'guest'; w._authSeq++; w.state.completed = {}; },   // 換人
    queue: (who = uid) => [...core.parseReflPending(store.get(core.reflPendingKey(who))).map(p => p.text), ...core.parseChapterPending(store.get(core.chapterPendingKey(who))).map(p => p.key)] });
}
const chap = (c, u = 'u1') => c.docs[`users/${u}/chapters/NUM4`];
const notes = (c, u = 'u1', k = 'NUM4') => Object.keys(c.docs).filter(p => p.startsWith(`users/${u}/chapters/${k}/reflections/`)).sort().map(p => c.docs[p].reflectionText);
// 雲端上任何一篇默想、任何一章已有的默想文字，從頭到尾都沒有被換掉或清空
function untouched(c) { const was = {}; for (const [at, d] of c.writes) { if (was[at]) assert.equal(d.reflectionText, was[at], `被蓋掉：${at}`); if (d.reflectionText) was[at] = d.reflectionText; } }
// 甲開著這一章；乙沒寫就完成了
async function pair(first) { const c = makeCloud(), a = phone(c), b = phone(c); if (first) await first(a); b.run("confirmChoice('B')"); assert.equal((await b.finish()).ok, true); await b.settle(); assert.deepEqual([chap(c).hasReflection, chap(c).reflectionText], [false, undefined]); return { c, a }; }

for (const [name, end] of [['按完成', async a => { assert.equal((await a.finish()).reason, 'done'); }], ['換到別章', a => a.open('NUM5')], ['重新打開同一章', a => a.open('NUM4')]]) test(`別處沒寫就完成，這支手機最後寫的那一版：${name}，全文都進默想歷史`, async () => {
  const { c, a } = await pair(); a.write(LONG); a.learn(); await end(a); await a.settle();
  assert.deepEqual(notes(c), [LONG]); assert.deepEqual(notes(c, 'u1', 'NUM5'), []); assert.deepEqual(a.queue(), []); untouched(c);
  a.open('NUM5'); a.open('NUM4'); await a.settle(); assert.deepEqual(notes(c), [LONG], '同一版不會多存一篇');
});
test('還不知道別處完成了，照常完成：默想歷史有全文，章紀錄補上同一段字，選擇不變、天數不多算', async () => {
  const { c, a } = await pair(); a.write(LONG); assert.equal((await a.finish()).ok, true); await a.settle();
  assert.deepEqual(notes(c), [LONG]); assert.deepEqual([chap(c).hasReflection, chap(c).reflectionText, chap(c).choiceSelected], [true, LONG, 'B']);
  assert.deepEqual(c.docs['users/u1/stats/data'].totalDays, 1); assert.equal(c.docs['users/u1/stats/data'].reflectionCount, 1); untouched(c);
});
test('問過 AI 沒領、別處先完成、再改字離開：兩版都在，第一版沒有被改', async () => {
  const { c, a } = await pair(async a => { a.write(A + '第一版'); assert.equal((await a.run('askCompanion()')).status, 'ok'); });
  a.learn(); a.type(LONG); a.open('NUM5'); await a.settle(); assert.deepEqual(notes(c), [A + '第一版', LONG]); untouched(c);
});
test('問過 AI、清空、就這樣完成：章紀錄算沒寫，先前那一版真的還在（畫面這樣承諾）', async () => {
  const c = makeCloud(), a = phone(c); a.write(LONG); await a.run('askCompanion()'); a.type('');
  assert.equal((await a.finish(false)).ok, true); await a.settle(); assert.ok(a.calls.some(x => x[0] === 'ask' && x[1] === '默想已經清空'));
  assert.equal(chap(c).hasReflection, false); assert.deepEqual(notes(c), [LONG]); untouched(c);
});
test('斷網時晚存：先進手機，重開頁面還在，恢復連線後全文補上、佇列清空', async () => {
  const { c, a } = await pair(); a.learn(); await a.online(false); a.write(LONG); a.open('NUM5'); await a.timeout(); assert.deepEqual([a.queue(), notes(c)], [[LONG], []]);
  const again = phone(c, { store: a.store }); assert.deepEqual(again.queue(), [LONG]); await again.online(true); assert.deepEqual([again.queue(), notes(c)], [[], [LONG]]); untouched(c);
});
test('斷網時照常完成（不知道別處完成了）：重開、恢復連線後，默想與章紀錄都補上', async () => {
  const { c, a } = await pair(); await a.online(false); a.write(LONG); const r = a.finish(); await a.timeout(); assert.equal((await r).ok, true); await a.timeout(); assert.deepEqual(a.queue(), [LONG, 'NUM4']);
  const again = phone(c, { store: a.store }); await again.online(true); assert.deepEqual([again.queue(), notes(c), chap(c).reflectionText], [[], [LONG], LONG]); untouched(c);
});
test('手機和雲端都存不進：不說存好了，字放回輸入欄；恢復後重新打開就補上', async () => {
  const { c, a } = await pair(); a.write(LONG); a.learn(); a.full(true); await a.online(false); a.open('NUM4'); await a.timeout();
  assert.equal(a.el('refl-text').value, LONG); assert.ok(a.calls.some(x => x[0] === 'toast' && /沒存成功/.test(x[1])));
  a.full(false); a.run('_sending.clear()'); await a.online(true); a.open('NUM4'); await a.settle(); assert.deepEqual([...new Set(notes(c))], [LONG]); untouched(c);
});
test('章紀錄已有默想文字，別處又存一版：原文一字不動，新的一版另外成篇', async () => {
  for (const known of [false, true]) {
    const c = makeCloud(), a = phone(c), b = phone(c); b.write(B + '原文'); await b.finish(); await b.settle(); assert.equal(chap(c).reflectionText, B + '原文');
    a.write(LONG); if (known) a.learn(); await a.finish(); await a.settle();
    assert.equal(chap(c).reflectionText, B + '原文'); assert.deepEqual(notes(c).sort(), [B + '原文', LONG].sort()); assert.equal(c.docs['users/u1/stats/data'].reflectionCount, 1); untouched(c);
  }
});
test('planChapterWrite：雲端已有默想文字時，任何一種待送紀錄都不會動到它', () => {
  const base = { key: 'NUM4', date: 'd', choiceSelected: 'A', statsInc: { totalDays: 1 } };
  const entries = [{ hasReflection: false }, { hasReflection: true }, { hasReflection: true, reflId: '1' }, { hasReflection: true, reflId: '1', reflectionText: '' }, { hasReflection: true, reflId: '1', reflectionText: '別版' }];
  for (const e of entries) assert.equal(core.planChapterWrite({ hasReflection: true, reflectionText: '原文' }, { ...base, ...e }).op, 'noop');
  const op = (was, e) => core.planChapterWrite(was, { ...base, ...e }), none = { hasReflection: false };
  assert.deepEqual([op(null, entries[0]).op, op(null, entries[4]).op, op(none, entries[4]).op, op(none, entries[0]).op], ['create', 'create', 'upgrade', 'noop']);
  assert.deepEqual([op(null, entries[2]).op, op(none, entries[2]).op], ['wait', 'wait'], '還拿不到文字就先不寫，不留下「有默想但沒有字」');
  assert.deepEqual(op(none, entries[4]).chapterData, { hasReflection: true, reflectionText: '別版' }, '只補默想，不改選擇與日期');
});
test('兩個帳號輪流用同一支手機：晚存的字只進自己名下；換人時只送現在這個人的', async () => {
  const { c, a } = await pair(); a.learn(); await a.online(false); a.write(A + '晚存'); a.open('NUM5'); await a.timeout(); assert.deepEqual(a.queue('u1'), [A + '晚存']);
  a.to('u2'); a.open('NUM4'); assert.equal(a.el('refl-text').value, ''); await a.online(true);
  a.run("confirmChoice('A')"); a.type(B + '自己的'); await a.finish(); await a.settle();
  assert.deepEqual(notes(c, 'u2'), [B + '自己的']); assert.equal(chap(c, 'u2').reflectionText, B + '自己的'); assert.deepEqual([notes(c, 'u1'), a.queue('u1')], [[], [A + '晚存']], '現在是乙：甲的留在手機，不送');
  a.to('u1'); await a.online(true); assert.deepEqual(notes(c, 'u1'), [A + '晚存']); assert.deepEqual(notes(c, 'u2'), [B + '自己的']); assert.deepEqual([a.queue('u1'), a.queue('u2')], [[], []]); untouched(c);
});
test('存到一半換了人：那一版仍寫在原來的人名下；下一個人不管完成了沒，都看不到、也不會存到', async () => {
  for (const done of [false, true]) {
    const { c, a } = await pair(); a.learn(); a.write(A + '晚存'); a.open('NUM5'); a.to('u2'); if (done) a.learn(); a.open('NUM4'); assert.equal(a.el('refl-text').value, '');
    a.open('NUM5'); a.open('NUM4'); await a.settle(); assert.deepEqual([notes(c, 'u1'), notes(c, 'u2'), a.el('refl-text').value], [[A + '晚存'], [], '']);
  }
});
