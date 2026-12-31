// 新首頁的回應、默想、領獎、衣櫃：CC 做的正式接口與生命週期（介面卡 C2b 第 4 節，2026-12-30）。
// 畫面用假的 JourneyFlow；真畫面的驗收另外做。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../core.js');
const gear = require('../scripts/build-gear-refs.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const app = read('app.js');
const flowSrc = read('ui/home/flow-data.js');
const fn = n => { const i = app.indexOf('function ' + n + '('); assert.ok(i > 0, n); return app.slice(i, app.indexOf('\n}', i) + 2); };
const tick = () => new Promise(r => setImmediate(r));
const plain = v => JSON.parse(JSON.stringify(v));
const env = { require, URLSearchParams, __dirname, structuredClone, setImmediate, queueMicrotask, console, setTimeout, clearTimeout, AbortController };
const lib = (f, names) => vm.runInNewContext(`(() => {${read(f).split("\ntest('")[0]}\nreturn { ${names} }; })()`, env);

// ── 資料：用 session-split 的假頁面（真的完成、存默想、問 AI）加上這一段接口 ──
const { world } = lib('test/session-split.test.js', 'world');
const { chapters } = gear.content(), byKey = new Map(chapters.map(c => [core.chapterKey(c.chapter), c]));
globalThis.CHAPTERS = chapters; globalThis.BOOKS = gear.content().books; core.resetChapterIndex();   // core 的查章用全域資料
function data(ch, opts = {}) {
  const x = world(opts), { w } = x;
  Object.assign(w, {
    getChapter: k => byKey.get(core.chapterKey(k)) || null, getChapterInfo: core.getChapterInfo,
    window: w, JourneyHomeModel: require('../ui/home/view-model.js'), choiceEmoji: core.choiceEmoji, saveStateNow: () => 'saved', saveTextNow: () => '已存好', chapterFull: k => '民數記 第' + String(k).replace(/\D/g, '') + '章',
    bookOfChapter: core.bookOfChapter, getBookProgress: () => ({ done: 3, total: 36 }), devotionDays: () => 7, interactState: null, launchConfetti() {}, renderInteractUI() {},
    commitAskEnabled: () => true, COMMIT_SLOTS: [{ k: 'bed', label: '🌙 睡前' }], commitSlotLabel: () => '睡前', COMMIT_LS_SLOT: 'c', localStorage: { getItem: () => 'bed' }, _homeFile() {}, _isNight: () => false, _show: {}, _rdCalm: () => true, BOOKS: globalThis.BOOKS, chapterLabel: core.chapterLabel, renderRewardRecovery() {}, saveTextNow: () => '已存好',
  });
  x.run(app.match(/function _rdZ[^\n]+/)[0] + '\nvar _rdJ = o => JSON.parse(JSON.stringify(o));\n' + app.match(/function interactHintText\(\)[\s\S]*?\n\}/)[0]);
  x.run(['replayReward', 'applyWear'].map(fn).join('\n')); x.run('async ' + fn('copyText')); x.run(flowSrc);
  x.run(read('ui/home/gear-refs.js'));
  x.open(ch);
  return x;
}

test('出處表：每一章兩件都有節號，經文改了就要重產；表裡沒有經文', () => {
  const w = {}; vm.runInNewContext(read('ui/home/gear-refs.js'), { window: w });
  const { refs, src } = w.JourneyGearRefs;
  assert.equal(src, gear.fingerprint(chapters), '裝備經文改過：重跑 scripts/build-gear-refs.js');
  assert.deepEqual(Object.keys(refs).sort(), [...byKey.keys()].sort());
  for (const v of Object.values(refs)) assert.match(v, /^\d+(?:-\d+)?\*?,\d+(?:-\d+)?\*?$/);
  assert.doesNotMatch(read('ui/home/gear-refs.js').replace(/^\/\/.*$/gm, ''), /[\u3400-\u9fff]/);
});
test('有經文快取時，出處表和重新產生的完全一樣', { skip: !process.env.CUNP1_CACHE }, () => {
  assert.equal(gear.render(gear.build(process.env.CUNP1_CACHE)), read('ui/home/gear-refs.js'));
});
test('出處：基本與默想各自的節；節錄照標；稱號與初始裝備用自己的；查不到給 null；不在裝備上加欄位', () => {
  const x = data('NUM9'), refs = x.w.JourneyGearRefs.refs, c = byKey.get('NUM9'), item = { ...c.baseItem, chapter: 'NUM9' }, before = JSON.stringify(item);
  const src = i => { x.w.i = i; return x.run('itemSource(i)'); };
  for (const [k, ch] of byKey) ['baseItem', 'bonusItem'].forEach((f, n) => {
    const v = refs[k].split(',')[n], r = src({ ...ch[f], chapter: ch.chapter });
    assert.ok(r && r.ref.endsWith(':' + v.replace('*', '')), k + f); assert.equal(r.excerpt, v.endsWith('*'), k + f);
  });
  assert.equal(src(item).ref.replace(/:.*/, ''), '民數記 9'); assert.equal(JSON.stringify(item), before);
  const t = core.TITLE_LADDER[0]; assert.deepEqual(plain(src({ slot: 'title', name: t.name, chapter: 'title', emoji: t.emoji })), { ref: t.ref, excerpt: true });
  const s = core.starterItems('f')[0]; assert.deepEqual(plain(src(s)), { ref: '箴 31:10', excerpt: false });
  for (const bad of [null, {}, { slot: 'hat', name: '改過名的', emoji: '🎩', chapter: 'NUM9' }, { slot: 'title', name: '沒有這個', chapter: 'title' }]) assert.equal(src(bad), null);
});
test('情境題：確認前沒有回饋；確認後給那一格的；副本凍結，改不到正式狀態', () => {
  const x = data('NUM9'); let v = x.run('flowView()');
  assert.equal(v.reply, ''); assert.equal(v.session.confirmed, false); assert.equal(v.choices.length, 4); assert.ok(!('responses' in v) && !JSON.stringify(v).includes(byKey.get('NUM9').responses.A.slice(0, 12)));
  x.run("confirmChoice('B')"); v = x.run('flowView()');
  assert.equal(v.reply, byKey.get('NUM9').responses.B); assert.equal(v.session.choice, 'B'); assert.ok(Object.isFrozen(v) && Object.isFrozen(v.session) && Object.isFrozen(v.choices[0]));
});
test('互動題：作答前不給經文順序；給的只有編號與文字', () => {
  const ch = chapters.find(c => c.interact && c.interact.items), x = data(ch.chapter);
  x.run(`interactState = { kind: 'order', layout: interactLayout(getChapter(selectedChapter)), picked: [], pairs: [], pendingLeft: null, hintUsed: false, locked: false }`);
  let v = x.run('interactView()');
  assert.deepEqual(plain(v.lines), []); assert.equal(v.hint, ''); assert.equal(v.ready, false); assert.ok(v.items.every(i => Object.keys(i).join() === 'id,text'));
  assert.ok(!ch.interact.items.some(i => i.ref && JSON.stringify(v).includes(i.ref)), '節數會洩漏順序');
  x.run('interactState.picked = interactState.layout.items.map(i => i.id)'); assert.equal(x.run('interactView()').ready, true);
  x.run('interactClear()'); assert.equal(x.run('interactView()').picked.length, 0);
  x.run("interactState.locked = true; sessionInteract = { kind: 'order', result: 'skip', hintUsed: false }"); v = x.run('interactView()');
  assert.equal(v.lines.length, ch.interact.items.length); assert.equal(v.feedback, ch.interact.skipText); x.run("interactState.picked=['a']; interactClear()"); assert.equal(x.run('interactState.picked.length'), 1);
});
test('默想：草稿、AI 回應與「針對前一版」；別人的一律拿不到', async () => {
  const x = data('NUM9'); x.run("confirmChoice('A')"); x.type('甲'); assert.equal(x.run('sessionView()').draft, '甲');
  await x.run('askCompanion()'); let c = x.run('sessionView()').companion; assert.deepEqual([c.waiting, c.text, c.edited], [false, 'AI:甲', false]);
  x.type('乙'); assert.equal(x.run('sessionView()').companion.edited, true);
  x.w.owner = 'u2'; assert.equal(x.run('flowView()'), null);
});
test('領獎資料：XP 和真正加的一樣；補看不寫加 XP；同日另一章只給還沒做的', async () => {
  for (const [text, xp] of [['甲', 35], ['', 20]]) {
    const x = data('NUM9'); x.w.SCHED = 1; x.w.findScheduleDate = () => 'd'; x.w.getScheduleChapters = () => ['NUM9', 'NUM17']; x.run("confirmChoice('A')"); x.type(text);
    const before = x.w.state.xp; assert.equal((await x.run('completeChapter()')).ok, true);
    const c = byKey.get('NUM9'); x.w.p = { item: { ...c.baseItem, chapter: 'NUM9' }, bonus: text ? { ...c.bonusItem, chapter: 'NUM9' } : null, newTitles: [], chapter: 'NUM9', shareText: 'S' };
    const v = x.run('rewardView(p)'); assert.equal(v.xp, xp); assert.equal(x.w.state.xp - before, xp); assert.equal(v.items.length, text ? 2 : 1); assert.equal(v.other.key, 'NUM17'); assert.equal(v.days, 7);
    assert.ok(v.items.every(i => i.verse && i.source.ref) && Object.isFrozen(v.items[0])); x.w.p.replay = true; assert.equal(x.run('rewardView(p)').xp, 0);
    x.w.state.completed.NUM17 = 'd'; assert.equal(x.run('rewardView(p)').other, null);
  }
});

test('補看領獎：走真的 replayReward，XP 給 0、不再發、只記已領；背包裡沒有的標出來', () => {
  const x = data('NUM9'), { w } = x, c = byKey.get('NUM9'), got = []; w.state.completed.NUM9 = 'd'; w.state.items = [{ ...c.baseItem, chapter: 'NUM9' }]; w.state.rewardClaimed = {};
  w.showReward = (i, b) => x.run('_presentReward')(i, b, [], 'S'); w.keep = v => got.push(v); x.run('_rewardPresenter = p => keep(rewardView(p))'); x.run('_openUndone = false');
  assert.equal(x.run('flowView()').claimable, true); const xp = w.state.xp; x.run('replayReward()');
  assert.equal(got[0].xp, 0); assert.equal(got[0].items[0].owned, true); assert.equal(w.state.items.length, 1); assert.equal(w.state.xp, xp); assert.equal(x.run('flowView()').claimable, false);
  w.state.items = []; w.state.rewardClaimed = {}; x.run('replayReward()'); assert.equal(got[1].items[0].owned, false);
});
test('領獎與背包：兩件的出處各是各的，書卷色與來源短名都有；稱號、初始、改過名的', () => {
  const x = data('NUM9'), { w } = x, c = byKey.get('NUM9'), refs = w.JourneyGearRefs.refs.NUM9.split(','), old = { slot: 'hat', name: '改過名', emoji: '🎩', chapter: '不存在' };
  w.state.items = [{ ...c.baseItem, chapter: 'NUM9' }, { ...c.bonusItem, chapter: 'NUM9' }, core.starterItems('m')[0], { ...core.TITLE_LADDER[0], slot: 'title', chapter: 'title' }, old, null];
  const v = plain(x.run('closetView()')); assert.equal(v.length, 5); v.slice(0, 2).forEach((i, n) => assert.ok(i.source.ref.endsWith(':' + refs[n].replace('*', ''))));
  assert.deepEqual(v.map(i => i.from), [core.chapterLabel('NUM9'), core.chapterLabel('NUM9'), '初始裝備', '稱號', '舊收藏']); assert.ok(v[0].tone >= 0 && v[0].tone < 7); assert.deepEqual(v.slice(2).map(i => i.tone), [-1, -1, -1]); assert.equal(v[4].source, null);
});
test('穿一件：只動那一個部位、只送一次事件；同一件再按不送；卸下回沒穿的值；換了人不動', () => {
  const x = data('NUM9'), { w } = x, c = byKey.get('NUM9'), hat = { slot: 'hat', emoji: '🎩', name: '合成帽', chapter: 'NUM9' };
  const mw = {}; mw.window = mw; Object.assign(w, { JourneyHomeModel: require('../ui/home/view-model.js') }); Object.assign(w.state, { hat: '', body: '🧑', item: '', bg: '🌿', title: '', items: [hat, c.baseItem] });
  const id = core.itemIdentity(hat), wear = (s, i) => { w.a = [s, i]; return x.run('wearItem(...a)'); }, saves = () => x.n('saveState');
  const n = saves(); assert.equal(wear('hat', id), true); assert.deepEqual([w.state.hat, w.state.body, w.state.bg], ['🎩', '🧑', '🌿']); assert.equal(saves(), n + 1); assert.equal(x.ev('equipment_change').length, 1); assert.deepEqual([...w._wornDirty], ['hat']);
  assert.equal(wear('hat', id), false); assert.equal(saves(), n + 1); w.drift = true; assert.equal(wear('hat', null), false); assert.equal(w.state.hat, '🎩'); w.drift = false;
  assert.equal(wear('hat', null), true); assert.equal(w.state.hat, ''); assert.equal(wear('hat', '沒有這件'), false); assert.equal(wear('nose', null), false); assert.equal(x.ev('equipment_change').length, 2);
});
test('複製：成功與失敗分得出來，share 事件都送一次；舊畫面的字樣對得上', async () => {
  for (const ok of [true, false]) for (const modern of [true, false]) {
    const x = data('NUM9'), { w } = x; let text = ''; Object.assign(w, { isSecureContext: modern, navigator: { clipboard: { writeText: async t => { if (!ok) throw Error(); text = t; } } } });
    w.document.createElement = () => ({ style: {}, focus() {}, select() { if (ok) text = this.value; } }); w.document.body.removeChild = () => {}; w.document.execCommand = () => ok;
    assert.equal(await x.run("copyText('分享')"), ok); assert.equal(text, ok ? '分享' : ''); assert.equal(x.ev('share').length, 1);
    const btn = {}; w.document.querySelector = () => btn; x.el('share-text').innerText = '分享'; x.run(fn('copyShare')); x.run('copyShare()'); await tick(); assert.match(btn.textContent, ok ? /已複製/ : /手動複製/);
  }
});
test('別處先完成：字和完成鈕留著；按了完成才存最後一版、變成已完成', async () => {
  const x = data('NUM9'); x.run("confirmChoice('A')"); x.type('最後一版'); x.w.done.add('NUM9'); let v = x.run('flowView()'); assert.equal(v.done, false); assert.equal(v.claimable, false); assert.equal(v.session.draft, '最後一版'); assert.equal(v.wrote, true);
  assert.equal((await x.run('completeChapter()')).reason, 'done'); await tick(); assert.ok(x.calls.some(c => c[0] === 'save' && c[1] === '最後一版')); v = x.run('flowView()'); assert.equal(v.done, true); assert.deepEqual(plain(v.late), { text: '最後一版', bad: false });
  const y = data('NUM9'); y.run("confirmChoice('A')"); y.type('最後一版'); y.w.done.add('NUM9'); y.net.save = false; await y.run('completeChapter()'); await tick(); assert.deepEqual(plain(y.run('flowView()').late), { text: '最後一版', bad: true });
  y.net.save = 'cloud'; const told = []; y.w.told = told; y.run('_tellHome = r => told.push([r, flowView().late.bad])'); y.run('_saveLate()'); await tick(); assert.equal(y.run('flowView()').late.bad, false); assert.deepEqual(plain(told.at(-1)), ['save', false], '存好了要通知畫面');
});
test('默想沒存成、AI 被取消：等待狀態都會收掉，可以再按', async () => {
  const x = data('NUM9'); x.run("confirmChoice('A')"); x.type('甲'); x.net.save = false; assert.equal((await x.run('askCompanion()')).status, 'save-failed'); assert.equal(x.run('sessionView()').companion.waiting, false);
  x.net.save = 'cloud'; let go; x.net.fetch = () => new Promise(r => { go = r; }); const a = x.run('askCompanion()'); await tick(); assert.equal(x.run('sessionView()').companion.waiting, true); x.run('cancelCompanion()'); assert.equal((await a).status, 'stale'); assert.equal(x.run('sessionView()').companion.waiting, false);
});
test('明天約定：給目前設定與選項', () => { assert.deepEqual(plain(data('NUM9').run('commitView()')), { on: true, slot: 'bed', slots: [{ k: 'bed', label: '睡前' }] }); });

// ── 生命週期：用 home-reading 的假頁面，換一個假的 JourneyFlow ──
const R = lib('test/home-reading.test.js', 'setup');
async function open(opts = {}) {
  const x = await R.setup({ flow: true, ...opts }), { w } = x, log = x.log = [];
  const append = x.d.head.append;
  x.d.head.append = el => {
    const f = el.url || el.href;
    if (!/\/(?:gear-refs|flow|wear)\./.test(f)) return append(el);
    queueMicrotask(() => {
      if (opts.fail === f) return el.onerror();
      if (f.endsWith('gear-refs.js')) w.JourneyGearRefs = { version: '1', refs: {} };
      if (f.endsWith('wear.js')) w.JourneyWear = { version: '1', mount() {} };
      if (f.endsWith('flow.js')) w.JourneyFlow = { version: '1', mount(box, actions) {
        if (opts.badFlow) throw Error('x');
        x.box = box; x.act = actions; log.push('mount'); return { show: () => log.push('show'), update: () => log.push('update'), reward: v => { log.push(['reward', v]); if (opts.badReward) throw Error('x'); }, unmount: () => log.push('unmount') };
      } };
      el.onload();
    });
  };
  Object.assign(w, { setRewardPresenter(f) { w._rewardPresenter = f; if (!f) { log.push('gone'); w._rewardView = false; } }, _finalizing: null, _chapterSession: 1, pendingProfileNudge: false, _saveWatch: null, openFontSizePicker() {}, _dropCeremony: () => log.push('drop'), cancelCompanion: () => log.push('cancel'), leaveReward: () => { log.push('leave'); w._rewardView = false; }, launchConfetti: () => log.push('confetti') });
  x.show = () => { w._rewardView = true; w._rewardPresenter({ n: 1 }); };
  opts.before?.(w);
  await x.start(); x.run('rewardView = v => v'); opts.before?.(w); x.click('直接閱讀'); await tick(); if (opts.result === 'opened') x.frame.proceed(); else x.click('往下'); await tick(); await tick();
  return x;
}
test('往下：載入後蓋在閱讀上面，閱讀只藏起來；回看再回來是同一份，不重掛', async () => {
  const x = await open(), boxes = () => plain(x.host.children.slice(-2).map(b => !!b.hidden));
  assert.deepEqual(boxes(), [true, false]); assert.ok(x.has('home-reading')); x.act.back(); assert.deepEqual(boxes(), [false, true]); x.click('往下'); await tick(); assert.deepEqual(boxes(), [true, false]); assert.equal(x.log.filter(l => l === 'show').length, 2);
  assert.equal(x.log.filter(l => l === 'mount').length, 1); x.notify('read'); assert.ok(x.log.includes('update')); x.w.homeUnmount(); assert.deepEqual(x.log.slice(-3), ['cancel', 'gone', 'unmount']); x.accessible();
});
test('載不到、掛載出錯：落到舊畫面同一章的情境題', async () => {
  for (const o of [{ fail: 'ui/home/flow.js' }, { fail: 'ui/home/gear-refs.js' }, { badFlow: true }]) { const x = await open(o); assert.ok(x.calls.includes('scenario-lbl')); assert.ok(x.has('focus-mode')); x.accessible(); x.w.homeUnmount(); }
});
test('領獎：離開時先收畫面再放行成就；Esc 走同一條；不經過「被收掉」那條', async () => {
  for (const how of ['finish', 'Esc']) {
    const x = await open(); x.show(); assert.ok(x.log.some(l => l[0] === 'reward')); x.act.back(); assert.equal(x.box.hidden, false, '領獎中不能翻回閱讀');
    if (how === 'finish') x.act.finish(); else x.emit('keydown', { key: 'Escape' });
    assert.ok(x.log.indexOf('unmount') < x.log.indexOf('leave')); assert.ok(!x.log.includes('gone')); assert.equal(x.log.filter(l => l === 'leave').length, 1); x.accessible(); x.w.homeUnmount();
  }
});
test('完成中：返回、Esc、回看都不離開，通知也不重畫；結束後照常', async () => {
  const x = await open(); x.w._finalizing = 1; const n = x.log.length; x.act.back(); x.act.finish(); x.emit('keydown', { key: 'Escape' }); x.notify('complete'); assert.equal(x.log.length, n); assert.equal(x.box.hidden, false); assert.ok(x.has('home-reading'));
  x.w._finalizing = null; x.notify('save'); assert.ok(x.log.length > n); x.emit('keydown', { key: 'Escape' }); x.accessible(); x.w.homeUnmount();
});
test('領獎畫不出來、或畫面正在回看：丟回正式領獎視窗，不放彩紙', async () => {
  let x = await open({ badReward: true }); assert.throws(() => x.w._rewardPresenter({})); assert.ok(!x.log.includes('confetti')); await tick(); assert.equal(x.has('home-reading'), false); assert.ok(x.log.includes('unmount')); x.w.homeUnmount();
  x = await open(); x.act.back(); assert.throws(() => x.w._rewardPresenter({})); x.w.homeUnmount();
});
test('圖文閱讀在後面被收掉：這幾頁不跟著收；換人時不放行上一個人的成就；回看時改回封面', async () => {
  let x = await open({ result: 'opened' }); x.show(); x.w.readerUnmount(); assert.ok(!x.log.includes('leave') && !x.log.includes('unmount')); x.w.homeUnmount('owner'); assert.ok(x.log.includes('drop') && !x.log.includes('leave') && !x.log.includes('gone'));
  x = await open({ result: 'opened' }); x.w.readerUnmount(); assert.equal(x.box.hidden, false); x.act.back(); x.accessible(); assert.ok(!x.has('focus-mode')); x.w.homeUnmount();
});
test('寫到一半從求助去登入：先問；選先不登入就留著', async () => {
  for (const stay of [true, false]) {
    const x = data('NUM9', { uid: null }), { w } = x; let went = 0, asked = 0; Object.assign(w, { _homeRun: { page: { flow: {} } }, handleLineLoginClick: () => went++, showConfirm: async () => { asked++; return stay; } }); x.run(app.match(/^function _draftAtRisk[\s\S]*?'現在登出'\);/m)[0]); x.run('async ' + fn('goToLoginFromFeedback'));
    x.type('甲'); await x.run('goToLoginFromFeedback()'); assert.deepEqual([asked, went], [1, stay ? 0 : 1]); w._homeRun = null; await x.run('goToLoginFromFeedback()'); assert.equal(asked, 1);
  }
});
test('領獎中換人：獎勵與成就整個收掉，不放行給下一個人；畫面被收掉（同一人）則放行', async () => {
  let x = await open(); x.show(); x.w.homeUnmount('owner'); assert.ok(x.log.includes('drop') && !x.log.includes('gone') && !x.log.includes('leave'));
  x = await open(); x.show(); x.w.homeUnmount(); assert.ok(x.log.includes('gone'));
});
test('別的分頁換了人：不論從哪條路收掉，上一個人的成就都不放行', async () => {
  for (const [opts, go] of [[{ result: 'opened' }, x => x.w.readerUnmount()], [{}, x => x.emit('keydown', { key: 'Escape' })], [{}, x => x.w.homeReadingCheck()], [{}, x => x.w.homeUnmount('owner')]]) {
    const x = await open(opts); x.show(); x.w._ownerDrifted = () => true; go(x); assert.ok(x.log.includes('drop'), String(go)); assert.ok(!x.log.includes('leave') && !x.log.includes('gone'), String(go)); x.w.homeUnmount('owner');
  }
});
test('互動章舊紀錄晚回：換了人、重開過、別的分頁換人都不動；同一次才套用', async () => {
  for (const how of ['same', 'user', 'reopen', 'drift']) {
    const x = world({}), { w } = x; let go, drawn = 0; const data = { interact: { kind: 'order' } };
    Object.assign(w, { selectedChapter: 'EXO14', currentUser: { uid: 'a' }, interactState: null, _ownerDrifted: () => false, interactLayout: () => ({ kind: 'order' }), chapterKey: k => k, renderInteractResult: () => drawn++, renderInteractUI: () => drawn++, _homeRun: null,
      db: { collection: () => ({ doc: () => ({ collection: () => ({ doc: () => ({ get: () => new Promise(r => { go = r; }) }) }) }) }) } });
    x.run(fn('renderInteract')); w.d = data; x.run('renderInteract(d, true)'); const first = go;
    if (how === 'user') w.currentUser = { uid: 'b' }; if (how === 'drift') w._ownerDrifted = () => true; if (how === 'reopen') x.run('renderInteract(d, true)');
    first({ exists: true, data: () => ({ interact: { result: 'done' } }) }); await tick(); assert.equal(drawn, how === 'same' ? 1 : 0, how);
  }
});
test('同日另一章：成就還在播就等，播完才開；中途收掉就不開', async () => {
  const x = await open(); x.show(); x.w.pendingProfileNudge = true; x.w._saveWatch = { checking: 1 }; x.act.finish('NUM30'); const not = async () => { await tick(); x.advance(300); await tick(); assert.ok(!x.calls.includes('openNUM30')); };
  assert.equal(x.w.pendingProfileNudge, false); await not(); x.w._saveWatch.checking = 0; x.w.achievementQueue = [1]; await not(); x.w.achievementQueue = []; x.w.showingAchievement = true; await not(); x.w.showingAchievement = false; x.host.inert = true; await not(); x.host.inert = false;
  x.advance(300); await tick(); assert.ok(x.calls.includes('openNUM30')); x.w.homeUnmount();
  const z = await open(); z.show(); z.w.showingAchievement = true; z.act.finish('NUM30'); await tick(); z.w._openSeq = 99; z.w.showingAchievement = false; z.advance(300); await tick(); assert.ok(!z.calls.includes('openNUM30'), '自己開過別章就作廢'); z.w.homeUnmount();
  const y = await open(); y.show(); y.w.showingAchievement = true; y.act.finish('NUM30'); await tick(); y.w.homeUnmount(); y.w.showingAchievement = false; y.advance(300); await tick(); assert.ok(!y.calls.includes('openNUM30'));
});
test('畫面收掉、換人、有視窗蓋著之後，留在手上的舊動作都不生效', async () => {
  let n = 0; const x = await open({ before: w => { for (const f of ['confirmChoice', 'setReflDraft', 'askCompanion', 'completeChapter', 'copyText', 'pickCommit', 'replayReward', 'cancelCompanion', 'interactPick', 'interactUnpick', 'interactMatchTap', 'interactHint', 'interactClear', 'interactDone', 'interactSkip', 'wearItem', 'openFontSizePicker', 'openFeedback', '_flowFinish', '_saveLate']) w[f] = () => { n++; }; w.interactView = () => ({ ready: true }); } });
  x.host.inert = true; const all = Object.keys(x.act).filter(k => !['view', 'commitView', 'closet', 'worn'].includes(k)), look = all.filter(k => k !== 'back'); look.forEach(k => x.act[k]('B')); assert.equal(n, 0); x.host.inert = false; look.forEach(k => x.act[k]('B')); assert.equal(n, look.length, '還在時每個都要通'); x.w.interactView = () => ({ ready: false }); x.act.interactDone(); assert.equal(n, look.length, '沒排滿不能送出'); x.act.back(); assert.equal(x.box.hidden, true); n = 0; look.forEach(k => x.act[k]('B')); assert.equal(n, 0, '回看閱讀時不收'); x.w._ownerDrifted = () => true; assert.equal(x.act.worn(), null); x.w._ownerDrifted = () => false; x.w.homeUnmount(); n = 0; all.forEach(k => x.act[k]('B')); assert.equal(n, 0); for (const k of ['view', 'commitView', 'closet', 'worn']) assert.equal(x.act[k](), null);
});
test('這一段只叫正式動作：沒有自己存檔、加分、發裝備、寫雲端', () => {
  assert.ok(Buffer.byteLength(flowSrc) <= 14336); assert.doesNotMatch(flowSrc, /saveState\(|db\.|fetch\(|state\.(?:xp|items|completed|level|streak|rewardClaimed)\s*(?:=[^=]|\.push|\[[^\]]*\]\s*=[^=])|computeCompletion|applyXp|innerHTML/);
  assert.deepEqual([...flowSrc.matchAll(/track\('([^']+)'/g)].map(m => m[1]), ['equipment_change']);
});
