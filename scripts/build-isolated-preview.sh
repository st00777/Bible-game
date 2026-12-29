#!/usr/bin/env bash
# 隔離預覽建置入口（docs/integration/reader-num-spec.md §10.5、§10.6）
# 產物放版控外：${ISO_BUILD_ROOT:-依分支決定，見下}/<public|test>/，不碰 public/、不部署。
#   public：給手機試讀，無登入；部署設定 firebase.iso.json 寫在產物上一層，public 指向 public 產物。
#   test  ：本機整合測試，網址加 ?fakeuser=a 以本機假帳號登入（寫入記錄器記下登入路徑的寫入）。
# 用法：bash scripts/build-isolated-preview.sh <public|test|both>
# 建完請跑：ISO_CHECK_DIR=<產物上一層> node --test test/isolated-preview.test.js（I1／I2 隔離檢查）
set -euo pipefail
unset ISO_SRC_ROOT   # 來源覆寫只給測試用，正式建置一律用這個版本庫
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODE="${1:-}"
# 預設輸出位置依分支分開（2026-12-25）：只有 integration/reader 本身沿用 ~/bible-work/.reader-iso-build；
# 其他分支放 ~/bible-work/.iso-build/<分支名>；沒有分支（detached）用 detached-<短版本號>。
# 這樣不同工作線、不同版本不會互相蓋掉對方的產物（建置會先清空輸出資料夾）。
BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo HEAD)"
if [ "$BRANCH" = "integration/reader" ]; then
  DEFAULT_BASE="$HOME/bible-work/.reader-iso-build"
elif [ "$BRANCH" = "HEAD" ]; then
  DEFAULT_BASE="$HOME/bible-work/.iso-build/detached-$(git rev-parse --short HEAD 2>/dev/null || echo unknown)"
else
  # 分支名轉成資料夾名後可能撞名（fix/a 與 fix_a），後面再接原名的雜湊前 6 碼
  DEFAULT_BASE="$HOME/bible-work/.iso-build/$(printf '%s' "$BRANCH" | tr -c 'A-Za-z0-9._-' '_')-$(printf '%s' "$BRANCH" | git hash-object --stdin | cut -c1-6)"
fi
BASE="${ISO_BUILD_ROOT:-$DEFAULT_BASE}"
case "$MODE" in
  public|test) MODES="$MODE" ;;
  both) MODES="public test" ;;
  *) echo "用法：bash scripts/build-isolated-preview.sh <public|test|both>"; exit 1 ;;
esac
for m in $MODES; do
  node scripts/build-isolated-preview.js "$m" "$BASE/$m"
done
case " $MODES " in *" public "*) echo "▶ 部署設定：$BASE/firebase.iso.json（public → $BASE/public）"; echo "⛔ 含新閱讀頁的產物不可部署到任何公開網址（James 2026-12-27，經文授權確認前）；只在 127.0.0.1 驗收" ;; *) echo "▶ 只建了 test，沒有產生部署設定" ;; esac
