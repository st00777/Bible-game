# 模擬器驗證（真 Firebase 套件＋本機 Firestore／Auth 模擬器）

用真的 Firebase 網頁套件（9.22.2）跑遊戲，但只連這台電腦上的模擬器。專案名是 `demo-reltest`：`demo-` 開頭的專案只能連模擬器，連不到任何雲端專案。建置時如果輸出裡還留有正式專案名，會直接中止。

## 需要

- Java（`brew install openjdk`）
- `firebase-tools`

## 步驟

1. 準備資料夾：裡面放 `firebase.json`（只開 firestore、auth 模擬器，規則指向 repo 的 `firestore.rules`）和規則檔的副本。
2. 啟動模擬器：`PATH=/opt/homebrew/opt/openjdk/bin:$PATH firebase emulators:start --only firestore,auth --project demo-reltest`
3. 啟動斷網開關：`python3 netproxy.py`。頁面先經過 8081，再轉到 8080；停掉它就等於斷網。`DELAY=4` 可以模擬很慢的網路。
4. 建置測試副本：`bash build-emu.sh <資料夾>/site`，再用本機網頁伺服器提供這個資料夾。
5. 模擬兩支手機：分別用 `http://127.0.0.1:<port>/` 和 `http://localhost:<port>/` 打開。兩個網址的本機資料互相獨立。
6. 頁面裡用 `__emu.login('A')`、`__emu.complete(ch, 默想)`、`__emu.online()`、`__emu.pend()` 操作。
7. 雲端數字用 `python3 emu-counts.py <uid>` 查；雲端拒絕寫入用 `./set-rules.sh rules-deny.txt`，恢復用 `./set-rules.sh <repo>/firestore.rules`。

## 自動驗（2026-12-23 起）

把新版與目前正式版各建一份到 `<資料夾>/new`、`<資料夾>/old`，模擬器開著，**不要**自己開 `netproxy.py`（腳本會開關它來斷網），然後 `node run-real-sdk.js <資料夾>`。涵蓋首次登入、卡住補送、訪客重置、帳號隔離、斷網、拒絕寫入、雲端不被清空，共 22 項，約 5 分鐘。

## 注意

- `firestore().disableNetwork()` **擋不到交易**，交易照樣送得出去，不能拿來模擬斷網。要模擬斷網，就停掉 `netproxy.py`。
- AI 和 LINE 的雲端函式由 `emu-helper.js` 攔下，回假資料，測試文字不會送到正式服務。
