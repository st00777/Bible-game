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
  between('// ── 寫默想、問 AI、完成，三件事分開', '// ── 默想的每一版'),
  between("let _finalizeWhy = '';", '  if (isChapterDone(selectedChapter)) { selectChapter(selectedChapter); return true; }   // 等待途中') + '\n  return fakeFinish(reflText); }',
  between('let lastRewardItems = [];', 'function showReward('), between('function closeReward() {', '// ══ 自我約定'),
  between('function _tellHome(', '// ── 雲端主文件同步'),
].join('\n');
const tick = (ms = 0) => new Promise(r => setTimeout(r, ms));

function world({ uid = 'u1' } = {}) {
  const els = {}, calls = [], net = { save: 'cloud' }, timers = [];
  const mkEl = id => { const cls = new Set(); return { id, value: '', innerHTML: '', textContent: '', style: {}, disabled: false, readOnly: false, hidden: false, children: [], cls,
    classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c) }, appendChild(c) { this.children.push(c); }, remove() {}, scrollIntoView() { calls.push('scroll'); } }; };
  const el = id => (els[id] ||= mkEl(id));
  const observers = [];
  const w = {
    ...core, console: { warn() {}, error() {} }, Promise, JSON, Object, Map, Set, Math, Date, String, AbortController, clearTimeout: t => { timers[t] = null; },
    setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length - 1; },
    MutationObserver: class { constructor(f) { this.f = f; } observe() { observers.push(this); } disconnect() { observers.splice(observers.indexOf(this), 1); } },
    document: { getElementById: el, querySelectorAll: () => ['A', 'B', 'C', 'D'].map(k => el('choice-' + k)).map(b => (b.querySelector = () => null, b)), querySelector: () => null, body: el('body') },
    currentUser: uid ? { uid } : null, _authSeq: 1, owner: uid || 'guest', getStateOwner: () => w.owner, done: new Set(), isChapterDone: c => c != null && w.done.has(core.chapterKey(c)),
    getChapter: c => (c ? { chapter: c, reflectionTitle: '題', choices: ['A', 'B', 'C', 'D'].map(k => ({ k, text: k })), responses: { A: '回A', B: '回B', C: '回C', D: '回D' }, ...(w.extra || {}) } : null),
    selectedChapter: null, pendingChoice: null, choiceConfirmed: false, reflSubmitted: false, _reflEditStart: null, sessionChoice: null, sessionMood: null, sessionHasRead: false, interactState: null, sessionInteract: null, chapterReadDone: false,
    lastReflId: null, lastReflKey: null, lastAiResponse: '', lastAiIsFallback: false, _reflVersions: new Map(), _reflSentText: null, _claimEls: [], _readXpGiven: new Set(), _readXpKey: c => c,
    renderEditNote() {}, _paintRead: g => { w.chapterReadDone = true; calls.push(['read', g]); }, renderInteractResult: (d, r, live, back) => calls.push(['interact', r, live, back]), renderChoices: () => { ['A', 'B', 'C', 'D'].forEach(k => { els['choice-' + k] = mkEl('choice-' + k); }); el('complete-btn').disabled = true; },
    track: (n, p) => calls.push(['track', n, JSON.parse(JSON.stringify(p || {}))]), _elapsed: o => o, showToast: t => calls.push(['toast', t]), showConfirm: async () => w.goBack,
    saveReflVersion: async t => { calls.push(['save', t]); if (net.saveHold) await net.saveHold; return net.save; },
    AI_FALLBACK_TEXT: '備用', AI_FUNCTION_URL: 'ai', chapterFull: c => c, aiEquipment: () => [],
    fetch: (u, o) => { calls.push(['fetch', JSON.parse(o.body)]); net.signal = o.signal; return net.fetch ? net.fetch(o) : Promise.resolve({ json: async () => ({ aiResponse: 'AI:' + JSON.parse(o.body).playerText }) }); },
    fakeFinish: t => { calls.push(['finish', t, w.lastAiResponse]); w.done.add(core.chapterKey(w.selectedChapter)); return true; },
    renderAchievementCard: a => { calls.push(['card', a.key]); el('ach-unlock-overlay').classList.add('show'); }, launchConfetti: () => calls.push('confetti'),
    closeOverlay: id => { calls.push('close:' + id); el(id).classList.remove('show'); }, exitFocusMode: () => calls.push('exitFocus'), refreshHome: () => calls.push('refreshHome'),
    findScheduleDate: () => null, getScheduleChapters: () => [], calSelectedDate: null, pendingProfileNudge: false, maybeShowProfileNudge: () => calls.push('nudge'), _saveWatch: null,
  };
  vm.createContext(w); vm.runInContext(SRC, w);
  const run = s => vm.runInContext(s, w);
  const x = { w, run, net, els, el, calls, timers, open: ch => run(`selectChapter(${JSON.stringify(ch)})`), type: t => run(`setReflDraft(${JSON.stringify(t)})`),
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
test('AI 剛好在期限內回：照常顯示、計時器收掉、沒有 timedOut', async () => {
  const x = world(); x.type('甲'); const r = await x.run('askCompanion()');
  assert.deepEqual({ ...r }, { status: 'ok', text: 'AI:甲' }); assert.equal(x.w.lastAiIsFallback, false);
  assert.equal(x.timers.filter(t => t && t.ms === 10000).length, 0); assert.deepEqual(x.ev('ai_response_received'), [{ chapter: 'NUM4', isFallback: false, withEquipment: false }]);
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
  assert.equal(x.w.lastAiResponse, 'AI:乙'); assert.equal(x.w._reflSentText, '乙'); assert.equal(x.ev('submit_reflection').length, 1, '每次開章只送一次');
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
  assert.equal((await x.run('completeChapter()')).reason, 'cancelled'); x.type('甲'); x.net.save = false; assert.equal((await x.run('completeChapter()')).reason, 'save-failed');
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
const present = x => x.run("setRewardPresenter(p => { got = p; }); pendingProfileNudge = true; _rewardOpenAt = 1; _presentReward({ name: '甲' }, null, [], '文')");
test('新領獎畫面：成就排在後面，離開才播，播完才問個人資料', () => {
  const x = world(); assert.equal(present(x), true); assert.equal(x.w.got.shareText, '文'); x.w._saveWatch = { checking: 1 };
  x.run(ach('a') + ach('b')); assert.equal(x.n('card'), 0);
  x.run('leaveReward(); leaveReward()'); assert.equal(x.ev('reward_close').length, 1); assert.equal(x.n('card'), 1); x.fire(600); assert.equal(x.n('nudge'), 0);
  x.closeCard(); x.fire(400); x.closeCard(); x.fire(400); x.fire(600); assert.equal(x.n('nudge'), 0, '還沒判定完成就');
  x.w._saveWatch.checking = 0; x.run('_pumpAfterAch()'); x.fire(600); assert.deepEqual([x.n('card'), x.n('nudge')], [2, 1]);
});
test('新領獎畫面被收掉：換章放行成就；換人連排隊的一起丟；畫面自己出錯就退回原本的', () => {
  let x = world(); present(x); x.run(ach('a')); x.open('NUM5'); assert.equal(x.n('card'), 1); assert.equal(x.ev('reward_close').length, 0);
  x = world(); present(x); x.run(ach('a')); x.run('_rewardGone(true)'); assert.deepEqual([x.n('card'), x.w.pendingProfileNudge], [0, false]); x.run(ach('b')); assert.equal(x.n('card'), 1);
  x = world(); x.run("setRewardPresenter(() => { throw new Error('壞') })"); assert.equal(x.run("_presentReward({}, null, [], '')"), false); x.run(ach('a')); assert.equal(x.n('card'), 1);
});
test('通知畫面：還沒有 homeChanged 不出錯；它自己出錯也不影響存檔', () => {
  const x = world(); x.run("_tellHome('sync')"); x.w.homeChanged = r => { x.calls.push(['home', r]); throw new Error('畫面壞了'); }; x.run("_tellHome('sync')"); assert.deepEqual(x.calls.filter(c => c[0] === 'home'), [['home', 'sync']]);
  assert.match(between('function _syncMainDoc(', 'function saveToFirestore('), /renderSaveState\(\);\n    _tellHome\('sync'\);/);
  assert.match(between('function renderSaveState(', '// 另一個分頁可能'), /if \(s !== _saveTold\) \{ _saveTold = s; [^\n]*_tellHome\('save'\); \}\n  if \(!bar\) return;/);
});
test('LINE 登入回來不等圖片：掛在開機流程之後，不掛 load', () => {
  assert.doesNotMatch(app, /addEventListener\('load'/);
  const calls = [...app.matchAll(/handleLineCallback\(\)/g)]; assert.equal(calls.length, 2, '定義一次、呼叫一次');
  const boot = app.indexOf("document.addEventListener('DOMContentLoaded', () => {\n"), line = app.indexOf("document.addEventListener('DOMContentLoaded', () => { handleLineCallback(); });"); assert.ok(boot > 0 && line > boot);
});
