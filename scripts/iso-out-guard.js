// 隔離預覽建置的輸出保護（2026-12-25）。建置會先清空輸出資料夾，所以清之前要過這裡。
// 這個檔只做判斷、不刪不寫，test/isolated-preview.test.js 可以直接拿真實路徑來測而沒有風險。
'use strict';
const fs = require('fs');
const path = require('path');

const MARK = '.iso-build-marker';          // 建置完會放在輸出資料夾裡；有它才代表「這是這支工具建的」
const FIXTURE_MARK = '.iso-test-fixture';  // 測試的假來源才會有

// 是不是同一個資料夾：比檔案系統裡的身分（裝置＋節點編號），大小寫不同、走連結、路徑寫法不同都認得出來
function sameDir(a, b) {
  try { const x = fs.statSync(a), y = fs.statSync(b); return x.dev === y.dev && x.ino === y.ino; } catch (e) { return false; }
}
function selfAndParents(p) {
  const out = [];
  for (let cur = path.resolve(p); ; cur = path.dirname(cur)) { out.push(cur); if (path.dirname(cur) === cur) break; }
  return out;
}
// child 是不是 parent 本身或在它裡面（child 還不存在也可以，會往上找到存在的那一層）
function within(child, parent) { return selfAndParents(child).some(a => sameDir(a, parent)); }

// 輸出資料夾能不能用。回傳 null＝可以；字串＝不可以的原因。
//   1. 不得在版本庫或來源裡面，也不得是它們的上層
//   2. 只清「自己建的」：已經有東西、卻沒有記號檔，一律不動；不是資料夾（含連結）也不動
function outputProblem(out, guards) {
  const OUT = path.resolve(out);
  for (const g of new Set(guards)) {
    if (within(OUT, g)) return '輸出資料夾不能在 repo 或來源裡（產物必須在版控外）：' + OUT;
    if (within(g, OUT)) return '輸出資料夾不能是 repo 或來源的上層：' + OUT;
  }
  const st = fs.lstatSync(OUT, { throwIfNoEntry: false });
  if (st) {
    if (!st.isDirectory()) return '輸出位置已經有一個不是資料夾的東西（或是連結），不動它：' + OUT;
    const names = fs.readdirSync(OUT);
    if (names.length && !names.includes(MARK)) return `輸出資料夾已經有東西，而且不是這支工具建的（沒有 ${MARK}）。請換一個位置，或確認內容後自己清掉：` + OUT;
  }
  return null;
}

// 來源覆寫（ISO_SRC_ROOT）能不能用：只給測試的假來源。回傳 null＝可以；字串＝原因。
function sourceProblem(root, repo, tmpdir) {
  const ROOT = path.resolve(root);
  if (!within(ROOT, tmpdir) || !fs.existsSync(path.join(ROOT, FIXTURE_MARK))) return `ISO_SRC_ROOT 只給測試用：要在系統暫存資料夾底下，而且有 ${FIXTURE_MARK} 記號檔：` + ROOT;
  if (within(ROOT, repo) || within(repo, ROOT)) return 'ISO_SRC_ROOT 不能在這個版本庫裡，也不能是它的上層：' + ROOT;
  return null;
}

module.exports = { MARK, FIXTURE_MARK, sameDir, within, outputProblem, sourceProblem };
