#!/bin/bash
# 用法：[HOME_ON=1] build.sh <輸出資料夾> <git 版本或 WORKTREE>
set -e
OUT=$1; REV=$2; R=$(cd "$(dirname "$0")" && pwd); S=$(cd "$R/../.." && pwd)   # 取腳本所在的這份 repo（worktree 裡跑就建 worktree）
rm -rf "$OUT"; mkdir -p "$OUT/shared"
for f in app.js core.js content.js schedule.js shared/feedback-schema.js bible-game-v2.html; do
  if [ "$REV" = WORKTREE ]; then cp "$S/$f" "$OUT/$f"; else git -C "$S" show "$REV:$f" > "$OUT/$f"; fi
done
# 分卷版（2026-12-27 A2 起）：帶載入器，並在這個庫外資料夾現場產生分卷。產物不進版本庫、不部署，伺服器只綁 127.0.0.1
if grep -q 'src="content/index.js' "$OUT/bible-game-v2.html"; then
  if [ "$REV" = WORKTREE ]; then cp "$S/content-loader.js" "$OUT/"; else git -C "$S" show "$REV:content-loader.js" > "$OUT/content-loader.js"; fi
  cmp -s "$S/content.js" "$OUT/content.js" && cmp -s "$S/schedule.js" "$OUT/schedule.js" || { echo "✖ 分卷只能從目前工作樹的內容產生，和 $REV 的內容不同"; exit 1; }
  node "$S/scripts/build-content.js" --out "$OUT/content"
# 整包過渡版（A4）：有載入器、直接讀 content.js，不產生分卷
elif grep -q 'src="content-loader.js' "$OUT/bible-game-v2.html"; then
  if [ "$REV" = WORKTREE ]; then cp "$S/content-loader.js" "$OUT/"; else git -C "$S" show "$REV:content-loader.js" > "$OUT/content-loader.js"; fi
fi
cp -R "$S/img" "$OUT/"; cp "$R/fake-firebase.js" "$R/harness.html" "$OUT/" 2>/dev/null || cp "$R/fake-firebase.js" "$OUT/"
python3 - "$OUT/bible-game-v2.html" "$OUT/index.html" <<'PY'
import sys,re
s=open(sys.argv[1],encoding='utf-8').read()
s=s.replace('<script async src="https://www.googletagmanager.com/gtag/js?id=G-HZ3EGYB8BB"></script>','')
n=0
for lib in ['app','auth','firestore']:
    old=f'<script defer src="https://www.gstatic.com/firebasejs/9.22.2/firebase-{lib}-compat.js"></script>'
    n+=s.count(old); s=s.replace(old,'')
assert n==3, n
s=s.replace('<head>','<head>\n<!-- 隔離測試副本：Firebase 換成 fake-firebase.js，不連正式資料庫 -->\n<script src="fake-firebase.js"></script>',1)
assert 'gstatic.com/firebasejs' not in s and 'googletagmanager' not in s
open(sys.argv[2],'w',encoding='utf-8').write(s)
# 第一次載不到的版本（S44、S45）：分卷版拿掉目錄標籤、整包版拿掉 content.js 標籤；localStorage 的 __whole 決定整包怎麼來（數字＝慢幾毫秒，fail＝載不到）
tag=next((t for t in ['<script src="content/index.js" defer></script>\n','<script src="content.js" defer></script>\n'] if t in s),None)
if tag and 'src="content-loader.js' in s:
    hook='''<script>(()=>{const f=Node.prototype.appendChild;Node.prototype.appendChild=function(n){if(n.tagName==='SCRIPT'&&n.getAttribute('src')==='content.js'){const w=localStorage.getItem('__whole');if(w==='fail')n.src='no-such-file.js';else if(+w){setTimeout(()=>f.call(this,n),+w);return n}}return f.call(this,n)}})()</script>'''
    open(sys.argv[2].replace('index.html','noindex.html'),'w',encoding='utf-8').write(s.replace(tag,'').replace('<head>','<head>'+hook,1))
PY
# 頁面載去掉註解的 app.web.js 時：從這份副本的 app.js 現做（不可直接複製根目錄那份，那份連正式專案）
if grep -q 'src="app.web.js' "$OUT/index.html"; then node -e "const f=require('fs'),d=process.argv[1];f.writeFileSync(d+'/app.web.js',require(process.argv[2]).webApp(f.readFileSync(d+'/app.js','utf8')))" "$(cd "$OUT" && pwd)" "$S/scripts/web-app.js"; fi
# 正本預設開新首頁（2026-12-31）；這套情境先一律關掉驗舊首頁，HOME_ON=1 再驗新首頁
if [ "$REV" = WORKTREE ]; then for f in app.js app.web.js; do sed -i '' "s/const HOME_STAGE = '[a-z]*'/const HOME_STAGE = 'off'/" "$OUT/$f"; done; fi
# HOME_ON=1：新首頁一律開著（只在這份副本；正本的開關不動），讓同一套情境也驗新首頁（2026-12-31）
if [ "${HOME_ON:-}" = 1 ] && [ "$REV" = WORKTREE ]; then
  cp -R "$S/ui" "$OUT/"; rm -rf "$OUT/ui/reader/dev"
  for f in app.js app.web.js; do sed -i '' "s/const HOME_STAGE = 'off'/const HOME_STAGE = 'param'/;s/HOME_STAGE==='param'&&new URLSearchParams(location.search).get('home')==='new'/HOME_STAGE==='param'/" "$OUT/$f"; grep -q "HOME_STAGE==='param';" "$OUT/$f"; done
fi
rm "$OUT/bible-game-v2.html"
if [ "$REV" = WORKTREE ]; then git -C "$S" rev-parse --short HEAD > "$OUT/SOURCE"; echo "+worktree" >> "$OUT/SOURCE"; else git -C "$S" rev-parse --short "$REV" > "$OUT/SOURCE"; fi
echo built "$OUT"
