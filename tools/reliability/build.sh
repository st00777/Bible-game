#!/bin/bash
# 用法：build.sh <輸出資料夾> <git 版本或 WORKTREE>
set -e
OUT=$1; REV=$2; R=$(cd "$(dirname "$0")" && pwd); S=$(cd "$R/../.." && pwd)   # 取腳本所在的這份 repo（worktree 裡跑就建 worktree）
rm -rf "$OUT"; mkdir -p "$OUT/shared"
for f in app.js core.js content.js schedule.js shared/feedback-schema.js bible-game-v2.html; do
  if [ "$REV" = WORKTREE ]; then cp "$S/$f" "$OUT/$f"; else git -C "$S" show "$REV:$f" > "$OUT/$f"; fi
done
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
PY
rm "$OUT/bible-game-v2.html"
if [ "$REV" = WORKTREE ]; then git -C "$S" rev-parse --short HEAD > "$OUT/SOURCE"; echo "+worktree" >> "$OUT/SOURCE"; else git -C "$S" rev-parse --short "$REV" > "$OUT/SOURCE"; fi
echo built "$OUT"
