// 寫默想、問 AI、完成拆開；成就排隊；領獎交接；回到讀過的章；LINE 不等圖片（B 介面卡 4.3，2026-12-28）。
// 用假頁面與假網路跑 app.js 真正的函式；真瀏覽器的部分另見 docs/integration/session-split-b-2026-12-28.md。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const core = require('../core.js');
const ROOT = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8'), html = fs.readFileSync(path.join(ROOT, 'bible-game-v2.html'), 'utf8');
const between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i >= 0 && j > i, `app.js 找不到區段：${a}`); return app.slice(i, j); };
const SRC = [
  between('let achievementQueue = [];', 'async function checkAchievements'), between('function showNextAchievement() {', 'function reviewAchievement('),
  between('const _reflDrafts = new Map();', '// v2.12 hotfix 策略 A') + '\n  ch = data.chapter; selectedChapter = ch; restoreReflDraft(); _rewardGone(); renderChoices(data); _restoreSession(data); }',
  between('function _restoreSession(', '// 一般章四格渲染'), between('function confirmChoice(', '// ══ REFLECTION'),
  between("document.addEventListener('visibilitychange', () => { if (!document.hidden) flushReflPending();", '// ── 寫默想、問 AI、完成，三件事分開'), between('// ── 寫默想、問 AI、完成，三件事分開', '// ══ COMPLETE'), between('async function completeDevotional() {', '// 完成計分的純函式'),
  between('let _finalizing = null;', '// ══ REWARD'),
  between('let lastRewardItems = [];', 'function showReward('), between('function closeReward() {', '// ══ 自我約定'),
  between('function _tellHome(', '// ── 雲端主文件同步'), between('function _syncMainDoc(', 'function saveToFirestore('),
].join('\n');
const tick = (ms = 0) => new Promise(r => setTimeout(r, ms));

function world({ uid = 'u1' } = {}) {
  const els = {}, calls = [], net = { save: 'cloud' }, timers = [], clock = { t: 0 };
  const mkEl = id => { const cls = new Set(); return { id, value: '', innerHTML: '', textContent: '', style: {}, disabled: false, readOnly: false, hidden: false, children: [], cls,
    classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c), toggle: (c, on) => { on ? cls.add(c) : cls.delete(c); } }, appendChild(c) { this.children.push(c); }, remove() {}, querySelector: () => ({}), scrollIntoView() { calls.push('scroll'); } }; };
  const el = id => (els[id] ||= mkEl(id));
  const observers = [], events = {};
  const w = {
    ...core, console: { warn() {}, error() {} }, Promise, JSON, Object, Map, Set, Math, Date, String, AbortController, clearTimeout: t => { timers[t] = null; },
    setTimeout: (f, ms) => { timers.push({ f, ms, at: clock.t + ms }); return timers.length - 1; },
    MutationObserver: class { constructor(f) { this.f = f; } observe() { observers.push(this); } disconnect() { observers.splice(observers.indexOf(this), 1); } },
    document: { getElementById: id => (id === 'login-busy' ? null : el(id)), querySelectorAll: () => ['A', 'B', 'C', 'D'].map(k => el('choice-' + k)).map(b => (b.querySelector = () => null, b)), querySelector: () => null, body: el('body'), createElement: mkEl, activeElement: null, hidden: false, addEventListener: (n, f) => (events[n] ||= []).push(f) }, addEventListener: (n, f) => (events[n] ||= []).push(f), events,
    currentUser: uid ? { uid } : null, _authSeq: 1, owner: uid || 'guest', getStateOwner: () => w.owner, done: new Set(), isChapterDone: c => c != null && (w.done.has(core.chapterKey(c)) || !!w.state.completed[core.chapterKey(c)]),
    getChapter: c => (c ? { chapter: c, reflectionTitle: '題', baseItem: { slot: 'hat', name: '帽', emoji: '🎩' }, bonusItem: { slot: 'bg', name: '景', emoji: '🌄' }, choices: ['A', 'B', 'C', 'D'].map(k => ({ k, text: k })), responses: { A: '回A', B: '回B', C: '回C', D: '回D' }, ...(w.extra || {}) } : null),
    selectedChapter: null, pendingChoice: null, choiceConfirmed: false, reflSubmitted: false, _reflEditStart: null, sessionChoice: null, sessionMood: null, sessionHasRead: false, interactState: null, sessionInteract: null, chapterReadDone: false,
    _homeRun: null, lastReflId: null, lastReflKey: null, lastAiResponse: '', lastAiIsFallback: false, _readXpGiven: new Set(), _readXpKey: c => c,
    _paintRead: g => { w.chapterReadDone = true; calls.push(['read', g]); }, renderInteractResult: (d, r, live, back) => calls.push(['interact', r, live, back]), renderChoices: () => { ['A', 'B', 'C', 'D'].forEach(k => { els['choice-' + k] = mkEl('choice-' + k); }); el('complete-btn').disabled = true; },
    track: (n, p) => calls.push(['track', n, JSON.parse(JSON.stringify(p || {}))]), _elapsed: o => o, showToast: t => calls.push(['toast', t]), showConfirm: async (i, t) => { calls.push(['ask', t]); return w.goBack; },
    // 默想的假雲端與假手機：net.save＝cloud 成功、phone 雲端失敗但手機有存、false 兩邊都失敗
    _readReflPending: () => [], _writeReflPending: () => net.save !== false, _writeReflDoc: async (uid, it) => { calls.push(['save', it.text, it.id, uid]); if (net.saveHold) await net.saveHold; if (net.save !== 'cloud') throw Error('down'); }, scheduleResend() {},
    homeChanged: reason => { calls.push(['home', reason]); if (reason !== 'reset') w._syncRefl(); },   // 和 app.js 的 homeChanged 一樣
    state: { items: [], completed: {}, xp: 10, level: 1, streak: 0, gender: 'm' }, todayStr: () => '2026-12-28', booksCompleted: () => 0, _wornDirty: new Set(), watchChapterSave() {}, saveState: () => calls.push('saveState'), flushToFirestore() {}, renderAvatar() {}, renderChapterGrid() {}, renderSaveState() {}, checkAchievements: async () => {},
    saveChapterRecord: (ch, c, has, read, t) => calls.push(['finish', t, w.lastAiResponse]), showReward: (i, b, has) => calls.push(['reward', has]),
    _whoNow: () => (w.currentUser ? w.currentUser.uid : 'guest'), drift: false, _memToPhone() {}, _ownerDrifted: () => w.drift, stateBelongsToCurrentUser: () => w.owner === w.currentUser.uid,
    _openSeq: 0, _dayBarDate: '', getChapterInfo: c => !!c,
    currentNudgeFieldKey: null, _syncJob: null, _mainDirty: false, _retryN: 0,
    AI_FALLBACK_TEXT: '備用', AI_FUNCTION_URL: 'ai', chapterFull: c => c, aiEquipment: () => [],
    fetch: (u, o) => { calls.push(['fetch', JSON.parse(o.body)]); net.signal = o.signal; return net.fetch ? net.fetch(o) : Promise.resolve({ json: async () => ({ aiResponse: 'AI:' + JSON.parse(o.body).playerText }) }); },
    renderAchievementCard: a => { calls.push(['card', [].concat(a).map(x => x.key).join()]); el('ach-unlock-overlay').classList.add('show'); }, launchConfetti: () => calls.push('confetti'),
    closeOverlay: id => { calls.push('close:' + id); el(id).classList.remove('show'); }, exitFocusMode: () => calls.push('exitFocus'), refreshHome: () => calls.push('refreshHome'),
    findScheduleDate: () => null, getScheduleChapters: () => [], calSelectedDate: null, pendingProfileNudge: false, _sameValue: null, maybeShowProfileNudge: () => calls.push('nudge'), _saveWatch: { checking: 0 },
  };
  w.window = w; vm.createContext(w); vm.runInContext(SRC, w);
  const run = s => vm.runInContext(s, w);
  const x = { w, run, net, els, el, calls, timers, open: ch => run(`selectChapter(${JSON.stringify(ch)})`), openReal: ch => run(`openChapter(${JSON.stringify(ch)})`), type: t => run(`setReflDraft(${JSON.stringify(t)})`),
    pass: ms => { clock.t += ms; timers.forEach((t, i) => { if (t && t.at <= clock.t) { timers[i] = null; t.f(); } }); },   // 假時鐘往前走
    fire: ms => { timers.forEach((t, i) => { if (t && t.ms === ms) { timers[i] = null; t.f(); } }); }, closeCard: () => { el('ach-unlock-overlay').classList.remove('show'); [...observers].forEach(o => o.f()); },
    ev: n => calls.filter(c => c[0] === 'track' && (!n || c[1] === n)).map(c => c[2]), n: k => calls.filter(c => c === k || c[0] === k).length };
  x.open('NUM4'); return x;
}
const hold = () => { let go; const p = new Promise(r => { go = r; }); return [p, go]; };

test('只完成、不問 AI：AI 請求 0 次；默想照存、submit_reflection 送一次、沒有 AI 事件', async () => {
  const x = world(); x.run("confirmChoice('B')"); x.type('甲');
  assert.deepEqual({ ...await x.run('completeChapter()') }, { ok: true, reason: '' });
  assert.equal(x.n('fetch'), 0); assert.deepEqual(x.calls.find(c => c[0] === 'finish'), ['finish', '甲', '']);
  assert.equal(x.ev('submit_reflection').length, 1); assert.equal(x.ev('ai_response_received').length, 0);
});
test('AI 還在等就直接完成：請求真的中斷、立刻完成；晚回的不進紀錄、不送事件、不改畫面', async () => {
  const x = world(); x.run("confirmChoice('A')"); x.type('甲'); const [p, go] = hold(); x.net.fetch = () => p.then(() => ({ json: async () => ({ aiResponse: '晚' }) }));
  const ask = x.run('askCompanion()'); await tick(); assert.equal(x.n('fetch'), 1);
  assert.equal((await x.run('completeChapter()')).ok, true); assert.equal(x.net.signal.aborted, true);
  assert.equal((await ask).status, 'stale'); go(); await tick();
  assert.deepEqual([x.w.lastAiResponse, x.ev('ai_response_received').length, x.calls.find(c => c[0] === 'finish')[2]], ['', 0, '']);
});
test('AI 在期限前最後一刻才回：照常顯示、計時器收掉、沒有 timedOut', async () => {
  const x = world(); x.type('甲'); const [p, go] = hold(); x.net.fetch = () => p.then(() => ({ json: async () => ({ aiResponse: 'AI:甲' }) }));
  const a = x.run('askCompanion()'); await tick(); assert.equal(x.timers.filter(t => t && t.ms === 10000).length, 1); x.pass(9900); go(); const r = await a;
  assert.deepEqual({ ...r }, { status: 'ok', text: 'AI:甲' }); assert.equal(x.w.lastAiIsFallback, false);
  assert.equal(x.timers.filter(t => t && t.ms === 10000).length, 0); x.pass(5000); assert.equal(x.w.lastAiResponse, 'AI:甲'); assert.equal(x.w.lastAiIsFallback, false); assert.deepEqual(x.ev('ai_response_received'), [{ chapter: 'NUM4', isFallback: false, withEquipment: false }]);
});
test('10 秒沒回、或只回標頭而內容卡住：備用文字、timedOut，之後才到的什麼都不改', async () => {
  for (const body of [false, true]) {
    const x = world(); x.type('甲'); const [p, go] = hold();
    x.net.fetch = () => (body ? Promise.resolve({ json: () => p }) : p.then(() => ({ json: async () => ({ aiResponse: '晚' }) })));
    const ask = x.run('askCompanion()'); await tick(); x.fire(10000);
    assert.deepEqual({ ...await ask }, { status: 'fallback', text: '備用' }); assert.equal(x.net.signal.aborted, true);
    go({ aiResponse: '晚' }); await tick();
    assert.equal(x.w.lastAiResponse, '備用'); assert.deepEqual(x.ev('ai_response_received'), [{ chapter: 'NUM4', isFallback: true, withEquipment: false, timedOut: true }]);
  }
});
test('網路失敗、伺服器說備用、回應壞掉：都是備用文字，但不算逾時', async () => {
  for (const f of [() => Promise.reject(new Error('down')), async () => ({ json: async () => ({ aiResponse: '伺服器備用', isFallback: true }) }), async () => ({ json: async () => null }), async () => ({ json: async () => ({ error: 'x' }) })]) {
    const x = world(); x.type('甲'); x.net.fetch = f; assert.equal((await x.run('askCompanion()')).status, 'fallback');
    assert.equal(x.ev('ai_response_received')[0].timedOut, undefined); assert.ok(x.w.lastAiResponse);
  }
});
test('等存檔或等 AI 的途中換章、換人、或這章在別處完成了：stale，什麼都不留', async () => {
  for (const at of ['save', 'fetch']) for (const how of ['chapter', 'account', 'done']) {
    const x = world(); x.type('甲'); const [p, go] = hold(); if (at === 'save') x.net.saveHold = p; else x.net.fetch = () => p.then(() => ({ json: async () => ({ aiResponse: '晚' }) }));
    const ask = x.run('askCompanion()'); await tick();
    if (how === 'chapter') x.open('NUM5'); if (how === 'account') x.w._authSeq++; if (how === 'done') x.w.done.add('NUM4');
    go(); assert.equal((await ask).status, 'stale', at + how); assert.equal(x.w.lastAiResponse, '', at + how); assert.equal(x.ev('ai_response_received').length, 0);
    if (at === 'save') assert.equal(x.n('fetch'), 0, how);
  }
});
test('又問一次：前一次作廢，只留後一次的回應', async () => {
  const x = world(); x.type('甲'); const [p, go] = hold(); x.net.fetch = () => p.then(() => ({ json: async () => ({ aiResponse: '舊' }) }));
  const a = x.run('askCompanion()'); await tick(); x.net.fetch = null; x.type('乙');
  assert.equal((await x.run('askCompanion()')).text, 'AI:乙'); go(); assert.equal((await a).status, 'stale');
  assert.equal(x.w.lastAiResponse, 'AI:乙'); assert.equal(x.run('_reflSentText'), '乙'); assert.equal(x.ev('submit_reflection').length, 1, '每次開章只送一次');
});
test('存默想：雲端／手機／訪客／沒存成／沒寫，各回各的；沒存成就不問 AI', async () => {
  for (const [save, uid, want] of [['cloud', 'u1', { ok: true, where: 'cloud' }], ['phone', 'u1', { ok: true, where: 'phone' }], ['x', null, { ok: true, where: 'guest' }], [false, 'u1', { ok: false, where: 'none' }]]) {
    const x = world({ uid }); x.net.save = save; x.type('甲'); assert.deepEqual({ ...await x.run('saveReflection()') }, want); assert.equal(x.n('save'), uid ? 1 : 0);
    if (!want.ok) { assert.equal((await x.run('askCompanion()')).status, 'save-failed'); assert.equal(x.n('fetch'), 0); assert.equal(x.w.reflSubmitted, false); }
  }
  const x = world(); assert.deepEqual({ ...await x.run('saveReflection()') }, { ok: false, where: 'none' }); assert.equal(x.ev().length, 0);
});
test('完成的原因碼：情境題沒確認、清空後反悔、默想沒存成、已完成、連點', async () => {
  let x = world(); assert.equal((await x.run('completeChapter()')).reason, 'choice');
  x.run("confirmChoice('A')"); x.type('甲'); await x.run('saveReflection()'); x.type(''); x.w.goBack = true;
  assert.equal((await x.run('completeChapter()')).reason, 'cancelled'); x.type('丙'); x.net.save = false; assert.equal((await x.run('completeChapter()')).reason, 'save-failed');
  x.net.save = 'cloud'; const all = await Promise.all([x.run('completeChapter()'), x.run('completeChapter()'), x.run('completeChapter()')]);
  assert.deepEqual(all.map(r => r.reason), ['', 'busy', 'busy']); assert.equal(x.n('finish'), 1); assert.equal((await x.run('completeChapter()')).reason, 'done');
});
test('正在完成時不能再改字、也不能再問 AI', async () => {
  const x = world(); x.run("confirmChoice('A')"); x.type('甲'); const [p, go] = hold(); x.net.saveHold = p;
  const c = x.run('completeChapter()'); await tick(); x.type('乙'); assert.equal(x.el('refl-text').value, '甲'); assert.equal((await x.run('askCompanion()')).status, 'stale'); go(); assert.equal((await c).ok, true); assert.equal(x.n('fetch'), 0);
});
test('confirmChoice：只收有的選項、只收一次、互動題進行中不收', () => {
  const x = world(); assert.equal(x.run("confirmChoice('Z')"), false); assert.equal(x.run("confirmChoice('C')"), true); assert.equal(x.run("confirmChoice('A')"), false);
  assert.equal(x.w.sessionChoice, 'C'); assert.equal(x.el('complete-btn').disabled, false); assert.deepEqual(x.ev('choice_confirm'), [{ chapter: 'NUM4', choice: 'C' }]);
  const y = world(); y.w.interactState = {}; assert.equal(y.run("confirmChoice('A')"), false);
});
test('心情：只收頁面上那五項與「先不說」', () => {
  const x = world(); const page = [...html.matchAll(/pickMood\('([^']+)'\)/g)].map(m => m[1]); assert.equal(page.length, 5); assert.deepEqual([...x.run('MOODS')], page);
  page.forEach(m => { x.run(`setSessionMood('${m}')`); assert.equal(x.w.sessionMood, m); }); x.run("setSessionMood('亂寫'); setSessionMood(undefined)"); assert.equal(x.w.sessionMood, page[4]); x.run('setSessionMood(null)'); assert.equal(x.w.sessionMood, null);
});
test('換章再回來：選擇、心情、已讀都在，不重送事件；別章看不到；完成後不留', () => {
  const x = world(); x.run("confirmChoice('B'); setSessionMood('想安靜一下'); sessionHasRead = true; _readXpGiven.add('NUM4')"); const before = x.ev().length;
  x.open('NUM5'); assert.deepEqual([x.w.sessionChoice, x.w.sessionMood, x.w.sessionHasRead, x.w.choiceConfirmed], [null, null, false, false]);
  x.open('NUM4'); assert.deepEqual([x.w.sessionChoice, x.w.sessionMood, x.w.sessionHasRead, x.w.choiceConfirmed], ['B', '想安靜一下', true, true]);
  assert.equal(x.ev().length, before); assert.equal(x.el('complete-btn').disabled, false); assert.equal(x.el('choice-B').classList.contains('selected'), true); assert.equal(x.el('choice-feedback').textContent, '回B'); assert.deepEqual(x.calls.filter(c => c[0] === 'read'), [['read', false]]);
  x.w.done.add('NUM4'); x.open('NUM5'); x.w.done.delete('NUM4'); x.open('NUM4'); assert.equal(x.w.sessionChoice, null);
});
test('換章再回來：互動結果重放但不捲動；換人整份丟掉', () => {
  const x = world(); x.w.extra = { interact: { type: 'order' } }; x.w.interactKind = () => 'order'; x.w.interactState = { picked: ['a'] }; x.run("choiceConfirmed = true; sessionInteract = { kind: 'order', result: 'skip', hintUsed: false }");
  x.open('NUM5'); x.open('NUM4'); assert.deepEqual(x.calls.filter(c => c[0] === 'interact'), [['interact', 'skip', true, true]]); assert.equal(x.w.sessionInteract.result, 'skip'); assert.equal(x.w.choiceConfirmed, true);
  x.w.owner = 'u2'; x.open('NUM5'); x.w.owner = 'u1'; x.open('NUM4'); assert.equal(x.w.sessionInteract, null);
});

const ach = k => `achievementQueue.push({ key: '${k}', tier: 1 }); if (!showingAchievement) showNextAchievement();`;
test('成就彩帶：每張新成就各一次；領獎畫面蓋著時等它關掉才放', () => {
  assert.doesNotMatch(app, /showConfetti/); assert.doesNotMatch(between('function reviewAchievement(', '// ── Achievement page'), /onfetti/);
  const x = world(); x.run(ach('a') + ach('b')); assert.deepEqual([x.n('card'), x.n('confetti')], [1, 1]); x.closeCard(); x.fire(400); assert.deepEqual([x.n('card'), x.n('confetti')], [2, 2]);
  const y = world(); y.el('reward-overlay').classList.add('show'); y.run(ach('a')); assert.equal(y.n('confetti'), 0); y.run('closeReward()'); assert.equal(y.n('confetti'), 1); y.el('reward-overlay').classList.add('show'); y.run('closeReward()'); assert.equal(y.n('confetti'), 1);
});
test('成就卡開著時又來新成就：關掉後再合成下一張；開著時換人，排隊的不播', () => {
  const keys = x => x.calls.filter(c => c[0] === 'card').map(c => c[1]);
  const x = world(); x.run(ach('a')); x.run(ach('b') + ach('c')); assert.deepEqual(keys(x), ['a']); x.closeCard(); x.fire(400); assert.deepEqual(keys(x), ['a', 'b,c']); x.closeCard(); x.fire(400); assert.equal(x.n('card'), 2);
  const y = world(); y.run(ach('a')); y.run(ach('b')); y.run('_dropCeremony()'); y.closeCard(); y.fire(400); assert.deepEqual(keys(y), ['a']);
});
const present = x => x.run("setRewardPresenter(p => { got = p; }); pendingProfileNudge = true; _rewardOpenAt = 1; _presentReward({ name: '甲' }, null, [], '文')");
test('新領獎畫面：成就排在後面，離開才播，播完才問個人資料', () => {
  const x = world(); assert.equal(present(x), true); assert.equal(x.w.got.shareText, '文'); x.w._saveWatch = { checking: 1 };
  x.run(ach('a') + ach('b')); assert.equal(x.n('card'), 0);
  x.run('leaveReward(); leaveReward()'); assert.equal(x.ev('reward_close').length, 1); assert.equal(x.n('card'), 1); x.fire(600); assert.equal(x.n('nudge'), 0);
  x.closeCard(); x.fire(400); x.closeCard(); x.fire(400); x.fire(600); assert.equal(x.n('nudge'), 0, '還沒判定完成就');
  x.w._saveWatch.checking = 0; x.run('_pumpAfterAch()'); x.fire(600); assert.deepEqual([x.n('card'), x.n('nudge')], [1, 1]);
  assert.deepEqual(x.calls.filter(c => c[0] === 'card'), [['card', 'a,b']], '一起解鎖的排在同一張卡');
  assert.deepEqual(x.ev('achievement_unlocked').length, 2, '每個成就仍各記一筆');
});
test('新領獎畫面被收掉：換章放行成就；換人連排隊的一起丟；畫面自己出錯就退回原本的', () => {
  let x = world(); present(x); x.run(ach('a')); x.open('NUM5'); assert.equal(x.n('card'), 1); assert.equal(x.ev('reward_close').length, 0);
  x = world(); present(x); x.run(ach('a')); x.run('_dropCeremony()'); assert.deepEqual([x.n('card'), x.w.pendingProfileNudge], [0, false]); x.run(ach('b')); assert.equal(x.n('card'), 1);
  x = world(); x.run("setRewardPresenter(() => { throw new Error('壞') })"); assert.equal(x.run("_presentReward({}, null, [], '')"), false); x.run(ach('a')); assert.equal(x.n('card'), 1);
});
test('通知畫面：還沒有 homeChanged 不出錯；它自己出錯也不影響存檔', () => {
  const x = world(); delete x.w.homeChanged; x.run("_tellHome('sync')"); x.w.homeChanged = r => { x.calls.push(['home', r]); throw new Error('畫面壞了'); }; x.run("_tellHome('sync')"); assert.deepEqual(x.calls.filter(c => c[0] === 'home'), [['home', 'sync']]);
  assert.match(between('function renderSaveState(', '// 另一個分頁可能'), /if \(s !== _saveTold\) \{ _saveTold = s; [^\n]*_tellHome\('save'\); \}\n  if \(!bar\) return;/);
});
test('LINE 登入回來不等圖片：掛在開機流程之後，不掛 load', () => {
  assert.doesNotMatch(app, /addEventListener\('load'/);
  const calls = [...app.matchAll(/handleLineCallback\(\)/g)]; assert.equal(calls.length, 2, '定義一次、呼叫一次');
  const boot = app.indexOf("document.addEventListener('DOMContentLoaded', () => {\n"), line = app.indexOf("document.addEventListener('DOMContentLoaded', () => { handleLineCallback(); });"); assert.ok(boot > 0 && line > boot);
});

// ── 叩叩第一輪覆核（2026-12-28）指出的漏洞 ──
const full = async (x, t) => { x.run("confirmChoice('A')"); x.el('refl-text').value = t; };
test('舊畫面等 AI 時改了字、別的分頁先完成：改過的那一版存好，字也還在輸入欄；存不進去要說', async () => {
  for (const save of ['cloud', false]) {
    const x = world(); await full(x, '甲'); const [p, go] = hold(); x.net.fetch = () => p.then(() => ({ json: async () => ({ aiResponse: '晚' }) }));
    const c = x.run('completeDevotional()'); await tick(); x.el('refl-text').value = '乙'; x.w.done.add('NUM4'); x.net.save = save; go(); await c;
    assert.deepEqual(x.calls.filter(k => k[0] === 'save').map(k => k[1]), ['甲', '乙']); assert.equal(x.el('refl-text').value, '乙'); assert.equal(x.n('finish'), 0); await tick();
    assert.equal(x.calls.some(k => k[0] === 'toast' && /默想沒存成功/.test(k[1])), save === false);
  }
});
test('回應出來之後才在別處完成：按領取會存好這一版、換成已完成，不會按了沒反應', async () => {
  const x = world(); await full(x, '甲'); await x.run('completeDevotional()'); const btn = x.el('ai-resp').children.at(-1); x.el('refl-text').value = '乙'; x.w.done.add('NUM4');
  const s = x.run('_chapterSession'); await btn.onclick(); assert.equal(x.run('_chapterSession'), s + 1); assert.deepEqual(x.calls.filter(k => k[0] === 'save').map(k => k[1]), ['甲', '乙']); assert.equal(x.el('refl-text').value, '乙');
});
test('清空默想後完成，一律先問一次：存到一半清空、換章回來再清空、還沒問 AI 就清空', async () => {
  const paths = [async x => { const [p, go] = hold(); x.net.saveHold = p; const a = x.run('askCompanion()'); await tick(); x.type(''); const r = x.run('completeChapter()'); await tick(); go(); await a; return r; },
    async x => { await x.run('saveReflection()'); x.open('NUM5'); x.open('NUM4'); assert.equal(x.el('refl-text').value, '甲'); x.type(''); return x.run('completeChapter()'); }, async x => { x.type(''); return x.run('completeChapter()'); }];
  for (const f of paths) for (const back of [true, false]) { const x = world(); x.w.goBack = back; x.run("confirmChoice('A')"); x.type('甲'); const r = await f(x); assert.equal(x.n('ask'), 1); assert.deepEqual({ ...r }, back ? { ok: false, reason: 'cancelled' } : { ok: true, reason: '' }); }
  const y = world(); y.w.goBack = false; y.run("confirmChoice('A')"); await y.run('completeChapter()'); assert.equal(y.n('ask'), 0, '從頭沒寫的不問');
});
test('舊畫面清空後完成：只問一次；選擇回去寫，完成鈕還能再按', async () => {
  const x = world(); await full(x, '甲'); await x.run('saveReflection()'); x.open('NUM5'); x.open('NUM4'); x.el('refl-text').value = ''; x.w.goBack = true;
  await x.run('completeDevotional()'); assert.deepEqual(x.calls.filter(k => k[0] === 'ask'), [['ask', '默想已經清空']]); assert.equal(x.el('complete-btn').disabled, false); assert.equal(x.n('finish'), 0);
});
test('離開領獎後換人：剩下的成就、正在播的那張、排好的提問，都不會到下一個人身上', () => {
  for (const at of ['card', 'gap', 'nudge']) {
    const x = world(); present(x); x.run(ach('a') + ach('b')); x.run('leaveReward()'); assert.equal(x.n('card'), 1);
    if (at !== 'card') x.closeCard(); if (at === 'nudge') { x.fire(400); x.closeCard(); x.fire(400); }
    const n = x.n('card'); x.w.currentUser = { uid: 'u2' }; x.run('_dropCeremony()'); assert.equal(x.el('ach-unlock-overlay').classList.contains('show'), false, '正在播的那張要收掉'); x.closeCard(); x.fire(400); x.fire(400); x.fire(600);
    assert.deepEqual([x.n('card'), x.n('nudge')], [n, 0], at); assert.equal(x.el('ach-unlock-overlay').classList.contains('show'), false); x.run(ach('c')); assert.equal(x.n('card'), n + 1, '下一個人自己的照播');
  }
  const y = world(); y.w.pendingProfileNudge = true; y.run('closeReward()'); y.w.currentUser = { uid: 'u2' }; y.fire(600); assert.equal(y.n('nudge'), 0, '舊領獎畫面關掉後換人');
  assert.match(app.slice(app.indexOf('auth.onAuthStateChanged('), app.indexOf('await _runSettle(user, seq);')), /\n  _dropCeremony\(\);\n/);
});
test('新領獎畫面沒說一聲就不見（換章、解除登記、非同步出錯）：成就照播，個人資料照問一次', async () => {
  for (const how of ["selectChapter('NUM5')", 'setRewardPresenter(null)', '']) {
    const x = world(); if (how) present(x); else x.run("setRewardPresenter(async () => { throw new Error('壞') }); pendingProfileNudge = true; _presentReward({}, null, [], '')");
    x.run(ach('a')); if (how) x.run(how); await tick(); assert.equal(x.n('card'), 1, how); x.closeCard(); x.fire(400); x.fire(600); assert.deepEqual([x.n('nudge'), x.w.pendingProfileNudge], [1, false], how);
  }
});
test('離開畫面時取消等待：回 stale、請求中斷、什麼都不留；默想照樣存好', async () => {
  const x = world(); x.type('甲'); const [p, go] = hold(); x.net.fetch = () => p.then(() => ({ json: async () => ({ aiResponse: '晚' }) })); const a = x.run('askCompanion()'); await tick();
  x.run('cancelCompanion()'); assert.equal((await a).status, 'stale'); go(); await tick(); assert.deepEqual([x.net.signal.aborted, x.w.lastAiResponse, x.ev('ai_response_received').length, x.n('save')], [true, '', 0, 1]);
});
test('登入的人和畫面上的進度對不上：不存、不問、不完成；等 AI 途中才對不上，也不收', async () => {
  for (const f of [x => { x.w.currentUser = { uid: 'u2' }; }, x => { x.w.drift = true; }, x => { x.w.currentUser = null; }]) {
    const x = world(); x.run("confirmChoice('A')"); x.type('甲'); f(x);
    assert.deepEqual([(await x.run('saveReflection()')).ok, (await x.run('askCompanion()')).status, (await x.run('completeChapter()')).reason], [false, 'stale', 'moved']); assert.deepEqual([x.n('save'), x.n('fetch'), x.n('finish')], [0, 0, 0]);
    const y = world(); y.type('甲'); const [p, go] = hold(); y.net.fetch = () => p.then(() => ({ json: async () => ({ aiResponse: '晚' }) })); const a = y.run('askCompanion()'); await tick(); f(y); go(); assert.equal((await a).status, 'stale'); assert.equal(y.w.lastAiResponse, '');
  }
  const g = world({ uid: null }); g.type('甲'); assert.equal((await g.run('saveReflection()')).ok, true, '一般訪客不受影響');
});
test('存默想的途中別處先完成：回報 done、不發獎；完成後再存不會多一篇', async () => {
  const x = world(); x.run("confirmChoice('A')"); x.type('甲'); const [p, go] = hold(); x.net.saveHold = p; const c = x.run('completeChapter()'); await tick(); x.w.done.add('NUM4'); go();
  assert.deepEqual({ ...await c }, { ok: false, reason: 'done' }); assert.deepEqual([x.n('finish'), x.n('reward')], [0, 0]);
  const y = world(); y.run("confirmChoice('A')"); y.type('甲'); assert.equal((await y.run('completeChapter()')).ok, true); assert.equal((await y.run('saveReflection()')).ok, false); assert.equal(y.n('save'), 1);
});
test('完成的結果是真的計分：連點十次只算一次；存的是最後一版，同樣的字不重存', async () => {
  const x = world(); x.run("confirmChoice('A')"); x.type('甲'); await x.run('askCompanion()'); await x.run('saveReflection()'); assert.equal(x.n('save'), 1); x.type('乙');
  const rs = await Promise.all(Array.from({ length: 10 }, () => x.run('completeChapter()'))); assert.equal(rs.filter(r => r.ok).length, 1);
  const saves = x.calls.filter(k => k[0] === 'save'); assert.deepEqual(saves.map(k => k[1]), ['甲', '乙']); assert.equal(x.w.lastReflId, saves[1][2]); assert.notEqual(saves[0][2], saves[1][2]);
  assert.deepEqual([x.w.state.xp, x.w.state.items.length, x.w.state.streak, x.w.state.completed.NUM4], [45, 2, 1, '2026-12-28']); assert.deepEqual(x.calls.find(k => k[0] === 'finish'), ['finish', '乙', 'AI:甲']); assert.equal(x.run('_reflSentText'), '甲');
});
test('再問一次還在等就完成：紀錄裡的回應仍標得出是針對前一版', async () => {
  const x = world(); x.run("confirmChoice('A')"); x.type('甲'); await x.run('askCompanion()'); x.type('乙'); x.net.fetch = () => new Promise(() => {}); x.run('askCompanion()'); await tick();
  assert.equal((await x.run('completeChapter()')).ok, true); assert.deepEqual(x.calls.find(k => k[0] === 'finish'), ['finish', '乙', 'AI:甲']); assert.equal(x.run('_reflSentText'), '甲');
});
test('新畫面問過 AI 後退回舊畫面：看得到同一則回應和領取鈕，不再問一次；改過字才重問', async () => {
  const x = world(); x.run("confirmChoice('A')"); x.type('甲'); await x.run('askCompanion()'); await x.run('completeDevotional()');
  assert.equal(x.el('ai-resp').classList.contains('show'), true); assert.equal(x.el('ai-resp-text').textContent, 'AI:甲'); assert.equal(x.n('fetch'), 1); await x.el('ai-resp').children.at(-1).onclick(); assert.equal(x.n('finish'), 1);
  const y = world(); y.run("confirmChoice('A')"); y.type('甲'); await y.run('askCompanion()'); y.type('乙'); await y.run('completeDevotional()'); assert.equal(y.n('fetch'), 2); assert.equal(y.el('ai-resp-text').textContent, 'AI:乙');
});
test('一輪同步沒跑完又要求再跑：每一輪結束都通知一次', async () => {
  const x = world(); let n = 0; const gates = [hold(), hold()]; x.w._syncOnce = async () => { const g = gates[n++]; await g[0]; return { ok: true }; }; x.w.homeChanged = r => x.calls.push(['home', r]); x.w.readerRefresh = () => x.calls.push(['reader']);
  const p = x.run("_syncMainDoc('u1')"); x.run("_syncMainDoc('u1')"); gates[0][1](); await tick(); assert.deepEqual([n, x.n('home')], [2, 1], '第二輪還在跑，第一輪的已經通知'); gates[1][1](); await p; await tick(); assert.equal(x.n('home'), 2); assert.equal(x.n('reader'), 2, '新閱讀頁每一輪也收到');
});

// ── 叩叩第二輪覆核（2026-12-28）──
const late = x => { const [p, go] = hold(); x.net.fetch = () => p.then(() => ({ json: async () => ({ aiResponse: '晚' }) })); return go; };
const saves = x => x.calls.filter(k => k[0] === 'save').map(k => [k[1], k[3]]);
test('等 AI 時換成另一個已完成這章的帳號：上一個人改過的字不會寫進新帳號', async () => {
  for (const uid of ['u1', null]) {
    const x = world({ uid }); await full(x, '甲'); const go = late(x), c = x.run('completeDevotional()'); await tick(); x.el('refl-text').value = '甲改';
    x.w.currentUser = { uid: 'u2' }; x.w.owner = 'u2'; x.w._authSeq++; x.w.done.add('NUM4'); go(); await c; x.run('completeDevotional()'); await x.run('completeChapter()'); await x.run('saveReflection()'); x.open('NUM5'); await tick();
    assert.deepEqual(saves(x).filter(v => v[1] === 'u2'), []); assert.equal(x.el('refl-text').value, ''); x.open('NUM4'); assert.equal(x.el('refl-text').value, '', '新帳號看不到');
  }
});
test('換人時個人資料提問開著：關掉，按儲存也不會寫進下一個人', () => {
  const x = world(); x.el('profile-nudge-overlay').classList.add('show'); x.w.currentNudgeFieldKey = 'district'; x.run('_dropCeremony()');
  assert.equal(x.el('profile-nudge-overlay').classList.contains('show'), false); assert.equal(x.w.currentNudgeFieldKey, null);
  assert.match(between('async function submitProfileNudge()', '\n}'), /if \(!val \|\| !currentNudgeFieldKey\) return;/);
});
test('別處完成後立刻換章、手機和雲端都存不進：說出來，回到那一章字還在', async () => {
  const x = world(); await full(x, '甲'); await x.run('completeDevotional()'); x.el('refl-text').value = '乙'; x.w.done.add('NUM4'); x.net.save = false; const [p, go] = hold(); x.net.saveHold = p;
  x.el('ai-resp').children.at(-1).onclick(); x.open('NUM5'); assert.equal(x.el('refl-text').value, ''); go(); await tick(); assert.ok(x.calls.some(k => k[0] === 'toast' && /默想沒存成功/.test(k[1])));
  x.open('NUM4'); assert.equal(x.el('refl-text').value, '乙');
});
test('存默想的途中別的分頁換了人：不計分、不發獎，也不說成功', async () => {
  for (const call of ['completeChapter()', 'saveReflection()']) {
    const x = world(); x.run("confirmChoice('A')"); x.type('甲'); const [p, go] = hold(); x.net.saveHold = p; const c = x.run(call); await tick(); x.w.drift = true; go(); const r = await c;
    assert.equal(r.ok, false, call); assert.deepEqual([x.n('finish'), x.n('reward'), Object.keys(x.w.state.completed).length, x.w.state.xp], [0, 0, 0, 10]); assert.deepEqual(saves(x), [['甲', 'u1']]);
  }
});
test('完成的結果跟著各自那一次：第二章馬上開始完成，不會把第一章說成沒完成', async () => {
  const y = world(); y.run("confirmChoice('A')"); const [p, go] = hold(); y.w.saveChapterRecord = () => { y.calls.push(['finish']); Promise.resolve().then(() => { y.open('NUM5'); y.run("confirmChoice('A')"); y.type('乙'); y.net.saveHold = p; y.two = y.run('completeChapter()'); }); };
  assert.deepEqual({ ...await y.run('completeChapter()') }, { ok: true, reason: '' }); y.w.saveChapterRecord = () => {}; go(); assert.deepEqual({ ...await y.two }, { ok: true, reason: '' });
  const z = world(); await full(z, '甲'); const [q, on] = hold(); z.net.saveHold = q; const f = z.run('finalizeCompletion()'); await tick(); z.w.done.add('NUM4'); on(); assert.equal(await f, false, '在別處完成的不算這一次完成'); assert.equal(z.n('reward'), 0);
});
test('新畫面：等 AI 時改字、別處先完成，最新版有存好；再存、再完成都不會多一篇', async () => {
  const x = world(); x.run("confirmChoice('A')"); x.type('甲'); const go = late(x), a = x.run('askCompanion()'); await tick(); x.type('乙'); x.w.done.add('NUM4'); go(); assert.equal((await a).status, 'stale');
  assert.equal((await x.run('completeChapter()')).reason, 'done'); await x.run('saveReflection()'); x.open('NUM5'); x.open('NUM4'); await tick(); assert.deepEqual(saves(x), [['甲', 'u1'], ['乙', 'u1']]); assert.equal(x.el('refl-text').value, '乙');
});
test('等 AI 時登入狀態變了但還在同一章：提示、收起等待點，再按會重問', async () => {
  const x = world(); await full(x, '甲'); const go = late(x), c = x.run('completeDevotional()'); await tick(); x.w._authSeq++; go(); await c;
  assert.equal(x.el('ai-resp').classList.contains('show'), false); assert.equal(x.el('complete-btn').disabled, false); x.net.fetch = null; await x.run('completeDevotional()'); assert.equal(x.el('ai-resp-text').textContent, 'AI:甲'); assert.equal(saves(x).length, 1);
});
test('問要不要寫默想時別處完成了：換成已完成，不停在「正在整理」', async () => {
  const x = world(); x.run("confirmChoice('A')"); x.w.showConfirm = async () => { x.w.done.add('NUM4'); return false; }; const s = x.run('_chapterSession'); await x.run('completeDevotional()'); assert.equal(x.run('_chapterSession'), s + 1); assert.equal(x.n('finish'), 0);
});
test('onSaved 裡就取消或完成：不送出 AI；領獎畫面一出來就被拆掉，個人資料照問', async () => {
  const x = world(); x.type('甲'); assert.equal((await x.run('askCompanion(() => cancelCompanion())')).status, 'stale'); assert.equal(x.n('fetch'), 0);
  const y = world(); y.run("confirmChoice('A')"); y.w.showReward = () => y.run("setRewardPresenter(() => setRewardPresenter(null)); _presentReward({}, null, [], '')"); await y.run('completeChapter()'); await tick(); y.fire(1500); await tick(); y.fire(600); assert.deepEqual([y.n('nudge'), y.w.pendingProfileNudge], [1, false]);
});

// ── 叩叩第三輪覆核（2026-12-28）──
test('確認框開著時換人、或回應出來後登出再按領取：不計分、不發獎、不寫紀錄', async () => {
  const swap = (x, uid) => { x.w.currentUser = uid ? { uid } : null; x.w.owner = uid || 'guest'; x.w._authSeq++; }, clean = x => assert.deepEqual([x.n('finish'), x.n('reward'), x.w.state.xp, x.w.state.items.length], [0, 0, 10, 0]);
  const x = world(); x.run("confirmChoice('A')"); x.w.showConfirm = async () => { swap(x, 'u2'); return false; }; await x.run('completeDevotional()'); clean(x);
  const y = world(); await full(y, '甲'); await y.run('completeDevotional()'); swap(y, null); await y.el('ai-resp').children.at(-1).onclick(); clean(y); assert.equal((await y.run('finalizeCompletion()')), false);
  const z = world(); z.run("confirmChoice('A')"); z.type('甲'); z.type(''); z.w.showConfirm = async () => { swap(z, 'u2'); return false; }; assert.equal((await z.run('completeChapter()')).reason, 'moved'); clean(z);
});
test('個人資料寫入途中換人：下一個人的畫面不變、不提示；沒換人照舊', async () => {
  for (const swap of [true, false]) {
    const [p, go] = hold(), out = [], w = { currentUser: { uid: 'u1' }, profileCache: { groupName: '甲舊' }, console: { warn() {} }, Object, String, renderGroupChip: () => out.push('chip'), closeOverlay: id => out.push(id), showToast: t => out.push(t), document: { getElementById: () => ({ value: '甲組' }) },
      firebase: { firestore: { FieldValue: { serverTimestamp: () => 0 } } }, db: { collection: () => ({ doc: u => ({ collection: () => ({ doc: () => ({ set: async () => { out.push('寫' + u); await p; } }) }) }) }) } };
    vm.createContext(w); vm.runInContext(between('async function saveProfileSegmentation(', '\n}\n') + '\n}\n' + between('async function saveProfileFromSheet(', 'function renderGroupChip('), w);
    const s = vm.runInContext('saveProfileFromSheet()', w); if (swap) { w.currentUser = { uid: 'u2' }; w.profileCache = { groupName: '乙組' }; } go(); await s;
    assert.equal(w.profileCache.groupName, swap ? '乙組' : '甲組'); assert.deepEqual(out, swap ? ['寫u1'] : ['寫u1', 'chip', 'profile-overlay', '已儲存 ✨']);
  }
});
test('改到一半去看別章、原章在別處完成：回來字還在、有存好，再離開再回來也在', async () => {
  const x = world(); x.type('甲'); await x.run('saveReflection()'); x.type('乙'); x.open('NUM5'); x.w.done.add('NUM4'); x.open('NUM4'); assert.equal(x.el('refl-text').value, '乙'); await tick(); assert.deepEqual(saves(x), [['甲', 'u1'], ['乙', 'u1']]);
  x.open('NUM5'); x.open('NUM4'); await tick(); assert.equal(x.el('refl-text').value, '乙'); assert.equal(saves(x).length, 2);
  const g = world({ uid: null }); g.type('甲'); g.open('NUM5'); g.w.done.add('NUM4'); g.open('NUM4'); assert.equal(g.el('refl-text').value, '甲'); assert.equal(g.n('save'), 0);
});
test('按完成之前就在別處完成：換成已完成、存好、字還在；自己完成的章再按什麼都不做', async () => {
  const x = world(); await full(x, '甲'); x.w.done.add('NUM4'); const s = x.run('_chapterSession'); await x.run('completeDevotional()'); await tick(); assert.deepEqual([x.run('_chapterSession'), saves(x).length, x.el('refl-text').value, x.n('finish')], [s + 1, 1, '甲', 0]);
  const y = world(); await full(y, '甲'); await y.run('finalizeCompletion()'); const t = y.run('_chapterSession'); y.el('refl-text').value = '後來改的'; await y.run('completeDevotional()'); y.open('NUM5'); await tick(); assert.equal(y.run('_chapterSession'), t + 1); assert.equal(saves(y).length, 1);
});
test('途中別處完成，不管玩家選什麼、存不存得成，都回 done', async () => {
  const x = world(); x.run("confirmChoice('A')"); x.type('甲'); x.type(''); x.w.showConfirm = async () => { x.w.done.add('NUM4'); return true; }; assert.equal((await x.run('completeChapter()')).reason, 'done');
  const y = world(); y.run("confirmChoice('A')"); y.type('甲'); y.net.save = false; const [p, go] = hold(); y.net.saveHold = p; const c = y.run('completeChapter()'); await tick(); y.w.done.add('NUM4'); go(); assert.equal((await c).reason, 'done'); await tick(); assert.equal(y.el('refl-text').value, '甲'); assert.ok(y.calls.some(k => k[0] === 'toast' && /默想沒存成功/.test(k[1])));
});
test('補存失敗：下次打開再試；成功後不重存。自己清空的，舊字不再跑出來', async () => {
  const x = world(); x.type('甲'); x.w.done.add('NUM4'); x.net.save = false; x.open('NUM5'); await tick(); x.net.save = 'cloud'; x.open('NUM4'); await tick(); x.open('NUM5'); x.open('NUM4'); await tick();
  assert.equal(saves(x).length, 2); assert.equal(new Set(x.calls.filter(k => k[0] === 'save').map(k => k[2])).size, 1, '同一版同一個編號'); assert.equal(x.el('refl-text').value, '甲');
  x.el('refl-text').value = ''; x.open('NUM5'); x.open('NUM4'); assert.equal(x.el('refl-text').value, '');
});

// ── 叩叩第四輪覆核（2026-12-28）──
test('登入通知晚到：接回的字先留著，確認是同一人後離開那一章就存；是別人就丟掉', async () => {
  for (const who of ['u1', 'u2']) {
    const x = world(); x.w.currentUser = null; x.open('NUM4'); x.el('refl-text').value = '甲'; x.open('NUM5'); x.w.done.add('NUM4'); x.open('NUM4'); assert.equal(x.el('refl-text').value, '甲'); assert.equal(x.n('save'), 0);
    x.w.currentUser = { uid: who }; x.w.owner = who; x.w._authSeq++; x.open('NUM5'); await tick(); assert.equal(x.n('save'), who === 'u1' ? 1 : 0, '離開那一章就存'); x.open('NUM4'); await tick();
    assert.deepEqual(saves(x), who === 'u1' ? [['甲', 'u1']] : []); assert.equal(x.el('refl-text').value, who === 'u1' ? '甲' : '');
  }
});
test('確認選項之前就在別處完成：完成鈕按得到，按了存好字、換成已完成；自己完成的章不會再亮', async () => {
  const x = world(); x.type('甲'); x.w.done.add('NUM4'); x.run("confirmChoice('A')"); assert.equal(x.el('complete-btn').disabled, false);
  await x.run('completeDevotional()'); await tick(); assert.deepEqual(saves(x), [['甲', 'u1']]); assert.deepEqual([x.n('finish'), x.n('reward'), x.el('refl-text').value], [0, 0, '甲']);
  const y = world(); y.w.done.add('NUM4'); y.open('NUM4'); y.run("confirmChoice('A')"); assert.equal(y.el('complete-btn').disabled, true, '打開時就完成的章不亮');
  assert.match(between('  if (!live) return;', "fb.style.animation = 'popIn"), /if \(_openUndone\) document/, '互動章同一條規則');
});
test('補存失敗時已經換人：不對下一個人跳提示', async () => {
  const x = world(); x.type('甲'); x.w.done.add('NUM4'); x.net.save = false; const [p, go] = hold(); x.net.saveHold = p; x.open('NUM5'); await tick(); x.w.currentUser = { uid: 'u2' }; x.w.owner = 'u2'; go(); await tick();
  assert.equal(x.calls.some(k => k[0] === 'toast' && /默想沒存成功/.test(k[1])), false);
});

// ── 叩叩第五輪覆核（2026-12-28）──
test('登入通知晚到、回到別處已完成的章：補存的是當時那一版，重讀時改的字不會多一篇，完成鈕不亮', async () => {
  for (const viaComplete of [false, true]) {
    const x = world(); x.w.currentUser = null; x.open('NUM4'); x.el('refl-text').value = '甲'; x.open('NUM5'); x.w.done.add('NUM4'); x.open('NUM4');
    x.run("confirmChoice('A')"); assert.equal(x.el('complete-btn').disabled, true); x.w.currentUser = { uid: 'u1' }; x.w._authSeq++;
    if (viaComplete) { assert.equal((await x.run('completeChapter()')).reason, 'done'); await tick(); }
    x.el('refl-text').value = '乙'; await x.run('saveReflection()'); x.open('NUM5'); await tick(); x.open('NUM4'); await tick(); assert.deepEqual(saves(x), [['甲', 'u1']]); assert.equal(x.el('refl-text').value, '甲');
  }
});
test('登入還沒確認完、章已在別處完成：按完成有提示，字還在；確認後再按就存好', async () => {
  const x = world(); x.w.currentUser = null; x.open('NUM4'); x.el('refl-text').value = '甲'; x.w.done.add('NUM4'); x.run("confirmChoice('A')"); await x.run('completeDevotional()');
  assert.ok(x.calls.some(k => k[0] === 'toast' && /登入狀態/.test(k[1]))); assert.equal(x.el('refl-text').value, '甲'); x.w.currentUser = { uid: 'u1' }; x.w._authSeq++; await x.run('completeDevotional()'); await tick(); assert.deepEqual(saves(x), [['甲', 'u1']]);
});

// ── 叩叩第六輪覆核（2026-12-28）──
test('還沒存成的那一版：重讀時清空輸入欄也不會丟，失敗要說、下次打開再試；存成後不再放回', async () => {
  for (const early of [false, true]) {   // early＝登入還沒確認就清空離開
    const x = world(); x.w.currentUser = null; x.open('NUM4'); x.el('refl-text').value = '甲'; x.open('NUM5'); x.w.done.add('NUM4'); x.open('NUM4'); const back = () => { x.w.currentUser = { uid: 'u1' }; x.w._authSeq++; };
    if (!early) { back(); x.net.save = false; } x.el('refl-text').value = ''; x.open('NUM5'); await tick(); if (early) back();
    assert.equal(x.calls.filter(k => k[0] === 'toast' && /NUM4.*默想沒存成功/.test(k[1])).length, early ? 0 : 1); x.net.save = 'cloud'; x.open('NUM4'); await tick(); assert.equal(x.el('refl-text').value, early ? '' : '甲', '沒存成的看得到');
    assert.deepEqual([...new Set(saves(x).map(v => v[0]))], ['甲']); const n = saves(x).length; assert.equal(n, early ? 1 : 2); x.el('refl-text').value = ''; x.open('NUM5'); x.open('NUM4'); await tick(); assert.equal(x.el('refl-text').value, ''); assert.equal(saves(x).length, n);
  }
});
test('completeChapter 回 done 之後：同一畫面再改字不會多一篇；等著的 AI 中斷，晚回也不存', async () => {
  const x = world(); x.run("confirmChoice('A')"); x.type('甲'); const go = late(x), a = x.run('askCompanion()'); await tick(); x.w.done.add('NUM4');
  assert.equal((await x.run('completeChapter()')).reason, 'done'); assert.equal(x.net.signal.aborted, true); x.el('refl-text').value = '乙'; assert.equal((await x.run('saveReflection()')).ok, false); go(); assert.equal((await a).status, 'stale'); x.open('NUM5'); await tick();
  assert.deepEqual(saves(x), [['甲', 'u1']]);
});
test('換到別人又換回來、由自己完成：之前留下的待補紀錄清掉，重新打開不會同一版多一篇', async () => {
  const x = world(); await full(x, '甲'); const to = (u, d) => { x.w.currentUser = { uid: u }; x.w.owner = u; x.w._authSeq++; x.w.done = new Set(d); };
  to('u2', ['NUM4']); await x.run('askCompanion()'); to('u1', []); assert.equal((await x.run('completeChapter()')).ok, true); x.open('NUM5'); x.open('NUM4'); await tick(); assert.deepEqual(saves(x), [['甲', 'u1']]);
});

// ── 叩叩第七輪覆核（2026-12-28）──
test('換到別人（他已完成這章）按了完成又換回來：回 moved，不影響原本的人；完成鈕能按，最新版存得到', async () => {
  const x = world(); x.type('甲'); const to = (u, d) => { x.w.currentUser = { uid: u }; x.w.owner = u; x.w._authSeq++; x.w.done = new Set(d); };
  to('u2', ['NUM4']); assert.equal((await x.run('completeChapter()')).reason, 'moved'); to('u1', []); x.run("confirmChoice('A')"); assert.equal(x.el('complete-btn').disabled, false);
  x.type('乙'); x.w.done.add('NUM4'); x.open('NUM5'); await tick(); x.open('NUM4'); assert.equal(x.el('refl-text').value, '乙'); assert.deepEqual(saves(x).at(-1), ['乙', 'u1']);
});
test('清空後一直存不進：每次重開都看得到那一版；已經打了別的字就不蓋掉', async () => {
  const x = world(); x.w.currentUser = null; x.open('NUM4'); x.el('refl-text').value = '甲'; x.open('NUM5'); x.w.done.add('NUM4'); x.open('NUM4'); x.el('refl-text').value = ''; x.open('NUM5');
  x.w.currentUser = { uid: 'u1' }; x.w._authSeq++; x.net.save = false; for (let i = 0; i < 3; i++) { x.open('NUM4'); await tick(); assert.equal(x.el('refl-text').value, '甲', '第 ' + (i + 1) + ' 次'); }
  const [p, go] = hold(); x.net.saveHold = p; x.open('NUM4'); x.el('refl-text').value = '別的'; go(); await tick(); assert.equal(x.el('refl-text').value, '別的');
});

// ── 叩叩第八輪覆核（2026-12-28）──
const swapTo = (x, u, d) => { x.w.currentUser = u ? { uid: u } : null; x.w.owner = u || 'guest'; x.w._authSeq++; x.w.done = new Set(d); };
test('換人期間 AI 才回來：不會拿下一個人的完成狀態留下待補；換回來清空的字不會被存', async () => {
  const x = world(); x.type('甲'); const go = late(x), a = x.run('askCompanion()'); await tick(); x.type('乙'); swapTo(x, 'u2', ['NUM4']); go(); await a;
  swapTo(x, 'u1', []); x.type(''); x.open('NUM5'); x.w.done.add('NUM4'); x.open('NUM4'); await tick(); assert.deepEqual(saves(x), [['甲', 'u1']]); assert.equal(x.el('refl-text').value, '');
});
test('換人期間 AI 回來、或按了領取、或直接完成：換回來原畫面的按鈕都還能按，也完成得了', async () => {
  const x = world(); await full(x, '甲'); const go = late(x), c = x.run('completeDevotional()'); await tick(); swapTo(x, 'u2', ['NUM4']); go(); await c; swapTo(x, 'u1', []); assert.equal(x.el('complete-btn').disabled, false);
  x.net.fetch = null; await x.run('completeDevotional()'); const b = x.el('ai-resp').children.at(-1); swapTo(x, 'u2', ['NUM4']); await b.onclick(); assert.equal(b.disabled, false); assert.equal(x.n('finish'), 0); swapTo(x, 'u1', []); await b.onclick(); assert.equal(x.n('finish'), 1); assert.equal(x.n('reward'), 1);
  const y = world(); y.run("confirmChoice('A')"); y.w.showConfirm = async () => { swapTo(y, 'u2', ['NUM4']); return false; }; await y.run('completeDevotional()'); swapTo(y, 'u1', []); assert.equal(y.el('complete-btn').disabled, false); assert.equal(y.n('finish'), 0);
});
test('登入通知還沒到、這章已在別處完成：等 AI 或按領取之後，按鈕都還能再按', async () => {
  const x = world(); await full(x, '甲'); await x.run('completeDevotional()'); const b = x.el('ai-resp').children.at(-1); x.w.currentUser = null; x.w._authSeq++; x.w.done.add('NUM4'); await b.onclick(); assert.equal(b.disabled, false); assert.ok(x.calls.some(k => k[0] === 'toast' && /登入狀態/.test(k[1])));
  x.w.currentUser = { uid: 'u1' }; const s = x.run('_chapterSession'); await b.onclick(); assert.equal(x.run('_chapterSession'), s + 1); assert.equal(x.n('finish'), 0);
});
test('雲端登入的人和手機上這份進度對不上時：待補的先留著、一個字都不送；對上了才送', async () => {
  const x = world(); x.type('甲'); x.w.done.add('NUM4'); x.w.currentUser = { uid: 'u2' }; x.open('NUM5'); await tick(); assert.equal(x.n('save'), 0);
  x.w.currentUser = { uid: 'u1' }; x.open('NUM4'); await tick(); assert.deepEqual(saves(x), [['甲', 'u1']]);
});

// ── 叩叩第九輪覆核（2026-12-28）──
test('換人後別的分頁又把歸屬換回來、這一頁還沒跟上：AI 晚回不留待補；清空的不存，自己完成的同一版只有一篇', async () => {
  for (const clear of [true, false]) {
    const x = world(); await full(x, '甲'); const go = late(x), a = x.run('askCompanion()'); await tick(); x.el('refl-text').value = '乙'; swapTo(x, 'u2', ['NUM4']); x.w.owner = 'u1'; x.w.drift = true; go(); await a;
    x.w.drift = false; swapTo(x, 'u1', []); x.net.fetch = null; if (clear) { x.el('refl-text').value = ''; x.open('NUM5'); x.w.done.add('NUM4'); } else assert.equal((await x.run('completeChapter()')).ok, true);
    x.open('NUM5'); x.open('NUM4'); await tick(); assert.deepEqual(saves(x).map(v => v[0]), clear ? ['甲'] : ['甲', '乙']);
  }
});
test('歸屬對不上時不能換章：章、草稿、已確認的選擇都不動，跳提示；對上了照常', async () => {
  const x = world(); x.run("confirmChoice('B')"); x.type('甲'); x.w.done = new Set(['NUM4']); x.w.drift = true; assert.equal(await x.openReal('NUM5'), 'stale'); assert.equal(x.w.selectedChapter, 'NUM4'); assert.ok(x.calls.some(k => k[0] === 'toast' && /登入狀態/.test(k[1])));
  x.w.done = new Set(); x.w.drift = false; assert.equal(await x.openReal('NUM5'), 'opened'); assert.equal(await x.openReal('NUM4'), 'opened'); assert.equal(x.el('refl-text').value, '甲'); assert.equal(x.w.sessionChoice, 'B');
});
test('待補的那一版還在、之後變成由自己完成：待補清掉，同一版不會多一篇', async () => {
  const x = world(); x.type('甲'); x.w.currentUser = null; x.w.done.add('NUM4'); x.run('_saveLate()'); x.w.done.clear(); x.w.currentUser = { uid: 'u1' }; x.run("confirmChoice('A')"); assert.equal((await x.run('completeChapter()')).ok, true); x.open('NUM5'); x.open('NUM4'); await tick(); assert.deepEqual(saves(x), [['甲', 'u1']]);
});

// ── 叩叩第十輪覆核（2026-12-29）：歸屬對不上時想換章，三種後果都不能發生 ──
test('歸屬對不上時想換章：自己完成的不會多一篇；完成後改的字不存、不取代原文；先前留的草稿不會漏存', async () => {
  const drift = async (x, ch) => { const d = x.w.done, c = x.w.state.completed; x.w.done = new Set(['NUM4']); x.w.state.completed = {}; x.w.drift = true; assert.equal(await x.openReal(ch), 'stale'); x.w.done = d; x.w.state.completed = c; x.w.drift = false; };
  const again = async x => { await x.openReal('NUM5'); await x.openReal('NUM4'); await tick(); };
  const a = world(); a.run("confirmChoice('A')"); a.type('原文'); assert.equal((await a.run('completeChapter()')).ok, true); await drift(a, 'NUM5'); await again(a); assert.equal(saves(a).length, 1);
  for (const save of ['cloud', false]) {
    const b = world(); b.run("confirmChoice('A')"); b.type('原文'); b.w.done.add('NUM4'); b.net.save = save; assert.equal((await b.run('completeChapter()')).reason, 'done'); await tick(); b.el('refl-text').value = '不應存'; await drift(b, 'NUM5'); b.net.save = 'cloud'; await again(b); assert.deepEqual([...new Set(saves(b).map(v => v[0]))], ['原文']);
  }
  const c = world(); c.type('原文'); await c.openReal('NUM5'); c.w.done.add('NUM4'); await drift(c, 'NUM4'); await c.openReal('NUM4'); await tick(); await again(c); assert.deepEqual(saves(c), [['原文', 'u1']]);
});

test('B1 接線 complete：完成一章只發一次完成通知', async () => {
  const x = world();
  x.run("confirmChoice('B')");
  assert.equal((await x.run('completeChapter()')).ok, true);
  assert.equal(x.calls.filter(([name, reason]) => name === 'home' && reason === 'complete').length, 1);
});

// ── 已完成的章不能再寫默想（2026-12-30）：以前還能打字，但沒有地方存，換章就不見 ──
const lock = x => ({ ro: x.el('refl-text').readOnly, locked: x.el('refl-card').cls.has('refl-locked'), empty: x.el('refl-card').cls.has('refl-empty'), note: x.el('refl-locked-note').hidden ? null : x.el('refl-locked-note').textContent });
const OPEN = { ro: false, locked: false, empty: false, note: null };
test('在這一頁完成：輸入欄馬上唯讀並說明；重新打開是空的就收起來；換到沒完成的章恢復可寫', async () => {
  for (const uid of ['u1', null]) {
    const x = world({ uid }); assert.deepEqual(lock(x), OPEN); await full(x, '甲'); assert.equal((await x.run('completeChapter()')).ok, true);
    assert.deepEqual(lock(x), { ro: true, locked: true, empty: false, note: '這章已完成，這裡的字不能再改。' + (uid ? '' : '訪客寫的默想不會保存，想留著請在離開這頁前複製。') });
    x.type('完成後才想到的'); assert.equal(x.el('refl-text').value, '甲');
    x.open('NUM5'); assert.deepEqual(lock(x), OPEN); x.open('NUM4');
    assert.deepEqual(lock(x), { ro: true, locked: true, empty: true, note: '這章已完成，默想不能再補寫。' }); assert.equal(x.el('refl-text').value, '');
  }
});
test('寫到一半同步進來才知道別處完成了：不鎖、不清、還能接著寫；按完成後最後一版存進默想歷史，才變唯讀', async () => {
  const x = world(); await full(x, '甲'); x.w.done.add('NUM4'); x.run("homeChanged('cloud')");
  assert.deepEqual(lock(x), OPEN); x.type('甲，接著寫'); assert.equal(x.el('refl-text').value, '甲，接著寫');
  await x.run('completeDevotional()'); await tick(); assert.deepEqual(saves(x).map(v => v[0]), ['甲，接著寫']); assert.equal(x.n('finish'), 0);
  assert.equal(x.el('refl-text').value, '甲，接著寫'); assert.deepEqual(lock(x), { ro: true, locked: true, empty: false, note: '這章已完成，這裡的字不能再改。' });
});
test('同步進來時輸入欄是空的、沒在用：跟著鎖上並說明；正點在裡面、寫過又清空的不鎖；完成鈕照樣換成已完成', async () => {
  const x = world(); x.w.done.add('NUM4'); x.run('_syncRefl()'); assert.deepEqual(lock(x), { ro: true, locked: true, empty: true, note: '這章已完成，默想不能再補寫。' });
  const s = x.run('_chapterSession'); await x.run('completeDevotional()'); assert.equal(x.run('_chapterSession'), s + 1); assert.equal(lock(x).locked, true);
  const y = world(); y.w.document.activeElement = y.el('refl-text'); y.w.done.add('NUM4'); y.run('_syncRefl()'); assert.deepEqual(lock(y), OPEN);
  const z = world(); z.type('甲'); z.type(''); z.w.done.add('NUM4'); z.run('_syncRefl()'); assert.deepEqual(lock(z), OPEN);
  const e = world(); e.run('_reflEditStart = 1'); e.w.done.add('NUM4'); e.run('_syncRefl()'); assert.deepEqual(lock(e), OPEN, '在原本的輸入欄點過、寫過又清空');
  const h = world(); h.w.document.body.classList.contains = c => c === 'home-new'; h.w.done.add('NUM4'); h.run('_syncRefl()'); assert.equal(h.el('refl-text').readOnly, false, '新首頁：不鎖');
  const n = world(); n.w.done.add('NUM4'); n.run('_syncRefl()'); n.type('新畫面才動筆'); assert.equal(n.el('refl-text').value, '新畫面才動筆'); assert.deepEqual(lock(n), OPEN);
});
test('homeChanged 每次都重新判斷鎖定，自己重置的除外', () => {
  assert.match(app, /if \(reason !== 'reset'\) _syncRefl\(\);/);
});
test('等存檔或等 AI 時別處完成、而且還在改字：先存那一版，不鎖、不清，接著寫完再按才收', async () => {
  for (const at of ['save', 'fetch']) {
    const x = world(); await full(x, '甲'); const [p, go] = hold(); if (at === 'save') x.net.saveHold = p; else x.net.fetch = () => p.then(() => ({ json: async () => ({ aiResponse: '晚' }) }));
    const c = x.run('completeDevotional()'); await tick(); x.el('refl-text').value = '乙'; x.w.done.add('NUM4'); x.run('_syncRefl()'); x.net.saveHold = null; go(); await c; await tick();
    assert.deepEqual(lock(x), OPEN, at); assert.equal(x.el('refl-text').value, '乙'); assert.equal(x.el('complete-btn').disabled, false); assert.deepEqual(saves(x).map(v => v[0]), ['甲', '乙']);
    x.el('refl-text').value = '丙'; await x.run('completeDevotional()'); await tick(); assert.deepEqual(saves(x).map(v => v[0]), ['甲', '乙', '丙']); assert.equal(x.el('refl-text').value, '丙'); assert.equal(lock(x).ro, true); assert.equal(x.n('finish'), 0);
  }
});
test('等存檔時只按了換行準備接著寫：也不鎖', async () => {
  const x = world(); await full(x, '甲'); const [p, go] = hold(); x.net.saveHold = p; const c = x.run('completeDevotional()'); await tick(); x.el('refl-text').value = '甲\n'; x.w.done.add('NUM4'); x.run('_syncRefl()'); go(); await c; await tick();
  assert.deepEqual(lock(x), OPEN); assert.equal(x.el('refl-text').value, '甲\n'); assert.equal(x.el('complete-btn').disabled, false);
});
test('別處已完成、字還沒存就關頁或切走：先存；平常寫到一半不存', async () => {
  for (const ev of ['pagehide', 'visibilitychange']) {
    const x = world(); x.type('甲'); x.w.document.hidden = true; x.w.events[ev].forEach(f => f()); await tick(); assert.equal(x.n('save'), 0);
    x.w.done.add('NUM4'); x.w.events[ev].forEach(f => f()); x.w.events[ev].forEach(f => f()); await tick(); assert.deepEqual(saves(x).map(v => v[0]), ['甲']); assert.deepEqual(lock(x), OPEN);
  }
});
test('別的分頁重置進度：已完成的章變回沒完成，重新打開、恢復可寫，舊的字不留；換了人不動', async () => {
  const x = world({ uid: null }); await full(x, '甲'); await x.run('completeChapter()'); assert.equal(lock(x).ro, true);
  x.w.state = { ...x.w.state, completed: {} }; x.run('_syncRefl()'); assert.deepEqual(lock(x), OPEN); assert.equal(x.el('refl-text').value, ''); assert.equal(x.run('_reflDrafts.size'), 0);
  const h = world({ uid: null }); await full(h, '甲'); await h.run('completeChapter()'); let left = ''; h.w._homeRun = { page: {}, actions: { leaveReading: w => { left = w; } } }; h.w.state = { ...h.w.state, completed: {} }; h.run('_syncRefl()'); assert.equal(left, 'back', '新首頁回封面');
  const y = world(); await full(y, '甲'); await y.run('completeChapter()'); y.w.owner = 'u2'; y.w.state = { ...y.w.state, completed: {} }; y.run('_syncRefl()'); assert.equal(lock(y).ro, true);
});
test('補存失敗放回輸入欄：看得到、唯讀；新畫面回報已完成時也鎖上', async () => {
  const x = world(); await full(x, '甲'); x.w.done.add('NUM4'); assert.equal((await x.run('completeChapter()')).reason, 'done'); await tick(); assert.deepEqual([lock(x).ro, lock(x).empty], [true, false]);
  const y = world(); await full(y, '甲'); y.w.done.add('NUM4'); y.net.save = false; const [p, go] = hold(); y.net.saveHold = p; y.run('_saveLate()'); y.run('_reflLate.get("NUM4").hide = true; selectChapter("NUM4")'); assert.equal(lock(y).empty, true);
  go(); await tick(); await tick(); assert.equal(y.el('refl-text').value, '甲'); assert.deepEqual([lock(y).ro, lock(y).empty], [true, false]);
});
test('正在完成、存檔還沒回來時同步進來：存好的是按下去那一版，結束後唯讀', async () => {
  const x = world(); await full(x, '甲'); const [p, go] = hold(); x.net.saveHold = p; const c = x.run('completeChapter()'); await tick();
  assert.equal(x.el('refl-text').readOnly, true); x.w.done.add('NUM4'); go(); await c; await tick();
  assert.deepEqual(saves(x).map(v => v[0]), ['甲']); assert.equal(x.el('refl-text').value, '甲'); assert.equal(lock(x).locked, true);
});
test('沒存成、或取消完成：輸入欄恢復可寫，不說已完成', async () => {
  const x = world(); await full(x, '甲'); x.net.save = false; assert.equal((await x.run('completeChapter()')).reason, 'save-failed'); assert.deepEqual(lock(x), OPEN);
  x.type('乙'); x.type(''); x.w.goBack = true; assert.equal((await x.run('completeChapter()')).reason, 'cancelled'); assert.deepEqual(lock(x), OPEN);
});
test('舊頁面配新程式（沒有說明那一行）：照樣唯讀、不出錯', async () => {
  const x = world(), get = x.w.document.getElementById; x.w.document.getElementById = id => (/^refl-(card|locked-note)$/.test(id) ? null : get(id));
  await full(x, '甲'); assert.equal((await x.run('completeChapter()')).ok, true); assert.equal(x.el('refl-text').readOnly, true);
});
