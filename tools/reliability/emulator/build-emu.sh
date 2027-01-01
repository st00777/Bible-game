#!/bin/bash
# 用法：build-emu.sh <輸出資料夾>
# 用目前工作樹做一份「真 Firebase 套件＋本機模擬器」測試副本：專案名改成 demo-reltest（demo- 開頭的專案只能連模擬器），
# 並在初始化後改連 127.0.0.1 的 Firestore（經 netproxy.py 的 8081 轉到模擬器 8080）與 Auth（9099）模擬器。輸出裡若還留有正式專案名就中止。
set -e
OUT=$1; R=$(cd "$(dirname "$0")" && pwd); S=$(cd "$R/../../.." && pwd)   # 取腳本所在的這份 repo
rm -rf "$OUT"; mkdir -p "$OUT/shared"
for f in app.js core.js content.js schedule.js shared/feedback-schema.js bible-game-v2.html; do cp "$S/$f" "$OUT/$f"; done
if grep -q 'src="content/index.js' "$OUT/bible-game-v2.html"; then cp "$S/content-loader.js" "$OUT/"; node "$S/scripts/build-content.js" --out "$OUT/content"   # 分卷只在這個庫外資料夾產生
elif grep -q 'src="content-loader.js' "$OUT/bible-game-v2.html"; then cp "$S/content-loader.js" "$OUT/"; fi   # 整包過渡版（A4）
cp -R "$S/img" "$OUT/"; cp -R "$S/ui" "$OUT/"; rm -rf "$OUT/ui/reader/dev"; cp "$R/emu-helper.js" "$OUT/"
python3 - "$OUT" <<'PY'
import sys,re
out=sys.argv[1]
a=open(out+'/app.js',encoding='utf-8').read()
i=a.index('const firebaseConfig = {'); j=a.index('const auth = firebase.auth();')+len('const auth = firebase.auth();')
a=a[:i]+"""const firebaseConfig = { apiKey: "demo-key", authDomain: "demo-reltest.firebaseapp.com", projectId: "demo-reltest" };
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
db.useEmulator('127.0.0.1', 8081);   // 經過 netproxy.py（停掉它＝斷網）
const auth = firebase.auth();
auth.useEmulator('http://127.0.0.1:9099', { disableWarnings: true });"""+a[j:]
assert 'bible-game-bcb84' not in a and 'AIzaSy' not in a
open(out+'/app.js','w',encoding='utf-8').write(a)
h=open(out+'/bible-game-v2.html',encoding='utf-8').read()
h=h.replace('<script async src="https://www.googletagmanager.com/gtag/js?id=G-HZ3EGYB8BB"></script>','')
h=h.replace('<head>','<head>\n<!-- 模擬器測試副本：真 Firebase 套件、只連本機模擬器（demo-reltest） -->\n<script src="emu-helper.js"></script>',1)
assert 'googletagmanager' not in h and 'bible-game-bcb84' not in h
open(out+'/index.html','w',encoding='utf-8').write(h)
PY
# 頁面載去掉註解的 app.web.js 時：從這份副本的 app.js 現做（不可直接複製根目錄那份，那份連正式專案）
if grep -q 'src="app.web.js' "$OUT/index.html"; then node -e "const f=require('fs'),d=process.argv[1];f.writeFileSync(d+'/app.web.js',require(process.argv[2]).webApp(f.readFileSync(d+'/app.js','utf8')))" "$(cd "$OUT" && pwd)" "$S/scripts/web-app.js"; fi
rm "$OUT/bible-game-v2.html"
grep -rl "bible-game-bcb84" "$OUT" --include=*.js --include=*.html && { echo "留有正式專案名，中止"; exit 1; }
echo built "$OUT"
