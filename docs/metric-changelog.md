# 指標口徑變更紀錄（metric changelog）

> 任何 UI／埋點改動只要可能改變既有指標的語意，就在這裡追一筆。判讀數據前先查：這週的數字跟上週可不可比？
> 維護者：data-analyst subagent（`.claude/agents/data-analyst.md`）；CC 改埋點時同步追加。

| 日期 | 影響指標／事件 | 改了什麼 | 可比性 |
|---|---|---|---|
| 2026-05-28 | 全部 B1 事件 | `users/{uid}/events` 上線（v2.15），之前無事件流 | 事件類指標自 05-24 週起才有 |
| 2026-06-03 | `submit_reflection.editDuration` | 新增默想編輯秒數 | 之前筆數無此欄 |
| 2026-08-23 | `read_chapter`（閱讀勳章率） | 新增「我已經讀過這章了」按鈕，`source='already'` 也算領勳章 | 8/28 `npm run funnel` 查證：already 僅 2%，閱讀率下滑非口徑造成，仍可比 |
| 2026-08-28 | `question_view / choice_confirm / submit_reflection / complete_devotional` | 各加 `elapsedSec`（自 chapter_select 起算） | 停留時長自此週起才有 |
| 2026-08-28 | `finale_view / finale_close / equipment_change` | 新事件 | 儀式 8/28 上線當天無曝光資料（埋點晚一步） |
| 2026-08-29 | 閱讀率（`read_chapter`） | `npm run funnel` 改為兩條線：外連 bible_com／自述已讀 already，分母＝該週完成靈修人；加 devotionHabit 交叉、events vs chapters 口徑守門 | 舊「閱讀勳章率」不再單列；8/16 週起兩條線可比。8/29 守門：events 14＝chapters 14 |
| 2026-08-30 | 新事件 `focus_enter/focus_exit`、`reward_view/reward_close`、`title_unlocked`、`page_switch`、`book_detail_open`、`tutorial_open/tutorial_close`、`guide_expand`；既有事件加參數：`ai_response_received.withEquipment`、`chapter_select.merged/order`、`login.trigger`、`app_leave.lastStep` | PR ①②③＋說明頁 #53 效果埋點（之前全無）；`npm run funnel` 加「新功能觸及」區塊 | 這些指標自 08-30 週起才有；8/28–8/30 三天新功能曝光永久缺 |
\n| 2026-08-30 | GA4 全部指標（MAU/WAU/DAU、新客 cohort、事件人數） | 前端改為只有正式站 `st00777.github.io` 才送 GA4；`npm run ga4` 加 ④ 層別（hostName／正式站限定活躍／新客週序列／來源／裝置） | 08-30 之前的 GA4 數字含 dev 預覽站與測玩流量（8/23 週新客 75 主因），判讀請用 ④ 的正式站限定值；08-30 起才乾淨 |\n
| 2026-08-30 | GA4 `sessionSource`；`read_chapter`／`tutorial_open` 的 `source` 參數 | gtag 那份把 `source` 改名 `event_source`（撞 GA4 保留字，曾污染流量來源）；Firestore 欄位不變 | GA4 端 08-30 前 source 值不可用；Firestore／funnel 不受影響 |
| 2026-08-31 | `chapter_select.order`（合併日） | 修口徑 bug：原以 `String(c)` 比對 completed，使徒行傳數字 key 永遠 miss，合併日補讀 `order` 恆為 1；改走 `chapterKey` 正規化 | 08-31 前使徒行傳合併日的 `order` 不可信（其他書卷不受影響） |
| 2026-09-01 | `tutorial_open`（source=first） | D22 開機彈窗改隊列制：終點儀式窗（至 9/06）內新玩家改為「儀式先、教學後」，且儀式卡住 60 秒才放棄時教學延後觸發 | 9/01-9/06 間 first 的觸發時點稍晚；9/07 起與舊口徑無差 |
| 2026-09-11 | `reward_view.ctype` | 章節類型上線：節點章／回顧章的 `reward_view` 多帶 `ctype`（`node`／`review`），一般章不帶 | 節點章效果看「當日完成人數 vs 前後三日平均」（現有 `complete_devotional` 即可）；`ctype` 只用來分組，9/27 GEN32 起才有 |
| 2026-09-13 | `read_chapter`（閱讀勳章／閱讀率，回頭更新 2026-08-23 條的判斷） | 機制本身未變（08-23 上線的「我已經讀過」自陳按鈕），但 `source='already'` 佔比連三期上升（章節口徑 8%→16%→21%、人頭口徑 12%→33%→29%），09-06~09-12 已滿週仍在 20%+，超過 9/9 快照設定的觀察門檻，正式列入口徑漂移追蹤 | 09-06~09-12 起「閱讀率」不可再當單一乾淨指標讀，需拆「外連 bible_com」與「自述 already」兩條線分開判讀；08-23 條原判斷「非口徑造成、仍可比」僅適用於當時 2% 的低佔比階段，不再適用於本期之後的數字 |
| 2026-10-11 | 新事件 `interact_view / interact_done / interact_skip / interact_hint`（參數 `chapter`、`kind`、`hintUsed`、`elapsedSec`）；`choice_confirm` 口徑 | 經文互動試驗（規格 `docs/spec-scripture-interaction-2026-10-11.md`）：互動章仍發 `question_view`，但沒有 `choice_confirm`；`npm run funnel` 把 `interact_done`＋`interact_skip` 合併視同「確認」步，並另列「經文互動」區塊（每章看到／完成／跳過／提示、跳過比例） | 「確認」欄自互動章上線起含跳過，看採用請看互動區塊的完成／跳過比例，不看漏斗；各段耗時自選章起算，只能看相對差異。先只在 dev 原型（EXO14），正式站尚無資料 |
| 2026-09-19 | `read_chapter`（閱讀勳章／閱讀率，延續 09-13 條追蹤） | 機制仍未變；`source='already'` 章節口徑本期續升（21%→27%），但人頭口徑本期持平（29%→29%，同 4/14 人）── 漂移方向未逆轉，惟擴散速度趨緩 | 09-13~09-19 起判讀持續沿用 09-13 條的「拆兩條線讀」原則，兩口徑本期出現分化（章節續升／人頭持平），下期需同時追蹤兩者是否再度同向變動 |
| 2026-10-16 | `interact_view / interact_done / interact_skip / interact_hint`；`npm run funnel` 的「確認」欄與「確認→送默想／完成」 | code review 修口徑：① 四個 `interact_*` 事件只在該章未完成時發，已完成章重看不記；② 漏斗「確認」只把 `interact_done` 視同通過情境題步，`interact_skip` 不再算；③ 人×章漏斗的「確認→送默想／完成」改成只算有確認的人×章（跳過者會直接出現在後段，分母才對得上；一般章幾乎無差） | 正式站互動章 10/26 才開跑，10-11~10-15 只有 dev 預覽站資料含舊口徑；「確認」欄自 10-16 起不含跳過，看採用請看「經文互動」區塊的完成／跳過比例 |
| 2026-11-05 | GA4 正式站限定指標（④ 的正式站活躍 MAU/WAU/DAU、新客週序列、來源、裝置） | 塔防「羊圈守夜」（`st00777.github.io/sheepfold-defense/`）共用同一 GA4 property 與主機，原本只靠 hostName 篩，塔防流量混入；`npm run ga4` 的正式站篩選改為 hostName＋`pagePath` 以 `/Bible-game/` 開頭 | 塔防 10/14 上線後的正式站數字偏高，11/01 週最明顯（新客 16 人中 13 人落地塔防）；11-05 起才只算靈修冒險。① 全站數字仍含塔防 |
| 2026-11-21 | GA4 ① 活躍規模（MAU/WAU/DAU）、② 核心事件觸發人數、③ 週 cohort 留存 | `npm run ga4` 的 ①②③ 也套正式站篩選（hostName＝`st00777.github.io`＋`pagePath` 以 `/Bible-game/` 開頭），原本只有 ④ 有套；全站數字改只在 ④ 站別段落當對照 | 11-21 前的 ①②③ 含塔防與測試流量，不能當靈修冒險數字；修後 ① 與 ④ 正式站限定值一致（MAU 58／WAU 27／DAU 4）。③ 語意改為「首訪者之後在 /Bible-game/ 有活動」，與舊全站 cohort 不可比 |
| 2026-12-10 | `stats.shareCount`（`npm run analyze` 的「分享次數」） | 前端停寫：移除 `incrementShareCount`，相關成就 `first_share／share_10` 早已退役、無功能讀取；`share` 事件照常記錄 | 12-10 起「分享次數」凍結不再增加，**不代表沒人分享**；分享使用量一律看 events 的 `share`（不受影響） |
| 2026-12-19（版本 2026.12.19） | `stats.totalDays／reflectionCount／readCount／morningCount／nightCount／makeupCount`、`profile.totalDays`、`chapters/{key}.completedAt` | 可靠性修復 R1–R4：章節紀錄＋統計改為「先存手機、交易補送、雲端已有該章就不加」。① 同章在兩分頁／兩裝置完成不再重複加統計；② 斷網或雲端拒絕寫入時的完成會在之後補上（之前直接遺失）；③ 補送的 `completedAt` 是送達雲端的時間，可能晚於實際完成（`date` 欄仍是完成當天）。events 與 GA4 不受影響 | 上線後統計會「多出原本會遺失的完成」「少掉原本會重複的完成」，兩者方向相反、量預估很小；上線週前後的 totalDays 增量不宜直接比。算時段（早晨／夜晚）請用 `date`／`timeOfDay` 欄，不要用 `completedAt`。舊版快取期間（約 10 分鐘～玩家下次重開）新舊混用仍可能有少量重複 |
| 2026-12-20（integration/reader，**未上正式站**） | 新事件 `reader_open`（`chapter`、`mode:'read'`、`illustrated`）、`reader_spot`（`chapter`、`idx`）、`reader_proceed`（`chapter`）、`reader_close`（`chapter`、`dwellSec`）、`reader_art_fail`（`chapter`、`reason`） | 民數記新閱讀頁第一輪（NUM9／20／26，規格 `docs/integration/reader-num-spec.md` §5.2）：參數只有數字或列舉、不含文字；`read_chapter` 等既有事件仍由正式程式送、不重複。目前只在隔離預覽（不連正式 Firebase／GA4）有資料 | 正式站與正式數據**沒有**這五個事件，直到新閱讀頁另案上正式站；上正式站時在這一列補實際日期。隔離預覽的事件只進記憶體記錄器，不可當玩家數據 |
| 2026-12-20（integration/reader 第二輪，**未上正式站**） | `reader_spot`（民 9） | 民 9 改為雲彩對照三景：`idx`＝景別（0 雲彩停住／1 夜間如火／2 雲彩收上去），**玩家第一次切到某景才記**；預設景 idx 0 永遠不記、靜態並讀模式不記。民 20、民 26 仍是「第一次點開第幾個觀察點」 | 三章 reader_spot 口徑不同，**不可把民 9 與民 20／26 的觸及率直接合算或比較**；民 9 第一輪（數字觀察點版）與第二輪資料也不可接續比較。只在隔離預覽有資料 |
| 2026-12-22（隨下一次正式版上線起算） | `ai_response_received.withEquipment` | 送給 AI 的裝備經文改為只送查得到來源的現行經文；穿著的裝備全部查無來源（改過名的舊裝備等）時不送，`withEquipment` 記為 false | 之前只要背包那件有文字就算 true。改後比例可能略降，不代表穿戴變少 |
| 2026-12-22（隨下一次正式版上線起算） | 等級／經驗值分布；`users` 主文件數；`read_chapter` | ① 閱讀勳章改甲＋乙：已完成的章、同一次開啟期間重開的章不再 +15。`read_chapter` 事件照常每按一次記一筆，沒有新參數。② 早期訪客（2026-06-07 前開始玩或重置過）登入後第一次把主文件寫上雲端 | ① 上線後 XP 增速會略慢，不代表玩得少；歷史多領的不回收。② 上線那週「有主文件的玩家數」「完成章數」可能一次跳增，那是補送舊進度，不是新玩家；`updatedAt` 是補送時間，完成日看 `completed` 的日期 |
| 2026-12-24 | `npm run line-logs` 的登入次數與成功率 | 只算 POST（玩家真正送出的登入）；瀏覽器登入前的連線檢查（OPTIONS）與機器人的 GET 不再計入，另列一行 | 12-24 前各期的登入次數含連線檢查而偏高，成功率也可能被機器人拉低（12/24 顯示 2/6，實際 1/1），與之後不可直接比 |
| 2026-12-24 | `npm run logs` 的 AI 呼叫次數、真實回應率與 fallback 比例 | 同上，只算 POST；連線檢查（OPTIONS）與機器人的 GET 另列一行 | 12-24 前各期的呼叫次數約為實際的兩倍（12/24 顯示 30 次，實際 15 次）；分母灌水也讓 fallback 比例偏低、真實回應率偏高，與之後不可直接比 |
| 2026-12-24（integration/reader 準備③，**未上正式站**） | `reader_spot` 去重、`reader_close.dwellSec` | 閱讀頁打開期間不再因為改字級或別處同步而重畫，兩者都從「打開」算到「收起」。原本重畫一次就重新去重、重新計秒 | 只影響隔離預覽。之前改過字級的那幾次，`reader_spot` 可能多記、`dwellSec` 偏短，不可直接比 |
