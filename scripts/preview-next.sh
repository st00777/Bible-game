#!/usr/bin/env bash
# 新版內部驗收：建置並部署到既有預覽站（dev 頻道）的 /next/。說明見 preview-next.js。
# 只碰預覽頻道；不碰正式站、固定測試站、資料庫規則、函式。
# 用法：bash scripts/preview-next.sh <build|deploy|off> [dev 工作樹]
#   off＝只留 dev 預覽、收掉 /next/。之後從 dev 跑 bash deploy.sh channel dev 也會收掉它，要再跑一次 deploy。
set -euo pipefail
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEV="${2:-$HOME/bible-work/Bible-game}"; OUT="$HOME/bible-work/.iso-build/next"
git fetch -q origin
# 根目錄那份會連正式資料庫，一定要是最新、乾淨的 dev；上線前給 James 用真帳號驗收新版時，改成 ROOT_REF=origin/integration/home
ROOT_REF="${ROOT_REF:-origin/dev}"
case "$ROOT_REF" in origin/dev|origin/integration/home) ;; *) echo "✖ 根目錄只能放 origin/dev 或 origin/integration/home"; exit 1 ;; esac
# 沒追蹤的檔案也不能混進公開資料夾
check_dev() {
  [ "$(git -C "$DEV" rev-parse HEAD)" = "$(git rev-parse "$ROOT_REF")" ] || { echo "✖ $DEV 不是最新的 $ROOT_REF"; exit 1; }
  git -C "$DEV" diff --quiet HEAD || { echo "✖ $DEV 有沒提交的修改"; exit 1; }
  [ -z "$(git -C "$DEV" status --porcelain -- public img art/hub)" ] || { echo "✖ $DEV 的 public/、img/、art/hub/ 有沒追蹤的檔案"; exit 1; }
}
case "${1:-}" in
  build|deploy)
    check_dev
    [ -z "$(git status --porcelain)" ] || [ "$1" = build ] || { echo "✖ 這個工作樹有沒提交的修改"; exit 1; }
    node scripts/preview-next.js "$DEV" "$OUT"
    git rev-parse HEAD > "$OUT/public/next/version.txt"
    [ "$1" = deploy ] || exit 0
    cd "$OUT" && firebase hosting:channel:deploy dev --only main --expires 30d --project bible-game-bcb84 ;;
  off) check_dev; cd "$DEV" && bash deploy.sh channel dev ;;
  *) echo "用法：bash scripts/preview-next.sh <build|deploy|off> [dev 工作樹]"; exit 1 ;;
esac
