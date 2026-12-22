// 寫死在程式檔裡的經文（成就卡、初始裝備、稱號、曠野呼聲謝辭、終點儀式）：登記與掃描。2026-12-22
//
// 為什麼要有這支：verify-scripture.js 原本只看 content.js，app.js 的 26 句成就經文從來沒人驗，
// 有 10 句和新標點和合本文字不同。這裡補三道：
//   1. collect()     把已登記的經文從程式檔抽出來，交給 verify-scripture.js --hardcoded 逐節判定（--all 也會跑）
//   2. scanQuotes()  離線掃玩家看得到的程式檔：凡是長一點的「…」或帶出處的字，沒登記也沒列為「不是經文」就擋（npm test）
//      scanCorpus()  連沒加引號、沒寫出處的也抓：和 CUNP1 快取比對，連續 10 個字相同就報（--hardcoded／--all）
//   3. scripture-hardcoded.json  記每一句「驗過的字」的指紋；字一改、指紋對不上，npm test 就擋，要重跑驗證才能更新
//
// 新增一句寫死的經文：放進下面任一已登記的表（或在 collect() 加新來源）→
//   npm run verify:scripture -- --hardcoded --write-hardcoded
// 新增一句「長得像但不是經文」的引號字：在 NOT_SCRIPTURE 加一行並寫原因。

'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const S = require('./scripture-strict');

const RECORD = path.join(__dirname, 'scripture-hardcoded.json');

// 玩家（或 AI、管理者）會讀到字串的程式檔。加新檔要登記；不存在的略過（測試用的假 repo）。
const FILES = ['app.js', 'core.js', 'bible-game-v2.html', 'index.html', 'shared/feedback-schema.js',
  'functions/index.js', 'admin/index.html', 'admin/list.html', 'admin/detail.html', 'admin/common.js'];

// 只引半句的原因（等同章節的 excerptOk）。沒列在這裡的半句一律擋。鍵＝collect() 的 key。
const EXCERPT_OK = {
  'ACHIEVEMENT:first_reflection': '整節；前一節以逗號接續，但本節主詞（這人）與述語完整',
  'STARTER:m.屬靈的寶劍': '片語引用，字與原文相同；整節開頭是「並戴上救恩的頭盔」，與這件裝備無關',
  'TITLE:客旅': '稱號短句（2026-08-29 上線），字與原文相同',
  'TITLE:同行者': '稱號短句（2026-08-29 上線），字與原文相同',
  'TITLE:門徒': '稱號短句（2026-08-29 上線），字與原文相同',
  'TITLE:見證人': '稱號短句（2026-08-29 上線），字與原文相同',
  'TITLE:使者': '稱號短句（2026-08-29 上線），字與原文相同',
  'TITLE:守望者': '稱號短句（2026-08-29 上線），字與原文相同',
  'TITLE:牧者': '稱號短句（2026-08-29 上線），字與原文相同',
  'TITLE:走遍全書的人': '稱號短句（2026-08-29 上線），字與原文相同',
};

// 引號裡的字夠長、但不是經文。值＝原因。
const NOT_SCRIPTURE = {
  '這章比較難的地方': '介面說明文字',
  '明天大概什麼時候': '介面說明文字',
};

// ---------- 抽出已登記的經文 ----------
function readIf(root, f) { const p = path.join(root, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; }

// 從 app.js 切出一個頂層陣列常數來執行（裡面的 check 閉包只是定義、不會被呼叫）
function sliceArray(src, name) {
  const a = src.indexOf(`const ${name} = [`);
  const b = a < 0 ? -1 : src.indexOf('\n];', a);
  if (b < 0) throw new Error(`app.js 找不到 ${name}：搬家或改名了就要同步改 scripts/scripture-hardcoded.js`);
  return vm.runInNewContext(`(${src.slice(src.indexOf('[', a), b + 2)})`);
}
const cleanRef = r => String(r || '').replace(/^[—\s]+/, '');

// 回傳 [{ key, file, quote, ref }]
function collect(root) {
  const out = [];
  const app = readIf(root, 'app.js');
  for (const a of sliceArray(app, 'ACHIEVEMENTS')) out.push({ key: `ACHIEVEMENT:${a.key}`, file: 'app.js', quote: a.verse, ref: cleanRef(a.verseRef) });
  sliceArray(app, 'FEEDBACK_VERSES').forEach((v, i) => out.push({ key: `FEEDBACK:${i + 1}`, file: 'app.js', quote: v.t, ref: cleanRef(v.r) }));
  const corePath = path.join(root, 'core.js');
  delete require.cache[require.resolve(corePath)];
  const core = require(corePath);
  for (const t of core.TITLE_LADDER) out.push({ key: `TITLE:${t.name}`, file: 'core.js', quote: t.desc, ref: cleanRef(t.ref) });
  for (const [g, list] of Object.entries(core.STARTER_ITEMS)) for (const i of list) out.push({ key: `STARTER:${g}.${i.name}`, file: 'core.js', quote: i.desc, ref: cleanRef(i.ref) });
  // HTML：「…」後面（隔標籤）接「—— 書卷 章:節」
  const html = readIf(root, 'bible-game-v2.html') || '';
  for (const m of html.matchAll(/「([^「」]+)」(?:\s*<[^>]+>)*\s*——\s*([^<\n]+?)\s*</g)) {
    if (S.parseRef(m[2])) out.push({ key: `HTML:${cleanRef(m[2])}`, file: 'bible-game-v2.html', quote: `「${m[1]}」`, ref: cleanRef(m[2]) });
  }
  return out;
}

// ---------- 判定 ----------
// 回傳 [{ key, field:'hard', quote, ref, verdict, detail, cls }]；cls：pass／note（已記原因的半句）／block
function check(entries, pages) {
  return entries.map(e => {
    const claim = S.parseRef(e.ref);
    let r;
    if (!claim) r = { verdict: 'ERR_REF', detail: `出處無法解析：${e.ref || '（沒寫）'}` };
    else r = S.judge(pages, claim.code, claim.segs[0].ch, e.quote || '', claim, { exactRange: true });
    const row = { key: e.key, field: 'hard', quote: e.quote, ref: e.ref, verdict: r.verdict, detail: r.detail };
    // 比章節嚴：整節半句、尾端標點不同也要有原因，沒寫就擋（這批句數少、改得動）
    const pass = /^PASS/.test(r.verdict);
    const excusable = /^WARN_(CLAUSE|VERSE_FRAGMENT)$/.test(r.verdict) && !/尾端標點/.test(r.detail) && EXCERPT_OK[e.key];   // 原因只管半句，不管標點
    row.cls = pass ? 'pass' : excusable ? 'note' : 'block';
    if (excusable) row.detail += `〔原因：${EXCERPT_OK[e.key]}〕`;
    return row;
  });
}
function jobs(entries) {
  return entries.flatMap(e => { const c = S.parseRef(e.ref); return c ? [...new Set(c.segs.map(g => g.ch))].map(ch => ({ code: c.code, ch })) : []; });
}

// ---------- 指紋紀錄 ----------
const fp = e => S.fingerprint({ quote: e.quote });
const toRecord = entries => Object.fromEntries(entries.map(e => [e.key, { ref: e.ref, fp: fp(e) }]).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
// 現在的字 vs 上次驗過的字；回傳問題清單（空＝一致）
function diffRecord(entries, record) {
  const out = []; const now = toRecord(entries); const rec = record || {};
  for (const [k, v] of Object.entries(now)) {
    if (!rec[k]) out.push(`${k}：新的經文，還沒驗過`);
    else if (rec[k].fp !== v.fp || rec[k].ref !== v.ref) out.push(`${k}：文字或出處改過，還沒重新驗證`);
  }
  for (const k of Object.keys(rec)) if (!now[k]) out.push(`${k}：紀錄裡有、程式裡找不到了`);
  return out;
}

// ---------- 掃描沒登記的 ----------
// 去掉註解，保留行號。只求不把註解裡的舊字當成玩家看得到的字；字串裡的 // 前面若是冒號（網址）不算註解。
function stripComments(src, file) {
  const blank = m => m.replace(/[^\n]/g, ' ');
  let s = src.replace(/<!--[\s\S]*?-->/g, blank).replace(/\/\*[\s\S]*?\*\//g, blank);
  if (/\.js$/.test(file)) s = s.replace(/(^|[^:'"`\\])\/\/[^\n]*/g, (m, p) => p + blank(m.slice(p.length)));
  return s;
}
// 把相加的字串接起來（'…' +\n '…'）：拿掉中間的引號與加號、保留換行，行號不變
const joinStrings = s => s.replace(/(['"`])\s*\+\s*(['"`])/g, m => '\n'.repeat((m.match(/\n/g) || []).length));
const prepare = (raw, file) => joinStrings(stripComments(raw, file));
const lineAt = (s, i) => s.slice(0, i).split('\n').length;
const cjk = t => (String(t).match(/[\u4e00-\u9fff]/g) || []).length;
const BOOK_NAMES = Object.keys(S.NAME2CODE).filter(n => /[\u4e00-\u9fff]/.test(n)).sort((a, b) => b.length - a.length).join('|');
const REF_RE = new RegExp(`(?:${BOOK_NAMES}|(?<![A-Za-z0-9])(?:${S.CODES.join('|')}))\\s*\\d{1,3}\\s*[:：]\\s*\\d{1,3}(?:\\s*[-–]\\s*\\d{1,3})?`, 'g');
const MIN_QUOTE = 8;   // 引號裡 8 個漢字以上才查；更短的多半是按鈕名稱
const refId = r => { const c = S.parseRef(r); return c ? JSON.stringify([c.code, c.segs]) : S.W(r); };   // 「詩 119:105」＝「詩篇 119:105」

// 回傳 [{ file, line, text, why }]
function scanQuotes(root, entries, opts = {}) {
  const refsOf = new Map();   // 已登記的經文 → 它可以配的出處
  for (const e of entries) { const k = S.W(e.quote); if (!refsOf.has(k)) refsOf.set(k, new Set()); refsOf.get(k).add(refId(e.ref)); }
  const refs = new Set(entries.map(e => refId(e.ref)));
  const allow = opts.notScripture || NOT_SCRIPTURE;
  const out = [];
  for (const file of opts.files || FILES) {
    const raw = readIf(root, file); if (raw == null) continue;
    const src = prepare(raw, file), lines = src.split('\n');
    const found = [];   // 引號可能跨行（HTML），所以對整份檔案找
    for (const m of src.matchAll(/「([^「」]{1,400})」/g)) {
      const line = lineAt(src, m.index), text = m[1].replace(/<[^>]+>/g, '');
      if (/class="log-item"/.test(lines[line - 1])) continue;   // 更新公告常引用按鈕與提示文字：不查引號長度，出處與字句比對照查
      if (refsOf.has(S.W(text))) { found.push({ at: m.index, end: m.index + m[0].length, line, text }); continue; }
      if (cjk(text) < MIN_QUOTE || allow[text] || /\$\{/.test(text)) continue;   // 帶變數的樣板不是固定的字
      out.push({ file, line, text, why: '長引號字沒有登記' });
    }
    for (const m of src.matchAll(REF_RE)) {
      const line = lineAt(src, m.index);
      if (!refs.has(refId(m[0]))) { out.push({ file, line, text: m[0], why: '有經文出處但沒有登記' }); continue; }
      // 出處緊跟在一句已登記經文後面（中間只隔標籤、欄名），兩者必須是同一筆
      const q = found.filter(f => f.end <= m.index && m.index - f.end < 200).pop();
      if (q && !refsOf.get(S.W(q.text)).has(refId(m[0]))) out.push({ file, line, text: `${q.text}—— ${m[0]}`, why: '經文和出處配錯' });
    }
  }
  return out.sort((x, y) => (x.file === y.file ? x.line - y.line : 0));
}

// 和 CUNP1 快取比對：程式檔裡連續 GRAM 個漢字（去標點、可跨行跨標籤）與任何一章相同、又不在已登記經文裡 → 報
const GRAM = 10;
function scanCorpus(root, entries, chapterTexts, opts = {}) {
  const only = t => (S.W(t).match(/[\u4e00-\u9fff]/g) || []).join('');
  const grams = new Set();
  for (const t of chapterTexts) { const h = only(t); for (let i = 0; i + GRAM <= h.length; i++) grams.add(h.slice(i, i + GRAM)); }
  const known = entries.map(e => only(e.quote));
  const out = [];
  for (const file of opts.files || FILES) {
    const raw = readIf(root, file); if (raw == null) continue;
    let h = ''; const at = [];
    prepare(raw, file).split('\n').forEach((ln, i) => { const t = only(ln); h += t; for (let k = 0; k < t.length; k++) at.push(i + 1); });
    let last = -1;
    for (let j = 0; j + GRAM <= h.length; j++) {
      const g = h.slice(j, j + GRAM);
      if (!grams.has(g) || known.some(k => k.includes(g))) continue;
      if (at[j] !== last) out.push({ file, line: at[j], text: g, why: '和新標點和合本連續 10 字相同但沒有登記' });
      last = at[j];
    }
  }
  return out;
}

module.exports = { RECORD, FILES, EXCERPT_OK, NOT_SCRIPTURE, collect, check, jobs, toRecord, diffRecord, scanQuotes, scanCorpus, stripComments };
