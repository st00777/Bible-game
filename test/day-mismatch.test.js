// 選了日期、下面內容不是那一天的章時，先把下面收起來（2026-12-25；Claude Duet 兩輪盲測、James 同意的最小修正）。
// 守門重點：只切換顯示——不換章、不重置、不清默想草稿、不碰存檔與計分、不送埋點。
// 用假頁面跑 app.js 裡那兩支函式，不開瀏覽器；樣式規則另外對 bible-game-v2.html 做文字斷言。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const appjs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'bible-game-v2.html'), 'utf8');
const core = require('../core.js');

function slice(from, to) {
  const a = appjs.indexOf(from), b = appjs.indexOf(to, a);
  assert.ok(a > 0 && b > a, `找不到 ${from} ～ ${to}`);
  return appjs.slice(a, b);
}
const src = slice('let _dayBarDate = null;', 'function renderDayInfoBar(ds, d) {');

const SCHEDULE = { '2026-12-22': ['NUM9'], '2026-12-25': ['NUM12'], '2027-01-01': ['NUM20', 'NUM21'], '2027-02-01': ['NOPE1'], '2027-02-02': [] };
const HAS = new Set(['NUM9', 'NUM12', 'NUM20', 'NUM21']);

function setup(loaded) {
  const classes = new Set();
  const page = { classList: { toggle(c, on) { on ? classes.add(c) : classes.delete(c); }, contains: c => classes.has(c) } };
  const note = { textContent: '' };
  const btn = { textContent: ' 補讀 ' };
  const refl = { value: '我寫到一半的默想' };
  const calls = { render: [], track: 0, select: 0, save: 0 };
  const ctx = vm.createContext({
    document: { getElementById: id => ({ 'page-devotion': page, 'day-mismatch-note': note, 'day-info-btn': btn, 'refl-text': refl }[id] || null) },
    selectedChapter: loaded,
    getScheduleChapters: ds => SCHEDULE[ds] || [],
    getChapterInfo: c => (HAS.has(c) ? { chapter: c } : null),
    getChapter: c => (HAS.has(c) ? { chapter: c } : null),
    findScheduleDate: c => Object.keys(SCHEDULE).find(d => SCHEDULE[d].includes(c)) || null,
    chapterFull: c => `〔${c}〕`,
    dayContentMismatch: core.dayContentMismatch,
    renderDayInfoBar: (ds, d) => calls.render.push([ds, d]),
    track: () => { calls.track++; },
    selectChapter: () => { calls.select++; },
    saveState: () => { calls.save++; },
    readerDay() {},   // 新閱讀頁入口（另測）
  });
  vm.runInContext(src, ctx);
  const pick = ds => vm.runInContext(`updateDayInfoBar(${JSON.stringify(ds)}, ${parseInt(ds.split('-')[2], 10)})`, ctx);
  const load = ch => vm.runInContext(`selectedChapter = ${JSON.stringify(ch)}; syncDayMismatch();`, ctx);
  return { pick, load, page, note, refl, calls, hidden: () => classes.has('day-mismatch') };
}

test('選別的日期：下面收起來，說明寫清楚現在是哪一章、怎麼打開、怎麼回去', () => {
  const t = setup('NUM12');
  t.pick('2026-12-25');
  assert.equal(t.hidden(), false, '同一天：不收');
  assert.equal(t.note.textContent, '');
  t.pick('2026-12-22');
  assert.equal(t.hidden(), true);
  assert.match(t.note.textContent, /先收起來了/);
  assert.match(t.note.textContent, /它是〔NUM12〕，不是這一天的/);
  assert.match(t.note.textContent, /按上面的「補讀」，就會打開〔NUM9〕/);
  assert.match(t.note.textContent, /想回到〔NUM12〕，點回日曆上的 12月25日/);
});

test('只切換顯示：不換章、不存檔、不送埋點，默想草稿還在；點回原本那天就放回來', () => {
  const t = setup('NUM12');
  t.pick('2026-12-22');
  t.pick('2027-01-01');
  t.pick('2026-12-25');
  assert.equal(t.hidden(), false);
  assert.equal(t.note.textContent, '');
  assert.equal(t.refl.value, '我寫到一半的默想');
  assert.deepEqual([t.calls.select, t.calls.save, t.calls.track], [0, 0, 0]);
  assert.equal(t.calls.render.length, 3, '日期卡照常重畫');
});

test('照原本流程換章之後（載入的章變了），內容放回來', () => {
  const t = setup('NUM12');
  t.pick('2026-12-22');
  assert.equal(t.hidden(), true);
  t.load('NUM9');
  assert.equal(t.hidden(), false);
  assert.equal(t.note.textContent, '');
});

test('合併日：載入的是當天其中一章不收；兩章都不是才收，說明改成「點上面其中一章」', () => {
  const t = setup('NUM12');
  t.pick('2027-01-01');
  assert.equal(t.hidden(), true);
  assert.match(t.note.textContent, /點上面其中一章，就會打開/);
  assert.doesNotMatch(t.note.textContent, /按上面的「/);
  t.load('NUM21');
  assert.equal(t.hidden(), false);
  t.load('NUM20');
  assert.equal(t.hidden(), false);
});

test('那一天沒有可以讀的章（內容還沒建、休息日），或還沒載入任何章：維持原樣不收', () => {
  const t = setup('NUM12');
  t.pick('2027-02-01');
  assert.equal(t.hidden(), false);
  t.pick('2027-02-02');
  assert.equal(t.hidden(), false);
  const empty = setup(null);
  empty.pick('2026-12-22');
  assert.equal(empty.hidden(), false);
});

test('頁面：說明元素接在日期卡後面；平常不顯示；收起時只隱藏日期卡後面的兄弟元素，不動日期卡與月曆', () => {
  const bar = html.indexOf('id="day-info-bar"'), note = html.indexOf('id="day-mismatch-note"'), verse = html.indexOf('id="verse-card"');
  assert.ok(bar > 0 && note > bar && verse > note, '順序：日期卡 → 說明 → 經文卡');
  assert.match(html, /<div class="day-mismatch-note" id="day-mismatch-note" role="status" aria-live="polite"><\/div>/);
  // 平常：看不到也不佔位置（1px、裁掉），但不是 display:none——讀屏才會在說明出現時唸出來
  assert.match(html, /\.day-mismatch-note\{position:absolute;width:1px;height:1px;[^}]*clip-path:inset\(50%\);[^}]*\}/);
  assert.doesNotMatch(html, /\.day-mismatch-note\{[^}]*display:none/);
  assert.match(html, /#page-devotion\.day-mismatch \.day-mismatch-note\{position:static;[^}]*clip-path:none;[^}]*\}/);
  assert.match(html, /#page-devotion\.day-mismatch #day-info-bar ~ \*:not\(#day-mismatch-note\)\{display:none !important;\}/);
});

test('app.js：selectChapter 換章後會同步一次；同步函式裡沒有換章、存檔、埋點、清草稿', () => {
  assert.match(appjs, /selectedChapter = ch;\n  restoreReflDraft\(\);\n  syncDayMismatch\(\);/);
  const fn = slice('function syncDayMismatch() {', 'function renderDayInfoBar(ds, d) {');
  for (const banned of ['selectChapter(', 'resetSessionState(', 'saveState(', 'track(', 'refl-text', 'localStorage', 'state.', 'innerHTML'])
    assert.ok(!fn.includes(banned), `syncDayMismatch 不該出現 ${banned}`);
});
