# 介面卡 A｜內容拆分、檔案版本標記、載入備援

> 狀態：**CC 正式審核通過（2026-12-27）。A1 完成；A2 已生效、施工看 [`A2.md`](A2.md)；A3 看 [`A3.md`](A3.md)，A2 審過後開工。**施工：叩叩（標「CC」的除外）。這不是部署授權。
>
> **審核做了什麼**：CC 用另寫的程式實算一次。329 章、28 卷都歸得了卷；照順序組回來逐章逐型別相同；沒有不能存成 JSON 的內容；整包在目錄之後載入不會報重複宣告，讀到的是整包那份。最大一卷 98,252、首次下載估算 300,697，和卡裡數字吻合（差 0.1%）。
>
> **審核後改的**：①A1 獨立成一張卡，不動 `package.json`、不提交產物 ②補上產物格式（原卡沒寫） ③大小一律寫明是壓縮後 ④更新首次下載估算：存檔修復版會多 7,486，見第 5 節第 3 條。
> 常設規則 [`team-and-handoff.md`](../../agents/team-and-handoff.md)；總表 [`README.md`](README.md)。
> 出處：叩叩讀取點盤點 [`02-content.md`](../phase8-preflight-kouko/02-content.md)（以下只寫結論與改動）、phase8-handoff 8.1.1 A、8.4、8.5、8.7。
> 行為以 `dev` 9f62453 為準。存檔修復會讓行號移動，所以一律用函式名與唯一字串定位。

## 1. 起點

| 項目 | 內容 |
|---|---|
| 固定方向 | 第三階段滿版封面、第八階段章畫、新版閱讀頁、PR #317 第 9 版（試作 `4441d17`、交接 `7d78eee`）只當設計基準：不合併，也不複製它的目錄與分卷（它停在民 36） |
| 底 | 含存檔修復版的最新 `dev`。PR 說明寫下實際 SHA |
| 分支 | `codex/p8a-content-split` → `dev`，**審過先停**，James 同意上線才合。三個 PR：A1 產生器（單獨先做，見 `A1.md`）、A2 讀取分流、A3 版本與備援；A2、A3 **同一版上線** |
| 工作樹 | `~/bible-work/kk-p8a` |
| 玩家看到 | 沒有差別。首次下載變少要等分卷公開；過渡期（A4）不會變少 |
| 不做 | 不改任何內容文字（K19，發現錯字另列）、不加存檔欄位、不啟用 `rev`、不動新首頁 |

## 2. 可以動的檔案與函式

| 檔案 | 範圍 | PR |
|---|---|---|
| `scripts/build-content.js`（新） | 從 `content.js`＋`schedule.js` 產生全部產物；`--check` 只比對不寫檔。格式以 `A1.md` 第 4 節為準 | A1 |
| `content/index.js`、`content/vol/*.json`（新，產物） | 只由腳本產生，不手改。**A1、A2、A3 都不提交**（版本庫公開，推分支就等於公開）；怎麼供應，上線前由 James 核准 | 上線時 |
| `content-loader.js`（新） | 第 4 節的 `ContentStore` | A2 |
| `core.js` | `getChapter`、`resetChapterIndex`、`pickDefaultChapterFrom`、`todayChapterFor`、`findCurrentItem`、`reviewChapters`、`choiceEmoji`；新增 `getChapterInfo`、`allChapterInfo`、`registerChapters` 並匯出 | A2 |
| `app.js` | `initApp`、`proceedToChapter`、`renderCalGrid`、`syncDayMismatch`、`renderDayInfoBar`、`confirmDaySelection`、`renderBookDetail`、`unlockAllItems`、`renderDiaryList`、`filterDiary`、`showDiaryDetail`；`selectChapter` 前新增 `openChapter` | A2 |
| `bible-game-v2.html` | 搜尋 `<!-- 載入外部內容檔案 -->` 起的外部 `<script>` 標籤；日期卡下方一個等待說明；對應的一段樣式 | A2、A3 |
| `package.json` | 加 `build:content`、`check:content-build` | A2 |
| `test/content-split.test.js`（新）、第 6 節列出的斷言 | — | 各自 |

**產物公開這件事（12/27 查清）**：拆分檔是 `content.js` 的另一種排法，沒有新文字；`content.js` 本來就在公開版本庫和正式站上。但它仍是**多一份公開副本**，而且裡面有還在等授權的經文，也更容易被單獨抓走。James 給 A1 的原則是「不得額外公開尚未取得放行的內容」，A2、A3 照同一條。**James 2026-12-27 決定：授權確認前走過渡做法——新程式上線、仍讀整份內容檔、分卷不公開**，做法見 [`A4.md`](A4.md)。日後要公開分卷，再由 James 從「放進 `main`」或「發布時才產生」選一種。

## 3. 不可以動

`content.js`、`schedule.js`、`deploy.sh`、`public/**`、`test/hosting-allowlist.test.js`、`tools/reliability/**`、`firebase.json`、經文與凍結腳本，以及 team-and-handoff 第 3 節列的存檔與帳號函式。

**紅區裡可以替換的重畫呼叫：這張卡沒有。** `doReset` 裡的 `selectChapter(CHAPTERS[0].chapter);` 由 CC 改（第 4 節）。

## 4. 正式接口

### 4.1 三種狀態（回答 8.1.1 第 1 題）

| 狀態 | 怎麼判斷 | 玩家看到 |
|---|---|---|
| 沒有這章 `none` | 目錄查不到 | 和現在相同：「⏳ 遊戲內容準備中」、🔜 |
| 有、還沒載到 `listed` | 目錄有，整章沒有 | 章名＋「正在翻開這一章…」，下方內容先收起 |
| 載不到 `failed` | `load()` 三條路都失敗 | 「這章還沒載入，請再試一次」＋重試鈕；正在讀的章與草稿不動 |
| 可以讀 `ready` | 整章在手上 | 和現在相同 |

**載不到絕不能當成「沒有這章」**：月曆不變 🔜、今日章不跳到別天。

### 4.2 名稱、輸入、輸出

| 名稱 | 誰 | 輸入 → 輸出 | 規則 |
|---|---|---|---|
| `getChapter(ch)` | 已存在，改內部 | 章代碼 → 整章或 `null` | `10`、`'10'`、`'ACT10'` 三種寫法照舊。還沒載到回 `null`，**不可回目錄物件** |
| `getChapterInfo(ch)` | 新 | 章代碼 → 目錄物件或 `null` | 有 `CHAPTER_INDEX` 用目錄；沒有就用整包 `CHAPTERS`（Node 測試、舊頁面） |
| `allChapterInfo()` | 新 | → 照正本順序的陣列 | 取代 `CHAPTERS[0]`、`CHAPTERS.forEach` |
| `registerChapters(list)` | 新 | 整章陣列 → 無 | 載入器用；重複登記同一章不出錯 |
| `ContentStore.status(ch)` | 新 | → `'none'｜'listed'｜'ready'` | 同步 |
| `ContentStore.load(ch)` | 新 | → `Promise<{ok:true}｜{ok:false,reason:'none'｜'network'}>` | 不丟例外；同一卷共用一次請求；失敗的請求要清掉才能重試 |
| `ContentStore.loadWhole()` | 新 | → 同上 | 整包備援，同一頁最多注入一次 |
| `openChapter(ch, after)` | 新 | → `Promise<'opened'｜'none'｜'failed'｜'stale'>` | 見 4.4 |
| `CHAPTER_INDEX` 等目錄資料 | 新 | — | 見 4.3 |

**CC 要先做**（存檔修復合併之後、A2 開工之前，一個小提交）：
1. `doReset`：改成 `openChapter(allChapterInfo()[0].chapter)`，並保留前一行 `_reflDraftOwner = null;`。A2 合併前先在 A 分支上做，不單獨進 `dev`。
2. `_runSettle`：目錄還沒就緒時先等 `ContentStore` 的就緒承諾，再決定畫面；等不到維持現在的「登入比平常久＋重新整理」。
3. 合併前補 `deploy.sh`、公開白名單、`public/`、隔離建置與 `tools/reliability` 的檔案清單。

### 4.3 整包備援怎麼載才不會「重複宣告」（回答第 3 題）

- 目錄檔用 **`globalThis.名稱 = …`** 掛資料，不用 `const`。這和 `schedule.js` 現在的寫法相同（`test/schedule.test.js`「快取混搭」已守著）。之後再載入 `content.js` 的 `const` 不會報錯，既有函式也會讀到新的那份；12/27 用 Node 驗過這個語意。`content.js` 自己載兩次則一定報錯，所以 `loadWhole()` 只能注入一次。
- 目錄要掛：`GAME_VERSION`、`SUPPRESS_VERSION_POPUP`、`AI_FALLBACK_TEXT`、`VERSION_NOTES`、`BIBLE_LINKS`、`BOOK_INTRO`、`BOOKS`、`CHARACTERS`，加上新名稱 `CHAPTER_INDEX`、`CONTENT_VOLUMES`。**不掛 `CHAPTERS`**，免得目錄被當成整章。
- 每章目錄欄位：`chapter`（數字就是數字）、`sceneEmoji`、`reflectionTitle`、`baseItem`、`bonusItem`、`vol`。**不放 `verse`、`verseRef`**：現行首頁用不到，放了會多約 16 KB（第 5.3 節）。
- 整包載入後呼叫 `resetChapterIndex()`，之後以整包為準。

### 4.4 先拿到整章才切換（回答第 2 題）

8.1.1 寫的「先清空默想、再查章節」**在 9f62453 已修好一半**：`selectChapter` 現在先查，查不到就什麼都不動。還沒修的是 `proceedToChapter`：不管開不開得成，都會設心情並呼叫 `enterFocusMode`。

`openChapter(ch, after)`：
1. 記下序號、`_authSeq`、`getStateOwner()`。`none` 直接回 `'none'`。
2. `ready`：**同步**執行 `selectChapter(ch)` 與 `after()`，行為和現在一樣。
3. `listed`：顯示等待說明，不清選項、不清默想、不進焦點模式；載到後核對序號、`_authSeq`、歸屬都沒變，才切換。變了回 `'stale'`，什麼都不做。
4. 失敗：顯示重試，留在原章。

`proceedToChapter` 的「放回心情 → 焦點模式 → 捲動」整段放進 `after`。`initApp` 開今日章也走 `openChapter`；**第一章還沒載到時，要把日期卡以下的內容收起來**：否則 `selectedChapter` 是空的，玩家仍可能按到「我已經讀過這章了」先拿 15 分。做法可比照 `day-mismatch`，用另一個 class。

### 4.5 每個讀取點用哪一種

| 目錄就夠 → `getChapterInfo` | 要整章 → `getChapter` |
|---|---|
| `core.js`：`pickDefaultChapterFrom`、`todayChapterFor`、`findCurrentItem`、`reviewChapters`、`choiceEmoji` | `selectChapter`、`toggleGuideStep`、`interactHintText`、`_interactFinish`、`selectChoice` |
| `app.js`：`renderCalGrid`、`syncDayMismatch`、`renderDayInfoBar`（兩處）、`confirmDaySelection`、`renderBookDetail`、`unlockAllItems` | `submitReflection`、`finalizeCompletion`、`replayReward`、`showReward`：都在本章已開啟後才執行，**不改** |
| `renderDiaryList`、`filterDiary`（只用章名與默想標題） | `showDiaryDetail`：先顯示玩家自己的文字與回應，再載那一卷補上選項、題目；載不到只在那一格寫「暫時無法載入」。載完要核對帳號與視窗還是同一筆 |

`BIBLE_LINKS`、`BOOK_INTRO`、`BOOKS`、`CHARACTERS` 的讀取點不必改。

### 4.6 失敗時的順序與時限

單卷（8 秒）→ 同一卷再試一次（8 秒，略過快取）→ 整包 `content.js`（20 秒）→ 說明＋重試鈕。逾時、404、回來的是網頁、缺章、錯卷、指紋不合都算失敗。目錄本身失敗：先載整包再開機。秒數是建議值，要改寫在 PR。

### 4.7 檔案版本標記（R2）

- 產生腳本把頁面裡自家檔案的網址寫成 `檔名?v=<內容指紋前 10 碼>`；目錄記每一卷的檔名與指紋。用相對路徑，要在 `/Bible-game/` 子路徑下能用。
- **完整指紋只綁目錄與分卷；整包 `content.js` 與 `extra.js` 不綁**（2026-12-27 A3 複審補正）。GitHub Pages 不理會 `?v=`，更新內容後，舊頁面拿到的是新檔；整包是最後一道備援，綁了指紋就會連備援一起被擋，今日章打不開。這兩個檔只用結構檢查判斷。
- **舊頁面＋新 `app.js`**：舊頁面自己載了整包，沒有 `CHAPTER_INDEX`，走整包同步路徑，不得出錯。
- **新頁面＋舊 `app.js`**：`?v=` 會大幅減少，但不能保證沒有。新 `app.js` 開頭掛一個版本記號；頁面在 `app.js` 之後、開機之前檢查，沒有記號就先把整包載進來再開機。做法可以換，但結果要是「打得開、可以完成」。
- `GAME_VERSION`（給玩家看的版號）與檔案指紋分開。

## 5. 要做的事與驗收

1. 腳本跑兩次，產物逐位元組相同；沒有漏卷、孤兒檔。
2. 把目錄與各卷組回去，329 章（依當時 `dev` 為準）逐欄、逐字、逐型別與 `content.js` 相同；八張附表也相同。故意改一字、改一個章代碼型別、改公告，`--check` 都會失敗。
3. 首次下載上限 **320,000 位元組**（Node `gzipSync` 預設壓縮；算 HTML、`app.js`、`core.js`、`schedule.js`、`shared/feedback-schema.js`、載入器、目錄、**最大的一卷**；不含 Firebase、字型、GA）。12/27 在 9f62453 的估算：不放經文 301,043；放經文 317,041，還沒算載入器就只剩 2,959。**存檔修復版（PR #330）會再多 7,486**，**實測（462ac8f）311,521**，離上限只剩 8,479，載入器還沒算。所以人物冊與書卷導讀延後載改成必做，見 [`A3.md`](A3.md)。
4. 每個分卷**壓縮後** ≤100,000 位元組，超過就拆成兩檔，目錄記章在哪一檔（創世記現在 98,252；詩篇 150 章一定會超過）。
5. 之後快到上限時的處理順序：先把 `CHARACTERS`（約 8 KB）、`BOOK_INTRO`（約 17 KB）移成按需要才載；仍不夠再問 James。測試在 310,000 時提醒、320,000 時失敗。
6. 正常開啟只載目錄與今日那一卷，不載整包、不載別卷。
7. 慢載時：連點兩章、換章、登出、換人、關日記，都只有最後一次有效；原章的默想、選項、已讀狀態都在；`chapter_select`、`focus_enter` 各只記一次。
8. 第一章還沒載到時，按不到讀完、選項、完成；XP 不變。
9. 四種故障各走一次：單卷壞、目錄壞、全部壞、讀到一半斷線。讀到一半斷線**可以照常完成**（存檔結果以存檔修復版為準）；全部壞且還沒開始時，完成數是 0。
10. 合併日兩章都能開；用假排程測「合併日跨兩卷」（2027-08-01、2028-09-05 會發生），一卷壞不影響另一章。
11. 混版兩個方向都打得開並能完成一章；整包回退後舊日記可看、獎勵不重發。
12. 用同一批合成存檔，拆分前後的首頁、書卷頁、衣櫃、日記、領獎畫面逐像素相同。
13. 弱網（1.6 Mbps、處理器慢 4 倍、5 次交錯）：可以按開始的時間不比拆分前慢。

## 6. 會擋下的測試與等嚴的新斷言

| 測試 | 寫死了什麼 | 改成 |
|---|---|---|
| `html-structure.test.js`「app.js 可編譯…」 | `<script src="app.js" defer></script>` | 恰好一個 `app.js` 標籤、有 `defer`、`?v=` 等於檔案實際指紋 |
| `core.test.js`「app.js 不再自己定義…」 | `<script src="core.js"></script>` | 恰好一個、`?v=` 正確、排在目錄之前 |
| `schedule.test.js`「schedule.js 以 defer 載入…」 | 標籤裡要有 `content.js` | 去掉 `?v=` 再比；順序 `schedule.js` → `content/index.js` → `content-loader.js` → `app.js`，全部 `defer`；頁面不再直接載 `content.js`，但載入器裡有它的備援路徑 |
| `day-mismatch.test.js` 假環境 | 只給 `getChapter` | 加 `getChapterInfo`，斷言一條不減 |
| `refl-draft.test.js`「重置進度…」 | `selectChapter(CHAPTERS[0].chapter)` | `openChapter(allChapterInfo()[0].chapter)`（CC 改） |
| `isolated-preview.test.js`、`hosting-allowlist.test.js` | 檔案清單 | CC 改；叩叩在 PR 列出全部新公開檔 |

其他測試若紅，先問，不自行放寬。

## 7. 關閉、失敗、回退

- 這一包沒有開關。回退＝頁面的標籤改回整份 `content.js`；產物留著，已開的分頁還讀得到。不搬資料，不必處理玩家資料。上線前要實際演練一次。
- 過渡期（A4）每週內容流程不變。要不要多一步重產，等分卷公開方式定案再寫。

## 8. 交件

team-and-handoff 第 6 節全部；另附：產物清單與大小表、等價比對結果、四種故障與兩種混版的請求順序、弱網前後對照、回退演練紀錄。

## 9. 還沒答完的

| 問題 | 誰答 |
|---|---|
| 上線日期。8.2 要求排在申命記第二批之後；申 3–14 已於 12/27 上線（內容到 2027-01-28），剩下看下一批內容哪天發 | CC 排、James 同意 |
| 整包備援在 LINE 內建瀏覽器、慢網路下 20 秒夠不夠 | 真機量過再定（CC） |
