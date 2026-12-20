#!/usr/bin/env bash
# 隔離預覽建置入口（docs/integration/reader-num-spec.md §10.5、§10.6）
# 產物放版控外：${ISO_BUILD_ROOT:-~/bible-work/.reader-iso-build}/<public|test>/，不碰 public/、不部署。
#   public：給手機試讀，無登入；部署設定 firebase.iso.json 寫在產物上一層，public 指向 public 產物。
#   test  ：本機整合測試，網址加 ?fakeuser=a 以本機假帳號登入（寫入記錄器記下登入路徑的寫入）。
# 用法：bash scripts/build-isolated-preview.sh <public|test|both>
# 建完請跑：ISO_CHECK_DIR=<產物上一層> node --test test/isolated-preview.test.js（I1／I2 隔離檢查）
set -euo pipefail
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODE="${1:-}"
BASE="${ISO_BUILD_ROOT:-$HOME/bible-work/.reader-iso-build}"
case "$MODE" in
  public|test) MODES="$MODE" ;;
  both) MODES="public test" ;;
  *) echo "用法：bash scripts/build-isolated-preview.sh <public|test|both>"; exit 1 ;;
esac
for m in $MODES; do
  node scripts/build-isolated-preview.js "$m" "$BASE/$m"
done
echo "▶ 部署設定：$BASE/firebase.iso.json（public → $BASE/public）"
