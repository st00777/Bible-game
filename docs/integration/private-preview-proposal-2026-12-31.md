# 私人預覽方案（已改用既有預覽站）

> ## 決定（James 2026-12-31）
> **不裝 Tailscale、不建新服務，沿用原本的預覽網址，供團隊內部驗收。** 下面三個方案不採用，只留作紀錄。
>
> **核對結果：既有預覽站沒有登入限制。** 不登入就能打開，只有不讓搜尋引擎收錄；Firebase 預覽頻道也沒有限制登入的功能。知道網址的人都看得到。
>
> 所以做法是：不該公開的不放，會碰到真資料的隔開。
>
> | 項目 | 做法 |
> |---|---|
> | 位置 | `https://bible-game-bcb84--dev-01luz2yz.web.app/next/`；根目錄的 dev 預覽照舊 |
> | 真實資料 | 隔離建置：假資料庫、不能登入、不連 AI 與分析 |
> | 同網域互相影響 | 根目錄那份連正式資料庫，手機儲存又是同網域共用；新版一律加前綴 `next:`，兩邊互相讀不到 |
> | 未放行的經文 | 7 節都不帶。民 9 少「讀這一節」；民 26 是文字版。內容檔與正式站不同時建置會失敗 |
> | 正式站 | 沒動；`HOME_STAGE` 原始碼仍是 `off` |
>
> 部署：在新版工作樹跑 `bash scripts/preview-next.sh deploy`。收掉：`bash scripts/preview-next.sh off`。

> 依據：[`cards-v9/D.md`](cards-v9/D.md) 第 5.5 節。用途：經文授權確認前，讓 James 用自己的手機實走新版。
> 狀態：**只有方案**。沒有安裝任何東西、沒有開帳號、沒有上傳檔案。Duet、會友試玩不在這份方案裡，要另外同意。

## 結論

建議**方案一：Tailscale 私人網路**。網站檔案留在這台 Mac，不上傳到任何雲端；手機裝一個 App、登入 James 自己的帳號才連得到。

| | 方案一 Tailscale（建議） | 方案二 Cloudflare Access | 方案三 Vercel 全站保護 |
|---|---|---|---|
| 沒登入的人 | 連不到這台電腦 | 每個請求先到登入頁 | 每個請求先到登入頁 |
| 檔案放哪裡 | 只在這台 Mac | 上傳到 Cloudflare | 上傳到 Vercel |
| 手機要做什麼 | 裝 App、登入一次 | 收信輸入一次性密碼 | 登入 Vercel 帳號 |
| 費用 | 個人非商業用 0 元 | 靜態請求免費；Access 免費人數官方頁沒查到 | 免費方案可開，要手動改成保護全部網址 |
| 主要缺點 | Mac 要開著 | 預覽網址與正式網址要**分開**設，漏一個就公開 | 有「分享連結」功能，誤開就能繞過 |
| LINE 內建瀏覽器 | 同一支手機連著就能開（要實測） | 要在 LINE 裡再登入一次 | 同左 |

Firebase Hosting 官方文件查不到登入限制功能，預覽頻道也沒有，所以不用。

選方案一的主要原因：經文授權還沒回覆，完整內容不必交給第三方保管，也不會因為設定漏一格就變成公開網址。

## 方案一怎麼做

| 步驟 | 誰做 | 內容 |
|---|---|---|
| 1 | James | 用自己的帳號註冊 Tailscale（個人方案），不邀別人、不分享裝置 |
| 2 | CC（James 同意安裝後） | 這台 Mac 裝 Tailscale，James 登入 |
| 3 | James | iPhone（與 Android）裝 App、登入同一個帳號 |
| 4 | CC | 用隔離建置（假 Firebase、假 AI、無分析）開本機網站，只綁 `127.0.0.1`，再用 `tailscale serve` 提供。**不開 Funnel**（那是對外公開） |
| 5 | CC | 本機網站再加一道：核對 Tailscale 附上的登入者，不是 James 就回 403 |
| 6 | CC | 跑下面的檢查，全過才把網址給 James |

**要先知道的一件事**：開 HTTPS 時，這台電腦的機器名稱會寫進公開的憑證紀錄（只有名稱，連不進來）。先把機器改成看不出用途的名稱再開。

## 給網址前、每次更新後都要過的檢查

1. 不帶登入者資訊，逐一要求首頁、程式、內容檔、經文、圖片，全部拿不到內容。
2. 用沒登入 Tailscale 的手機行動網路打開網址，連不到。
3. `tailscale serve status` 沒有任何公開（Funnel）項目。
4. 頁面走一遍，對正式 Firebase、AI、分析的請求是 0。
5. 結果只記「幾個檔、都被擋」，不寫網址與帳號。

## 測得到、測不到

| 測得到 | 測不到（留到授權後，正式站只開給 James 那一段） |
|---|---|
| 版面、觸控、鍵盤、轉向、字型、翻頁、外連回來、朗讀 | LINE 與 Google 真的登入、兩支手機真的同步、真的 AI 回應 |

隔離建置的資料是假資料，關掉分頁就清掉，不會碰到 James 的正式紀錄。

## 停用

關掉 `tailscale serve` 與本機網站就完全收回，沒有遺留的雲端檔案。

## 官方依據（2026-12-31 查）

- Serve 只分享給自己的網路、Funnel 才公開：<https://tailscale.com/kb/1312/serve>、<https://tailscale.com/kb/1223/funnel>
- 個人方案：<https://tailscale.com/pricing>；憑證名稱會公開：<https://tailscale.com/kb/1153/enabling-https>
- Cloudflare 預覽網址與正式網址要分開保護：<https://developers.cloudflare.com/pages/platform/known-issues/>；一次性密碼：<https://developers.cloudflare.com/cloudflare-one/identity/one-time-pin/>
- Vercel 保護範圍：<https://vercel.com/docs/deployment-protection>
- Firebase Hosting 設定項目：<https://firebase.google.com/docs/hosting/full-config>
