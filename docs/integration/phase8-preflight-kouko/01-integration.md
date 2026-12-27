# 01　架構、接點與設計資產

範圍以 dev ca04ae7 根檔為準。main 到 dev 的根 app.js、core.js、shared/feedback-schema.js 在本次快照相同，HTML、排程與內容已有差異。reader 的 app.js 另見 [03](03-reader.md)。以下「擬」表示施工後才會建立的介面。

## 1　呼叫方向

目前是單一 HTML＋傳統 script 全域繫結。HTML 有樣式、固定 ID、行內事件與各視窗。core.js 提供瀏覽器與 Node 兩端共用的純規則，也會查外部表。app.js 同時負責登入、DOM、活動章節、儲存和同步。雖然開機有 defer，選章後與日記查詢都假設資料已同步可用。拆分首先會改到這個假設。

擬保留兩個單向入口。第一個由正式程式控制，排程及目錄就緒 → 非同步取卷 → 驗證完整章 → 正式工作階段 → 原有完成與領取 → 原有儲存。第二個負責畫面，正式程式送出更新 → 當下重新建立唯讀快照 → 顯示中的首頁重畫。玩家按鍵交回正式動作，視圖本身沒有資料庫、網路、會話或計分權限。舊首頁也使用第一個入口。A 僅改資料取得，B 收斂通知與焦點，C 才加畫面。

## 2　檔案與函式清單

表內 app 皆指 app.js。行號作定位，施工時以符號重查。A 的完整章與目錄分工、快取與週更產物見 [02](02-content.md)。

| 範圍 | 直接沿用 | 要做的相容或重構 |
|---|---|---|
| 開機 | bible-game-v2.html 的同步 core、shared，defer 排程與應用。app 1549–1649、4085–4211 的 finishSetup、showMainAppScreen、initApp、startupPromptNext、startupPromptDone | A 在首次選章及依賴內容的初始化前等待目錄。保留登入與故障出口，DOM 已就緒也只掛一次。C 先完成穩定的身分判定，保留新約完走、公告順序，舊教學只供舊入口 |
| 日期與補讀 | schedule.js、core.js 的 getScheduleChapters、todayChapterFor、bookOfChapter、bookProgress、isChapterDoneIn、totalDevotionDays，app 1927–2204 的 renderCalendar、calSelectDay、updateDayInfoBar、calGoToday | A 用可查詢目錄決定章是否已收錄。C 月曆沿用正式日期、鎖定及補讀規則，回落章標示實際日期，不能因首卷失敗換成別日。兩章分開選 |
| 開始靈修 | app 2126–2168 的 confirmDaySelection、selectMergedDayChapter、pickMood、skipMood、proceedToChapter | C 三個入口都先走日期及心情。正式預選與玩家動作分開。按鈕不直接呼叫 selectChapter。B/C 進入焦點前卸下首頁，返回不自動重設題目 |
| 活動章與閱讀 | app 1793–1903、2215–2320 的 readXpAvailable、markAsRead、renderGuide、resetSessionState、selectChapter、renderChoices | A 新的載入請求序號與既有 _chapterSession 分工。成功前不建立半章，不觸發閱讀 XP 或外連。保留本次全章至領取或明確離章。reader 只在獲准清單且容器存在時接入，詳見 03 |
| 題目與完成 | app 2338–2584、2629–2983 的 renderInteract、interactPick、interactMatchTap、interactHint、interactDone、interactSkip、selectChoice、submitReflection、completeDevotional、finalizeCompletion。core.computeCompletion | 不重寫狀態機。實際作答和略過分測，離章重開可重新作答，領取前不可重複發放。確認前直接送出或領取須無效。若正式動作缺守門，先由 CC 判定原有行為與修補範圍，不能只靠隱藏按鈕 |
| 獎勵與回首頁 | app 2838–3063 的 renderRewardRecovery、replayReward、showReward、closeReward、renderRewardAttendance、copyShare、fallbackCopy、renderCommitBox、pickCommit、toggleCommitAsk | C 保留補領、裝備經文、書卷進度、分享文字、明天約定。補領不重計。B 非焦點模式直接完成也通知。返回畫面前不把完成視窗蓋掉 |
| 資料歸屬 | app 78–268、1246–1509 的 getStateOwner、stateBelongsToCurrentUser、switchToOwner、stashCurrentState、_settleOwnerForUser、_runSettle、_loginBusy、_lockBehindBusy、_askLoginRetry、_authSeq | 先卸載再換人。storage 收到 owner 改動須先遮蔽、撤掉畫面和回呼再沿用重載。Firebase 回報尚未穩定時不能先以訪客顯示他人進度。沿用歸屬與訪客合併決策 |
| 主文件 | app 的 saveState、_persistLocal、_growWithStored、_mergeProgress、_planMainDoc、_syncOnce、_syncMainDoc、flushToFirestore、migrateRewardClaimed | 保留 SYNC_FIELDS 15 欄、進度合併、既有遷移與穿戴覆寫規則。B 在雲端原地合併與同帳另一分頁替換物件後都通知，不能只比物件參照。視圖不得直接寫正式儲存鍵 |
| 章、默想與統計 | app 686–822、2585–2714 的 saveChapterRecord、_writeChapterRecordTxn、flushChapterPending、_writeReflDoc、flushReflPending。core 的 planChapterWrite、upsertChapterPending、removeChapterPending | 沿用現有操作識別、每帳待送、交易與重試。主檔、章、默想、統計分別對帳。舊操作晚回來不能清掉新操作，成功提示不能超過實際保證 |
| 旅人與衣櫃 | app 1512–1544、1722–1792、3064–3159 的 giveGenderItems、renderAvatar、ensureTitleItems、openWardrobe、tryOnReward、saveWardrobe。core 的 itemIdentity、resolveItem、starterItems、currentItemVerse、verifiedItemVerse | B 從 saveWardrobe 抽擬用 applyWear，維持開啟時的比較快照，只有真的改變才套用及標 _wornDirty，批次一次 saveState、一次 equipment_change。C 只傳選取意圖。領獎第一天可試穿，首頁門檻仍按正式規則 |
| 旅程、日記、成就 | app 的 openDiary、renderDiaryList、filterDiary、showDiaryDetail、renderLibraryPage、renderBookDetail、renderBadgesPage、checkAchievements、showNextAchievement、reviewAchievement、showNtFinale | 回顧只揭示狀態，點開才取文字，訪客不暗示已存。有舊章紀錄缺本文仍可看本人文字。保留人物冊、成就經文、已取得的退役成就、完走紀念與未開放限制 |
| 設定與帳號 | app 的 handleAuthClick、chooseGoogleLogin、chooseLineLogin、chooseGuestMode、handleLineCallback、openProfileSheet、saveProfileFromSheet、renderGroupChip、showVersionNotice、closeVersionNotice、setFontSize、canResetProgress、doReset | C 沿用定稿設定順序，身分旁明列登入／登出，個人資料與小組、公告、字級、約定、返回原處及獨立重置區。保留正式登入與二次確認。僅符合條件的 guest／legacy 可只重置進度。全部重置先確認目前身分，僅追加清理本人的 K50 記號，不擴大 LS_KEYS 清除範圍 |
| 求助 | app 3392–3510、3664–4024 的 openFeedback、submitFeedback、openMyMessages、openMyMessageThread、checkUnreadFeedback，shared/feedback-schema.js | 新畫面與新視窗一點直達，頁面無須先捲，補歡迎及建角，關閉回原位並保留草稿。「我的留言」在求助表單內，訪客不顯示。沿用固定急需陪伴提示、匿名、分類、回覆與權限。既有主要畫面 ≤2 步，既有視窗記錄現況 |
| 埋點及邊界 | HTML 的 track、app 的 writeEventToFirestore、_currentStep、既有 tutorial_open／tutorial_close | 只由正式轉接器送。upgrade 為既有事件來源，需追 docs/metric-changelog.md。切帳強制關閉不送關閉事件、不記看過。故障重試不重報選章。測試攔截一切外送 |

## 3　B 的兩個改動面

**B1　通知與換裝。** 在 refreshHome、_syncOnce 套用合併後、登入結算、同帳 storage、closeReward、重置、存換裝與成就更新的穩定點收成擬用 homeChanged。只通知顯示中的視圖，重入同一輪合併為一次。舊畫面先沿用 renderAvatar 的補稱號等副作用，再取快照。不要在通知中重選章、清默想或二次存檔。閱讀頁若打開，只刷新必要的已讀資格。若以更新快照重掛，先保留焦點、捲動與草稿，驗證不重送事件。

**B2　視窗。** 以 openOverlay、closeOverlay、lockBodyScroll、unlockBodyScroll 為中心，補名稱、對話語意、初始焦點、Tab 循環、Esc／返回與焦點恢復。處理疊層、原觸發點已消失、求助再返回及 iOS 捲動鎖。#login-busy 永遠優先，底層 inert，禁用原生 showModal。19 個 overlay 逐一測，另測月份選擇器、更多選單及登入擋板。成就卡自行切 .show，要納入同一套焦點管理。

| 類別 | HTML ID |
|---|---|
| 入口與設定 7 | mood-overlay、tut-overlay、reset-overlay、fontsize-overlay、version-overlay、profile-overlay、profile-nudge-overlay |
| 求助與留言 4 | feedback-overlay、feedback-login-prompt、my-msgs-overlay、my-msg-thread-overlay |
| 日記與書架 3 | diary-overlay、diary-detail-overlay、book-detail-overlay |
| 獎勵與確認 5 | ach-unlock-overlay、ward-overlay、reward-overlay、confirm-overlay、nt-finale-overlay |

## 4　C 的相容層

- 將 tools/phase7/view-model.js 的 Node 原型移為共用純投影。使用 buildHomeView、keyOf、journey、chapterMemory、outfit、itemView、achievements 與 wearIntent。替換 require 依賴，改接 A 的目錄。只給畫面當次需要的資料，不能以 Object.freeze 最上層就假定巢狀物件安全。加深層變更測試及未知章、缺欄、舊裝備樣本。
- 穿戴欄位依序為 hat、body、item、bg、title。手持的槽名 hand 對 item，卸下依序寫空字串、🧑、空字串、🌿、空字串。稱號存名稱，其他存圖示。依部位及背包列所有可能來源，唯一才連章。民 34 與弟兄臉孔無法區分時照實顯示。舊八件查不到現行來源時只留圖示、名稱、來源與回章。稱號用 TITLE_LADDER，初始物依現行驗證。AI 仍由 aiEquipment 取值。
- 旅程以完成日及排程順序排列，查不到的舊章保留。日記三態為可讀、曾寫但當時未留文字、無紀錄。讀取權限失敗或載入中須獨立呈現，不得誤判為無紀錄。訪客轉登入後不補造過去的章記錄。
- 擬用 ui/home/ 與 img/home/。掛載傳唯讀資料與核准動作，更新時重取，卸載可重複。每次非同步結果回來檢查身分、_authSeq、_chapterSession、請求序號與掛載狀態。卸除 DOM、監聽、計時器、動畫影格、未完成圖片回呼與焦點鎖。遇故障立即回原入口，不能清掉目前靈修。
- 旅人帶路採已通過的第四版呈現。completed 空為首次靈修，有進度為三種入口、月曆補讀、我的旅人、旅程回顧四站，訪客第四站只說書卷進度。首次自選切換或主動重看才開，略過等同看過，無練習存檔。新首頁不顯示舊位置教學，避免啟動隊列重教。K50 的 jr1:guide:{uid} 或 jr1:guide:guest 只記教學版次，不遷移、不上雲。身分未知不讀寫，儲存被拒時僅記於本次記憶體。不得把試玩版 IndexedDB 匯入。

## 5　沿用《旅人帶路》第四版的素材

以 lab f788c69 的 v/2026-12-23-crossing-r4/journey.html 為畫面依據，保留原插畫、站位、光影與字級層次。首要移植工作是把圖檔依賴列全、資料來源換成正式介面。歷史目錄唯讀，正式頁不連實驗站。

| 現有來源 | 沿用方式 | 缺檔或不適用時 |
|---|---|---|
| art/manifest.json、verify/build-art.cjs、art-data.js | 以清單為正本，轉出可載入資料，勿手改兩份表。借用正式 tools/phase7/art-manifest.js 驗章鍵、路徑、文字及大小 | 缺章畫用通用旅途場景，無圖則顯示原章名、原金句與開始鍵。不讓選配插圖缺漏卡住每週內容 |
| art.js 的 picture、actor、painting、pinArt、bookStamp、jewel | 保留 pose、foot、height、focus、light、edge、前景遮罩、行囊痕跡、共用人物與圖章。替換 s、worn、get、days 對應為正式快照 | 同圖不同件外觀共用，名稱和所有可能來源以背包為準。無專屬樣式沿用既有通用部件、圖示及文字。圖解失敗只退該圖 |
| calendar.js、collection.js、leaves.js、journal.css、crossing.css | 移入 .jr-root 下的首頁子容器，jr- 前綴，對照正式字級與系統減少動態。限定選擇器，與 reader 交替掛載 | 一旦模組或樣式載入失敗，保留可用的舊首頁。禁改全域選擇器或套 !important |
| guide.js、coach.js、settings.js、marks.js | 沿用 guideSteps、crosswalk、renderCoach、suspendCoach、prefs 的定稿內容與定位。調整為真實 DOM、正式設定動作及 K50 | 目標缺席跳過，不畫空框。旋轉重定位，求助暫停，回來續走。關閉時歸還焦點 |
| frame.js、試玩玩家選擇器、storage.js、模擬 AI／帳號、舊旅人碼與實驗學習題 | 不移入。排除外框、底緣點擊補丁、3D 書桌及實驗版進度、獎勵或自製內容庫 | 直掛正式頁。已定稿《四種讀法》保留供內部參考，不將實驗文字、圖解、題庫帶進 A–D |

**實際清單差異**　[盤點明細](art-inventory.json) 直接從第四版取得。22 筆章畫均能對應 main 與 dev 且有標題、替代文字、看畫提示。登記 18 張底圖，22 章直接對應其中 17 張。18 張檔案均存在，合計 2,151,840 B，最大 226,570 B。17 張從其他目錄以相對路徑引用，單複製 r4 會斷圖。這筆合計只含底圖，沒有涵蓋角色、章別針、三格圖其餘格與動態拼出的路徑，也不表示首載要載全部。

**裝備覆蓋**　依 check-lab-extra.js 的中性解析，main 的 630 件章裝備有 390 組部位與圖示，dev 的 634 件有 394 組。第四版 gear 表命中兩版各 32 組、105 件。另有 4 個 legacyGear 別名，不能當作 4 件現行章裝備或推論齊備 8 件歷史物。第七階段舊範例的 19 章和 74 件不宜沿用。覆蓋率反映專屬樣式數量，所有裝備都要能穿卸，不新增造型需求。

**施工時的素材清單驗證**　從 BASE 指向的 2026-12-22-traveler/art、atelier、img/reader 與本版 art、img 收集實際依賴。列明來源版本、用途、檔案大小、尺寸、授權核對、去重結果及正式相對路徑。對每站位、性別、穿戴、光色、月曆、旅程、轉向及 7／30／100／300 天分界跑離線請求紀錄，涵蓋 home-0 至 2、雲柱、遮罩和動態檔名。禁止跨站路徑與未列檔。只載目前所需圖，先預留長寬，文字與按鈕獨立。缺替代文字或提示的選配圖先降級並警示。新增的看畫提示或疑似引文仍交 CC 與 James，不能由工程自行改經文。
