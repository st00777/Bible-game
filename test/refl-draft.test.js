// 寫到一半的默想：切日期、打開別天的章、重新打開同一章，都要還在（2026-12-27；James 手機驗收未過的那一項）。
// 用假頁面跑 app.js 裡真正的保留／放回／重置函式，不開瀏覽器。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const core = require('../core.js');
const appjs = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const slice = (from, to) => { const a = appjs.indexOf(from), b = appjs.indexOf(to, a); assert.ok(a > 0 && b > a, `找不到 ${from} ～ ${to}`); return appjs.slice(a, b); };
const src = slice('const _reflDrafts = new Map();', '// v2.12 hotfix 策略 A');   // 草稿函式＋resetSessionState＋selectChapter 開頭

function setup(owner = 'guest') {
  const els = {};
  const el = id => (els[id] ||= { value: '', innerHTML: '', style: {}, hidden: false, classList: { remove() {}, add() {}, toggle() {} } });
  const ctx = vm.createContext({
    document: { getElementById: el, body: { classList: { contains: () => false } } }, owner, done: new Set(), selectedChapter: null, currentUser: null,
    pendingChoice: null, choiceConfirmed: false, reflSubmitted: false, lastReflId: null, lastReflKey: null, lastAiResponse: '', lastAiIsFallback: false,
    sessionChoice: null, sessionHasRead: false, sessionMood: null, _reflEditStart: null, interactState: null, sessionInteract: null, _reflVersions: new Map(), _reflSentText: null, _claimEls: [],
    chapterKey: core.chapterKey, getChapter: c => (c === 'NOPE' ? null : { chapter: /^\d+$/.test(c) ? Number(c) : c }),
  });
  vm.runInContext('function getStateOwner(){return owner} function isChapterDone(c){return c!=null&&done.has(chapterKey(c))}', ctx);
  vm.runInContext(src + '\n  ch = data.chapter; selectedChapter = ch; restoreReflDraft(); }', ctx);
  const run = code => vm.runInContext(code, ctx);
  return { ctx, run, open: ch => run(`selectChapter(${JSON.stringify(ch)})`), get text() { return el('refl-text').value; }, set text(v) { el('refl-text').value = v; } };
}

test('打開別天的章再回來、或重新打開同一章：默想還在，兩章各自一份', () => {
  const t = setup();
  t.open('NUM14'); t.text = '今天的\n第二行 ';
  t.open('NUM14'); assert.equal(t.text, '今天的\n第二行 ', '重新打開同一章，一字不差');
  t.open('NUM13'); assert.equal(t.text, '', '別章不會看到'); t.text = '昨天的';
  t.open('NUM14'); assert.equal(t.text, '今天的\n第二行 ');
  t.open('NUM13'); assert.equal(t.text, '昨天的');
});
test('使徒行傳的數字章代碼和字串當成同一章', () => {
  const t = setup(); t.open(10); t.text = '甲'; t.open('NUM1'); t.open('10'); assert.equal(t.text, '甲');
});
test('自己清空、或那一章已完成：不再放回舊草稿', () => {
  const t = setup();
  t.open('NUM14'); t.text = '甲'; t.open('NUM13'); t.open('NUM14'); t.text = '  '; t.open('NUM13'); t.open('NUM14'); assert.equal(t.text, '');
  t.text = '乙'; t.ctx.done.add('NUM14'); t.open('NUM13'); t.ctx.done.delete('NUM14'); t.open('NUM14'); assert.equal(t.text, '');
});
test('換帳號、登出：上一個人的草稿整份丟掉，換回來也沒有', () => {
  const t = setup('uidA');
  t.open('NUM13'); t.text = 'A 的昨天'; t.open('NUM14'); t.text = 'A 的今天';
  t.ctx.owner = 'uidB'; t.open('NUM14'); assert.equal(t.text, ''); t.open('NUM13'); assert.equal(t.text, '');
  t.ctx.owner = 'uidA'; t.open('NUM14'); assert.equal(t.text, ''); t.open('NUM13'); assert.equal(t.text, '');
});
test('舊手機的 legacy 開站後改名 guest：同一個人，草稿不丟', () => {
  const t = setup('legacy'); t.open('NUM14'); t.text = '甲'; t.ctx.owner = 'guest'; t.open('NUM13'); t.open('NUM14'); assert.equal(t.text, '甲');
});
test('打不開的章：什麼都不動，正在寫的還在', () => {
  const t = setup(); t.open('NUM14'); t.text = '甲'; t.open('NOPE'); assert.equal(t.text, '甲');
});
test('重置進度：草稿不留；草稿函式不寫手機、不寫雲端、不送埋點', () => {
  const t = setup(); t.open('NUM14'); t.text = '甲'; t.run('_reflDraftOwner = null'); t.open('NUM1'); t.open('NUM14'); assert.equal(t.text, '');
  // 第一章那一卷可能還沒載到：先收起舊章、作廢等待中的完成，再走 openChapter（2026-12-27 A2）
  const reset = slice('async function doReset(type) {', '// ══ OVERLAY HELPERS');
  assert.match(reset, /_reflDraftOwner = null;[^\n]*\n    _chapterSession\+\+; _finalizing = null;[^\n]*\n    [^\n]*classList\.add\('chapter-empty'\);[^\n]*\n    const first = allChapterInfo\(\)\[0\];\n    if \(first\) openChapter\(first\.chapter\);/);
  assert.doesNotMatch(reset, /\bCHAPTERS\b|selectChapter\(/);
  const fn = slice('const _reflDrafts = new Map();', 'let _chapterSession = 0;');
  for (const banned of ['localStorage', 'saveState', 'track(', 'db.', 'fetch(', 'console.']) assert.ok(!fn.includes(banned), banned);
});
