# 可靠性隔離測試環境（R1–R4，2026-12-18）

不連正式 Firebase、不碰真實玩家資料。假資料庫存在瀏覽器 localStorage。

- `build.sh <輸出資料夾> <git 版本|WORKTREE>`：把遊戲複製一份，拿掉 GA 與 Firebase SDK，換成 `fake-firebase.js`。
- S7、S8、S11、S13b、S13c 要和舊版對照：再跑一次 `build.sh <輸出資料夾>/base origin/main`（或指定的舊版本）。
- 2026-12-22 起假資料庫遇到 `undefined` 會丟錯、整筆不寫，和真的 SDK 相同；S10–S17 驗早期訪客補送、重置、雲端不被清空、閱讀勳章。
- 在輸出資料夾 `python3 -m http.server 8771 --bind 127.0.0.1`，開 `harness.html` 自動跑 S1–S6 情境（雲端拒絕寫入、斷網＋中途關閉、換帳號、訪客轉移、重複送出／逾時、多分頁、多裝置）。
- **建議用無畫面 Chrome 自動跑**：`node tools/reliability/run-headless.js <輸出資料夾> [情境,…]`，全套約 1–2 分鐘。用一般視窗跑時，分頁沒在最前面會被放慢，可能卡很久。S7、S7b、S8 的 `base` 要用 12/19 修復前的版本（`31155f3`），其餘用 `origin/main`。
- 2026-12-27 起 S20–S37 驗存檔修復版（兩邊都存失敗、默想最後一版）：`__fake.phoneFull = true` 讓手機一律寫不進、`__fake.failPath = /正規式/` 只拒絕某幾種寫入（不會觸發恢復連線）。對修復前的版本跑會失敗，用來證明測得到。
- 開 `index.html` 是手機測試版：上方黃條＋左下 🧪 面板（切正常／斷網／雲端拒絕寫入、登入測試甲乙、看對帳數字）。手機開飛航模式會自動切成斷網。
- ⚠️ 不要在正式網域（st00777.github.io）跑：面板的「清空全部測試資料」會清該網域 localStorage（羊圈守夜存檔 key 有保留，但仍不要冒險）。
