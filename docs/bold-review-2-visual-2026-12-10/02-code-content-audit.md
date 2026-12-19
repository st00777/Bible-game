# 靈修冒險：程式／內容／美術資源／開發紀錄稽核（大膽法素材，2026-12-10，唯讀）

分支 docs/peer-app-bible-puzzle-2026-12-10，未改任何檔案。標記：【事實】實測或讀檔確認；【推論】由事實推出。
量測腳本：`measure.js`（同資料夾）（vm 載入 schedule.js＋content.js，輸出 `measure.json`）。字數＝Unicode 字元數（含標點）。

## 1. 內容量
- 章數 298（腳本 `total`）【事實】。分布：GEN50、EXO40、LEV27、NUM19、ACT19（徒10–28）、ROM16、林前16、林後13、來13、啟22，其餘小書卷。**沒有四福音**（藍圖 `endgame-blueprint-2026-11.md:34` 寫待補 98 章）。SCHEDULE 275 個日期（腳本 `sched`）。
- 章型：一般 281、節點 4、回顧 4、節點＋排序 1、一般＋配對 5、一般＋排序 3（腳本 `types`）。→ 一般四選一 281/298=94%；有 interact 共 9（3%）、node 5、review 4。與 12/09 報告「289 章 97% 同流程」一致。
- 另有：BOOKS 27 卷、BOOK_INTRO 27 卷、CHARACTERS 26 人物（腳本）。**沒有族譜專屬章型**（NUM1-4 是用一般章套「族譜配方」，見 memory num1-4）。
- 每章各欄位（字元；mean／median／p90／max）：
  | 欄位 | mean | med | p90 | max |
  |---|---|---|---|---|
  | guide.intro | 119 | 116 | 160 | 282 |
  | guide.outline（全部段，含節次標） | 248 | 217 | 411 | 722 |
  | guide.focus | 53 | 48 | 77 | 148 |
  | guide.hard（選填，0 者多） | 60 | 0 | 188 | 333 |
  | verse（金句） | 38 | 36 | 56 | 106 |
  | scene | 115 | 109 | 155 | 254 |
  | q | 57 | 52 | 93 | 130 |
  | choices（4 格合計） | 106 | 108 | 140 | 190 |
  | responses（4 則合計；玩家只看選的 1 則，約 113） | 453 | 478 | 639 | 824 |
  | reflection（默想引導） | 217 | 221 | 329 | 442 |
  | baseItem.desc／bonusItem.desc | 34／32 | 34／30 | 51／50 | 107／78 |
- **一章玩家要讀的總字數**（導讀＋金句＋場景＋題＋選項＋所選的 1 則回應＋默想引導＋2 件裝備 desc＋節點文）：**中位 1,143、平均 1,194、p90 1,641、最大 2,319**（`measure.json: read`）。若加上 AI 回應（長度未量）與玩家自己看的另三則回應，更多。不含使用者去 Bible.com 讀的本章經文（BIBLE_LINKS 外連）。
- 最長三章：EXO14（2,319，節點＋排序，導讀 outline 722＋interact 621）、EXO21（2,173，hard 333＋outline 625）、EXO20（2,094）。最短：ACT11（641）、ACT12（666）。
- **趨勢【事實】**：前 20 章（徒10–29）中位 764；最近 20 章中位 1,448，**幾乎翻倍**（`first20` vs `recent20`）。導讀（含 outline、hard）與回應隨產線演進變長；「都是字」感受有數字支撐。
- 內容檔體積：content.js 12,367 行／1,706,746 bytes（1.63MB），gzip 543,855 bytes；全本 1,189 章推估 ≈ 6.5MB／gzip 2.2MB【推論，線性外推；12/09 報告也是這個數】。
- 裝備：596 件（298×2；`items`），slot hand190／bg170／hat149／body87；**不重複 emoji 只有 251 種**（腳本 `uniqueItemEmoji`），即同一 emoji 被不同名稱重複使用。

## 2. 視覺資源
- **遊戲實際使用的圖片檔：0 張**。`img/` 只有 `readme/screens.webp`（74KB，說明用）與空的 `a1/.gitkeep`；`public/img` 同【事實】（`git ls-files`）。design-system.md:23 自己寫「單一檔案＋emoji，無任何圖檔」。
- 已預留但**沒有任何資料**的圖片掛鉤：BOOK_INTRO[key].cover（`app.js:~889` 渲染 `<img class="bd-cover">`；`content.js:357` 註解）與 CHARACTERS periods[].image（`app.js:976`）。content.js 內 `image:` 實值 0 筆（grep）。程式預設「有圖才顯示」。
- `art/`：44.5MB／104 檔（58 png、38 svg、5 webp），但 git 只追蹤 2 張（art/3d-trial/g4-*.png）；`art/recraft/` 被 `.git/info/exclude` 排除，gpt-ref 亦未進 git。這些是**試驗與參考圖，沒有進遊戲**。deploy.sh:19 `rsync --exclude art` 也不上站。
- 化身：4 個穿戴部位 hat／body／item（手持）／bg ＋第五部位「稱號」（title，文字 chip）；化身本體是 3 個 emoji span（`bible-game-v2.html:1104-1108`、`app.js:1308` renderAvatar），bg 以 48px 18% 透明 emoji 墊在後。
- CSS（`bible-game-v2.html:32-727`，約 695 行）：`:root` 只有約 12 個變數（--sky/--sky-deep/--green/--green-dark/--sand/--sand-dark/--warm/--purple/--text/--text-soft/--card/--shadow ＋ --fs-body、--ease-out）；`var(--…)` 用 436 次；**硬編碼 hex 164 次**（design-system.md:61 記載金句卡 7 處漸層未 token 化）。內聯 `style=` 91 處（HTML）。
- `@keyframes` 共 5 個：popIn、bounce、confetti-fall、drift、dot-blink（grep）。有 `prefers-reduced-motion`（:720）。
- emoji 數量概算（Python regex）：html 151（65 種）、app.js 232（90 種）、content.js 1,410（299 種）。
- design-system.md（791 行，v2.9／2026-05-02 基準，§14 為 8/28 盤點回寫）：療癒系暖色、藍天白雲漸層背景、象牙卡片、木紋書架、emoji 角色；max-width 420px、手機優先、字級三段 14/16/19；**文件內「玩家約 50 人」已過時**（現約 4–6 週活躍）。

## 3. 技術架構
- 檔案：bible-game-v2.html 1,745 行／138,849 B（gzip 34,067）；app.js 3,782 行／192,738 B（gzip 62,652）；content.js 12,367 行／1,706,746 B（gzip 543,855）；core.js 393 行／22 KB；schedule.js 279 行／9 KB。首次載入約 600KB gzip，其中 content.js 佔 ~87%【事實】。
- 載入：無建置步驟；`bible-game-v2.html:1606-1656` Firebase compat SDK 9.22.2（三支，defer）＋schedule.js、content.js（defer，順序固定）＋core.js＋shared/feedback-schema.js＋app.js。**content.js 一次全載、沒有按章／按卷分檔、沒有 Service Worker／manifest**（grep 無）。Firebase Hosting 對 html/js 設 `no-cache`（firebase.json:28-37）；正式站是 GitHub Pages，快取標頭不可控【推論：Pages 預設短快取】。
- 狀態：模組層全域變數＋`let state = loadState()`（`app.js:1091`）；localStorage（`bible_state` 等）＋ Firestore 主文件同步（SYNC_FIELDS 單表，test/sync-fields.test.js 守）。純規則在 core.js（Node 可測）。
- Firestore（`docs/firestore-schema.md`）：`users/{uid}` 主文件（completed、items、hat/body/item/bg/title、level/xp、rewardClaimed…）；`profile/data`；`chapters/{key}`（默想、AI 回應、interact；.set 覆蓋）＋`reflections/{ts}` 歷史；`stats/data`；`achievements/data`；`events/{id}`（B1 埋點，訪客不寫）；頂層 `feedback/{id}`＋messages。**沒有任何地方存圖片或美術 key**；裝備在 `items[]` 與 hat/body/item/bg 存的是 emoji 字串。
- 測試：`npm test` 81 項全過（9 檔：content、core、schedule、feedback-schema、sync-fields、hosting-allowlist、rules-ui、a1-book-detail、html-structure）【事實，本次實跑】。app.js 3,782 行沒有直接單元測試（靠 core.js 抽離＋html-structure 編譯檢查＋bible-playtest skill 手動 17 步＋真機 8 步）。content 另有 validateContent 五張表自檢＋verify:scripture。
- 若要做以下視覺方向，現架構要改與障礙：
  1. **每章一張插圖**：`selectChapter`（app.js:1798）已集中渲染 `scene-emoji`，加一個選填欄位 `art`（路徑）或用「key 推路徑 `img/ch/{key}.webp`」＋`<img loading=lazy>` 即可，不必碰 content.js 大結構。已有「有圖才顯示」的先例（cover、人物 image）。障礙：①產 1,189（現 298）張圖的產線與風格一致性（見第 5 節）；②尺寸：本地實測 webp 約 41–44KB／張（art/gpt-ref/*web.webp）→ 298 張約 13MB、全本約 50MB，單張 lazy 載入沒問題；repo 現 .git 129MB，圖片重生會膨脹歷史；③GitHub Pages 站台 1GB／月流量軟限制，目前人數遠低於；④**無 Service Worker＝重複載入靠瀏覽器快取、LINE 內建瀏覽器行為不明**；⑤AI 圖要主動標示（12/10 調查報告提醒教會對未揭露 AI 反感）。
  2. **主畫面插畫場景**：現在是 `avatar-card`（3 個 emoji）＋日曆。要換成一張場景圖，需改 avatar-card 的 HTML/CSS 與 renderAvatar；bg 欄位是裝備槽（會存 emoji）——ADR 0006 草案已想把背景改為固定營地隨時段變，與現有「bg 是可穿裝備、170 件背景」衝突，需決定背景裝備去留（schema 風險：hat/body/item/bg 存 emoji，改值域要過 bible-firestore-safety）。靜態場景圖本身不碰 schema。
  3. **書卷世界地圖**：書架頁已有 BOOKS（27 卷）、書卷詳情頁（`bd-*`）、封面掛鉤。地圖＝新頁或在 page-books 加一區，資料來自 BOOKS＋完成狀態（core.js 已有進度計算）。主要成本是美術（一張底圖＋各卷熱點座標＋完走亮燈狀態）與座標資料；技術上無新障礙，但**與藍圖「封版前不加新玩法」**及 ADR 0006 待辦「旅程地圖先不做」（memory 9/09）需 James 重新裁定。
  4. **卷別主題換膚**：色彩全靠 `:root` 12 個變數，但 164 處硬編碼 hex 與 91 處內聯 style 不會跟著變；要換膚須先做 token 收斂（design-system §14.1 已列建議、未做）；之後 `document.body.dataset.book` 覆寫變數即可，成本中等、純 CSS。
  5. **共同的更大障礙**：content.js 1.6MB 一次載入、每次改任何內容整包失效（Firebase no-cache；Pages 靠 ETag）；新增圖與 CSS 不會加重它，但若想「依卷載入」要做內容分檔（12/09 報告方案 A 已估 3 天）。

## 4. 開發紀錄與設計決策

### 4.1 數字（最新）
- 週完成靈修人數（data-insights.md:19-35，本機 gitignored，12/03 版）：8/23 週 17 → 9/20 週 10 → 10/18 週 4 → 11/08 週 3 → 11/22 週 5 → 11/29 週（進行中第 5 天）4。連四週 3–6 人【事實】。
- 默想率（人頭口徑，還在玩的人）近週 79–100%；均字 9–14（12/03 摘要 data-insights.md:86）。
- 新註冊每週 0–3（同表）。老玩家人均每週出席 3.8 → 1.7 天（churn-diagnosis:19）。LINE 完成率 49% vs Google 69%（churn-diagnosis:22）成因未證實，真機 6 步清單未見完成紀錄。
- 12/10 James 感受：「一來都是字，二來美術與介面都好陽春」（memory visual-upgrade-kickoff）；10/23「可能是遊戲壽命到盡頭了」（感受不是決定）。

### 4.2 曾被否決／擱置的視覺與機制提案
| 提案 | 結果 | 理由與出處 |
|---|---|---|
| 一次完整 Rive 角色動畫改版（animation-map.md） | 作廢（2026-11-06） | James「太難」，改靜態樣板（endgame-blueprint:20-21、animation-map.md 開頭） |
| 人物頭像（Gemini）| 9/05 暫緩 → 12/10 James 判斷否決點不成立 | 當時 Gemini 跨批不一致；現小居（ChatGPT）出圖穩定 |
| 靈修日記 v2／個人成長報告 | 否決（2026-06-05） | 默想是悄悄話、北極星改深度；CLAUDE.md「不做」 |
| 排行榜、評默想品質／字數、知識問答、每日任務、社交功能 | 不做（blueprint:§5） | 出席驅動原則、ADR 0001 |
| ③c 每卷專屬稀有／稱號、③d 完走儀式＋AI 旅程故事 | 砍／擱置（2026-08-29/30） | 與累計階梯重複；pm-critic 冷評估 |
| 等級階梯＋「試煉」 | 擱置；試煉反對最強 | 繞過 CUNP1 逐句驗；可預期解鎖侵蝕內在動機（churn-diagnosis:§五、ADR 0001 附錄） |
| 推播提醒 | 10/02 判無效、仍列「樣品、擇一試兩週」 | 教會已有人工每日提醒 |
| 營火卡／查經班模式（12/09 方案 B） | 12/10 前提錯誤（無查經班）作廢 | research-bold-review 更正節 |
| 角色動畫（旅伴一幕） | 12/09 提議、12/10 修正為「只做完卷旅伴抬頭、不列封版」，未拍板 | 與藍圖衝突，需 James＋pm-critic |
| 獎勵雙軌（ADR 0006）| 草案方向拍板、細節未定；封版前要決定做或不做 | blueprint:§4 |
| 方格零件、從定裝切、同位分層（美術三條切件路線） | 否決（9/12） | lessons-p0-p4.md §2 |
| 動畫／畫風 4 種預覽比較 | 無免費橋；9/16 全部歸零重來 | art-reset-2026-09-16 |

### 4.3 紅線（真原則）vs 慣性（技術／資源造成）
| 項目 | 類型 | 依據 |
|---|---|---|
| 默想文字是悄悄話：不進彙總、不給任何人查、不加查看工具 | **紅線** | design-principles 紅線 1；CLAUDE.md |
| 玩家是主動方，系統不主動關懷／偵測情緒／推送；求助入口常駐 | **紅線** | 紅線 2、5 |
| 冷框架文案、夜間更輕、不造愧疚、無愧疚出口 | **紅線** | 紅線 3、5、6、7 |
| 不是諮商師、不假裝牧者；AI 不扮牧者／聖經人物／不自創教義 | **紅線** | 紅線 8、12/09 報告§六 |
| 心情／連勝不分享、不比較、無排行榜 | **紅線** | 紅線 9 |
| 出席驅動：視覺成長只綁「有沒有完成」，不評品質／字數；累計不因中斷歸零 | **紅線**（ADR） | ADR 0001 三原則 |
| 獎勵只做資訊性回饋、不做變動獎賞（隨機掉落）、不排可預期階梯主項 | **紅線** | design-principles §二 2026-09-11 |
| 經文只用 CUNP1 查驗來源、逐句驗；內容 James 審稿 | **紅線** | CLAUDE.md 經文來源標準、ADR 0002 |
| 玩家資料（默想）保全；改 schema 前跑 firestore-safety；上正式版／deploy 單獨確認 | **紅線（流程）** | CLAUDE.md |
| 隨機獎勵／不評默想 之外的「獎勵數值」 | 紅線內的設計空間 | ADR 0006 |
| 遊戲全是 emoji＋CSS、零圖檔 | **慣性**（技術起點：單檔、無建置） | design-system.md:23；James 12/10「emoji＋CSS 是技術遺留非設計原則」（memory feedback_visual_not_bound_by_css） |
| 一章玩家要讀 ~1,100–2,300 字，導讀在前 | **慣性**（產線逐步加長、10 月後翻倍） | measure.json `first20` vs `recent20`；guide 欄位是 v2.5 起加 |
| 97% 章同一個流程（金句→四選一→默想） | **慣性＋部分原則**：固定流程本身可保留（小居：97% 證明「一樣」不是「無聊」）；互動題量不出效果（2.3 vs 2.6 人）樣本太小 | 12/09 報告 §一 |
| 「封版前不加新玩法」 | **James 11/06 的決定**（可被 James 推翻，非倫理紅線）；視覺升級（#4）明列要做 | endgame-blueprint:§1 原則 3、§3 #4 |
| 不做角色動畫／Rive | **決定＋資源慣性**：理由是「Rive 太難」與素材管線卡關，非倫理。12/09 James 已指出羊圈守夜的 MiniMax 產線（定稿圖→圖生影片 $0.40／段，animation-list.md）可行 | blueprint:20-21；memory bold-review |
| 美術風格一致性（Gemini 跨批不一致） | **慣性（已變）**：小居／ChatGPT 現已穩定（12/10 James） | memory project_character_portraits_deferred |
| 裝備＝每章 2 件 emoji、全部可穿 | **慣性**；ADR 0006 草案想改雙軌（紀念物＋少量繪製穿戴） | ADR 0006 |
| 背景＝裝備槽 | **慣性**；animation-map／ADR 0006 草案想改固定營地 | ADR 0006 決策 1 |
| 書架不分區、依教會進度排序 | 決定（James 7/27），可重評（舊約 ≥3 卷時；現 GEN/EXO/LEV/NUM 4 卷已達門檻，尚未重評）【推論】 | design-principles §二 |
| 手機優先 max-width 420px、字級三段 | **慣性**（目標客群＋長輩）；改版時可擴充桌機／大圖 | design-system |
| content.js 單檔一次載入 | **慣性（技術）**，隱憂已列（12/09 方案 A 估 3 天分檔） | 12/09 報告 §一 |
| 每週一更新下下週內容 | 營運節奏（非原則） | CLAUDE.md |
| 現階段目的「重新點燃」：核心 12–15 人優先、流失玩家暫緩（召回牌只打一次） | James 判斷原則（偏好，非紅線；12/10 James 對「沒人了」有感受） | ADR 0001 決策 1 |

### 4.4 animation-map 為何作廢
2026-11-06 一句話：藍圖拍板 Rive 不做、改靜態樣板。實際脈絡：9/10 James 改自己進 Rive、9/22 又改 CC 主做、10/09 Rive 檔 2641139 待機＋換裝＋舉手＋試穿驗證通過（memory next-tasks-2026-10-09）、10/09 深夜喊停（中斷點＝James 拖 PNG 進畫布），11/06 James 判「Rive 不列封版條件（太難）」。保留的是角色定位（分身、小羊旅伴）與紅線（不看向玩家、不評價、久未出席照舊、深夜更輕）。

## 5. 美術產線歷史（教訓）
1. **Gemini 網頁生圖（8–9 月）**：6×3 方格一格一件、跨批風格漂移（頭像暫緩 9/05）；舊 p0–p4 素材 66MB 2026-09-21 刪除（PR #158），教訓留 `.claude/skills/bible-art-assets/references/lessons-p0-p4.md`。
2. **三條切件路線全死（9/12）**：方格零件像木偶、從定裝照切醜、ChatGPT 「同位分層」會重畫不保留像素。**教訓：AI 生圖擅長「畫」、不擅長「拆件綁骨」；一張整圖＋輕微 CSS 動比拆件綁骨便宜得多**（9/16「畫」與「形狀」之間沒有免費橋）。
3. **畫風歸零（9/16）**：James 嫌 p1–p4 不精緻，錨圖／角色／畫風／構圖全部重來；9/30 在 ChatGPT 做 g1–g4：年紀感靠臉型比例不靠身高、g4 男女定裝 James 認可；**「在同一個對話續生」是保臉與比例的關鍵**，數字（頭身）幾乎沒被聽。
4. **Recraft（9/30–10/09）**：Free 60 點、每張 2 點；R1 太卡通（Storybook、粗外框）、R2 吉卜力方向有紋理 701 路徑不適合 Rive；10/04 路線跑通（GPT 零件表→Recraft 轉向量→CC 切 13 件→Rive 組好）；10/09 g6b 零件表已切 11 件匯入新 Rive 檔、待建父子階層與骨架即喊停。**教訓：每步都能做，但整條鏈條多工具、每件要人眼把關、中斷成本高，單人兼職撐不住。**
5. **Rive（9/12–11/06）**：免費版不能出 .riv（Publish 全 Upgrade）；Cadet US$17／月 9/22 訂；內建 Agent「秒當格」、Loop 假回報；官方 MCP 只讀作用中分頁；Rive 2641139 待機＋換裝＋舉手可跑。結論：技術上能到、但 James 「太難」＋素材鏈未收口 → 不做。Rive 訂閱仍在續扣（memory reference_rive_cadet_subscription；是否已取消未查證）。
6. **MiniMax（羊圈守夜，另一 repo）**：定稿圖→MiniMax 768P 5 秒圖生影片 $0.40／段→取格成動畫圖；`sheepfold-godot/docs/animation-list.md` 預算：我方 20 種約 27 段、敵人 16 種約 54 段；第一夜已完成 5 單位＋2 敵人。12/09 James 判定比 Rive 可行；**難點：裝備換裝（596 件裝備烘不進影片）→ 建議只動旅伴（小羊／無名牧人）用在營火夜、完卷**。這是「固定角色＋固定動作」可行、「可換裝角色」不可行的實證【推論，來自 12/09 結論與 animation-list】。
7. **12/10 視覺參考**（docs/research-visual-refs-2026-12-10.md）：同類 App——聖經記憶之旅（章首大圖＋分段配圖）、Drawing of the Gospels（一圖一句、預生成、無需 AI 執行）、Glorify 生命樹（完成後長大的小物件，與出席驅動相容）、Parabless 揭露寫法。無 emoji＋零圖檔的主流做法。

## 6. 稽核過程中發現的待查／不一致（供後續）
- ADR 0006 寫「已產 424 件裝備」，現為 596 件（本次腳本）——文件過時【事實】。
- 12/09 報告「298 章／289 章 97%」與本次一致；「content.js 1.7MB」＝1,706,746 B（1.63 MiB）。
- design-system.md「玩家約 50 人」過時；§1 對應 v2.9。
- 舊約已有 4 卷（GEN/EXO/LEV/NUM），design-principles 7/27「達 3 本重新評估書架分區」尚未見重評紀錄【推論：未找到】。
- `.git` 129MB；若追蹤大量圖檔需規劃（Git LFS 或另 repo／CDN）。
- 未實測：真實瀏覽器載入時間、LINE 內建瀏覽器行為（本次唯讀、無瀏覽器操作）。
