// 內容一致性自檢測試（issue #2）：
// ① 真實 content.js 必須零「結構錯誤」（待補 warns 允許，那是內容窗的事）
// ② 用小型假資料逐條驗證六項不變量真的抓得到破損
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadContent } = require('../scripts/validate-content.js');

const ROOT = path.join(__dirname, '..');
const contentSrc = fs.readFileSync(path.join(ROOT, 'content.js'), 'utf8');

// 把 validateContent 函式原始碼單獨抽出來（從宣告到 isDevHost 之前）
function validatorSource() {
  const start = contentSrc.indexOf('function validateContent()');
  const end = contentSrc.indexOf('function isDevHost');
  assert.ok(start > 0 && end > start, '找不到 validateContent 函式');
  return contentSrc.slice(start, end);
}

// 用假資料跑驗證器：tables 是要覆蓋的五張表
function runWith(tables) {
  const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
  const base = { SCHEDULE: {}, BIBLE_LINKS: {}, BOOK_INTRO: {}, CHAPTERS: [], BOOKS: [], CHARACTERS: {}, ...tables };
  for (const k of Object.keys(base)) ctx[k] = base[k];
  vm.runInContext(validatorSource(), ctx);
  return vm.runInContext('validateContent()', ctx);
}

const okIntro = { author: 'a', time: 't', place: 'p', theme: 'th', audience: 'au' };
// 完整形狀的假章節（2026-08-31 檢查 8 之後，「健康」章節必須齊 shape 契約全欄位）
const fullChapter = ch => ({
  chapter: ch, verse: 'v', verseRef: 'r', scene: 's', q: 'q',
  reflectionTitle: 't', reflection: 'rf',
  choices: [{ k: 'A', text: 'a' }, { k: 'B', text: 'b' }, { k: 'C', text: 'c' }, { k: 'D', text: 'd' }],
  responses: { A: 'ra', B: 'rb', C: 'rc', D: 'rd' },
  baseItem: { emoji: '📖', name: 'n', slot: 'hand' },
  bonusItem: { default: { emoji: '🌿', name: 'n2', slot: 'bg' }, m: { emoji: '⚔️', name: 'n3', slot: 'bg' } },
});
const healthy = {
  CHAPTERS: [fullChapter(1), fullChapter('GEN1')],
  BOOKS: [
    { key: 'ACT', name: '使徒行傳', entries: [1], totalChapters: 1 },
    { key: 'GEN', name: '創世記', entries: ['GEN1'], totalChapters: 1 }
  ],
  SCHEDULE: { '2026-01-01': [1], '2026-01-02': ['GEN1'] },
  BIBLE_LINKS: { '1': 'https://x/1', 'GEN1': 'https://x/g1' },
  BOOK_INTRO: { ACT: okIntro, GEN: okIntro }
};

test('真實 content.js：零結構錯誤（待補可有）', () => {
  const { validateContent } = loadContent(path.join(ROOT, 'content.js'));
  const { errors, warns } = validateContent();
  assert.equal(errors.length, 0, '結構錯誤：\n' + errors.join('\n'));
  assert.ok(Array.isArray(warns));
});

test('健康假資料：零錯誤零待補', () => {
  const r = runWith(healthy);
  assert.equal(r.errors.length, 0);
  assert.equal(r.warns.length, 0);
});

test('檢查 8：缺 responses.D／choices 三格／slot 不合法 → error', () => {
  const broken = fullChapter('GEN1');
  delete broken.responses.D;
  broken.choices = broken.choices.slice(0, 3);
  broken.baseItem = { emoji: '📖', name: 'n', slot: 'foot' };
  const r = runWith({ ...healthy, CHAPTERS: [fullChapter(1), broken] });
  assert.ok(r.errors.some(m => m.includes('responses 缺 D')));
  assert.ok(r.errors.some(m => m.includes('choices 不是 4 格')));
  assert.ok(r.errors.some(m => m.includes('slot 不合法')));
});

test('同一章出現在兩本書 → error', () => {
  const r = runWith({ ...healthy,
    BOOKS: [...healthy.BOOKS, { key: 'X', name: 'X', entries: [1], totalChapters: 1 }],
    BOOK_INTRO: { ...healthy.BOOK_INTRO, X: okIntro } });
  assert.ok(r.errors.some(m => m.includes('重複出現')));
});

test('CHAPTERS 有章節不屬於任何書卷 → error', () => {
  const r = runWith({ ...healthy,
    CHAPTERS: [...healthy.CHAPTERS, { chapter: 'ORPHAN' }],
    BIBLE_LINKS: { ...healthy.BIBLE_LINKS, ORPHAN: 'u' } });
  assert.ok(r.errors.some(m => m.includes('不屬於任何 BOOKS')));
});

test('SCHEDULE 排了沒內容的章 → error', () => {
  const r = runWith({ ...healthy, SCHEDULE: { ...healthy.SCHEDULE, '2026-01-03': ['GEN2'] } });
  assert.ok(r.errors.some(m => m.includes('SCHEDULE') && m.includes('GEN2')));
});

test('章節經文連結空白 → error', () => {
  const r = runWith({ ...healthy, BIBLE_LINKS: { ...healthy.BIBLE_LINKS, GEN1: '   ' } });
  assert.ok(r.errors.some(m => m.includes('BIBLE_LINKS') && m.includes('GEN1')));
});

test('書卷導讀缺筆／缺欄 → warn（不是 error）', () => {
  const r = runWith({ ...healthy, BOOK_INTRO: { ACT: okIntro, GEN: { ...okIntro, place: '' } } });
  assert.equal(r.errors.length, 0);
  assert.ok(r.warns.some(m => m.includes('導讀缺 1 欄')));
  const r2 = runWith({ ...healthy, BOOK_INTRO: { ACT: okIntro } });
  assert.ok(r2.warns.some(m => m.includes('無此筆')));
});

test('totalChapters 與 entries 數不符 → warn', () => {
  const r = runWith({ ...healthy, BOOKS: [{ ...healthy.BOOKS[0], totalChapters: 28 }, healthy.BOOKS[1]] });
  assert.ok(r.warns.some(m => m.includes('totalChapters=28')));
});

// BOOK_DETAIL_ENABLED 已退役（2026-09-01 D8）——相關檢查與測試移除。

// 人物冊檢查 9)（2026-09-05）
const okChar = { name: '亞當', periods: { beginning: { book: 'GEN', title: 't', desc: 'd', unlock: 'GEN1' } } };
test('人物冊時期 book／unlock 合法 → 無錯', () => {
  const r = runWith({ ...healthy, CHARACTERS: { adam: okChar } });
  assert.ok(!r.errors.some(m => m.startsWith('CHARACTERS')));
});
test('人物冊 unlock 不在任何書卷 entries → error', () => {
  const bad = { name: 'x', periods: { p: { book: 'GEN', title: 't', desc: 'd', unlock: 'GEN99' } } };
  const r = runWith({ ...healthy, CHARACTERS: { x: bad } });
  assert.ok(r.errors.some(m => m.includes('unlock「GEN99」')));
});
test('人物冊 book 不是 BOOKS key → error', () => {
  const bad = { name: 'x', periods: { p: { book: 'ZZZ', title: 't', desc: 'd', unlock: 'GEN1' } } };
  const r = runWith({ ...healthy, CHARACTERS: { x: bad } });
  assert.ok(r.errors.some(m => m.includes('book「ZZZ」')));
});
test('人物冊 desc 含 // 出處 → warn', () => {
  const bad = { name: 'x', periods: { p: { book: 'ROM', title: 't', desc: 'd // 創 1:1', unlock: 'GEN1' } } };
  const r = runWith({ ...healthy, CHARACTERS: { x: bad } });
  assert.ok(r.warns.some(m => m.includes('desc 含「//」')));
});

// 檢查 10（2026-09-11）：章節類型 node／review 的形狀契約
test('檢查 10：type 不合法、節點章缺 node、回顧章 reviewOf 太少或指到不存在的章、選項 ref 查不到', () => {
  const base = { SCHEDULE: {}, BIBLE_LINKS: { A1: 'u', A2: 'u', A3: 'u' }, BOOK_INTRO: { A: okIntro },
    BOOKS: [{ key: 'A', name: 'A', entries: ['A1', 'A2', 'A3'], totalChapters: 3 }] };
  const ok = runWith({ ...base, CHAPTERS: [
    { ...fullChapter('A1'), type: 'node', node: { title: 't', text: 'x' } },
    { ...fullChapter('A2') },
    { ...fullChapter('A3'), type: 'review', reviewOf: ['A1', 'A2'], choices: [{ k: 'A', text: 'a', ref: 'A1' }, { k: 'B', text: 'b', ref: 'A2' }, { k: 'C', text: 'c' }, { k: 'D', text: 'd' }] },
  ] });
  assert.equal(ok.errors.length, 0, ok.errors.join("；"));
  const bad = runWith({ ...base, CHAPTERS: [
    { ...fullChapter('A1'), type: 'bonus' },
    { ...fullChapter('A2'), type: 'node', node: { title: 't' } },
    { ...fullChapter('A3'), type: 'review', reviewOf: ['A1', 'ZZ'], choices: [{ k: 'A', text: 'a', ref: 'NOPE' }, { k: 'B', text: 'b' }, { k: 'C', text: 'c' }, { k: 'D', text: 'd' }] },
  ] });
  assert.ok(bad.errors.some(m => m.includes('A1 type「bonus」')));
  assert.ok(bad.errors.some(m => m.includes('A2 節點章缺 node')));
  assert.ok(bad.errors.some(m => m.includes('A3 reviewOf 的 ZZ')));
  assert.ok(bad.errors.some(m => m.includes('A3 選項 A 的 ref「NOPE」')));
});

// ── 檢查 11：經文互動（2026-10-11 試驗）────────────────────
const orderInteract = () => ({ kind: 'order', prompt: 'p', hint: 'h', doneText: 'd', skipText: 's',
  items: [{ id: 'a', text: 'A', ref: '1:2' }, { id: 'b', text: 'B', ref: '1:5-7' }, { id: 'c', text: 'C', ref: '1:9' }, { id: 'd', text: 'D', ref: '1:12' }] });
const matchInteract = () => ({ kind: 'match', prompt: 'p', hint: 'h', doneText: 'd', skipText: 's',
  pairs: [{ l: 'L1', r: 'R1', ref: '1:1' }, { l: 'L2', r: 'R2', ref: '1:3' }] });
// 互動章可省略 q／choices／responses
const interactChapter = (ch, interact) => { const c = fullChapter(ch); delete c.q; delete c.choices; delete c.responses; c.interact = interact; return c; };

test('檢查 11：配對題出處可分左右寫「1:2／1:15」；有一邊不在本章、或寫三段就擋', () => {
  const run = ref => { const it = matchInteract(); it.pairs[0].ref = ref; return runWith({ ...healthy, CHAPTERS: [interactChapter(1, it), fullChapter('GEN1')] }).errors.filter(m => m.includes('要是本章節數')); };
  assert.equal(run('1:2／1:15').length, 0);
  for (const bad of ['1:2／2:15', '1:2／', '1:2／1:3／1:4']) assert.equal(run(bad).length, 1, bad);
});

test('檢查 11：排序／配對互動章省略四格 → 零錯誤；有寫四格照常驗', () => {
  const r = runWith({ ...healthy, CHAPTERS: [interactChapter(1, orderInteract()), { ...fullChapter('GEN1'), interact: matchInteract() }] });
  assert.equal(r.errors.length, 0, r.errors.join('\n'));
  const keep = { ...fullChapter('GEN1'), interact: matchInteract() };
  keep.choices = keep.choices.slice(0, 3);
  const r2 = runWith({ ...healthy, CHAPTERS: [fullChapter(1), keep] });
  assert.ok(r2.errors.some(m => m.includes('choices 不是 4 格')));
});

test('檢查 11：kind 不合法／幕數不在 4-6／id 重複／ref 不是本章／缺 skipText／與回顧章並存 → error', () => {
  const bad = orderInteract(); bad.kind = 'quiz';
  assert.ok(runWith({ ...healthy, CHAPTERS: [interactChapter(1, bad), fullChapter('GEN1')] }).errors.some(m => m.includes('kind「quiz」不合法')));
  const few = orderInteract(); few.items = few.items.slice(0, 3);
  assert.ok(runWith({ ...healthy, CHAPTERS: [interactChapter(1, few), fullChapter('GEN1')] }).errors.some(m => m.includes('排序要 4-6 幕')));
  const dup = orderInteract(); dup.items[1].id = 'a';
  assert.ok(runWith({ ...healthy, CHAPTERS: [interactChapter(1, dup), fullChapter('GEN1')] }).errors.some(m => m.includes('id 缺或重複')));
  const ref = orderInteract(); ref.items[2].ref = '2:9';
  assert.ok(runWith({ ...healthy, CHAPTERS: [interactChapter(1, ref), fullChapter('GEN1')] }).errors.some(m => m.includes('要是本章節數')));
  const noSkip = orderInteract(); noSkip.skipText = ' ';
  assert.ok(runWith({ ...healthy, CHAPTERS: [interactChapter(1, noSkip), fullChapter('GEN1')] }).errors.some(m => m.includes('缺 skipText')));
  const rev = { ...fullChapter('GEN1'), type: 'review', reviewOf: ['GEN1', 1], interact: matchInteract() };
  assert.ok(runWith({ ...healthy, CHAPTERS: [fullChapter(1), rev] }).errors.some(m => m.includes('不能與回顧章')));
  const dupL = matchInteract(); dupL.pairs[1].l = 'L1';
  assert.ok(runWith({ ...healthy, CHAPTERS: [fullChapter(1), interactChapter('GEN1', dupL)] }).errors.some(m => m.includes('左欄文字缺或重複')));
  const one = matchInteract(); one.pairs = one.pairs.slice(0, 1);
  assert.ok(runWith({ ...healthy, CHAPTERS: [fullChapter(1), interactChapter('GEN1', one)] }).errors.some(m => m.includes('配對要 2-4 組')));
});
