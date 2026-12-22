#!/usr/bin/env node
// 經文引文護欄（產線 ADR 0002 轉正 2026-08-24；2026-12-20 改嚴格逐節判定）
//
// 內容產線的鐵律：verse / baseItem.desc / bonusItem.desc 必須是新標點和合本原文，
// 正本＝hkbs CUNP1，頁面須含字面識別區塊「CUNP1|新標點和合本(神)」，HTTP 200 不算數。
// 不分模型等級——不管哪顆模型寫的稿，護欄都一樣硬。判定邏輯在 scripts/scripture-strict.js。
//
// 用法（產線平常用的兩種寫法不變）：
//   驗證章節：  node scripts/verify-scripture.js GEN11 GEN12 GEN17
//               （npm run verify:scripture GEN11 GEN12 同義；也會驗 unlock 是這些章的人物冊引語）
//   讀原文：    node scripts/verify-scripture.js --dump GEN 24
//               （生成前抓原文用；輸出「章:節 經文」逐節純文字，只取正文，不含側欄他版經文與小標題）
//
// 新增參數：
//   --all                全量模式：content.js 全部章節＋全部人物冊。基線內的舊問題只列提醒，
//                        基線外的新問題擋下；基線項目若已修好，報「已解決、可從基線刪除」
//   --hardcoded          只驗寫死在程式檔的經文（成就卡、初始裝備、稱號、謝辭、終點儀式），並掃描沒登記的；--all 也會跑
//                        登記與掃描規則在 scripts/scripture-hardcoded.js。這一批不套基線：有問題就擋
//   --write-hardcoded    （限 --hardcoded／--all）全部通過時，把驗過的字的指紋寫進 scripts/scripture-hardcoded.json
//                        npm test 會拿它比對：程式裡的經文改了字卻沒重新驗，測試就不過
//   --cache <資料夾>     章頁快取位置（也可用環境變數 CUNP1_CACHE）。預設 .cache/cunp1-html/（已 gitignore）
//                        結構：<快取>/<書卷代碼>/<章>.html，內容是 CUNP1 原始 HTML。章頁有版權，不得進版控。
//   --offline            不連網；缺章頁直接判 ERR_NOPAGE
//   --refresh            忽略快取重抓（新頁仍須有識別區塊才覆蓋）
//   --json <檔案>        把每一筆判定寫成 JSON（不含章頁原文）
//   --baseline <檔案>    改用別的基線檔（預設 scripts/scripture-baseline.json）
//   --no-baseline        不套基線（最嚴：舊章既有問題也擋）
//   --write-baseline     （限 --all）用這次結果重產基線檔。基線只能縮小；要擴大必須在 PR 說明理由並經 James 同意
//   --update-manifest    把這次用到的章頁指紋寫進 scripts/cunp1-sha256.json
//   --no-manifest        不比對章頁指紋清單
//   --content <資料夾>   改讀別處的 content.js／schedule.js（測試用；預設 repo 根目錄）
//
// 抓取：只連 https://rcuv.hkbs.org.hk/CUNP1/{書卷}/{章}/；同時最多 3 個連線、每頁間隔 0.3 秒、
// 失敗重試 2 次；頁面沒有識別區塊就不寫入快取（錯誤路徑 /CUNP/ /CUNPSS/ /CUNP_1/ 都回 200）。
//
// 判定等級與處置（詳見 docs/content-format.md「經文驗證」）：
//   PASS_WHOLE／PASS_SENTENCE             通過
//   WARN_CLAUSE（節內半句：起點或終點落在節中間的逗號、頓號、分號） 金句與裝備擋（可在章物件用 excerptOk 明文豁免）；
//                                         互動題與人物冊的片語算通過
//   WARN_VERSE_FRAGMENT（整節本身是半句：前一節以逗號結尾，或本節以「，；、」結尾）
//                                         ★ James 2026-12-20 裁定維持提醒（舊章列冊、新內容要語意完整、例外記原因）。日後要擋只改
//                                         scripts/scripture-strict.js 的 VERSE_FRAGMENT_POLICY 一行（舊章已收進基線）
//   WARN_PUNCT_EDGE（只改尾端標點）、WARN_SAME_VERSE（兩件裝備同節） 提醒
//   FAIL_PUNCT／FAIL_REF／FAIL_SPLICE／FAIL_TEXT／FAIL_LOC／FAIL_STRUCT／ERR_*  擋
// 正規化白名單只有：W1 去空白、W2 裏→裡、W3 去「」『』。着／著、什麼／甚麼、臺／台等一律照最嚴判錯。
// 結束碼：有「擋」且不在基線 → 1；用法錯 → 2；其餘 0。

'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const S = require('./scripture-strict');
const H = require('./scripture-hardcoded');

const ROOT = path.join(__dirname, '..');
const DEFAULT_CACHE = path.join(ROOT, '.cache', 'cunp1-html');
const DEFAULT_BASELINE = path.join(__dirname, 'scripture-baseline.json');
const MANIFEST = path.join(__dirname, 'cunp1-sha256.json');

// ---------- 參數 ----------
const FLAGS = new Set(['all', 'offline', 'refresh', 'no-baseline', 'write-baseline', 'update-manifest', 'no-manifest', 'dump', 'hardcoded', 'write-hardcoded']);
function parseArgs(argv) {
  const opt = { keys: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      if (FLAGS.has(k)) opt[k] = true;
      else if (['cache', 'json', 'baseline', 'content'].includes(k)) { opt[k] = argv[++i]; if (!opt[k]) usage(`--${k} 後面要接路徑`); }
      else usage(`不認得的參數 ${a}`);
    } else opt.keys.push(a);
  }
  return opt;
}
function usage(msg) { console.error(`${msg}\n用法見 scripts/verify-scripture.js 檔頭註解`); process.exit(2); }

// ---------- 快取與抓取 ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pageFile = (cache, code, ch) => path.join(cache, code, `${ch}.html`);

async function fetchOne(cache, code, ch) {
  const url = `${S.SOURCE_BASE}${code}/${ch}/`;
  let last;
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const h = await r.text();
      if (!h.includes(S.ID_BLOCK)) throw new Error('頁面缺識別區塊（HTTP 200 不算數），不寫入快取');
      fs.mkdirSync(path.join(cache, code), { recursive: true });
      fs.writeFileSync(pageFile(cache, code, ch), h);
      await sleep(300);
      return null;
    } catch (e) { last = e; if (t < 2) await sleep(1500 * (t + 1)); }
  }
  return `${url}：${last.message}`;
}

// jobs：[{code, ch}]；回傳失敗訊息陣列
async function ensurePages(cache, jobs, { offline, refresh }) {
  const seen = new Set(); const list = [];
  for (const j of jobs) {
    const k = `${j.code}/${j.ch}`; if (seen.has(k)) continue; seen.add(k);
    const f = pageFile(cache, j.code, j.ch);
    const ok = fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes(S.ID_BLOCK);
    if (refresh || !ok) list.push(j);
  }
  if (!list.length || offline) return [];
  console.log(`抓取 CUNP1 章頁 ${list.length} 章 → ${cache}`);
  const bad = []; let i = 0;
  const worker = async () => { while (i < list.length) { const j = list[i++]; const e = await fetchOne(cache, j.code, j.ch); if (e) bad.push(e); } };
  await Promise.all([worker(), worker(), worker()]);
  return bad;
}

function makePages(cache, used) {
  const memo = {};
  return (code, ch) => {
    const k = `${code}/${ch}`; if (k in memo) return memo[k];
    const f = pageFile(cache, code, ch);
    if (!fs.existsSync(f)) return (memo[k] = null);
    const html = fs.readFileSync(f, 'utf8');
    used.set(k, S.bodyHash(html));
    return (memo[k] = S.parseChapter(html));
  };
}

// ---------- content.js ----------
function loadContent(root) {
  const ctx = { window: {}, console: { log() {}, warn() {}, error() {} }, __out: {}, location: { hostname: 'x' } };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'schedule.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'content.js'), 'utf8') +
    '\n;__out.CHAPTERS = CHAPTERS; __out.BIBLE_LINKS = typeof BIBLE_LINKS !== "undefined" ? BIBLE_LINKS : {}; __out.CHARACTERS = typeof CHARACTERS !== "undefined" ? CHARACTERS : {};', ctx);
  return ctx.__out;
}

// 人物冊引語要用到的章（出處可能跨章）
function characterJobs(characters) {
  const jobs = [];
  for (const p of Object.values(characters || {})) for (const per of Object.values(p.periods || {})) {
    const c = per.ref && S.parseRef(per.ref); if (!c) continue;
    for (const g of c.segs) jobs.push({ code: c.code, ch: g.ch });
  }
  return jobs;
}

// ---------- 輸出 ----------
const ICON = { pass: '✔', note: '⚠', known: '·', block: '✖' };
const FIELD_LABEL = { verse: '金句', base: '基本裝備', bonus: '加碼裝備', interact: '互動題', character: '人物冊', 'base+bonus': '兩件裝備', loc: '章節定位', struct: '欄位' };
const short = t => { const s = String(t || '').replace(/\s+/g, ''); return s.length > 28 ? s.slice(0, 27) + '…' : s; };
const line = (cls, r) => `  ${ICON[cls]}${cls === 'known' ? '〔基線〕' : ''} ${r.key} ${FIELD_LABEL[r.field] || r.field}${r.ref ? `（${r.ref}）` : ''}「${short(r.quote)}」 ${r.verdict}：${r.detail}`;

// 寫死在程式檔的經文：逐句判定＋掃描沒登記的。回傳要擋的筆數
async function checkHardcoded(opt, cache, pages) {
  const root = path.resolve(opt.content || ROOT);
  if (!fs.existsSync(path.join(root, 'app.js'))) { console.log('\n· 這個資料夾沒有 app.js，略過程式檔經文'); return 0; }   // --content 指到只放內容表的資料夾
  const entries = H.collect(root);
  const fetchErrors = await ensurePages(cache, H.jobs(entries), opt);
  const rows = H.check(entries, pages);
  const blocked = rows.filter(r => r.cls === 'block');
  console.log(`\n▶ 寫死在程式檔的經文 ${rows.length} 句：通過 ${rows.filter(r => r.cls === 'pass').length}、已記原因的半句 ${rows.filter(r => r.cls === 'note').length}、擋 ${blocked.length}`);
  rows.filter(r => opt.hardcoded || r.cls === 'block').forEach(r => console.log(`  ${ICON[r.cls]} ${r.key}（${r.ref}）「${short(String(r.quote).replace(/[「」]/g, ''))}」 ${r.verdict}：${r.detail}`));
  // 用手上所有快取章頁掃「沒登記的經文」；快取越齊抓得越全，所以把章數印出來
  const texts = [];
  if (fs.existsSync(cache)) for (const code of fs.readdirSync(cache)) {
    const dir = path.join(cache, code); if (!S.CODES.includes(code) || !fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir)) { const m = f.match(/^(\d+)\.html$/); const p = m && S.parseChapter(fs.readFileSync(path.join(dir, f), 'utf8')); if (p && p.idOk) texts.push(p.units.map(u => u.text).join('')); }
  }
  const stray = [...H.scanQuotes(root, entries), ...H.scanCorpus(root, entries, texts)];
  console.log(`  沒登記的經文：${stray.length} 處（引號與出處掃描＋和快取 ${texts.length} 章比對）`);
  stray.forEach(x => console.log(`  ✖ ${x.file}:${x.line} ${x.why}：${short(x.text)}`));
  fetchErrors.forEach(e => console.error(`✖ 抓取失敗：${e}`));
  const bad = blocked.length + stray.length + fetchErrors.length;
  if (opt['write-hardcoded']) {
    if (root !== ROOT) usage('--write-hardcoded 不能搭配 --content');
    if (bad) console.error('  ✖ 還有問題，不寫入 scripts/scripture-hardcoded.json');
    else {
      fs.writeFileSync(H.RECORD, JSON.stringify({ about: '寫死在程式檔、已照 CUNP1 驗過的經文指紋（只有雜湊與出處，沒有經文）。由 verify-scripture.js --hardcoded --write-hardcoded 產生，不要手改。', entries: H.toRecord(entries) }, null, 1) + '\n');
      console.log(`  已寫入指紋 ${entries.length} 句 → scripts/scripture-hardcoded.json`);
    }
  } else {
    const drift = H.diffRecord(entries, readJson(H.RECORD, {}).entries);
    if (drift.length) { console.error(`  ✖ 指紋紀錄過期（加 --write-hardcoded 更新）：\n    ${drift.join('\n    ')}`); return bad + drift.length; }
  }
  return bad;
}

function readJson(f, fallback) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return fallback; } }

function updateManifest(manifest, used) {
  for (const [k, h] of used) if (h) manifest.pages[k] = h;
  manifest.about = manifest.about || 'CUNP1 章頁指紋：sha256(<textarea name="bible"> 正文)。只存雜湊、不存經文。由 verify-scripture.js --update-manifest 產生；不同＝上游改版或快取被換過。';
  manifest.pages = Object.fromEntries(Object.entries(manifest.pages).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n');
  console.log(`\n已更新指紋清單：${Object.keys(manifest.pages).length} 章`);
}

// ---------- 主程式 ----------
async function main() {
  const opt = parseArgs(process.argv.slice(2));
  const cache = path.resolve(opt.cache || process.env.CUNP1_CACHE || DEFAULT_CACHE);
  const used = new Map();
  const pages = makePages(cache, used);

  if (opt.dump) {
    const [book, chs] = opt.keys;
    const code = S.KEY_PREFIX[book] || S.NAME2CODE[book] || book; const ch = Number(chs);
    if (!code || !ch) usage('--dump 要接 書卷 章，例：--dump GEN 24');
    const bad = await ensurePages(cache, [{ code, ch }], opt);
    if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
    const p = pages(code, ch);
    if (!p) { console.error(`沒有 ${code}/${ch} 章頁（--offline？）`); process.exit(1); }
    if (!p.idOk) { console.error(`${code}/${ch} 快取頁缺識別區塊 ${S.ID_BLOCK}，不採用`); process.exit(1); }
    console.log(`# CUNP1 ${code} ${ch}（${S.SOURCE_BASE}${code}/${ch}/）`);
    for (const u of p.units) console.log(`${ch}:${u.nums.length > 1 ? u.nums[0] + '-' + u.nums[u.nums.length - 1] : u.nums[0]} ${u.text.replace(/\s+/g, '').replace(/裏/g, '裡')}`);
    return;
  }

  if (opt['write-hardcoded'] && !opt.hardcoded && !opt.all) usage('--write-hardcoded 只能搭配 --hardcoded 或 --all');
  if (opt.hardcoded && !opt.all && !opt.keys.length) {
    const bad = await checkHardcoded(opt, cache, pages);
    console.log(bad ? `\n✖ 驗證失敗：${bad} 筆` : '\n=== 全部通過 ===');
    if (opt['update-manifest']) updateManifest(readJson(MANIFEST, { pages: {} }), used);
    if (bad) process.exitCode = 1;
    return;
  }
  if (!opt.all && !opt.keys.length) usage('要給章節 key（例 GEN11 NUM30）、--all 或 --hardcoded');
  if (opt['write-baseline'] && !opt.all) usage('--write-baseline 只能搭配 --all');

  const o = loadContent(path.resolve(opt.content || ROOT));
  const byKey = new Map(o.CHAPTERS.map(c => [String(c.chapter), c]));
  const chapterOf = k => byKey.get(k);
  const keys = opt.all ? [...byKey.keys()] : opt.keys;
  const keySet = new Set(keys);

  // 1. 準備章頁
  const missingKeys = keys.filter(k => !byKey.has(k));
  const locs = new Map(keys.filter(k => byKey.has(k)).map(k => [k, S.locate(k, o.BIBLE_LINKS)]));
  const charFilter = opt.all ? null : (per => keySet.has(String(per.unlock)));
  const charsToCheck = {};
  for (const [id, p] of Object.entries(o.CHARACTERS || {})) {
    const periods = Object.fromEntries(Object.entries(p.periods || {}).filter(([, per]) => !charFilter || charFilter(per)));
    if (Object.keys(periods).length) charsToCheck[id] = { ...p, periods };
  }
  const jobs = [...[...locs.values()].filter(l => l && l.code).map(l => ({ code: l.code, ch: l.ch })), ...characterJobs(charsToCheck)];
  const fetchErrors = await ensurePages(cache, jobs, opt);

  // 2. 判定
  const rows = [];
  for (const k of missingKeys) rows.push({ key: k, field: 'loc', quote: k, verdict: 'ERR_REF', detail: 'CHAPTERS 找不到此章' });
  for (const [k, loc] of locs) rows.push(...S.checkChapter(byKey.get(k), pages, loc));
  const charRows = S.checkCharacters(charsToCheck, pages);
  rows.push(...charRows);
  const checked = new Set([...keys, ...charRows.map(r => r.key),
    ...Object.entries(charsToCheck).flatMap(([id, p]) => Object.keys(p.periods).map(pk => `CHAR:${id}.${pk}`))]);

  // 3. 基線
  const baselineFile = path.resolve(opt.baseline || DEFAULT_BASELINE);
  const baseline = opt['no-baseline'] ? { entries: [] } : readJson(baselineFile, { entries: [] });
  const res = S.applyBaseline(rows, baseline.entries, chapterOf, checked);

  const hardBad = opt.all || opt.hardcoded ? await checkHardcoded(opt, cache, pages) : 0;

  // 4. 章頁指紋清單（只雜湊正文 textarea；不同 → 上游改版或快取被換過）
  const manifest = readJson(MANIFEST, { pages: {} });
  const drift = [], unlisted = [];
  if (!opt['no-manifest']) for (const [k, h] of used) {
    if (!h) continue;
    if (!manifest.pages[k]) unlisted.push(k); else if (manifest.pages[k] !== h) drift.push(k);
  }

  // 5. 輸出
  // 整節半句（James 2026-12-20）：舊章列冊提醒；新內容要語意完整，例外在 excerptOk 記原因（工具不擋）
  const hasReason = r => { const c = chapterOf(r.key); return !!(c && ((c.excerptOk || {})[r.field] || (r.field === 'verse' && c.verseExcerptOk))); };
  const fragTag = r => r.verdict !== 'WARN_VERSE_FRAGMENT' || !['verse', 'base', 'bonus'].includes(r.field) ? ''
    : res.noteKnown.includes(r) ? '　〔舊章列冊〕' : hasReason(r) ? '　〔已記原因〕' : '　〔未記原因：新內容要語意完整，換節或在 excerptOk 寫原因〕';
  if (!opt.all) {
    for (const k of keys) {
      const l = locs.get(k);
      console.log(`▶ ${k}${l && l.code ? `（CUNP1/${l.code}/${l.ch}）` : ''}`);
      for (const r of rows.filter(r => r.key === k)) {
        const cls = res.known.includes(r) ? 'known' : res.block.includes(r) ? 'block' : S.classify(r, chapterOf(r.key));
        console.log(line(cls, r) + fragTag(r));
      }
    }
    if (charRows.length) { console.log('▶ 人物冊'); for (const r of charRows) console.log(line(res.known.includes(r) ? 'known' : res.block.includes(r) ? 'block' : S.classify(r, null), r)); }
  } else {
    const tally = {};
    for (const r of rows) { const t = `${r.field}:${r.verdict}`; tally[t] = (tally[t] || 0) + 1; }
    console.log(`全量：${keys.length} 章、${rows.length} 筆判定`);
    const main3 = {};
    for (const r of rows) if (['verse', 'base', 'bonus'].includes(r.field)) main3[r.verdict] = (main3[r.verdict] || 0) + 1;
    console.log('金句＋裝備：' + Object.entries(main3).sort((a, b) => b[1] - a[1]).map(([v, n]) => `${v} ${n}`).join('、'));
    console.log('其他：' + Object.entries(tally).filter(([t]) => !/^(verse|base|bonus):/.test(t)).map(([t, n]) => `${t} ${n}`).join('、'));
    const frag = res.note.filter(r => r.verdict === 'WARN_VERSE_FRAGMENT');
    const fragNew = frag.filter(r => !res.noteKnown.includes(r));
    const others = res.note.filter(r => r.verdict !== 'WARN_VERSE_FRAGMENT');
    if (others.length) { console.log(`\n⚠ 提醒 ${others.length} 筆（不擋）`); others.forEach(r => console.log(line('note', r))); }
    if (frag.length) {
      const fragNoReason = fragNew.filter(r => !hasReason(r));
      console.log(`\n⚠ 整節半句（WARN_VERSE_FRAGMENT，提醒不擋）${frag.length} 筆，其中舊章列冊 ${frag.length - fragNew.length} 筆、基線外 ${fragNew.length} 筆（未記原因 ${fragNoReason.length}）${fragNew.length ? '：' : ''}`);
      fragNew.forEach(r => console.log(line('note', r) + fragTag(r)));
    }
    if (res.known.length) console.log(`\n· 已知舊章問題（基線內）${res.known.length} 筆：只提醒，修的時候照 CUNP1 改（明細加 --json 看）`);
  }
  if (res.resolved.length) {
    console.log(`\n★ 已解決 ${res.resolved.length} 筆，可從基線刪除（${path.relative(ROOT, baselineFile)}）：`);
    res.resolved.forEach(e => console.log(`  ${e.key} ${FIELD_LABEL[e.field] || e.field} ${e.fp}「${short(e.quote)}」（原判 ${e.verdict}）`));
  }
  if (drift.length) console.log(`\n⚠ 章頁指紋與清單不符 ${drift.length} 章（上游改版或快取被換過，判定基準變了，請人工確認）：${drift.join(' ')}`);
  if (unlisted.length && !opt['update-manifest']) console.log(`\n· 指紋清單未收錄 ${unlisted.length} 章（加 --update-manifest 寫入 scripts/cunp1-sha256.json）`);
  fetchErrors.forEach(e => console.error(`✖ 抓取失敗：${e}`));

  if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(rows, null, 1));
  if (opt['update-manifest']) updateManifest(manifest, used);
  if (opt['write-baseline']) {
    const entries = S.makeBaseline(rows, chapterOf)
      .sort((a, b) => (a.key + a.field + a.fp).localeCompare(b.key + b.field + b.fp));
    fs.writeFileSync(baselineFile, JSON.stringify({
      about: '已知舊章經文問題基線。verify-scripture.js --all 時，基線內的只列提醒、基線外的新問題擋下；改好的會報「已解決、可從基線刪除」。指紋＝白名單正規化後引文的 sha256 前 16 碼。只能刪、不能為了放行新問題而加。',
      generated: new Date().toISOString().slice(0, 10), entries,
    }, null, 1) + '\n');
    console.log(`\n已重產基線：${entries.length} 筆 → ${path.relative(ROOT, baselineFile)}`);
  }

  const blocking = res.block.length + fetchErrors.length + hardBad;
  if (blocking) {
    console.error(`\n✖ 驗證失敗：新問題 ${res.block.length} 筆${hardBad ? `、程式檔經文 ${hardBad} 筆` : ''}${fetchErrors.length ? `、抓取失敗 ${fetchErrors.length} 章` : ''}`);
    if (opt.all) res.block.forEach(r => console.error(line('block', r)));
    process.exitCode = 1;
  } else {
    console.log(`\n=== 全部通過 ===${res.known.length ? `（基線內舊問題 ${res.known.length} 筆只提醒）` : ''}${res.note.length ? `（提醒 ${res.note.length} 筆）` : ''}`);
  }
}

main().catch(e => { console.error(e); process.exit(1); });
