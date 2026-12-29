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
const flowSrc = app.match(/\/\/ ==== HOME FLOW START ====[\s\S]*?\/\/ ==== HOME FLOW END ====/)[0];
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
    window: w, choiceEmoji: core.choiceEmoji, saveStateNow: () => 'saved', saveTextNow: () => '已存好', chapterFull: k => '民數記 第' + String(k).replace(/\D/g, '') + '章',
    bookOfChapter: () => ({ name: '民數記' }), getBookProgress: () => ({ done: 3, total: 36 }), devotionDays: () => 7, interactState: null, launchConfetti() {}, renderInteractUI() {},
    commitAskEnabled: () => true, COMMIT_SLOTS: [{ k: 'bed', label: '🌙 睡前' }], commitSlotLabel: () => '睡前', COMMIT_LS_SLOT: 'c', localStorage: { getItem: () => 'bed' }, _homeFile() {}, _rdCalm: () => true,
  });
  x.run(app.match(/function _rdZ[^\n]+/)[0] + '\nvar _rdJ = o => JSON.parse(JSON.stringify(o));\n' + app.match(/function interactHintText\(\)[\s\S]*?\n\}/)[0]);
  x.run(flowSrc);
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
        x.box = box; x.act = actions; log.push('mount'); return { update: () => log.push('update'), reward: v => log.push(['reward', v]), unmount: () => log.push('unmount') };
      } };
      el.onload();
    });
  };
  Object.assign(w, { setRewardPresenter(f) { w._rewardPresenter = f; if (!f) { log.push('gone'); w._rewardView = false; } }, _dropCeremony: () => log.push('drop'), cancelCompanion: () => log.push('cancel'), leaveReward: () => { log.push('leave'); w._rewardView = false; }, launchConfetti: () => log.push('confetti') });
  x.run('rewardView = v => v'); x.show = () => { w._rewardView = true; w._rewardPresenter({ n: 1 }); };
  await x.start(); x.click('直接閱讀'); await tick(); x.click('往下'); await tick(); await tick();
  return x;
}
test('往下：載入後蓋在閱讀上面，閱讀只藏起來；回看再回來是同一份，不重掛', async () => {
  const x = await open(), boxes = () => plain(x.host.children.slice(-2).map(b => !!b.hidden));
  assert.deepEqual(boxes(), [true, false]); assert.ok(x.has('home-reading')); x.act.back(); assert.deepEqual(boxes(), [false, true]); x.click('往下'); await tick(); assert.deepEqual(boxes(), [true, false]);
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
test('領獎中換人：獎勵與成就整個收掉，不放行給下一個人；畫面被收掉（同一人）則放行', async () => {
  let x = await open(); x.show(); x.w.homeUnmount('owner'); assert.ok(x.log.includes('drop') && !x.log.includes('gone') && !x.log.includes('leave'));
  x = await open(); x.show(); x.w.homeUnmount(); assert.ok(x.log.includes('gone'));
});
test('同日另一章：成就還在播就等，播完才開；中途收掉就不開', async () => {
  const x = await open(); x.show(); x.w.showingAchievement = true; x.act.finish('NUM30'); await tick(); assert.ok(!x.calls.includes('openNUM30')); x.w.showingAchievement = false; x.advance(300); await tick(); assert.ok(x.calls.includes('openNUM30')); x.w.homeUnmount();
  const y = await open(); y.show(); y.w.showingAchievement = true; y.act.finish('NUM30'); await tick(); y.w.homeUnmount(); y.w.showingAchievement = false; y.advance(300); await tick(); assert.ok(!y.calls.includes('openNUM30'));
});
test('畫面收掉、換人、有視窗蓋著之後，留在手上的舊動作都不生效', async () => {
  const x = await open(); let n = 0; for (const f of ['confirmChoice', 'setReflDraft', 'askCompanion', 'completeChapter', 'copyText', 'pickCommit', 'replayReward']) x.w[f] = () => n++;
  x.host.inert = true; x.act.draft('a'); x.act.complete(); x.host.inert = false; x.w.homeUnmount(); for (const k of ['confirm', 'pick', 'draft', 'ask', 'complete', 'replay', 'copy', 'commit', 'wear', 'back', 'finish']) x.act[k]('B'); assert.equal(n, 0);
});
test('這一段只叫正式動作：沒有自己存檔、加分、發裝備、寫雲端', () => {
  assert.ok(Buffer.byteLength(flowSrc) <= 14336); assert.doesNotMatch(flowSrc, /saveState\(|db\.|fetch\(|state\.(?:xp|items|completed|level|streak|rewardClaimed)\s*(?:=[^=]|\.push|\[[^\]]*\]\s*=[^=])|computeCompletion|applyXp|innerHTML/);
  assert.deepEqual([...flowSrc.matchAll(/track\('([^']+)'/g)].map(m => m[1]), ['equipment_change']);
});
