# 內容版本管理設計：每章 rev＋紀錄 contentRev＋舊版封存

> 2026-12-20 · 狀態：**P0 護欄已生效；P1 之後全部是提案、未啟用**
> 依據：James 2026-12-20 指示「採用每章 rev、contentRev 與舊版封存的方向進行技術設計……不得變更歷史選擇的意義。可以建立護欄、規格及隔離測試，但正式玩家資料格式變更須另行取得我的同意。」
> 前案：實驗站 `docs/phase3/04-content-inventory.md` 第七節（方案①）、`00-cc-review-summary.md` 第三節、`05-content-standard-3.0.md` §10、`legacy-baseline.md` V1–V13。
> 程式行號以本分支起點 `origin/dev` a59b087 為準。

---

## 〇、給 James 的一頁摘要

**問題一句話**：日記只記你選了「A／B／C／D」哪個字母，回頭看日記時，畫面拿這個字母去「現在的」題目裡查文字。所以只要我們改寫某章的選項，玩家日記裡「我當時的選擇」就會悄悄變成新的那句話。

**這次做了什麼**
1. **護欄（現在就生效）**：`npm test` 多了一道檢查。已經放進遊戲的 315 章（包括還沒到日期、可能有人提前做的章），只要有人改到「日記會顯示的文字」，測試就會失敗，並用白話說明為什麼、該怎麼辦。
   - **擋**：選項、情境回應、默想標題與引導、經文活動（排序／配對）的題項與回饋文字；另外也擋裝備的名稱／圖示／部位（背包靠這些認裝備）。
   - **不擋**：金句、裝備說明（desc）的經文修正、導讀、場景、題目、節號。**另一個分支正在修的經文錯字不會被擋**（包括利 15 配對題的節號更正）。
   - 只是錯字、意思沒變的修正，有正式通道：跑一行指令、寫明理由，PR 裡附舊→新原文。
2. **設計**：每章加版本號（rev）、每筆完成紀錄記下當時的版本（contentRev）、舊版文字存進一個平常不載入的封存檔。下面第四節逐一推演你指定的五個情境。
3. **隔離測試**：把設計裡的判斷規則寫成遊戲不會載入的獨立程式，用假資料跑 26 個測試，五個情境都過。**正式玩家資料一個字都沒動，遊戲行為完全沒變。**

**總原則**：拿不到玩家當時那一版時，日記寧可只顯示「你當時選了 B」和一句說明，也絕不把新文字當成他當年的選擇。他自己寫的默想、AI 回應永遠照原樣顯示。

**要你決定的事**
| # | 事項 | 我的建議 |
|---|---|---|
| 1 | **P1：完成紀錄加一個 `contentRev` 欄位**（正式玩家資料格式變更，🔴 需你另行同意） | 同意，但不急；等內容標準 3.0 第二版定案、確定要改哪些舊章時再上。在那之前護欄已經擋住偷改，舊日記不會被改 |
| 2 | ADR 0005「已上線章最多換最弱一格」跟你 12/20 的指示衝突（換掉的那格，選過它的人日記就變了）。護欄現在已經擋下這種改法 | 把這句改成「要換就走版本管理」，在 3.0 第二版一起落檔 |
| 3 | 拿不到舊版時，日記顯示的說明文字（例：「這題後來改過。以下是你當時選的字母……」，全文見 3.7） | 先照草稿，P1 時再給你手機看 |
| 4 | （選做）8/30 以前創 2/4/6/8/11 曾換過一格（PR #52），那之前做過的玩家日記已經是新文字。要不要從 git 歷史找回舊版、補進封存 | 不急，P2 之後再議；人數很少，且需要讀玩家完成日期才知道有沒有人受影響 |

**不做會怎樣**：只要不改舊章的選項，什麼事都不會發生——護欄保證這一點。但 3.0 第二版若要修高風險舊章（例：創 36 主編建議換題），沒有版本管理就只能「不改」或「改了讓舊日記變意思」二選一。

---

## 一、名詞

| 名詞 | 意思 |
|---|---|
| 凍結欄位 | 日記或「已完成章重看」會拿來跟玩家紀錄配在一起顯示的內容文字（第二節） |
| rev | 章節物件上的版本號，整數，沒寫＝0。只有凍結欄位的「意思」改了才 +1 |
| contentRev | 完成紀錄上記的「作答當時那章是第幾版」（提案，未啟用） |
| 封存表 | 每章舊版凍結欄位的原文，提案檔名 `content-archive.json` |
| 指紋 | 凍結欄位正規化後的 64 位元雜湊；用來抓「有沒有被改過」 |
| 基準（rev0） | 2026-12-20 快照當下 315 章的凍結欄位。這之前若有改過，已無法從資料推回（見 5.6） |

---

## 二、凍結欄位的精確定義（以程式為準）

判準：**某個畫面把「玩家紀錄」（選的字母、互動結果）跟「內容文字」配在一起，讓人讀成「這是你當時的經歷」**，那段內容文字就是凍結欄位。只是讓人重新閱讀內容、沒有宣稱「你當時如何」的畫面，不算。

### 2.1 會讀到的畫面與欄位

| 畫面 | 程式位置（app.js） | 讀的 content 欄位 | 配的玩家紀錄 |
|---|---|---|---|
| 日記列表卡片標題 | `renderDiaryList` 3321 | `reflectionTitle` | 有默想的章 |
| 日記搜尋 | `filterDiary` 3343 | `reflectionTitle`（另有章名，來自 BOOKS） | 同上 |
| 日記詳情「默想主題」 | `showDiaryDetail` 3356–3357、3387–3392 | `reflectionTitle`、`reflection` | 玩家默想（他是針對這個問題寫的） |
| 日記詳情「你的選擇」 | 3358、3367–3372 | `choices[].k`＋`choices[].text`（用 `choiceSelected` 字母查） | `choiceSelected` |
| 日記詳情「情境回應」 | 3359、3373–3378 | `responses[字母]` | `choiceSelected` |
| 日記詳情「經文裡的一幕／線索」 | 3380–3385 → core.js `interactSummary` 350–356 | `interact.kind`、`interact.items[].text／ref`、`interact.pairs[].l／r／ref` | `interact` |
| 已完成互動章重看 | `renderInteract` 2116–2158（done 分支）→ `renderInteractResult` 2269–2290 | 同上，**加上 `interact.doneText`／`skipText`**（2289：依紀錄的 result 顯示「當時的回饋」） | `interact.result` |

### 2.2 凍結範圍（護欄與指紋的實際定義，`tools/content-versioning/versioning.js` 的 `frozenView`）

| 部分 | 欄位 |
|---|---|
| choice | `choices[].k`＋`text`（以字母對應，順序無關；字母對調會被抓到）、`responses` 全部字母 |
| refl | `reflectionTitle`、`reflection` |
| interact | `interact.kind`、`items[].text`（順序算數：排序題的順序就是內容）、`pairs[].l`／`r`、`doneText`、`skipText` |
| 另一道（不屬版本管理） | 裝備識別：`baseItem`／`bonusItem` 的 `name`、`emoji`、`slot`（不變量 V11）；**沒有勘誤通道**，永不改 |

### 2.3 明確不凍結（附理由）

| 欄位 | 理由 |
|---|---|
| **`verse`、`verseRef`（金句）** | 日記不顯示；重看章節時本來就該看到正確經文。正在修經文錯字的分支不能被擋 |
| **`baseItem`／`bonusItem` 的 `desc`** | 玩家背包 `state.items` 存的是**領取當時的副本**（`{emoji,name,desc,slot,chapter}`），改 content 不影響已領的裝備；AI 看裝備也是讀副本（`equippedVerses`）。經文勘誤要能改 |
| `interact.items[].ref`、`pairs[].ref` | 節號是出處標註；只更正節號不改意思（利 15 配對題的節號錯誤正在修，不能被擋）。封存表仍保存當時的節號，顯示時用最新那版的節號 |
| `q`、`interact.prompt` | 日記不顯示題目。重看已完成章會顯示，但不宣稱「你當時如何」。改題目讓舊選項失去脈絡時，選項本身必然一起改 → 由 choice 部分抓到。**例外規則**（寫進 3.0 第二版）：只改題目、選項文字不動、但四格意思因此變了的情況，視同改意思，要升 rev |
| `interact.hint`、`guide.*`、`scene`、`sceneEmoji`、`node.*`、`readTime`、`choices[].ref` | 只在作答當下或閱讀時出現；`choices[].ref` 只用來取回顧章的 emoji（core.js `choiceEmoji`） |
| `type`、`reviewOf` | 不在日記裡；但改了會讓已完成的人重看時章的功能不同。沿用現行規定（先查有沒有人提前完成），不由本護欄擋 |
| AI 呼叫送的 `reflectionTitle`（2461） | 只在作答當下送出，回應文字已存在紀錄 `aiResponse`，與後來內容無關 |

一般章（非互動章）的已完成重看（`selectChapter` 2011–2095、`renderChoices` 2098–2111）只重畫四格、不標出玩家當時選哪格，屬「重新閱讀」，不在凍結判準內。**P1 之後若想在重看畫面標出「你當時選了 B」，必須走 3.7 的同一套決定規則。**

### 2.4 與前案的差異（統一給 3.0 第二版）

| 項目 | 04 §7.2 | 05 §10.2 | 本設計（以程式為準） |
|---|---|---|---|
| `doneText`／`skipText` | 🟢 安全（只在作答當下） | 未列 | **凍結**：app.js 2289 在已完成章重看時顯示為「當時的回饋」 |
| `reflection`（默想引導） | 🔴 會改變 | 「問同一件事」前提下可修 | **凍結**（日記顯示）；同一件事的錯字走勘誤通道 |
| `q` | 🟠 間接 | 未列凍結 | 不凍結＋例外規則（見 2.3） |
| `interact` 節號 | 併在題項內 | 題項凍結 | 節號不凍結，文字凍結 |
| `type`、`reviewOf` | 🟠 | 凍結 | 不在日記；沿用既有規定 |
| 主編建議「指紋判定＋四格意義標記」 | — | — | 採用：指紋抓任何改動（3.2），人判斷走哪條通道（3.8），封存表記 `meaningChanged` |

---

## 三、資料設計

### 3.1 每章 rev（提案，P2 才會出現）
- 章節物件加選填 `rev: 整數`，沒寫＝0。現在 315 章都沒有。
- 只有「改意思」才升（3.8）。升一次＝把上一版凍結欄位原文搬進封存表。
- **版本管理上線前（`VERSIONING_ENABLED = false`），任何章帶 rev 都會讓測試失敗**：遊戲程式還不認得 rev，帶了也只是讓人以為有保護。

### 3.2 指紋演算法 `fnv1a64/canonical-json/v1`
1. 從章節取出 2.2 的三部分，每段文字正規化：Unicode NFC、`\r\n`→`\n`、連續半形空白／Tab 併成一格、換行兩側半形空白去掉、頭尾去空白。**全形空白、標點、全半形不抹**（玩家看得出差別）。
2. 選項整理成「字母→文字」、回應「字母→文字」，物件鍵排序後轉成 JSON 字串（同內容不同鍵順序得到同一字串）。
3. 對 UTF-8 位元組做 FNV-1a 64 位元雜湊，輸出 16 位十六進位。
4. 每部分各一個指紋（失敗時能說出改到哪一部分），整章另一個指紋（封存表驗證用）。

選 FNV-1a 而非 SHA：同步、Node 與瀏覽器都不必非同步 API，P1 若要在瀏覽器驗封存也能直接用。它不防惡意偽造——用途是抓意外改動，夠用。

### 3.3 快照檔（P0，已建）
- 檔案：`tools/content-versioning/frozen-snapshot.json`，約 40 KB，**一章一行**（兩個分支改到同一章時 git 會衝突，看得見）。
- 內容：`chapters[key] = { rev, choice, refl, interact }`（三部分指紋，`interact` 無則 `-`）、`items[key]`＝裝備識別指紋、`log[]`＝每次更新的日期／章節／理由。
- key 用存檔 key（`ACT10`、`GEN36`），與 `users/{uid}/chapters/{key}` 同一套。
- 指令：`npm run freeze:check`；`npm run freeze:snapshot -- --add-new`；`npm run freeze:snapshot -- --update KEY[,KEY] --reason "…"`；`--init`（已存在時拒絕）。

### 3.4 封存表（提案，P1 建空表、P2 起有內容）
- 檔案：repo 根目錄 `content-archive.json`（JSON，不是程式碼；Node 測試直接讀）。上線時要加進 `deploy.sh` 同步清單與 `test/hosting-allowlist.test.js` 白名單。
- 格式：
  ```json
  { "schema": 1, "algorithm": "fnv1a64/canonical-json/v1",
    "chapters": { "GEN36": { "revs": {
      "0": { "fp": "整章指紋", "retiredOn": "2027-01-10", "meaningChanged": true,
             "changed": ["choice", "refl"], "reason": "3.0 第二版：B 格改為…",
             "view": { "choices": [...], "responses": {...}, "reflectionTitle": "…", "reflection": "…", "interact": null } } } } } }
  ```
  `retiredOn`＝下一版在**正式站**上線的台灣日期（＝這一版停止供應的日子）。`view` 保存原文（含節號），形狀與章節物件相同，所以同一支 `frozenView` 能處理。
- 何時載入：**只有打開日記、且至少一筆紀錄需要舊版時**才 `fetch`，與讀 Firestore 同時進行，最多等 5 秒；逾時或失敗就照 3.7 的退路顯示。一般遊玩完全不載入。
- 大小估算（用目前 315 章實算）：每封存一版平均約 **2.6 KB**（最大 5.1 KB）。改 50 章各一次 ≈ 130 KB；315 章全改一次 ≈ 0.8 MB（content.js 現為 1.79 MB）。
- 建置期檢查 `checkArchive`（P2 起接進測試）：rev＝n 的章必須有第 0…n-1 版、每版指紋對得上原文、`retiredOn` 是日期且不倒退、不准「白升版」（新版與上一版凍結欄位相同）。

### 3.5 章節紀錄欄位（**只是提案，不啟用**；啟用＝正式玩家資料格式變更 🔴）
| 欄位 | 型別 | 何時寫 | 說明 |
|---|---|---|---|
| `contentRev` | 非負整數 | **建立完成紀錄 entry 的那一刻**（`saveChapterRecord`，app.js 617–628），取玩家眼前那份內容的 rev | 進 `chapter_pending` 佇列時就已蓋章；補送時原樣送出，**補送程式絕不補蓋** |
| `reflectionContentRev` | 非負整數 | 只在 `planChapterWrite` 走 upgrade（補默想）且這次默想所見版本 ≠ 原紀錄 `contentRev` 時 | 兩支手機各做一次的罕見情況；讓默想題目對到他真正回應的那版 |

配套：
- core.js `planChapterWrite` 的 `RECORD_FIELDS`（417）要加 `contentRev`；不加的話新程式也寫不進去（隔離測試「情境二-a」已證明現行程式會丟掉這個欄位）。upgrade 依 `planVersionFields` 補 `reflectionContentRev`。
- `upsertChapterPending`（core.js 399–408）同章合併時保留第一筆，所以第一次作答的 `contentRev` 會被保留（測試「情境一-e」用現行函式驗過）。
- 本機佇列 `chapter_pending_v1:{uid}` 的每筆也會多這個欄位——這也是玩家資料格式（本機）變更，一併屬 🔴。
- 不需改 `firestore.rules`（`users/{uid}/**` 本人可寫、無欄位白名單，rules 第 19–21 行）。
- 主文件 `users/{uid}` 不加任何欄位；`SYNC_FIELDS` 不動（不變量 V6 不受影響）。
- 埋點：`choice_confirm` 可加 `contentRev`，讓改版前後的字母分布分得開；屬指標語意改動，要追 `docs/metric-changelog.md`，可與 P1 分開做。

### 3.6 舊紀錄沒有 contentRev 時怎麼推斷（`inferRev`）
**推斷只在顯示時做，永遠不寫回玩家資料。**（寫回推斷值＝用猜的改歷史，而且是正式資料變更。）

| 情況 | 判定 | 候選版本 |
|---|---|---|
| 有 `contentRev`、是非負整數、不大於這支手機的內容版本 | recorded | 就是它 |
| 有 `contentRev` 但大於這支手機內容的 rev | future（這支手機 content.js 是舊快取） | 那一版（這支手機拿不到 → 只給字母＋「重新整理」說明） |
| `contentRev` 是字串、負數、小數 | invalid | 所有版本 |
| 沒有 `contentRev`、這章從沒改版（rev 0、封存表沒有這章） | baseline | 第 0 版＝目前內容，與今天完全相同 |
| 沒有 `contentRev`、這章改過版 | 用**完成日期 `date`**（不是排程日期）比各版上線日：上線日 ≤ 完成日＋1 天的版本都算候選（寬限一天：手機日期是當地、上線日是台灣日期，上線當天早上也可能還是舊版） | 1 個＝inferred，多個＝ambiguous |
| 沒有 `contentRev`，而封存表載入失敗或日期壞掉 | ambiguous | 所有版本 |

為什麼沒寫 contentRev 的紀錄不能直接當第 0 版：舊程式可能「舊快取 app.js＋新 content.js」混載（GitHub Pages 快取約 10 分鐘、兩個檔案各自過期，沒有版本參數），那時它看到的是新版。機率小但存在，所以上線日之後的無版本紀錄一律算不確定。

### 3.7 日記顯示規則（`decideDiaryView`）
每一區獨立決定，只要**所有候選版本**在那一區的文字一致、而且每一版都拿得到，就照文字顯示；否則退一步：

| 區塊 | 確定 | 不確定或拿不到 |
|---|---|---|
| 你的選擇 | `B. 文字` | 只顯示 `B`＋說明：「這題後來改過。以下是你當時選的字母；當時的選項文字這裡暫時拿不到，所以不顯示，以免把新的文字當成你的選擇。」 |
| 情境回應 | 回應全文 | 選項確定、回應不確定 → 顯示選項，回應不顯示＋「這題的回應後來改過，當時的回應這裡暫時拿不到。」 |
| 默想主題（含列表標題、搜尋） | 標題＋引導 | 不顯示標題與引導＋「這章的默想題目後來改過；下面是你當時寫的默想。」列表卡片只顯示章名＋默想摘要；搜尋只搜章名與他寫的字 |
| 經文活動 | 經文對照＋當時的回饋（節號用最新版） | 不顯示＋「這章的經文活動後來改過，當時的內容這裡暫時拿不到。」紀錄的 `kind` 跟該版不同也算不確定 |
| future | — | 以上說明改為「這篇紀錄用的是較新的內容，重新整理頁面後就能看到。」 |
| 玩家自己寫的默想、AI 回應、心情、日期、時段 | **永遠照紀錄顯示**，不經過這套規則 | |

「已完成互動章重看」的「當時的回饋」也走同一套。所有說明文字都是草稿，P1 給 James 手機看再定（玩家可見）。

### 3.8 兩條修改通道
| | 勘誤通道（意思不變） | 改意思通道 |
|---|---|---|
| 例 | 錯字、標點、更正錯的節號 | 換立場、改寫回應、換默想問法、改經文活動題項 |
| 怎麼做 | 改 content.js → `npm run freeze:snapshot -- --update KEY --reason "…"` → PR 附舊→新原文 → 主編確認意思沒變 | 升 `rev`、舊版原文進封存表（含 `retiredOn`、`meaningChanged: true`、理由）、`npm test`（含 `checkArchive`）→ 新舊對照給 James 手機審 |
| 舊日記 | 顯示修正後的字（意思相同） | 依 contentRev 顯示當時那版 |
| 何時可用 | **現在** | **P2 之後**（P1 未上線前，這條路不存在；腳本也不提供繞道） |
| 誰判斷走哪條 | 寫手提出、主編（content-editor／叩叩）在 PR 確認；有疑義一律走改意思通道 | |

---

## 四、五個情境

每個情境都有對應的隔離測試（`test/content-versioning.test.js`，測試名以「情境 N」開頭）。

### 情境一：離線補送（用舊版作答，內容更新後才送出）
- **發生什麼**：玩家在第 0 版時離線完成（紀錄進 `chapter_pending`），隔天內容更新到第 1 版、手機重新整理後才連上網補送。
- **正確顯示**：第 0 版的選項、回應、默想題目。
- **絕不能顯示**：第 1 版的 B 選項文字當成他的選擇。
- **設計怎麼保證**：contentRev 在**建立 entry 那一刻**蓋章（`stampEntry`），補送時交易照 entry 原樣寫（`planVersionFields` 只搬 entry 的值，不讀當下內容）。舊程式排進佇列、新程式補送的 entry 沒有 contentRev → 不補蓋、顯示時依完成日期推斷。同章合併保留第一筆的版本（現行 `upsertChapterPending` 已如此）。兩支手機各做一次時，選擇看先寫入那筆的版本、默想題目看 `reflectionContentRev`。
- 測試：一-a（新程式離線）、一-b（舊佇列新程式補送）、一-c（上線當天，改過的 B 只給字母、沒改的 A 照常）、一-d（兩機 upgrade）、一-e（佇列合併）。

### 情境二：新舊客戶端混用
- **發生什麼**：(1) P1 上線後，還開著的舊分頁（舊 app.js）完成章節，不寫 contentRev；(2) 兩支手機一新一舊：A 機新內容寫了 contentRev＝1，B 機 content.js 是舊快取。
- **正確顯示**：(1) 由完成日期推斷；上線日（含前一天）之後的無版本紀錄，改過的部分只給字母。(2) B 機只給字母＋「重新整理就能看到」。
- **絕不能顯示**：B 機拿自己的第 0 版頂替第 1 版紀錄；或把推斷不確定的紀錄硬配目前文字。
- **設計怎麼保證**：`future` 判定（紀錄版本＞本機內容版本）；`maxRev` 取「本機內容」與「封存表」看得到的最大版本，content.js 舊、封存表新時候選會包含本機沒有的版本 → 保守。舊程式的 upgrade 用 merge 寫、不含 contentRev 鍵 → 不會蓋掉新程式寫的值（測試二-e 用現行 `planChapterWrite` 驗）。
- **做不到的部分（誠實列出）**：**舊版程式本身顯示日記時一定用目前文字**，新設計改不了舊程式。只能靠上線順序：P1 先上、至少隔 14 天才准第一次升 rev（P1.5），讓舊分頁自然淘汰；本專案沒有 Service Worker，正式站快取約 10 分鐘。
- 測試：二-a（現行寫入會丟掉 contentRev）、二-b、二-c、二-d、二-e、二-f（壞值）、二-g（時差寬限）。

### 情境三：舊日記（版本管理上線前的紀錄）
- **發生什麼**：今天以前的所有紀錄都沒有 contentRev。
- **正確顯示**：從沒改版的章 → 跟今天一模一樣（baseline，不需封存表）；之後改了版的章 → 依完成日期推斷，多半落在第 0 版、從封存表顯示原文。
- **絕不能顯示**：改版後的文字配在改版前完成的紀錄上。
- **設計怎麼保證**：基準快照在 P0（今天）建立，**從今天起任何凍結欄位改動都要過護欄**，所以「第 0 版＝今天的內容」這個假設成立；每次升版都強制封存上一版（`checkArchive`）。日期缺失或格式壞掉 → 當不確定。互動章舊紀錄沒有 `interact` 欄位 → 這區不顯示（沿用現行退路，不猜完成或跳過）。
- 限制：今天以前已經發生過的改動（例：ADR 0005 換最弱一格）推不回來，見 5.6。
- 測試：三-a、三-b、三-c、三-d。

### 情境四：提前完成（排程日前完成，之後內容又改）
- **發生什麼**：玩家 1/5 提前做了排程 1/20 的章，1/10 這章改成第 1 版（還沒到排程日，容易以為沒人做過）。
- **正確顯示**：第 0 版。
- **絕不能顯示**：第 1 版文字。
- **設計怎麼保證**：(1) 護欄不看排程日：快照裡每一章都受保護，包含未來日期的章（測試四-c）；(2) 推斷用**完成日期**不用排程日期；(3) 升版一律封存，不因「還沒到日期」免除。所以不需要讀玩家資料去查「有沒有人提前做」。
- 新章的例外：還在 dev 審稿、沒上正式站的新章不在快照裡，可以自由改；**內容批上正式站前**跑 `npm run freeze:snapshot -- --add-new` 把它們納入（列進發布清單，見 5.2）。
- 測試：四-a、四-b、四-c。

### 情境五：封存遺失（封存檔載入失敗或少一版）
- **發生什麼**：網路失敗、逾時、舊快取的封存檔少了最新一版、或封存內容被抄錯。
- **正確顯示**：目前版本的紀錄完全不受影響；需要舊版的紀錄只給字母、默想題目與經文活動不顯示，玩家自己的字照常。
- **絕不能顯示**：用目前內容頂替拿不到的舊版；用指紋對不上的封存文字。
- **設計怎麼保證**：`resolveRevView` 拿不到就回 `view: null`，沒有「退回目前內容」這條路；封存條目要指紋吻合才採用；建置期 `checkArchive` 擋下缺版、指紋不符、日期倒退、白升版。即使兩版在某一區其實相同，拿不到舊版就無從比對 → 也只給字母（保守）。
- 測試：五-a、五-b、五-c、五-d（互動章，含「只更正節號」視為一致）、五-e（建置期檢查）。

另有：指紋性質測試、隔離測試（遊戲頁面、app.js、core.js、content.js、deploy.sh 都不引用隔離模組、也沒有出現 `contentRev`；開關維持未啟用）。

---

## 五、遷移與上線計畫

### 5.1 階段總覽
| 階段 | 做什麼 | 改玩家資料？ | 授權 | 回退 |
|---|---|---|---|---|
| **P0 護欄**（本分支） | 快照＋護欄測試＋快照腳本＋隔離模組與測試＋本文件＋schema 文件指向 | 否 | 🟢 分支→PR→dev | 刪測試與快照即回到今天；不影響玩家 |
| **P1 紀錄與日記** | `RECORD_FIELDS` 加 `contentRev`；`saveChapterRecord` 建 entry 時蓋章；upgrade 補 `reflectionContentRev`；日記三處＋互動章重看改走 `decideDiaryView`；`content-archive.json` 先放空表＋加入部署清單與白名單；把隔離模組的純函式搬進 core.js 並補測試；`VERSIONING_ENABLED` 改 true（護欄改成「rev 必須有封存」） | **是：雲端章節紀錄與本機 `chapter_pending` 多一個欄位** | 🔴 **James 另行同意**＋先跑 bible-firestore-safety（第六節已預審）；上正式站 🟡 | 退回舊版 app.js 即可：已寫入的 `contentRev` 是多餘欄位，舊程式忽略；舊程式的 upgrade 不會刪它。資料不需回滾 |
| **P1.5 寬限** | P1 上正式站後至少 **14 天**才准第一次升 rev；期間觀察完成紀錄是否都帶 `contentRev`（唯讀對帳，只數「有無此欄位」不讀內容） | 否（唯讀） | 🟢 腳本；讀正式資料的對帳照既有慣例回報 | — |
| **P2 開始改意思** | 每改一章：升 rev、封存上一版、`npm test`、新舊對照給 James 手機審；隨週更內容批發布 | 否（只改 content 與封存檔） | 🟡 隨內容批上線 | 把該章改回上一版文字、rev 退回、刪封存條目：已帶新 rev 的紀錄會變 future → 只給字母（安全但難看）；所以退回前先確認那段期間的新紀錄數 |
| P3（選做） | 從 git 歷史找回 8/30 以前被換掉的格子，補成「基準之前」的版本 | 否 | James 決定（摘要第 4 題） | 刪封存條目 |

### 5.2 P0 之後立即生效的工作規則
1. 改已上線章的凍結欄位 → `npm test` 失敗。錯字走勘誤通道；改意思等 P2。
2. 每批新內容**上正式站前**（dev→main 的發布 PR）跑 `npm run freeze:snapshot -- --add-new`，把新章納入快照，和進版四步一起做。建議之後把這一行加進發布清單（本分支未改 CLAUDE.md）。
3. 裝備名稱／圖示／部位永不改；desc 經文勘誤照常。
4. 刪章、改章節 key → 測試失敗（不變量 V1／V2）。

### 5.3 P1 實作清單（屆時照做，現在不做）
- core.js：搬入 `frozenView`、`fingerprint`、`inferRev`、`resolveRevView`、`decideDiaryView`、`planVersionFields`；`RECORD_FIELDS` 加 `contentRev`；upgrade 合併 `planVersionFields`。
- app.js：`saveChapterRecord` 617–628 建 entry 時 `contentRev = chapterRev(getChapter(ch))`（同一個記憶體內容物件，即玩家眼前那份）；`openDiary` 3270 起並行載入封存表（5 秒逾時）；`renderDiaryList` 3321、`filterDiary` 3343、`showDiaryDetail` 3356–3385、`renderInteract` done 分支 2133–2155 改用決定結果。
- 測試：搬 `test/content-versioning.test.js` 到 core 測試；hosting 白名單加 `content-archive.json`；`deploy.sh` 同步清單加檔。
- 文件：`docs/firestore-schema.md` 正式補欄位、`docs/content-format.md` 補兩條通道。
- 終驗：正式站自動測玩＋真機（日記開啟、離線完成再補送、舊紀錄日記不變）。

### 5.4 什麼算「正式玩家資料格式變更」（🔴）
- 章節紀錄 `users/{uid}/chapters/{key}` 新增 `contentRev`、`reflectionContentRev`。
- 本機 `chapter_pending_v1:{uid}` 每筆新增 `contentRev`。
- 任何「回填」舊紀錄的動作——**本設計不做回填**（見 3.6）。
- 不算：content.js 加 `rev`、新增 `content-archive.json`、快照與測試（都是我們的內容檔，不是玩家資料）。

### 5.5 上線前後對帳
沿用 `tools/reliability/recon-readonly.js` 的五個數字（主文件完成章數、章節紀錄筆數、統計天數、profile 天數、默想文件數），P1 上線前後不得變少；另加一個「帶 `contentRev` 的新紀錄比例」（只數欄位存在與否）。

### 5.6 已知限制
1. **基準之前的改動推不回來**：rev0＝2026-12-20 的內容。之前若改過選項（ADR 0005 允許的「換最弱一格」，例：PR #52 創 2/4/6/8/11），那之前完成的玩家日記早已是新文字；只能用 P3 從 git 補。
2. **舊版程式顯示日記一定用目前文字**：靠 P1.5 寬限期淡化，無法根除。
3. **舊佇列＋兩機 upgrade**：P1 前排進佇列、P1 後才補送，且同章另一台新程式已先建立無默想紀錄 → upgrade 不知道默想所見版本，默想題目依原紀錄版本顯示（玩家自己的字不受影響）。需同時滿足四個條件，極罕見。
4. **勘誤通道依賴人判斷**：指紋只能說「改了」，說不出「意思變沒變」。靠 PR 附舊→新原文＋主編確認；有疑義一律走改意思通道。
5. 分析腳本與 `events.metadata.choice` 的字母口徑：改版後新舊字母不能直接合併統計，P1 的埋點欄位才分得開。

---

## 六、bible-firestore-safety 審查（依 `.claude/skills/bible-firestore-safety/SKILL.md` 五大區）

```
═══════════════════════════════
🔒 Bible-game Firestore 安全審查報告
═══════════════════════════════
審查範圍：B（P1 提案新增欄位）、C（寫入流程：saveChapterRecord／補送交易）、D、E；A 確認未動
讀過的檔案：firestore.rules、docs/firestore-schema.md、docs/backend.md（摘要）、
  docs/reliability-fix-2026-12-18.md、app.js（saveChapterRecord 592–635、_writeChapterRecordTxn 655–688、
  日記 3270–3410、互動重看 2116–2290）、core.js（planChapterWrite 416–432、佇列 385–411）、本文件

─── A. 安全規則 ───
✅ A1–A5 本設計不改 firestore.rules；users/{uid}/** 仍只允許本人（rules 19–21），新欄位不需改規則
✅ 不新增 collection、不新增 admin 路徑

─── B. 玩家內容保存 ───
✅ B1 無新的玩家輸入點；contentRev 是系統欄位
✅ B2 默想正文保存路徑不變（refl_pending → reflections；完成佇列只記 reflId，V7）
✅ B3 新欄位選填；讀取時缺欄有完整推斷（3.6），不會讓舊紀錄報錯或空白
⚠️ B3 舊佇列＋兩機 upgrade 時默想題目版本可能不準（5.6 第 3 點）；玩家文字不受影響。建議接受

─── C. 默想隱私邊界 ───
✅ C1 封存表只含我們寫的內容，不含任何玩家文字；決定規則不讀、不記錄默想內容
✅ C1 P1.5 對帳只數「有無 contentRev 欄位」，不讀默想
✅ C2 無 NLP／分析
✅ C3 reflections 子集合累積保存不變

─── D. Schema 變更影響 ───
⚠️ D1 新增 users/{uid}/chapters/{key}.contentRev、.reflectionContentRev（整數）＋本機
     chapter_pending 每筆 contentRev ＝ 正式玩家資料格式變更 → 須 James 另行同意（🔴，P1）
✅ D1 預設值：缺欄＝推斷，不寫 null／0（寫 0 會把「不知道」誤寫成「第 0 版」）
✅ D1 刻意不做 migration／回填：回填推斷值等於用猜的改歷史
⚠️ D1 RECORD_FIELDS 必須同步加 contentRev，否則新程式也寫不進去（隔離測試二-a 已證明）
✅ D2 無新 collection
✅ D3 既有欄位型別與 key 不變；舊程式 upgrade 用 merge，不會刪新欄位（測試二-e）
✅ 主文件 users/{uid} 不加欄位，SYNC_FIELDS／mergeSyncState 不受影響（V6）

─── E. 部署流程 ───
✅ E1 不部署規則、不部署 Functions；P1 只有前端（GitHub Pages，dev→main 🟡）
⚠️ E3 P1 要把 content-archive.json 加進 deploy.sh 同步清單與 hosting 白名單測試，否則預覽站 404
     （404 時依設計走退路，不會壞，但等於沒保護）
✅ E2 回退＝退回舊 app.js，資料不需回滾

═══════════════════════════════
總結：
- 🔴 需修正 0 處（設計層面；P1 本身屬 🔴 授權事項，見 D1）
- ⚠️ 需注意 4 處：D1 格式變更需 James 同意；D1 RECORD_FIELDS 同步；E3 部署清單；B3 兩機 upgrade 限制
- ✅ 通過 17 處
═══════════════════════════════
```

---

## 附：本分支的檔案

| 檔案 | 用途 | 遊戲會載入？ |
|---|---|---|
| `docs/content-versioning-design.md` | 本文件 | 否 |
| `tools/content-versioning/versioning.js` | 純邏輯：指紋、護欄比對、推斷、顯示決定、P1 寫入規則、封存檢查 | **否**（隔離測試驗證） |
| `tools/content-versioning/frozen-snapshot.json` | 315 章基準指紋 | 否 |
| `scripts/content-freeze.js` | 快照建立／新增／勘誤更新／檢查 | 否 |
| `test/content-freeze.test.js` | 護欄（8 個測試） | 否 |
| `test/content-versioning.test.js` | 五情境隔離測試（26 個） | 否 |
| `package.json` | 加 `freeze:check`、`freeze:snapshot` | 否 |
| `docs/firestore-schema.md` | 只加一段「提案中、未啟用」指向 | 否 |
