# 介面卡 B｜共用底層：首頁通知與換裝（B1）、視窗無障礙（B2）、CC 先拆的函式（B-CC）

> 狀態：B-CC、B1 已審過合併（12/29，[B1 複審](../home-changed-b1-review.md)）；**B2 已審過合併（12/29，[B2 複審](../dialog-a11y-b2-review.md)）**，**三包已於 12/29 上正式站（`main` 440df5d，版號 2026.12.29），自動與真機終驗都過（James 12/30）**，見[上線卡](../../release-card-b-2026-12-29.md)。常設規則 [`team-and-handoff.md`](../../agents/team-and-handoff.md)；總表 [`README.md`](README.md)。
> 行為以 `dev` 9f62453 為準；存檔修復、A 合併後會移動，請用函式名與唯一字串定位。

## 1. 起點

| 項目 | 內容 |
|---|---|
| 固定方向 | 第 9 版（試作 `4441d17`、交接 `7d78eee`）是設計基準，不合併、不複製它的計分、假帳號、存檔、AI、求助、測試入口。這一包**舊畫面看不出差別** |
| 底 | A 的過渡組合（A2＋A3＋A4，仍讀整份內容檔）已合併、已上線的最新 `dev`。B 沒有用到分卷，不必等分卷公開；但驗收要用 `whole`，並在本機用 `split` 跑一次 |
| 順序 | **B-CC（CC）→ B1（叩叩）→ B2（叩叩，疊在 B1 上）**，三個合成同一版上線 |
| 分支 | `fix/p8b-session-split`（CC）；`codex/p8b1-home-notify` → `dev`；`codex/p8b2-dialog-a11y` → B1 已合併，直接從最新 `dev` 開、對 `dev` |
| 已經做好、不要重做 | 每章一份默想草稿（`keepReflDraft`／`restoreReflDraft`，只在記憶體、按人＋章）；日期不符時收起內容（`syncDayMismatch`） |

## 2. 可以動的（叩叩）

| 包 | 檔案與函式 |
|---|---|
| B1 | `app.js`：新增 `homeChanged`、`onHomeChanged`、`applyWear`；改 `refreshHome`、`saveWardrobe`、`markAsRead` 與 `unlockAllItems` 裡的重畫那一行；第 3 節列出的紅區重畫行。`test/home-changed.test.js`（新） |
| B2 | `app.js`：`openOverlay`、`closeOverlay`、`renderAchievementCard` 結尾兩行、新增 `_syncDialogs`、`_topDialog`。`bible-game-v2.html`：19 個 `.overlay` 與 `#month-picker-overlay` 的對話框標記屬性。`test/dialog-a11y.test.js`（新）。複審時 CC 另加：容器不畫框的一條 CSS、`closeMoreMenu` 把焦點還給「⋯」、隔離預覽建置器的比對字串 |

## 3. 不可以動，以及紅區裡允許替換的重畫行

紅區照 team-and-handoff 第 3 節。**只有下面四處可以換，存檔與計分那些行一個字都不動。**

| 函式 | 現在的字串 | 換成 |
|---|---|---|
| `loadFromFirestore` | 連續三行：`if (typeof renderAvatar === 'function') renderAvatar();`、`…renderChapterGrid();`、`…renderCalendar();` | `homeChanged('cloud');` |
| `storage` 監聽 | `renderAvatar(); renderChapterGrid(); renderCalendar();`（外層的 `if (typeof renderAvatar …)` 保留，`main-doc-sync` 靠它切段） | `homeChanged('tab');` |
| `finalizeCompletion` | `renderAvatar();`＋`renderChapterGrid();`，緊接在 `track('complete_devotional'` 之前 | `homeChanged('complete');` |
| `doReset` | `renderAvatar();`＋`renderChapterGrid();`，緊接在 `_reflDraftOwner = null;` 之前 | `homeChanged('reset');` |

`_syncMainDoc` 裡的新掛點由 CC 寫（第 4.3 節第 7 項）。

## 4. 正式接口

### 4.1 B1：`homeChanged(reason)`

- 做兩件事，順序固定：①照舊畫舊首頁：`renderAvatar()`、`renderCalendar()`；②逐一通知訂閱者。`renderChapterGrid()` 就是 `renderCalendar()`，不必畫兩次。
- `onHomeChanged(fn)` → 回傳取消函式。訂閱者只收到 `reason`，資料要自己重新要一份（K41）；某個訂閱者出錯不得影響別人與存檔。
- **不存檔、不改 `state`、不送埋點。**
- 主畫面沒顯示、`#login-busy` 存在、`_ownerDrifted()` 為真時，直接略過。
- **不會變成迴圈**（回答 8.1.1）：`renderAvatar()` 會呼叫 `ensureTitleItems()`，它補完稱號就 `saveState()`，存完同步又會通知。第二輪時 `ensureTitleItems()` 找不到缺的就直接返回，所以會停。另加一道保險：`homeChanged` 執行中又被呼叫，只記下「再跑一次」，最多補跑一次。順序因此是「補發 → 存檔 → 通知」，訂閱者看到的是補完的狀態。
- `refreshHome()` 保留原本五件事，最後通知訂閱者一次，不重畫兩遍。
- **刻意不順手修**：雲端同步後，舊首頁的出席燈、日期卡、日曆入口現在不會跟著更新（`loadFromFirestore` 沒畫）。這是既有行為，改了就不是「畫面相同」。CC 另列小修。

### 4.2 B1：`applyWear(changes)`

| 項目 | 規格 |
|---|---|
| 輸入 | 物件，鍵只能是 `hat`、`body`、`item`、`bg`、`title`（手持是 `item`），值是字串。可一次一件，也可多件 |
| 做的事 | 和現在的值相同就略過；不同才寫 `state`，登入者加 `_wornDirty.add(欄位)`；**有任何一件變了才**呼叫一次 `saveState()` 與 `homeChanged('wear')` |
| 輸出 | `{ changed: ['hat', …] }`。未知的鍵、`undefined`、`null`：丟掉並回空陣列 |
| 卸下 | 由呼叫端給「沒穿時的值」：帽、手持、稱號 `''`，衣服 `🧑`，背景 `🌿`（K38） |
| 埋點 | 自己不送。`saveWardrobe` 照舊每次按儲存送一筆 `equipment_change`，不論有沒有換 |

`saveWardrobe` 改成：先照舊用 `wardOpened` 篩出玩家真的動過的部位，再交給 `applyWear`。`applyWear` 要寫在 `function saveWardrobe()` 與 `// ══ DEV MODE` 之間，測試才切得到。

### 4.3 CC 要先做（B-CC；接在存檔修復版後面，不重做它的內容）

舊畫面照舊；新版 C2b 只呼叫這些。**正本仍是舊畫面那組變數與 `#refl-text`**，新畫面是另一個遙控器，不另存一份。

| # | 名稱 | 輸入 → 輸出 | 規格 |
|---|---|---|---|
| 1 | `setReflDraft(text)` | 文字 → 無 | 寫進 `#refl-text`，第一次寫時記 `_reflEditStart`。草稿保留沿用現有函式 |
| 2 | `confirmChoice(k)` | `'A'`–`'D'` → 布林 | 從 `selectChoice` 的第二次點擊抽出：設 `choiceConfirmed`、`sessionChoice`、送 `choice_confirm`、解鎖完成鈕。已確認、沒有這個選項回 `false`。舊畫面改呼叫它 |
| 3 | `setSessionMood(v)` | 五個既有選項之一或 `null` → 無 | 其他值不收。`null`＝先不說，不留任何痕跡 |
| 4 | `saveReflection()` | → `Promise<{ok, where}>`，`where`＝`cloud`／`phone`／`guest`／`none` | 包在存檔修復版的 `saveReflVersion(text)` 外面（它回 `'cloud'`／`'phone'`／`false`，同樣的字沿用同一個識別碼），不另寫一份。文字沒變不另存；`submit_reflection` 每次開章只送一次。訪客回 `guest`，畫面不得說已保存。換章、換人後回 `ok:false` |
| 5 | `askCompanion()` | → `Promise<{status, text}>`，`status`＝`ok`／`fallback`／`stale`／`save-failed` | 先 `saveReflection()`，成功才送 AI。帶請求序號；換章、換人、已完成、玩家選了直接完成，一律 `stale`：**不寫 `lastAiResponse`、不送 `ai_response_received`**。逾時用 `AI_FALLBACK_TEXT`。**逾時 `AI_TIMEOUT_MS = 10000`**，從送出 AI 請求起算、含收完內容，不含先存默想；逾時要真的中斷請求。`ai_response_received` 逾時時多帶 `timedOut: true` |
| 6 | `completeChapter()` | → `Promise<{ok, reason}>` | 取消還在等的 AI → `finalizeCompletion()`（存最後一版、清空詢問、連點上鎖都在它裡面；回 `true`＝真的完成，`false`＝玩家取消、默想存不進、或途中換章換人）。**沒呼叫過 `askCompanion` 就不會有任何 AI 請求。** 雙重失敗、清空詢問、連點上鎖沿用存檔修復版 |
| 7 | 同步後通知 | — | `_syncMainDoc` 每一輪之後，另接一條 `homeChanged('sync')`，畫面出錯不影響存檔（K41） |
| 8 | 領獎交接 | `setRewardPresenter(fn)` | 有登記就把 `{item, bonus, newTitles, chapter, shareText}` 交給它；沒登記或它丟例外，走原本的 `showReward`。`reward_view`、`title_unlocked`、`_focusRewarded` 照送。`_currentStep` 也要認得新的領獎畫面，否則離開步驟會記錯 |
| 9 | 離開領獎 | `leaveReward()`；內部有 `holdAchievements()`、`releaseAchievements()` | 新領獎畫面開著時，成就照常判定、照常存，只把儀式排在後面。`leaveReward()` 補上 `closeReward()` 原本做的事：送 `reward_close`、離開焦點模式（`focus_exit`）、放行成就，**成就播完**才問個人資料。畫面被收掉時也要放行。舊畫面不受影響 |
| 10 | 本章進行狀態 | — | 換到別章再回來時，除了默想，也把「已確認的選擇、互動結果、心情、已讀」按人＋章放回，不重送埋點。第 9 版合併日兩章各自續讀靠這個；**文字草稿已經有了，不重做** |
| 11 | LINE 登入不等圖片 | — | `handleLineCallback()` 改在開機流程**最後**呼叫，不等整頁 `load`。不能更早：它會先清掉網址的 `code`，開機那段還要讀它才知道該顯示哪個畫面 |
| 12 | 成就彩帶 | — | 程式呼叫的 `showConfetti` **不存在**（實際叫 `launchConfetti`），所以現在成就儀式沒有彩帶，和 K30 的敘述不同。**James 12/28 同意修**：改叫 `launchConfetti()`，每張新解鎖的成就卡放一次；從成就頁回顧舊徽章不放 |
| 13 | 存檔狀態 | `saveStateNow()` → `'saved'`／`'phone'`／`'unsaved'`／`'checking'`／`'guest'`／`null`；文字用 `SAVE_TEXT` | 存檔修復版已提供。CC 在 B 另接一條通知：狀態變了就 `homeChanged('save')`。新畫面只讀，不自己判斷「存好了沒」；`null`＝這一頁還沒完成過任何章，不顯示 |

第 4–6 項的埋點意義會變，CC 同時寫 `docs/metric-changelog.md`：新版「送默想」不等於「看了 AI」。

**實際接口（B-CC 已做，B1、C2b 照這裡用；和上表不同時以這裡為準）**

- `askCompanion(onSaved)`：`onSaved(where)` 在默想存好、開始等 AI 時呼叫。回 `ok`、`fallback` 以外的，都沒有回應可以顯示。`_reflSentText`＝目前這一則回應針對的那一版文字；和輸入欄不同就要標「針對你前一版寫的」。
- **離開閱讀畫面時，C2b 要自己呼叫 `cancelCompanion()`**。退出焦點模式不會取消（舊畫面離開後回應仍會出現在下方，維持原樣）。
- `completeChapter()` 的 `reason`：`''` 成功、`done` 早已完成或途中在別處完成（沒有發獎，不會交出領獎畫面）、`choice` 情境題沒確認、`busy`、`cancelled` 玩家選回去寫、`save-failed`、`moved` 換了章或人，或登入還沒確認完（最先判斷，優先於 `done`；確認後再按一次即可）。
- 寫過默想又清空再完成，一定先問一次；切到別章再回來也記得。
- `setRewardPresenter(fn)`：`fn` 要同步畫好；丟例外就退回原本的領獎畫面。畫面拆掉要呼叫 `setRewardPresenter(null)`，成就才會放行。
- **換章以前先呼叫 `leaveReward()`**。直接換章只會放行成就與個人資料提問，不送 `reward_close`、不離開焦點模式。
- 換人時，排隊中、正在播的成就與提問全部收掉，不必由畫面處理；**新領獎畫面本身要自己收掉**，此時不要呼叫 `leaveReward()`（會直接返回）。
- 這一章在別處完成時，還沒存的那一版會自動存進默想歷史並留在輸入欄；`completeChapter()` 回 `done` 之後，同一畫面再改的字不會再存，C2b 收到就要換成已完成的樣子；C2b 不必另外補存，但換章一定要走 `openChapter()`。別的分頁換了人、這一頁還沒跟上時，`openChapter()` 會提示並回 `stale`，畫面不要自己先換。
- `finalizeCompletion()` 只有真的在這一頁完成才回 `true`。
- `homeChanged('sync')` 每一輪同步各一次；第二輪還在跑時，第一輪的就會先到。
- `saveStateNow()` 還有第七種值 `'partial'`（進度和默想都存好，但那一章雲端早有一筆沒留下文字的紀錄）；文字一樣用 `SAVE_TEXT`。

### 4.4 B2：視窗規則

1. **開著**：視窗有 `role="dialog"`、`aria-modal="true"`、名稱；焦點移到視窗容器（不是輸入框，免得手機鍵盤跳出來）。
2. **關著**：設 `inert`。現在關閉的視窗只是透明，鍵盤與讀屏仍走得進去。`inert` 要由程式在開機時設，**不能寫死在 HTML**：否則新頁面配到舊 `app.js` 時，所有視窗都會打不開。
3. **誰在最上層**：先比畫面層級（`z-index`），同層比 HTML 先後，**不是看誰後開**。實例：成就卡在領獎開著時跳出來，其實在領獎**下面**，關掉領獎才看得到。這時不可以把焦點搶過去；領獎關掉後，焦點才移到成就卡。
4. **疊兩層**：下層視窗與 `.container` 都設 `inert`。衣櫃疊在領獎上，關衣櫃後焦點回到「試穿」那顆鈕，下層恢復可用，捲動鎖保留；全部關掉才解鎖。
5. **關閉後**：焦點回到打開它的元素；元素不在了，就回到下一層視窗或頁面主區。
6. **登入擋板永遠最上**（K43）：`#login-busy` 在時，`_syncDialogs()` 不得解除任何 `inert`；擋板收掉後要重跑一次，因為 `_lockBehindBusy(false)` 會把放在 `body` 下的視窗一起解開。這個呼叫由 CC 加。
7. 焦點處理整段包起來，出錯就略過，視窗照舊開關、捲動鎖照舊解。
8. **不加 Esc 關閉**：多數視窗的關閉帶有別的動作（領獎、教學、公告、心情「先不說」會直接開章），另外評估。
9. 不用原生 `<dialog>`。更多選單 `#more-menu` 與開發者視窗不在這一包。

月份選擇器現在已走共用函式，只是樣式名稱不同；成就卡自己加 `.show`，要改成同一套（保留先算版面再顯示，避免閃動）。

## 5. 驗收

**B-CC**
1. 舊畫面完成一章（有寫、沒寫、互動章、改字）：玩家資料逐欄相同、事件序列相同（AI 10 秒內有回時；唯一例外是第 3a 條）。
2. 只呼叫 `completeChapter()`：AI 請求 0 次。AI 還在等時直接完成：立刻完成，晚回的不進紀錄。
3. LINE 回來時，讓一張圖慢 10 秒：登入時間不變。沒有角色的人失敗後仍回到有登入按鈕的畫面。
   - 3a. AI 9.9 秒回：照常顯示。10 秒沒回：顯示備用文字、可以領裝備、`timedOut: true`；之後才到的回應不改畫面、不進紀錄、不送第二筆事件。只回標頭、內容卡住，也算逾時。
   - 3b. 新解鎖成就：彩帶出現一次、每張各一次；回顧舊徽章沒有彩帶；連跳兩張時彩帶會自己清掉，不留在頁面上。

**B1**
4. 舊首頁在這些情況前後逐像素相同：開機、完成一章、雲端帶回新進度、另一個分頁完成、換裝、重置。
5. 換帳號後，訂閱者拿到的是新的人；上一個人的資料不出現。
6. 剛好跨過完走門檻時，`saveState` 次數有限、不會一直跑。
7. `applyWear` 五個欄位各測穿、卸、沒換；兩支手機同時換不同部位，兩邊都留得住。全部章節裝備逐件穿脫一次。

**B2**
8. 20 個視窗逐一打開：連按 Tab 60 次，焦點不離開視窗；關閉後回到原按鈕。
9. 全部關著時，Tab 走不到任何視窗裡的按鈕。
10. 疊層：領獎＋衣櫃、日記＋日記詳情、求助＋登入提示、領獎期間跳成就，各走一次。
11. 擋板出現時 20 個視窗都碰不到；擋板收掉後，原本關著的仍然碰不到。
12. 故意讓焦點函式丟例外：視窗能關、頁面能捲。
13. 開關視窗的外觀與動畫逐像素相同。

## 6. 會擋下的測試

| 測試 | 怎麼處理（不減任何斷言） |
|---|---|
| `main-doc-sync.test.js` | 它切函式原文來跑，假環境的空函式清單要加 `homeChanged`、`onHomeChanged`（`_tellHome` 已有）。`saveWardrobe` 兩條測試照跑，並加測直接呼叫 `applyWear`。`submitReflection`、`completeDevotional` 的切段起訖由 CC 在 B-CC 換 |
| `phase7-save-contract.test.js` | 沿用同一個假環境。把裡面手寫的「正確寫法」換成真的 `applyWear`，結果要相同 |
| `refl-draft.test.js`、`day-mismatch.test.js` | 不換 |
| `a1-book-detail.test.js` | 假的 `openOverlay` 照舊 |
| `isolated-preview.test.js` | B-CC 若動到 AI 或 LINE 的 `fetch` 那一行，隔離建置的替換規則由 CC 一起改 |

**B2 另外兩條**（B1 複審後加）：

- 補 B1 的三處通知接線測試：刪掉 `homeChanged('complete')`、`homeChanged('reset')`、`homeChanged('tab')` 任何一行，`npm test` 都要失敗。可加在 `test/home-changed.test.js`，或用現有的假環境；只加測試，不改那三個函式。
- 其他測試切到 `openOverlay`、`closeOverlay` 原文而缺少替身時，可以補替身，斷言不減，並在 PR 列出來。

每一組新測試各附一次「故意改壞，有抓到」。

## 7. 失敗與回退

沒有開關。漏了一處通知：存檔仍正確，重新整理就對。回退＝還原那一次合併；資料格式沒變。上線前三個一起演練一次退回。

## 8. 交件

team-and-handoff 第 6 節全部；分卷首次下載量（B2 後是 302,589 B，已過提醒線；320,000 B 失敗，不可調高門檻）；B1 附「所有重畫呼叫點」清單（換了哪些、哪些沒換、為什麼）；B2 附 20 個視窗的焦點紀錄。真機讀屏由 James 在 D 做，照實寫「未驗」。

## 9. 已答完

| 問題 | 答案 |
|---|---|
| AI 等多久算逾時 | **10 秒**（CC 2026-12-28 定；283 次玩家端＋84 次伺服器端紀錄，依據見 [`ai-latency-2026-12-28.md`](../ai-latency-2026-12-28.md)）。原本引過的 4 秒會砍掉約 12% 的正常回應，不採用 |
| 成就彩帶錯名 | **修，列入驗收 3b**（James 2026-12-28）。舊畫面會多出彩帶，列進該版公告 |
