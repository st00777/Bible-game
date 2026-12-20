# 與叩叩作品的後續整合：核心機制、可移植模組、整合契約與驗收條件

> 作者：CC（Claude Code），2026-12-20。讀者：James（第 1 節）、叩叩（第 3–6 節照著做）、小居（全文審查）。
> 依據：James 2026-12-20 指示「以正式專案為系統骨幹，逐步導入新版的美術、閱讀及沉浸互動設計……先不全面改寫既有 315 章，不啟用新版資料結構，不替換現役內容產線，也不干擾正常的每週內容發布。」
> **2026-12-20 夜補**：第一輪（民數記 9、20、26）的精確實作規格＝`docs/integration/reader-num-spec.md`；多種呈現共用資料的研究與候選設計＝`docs/integration/multi-format-content-source.md`（延伸本文 8.4）。
> **這份是規格文件，不是決策。** 沒有改程式、沒有改 `content.js`、沒有部署、沒有改實驗站。第 1.3 節列出要 James 決定的事。

**出處寫法**

| 寫法 | 指的是 |
|---|---|
| `app.js:2539` | 正式專案 `dev`（a59b087）的檔案與行號；程式碼與 `main`（ec72a7d，2026.12.19 版）逐檔相同 |
| `實驗站 docs/phase3/…` | `st00777/bible-game-lab` 儲存庫（c5a04e8） |
| `叩叩 app/read.js:152` | 實驗站 `v/2026-12-19-phase3-journey/app/read.js`（叩叩第三階段作品，a534e52） |
| `叩叩二階 …` | 實驗站 `v/2026-12-19-phase2-yunqi-r2/`（第二階段精修版） |
| 【查過】 | CC 本次親自讀過該檔該行 |
| 【沿用】 | 引自 CC 12/19–12/20 的審查文件（legacy-baseline、01–03），本次沒有重跑 |
| 【推測】 | CC 的推論，沒有實際驗證 |

---

## 1. 一頁白話摘要（給 James）

### 1.1 結論

1. **正式版是房子的骨架，叩叩的作品是新的室內裝潢。** 讀經進度、完成與天數、默想保存、帳號、獎勵、統計這些「承重牆」一根都不動；叩叩做得好的閱讀頁、插畫、字型、場景動態，拆成一塊一塊的「裝潢模組」，一次接一塊上去。
2. **裝潢模組不能自己記帳。** 它只能「看」正式資料，要「做事」（例如記下讀過整章、打開曠野呼聲）只能按正式版既有的按鈕。它不准自己存進度、不准連網、不准假裝登入或假裝 AI——這正是叩叩作品不能整套搬進來的原因（全部是本機模擬）。
3. **先在一個獨立的預覽網址給自願的人試，不碰每週內容發布。** 模組放在獨立的整合分支，不放進每週內容走的那條路；要上正式站時另開一版、照「上線一版問一次」問您。
4. **玩家資料一個欄位都不加。** 這一輪所有模組都是「只看不寫」；需要新欄位的設計（別針、留景、足跡等）全部留到以後另案。

### 1.2 建議第一個移植的模組

**M1「新閱讀頁（文字版）」＋M2「插畫章頁」，只在民數記出現「用新閱讀頁讀」的可選入口。**
- 為什麼是它：這是叩叩作品裡價值最高、又最不碰後端的一層（01 驗收第 7 節的建議路線③）；民數記已有叩叩畫好的 10 章插畫，經文查核零錯（02 報告）。
- 玩家看到什麼：選民數記某章後，多一顆「用新閱讀頁讀」。按下去是紙本感的閱讀頁（章名、金句、導讀、讀整章、難處說明、曠野呼聲都在），有插畫的章可以點畫裡的觀察點對照經文。讀完按「往下：今日情境」，回到原本的情境題、默想、領裝備——那一段完全照舊。
- 不按的人：什麼都沒變。

**先決條件**：12/20、12/26 可靠性對帳結束；「字級只放大部分文字、低對比」的品質修復（另一條工作線）先做完，新閱讀頁直接用修好的字級系統。

### 1.3 要 James 決定的事

> **James 2026-12-20 晚已全部回覆**（ADR 0007「第二輪決定」第 7、8 項；ADR 0003 2026-12-20 補充）：
> - **J1** 同意：先以**民數記新閱讀頁**為試讀範圍。**獨立預覽、不接正式玩家資料的部署＝🟢**（直接做、事後回報），預覽頻道 `reader` 屬此類。
> - **J2** 改為：**叩叩可在獨立分支對正式專案開 PR**；CC 負責審查、正式架構整合與資料安全。本契約照樣適用。
> - **J3** 同意：插畫清單可**獨立放在內容檔案**（`ui/reader/scenes.js`），**不更動玩家資料格式**；觀察點新文字仍過主編審＋經文逐節驗證。
> - **J4** 同意：**保留 Bible.com** 閱讀入口。
> - **J5** 同意：整體換皮等**視覺方向定案後**再推進；這一輪只做閱讀頁。
>
> 下表保留當時的提問與建議，供追溯。

| # | 題目 | CC 建議 |
|---|---|---|
| J1 | 第一個模組與試讀範圍：M1＋M2，只在民數記出現可選入口，先上**獨立預覽網址**給您和自願者試 | 同意。另開一個預覽頻道（名稱暫定 `reader`），和現有 dev 預覽站分開，避免干擾內容審稿；這是新開一個預覽網址，請您一併確認算不算 🟢 |
| J2 | 誰寫進正式專案：叩叩目前是「唯讀顧問」（`docs/agents/external-advisor.md` 第 9 行；ADR 0003 補充 2026-10-11） | 維持唯讀：叩叩在實驗站交「符合本契約的模組資料夾＋整合補丁」，CC 審過再搬進正式分支、開 PR。若您想讓叩叩直接對正式專案開 PR，契約一樣適用，但要改 ADR 0003 |
| J3 | 插畫清單 `scenes.js`（每章插畫檔名、觀察點位置與說明）放在正式專案，**不進 `content.js`、不進玩家資料**——這算不算您說的「新版資料結構」？ | CC 判斷不算（它是美術素材清單，刪掉也不影響任何章節與紀錄），但請您確認。觀察點說明是新文字，要過主編審與經文逐節驗證 |
| J4 | 「讀整章」在新閱讀頁連到哪裡？（現行 Bible.com；叩叩改成聖經公會 CUNP1） | 試讀期**照舊連 Bible.com**，數據口徑不變；要改另案決定（01 驗收 S2） |
| J5 | 「每日流程換皮」（情境題、默想、領裝備區換成新美術）要等主畫面視覺方向定案（12/11 白天書桌版 vs 晚上「書桌退場」版，儲存庫正本仍是書桌版） | 這一輪不做換皮，只做閱讀頁；視覺方向另找時間定 |

---

## 2. 正式版核心機制保留清單（任何移植都不能改）

規則：下表每一條都是骨幹。模組**不得**改寫、繞過、複製一份自己的版本，也不得改變它的意義。要改其中任何一條，必須另案、走原本的決策流程（🔴 項目每次單獨問 James）。

### 2.1 讀經進度

| # | 機制 | 規則（不可改） | 出處 |
|---|---|---|---|
| K01 | 今日章節對應教會進度 | 首頁取當天排程中第一個未完成且有內容的章；全完成回第一章；當天沒內容退回最近有內容的日子 | `core.js:147 todayChapterFor`、`app.js:1415 getTodayChapter`【查過】 |
| K02 | 補讀、提前讀不加獎懲 | 補讀只讓 `makeupCount +1`；完成日記**實際**完成日 | `core.js:118 isMakeupChapterOn`；James 2026-08-27（legacy-baseline F03）【沿用】 |
| K03 | 合併日 | 排程一律陣列；兩章都完整、各自獎勵；同一天完成兩章出席只算一天 | `core.js:202 computeCompletion`（`sameDayAlreadyDoneToday`）、`app.js:1807 updateDayInfoBar`、`app.js:1907 selectMergedDayChapter`【查過】；CLAUDE.md「合併日」 |
| K04 | 章日拆開、歷史日期不改 | 日期只在 `schedule.js`；內容按章存、不帶日期；換進度檔不得改寫已過日期與完成日 | ADR 0004；藍圖 §3 #2；`schedule.js`（`globalThis.SCHEDULE`） |
| K05 | 章節 key | 徒 10–28 在排程、書卷、章節三處都是**數字**；一律經 `chapterKey()`／`getChapter()` 取用，不得自行轉型或改寫舊鍵（叩叩 `restore` 會把舊數字鍵改寫成 `ACT10`，禁止帶入，見 01 驗收 S11） | `core.js:22 chapterKey`、`core.js:30 getChapter`【查過】；`test/schedule.test.js` |

### 2.2 完成、計分與累積

| # | 機制 | 規則 | 出處 |
|---|---|---|---|
| K06 | 完成計分 | 完成 +20 XP、有默想 +35；閱讀勳章 +15；滿 100 升級。計分只由純函式算、`finalizeCompletion` 套用 | `core.js:196 applyXp`、`core.js:202 computeCompletion`、`app.js:2539 finalizeCompletion`【查過】 |
| K07 | 完成＝領取同一刻；不重複發 | 重入護欄（已完成就 return）；完成必伴隨 `rewardClaimed`；補領只播動畫不再發 | `app.js:2540`（護欄 1）、`app.js:1277 migrateRewardClaimed`、`app.js:2609 renderRewardRecovery`【查過】 |
| K08 | 累積天數不歸零 | 天數＝`completed` 的日期去重；介面不得出現「連續」「斷簽」「再 N 天」；`state.streak` 舊計數器只增不減，衣櫃解鎖取 `max(累積天數, streak)` | `core.js:237 totalDevotionDays`；ADR 0001 決策 3；legacy-baseline V10【沿用】 |
| K09 | 首頁出席燈與累積天數 | 首頁保留出席燈（今天完成就亮、不帶催促文案）與累積天數入口 | `app.js:1499 renderAttendance`【查過】；01 驗收 S8 |
| K10 | 統計只經交易加 | `stats` 各欄只能由章節交易 `planChapterWrite` 加（沒有就建、補默想、已有就不加） | `core.js:416 planChapterWrite`【查過】；R4 |

### 2.3 保存與帳號（12/19 剛上線、對帳中，最不能碰）

| # | 機制 | 規則 | 出處 |
|---|---|---|---|
| K11 | 完成紀錄暫存與交易補送（R1、R2、R4） | 先存 `chapter_pending_v1:{uid}`（不含默想正文，只記 `reflId`）→ 交易寫雲端 → 成功才刪；補送時機＝完成當下、登入、網路恢復、回前景 | `app.js:592 saveChapterRecord`、`app.js:691 flushChapterPending`、`app.js:721`、`core.js:399 upsertChapterPending`【查過】；`docs/reliability-fix-2026-12-18.md` |
| K12 | 默想先存手機再送雲端 | `refl_pending_v1:{uid}` 先寫、雲端成功才刪；本機也存不進才報錯讓玩家重送 | `app.js:2388 flushReflPending`、`app.js:2407 submitReflection`、`core.js:372/376`【查過】；藍圖 §3 #1 |
| K13 | 帳號歸屬（R3） | 任何雲端寫入前先過 `stateBelongsToCurrentUser()`；他人進度收進 `bible_state_stash_v1`；legacy 不算 | `app.js:89–139`（`getStateOwner`…`stateBelongsToCurrentUser`）【查過】 |
| K14 | 跨裝置合併規則 | 完成紀錄聯集取較早日期、裝備聯集、XP／等級／streak 取大，其餘以雲端為準；主文件欄位清單 `SYNC_FIELDS` 不得自行增減（叩叩的 `changedAt` 新欄位不得帶入，01 驗收 S12） | `core.js:443 mergeSyncState`、`app.js:78 SYNC_FIELDS`【查過】；`test/sync-fields.test.js` |
| K15 | 登入與訪客 | Google、LINE（OAuth＋`state` 必驗）、訪客只存本機不寫雲端；訪客畫面不得暗示「已保存」 | `app.js:256–358`；legacy-baseline F47【沿用】 |
| K16 | 本機儲存邊界 | 不得整份清除 localStorage／sessionStorage（羊圈守夜、實驗站同網域）；正式鍵清單見 legacy-baseline 7.1，模組一個都不得讀寫 | legacy-baseline V12、7.1【沿用】 |

### 2.4 內容、經文與日記語意

| # | 機制 | 規則 | 出處 |
|---|---|---|---|
| K17 | CUNP1 唯一經文來源 | 經文只來自 `content.js`，而 `content.js` 的經文只來自 `rcuv.hkbs.org.hk/CUNP1/` 並以識別區塊查驗；畫面層**不得**另外產生、替換或修補經文（叩叩的 `wholeVerse`／`suppressedQuotes` 禁止帶入，02 報告第五節） | CLAUDE.md「經文來源查驗標準」；`scripts/verify-scripture.js` |
| K18 | 金句顯示 | 照 `verse`／`verseRef` 原字串完整顯示；多節金句保留整段範圍；不做節選頁（「一節金句」定案的意思是不另做重點段落，見 02 報告第五節的解讀） | `docs/content-format.md:174–175`【查過】；`app.js:2034–2035`（`selectChapter` 寫入金句）【查過】 |
| K19 | 日記版本語意 | 章節紀錄只存選項**字母**；日記用**目前**的選項與回應文字渲染。所以已上線章的題目、選項、回應、默想引導在版本管理上線前**凍結不改** | `app.js:3358–3370 showDiaryDetail`【查過】；ADR 0005；實驗站 `docs/phase3/04-content-inventory.md` |
| K20 | 導讀與難章說明 | 導言、今天看這裡、段落大綱、難處說明（127 章有）都要看得到；難處說明不得被首屏設計裁掉 | `app.js:1627 renderGuide`；legacy-baseline F09、F10【沿用】 |
| K21 | 內容產線與每週發布 | `content.js` 單一正本＋`validateContent()` 自檢＋`verify:scripture`；每週一更新下下週；每批內容發布是一次 dev→main PR | ADR 0002；CLAUDE.md「更新節奏」「分支策略」 |

### 2.5 互動、默想、AI、求助

| # | 機制 | 規則 | 出處 |
|---|---|---|---|
| K22 | 情境題與互動題 | 沒有對錯、不評判；選項要第二步確認；互動題不計分、不計時、可跳過，紀錄只存 `{kind,result,hintUsed}` | `app.js:2299 selectChoice`、`app.js:2116–2295`、`core.js:294–356`【查過】；`docs/spec-scripture-interaction-2026-10-11.md` |
| K23 | 默想是悄悄話 | 只給本人；開發者沒有查看工具；事件只記編輯秒數，永遠不記內容 | `design-principles.md` 紅線 1；`app.js:2412–2416`【查過】 |
| K24 | 心情 | 可跳過；「先不說」不留任何痕跡；不得有心情統計或趨勢。是否存進章節紀錄（Q12）尚未決定，模組不得改變現行行為 | `app.js:1926 pickMood`、`app.js:1931 skipMood`、`app.js:626`【查過】 |
| K25 | AI 回應路徑 | 只經雲端函式 `aiReflection`（`AI_FUNCTION_URL`），帶當次心情與身上裝備經文；失敗回 `AI_FALLBACK_TEXT`。模組不得自備回應句（叩叩 `replyFor` 是模擬，禁止帶入） | `app.js:275`、`app.js:2456–2481`【查過】 |
| K26 | 曠野呼聲 | 每個主要畫面 ≤2 步找得到；分類「靈性感受／遊戲體驗／我的異象／其他」與心情選項照舊（叩叩換成另一套，禁止帶入，01 驗收 S7） | 紅線 2；`app.js:3151 openFeedback`、`bible-game-v2.html:893–897`【查過】；`shared/feedback-schema.js` |
| K27 | 設計紅線九條與獎勵原則 | 冷框架、不主動介入、夜間更輕、無愧疚出口、不分享心情與天數；獎勵只做資訊性回饋，不做變動獎賞，出席驅動、絕不評默想品質或字數 | `design-principles.md`；ADR 0001 決策 3 |

### 2.6 獎勵、化身與收藏

| # | 機制 | 規則 | 出處 |
|---|---|---|---|
| K28 | 裝備契約 | 每章 `baseItem`＋默想才給的 `bonusItem`；裝備識別＝`chapter\|slot\|name\|emoji`；`hat/body/item/bg` 存 emoji 字串、`title` 存名稱；完成只入袋不自動換裝 | `core.js:190 resolveItem`、`app.js:2560–2569`【查過】；ADR 0006「後果與待辦」 |
| K29 | 建角色與性別初始裝備 | 暱稱＋性別（弟兄／姐妹／不設定）＋`GENDER_ITEMS`（叩叩版沒有，01 驗收 S10） | `app.js:1315 GENDER_ITEMS`、`app.js:1329 giveGenderItems`【查過】 |
| K30 | 衣櫃、稱號、成就 | 衣櫃累積 3 天解鎖；稱號綁累計完走卷數 9 級；現役 24 條成就，解鎖有全螢幕儀式與彩帶（叩叩版只剩一行字，01 驗收 S9） | `app.js:2834 openWardrobe`、`core.js:177–187`、`app.js:790 ACHIEVEMENTS`、`app.js:3811 launchConfetti`【查過】 |
| K31 | 獎勵改版未定 | ADR 0006 仍是草案；12/13 第一階段決定只在 CC 紀錄、未入庫。**模組不得改任何獎勵、收藏、衣櫃機制** | `docs/adr/0006-reward-dual-track.md:4`【查過】；legacy-baseline C2 |

### 2.7 數據口徑與流程

| # | 機制 | 規則 | 出處 |
|---|---|---|---|
| K32 | 事件口徑 | 現有約 35 種事件的名稱、參數、觸發時機不得改；只在正式站網域送 GA4；Firestore 事件流訪客不寫；改語意要追 `docs/metric-changelog.md` | `bible-game-v2.html:16–29 track`、`app.js:34 writeEventToFirestore`【查過】 |
| K33 | 字級設定 | `fontSize` 值為 `sm/md/lg`，本機＋主文件同步（雲端為準）；套用方式＝`<html>` 上的 `fs-*` class 改 `--fs-body` | `app.js:3083 applyFontSize`、`app.js:3091 setFontSize`、`bible-game-v2.html:33–42`【查過】；`docs/firestore-schema.md` |
| K34 | 版號與公告 | `GAME_VERSION` 日期版號、`VERSION_NOTES` 只列玩家可見項、彈不彈與版號脫鉤 | CLAUDE.md「開發規範」 |
| K35 | 公開檔案白名單 | Firebase 只上傳 `public/` 白名單；新檔要同時改 `deploy.sh sync_public` 與 `test/hosting-allowlist.test.js` | `deploy.sh:13–26`、`test/hosting-allowlist.test.js:11–17`【查過】 |

---

## 3. 可移植介面模組清單

### 3.0 先決條件（不是叩叩移植，但所有模組都依賴）

**P0 字級 token 與對比修正**——屬於「正式版品質修復」工作線（James 12/20 第一項），不在本文件實作，也不和任何模組同一版。內容照實驗站 `docs/phase3/03-reading-typography.md` §3.4：把 135 處小於 14px 的寫死字級改成相對 `--fs-body` 的 token（`--fs-s`、`--fs-xs`，下限 14px），修完成鈕、金句標籤等對比。字級數值要不要從 14/16/19 改成 17/20/23、要不要加「特大」，由品質修復那條線請 James 決定。**本文件的模組一律只用 token，不寫死數字。**

### 3.1 模組總覽與建議順序

| 順序 | 編號 | 模組 | 一句話 | 工作量（推測） | 優先 |
|---|---|---|---|---|---|
| 1 | M1 | 新閱讀頁（文字版） | 紙本感的單章閱讀頁，取代「經文卡＋導讀步驟」那一段，讀完回到正式情境題 | 中：叩叩 3–4 天＋CC 整合審查 2 天 | 高 |
| 2 | M2 | 插畫章頁與觀察點 | 有插畫的章，畫裡可點觀察點，對照經文節數 | 中：叩叩 2–3 天＋CC 2 天＋主編審觀察點 | 高 |
| 3 | M3 | 讀整章外連返回接續 | 點讀整章離開後一小時內回來，自動回到同一章同一處 | 小：1–1.5 天 | 中（可與 M1 平行） |
| 4 | M4 | 字型風格（宋黑混排） | 章名、金句、題目用宋體，其餘系統黑體；自託管子集字型 | 中：2–3 天＋真機驗 | 中（P0 之後） |
| 5 | M5 | 場景動態與觸控探索 | 雲柱、隊伍行進、遠景平移等章型動態；減少動態時全部靜止 | 中：每種動態 1–2 天 | 低 |
| 6 | M6 | 入書轉場（2D 快翻） | 進新閱讀頁時一頁快翻；不含 3D 書桌 | 小到中：1–2 天 | 低 |
| 7 | M7 | 章際回望列 | 下一章開頭出現上一章的一處畫面（只引公開經文） | 小，但要先定回望文字放哪 | 待決 |
| 8 | M8 | 每日流程換皮 | 情境、默想、領裝備區換成新美術（只改樣式不改邏輯） | 大 | 待視覺方向（J5） |

### 3.2 各模組規格

以下「接到哪裡」寫的是正式程式的接點；「讀」一律只讀；「寫」只能經由第 4.2 節列出的動作，而這些動作只轉呼叫正式既有函式。

#### M1 新閱讀頁（文字版）

| 項目 | 內容 |
|---|---|
| 做什麼 | 單章閱讀頁：章名與約幾分鐘、金句與出處、導言、「今天看這裡」、段落大綱（可收合）、難處說明（≤1 次點擊打開）、書卷介紹入口、讀整章、「我已經讀過這章了」、曠野呼聲、字級入口；底部「往下：今日情境」。預設「直接閱讀」（不翻書） |
| 叩叩原始檔 | `叩叩 app/read.js:131 read()`（版面）、`read.js:158 showGuide()`（導讀面板）、`app/main.js`（`navigation`、`openSheet`、`seg`）、`app/style.css`、`app/journey.css` 的閱讀頁相關規則【查過函式名】 |
| 接到 app.js 哪裡 | `selectChapter()`（`app.js:2011`）之後、`enterFocusMode()`（`app.js:1472`）之內：若本章屬於試讀卷，經文卡上方多一顆入口鈕；按下才動態載入模組（比照叩叩 `book.js loadBook()` 的載入方式），掛在焦點模式最上層。「往下」＝收起閱讀頁、捲到 `#scenario-lbl` 那一區（`bible-game-v2.html:1229`）。**不得再呼叫 `selectChapter()`**：它會執行 `resetSessionState()`（`app.js:1995–2009`），清掉已寫的默想與已讀狀態 |
| 讀（只讀） | `getChapter(ch)` 的 `verse`、`verseRef`、`guide.intro/focus/outline/hard`、`readTime`；`chapterFull`／`chapterLabel`／`bookOfChapter`；`BOOK_INTRO[bookKey]`；`BIBLE_LINKS[ch]`；`isChapterDone(ch)` 與完成日（顯示「已於某日完成」）；目前字級 class |
| 寫 | 只有：`markRead('bible_com'|'already')` → `markAsRead()`（`app.js:1606`）；`openFeedback()`；`openBookIntro()`；`openFontSize()`；白名單事件 |
| 相依 | P0；正式 `markAsRead` 的 +15 XP 與 `read_chapter` 事件照舊（模組不得自己加 XP） |
| 風險 | (1) 叩叩版非插畫章「今天看這裡」顯示兩次（01 驗收 3.1 F17–23）——必須修；(2) 叩叩樣式用全域選擇器（`*`、`button`、`p`、`h1`、`:root{color-scheme:dark}`，`叩叩 app/style.css:1–8`【查過】），直接搬會改壞正式畫面；(3) 閱讀頁與正式經文卡同時存在，金句出現兩次的觀感 |
| 優先 | 1 |

#### M2 插畫章頁與觀察點

| 項目 | 內容 |
|---|---|
| 做什麼 | 有插畫的章，閱讀頁上方是一幅畫；畫上 1–4 個觀察點，點了在下方顯示「小標題＋經文節數＋一段只寫經文明說之事的觀察」；可以不點直接往下。插畫載入失敗＝退回 M1 文字版 |
| 叩叩原始檔 | `叩叩 app/read.js:1 scene()`、`read.js:49 discover()`、`read.js:66–90`（觀察點觸控）；`app/scenes.js`（插畫資料）＋`scenes.js:192 validateScenes()`；`app/art/*.webp`【查過】 |
| 接到 app.js 哪裡 | 同 M1（M1 的一個區塊，不另開入口） |
| 讀 | M1 全部＋插畫清單 `scenes.js`（以 `chapterKey` 為鍵；欄位沿用叩叩的 `art,name,short,scene,quote,guide,heading,invitation,treasure,meaning,spots`，但第一輪**不讀** `echo`、`voices`、`kind` 動態） |
| 寫 | 同 M1；另加事件 `reader_spot`（只帶章與第幾個點，不帶文字） |
| 相依 | M1；J3 決定；每個觀察點的經文引語依 `實驗站 docs/phase3/02-scripture-reliability.md` §9.3 規則（「」只放原文、每個引語有自己的節範圍、不跨章），由逐節嚴格驗證工具驗過；主編審觀察點說明；James 審圖（每週 ≤10 分鐘，2026-12-10 拍板） |
| 風險 | (1) 叩叩插畫平均約 454 KB／張（`叩叩 試玩與驗證.md` 成本表【叩叩自述】），超過預算要重壓；(2) 插畫的經文忠實度沒人驗過（01 驗收第 8 節）；(3) 一章缺資料就全站停（叩叩 `validateReading` 擋啟動，01 驗收 S15）——正式版改成「缺插畫資料＝該章用文字版」，不得擋啟動 |
| 優先 | 2 |

#### M3 讀整章外連返回接續

| 項目 | 內容 |
|---|---|
| 做什麼 | 玩家點「讀整章」外連前，記下「哪一章、閱讀頁開著沒、捲到哪」；一小時內回到遊戲（含 LINE 內建瀏覽器回來重新載入頁面），自動回到同一章同一處 |
| 叩叩原始檔 | `叩叩 app/read.js:152 recordRead()`（記位置，`sessionStorage`）、`app/actions.js:142`（啟動時讀回）【查過】 |
| 接到 app.js 哪裡 | 記錄：`markAsRead('bible_com')` 被外連按鈕觸發時（`bible-game-v2.html:1211`）。讀回：`initApp()`（`app.js:1433`）載完今日章之後、`pageshow`／`visibilitychange` 回前景時。讀回只呼叫既有 `selectChapter()`＋`enterFocusMode()`，並**先確認**記錄的歸屬與目前帳號相同（比照 `stateBelongsToCurrentUser()`），不同就丟棄 |
| 讀 | `sessionStorage` 一個鍵 `jr1:resume`（`{owner, key, readerOpen, scrollY, at}`，不含任何文字） |
| 寫 | 只寫上述一個 `sessionStorage` 鍵；不碰 localStorage、不碰雲端 |
| 相依 | 無（文字版、舊版經文卡都適用） |
| 風險 | 「12% 點外連沒回來是因為 LINE 回來時重新載入」是**未證實的假設**（legacy-baseline F12）；本模組只能讓「回來的人」不迷路，不能保證有人回來。注意：回到焦點模式會重新 `selectChapter`，若玩家離開前已在默想框打字，那段字會被 `resetSessionState()` 清掉——要嘛只在默想框空白時自動回到該章，要嘛只捲到位置、不重選章（實作前要先在真機確認 LINE 回來時頁面是否真的重載）【推測】 |
| 優先 | 3（可與 M1 平行；它也獨立適用舊版畫面） |

#### M4 字型風格（宋黑混排）

| 項目 | 內容 |
|---|---|
| 做什麼 | 章名、金句、題目用宋體；導讀、情境、選項、回應、默想、按鈕用系統黑體（預設「經典混排」）；可選書卷宋體／清楚黑體／溫和楷體／系統預設。字型與字級兩個設定各自獨立 |
| 叩叩原始檔 | `叩叩 app/style.css:2` 的 `--sans`、`--book` 兩組字型堆疊【查過】；正式化規格以 `實驗站 docs/phase3/03-reading-typography.md` §3.1、§3.4 為準（叩叩版只靠手機內建宋體，iPhone 不保證有） |
| 接到 app.js 哪裡 | `bible-game-v2.html` 的 `:root` 新增 `--ff-*` 變數、`<html>` 上加 `fstyle-*` class；設定入口併進現有 `openFontSizePicker()`（`app.js:3100`）；字型檔放 `fonts/`（woff2 子集＋`OFL.txt`） |
| 讀 | `localStorage.fontStyle`（只存本機，不寫雲端；03 §3.4） |
| 寫 | 只寫 `fontStyle` 一個本機鍵 |
| 相依 | P0；iPhone Safari、Android Chrome、LINE 內建瀏覽器真機看字型是否出現；每週內容新增用字時的「缺字檢查」併進 `npm test` |
| 風險 | 這是**全體玩家都看得到**的改變（不是只在試讀卷），上線要 🟡；子集字型漏字會出現方框；換字跳動 |
| 優先 | 4 |

#### M5 場景動態與觸控探索

| 項目 | 內容 |
|---|---|
| 做什麼 | 依插畫的 `kind` 播放章型動態：雲柱（`cloud`）、隊伍行進（`march`，可選日、暫停）、遠景平移（`vista` 拖動）。全部可略過；「減少動態」開啟時一律靜止 |
| 叩叩原始檔 | `叩叩 app/read.js:1–30`（`cloud`、`march` 分支）、`app/walk.js`（行進動畫，`marchControls`、`mountMarch`）、`app/journey.css:70`、`app/style.css:145`（`prefers-reduced-motion`）【查過】；美術基礎在 `叩叩二階 app/walk.js` |
| 接到 app.js 哪裡 | M2 內部；不碰 app.js |
| 讀 | `scenes.js` 的 `kind`、`spots`；系統「減少動態」設定 |
| 寫 | 無（只有白名單事件） |
| 相依 | M2；藍圖 §1 原則 2「美術用靜態樣板，不做角色動畫或特效」——**這一項要 James 確認場景動態算不算「特效」**，CC 判斷：輕量的鏡頭平移、雲霧淡入屬靜態樣板的延伸，但隊伍行進約 10.8 秒動畫（legacy-baseline 6.1）接近角色動畫，建議先不帶 |
| 風險 | 低階手機掉幀；與藍圖原則衝突 |
| 優先 | 5 |

#### M6 入書轉場（2D 快翻）

| 項目 | 內容 |
|---|---|
| 做什麼 | 按「用新閱讀頁讀」時，一頁紙翻開的短轉場（≤600 毫秒），再到閱讀頁；可在設定改成「直接閱讀」並記住 |
| 叩叩原始檔 | `叩叩 app/book.js` 的單頁翻動退路（`fallback`、`briefTurn`）與 `journey.css` 的 `.bookStage[data-engine=leaf]`【查過】 |
| 接到 app.js 哪裡 | M1 進場時 |
| 讀 | `localStorage` 一個鍵 `jr1:pace`（`read`／`leaf`） |
| 寫 | 只寫 `jr1:pace` |
| 相依 | M1；動畫統一用正式 `popIn`／`--ease-out` 的節奏（CLAUDE.md「程式碼風格」） |
| 風險 | 拖慢「到看得見經文」的時間；預設必須是直接閱讀 |
| 優先 | 6 |

#### M7 章際回望列（待決）

| 項目 | 內容 |
|---|---|
| 做什麼 | 下一章閱讀頁開頭出現上一章的一處畫面與一句話，讓玩家自己連結兩段經文 |
| 叩叩原始檔 | `叩叩 app/scenes.js:188–191`（`echo` 寫在插畫資料裡）、`app/read.js echoRow()`；`叩叩二階 app/memory.js`【查過】 |
| 待決原因 | 回望句是新的內容文字，而且串接的是「章與章的關係」；叩叩版還會引用玩家自己「留景」的那一處（本機資料）。第一輪只能做「固定回望句、只引公開經文、不引玩家留下的東西」；要引玩家資料就是新欄位（🔴） |
| 優先 | 待 James 看過 M2 試讀後再決定 |

#### M8 每日流程換皮（待決）

| 項目 | 內容 |
|---|---|
| 做什麼 | 把焦點模式裡的情境題、互動題、默想、AI 回應、完成鈕、領獎畫面換成新美術——**只改 CSS 與靜態裝飾，不改任何流程與函式** |
| 叩叩原始檔 | `叩叩 app/flow.js`（`question`、`noteBox`、`ending` 的版面）、`app/style.css`、`app/journey.css`【查過】 |
| 接到哪裡 | 正式既有 DOM：`#scenario-lbl`、`#choices-container`、`#interact-container`、`#refl-q`、`#refl-text`、`#ai-resp`、`#complete-btn`（`bible-game-v2.html:1229–1263`）【查過】 |
| 待決原因 | 主畫面視覺方向未定（J5；legacy-baseline C1）；獎勵改版未定（K31）；影響全體玩家 |
| 優先 | 視覺方向定案後 |

### 3.3 可帶回、但屬於「骨幹修正」的叩叩小改良（不走本契約，走品質修復線）

這幾項改的是正式機制本身，不是「皮」，所以**不**放進模組，各自開 PR、各自記 `docs/metric-changelog.md`，而且要等 12/26 對帳之後：

| 改良 | 叩叩出處 | 為什麼值得 | 注意 |
|---|---|---|---|
| 跨午夜自動換今天 | `叩叩 app/main.js refreshDay`【查過函式名】 | 正式版 `calToday` 只在載入時算一次（legacy-baseline F02） | 純前端 |
| AI 客戶端 4 秒上限 | `叩叩 app/flow.js requestReply` | 正式版請求卡住時按鈕停在「正在整理今日收穫…」（`app.js:2456` 的 `fetch` 沒有逾時）【查過】 | 逾時後用既有 `AI_FALLBACK_TEXT` |
| 閱讀勳章同章只領一次 | 叩叩 `ledger.js markRead` | 正式版重選章可重複拿 +15 XP（legacy-baseline F13） | 改了 `read_chapter` 頻率，要記口徑 |
| 補送佇列滿了擋新的、不丟舊的 | 叩叩 `ledger.js`（01 驗收 S13） | 比現行「丟最舊」安全 | 屬 R1–R4 範圍，要重跑可靠性情境 |

---

## 4. 整合契約（叩叩照這個交件）

### 4.1 檔案放哪裡、怎麼載入

| 項目 | 規定 |
|---|---|
| 模組檔 | 正式專案 `ui/reader/reader.js`、`ui/reader/reader.css`；M2 加 `ui/reader/scenes.js`；圖檔放 `img/reader/`（`deploy.sh` 既有的 `img/` 同步會帶上） |
| 載入時機 | **首頁與一般流程不載入任何模組檔。** 玩家按下入口才用 `<script>`／`<link>` 動態載入（失敗要能重試，比照 `叩叩 app/book.js loadBook()`） |
| 正式程式的改動上限 | `app.js` 只加一段「轉接器」（建立唯讀資料快照、提供第 4.2 節的動作、入口鈕、生命週期）；`bible-game-v2.html` 只加入口鈕容器與模組掛載點。其他正式檔不改 |
| 公開白名單 | 新檔要同步加進 `deploy.sh sync_public` 與 `test/hosting-allowlist.test.js`（K35） |
| 開關 | 試讀卷清單是轉接器裡一個常數（例：`READER_BOOKS = ['NUM']`）；設成空陣列＝整個模組消失，這就是回退開關 |

### 4.2 模組介面（輸入／輸出／事件）

模組只暴露一個全域物件：

```js
window.JourneyReader = {
  version: '1',
  mount(host, ctx, actions) { /* 回傳 { unmount() } */ }
}
```

**輸入 `ctx`**（轉接器每次掛載時建立、`Object.freeze` 過的快照；模組不得自己去拿正式全域變數）

| 欄位 | 來源 | 說明 |
|---|---|---|
| `key` | `chapterKey(selectedChapter)` | 章節鍵，如 `NUM20`、`ACT10` |
| `label`、`full` | `chapterLabel()`、`chapterFull()` | 顯示用章名 |
| `bookKey`、`bookName` | `bookOfChapter()` | |
| `verse`、`verseRef` | `getChapter().verse/.verseRef` | **原字串**，模組照原樣顯示 |
| `guide` | `getChapter().guide` 的 `intro`、`focus`、`outline`、`hard` | `hard`、`outline` 可能不存在或為空，要有退路 |
| `readTime` | `getChapter().readTime` | |
| `bookIntro` | `BOOK_INTRO[bookKey]` | 可能不存在 |
| `bibleLink` | `BIBLE_LINKS[ch]`（退路同 `app.js:2042`） | J4 未改前照舊 |
| `done`、`doneDate` | `isChapterDone()`、`state.completed[key]` | 只用來顯示「已於某日完成」 |
| `readDone` | 本次是否已領閱讀勳章 | 決定「讀整章」區塊顯示已完成 |
| `scene` | `scenes.js` 該章資料或 `null` | M2 才有 |
| `fontSize` | 目前 `fs-*` class（`sm/md/lg`，P0 若加特大則多一值） | 模組不另存字級 |
| `reducedMotion` | `matchMedia('(prefers-reduced-motion: reduce)')` | |
| `isGuest` | 是否訪客 | 只影響文案，不影響功能 |
| `isNight` | 22:00–05:00 | 紅線 5：夜間文案更短、不更勤 |

**不提供**（模組不得取得）：`state` 物件、裝備、默想、心情、選擇紀錄、AI 回覆、帳號 uid、任何其他章的完成紀錄。

**輸出 `actions`**（全部由轉接器實作，只轉呼叫正式既有函式）

| 動作 | 轉呼叫 | 備註 |
|---|---|---|
| `markRead(source)` | `markAsRead(source)`（`app.js:1606`） | `source` 只能是 `'bible_com'`、`'already'`；新增值要 James 決定並記口徑 |
| `proceed()` | 收起閱讀頁、捲到 `#scenario-lbl` | 不得呼叫 `selectChapter()` |
| `close()` | 收起閱讀頁，回到正式經文卡 | |
| `openFeedback()` | `openFeedback()`（`app.js:3151`） | 紅線 2 |
| `openBookIntro()` | `openBookDetail(bookKey)`（`app.js:1014`） | |
| `openFontSize()` | `openFontSizePicker()`（`app.js:3100`） | |
| `track(name, params)` | 正式 `track()` | 轉接器只放行下表事件與參數，其餘丟棄 |

**新增事件（白名單）**

| 事件 | 參數 | 何時 |
|---|---|---|
| `reader_open` | `chapter`、`mode`（`read`／`leaf`）、`illustrated`（布林） | 閱讀頁打開 |
| `reader_spot` | `chapter`、`idx`（數字） | 點觀察點（同章同點只記一次） |
| `reader_proceed` | `chapter` | 按「往下：今日情境」 |
| `reader_close` | `chapter`、`dwellSec` | 收起而沒有往下 |
| `reader_art_fail` | `chapter`、`reason`（`load`／`timeout`） | 插畫失敗退回文字版 |

參數不得含任何文字內容；上線前把這五個事件寫進 `docs/metric-changelog.md`。現有事件（`read_chapter`、`question_view`、`focus_enter` 等）一律照舊由正式程式觸發，模組不得重複觸發。

**生命週期**：轉接器在下列時機呼叫 `unmount()`：換章（`selectChapter`）、離開焦點模式（`exitFocusMode`）、帳號變動（`auth.onAuthStateChanged`、`switchToOwner`）、`proceed()`／`close()`。`unmount()` 要能重複呼叫不出錯，並清掉所有計時器、事件監聽、`requestAnimationFrame`、圖片與畫布。

### 4.3 命名空間與樣式

| 規定 | 細節 |
|---|---|
| 根節點 | 模組所有 DOM 都在一個 `<div class="jr-root">` 底下 |
| CSS 選擇器 | 每條規則都以 `.jr-root` 開頭；class 一律 `jr-` 前綴 |
| 禁止 | `*`、`html`、`body`、`:root`、裸元素選擇器（`button`、`p`、`h1`…）出現在選擇器開頭；`!important`；改寫正式 class（`.verse-card`、`.complete-btn` 等，M8 除外且須另案） |
| CSS 變數 | 自訂變數一律 `--jr-*`，定義在 `.jr-root` 上；字級只用正式 `--fs-body`／P0 的 token |
| 捲動鎖 | 用正式 `lockBodyScroll()`／`unlockBodyScroll()`（`app.js:3031`），不自己改 `body` 樣式 |
| 彈出層 | 模組內的面板自己管理；若要用全畫面浮層，照正式慣例 `openOverlay()`／`closeOverlay()`（CLAUDE.md「程式碼風格」） |
| 事件綁定 | 用 `addEventListener` 與 `data-act` 委派（叩叩現行寫法即可），不用行內 `onclick` |

### 4.4 本機儲存

| 規定 | 細節 |
|---|---|
| 前綴 | 只能用 `jr1:` 開頭的鍵（例：`jr1:pace`、`jr1:resume`）；M4 的 `fontStyle` 是正式骨幹設定，由轉接器寫，不由模組寫 |
| 可存的東西 | 只有裝置設定與「回到原處」的位置；**不得存任何經文、章節文字、玩家文字、選擇、心情、完成狀態** |
| 禁止 | 讀寫任何正式鍵（`bible_state*`、`refl_pending_v1:*`、`chapter_pending_v1:*`、`ach_unlocked`、`local_stats`、`fontSize` 等，K16）；`localStorage.clear()`、`sessionStorage.clear()`；讀寫實驗站鍵（`wilderness.*`、`sinai.*`）；實驗站存檔不匯入正式帳號 |

### 4.5 網路與後端

- **模組不得發出任何網路請求**：不得用 `fetch`、`XMLHttpRequest`、`WebSocket`、`sendBeacon`、`EventSource`，不得呼叫 `firebase`、`db`、`auth`、`gtag`。唯一的「網路」是瀏覽器載入同網域的模組檔、圖檔、字型檔。
- 不得載入第三方網域資源（CDN、Google Fonts 新增字族等）。
- **不得自建帳本、模擬雲端、模擬 AI、模擬登入、旅人碼、共用裝置模式**（叩叩 `ledger.js`、`state.js`、`flow.js replyFor`、`actions.js` 的登入流程全部不帶入）。

### 4.6 經文與內容

| 規定 | 細節 |
|---|---|
| 經文只顯示 `ctx.verse` | 照原字串，不改寫、不截斷、不拼接、不換成整節、不做「裏／裡」以外的任何轉換（`content.js` 已是正規化後的字） |
| 不得隱藏經文 | 金句不得用 `line-clamp`、`text-overflow: ellipsis`、`overflow:hidden` 截掉；不得被插畫、漸層、按鈕、浮層蓋住任何一個字；字級放到最大仍要完整顯示 |
| 不得另做經文 | 模組裡不得出現經文字串，觀察點的「」引語除外，且必須通過逐節驗證（M2） |
| 內容只讀現行格式 | 只讀 `content.js` 現行欄位；**不得要求 `content.js` 新增任何欄位**；遇到缺欄位要有退路，不得擋啟動 |
| 不得顯示過去紀錄 | 閱讀頁不得顯示玩家當時選了什麼、寫了什麼、心情、AI 回覆（那是日記的事，K19） |
| 不得新增評價 | 不得出現計分、計時、對錯、倒數、連續天數、「再 N 天」、驚喜獎勵（K27） |

### 4.7 字級對映

| 正式 `fontSize` | 正式 `--fs-body`（現行） | 叩叩 `data-size` | 模組做法 |
|---|---|---|---|
| `sm` | 14px | 1 | 一律用 `var(--fs-body)` 的倍數 |
| `md` | 16px | 1 | 同上 |
| `lg` | 19px | 2 | 同上 |
| （P0 若新增特大） | — | 3 | 同上 |

- 各用途倍數照 `實驗站 docs/phase3/03-reading-typography.md` §3.1：章名 1.35、金句 1.08、導讀／情境／回應 1.0、題目 1.1、大綱／難處 0.9（≥15px）、標籤／出處 0.82（≥14px）。
- 叩叩用 `clamp(21px, 1.64vw, 28px)` 這類隨螢幕寬度變的字級，**不得帶入**本文；任何文字下限 14px。
- 模組不得自存字級（叩叩 `ledger.js` 的 `size` 不帶入）。

### 4.8 無障礙

| 項目 | 標準 |
|---|---|
| 對比 | 一般文字 ≥4.5:1；大字（≥24px，或 ≥18.66px 粗體）與按鈕邊框、觀察點標記 ≥3:1。壓在插畫上的字要加底色，以最亮那一塊背景量 |
| 觸控 | 每個可點目標 ≥44×44 CSS px、彼此間距 ≥8px；觀察點圓點可以小，但點擊範圍要 44px |
| 鍵盤與讀屏 | 焦點順序合理、`:focus-visible` 看得到；Esc 可收起；插畫有替代文字（描述畫面，不加經文沒有的神學判斷）；狀態訊息用 `role="status"` |
| 動態 | 遵守 `prefers-reduced-motion`；不自動播放聲音（第一輪不帶聲音） |
| 不只靠顏色 | 已讀、已點過的觀察點要有文字或圖示，不只換顏色 |

### 4.9 載入失敗的退路

| 失敗 | 玩家看到 |
|---|---|
| 模組檔載不到 | 入口鈕顯示「新閱讀頁暫時打不開，照原本方式讀」，正式經文卡照常；可重試 |
| 插畫載不到或 4 秒未到 | 自動退回文字版閱讀頁，記 `reader_art_fail` |
| 字型載不到 | 系統字（`font-display: swap`） |
| 模組執行出錯 | 轉接器 `try/catch` 包住 `mount`，出錯就 `unmount` 並回正式畫面；不得讓正式流程卡住 |
| 斷網 | 已載入的模組照常；沒載入就走正式畫面 |

### 4.10 效能預算

| 項目 | 上限 |
|---|---|
| 首頁額外下載 | 0（模組在按入口前一個位元組都不載）；`app.js` 轉接器 ≤6 KB（2026-12-20 由 3 KB 調整，James 同意） |
| `reader.js`＋`reader.css` | 合計壓縮後 ≤40 KB |
| 每章插畫 | 主圖 ≤250 KB（WebP、寬 ≤1280px）；觀察點小圖或別針 ≤20 KB；只載當章 |
| 字型（M4） | 宋體子集 ≤260 KB，只預載高頻字檔 |
| 到看得見金句 | 按下入口後，文字版 ≤1 秒內顯示金句（中階手機、已有快取）；插畫可以晚到，但不得擋住文字 |
| 首頁到今日經文 | 不得比現行正式站慢（legacy-baseline J1） |
| 動畫 | 只動 `transform`／`opacity`；Chrome 4 倍 CPU 降速下無超過 50 毫秒的長任務 |
| 不得帶入 | 3D 書桌（`desk.js` 約 496 KB＋引擎），見第 5 節 |

### 4.11 交件格式

**預設路徑（J2 未改前）**：叩叩是唯讀顧問，所以：

1. 叩叩在實驗站開資料夾 `v/<日期>-reader-M<n>/`，內含：符合契約的 `ui/reader/` 檔案、對正式專案的整合補丁（`integration.diff`，基準＝正式 `origin/dev` 某個提交）、`CONTRACT-CHECK.md`（第 4 節逐條勾選，做不到的寫原因）、截圖、測試輸出。
2. CC 讀完、對過正式檔案，在正式專案開分支 `feat/reader-m<n>-<日期>`（從整合分支 `integration/reader` 開出），套用、跑測試、開 PR 到 `integration/reader`。叩叩再做一次 PR 對帳（`docs/agents/external-advisor.md` 時機 1）。
3. 一個 PR 只放一個模組；品質修復、內容批次不得混進同一個 PR。

**每次交件必附**

| 項目 | 內容 |
|---|---|
| 截圖 | 390×844：`sm`／`md`／`lg`（加特大若有）×（文字版／插畫版）×（白天／22 點後），以及最長金句、最長難處說明、沒有 `hard` 的章、合併日的章 |
| 對比表 | 每種文字色與底色的對比值 |
| 檔案大小 | 每個新檔的原始與壓縮後大小 |
| 測試 | `npm test` 摘要（安靜模式，只留通過／失敗數）；新加的契約測試（見 6.2） |
| 契約自檢 | 第 4.2–4.10 節逐條「做到／沒做到＋原因」 |
| 沒驗到的 | 明列（真機、LINE、弱網等） |

---

## 5. 明確不移植或禁止

| 項目 | 叩叩出處 | 理由 |
|---|---|---|
| 模擬帳本與雲端（`ledger.js`、`state.js`） | `叩叩 app/ledger.js`、`app/state.js` | 會取代 12/19 剛上線、還在對帳的 R1–R4；玩家手機上未送出的默想與完成紀錄會沒人管（01 驗收 B1、B2） |
| 禁止連網設定 `connect-src 'none'` | `叩叩 app/index.html:3`【查過】 | 正式版要連 Firebase、AI、GA4 |
| 模擬 AI 回應 `replyFor` | `叩叩 app/flow.js` | 不能把固定句當 AI 上線（K25） |
| 模擬登入、旅人碼、預設旅人「晨曦」、共用裝置模式 | `叩叩 app/actions.js`、`ledger.js defaults` | 取代正式登入與建角色；共用裝置的處理已由 R3 歸屬機制負責（K13、K29） |
| 金句整節覆寫 `wholeVerse`、隱藏裝備說明 `suppressedQuotes`、`verses.js` | `叩叩 app/verses.js`、`app/scenes.js:202 pageFor` | 在畫面層改經文；民 6:24–26 等被砍成一節；47 件只是標點或字形差卻被標「待校訂」（02 報告第五節）。經文錯誤在 `content.js` 修（品質修復線） |
| 同步快照工具 `sync.cjs` 與複製來的 `content.js`、`core.js`、`schedule.js`、`achievements.js`、`feedback-schema.js` | `叩叩 tools/sync.cjs`、`app/*.js` | 會變成兩份正本、各自漂移（01 驗收 B4）；正式版只有一份 |
| 舊數字章鍵改寫 | `叩叩 ledger.js restore` | 等於修改玩家資料（🔴，01 驗收 S11） |
| 穿搭合併依 `changedAt` | `叩叩 ledger.js transact` | 新增主文件欄位、改合併規則（K14） |
| 曠野呼聲分類與心情選項換新 | `叩叩 app/library.js help` | 後台與既有留言用舊分類（K26） |
| 心情改成不存、改出現時機 | `叩叩 app/flow.js mood` | Q12 未決定，模組不得改現行行為（K24） |
| 首頁拿掉出席燈與累積天數 | 叩叩營地首頁 | 「本週完成」在玩家端的對應物（K09） |
| 成就只剩一行字 | `叩叩 flow.js ending` | 退化；儀式感是 James 重視的核心（K30） |
| 別針、留景、足跡、留頁、一章多篇可刪默想 | `叩叩 read.js keepControl/footprint`、`二階 memory.js` | 要跨裝置就是新欄位（🔴，01 驗收 B7、S14）；與 ADR 0006 未定案重疊；「刪除默想」牽涉資料保存原則 |
| 3D 書桌翻書 `desk.js` | `叩叩 app/desk.js`、`tools/desk.js` | 無法重建（沒有鎖定依賴與建置紀錄，01 驗收 B5）；約 0.5 MB；LINE 與舊手機風險最大。若將來要做，先補可重建流程再另案 |
| 預設 3D 入書 | `叩叩 ledger.js fresh pace:'full'` | 預設必須是直接閱讀 |
| 示範捷徑（日曆兩個合併日按鈕、`?chapter=數字`） | `叩叩 app/main.js calendar`、`app/actions.js launch` | 測試用；`?chapter=20` 會被當成民數記 |
| 缺插畫資料就拒絕啟動 | `叩叩 actions.js launch → validateReading` | 一章漏跑就全站停（01 驗收 S15）；正式版改成該章退回文字版 |
| 首頁大圖兩張約 650 KB | 叩叩營地首頁 | 超過首頁預算（4.10） |
| 聲音 | `叩叩 app/sound.js` | 第一輪不帶；要帶先問 James，預設關 |
| 「曠野行記」當產品名 | 叩叩標題 | 是卷名、季名還是新品牌未定（legacy-baseline Q10）；試讀期介面只寫「新閱讀頁（試用）」 |

---

## 6. 驗收條件

紀錄方式一律分「已驗／待真機驗／未驗」（CLAUDE.md 產品開發品質守則第 4、5 條）。上正式站後的終驗只對正式站進行。

### 6.1 各模組通過標準

**M1 新閱讀頁（文字版）**

| 類別 | 通過標準 |
|---|---|
| 功能 | 民數記每一章（NUM1–36）都能開；導言、今天看這裡（只出現一次）、大綱、難處說明、書卷介紹、讀整章、已讀過、曠野呼聲都在；`hard` 從閱讀頁 ≤1 次點擊打開；沒有 `hard` 的章不出現空區塊；「往下」後情境題、互動題、默想、完成、領獎與舊路徑完全一樣 |
| 資料不變量 | 用新閱讀頁與舊畫面各完成同一章（不同測試帳號）：章節紀錄欄位、主文件欄位、統計增量、事件序列（扣掉 `reader_*`）完全相同；本機只多出 `jr1:` 開頭的鍵；默想框已打的字在開關閱讀頁後仍在 |
| 經文 | 畫面上的金句與 `content.js` 逐字相同（自動比對）；最大字級下金句完整顯示 |
| 無障礙 | 4.8 全部；三種字級截圖無文字被切 |
| 真機 | iPhone Safari、Android Chrome、LINE 內建瀏覽器各走一次（開、讀、讀整章外連回來、往下、完成） |
| 回退 | `READER_BOOKS = []` 後入口消失、其他畫面與改之前逐像素無差（截圖比對） |

**M2 插畫章頁與觀察點**

| 類別 | 通過標準 |
|---|---|
| 功能 | 10 章插畫都顯示；每個觀察點可點、可不點直接往下；觀察說明只寫經文明說的事 |
| 經文 | 每個觀察點的「」引語通過逐節嚴格驗證（落在自己宣稱的節範圍、不跨章）；`scenes.js` 每筆的章鍵存在、欄位齊全（沿用叩叩 `validateScenes` 規則，改寫進 `npm test`） |
| 內容審 | 主編（content-editor）逐點審過；叩叩（外部顧問時機 3）回答「這一點讓玩家多注意到經文裡的哪一件事」；James 審圖打勾 |
| 失敗退路 | 斷開圖檔、或把一筆資料改壞：該章退回文字版、其他章不受影響、遊戲照常啟動 |
| 效能 | 每張主圖 ≤250 KB；只載當章 |
| 真機 | 同 M1，加觀察點觸控（44px）與橫豎轉向 |

**M3 讀整章外連返回接續**

| 類別 | 通過標準 |
|---|---|
| 功能 | 點讀整章 → 外部頁 → 一小時內返回：回到同一章同一位置；超過一小時或帳號不同：不自動跳 |
| 資料 | `sessionStorage` 只有 `jr1:resume`，內容不含文字；默想框有字時不會被清掉 |
| 真機 | **LINE 內建瀏覽器必驗**（iOS、Android 各一次），並記錄「回來時頁面有沒有重新載入」——這同時驗證 legacy-baseline F12 的假設 |

**M4 字型風格**

| 類別 | 通過標準 |
|---|---|
| 功能 | 五種風格 × 字級各自切換、互不影響；設定只存本機 |
| 缺字 | 掃 `content.js` 全部用字，子集字型零缺字；每週內容新增時自動檢查（併入 `npm test`） |
| 真機 | iPhone、Android、LINE：宋體確實出現、換字跳動可接受；請 James 指定 1–2 位自願長輩試讀 5 分鐘（只問感受，不記個資） |

**M5／M6**：減少動態時完全靜止；4 倍 CPU 降速下無長任務；預設直接閱讀；「到看得見金句」不因轉場變慢超過 0.6 秒。

### 6.2 共通驗收（每個模組、每次交件都要過）

1. `npm test` 全過，且新增 `test/reader-contract.test.js`（靜態檢查）：
   - `ui/reader/*.js` 不得出現 `fetch(`、`XMLHttpRequest`、`WebSocket`、`sendBeacon`、`firebase`、`gtag(`、`.clear(`、`bible_state`、`_pending_v1`；`localStorage`／`sessionStorage` 的鍵只能是 `jr1:` 開頭。
   - `ui/reader/*.css` 每條規則以 `.jr-root` 開頭、沒有 `!important`。
   - `scenes.js` 每筆對得上 `content.js` 的章、欄位齊全、觀察點節數在本章範圍內。
   - `READER_BOOKS` 裡每一卷都存在於 `BOOKS`。
2. 經文：`npm run verify:scripture` 照常通過；M2 的觀察點另跑逐節嚴格驗證。
3. `bible-playtest` 自動 17 步：在預覽站跑一次「不用新閱讀頁」（證明舊路徑沒壞），再跑一次「用新閱讀頁」版本的同一流程。
4. 真機清單：`docs/playtest-checklist.md` 真機 8 步，加：新閱讀頁開／關、外連返回、字級最大、減少動態、斷網開閱讀頁、LINE 內建瀏覽器。由 James 或自願者在手機上做，CC 列成清單。
5. 紅線九條逐條對照，附截圖（尤其紅線 2 曠野呼聲 ≤1 步、紅線 4、紅線 5 夜間）。
6. 資料不變量：legacy-baseline V1–V13 逐條寫「本模組不涉及／已驗」；任何一條「涉及」就退件，改走另案。
7. 指標：新事件寫進 `docs/metric-changelog.md`；GA4 只在正式站送（沿用 `track()` 的網域判斷）。
8. 上正式站前跑 `pm-critic` 冷評估（CLAUDE.md「重大決策前跑冷評估」）。

---

## 7. 分階段導入計畫

### 7.1 怎麼保證每週內容發布不受影響

- **分開兩條路**：每週內容照舊「內容分支 → dev → main」。模組住在獨立的整合分支 `integration/reader`，**不合進 dev**，直到 James 同意上正式站。所以 dev 隨時可以照常發內容，不會夾帶模組程式。
- 整合分支每週在內容合進 dev 之後，從 dev 合一次回來（模組不碰 `content.js`／`schedule.js`，正常不會衝突），重跑 6.2 第 1、2 項，確認新章不會讓插畫清單或入口壞掉。
- 試讀預覽用**另一個預覽頻道**（暫定 `reader`，`bash deploy.sh channel reader`），不覆蓋 James 審稿用的 dev 預覽站（J1）。
- 模組上正式站時**單獨一版**，不和內容批次、品質修復同一個版號；同一週若撞期，內容先發，模組延到下一個空檔。
- 模組 PR 一律不改 `content.js`、`schedule.js`、`scripts/verify-scripture.js`、內容產線 skill。

### 7.2 階段

| 階段 | 做什麼 | 誰決定 | 回退方式 |
|---|---|---|---|
| 0 準備（現在–12/26） | 本文件交小居審、叩叩當反方；P0 字級與對比在品質修復線進行；12/20、12/26 對帳照常。**不合任何模組程式** | J1–J5 由 James 回答 | 無（只有文件） |
| 1 預覽試讀（12/26 對帳之後） | 叩叩依契約交 M1、M2（M3 可平行）；CC 搬進 `integration/reader`、跑 6.2、部署 `reader` 預覽頻道；James 與自願者試讀民數記 | 🟢（若 J1 確認新頻道屬 🟢）；CC 事後回報 | 不部署或刪除預覽頻道；正式站完全沒動 |
| 2 正式站限卷可選入口 | 給 James 上線卡（看到什麼、怎麼操作、怎麼驗收、怎麼回退）；James 回「可以上線」後：`integration/reader` → dev（獨立 PR）→ main（獨立一版）→ 上線前後對帳 → 終驗（自動 17 步＋真機 8 步＋6.2 第 4 項），只對正式站 | 🟡 上線一版問一次 | 當天熱修：`READER_BOOKS = []` 一行，直接修 main 並同日合回 dev（CLAUDE.md 熱修規則）；或還原該次合併。模組不寫玩家資料，所以回退不必處理任何資料 |
| 3 擴大 | M4 字型、M5 動態、M6 轉場，以及新卷插畫（依 legacy-baseline Q8 決定每卷幾幅；建議每卷卷首＋節點章＋少數關鍵章約 3–5 幅）；每個模組重走階段 1→2 | 每次 🟡 | 同上，各模組有自己的開關 |
| 4 換皮與主畫面 | M8 每日流程換皮、主畫面視覺、完卷卡（藍圖 #6）——等 J5 視覺方向與 ADR 0006 定案 | 另案 | 另案 |

### 7.3 觀察方法（試讀期）

照 2026-12-18 玩家研究原則：不訪談停用玩家；只用自願試讀者的主動意見、匿名回饋與去識別的匯總數字（例如 `reader_open`、`reader_proceed` 次數、新閱讀頁路徑的完成數），不看任何人的默想、選擇或心情；小樣本只用來找問題，不推論留存。叩叩建議的「甲先舊後新、乙先新後舊」交錯試讀（`叩叩 試玩與驗證.md`「產品判斷與試讀方法」）可以採用，招募方式由 James 決定。

---

## 8. 與另兩案的介面（只寫相依與邊界，不在本文件決定）

### 8.1 內容版本管理（每章 rev、contentRev、舊版封存；另案進行中）

- **本文件不新增任何玩家資料欄位**，也不依賴 `contentRev`。
- 模組一律經 `getChapter()` 取內容，不自己讀 `CHAPTERS`、不快取章節文字到本機。這樣版本管理上線後，只要 `getChapter()` 的行為定好，模組不必改。
- 模組不得顯示過去的選擇與回應（4.6），所以不會碰到「舊日記意思被改」的問題；日記仍由正式 `showDiaryDetail()` 負責。
- 版本管理上線前，**不得以「新閱讀頁要配合」為理由改已上線章的題目、選項、回應、默想引導**（K19）。
- `scenes.js` 的觀察點說明不出現在日記裡，不受日記語意限制；但若將來版本管理要涵蓋插畫資料（例如觀察點跟著經文修正變動），由該案決定格式。
- 測試接口：版本管理的隔離測試若要涵蓋「新舊客戶端混用」，新閱讀頁路徑應列為一種客戶端情境（它和舊路徑寫入完全相同，預期結果一致）。

### 8.2 內容生產標準 3.0（第二版撰寫中；另案）

- 新閱讀頁**只顯示現行欄位**。3.0 若新增欄位（例如「本章理解目標」、分層閱讀的必看／展開區、文體配方的新互動），要先改 `docs/content-format.md` 與 `validateContent()`、經 James 同意，模組才跟著顯示；在那之前模組遇到不認得的欄位一律忽略。
- 3.0 的試產章與手機比較頁在實驗站做，**不放進正式專案、不用新閱讀頁展示**，避免把未放行的稿子帶上預覽站。
- 版面上，新閱讀頁的收合面板正好可以承接 3.0 的「分層閱讀」（必看在外、背景在可展開層）；但不得用收合把難處說明藏到找不到（K20）。
- 觀察點說明是新增的內容文字，第一輪沿用現行產線的審查（主編＋經文驗證＋James 審），不另立產線；3.0 定案後若要把「觀察點」納入文體配方，由 3.0 那案決定。

### 8.3 與品質修復線

- P0（字級 token、對比）是 M1 的先決條件。
- 37 處經文真錯在 `content.js` 修；修完新閱讀頁自然顯示正確經文，**模組裡不做任何經文修補**。
- 第 3.3 節的四項叩叩小改良走品質修復線，各自一個 PR、一個口徑紀錄，等 12/26 對帳後。

---

### 8.4 候選設計：圖文共用資料來源（2026-12-20 James 同意先納入候選；不立即改正式架構）

- **想解決的事**：純文字版與圖文（漫畫、插畫、角色對話）版若各存一份內容，改一個字要改兩處，經文與語氣守則會漂移。
- **候選做法**：每章只有一份結構化資料（現有章物件＋圖文版需要的欄位，如分格、角色台詞、圖片檔名），兩種呈現都從同一份讀；圖文版只負責「怎麼排」，不另存文字。
- **內容產線影響**：經文逐字驗證（`npm run verify:scripture`）、語氣守則第 8 條盤點、版本管理的章 rev 都只對那一份資料做，圖文版自動吃到同一次審查。
- **整合契約影響**：圖文欄位屬附加欄位，缺欄位時退回純文字；不改既有欄位語意；與 8.1 內容版本管理的 rev 綁同一份。
- **設計約束（小點研究，12/20）**：圖中必要標籤與解說緊鄰對應圖像；漫畫只呈現情境與兩難，不以表情、構圖暗示標準答案；先驗靜態圖文理解增益再談互動動畫；需真人試讀。
- **還沒決定／沒驗**：欄位長相、圖片放哪、舊章何時補、叩叩作品是否改讀同一份。以上都等版本管理完成與 James 看過手機預覽再議；**本節不是決定，不動正式站與正式架構**。

## 附：本文件沒有驗到的

- 沒有實跑叩叩作品或正式遊戲；接點與行號是讀程式得到的（【查過】＝讀過該行）。
- 工作量全部是推測；叩叩實際產能與 CC 整合時間未量測。
- 「LINE 回來會重新載入頁面」未證實；M3 的價值取決於真機結果。
- 插畫的經文忠實度、觀察點文字的品質都還沒有人審。
- 叩叩全域樣式要改寫成 `.jr-root` 命名空間的實際工作量，沒有逐條估。
