'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const app = read('app.js');
const adapter = app.match(/\/\/ ==== HOME ADAPTER START ====[\s\S]*?\/\/ ==== HOME ADAPTER END ====/)[0];
const routine = name => {
  const i = app.indexOf('function ' + name + '(');
  assert.notEqual(i, -1);
  return app.slice(i, app.indexOf('\n}', i) + 2);
};
const storage = app.split('\n').find(line => line.includes("if (e.key === 'bible_state_owner')"));
const today = '2027-01-01';
const tick = () => new Promise(resolve => setImmediate(resolve));

function world(stage = 'param', chapters = ['NUM9']) {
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
  main.append(host, legacy);
  host.hidden = true;
  const document = {
    activeElement: null, body: new El('body'), head: { append(el) { requests.push(el); } },
    createElement: tag => new El(tag),
    getElementById: id => ({ 'main-app': main, 'home-root': w.oldHTML ? null : host, 'login-busy': w.busy })[id],
    querySelector: sel => sel === '.container' ? legacy : sel === '#focus-bar button' ? back : null,
  };
  const store = new Map();
  const w = vm.createContext({
    document, URLSearchParams, location: { search: '?home=new' },
    localStorage: { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) },
    setTimeout(fn, ms) { timers.set(++timer, { fn, ms }); return timer; }, clearTimeout(id) { timers.delete(id); },
    MutationObserver: class { constructor(fn) { this.fn = fn; } observe() { observers.add(this.fn); } disconnect() { observers.delete(this.fn); } },
    SCHEDULE: { [today]: chapters }, BOOKS: ['NUM', 'GEN', 'ACT'].map(key => ({
      key, prefix: key, name: key === 'NUM' ? '民數記' : '合成書卷', entries: chapters.filter(ch => typeof ch === 'number' ? key === 'ACT' : ch.startsWith(key)),
    })), CHAPTER_INDEX: chapters.map(chapter => ({ chapter })),
    todayStr: () => today, currentUser: { uid: 'a' }, owner: 'a', _memOwner: 'a', getStateOwner: () => w.owner, _whoNow: () => w.currentUser?.uid || 'guest',
    state: { setup: true, name: '甲', completed: {}, items: [] }, _authSeq: 1, _driftHeld: false,
    ACHIEVEMENTS: [], unlockedAchievements: {}, selectedChapter: null, _draftOwnerNow: () => w.owner, _reflDraftOwner: 'a',
    isChapterDone: key => !!w.state.completed[w.chapterKey(key)],
    onHomeChanged(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    readerUnmount() {}, reloadForOwner() { calls.push('reload'); }, _loginBusy(v) { w.busy = v; },
    showToast: msg => calls.push(msg), scrollTo: opts => calls.push('scroll' + opts.top),
    openChapter: async (key, after) => { calls.push('open' + key); if (w.failChapter) return 'failed'; after(); return 'opened'; },
    enterFocusMode: key => { calls.push('enter' + key); document.body.classList.add('focus-mode'); },
    exitFocusMode: opts => { calls.push('leave' + opts.noScroll); document.body.classList.remove('focus-mode'); notify('refresh'); },
    openFeedback: () => calls.push('help'), openFontSizePicker: () => calls.push('font'), openBookDetail: key => calls.push('book' + key),
  });
  w.window = w;
  const run = s => vm.runInContext(s, w);
  run(read('core.js'));
  run(adapter.replace("HOME_STAGE = 'off'", "HOME_STAGE = '" + stage + "'"));
  for (const name of ['_homeBack', '_ownerDrifted', '_endLineLogin', '_checkDrift']) run(routine(name));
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
  return { w, run, finish, mount, host, main, legacy, calls, requests, timers, advance, observers, listeners, notify, btn, active, images, store };
}

test('關閉、參數不符、舊頁面無容器，零請求、不改進度、不重開章', async () => {
  for (const stage of ['off', 'param', 'choice', 'old']) {
    const x = world(stage === 'old' ? 'param' : stage);
    if (stage === 'param') x.w.location.search = '?home=old';
    if (stage === 'old') x.w.oldHTML = true;
    if (stage === 'off') x.store.set('jr1:home', '1');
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
  assert.ok(!x.active() && host.hidden && !host.textContent && !store.size);
  assert.deepEqual(w.state, initial);
  assert.deepEqual(x.calls, []);
  w.setHomeChoice(true);
  await x.mount();
  w.localStorage.removeItem = () => { throw Error(); };
  assert.equal(w.setHomeChoice(false), false);
  assert.ok(!x.active());
  w.localStorage.getItem = () => { throw Error(); };
  assert.equal(w.setHomeChoice(true), false);
  assert.equal(w.homeChoice(), false);
});

test('首次登入先遮住，三秒未判定回舊版，判定同人不用等雲端', async () => {
  for (const slow of [true, false]) {
    const x = world(), { w, host } = x;
    w._authSeq = 0;
    w.homeSync(); w.homeSync();
    assert.ok(x.active() && host.hidden);
    assert.equal(x.timers.size, 1);
    assert.equal(x.requests.length, 0);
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
  ]) {
    const before = world();
    patch(before);
    before.w.homeSync();
    assert.equal(before.requests.length, 0);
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
    const x = world(), { w, host } = x;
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
  for (const act of ['calendar', 'history', 'traveler']) btn(act).fire('click');
  assert.deepEqual(x.calls.slice(-3), Array(3).fill('這一頁還在製作中'));
  assert.equal(host.querySelector('nav').children.length, 3);
  for (const act of ['book', 'help', 'size']) btn(act).fire('click');
  assert.deepEqual(x.calls.slice(-3), ['bookNUM', 'help', 'font']);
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
    assert.equal(x.btn('start').textContent, '回顧這一章');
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
  assert.deepEqual(x.calls, ['openNUM20', 'enterNUM20', 'openNUM21', 'enterNUM21']);
  x.w.state.completed.NUM20 = today;
  x.notify('complete');
  assert.deepEqual(start().map(b => b.dataset.key), ['NUM21', 'NUM20']);
  assert.match(start()[1].textContent, /民數記 第20章 · 回顧這一章/);
  assert.doesNotMatch(x.host.textContent, /水與曠野/);
  x.w.state.completed.NUM21 = today;
  x.notify('cloud');
  assert.ok(start().every(b => b.textContent.includes('回顧這一章')));
  assert.match(x.host.textContent, /累積靈修 1 天 · 完成 2 章/);
  assert.ok(x.btn('days').children[1].children[1].classList.contains('jh-lit'));
});

test('凍結的動作只轉呼叫正式入口，同章且未完且同人才能保留選項，數字章不改型', async () => {
  const x = world('param', [10, 'NUM26']), { w } = x;
  await x.mount();
  const actions = x.run('_homeActions(_homeRun)');
  assert.ok(Object.isFrozen(actions));
  assert.deepEqual(Object.keys(actions).sort(), ['leaveChapter', 'openBookIntro', 'openFeedback', 'openFontSize', 'openPage', 'startChapter']);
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
