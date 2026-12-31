#!/usr/bin/env bash
# 部署封裝：Agent View 只送短指令「bash deploy.sh <子指令>」，繞過長管線指令格式 bug。
# 沿用現行實際部署指令，不改部署邏輯。不自動 git push / merge。
set -euo pipefail
# 以腳本所在目錄為 repo 根（worktree 裡跑就部署 worktree，不會誤部主工作樹）
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

CMD="${1:-}"

# 白名單部署（安全事件收尾）：hosting 只上傳 public/ 內的遊戲檔。
# 每次部署前強制從根目錄同步，確保 public/ 版本不會落後、preview 不會驗到舊版。
# 共用純邏輯正本在 shared/（issue #5），由 scripts/sync-shared.js 複製到 public/shared、admin/shared、functions/lib。
sync_public() {
  # 新閱讀頁的經文授權確認前，這條分支一律不部署（James 2026-12-27）；授權後連同這段一起改
  echo "✖ 新閱讀頁經文尚未放行，這個版本不可部署。" >&2; return 1
  mkdir -p public
  node scripts/sync-shared.js
  # 頁面載的 app.web.js 要和 app.js 是同一版，不然玩家會靜靜拿到舊程式
  node -e "const r=f=>require('fs').readFileSync(f,'utf8');process.exit(require('./scripts/web-app.js').webApp(r('app.js'))===r('app.web.js')?0:1)" || { echo "✖ app.web.js 不是最新的，請先跑 node scripts/build-content.js --write-whole" >&2; return 1; }
  cp -f index.html bible-game-v2.html app.js app.web.js schedule.js content.js content-loader.js core.js public/
  # 新閱讀頁模組（reader-num-spec §3.1、契約 K35）：只同步轉接器會載入的五個檔；ui/reader/dev/（測試頁與 fixture）永不公開
  mkdir -p public/ui/reader
  cp -f ui/reader/reader.js ui/reader/reader.css ui/reader/cloud.css ui/reader/scenes.js ui/reader/verses.js public/ui/reader/
  # 新首頁模組（C1、C2a、C2b）：只同步轉接器會載入的檔；圖在 img/home/，由下面的 img/ 同步涵蓋
  mkdir -p public/ui/home
  cp -f ui/home/home.js ui/home/home.css ui/home/entry.css ui/home/view-model.js ui/home/leaves.js ui/home/leaves.css ui/home/art.js ui/home/read-text.js ui/home/resume.js ui/home/gear-refs.js ui/home/flow.js ui/home/wear.js ui/home/flow.css ui/home/pages-data.js ui/home/calendar.js ui/home/pages.js ui/home/pages.css ui/home/settings.js ui/home/guide.js ui/home/flow-data.js public/ui/home/
  # A1 圖片（封面／人物立繪）正本在根目錄 img/a1/，跟著同步；rsync --delete 讓刪圖也同步、不留孤兒
  mkdir -p img/a1 public/img
  rsync -a --delete --exclude art img/ public/img/
  # 書桌主畫面樣品（給目標朋友試走，ADR 0006 2026-12-11 第 6 條）：網址＝站台根目錄 /hub/
  # 原檔是示意頁格式（沒有 doctype／charset／viewport），同步時補上，原檔不動
  mkdir -p public/hub
  { printf '<!doctype html>\n<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'; cat art/hub/flythrough-desk.html; } > public/hub/index.html
  cp -f art/hub/desk-v2.webp art/hub/num-cover.webp art/hub/book-cover.webp art/hub/book-page-r.webp art/hub/book-page-l.webp public/hub/
  echo "▶ 已同步 public/（index.html + bible-game-v2.html + schedule.js + content.js + core.js + shared/ + img/ + 閱讀頁與首頁模組）"
}

# AI fallback 文案守門（issue #7）：單一正本在 content.js 的 AI_FALLBACK_TEXT，
# functions/index.js 因部署邊界留有複本；部署 functions 前自動比對，不一致就中止，不靠人腦同步。
check_fallback_text() {
  local a b
  a=$(grep -m1 "^const AI_FALLBACK_TEXT = " content.js | sed "s/^const AI_FALLBACK_TEXT = '\(.*\)';.*/\1/")
  b=$(grep -m1 "^const FALLBACK_TEXT = " functions/index.js | sed "s/^const FALLBACK_TEXT = '\(.*\)';.*/\1/")
  if [ -z "$a" ] || [ -z "$b" ]; then
    echo "✖ 找不到 fallback 文案常數（content.js AI_FALLBACK_TEXT / functions/index.js FALLBACK_TEXT）"; exit 1
  fi
  if [ "$a" != "$b" ]; then
    echo "✖ AI fallback 文案不一致，中止部署："
    echo "   content.js        ：${a}"
    echo "   functions/index.js：${b}"
    echo "   請把 functions/index.js 的 FALLBACK_TEXT 改成與 content.js 相同後再部署。"
    exit 1
  fi
  echo "▶ fallback 文案一致 ✓（${a}）"
}

# 分卷產物（content/）怎麼對外供應還沒核准（介面卡 A2 第 2.1 節）：頁面已經引用、public/ 卻沒有，就不准部署。
# 核准後要改的是這一段和 test/hosting-allowlist.test.js，不要只刪檢查。
check_content_supply() {
  if grep -q 'src="content/index.js' public/bible-game-v2.html && [ ! -f public/content/index.js ]; then
    echo "✖ 頁面要讀分卷目錄，但 public/ 沒有分卷產物（供應方式待 James 核准），中止部署"; exit 1
  fi
}

echo "== 分支 / HEAD =="
git rev-parse --abbrev-ref HEAD
git rev-parse --short HEAD
echo

case "$CMD" in
  sync)
    # 不部署，只做部署前那一步同步（phase8-handoff 8.1 準備②）：根目錄正本 → public/；
    # 另外 scripts/sync-shared.js 會把 shared/ 的正本補到 public/shared、admin/shared、functions/lib（已一致時不寫入）。
    # 合併前補 public/、或本機檢查白名單時用。
    sync_public
    ;;
  hosting)
    sync_public
    check_content_supply
    echo "▶ 固定測試站：firebase deploy --only hosting:main  (→ bible-game-bcb84.web.app)"
    firebase deploy --only hosting:main 2>&1 | tee deploy.log
    ;;
  channel)
    CH="${2:-dev}"
    EXP="${3:-30d}"
    sync_public
    check_content_supply
    # ⚠️ 紀律：channel:deploy 用 --only main（不是 hosting:main）
    echo "▶ Preview channel '$CH' (expires $EXP)：firebase hosting:channel:deploy $CH --only main --expires $EXP"
    firebase hosting:channel:deploy "$CH" --only main --expires "$EXP" 2>&1 | tee deploy.log
    ;;
  functions)
    # 部署「全部」functions：舊寫法硬列 aiReflection,lineLogin，
    # 導致 autoCloseInactiveThreads（30 天自動關閉討論串）改了永遠上不了線（issue #7）。
    check_fallback_text
    node scripts/sync-shared.js --check   # functions/lib/feedback-schema.js 必須與 shared/ 正本一致（issue #5）
    echo "▶ Functions：firebase deploy --only functions（全部，含 autoCloseInactiveThreads）"
    firebase deploy --only functions 2>&1 | tee deploy.log
    ;;
  *)
    echo "用法：bash deploy.sh <sync|hosting|channel|functions> [channel名稱] [expires]"
    echo "  sync                  只同步，不部署（public/ 與 shared 的三份複本）"
    echo "  hosting               固定測試站  firebase deploy --only hosting:main"
    echo "  channel [名稱] [天數]  preview     firebase hosting:channel:deploy <名稱:dev> --only main --expires <天數:30d>"
    echo "  functions             後端        firebase deploy --only functions（全部）"
    exit 1
    ;;
esac
