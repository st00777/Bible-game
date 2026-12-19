# 可靠性隔離測試環境（R1–R4，2026-12-18）

不連正式 Firebase、不碰真實玩家資料。假資料庫存在瀏覽器 localStorage。

- `build.sh <輸出資料夾> <git 版本|WORKTREE>`：把遊戲複製一份，拿掉 GA 與 Firebase SDK，換成 `fake-firebase.js`。
- 在輸出資料夾 `python3 -m http.server 8771 --bind 127.0.0.1`，開 `harness.html` 自動跑 S1–S6 情境（雲端拒絕寫入、斷網＋中途關閉、換帳號、訪客轉移、重複送出／逾時、多分頁、多裝置）。
- 開 `index.html` 是手機測試版：上方黃條＋左下 🧪 面板（切正常／斷網／雲端拒絕寫入、登入測試甲乙、看對帳數字）。手機開飛航模式會自動切成斷網。
- ⚠️ 不要在正式網域（st00777.github.io）跑：面板的「清空全部測試資料」會清該網域 localStorage（羊圈守夜存檔 key 有保留，但仍不要冒險）。
