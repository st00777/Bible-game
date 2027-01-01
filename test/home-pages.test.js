// 新首頁的月曆、旅程回顧、我的旅人、日記：CC 做的正式接口與生命週期（介面卡 C2c 第 4 節，2026-12-30）。
// 畫面用假的 JourneyPages；真畫面的驗收另外做。默想文字都是測試自己編的。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const app = read('app.js'), dataSrc = read('ui/home/pages-data.js');
const fn = n => { const i = app.indexOf('function ' + n + '('); assert.ok(i > 0, n); return app.slice(i, app.indexOf('\n}', i) + 2); };
const tick = async (n = 4) => { while (n--) await new Promise(r => setImmediate(r)); };
const plain = v => JSON.parse(JSON.stringify(v));
const env = { require, URLSearchParams, __dirname, structuredClone, setImmediate, queueMicrotask, console, setTimeout, clearTimeout, AbortController };
const { setup } = vm.runInNewContext(`(() => {${read('test/home-reading.test.js').split("\ntest('")[0]}\nreturn { setup }; })()`, env);

// 打開首頁，換一個假的 JourneyPages；雲端是 x.cloud（章紀錄）與 x.notes（默想歷史）
async function open(opts = {}) {
  const x = await setup({ flow: true, ...opts }), { w } = x, log = x.log = [];
  const append = x.d.head.append;
  x.d.head.append = el => {
    const f = el.url || el.href;
    if (!/\/(?:pages|calendar|wear|flow|gear-refs|guide)[.-]/.test(f)) return append(el);
    queueMicrotask(() => {
      if (opts.failPage === f) return el.onerror();
      if (f.endsWith('flow-data.js')) w.JourneyFlowData = { version: '1', loaded: () => true };
      if (f.endsWith('gear-refs.js')) w.JourneyGearRefs = { version: '1', refs: {} };
      if (f.endsWith('wear.js')) w.JourneyWear = { version: '1', mount() {} };
      if (f.endsWith('guide.js')) w.JourneyGuide = { version: '1', draw() {}, tour(host, o) { log.push('tour'); x.tour = o; return { update: () => log.push('tour update'), pause: v => log.push('tour pause ' + v), close: () => log.push('tour close') }; } };
      if (f.endsWith('calendar.js')) w.JourneyCalendar = { version: '1', mount() {} };
      if (f.endsWith('pages-data.js')) x.run(dataSrc);
      if (f.endsWith('pages.js')) w.JourneyPages = { version: '1', mount(box, act, page) { x.box = box; x.act = act; log.push('mount ' + page); return { show: () => log.push('show'), update: () => log.push('update'), back: () => { log.push('back'); return !!x.deep; }, unmount: () => log.push('unmount') }; } };
      el.onload();
    });
  };
  x.cloud = {}; x.notes = {}; x.hold = null; x.reads = [];
  const snap = o => ({ forEach: f => Object.entries(o || {}).reverse().forEach(([id, d]) => f({ id, data: () => d })) });
  x.sent = {};   // 送出默想事件：帳號 → 章號
  w.db = { collection: () => ({ doc: uid => ({ collection: name => ({
    where: (...q) => ({ get: async () => { assert.deepEqual([name, ...q], ['events', 'type', '==', 'submit_reflection']); if (x.noEvents) throw Error('denied'); return { forEach: f => (x.sent[uid] || []).forEach(chapter => f({ data: () => ({ chapter }) })) }; } }),
    orderBy: () => ({ get: async () => { x.reads.push('list ' + uid); if (x.hold) await x.hold; if (x.down) throw Error('down'); return snap(x.cloud[uid]); } }),
    doc: key => ({ collection: () => ({ get: async () => { x.reads.push('notes ' + key); if (x.stuck === key) { await x.stuckOn; } if (x.hold) await x.hold; return snap(x.notes[key]); } }) }),
  }) }) }) };
  Object.assign(w, { stateBelongsToCurrentUser: () => w.currentUser?.uid === w.owner, _otherOwner: () => false, MAIN_DOC_TIMEOUT_MS: 1e4, _withTimeout: p => p, pending: [], chPending: [], _readReflPending: () => w.pending, _readChapterPending: () => w.chPending, _reflLate: new Map(),
    ContentStore: { extraReady: () => !!x.extra, load: async () => ({ ok: true }), loadExtra: async () => { x.extra = true; return { ok: true }; } }, CHARACTERS: opts.people || {}, bookOfChapter: k => w.BOOKS.find(b => String(k).startsWith(b.key)), getChapter: k => w.CHAPTER_INDEX.find(c => c.chapter === k) || null, interactSummary: () => null, unlockedAchievements: {}, reviewAchievement: k => log.push('review ' + k), wearItem: (...a) => log.push('wear ' + a), openFontSizePicker: () => log.push('font'), openProfileSheet: () => log.push('profile'), openMyMessages: () => log.push('messages'), openOverlay: id => log.push('overlay ' + id), setFontSize: k => log.push('font ' + k), commitAskEnabled: () => x.commit !== false, toggleCommitAsk: () => { x.commit = x.commit === false; log.push('commit'); },
    _draftAtRisk: () => !!x.draft, _keepWriting: async login => { log.push('ask ' + login); return !!x.stay; }, handleLineLoginClick: () => log.push('line'), handleAuthClick: () => log.push('auth'), closetView: () => ({}), console: { warn() {} } });
  x.run('var _rdJ = o => JSON.parse(JSON.stringify(o)), _track = track; track = (n, d) => _track(n, d || {}); function getBookProgress(b) { return bookProgress(b, state.completed); } ' + fn('booksCompleted'));
  x.run('async ' + fn('readLooseNotes') + '\nasync ' + fn('readDiary')); x.run('if (typeof gearView === "undefined") gearView = i => i');
  x.emit = (type, extra, el = x.d) => { for (const e of [...x.events].sort((a, b) => !!b.capture - !!a.capture)) if (e.el === el && e.type === type) e.fn({ type, ...extra }); };   // 先聽的先跑，和瀏覽器一樣
  opts.before?.(w, x);
  x.run(`_homeDraw(_homeRun, 'day')`); if (opts.page !== null) x.run(`_homeRun.actions.openPage('${opts.page || 'calendar'}')`); await tick();
  return x;
}
const month = (x, m) => plain(x.act.calendar(m)), day = (x, d) => month(x, d.slice(0, 7)).days.find(i => i.date === d);

test('月曆：每月天數、星期、閏年都對；今天＝裝置日期；沒排程的月份給最近的一個', async () => {
  const x = await open({ before: w => { Object.assign(w.SCHEDULE, { '2027-02-28': ['NUM30'], '2028-02-29': ['NUM30'], '2026-11-30': ['NUM9'] }); } });
  for (const m of ['2026-11', '2027-01', '2027-02', '2028-02']) {
    const v = month(x, m), [y, n] = m.split('-').map(Number);
    assert.equal(v.days.length, new Date(Date.UTC(y, n, 0)).getUTCDate(), m); assert.equal(v.offset, new Date(Date.UTC(y, n - 1, 1)).getUTCDay(), m);
    v.days.forEach((d, i) => { assert.equal(d.date, `${m}-${String(i + 1).padStart(2, '0')}`); assert.equal(d.week, new Date(d.date + 'T00:00Z').getUTCDay()); });
  }
  assert.equal(month(x).month, '2027-01'); assert.deepEqual(month(x).days.filter(d => d.when === 'today').map(d => d.date), ['2027-01-01']);
  assert.equal(day(x, '2026-11-30').when, 'past'); assert.equal(day(x, '2027-02-28').when, 'future');
  assert.deepEqual(month(x).months.slice(0, 4).concat(month(x).months.slice(-2)), ['2026-11', '2026-12', '2027-01', '2027-02', '2028-01', '2028-02']);
  assert.equal(month(x, '2020-01').month, '2026-11'); assert.equal(month(x, '2030-01').month, '2028-02'); x.w.homeUnmount();
});
test('今天在排程外面：月份連過去，今天選得到', async () => {
  const x = await open({ before: w => { w.todayStr = () => '2027-04-05'; } }), v = month(x); assert.equal(v.month, '2027-04'); assert.deepEqual(v.months, ['2027-01', '2027-02', '2027-03', '2027-04']); assert.equal(v.days[4].when, 'today'); assert.equal(v.days[4].state, 'none'); x.w.homeUnmount();
});
test('合併日：零章、一章、兩章；只算讀得到的章；還沒有內容的是準備中', async () => {
  const x = await open({ before: w => { Object.assign(w.SCHEDULE, { '2027-01-05': ['NUM9', 'NUM30'], '2027-01-06': ['DEU1'], '2027-01-07': ['NUM9', 'DEU1'] }); } }), at = d => { const v = day(x, d); return [v.state, v.done, v.total, v.chapters.length]; };
  assert.deepEqual(at('2027-01-05'), ['open', 0, 2, 2]); x.w.state.completed.NUM30 = '2027-01-01'; assert.deepEqual(at('2027-01-05'), ['part', 1, 2, 2]);
  x.w.state.completed.NUM9 = '2026-12-01'; assert.deepEqual(at('2027-01-05'), ['done', 2, 2, 2]); assert.deepEqual(at('2027-01-06'), ['soon', 0, 0, 1]); assert.deepEqual(at('2027-01-07'), ['done', 1, 1, 2]); assert.deepEqual(at('2027-01-08'), ['none', 0, 0, 0]); x.w.homeUnmount();
});
test('跨過午夜：到點就重畫，今天跟著換', async () => {
  let now = '2027-01-01'; const x = await open({ before: w => { w.todayStr = () => now; } }), n = x.log.filter(l => l === 'update').length; x.run('_homeRun.clock = _realClock(_homeRun)');
  now = '2027-01-02'; x.d.visibilityState = 'visible'; x.emit('visibilitychange'); await tick();
  assert.ok(x.log.filter(l => l === 'update').length > n); assert.deepEqual(month(x).days.filter(d => d.when === 'today').map(d => d.date), ['2027-01-02']); x.w.homeUnmount();
});
test('回顧：新到舊；同一天照排程；日期壞掉的不丟；上一站下一站首尾是空的', async () => {
  const x = await open({ page: 'history', before: w => { w.SCHEDULE['2027-01-01'] = ['NUM9', 'NUM30']; w.state.completed = { NUM30: '2026-12-30', NUM9: '2026-12-30', ACT3: '2026-04-03', XYZ1: '壞' }; } });
  const list = plain(x.act.trail()); assert.equal(list.length, 4); const keys = list.map(c => c.key), old = [...keys].reverse();
  assert.ok(keys.indexOf('NUM30') < keys.indexOf('NUM9') && keys.indexOf('NUM9') < keys.indexOf('ACT3')); assert.equal(list.find(c => c.key === 'XYZ1').date, null);
  old.forEach((k, i) => { const m = plain(x.act.memory(k)); assert.equal(m.prev?.key, old[i - 1]); assert.equal(m.next?.key, old[i + 1]); }); assert.equal(x.act.memory('NUM99').next, null); x.w.homeUnmount();
});
test('章回顧：裝備照背包原樣；兩件才有日記入口，訪客沒有', async () => {
  const items = [{ name: '甲', emoji: 'x', slot: 'hand', chapter: 'NUM9' }, { name: '乙', emoji: 'y', slot: 'hat', chapter: 'NUM9' }, { name: '丙', emoji: 'z', slot: 'hat', chapter: 'NUM30' }];
  for (const guest of [false, true]) {
    const x = await open({ guest, before: w => { w.state.completed = { NUM9: '2026-12-01', NUM30: '2026-12-02' }; w.state.items = items; } }), before = JSON.stringify(x.w.state);
    assert.equal(x.act.memory('NUM9').items.length, 2); assert.equal(x.act.memory('NUM9').diary, !guest); assert.equal(x.act.memory('NUM30').diary, false); assert.equal(JSON.stringify(x.w.state), before); x.w.state.items = [{ name: '舊', emoji: 'x', slot: 'hat', chapter: 3 }, { name: '起', emoji: 'x', slot: 'hat', chapter: 'starter' }]; assert.deepEqual(plain(x.act.closet()).map(i => [i.key, i.ready]), [['ACT3', false], [null, false]]); x.w.homeUnmount();
  }
});
const row = (t, more) => ({ reflectionText: t, hasReflection: true, date: '2026-12-01', ...more });
test('日記：列表不含默想文字；搜尋照舊；舊章只有紀錄也列出；每次打開都重讀', async () => {
  const x = await open({ page: 'traveler' }); x.cloud.a = { NUM9: row('蘋果樹下'), NUM30: { hasReflection: true, date: '2026-12-02' }, ACT3: { hasRead: true } };
  assert.equal(x.act.diary(), null); assert.equal(await x.act.openDiary(), 'ok'); const v = plain(x.act.diary()); assert.deepEqual([v.count, v.total], [2, 2]); assert.ok(!JSON.stringify(v).includes('蘋果'));
  assert.equal(x.act.diary('蘋果').count, 1); assert.equal(x.act.diary('沒有這個').count, 0); assert.deepEqual([x.act.entry('NUM30').kept, x.act.entry('NUM9').text], [false, '蘋果樹下']); assert.equal(x.act.entry('ACT3'), null);
  x.cloud.a.NUM9 = row('換過的'); await x.act.openDiary(); assert.equal(x.act.entry('NUM9').text, '換過的'); assert.equal(x.reads.filter(r => r.startsWith('list')).length, 2); x.down = true; assert.equal(await x.act.openDiary(), 'failed'); x.act.closeDiary(); assert.equal(x.act.diary(), null); x.w.homeUnmount();
});
test('只在默想歷史裡的默想也進日記：沒完成的章、別處先完成的章；只讀不寫', async () => {
  const at = n => ({ completedAt: { toMillis: () => n } }), D = d => Date.parse(d + 'T12:00:00');
  const x = await open({ page: 'traveler' });
  x.cloud.a = { NUM9: row('正常的', at(D('2026-12-20'))), NUM30: { hasRead: true, hasReflection: false, date: '2026-12-10', choiceSelected: 'B', ...at(D('2026-12-10')) }, ACT3: { hasRead: true, ...at(1) } };
  x.sent.a = ['NUM8', 'NUM8', 'NUM9', '5', 'NUM7', 'NUM6', null];   // 舊使徒行傳的章號是數字；NUM7 沒留下文字；NUM6 的完成紀錄還在等補送
  x.notes = { NUM8: { [D('2026-12-25')]: { reflectionText: '先寫的' }, [D('2026-12-26')]: { reflectionText: '最後的秘密' } }, NUM30: { [D('2026-12-11')]: { reflectionText: '這支手機晚存的' } }, ACT5: { [D('2026-04-05')]: { reflectionText: '徒五' } }, NUM7: { 9: { reflectionText: '' } }, NUM6: { 9: { reflectionText: '等補送' } } };
  x.w.chPending = [{ key: 'NUM6', hasReflection: true }];
  const before = JSON.stringify([x.cloud, x.notes, x.w.state]);
  assert.equal(await x.act.openDiary(), 'ok'); const v = plain(x.act.diary());
  assert.deepEqual([v.total, v.waiting], [4, 1]); assert.ok(!JSON.stringify(v).includes('秘密'));
  assert.deepEqual(plain(x.run('_homeRun.pages.diary.entries.map(e => e.key)')), ['NUM8', 'NUM9', 'NUM30', 'ACT5'], '照寫下的時間，新到舊');
  assert.deepEqual([x.act.entry('NUM8').text, x.act.entry('NUM8').date], ['最後的秘密', '2026-12-26・這章還沒完成']);
  assert.deepEqual([x.act.entry('NUM30').text, x.act.entry('NUM30').date], ['這支手機晚存的', '2026-12-10・送出過，完成時沒有附上']);
  for (const k of ['NUM8', 'NUM30']) { x.act.openEntry(k); await tick(); assert.equal(x.act.entry(k).later, '', '同一版不重複列'); }
  assert.equal(JSON.stringify([x.cloud, x.notes, x.w.state]), before);
  x.w.state.completed.NUM8 = '2027-01-01'; await x.act.openDiary(); assert.equal(x.act.entry('NUM8').date, '2026-12-26', '已經完成的不寫還沒完成');
  x.noEvents = true; assert.equal(await x.act.openDiary(), 'ok'); assert.deepEqual([x.act.entry('NUM8'), x.act.entry('NUM30').text], [null, '這支手機晚存的'], '事件讀不到，其他照給'); x.w.homeUnmount();
});
test('默想歷史讀到一半：卡住或出錯，原本的日記和已讀到的照給；換了帳號就全部不給', async () => {
  for (const how of ['slow', 'error', 'switch']) {
    let free, late; const x = await open({ page: 'traveler' }), { w } = x; x.cloud.a = { NUM9: row('正常的') }; x.sent.a = ['NUM8', 'NUM7']; x.notes = { NUM8: { 9: { reflectionText: '讀到的' } }, NUM7: { 9: { reflectionText: '卡住的' } } };
    x.stuck = 'NUM7'; x.stuckOn = new Promise((ok, no) => { free = how === 'error' ? () => no(Error('down')) : ok; });
    w._withTimeout = (p, ms) => ms === 5000 && how === 'slow' ? Promise.race([p, new Promise((_, no) => { late = () => no(Error('timeout')); })]) : p;
    const wait = x.act.openDiary(); await tick(); if (how === 'slow') late(); else { if (how === 'switch') { w.currentUser = { uid: 'b' }; w.owner = 'b'; w._authSeq++; } free(); }
    if (how === 'switch') { assert.equal(await wait, 'stale'); assert.equal(x.act.diary(), null); w.homeUnmount(); continue; }
    assert.equal(await wait, 'ok'); free(); await tick(); assert.deepEqual([x.act.entry('NUM9').text, x.act.entry('NUM8').text, x.act.entry('NUM7')], ['正常的', '讀到的', null], how); w.homeUnmount();
  }
  const y = await open({ page: 'traveler' }); let go; y.cloud.a = { NUM9: row('甲') }; y.sent.a = ['NUM8']; y.notes.NUM8 = { 9: { reflectionText: '甲的秘密' } }; y.stuck = 'NUM8'; y.stuckOn = new Promise(r => { go = r; });
  const p = y.run('readDiary()'); await tick(); y.w._authSeq++; go(); assert.deepEqual(plain(await p), { status: 'stale', entries: [] }); y.w._authSeq--; y.w.homeUnmount();
});
test('日記最後一版：之後又存下的那版另外給；補送的舊版晚到不算；沒送出的會標示', async () => {
  const x = await open({ page: 'traveler' }); const at = n => ({ completedAt: { toMillis: () => n } }); x.cloud.a = { NUM9: row('第二版', at(250)), NUM30: row('定稿', at(250)), ACT3: row('甲', at(250)) }; x.notes.ACT3 = { 100: { reflectionText: '甲' }, 200: { reflectionText: '放棄的乙' } };
  x.notes.NUM9 = { 300: { reflectionText: '第三版' }, 100: { reflectionText: '第一版' }, 200: { reflectionText: '第二版' } }; x.notes.NUM30 = { 100: { reflectionText: '草稿' }, 200: { reflectionText: '定稿' } };
  await x.act.openDiary(); x.log.length = 0; x.act.openEntry('NUM9'); await tick(); assert.deepEqual([x.act.entry('NUM9').text, x.act.entry('NUM9').later], ['第二版', '第三版']); assert.deepEqual(x.log, ['update']);
  x.act.openEntry('NUM30'); await tick(); assert.equal(x.act.entry('NUM30').later, ''); x.act.openEntry('ACT3'); await tick(); assert.equal(x.act.entry('ACT3').later, '', '完成前改掉的不算後來的版本'); x.act.openEntry('NUM9'); await tick(); assert.equal(x.reads.filter(r => r === 'notes NUM9').length, 2, '每次點開都重看，補送完才看得到');
  assert.equal(x.act.entry('NUM30').pending, false); x.w.pending = [{ key: 'NUM30', id: '1', text: '還沒送' }]; assert.equal(x.act.entry('NUM30').pending, true); x.w.chPending = [{ key: 'NUM8', hasReflection: true }]; assert.equal(x.act.diary().waiting, 1);
  x.w._otherOwner = () => true; assert.equal(x.act.entry('NUM30').pending, false, '上一個人留下的提示不算'); x.w._otherOwner = () => false;
  x.cloud.a.NUM8 = row('補送的'); x.w.chPending = []; x.act.diary(); await tick(); assert.equal(x.act.diary().waiting, 0); assert.ok(x.act.entry('NUM8'), '補送完自動重讀');
  x.cloud.a = { NUM9: { hasReflection: true } }; x.notes.NUM9 = { 100: { reflectionText: '早' }, 200: { reflectionText: '晚' } }; await x.act.openDiary(); assert.equal(x.act.entry('NUM9').kept, false); x.act.openEntry('NUM9'); await tick(); assert.deepEqual([x.act.entry('NUM9').text, x.act.entry('NUM9').later, x.act.entry('NUM9').kept], ['晚', '', true]); x.w.homeUnmount();
});
test('換帳號：列表或默想歷史晚回，都不交給下一個人；畫面收掉、舊動作全部失效', async () => {
  for (const how of ['list', 'note', 'drift']) {
    const x = await open({ page: 'traveler' }), { w } = x; let go; x.cloud.a = { NUM9: row('甲的秘密', { completedAt: { seconds: 0 } }) }; x.notes.NUM9 = { 1: { reflectionText: '甲的秘密' }, 2: { reflectionText: '甲的後來' } };
    if (how === 'note') { await x.act.openDiary(); x.hold = new Promise(r => { go = r; }); x.act.openEntry('NUM9'); } else x.hold = new Promise(r => { go = r; });
    const wait = how === 'note' ? null : x.act.openDiary(), act = x.act; await tick();
    if (how === 'drift') w._ownerDrifted = () => true; else { w.currentUser = { uid: 'b' }; w.owner = 'b'; w._authSeq++; w.homeUnmount('owner'); assert.ok(x.log.includes('unmount')); }
    x.log.length = 0; go(); await tick(); if (wait) assert.equal(await wait, 'stale'); assert.ok(!x.log.includes('update')); for (const k of ['diary', 'entry', 'calendar', 'traveler', 'trail', 'memory', 'awards', 'books', 'people']) assert.equal(act[k]('NUM9'), null, how + k); assert.equal(act.openEntry('NUM9'), undefined); w._ownerDrifted = () => false; w.homeUnmount('owner');
  }
});
test('舊日記視窗：換人就清空收掉；晚到的舊結果不畫；讀不到有字', async () => {
  const nodes = {}, el = id => nodes[id] ||= { innerHTML: '', value: '', show: false, classList: { contains: () => nodes[id].show } }; let go, uid = 'a', drawn = [];
  const w = vm.createContext({ document: { getElementById: el }, currentUser: { uid }, _authSeq: 1, _ownerDrifted: () => false, stateBelongsToCurrentUser: () => true, showToast() {}, track() {}, openOverlay: id => { el(id).show = true; }, closeOverlay: id => { el(id).show = false; }, renderDiaryList: l => drawn.push(l.map(e => e.key).join()), console: { warn() {} }, MAIN_DOC_TIMEOUT_MS: 1, _withTimeout: p => p,
    db: { collection: () => ({ doc: () => ({ collection: () => ({ orderBy: () => ({ get: () => new Promise((ok, no) => { go = { ok, no }; }) }) }) }) }) } });
  vm.runInContext('let diaryData = [], _diaryAsk = null;\nasync function readLooseNotes() {}\nasync ' + fn('readDiary') + '\n' + fn('_dropDiary') + '\nasync ' + fn('openDiary'), w); const snap = k => ({ forEach: f => f({ id: k, data: () => row('字') }) }), run = s => vm.runInContext(s, w);
  let p = run('openDiary()'); go.ok(snap('NUM9')); await p; assert.deepEqual(drawn, ['NUM9']); el('diary-detail-content').innerHTML = '秘密'; el('diary-detail-overlay').show = true;
  run('_dropDiary()'); assert.deepEqual([el('diary-list').innerHTML, el('diary-detail-content').innerHTML, el('diary-overlay').show, el('diary-detail-overlay').show, run('diaryData.length')], ['', '', false, false, 0]);
  p = run('openDiary()'); const first = go; w._authSeq = 2; w.currentUser = { uid: 'b' }; run('_dropDiary()'); const q = run('openDiary()'); first.ok(snap('NUM1')); await p; assert.match(el('diary-list').innerHTML, /載入中/); assert.deepEqual(drawn, ['NUM9']); go.no(Error()); await q; assert.match(el('diary-list').innerHTML, /載入失敗/);
  const z = run('readDiary()'); w._authSeq = 3; go.ok(snap('NUM1')); assert.deepEqual(plain(await z), { status: 'stale', entries: [] });
  assert.match(app, /  _dropDiary\(\); _dropMessages\(prevUser\); _achRead = null;\n  if \(document\.getElementById\('profile-overlay'\)/);
});
test('旅人、成就、書卷、人物：照正式規則；金級沒得到是問號；人物只給遇見的', async () => {
  const people = { p: { name: '摩西', periods: { a: { title: '甲', unlock: 'NUM9' }, b: { title: '乙', unlock: 'NUM30' }, c: { title: '', unlock: 'NUM9' } } } };
  const x = await open({ page: 'traveler', people, before: w => { w.state.completed = { NUM9: '2026-12-01' }; w.ACHIEVEMENTS = [{ key: 'g', tier: 'gold', name: '秘', desc: '密', emoji: 'x' }, { key: 'r', retired: true, name: '退', emoji: 'x' }, { key: 'o', retired: true, name: '舊', emoji: 'x' }, { key: 'n', name: '新', emoji: 'x', progress: () => '1/3' }]; w.unlockedAchievements = { o: '2026-05-01' }; } });
  const a = plain(x.act.awards()); assert.deepEqual(a.list.map(i => [i.key, i.got, i.name, i.progress]), [['o', true, '舊', ''], ['g', false, '???', ''], ['n', false, '新', '1/3']]); assert.deepEqual([a.done, a.total], [1, 3]);
  assert.equal(x.act.people(), null); assert.equal(await x.act.loadPeople(), 'ok'); const p = plain(x.act.people()); assert.deepEqual([p.met, p.total, p.list.length, p.list[0].title], [1, 2, 1, '甲']); assert.ok(!JSON.stringify(p).includes('乙'));
  assert.equal(x.act.traveler().page.key, 'NUM9'); assert.equal(x.act.volume('NUM').chapters.length, 2); assert.equal(x.act.volume('沒有'), null); assert.equal(x.act.books().length, 3); x.w.homeUnmount();
});
test('開章再返回：整頁藏著、捲動位置還在；領完獎或收掉閱讀回封面；開不了就留在原頁', async () => {
  let x = await open(); x.w.scrollY = 456; x.act.read('NUM9'); await tick(8); assert.equal(x.box.hidden, true); assert.ok(x.has('home-reading')); assert.equal(x.act.read('NUM30'), undefined);
  x.emit('keydown', { key: 'Escape', preventDefault() {} }); await tick(); assert.equal(x.box.hidden, false); assert.equal(x.w.scrollY, 456); assert.ok(!x.log.includes('unmount')); assert.equal(x.log.filter(l => l === 'show').length, 2);
  x.act.read('NUM9'); await tick(8); x.w.homeUnmount(); assert.ok(x.log.includes('unmount'));
  x = await open(); let go; x.w.openChapter = (k, after) => { const n = ++x.w._openSeq; return new Promise(r => { go = () => { if (n === x.w._openSeq) after(); r('stale'); }; }); }; x.act.read('NUM9'); await tick(); x.act.home(); go(); await tick(8); assert.ok(!x.has('home-reading'), '還在下載就回封面：不再跳進閱讀'); x.w.homeUnmount();
  x = await open(); x.w.failChapter = true; x.act.read('NUM9'); await tick(8); assert.equal(x.box.hidden, false); x.act.home(); assert.ok(x.log.includes('unmount')); x.accessible(); x.w.homeUnmount();
});
test('章載好了、閱讀模組還在下載：取消、Esc、載不到都留在原頁，不丟位置', async () => {
  for (const how of ['cancel', 'esc', 'fail']) {
    const x = await open({ delay: 'ui/home/leaves.js', ...(how === 'fail' ? { fail: 'ui/home/leaves.js' } : {}) }); x.w.scrollY = 321; x.act.read('NUM9'); await tick(8); assert.ok(x.run('_homeRun.page') && !x.run('_homeRun.page.ui'), how);
    if (how === 'cancel') { x.act.read('NUM30'); assert.ok(x.run('_homeRun.pages') && !x.log.includes('unmount'), '連按兩章不拆掉原頁'); x.w.scrollY = 321; await tick(8); x.run('_homeRun.pages.y = 321'); x.act.cancelRead(); } if (how === 'esc') x.emit('keydown', { key: 'Escape', preventDefault() {} }); x.finishLate?.(); await tick(8);
    assert.equal(x.run('_homeRun.page'), null, how); assert.equal(x.box.hidden, false); assert.equal(x.w.scrollY, 321, how); assert.ok(!x.has('home-reading') && !x.has('focus-mode') && !x.log.includes('unmount'), how); assert.equal(x.calls.includes('這章還沒載入，請再試一次'), how === 'fail'); x.w.homeUnmount();
  }
});
test('Esc：先問畫面有沒有上一層，沒有才回封面；檔案載不到會說，可以再開', async () => {
  let x = await open(); x.deep = true; const esc = () => x.emit('keydown', { key: 'Escape', preventDefault() {} }); esc(); assert.ok(!x.log.includes('unmount')); x.deep = false; esc(); assert.ok(x.log.includes('unmount')); x.accessible(); x.w.homeUnmount();
  x = await open({ failPage: 'ui/home/pages.js' }); assert.ok(x.calls.includes('這一頁暫時打不開，請再試一次')); assert.equal(x.run('_homeRun.pages'), null); x.accessible(); x.w.homeUnmount();
});
test('這兩段只叫正式動作：不存檔、不加分、不發裝備、不寫雲端、不寫手機', () => {
  const src = dataSrc .replace('groups.set(', '') + app.match(/\/\/ ==== HOME PAGES START ====[\s\S]*?\/\/ ==== HOME PAGES END ====/)[0];
  assert.doesNotMatch(src, /saveState\(|\.set\(|\.add\(|\.delete\(|runTransaction|localStorage|sessionStorage|fetch\(|innerHTML|completeChapter|state\.\w+\s*=[^=]|applyXp/);
  assert.deepEqual([...src.matchAll(/track\('([^']+)'/g)].map(m => m[1]).sort(), ['diary_detail', 'diary_open', 'tutorial_open']);
});
test('最早期的存檔：搬移標記不算一章；徒的數字鍵讀得到日期；slot:item 的手持收在「手持」；存檔一個字不動（2026-12-31）', async () => {
  const x = await open({ page: 'history', before: w => { Object.assign(w.state.completed, { migrated: '2026-03-31', 14: '2026-03-14' }); w.state.items.push({ slot: 'item', emoji: '🪵', name: '早期手持', chapter: 'ACT14' }, { emoji: '🧵', name: '沒有部位' }); } }), before = x.run('JSON.stringify(state)');
  await tick(); const t = plain(x.act.trail()), tr = plain(x.act.traveler()); assert.ok(!t.some(c => /migrated/i.test(c.key + c.full))); assert.equal(tr.chapters, t.length);
  assert.deepEqual(t.filter(c => c.key === 'ACT14').map(c => c.date), ['2026-03-14']); const m14 = plain(x.act.memory('ACT14')); assert.deepEqual([m14.index >= 0, m14.done, m14.date], [true, true, '2026-03-14'], '旅程列了，點進去就是讀過'); assert.equal(plain(x.act.memory('NUM99')).done, false);
  x.w.state.completed.ACT14 = '2026-03-14'; assert.equal(x.run('JourneyHomeModel.journey(state.completed)').filter(k => /14$/.test(k)).length, 1, '兩種鍵並存只算一章'); delete x.w.state.completed.ACT14;
  const w = x.run("JourneyHomeModel.wearIntent(state, 'hand', itemIdentity(state.items.find(i => i.slot === 'item')))"); assert.deepEqual(plain(w), { field: 'item', value: '🪵' }, '舊手持穿得上');
  const g = plain(x.act.closet()); assert.equal(g.find(i => i.name === '早期手持').slot, 'hand'); assert.equal(tr.itemCount, g.filter(i => ['hat', 'body', 'hand', 'bg', 'title'].includes(i.slot)).length, '總數＝五個分頁加起來');
  assert.equal(x.run('JSON.stringify(state)'), before);
});
