# 民數記新閱讀頁・第一輪實作規格（民 9、20、26）

> 作者：CC（Claude Code），2026-12-20。**主要讀者：叩叩（照第 3–13 節做）**；James 讀第 1 節與第 14 節；小居審全文。
> 上位文件：`docs/integration/codex-integration-contract.md`（PR #234，下稱「契約」）。**本規格把契約落成第一輪的精確做法**；兩者衝突時，第一輪以本規格為準，但契約第 2 節 K01–K35「核心機制保留清單」與第 4.4–4.6 節「儲存、網路、經文」禁令**一律不得放寬**。
> 決策依據：ADR 0007 第二輪第 7、8 項（叩叩可在獨立分支對正式專案開 PR、CC 單一整合者、限民數記新閱讀頁；插畫清單放內容檔、不動玩家資料格式；保留 Bible.com）；ADR 0007 第三輪（本日真人驗收結果）。
> 程式出處：正式專案 `dev` **2a0e58f** 的檔案與行號（與契約引用的 a59b087 相比，下列行號都已重新核過）。
> 本文件**不改程式、不部署**。新版閱讀頁**不得**部署到正式站；預覽部署規則見第 10.4–10.6 節。
> **第二版（2026-12-20 夜，依 James 第四輪決定修訂）**：預覽一律隔離、不連正式 Firebase（§1、§10.4–10.6、§11、§14）；經文小檔改由轉接器載入後經 `ctx.verses` 傳給模組（§5.1、§7.5）；民 26 分地用途進手機第一屏（§6.5）；民 6 第二輪暫列候選、第一輪完成後才開始（§2.2、§14）。對照表見 ADR 0007「第四輪」。

---

## 1. 一頁白話摘要（給 James）

1. **只做三章**：民數記 9（雲彩停與走）、20（磐石出水、合併日、雷區）、26（人口名單）。其他章完全照原本的閱讀方式，連入口都不會出現。
2. **玩家看到**：這三章的經文卡上方多一顆「用新閱讀頁讀（試用）」。按了是一頁紙本感的閱讀頁（插畫、金句、導讀、難處、讀整章），讀完按「往下：今日情境」回到原本的題目、默想、領裝備——那一段一個字都不變。不按的人什麼都沒變。
3. **民 26 依您的試讀回饋加強**：您說「人口名單和分地用途的關係仍不夠明確」。這一輪規定民 26 **先講用途、再給名單**：頁面最上方先用第 53 節原文說「這份名單是拿來分地的」，名單每一列旁邊標出它對應的是哪一句分地規則，最後把 54、55、56 三節並排，各自只講經文明說的那一件事。驗收方法：同一個問題（「這份名單跟分地有什麼關係？」）再找人試一次。
4. **資料安全**：新閱讀頁只「看」不「記」。它唯一能做的事是按正式版既有的按鈕（領閱讀勳章、開曠野呼聲、開字級、開書卷介紹）。不存任何東西到雲端、不連網、不碰玩家紀錄；本機只准存「上次讀到哪」這種位置資訊。
5. **回退**：一行設定就能讓三章入口全部消失；因為模組不寫資料，回退不必處理任何玩家資料。
6. **試讀環境完全隔離（James 2026-12-20 定案）**：試讀網址**不連正式 Firebase**——不能登入、不寫雲端、AI 默想回覆用固定範例、不送分析數據，瀏覽器層也鎖死不准連外（第 10.4–10.6 節）。試讀者怎麼按都寫不進任何人的正式紀錄。叩叩先在完全沒有 Firebase 的本機測試頁開發。

---

## 2. 範圍與章節選擇

### 2.1 第一輪範圍

| 項目 | 本輪 | 不在本輪 |
|---|---|---|
| 章節 | `NUM9`、`NUM20`、`NUM26` | 民數記其餘 33 章、其他書卷 |
| 模組 | 契約 M1（文字閱讀頁）＋M2（插畫與觀察點，靜態） | M3 外連返回接續（可另案平行）、M4 字型、M5 動態（含民 9 的拖動雲彩）、M6 翻頁轉場、M7 章際回望、M8 換皮 |
| 部署 | 叩叩本機測試頁（無 Firebase）；CC 整合後部署**隔離預覽**（第 10.4–10.6 節） | 正式站、dev 預覽站、任何會連正式 Firebase／AI 端點／GA4 的環境 |
| 資料 | 只讀 `content.js` 現行欄位＋新檔 `ui/reader/scenes.js` | `content.js` 新欄位、玩家資料任何欄位 |

### 2.2 為什麼是這三章（維持 James 提的 9、20、26，理由與替代方案）

| 章 | 代表什麼 | 這章能驗到、別章驗不到的事 |
|---|---|---|
| NUM9 | 敘事＋條例混合、**平常日**、已在正式站排程（2026-12-22） | 最基本的路徑；叩叩已有插畫（`cloud`）與 3 個觀察點；有「動態誘惑」（叩叩原設計是拖動雲彩），驗「第一輪只做靜態」守得住 |
| NUM20 | 敘事、**雷區**（20:12 摩西亞倫不得進迦南）、**合併日**（2027-01-01 與 NUM21 同日） | 合併日規則 K03（同一天兩章、各自獎勵、出席只算一天）；新閱讀頁只開在 NUM20、NUM21 走舊畫面時兩邊是否都正常；難處說明（20:12「歷來有不同理解，不替你裁定」）在新版面不能被藏掉 |
| NUM26 | **名單／族譜**、資訊密度最高、第四階段已有 A／B 真人試讀 | 圖解價值最可能出現的章，也是 James 回饋「關係不夠明確」的章；驗證「改了版面，理解有沒有真的變好」 |

**考慮過的替代方案（不建議換）**

- 以 NUM21 取代 NUM9：NUM21 和 NUM20 同一天，兩章都進試讀會讓「合併日一章新、一章舊」這個混用情境消失，而混用正是第一輪最該驗的。不換。
- 以 NUM6（祭司祝福）取代 NUM9：NUM6 金句跨 24–26 三節，最能驗「多節金句不得被砍成一節」（契約 K18），但它已在 12 月中上線過、目前排程不會再出現在首頁；NUM9 12/22 才出現，試讀者可以在首頁自然遇到。**NUM6 暫列第二輪候選**（James 2026-12-20：第一輪完成後才開始），專門驗多節金句；第一輪「完成」＝第 13 節交件流程第 5 步全部通過、11.5 真人與真機清單回收、James 看過結果。在那之前不開 NUM6 的任何分支或插畫。
- 以 NUM13 或 NUM14（探子、百姓哭號）取代 NUM20：同樣是雷區，但不是合併日。NUM20 一章同時驗兩件事，較省。

### 2.3 開關

試讀章清單是轉接器裡的常數（取代契約 4.1 的 `READER_BOOKS`，改成以章為單位）：

```js
const READER_CHAPTERS = ['NUM9', 'NUM20', 'NUM26'];   // 空陣列＝整個新閱讀頁消失（回退開關）
```

---

## 3. 誰可以改什麼（修改範圍）

> **2026-12-24**：新的分工（`docs/agents/team-and-handoff.md`）不改這張表。新閱讀頁已完成整合，`integration/reader` 與轉接器仍由 CC 管；叩叩不必接手，也不因新分工取得這條分支的寫入權。
> 第 12 節第 5 層「清掉 `jr1:` 前綴鍵」要修正：契約 K50 核准的教學記號 `jr1:guide:*` 也用這個前綴，清理時要排除。

### 3.1 檔案權限表

| 路徑 | 叩叩 | CC | 說明 |
|---|---|---|---|
| `ui/reader/reader.js`、`ui/reader/reader.css` | ✅ 新增與修改 | 審查 | 模組本體 |
| `ui/reader/scenes.js` | ✅ 新增與修改（格式照第 7 節） | 審查＋跑主編審 | 插畫清單與觀察點文字；新文字要過主編與經文驗證 |
| `img/reader/*.webp` | ✅ 新增 | 審查大小與內容 | 只放本輪三章用得到的圖 |
| `ui/reader/dev/harness.html`、`ui/reader/dev/fixtures/*.json` | ✅ 新增 | 審查 | 本機測試頁，**不進公開白名單、不部署** |
| `test/reader-contract.test.js` | ✅ 新增（項目照第 11.1 節） | 審查 | 契約靜態檢查 |
| `CONTRACT-CHECK.md`（放 PR 說明，不進 repo） | ✅ | 審查 | 第 4–11 節逐條勾選 |
| `app.js` 轉接器區塊 | ⛔ 只能在 PR 說明提「建議修改」 | ✅ 寫 | 夾在 `// ==== READER ADAPTER START ====`／`END` 兩行之間，≤6 KB（原 3 KB；指紋驗證與 ctx 凍結需要空間，James 2026-12-20 同意調整） |
| `bible-game-v2.html` 入口容器與掛載點 | ⛔ 同上 | ✅ 寫 | 只加兩個空 `<div>`（第 4.2 節） |
| `deploy.sh`、`test/hosting-allowlist.test.js` | ⛔ 同上 | ✅ 寫 | 公開白名單（契約 K35） |
| `docs/metric-changelog.md` | ⛔ 同上 | ✅ 寫 | 五個新事件上線前登記 |
| `scripts/build-reader-verses.js`、產物 `ui/reader/verses.js` | ⛔（只能用產物做 fixture） | ✅ 寫 | 經文小檔（7.5）；`verses.js` 加進公開白名單 |
| `scripts/build-isolated-preview.sh`、`isolated/firebase-shim.js`、`test/isolated-preview.test.js` | ⛔ | ✅ 寫 | 隔離預覽（10.5、10.6）；`isolated/` **永遠不進**公開白名單與 `public/` |
| 其他一切 | ⛔ | 照原流程 | 見 3.2 |

### 3.2 叩叩的 PR 不得碰的檔（碰到就退件）

`content.js`、`schedule.js`、`core.js`、`shared/**`、`functions/**`、`firestore.rules`、`admin/**`、`public/**`（由 `deploy.sh` 同步，永遠不手改）、`scripts/**`、`.claude/**`、`.agents/**`、`CLAUDE.md`、`AGENTS.md`、`content-tone-guide.md`、`design-principles.md`、`docs/adr/**`，以及 `app.js`、`bible-game-v2.html` 轉接器區塊以外的任何一行。

### 3.3 為什麼轉接器由 CC 寫

轉接器是唯一碰正式程式的地方：它決定模組看得到什麼、能按哪些按鈕、什麼時候被收掉。這正是 ADR 0007 第二輪第 7 項「CC 負責正式架構整合與資料安全」的範圍。叩叩不必等轉接器：第 5 節把介面寫死，叩叩用自己的測試頁（第 11.2 節）就能開發與驗收模組。

---

## 4. 轉接器（CC 寫；叩叩照這份介面開發）

### 4.1 接點（`app.js`，dev 2a0e58f）

| 時機 | 接到哪裡 | 做什麼 |
|---|---|---|
| 選章後 | `selectChapter()`（`app.js:2011`）函式最末 | 若 `READER_CHAPTERS` 含 `chapterKey(ch)`：顯示入口鈕；否則隱藏入口鈕。同時呼叫 `readerUnmount()`（換章一定先收掉舊的） |
| 按入口鈕 | 入口鈕 `click` | 第一次才動態載入 `ui/reader/reader.css`＋`reader.js`＋`scenes.js`＋`verses.js`（`<link>`／`<script>`，失敗可重試；`verses.js` 的載入與驗證見 7.5）；建立 `ctx` 快照（第 5.1 節，含 `ctx.verses`）；`try { handle = JourneyReader.mount(host, ctx, actions) } catch { readerUnmount(); 顯示失敗訊息 }`；`body` 加 class `reader-open`；把 `#reader-host` 頂端捲到視窗頂端（`scrollIntoView({block:'start'})`，`reducedMotion` 時不平滑）——**這一刻的畫面就是 6.5 說的「手機第一屏」**；`track('reader_open', …)` |
| 離開焦點模式 | `exitFocusMode()`（`app.js:1479`）開頭 | `readerUnmount()` |
| 帳號變動 | `auth.onAuthStateChanged`（`app.js:1147`）回呼開頭、`switchToOwner()`（`app.js:104`）開頭 | `readerUnmount()` |
| 收起／往下 | `actions.close()`／`actions.proceed()` | `readerUnmount()`；`body` 移除 `reader-open`；`proceed` 另捲到 `#scenario-lbl`（`bible-game-v2.html:1249`） |

- **2026-12-24 補的接點**（準備③，驗收見 `reader-prep3-acceptance-2026-12-24.md`）
  - `updateDayInfoBar()` 開頭 → `readerDay(ds)`：日期列的日期沒有目前這章，就收起入口與開著的閱讀頁；選回來入口再出現。選章時也用同一條規則再核一次（例如開著跨過午夜）。
  - `storage` 監聽、`_syncMainDoc()` 每一輪之後、`refreshHome()` → `readerRefresh()` → 模組的 `update()`：不管在哪裡讀完這章，+15 與已完成都會更新。同步那條另外接，畫面出錯不影響存檔。
  - `proceedToChapter()`：試讀章捲到入口，不捲過頭；已經返回或換章就不捲。
  - `selectChapter()`：返回列的章名跟著選章換（靈修中登出或換人時，原本會留著上一章的名字）。
  - `readerSync()` 先看容器在不在：舊頁面配新程式時當作沒有這個功能，不擋開章。
  - 「往下」「收起」捲到定位時，讓開上方的返回列。
- `readerUnmount()`：若有 `handle` 就呼叫 `handle.unmount()`（包 `try/catch`），清空掛載點、移除 `reader-open`、`handle = null`。可重複呼叫。
- **轉接器不得呼叫 `selectChapter()`**：它會跑 `resetSessionState()`（`app.js:1995`），清掉默想框已打的字、已讀狀態與互動狀態。
- **轉接器不得改** `markAsRead()`（`app.js:1606`）、`finalizeCompletion()`（`app.js:2539`）、任何存檔或補送函式。

### 4.2 HTML（`bible-game-v2.html`）

在 `#verse-card`（`bible-game-v2.html:1186`）**正上方**加：

```html
<div id="reader-entry" hidden></div>   <!-- 入口鈕容器：轉接器填入按鈕 -->
<div id="reader-host"></div>           <!-- 模組掛載點：模組全部 DOM 都在這裡的 .jr-root 底下 -->
```

`reader-open` 狀態下，CSS 只做一件事：隱藏 `#verse-card`（避免金句出現兩次，契約 M1 風險 3）。`#scenario-lbl` 以下的情境題、互動、默想、完成鈕**不隱藏、不改樣式**。

```css
body.reader-open #verse-card { display: none; }
```

### 4.3 入口鈕

- 文字：「📖 用新閱讀頁讀（試用）」；第二行小字：「讀完會回到今日情境，其他都一樣」。
- 樣式沿用正式 `.read-already-btn` 的外觀（`bible-game-v2.html:140`），可點範圍 ≥44px。
- 載入失敗：按鈕文字換成「新閱讀頁暫時打不開，照原本方式讀（再試一次）」，正式經文卡照常顯示。
- **不顯示**任何 NEW 角標、紅點、倒數或「限時」字樣（設計紅線：不製造錯過焦慮）。

---

## 5. 模組介面（叩叩照這個寫）

### 5.1 `JourneyReader.mount(host, ctx, actions)` → `{ unmount(), update(next) }`

全域只暴露 `window.JourneyReader = { version: '1', mount }`。

**`ctx`**（`Object.freeze` 過的快照；模組不得讀任何正式全域變數）

| 欄位 | 型別 | 來源（轉接器） | 備註 |
|---|---|---|---|
| `key` | string | `chapterKey(selectedChapter)` | `'NUM9'`、`'NUM20'`、`'NUM26'` |
| `label` | string | `chapterLabel(selectedChapter)` | |
| `full` | string | `chapterFull(selectedChapter)` | 例「民數記 第 9 章」（以正式函式輸出為準） |
| `bookKey`、`bookName` | string | `bookOfChapter()` | `'NUM'`、`'民數記'` |
| `verse` | string | `getChapter().verse` | **原字串，含頭尾「」**，照原樣顯示 |
| `verseRef` | string | `getChapter().verseRef` | 例「—— 民數記 9:18」，照原樣顯示 |
| `guide.intro` | string | `getChapter().guide.intro` | |
| `guide.focus` | string | `.guide.focus` | 可能缺 |
| `guide.outline` | `{nodes, text}[]` | `.guide.outline` | 可能缺或空；`text` 可能以「 ✦」結尾（標示金句所在段），照原樣顯示 |
| `guide.hard` | string[] | `.guide.hard` | 可能缺或空 |
| `readTime` | number | `getChapter().readTime` | 分鐘 |
| `bookIntro` | object 或 `null` | `BOOK_INTRO[bookKey]` | 只用來決定要不要顯示「書卷介紹」入口 |
| `bibleLink` | string | `BIBLE_LINKS[key]`。2026-12-25 起不帶使徒行傳退路（那條只對使徒行傳有意義）；日後要加使徒行傳的章，先補回 | Bible.com；J4 未改前照舊 |
| `readDone` | boolean | 轉接器讀正式 `chapterReadDone`（`app.js:1589`；`renderGuide` 換章時重設） | 已領閱讀勳章 → 讀整章區塊顯示「已讀 🏅」 |
| `done`、`doneDate` | boolean、string 或 `null` | `isChapterDone()`、`state.completed[key]` | 只顯示「已於 YYYY/M/D 完成」，不顯示其他 |
| `merged` | `null` 或 `{ siblings: string[] }` | `getScheduleChapters(findScheduleDate(ch))` 長度 ≥2 時 | NUM20 會是 `{ siblings: ['NUM21'] }`；只用來顯示「今天另有民數記 21 章」一行，不做任何導頁 |
| `scene` | object 或 `null` | `READER_SCENES[key]`（第 7 節），驗證不過＝`null` | `null`＝文字版 |
| `verses` | `{ [ref]: string }`（`Object.freeze`） | 轉接器從 `READER_VERSES` 挑出**本章 `scene` 用得到的節**（7.5） | 例 `{ '26:53': '你要按著人名的數目將地分給這些人為業。' }`；`scene` 為 `null` 時是 `{}`。模組顯示經文引語**只能**從這裡取 |
| ~~`fontSize`~~ | — | — | **2026-12-24 移除**：模組從沒用過，而且改字級後會是舊值。字級一律靠 CSS 的 `--fs-body`、`--fs-k` |
| `reducedMotion` | boolean | `matchMedia('(prefers-reduced-motion: reduce)')` | |
| `isGuest` | boolean | `!currentUser`（正式程式的訪客判斷，見 `app.js:35`） | 只影響文案 |
| `isNight` | boolean | 本機時間 22:00–05:00 | 夜間文案更短（紅線 5） |

**模組拿不到**：`state`、uid、裝備、默想、心情、選擇紀錄、AI 回覆、其他章完成紀錄、任何 Firebase 物件。**模組也不直接讀** `READER_SCENES`、`READER_VERSES` 這兩個全域——一律經轉接器放進 `ctx`（第二版修訂，讓「模組只看 `ctx`」沒有例外）。

**`actions`**（全部由轉接器實作）

| 動作 | 轉呼叫 | 規則 |
|---|---|---|
| `markRead(source)` | `markAsRead(source)` | `source` 只收 `'bible_com'`、`'already'`。`'bible_com'` 必須由使用者點外連 `<a href=ctx.bibleLink target="_blank" rel="noopener">` 的同一個點擊觸發（與正式 `bible-game-v2.html:1231` 相同語意） |
| `proceed()` | 收起、捲到 `#scenario-lbl` | |
| `close()` | 收起、回正式經文卡 | |
| `openFeedback()` | `openFeedback()`（`app.js:3151`） | 曠野呼聲，紅線 2 |
| `openBookIntro()` | `openBookDetail('NUM')`（`app.js:1014`） | |
| `openFontSize()` | `openFontSizePicker()`（`app.js:3100`）；2026-12-24 起字級改了**不重掛**（原本會重建再 `mount`，展開的說明會收起、位置會跑） | |
| `track(name, params)` | 正式 `track()`（`bible-game-v2.html:19`） | 轉接器只放行 5.2 的事件與參數 |

**首次開啟不准有超過 50 毫秒的長任務**（契約 4.10；2026-12-25 查明）：轉接器把「載檔」「組資料＋掛載」「捲動」分開；模組 `mount()` 同步回傳控制物件，內容可以在之後幾個任務分段掛上，掛完前 `unmount()`、`update()` 都要正確，且不搶走玩家的焦點。

**`update({ xpReady, done, doneDate })`**（2026-12-24 新增）：進度變了，由轉接器呼叫。只換「+15」與「已完成」兩行字；**不准重畫、不准搶焦點、不准動位置與展開狀態、不送事件**。可重複呼叫。

**`unmount()`**：可重複呼叫；清掉所有計時器、`requestAnimationFrame`、事件監聽、`IntersectionObserver`、圖片物件；把 `host` 清空。

### 5.2 事件白名單（沿用契約 4.2，參數不得含文字）

| 事件 | 參數 | 觸發 |
|---|---|---|
| `reader_open` | `chapter`、`mode:'read'`、`illustrated` | 轉接器在 `mount` 成功後送（模組不送） |
| `reader_spot` | `chapter`、`idx` | 點觀察點；同章同點一次掛載只送一次 |
| `reader_proceed` | `chapter` | 按「往下：今日情境」 |
| `reader_close` | `chapter`、`dwellSec` | 收起而沒有往下 |
| `reader_art_fail` | `chapter`、`reason:'load'|'timeout'` | 插畫失敗退回文字版 |

`read_chapter`、`focus_enter`、`question_view` 等既有事件照舊由正式程式送，模組不得再送一次。

---

## 6. 版面與每章內容規格

### 6.1 共通版面（由上到下）

> 2026-12-30 起依介面卡 C2a（`dev` 的 `docs/integration/cards-v9/C2a.md` 5.2、5.5）調整，下表第 1、3、4、10、13 列已改寫，字以卡片 5.5 為準。

| # | 區塊 | 內容來源 | 規則 |
|---|---|---|---|
| 1 | 頁首列 | `ctx.full`、`ctx.readTime` | 「民數記 第 N 章・約 N 分鐘」；右側「收起」「Aa 字級」兩鈕。「求助」移到第 15 列（2026-12-24）。**掛在新首頁裡（`ctx.shell`）時，收起、字級、求助都由外框給，模組不顯示**；下方接「讀整章」（第 10 列） |
| 2 | 插畫（有 `scene` 才有） | `scene.art`、`scene.alt` | 見 6.2；載不到＝整塊不出現、記 `reader_art_fail` |
| 3 | 金句 | `ctx.verse`、`ctx.verseRef` | 上方標題「今日金句」；原字串、完整、不截斷、不覆蓋；字級最大仍完整 |
| 4 | 導言 | `ctx.guide.intro` | 上方標題「導讀」；全文顯示，不收合 |
| 5 | 章節專屬區塊 | `scene.relation`（只有 NUM26） | 見 6.5 |
| 6 | 今天看這裡 | `ctx.guide.focus` | **只出現一次**（叩叩舊版非插畫章顯示兩次，契約 M1 風險 1，必修） |
| 7 | 觀察點說明（有 `scene` 才有） | `scene.spots` | 點插畫上的點或下方清單都能打開；可以完全不點 |
| 8 | 段落大綱 | `ctx.guide.outline` | 預設收合，標題列出段數；空就整塊不出現 |
| 9 | 難處說明 | `ctx.guide.hard` | **預設收合，但收合列本身寫出第一條的前 20 字＋「（共 N 條）」**；≤1 次點擊全開（契約 K20）；空就整塊不出現 |
| 10 | 讀整章 | `ctx.bibleLink`、`ctx.readDone` | 放在頁首。正式外連（新分頁）＋「我已經讀過整章」；點外連就算已讀，說明要寫清楚。已讀後第二顆換成「已讀 🏅」（只出現一次）、說明收掉，**外連保留**，再點不再記、不再加分；夜間不顯示「建議先讀整章」 |
| 11 | 合併日提示（`ctx.merged` 才有） | `ctx.merged.siblings` | 一行：「今天另有民數記 21 章，回到首頁就看得到。」不導頁、不催促 |
| 12 | 已完成提示（`ctx.done` 才有） | `ctx.doneDate` | 一行：「這章已於 2027/1/1 完成，這次讀不會重複計分。」（事實：完成計分有重入護欄 K07；閱讀勳章另依正式 `markAsRead` 規則） |
| 13 | 往下 | — | 主按鈕，字用 `ctx.nextText`，沒給就用「往下：今日情境 ↓」 |
| 14 | 書卷介紹 | `ctx.bookIntro` 存在才有 | 次要連結 |
| 15 | 求助 | `actions.openFeedback()` | 貼在畫面底部，捲到哪裡都看得到、點一下就開（契約 6.3、K26）；讀到頁尾停在自己的位置，不蓋住「往下」 |

### 6.2 插畫與觀察點（三章共通）

- 只顯示靜態圖。**不做**拖動、自動平移、雲霧動畫、行進動畫、聲音（M5 不在本輪）。
- 觀察點：插畫上的小圓點（點擊範圍 44×44 CSS px）＋插畫下方同序號清單（給不想點畫、或讀屏的人）。已點過的點用文字「已看」標示，不只換顏色。
- 圖片規格：WebP、寬 ≤1280px、**每張 ≤250 KB**（叩叩現檔 `cloud.webp` 262 KB、`rock.webp` 440 KB、`census.webp` 567 KB，皆 1536×1024，全部要重壓）；`loading="lazy"` 不適用（首屏），改用 `decoding="async"`；4 秒未到退回文字版。
- 替代文字 `scene.alt`：描述畫面看得到的東西，不加經文沒有的神學判斷。
- **不得帶入**叩叩 `scenes.js` 的 `pin`、`treasure`、`meaning`（別針與收藏＝新的獎勵物件，契約 K31 與第 5 節禁止）、`echo`（M7）、`kind`（M5）、`voices`。

### 6.3 NUM9（雲彩停與走）

| 項目 | 規格 |
|---|---|
| 插畫 | 叩叩 `cloud.webp` 重壓；靜態 |
| 觀察點 | 沿用叩叩三點的**位置**，文字照 7.3 重寫後送審。叩叩草稿已知問題：「起行」點寫「第十章記下了離開西奈的那天」＝跨章敘述，**刪**（觀察點只寫本章經文明說的事）；「安營」點「一夜、兩天、一月和一年」對應 9:21–22，節範圍要寫成「民 9:21–22」並照原文用詞（9:21「從晚上到早晨」，不寫「一夜」） |
| 一定要驗 | 金句 9:18 完整；「今天看這裡」只出現一次；三條 `hard` 在收合列看得到第一條開頭 |
| 不做 | 「上下拖動雲彩，看何時動身」（叩叩原 `guide` 文案與互動）——本輪是靜態，文案不得出現「拖動」 |

### 6.4 NUM20（磐石出水・合併日・雷區）

| 項目 | 規格 |
|---|---|
| 插畫 | 叩叩 `rock.webp` 重壓；靜態 |
| 觀察點 | 沿用叩叩兩點（水流、遠山）位置；文字送審。叩叩草稿「第 8 節提到會眾和牲畜，第 11 節再提到他們，都喝了」與原文相符（20:8「給會眾和他們的牲畜喝」、20:11「會眾和他們的牲畜都喝了」），但「可以在這兩節之間停一下」是指示句，依標準 3.0 §4.7 改成觀察句 |
| 雷區 | 20:12 的重話（「因為你們不信我……必不得領這會眾進我所賜給他們的地去」）在 `guide.intro` 與 `hard[0]` 已有；新版面**不得**另寫摩西錯在哪裡的解釋，**不得**用插畫、構圖或觀察點暗示答案（`hard[0]` 已定「歷來有不同的理解，這裡不替你裁定」） |
| 合併日 | 顯示 6.1 第 11 列提示；NUM21 不在試讀清單，從首頁點 NUM21 時**不出現入口鈕**、走舊畫面 |
| 一定要驗 | 同一天先用新閱讀頁完成 NUM20、再用舊畫面完成 NUM21（及反過來）：兩章各自領裝備、出席燈只亮一次、累積天數只 +1（K03、K08） |

### 6.5 NUM26（名單・依 James 試讀回饋加強）

**James 2026-12-20 試讀結果**：偏好 B（圖文），理解稍有改善，但「人口名單與分地用途的關係仍不夠明確」。叩叩第四階段 B 版把「誰在名冊上？」放第一屏、「這份名單怎麼用？」放第二屏，名單和用途中間隔了一整段長條圖。

**本輪要求：先講用途，再給名單；用途只用經文明說的話。分地用途必須出現在手機第一屏**（James 2026-12-20：不能放在大插畫和長導言之後）。

**NUM26 版面順序（覆蓋 6.1 的共通順序，只適用 NUM26）**：①頁首列 → ②5a 用途先行卡 → ③5b 名單圖（含第 54 節那一行）→ ④金句 → ⑤插畫（縮成橫幅，高度 ≤ 視窗高 25%；載不到整塊不出現）→ ⑥導言 → ⑦5c 三節並排 → ⑧5d 另列與交界 → 其後照 6.1 第 6–14 列。

**「手機第一屏」的定義與驗收**（硬性，不過就退件）：

| 項 | 規格 |
|---|---|
| 第一屏 | 按入口鈕、轉接器把 `#reader-host` 捲到視窗頂端後（4.1），**不再捲動**時看得到的範圍；正式版若有固定頁首，扣掉它的高度 |
| 量測視窗 | 390×844（主）與 360×740（小螢幕），直式；三種字級 `sm`／`md`／`lg` 各量一次 |
| 必須完整落在第一屏內 | 5a 的標題「這份名單是拿來做什麼的？」＋26:53 整節原文（不截斷、不收合、不靠水平捲動）＋那一句導讀 |
| 390×844 的 `sm`、`md` 另外要看得到 | 5b 頂端「依第 54 節：人多的多分、人少的少分」那一行 |
| 不得出現在 5a 之前 | 插畫、導言、任何超過一行的說明 |
| 證據 | 2 種視窗 × 3 種字級共 6 張截圖（截圖底邊就是第一屏底邊），附在 PR；`test/reader-contract.test.js` 另以靜態方式檢查 NUM26 渲染順序（5a 節點在插畫、導言節點之前） |

- 金句（K18）仍完整顯示，只是排在名單之後；這不違反「金句完整」，只改順序。
- 若 360×740 `lg` 放不下 5a 全部：先縮 5a 導讀句，不得把 26:53 改成節選或收合。

| 順序 | 區塊 | 內容（新文字要過主編；引語必須逐字等於 CUNP1） |
|---|---|---|
| 5a | 用途先行卡（`scene.relation.lead`） | 標題「這份名單是拿來做什麼的？」；引 26:53 整節：「你要按著人名的數目將地分給這些人為業。」；一句導讀（建議稿：「下面每一支派的人數，就是第 53 節說的『人名的數目』。」——待主編審） |
| 5b | 名單圖（`scene.relation.roster`） | 十二支派人數長條，同一零點；每列標經文節號（7、14、18、22、25、27、34、37、41、43、47、50；叩叩第四階段已核）；列表頂端一行「依第 54 節：人多的多分、人少的少分」把圖和用途接起來；總數 601,730（26:51）。長條只代表人數，**不得**畫成土地面積或地圖 |
| 5c | 三節並排（`scene.relation.rules`） | 三欄或三列，各放一節原文＋一句只講該節的事：54 節（照人數多分少分）、55 節（還要拈鬮；按祖宗各支派的名字承受）、56 節（按所拈的鬮，看人數多少分給他們）。**不得**推論拈鬮決定「位置」或「哪一塊地」——經文沒有這樣說 |
| 5d | 另列與交界（`scene.relation.after`） | 利未人另數 23,000、不在總數內、沒有分產業（26:62）；兩次名冊交界只餘迦勒和約書亞（26:64–65）。叩叩第四階段寫法可沿用，送審 |

- 5a–5d 是**插畫資料檔裡的新文字**，不是 `content.js` 的欄位；`content.js` 的 NUM26 導言（「這份名單在回答：誰被數算、誰承接土地」）不改。
- 第 6.1 表其餘區塊照常；「今天看這裡」放在 5d 之後。
- **理解驗收**（第 11.5 節）：同一個問題再測，至少要有「人數是分地的依據之一，人多多分、人少少分」＋「還要拈鬮」兩點。

---

## 7. `ui/reader/scenes.js` 格式（reader-scenes v1）

### 7.1 結構

```js
// 只放本輪三章。鍵＝chapterKey。
const READER_SCENES = {
  NUM9: {
    v: 1,
    src: 'a1b2c3d4',           // 來源指紋：見 7.2
    art: 'num9-cloud',         // img/reader/num9-cloud.webp
    alt: '營地上方……',          // 畫面描述，不加神學判斷
    spots: [
      { x: 70, y: 38, title: '安營', ref: '民 9:21–22', text: '……' },
      // x、y 為 0–100 的百分比；1–4 個
    ],
  },
  NUM26: {
    v: 1, src: '…', art: 'num26-census', alt: '…', spots: [ … ],
    relation: {
      lead:   { title: '這份名單是拿來做什麼的？', ref: '民 26:53', note: '……' },
      roster: [ ['呂便', 43730, 7], … ],   // 支派、人數、節號
      total:  { n: 601730, ref: '民 26:51' },
      rules:  [ { ref: '民 26:54', note: '……' }, { ref: '民 26:55', note: '……' }, { ref: '民 26:56', note: '……' } ],
      after:  [ { ref: '民 26:57–62', note: '……' }, { ref: '民 26:63–65', note: '……' } ],
    },
  },
};
if (typeof module !== 'undefined') module.exports = { READER_SCENES };
```

- **經文原文不存在 scenes.js**：`lead`、`rules` 只存節號；畫面上的原文由轉接器從**一份隨版本產生的經文小檔** `ui/reader/verses.js` 挑出，放進 `ctx.verses` 交給模組（第 7.5 節；第一版寫的 `verses.json` 作廢，原因見 7.5）。叩叩不手打經文；在 CC 補上產生腳本前，叩叩的測試頁用 fixture，但 PR 裡**不得**含手打經文。
- 觀察點 `text` 裡若要放「」引語，只能放原文，且必須落在該點 `ref` 宣稱的節範圍內、不跨章（標準 3.0 §9.3）；能不用引語就不用。
- 不得有 7.4 列的欄位。

### 7.2 來源指紋 `src`（防版本漂移）

- `src` ＝ 對 `content.js` 該章 `verse`、`verseRef`、`guide.intro`、`guide.focus`、`guide.hard` 依序以 `\u0001` 串接後做 SHA-256，取前 8 個十六進位字。
- `test/reader-contract.test.js` 重算比對：**不一致就失敗**，訊息寫「NUM26 的 content.js 改過了，請重看 scenes.js 的觀察點與 relation 文字是否仍然成立，再更新 src」。
- 用意：圖文版的說明是依附在某一版文字上寫的；正文改了（例如經文勘誤或導言修訂），圖文說明必須被人重看，而不是默默沿用。轉接器在執行期也比對一次，不一致就把 `ctx.scene` 設成 `null`（該章退回文字版），不擋啟動。
- 這是第 8 節多呈現研究建議的最小落地，**不改 `content.js`、不改玩家資料格式**。

### 7.3 新文字的審查流程

1. 叩叩寫 `spots[].text`、`relation.*.note`、`alt`。
2. CC 跑：逐節嚴格驗證（引語）、宣稱掃描（「只有／都／唯一／第一個／沒有寫」等，標準 3.0 §6.3 M6）。
3. 主編（content-editor）逐點審：只寫經文明說的事、無指示句、不替玩家下結論、不跨章；**叩叩回答「這一點讓玩家多注意到經文裡的哪一件事」**（契約 M2 內容審）。
4. James 審圖（每週 ≤10 分鐘，2026-12-10 定案）。
5. 四步都過才進 `integration/reader`。

### 7.4 禁止欄位

`pin`、`treasure`、`meaning`、`echo`、`voices`、`kind`、`wholeVerse`、`suppressedQuotes`，以及任何「玩家留下的東西」（留景、足跡、別針、留頁）。

### 7.5 經文小檔 `ui/reader/verses.js`：誰產生、誰載入、怎麼交給模組（第二版新增）

> **2026-12-27 起（James）**：經文授權確認前，`verses.js` 不進公開版本庫，用 `npm run build:reader-verses` 在本機產生；fixture 只留佔位字，不再從 `verses.js` 複製。`integration/reader` 的 `deploy.sh` 會直接中止。本節和這一條不同時，以這一條為準。

**問題**：第一版寫「模組從 `verses.json` 讀出」，但第 10.1 節禁止模組 `fetch`；讀 JSON 檔不用 `fetch` 就做不到。第二版把這條路徑定死如下，模組全程不碰網路。

| 步驟 | 誰 | 做法 |
|---|---|---|
| 1 產生 | CC | `scripts/build-reader-verses.js` 讀 `READER_SCENES` 裡所有 `lead.ref`、`rules[].ref`（以及將來觀察點若用到的節），從 CUNP1 快取（`~/bible-work/.cunp1-cache`，與 `npm run verify:scripture` 同一套、須含識別區塊「CUNP1\|新標點和合本(神)」）取原文，正規化只用 verify:scripture 白名單（去空白、裏→裡、去「」『』）以外**不做任何改字**，輸出 `ui/reader/verses.js` |
| 2 檔案格式 | — | `globalThis.READER_VERSES = Object.freeze({ v: 1, src: '<scenes.js 內所有 ref 排序後串接的 SHA-256 前 8 碼>', verses: { 'NUM26': { '26:53': '…', '26:54': '…' } } });`＋`if (typeof module !== 'undefined') module.exports = …`。是 `.js` 不是 `.json`：用 `<script>` 載入，不需要任何人 `fetch`，本機 `file://` 測試頁也能用 |
| 3 載入 | 轉接器 | 與 `scenes.js` 同一步用 `<script>` 載入（4.1）；載入失敗＝同 `scenes.js` 失敗處理（入口顯示失敗訊息、正式經文卡照常） |
| 4 驗證 | 轉接器（執行期） | `READER_VERSES.v===1`；`src` 與當下 `READER_SCENES` 重算相符；本章 `scene` 要用的每個 ref 都有非空字串。任一不過 → 本章 `ctx.scene = null`、`ctx.verses = {}`（退回文字版，不擋啟動） |
| 5 傳遞 | 轉接器 | 只把**本章**用得到的節複製進新物件、`Object.freeze` 後放 `ctx.verses`；模組拿不到別章的經文，也拿不到 `READER_VERSES` 本體 |
| 6 顯示 | 模組 | 只從 `ctx.verses[ref]` 取字；取不到就只顯示節號（不顯示任何替代文字），並在測試頁標紅 |
| 7 檢查 | 測試 | `test/reader-contract.test.js`：`verses.js` 每節逐字等於 CUNP1 快取解析結果；`src` 相符；`ui/reader/reader.js` 不得出現 `READER_VERSES`、`READER_SCENES` 字樣（模組只看 `ctx`）；CI 環境沒有快取時，這一項標「略過」並在 PR 說明寫出來，不得當作通過 |

- 叩叩測試頁的 fixture：`ui/reader/dev/fixtures/*.json` 的 `verses` 欄位由叩叩的 Node 小腳本從 CC 產出的 `verses.js` 複製，不手打；CC 產出前，fixture 用「（經文待產生：26:53）」這類佔位字，畫面上一眼看得出不是經文。
- 這仍符合「經文只有一個正本」（契約 K17、4.6）：正本是 CUNP1 快取，`verses.js` 是可重產、可驗證的衍生檔。

---

## 8. 樣式、字級、無障礙

### 8.1 命名空間（契約 4.3，逐字適用）

- 所有 DOM 在 `<div class="jr-root">` 下；每條 CSS 規則以 `.jr-root` 開頭；class 用 `jr-` 前綴；變數用 `--jr-*` 定義在 `.jr-root`。
- 禁止：`*`、`html`、`body`、`:root`、裸元素選擇器開頭；`!important`；改寫任何正式 class。
- `body.reader-open #verse-card{display:none}` 這一條由 CC 寫在 `bible-game-v2.html`，不在 `reader.css`。
- 捲動鎖用正式 `lockBodyScroll()`／`unlockBodyScroll()`（`app.js:3031`、`3037`）；本輪閱讀頁是頁內區塊、不是浮層，原則上**不需要**捲動鎖。

### 8.2 字級（依 12/20 已合 dev 的字級修正，取代契約 4.7 的 token 名稱）

正式版現行 token（`bible-game-v2.html:37–51`）：`--fs-body`（`sm` 14px／`md` 16px／`lg` 19px）與放大係數 `--fs-k`（`sm`、`md` 為 1，`lg` 為 1.1875）。

| 用途 | 寫法 |
|---|---|
| 章名 | `calc(var(--fs-body) * 1.35)` |
| 金句 | `calc(var(--fs-body) * 1.08)` |
| 導言、今天看這裡、觀察點說明、relation 說明 | `var(--fs-body)` |
| 大綱、難處 | `max(15px, calc(var(--fs-body) * 0.9))` |
| 標籤、節號、出處 | `max(14px, calc(var(--fs-body) * 0.82))` |
| 按鈕 | `calc(15px * var(--fs-k))`（同正式 `.read-already-btn`） |

- 不得用隨視窗寬度變化的字級（`vw`、`clamp(…vw…)`）；任何文字下限 14px；模組不存字級。

### 8.3 無障礙（契約 4.8，逐字適用）

一般文字對比 ≥4.5:1、大字與觸控元件邊框 ≥3:1（壓在插畫上的字要加底色，以最亮那一塊量）；可點目標 ≥44×44、間距 ≥8px；`:focus-visible` 看得到、Esc 等同「收起」；狀態訊息 `role="status"`；遵守 `prefers-reduced-motion`；已讀、已看不只靠顏色。

### 8.4 效能（契約 4.10）

首頁額外下載 0；`reader.js`＋`reader.css`＋`scenes.js` 合計壓縮後 ≤40 KB；每章主圖 ≤250 KB；按入口後文字版 ≤1 秒內看到金句（中階手機、有快取）；插畫晚到不得把已讀段落推走（叩叩第四階段「4.5 秒後維持文字」做法可沿用，本輪上限改 4 秒以與契約一致）；只動 `transform`／`opacity`。

---

## 9. 正式核心機制保留要求（本模組會碰到的部分）

契約 K01–K35 全部適用。下表只列**本模組路徑最容易誤碰**的，以及各自怎麼證明沒碰。

| # | 機制 | 本模組的要求 | 怎麼證明 |
|---|---|---|---|
| K01 | 今日章節 | 入口只在選章後出現，不改首頁取章邏輯 | 第 11.3 節回歸：首頁今日章與改前相同 |
| K03 | 合併日 | NUM20 用新頁、NUM21 用舊頁，各自獎勵、出席一天 | 6.4「一定要驗」 |
| K06／K07 | 計分與不重複發 | 模組不加 XP；閱讀勳章只經 `markAsRead`；完成只經正式完成鈕 | 資料不變量測試（11.4） |
| K08／K09 | 累積天數、出席燈 | 模組不顯示天數、不寫「連續」「再 N 天」 | 靜態檢查＋截圖 |
| K11–K14 | 暫存補送、默想先存手機、帳號歸屬、跨裝置合併 | 模組完全不碰；帳號變動時被收掉 | 靜態檢查（不得出現 `_pending_v1`、`bible_state`）；11.4 切帳號情境 |
| K16 | 本機儲存邊界 | 只准 `jr1:` 前綴（本輪預期 0 個鍵；若要記「收起時捲到哪」可用 `jr1:pos`，只存數字） | 靜態檢查＋測試後列出 localStorage／sessionStorage 全部鍵 |
| K17／K18 | 經文唯一來源、金句完整 | 只顯示 `ctx.verse`；引語只從 `ctx.verses` 取（7.5） | 自動比對 DOM 金句＝`content.js` 原字串 |
| K19 | 日記語意 | 不顯示過去選擇、回應、默想 | 靜態檢查＋目視 |
| K20 | 難處說明 | ≤1 次點擊、收合列看得到第一條開頭 | 截圖三種字級 |
| K22–K26 | 情境題、默想、心情、AI、曠野呼聲 | 往下之後全部照舊；求助 1 步、不必捲動（契約 6.3） | playtest 17 步跑兩次（11.3） |
| K27 | 紅線九條 | 無計分、計時、倒數、驚喜獎勵；夜間文案更短 | 紅線逐條對照表附截圖 |
| K28／K31 | 裝備契約、獎勵改版未定 | 不顯示別針、收藏、寶物 | 7.4 禁止欄位靜態檢查 |
| K32 | 事件口徑 | 只多 5 個 `reader_*`；既有事件不重複 | 11.4 事件序列比對 |
| K33 | 字級 | 只讀 class，不存 | 靜態檢查 |
| K35 | 公開白名單 | 新檔由 CC 加白名單 | `npm test` |

---

## 10. 資料安全邊界

### 10.1 模組能做與不能做

| 能 | 不能 |
|---|---|
| 讀 `ctx`（含 `ctx.scene`、`ctx.verses`；兩個全域由轉接器讀，模組不讀） | 讀寫任何正式本機鍵（契約 4.4 清單）、`localStorage.clear()`、`sessionStorage.clear()`、讀寫實驗站鍵（`wilderness.*`、`sinai.*`） |
| 呼叫 `actions` 七個動作 | `fetch`、`XMLHttpRequest`、`WebSocket`、`sendBeacon`、`EventSource`、`import()` 外部網址、第三方網域資源 |
| 用 `jr1:` 前綴存純位置數字（非必要） | 存任何經文、章節文字、玩家文字、選擇、心情、完成狀態 |
| 載入同網域的 `ui/reader/*`、`img/reader/*` | 碰 `firebase`、`db`、`auth`、`gtag`；自建帳本、模擬登入、模擬 AI |

### 10.2 資料格式

本輪**零**玩家資料格式變更：不新增 Firestore 欄位、不新增事件以外的寫入、不改 `SYNC_FIELDS`、不改 `chapters/{key}` 結構。新增的只有五個 GA4／Firestore 事件流名稱（走正式 `track()`，參數不含文字；訪客不寫 Firestore 事件流的既有規則照舊）。**任何需要新欄位的想法（收藏、留景、跨裝置記讀到哪）一律另案、🔴 單獨問 James。**

### 10.3 兩條路徑寫入必須完全相同

同一章，用新閱讀頁完成與用舊畫面完成，雲端與本機寫入要逐欄相同（扣掉 `reader_*` 事件）。這是本輪最重要的資料安全驗收，方法見 11.4。

### 10.4 預覽一律隔離（James 2026-12-20 定案）

**James 原意**：不同意新版整合預覽連接正式 Firebase。訪客模式或正式資料庫中的測試帳號，不等於完整資料隔離；請用隔離測試環境、獨立測試專案或假資料驗證；不允許試讀者誤寫正式紀錄。預覽站不得呼叫正式資料庫、正式 AI 回覆端點，或把測試事件送進正式分析數據。叩叩可先在無 Firebase 的本機測試環境開發。

第一版「部署到 `reader` 預覽頻道（背後是正式 Firebase）、試讀用訪客或測試帳號」**作廢**。三個環境各自的規則：

| 環境 | 用途 | 連正式 Firebase？ | 規則 |
|---|---|---|---|
| 叩叩本機測試頁（11.2） | 模組開發與自測 | **不連**（頁面根本不載 Firebase SDK） | 照 11.2 |
| CC 本機整合測試（10.6） | 轉接器＋整個遊戲的資料不變量 | **不連**：Firebase 換成本機「寫入記錄器」 | 照 10.6 |
| 隔離預覽（10.5） | 給 James 與自願者手機試讀 | **不連**：同上，外加瀏覽器層鎖死 | 照 10.5；隔離檢查（10.5 末）全過才可發網址 |

- `integration/reader` **不部署**到現行 dev 預覽頻道（`dev`）或任何會載入正式 `firebaseConfig` 的網址；正式站（GitHub Pages）只發 `main`，`integration/reader` 不合進 `dev`／`main` 之前，正式站一個位元組都不會變。
- 現行 dev 預覽站維持原狀（它本來就連正式 Firebase，是既有內容審稿流程），與本規格無關；新閱讀頁永遠不出現在那裡。
- 「獨立測試專案」（另開一個 Firebase 專案、有真的登入與資料庫）**本輪不用**：假資料已足以驗本輪要驗的事（模組不寫資料，要證明的是「兩條路徑寫入相同」與「畫面與操作」）。若之後要驗登入、跨裝置合併這類非得有真後端的事，再另案提出——開新專案屬 🔴（新增雲端資源），要 James 單獨同意。

### 10.5 隔離預覽建置（CC 寫建置腳本；叩叩不碰）

**做法**：CC 寫 `scripts/build-isolated-preview.sh`，從 `integration/reader` 產生一份**另外的**靜態網站到版控外的暫存資料夾（不進 `public/`、不改 `deploy.sh` 的正式同步流程），內容與 `integration/reader` 相同，只做下列替換：

| # | 替換 | 目的 |
|---|---|---|
| 1 | 移除三支 Firebase SDK `<script>`（`bible-game-v2.html:1634–1636`），改載 `isolated/firebase-shim.js`：一個假的 `firebase` 物件，`auth()` 永遠是訪客、`firestore()` 的所有寫入只記到記憶體（10.6 的寫入記錄器），不發任何網路請求 | 不呼叫正式資料庫、不能登入 |
| 2 | 刪掉 `firebaseConfig` 整段（正式專案 ID、API 金鑰字串不得留在產物裡） | 程式就算想連也沒有地址 |
| 3 | `AI_FUNCTION_URL`、`LINE_FUNCTION_URL`（`app.js:274–275`）在產物裡換成空字串；AI 默想回覆改走正式程式既有的失敗退路文字，前面加一行「（預覽版：默想不會送出，這是固定範例回覆）」 | 不呼叫正式 AI 端點 |
| 4 | 移除 GA4 `gtag` 載入（`bible-game-v2.html:9–18`）；`track()` 改成只記到寫入記錄器 | 不把測試事件送進正式分析數據（GA4 與 Firestore 事件流都不送） |
| 5 | `<head>` 加 `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'self'; img-src 'self' data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'">` | **瀏覽器層的保險**：就算程式漏改，任何連往外部網域的請求（資料庫、AI、GA4、Google 字型）都會被瀏覽器擋下 |
| 6 | 頁面頂端固定一條橫幅：「預覽測試版：不能登入、不會存到雲端、默想回覆是固定範例。」 | 試讀者知道這不是正式遊戲 |
| 7 | 字型改用系統字型（拿掉 `fonts.googleapis.com`） | 配合第 5 項；版面差異列入「沒驗到的」 |

> **2026-12-27 起停用**：James 決定授權確認前，新版只給他私人試玩、要真的限制存取。`reader-iso` 已刪除（三個檔案實測 404）。**不要重新部署**；本機隔離驗收照舊：`bash scripts/build-isolated-preview.sh both` 後只綁 `127.0.0.1` 開 `test` 產物。下面是停用前的寫法。

**部署位置**：Firebase Hosting 預覽頻道 `reader-iso`（網址形如 `bible-game-bcb84--reader-iso-xxxx.web.app`），只放靜態檔。

- 為什麼不用實驗站（`st00777.github.io/bible-game-lab`）：它和正式站 `st00777.github.io/Bible-game` **同一個網域來源**，瀏覽器的本機儲存是共用的——試讀頁會讀到、甚至覆寫試讀者手機上正式遊戲的訪客紀錄（`bible_state` 等）。預覽頻道是獨立網域來源，本機儲存與正式站完全分開。
- 靜態託管不碰資料庫、函式、分析；產物裡沒有正式設定、瀏覽器又鎖死只准連自己，所以這個網址**不會碰到任何正式資料**。部署指令只用 `firebase hosting:channel:deploy reader-iso`（不用 `firebase deploy`），屬三級授權 🟢（預覽部署），事後回報。

**隔離檢查（每次部署前都跑，全過才發網址；任一不過就不部署）**

| # | 檢查 | 通過標準 |
|---|---|---|
| I1 | 靜態掃描產物全部檔案 | 0 處出現：`bible-game-bcb84`（正式專案 ID）、正式 API 金鑰字串、`firestore.googleapis.com`、`identitytoolkit`、`securetoken`、`a.run.app`、`cloudfunctions.net`、`googletagmanager`、`google-analytics`、`G-HZ3EGYB8BB`、`gstatic.com/firebasejs`、`access.line.me` |
| I2 | CSP 標頭存在且內容與第 5 項逐字相同 | 是 |
| I3 | 本機開產物，跑 `bible-playtest` 17 步（含寫默想、AI 回覆、完成、領裝備、開曠野呼聲），同時記網路請求 | 除了頁面自己的網域，**0 個請求**；瀏覽器主控台的 CSP 阻擋訊息也是 0（有阻擋＝程式還有地方想連外，要修到 0，不能靠 CSP 擋著了事） |
| I4 | 部署後用手機視窗再跑一次 I3 | 同上 |
| I5 | 曠野呼聲（紅線 2） | 隔離版按得開、能寫，但送出只進記錄器；畫面明說「預覽版不會真的送出」 |

I1–I5 的結果（含網路請求清單截圖）附在整合 PR，並寫進交給 James 的試讀說明。

### 10.6 CC 本機整合測試：寫入記錄器（取代第一版「兩個測試帳號」）

- `isolated/firebase-shim.js` 把遊戲對 Firestore 的每一次 `set`／`update`／`add`／`delete`（路徑、欄位、型別、是否 merge）與每一次 `track()` 依序記下來；`window.__writeLog` 可匯出 JSON。本機儲存另外列出全部鍵。
- 11.4「兩條路徑寫入相同」改用它：同一章各開一個乾淨瀏覽器設定檔，一次用新閱讀頁、一次用舊畫面完成（含寫默想），比對兩份寫入紀錄——路徑與欄位集合、型別相同；扣掉 `reader_*` 事件後事件序列相同；本機鍵只差 `jr1:*`。時間戳、亂數 ID 這類本來就會不同的值只比型別。
- 記錄器只驗「遊戲程式送出了什麼」，驗不到正式安全規則與伺服器端行為；本輪模組不寫資料、安全規則不變，所以足夠。這條限制寫進 15 節。
- 這一步**不需要安裝任何東西**。Firebase 官方本機模擬器（需另裝 Java）本輪不用；若之後要用，安裝屬 🔴，先問 James。

---

## 11. 測試方式

### 11.1 自動（每個 PR 必過）

1. `npm test`（安靜輸出，只貼通過／失敗數）。
2. 新增 `test/reader-contract.test.js`，至少檢查：
   - `ui/reader/*.js` 不得出現：`fetch(`、`XMLHttpRequest`、`WebSocket`、`sendBeacon`、`EventSource`、`import(`、`firebase`、`gtag(`、`.clear(`、`bible_state`、`_pending_v1`、`ach_unlocked`、`local_stats`、`wilderness`、`sinai`；`localStorage`／`sessionStorage` 的鍵字面值只能以 `jr1:` 開頭。
   - `ui/reader/*.css`：每條規則選擇器以 `.jr-root` 開頭；無 `!important`；無 `vw` 字級。
   - `READER_SCENES`：鍵都在 `READER_CHAPTERS`、都存在於 `content.js`；每筆 `v===1`；`src` 與 7.2 重算相符；`spots` 1–4 個、`x`/`y` 在 (0,100)、`ref` 都是本章（`民 9:`／`民 20:`／`民 26:` 開頭）；無 7.4 禁止欄位；NUM26 `roster` 加總＝`total.n`＝601730。
   - `verses.js`：照 7.5 第 7 步（逐字對 CUNP1 快取、`src` 相符、模組檔不得出現 `READER_VERSES`／`READER_SCENES`）。
   - NUM26 渲染順序：5a 節點在插畫與導言節點之前（6.5）。
   - 隔離建置（CC 的腳本，不在叩叩 PR）：10.5 的 I1、I2 做成 `test/isolated-preview.test.js`，對建置產物跑。
   - 圖檔：`img/reader/*.webp` 每張 ≤250 KB。
   - 契約 4.10：三個模組檔 gzip 後合計 ≤40 KB。
3. `npm run verify:scripture` 照常通過（模組不改 `content.js`，應與 dev 相同）。

### 11.2 叩叩本機測試頁（不需 Firebase）

- `ui/reader/dev/harness.html`：載入 `reader.css`、`reader.js`、`scenes.js`，用 `fixtures/NUM9.json`、`NUM20.json`、`NUM26.json` 當 `ctx`；`actions` 換成記錄呼叫的假函式並顯示在頁面下方。
- fixture 由 `content.js` 實際欄位產生（叩叩可寫一支 Node 小腳本放 `ui/reader/dev/`；不得手打經文）。
- 測試頁要能切：三種字級、日／夜、`reducedMotion`、`scene:null`（文字版）、`merged`、`done`、`readDone`、圖片 404、圖片延遲 6 秒、`hard` 空、`outline` 空。
- 叩叩交件附 390×844 截圖：三章 ×（`sm`／`md`／`lg`）×（插畫／文字版）×（日／夜），外加 NUM26 最大字級全頁、NUM20 `merged`、圖片失敗。

### 11.3 CC 整合後（`integration/reader` 分支，本機與隔離預覽）

1. `bible-playtest` 自動 17 步跑兩次，**都在隔離產物上跑**（本機，再到 `reader-iso` 頻道）：一次完全不按入口（證明舊路徑沒壞）、一次三章都用新閱讀頁；兩次都同時做 10.5 的 I3 網路檢查。不在任何連正式 Firebase 的網址上跑；正式後端那一側的回歸，只靠下面第 2 點（`READER_CHAPTERS = []` 時與 `dev` 相同）證明，不在正式後端上做任何試讀。
2. 回歸截圖：`READER_CHAPTERS = []` 時，三章與非試讀章的焦點模式和 `dev` 逐像素比對無差。
3. 非試讀章（例 NUM10、NUM21）不出現入口。

### 11.4 資料不變量（最重要）

| 情境 | 做法 | 通過標準 |
|---|---|---|
| 兩條路徑寫入相同 | 隔離產物＋寫入記錄器（10.6），兩個乾淨瀏覽器設定檔，同一章分別用新頁、舊頁完成（含寫默想） | `chapters/{key}` 欄位集合與型別相同；主文件欄位相同；`stats` 增量相同；事件序列扣掉 `reader_*` 相同；本機鍵集合只差 `jr1:*` |
| 默想不被清掉 | 默想框先打字 → 回頁首開新閱讀頁 → 收起 | 打的字還在 |
| 換章、離開、切帳號 | 開著新閱讀頁時分別換章、按「← 返回」、登出再登入 | 模組被收掉、無殘留計時器（DevTools Performance 無持續 rAF）、無錯誤 |
| 合併日 | 見 6.4 | 各自裝備、出席一天 |
| 失敗退路 | 擋掉 `reader.js`；擋掉圖片；把 `scenes.js` 某章 `src` 改錯 | 分別：入口顯示失敗訊息、文字版、該章退回文字版；遊戲照常 |

### 11.5 真人與真機（CC 列清單，James 或自願者做）

- 真機：iPhone Safari、Android Chrome、LINE 內建瀏覽器各一次：開、讀、讀整章外連回來、往下、完成；最大字級；系統放大；橫豎轉向；弱網。
- **理解驗收（只 NUM26，回應 James 回饋）**：自願者讀完，問同一題「這份名單跟分地有什麼關係？」，匿名記「能說明／部分／未提及／誤讀」。通過線：說得出「人數是分地依據之一（人多多分、人少少分）」與「還要拈鬮」兩點的人，比第四階段 B 版多；樣本小只用來找問題，不推論留存（2026-12-18 研究原則：不訪談停用玩家、不看任何人的默想或選擇）。
- NUM9、NUM20 只問一題：「讀完知道接下來要做什麼嗎？」（驗「往下」是否清楚）。

---

## 12. 回退方式

| 層級 | 動作 | 影響 | 資料處理 |
|---|---|---|---|
| 1 單章 | 從 `READER_CHAPTERS` 移除該章 | 該章入口消失 | 無（模組不寫資料） |
| 2 全部 | `READER_CHAPTERS = []` | 三章入口消失；首頁本來就不載模組 | 無 |
| 3 預覽 | 不部署或刪除 `reader` 頻道 | 試讀網址失效 | 無 |
| 4 程式 | 還原 `integration/reader` 的合併提交 | 回到 dev 原狀 | 無 |
| 5 本機 | 試讀者手機若留有 `jr1:*` 鍵 | 無功能影響；下一版可由轉接器清掉 `jr1:` 前綴鍵（只清這個前綴） | 不得整份清除 |

- 正式站本輪不上；將來上正式站時，熱修＝層級 2 一行，直接修 `main` 並同日合回 `dev`（CLAUDE.md 熱修規則），仍要先照 🟡 給上線卡。
- 透過新閱讀頁領到的閱讀勳章（+15 XP）與完成紀錄，是正式 `markAsRead`／完成鈕寫的，與舊路徑相同，**回退時不撤回**（撤回等於改玩家資料，🔴）。

---

## 13. 交件流程

1. CC 從 `dev` 開出 `integration/reader`（本規格合 dev 後建立並推上遠端），之後每週內容合進 `dev` 後由 CC 把 `dev` 合回一次。
2. 叩叩從 `integration/reader` 開分支 `codex/reader-num-<日期>`，PR 目標＝`integration/reader`（**不是 dev、不是 main**）。
3. 一個 PR 只放本輪 M1＋M2；不得混內容批次或品質修復。
4. PR 說明必附：`CONTRACT-CHECK`（本規格第 4–11 節逐條「做到／沒做到＋原因」）、截圖（11.2）、`npm test` 摘要、每個新檔原始與 gzip 大小、對比表、「沒驗到的」清單。
5. CC 審查（含 `code-reviewer` 紅線審）→ 跑主編審新文字（7.3）→ 寫轉接器 → 跑 11.3、11.4 → 合進 `integration/reader`。叩叩再做一次 PR 對帳（`docs/agents/external-advisor.md` 時機 1）。
6. 預覽部署只用 10.5 隔離產物、隔離檢查全過才部署；正式站另案、🟡；上正式站前要另寫「正式後端上線計畫」（包含真後端下的兩條路徑比對要怎麼做而不碰真實玩家資料），先給 James。

---

## 14. James 的決定（2026-12-20 夜，第四輪）

| # | 題目 | 決定 | 落點 |
|---|---|---|---|
| Q1 | 試讀預覽可否連正式 Firebase、試讀用訪客或測試帳號？ | **不同意**。用隔離環境、獨立測試專案或假資料；不准試讀者誤寫正式紀錄；預覽不得呼叫正式資料庫、AI 端點、正式分析 | 10.4–10.6、11.3、11.4；本輪採假資料＋瀏覽器鎖死，獨立測試專案另案 🔴 |
| Q2 | 第二輪是否以 NUM6 為第一章？ | **暫列候選，第一輪完成後才開始** | 2.2 |
| — | 補充 1 | NUM26 分地用途要真正出現在手機第一屏 | 6.5（定義與 6 張截圖驗收） |
| — | 補充 2 | 明確定義經文小檔由轉接器載入並傳給模組，避免與「模組禁止 fetch」衝突 | 5.1 `ctx.verses`、7.5 |
| — | 補充 3 | 新版整合仍不得直接上正式站 | 10.4、13 第 6 步 |

目前沒有待 James 決定的題目。（插畫、觀察點文字的審稿照既有規則：主編審＋James 每週 ≤10 分鐘審圖，不另問。）

---

## 15. 本文件沒有驗到的

- 沒有實跑叩叩作品或寫任何程式；接點行號是讀 `dev` 2a0e58f 原始碼得到的。
- 叩叩三張插畫重壓到 250 KB 以下後的畫質未看。
- 觀察點與 NUM26 relation 的新文字都還沒寫、沒審；本文件只寫格式與規則，引用的經文節號已對 CUNP1 快取（`~/bible-work/.cunp1-cache/NUM/9、20、26.html`，皆含識別區塊）核過。
- 「先講用途」是否真的讓 NUM26 更好懂，要第 11.5 節真人重測才知道。
- `scripts/build-reader-verses.js`（7.5）、`scripts/build-isolated-preview.sh`＋`isolated/firebase-shim.js`（10.5、10.6）尚未寫（CC 待辦，叩叩交件前後皆可平行做）。
- 隔離版拿掉了 Google 字型（10.5 第 7 項），字形與正式站略有差異；寫入記錄器驗不到正式安全規則與伺服器端行為（10.6）。
- NUM26 新版面順序（6.5）能不能在 360×740 `lg` 放下 5a 全部，要實作後量；放不下時的處理已寫，但未試。
