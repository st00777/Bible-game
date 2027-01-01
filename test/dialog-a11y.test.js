// 介面卡 B 4.4。用真實視窗清單與 app.js 的開關、層級、捲動、鍵盤程式。
// 此處只模擬 DOM，原生 Tab 順序和動畫另在 Chrome 驗。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require.resolve('../bible-game-v2.html'), 'utf8');
const app = fs.readFileSync(require.resolve('../app.js'), 'utf8');
const tags = [...html.matchAll(/<div class="(?:overlay(?: center)?|month-picker-overlay)" id="([^"]+)"[^>]*>/g)];
const ids = tags.map(m => m[1]);
const helpers = app.slice(app.indexOf('let _scrollLockY = null;'), app.indexOf('// B1（2026-08-30）：說明頁曝光'));
const achievement = app.slice(app.indexOf('function renderAchievementCard('), app.indexOf('function showNextAchievement('));
const moreMenu = app.slice(app.indexOf('function closeMoreMenu('), app.indexOf("document.addEventListener('click', () => {", app.indexOf('function closeMoreMenu(')));

function world() {
  const events = {}, warnings = [], els = {}, main = node('main'), opener = node('opener', main);
  const doc = {
    activeElement: opener, body: node('body'),
    getElementById: id => els[id] || null,
    addEventListener(type, fn) { events[type] = fn; },
    querySelectorAll: selector => ids.map(id => els[id]).filter(el =>
      el.id === 'month-picker-overlay' ? selector.includes('#month-picker-overlay') : selector.includes('.overlay')),
    querySelector: selector => selector === '.container' ? main : ids.map(id => els[id]).find(el =>
      el.classList.contains('show') && selector.includes(el.id === 'month-picker-overlay' ? '.month-picker-overlay.show' : '.overlay.show')),
  };
  function node(id, parent) {
    const classes = new Set();
    return els[id] = {
      id, parent, style: {}, children: [], isConnected: true, tabIndex: parent ? 0 : -1, z: 100,
      classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c) },
      focus(options) {
        this.focusOptions = options;
        if (!this.inert && !parent?.inert) doc.activeElement = this;
      },
      contains(x) { return x === this || x?.parent === this; },
      querySelectorAll() { return this.children; }, querySelector() { return {}; },
      hasAttribute: () => false, getClientRects() { return this.hidden ? [] : [{}]; },
      matches() { return this.disabled; }, closest() { return this.inert ? this : null; },
    };
  }
  ids.forEach(id => node(id));
  els['month-picker-overlay'].z = 300;
  node('ach-unlock-content');
  const w = {
    document: doc, setTimeout, window: { scrollY: 153, scrollTo({top}) { this.scrollY = top; } },
    console: { warn: (...args) => warnings.push(args) },
    getComputedStyle: el => ({ zIndex: String(el.z), visibility: 'visible' }),
  };
  vm.runInNewContext(helpers + '\n' + achievement + '\n' + moreMenu, w);
  return { ...w, els, events, node, main, opener, warnings, active: () => doc.activeElement,
    locked: () => doc.body.classList.contains('scroll-locked') };
}

test('B2 標記：19 個一般視窗與月份選擇器都有名稱，不把 inert 寫死', () => {
  assert.equal(tags.length, 20);
  assert.equal(new Set(ids).size, 20);
  assert.ok(ids.includes('month-picker-overlay'));
  for (const [tag] of tags) {
    assert.match(tag, / role="dialog"/);
    assert.match(tag, / aria-modal="true"/);
    assert.match(tag, / aria-label="[^"]+"/);
    assert.match(tag, / tabindex="-1"/);
    assert.doesNotMatch(tag, /\sinert\b/);
  }
});

test('B2 開關：開機全關、逐個移焦、重開不搶焦點、關閉回原處', () => {
  const x = world();
  assert.ok(ids.every(id => x.els[id].inert));
  for (const id of ids) {
    const d = x.els[id];
    x.openOverlay(id);
    assert.equal(x.active(), d, id);
    assert.equal(d.focusOptions.focusVisible, false);
    assert.equal(d.focusOptions.preventScroll, true);
    assert.ok(x.main.inert && x.locked());
    assert.ok(ids.every(k => x.els[k].inert === (k !== id)));
    const child = x.node('button', d);
    child.focus(); x.openOverlay(id);
    assert.equal(x.active(), child);
    x.closeOverlay(id);
    assert.equal(x.active(), x.opener);
    assert.ok(d.inert && !x.main.inert && !x.locked());
  }
});

test('B2 疊層：衣櫃看 z-index，同層成就按文件順序，保留首次捲動鎖', () => {
  const x = world(), reward = x.els['reward-overlay'], ward = x.els['ward-overlay'], ach = x.els['ach-unlock-overlay'];
  x.openOverlay(reward.id);
  const button = x.node('try-on', reward);
  button.focus(); x.window.scrollY = 0;
  ward.z = 101; ward.classList.add('stack-top'); x.openOverlay(ward.id);
  assert.equal(x.active(), ward); assert.ok(reward.inert);
  x.closeOverlay(ward.id);
  assert.equal(x.active(), button); assert.ok(!reward.inert && x.locked());
  x.renderAchievementCard({ tier: 'bronze' }, false);
  assert.ok(ach.classList.contains('show') && ach.inert);
  assert.equal(x.active(), button);
  x.closeOverlay(reward.id);
  assert.equal(x.active(), ach); assert.ok(x.locked());
  x.closeOverlay(ach.id);
  assert.equal(x.active(), x.opener); assert.equal(x.window.scrollY, 153);
  assert.ok(!x.locked());
  x.renderAchievementCard([{ tier: 'bronze', name: '甲', verse: '經文一', verseRef: '出處一' }, { tier: 'silver', name: '乙', verse: '經文二', verseRef: '出處二' }], false);
  for (const t of ['得到 2 個成就', '甲', '經文一', '出處一', '乙', '經文二', '出處二']) assert.ok(x.els['ach-unlock-content'].innerHTML.includes(t), t);
  x.renderAchievementCard({ tier: 'gold' }, true);
  assert.equal(x.active(), ach);
});

test('B2 焦點退路：開啟者被移除時回下層，再回主區', () => {
  const x = world(), diary = x.els['diary-overlay'];
  x.openOverlay(diary.id);
  const card = x.node('card', diary);
  card.focus(); x.openOverlay('diary-detail-overlay'); card.isConnected = false;
  x.closeOverlay('diary-detail-overlay');
  assert.equal(x.active(), diary);
  x.opener.isConnected = false;
  x.closeOverlay(diary.id);
  assert.equal(x.active(), x.main);
});

test('B2 鍵盤：雙向循環，跳過隱藏和停用，無按鈕時留在容器，不攔 Esc', () => {
  const x = world(), d = x.els['feedback-overlay'];
  const [a, b, c] = d.children = ['first', 'second', 'last'].map(id => x.node(id, d));
  x.openOverlay(d.id);
  const key = (shiftKey, key = 'Tab') => {
    let handled = false;
    x.events.keydown({ key, shiftKey, preventDefault() { handled = true; } });
    return handled;
  };
  assert.ok(key(true)); assert.equal(x.active(), c);
  assert.ok(key(false)); assert.equal(x.active(), a);
  assert.equal(key(false), false);
  a.hidden = c.disabled = true;
  b.focus(); assert.ok(key(false)); assert.equal(x.active(), b);
  b.disabled = true;
  assert.ok(key(true)); assert.equal(x.active(), d);
  assert.equal(key(false, 'Escape'), false);
  assert.ok(x.locked());
});

test('B2 登入擋板：不解除 inert，擋板收起後重建只有最上層可操作', () => {
  const x = world();
  x.openOverlay('feedback-overlay');
  x.node('login-busy').focus();
  for (const id of ids) x.els[id].inert = true;
  x.openOverlay('feedback-login-prompt');
  assert.ok(ids.every(id => x.els[id].inert) && x.main.inert);
  assert.equal(x.active(), x.els['login-busy']);
  delete x.els['login-busy'];
  for (const id of ids) x.els[id].inert = false;
  x._syncDialogs();
  assert.equal(x.active(), x.els['feedback-login-prompt']);
  assert.ok(ids.every(id => x.els[id].inert === (id !== 'feedback-login-prompt')));
});

test('B2 容錯：移入與返回都拋例外，視窗仍可關閉、解鎖與復位', () => {
  const x = world(), d = x.els['month-picker-overlay'];
  d.focus = x.opener.focus = () => { throw Error('focus failed'); };
  x.openOverlay(d.id);
  assert.ok(d.classList.contains('show') && x.locked());
  x.window.scrollY = 0; x.closeOverlay(d.id);
  assert.ok(!d.classList.contains('show') && !x.locked() && !x.main.inert);
  assert.equal(x.window.scrollY, 153);
  assert.equal(x.warnings.length, 2);
});

test('B2 點擊：日記卡沒有自動取得焦點，關詳情仍回到那張卡', () => {
  const x = world(), diary = x.els['diary-overlay'];
  x.openOverlay(diary.id);
  const card = x.node('card', diary);
  card.tabIndex = -1;
  const click = { eventPhase: 1, target: { closest: () => card } };
  x.events.click(click);
  x.openOverlay('diary-detail-overlay');
  click.eventPhase = 0;
  x.closeOverlay('diary-detail-overlay');
  assert.equal(x.active(), card);
  assert.equal(card.focusOptions.focusVisible, undefined);
  assert.equal(card.tabIndex, -1);
});

// ── 以下 CC 複審補（2026-12-29）──
test('B2 外框：20 個視窗容器與主區被移焦點時都不畫框（規則只點名容器）', () => {
  const rule = html.match(/\n([^\n{}]*)\{outline:none;\}/)?.[1].split(',');
  assert.deepEqual(rule, ['.overlay:focus', '.month-picker-overlay:focus', '.container:focus']);
});

test('B2 更多選單：從「⋯」開的視窗，關閉後回到「⋯」按鈕，不是整個主區', () => {
  const x = world(), more = x.node('more-menu-btn', x.main), item = x.node('menu-item', x.node('more-menu'));
  item.closest = s => s === '#more-menu' ? x.els['more-menu'] : s.includes('button') ? item : null;
  const click = { eventPhase: 1, target: item };
  x.events.click(click); x.openOverlay('fontsize-overlay'); click.eventPhase = 0;   // 手指點
  x.closeOverlay('fontsize-overlay');
  assert.equal(x.active(), more);
  item.focus(); x.openOverlay('diary-overlay');                                      // 鍵盤：焦點在選單項目上
  x.closeOverlay('diary-overlay');
  assert.equal(x.active(), more);
  x.document.activeElement = x.document.body;                                        // iPhone：按鈕不取得焦點
  x.closeMoreMenu();                                                                 // 選單收起就還給「⋯」
  assert.equal(x.active(), more);
  x.openOverlay('profile-overlay'); x.closeOverlay('profile-overlay');               // 等資料載入才開的個人資料
  assert.equal(x.active(), more);
  x.openOverlay('tut-overlay'); x.main.inert = false; x.closeMoreMenu();             // 視窗已經開了：不搶焦點（舊瀏覽器沒有 inert 擋著也一樣）
  assert.equal(x.active(), x.els['tut-overlay']);
  x.closeOverlay('tut-overlay'); more.focus = () => { throw Error('focus failed'); };
  assert.doesNotThrow(() => x.closeMoreMenu());
});

test('B2 退路：開啟者停用或藏起來時退回主區；擋板在時不攔 Tab', () => {
  const x = world();
  x.openOverlay('tut-overlay'); x.opener.disabled = true; x.closeOverlay('tut-overlay');
  assert.equal(x.active(), x.main);
  x.opener.disabled = false; x.opener.focus();
  x.openOverlay('tut-overlay'); x.opener.focus = () => {}; x.closeOverlay('tut-overlay');   // 藏起來的元素移焦無效
  assert.equal(x.active(), x.main);
  x.openOverlay('tut-overlay'); x.node('login-busy').focus();
  let stopped = false;   // 不能在裡面直接 assert：會被 keydown 的 catch 吞掉
  x.events.keydown({ key: 'Tab', preventDefault() { stopped = true; } });
  assert.equal(stopped, false); assert.equal(x.active(), x.els['login-busy']);
});

test('還沒進主畫面：歡迎頁、建角色頁開求助，底下不可操作；關掉後焦點回求助鈕', () => {
  for (const id of ['welcome-screen', 'setup-screen']) {
    const x = world(), page = x.node(id), help = x.node('help', page); page.style.display = 'flex'; help.focus();
    x.openOverlay('feedback-overlay'); assert.equal(page.inert, true); assert.equal(x.main.inert, true); x.closeOverlay('feedback-overlay'); assert.equal(page.inert, false); assert.equal(x.active(), help, id);
  }
});
