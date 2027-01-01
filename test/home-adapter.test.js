'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const app = read('app.js');
const adapter = app.match(/const _resumeCh = [^\n]+/)[0] + '\n' + app.match(/\/\/ ==== HOME ADAPTER START ====[\s\S]*?\/\/ ==== HOME ADAPTER END ====/)[0];
const routine = name => {
  const i = app.indexOf('function ' + name + '(');
  assert.notEqual(i, -1);
  return app.slice(i, app.indexOf('\n}', i) + 2);
};
const storage = app.split('\n').find(line => line.includes("if (e.key === 'bible_state_owner')"));
const today = '2027-01-01';
const tick = () => new Promise(resolve => setImmediate(resolve));

// 閱讀用的五個檔：按了開始（或有接續紀錄）才載。這支測試一律讓它們載不到，驗的是「退回舊畫面，和 C1 完全一樣」；
// 載得到的情形在 test/home-reading.test.js。
// C2b 的四個檔也一樣：載不到＝往下落到舊畫面的情境題，和 C2a 相同；載得到的情形在 test/home-flow.test.js。
const flow = read('ui/home/flow-data.js');
const pagesSrc = app.match(/\/\/ ==== HOME PAGES START ====[\s\S]*?\/\/ ==== HOME GUIDE END ====/)[0];   // C2c：月曆等頁的開關
const READING = ['flow-data.js', 'settings.js', 'guide.js', 'pages-data.js', 'calendar.js', 'pages.js', 'pages.css', 'gear-refs.js', 'wear.js', 'flow.js', 'flow.css', 'leaves.css', 'leaves.js', 'art.js', 'read-text.js', 'resume.js'].map(f => 'ui/home/' + f);
function world(stage = 'param', chapters = ['NUM9'], initial = {}) {
  const late = [];
  const requests = [], timers = new Map(), observers = new Set(), listeners = new Set(), calls = [], images = [];
  let timer = 0;
  class El {
    constructor(tag) {
      this.tag = tag;
      this.children = [];
      this.dataset = {};
      this.events = {};
      this.hidden = this.inert = false;
      this.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } };
      const names = new Set();
      this.classList = { contains: k => names.has(k), add: k => names.add(k), remove: k => names.delete(k),
        toggle: (k, yes) => yes ? names.add(k) : names.delete(k) };
    }
    set src(s) { this.url = s; if (this.tag === 'img') images.push(s); }
    set textContent(s) { this.text = s; this.replaceChildren(); }
    get textContent() { return (this.text || '') + this.children.map(c => c.textContent).join(''); }
    setAttribute(k, v) { this[k] = v; }
    getAttribute(k) { return this[k] ?? null; }
    removeAttribute(k) { delete this[k]; }
    append(...nodes) { nodes.forEach(n => { n.parent = this; this.children.push(n); }); }
    replaceChildren(...nodes) { this.children.forEach(c => c.parent = null); this.children = []; this.append(...nodes); }
    remove() { if (this.parent) this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; }
    contains(n) { return this === n || this.children.some(c => c.contains(n)); }
    closest(tag) { return this.tag === tag ? this : this.parent?.closest(tag); }
    querySelectorAll(tag) { return this.children.flatMap(c => [...(c.tag === tag ? [c] : []), ...c.querySelectorAll(tag)]); }
    querySelector(tag) { return this.querySelectorAll(tag)[0]; }
    focus() { document.activeElement = this; this.fire('focusin'); }
    addEventListener(k, fn) { this.events[k] = fn; }
    removeEventListener(k, fn) { if (this.events[k] === fn) delete this.events[k]; }
    fire(type, key) {
      for (let n = this; n; n = n.parent) {
        if (n.inert) return;
        const fn = n.events[type], event = { type, target: this, key };
        if (typeof fn === 'function') fn(event);
        else fn?.handleEvent(event);
      }
    }
  }
  const host = new El('div'), main = new El('div'), legacy = new El('div'), back = new El('button');
  const pages = Object.fromEntries(['devotion', 'changelog', 'books'].map(p => ['page-' + p, new El('div')]));
  main.append(host, legacy);
  host.hidden = true;
  const document = {
    activeElement: null, body: new El('body'), head: { append(el) {
      if (!READING.includes(el.url || el.href)) return requests.push(el);
      late.push(el);
      queueMicrotask(() => el.onerror());
    } },
    createElement: tag => new El(tag),
    createElementNS: (namespaceURI, tag) => Object.assign(new El(tag), { namespaceURI }),
    getElementById: id => pages[id] || ({ 'main-app': main, 'home-root': w.oldHTML ? null : host, 'login-busy': w.busy })[id],
    addEventListener() {}, removeEventListener() {}, visibilityState: 'visible',
    querySelector: sel => sel === '.container' ? legacy : sel === '#focus-bar button' ? back : null,
  };
  const store = new Map();
  const w = vm.createContext({
    document, URLSearchParams, location: { search: initial.search ?? '?home=new' }, oldHTML: initial.oldHTML,
    _openSeq: 0, _focusEnterAt: null, chapterNotice() {}, _currentPage: 'devotion', track: (name, data) => calls.push([name, data.page, data.from]),
    localStorage: { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) },
    _rewardView: false, _rewardPresenter: null, setRewardPresenter(fn) { w._rewardPresenter = fn; }, _dropCeremony() {}, cancelCompanion() {}, achievementQueue: [], showingAchievement: false,
    _saveLate() {}, askCompanion() {}, completeChapter() {}, confirmChoice() {}, setReflDraft() {}, replayReward() {}, copyText() {}, pickCommit() {}, interactPick() {}, interactUnpick() {}, interactMatchTap() {}, interactHint() {}, interactDone() {}, interactSkip() {},
    addEventListener() {}, removeEventListener() {}, calShowChapter() {}, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    setTimeout(fn, ms) { timers.set(++timer, { fn, ms }); return timer; }, clearTimeout(id) { timers.delete(id); },
    MutationObserver: class { constructor(fn) { this.fn = fn; } observe() { observers.add(this.fn); } disconnect() { observers.delete(this.fn); } },
    SCHEDULE: { [today]: chapters }, BOOKS: ['NUM', 'GEN', 'ACT'].map(key => ({
      key, prefix: key, name: key === 'NUM' ? '民數記' : '合成書卷', entries: chapters.filter(ch => typeof ch === 'number' ? key === 'ACT' : ch.startsWith(key)),
    })), CHAPTER_INDEX: chapters.map(chapter => ({ chapter })),
    todayStr: () => today, currentUser: { uid: 'a' }, owner: 'a', _memOwner: 'a', getStateOwner: () => w.owner, _whoNow: () => w.currentUser?.uid || 'guest',
    state: { setup: true, name: '甲', completed: {}, items: [] }, _authSeq: initial.seq ?? 1, _driftHeld: false,
    _unread: false, groupName: () => '', _draftAtRisk: () => false, GAME_VERSION: 'x',
    ACHIEVEMENTS: [], unlockedAchievements: {}, selectedChapter: null, choiceConfirmed: false, sessionInteract: null, _draftOwnerNow: () => w.owner, _reflDraftOwner: 'a',
    isChapterDone: key => !!w.state.completed[w.chapterKey(key)],
    onHomeChanged(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    readerUnmount() {}, reloadForOwner() { calls.push('reload'); }, _loginBusy(v) { w.busy = v; },
    scrollY: 0, matchMedia: () => ({ matches: false }), showToast: msg => calls.push(msg), broken: [], _homeBroken: on => { w.broken.push(on); }, scrollTo: (opts, top) => calls.push('scroll' + (opts.top ?? top)),
    openChapter: async (key, after) => { calls.push('open' + key); if (w.failChapter) return 'failed'; w.selectedChapter = key; after(); return 'opened'; },
    enterFocusMode: key => { calls.push('enter' + key); document.body.classList.add('focus-mode'); },
    exitFocusMode: opts => { calls.push('leave' + opts.noScroll); document.body.classList.remove('focus-mode'); notify('refresh'); },
    openFeedback: () => calls.push('help'), openFontSizePicker: () => calls.push('font'), openBookDetail: key => calls.push('book' + key),
  });
  w.window = w;
  const run = s => vm.runInContext(s, w);
  run(read('core.js'));
  if (initial.choice) store.set('jr1:home', '1');
  if (initial.saved) store.set('jr1:home', initial.saved);
  run(app.match(/^var _show = .*\nconst _nightHour = .*\nconst _sysCalm = .*\nfunction _showReset.*$/m)[0]);
  run(flow);
  run(pagesSrc + '\nvar _realClock = _pagesClock; _pagesClock = () => () => {}; _bootPrompts = true;');   // 改版教學另外測（home-guide-data.test.js）
    // 午夜計時另外測（home-pages.test.js）
  run(adapter.replace("HOME_STAGE = 'on'", "HOME_STAGE = '" + stage + "'"));
  for (const name of ['_homeBack', '_ownerDrifted', '_endLineLogin', '_checkDrift', 'switchPage']) run(routine(name));
  run('function storage(e) {' + storage + '}');
  function finish(bad) {
    for (const el of requests) {
      if (el.settled) continue;
      el.settled = true;
      const file = el.href || el.url;
      assert.match(file, /^ui\/home\/(home\.css|home\.js|view-model\.js)$/);
      if (file === bad) { el.onerror(); continue; }
      if (el.url) run(read(el.url));
      el.onload();
    }
  }
  const notify = reason => listeners.forEach(fn => fn(reason));
  const btn = act => host.querySelectorAll('button').find(n => n.dataset.act === act);
  const active = () => document.body.classList.contains('home-new');
  const mount = async () => { const p = w.homeSync(); finish(); await p; assert.equal(host.hidden, false); };
  function advance(ms) { for (const [id, t] of timers) if (t.ms === ms) { timers.delete(id); t.fn(); } }
  return { late, w, run, finish, mount, host, main, legacy, calls, requests, timers, advance, observers, listeners, notify, btn, active, images, store };
}

test('關閉、參數不符、舊頁面無容器，零請求、不改進度、不重開章', async () => {
  for (const stage of ['off', 'param', 'choice', 'old']) {
    const x = world(stage === 'old' ? 'param' : stage, ['NUM9'], {
      search: stage === 'param' ? '?home=old' : '?home=new', oldHTML: stage === 'old', choice: stage === 'off',
    });
    const before = structuredClone(x.w.state);
    x.w._homeBack();
    x.w.homeSync();
    assert.equal(x.requests.length, 0);
    x.w.homeUnmount();
    assert.equal(x.active(), false);
    assert.equal(x.requests.length + x.images.length + x.listeners.size + x.timers.size + x.calls.length, 0);
    assert.deepEqual(x.w.state, before);
  }
});

test('選用僅記手機，同一支手機換人沿用，讀寫故障退回，切回清乾淨', async () => {
  const x = world('choice'), { w, host, store } = x;
  const initial = structuredClone(w.state);
  assert.equal(w.setHomeChoice(true), true);
  assert.deepEqual([...store], [['jr1:home', '1']]);
  await x.mount();
  w.homeUnmount();
  w.currentUser = null;
  w._memOwner = w.owner = 'guest';
  await x.mount();
  assert.match(host.textContent, /訪客/);
  w.setHomeChoice(false);
  assert.ok(!x.active() && host.hidden && !host.textContent && store.get('jr1:home') === '0' && store.size === 1);
  assert.deepEqual(w.state, initial);
  assert.deepEqual(x.calls, []);
  w.setHomeChoice(true);
  await x.mount();
  w.localStorage.setItem = () => { throw Error(); };
  assert.equal(w.setHomeChoice(false), false);
  assert.ok(!x.active());
  assert.match(x.calls.at(-1), /手機沒記住/);
  w.localStorage.getItem = () => { throw Error(); };
  assert.equal(w.setHomeChoice(true), false);
  assert.equal(w._homeEnabled(), false);
});

test('預設開：沒選過就是新首頁；換回舊首頁記在手機、重開仍是舊的；再換回來又是新的', async () => {
  const x = world('on'), { w, host, store } = x;
  const initial = structuredClone(w.state);
  assert.equal(w._homeEnabled(), true);
  await x.mount();
  assert.equal(w.setHomeChoice(false), false);
  assert.deepEqual([...store], [['jr1:home', '0']]);
  assert.ok(!x.active() && host.hidden && !host.textContent);
  w._homeBack(); w.homeSync();
  assert.ok(!x.active());
  assert.equal(w.setHomeChoice(true), true);
  assert.equal(store.get('jr1:home'), '1');
  await x.mount();
  assert.deepEqual(w.state, initial);
});

test('重開（全新環境）沿用手機記的選擇；看不懂的記號當舊首頁；別的分頁切換不影響這一頁', async () => {
  for (const [stage, saved, want] of [['on', null, true], ['on', '1', true], ['on', '0', false], ['on', 'bogus', false], ['choice', null, false], ['choice', '1', true], ['choice', '01', false], ['off', '1', false]]) {
    const x = world(stage, ['NUM9'], { saved, search: '' });
    assert.equal(x.w._homeEnabled(), want, stage + saved);
  }
  const x = world('on');
  await x.mount();
  x.store.set('jr1:home', '0');   // 另一個分頁換回舊首頁
  x.w.homeSync();
  assert.ok(x.active() && !x.host.hidden);
  assert.equal(x.w._homeEnabled(), true);
});

test('首次登入先遮住，三秒未判定回舊版，判定同人不用等雲端', async () => {
  for (const slow of [true, false]) {
    const x = world('param', ['NUM9'], { seq: 0 }), { w, host } = x;
    w.homeSync(); w.homeSync();
    assert.ok(x.active() && host.hidden);
    assert.equal(x.timers.size, 1);
    assert.equal(x.requests.length, 3);
    assert.equal(x.images.length, 0);
    if (slow) { x.advance(3000); assert.equal(x.active(), false); }
    w.homeUnmount();
    w._authSeq++;
    w._homeBack();
    assert.ok(x.active() && host.hidden);
    x.finish();
    await tick();
    assert.match(host.textContent, /甲/);
    assert.equal(x.timers.size, 0);
    assert.match(app, /action === 'same' && state.setup\) \{[^\n]*\n    _homeBack\(\);[^\n]*\n    await loadFromFirestore/);
  }
});

test('每項掛載條件在載入前與載入後都檢查', async () => {
  for (const patch of [
    x => x.w.busy = true, x => x.w._memOwner = 'b', x => x.w.currentUser.uid = 'b',
    x => x.w.state.setup = false, x => x.main.style.display = 'none', x => x.w._authSeq = 0,
    x => x.w.location.search = '', x => x.main.hidden = true,
    x => x.w.getStateOwner = () => { throw Error(); },
    x => x.main.classList.add('index-pending'),
  ]) {
    const before = world();
    patch(before);
    const blocked = before.w.homeSync();
    assert.equal(before.run('_homeRun?.loading'), undefined);
    before.finish();
    await blocked;
    assert.ok(before.host.hidden && !before.host.textContent);
    assert.equal(before.images.length + before.listeners.size, 0);
    const x = world();
    const p = x.w.homeSync();
    patch(x);
    x.finish();
    await p;
    assert.equal(x.listeners.size + x.images.length, 0);
    assert.ok(!x.active() && !x.host.textContent);
  }
});

test('共用下載，收掉讓舊載入作廢，重掛不疊監聽，原地修改與整份替換都刷新', async () => {
  const x = world(), { w, host } = x;
  const first = w.homeSync();
  assert.equal(w.homeSync(), first);
  w.homeUnmount(); w.homeUnmount();
  assert.equal(x.timers.size, 0);
  x.finish();
  await first;
  assert.ok(!host.textContent && !x.active());
  await x.mount();
  const root = host.children[0], btn = x.btn('start');
  await x.mount();
  assert.equal(x.requests.length, 3);
  assert.equal(x.listeners.size, 1);
  assert.equal(x.observers.size, 1);
  assert.equal(host.children[0], root);
  assert.equal(x.btn('start'), btn);
  w.state.name = '丙';
  w.state.completed.GEN1 = today;
  x.notify('cloud');
  assert.match(host.textContent, /丙累積 1 天/);
  assert.match(x.btn('days')['aria-label'], /今天完成/);
  w.state = { setup: true, name: '丁', completed: {} };
  x.notify('tab');
  assert.match(host.textContent, /丁累積 0 天/);
  assert.doesNotMatch(host.textContent, /甲|丙/);
  const mod = x.run('_homeRun.module');
  w.homeUnmount(); w.homeUnmount();
  assert.equal(x.timers.size + x.listeners.size + x.observers.size, 0);
  assert.deepEqual([root.events, host.events], [{}, {}]);
  assert.equal(root.textContent + host.textContent, '');
  mod.update({}); mod.unmount();
  assert.equal(mod.back(), false);
});

test('甲登出、訪客、乙、甲，途中舊動作失效，載好只掛最後一人', async () => {
  const x = world(), { w, host } = x;
  await x.mount();
  const old = x.run('_homeActions(_homeRun)');
  for (const [uid, name] of [['guest', '訪客'], ['b', '乙'], ['a', '甲']]) {
    w.homeUnmount();
    assert.equal(host.textContent, '');
    w._authSeq++;
    w.currentUser = uid === 'guest' ? null : { uid };
    w._homeBack();
    assert.ok(!x.active());
    w.owner = w._memOwner = uid;
    w.state = { setup: true, name, completed: {} };
    w._homeBack();
    await tick();
    assert.match(host.textContent, new RegExp(name));
    for (const other of ['甲', '乙', '訪客']) if (other !== name) assert.ok(!host.textContent.includes(other));
    old.openFeedback(); old.startChapter('NUM9');
    assert.deepEqual(x.calls, []);
  }
  const y = world();
  y.w.homeSync();
  y.w.homeUnmount();
  y.w._authSeq++;
  y.w.owner = y.w._memOwner = y.w.currentUser.uid = 'b';
  y.w.state.name = '乙';
  await y.mount();
  assert.equal(y.requests.length, 3);
  assert.equal(y.listeners.size, 1);
  assert.doesNotMatch(y.host.textContent, /甲/);
});

test('換人收掉時退出焦點模式，新的人不繼承；一般收掉不動', async () => {
  const x = world();
  const focus = () => x.w.document.body.classList.contains('focus-mode');
  await x.mount();
  x.w.document.body.classList.add('focus-mode');
  x.w.homeUnmount();
  assert.equal(focus(), true);
  await x.mount();
  x.w.homeUnmount('owner');
  assert.equal(focus(), false);
  x.w.document.body.classList.add('focus-mode');
  x.w.homeUnmount('owner');
  assert.equal(focus(), true, '新首頁沒開著時，舊畫面照舊');
  // 進章後新首頁自己出錯收掉，再換人：一樣要退出
  const y = world();
  await y.mount();
  y.btn('start').fire('click');
  await tick();
  y.w.JourneyHomeModel = { buildHomeView() { throw Error('故障'); } };
  y.notify('read');
  assert.equal(y.active(), false);
  assert.equal(y.w.document.body.classList.contains('focus-mode'), true);
  y.w.homeUnmount('owner');
  assert.equal(y.w.document.body.classList.contains('focus-mode'), false);
});

test('別的分頁換人立即清空，換回訪客或 LINE 失敗後重新掛上', async () => {
  const x = world(), { w } = x;
  w.owner = w._memOwner = 'guest'; w.currentUser = null;
  await x.mount();
  w.owner = 'b';
  w.storage({ key: 'bible_state_owner' });
  assert.equal(x.host.textContent, '');
  assert.deepEqual(x.calls, ['reload']);
  w._driftHeld = true; w.busy = true; w.owner = 'guest';
  w.storage({ key: 'bible_state_owner' });
  await tick();
  assert.match(x.host.textContent, /訪客/);
  w.homeUnmount();
  w.busy = true; w._lineLoginPending = true;
  w._endLineLogin();
  await tick();
  assert.ok(!w._lineLoginPending && !w.busy && x.active() && !x.host.hidden);
});

test('載入失敗、逾時、掛載或更新出錯，退舊版有提示且可重試', async () => {
  for (const failure of ['home.js', 'home.css', 'view-model.js', 'timeout', 'mount', 'update']) {
    const x = world('param', ['NUM9'], { search: '' }), { w, host } = x;
    w.location.search = '?home=new';
    const p = w.homeSync();
    if (failure === 'timeout') { x.advance(10000); x.requests.forEach(el => el.settled = true); }
    else x.finish('ui/home/' + failure);
    const original = w.JourneyHome;
    if (failure === 'mount') w.JourneyHome = { version: '1', mount() { throw Error(); } };
    await p;
    if (failure === 'update') {
      const model = w.JourneyHomeModel;
      w.JourneyHomeModel = { buildHomeView() { throw Error(); } };
      x.notify('sync');
      w.JourneyHomeModel = model;
    }
    assert.ok(host.hidden && !x.active() && !host.textContent, failure);
    assert.match(x.calls[0], /原本的首頁/);
    assert.equal(x.listeners.size, 0);
    if (failure === 'mount') w.JourneyHome = original;
    await x.mount();
    if (failure.includes('.')) assert.equal(x.requests.length, 4, '只重試失敗的檔案');
    assert.deepEqual([...w.broken].slice(-2), [true, false], '開不成與之後開成都要回報（舊說明靠它補開）');
  }
});

test('圖全缺仍有字標、章名、開始和三入口，圖晚到不重建按鈕，出席可展開與收回', async () => {
  const x = world(), { w, host, btn } = x;
  w.state.name = '<img src=x>';
  await x.mount();
  assert.deepEqual(x.images, ['dawn', 'wordmark', 'icon-cloud', 'icon-census', 'avatar'].map(f => 'img/home/' + f + '.webp'));
  const pics = host.querySelectorAll('img'), start = btn('start');
  pics.forEach(pic => pic.fire('error'));
  assert.ok(pics.every(pic => pic.hidden && pic.fetchPriority === 'low'));
  assert.match(host.textContent, /靈修冒險<img src=x>.*曠野行記水與曠野.*民數記 第9章雲彩停住的地方.*開始今日靈修/);
  assert.equal(start.type, 'button');
  start.fire('click');
  assert.deepEqual(x.calls, ['openNUM9', 'enterNUM9']);
  x.run('_homeActions(_homeRun).leaveChapter()');
  assert.deepEqual(x.calls.slice(-2), ['leavetrue', 'scroll0']);
  for (const act of ['calendar', 'history', 'traveler', 'settings']) {   // C2c：檔案載不到，封面照常、說一聲、可以再按
    btn(act).fire('click'); await tick(); await tick();
    assert.deepEqual(x.calls.splice(-2), ['這一頁暫時打不開，請再試一次', 'scroll0'].sort((a, b) => a === 'scroll0' ? -1 : 1));
    assert.equal(x.run('_homeRun.pages'), null);
  }
  assert.equal(host.querySelector('nav').children.length, 3);
  for (const act of ['book', 'help']) btn(act).fire('click');
  assert.deepEqual(x.calls.slice(-2), ['bookNUM', 'help']);
  const mod = x.run('_homeRun.module');
  assert.equal(mod.back(), false);
  btn('days').fire('click');
  assert.equal(btn('days')['aria-expanded'], 'true');
  assert.equal(mod.back(), true);
  assert.equal(mod.back(), false);
  btn('days').fire('click');
  btn('days').fire('keydown', 'Escape');
  assert.equal(btn('days')['aria-expanded'], 'false');
  pics.forEach(pic => pic.fire('load'));
  assert.ok(pics.every(pic => !pic.hidden));
  assert.equal(btn('start'), start);
});

test('無專屬章畫不帶副題或引言，回落章不稱今日，已完成仍可回顧', async () => {
  for (const id of ['GEN1', 'NUM8']) {
    const x = world('param', [id]);
    x.w.todayStr = () => '2027-01-02';
    await x.mount();
    assert.doesNotMatch(x.host.textContent, /水與曠野|等待和出發|今日|試玩/);
    assert.equal(x.btn('start').textContent, '開始靈修');
    x.w.state.completed[id] = today;
    x.notify('sync');
    assert.equal(x.btn('start').textContent, '重新閱讀');
    assert.doesNotMatch(x.btn('days')['aria-label'], /今天完成/);
  }
});

test('合併日兩章都能按，優先未完成，完成日去重，兩章都完成可分別回顧', async () => {
  const x = world('param', ['NUM20', 'NUM21']);
  await x.mount();
  const start = () => x.host.querySelectorAll('button').filter(b => b.dataset.act === 'start');
  assert.deepEqual(start().map(b => b.dataset.key), ['NUM20', 'NUM21']);
  assert.match(x.host.textContent, /水還流著/);
  start().forEach(b => b.fire('click'));
  await tick();
  assert.deepEqual(x.calls, ['openNUM20', 'enterNUM20', 'openNUM21', 'enterNUM21']);
  assert.ok(x.late.length > 0, '按了開始才載閱讀用的檔');
  assert.equal(x.w.document.body.classList.contains('home-reading'), false, '載不到就露出舊畫面');
  x.w.state.completed.NUM20 = today;
  x.notify('complete');
  assert.deepEqual(start().map(b => b.dataset.key), ['NUM21', 'NUM20']);
  assert.match(start()[1].textContent, /民數記 第20章 · 重新閱讀/);
  assert.doesNotMatch(x.host.textContent, /水與曠野/);
  x.w.state.completed.NUM21 = today;
  x.notify('cloud');
  assert.ok(start().every(b => b.textContent.includes('重新閱讀')));
  assert.match(x.host.textContent, /累積靈修 1 天 · 完成 2 章/);
  assert.ok(x.btn('days').children[1].children[1].classList.contains('jh-lit'));
});

test('做到一半：主鈕寫「繼續靈修」，按了接著回到剛才那一步；別人的、沒回答的、完成的都不算（2026-12-31）', async () => {
  for (const [set, want] of [[w => { w.choiceConfirmed = true; }, '繼續靈修'], [w => { w.sessionInteract = { result: 'done' }; }, '繼續靈修'], [w => {}, '開始今日靈修'],
    [w => { w.choiceConfirmed = true; w._reflDraftOwner = 'b'; }, '開始今日靈修'], [w => { w.choiceConfirmed = true; w.selectedChapter = 'NUM20'; }, '開始今日靈修'], [w => { w.choiceConfirmed = true; w.state.completed.NUM26 = today; }, '重新閱讀']]) {
    const x = world('param', ['NUM26']); x.w.selectedChapter = 'NUM26'; await x.mount(); set(x.w); x.notify('refresh');
    assert.equal(x.btn('start').textContent, want);
  }
  const src = read('ui/home/home.js'); assert.match(src, /await opening;\s+if \(resume && this\.pending === request\) await this\.actions\.nextStep\(\);/);
});
test('凍結的動作只轉呼叫正式入口，同章且未完且同人才能保留選項，數字章不改型', async () => {
  const x = world('param', [10, 'NUM26']), { w } = x;
  await x.mount();
  const actions = x.run('_homeActions(_homeRun)');
  assert.ok(Object.isFrozen(actions));
  assert.deepEqual(Object.keys(actions).sort(), ['leaveChapter', 'leaveReading', 'markRead', 'nextStep', 'openBookIntro', 'openFeedback', 'openFontSize', 'openPage', 'openReader', 'read', 'setMood', 'startChapter']);
  w.selectedChapter = 10;
  await actions.startChapter('ACT10');
  assert.deepEqual(x.calls, ['enter10']);
  w._reflDraftOwner = 'b';
  await actions.startChapter('ACT10');
  w._reflDraftOwner = 'a';
  w.state.completed.ACT10 = today;
  await actions.startChapter('ACT10');
  await actions.startChapter('NUM26');
  assert.deepEqual(x.calls.slice(1), ['open10', 'enter10', 'open10', 'enter10', 'openNUM26', 'enterNUM26']);
  w.failChapter = true;
  await actions.startChapter('NUM26');
  assert.match(x.calls.at(-1), /再試/);
});

test('登入擋板和正式視窗阻擋封面，關閉後焦點回到入口', async () => {
  const x = world();
  await x.mount();
  x.w.busy = true;
  for (const btn of x.host.querySelectorAll('button')) btn.fire('click');
  assert.deepEqual(x.calls, []);
  x.w.busy = false;
  const help = x.btn('help');
  help.focus();
  help.fire('click');
  x.legacy.inert = true;
  x.observers.forEach(fn => fn());
  assert.ok(x.host.inert);
  x.btn('start').fire('click');
  assert.deepEqual(x.calls, ['help']);
  x.w.document.activeElement = null;
  x.legacy.inert = false;
  x.observers.forEach(fn => fn());
  assert.equal(x.w.document.activeElement, help);
});

test('轉接器啟動就預取三檔，登入前不掛載、不顯示失敗，真要掛時只重試缺檔', async () => {
  for (const stage of ['param', 'choice']) {
    const x = world(stage, ['NUM9'], { seq: 0, choice: true });
    assert.deepEqual(x.requests.map(el => el.url || el.href).sort(),
      ['ui/home/home.css', 'ui/home/home.js', 'ui/home/view-model.js']);
    assert.equal(x.late.length, 0, '閱讀用的檔不能拖慢封面');
    assert.equal(x.active(), false);
    x.finish('ui/home/home.js');
    await tick();
    x.w.homeSync();
    assert.equal(x.requests.length, 3);
    assert.equal(x.listeners.size + x.images.length + x.calls.length, 0);
    assert.ok(x.host.hidden);
    x.w._authSeq = 1;
    const p = x.w.homeSync();
    assert.equal(x.requests.length, 4);
    assert.equal(x.requests.at(-1).url, 'ui/home/home.js');
    x.finish(stage === 'param' ? undefined : 'ui/home/home.js');
    await p;
    if (stage === 'param') {
      assert.ok(!x.host.hidden && x.active());
      assert.equal(x.calls.length, 0);
    } else {
      assert.ok(x.host.hidden && !x.active());
      assert.match(x.calls[0], /原本的首頁/);
    }
  }
});

test('正式掛載途中預取才失敗，能重試，撤銷或逾時後不再抓', async () => {
  for (const mode of ['retry', 'cancel', 'blocked', 'timeout']) {
    const x = world();
    const p = x.w.homeSync();
    if (mode === 'cancel') x.w.homeUnmount();
    if (mode === 'blocked') x.w.busy = true;
    if (mode === 'timeout') x.advance(10000);
    else x.finish('ui/home/home.css');
    await tick();
    assert.equal(x.requests.length, mode === 'retry' ? 4 : 3);
    if (mode === 'retry') x.finish();
    await p;
    assert.equal(x.host.hidden, mode !== 'retry');
    assert.equal(x.calls.length, mode === 'timeout' ? 1 : 0);
    assert.equal(x.timers.size, 0);
  }
});

function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

test('同章直進作廢慢到的第二章，正式 openChapter 不會選走或重開', async () => {
  const x = world('param', ['NUM20', 'NUM21']), { w } = x;
  const slow = deferred(), notices = [];
  Object.assign(w, {
    selectedChapter: 'NUM20', _dayBarDate: today, _chapterSession: 1, _finalizing: null,
    chapterNotice: msg => notices.push(msg),
    ContentStore: { load: () => slow.promise },
    selectChapter: key => { w.selectedChapter = key; x.calls.push('select' + key); },
  });
  w.registerChapters([{ chapter: 'NUM20' }]);
  x.run('async ' + routine('openChapter'));
  await x.mount();
  const [first, second] = x.host.querySelectorAll('button').filter(el => el.dataset.act === 'start');
  second.fire('click');
  assert.match(notices.at(-1), /正在翻開/);
  assert.equal(second.getAttribute('aria-busy'), 'true');
  first.fire('click');
  assert.equal(second.getAttribute('aria-busy'), null);
  assert.match(second.textContent, /第21章/);
  assert.equal(notices.at(-1), undefined);
  w.registerChapters([{ chapter: 'NUM21' }]);
  slow.resolve({ ok: true });
  await tick();
  assert.equal(w.selectedChapter, 'NUM20');
  assert.deepEqual(x.calls, ['enterNUM20']);
});

test('翻開提示只跟最後按的章，成功、失敗、作廢與卸載都還原', async () => {
  const x = world('param', ['NUM20', 'NUM21']), { w } = x;
  const queue = [];
  w.openChapter = async (key, after) => {
    const wait = deferred();
    queue.push(wait);
    const result = await wait.promise;
    if (result === 'opened') after();
    return result;
  };
  await x.mount();
  const [first, second] = x.host.querySelectorAll('button').filter(el => el.dataset.act === 'start');
  const original = new Map([first, second].map(el => [el, [el.textContent, el.getAttribute('aria-label')]]));
  function check(btn, busy) {
    assert.equal(btn.getAttribute('aria-busy'), busy ? 'true' : null);
    assert.deepEqual([btn.textContent, btn.getAttribute('aria-label')], busy ? ['正在翻開…', '正在翻開…'] : original.get(btn));
  }
  first.fire('click');
  check(first, true); check(second, false);
  second.fire('click');
  check(first, false); check(second, true);
  queue.shift().resolve('stale');
  await tick();
  check(second, true);
  second.fire('click');
  queue.shift().resolve('stale');
  await tick();
  check(second, true);
  queue.shift().resolve('failed');
  await tick();
  check(second, false);
  assert.match(x.calls.at(-1), /再試/);
  for (const result of ['stale', 'opened']) {
    first.fire('click');
    check(first, true);
    queue.shift().resolve(result);
    await tick();
    check(first, false);
  }
  first.fire('click');
  w.homeUnmount();
  check(first, false);
  queue.shift().resolve('stale');
  await tick();
  assert.equal(x.host.textContent, '');
});

test('等待開章時同步重排合併日，翻開提示移到同一章的新按鈕', async () => {
  const x = world('param', ['NUM20', 'NUM21']), wait = deferred();
  x.w.openChapter = () => wait.promise;
  await x.mount();
  const old = x.btn('start');
  old.fire('click');
  x.w.state.completed.NUM20 = today;
  x.notify('cloud');
  const [main, other] = x.host.querySelectorAll('button').filter(el => el.dataset.act === 'start');
  assert.equal(main.dataset.key, 'NUM21');
  assert.equal(old.getAttribute('aria-busy'), null);
  assert.equal(main.getAttribute('aria-busy'), null);
  assert.equal(other.getAttribute('aria-busy'), 'true');
  wait.resolve('stale');
  await tick();
  assert.match(other.textContent, /重新閱讀/);
  assert.equal(other.getAttribute('aria-busy'), null);
});

test('從公告或書卷進章先切回靈修，只有真正切頁才送一次既有事件', async () => {
  for (const page of ['changelog', 'books', 'devotion']) for (const direct of [true, false]) {
    const x = world(), { w } = x;
    await x.mount();
    w._currentPage = page;
    if (direct) w.selectedChapter = 'NUM9';
    w.enterFocusMode = key => x.calls.push(['focus', key, w._currentPage]);
    await x.run('_homeActions(_homeRun)').startChapter('NUM9');
    const expected = direct ? [] : ['openNUM9'];
    if (page !== 'devotion') {
      expected.push(['page_switch', 'devotion', page], 'scroll0');
      assert.ok(w.document.getElementById('page-devotion').classList.contains('show'));
    }
    assert.deepEqual(x.calls, [...expected, ['focus', 'NUM9', 'devotion']]);
  }
});

test('openChapter 回呼進焦點前再查 live，擋板、換人或卸載後不能切頁或進章', async () => {
  for (const stop of [x => x.w.busy = true, x => x.w._authSeq++, x => x.w.homeUnmount()]) {
    const x = world(), wait = deferred();
    await x.mount();
    x.w._currentPage = 'changelog';
    x.w.openChapter = async (key, after) => { await wait.promise; after(); return 'opened'; };
    const p = x.run('_homeActions(_homeRun)').startChapter('NUM9');
    stop(x);
    wait.resolve();
    await p;
    assert.deepEqual(x.calls, []);
    assert.equal(x.w._currentPage, 'changelog');
  }
});

test('出席燈只在今天有完成時亮，詳情開著同步也不重複或留下亮燈文字', async () => {
  const x = world();
  x.w.state.completed.GEN1 = '2026-12-31';
  await x.mount();
  const brand = x.btn('days');
  const days = brand.querySelectorAll('span').find(el => el.className === 'jh-days');
  const lamp = days.querySelector('svg');
  assert.equal(lamp.namespaceURI, 'http://www.w3.org/2000/svg');
  assert.equal(lamp.getAttribute('class'), 'jh-lamp');
  assert.equal(lamp.getAttribute('viewBox'), '0 0 24 24');
  assert.equal(lamp.getAttribute('focusable'), 'false');
  const [bowl, flame] = lamp.children;
  assert.equal(bowl.getAttribute('stroke'), 'currentColor');
  assert.equal(flame.getAttribute('class'), 'jh-flame');
  assert.deepEqual(flame.querySelectorAll('path').map(path => path.getAttribute('fill')), ['#ffb43f', '#fff6bd']);
  assert.equal(lamp.getAttribute('aria-hidden'), 'true');
  const details = x.host.querySelector('header').querySelector('p');
  brand.fire('click');
  assert.ok(!details.hidden && !days.classList.contains('jh-lit'));
  assert.equal(details.textContent, '累積靈修 1 天 · 完成 1 章');
  x.w.state.completed.GEN2 = today;
  x.notify('cloud');
  x.notify('sync');
  assert.ok(days.classList.contains('jh-lit'));
  assert.equal(days.querySelector('svg'), lamp);
  assert.equal(lamp.children[0], bowl);
  assert.equal(details.querySelector('span').textContent, '今天的燈已亮');
  assert.equal(details.textContent.match(/今天的燈已亮/g).length, 1);
  brand.fire('click');
  assert.ok(details.hidden);
  delete x.w.state.completed.GEN2;
  x.notify('tab');
  brand.fire('click');
  assert.ok(!days.classList.contains('jh-lit'));
  assert.equal(lamp.children[0], bowl);
  assert.equal(details.textContent, '累積靈修 1 天 · 完成 1 章');
});

test('合併日主次鈕都明示章名，專屬題名、通用章、回顧、等待後一致', async () => {
  const x = world('param', ['NUM20', 'NUM21']);
  await x.mount();
  const buttons = () => x.host.querySelectorAll('button').filter(b => b.dataset.act === 'start');
  const check = (primary, other) => {
    const [a, b] = buttons();
    assert.ok(a.parent.classList.contains('jh-merged'));
    assert.deepEqual([a.className, b.className], ['jh-start', 'jh-other']);
    assert.deepEqual([a.textContent, b.textContent], [primary, other]);
    for (const button of [a, b]) {
      const [label, action] = button.textContent.split(' · ');
      assert.equal(button.getAttribute('aria-label'), action + '，' + label);
    }
  };
  check('民數記 第20章 · 開始今日靈修', '民數記 第21章 · 開始今日靈修');
  x.w.state.completed.NUM20 = today;
  x.notify('complete');
  check('民數記 第21章 · 再讀一章', '民數記 第20章 · 重新閱讀');
  assert.match(x.btn('start').parent.textContent, /今天已完成/);
  x.w.state.completed.NUM21 = today;
  x.notify('complete');
  x.w.failChapter = true;
  buttons()[0].fire('click');
  await tick();
  check('民數記 第20章 · 重新閱讀', '民數記 第21章 · 重新閱讀');
  const single = world();
  await single.mount();
  assert.equal(single.btn('start').textContent, '開始今日靈修');
  assert.ok(!single.btn('start').parent.classList.contains('jh-merged'));
});

test('合併日主鈕的章名、分隔點、動作分開排，讀屏及載入後的分組不變', async () => {
  const x = world('param', ['NUM20', 'NUM21']);
  x.w.state.completed.NUM20 = today;
  await x.mount();
  const btn = x.btn('start');
  const copy = btn.children[0];
  assert.equal(copy.className, 'jh-chapter-action');
  assert.deepEqual(copy.children.map(part => part.textContent), ['民數記 第21章', ' · ', '再讀一章']);
  assert.equal(copy.children[1].className, 'jh-separator');
  const wait = deferred();
  x.w.openChapter = () => wait.promise;
  copy.children[0].fire('click');
  assert.equal(btn.textContent, '正在翻開…');
  wait.resolve('failed');
  await tick();
  assert.equal(btn.children[0], copy);
  assert.equal(btn.getAttribute('aria-label'), '再讀一章，民數記 第21章');
  x.w.state.completed.NUM21 = today;
  x.notify('complete');
  assert.equal(x.btn('start').children[0].children[2].textContent, '重新閱讀');
  assert.equal(x.btn('start').getAttribute('aria-label'), '重新閱讀，民數記 第20章');
});

test('一天兩章：兩章都沒做、或另一章是以前提前讀的，都照樣寫「開始今日靈修」', async () => {
  const x = world('param', ['NUM20', 'NUM21']);
  x.w.state.completed.NUM20 = '2020-01-01';
  await x.mount();
  assert.match(x.btn('start').textContent, /第21章 · 開始今日靈修/);
  assert.doesNotMatch(x.btn('start').parent.textContent, /今天已完成/);
  x.w.state.completed.NUM5 = today;   // 今天只補讀了別天的章
  x.notify('complete');
  assert.match(x.btn('start').textContent, /第21章 · 開始今日靈修/);
  assert.doesNotMatch(x.btn('start').parent.textContent, /今天已完成/);
});
