#!/usr/bin/env node
// 凍結欄位快照（內容版本管理護欄，2026-12-20；設計 docs/content-versioning-design.md）
// ─────────────────────────────────────────────────────────────
// 快照檔：tools/content-versioning/frozen-snapshot.json（一章一行，兩個分支改到同一章時 git 會衝突、看得見）
//
// 用法：
//   npm run freeze:check                         ← 只檢查，跟 npm test 裡的護欄同一套判斷；有改動 exit 1
//   npm run freeze:snapshot -- --add-new          ← 把「快照裡還沒有的新章」加進去（內容批上正式站前跑）
//   npm run freeze:snapshot -- --update LEV15,GEN36 --reason "勘誤：……（意思不變）"
//                                                 ← 承認這幾章的凍結欄位改了：更新指紋、在 log 留一筆理由
//   npm run freeze:snapshot -- --init             ← 第一次建立（檔案已存在時拒絕，除非加 --force）
//
// ★ --update 只給「意思不變」的勘誤（錯字、標點）。會改變玩家當年選項意思的改寫，
//   要等版本管理上線（P1，須 James 另行同意）後走「升 rev＋舊版封存」，這支腳本不提供繞道。
//   PR 說明必須寫：改了哪幾章、舊→新原文、為什麼意思沒變。
'use strict';
const fs = require('fs');
const path = require('path');
const { loadContent } = require('./validate-content.js');
const V = require('../tools/content-versioning/versioning.js');

const ROOT = path.join(__dirname, '..');
const SNAPSHOT = path.join(ROOT, 'tools', 'content-versioning', 'frozen-snapshot.json');

function loadChapters(file) { return loadContent(file || path.join(ROOT, 'content.js')).CHAPTERS; }
// 快照 key 用存檔 key（ACT10、GEN36），跟 Firestore users/{uid}/chapters/{key} 同一套
const { chapterKey } = require('../core.js');
function keyOf(c) { return chapterKey(c.chapter); }

function readSnapshot() {
  if (!fs.existsSync(SNAPSHOT)) return null;
  return JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'));
}

// 一章一行的 JSON（方便看 diff、方便衝突時看得出是哪一章）
function serialize(snap) {
  const line = o => JSON.stringify(o);
  const block = (obj) => {
    const ks = Object.keys(obj);
    if (!ks.length) return '{}';
    return '{\n' + ks.map(k => `    ${JSON.stringify(k)}: ${line(obj[k])}`).join(',\n') + '\n  }';
  };
  return '{\n'
    + `  "_說明": ${line(snap._說明)},\n`
    + `  "algorithm": ${line(snap.algorithm)},\n`
    + `  "chapters": ${block(snap.chapters)},\n`
    + `  "items": ${block(snap.items)},\n`
    + `  "log": [\n${snap.log.map(e => '    ' + line(e)).join(',\n')}\n  ]\n`
    + '}\n';
}

function entryFor(ch) {
  const p = V.frozenParts(ch);
  return { rev: V.chapterRev(ch), choice: p.choice, refl: p.refl, interact: p.interact };
}

function today() {
  // 台灣日期（版本與排程都用台灣日期）
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

const NOTE = '凍結欄位指紋快照（內容版本管理護欄）。不要手改；用 npm run freeze:snapshot。說明見 docs/content-versioning-design.md';

function init(chapters, force) {
  if (readSnapshot() && !force) { console.error('✗ 快照已存在；要整份重建請加 --force（會失去舊基準，通常不該這樣做）'); process.exit(1); }
  const snap = { _說明: NOTE, algorithm: V.ALGORITHM, chapters: {}, items: {}, log: [] };
  chapters.forEach(c => { snap.chapters[keyOf(c)] = entryFor(c); snap.items[keyOf(c)] = V.itemIdentityFingerprint(c); });
  snap.log.push({ date: today(), op: 'init', chapters: chapters.length, reason: '建立基準（rev0）：以這一刻 content.js 的凍結欄位為準' });
  return snap;
}

function main(argv) {
  const args = argv.slice(2);
  const has = f => args.includes(f);
  const val = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
  const chapters = loadChapters(val('--content'));

  if (has('--init')) { fs.writeFileSync(SNAPSHOT, serialize(init(chapters, has('--force')))); console.log(`✓ 已建立快照：${chapters.length} 章`); return; }

  const snap = readSnapshot();
  if (!snap) { console.error('✗ 找不到快照，先跑 npm run freeze:snapshot -- --init'); process.exit(1); }
  if (snap.algorithm !== V.ALGORITHM) { console.error(`✗ 快照演算法 ${snap.algorithm} 與程式 ${V.ALGORITHM} 不同`); process.exit(1); }
  const byKey = new Map(chapters.map(c => [keyOf(c), c]));

  if (has('--check')) {
    const r = V.compareToSnapshot(chapters, snap, keyOf);
    const bad = r.changed.length + r.removed.length + r.revProblems.length + r.itemChanged.length;
    r.changed.forEach(c => console.log(`✗ ${c.key} 凍結欄位改了：${c.parts.join('、')}`));
    r.removed.forEach(k => console.log(`✗ ${k} 從 content.js 消失（刪章或改 key）`));
    r.itemChanged.forEach(k => console.log(`✗ ${k} 裝備名稱／圖示／部位改了`));
    r.revProblems.forEach(p => console.log(`✗ ${p.key} 帶了 rev=${p.rev}（版本管理尚未上線）`));
    if (r.added.length) console.log(`· 快照還沒有的新章 ${r.added.length} 章（上正式站前跑 --add-new）：${r.added.join(' ')}`);
    console.log(bad ? `凍結檢查：${bad} 個問題` : '凍結檢查：通過');
    process.exit(bad ? 1 : 0);
  }

  if (has('--add-new')) {
    const added = chapters.filter(c => !snap.chapters[keyOf(c)]);
    if (!added.length) { console.log('沒有新章'); return; }
    added.forEach(c => { snap.chapters[keyOf(c)] = entryFor(c); snap.items[keyOf(c)] = V.itemIdentityFingerprint(c); });
    snap.log.push({ date: today(), op: 'add-new', chapters: added.map(keyOf), reason: val('--reason') || '新章納入凍結（內容批上正式站）' });
    fs.writeFileSync(SNAPSHOT, serialize(snap));
    console.log(`✓ 新增 ${added.length} 章：${added.map(keyOf).join(' ')}`);
    return;
  }

  if (has('--update')) {
    const keys = String(val('--update') || '').split(',').map(s => s.trim()).filter(Boolean);
    const reason = String(val('--reason') || '').trim();
    if (!keys.length) { console.error('✗ --update 要指名章節（例：--update LEV15,GEN36）；不提供「全部更新」'); process.exit(1); }
    if (reason.length < 6) { console.error('✗ 要用 --reason 寫清楚理由（為什麼意思沒變）；PR 說明也要寫'); process.exit(1); }
    const missing = keys.filter(k => !byKey.has(k) || !snap.chapters[k]);
    if (missing.length) { console.error(`✗ 這些章不在 content.js 或快照裡：${missing.join(' ')}`); process.exit(1); }
    const revUsed = keys.filter(k => V.chapterRev(byKey.get(k)) !== 0);
    if (!V.VERSIONING_ENABLED && revUsed.length) { console.error(`✗ ${revUsed.join(' ')} 帶了 rev；版本管理尚未上線，不能升版`); process.exit(1); }
    const changed = [];
    keys.forEach(k => {
      const before = snap.chapters[k]; const after = entryFor(byKey.get(k));
      const parts = V.FROZEN_PARTS.filter(p => before[p] !== after[p]);
      const itemNow = V.itemIdentityFingerprint(byKey.get(k));
      if (snap.items[k] !== undefined && snap.items[k] !== itemNow) { console.error(`✗ ${k} 的裝備名稱／圖示／部位改了：這是背包識別，永不改（desc 不在此限）`); process.exit(1); }
      if (parts.length) changed.push(`${k}(${parts.join('、')})`);
      snap.chapters[k] = after;
    });
    if (!changed.length) { console.log('指名的章凍結欄位都沒變，不需要更新'); return; }
    snap.log.push({ date: today(), op: 'update', kind: '勘誤（意思不變）', chapters: changed, reason });
    fs.writeFileSync(SNAPSHOT, serialize(snap));
    console.log(`✓ 已更新：${changed.join(' ')}\n  記得在 PR 說明貼上舊→新原文，修訂紀錄記一筆（docs/content-revisions.md，3.0 第二版建檔前先記在 PR）。`);
    return;
  }

  console.log('用法見檔頭註解：--check／--add-new／--update KEY[,KEY] --reason "…"／--init');
}

if (require.main === module) main(process.argv);
module.exports = { serialize, entryFor, keyOf, SNAPSHOT };
