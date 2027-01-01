// ══ 靈修冒險 content.js ══════════════════════════════════
// 版本號：每次更新內容或機制時修改
const GAME_VERSION = '2027.01.01';

// ── Feature flags ──────────────────────────────────────────
// FEATURE_FEEDBACK_V2 已退役（2026-09-01 D8，James 拍板）：2026-05-24 起永久 true、
// 玩家已有 wantReply threads 關不掉；flag 與全部守衛移除。規格史見 docs/history/feedback-v2-spec.md。

// 此 flag 控制版本公告彈窗。true = silent 升級（更新 lastSeen 但不彈），
// false = 一般行為（不一致就彈）。
// 2026-05-24：v2.14 整批上線，曠野呼聲 v2 玩家功能開放（FEATURE_FEEDBACK_V2 翻 true）；
// 玩家可見「能收到回覆」，故 SUPPRESS_VERSION_POPUP 設 false、彈版本公告告知。
// 2026-06-10 領裝備治本：修復類、靜默上線，設 true 不彈公告（changelog 仍留紀錄）
// 未來內容副版次升級可沿用這個 flag、機制變更主版次改回 false。
// 2026-08-23 A1 書卷詳情頁（創世記切片）上線：新功能、玩家要知道，設 false 彈公告。
//   下次若只是修 bug／補每日內容 → 改回 true（版本號照加）。
// 2026-08-26 新約之旅・終點：功能本身就是一次性彈窗（8/28-9/06 自動出現），
//   避免「版本公告＋終點儀式」連環彈，設 true 靜默升級；changelog 有紀錄。
// 2026-08-28 PR ①（文案批＋自我約定＋AI 看裝備）＋創18-24：改為「儀式先、公告後」排序
//   （closeNtFinale 後才彈 showVersionNotice），不再連環彈，故設 false 彈公告。
// 2026-08-29 PR ②（焦點模式＋完成短畫面＋出席燈）＋難章幫助＋新約 24 卷背景：玩家可見，設 false 彈公告。
// 2026-08-31 安全修正（LINE 登入 state 必驗、曠野呼聲規則綁 uid）：純後台修、玩家無感，設 true 不彈公告。
// 2026-09-01 全專案檢視整備（5 個 bug 修＋安全加固＋app.js 重構）：修復/後台類、無新功能新內容，設 true 不彈公告。
// 2026-09-05 情境題確認後捲動對焦回饋文字（原本會被推出畫面）：修復類、靜默上線，設 true 不彈公告。
// 2026-09-05 晚 同日補版（版號不變）：創世記人物冊六位人物＋出處小字，玩家可感知，設 false 彈公告。
// 2026-09-18 手機體驗（按下回饋、hover 不卡、可雙指放大、日常彈窗變俐落）：玩家可感知，設 false 彈公告。
// 2026-09-19 iOS 彈窗背景捲動鎖＋情境回饋／日曆捲動改等動畫完成：修復類、玩家幾乎無感，設 true 不彈公告（changelog 有紀錄）。
// 2026-09-21 導讀分層（聚焦框升第二順位、大綱與卡住提醒收合）：玩家可感知，設 false 彈公告。
// 2026-10-12 經文互動第一週（EXO14/16/18 於 10/26、10/28、10/30 取代情境題那一格）：程式先上、內容到日才看得到，公告寫成預告，設 false 彈公告。
// 2026-11-05 利未記 LEV1-27（11/20-12/14）內容批＋連連看排法小修：補每日內容、無新功能，設 true 不彈公告（changelog 有紀錄）。
// 2026-11-09 民數記 NUM1-6（12/15-20）內容批：補每日內容、無新功能，設 true 不彈公告（changelog 有紀錄）。
// 2026-11-21 默想暫存（寫入失敗先存手機、連上網自動補存；封版藍圖期 1）：修復類、平常無感，設 true 不彈公告（changelog 有紀錄）。
// 2026-11-28 民數記 NUM7-19（12/21-31）內容批＋人物冊米利暗、迦勒：補每日內容、無新功能，設 true 不彈公告（changelog 有紀錄）。
// 2026-12-19 可靠性修復 R1–R4（斷網／雲端失敗先存手機補送、防重複計數、共用手機換帳號隔離）＋民數記 NUM20-36（2027/1/1-1/15）：James 定「簡短必要、不強制彈窗」，設 true 不彈公告（changelog 有紀錄）。
// 2026-12-20 經文勘誤（使徒行傳與書信 37 處＋人物冊彼得卡，照新標點和合本）＋大字級全面放大、文字對比加深：玩家可感知，設 false 彈公告（James 12/20 同意上線）。
// 2026-12-23 存檔修復（早期訪客登入後存得上雲端、舊分頁蓋不掉進度、登入擋板）＋成就卡經文照新標點和合本：修復類，設 true 不彈公告（changelog 有紀錄；James 12/23 同意上線）。
// 2026-12-27 民數記 12-36 內容簡化＋申命記 1-2＋求助提醒＋三章文字更正：內容批，設 true 不彈公告（changelog 有紀錄；James 12/27 同意上線）。同日第二次發布：申命記 3-14＋日期修正與默想草稿保留（James 12/27 驗收通過；同日不另開版號、不彈公告）。同日第三次發布：存檔修復版（James 12/27 手機驗收；修復類，不彈公告）。
// 2026-12-28 內容載入方式更新（A2＋A3＋A4 過渡組合：仍讀整份內容、載不到會自動再試）：畫面不變，設 true 不彈公告（changelog 有紀錄；James 12/28 同意上線）。
// 2026-12-29 成就彩帶、AI 逾時先給備用文字、切章保留作答、焦點與提示（B-CC＋B1＋B2）：玩家可感知，設 false 彈公告（James 12/29 手機驗收後同意上線並彈公告）。
// 2026-12-31 已完成的章不能再打默想（以前打了存不下來）：玩家可感知，設 false 彈公告（James 12/30 核准，版號 2026.12.30）。
// 2026-12-31 存檔遺失修復（默想兩邊都存不進時留在頁面補送、換帳號不混、重置前先存好）：修復類、平常無感，設 true 不彈公告（changelog 有紀錄；James 12/31 手機驗收後同意上線）。
// 2027-01-01 新版首頁：打開就是新版，可在設定換回原本的首頁；閱讀頁、月曆、日記、穿搭換新樣子：玩家可感知，設 false 彈公告（James 1/1 手機驗收後同意上線並彈公告）。
const SUPPRESS_VERSION_POPUP = false;

// ── AI 回應 fallback 文案（單一正本）────────────────────────
// 玩家端（fetch 失敗時備用）＋ scripts/analyze-feedback.js（辨識舊資料 fallback）都讀這裡。
// functions/index.js 因部署邊界無法 import，留有一份複本；deploy.sh functions 部署前會自動比對，
// 不一致即中止部署（issue #7）。
const AI_FALLBACK_TEXT = '謝謝你願意把心裡的話帶到神面前。祂看見了。';

// 2027.01.01；只列玩家可見項（彈公告）。
const VERSION_NOTES = [
  '🏕️ 首頁換新了：打開就看到今天的章節，按一下就能開始',
  '📖 閱讀、月曆、日記、穿搭都換了新樣子；你的進度、裝備和默想都還在',
  '↩️ 想用原本的首頁，到「設定」按「換回原本的首頁」，之後隨時能再換回新的'
];

// 讀經進度 SCHEDULE 已抽到 schedule.js（封版藍圖期 2：章日拆開）；這裡只放章節內容。

// Bible.com 連結
const BIBLE_LINKS = {
  10:'https://www.bible.com/zh-TW/bible/46/ACT.10.CUNP',
  11:'https://www.bible.com/zh-TW/bible/46/ACT.11.CUNP',
  12:'https://www.bible.com/zh-TW/bible/46/ACT.12.CUNP',
  13:'https://www.bible.com/zh-TW/bible/46/ACT.13.CUNP',
  14:'https://www.bible.com/zh-TW/bible/46/ACT.14.CUNP',
  15:'https://www.bible.com/zh-TW/bible/46/ACT.15.CUNP',
  16:'https://www.bible.com/zh-TW/bible/46/ACT.16.CUNP',
  17:'https://www.bible.com/zh-TW/bible/46/ACT.17.CUNP',
  18:'https://www.bible.com/zh-TW/bible/46/ACT.18.CUNP',
  19:'https://www.bible.com/zh-TW/bible/46/ACT.19.CUNP',
  20:'https://www.bible.com/zh-TW/bible/46/ACT.20.CUNP',
  21:'https://www.bible.com/zh-TW/bible/46/ACT.21.CUNP',
  22:'https://www.bible.com/zh-TW/bible/46/ACT.22.CUNP',
  23:'https://www.bible.com/zh-TW/bible/46/ACT.23.CUNP',
  24:'https://www.bible.com/zh-TW/bible/46/ACT.24.CUNP',
  25:'https://www.bible.com/zh-TW/bible/46/ACT.25.CUNP',
  26:'https://www.bible.com/zh-TW/bible/46/ACT.26.CUNP',
  27:'https://www.bible.com/zh-TW/bible/46/ACT.27.CUNP',
  28:'https://www.bible.com/zh-TW/bible/46/ACT.28.CUNP',
  'ROM1':'https://www.bible.com/zh-TW/bible/46/ROM.1.CUNP',
  'ROM2':'https://www.bible.com/zh-TW/bible/46/ROM.2.CUNP',
  'ROM3':'https://www.bible.com/zh-TW/bible/46/ROM.3.CUNP',
  'ROM4':'https://www.bible.com/zh-TW/bible/46/ROM.4.CUNP',
  'ROM5':'https://www.bible.com/zh-TW/bible/46/ROM.5.CUNP',
  'ROM6':'https://www.bible.com/zh-TW/bible/46/ROM.6.CUNP',
  'ROM7':'https://www.bible.com/zh-TW/bible/46/ROM.7.CUNP',
  'ROM8':'https://www.bible.com/zh-TW/bible/46/ROM.8.CUNP',
  'ROM9':'https://www.bible.com/zh-TW/bible/46/ROM.9.CUNP',
  'ROM10':'https://www.bible.com/zh-TW/bible/46/ROM.10.CUNP',
  'ROM11':'https://www.bible.com/zh-TW/bible/46/ROM.11.CUNP',
  'ROM12':'https://www.bible.com/zh-TW/bible/46/ROM.12.CUNP',
  'ROM13':'https://www.bible.com/zh-TW/bible/46/ROM.13.CUNP',
  'ROM14':'https://www.bible.com/zh-TW/bible/46/ROM.14.CUNP',
  'ROM15':'https://www.bible.com/zh-TW/bible/46/ROM.15.CUV',
  'ROM16':'https://www.bible.com/zh-TW/bible/46/ROM.16.CUV',
  'COR1_1':'https://www.bible.com/zh-TW/bible/46/1CO.1.CUV',
  'COR1_2':'https://www.bible.com/zh-TW/bible/46/1CO.2.CUV',
  'COR1_3':'https://www.bible.com/zh-TW/bible/46/1CO.3.CUV',
  'COR1_4':'https://www.bible.com/zh-TW/bible/46/1CO.4.CUV',
  'COR1_5':'https://www.bible.com/zh-TW/bible/46/1CO.5.CUV',
  'COR1_6':'https://www.bible.com/zh-TW/bible/46/1CO.6.CUV',
  'COR1_7':'https://www.bible.com/zh-TW/bible/46/1CO.7.CUV',
  'COR1_8':'https://www.bible.com/zh-TW/bible/46/1CO.8.CUV',
  'COR1_9':'https://www.bible.com/zh-TW/bible/46/1CO.9.CUV',
  'COR1_10':'https://www.bible.com/zh-TW/bible/46/1CO.10.CUV',
  'COR1_11':'https://www.bible.com/zh-TW/bible/46/1CO.11.CUV',
  'COR1_12':'https://www.bible.com/zh-TW/bible/46/1CO.12.CUV',
  'COR1_13':'https://www.bible.com/zh-TW/bible/46/1CO.13.CUV',
  'COR1_14':'https://www.bible.com/zh-TW/bible/46/1CO.14.CUV',
  'COR1_15':'https://www.bible.com/zh-TW/bible/46/1CO.15.CUV',
  'COR1_16':'https://www.bible.com/zh-TW/bible/46/1CO.16.CUV',
  'COR2_1':'https://www.bible.com/zh-TW/bible/46/2CO.1.CUV',
  'COR2_2':'https://www.bible.com/zh-TW/bible/46/2CO.2.CUV',
  'COR2_3':'https://www.bible.com/zh-TW/bible/46/2CO.3.CUV',
  'COR2_4':'https://www.bible.com/zh-TW/bible/46/2CO.4.CUV',
  'COR2_5':'https://www.bible.com/zh-TW/bible/46/2CO.5.CUV',
  'COR2_6':'https://www.bible.com/zh-TW/bible/46/2CO.6.CUV',
  'COR2_7':'https://www.bible.com/zh-TW/bible/46/2CO.7.CUV',
  'COR2_8':'https://www.bible.com/zh-TW/bible/46/2CO.8.CUV',
  'COR2_9':'https://www.bible.com/zh-TW/bible/46/2CO.9.CUV',
  'COR2_10':'https://www.bible.com/zh-TW/bible/46/2CO.10.CUV',
  'COR2_11':'https://www.bible.com/zh-TW/bible/46/2CO.11.CUV',
  'COR2_12':'https://www.bible.com/zh-TW/bible/46/2CO.12.CUV',
  'COR2_13':'https://www.bible.com/zh-TW/bible/46/2CO.13.CUV',
  'GAL1':'https://www.bible.com/zh-TW/bible/46/GAL.1.CUV',
  'GAL2':'https://www.bible.com/zh-TW/bible/46/GAL.2.CUV',
  'GAL3':'https://www.bible.com/zh-TW/bible/46/GAL.3.CUV',
  'GAL4':'https://www.bible.com/zh-TW/bible/46/GAL.4.CUV',
  'GAL5':'https://www.bible.com/zh-TW/bible/46/GAL.5.CUV',
  'GAL6':'https://www.bible.com/zh-TW/bible/46/GAL.6.CUV',
  'EPH1':'https://www.bible.com/zh-TW/bible/46/EPH.1.CUV',
  'EPH2':'https://www.bible.com/zh-TW/bible/46/EPH.2.CUV',
  'EPH3':'https://www.bible.com/zh-TW/bible/46/EPH.3.CUV',
  'EPH4':'https://www.bible.com/zh-TW/bible/46/EPH.4.CUV',
  'EPH5':'https://www.bible.com/zh-TW/bible/46/EPH.5.CUV',
  'EPH6':'https://www.bible.com/zh-TW/bible/46/EPH.6.CUV',
  'PHP1':'https://www.bible.com/zh-TW/bible/46/PHP.1.CUV',
  'PHP2':'https://www.bible.com/zh-TW/bible/46/PHP.2.CUV',
  'PHP3':'https://www.bible.com/zh-TW/bible/46/PHP.3.CUV',
  'PHP4':'https://www.bible.com/zh-TW/bible/46/PHP.4.CUV',
  'COL1':'https://www.bible.com/zh-TW/bible/46/COL.1.CUV',
  'COL2':'https://www.bible.com/zh-TW/bible/46/COL.2.CUV',
  'COL3':'https://www.bible.com/zh-TW/bible/46/COL.3.CUV',
  'COL4':'https://www.bible.com/zh-TW/bible/46/COL.4.CUV',
  'TH1_1':'https://www.bible.com/zh-TW/bible/46/1TH.1.CUV',
  'TH1_2':'https://www.bible.com/zh-TW/bible/46/1TH.2.CUV',
  'TH1_3':'https://www.bible.com/zh-TW/bible/46/1TH.3.CUV',
  'TH1_4':'https://www.bible.com/zh-TW/bible/46/1TH.4.CUV',
  'TH1_5':'https://www.bible.com/zh-TW/bible/46/1TH.5.CUV',
  'TH2_1':'https://www.bible.com/zh-TW/bible/46/2TH.1.CUV',
  'TH2_2':'https://www.bible.com/zh-TW/bible/46/2TH.2.CUV',
  'TH2_3':'https://www.bible.com/zh-TW/bible/46/2TH.3.CUV',
  'TIM1_1':'https://www.bible.com/zh-TW/bible/46/1TI.1.CUV',
  'TIM1_2':'https://www.bible.com/zh-TW/bible/46/1TI.2.CUV',
  'TIM1_3':'https://www.bible.com/zh-TW/bible/46/1TI.3.CUV',
  'TIM1_4':'https://www.bible.com/zh-TW/bible/46/1TI.4.CUV',
  'TIM1_5':'https://www.bible.com/zh-TW/bible/46/1TI.5.CUV',
  'TIM1_6':'https://www.bible.com/zh-TW/bible/46/1TI.6.CUV',
  'TIM2_1':'https://www.bible.com/zh-TW/bible/46/2TI.1.CUV',
  'TIM2_2':'https://www.bible.com/zh-TW/bible/46/2TI.2.CUV',
  'TIM2_3':'https://www.bible.com/zh-TW/bible/46/2TI.3.CUV',
  'TIM2_4':'https://www.bible.com/zh-TW/bible/46/2TI.4.CUV',
  'TIT1':'https://www.bible.com/zh-TW/bible/46/TIT.1.CUV',
  'TIT2':'https://www.bible.com/zh-TW/bible/46/TIT.2.CUV',
  'TIT3':'https://www.bible.com/zh-TW/bible/46/TIT.3.CUV',
  'PHM1':'https://www.bible.com/zh-TW/bible/46/PHM.1.CUV',
  'HEB1':'https://www.bible.com/zh-TW/bible/46/HEB.1.CUV',
  'HEB2':'https://www.bible.com/zh-TW/bible/46/HEB.2.CUV',
  'HEB3':'https://www.bible.com/zh-TW/bible/46/HEB.3.CUV',
  'HEB4':'https://www.bible.com/zh-TW/bible/46/HEB.4.CUV',
  'HEB5':'https://www.bible.com/zh-TW/bible/46/HEB.5.CUV',
  'HEB6':'https://www.bible.com/zh-TW/bible/46/HEB.6.CUV',
  'HEB7':'https://www.bible.com/zh-TW/bible/46/HEB.7.CUV',
  'HEB8':'https://www.bible.com/zh-TW/bible/46/HEB.8.CUV',
  'HEB9':'https://www.bible.com/zh-TW/bible/46/HEB.9.CUV',
  'HEB10':'https://www.bible.com/zh-TW/bible/46/HEB.10.CUV',
  'HEB11':'https://www.bible.com/zh-TW/bible/46/HEB.11.CUV',
  'HEB12':'https://www.bible.com/zh-TW/bible/46/HEB.12.CUV',
  'HEB13':'https://www.bible.com/zh-TW/bible/46/HEB.13.CUV',
  'JAS1':'https://www.bible.com/zh-TW/bible/46/JAS.1.CUV',
  'JAS2':'https://www.bible.com/zh-TW/bible/46/JAS.2.CUV',
  'JAS3':'https://www.bible.com/zh-TW/bible/46/JAS.3.CUV',
  'JAS4':'https://www.bible.com/zh-TW/bible/46/JAS.4.CUV',
  'JAS5':'https://www.bible.com/zh-TW/bible/46/JAS.5.CUV',
  'PE1_1':'https://www.bible.com/zh-TW/bible/46/1PE.1.CUV',
  'PE1_2':'https://www.bible.com/zh-TW/bible/46/1PE.2.CUV',
  'PE1_3':'https://www.bible.com/zh-TW/bible/46/1PE.3.CUV',
  'PE1_4':'https://www.bible.com/zh-TW/bible/46/1PE.4.CUV',
  'PE1_5':'https://www.bible.com/zh-TW/bible/46/1PE.5.CUV',
  'PE2_1':'https://www.bible.com/zh-TW/bible/46/2PE.1.CUV',
  'PE2_2':'https://www.bible.com/zh-TW/bible/46/2PE.2.CUV',
  'PE2_3':'https://www.bible.com/zh-TW/bible/46/2PE.3.CUV',
  'JN1_1':'https://www.bible.com/zh-TW/bible/46/1JN.1.CUV',
  'JN1_2':'https://www.bible.com/zh-TW/bible/46/1JN.2.CUV',
  'JN1_3':'https://www.bible.com/zh-TW/bible/46/1JN.3.CUV',
  'JN1_4':'https://www.bible.com/zh-TW/bible/46/1JN.4.CUV',
  'JN1_5':'https://www.bible.com/zh-TW/bible/46/1JN.5.CUV',
  'JN2_1':'https://www.bible.com/zh-TW/bible/46/2JN.1.CUV',
  'JN3_1':'https://www.bible.com/zh-TW/bible/46/3JN.1.CUV',
  'JUD1':'https://www.bible.com/zh-TW/bible/46/JUD.1.CUV',
  'REV1':'https://www.bible.com/zh-TW/bible/46/REV.1.CUV',
  'REV2':'https://www.bible.com/zh-TW/bible/46/REV.2.CUV',
  'REV3':'https://www.bible.com/zh-TW/bible/46/REV.3.CUV',
  'REV4':'https://www.bible.com/zh-TW/bible/46/REV.4.CUV',
  'REV5':'https://www.bible.com/zh-TW/bible/46/REV.5.CUV',
  'REV6':'https://www.bible.com/zh-TW/bible/46/REV.6.CUV',
  'REV7':'https://www.bible.com/zh-TW/bible/46/REV.7.CUV',
  'REV8':'https://www.bible.com/zh-TW/bible/46/REV.8.CUV',
  'REV9':'https://www.bible.com/zh-TW/bible/46/REV.9.CUV',
  'REV10':'https://www.bible.com/zh-TW/bible/46/REV.10.CUV',
  'REV11':'https://www.bible.com/zh-TW/bible/46/REV.11.CUV',
  'REV12':'https://www.bible.com/zh-TW/bible/46/REV.12.CUV',
  'REV13':'https://www.bible.com/zh-TW/bible/46/REV.13.CUV',
  'REV14':'https://www.bible.com/zh-TW/bible/46/REV.14.CUV',
  'REV15':'https://www.bible.com/zh-TW/bible/46/REV.15.CUV',
  'REV16':'https://www.bible.com/zh-TW/bible/46/REV.16.CUV',
  'REV17':'https://www.bible.com/zh-TW/bible/46/REV.17.CUV',
  'REV18':'https://www.bible.com/zh-TW/bible/46/REV.18.CUV',
  'REV19':'https://www.bible.com/zh-TW/bible/46/REV.19.CUV',
  'REV20':'https://www.bible.com/zh-TW/bible/46/REV.20.CUV',
  'REV21':'https://www.bible.com/zh-TW/bible/46/REV.21.CUV',
  'REV22':'https://www.bible.com/zh-TW/bible/46/REV.22.CUV',
  'GEN1':'https://www.bible.com/zh-TW/bible/46/GEN.1.CUV',
  'GEN2':'https://www.bible.com/zh-TW/bible/46/GEN.2.CUV',
  'GEN3':'https://www.bible.com/zh-TW/bible/46/GEN.3.CUV',
  'GEN4':'https://www.bible.com/zh-TW/bible/46/GEN.4.CUV',
  'GEN5':'https://www.bible.com/zh-TW/bible/46/GEN.5.CUV',
  'GEN6':'https://www.bible.com/zh-TW/bible/46/GEN.6.CUV',
  'GEN7':'https://www.bible.com/zh-TW/bible/46/GEN.7.CUV',
  'GEN8':'https://www.bible.com/zh-TW/bible/46/GEN.8.CUV',
  'GEN9':'https://www.bible.com/zh-TW/bible/46/GEN.9.CUV',
  'GEN10':'https://www.bible.com/zh-TW/bible/46/GEN.10.CUV',
  'GEN11':'https://www.bible.com/zh-TW/bible/46/GEN.11.CUV',
  'GEN12':'https://www.bible.com/zh-TW/bible/46/GEN.12.CUV',
  'GEN13':'https://www.bible.com/zh-TW/bible/46/GEN.13.CUV',
  'GEN14':'https://www.bible.com/zh-TW/bible/46/GEN.14.CUV',
  'GEN15':'https://www.bible.com/zh-TW/bible/46/GEN.15.CUV',
  'GEN16':'https://www.bible.com/zh-TW/bible/46/GEN.16.CUV',
  'GEN17':'https://www.bible.com/zh-TW/bible/46/GEN.17.CUV',
  'GEN18':'https://www.bible.com/zh-TW/bible/46/GEN.18.CUV',
  'GEN19':'https://www.bible.com/zh-TW/bible/46/GEN.19.CUV',
  'GEN20':'https://www.bible.com/zh-TW/bible/46/GEN.20.CUV',
  'GEN21':'https://www.bible.com/zh-TW/bible/46/GEN.21.CUV',
  'GEN22':'https://www.bible.com/zh-TW/bible/46/GEN.22.CUV',
  'GEN23':'https://www.bible.com/zh-TW/bible/46/GEN.23.CUV',
  'GEN24':'https://www.bible.com/zh-TW/bible/46/GEN.24.CUV',
  'GEN25':'https://www.bible.com/zh-TW/bible/46/GEN.25.CUV',
  'GEN26':'https://www.bible.com/zh-TW/bible/46/GEN.26.CUV',
  'GEN27':'https://www.bible.com/zh-TW/bible/46/GEN.27.CUV',
  'GEN28':'https://www.bible.com/zh-TW/bible/46/GEN.28.CUV',
  'GEN29':'https://www.bible.com/zh-TW/bible/46/GEN.29.CUV',
  'GEN30':'https://www.bible.com/zh-TW/bible/46/GEN.30.CUV',
  'GEN31':'https://www.bible.com/zh-TW/bible/46/GEN.31.CUV',
  'GEN32':'https://www.bible.com/zh-TW/bible/46/GEN.32.CUV',
  'GEN33':'https://www.bible.com/zh-TW/bible/46/GEN.33.CUV',
  'GEN34':'https://www.bible.com/zh-TW/bible/46/GEN.34.CUV',
  'GEN35':'https://www.bible.com/zh-TW/bible/46/GEN.35.CUV',
  'GEN36':'https://www.bible.com/zh-TW/bible/46/GEN.36.CUV',
  'GEN37':'https://www.bible.com/zh-TW/bible/46/GEN.37.CUV',
  'GEN38':'https://www.bible.com/zh-TW/bible/46/GEN.38.CUV',
  'GEN39':'https://www.bible.com/zh-TW/bible/46/GEN.39.CUV',
  'GEN40':'https://www.bible.com/zh-TW/bible/46/GEN.40.CUV',
  'GEN41':'https://www.bible.com/zh-TW/bible/46/GEN.41.CUV',
  'GEN42':'https://www.bible.com/zh-TW/bible/46/GEN.42.CUV',
  'GEN43':'https://www.bible.com/zh-TW/bible/46/GEN.43.CUV',
  'GEN44':'https://www.bible.com/zh-TW/bible/46/GEN.44.CUV',
  'GEN45':'https://www.bible.com/zh-TW/bible/46/GEN.45.CUV',
  'GEN46':'https://www.bible.com/zh-TW/bible/46/GEN.46.CUV',
  'GEN47':'https://www.bible.com/zh-TW/bible/46/GEN.47.CUV',
  'GEN48':'https://www.bible.com/zh-TW/bible/46/GEN.48.CUV',
  'GEN49':'https://www.bible.com/zh-TW/bible/46/GEN.49.CUV',
  'GEN50':'https://www.bible.com/zh-TW/bible/46/GEN.50.CUV',
  'EXO1':'https://www.bible.com/zh-TW/bible/46/EXO.1.CUV',
  'EXO2':'https://www.bible.com/zh-TW/bible/46/EXO.2.CUV',
  'EXO3':'https://www.bible.com/zh-TW/bible/46/EXO.3.CUV',
  'EXO4':'https://www.bible.com/zh-TW/bible/46/EXO.4.CUV',
  'EXO5':'https://www.bible.com/zh-TW/bible/46/EXO.5.CUV',
  'EXO6':'https://www.bible.com/zh-TW/bible/46/EXO.6.CUV',
  'EXO7':'https://www.bible.com/zh-TW/bible/46/EXO.7.CUV',
  'EXO8':'https://www.bible.com/zh-TW/bible/46/EXO.8.CUV',
  'EXO9':'https://www.bible.com/zh-TW/bible/46/EXO.9.CUV',
  'EXO10':'https://www.bible.com/zh-TW/bible/46/EXO.10.CUV',
  'EXO11':'https://www.bible.com/zh-TW/bible/46/EXO.11.CUV',
  'EXO12':'https://www.bible.com/zh-TW/bible/46/EXO.12.CUV',
  'EXO13':'https://www.bible.com/zh-TW/bible/46/EXO.13.CUV',
  'EXO14':'https://www.bible.com/zh-TW/bible/46/EXO.14.CUV',
  'EXO15':'https://www.bible.com/zh-TW/bible/46/EXO.15.CUV',
  'EXO16':'https://www.bible.com/zh-TW/bible/46/EXO.16.CUV',
  'EXO17':'https://www.bible.com/zh-TW/bible/46/EXO.17.CUV',
  'EXO18':'https://www.bible.com/zh-TW/bible/46/EXO.18.CUV',
  'EXO19':'https://www.bible.com/zh-TW/bible/46/EXO.19.CUV',
  'EXO20':'https://www.bible.com/zh-TW/bible/46/EXO.20.CUV',
  'EXO21':'https://www.bible.com/zh-TW/bible/46/EXO.21.CUV',
  'EXO22':'https://www.bible.com/zh-TW/bible/46/EXO.22.CUV',
  'EXO23':'https://www.bible.com/zh-TW/bible/46/EXO.23.CUV',
  'EXO24':'https://www.bible.com/zh-TW/bible/46/EXO.24.CUV',
  'EXO25':'https://www.bible.com/zh-TW/bible/46/EXO.25.CUV',
  'EXO26':'https://www.bible.com/zh-TW/bible/46/EXO.26.CUV',
  'EXO27':'https://www.bible.com/zh-TW/bible/46/EXO.27.CUV',
  'EXO28':'https://www.bible.com/zh-TW/bible/46/EXO.28.CUV',
  'EXO29':'https://www.bible.com/zh-TW/bible/46/EXO.29.CUV',
  'EXO30':'https://www.bible.com/zh-TW/bible/46/EXO.30.CUV',
  'EXO31':'https://www.bible.com/zh-TW/bible/46/EXO.31.CUV',
  'EXO32':'https://www.bible.com/zh-TW/bible/46/EXO.32.CUV',
  'EXO33':'https://www.bible.com/zh-TW/bible/46/EXO.33.CUV',
  'EXO34':'https://www.bible.com/zh-TW/bible/46/EXO.34.CUV',
  'EXO35':'https://www.bible.com/zh-TW/bible/46/EXO.35.CUV',
  'EXO36':'https://www.bible.com/zh-TW/bible/46/EXO.36.CUV',
  'EXO37':'https://www.bible.com/zh-TW/bible/46/EXO.37.CUV',
  'EXO38':'https://www.bible.com/zh-TW/bible/46/EXO.38.CUV',
  'EXO39':'https://www.bible.com/zh-TW/bible/46/EXO.39.CUV',
  'EXO40':'https://www.bible.com/zh-TW/bible/46/EXO.40.CUV',
  'LEV1':'https://www.bible.com/zh-TW/bible/46/LEV.1.CUV',
  'LEV2':'https://www.bible.com/zh-TW/bible/46/LEV.2.CUV',
  'LEV3':'https://www.bible.com/zh-TW/bible/46/LEV.3.CUV',
  'LEV4':'https://www.bible.com/zh-TW/bible/46/LEV.4.CUV',
  'LEV5':'https://www.bible.com/zh-TW/bible/46/LEV.5.CUV',
  'LEV6':'https://www.bible.com/zh-TW/bible/46/LEV.6.CUV',
  'LEV7':'https://www.bible.com/zh-TW/bible/46/LEV.7.CUV',
  'LEV8':'https://www.bible.com/zh-TW/bible/46/LEV.8.CUV',
  'LEV9':'https://www.bible.com/zh-TW/bible/46/LEV.9.CUV',
  'LEV10':'https://www.bible.com/zh-TW/bible/46/LEV.10.CUV',
  'LEV11':'https://www.bible.com/zh-TW/bible/46/LEV.11.CUV',
  'LEV12':'https://www.bible.com/zh-TW/bible/46/LEV.12.CUV',
  'LEV13':'https://www.bible.com/zh-TW/bible/46/LEV.13.CUV',
  'LEV14':'https://www.bible.com/zh-TW/bible/46/LEV.14.CUV',
  'LEV15':'https://www.bible.com/zh-TW/bible/46/LEV.15.CUV',
  'LEV16':'https://www.bible.com/zh-TW/bible/46/LEV.16.CUV',
  'LEV17':'https://www.bible.com/zh-TW/bible/46/LEV.17.CUV',
  'LEV18':'https://www.bible.com/zh-TW/bible/46/LEV.18.CUV',
  'LEV19':'https://www.bible.com/zh-TW/bible/46/LEV.19.CUV',
  'LEV20':'https://www.bible.com/zh-TW/bible/46/LEV.20.CUV',
  'LEV21':'https://www.bible.com/zh-TW/bible/46/LEV.21.CUV',
  'LEV22':'https://www.bible.com/zh-TW/bible/46/LEV.22.CUV',
  'LEV23':'https://www.bible.com/zh-TW/bible/46/LEV.23.CUV',
  'LEV24':'https://www.bible.com/zh-TW/bible/46/LEV.24.CUV',
  'LEV25':'https://www.bible.com/zh-TW/bible/46/LEV.25.CUV',
  'LEV26':'https://www.bible.com/zh-TW/bible/46/LEV.26.CUV',
  'LEV27':'https://www.bible.com/zh-TW/bible/46/LEV.27.CUV',
  'NUM1':'https://www.bible.com/zh-TW/bible/46/NUM.1.CUV',
  'NUM2':'https://www.bible.com/zh-TW/bible/46/NUM.2.CUV',
  'NUM3':'https://www.bible.com/zh-TW/bible/46/NUM.3.CUV',
  'NUM4':'https://www.bible.com/zh-TW/bible/46/NUM.4.CUV',
  'NUM5':'https://www.bible.com/zh-TW/bible/46/NUM.5.CUV',
  'NUM6':'https://www.bible.com/zh-TW/bible/46/NUM.6.CUV',
  'NUM7':'https://www.bible.com/zh-TW/bible/46/NUM.7.CUV',
  'NUM8':'https://www.bible.com/zh-TW/bible/46/NUM.8.CUV',
  'NUM9':'https://www.bible.com/zh-TW/bible/46/NUM.9.CUV',
  'NUM10':'https://www.bible.com/zh-TW/bible/46/NUM.10.CUV',
  'NUM11':'https://www.bible.com/zh-TW/bible/46/NUM.11.CUV',
  'NUM12':'https://www.bible.com/zh-TW/bible/46/NUM.12.CUV',
  'NUM13':'https://www.bible.com/zh-TW/bible/46/NUM.13.CUV',
  'NUM14':'https://www.bible.com/zh-TW/bible/46/NUM.14.CUV',
  'NUM15':'https://www.bible.com/zh-TW/bible/46/NUM.15.CUV',
  'NUM16':'https://www.bible.com/zh-TW/bible/46/NUM.16.CUV',
  'NUM17':'https://www.bible.com/zh-TW/bible/46/NUM.17.CUV',
  'NUM18':'https://www.bible.com/zh-TW/bible/46/NUM.18.CUV',
  'NUM19':'https://www.bible.com/zh-TW/bible/46/NUM.19.CUV',
  'NUM20':'https://www.bible.com/zh-TW/bible/46/NUM.20.CUV',
  'NUM21':'https://www.bible.com/zh-TW/bible/46/NUM.21.CUV',
  'NUM22':'https://www.bible.com/zh-TW/bible/46/NUM.22.CUV',
  'NUM23':'https://www.bible.com/zh-TW/bible/46/NUM.23.CUV',
  'NUM24':'https://www.bible.com/zh-TW/bible/46/NUM.24.CUV',
  'NUM25':'https://www.bible.com/zh-TW/bible/46/NUM.25.CUV',
  'NUM26':'https://www.bible.com/zh-TW/bible/46/NUM.26.CUV',
  'NUM27':'https://www.bible.com/zh-TW/bible/46/NUM.27.CUV',
  'NUM28':'https://www.bible.com/zh-TW/bible/46/NUM.28.CUV',
  'NUM29':'https://www.bible.com/zh-TW/bible/46/NUM.29.CUV',
  'NUM30':'https://www.bible.com/zh-TW/bible/46/NUM.30.CUV',
  'NUM31':'https://www.bible.com/zh-TW/bible/46/NUM.31.CUV',
  'NUM32':'https://www.bible.com/zh-TW/bible/46/NUM.32.CUV',
  'NUM33':'https://www.bible.com/zh-TW/bible/46/NUM.33.CUV',
  'NUM34':'https://www.bible.com/zh-TW/bible/46/NUM.34.CUV',
  'NUM35':'https://www.bible.com/zh-TW/bible/46/NUM.35.CUV',
  'NUM36':'https://www.bible.com/zh-TW/bible/46/NUM.36.CUV',
  // 申命記（2026-12-22 起，第一批 DEU1-8、第二批 DEU9-14、第三批 DEU15-21、第四批 DEU22-34）
  'DEU1':'https://www.bible.com/zh-TW/bible/46/DEU.1.CUV',
  'DEU2':'https://www.bible.com/zh-TW/bible/46/DEU.2.CUV',
  'DEU3':'https://www.bible.com/zh-TW/bible/46/DEU.3.CUV',
  'DEU4':'https://www.bible.com/zh-TW/bible/46/DEU.4.CUV',
  'DEU5':'https://www.bible.com/zh-TW/bible/46/DEU.5.CUV',
  'DEU6':'https://www.bible.com/zh-TW/bible/46/DEU.6.CUV',
  'DEU7':'https://www.bible.com/zh-TW/bible/46/DEU.7.CUV',
  'DEU8':'https://www.bible.com/zh-TW/bible/46/DEU.8.CUV',
  'DEU9':'https://www.bible.com/zh-TW/bible/46/DEU.9.CUV',
  'DEU10':'https://www.bible.com/zh-TW/bible/46/DEU.10.CUV',
  'DEU11':'https://www.bible.com/zh-TW/bible/46/DEU.11.CUV',
  'DEU12':'https://www.bible.com/zh-TW/bible/46/DEU.12.CUV',
  'DEU13':'https://www.bible.com/zh-TW/bible/46/DEU.13.CUV',
  'DEU14':'https://www.bible.com/zh-TW/bible/46/DEU.14.CUV',
  'DEU15':'https://www.bible.com/zh-TW/bible/46/DEU.15.CUV',
  'DEU16':'https://www.bible.com/zh-TW/bible/46/DEU.16.CUV',
  'DEU17':'https://www.bible.com/zh-TW/bible/46/DEU.17.CUV',
  'DEU18':'https://www.bible.com/zh-TW/bible/46/DEU.18.CUV',
  'DEU19':'https://www.bible.com/zh-TW/bible/46/DEU.19.CUV',
  'DEU20':'https://www.bible.com/zh-TW/bible/46/DEU.20.CUV',
  'DEU21':'https://www.bible.com/zh-TW/bible/46/DEU.21.CUV',
  'DEU22':'https://www.bible.com/zh-TW/bible/46/DEU.22.CUV',
  'DEU23':'https://www.bible.com/zh-TW/bible/46/DEU.23.CUV',
  'DEU24':'https://www.bible.com/zh-TW/bible/46/DEU.24.CUV',
  'DEU25':'https://www.bible.com/zh-TW/bible/46/DEU.25.CUV',
  'DEU26':'https://www.bible.com/zh-TW/bible/46/DEU.26.CUV',
  'DEU27':'https://www.bible.com/zh-TW/bible/46/DEU.27.CUV',
  'DEU28':'https://www.bible.com/zh-TW/bible/46/DEU.28.CUV',
  'DEU29':'https://www.bible.com/zh-TW/bible/46/DEU.29.CUV',
  'DEU30':'https://www.bible.com/zh-TW/bible/46/DEU.30.CUV',
  'DEU31':'https://www.bible.com/zh-TW/bible/46/DEU.31.CUV',
  'DEU32':'https://www.bible.com/zh-TW/bible/46/DEU.32.CUV',
  'DEU33':'https://www.bible.com/zh-TW/bible/46/DEU.33.CUV',
  'DEU34':'https://www.bible.com/zh-TW/bible/46/DEU.34.CUV'
};

// ══ A1 地基：書卷導讀 + 角色圖鑑 schema（dev only，值待 Phase 1 內容窗填）═══
// 結構與 SCHEDULE / BIBLE_LINKS 並列，置於 CHAPTERS 之前；不參與既有遊戲邏輯。
const BOOK_INTRO = {
  // 欄位：summary（這卷在講什麼）／structure（怎麼分段，陣列）／tips（讀的時候會卡的地方，陣列）／
  //       author／time／place／theme／audience。時間地點經文沒說就寫「經文沒有明確記載…」（James 2026-08-29）。
  // 選填 cover：書卷封面（圖片路徑如 'img/a1/gen-cover.jpg'，或一個 emoji）；「有圖才顯示」，沒值不輸出封面區塊。
  // 新約 23 卷：2026-08-29 子代理生成＋content-editor 主編審（CUNP1 逐句核）＋CC 終審；創世記 2026-08-23／29。
  ACT: {
    summary: '使徒行傳接續路加福音，記載耶穌升天後，門徒怎麼在聖靈的能力中把福音傳出去——先是耶路撒冷的猶太人，然後撒瑪利亞人，最後外邦人；故事的主角從彼得換成保羅，最後保羅帶着福音一路傳到羅馬。',
    structure: [
      '1-7 章｜耶路撒冷的教會：五旬節聖靈降臨、彼得的講道、司提反殉道',
      '8-12 章｜福音越過邊界：撒瑪利亞人信主、掃羅悔改、彼得帶外邦人哥尼流信主',
      '13-20 章｜保羅的宣教旅程：從安提阿出發，走遍小亞細亞和希臘',
      '21-28 章｜保羅被捕到羅馬：耶路撒冷被捕、上訴凱撒、在羅馬傳福音兩年',
    ],
    tips: [
      '遊戲從第10章開始（哥尼流信主），前面9章的背景（五旬節、司提反殉道、掃羅悔改）沒有收在遊戲裡，讀的時候可以直接接上「福音已經傳向外邦人」這個轉折點。',
      '保羅的宣教旅程地名很多（腓立比、帖撒羅尼迦、以弗所……），不用先記地圖位置，跟着故事讀，地名只是路線的標記。',
      '21章之後保羅一路被審訊（在耶路撒冷、該撒利亞、最後上訴凱撒），法庭場景重複出現，可以留意他每次講的內容其實都在調整對象。',
    ],
    author: '經文未署名（傳統歸路加）',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點',
    theme: '福音從耶路撒冷傳到地極（1:8）',
    audience: '提阿非羅（1:1 稱呼的收信人）',
  },
  ROM: {
    summary: '羅馬書是保羅寫給一個他從未去過的教會，有系統地整理福音的核心——不論猶太人或外邦人，全都在罪底下，也全都能因信基督被神稱為義；後半段講因信稱義的人，接下來要怎麼活出來。',
    structure: [
      '1-3 章｜全人類都在罪底下：外邦人和猶太人都逃不過神的審判',
      '4-5 章｜因信稱義：亞伯拉罕因信被算為義，藉耶穌基督與神和好',
      '6-8 章｜脫離罪與律法：向罪看自己是死的，靠聖靈而活，萬事互相效力',
      '9-11 章｜以色列的位置：神給以色列的應許還算不算數',
      '12-16 章｜活出信仰：獻上身體當活祭，彼此相愛，最後的問安與祝福',
    ],
    tips: [
      '1-3章把所有人都放在同一個天平上，記得保羅是要先打平地基——不分猶太人外邦人，同一條起跑線，後面才講恩典怎麼進來。',
      '9-11章講以色列的揀選，牽涉舊約背景，不用每個細節都懂，抓住保羅的結論——神給以色列的應許沒有落空。',
      '16章一長串問安名單容易被跳過，其實可以留意保羅怎麼具體記念每一個人的付出，包括冒過生命危險的百基拉和亞居拉。',
    ],
    author: '保羅',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點',
    theme: '因信稱義——不論猶太人外邦人，都本乎信，以致得救',
    audience: '羅馬教會的聖徒（1:7）',
  },
  COR1: {
    summary: '哥林多前書是保羅寫給一個問題很多的教會——分黨結派、彼此告狀、道德混亂、聚會失序。保羅一項項回應，最後提醒他們：這一切的解方不是規矩，是愛；而復活的盼望，是這一切的根基。',
    structure: [
      '1-4 章｜分黨的問題：教會分門結派，保羅呼籲合一，傳講十字架的智慧',
      '5-7 章｜生活與婚姻的秩序：處理淫亂、彼此告狀、婚姻裡的具體問題',
      '8-10 章｜祭偶像之物與自由的界線：不讓自己的自由絆倒弱小的弟兄',
      '11-14 章｜聚會的秩序與恩賜：聖餐、恩賜、愛的真諦、方言與先知講道',
      '15-16 章｜復活的盼望：基督已經復活，以及收捐的安排',
    ],
    tips: [
      '5-7章談到婚姻、告狀等具體狀況，保羅其實是在回答哥林多教會來信提出的問題，讀的時候記得這是「回信」的語氣，不是通則宣告。',
      '8-10章「祭偶像之物」對現代讀者很陌生，抓住保羅的原則就好——重點不是這件事本身，是會不會絆倒身邊的人。',
      '13章「愛的真諦」常被單獨拿出來當金句，讀的時候記得它原本夾在「恩賜怎麼用」這場爭論裡，愛是保羅給的解法，不是額外的裝飾。',
    ],
    author: '保羅',
    time: '經文沒有明確記載成書時間',
    place: '以弗所（16:8 保羅提到自己仍住在以弗所，直等到五旬節）',
    theme: '用愛心處理教會裡的分爭與亂象',
    audience: '哥林多教會的聖徒（1:2）',
  },
  COR2: {
    summary: '哥林多後書是保羅最個人的一封信。他剛經歷一場跟哥林多教會的衝突與和解，寫下自己在患難中怎麼被神安慰，也為自己的使徒身分辯護，對抗那些看輕他、只看重口才的假使徒。',
    structure: [
      '1-2 章｜開場與坦白：保羅解釋為什麼沒有照原定計畫去哥林多',
      '3-7 章｜安慰與和好：患難中的安慰，提多帶回好消息，依着神的意思憂愁',
      '8-9 章｜捐項的事：呼籲哥林多教會為耶路撒冷的聖徒慷慨奉獻',
      '10-13 章｜為使徒身分辯護：對抗假使徒，反而誇口自己的軟弱',
    ],
    tips: [
      '前面幾章保羅一直在解釋自己的行程改變和心裡的掙扎，讀起來像私人書信，記得這是修復關係中間的坦白，不是官方教義宣告。',
      '10-13章保羅開始「誇口」，語氣很不尋常，這是他刻意模仿對手的口氣來反擊，不是他真的驕傲。',
      '8-9章講奉獻，具體又務實，可以留意保羅把「甘心樂意」放在「給多少」前面。',
    ],
    author: '保羅',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點（7:5 提到到了馬其頓）',
    theme: '患難中的安慰，與和好的職分',
    audience: '哥林多教會，並亞該亞遍處的聖徒（1:1）',
  },
  GAL: {
    summary: '加拉太書是保羅寫得最激烈的一封信。有人告訴加拉太的信徒，光信耶穌還不夠，還要守律法的規條才算數。保羅整個被點燃——他要說清楚，人被神稱為義是因着信，不是靠遵行律法。',
    structure: [
      '1-2 章｜保羅為福音辯護：他的使徒身分和所傳的福音都不是從人來的',
      '3-4 章｜因信稱義的道理：律法的功用，亞伯拉罕因信被算為義',
      '5-6 章｜活出自由：靠着聖靈而活，結出聖靈的果子，彼此擔當',
    ],
    tips: [
      '1-2章保羅花很多篇幅講自己的經歷（蒙召、跟彼得起衝突），這不是離題，是在證明他傳的福音有分量，不是道聽塗說。',
      '3-4章談律法、應許、亞伯拉罕，牽涉舊約背景，抓住一句話就夠：律法是看守的，不是救人的。',
      '5:1「基督釋放了我們，叫我們得以自由」是全卷的轉折句，前面在辯論教義，讀到這裡之後留意話題怎麼轉成怎麼活出這個自由。',
    ],
    author: '保羅',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點',
    theme: '因信稱義，不是靠遵行律法',
    audience: '加拉太的眾教會（1:2）',
  },
  EPH: {
    summary: '以弗所書是保羅在監禁中寫的信。前半段講神在基督裡預備的大計畫——本來隔着牆的外邦人和猶太人，如今在基督裡合而為一；後半段講這群合一的人接下來該怎麼活，包括家裡和屬靈爭戰中。',
    structure: [
      '1-2 章｜神的計畫與救恩：本已死在過犯罪惡中，因恩典得救，外邦人與猶太人合而為一',
      '3 章｜奧秘與禱告：外邦人同為後嗣的奧秘，保羅為讀者屈膝禱告',
      '4-5 章｜活出合一與光明：脫去舊人穿上新人，行事為光明的子女',
      '6 章｜屬靈的爭戰與家庭秩序：穿戴全副軍裝抵擋仇敵，兒女、父母、僕人、主人的關係',
    ],
    tips: [
      '1章一開頭是一長串連在一起的讚美句子（原文其實是一句到底），可以先抓住重點：神在創立世界以前就揀選了你們，其餘子句都在補充這件事。',
      '3章保羅講到一半突然插入一大段關於奧秘的解釋，中斷了他本來要做的禱告，讀到「因此」不用意外，那是他繞回原本主題的信號。',
      '6章的「全副軍裝」是具體畫面（腰帶、盾牌、頭盔），先看清楚保羅列的每一件裝備對應什麼特質，不用急着套到某個特定情境上。',
    ],
    author: '保羅',
    time: '保羅被囚期間（3:1、4:1、6:20 自稱「被囚的」／「帶鎖鍊的使者」）',
    place: '經文沒有明確記載寫作地點',
    theme: '教會在基督裡合一，活出蒙召的新生命',
    audience: '以弗所的聖徒（1:1）',
  },
  PHP: {
    summary: '保羅在監獄裡寫給腓立比教會的信，語氣卻反覆出現「喜樂」。他謝謝這間教會的饋贈與同工，也提醒他們效法基督謙卑捨己的榜樣，在患難、甚至意見不合中仍要同心，靠主凡事喜樂。',
    structure: [
      '1 章｜報平安：保羅在監裡仍為腓立比教會感恩，也期盼與他們同心',
      '2 章｜以基督的心為心：基督虛己謙卑升為至高的榜樣，也提到提摩太與以巴弗提',
      '3 章｜認識基督為至寶：保羅看自己過去的資歷為糞土，只求認識基督',
      '4 章｜靠主喜樂：不要掛慮，凡事禱告，並感謝腓立比教會的饋贈',
    ],
    tips: [
      '2:6-11 常被當作詩歌讀，句子密集，讀慢一點，先抓「虛己→順服→升為至高」的順序，細節自然會跟上。',
      '3:2-6 保羅列出自己猶太人身分與律法上的資歷，感覺像離題，其實是為了下一句「看作糞土」鋪陳對比，讀完整段再回頭看意思就通了。',
      '全卷是保羅在監裡寫的，語氣卻反覆出現「喜樂」二字，讀的時候留意這個反差，是理解全卷的一把鑰匙。',
    ],
    author: '保羅（1:1，與提摩太聯名）',
    time: '保羅坐監期間（1:7、1:13 提到捆鎖）',
    place: '經文沒有明確記載寫作地點（1:13 提到「御營全軍」、4:22 提到「凱撒家裡的人」）',
    theme: '在患難中仍要喜樂，因為基督是我的生命',
    audience: '腓立比教會（保羅在歐洲建立的第一個教會，1:1）',
  },
  COL: {
    summary: '保羅寫給一間他從未親自到訪過的教會，提醒他們基督是首要的——在萬有之上、在教會之首。當時有錯誤的教訓混進教會，保羅回應的方式不是逐條反駁，而是把基督的地位講清楚，再教導他們該怎麼活。',
    structure: [
      '1 章｜基督是誰：基督是神本體的像，在萬有之先，是教會的頭',
      '2 章｜警戒錯誤的教訓：不要被理學和虛空的妄言、規條擄去',
      '3 章｜穿上新人：治死地上的肢體，穿上憐憫、恩慈、謙卑',
      '4 章｜代禱與問安：儆醒禱告，並提到推基古、阿尼西謀等同工',
    ],
    tips: [
      '1:15-20 講基督地位的一段句子很長、概念密集，讀的時候可以先抓「首生的」「首先的」「首」這幾個字，其餘細節讀完全段自然會串起來。',
      '2:16-23 出現一些當時的規條用語（節期、飲食、苦待己身），不用逐一考證是什麼，抓住保羅要說的重點——這些都不能真的攔阻情慾——就夠了。',
      '4:9 提到阿尼西謀，若讀過腓利門書會認出這個名字，兩卷可以對照着讀。',
    ],
    author: '保羅（1:1，與提摩太聯名）',
    time: '保羅坐監期間（4:3、4:10、4:18 提到捆鎖）',
    place: '經文沒有明確記載寫作地點',
    theme: '基督是首要的，在萬有之上、在教會之首',
    audience: '歌羅西教會（保羅未曾親自到訪過的教會，2:1）',
  },
  TH1: {
    summary: '保羅寫給帖撒羅尼迦教會的信，大半篇幅在回顧他們一起走過的日子——保羅像母親乳養孩子一樣服事他們，又差提摩太回去堅固他們的信心。信的後半提醒他們過聖潔的生活，並儆醒等候主的再來。',
    structure: [
      '1 章｜為教會感恩：稱讚他們的信心、愛心與盼望在各處傳開',
      '2 章｜保羅的牧者心腸：回顧在他們中間的服事，像母親乳養孩子',
      '3 章｜提摩太回報的消息：聽見他們仍站立得穩，保羅大得安慰',
      '4 章｜聖潔的生活與主的再來：分別為聖、彼此相愛，也不要為睡了的人憂傷',
      '5 章｜儆醒等候：主的日子如夜間的賊，要儆醒謹守，凡事謝恩',
    ],
    tips: [
      '4:13-18 講到主再來與已故信徒復活的細節很具體，讀的時候記得保羅寫這段的目的是「安慰」（4:18節），不是拿來排時間表。',
      '2章保羅用很多篇幅為自己辯白傳道的動機，讀起來像自我介紹信，先知道當時有人質疑他的動機這個背景，讀起來會順很多。',
    ],
    author: '保羅（1:1，與西拉、提摩太聯名）',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點',
    theme: '儆醒等候主再來，過聖潔、彼此相愛的生活',
    audience: '帖撒羅尼迦教會（保羅稱讚他們的信心在各處傳開，1:8）',
  },
  TH2: {
    summary: '保羅寫給帖撒羅尼迦教會的第二封信，主要是為了糾正一個誤傳——有人說「主的日子現在就到了」，讓教會驚慌不安。保羅提醒他們先要有一些事發生，也吩咐當中不作工、只等着的人要安靜做工。',
    structure: [
      '1 章｜在患難中站立：神必使受逼迫的人得安息，使抵擋的人受報應',
      '2 章｜主的日子還沒到：糾正「主的日子現在就到」的誤傳',
      '3 章｜好好做工：吩咐不按規矩、又不作工的人要安靜做工吃自己的飯',
    ],
    tips: [
      '2:1-12 講「大罪人」「攔阻的」等描述具體卻沒有指名，讀的時候不必猜是誰，保羅寫這段的目的是要帖撒羅尼迦人不要因謠言驚慌，抓住這個目的就夠了。',
      '3:6-13 講不作工的人，聽起來像在講經濟問題，其實跟前面「等主再來」的心態有關——有人因為以為主快來了就不工作，保羅在糾正這種心態。',
    ],
    author: '保羅（1:1，與西拉、提摩太聯名）',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點',
    theme: '在逼迫中站穩，不要因誤傳的「主的日子已經到了」而驚慌',
    audience: '帖撒羅尼迦教會',
  },
  TIM1: {
    summary: '保羅寫給提摩太的教牧書信，教導他如何在以弗所教會裡建立秩序——從監督執事的資格、聚會的次序，到面對假教師、看顧不同年紀身分的人。保羅也提醒提摩太要儆醒自己的言行與信心，在眾人面前作榜樣。',
    structure: [
      '1 章｜持守真道：警戒不要傳異教，保羅見證自己蒙恩的經歷',
      '2-3 章｜禱告與教會職分：為眾人禱告，並列出監督、執事該有的資格',
      '4-5 章｜作真道的好執事：操練敬虔，並教導如何對待老幼、寡婦、長老',
      '6 章｜知足的敬虔與交託：貪財是萬惡之根，囑咐提摩太持守所交託的',
    ],
    tips: [
      '3章列出監督、執事的資格，讀起來像條文清單，其實重點不是逐條打勾，而是這個人整體是不是一個站得穩的人，讀完整段抓大方向就好。',
      '2:8-15 男女角色的段落常引起討論，讀的時候先照經文原意讀完整段，不用急着下結論或套用到今天所有情境。',
      '6:6-10「貪財是萬惡之根」這句常被單獨引用，讀完整段會看到保羅講的是「知足」跟「貪心」的對比，不是說錢財本身是惡的。',
    ],
    author: '保羅',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點（1:3 提到保羅往馬其頓去時，留提摩太在以弗所）',
    theme: '教會秩序與真道的持守',
    audience: '提摩太（以弗所教會的年輕牧者）',
  },
  TIM2: {
    summary: '保羅在監禁中寫給提摩太的信，語氣像交代遺言。他一連用精兵、農夫、器皿等比喻勉勵提摩太在艱難中忠心，提醒他聖經都是神所默示的，最後回顧自己已經打完了那美好的仗。',
    structure: [
      '1 章｜不要以為主的見證為恥：提醒提摩太挑旺神所給的恩賜，靠聖靈保守所交託的',
      '2 章｜作精兵、農夫、器皿：用比喻勉勵提摩太在艱難中忠心',
      '3 章｜末世的危險與聖經的功用：末後的日子有危險，聖經都是神所默示的，於教訓、督責、使人歸正都有益處',
      '4 章｜打完了美好的仗：保羅囑咐提摩太傳道，並交代自己人生將盡',
    ],
    tips: [
      '4:6-8 保羅講自己「離世的時候到了」，語氣像交代遺言，讀的時候可以留意這是全卷情感最重的一段，前面幾章的叮嚀都是為了這裡鋪墊。',
      '2章一連串的比喻（精兵、比武、農夫、器皿），每個比喻只對應一個重點，不用把每個細節都套進屬靈意義，抓住每段最後一句的結論就好。',
    ],
    author: '保羅（1:1，1:2 稱提摩太為「親愛的兒子」）',
    time: '保羅被囚期間（1:8、1:16、2:9 提到捆鎖；4:6「我現在被澆奠，我離世的時候到了」）',
    place: '經文沒有明確記載寫作地點',
    theme: '在艱難的日子持守所信的，打那美好的仗',
    audience: '提摩太',
  },
  TIT: {
    summary: '保羅寫給留在克里特整頓教會的提多，教他怎麼設立長老、面對當地的假教師，並教導不同年紀身分的人該有的生活。信的後段提醒他們得救不是因自己的行為，乃是照神的憐憫，行善是回應，不是條件。',
    structure: [
      '1 章｜設立長老：列出長老的資格，並提醒要堵住虛談和誘惑人之人的口',
      '2 章｜按着純正的道理教導：教導不同年紀身分的人該有的生活',
      '3 章｜行善的生活：順服掌權者、與人和睦，靠神的憐憫得救，不是因自己的行為',
    ],
    tips: [
      '1:12 引的是克里特本地一位先知的話，1:13 接着說「這個見證是真的」；把 1:13 下半句一起讀完（責備的目的是「使他們在真道上純全無疵」），整段的方向就清楚了。',
      '3:4-7 集中講「不是因我們自己所行的義，乃是照他的憐憫」，如果只讀2章教導行善的部分容易誤會是靠行為得救，讀到3章這段會把順序講清楚。',
    ],
    author: '保羅（1:1，1:4 稱提多為「照着我們共信之道作我真兒子的」）',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點（1:5 提到保羅留提多在克里特）',
    theme: '教會治理與行善的生活見證',
    audience: '提多（在克里特的教會同工，1:5）',
  },
  PHM: {
    summary: '保羅寫給腓利門的一封私人信件，為逃跑後信主的奴隸阿尼西謀代求。保羅求腓利門接納他回去，不再是奴僕，而是在主裡的弟兄。全卷只有一章，是保羅書信中最短、也最個人的一封。',
    structure: [
      '1-7 節｜感謝與稱讚：保羅稱讚腓利門的愛心，因他使聖徒的心從他得着暢快',
      '8-16 節｜為阿尼西謀代求：保羅為在監裡所生的兒子阿尼西謀代求，求腓利門接納他，不再是奴僕，乃是親愛的兄弟',
      '17-25 節｜我願自己承擔：保羅願意承擔阿尼西謀虧欠的，並問安',
    ],
    tips: [
      '全卷只有一章、25節，是保羅書信裡最短的一封，建議一次讀完，不用分段。',
      '這是一封寫給個人的私信，語氣比其他書信更親密、更委婉，保羅沒有直接下命令，而是用懇求的方式，這個語氣本身就是內容的一部分。',
    ],
    author: '保羅（1:1，1:9 稱自己「像我這有年紀的保羅，現在又是為基督耶穌被囚的」）',
    time: '保羅坐監期間（1:1、1:9、1:23 提到捆鎖）',
    place: '經文沒有明確記載寫作地點',
    theme: '在基督裡，一個逃奴與主人成為弟兄',
    audience: '腓利門（1:1，保羅稱他為親愛的同工）',
  },
  HEB: {
    summary: '耶穌比一切都大：比天使大、比摩西大、是照麥基洗德等次來的大祭司，用一次獻祭永遠除去了罪。全卷穿插幾段嚴厲的警告，勸讀者不要放棄信心，繼續往前奔跑。',
    structure: [
      '1-2 章｜耶穌比天使更大：神的兒子親自來到世上',
      '3-6 章｜耶穌比摩西更大：進入安息的邀請，與不可放棄的警戒',
      '7-10 章｜耶穌是照麥基洗德等次來的大祭司，一次獻上、永遠有效',
      '11 章｜信心偉人榜：憑信不憑眼見',
      '12-13 章｜奔跑當跑的路：管教、聖潔、彼此相顧',
    ],
    tips: [
      '來 7 章的麥基洗德：只在創 14 短短出現過的神秘人物，不用先弄懂他的歷史身分，抓住經文用他說明「耶穌的祭司職分無始無終、比亞倫等次更大」這個重點就好。',
      '大量出現舊約祭祀用詞（獻祭、帳幕、至聖所）：不熟這些禮儀沒關係，經文本身會接着解釋每個物件對應耶穌做成的事，跟着文意往下讀就懂。',
      '幾段語氣嚴厲的警告（6:4-6、10:26-31、12 章管教）：導讀會忠實呈現，情境題會轉到「耶穌一次獻上、永遠有效」的確據面，不用自己對號入座；卡住的地方可以先讀過去，整章讀完再回頭看導讀通常就通了。',
    ],
    author: '經文未署名',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點',
    theme: '耶穌比舊約一切都大——更大的祭司、更好的祭、更美的應許',
    audience: '經文沒有明確記載收信對象（內容顯示收信人熟悉舊約祭祀制度，並反覆被勸不可丟棄勇敢的心，10:35-39）',
  },
  JAS: {
    summary: '雅各寫給散居各地的猶太信徒，講信心要活出來的樣子——面對試煉怎麼站穩、光聽道不夠還要行道、沒有行為的信心是死的、怎麼管住舌頭、怎麼在紛爭中親近神，是一卷很生活化、很直接的勸勉信。',
    structure: [
      '1 章｜試煉中的智慧：忍耐、祈求、聽道也要行道',
      '2 章｜信心與行為：不可偏待人，沒有行為的信心是死的',
      '3 章｜舌頭的力量：管住舌頭，從上頭來的智慧',
      '4 章｜紛爭的根源：驕傲與世俗的友誼，當親近神',
      '5 章｜忍耐等候主來：財主的警告、病人的禱告、彼此代求',
    ],
    tips: [
      '2 章「信心與行為」容易讓人覺得跟保羅「因信稱義」的說法互相矛盾——雅各講的是真信心會有行為長出來，讀的時候留意雅各當時是在回應什麼樣的人。',
      '5:14-16 抹油禱告醫病：常被問「今天要不要真的抹油」，讀的時候先看整段在講什麼（彼此代求、認罪），不用卡在字面動作上。',
      '全卷語氣直接、一句接一句的短勸勉，不用找隱藏的複雜結構，照着文字順序讀下去就好。',
    ],
    author: '雅各（1:1 自述，作神和主耶穌基督僕人的；傳統認為是耶路撒冷教會的雅各）',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點',
    theme: '真信心會活出來——在言語、忍耐、行為與智慧上都看得見',
    audience: '散住十二個支派之人（1:1 明說，猶太背景的信徒）',
  },
  PE1: {
    summary: '彼得寫給分散在各省、正經歷苦難的信徒，鼓勵他們雖然受苦，仍然因基督復活有活潑的盼望；教導他們在苦難中怎麼相待、怎麼受苦，效法基督的腳蹤行，好行為成為在外邦人中的見證。',
    structure: [
      '1 章｜活潑的盼望：因基督復活重生，過聖潔的生活',
      '2 章｜活石與君尊的祭司：好行為見證在外邦人中',
      '3 章｜彼此相待之道與為義受苦：效法基督的忍耐',
      '4 章｜苦難中儆醒相愛：作好管家，照神的心意受苦',
      '5 章｜牧養群羊：長老的榜樣，儆醒抵擋魔鬼',
    ],
    tips: [
      '3:18-20 提到基督「傳道給那些在監獄裡的靈聽」，是全卷歷來解釋最分歧的一段，讀的時候不用急着弄懂細節，前後文的重點都在基督受苦後得勝。',
      '反覆出現「受苦」「火煉」的字眼，是因為收信的人正經歷實際患難，不是比喻；留意每次提到受苦後面接的都是盼望或榜樣，不是單純的警告。',
      '3 章彼此相待的教導帶着當時的社會處境寫成，讀的時候留意經文的核心（不用暴力、彼此尊重），不用逐字套用到今天的生活細節。',
    ],
    author: '彼得（1:1 自述，作耶穌基督使徒的彼得）',
    time: '經文沒有明確記載成書時間',
    place: '巴比倫（5:13 明說；傳統認為是羅馬的代稱）',
    theme: '在受苦中持守活潑的盼望，效法基督的腳蹤行',
    audience: '分散在本都、加拉太、加帕多家、亞細亞、庇推尼寄居的（1:1 明說，正經歷患難的信徒）',
  },
  PE2: {
    summary: '彼得晚年寫的信，提醒信徒要在信心上加上德行、知識、節制，一路成長；花很大篇幅警戒教會裡出現的假師傅；最後講到主的日子看似遲延，其實是神寬容，不願一人沉淪，盼望的終點是新天新地。',
    structure: [
      '1 章｜堅固所蒙的恩召：從德行到愛心逐步俱備，紀念使徒所傳的道',
      '2 章｜警戒假師傅：他們的樣式與結局，神知道搭救敬虔的人',
      '3 章｜主的日子必要來到：不是耽延，是寬容，切慕新天新地',
    ],
    tips: [
      '1:20-21「豫言不是出於人意」講的是聖經默示的來源，不是要讀者自己去解讀每個豫言的細節。',
      '2 章大篇幅描寫假師傅的樣式，重點在幫助讀者認得出來。',
      '3 章「主看一日如千年」常被拿來推算日子——經文自己已經點出重點不在算，而在神的寬容（不願一人沉淪）。',
    ],
    author: '西門彼得（1:1 自述，作耶穌基督僕人和使徒的西門彼得）',
    time: '彼得晚年、臨終前（1:14 明說，知道自己離世的時候快到了）',
    place: '經文沒有明確記載寫作地點',
    theme: '儆醒防備假師傅，仰望主的應許必要成就',
    audience: '與使徒同得一樣寶貴信心的人（1:1 明說，未指名地區）',
  },
  JN1: {
    summary: '教會裡出現有人不承認耶穌基督是成了肉身來的。約翰寫這封信，要幫讀者確認自己是不是真認識神——不是靠感覺，而是看三件事：有沒有活在光中，有沒有彼此相愛，信不信耶穌基督是神的兒子。目的是要叫信的人知道自己有永生。',
    structure: [
      '1 章｜光中同行：承認自己的罪，就被赦免、被洗淨',
      '2 章｜遵守誡命就是認識神；不愛世界，也提防敵基督的教訓',
      '3 章｜作神的兒女，用行為和誠實彼此相愛',
      '4 章｜辨別出於神的靈；神就是愛，愛裡沒有懼怕',
      '5 章｜信子的人有永生，這是可以知道、可以確信的',
    ],
    tips: [
      '「愛」「光明黑暗」「認識」這幾個詞在全卷反覆出現，是整卷信的主軸，讀到後面意思會越來越清楚，不用急着在第1章就抓住。',
      '3:9「凡從神生的就不犯罪」讀起來像是說信徒不能再犯罪，但這裡講的是生命的方向，不是無瑕的紀錄——不用因為自己還會犯錯，就懷疑自己是不是真信。',
      '5:16「至於死的罪」歷來有不同解釋，不是這章的重點，讀過去接着看5:13「要叫你們知道自己有永生」就好。',
    ],
    author: '經文未署名（傳統歸使徒約翰）',
    time: '經文沒有明確記載成書時間（傳統認為晚於約翰福音）',
    place: '經文沒有明確記載寫作地點（傳統上與以弗所一帶有關）',
    theme: '信的人如何確知自己有永生（光中行，相愛，信子）',
    audience: '未指名的信徒群體（稱「小子們」，正被錯誤教訓困擾）',
  },
  JN2: {
    summary: '一封很短的信，寫給「蒙揀選的太太和她的兒女」。作長老的稱讚部分兒女按真理而行，提醒彼此相愛就是遵行誡命；同時警告有迷惑人的出去，不承認耶穌基督是成了肉身來的，這樣的人連問安都不要給，免得在他們的惡行上有分。',
    structure: [
      '1-3 節｜問安：作長老的寫信給蒙揀選的太太和她的兒女，在真理和愛中問安',
      '4-6 節｜稱讚部分兒女按真理而行，提醒彼此相愛就是遵行誡命',
      '7-11 節｜警告迷惑人的出去了，不承認耶穌基督是成了肉身來的；不要接待、也不要問安',
      '12-13 節｜盼望當面暢談勝過紙墨；末了問安',
    ],
    tips: [
      '這封信很短，一次讀完剛好；「真理」和「愛」兩個詞反覆出現，是全信的主軸。',
      '10-11節「不要接他到家裡，也不要問他的安」聽起來很不近人情，但對象是專門不承認耶穌基督成了肉身來的迷惑人的，不是泛指所有意見不同的人。',
    ],
    author: '作長老的（1:1 自述；傳統歸使徒約翰）',
    time: '經文沒有明確記載成書時間（傳統認為與約翰一書相近）',
    place: '經文沒有明確記載寫作地點（傳統上與以弗所一帶有關）',
    theme: '在真理裡彼此相愛，也對錯誤教訓保持分辨',
    audience: '蒙揀選的太太和她的兒女（或指一位信徒，或為教會的稱呼）',
  },
  JN3: {
    summary: '也是一封短信，寫給該猶，稱讚他忠心接待外地來的傳道人；對比另一位好為首、不肯接待人、還把人趕出教會的丟特腓；末了提到有好名聲的低米丟，勸勉「不要效法惡，只要效法善」。',
    structure: [
      '1-4 節｜問安：作長老的寫信給該猶，聽見他按真理而行就大有喜樂',
      '5-8 節｜稱讚該猶接待遠來的弟兄，這樣待客就是與真理同工',
      '9-11 節｜丟特腓好為首，不接待弟兄還把人趕出教會；不要效法惡，只要效法善',
      '12-15 節｜低米丟有好名聲；盼望當面談，末了問安',
    ],
    tips: [
      '這卷書出現三個人名（該猶、丟特腓、低米丟），讀的時候把他們當成兩種對照的例子看就好，不用刻意記名字。',
      '9-11節讀丟特腓的行為容易只想到別人，但約翰的重點「不要效法惡，只要效法善」其實是問讀的人自己怎麼用手上的主導權。',
    ],
    author: '作長老的（1:1 自述；傳統歸使徒約翰）',
    time: '經文沒有明確記載成書時間（傳統認為與約翰一書相近）',
    place: '經文沒有明確記載寫作地點（傳統上與以弗所一帶有關）',
    theme: '接待走天路的傳道人，並按真理而行',
    audience: '該猶（作者稱讚他按真理而行）',
  },
  JUD: {
    summary: '猶大本來想寫信談大家共同得的救恩，卻因為有假教師混進教會而改寫成一封為真道爭辯的短信；用曠野世代、犯罪的天使、所多瑪等歷史例子警戒讀者，最後以「保守你們不失腳」的頌讚收尾。',
    structure: [
      '1-4 節｜問安與寫信的原因：本想寫救恩，卻不得不為真道爭辯，因為假教師混了進來',
      '5-16 節｜歷史例子與假師傅的樣式：曠野的以色列人、犯罪的天使、所多瑪——警戒的先例',
      '17-23 節｜蒙愛的人當如何：紀念使徒的話，造就自己，存憐憫拉住搖動的人',
      '24-25 節｜頌讚：那能保守你們不失腳的，願榮耀歸與他',
    ],
    tips: [
      '全卷只有一章、25 節，篇幅短但用了很多舊約與猶太傳統的典故（曠野世代、天使犯罪、所多瑪、該隱、可拉），不用每個都查考出處，經文接着就會點出這些例子共同要說的事——假教師的結局。',
      '語氣嚴厲、直接點名警告，讀的時候留意結尾收在 24-25 節的頌讚——「保守你們不失腳」，全卷不是為了嚇人，是為了保守讀者。',
    ],
    author: '猶大（1:1 自述，雅各的弟兄）',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點',
    theme: '為真道爭辯，並保守自己常在神的愛中',
    audience: '蒙召並在父神裡蒙愛的人（未指名地區，聚會已有假教師混入）',
  },
  REV: {
    summary: '約翰因為神的道，並為給耶穌作的見證，在那名叫拔摩的海島上時領受的異象。前段寫給亞細亞七間教會，各有稱讚也有責備；中段是一連串審判與災難的異象，穿插寶座、羔羊、得勝者的敬拜；最後是新天新地，神親自擦去人的眼淚，與人同住。羔羊已經得勝，神仍坐在寶座上。',
    structure: [
      '1 章｜約翰在拔摩海島看見復活的主，領受異象',
      '2-3 章｜寫給亞細亞七教會的信，各有稱讚也有責備',
      '4-5 章｜天上的寶座，被殺的羔羊配得展開書卷',
      '6-16 章｜一連串審判的異象：印、號、碗',
      '17-22 章｜大巴比倫傾倒，羔羊的婚筵，末後的審判，最後是新天新地——神親自擦去眼淚，與人同住',
    ],
    tips: [
      '異象裡出現很多奇特的畫面（七頭十角的獸、蝗蟲、寶石顏色），這些是啟示文學慣用的象徵語言，不是字面照片，跟着本章導讀抓住「在講什麼」就好，不用逐一還原每個細節。',
      '數字反覆出現（七、十二、一千二百六十天、666），聖經裡的數字常帶象徵意義，不用去換算成真實的年月日或對應到當代的人事物。',
      '章節之間常常不是照時間先後排列，同一段時期會用不同角度重講一次（例如印、號、碗），卡住的時候先讀過整章，不用急着拼出一條時間軸。',
      '審判、災難的段落之後，經文常常轉向敬拜或盼望（例如羔羊仍在寶座上）；全卷收在「主耶穌啊，我願你來」。',
    ],
    author: '約翰（1:1 與 1:9 自述；傳統歸使徒約翰）',
    time: '經文沒有明確記載成書時間（傳統認為在教會受逼迫的年代）',
    place: '拔摩海島（1:9 明說），寫給亞細亞七教會',
    theme: '羔羊已經得勝，神仍坐在寶座上，終點是擦去眼淚',
    audience: '亞細亞七教會（有的受逼迫，有的正與環境妥協）',
  },
  GEN: {
    summary: '聖經的第一卷書。前半講世界和人怎麼開始、人為什麼離開了神、死亡和苦難從哪裡來（1-11 章）；後半跟著一個家族走四代——亞伯拉罕、以撒、雅各、約瑟——看神怎麼在很不完美的人身上，守住他說過的話（12-50 章）。',
    structure: [
      '1-11 章｜起初：創造、人離開神、洪水、巴別塔——全人類共同的開頭',
      '12-25 章｜亞伯拉罕：一個應許，等了二十五年',
      '25-36 章｜以撒與雅各：兄弟相爭、離家、回家',
      '37-50 章｜約瑟：被賣到埃及，最後救了全家',
    ],
    tips: [
      '家譜（5、10、11、36 章）：不用記名字。它們做的事只有一件——把故事從上一代接到下一代。',
      '同一件事出現兩次（例如亞伯拉罕兩次說妻子是妹妹）：聖經沒有替人遮掩，照實記下。',
      '數字很大（活了九百多歲）：讀的時候先不用解決它，故事的重點不在數字。',
      '卡住的地方先讀過去，整章讀完再回頭看本章導讀，通常就通了。',
    ],
    author: '經文未署名（傳統歸摩西）',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點',
    theme: '起初——世界從哪裡來，人為什麼會變成這樣，神從沒有離開',
    audience: '未指名（記述以色列先祖的起源，也記下全人類共同的開頭）',
  },
  EXO: {
    summary: '創世記結束時，雅各全家七十人住在埃及；四百年後，他們成了被奴役的一整個民族。出埃及記記神怎麼聽見他們的哀聲、差摩西去見法老、用十災把他們領出來、在西奈山與他們立約，最後住進他們中間的會幕（1-40 章）。',
    structure: [
      '1-12 章｜出埃及前：受奴役、摩西的出生與蒙召、十災、逾越節',
      '13-18 章｜路上：過紅海、曠野的水與糧、亞瑪力人、葉忒羅的建議',
      '19-24 章｜西奈山：十誡與約書，百姓說「我們都必遵行」',
      '25-31 章｜會幕的圖樣：神親自交代怎麼造他要住的帳幕',
      '32-34 章｜金牛犢：立約才過四十天就毀約，摩西代求，神重新立約',
      '35-40 章｜造會幕：照圖樣做成，耶和華的榮光充滿帳幕',
    ],
    tips: [
      '十災（7-12 章）：每一災的結構幾乎一樣——摩西去說、災來、法老不肯。讀的時候抓「這一災之後法老說了什麼」就夠了。',
      '「法老的心剛硬」：有時寫法老自己硬心，有時寫耶和華使他硬心，兩種都是經文的寫法，讀的時候不用先解決哪個在先。',
      '會幕的尺寸與材料（25-31、35-40 章）：兩段幾乎逐字重複，數字不用記；第一段是「神說要怎麼做」，第二段是「他們照著做了」。',
      '律法段（21-23 章）：條例講的是當時的生活處境，讀不懂的先讀過去，抓 24 章百姓的回應。',
    ],
    author: '經文未署名（傳統歸摩西；書中多處記「摩西寫」，如 17:14、24:4、34:27）',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點',
    theme: '出來——神聽見哀聲，把一群奴隸領出來，成為他的百姓，並住在他們中間',
    audience: '未指名（記述以色列人出埃及與西奈立約的經過）',
  },
  // 2026-10-23 利未記開卷前先寫（content-tone-guide 第十一節）：結構照六段、tips 守 L1-L3（問條例背後的神、不套今天也不宣布作廢、不潔≠道德或身體評價）。
  LEV: {
    summary: '出埃及記結束時，會幕立好了，耶和華的榮光充滿帳幕。利未記接著記：耶和華從會幕中呼叫摩西（1:1），交代一群人要怎麼和聖潔的神同住——怎麼獻祭、誰來當祭司、什麼是潔淨、一年一次的贖罪日，以及日常生活怎麼分別為聖（1-27 章）。',
    structure: [
      '1-7 章｜獻祭：燔祭、素祭、平安祭、贖罪祭、贖愆祭，各自為什麼獻',
      '8-10 章｜祭司：亞倫和他的兒子承接聖職、第一次獻祭，以及拿答、亞比戶的死',
      '11-15 章｜潔淨：可吃與不可吃的動物、生產、大痲瘋、身體的潔淨條例',
      '16 章｜贖罪日：一年一次，為全會眾贖罪',
      '17-26 章｜聖潔的生活：從飲食、家庭到節期、安息年與禧年——「你們要聖潔」',
      '27 章｜許願：把人或物許給耶和華之後，怎麼估價、怎麼贖回',
    ],
    tips: [
      '條例很多、很像，細節不用背。每一段抓「這是為了什麼」就夠了。',
      '「不潔淨」是禮儀上的身分，不是說這個人有罪，也不是對他身體的評價；條例也寫了怎麼回到潔淨。',
      '讀到刑罰、殘疾、男女不同的規定（如 20、21、27 章）會卡：這些是給當時以色列的條例，經文沒有說明原因的地方，先照著讀過去。',
      '全卷的方向在 26:11-12「我要在你們中間立我的帳幕……我要在你們中間行走」——這麼多條例，是為了神能住在人中間。',
      '1-7 章的獻祭、16 章的贖罪日，今年稍早讀過的希伯來書第 9-10 章也提到。',
    ],
    author: '經文未署名（傳統歸摩西；全卷多以「耶和華對摩西說」記下條例，如 4:1、27:1）',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點（條例是在西奈山頒布的，見 26:46、27:34）',
    theme: '聖潔——聖潔的神要住在百姓中間，百姓也要歸他為聖',
    audience: '以色列人（多段以「你曉諭以色列人說」開頭，如 1:2）；部分條例是交代給亞倫和他的子孫（祭司）',
  },
  NUM: {
    summary: '利未記之後，以色列人還在西奈的曠野。民數記從出埃及後第二年二月初一的人口數點開始（1:1），記下百姓從西奈起行、在曠野的路，一直走到摩押平原、約旦河邊，預備進迦南（36:13）。書中兩次數點百姓（1、26 章），中間隔著一代人在曠野的年日。',
    structure: [
      '1:1-10:10｜在西奈：數點百姓、排定營次、利未人的職分，預備起行',
      '10:11-21 章｜曠野的路：從西奈起行，一路的抱怨與供應、探子回報、在曠野的年日',
      '22-36 章｜在摩押平原：巴蘭的事、第二次數點、預備進迦南分地',
    ],
    tips: [
      '1-4 章、26 章是名單和數字，人名、人數不用記；每一份名單都在回答一個問題，導讀會先告訴你。',
      '書裡兩次數點百姓（1 章、26 章）：第一次數的是出埃及的那一代，第二次數的是他們的下一代（只有迦勒和約書亞兩次都在，26:65）。',
      '曠野路上有不少抱怨、刑罰的段落，讀起來會沉重；同一段路上，經文也記下神怎樣領他們、供應他們。',
      '今年稍早讀過的哥林多前書第 10 章、希伯來書第 3-4 章，都回頭提到這段曠野的路。',
    ],
    author: '經文未署名（傳統歸摩西；33:2 記「摩西遵著耶和華的吩咐記載他們所行的路程」）',
    time: '經文沒有明確記載成書時間',
    place: '經文沒有明確記載寫作地點（書末的命令典章是在摩押平原、約旦河邊、耶利哥對面吩咐的，見 36:13）',
    theme: '在曠野的路上，神住在百姓中間，領他們往應許之地去',
    audience: '以色列人（多段以「你曉諭以色列人說」開頭，如 5:12）',
  },
  // 2026-12-22 申命記開卷前先寫（content-tone-guide 第十四節）：講詞體要先交代誰在說話、對誰說（D1、D10）；條例守 L1-L3（D2）。
  DEU: {
    summary: '民數記停在摩押平原、約旦河邊，申命記接著往下寫。出埃及第四十年十一月初一日，摩西在約旦河東的摩押地，向以色列眾人說話（1:1-5）。他回顧走過的路，重講十誡和各樣條例，說明祝福與咒詛，把帶領百姓的事交給約書亞；全卷寫到摩西死在摩押地（34:5）。',
    structure: [
      '1-4 章｜第一篇講詞：回顧從何烈山走到約旦河東的路',
      '5-26 章｜第二篇講詞：十誡，以及敬拜、審判、家庭、田地等各樣條例',
      '27-28 章｜過河後要立的石頭，以及祝福與咒詛',
      '29-30 章｜在摩押地立約',
      '31-34 章｜交棒給約書亞、摩西的歌、他給各支派的祝福，以及摩西的死',
    ],
    tips: [
      '這卷書大部分是摩西說的話，他又常常引用神、百姓、探子說過的話。讀到引號，先看一眼是誰在說。',
      '書裡的「你」和「你們」，說話的對象是摩押平原上的以色列人；回顧往事的時候，也常常指他們的上一代。',
      '很多事在出埃及記、利未記、民數記已經讀過，這裡是摩西再講一次。有些細節寫法不同，兩處各自照著讀就好。',
      '有些章節寫到戰爭、滅絕和刑罰，讀起來會沉重。導讀會照經文寫，難處說明會告訴你可以怎麼讀過去。',
      '先前讀過的羅馬書第 10 章、加拉太書第 3 章，都引用過這卷書。',
    ],
    author: '經文未署名（傳統歸摩西；31:9 記「摩西將這律法寫出來」，34 章記下摩西的死）',
    time: '經文沒有明確記載成書時間（1:3 寫的是摩西說話的日子：出埃及第四十年十一月初一日）',
    place: '經文沒有明確記載寫作地點（摩西說話的地方在約旦河東的摩押地，見 1:5）',
    theme: '過河之前，摩西把神做過的事、神吩咐的話，再對以色列人講一遍',
    audience: '以色列眾人（1:1；第二篇講詞開頭也寫「摩西將以色列眾人召了來」，見 5:1）',
  },
};

// ══ 書卷表（2026-08-17 自 bible-game-v2.html 搬入，issue #2：內容資料集中管理）══
// 每本書兩個欄位：shortName（中文短名，給日曆/列表用）、prefix（章節 key 字串前綴）
// 使徒行傳是特例：章節 key 是純數字（10、11、12...），所以沒 prefix 欄位
// 未來加新書卷只要在這裡多加一個物件，chapterLabel/chapterFull 會自動支援
const BOOKS = [
  { key:'ACT', name:'使徒行傳', shortName:'徒', emoji:'🏛️', totalChapters:19,
    entries:[10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28],
    },
  { key:'ROM', name:'羅馬書', shortName:'羅', prefix:'ROM', emoji:'📜', totalChapters:16,
    entries:['ROM1','ROM2','ROM3','ROM4','ROM5','ROM6','ROM7','ROM8','ROM9','ROM10','ROM11','ROM12','ROM13','ROM14','ROM15','ROM16'],
    },
  { key:'COR1', name:'哥林多前書', shortName:'林前', prefix:'COR1_', emoji:'✉️', totalChapters:16,
    entries:['COR1_1','COR1_2','COR1_3','COR1_4','COR1_5','COR1_6','COR1_7','COR1_8','COR1_9','COR1_10','COR1_11','COR1_12','COR1_13','COR1_14','COR1_15','COR1_16'],
    },
  { key:'COR2', name:'哥林多後書', shortName:'林後', prefix:'COR2_', emoji:'💌', totalChapters:13,
    entries:['COR2_1','COR2_2','COR2_3','COR2_4','COR2_5','COR2_6','COR2_7','COR2_8','COR2_9','COR2_10','COR2_11','COR2_12','COR2_13'],
    },
  { key:'GAL', name:'加拉太書', shortName:'加', prefix:'GAL', emoji:'✉️', totalChapters:6,
    entries:['GAL1','GAL2','GAL3','GAL4','GAL5','GAL6'],
    },
  { key:'EPH', name:'以弗所書', shortName:'弗', prefix:'EPH', emoji:'💍', totalChapters:6,
    entries:['EPH1','EPH2','EPH3','EPH4','EPH5','EPH6'],
    },
  { key:'PHP', name:'腓立比書', shortName:'腓', prefix:'PHP', emoji:'🌅', totalChapters:4,
    entries:['PHP1','PHP2','PHP3','PHP4'],
    },
  { key:'COL', name:'歌羅西書', shortName:'西', prefix:'COL', emoji:'👑', totalChapters:4,
    entries:['COL1','COL2','COL3','COL4'],
    },
  { key:'TH1', name:'帖撒羅尼迦前書', shortName:'帖前', prefix:'TH1_', emoji:'⏳', totalChapters:5,
    entries:['TH1_1','TH1_2','TH1_3','TH1_4','TH1_5'],
    },
  { key:'TH2', name:'帖撒羅尼迦後書', shortName:'帖後', prefix:'TH2_', emoji:'🛡️', totalChapters:3,
    entries:['TH2_1','TH2_2','TH2_3'],
    },
  { key:'TIM1', name:'提摩太前書', shortName:'提前', prefix:'TIM1_', emoji:'🎓', totalChapters:6,
    entries:['TIM1_1','TIM1_2','TIM1_3','TIM1_4','TIM1_5','TIM1_6'],
    },
  { key:'TIM2', name:'提摩太後書', shortName:'提後', prefix:'TIM2_', emoji:'🪖', totalChapters:4,
    entries:['TIM2_1','TIM2_2','TIM2_3','TIM2_4'],
    },
  { key:'TIT', name:'提多書', shortName:'多', prefix:'TIT', emoji:'⚓', totalChapters:3,
    entries:['TIT1','TIT2','TIT3'],
    },
  { key:'PHM', name:'腓利門書', shortName:'門', prefix:'PHM', emoji:'🤝', totalChapters:1,
    entries:['PHM1'],
    },
  { key:'HEB', name:'希伯來書', shortName:'來', prefix:'HEB', emoji:'🕊️', totalChapters:13,
    entries:['HEB1','HEB2','HEB3','HEB4','HEB5','HEB6','HEB7','HEB8','HEB9','HEB10','HEB11','HEB12','HEB13'],
    },
  { key:'JAS', name:'雅各書', shortName:'雅', prefix:'JAS', emoji:'⚖️', totalChapters:5,
    entries:['JAS1','JAS2','JAS3','JAS4','JAS5'],
    },
  { key:'PE1', name:'彼得前書', shortName:'彼前', prefix:'PE1_', emoji:'🪨', totalChapters:5,
    entries:['PE1_1','PE1_2','PE1_3','PE1_4','PE1_5'],
    },
  { key:'PE2', name:'彼得後書', shortName:'彼後', prefix:'PE2_', emoji:'📜', totalChapters:3,
    entries:['PE2_1','PE2_2','PE2_3'],
    },
  { key:'JN1', name:'約翰一書', shortName:'約一', prefix:'JN1_', emoji:'💛', totalChapters:5,
    entries:['JN1_1','JN1_2','JN1_3','JN1_4','JN1_5'],
    },
  { key:'JN2', name:'約翰二書', shortName:'約二', prefix:'JN2_', emoji:'📩', totalChapters:1,
    entries:['JN2_1'],
    },
  { key:'JN3', name:'約翰三書', shortName:'約三', prefix:'JN3_', emoji:'📨', totalChapters:1,
    entries:['JN3_1'],
    },
  { key:'JUD', name:'猶大書', shortName:'猶', prefix:'JUD', emoji:'🛡️', totalChapters:1,
    entries:['JUD1'],
    },
  { key:'REV', name:'啟示錄', shortName:'啟', prefix:'REV', emoji:'📖', totalChapters:22,
    entries:['REV1','REV2','REV3','REV4','REV5','REV6','REV7','REV8','REV9','REV10','REV11','REV12','REV13','REV14','REV15','REV16','REV17','REV18','REV19','REV20','REV21','REV22'],
    },
  { key:'GEN', name:'創世記', shortName:'創', prefix:'GEN', emoji:'🌍', totalChapters:50,
    entries:['GEN1','GEN2','GEN3','GEN4','GEN5','GEN6','GEN7','GEN8','GEN9','GEN10','GEN11','GEN12','GEN13','GEN14','GEN15','GEN16','GEN17','GEN18','GEN19','GEN20','GEN21','GEN22','GEN23','GEN24','GEN25','GEN26','GEN27','GEN28','GEN29','GEN30','GEN31','GEN32','GEN33','GEN34','GEN35','GEN36','GEN37','GEN38','GEN39','GEN40','GEN41','GEN42','GEN43','GEN44','GEN45','GEN46','GEN47','GEN48','GEN49','GEN50'],
    },
  { key:'EXO', name:'出埃及記', shortName:'出', prefix:'EXO', emoji:'🏜️', totalChapters:40,
    entries:['EXO1','EXO2','EXO3','EXO4','EXO5','EXO6','EXO7','EXO8','EXO9','EXO10','EXO11','EXO12','EXO13','EXO14','EXO15','EXO16','EXO17','EXO18','EXO19','EXO20','EXO21','EXO22','EXO23','EXO24','EXO25','EXO26','EXO27','EXO28','EXO29','EXO30','EXO31','EXO32','EXO33','EXO34','EXO35','EXO36','EXO37','EXO38','EXO39','EXO40'],
    },
  { key:'LEV', name:'利未記', shortName:'利', prefix:'LEV', emoji:'⛺', totalChapters:27,
    entries:['LEV1','LEV2','LEV3','LEV4','LEV5','LEV6','LEV7','LEV8','LEV9','LEV10','LEV11','LEV12','LEV13','LEV14','LEV15','LEV16','LEV17','LEV18','LEV19','LEV20','LEV21','LEV22','LEV23','LEV24','LEV25','LEV26','LEV27'],
    },
  { key:'NUM', name:'民數記', shortName:'民', prefix:'NUM', emoji:'🧭', totalChapters:36,
    entries:['NUM1','NUM2','NUM3','NUM4','NUM5','NUM6','NUM7','NUM8','NUM9','NUM10','NUM11','NUM12','NUM13','NUM14','NUM15','NUM16','NUM17','NUM18','NUM19','NUM20','NUM21','NUM22','NUM23','NUM24','NUM25','NUM26','NUM27','NUM28','NUM29','NUM30','NUM31','NUM32','NUM33','NUM34','NUM35','NUM36'],
    },
  { key:'DEU', name:'申命記', shortName:'申', prefix:'DEU', emoji:'🗣️', totalChapters:34,
    entries:['DEU1','DEU2','DEU3','DEU4','DEU5','DEU6','DEU7','DEU8','DEU9','DEU10','DEU11','DEU12','DEU13','DEU14','DEU15','DEU16','DEU17','DEU18','DEU19','DEU20','DEU21','DEU22','DEU23','DEU24','DEU25','DEU26','DEU27','DEU28','DEU29','DEU30','DEU31','DEU32','DEU33','DEU34'],
    },
];

// ── A1 書卷詳情頁 ──────────────────────────────────────────
// BOOK_DETAIL_ENABLED 已退役（2026-09-01 D8，James 拍板）：2026-08-29 起 24 卷全開、flag 恆真。
// 所有書背一律點得開詳情頁；新書卷（出埃及記等）補齊導讀／人物即自然可開，不需任何開關。

const CHARACTERS = {
  // 結構：name（頂層）+ periods{ <時期key>: { book, title, desc, unlock, image? } }
  //   image 選填：該時期的人物立繪／頭像。有圖才顯示。desc 只寫經文明說的事；出處放 ref 欄位（2026-09-05 起），畫面渲染成敘述下方灰色小字，不要寫進 desc。
  //   解鎖＝完成該人物在該卷登場的章節（unlock 必須是 BOOKS.entries 內的 key；使徒行傳為數字）。
  // ── 新約（2026-08-29 批次；保羅四時期、提摩太兩時期）──
  peter: {
    name: '彼得',
    periods: {
      gentile_mission: { book: 'ACT', title: '打開外邦門的使徒',
        desc: '在約帕禱告時三次看見異象，神吩咐他不可再稱神所潔淨的為俗物；他因此進了外邦人哥尼流的家，見證「神是不偏待人」。',
        ref: '徒 10:9-16、10:34',
        unlock: 10 },
      shepherd: { book: 'PE1', title: '同作長老、受苦的見證人',
        desc: '自稱是耶穌基督的使徒，也是基督受苦的見證人、同作長老的；寫信勸勉分散各省、正經歷患難的信徒，效法基督的腳蹤行。',
        ref: '彼前 1:1、5:1',
        unlock: 'PE1_1' },
    },
  },
  titus: {
    name: '提多',
    periods: {
      corinth: { book: 'COR2', title: '報信與收捐的同工',
        desc: '保羅差派去哥林多教會的同工。在馬其頓見到他，聽見哥林多教會讀信後悔改的好消息，安慰了保羅；又受託去經手為耶路撒冷聖徒收的捐項。',
        ref: '林後 7:5-7、8:6',
        unlock: 'COR2_2' },
      crete: { book: 'TIT', title: '在克里特整頓教會',
        desc: '保羅照着與提多共信之道稱他為「真兒子」，留他在克里特，要他將那沒有辦完的事都辦整齊，又照保羅所吩咐的在各城設立長老。',
        ref: '多 1:4-5',
        unlock: 'TIT1' },
    },
  },
  priscilla_aquila: {
    name: '百基拉與亞居拉',
    periods: {
      rome: { book: 'ROM', title: '冒死相救的同工',
        desc: '保羅在羅馬書問安名單裡特別記念的一對同工，稱他們「也為我的命將自己的頸項置之度外」；他們家中還有教會聚會。',
        ref: '羅 16:3-5',
        unlock: 'ROM16' },
    },
  },
  paul: {
    name: '保羅',
    periods: {
      teaching: { book: 'TIM1', title: '釋放後·教牧時期',
        desc: '蒙他呼召的外邦使徒，曾逼迫教會，後寫信牧養屬靈兒子提摩太。',
        unlock: 'TIM1_1' },
      early: { book: 'GAL', title: '為純正福音辯護',
        desc: '從前在猶太教中極力逼迫殘害神的教會；神將他兒子啟示在他心裡後，沒有與屬血氣的人商量，也沒有上耶路撒冷，惟獨往阿拉伯去，後又回到大馬士革。',
        ref: '加 1:13、1:16-17',
        unlock: 'GAL1' },
      prison: { book: 'PHP', title: '第一次監禁·書信時期',
        desc: '在監裡仍寫信牧養教會的使徒，自稱所受的捆鎖是「辯明證實福音的時候」，卻囑咐腓立比教會要靠主凡事喜樂，又稱他們的饋贈是「極美的香氣，為神所收納、所喜悅的祭物」。',
        unlock: 'PHP1' },
      final: { book: 'TIM2', title: '臨終·打完美好的仗',
        desc: '在監禁中寫信給提摩太，說「我現在被澆奠，我離世的時候到了」，回顧自己已經打了那美好的仗、跑盡了當跑的路、守住了所信的道。',
        unlock: 'TIM2_1' },
    },
  },
  timothy: {
    name: '提摩太',
    periods: {
      teaching: { book: 'TIM1', title: '年輕的教會同工',
        desc: '保羅的屬靈兒子，年輕的以弗所教會同工，被囑咐持守所信的真道。',
        unlock: 'TIM1_2' },
      companion: { book: 'TH1', title: '受差堅固教會',
        desc: '保羅在不能親自前去帖撒羅尼迦時，差提摩太去堅固、勸慰他們的信心；提摩太回來報告他們仍站立得穩、常常記念保羅，使保羅大得安慰。',
        ref: '帖前 3:1-2、3:6',
        unlock: 'TH1_3' },
    },
  },
  epaphroditus: {
    name: '以巴弗提',
    periods: {
      messenger: { book: 'PHP', title: '腓立比差來的使者',
        desc: '腓立比教會差來供給保羅需用的使者，為做工的緣故幾乎至死、不顧性命；保羅囑咐腓立比教會要在主裡歡歡樂樂地接待他，並尊重這樣的人。',
        ref: '腓 2:25-30',
        unlock: 'PHP2' },
    },
  },
  philemon: {
    name: '腓利門',
    periods: {
      host: { book: 'PHM', title: '接納歸回的僕人',
        desc: '保羅稱他為親愛的同工，他的愛心使眾聖徒的心從他得着暢快；保羅寫信求他接納逃走後信主的僕人阿尼西謀，不再是奴僕，乃是親愛的兄弟。',
        ref: '門 1:1-2、1:7、1:16',
        unlock: 'PHM1' },
    },
  },
  onesimus: {
    name: '阿尼西謀',
    periods: {
      returning: { book: 'PHM', title: '在監裡所生的兒子',
        desc: '腓利門的僕人，保羅說他從前於腓利門沒有益處，但如今於保羅和腓利門都有益處；保羅稱他是自己在捆鎖中所生的兒子，差他帶着這封信回到腓利門那裡。',
        ref: '門 1:10-11',
        unlock: 'PHM1' },
    },
  },
  melchizedek: {
    name: '麥基洗德',
    periods: {
      encounter: { book: 'HEB', title: '撒冷王與大祭司',
        desc: '撒冷王，又是至高神的祭司；亞伯拉罕得勝回來時他出來迎接、祝福他，亞伯拉罕獻上十分之一；經文記他無族譜、無生之始無命之終。',
        ref: '來 7:1-3',
        unlock: 'HEB7' },
    },
  },
  james: {
    name: '雅各',
    periods: {
      writer: { book: 'JAS', title: '神和主耶穌基督的僕人',
        desc: '自稱是神和主耶穌基督僕人的雅各，寫信勸勉散住十二支派的信徒在試煉中站穩、活出信心；傳統認為是耶路撒冷教會的雅各。',
        ref: '雅 1:1',
        unlock: 'JAS1' },
    },
  },
  jude: {
    name: '猶大',
    periods: {
      writer: { book: 'JUD', title: '雅各的弟兄',
        desc: '自稱是耶穌基督的僕人、雅各的弟兄；寫信給蒙召、在父神裡蒙愛的人，提醒他們為真道竭力爭辯，防備混進教會的假師傅。',
        ref: '猶 1:1、1:3-4',
        unlock: 'JUD1' },
    },
  },
  john: {
    name: '約翰',
    periods: {
      elder: { book: 'JN1', title: '見證生命之道的人',
        desc: '在信的開頭自稱曾親眼看過、親手摸過那從起初就有的生命之道，把這見證傳下來，是要人的喜樂可以滿足。',
        ref: '約一 1:1-4',
        unlock: 'JN1_1' },
      patmos: { book: 'REV', title: '拔摩海島時期',
        desc: '因為神的道，並為給耶穌作的見證，在那名叫拔摩的海島上看見復活的主，嚇得仆倒在地像死了一樣，主伸出右手按着他，對他說不要懼怕。',
        ref: '啟 1:9、1:17',
        unlock: 'REV1' },
    },
  },
  gaius: {
    name: '該猶',
    periods: {
      hospitality: { book: 'JN3', title: '忠心接待客旅',
        desc: '凡向作客旅之弟兄所行的都是忠心的，接待他們就是與他們一同為真理做工。',
        ref: '約三 1:1、1:5-8',
        unlock: 'JN3_1' },
    },
  },
  diotrephes: {
    name: '丟特腓',
    periods: {
      pride: { book: 'JN3', title: '好為首的人',
        desc: '在教會中好為首，不接待作長老的一行人；自己不接待弟兄，有人願意接待他也禁止，還把接待的人趕出教會。',
        ref: '約三 1:9-10',
        unlock: 'JN3_1' },
    },
  },
  // ── 創世記（A1 Phase 1 切片，James 2026-08-23 核准）──
  // 創世記屬「連續敘事」書卷：時期 key 用敘事段落（起初 / 洪水 / 先祖 / 約瑟），不是人生時間軸。
  // 介紹文字只寫經文明說的事、不加推論；解鎖＝完成該人物登場的那一章（特定章，非任一章）。
  // 2026-09-05 方案 A 已補：挪亞加立約期、亞伯拉罕三期、撒拉兩期、雅各三期、猶大一期、約瑟三期（見下方創世記區塊）；方案 B 配角（羅得、夏甲、以撒、利百加、以掃、拉結、他瑪）待 tone-guide 補創 34／38 指引後再做。
  adam: {
    name: '亞當',
    periods: {
      // 起初（創 1–5）
      beginning: {
        book: 'GEN',
        title: '起初的人',
        desc: '神用地上的塵土造的第一人，被安置在伊甸園修理看守；吃了分別善惡樹的果子後被逐出園子。',
        ref: '創 2:7、2:15、3:23-24',
        unlock: 'GEN2',                                          // 完成創世記 2 章後解鎖
      },
    },
  },
  noah: {
    name: '挪亞',
    periods: {
      // 洪水（創 6–11）
      flood: {
        book: 'GEN',
        title: '洪水前後',
        desc: '在敗壞的世代中蒙恩的義人，照神的吩咐造方舟，帶一家與活物度過洪水；出方舟後築壇獻祭，神以虹立約。',
        ref: '創 6:8-9、6:22、8:20、9:13',
        unlock: 'GEN6',                                          // 完成創世記 6 章後解鎖（GEN6 內容 9/03 上線）
      },
      // 立約（創 9）
      covenant: {
        book: 'GEN',
        title: '與萬物立約',
        desc: '神賜福給挪亞和他的兒子，吩咐他們「生養眾多，遍滿了地」；又與他們立約：「凡有血肉的，不再被洪水滅絕，也不再有洪水毀壞地了。」',
        ref: '創 9:1、9:9、9:11',
        unlock: 'GEN9',                                          // 完成創世記 9 章後解鎖
      },
    },
  },
  // ── 創世記（2026-09-05 批次·方案 A）──
  abraham: {
    name: '亞伯拉罕',
    periods: {
      // 蒙召（創 12）
      call: {
        book: 'GEN',
        title: '蒙召離開本地',
        desc: '耶和華對亞伯蘭說：「你要離開本地、本族、父家，往我所要指示你的地去。」亞伯蘭就照著耶和華的吩咐去了，出哈蘭的時候年七十五歲。',
        ref: '創 12:1、12:4',
        unlock: 'GEN12',                                          // 完成創世記 12 章後解鎖
      },
      // 立約（創 15）
      covenant: {
        book: 'GEN',
        title: '星空立約',
        desc: '耶和華領亞伯蘭走到外邊觀看滿天星宿，說：「你的後裔將要如此。」亞伯蘭信耶和華，耶和華就以此為他的義。',
        ref: '創 15:5、15:6',
        unlock: 'GEN15',                                          // 完成創世記 15 章後解鎖
      },
      // 獻以撒（創 22）
      offering: {
        book: 'GEN',
        title: '神必自己預備',
        desc: '神吩咐亞伯拉罕獻上他所愛的兒子以撒為燔祭；以撒問燔祭的羊羔在哪裡，亞伯拉罕說：「我兒，神必自己預備作燔祭的羊羔。」後來亞伯拉罕舉目觀看，有一隻公羊兩角扣在稠密的小樹中，就取來獻為燔祭，代替他的兒子。',
        ref: '創 22:2、22:8、22:13',
        unlock: 'GEN22',                                          // 完成創世記 22 章後解鎖
      },
    },
  },
  sarah: {
    name: '撒拉',
    periods: {
      // 應許（創 18）
      promise: {
        book: 'GEN',
        title: '帳棚門口的應許',
        desc: '撒拉在帳棚門口聽見有人說她必生一個兒子，就心裡暗笑，說：「我既已衰敗，我主也老邁，豈能有這喜事呢？」耶和華卻問亞伯拉罕：「耶和華豈有難成的事嗎？」',
        ref: '創 18:10、18:12、18:14',
        unlock: 'GEN18',                                          // 完成創世記 18 章後解鎖
      },
      // 安葬（創 23）
      burial: {
        book: 'GEN',
        title: '麥比拉的安葬',
        desc: '撒拉享壽一百二十七歲，死在迦南地的基列‧亞巴，就是希伯崙；亞伯拉罕為她哀慟哭號，向赫人買下麥比拉田間的洞，把撒拉埋葬在那裡。',
        ref: '創 23:1、23:2、23:19',
        unlock: 'GEN23',                                          // 完成創世記 23 章後解鎖
      },
    },
  },
  jacob: {
    name: '雅各',
    periods: {
      // 得福與異夢（創 27-28）
      blessing: {
        book: 'GEN',
        title: '祝福與異夢',
        desc: '雅各聽從母親利百加的主意，假扮兄長以掃，從父親以撒那裡得了長子的祝福，以掃因此怨恨雅各；雅各逃往哈蘭，途中夢見梯子直通天，醒來說：「耶和華真在這裡，我竟不知道！」',
        ref: '創 27:23-29、27:41-43、28:12、28:16',
        unlock: 'GEN28',                                          // 完成創世記 28 章後解鎖（敘事跨 27-28，落點伯特利之夢）
      },
      // 摔跤改名（創 32）
      wrestle: {
        book: 'GEN',
        title: '雅博渡口摔跤',
        desc: '雅各在雅博渡口獨自一人，有一個人來和他摔跤，直到黎明；那人為他改名：「你的名不要再叫雅各，要叫以色列；因為你與神與人較力，都得了勝。」他就給那地方起名毗努伊勒。',
        ref: '創 32:24、32:28、32:30',
        unlock: 'GEN32',                                          // 完成創世記 32 章後解鎖
      },
      // 下埃及（創 46）
      egypt: {
        book: 'GEN',
        title: '下埃及見約瑟',
        desc: '神對雅各說：「你下埃及去不要害怕，因為我必使你在那裡成為大族。」雅各就帶全家下埃及，與約瑟相見，伏在他頸項上哭了許久；以色列說：「我既得見你的面，知道你還在，就是死我也甘心。」',
        ref: '創 46:3、46:29、46:30',
        unlock: 'GEN46',                                          // 完成創世記 46 章後解鎖
      },
    },
  },
  judah: {
    name: '猶大',
    periods: {
      // 雅各遺言祝福（創 49:8-12）
      blessing: {
        book: 'GEN',
        title: '權杖不離猶大',
        desc: '雅各為猶大祝福：「猶大啊，你弟兄們必讚美你；你手必掐住仇敵的頸項；你父親的兒子們必向你下拜。」又說：「圭必不離猶大，杖必不離他兩腳之間，直等細羅來到，萬民都必歸順。」',
        ref: '創 49:8、49:10',
        unlock: 'GEN49',                                          // 完成創世記 49 章後解鎖
      },
    },
  },
  joseph: {
    name: '約瑟',
    periods: {
      // 為奴下監（創 39）
      slave: {
        book: 'GEN',
        title: '下監仍蒙恩',
        desc: '約瑟被賣到埃及，在護衛長波提乏家中，「耶和華與他同在，他就百事順利」，蒙派管理家務；後來主母把話告訴主人，約瑟被下在監裡，「耶和華與約瑟同在，向他施恩，使他在司獄的眼前蒙恩」。',
        ref: '創 39:2、39:20-21',
        unlock: 'GEN39',                                          // 完成創世記 39 章後解鎖
      },
      // 解夢治國（創 41）
      ruler: {
        book: 'GEN',
        title: '解夢與治理埃及',
        desc: '約瑟為法老解夢，說：「這不在乎我，神必將平安的話回答法老。」法老說：「神既將這事都指示你，可見沒有人像你這樣有聰明有智慧」，就派他治理埃及全地，給他穿上細麻衣，戴上金鍊。',
        ref: '創 41:16、41:39、41:42',
        unlock: 'GEN41',                                          // 完成創世記 41 章後解鎖
      },
      // 向兄弟表明身分（創 45）
      reconcile: {
        book: 'GEN',
        title: '向兄弟表明身分',
        desc: '約瑟屏退左右，對兄長們說：「我是約瑟。我的父親還在嗎？」又說：「不要因為把我賣到這裡自憂自恨。這是神差我在你們以先來，為要保全生命。」他伏在便雅憫頸項上哭，又與眾弟兄親嘴痛哭。',
        ref: '創 45:3、45:4-5、45:14-15',
        unlock: 'GEN45',                                          // 完成創世記 45 章後解鎖
      },
    },
  },
  // ── 出埃及記（2026-09-09 EXO1-12 批）──
  moses: {
    name: '摩西',
    periods: {
      // 出生與逃亡（出 2）
      birth: {
        book: 'EXO',
        title: '從水裡拉出來的孩子',
        desc: '母親把他藏了三個月，後來不能再藏，就取了一個蒲草箱，把箱子擱在河邊的蘆荻中；法老的女兒收他作兒子，給他起名叫摩西，意思說：「因我把他從水裡拉出來。」後來他逃往米甸地居住。',
        ref: '出 2:2-3、2:10、2:15',
        unlock: 'EXO2',                                           // 完成出埃及記 2 章後解鎖
      },
      // 荊棘火中蒙召（出 3）
      call: {
        book: 'EXO',
        title: '荊棘火中被呼叫',
        desc: '在何烈山，神從荊棘裡呼叫說：「摩西！摩西！」他說：「我在這裡。」神要打發他去見法老，摩西對神說：「我是甚麼人，竟能去見法老，將以色列人從埃及領出來呢？」神說：「我必與你同在。」',
        ref: '出 3:4、3:10-12',
        unlock: 'EXO3',                                           // 完成出埃及記 3 章後解鎖
      },
      // 紅海邊（出 14）
      sea: {
        book: 'EXO',
        title: '海邊的一句話',
        desc: '前有海、後有追兵，摩西對百姓說：「不要懼怕，只管站住！看耶和華今天向你們所要施行的救恩。」「你們只管靜默，不要作聲。」他向海伸杖，海水一夜退去，水便分開，海就成了乾地。',
        ref: '出 14:13-14、14:21',
        unlock: 'EXO14',                                          // 完成出埃及記 14 章後解鎖
      },
      // 面皮發光（出 34）
      shine: {
        book: 'EXO',
        title: '發光卻不知道的臉',
        desc: '摩西手裡拿著兩塊法版下西奈山，「不知道自己的面皮因耶和華和他說話就發了光」。亞倫和以色列眾人看見就怕挨近他；他說完話就用帕子蒙上臉，進到耶和華面前才揭去。',
        ref: '出 34:29-30、34:33-34',
        unlock: 'EXO34',                                          // 完成出埃及記 34 章後解鎖
      },
      // 申命記收尾（申 34）
      farewell: {
        book: 'DEU',
        title: '面對面所認識的',
        desc: '摩西上了毗斯迦山頂，耶和華把地都指給他看，又對他說：「你卻不得過到那裡去。」他死時一百二十歲，「眼目沒有昏花，精神沒有衰敗」。「以後以色列中再沒有興起先知像摩西的。他是耶和華面對面所認識的。」',
        ref: '申 34:1-4、34:7、34:10',
        unlock: 'DEU34',                                          // 完成申命記 34 章後解鎖
      },
    },
  },
  aaron: {
    name: '亞倫',
    periods: {
      // 作摩西的口（出 4）
      mouth: {
        book: 'EXO',
        title: '作摩西的口',
        desc: '摩西推辭不去，耶和華說：「不是有你的哥哥利未人亞倫嗎？我知道他是能言的。」「他要替你對百姓說話；你要以他當作口。」亞倫在神的山迎接摩西，把耶和華的話向百姓述說了一遍，百姓就信了。',
        ref: '出 4:14、4:16、4:27、4:30-31',
        unlock: 'EXO4',                                           // 完成出埃及記 4 章後解鎖
      },
      // 承接聖職、第一次獻祭（利 8-9）
      priest: {
        book: 'LEV',
        title: '承接聖職',
        desc: '摩西把膏油倒在亞倫的頭上膏他；亞倫和他兒子七天晝夜住在會幕門口。到了第八天，亞倫第一次為自己與百姓獻祭，「亞倫向百姓舉手，為他們祝福。」',
        ref: '利 8:12、8:35、9:1、9:7、9:22',
        unlock: 'LEV9',                                           // 完成利未記 9 章後解鎖
      },
      // 聖衣交給以利亞撒（民 20）
      robe: {
        book: 'NUM',
        title: '聖衣交給兒子',
        desc: '耶和華吩咐摩西帶亞倫和他的兒子以利亞撒上何珥山，三人當著會眾的眼前上了山。「摩西把亞倫的聖衣脫下來，給他的兒子以利亞撒穿上，亞倫就死在山頂那裡。」全會眾為亞倫哀哭了三十天。',
        ref: '民 20:25-29',
        unlock: 'NUM20',                                          // 完成民數記 20 章後解鎖
      },
    },
  },
  miriam: {
    name: '米利暗',
    periods: {
      // 海邊拿鼓（出 15）
      song: {
        book: 'EXO',
        title: '拿鼓的女先知',
        desc: '過了海，亞倫的姊姊，女先知米利暗，手裡拿著鼓；眾婦女也跟她出去拿鼓跳舞。米利暗應聲說：「你們要歌頌耶和華，因他大大戰勝」。',
        ref: '出 15:20-21',
        unlock: 'EXO15',                                          // 完成出埃及記 15 章後解鎖
      },
      // 全營等她（民 12）
      waited: {
        book: 'NUM',
        title: '全營等她回來',
        desc: '米利暗和亞倫毀謗摩西之後，米利暗長了大痲瘋，要在營外關鎖七天。摩西哀求：「神啊，求你醫治她！」那七天，「百姓沒有行路，直等到把米利暗領進來」。',
        ref: '民 12:1-2、12:10、12:13-15',
        unlock: 'NUM12',                                          // 完成民數記 12 章後解鎖
      },
      // 葬在加低斯（民 20）
      end: {
        book: 'NUM',
        title: '葬在加低斯',
        desc: '正月間，以色列全會眾到了尋的曠野，住在加低斯。「米利暗死在那裡，就葬在那裡。」',
        ref: '民 20:1',
        unlock: 'NUM20',                                          // 完成民數記 20 章後解鎖
      },
    },
  },
  caleb: {
    name: '迦勒',
    periods: {
      // 窺探回來、另有一個心志（民 13-14）
      spy: {
        book: 'NUM',
        title: '另有一個心志',
        desc: '迦勒窺探迦南回來，在摩西面前安撫百姓說：「我們立刻上去得那地吧！我們足能得勝。」耶和華說他「另有一個心志，專一跟從我」，要把他領進他所去過的那地。',
        ref: '民 13:30、14:24',
        unlock: 'NUM14',                                          // 完成民數記 14 章後解鎖
      },
    },
  },
  bezalel: {
    name: '比撒列',
    periods: {
      // 提名蒙召（出 31）
      call: {
        book: 'EXO',
        title: '提名召他的工匠',
        desc: '耶和華對摩西說：「猶大支派中，戶珥的孫子、烏利的兒子比撒列，我已經提他的名召他。我也以我的靈充滿了他，使他有智慧，有聰明，有知識，能做各樣的工」；又分派但支派的亞何利亞伯與他同工。',
        ref: '出 31:2-3、31:6',
        unlock: 'EXO31',                                          // 完成出埃及記 31 章後解鎖
      },
      // 做成的工（出 37-38）
      work: {
        book: 'EXO',
        title: '照吩咐做成的工',
        desc: '他用皂莢木做櫃，又做施恩座、桌子、燈臺、香壇和銅壇；經文總結這一切：「凡耶和華所吩咐摩西的都是猶大支派戶珥的孫子、烏利的兒子比撒列做的。」',
        ref: '出 37:1-29、38:1-7、38:22',
        unlock: 'EXO38',                                          // 完成出埃及記 38 章後解鎖
      },
    },
  },
  // ── 民數記 20–36 新卡（2026-12-11；非尼哈刻意不立卡，見 content-tone-guide 第十三節）──
  balaam: {
    name: '巴蘭',
    periods: {
      // 路上的驢（民 22）
      donkey: {
        book: 'NUM',
        title: '眼目明亮',
        desc: '摩押王巴勒差人請比珥的兒子巴蘭來咒詛以色列人。巴蘭騎驢上路，耶和華的使者三次站在路上，驢看見了，巴蘭沒有看見。後來「耶和華使巴蘭的眼目明亮，他就看見耶和華的使者站在路上」；使者對他說：「你只要說我對你說的話。」',
        ref: '民 22:5、22:22-23、22:31、22:35',
        unlock: 'NUM22',                                          // 完成民數記 22 章後解鎖
      },
      // 三次祝福（民 23-24）
      oracle: {
        book: 'NUM',
        title: '三次開口',
        desc: '巴勒領巴蘭到幾處高處，要他咒詛以色列。巴蘭三次開口，說的都是祝福。他說：「神沒有咒詛的，我焉能咒詛？耶和華沒有怒罵的，我焉能怒罵？」又說：「耶和華說甚麼，我就要說甚麼」。',
        ref: '民 23:7-8、24:10、24:13',
        unlock: 'NUM24',                                          // 完成民數記 24 章後解鎖
      },
      // 米甸之戰（民 31）
      end: {
        book: 'NUM',
        title: '米甸人中',
        desc: '以色列人與米甸人打仗，在所殺的人中，「又用刀殺了比珥的兒子巴蘭」。摩西對軍長說：「這些婦女因巴蘭的計謀，叫以色列人在毗珥的事上得罪耶和華」。',
        ref: '民 31:8、31:16',
        unlock: 'NUM31',                                          // 完成民數記 31 章後解鎖
      },
    },
  },
  zelophehad_daughters: {
    name: '西羅非哈的女兒',
    periods: {
      // 求產業（民 27）
      ask: {
        book: 'NUM',
        title: '站在會幕門口',
        desc: '西羅非哈的女兒，名叫瑪拉、挪阿、曷拉、密迦、得撒，站在會幕門口，在摩西和祭司以利亞撒，並眾首領與全會眾面前說：「求你們在我們父親的弟兄中分給我們產業。」耶和華對摩西說：「西羅非哈的女兒說得有理。」',
        ref: '民 27:1-7',
        unlock: 'NUM27',                                          // 完成民數記 27 章後解鎖
      },
      // 照樣行了（民 36）
      obey: {
        book: 'NUM',
        title: '照吩咐行了',
        desc: '同宗的族長擔心產業歸到別的支派，耶和華吩咐說：「她們可以隨意嫁人，只是要嫁同宗支派的人。」經文記下：「耶和華怎樣吩咐摩西，西羅非哈的眾女兒就怎樣行。」瑪拉、得撒、曷拉、密迦、挪阿都嫁了伯叔的兒子。',
        ref: '民 36:6、36:10-11',
        unlock: 'NUM36',                                          // 完成民數記 36 章後解鎖
      },
    },
  },
  joshua: {
    name: '約書亞',
    periods: {
      // 承接帶領（民 27）
      handover: {
        book: 'NUM',
        title: '按手在他頭上',
        desc: '耶和華對摩西說：「嫩的兒子約書亞是心中有聖靈的；你將他領來，按手在他頭上，使他站在祭司以利亞撒和全會眾面前，囑咐他」。摩西就照耶和華所吩咐的，將約書亞領來，使他站在以利亞撒和全會眾面前，按手在他頭上，囑咐他。',
        ref: '民 27:18-23',
        unlock: 'NUM27',                                          // 完成民數記 27 章後解鎖
      },
      // 接續摩西（申 31、34）
      charge: {
        book: 'DEU',
        title: '在眾人眼前受囑咐',
        desc: '摩西在以色列眾人眼前對他說：「你當剛強壯膽！」又說：「耶和華必在你前面行」。摩西曾按手在他頭上，他就被智慧的靈充滿，以色列人便聽從他。',
        ref: '申 31:7-8、34:9',
        unlock: 'DEU34',                                          // 完成申命記 34 章後解鎖
      },
    },
  },
  // ── 其餘角色待 Phase 2 由內容窗補（結構：name + periods{ <時期key>:{ book, title, desc, unlock, image? } }）──
};


// ══ 每日靈修內容 ═════════════════════════════════════════
const CHAPTERS = [
  // ── 使徒行傳 10 ──
  {
    chapter:10, sceneEmoji:'🏠',
    readTime:4,
    guide:{
      intro:'第10章是使徒行傳的重大轉折點——福音從猶太人圈子正式跨越到外邦人。這一章同時發生兩個異象：一個在凱撒利亞，一個在約帕，神精心安排讓它們在正確的時間點交會。',
      outline:[
        {nodes:'1-8節', text:'百夫長哥尼流禱告，天使指示他去找彼得'},
      {nodes:'9-16節', text:'彼得在約帕屋頂禱告，看見大布降下的異象三次'},
      {nodes:'17-23節', text:'哥尼流的使者到達，聖靈指示彼得同去'},
      {nodes:'24-33節', text:'彼得進入外邦人的家，哥尼流說明呼召經過'},
      {nodes:'34-43節', text:'彼得講道——神不偏待人，凡敬畏祂的都蒙悅納'},
      {nodes:'44-48節', text:'聖靈降在外邦人身上，他們受洗——突破性的時刻'}
      ],
      focus:'今日情境題聚焦在 9-16節——彼得三次看見異象，面對打破從小規矩的掙扎。'
    },
    verse:'「你們知道，猶太人和別國的人親近來往本是不合例的，但神已經指示我，無論甚麼人都不可看作俗而不潔淨的。」',
    verseRef:'—— 使徒行傳 10:28',
    scene:'羅馬百夫長哥尼流虔誠禱告，神差天使告訴他去找彼得。同時，彼得在禱告中看見異象——一塊布從天降下，裡頭有各樣不潔淨的動物，神說「殺了吃吧」。彼得拒絕了三次。',
    q:'如果你是彼得，你面對「打破從小被教導的規矩」這件事，心裡會有什麼掙扎？',
    choices:[
      {k:'A',text:'規矩是神定的，就算神說改變，我也需要時間確認這真的是神的聲音。'},
      {k:'B',text:'神既然說了三次，我會選擇順服，即使不完全明白為什麼。'},
      {k:'C',text:'我會去，但心裡帶著問號——邊走邊等神繼續說明。'},
      {k:'D',text:'老實說，打破從小的框架很難，我可能需要更多時間才能跨出那一步。'}
    ],
    responses:{
      A:'謹慎辨別神的聲音是智慧，不是不信。彼得自己也是重複確認了三次——神有耐心等我們跟上祂的腳步。',
      B:'這是順服的勇氣。值得注意的是，他去了之後才「明白」神的心意——有時候順服走在明白之前。',
      C:'這是很誠實的信心狀態——帶著問號前行，不假裝自己完全明白。這其實也是彼得的真實狀態。',
      D:'框架很難打破，這是人之常情。彼得花了三次異象才願意動身。神知道我們需要時間，祂不嫌棄我們慢。'
    },
    reflectionTitle:'我的框架',
    reflection:'彼得從小被教導的「潔淨與不潔淨」，在一個異象之後被神翻轉了。\n\n你生命中有沒有一個「從小以為是真理」的信念或框架，後來被神或生命經歷慢慢打開？那個過程是什麼感覺？',
    baseItem:{emoji:'🏺',name:'哥尼流的香爐',desc:'「你的禱告和你的賙濟達到神面前」',slot:'hand'},
    bonusItem:{emoji:'🥼',name:'異象的白袍',desc:'「看見天開了，有一物降下，好像一塊大布，繫著四角，縋在地上，」',slot:'body'}
  },

  // ── 使徒行傳 11 ──
  {
    chapter:11, sceneEmoji:'🌍',
    readTime:3,
    guide:{
      intro:'第11章記錄了福音擴張的連鎖反應——從哥尼流事件引發的爭議，到安提阿教會的誕生。安提阿將成為初代教會最重要的宣教基地，而「基督徒」這個名字也從這裡開始。',
      outline:[
        {nodes:'1-18節', text:'彼得在耶路撒冷為進入外邦人家辯護，眾人聽完後榮耀神'},
      {nodes:'19-21節', text:'四散的信徒到安提阿，開始向外邦人傳福音，主與他們同在'},
      {nodes:'22-26節', text:'巴拿巴被差派察看，看見神的恩典就歡喜，去找保羅一起牧養'},
      {nodes:'27-30節', text:'先知亞迦布預言饑荒，安提阿教會慷慨奉獻支援猶太信徒'}
      ],
      focus:'今日情境題聚焦在 22-24節——巴拿巴「看見神的恩典就歡喜了」，他如何回應一個打破傳統的新事工。'
    },
    verse:'「主與他們同在，信而歸主的人就很多了。」',
    verseRef:'—— 使徒行傳 11:21',
    scene:'逼迫四散的信徒到了安提阿，開始向外邦人傳福音。耶路撒冷教會聽到消息，派巴拿巴去察看。巴拿巴看見神的恩典，就歡喜，勸勉眾人。',
    q:'巴拿巴到安提阿，「看見神的恩典就歡喜了」。如果你是他，你去察看一件「打破傳統」的新事工，你的第一反應是什麼？',
    choices:[
      {k:'A',text:'先觀察，看果子對不對——人數增長不代表是神的工作。'},
      {k:'B',text:'如果看見人真實改變、生命更新，我會選擇支持，即使方式不傳統。'},
      {k:'C',text:'我會帶著開放的心去，但也帶著問題：這是神在做的嗎？'},
      {k:'D',text:'老實說，我可能會先有防衛心，需要時間才能放下成見。'}
    ],
    responses:{
      A:'查驗果子是聖經的原則。巴拿巴也不是盲目接受——是有具體的改變讓他確認的。',
      B:'這是巴拿巴精神的核心：以人的生命改變為優先，而不是形式是否符合傳統。',
      C:'帶著問題去是智慧，不是不信。開放加上辨別，正是健康的屬靈態度。',
      D:'防衛心往往來自我們對「正確方式」的執著。巴拿巴的名字原意是「勸慰之子」——接納是可以操練的。'
    },
    reflectionTitle:'辨別與接納',
    reflection:'巴拿巴不是盲目接受，也不是批判拒絕——他「看見神的恩典就歡喜了」。\n\n在你的教會或信仰群體中，有沒有一件「不太傳統但明顯有神恩典」的事？你當時的反應是什麼？',
    baseItem:{emoji:'🌿',name:'巴拿巴的橄欖枝',desc:'「這巴拿巴原是個好人，被聖靈充滿，大有信心。」',slot:'hand'},
    bonusItem:{emoji:'🌏',name:'安提阿的地圖',desc:'「門徒稱為基督徒，是從安提阿起首」',slot:'bg'}
  },

  // ── 使徒行傳 12 ──
  {
    chapter:12, sceneEmoji:'🚪',
    readTime:3,
    guide:{
      intro:'第12章是一個充滿戲劇性對比的章節：希律王殺了雅各、囚禁彼得，看似教會最黑暗的時刻；但神在夜間行動，彼得奇蹟脫獄，而希律王最終被天使擊打而死。神的計畫不被任何政治權力阻擋。',
      outline:[
        {nodes:'1-5節', text:'希律殺雅各，又囚禁彼得，教會切切禱告'},
      {nodes:'6-11節', text:'天使夜間帶領彼得從監獄脫出，彼得以為是異象'},
      {nodes:'12-17節', text:'彼得到馬可母親家，使女羅大跑去報告，眾人說「你是瘋了」'},
      {nodes:'18-19節', text:'天亮後士兵找不到彼得，希律審問守衛'},
      {nodes:'20-23節', text:'希律在推羅西頓人面前發表演說，被天使擊打而死'},
      {nodes:'24-25節', text:'神的道興旺，巴拿巴和保羅完成使命回到安提阿'}
      ],
      focus:'今日情境題聚焦在 12-17節——教會切切禱告，但彼得真的出現時，他們卻說「你是瘋了」。'
    },
    verse:'「彼得敲外門，有一個使女，名叫羅大，出來探聽，聽得是彼得的聲音，就歡喜的顧不得開門，跑進去告訴眾人說：『彼得站在門外。』」',
    verseRef:'—— 使徒行傳 12:13-14',
    scene:'希律王殺了雅各，又把彼得下在監裡。教會為他切切禱告。天使在夜間讓彼得從監獄逃出，彼得跑到馬可母親家敲門。羅大跑進去報告，眾人卻說「你是瘋了」——他們剛剛還在為他禱告！',
    q:'教會切切禱告彼得出監，但彼得真的出現在門口時，他們卻說「你是瘋了」。你覺得這說明了什麼？',
    choices:[
      {k:'A',text:'禱告時我們常常不真的相信神會回應——這是很多人誠實的狀態。'},
      {k:'B',text:'他們的信心不完美，但神仍然回應了——恩典不等我們的信心夠大。'},
      {k:'C',text:'這讓我反思自己禱告時有多少是真的「預期神會回應」。'},
      {k:'D',text:'我也常這樣——禱告了，卻沒有準備好神真的動工時怎麼辦。'}
    ],
    responses:{
      A:'這是很多禱告者誠實的自白。教會開口了，這本身就是信心的行動。',
      B:'這節故事最美的地方——神的恩典不以我們信心的完美程度為條件。他們禱告，神就動了。',
      C:'「期待神回應」和「習慣性地禱告」是兩種不同的狀態。前者需要我們真的相信神是聽禱告的神。',
      D:'好消息是：神不嫌棄不完美的信心——祂仍然敲了那扇門。'
    },
    reflectionTitle:'禱告與期待',
    reflection:'「切切禱告」——卻在答案到門口時說「你是瘋了」。\n\n你有沒有一個禱告，其實心裡不太確定神會不會回應？那個禱告現在在哪裡？',
    baseItem:{emoji:'🔓',name:'天使的鑰匙',desc:'「過了第一層第二層監牢，就來到臨街的鐵門，那門自己開了。」',slot:'hand'},
    bonusItem:{emoji:'🕯️',name:'夜禱的蠟燭',desc:'「教會卻為他切切地禱告神。」',slot:'hand'}
  },

  // ── 使徒行傳 13 ──
  {
    chapter:13, sceneEmoji:'⛵',
    readTime:5,
    guide:{
      intro:'第13章是初代教會第一次有組織的宣教旅程的起點。聖靈在禱告中說話，安提阿教會放手差派最好的兩位領袖出去。這一章也記錄了保羅（原名掃羅）正式以「保羅」之名出現，成為宣教主角。',
      outline:[
        {nodes:'1-3節', text:'安提阿教會禁食禱告，聖靈差派巴拿巴和保羅出去'},
      {nodes:'4-12節', text:'在居比路——對抗假先知以呂馬，總督信主'},
      {nodes:'13-15節', text:'到彼西底的安提阿，在會堂被邀請講道'},
      {nodes:'16-41節', text:'保羅在會堂講道——從亞伯拉罕到耶穌的救恩歷史'},
      {nodes:'42-52節', text:'外邦人渴望聽道，猶太人嫉妒反對，保羅轉向外邦人'}
      ],
      focus:'今日情境題聚焦在 1-3節——安提阿教會如何「放手」差派最好的人出去。'
    },
    verse:'「聖靈說：要為我分派巴拿巴和掃羅，去做我召他們所做的工。」',
    verseRef:'—— 使徒行傳 13:2',
    scene:'安提阿教會的領袖們正在禁食禱告，聖靈說話了——要分派巴拿巴和保羅出去宣教。這不是他們計畫的，是神在禱告中插入的呼召。他們放手，讓教會最好的兩位領袖離開。',
    q:'聖靈呼召的，是教會最核心的兩位領袖。如果你是安提阿教會的其他牧者，你願意「放手」讓最強的同工離開嗎？',
    choices:[
      {k:'A',text:'理性上知道應該放手，但情感上會捨不得——這兩個人走了，教會怎麼辦？'},
      {k:'B',text:'如果確認是聖靈說的，我願意放手——神的呼召比教會的需要更大。'},
      {k:'C',text:'我會問：我們確定這是聖靈說的嗎？還是他們自己想去？'},
      {k:'D',text:'老實說，教會利益和神的呼召有時候會衝突，這個張力我沒有容易的答案。'}
    ],
    responses:{
      A:'這個捨不得是真實的，也是健康的。但安提阿教會最終選擇了放手——這需要相信神會補足。',
      B:'這是使命優先的信念。安提阿教會因為這個決定，成為初代教會最重要的宣教基地。',
      C:'辨別是必要的。這個呼召是在「禁食禱告」的群體中發生的，集體的辨別讓它更可靠。',
      D:'這個張力是真實的。安提阿的故事提供了一個方向：以神的國為優先。'
    },
    reflectionTitle:'放手的勇氣',
    reflection:'安提阿教會把最好的人送出去——這是一種「以神的國為優先」的放手。\n\n你生命中有沒有一次，你需要放開一個人、一個機會、或一個計畫，因為你知道那是神要你做的？那個放手的感覺是什麼？',
    baseItem:{emoji:'⛵',name:'宣教的船帆',desc:'「他們既被聖靈差遣，就下到西流基，從那裡坐船往塞浦路斯去。」',slot:'bg'},
    bonusItem:{emoji:'🧙',name:'宣教者的外袍',desc:'「於是禁食禱告，按手在他們頭上，就打發他們去了。」',slot:'body'}
  },

  // ── 使徒行傳 14 ──
  {
    chapter:14, sceneEmoji:'🪨',
    readTime:4,
    guide:{
      intro:'第14章記錄了保羅第一次宣教旅程中最戲劇性的高低起伏——在路司得從被當神拜，到被石頭打幾乎致死，再爬起來繼續走。這一章也包含了一句讓人深思的話：「我們進入神的國，必須經歷許多艱難。」',
      outline:[
        {nodes:'1-7節', text:'以哥念——猶太人和外邦人分裂，保羅行神蹟，最終逃往路司得'},
      {nodes:'8-18節', text:'路司得——保羅醫好瘸腿人，群眾要拜他們為神，保羅極力阻止'},
      {nodes:'19-20節', text:'猶太人來煽動群眾，保羅被石頭打拖出城外，爬起來繼續走'},
      {nodes:'21-23節', text:'回程堅固各教會，任命長老，說「必須經歷艱難進神的國」'},
      {nodes:'24-28節', text:'回到安提阿，報告神藉他們所行的事，特別是外邦人開了信道的門'}
      ],
      focus:'今日情境題聚焦在 8-20節——路司得的高峰與低谷，從被當神拜到被石頭打。'
    },
    verse:'「我們進入神的國，必須經歷許多艱難。」',
    verseRef:'—— 使徒行傳 14:22',
    scene:'在路司得，群眾因為保羅行了神蹟，要拜他們為神。保羅極力阻止說「我們也是人！」但風向一轉，有人煽動群眾，把保羅用石頭打，拖出城外，以為他死了。',
    q:'保羅剛被人當神拜，轉眼間就被石頭打到昏死——這種劇烈的起伏，你覺得對一個傳道者最大的考驗是什麼？',
    choices:[
      {k:'A',text:'被高舉的時候不驕傲，比被打擊的時候不灰心更難。'},
      {k:'B',text:'被石頭打後還能繼續回城傳道，這需要超越人性的能力。'},
      {k:'C',text:'群眾的評價這麼不穩定，這讓我想到不能把身份建立在別人的認可上。'},
      {k:'D',text:'老實說，被石頭打完還繼續——我不確定我能做到這樣。'}
    ],
    responses:{
      A:'驕傲的試探往往在成功時，不在失敗時。保羅在路司得的反應——「我也是人！」——顯示他早就有這個準備。',
      B:'第20節說他「起來，走進城去」——這幾乎是超自然的。「靠著那加給我力量的，凡事都能做」，這裡是最真實的實踐。',
      C:'當日他是神，明日他是罪人——群眾的評價從來不是穩固的根基。',
      D:'這個誠實很珍貴。保羅也不是天生就能這樣——他是在許多苦難中被塑造的。'
    },
    reflectionTitle:'高峰與低谷',
    reflection:'保羅在同一個城市，先被當神拜，後被石頭打——然後爬起來繼續走。\n\n你生命中有沒有一個「從高峰跌到低谷」的時刻？那個過程讓你對神、對自己，有什麼不同的認識？',
    baseItem:{emoji:'🪨',name:'路司得的石頭',desc:'「門徒正圍著他，他就起來，走進城去。」',slot:'hand'},
    bonusItem:{emoji:'🛡️',name:'堅忍的盾牌',desc:'「我們進入神的國，必須經歷許多艱難」',slot:'hand'}
  },

  // ── 使徒行傳 15 ──
  {
    chapter:15, sceneEmoji:'🕊️',
    readTime:5,
    guide:{
      intro:'第15章是早期教會最關鍵的一次會議——耶路撒冷會議。外邦人信主了，但要不要受割禮、守摩西律法才算得救？這場辯論決定了福音是「因信稱義」還是「靠律法行為」。彼得、雅各、保羅、巴拿巴各自發聲，最後拍板：「我們得救乃是因主耶穌的恩」。',
      outline:[
        {nodes:'1-5節', text:'有人主張外邦人必須受割禮，保羅、巴拿巴與他們大大辯論，眾人定規上耶路撒冷'},
        {nodes:'6-11節', text:'✦ 彼得起來見證——神早已揀選外邦人，得救是因主耶穌的恩'},
        {nodes:'12-21節', text:'雅各引先知書定案——不可難為外邦人，只要禁戒幾件不可少的事'},
        {nodes:'22-35節', text:'寫信差人下安提阿，眾人因信上安慰的話就歡喜了'},
        {nodes:'36-41節', text:'保羅與巴拿巴為馬可起了爭論，甚至彼此分開，各走各路繼續宣教'}
      ],
      focus:'今日情境題聚焦在 6-11節——彼得在會議中起身見證，「得救是因主耶穌的恩」。'
    },
    verse:'「我們得救乃是因主耶穌的恩，和他們一樣，這是我們所信的。」',
    verseRef:'—— 使徒行傳 15:11',
    scene:'耶路撒冷會議現場，辯論已經多時。彼得起身說話：神早已揀選外邦人，賜聖靈給他們，正如給我們一樣。為什麼還要把祖宗和我們都不能負的軛，放在門徒的頸項上呢？',
    q:'彼得說「祖宗和我們所不能負的軛」——一個連自己都背不起的擔子，卻要求別人背。你生命中有沒有這種「自己做不到、卻拿來要求別人」的時刻？',
    choices:[
      {k:'A',text:'有，我會用比自己更高的標準要求家人或同事——想到就有點臉紅。'},
      {k:'B',text:'我比較常反過來：對別人很寬，對自己很嚴。'},
      {k:'C',text:'我以為「高標準」是好事，原來壓到人不能負荷就變成軛了。'},
      {k:'D',text:'老實說，我也常忘記自己是「因恩得救」，不知不覺又靠行為。'}
    ],
    responses:{
      A:'彼得敢在眾人面前說「我們也負不起」——這份誠實鬆開了當時整個教會的張力。今天能不能試著對某個人說一句「這個我自己也做不到，不勉強你」？',
      B:'對自己嚴是負責，對別人寬是恩典——這組合其實很接近神對你的方式。只是別忘了，神對你也是寬的，不只對別人。',
      C:'軛是農具，套上去是要拉車、不是壓死人。耶穌說「我的軛是容易的」——這章告訴你，分得出哪個是祂的、哪個是人加的。下次當你又覺得「我應該再多做一點」的時候，先停一下問自己：「這個重擔，是耶穌給我的，還是我自己疊上去的？」',
      D:'這個提醒值得記下來。下次抓到自己又在「靠表現」的時候，輕輕跟自己說一句：「我是因恩得救的，跟別人一樣。」'
    },
    reflectionTitle:'恩典的軛',
    reflection:'耶路撒冷會議的核心問題不是「外邦人要不要遵守律法」，而是「我們到底是怎麼得救的」。彼得一句「我們得救乃是因主耶穌的恩」拍板定案——救恩從來不是行為的成績單，是恩典的禮物。\n\n你今天身上背的，哪些是神給你的軛、哪些是自己（或別人）加上去的？分得出來嗎？',
    baseItem:{emoji:'🕊️',name:'白白的救恩',desc:'「我們得救乃是因主耶穌的恩，和他們一樣，這是我們所信的」',slot:'body'},
    bonusItem:{emoji:'📜',name:'耶路撒冷的書信',desc:'「因為聖靈和我們定意不將別的重擔放在你們身上」',slot:'hand'}
  },

  // ── 使徒行傳 16 ──
  {
    chapter:16, sceneEmoji:'🎵',
    readTime:5,
    guide:{
      intro:'第16章是保羅第二次宣教旅程的轉折點——福音從亞洲跨越到歐洲。聖靈的帶領有時是透過關閉某扇門來顯明的。這章也記錄了歐洲第一批信徒的誕生，以及一場改變監獄的半夜禱告。',
      outline:[
        {nodes:'1-5節', text:'提摩太加入團隊，各教會信心漸增'},
      {nodes:'6-10節', text:'聖靈禁止往亞西亞，馬其頓異象——「來幫助我們！」'},
      {nodes:'11-15節', text:'腓立比——呂底亞和全家信主，歐洲第一批基督徒'},
      {nodes:'16-24節', text:'趕出占卜的鬼，被捕、鞭打、關入監獄'},
      {nodes:'25-34節', text:'半夜禱告唱詩、地震、鐵鏈脫落、禁子一家信主 ✦'},
      {nodes:'35-40節', text:'保羅以羅馬公民身份要求道歉後離開'}
      ],
      focus:'今日情境題聚焦在 25-34節——半夜監獄裡的那首詩歌，和它帶來的連鎖反應。'
    },
    verse:'「約在半夜，保羅和西拉禱告唱詩讚美神，眾囚犯也側耳而聽。」',
    verseRef:'—— 使徒行傳 16:25',
    scene:'保羅和西拉在腓立比傳福音，被人誣告，遭到鞭打，關進監獄，腳被夾在木狗裡。但在最黑暗的半夜，他們不是哭泣，而是禱告唱詩——然後地震，鐵鏈脫落，門全開了。',
    q:'背部帶著鞭傷，腳被夾住，在半夜的監獄裡——保羅和西拉選擇唱詩。你覺得這種「在苦難中讚美」是怎麼可能發生的？',
    choices:[
      {k:'A',text:'這不是正常人能做到的——一定是聖靈在他們裡面做了什麼特別的事。'},
      {k:'B',text:'他們已經習慣了苦難，知道神會翻轉——所以讚美是一種信心的宣告。'},
      {k:'C',text:'也許唱詩本身就是他們抵擋絕望的方式——不是因為感覺好，而是選擇不讓黑暗說了算。'},
      {k:'D',text:'老實說，我在苦難中很難讚美——這個故事讓我又羨慕又慚愧。'}
    ],
    responses:{
      A:'保羅後來說「我靠著那加給我力量的」——這種在極限中的讚美，確實超越了人的自然反應。',
      B:'他們不是因為感覺好而唱，而是因為知道神是誰而唱——這種根植在真理上的讚美，最難也最穩固。',
      C:'讚美有時是一種屬靈的爭戰。「眾囚犯也側耳而聽」——他們的讚美連監獄裡的人都被吸引了。',
      D:'但這個故事不是在定罪我們，而是在邀請我們：下次黑暗來臨，試試看開口讚美，哪怕聲音很小。'
    },
    reflectionTitle:'黑夜中的歌聲',
    reflection:'「眾囚犯也側耳而聽」——他們的讚美影響了整個監獄，最後禁子一家信主。\n\n你有沒有一個「黑夜裡的歌聲」的時刻——在最難的處境中，你選擇了感謝或讚美？那個經歷對你、對周圍的人，有什麼影響？',
    baseItem:{emoji:'🎵',name:'半夜的詩歌',desc:'「禱告唱詩讚美神，眾囚犯也側耳而聽」',slot:'hat'},
    bonusItem:{emoji:'⛓️',name:'脫落的鐵鏈',desc:'「忽然，地大震動，甚至監牢的地基都搖動了，監門立刻全開，眾囚犯的鎖鍊也都鬆開了。」',slot:'bg'}
  },

  // ── 使徒行傳 17 ──
  {
    chapter:17, sceneEmoji:'🏛️',
    readTime:4,
    guide:{
      intro:'第17章記錄了保羅面對三種截然不同的聽眾：帖撒羅尼迦的猶太人（激烈反對）、庇哩亞人（查考聖經）、雅典的哲學家（好奇但輕視）。保羅在亞略巴古的演講是整本使徒行傳中最具文化對話意味的一段。',
      outline:[
        {nodes:'1-9節', text:'帖撒羅尼迦——在會堂講道三個安息日，猶太人嫉妒引起暴動'},
      {nodes:'10-15節', text:'庇哩亞——庇哩亞人天天查考聖經，許多人信主'},
      {nodes:'16-21節', text:'雅典——保羅看見滿城偶像心裡著急，在會堂和市場講道'},
      {nodes:'22-31節', text:'亞略巴古演講——從「未識之神」的祭壇切入，宣講創造主和復活'},
      {nodes:'32-34節', text:'有人嘲笑，有人要再聽，少數人信主（包括亞略巴古的官狄奧尼修）'}
      ],
      focus:'今日情境題聚焦在 22-31節——保羅如何從對方的文化找到切入點，把福音帶進完全不同的世界觀。'
    },
    verse:'「雅典人哪，我看你們凡事很敬畏鬼神。我遊行的時候，觀看你們所敬拜的，遇見一座壇，上面寫著『未識之神』。」',
    verseRef:'—— 使徒行傳 17:22-23',
    scene:'保羅在雅典等候同伴，看見滿城都是偶像，心裡著急。他在亞略巴古對哲學家們演講，從「未識之神」的祭壇切入，引用希臘詩人的話，把福音帶進完全不同的文化框架裡。',
    q:'保羅沒有說「你們都錯了」，而是從他們的文化找到切入點。如果你要向一個完全不信神的朋友分享信仰，你會怎麼開始？',
    choices:[
      {k:'A',text:'從他們的需要或痛苦出發——找到人生中那個「未識之神」的空缺。'},
      {k:'B',text:'直接分享我自己的改變——不講道理，只說我的故事。'},
      {k:'C',text:'老實說我不太敢開口，怕說錯或引起衝突。'},
      {k:'D',text:'先成為朋友，讓生命的樣式說話，不急著用嘴巴傳福音。'}
    ],
    responses:{
      A:'這正是保羅在雅典的策略——找到他們心裡那個「神留下的空缺」。每個人心裡都有一個「未識之神」的祭壇。',
      B:'這也是很有力量的方式。個人見證往往比論證更難反駁——因為這是你真實經歷的事。',
      C:'這個誠實很珍貴。保羅在雅典也有人嘲笑他。不怕被誤解，是傳福音必要的代價之一。',
      D:'這是耐心的愛——先贏得關係，再說話。保羅在雅典是短暫的，但很多時候信仰是在長期關係中傳遞的。'
    },
    reflectionTitle:'未識之神',
    reflection:'保羅說「你們所不認識而敬拜的，我現在告訴你們」——他從他們的世界出發，而不是強迫他們進入他的世界。\n\n你生命中有沒有一個「未信者」，你一直想跟他分享信仰？你覺得他心裡的「未識之神」是什麼形狀的？',
    baseItem:{emoji:'🗽',name:'亞略巴古的石頭',desc:'「你們所不認識而敬拜的，我現在告訴你們」',slot:'hand'},
    bonusItem:{emoji:'📜',name:'雅典的辯論書',desc:'「保羅站在亞略‧巴古當中，說：『眾位雅典人哪，我看你們凡事很敬畏鬼神。』」',slot:'hat'}
  },

  // ── 使徒行傳 18 ──
  {
    chapter:18, sceneEmoji:'🏠',
    readTime:4,
    guide:{
      intro:'第18章記錄了保羅在哥林多的長期服事——這是他宣教旅程中少數住超過一年的地方。神夜間對保羅說「不要怕……有我與你同在」，這句話出現在他最想離開的時刻。這章也介紹了重要同工亞居拉和百基拉。',
      outline:[
        {nodes:'1-4節', text:'到哥林多，遇見帳棚匠亞居拉和百基拉，一起工作傳道'},
      {nodes:'5-8節', text:'西拉和提摩太來到，猶太人反對，保羅轉向外邦人'},
      {nodes:'9-11節', text:'神夜間對保羅說「不要怕……有我與你同在」——住了一年半 ✦'},
      {nodes:'12-17節', text:'被告上亞該亞方伯迦流，迦流不受理，拒絕干涉宗教事務'},
      {nodes:'18-23節', text:'保羅離開哥林多，帶百基拉和亞居拉到以弗所，自己回安提阿'},
      {nodes:'24-28節', text:'亞波羅在以弗所講道，百基拉和亞居拉為他補充更完整的真道'}
      ],
      focus:'今日情境題聚焦在 9-11節——神選在保羅最軟弱、最想離開的時刻說「不要怕……有我與你同在」。'
    },
    verse:'「不要怕，只管講，不要閉口，有我與你同在，必沒有人下手害你，因為在這城裡我有許多的百姓。」',
    verseRef:'—— 使徒行傳 18:9-10',
    scene:'保羅在哥林多遇見帳棚匠亞居拉和百基拉，成為同工，一起工作一起傳道。但當地人激烈反對，保羅心生退意。神夜間對他說話：「不要怕，只管講……有我與你同在」。',
    q:'神對保羅說「有我與你同在」——這句話是在他最勇敢的時候說的，還是在他最想放棄的時候？為什麼這個時間點讓你有感？',
    choices:[
      {k:'A',text:'神在我最軟弱的時候靠近——這讓我想到祂的恩典在軟弱上顯得完全。'},
      {k:'B',text:'神不等我表現好才來鼓勵我，這讓我覺得被完全接納。'},
      {k:'C',text:'我也常常需要這樣的聲音——不是在得勝的時候，而是在想放棄的時候。'},
      {k:'D',text:'我羨慕保羅能直接聽到神說話，我有時候不知道神有沒有在跟我說話。'}
    ],
    responses:{
      A:'「我的能力是在人的軟弱上顯得完全」——這節話在哥林多的故事裡有了具體的場景。神的同在不是獎勵，而是禮物。',
      B:'這是恩典最深刻的定義之一：神在我們還不夠好的時候，就已經同在了。',
      C:'保羅這個時刻的軟弱讓他更真實。聖經沒有隱藏這些掙扎，因為神的故事是在真實人性中展開的。',
      D:'神的聲音不只在異象中。亞居拉和百基拉的出現、神夜間的話——這些都是祂的聲音。有時候同工的陪伴也是神說話的方式。'
    },
    reflectionTitle:'同在的時機',
    reflection:'神選擇在保羅「最想離開」的時刻說：「不要懼怕，有我與你同在。」\n\n你有沒有一個「最想放棄」的時刻，後來發現神其實在那裡？那個時刻讓你對「神的同在」有什麼不同的理解？',
    baseItem:{emoji:'🪡',name:'帳棚匠的線軸',desc:'「保羅因與他們同業，就和他們同住做工。」',slot:'hand'},
    bonusItem:{emoji:'🌙',name:'夜間的應許',desc:'「有我與你同在，必沒有人下手害你，因為在這城裡我有許多的百姓。」',slot:'hat'}
  },

  // ── 使徒行傳 19 ──
  {
    chapter:19, sceneEmoji:'🔥',
    readTime:5,
    guide:{
      intro:'第19章是保羅在以弗所的兩年多服事，也是整個宣教旅程中神蹟最集中、影響最深遠的一段。這章以一場城市暴動結束——銀匠底米丟因為生意受影響，煽動群眾對抗保羅。信仰真的改變了一座城市的消費行為。',
      outline:[
        {nodes:'1-7節', text:'發現只受了約翰的洗的門徒，為他們施洗並按手，聖靈降下'},
      {nodes:'8-10節', text:'在會堂講道三個月，後轉到推喇奴的學房，持續兩年'},
      {nodes:'11-20節', text:'神藉保羅行特別神蹟，假冒趕鬼者被鬼打傷，信主者燒毀邪術書籍 ✦'},
      {nodes:'21-22節', text:'保羅計劃往馬其頓、亞該亞，再往耶路撒冷，最後去羅馬'},
      {nodes:'23-41節', text:'銀匠底米丟煽動暴動，城裡大亂，最後被書記官平息'}
      ],
      focus:'今日情境題聚焦在 11-20節——信仰帶來真實的生命改變，那些燒掉邪術書籍的人付上了真實的代價。'
    },
    verse:'「主的道大大興旺，而且得勝，就是這樣。」',
    verseRef:'—— 使徒行傳 19:20',
    scene:'在以弗所，許多人信主，把以前用的邪術書籍拿出來當眾燒掉，估計價值五萬塊錢。同時，銀匠底米丟煽動暴動，因為保羅的傳道讓狄阿拿女神的偶像賣不出去，影響了他的生意。',
    q:'底米丟說「這保羅誘惑許多人，說人手所做的不是神」——信仰真的改變了人的消費行為和生活方式。你的信仰有沒有讓你在某件事上「損失」過？',
    choices:[
      {k:'A',text:'有——我因為信仰放棄過一些利益或機會，雖然當時很掙扎。'},
      {k:'B',text:'我覺得信仰應該讓人的生命更豐盛，不太確定「損失」是不是正常的。'},
      {k:'C',text:'那些以弗所人燒掉書的勇氣讓我佩服，我不確定自己做得到。'},
      {k:'D',text:'老實說，我的信仰好像還沒有真正影響過我的錢包或利益。'}
    ],
    responses:{
      A:'這種損失本身就是信仰真實的見證。耶穌說「凡為我喪掉生命的，必得著生命」——這不只是比喻。',
      B:'豐盛是真的，但不是沒有代價。耶穌也說「叫地上太平？我來，不是叫地上太平，乃是叫地上動刀兵」——跟隨祂有時候意味著衝突。',
      C:'那些書是他們的「財產」，燒掉是真實的捨棄。信仰的代價不是抽象的——那天以弗所有煙從廣場升起。',
      D:'這是很誠實的反思。信仰如果沒有讓任何事情改變，也許值得問問：我真的在跟隨嗎？'
    },
    reflectionTitle:'信仰的代價',
    reflection:'那些以弗所人燒掉邪術書籍——那不只是宗教行為，那是真實的財物損失。\n\n你的信仰有沒有讓你做過一個「代價很高」的決定？那個決定讓你對信仰有什麼更深的理解？',
    baseItem:{emoji:'🔥',name:'以弗所的火焰',desc:'「平素行邪術的，也有許多人把書拿來，堆積在眾人面前焚燒。他們算計書價，便知道共合五萬塊錢。」',slot:'bg'},
    bonusItem:{emoji:'✨',name:'尊大的名',desc:'「凡住在以弗所的，無論是猶太人，是希臘人，都知道這事，也都懼怕；主耶穌的名從此就尊大了。」',slot:'hand'}
  },

  // ── 使徒行傳 20 ──
  {
    chapter:20, sceneEmoji:'🌊',
    readTime:4,
    guide:{
      intro:'第20章記錄了保羅宣教旅程中最感性的一個片段——在米利都與以弗所長老的告別。保羅知道自己此去必有苦難，但他選擇不以性命為念。這段告別演說是整本使徒行傳中保羅最完整的自我剖白。',
      outline:[
        {nodes:'1-6節', text:'離開以弗所，經過馬其頓和希臘，往耶路撒冷方向走'},
      {nodes:'7-12節', text:'在特羅亞——保羅講道到半夜，少年人猶推古睡著墜樓，保羅使他復活'},
      {nodes:'13-16節', text:'從亞朔走路到米利都，保羅趕路盼望在五旬節前到耶路撒冷'},
      {nodes:'17-27節', text:'召以弗所長老來，述說自己服事的心志和即將面臨的苦難'},
      {nodes:'28-35節', text:'囑咐長老牧養教會，警告必有豺狼進入，要效法自己親手做工'},
      {nodes:'36-38節', text:'跪下禱告，眾人抱著保羅的頸項哭泣，送他上船'}
      ],
      focus:'今日情境題聚焦在 22-24節——保羅說「我去是被捆綁，但我不以性命為念，只要行完我的路程」。'
    },
    verse:'「現在我往耶路撒冷去，心甚迫切，不知道在那裡要遇見甚麼事；但知道聖靈在各城裡向我指證，說有捆鎖與患難等待我。」',
    verseRef:'—— 使徒行傳 20:22-23',
    scene:'保羅在米利都與以弗所的長老們告別。他知道此去必有苦難，但他說「我卻不以性命為念……只要行完我的路程」。這是一段充滿情感的告別——眾人抱著保羅的頸項哭泣。',
    q:'保羅說「我不以性命為念，只要完成主交給我的使命」——你有沒有什麼事情，是你「明知代價很高，卻仍然願意去做」的？',
    choices:[
      {k:'A',text:'有——那是一種清楚的呼召，代價讓我害怕，但使命感更大。'},
      {k:'B',text:'我還沒有遇過這樣清晰的時刻，我不確定自己會怎麼選。'},
      {k:'C',text:'我很佩服保羅這種決心，但我也覺得珍惜自己的生命是正確的。'},
      {k:'D',text:'「完成路程」這個意象讓我想想——我的人生路程是什麼？'}
    ],
    responses:{
      A:'這種清楚是很珍貴的。保羅的勇氣不是來自不在乎自己，而是來自比性命更確定的事——他知道他的呼召。',
      B:'不確定不是失敗。保羅也是在許多年的跟隨和苦難中才到達這種清晰。呼召是在路上被確認的，不是在出發前就完全明白的。',
      C:'這個張力是真實的。保羅不是不愛自己，他說「我不以性命為念」——這是一種把生命主權交給神的宣告，不是輕視生命。',
      D:'「行完我的路程」——保羅對自己的使命有清楚的認識。你的路程是什麼，這是一個值得靜下來問的問題。'
    },
    reflectionTitle:'完成路程',
    reflection:'「只要行完我的路程，成就主耶穌所託付我的職事」——保羅對自己的使命有清楚的圖像。\n\n如果你的人生是一段「路程」，你現在走在哪裡？你對終點的樣子有沒有一些想像？',
    baseItem:{emoji:'🌊',name:'米利都的海風',desc:'「眾人痛哭，抱著保羅的頸項，和他親嘴。」',slot:'bg'},
    bonusItem:{emoji:'🧭',name:'旅人的指南針',desc:'「我卻不以性命為念，也不看為寶貴，只要行完我的路程，成就我從主耶穌所領受的職事，證明神恩惠的福音。」',slot:'hand'}
  },

  // ── 使徒行傳 21 ──
  {
    chapter:21, sceneEmoji:'⚓',
    readTime:4,
    guide:{
      intro:'第21章記錄了保羅義無反顧前往耶路撒冷的旅程。沿路每個地方的信徒都在勸他不要去——先知亞迦布用戲劇性的動作預言他將被捆綁。但保羅說「就是死在耶路撒冷也是願意的」。他的到來立刻引發了耶路撒冷的衝突。',
      outline:[
        {nodes:'1-9節', text:'經過哥士、羅底、巴大喇、推羅，在推羅信徒家住七天，眾人勸他不要去'},
      {nodes:'10-14節', text:'到凱撒利亞，先知亞迦布用腰帶捆綁自己預言，眾人痛哭勸阻'},
      {nodes:'15-16節', text:'保羅說「我為主耶穌的名，不但被人捆綁，就是死在耶路撒冷也是願意的」，眾人不再勸 ✦'},
      {nodes:'17-26節', text:'到耶路撒冷，雅各和長老接待，建議保羅行潔淨禮化解誤會'},
      {nodes:'27-36節', text:'亞西亞的猶太人在聖殿挑動群眾，保羅被拖出聖殿，幾乎被打死'},
      {nodes:'37-40節', text:'千夫長逮捕，保羅用希臘話和千夫長說話，獲准向群眾說話'}
      ],
      focus:'今日情境題聚焦在 10-14節——眾人的眼淚和勸阻，保羅都不為所動。信心還是固執，怎麼分辨？'
    },
    verse:'「我們和那本地的人聽見這話，都苦勸保羅不要上耶路撒冷去。」',
    verseRef:'—— 使徒行傳 21:12',
    scene:'保羅一路往耶路撒冷，沿途每個地方的信徒都在勸他不要去。先知亞迦布把保羅的腰帶捆住自己，說「猶太人在耶路撒冷，要如此捆綁這腰帶的主人，把他交在外邦人手裡」。但保羅說：「我為主耶穌的名，不但被人捆綁，就是死在耶路撒冷也是願意的。」',
    q:'眾人的眼淚和勸阻，保羅都不為所動。你覺得在「眾人反對，但你確信是神旨意」的時候，要怎麼分辨是固執還是信心？',
    choices:[
      {k:'A',text:'如果禱告後仍然有平安，就算眾人反對，那通常是神在引導。'},
      {k:'B',text:'眾人的勸阻本身也可能是神的保護，不能完全忽視。'},
      {k:'C',text:'這種情況很難分辨——我自己可能會被眾人的眼淚說服。'},
      {k:'D',text:'保羅是使徒，他有特別的啟示；我不確定普通信徒也能有這樣的確信。'}
    ],
    responses:{
      A:'內心的平安是重要的指標。保羅的「甘心」不是衝動，而是建立在長期禱告和呼召確認上的。',
      B:'這個角度也很重要。聖經沒有說眾人都錯了——保羅承認他們的心意，「聽見這話，我們就苦勸他」。愛有時候是勸阻。',
      C:'這個誠實很珍貴。眼淚的力量是真實的。但保羅說「你們為什麼這樣哭，叫我心碎呢？」——他感受到了，但仍然選擇前行。',
      D:'保羅的確有特別的呼召，但「在確信中前行，即使眾人不理解」這個功課，是每個信徒都可能面對的。'
    },
    reflectionTitle:'確信與勸阻',
    reflection:'保羅說「你們為什麼這樣哭，叫我心碎呢？」——他感受到眾人的眼淚，但仍然前行。\n\n你有沒有一次，在眾人反對的情況下，仍然選擇了你確信是對的事？那個過程是什麼感覺？',
    baseItem:{emoji:'⚓',name:'凱撒利亞的錨',desc:'「我為主耶穌的名，不但被人捆綁，就是死在耶路撒冷也是願意的。」',slot:'hand'},
    bonusItem:{emoji:'🎗️',name:'亞迦布的腰帶',desc:'「聖靈說：猶太人在耶路撒冷，要如此捆綁這腰帶的主人，把他交在外邦人手裡。」',slot:'hat'}
  },

  // ── 使徒行傳 22 ──
  {
    chapter:22, sceneEmoji:'✋',
    readTime:4,
    guide:{
      intro:'第22章是保羅在耶路撒冷台階上的自我申辯——他用希伯來話讓憤怒的群眾安靜下來，然後述說自己從逼迫者到使徒的完整得救故事。這是整本使徒行傳中保羅第一次完整述說自己的見證。',
      outline:[
        {nodes:'1-5節', text:'開場——我是猶太人，在迦瑪列門下受教，曾逼迫這道的人'},
      {nodes:'6-11節', text:'大馬士革路上——耀眼的光、倒在地上、「掃羅，你為何逼迫我？」'},
      {nodes:'12-16節', text:'亞拿尼亞來幫助他，說「起來，求告他的名受洗，洗去你的罪」 ✦'},
      {nodes:'17-21節', text:'回耶路撒冷在聖殿禱告時的異象——主說「你去吧，我要差你遠去外邦人那裡」'},
      {nodes:'22-29節', text:'群眾聽到「外邦人」就大叫，千夫長要鞭打他，保羅說出羅馬公民身份'},
      {nodes:'30節', text:'千夫長吩咐祭司長和公會集會，要查明保羅被告的緣故'}
      ],
      focus:'今日情境題聚焦在整段見證——保羅如何在最危險的時刻，選擇分享自己的得救故事。'
    },
    verse:'「現在你為甚麼耽延呢？起來，求告他的名受洗，洗去你的罪。」',
    verseRef:'—— 使徒行傳 22:16',
    scene:'保羅在耶路撒冷被捕，站在台階上向憤怒的群眾為自己申辯。他用希伯來話說話，眾人安靜下來。保羅述說自己從逼迫者到信徒的親身經歷——他的得救見證。',
    q:'保羅在最危險的時刻，選擇分享自己的得救見證。你上一次分享自己信仰故事是什麼時候？',
    choices:[
      {k:'A',text:'我很少分享，不知道從哪裡開始，也怕對方不感興趣。'},
      {k:'B',text:'我的故事好像不夠戲劇性，沒有保羅那種大轉變。'},
      {k:'C',text:'我分享過，但更多是在已經信主的朋友圈裡，對非信徒比較難開口。'},
      {k:'D',text:'我覺得見證是很個人的事，需要對的時機和對的人。'}
    ],
    responses:{
      A:'保羅的見證結構很簡單：我以前是什麼樣的人、發生了什麼事、我現在是什麼樣的人。這個結構每個人都可以用。',
      B:'「不夠戲劇性」是很多人的誤會。最有力量的見證不是最戲劇性的，而是最真實的。你的故事，就是你的故事。',
      C:'這是很多信徒的狀態。保羅在最不安全的地方說出他的故事——那種勇氣是可以慢慢操練的。',
      D:'這個謹慎是智慧，不是膽怯。見證確實需要關係和時機。但有時候「等待對的時機」也可能是一直不開口的藉口。'
    },
    reflectionTitle:'你的故事',
    reflection:'保羅的見證包含三個部分：我以前是怎樣的人、神在哪個時刻相遇了我、我現在是怎樣的人。\n\n試著用這個框架想想你的故事——你願意把它寫下來嗎，哪怕只是給自己看？',
    baseItem:{emoji:'🎤',name:'台階上的麥克風',desc:'「諸位父兄請聽，我現在對你們分訴。」',slot:'hand'},
    bonusItem:{emoji:'💧',name:'洗禮的水',desc:'「起來，求告他的名受洗，洗去你的罪」',slot:'bg'}
  },

  // ── 使徒行傳 23 ──
  {
    chapter:23, sceneEmoji:'🌙',
    readTime:4,
    guide:{
      intro:'第23章充滿了混亂與轉折——公會的爭論、暗殺陰謀、緊急轉移。但在這一切混亂的中心，有一個安靜的時刻：「當夜，主站在保羅旁邊說：放心吧！」這句話出現在最孤單最混亂的那晚。',
      outline:[
        {nodes:'1-5節', text:'保羅在公會說話，大祭司命人打他，保羅回嘴，後來道歉'},
      {nodes:'6-10節', text:'保羅利用法利賽人和撒都該人的神學矛盾，引發公會內部大爭論'},
      {nodes:'11節', text:'當夜，主站在保羅旁邊，說：「放心吧！你怎樣在耶路撒冷為我作見證，也必怎樣在羅馬為我作見證。」 ✦'},
      {nodes:'12-22節', text:'超過四十人起誓暗殺保羅，保羅的外甥得知後報告千夫長'},
      {nodes:'23-30節', text:'千夫長秘密安排470人護送保羅連夜前往凱撒利亞'},
      {nodes:'31-35節', text:'到凱撒利亞，巡撫腓力斯接到信，等候原告來到後再審問'}
      ],
      focus:'今日情境題聚焦在第11節——神選在最混亂孤單的那晚，站在保羅旁邊說話。'
    },
    verse:'「當夜，主站在保羅旁邊，說：放心吧！你怎樣在耶路撒冷為我作見證，也必怎樣在羅馬為我作見證。」',
    verseRef:'—— 使徒行傳 23:11',
    scene:'保羅在公會受審，被人打了，大聲喊叫，法利賽人和撒都該人互相爭論，場面混亂。士兵把他帶回營裡。就在那天晚上，最孤單最混亂的時刻，主站在他旁邊說話了。',
    q:'「當夜，主站在保羅旁邊」——不是在得勝的那天，而是在最混亂孤單的那晚。你有沒有在「最低谷的那夜」感受到神的靠近？',
    choices:[
      {k:'A',text:'有過——那種靠近不是解決問題，而是一種「有人陪著我」的真實感。'},
      {k:'B',text:'我在低谷的時候反而感覺神很遠，這讓我羨慕保羅的經歷。'},
      {k:'C',text:'我不確定我有沒有注意到，也許神在那裡，但我太慌亂了。'},
      {k:'D',text:'「放心吧」這三個字，我現在就需要聽到。'}
    ],
    responses:{
      A:'「有人陪著我」本身就是最深的安慰。神不一定改變環境，但祂的同在改變了我們在環境中的狀態。',
      B:'這個誠實是禱告的開始。「神啊，我感覺不到祢」本身就是一種向神說話。黑暗不代表神不在——有時候是我們的感官被恐懼遮蔽了。',
      C:'這是很真實的狀態。回頭看的時候，也許那夜有什麼人、什麼話、什麼感受，是神同在的痕跡。',
      D:'「放心吧」——這話是給在患難中的人說的，不是給一切順利的人說的。這句話今天也是給你的。'
    },
    reflectionTitle:'最孤單的那夜',
    reflection:'神選擇在保羅最混亂孤單的夜晚靠近他。\n\n你生命中最孤單的「那一夜」是什麼時候？回頭看，你有沒有看見神曾經在那裡留下的痕跡？',
    baseItem:{emoji:'🌙',name:'暗夜的月光',desc:'「當夜，主站在保羅旁邊說：放心吧！」',slot:'bg'},
    bonusItem:{emoji:'🕊️',name:'平安的應許',desc:'「你怎樣在耶路撒冷為我作見證，也必怎樣在羅馬為我作見證。」',slot:'hat'}
  },

  // ── 使徒行傳 24 ──
  {
    chapter:24, sceneEmoji:'⏳',
    readTime:3,
    guide:{
      intro:'第24章是一場司法程序的緩慢折磨——保羅在腓力斯面前受審，辯護清楚有力，但腓力斯因貪愛錢財而拖延判決。保羅就這樣在等待中度過了整整兩年。等待，有時候是信仰最真實的考驗。',
      outline:[
        {nodes:'1-9節', text:'祭司長和辯士帶著控告來到，以「瘟疫、煽動作亂、污穢聖殿」三項罪名控告'},
      {nodes:'10-21節', text:'保羅為自己辯護——我沒有在聖殿滋事，我信的是律法和先知，只為復活受審'},
      {nodes:'22-23節', text:'腓力斯以「等千夫長來」為由拖延，吩咐看守保羅但給他自由'},
      {nodes:'24-25節', text:'腓力斯和妻子屢次召見保羅，聽到公義、節制、審判時心裡害怕'},
      {nodes:'26-27節', text:'腓力斯盼望保羅賄賂他，屢次召見但始終不判決，兩年後換了繼任者 ✦'}
      ],
      focus:'今日情境題聚焦在兩年的等待——腓力斯說「等我得便」，那個「得便」從來沒有來。'
    },
    verse:'「腓力斯本是詳細曉得這道，就支吾他們說：「且等千夫長呂西亞下來，我要審斷你們的事。」」',
    verseRef:'—— 使徒行傳 24:22',
    scene:'保羅在腓力斯總督面前受審，說到公義、節制、將來的審判，腓力斯心裡害怕，說「等我得便再說」。就這樣，保羅被留在監裡等候，一等就是兩年。',
    q:'保羅在監裡不知道等待的盡頭在哪裡，也許每天都在想「今天會不會有消息？」你有沒有正在經歷一段「不知道要等多久」的等待？',
    choices:[
      {k:'A',text:'有——我最難熬的不是等待本身，而是不知道終點在哪裡。'},
      {k:'B',text:'我覺得等待是神讓我學習某件事的時間，但道理歸道理，等起來還是很難。'},
      {k:'C',text:'腓力斯說「等我得便」讓我有點心寒——有些人永遠不會「得便」的。'},
      {k:'D',text:'保羅在等待中還是能和人說話、服事——我想學習這種在等待中仍然活著的能力。'}
    ],
    responses:{
      A:'「不知道終點」確實是等待中最重的部分。保羅兩年的等待也是這樣。神沒有告訴他「再等730天」——只有一天一天的信靠。',
      B:'道理和感受之間的距離是真實的。知道等待有意義，不代表等待不痛。神也知道這個距離。',
      C:'腓力斯的「得便」從來沒有來。這提醒我們——有些機會窗口是會關閉的，對我們自己也一樣。',
      D:'保羅在等待中仍然傳福音、仍然寫書信。等待不是暫停，是另一種前行的方式。'
    },
    reflectionTitle:'等待中的信心',
    reflection:'保羅在監裡等了兩年，腓力斯始終沒有給他答案。\n\n你現在有沒有一個「不知道要等多久」的事情？在那個等待裡，你有沒有感覺到神也在那個等待的空間裡？',
    baseItem:{emoji:'⏳',name:'兩年的沙漏',desc:'「腓力斯又指望保羅送他銀錢，所以屢次叫他來，和他談論。」',slot:'hand'},
    bonusItem:{emoji:'🤍',name:'無虧的良心',desc:'「我因此自己勉勵，對神對人，常存無虧的良心。」',slot:'hat'}
  },

  // ── 使徒行傳 25 ──
  {
    chapter:25, sceneEmoji:'⚖️',
    readTime:3,
    guide:{
      intro:'第25章記錄了新任巡撫非斯都接手這個燙手山芋。猶太人再次想置保羅於死地，但保羅做了一個決定性的選擇：「我上訴於凱撒！」這個決定最終把他帶到了羅馬——正如神應許的那樣。',
      outline:[
        {nodes:'1-5節', text:'非斯都到任，祭司長控告保羅，非斯都邀他們到凱撒利亞受審'},
      {nodes:'6-12節', text:'審問中保羅清楚申辯，非斯都想討好猶太人，保羅宣告：我上訴於凱撒 ✦'},
      {nodes:'13-22節', text:'亞基帕王和百尼基來訪，非斯都把保羅的案子說給他們聽'},
      {nodes:'23-27節', text:'亞基帕和百尼基大排場蒞臨，非斯都安排保羅在眾人面前陳述'}
      ],
      focus:'今日情境題聚焦在 6-12節——保羅選擇用合法的公民權利保護自己，這是智慧還是信心不足？'
    },
    verse:'「保羅分訴說：「無論猶太人的律法，或是聖殿，或是凱撒，我都沒有干犯。」」',
    verseRef:'—— 使徒行傳 25:8',
    scene:'新任總督非斯都接替腓力斯，猶太人趁機再次控告保羅。保羅面對無根據的控告，決定行使羅馬公民的權利：「我上訴於凱撒！」這個決定最終帶他去到羅馬。',
    q:'保羅用合法的公民權利保護自己，拒絕被不公義的系統吞噬。你覺得用「世俗的法律或制度」來保護自己，和信靠神，這兩者之間有衝突嗎？',
    choices:[
      {k:'A',text:'沒有衝突——神設立了人間的制度，善用它也是智慧。'},
      {k:'B',text:'有點矛盾——真正的信心應該是完全交託，不需要靠人的系統保護自己。'},
      {k:'C',text:'要看情況——有些時候忍受不公義是見證，有些時候抗議才是見證。'},
      {k:'D',text:'保羅上訴凱撒，最後去了羅馬傳福音——神可以用我們的「自保」行為來成就祂的計畫。'}
    ],
    responses:{
      A:'保羅確實這樣做了，而且聖靈沒有阻止他。智慧地使用神設立的制度，本身也是對神的信靠。',
      B:'這個張力是真實的。但「完全交託」不等於「不採取行動」——交託的同時可以盡人事。',
      C:'這個辨別很重要。耶穌被打了不還手，保羅卻說「我是羅馬人，你們這樣打我合法嗎？」——情境不同，回應不同。',
      D:'這是整卷使徒行傳的主題之一：神用人的決定成就祂的旨意。保羅的上訴是他自己的選擇，也是神帶他去羅馬的方式。'
    },
    reflectionTitle:'智慧的自保',
    reflection:'保羅用合法的公民權利保護自己，沒有被動地接受不公義。\n\n你有沒有遇過一個情況，你需要決定「忍受不公義」還是「為自己說話」？你是怎麼判斷的？',
    baseItem:{emoji:'⚖️',name:'凱撒的法庭',desc:'「非斯都和議會商量了，就說：「你既上告於凱撒，可以往凱撒那裡去。」」',slot:'hand'},
    bonusItem:{emoji:'📋',name:'查明無罪的判詞',desc:'「但我查明他沒有犯甚麼該死的罪，並且他自己上告於皇帝，所以我定意把他解去。」',slot:'bg'}
  },

  // ── 使徒行傳 26 ──
  {
    chapter:26, sceneEmoji:'👑',
    readTime:4,
    guide:{
      intro:'第26章是保羅在亞基帕王面前最完整、最有力的見證陳述。他的故事說得如此精彩，連王都說出了那句著名的話：「你想少微一勸，便叫我作基督徒啊！」保羅的回答展現了他對每一個人得救的深切渴望。',
      outline:[
        {nodes:'1-3節', text:'保羅獲准說話，感謝亞基帕王熟悉猶太風俗和難題'},
      {nodes:'4-11節', text:'我的過去——從小是嚴格的法利賽人，曾激烈逼迫基督徒'},
      {nodes:'12-18節', text:'大馬士革路上——光比太陽更亮，主的聲音，蒙召成為外邦人的使徒'},
      {nodes:'19-23節', text:'我的服從——從大馬士革到耶路撒冷到外邦，只傳律法和先知所說的'},
      {nodes:'24-29節', text:'非斯都說「你瘋了」，亞基帕說「你想少微一勸，便叫我作基督徒啊」，保羅的回應 ✦'},
      {nodes:'30-32節', text:'眾人退去後，都說「這人沒有犯甚麼死罪或下監的罪」'}
      ],
      focus:'今日情境題聚焦在 24-29節。亞基帕那句話，和合本小字註另有一種譯法：「你這樣勸我，幾乎叫我作基督徒了。」他心裡怎麼想，經文沒有說；經文清楚寫下的，是保羅的回答——無論少勸多勸，他都求神叫聽的人像他一樣。'
    },
    verse:'「亞基帕王啊，你信先知嗎？我知道你是信的。亞基帕對保羅說：你想少微一勸，便叫我作基督徒啊！」',
    verseRef:'—— 使徒行傳 26:27-28',
    scene:'保羅在亞基帕王面前分享他的見證——從逼迫者到蒙召者的完整故事。他說得如此有力，連王都說「你想少微一勸，便叫我作基督徒啊！」保羅回答：「無論是少勸是多勸，我向神所求的，不但你一個人，就是今天一切聽我的，都要像我一樣，只是不要像我有這些鎖鍊。」',
    q:'「你想少微一勸，便叫我作基督徒啊！」——亞基帕心裡怎麼想，經文沒有說。你身邊有沒有一個「幾乎要信了」的人？你有什麼感受？',
    choices:[
      {k:'A',text:'有——那種「差一點」讓我心裡有點痛，也讓我反思自己還能做什麼。'},
      {k:'B',text:'我覺得「幾乎」也許是一個過程，神的工作還在繼續。'},
      {k:'C',text:'保羅說「無論幾乎不幾乎」——他的責任是說出來，結果是神的事。'},
      {k:'D',text:'這讓我想到：我自己有沒有什麼事情是「幾乎要順服神，但還沒有」？'}
    ],
    responses:{
      A:'那種痛是愛的一部分。保羅也感受到了——他說「我向神所求的，就是你們都能成為我這樣的人」。他為他們禱告。',
      B:'「幾乎」可能是播種，可能是澆水——只有神知道那個種子在哪個季節發芽。你的責任是繼續愛他。',
      C:'這是很重要的自由——把結果交給神。保羅說完話，無論王信不信，他都沒有失敗。',
      D:'這個轉向自己的問題很深刻。「幾乎」順服和「真的」順服之間，有時候只差一個決定。'
    },
    reflectionTitle:'幾乎',
    reflection:'「你幾乎說服了我」——亞基帕差一點就跨過那條線。\n\n你生命中有沒有一件事，你「幾乎」要順服神，但到現在還在「幾乎」的狀態？那條線的另一邊，你想像是什麼？',
    baseItem:{emoji:'👑',name:'亞基帕的王冠',desc:'「你想少微一勸，便叫我作基督徒啊！」',slot:'hat'},
    bonusItem:{emoji:'🌟',name:'見證者的光',desc:'「無論是少勸是多勸，我向神所求的，不但你一個人，就是今天一切聽我的，都要像我一樣，只是不要像我有這些鎖鍊。」',slot:'bg'}
  },

  // ── 使徒行傳 27 ──
  {
    chapter:27, sceneEmoji:'⛵',
    readTime:5,
    guide:{
      intro:'第27章是一段驚心動魄的航海故事，也是整本使徒行傳中篇幅最長的單一事件敘述。保羅從囚犯變成了風浪中的帶領者——他的平靜根基不是對天氣的掌控，而是對神應許的確信。',
      outline:[
        {nodes:'1-8節', text:'從凱撒利亞出發，沿途換船，航行艱難，到了佳澳'},
      {nodes:'9-12節', text:'保羅警告不宜繼續航行，但百夫長和船主決定繼續，往腓尼基過冬'},
      {nodes:'13-20節', text:'遇到「猶拉革羅」颶風，拋棄貨物，眾人毫無生還的希望'},
      {nodes:'21-26節', text:'保羅站起來：「你們應該聽我的，神的使者昨夜站在我旁邊說……」 ✦'},
      {nodes:'27-38節', text:'第14夜接近陸地，保羅擘餅感謝神，鼓勵眾人吃飯'},
      {nodes:'39-44節', text:'船擱淺破裂，但276人全部上岸得救，應驗神的話'}
      ],
      focus:'今日情境題聚焦在 21-26節——保羅在風浪中站起來帶領，他的平靜從哪裡來？'
    },
    verse:'「所以眾位可以放心，我信神他怎樣對我說，事情也要怎樣成就。」',
    verseRef:'—— 使徒行傳 27:25',
    scene:'保羅乘船前往羅馬，途中遭遇可怕的大風浪，船幾乎要破碎，眾人毫無生還的希望。但保羅起來對眾人說：「你們放心，不會有人喪命的，只會失去船。」然後他拿起餅來，當眾祝謝神，擘開吃了。',
    q:'保羅在風浪中，不是在角落禱告等死，而是「站起來」帶領眾人、擘餅感謝。你在最失控的環境裡，你通常的反應是什麼？',
    choices:[
      {k:'A',text:'我通常會往內縮——先處理自己的恐懼，再想能不能幫助別人。'},
      {k:'B',text:'我想做保羅那樣的人，但不確定在真實的風浪裡做不做得到。'},
      {k:'C',text:'我覺得保羅能這樣做，是因為他已經清楚神要帶他去羅馬——他有一個應許。'},
      {k:'D',text:'「擘餅感謝」在最危險的時刻——這個畫面讓我覺得很震撼。'}
    ],
    responses:{
      A:'往內縮是人之常情。但保羅也害怕過——他說「你們放心」，意味著眾人（也包括他自己）需要被鼓勵。他選擇在恐懼中站起來。',
      B:'這個誠實很重要。保羅的勇氣不是天生的，是在許多次風浪中被塑造的。你現在的小風浪，也在塑造你。',
      C:'完全正確。保羅的平靜根基是那個「你必在羅馬為我作見證」的應許。有應許的人，在風浪中有不同的錨。',
      D:'擘餅感謝——在最混亂的船上，最危險的時刻，他做的是一個感恩的動作。這不是否認危險，而是宣告神比危險更大。'
    },
    reflectionTitle:'風浪中的錨',
    reflection:'保羅在風浪中站起來，不是因為他不害怕，而是因為他有一個比風浪更確定的應許。\n\n你生命中現在有沒有一個「風浪」正在吹？你有沒有一個「應許」可以作為錨？',
    baseItem:{emoji:'🌊',name:'狂風的浪潮',desc:'「太陽和星辰多日不顯露，又有狂風大浪催逼，我們得救的指望就都絕了。」',slot:'bg'},
    bonusItem:{emoji:'🍞',name:'風浪中的餅',desc:'「保羅說了這話，就拿著餅，在眾人面前祝謝了神，擘開吃。」',slot:'hand'}
  },

  // ── 使徒行傳 28 ──
  {
    chapter:28, sceneEmoji:'🏛️',
    readTime:5,
    guide:{
      intro:'使徒行傳的最後一章。保羅在船難之後抵達米利大島，被毒蛇咬卻沒事，又醫好島長的父親；最終抵達羅馬，雖然被軟禁，卻放膽傳道兩年。整卷書沒有交代保羅最後怎麼了，只說「並沒有人禁止」——故事的盡頭，是福音繼續往前走。',
      outline:[
        {nodes:'1-6節', text:'米利大島——毒蛇咬手保羅沒事，島民從以為他是兇手，到當他是神'},
        {nodes:'7-10節', text:'醫好島長父親，島上的病人都來得醫治，停留三個月'},
        {nodes:'11-16節', text:'啟程往羅馬，弟兄們在亞比烏市迎接，保羅「感謝神，放心壯膽」'},
        {nodes:'17-29節', text:'✦ 在羅馬向猶太人首領講論神國的道，有信的、有不信的'},
        {nodes:'30-31節', text:'在自己租的房子住了兩年，放膽傳講神國的道，並沒有人禁止'}
      ],
      focus:'今日情境題聚焦在 30-31節——保羅被軟禁的兩年，依然放膽傳道。'
    },
    verse:'「放膽傳講神國的道，將主耶穌基督的事教導人，並沒有人禁止。」',
    verseRef:'—— 使徒行傳 28:31',
    scene:'保羅終於到了羅馬。不是自由地走進來，而是被鎖鍊帶來，住在自己租的房子裡，由一個兵看守。但他兩年都在做同一件事——凡來見他的人，他全都接待，放膽傳講神國的道。使徒行傳就在這裡戛然而止，沒有交代他後來怎麼了。',
    q:'保羅一生想去羅馬，去的時候卻是囚犯；他在那裡住了兩年，被軟禁卻沒被禁止傳道。如果你的人生此刻也卡在一個「不是你想要的位置」，這段經文最觸動你的是什麼？',
    choices:[
      {k:'A',text:'他沒有等到「環境改善」才開始傳道——在租的房子裡也照樣放膽。'},
      {k:'B',text:'「並沒有人禁止」——神能在最受限的地方為祂的話開路。'},
      {k:'C',text:'使徒行傳就這樣結束，沒有大結局——好像在說故事其實還沒完。'},
      {k:'D',text:'老實說，我現在的處境連「放膽」兩個字都說不出口，更別說傳道。'}
    ],
    responses:{
      A:'他沒有 podium、沒有禮拜堂、沒有自由出入——只有一間租的房子和一條鎖鍊。但他做的事和在大馬色路上時一樣。你現在的「租房子」是哪裡？',
      B:'最後一句話是「並沒有人禁止」——羅馬政府沒禁止，鎖鍊沒禁止，連保羅自己的軟弱也沒禁止。神的話往前走的時候，路會自己讓開。',
      C:'路加沒寫保羅後來殉道，沒寫他第二次旅程，沒寫結局。因為使徒行傳的主角從來不是保羅——是那個「並沒有人禁止」的福音。你的故事也還沒寫完。',
      D:'這句話不是責備你的——是給你看，連保羅都是「被鎖鍊捆著」才到羅馬的。放膽不是天生的，是在最不像樣的處境裡被神慢慢餵出來的。今天能說出「我累了」，就是一個小小的放膽。'
    },
    reflectionTitle:'未完的結局',
    reflection:'使徒行傳的最後一句話沒有句點式的高潮——「並沒有人禁止」。保羅還在那間租的房子裡，福音卻已經往前走了。\n\n你生命中有沒有一件事，外表看起來是「卡住了」，但其實神的工作正在那裡靜靜地進行？此刻，你願意把那個「卡住」的地方，重新交還給神嗎？',
    baseItem:{emoji:'🔗',name:'羅馬的鎖鍊',desc:'「我原為以色列人所指望的，被這鍊子捆鎖」',slot:'hand'},
    bonusItem:{emoji:'🏛️',name:'放膽的居所',desc:'「放膽傳講神國的道，將主耶穌基督的事教導人，並沒有人禁止」',slot:'bg'}
  },

  // ── 羅馬書 1 ──
  {
    chapter:'ROM1', sceneEmoji:'✉️',
    readTime:4,
    guide:{
      intro:'羅馬書是保羅最系統性的神學書信，寫給他從未親自拜訪過的羅馬教會。第1章從福音的宣告開始，然後毫不留情地描述一個離開神的世界是什麼樣子——人用受造之物代替造物主，用謊言換了真理。這是整卷書的起點：人需要福音，因為人需要神。',
      outline:[
        {nodes:'1-7節', text:'問安——保羅自我介紹，說明蒙召作使徒，問候羅馬眾聖徒'},
      {nodes:'8-15節', text:'心願——保羅渴望親自到羅馬，為要傳福音，他欠希臘人和野蠻人的債'},
      {nodes:'16-17節', text:'主題宣告——我不以福音為恥，這福音是神的大能，義人因信得生 ✦'},
      {nodes:'18-23節', text:'人的問題——神的忿怒向一切不虔不義的人顯明，人知道神卻不榮耀祂'},
      {nodes:'24-32節', text:'後果——神任憑人放縱，人陷入各種罪中，並且知道這是當死的事仍去行'}
      ],
      focus:'今日情境題聚焦在 16-17節——「我不以福音為恥」，保羅在帝國首都說出這句話的意義。'
    },
    verse:'「我不以福音為恥；這福音本是神的大能，要救一切相信的，先是猶太人，後是希臘人。」',
    verseRef:'—— 羅馬書 1:16',
    scene:'保羅寫信給從未謀面的羅馬教會，開門見山宣告：他不以福音為恥。但接著，他描述了一個沒有神的世界——人用謊言換了真理，用受造之物代替造物主。這封信從一開始就是一場關於「你把什麼放在中心」的對話。',
    q:'「我不以福音為恥」——保羅說這句話時是在羅馬帝國的核心。你有沒有曾經「以福音為恥」的時刻？',
    choices:[
      {k:'A',text:'有——在某些場合我會刻意不提自己的信仰，怕被誤解或被看輕。'},
      {k:'B',text:'我覺得「不以為恥」不代表要大聲宣揚，而是在機會來時不退縮。'},
      {k:'C',text:'我比較擔心的不是羞恥，而是說不清楚、被誤解——這讓我不敢開口。'},
      {k:'D',text:'老實說，我在不同圈子裡有不同的「版本」，信仰那個版本不常出現。'}
    ],
    responses:{
      A:'這個誠實很珍貴。「以為恥」的根源通常是「在乎別人的眼光多過在乎神的眼光」——這是很人性的掙扎，保羅也是刻意宣告才能站住的。',
      B:'這是很成熟的理解。「不以為恥」是一種內在的立場，不是表演式的宣告。你說的「機會來時不退縮」——那個機會時刻，你通常做到嗎？',
      C:'「說不清楚」是很多人不開口的真實原因。這提醒我們：學習如何表達信仰，本身也是屬靈成長的一部分。',
      D:'這個誠實需要勇氣說出來。保羅的「不以為恥」是一個宣告，意味著他做了一個選擇——讓信仰成為他所有圈子都知道的那個他。'
    },
    reflectionTitle:'不以為恥',
    reflection:'「我不以福音為恥」——保羅是在最需要這個宣告的地方說這句話的。\n\n你生命中有哪個「圈子」，你的信仰是隱形的？那個隱形背後的原因是什麼？',
    baseItem:{emoji:'✉️',name:'羅馬的書信',desc:'「我不以福音為恥，這福音本是神的大能」',slot:'hand'},
    bonusItem:{emoji:'🌍',name:'萬國的地圖',desc:'「先是猶太人，後是希臘人」',slot:'bg'}
  },

  // ── 羅馬書 2 ──
  {
    chapter:'ROM2', sceneEmoji:'⚖️',
    readTime:4,
    guide:{
      intro:'第2章是一個出乎意料的轉向——保羅從描述外邦人的罪，突然對著「論斷人的人」說話。這很可能是在提醒那些自以為因為有律法就站在更高位置的猶太人：你知道律法，但你行出來了嗎？神的審判是按照真理和行為，不按照身份。',
      outline:[
        {nodes:'1-5節', text:'論斷人的人也定自己的罪——你做了同樣的事，神的審判是按真理的'},
      {nodes:'6-11節', text:'神按各人的行為報應，不偏待人——猶太人和外邦人都一樣'},
      {nodes:'12-16節', text:'沒有律法的，按本性行律法上的事，良心作見證'},
      {nodes:'17-24節', text:'有律法的猶太人——你靠律法誇口，但你自己守律法嗎？'},
      {nodes:'25-29節', text:'真正的割禮是心裡的——外在的記號不能代替內在的改變 ✦'}
      ],
      focus:'今日情境題聚焦在 1節——「你論斷人，就是定自己的罪」，這面鏡子照向每一個人。'
    },
    verse:'「你這論斷人的，無論你是誰，也無可推諉。你在甚麼事上論斷人，就在甚麼事上定自己的罪；因你這論斷人的，自己所行卻和別人一樣。」',
    verseRef:'—— 羅馬書 2:1',
    scene:'保羅在第一章描述了外邦人的罪之後，筆鋒一轉對著「論斷人的人」說話——很可能是指自以為義的猶太人。他說：你論斷別人，卻做同樣的事。神的審判是按照真理，不因為你知道律法就例外。',
    q:'「你論斷人的，你自己也做同樣的事」——你有沒有一種罪是你特別容易在別人身上看見、卻不容易在自己身上看見的？',
    choices:[
      {k:'A',text:'有——我對某種行為特別敏感，事後想想，那往往是我自己也在掙扎的地方。'},
      {k:'B',text:'我覺得論斷和辨別是不同的，我只是有標準，不一定是論斷。'},
      {k:'C',text:'這節話讓我想到：有時候我批評別人，其實是在轉移對自己問題的注意力。'},
      {k:'D',text:'我不太確定「論斷」的界線在哪——什麼時候是合理的評判，什麼時候是論斷？'}
    ],
    responses:{
      A:'心理學稱這為「投射」——我們最敏銳的雷達，往往指向自己最脆弱的地方。這不是巧合，是人性的一個規律。保羅在這裡點出了這個規律。',
      B:'論斷和辨別確實不同。辨別是認識是非，論斷是把自己放在審判者的位置。保羅的重點不是「不能有標準」，而是「有標準的你，自己符合那個標準嗎？」',
      C:'這個洞見很深刻。批評別人有時是一種自我保護——如果我把焦點放在你的問題上，就不用正視我自己的問題。',
      D:'這是個好問題。簡單說：論斷是「你這個人是錯的」，辨別是「這件事是錯的」。前者審判人，後者評估行為。保羅反對的是前者。'
    },
    reflectionTitle:'鏡子裡的論斷',
    reflection:'保羅說：你論斷別人，你就定了自己的罪。\n\n有沒有一種你特別不能忍受的行為或態度——當你看見它在別人身上時？靜下來問問：這面鏡子，有沒有也在照著你？',
    baseItem:{emoji:'⚖️',name:'審判的天秤',desc:'「我們知道這樣行的人，神必照真理審判他。」',slot:'hand'},
    bonusItem:{emoji:'🌷',name:'領人悔改的恩慈',desc:'「還是你藐視他豐富的恩慈、寬容、忍耐，不曉得他的恩慈是領你悔改呢？」',slot:'hat'}
  },

  // ── 羅馬書 3 ──
  {
    chapter:'ROM3', sceneEmoji:'🎯',
    readTime:4,
    guide:{
      intro:'第3章是羅馬書前半段的高峰——保羅把所有人（猶太人和外邦人）都放在同一個審判台前：沒有義人，連一個都沒有。然後，他宣告了整本書最震撼的轉折：「但如今」。不靠律法，只因信耶穌基督，白白被稱義。',
      outline:[
        {nodes:'1-8節', text:'猶太人有什麼特別？有神的話語託付給他們，但人的不信不能廢掉神的信實'},
      {nodes:'9-18節', text:'結論：猶太人和外邦人都在罪惡之下，引用多處詩篇證明「沒有義人」'},
      {nodes:'19-20節', text:'律法的功用：叫人知罪，不是叫人稱義'},
      {nodes:'21-26節', text:'但如今——神的義因信耶穌基督顯明，白白稱義，藉耶穌的血得救贖 ✦'},
      {nodes:'27-31節', text:'誇口在哪裡？既然稱義是因信，猶太人和外邦人在神面前是平等的'}
      ],
      focus:'今日情境題聚焦在 23-24節——「白白地稱義」，這個「白白」對你意味著什麼？'
    },
    verse:'「因為世人都犯了罪，虧缺了神的榮耀；如今卻蒙神的恩典，因基督耶穌的救贖，就白白地稱義。」',
    verseRef:'—— 羅馬書 3:23-24',
    scene:'保羅把猶太人和外邦人都放在同一個審判台前：沒有人例外，沒有義人，連一個都沒有。然後，他宣告了最震撼的轉折——「但如今」。不是靠律法，而是因信耶穌基督，白白被稱義。',
    q:'「白白地稱義」——這個「白白」讓你有什麼感受？',
    choices:[
      {k:'A',text:'感恩——但有時候太習慣這個恩典，以至於不再覺得它珍貴。'},
      {k:'B',text:'有點難以接受——我總覺得應該要「做些什麼」才算數。'},
      {k:'C',text:'「白白」這個詞讓我覺得被完全接納，不是因為我夠好，而是因為祂夠好。'},
      {k:'D',text:'我理智上明白，但情感上有時候還是覺得自己要先「夠格」才能靠近神。'}
    ],
    responses:{
      A:'「習慣恩典」是一種很微妙的屬靈危機——恩典沒有消失，只是我們的驚訝消失了。保羅寫羅馬書，某種程度就是要讓我們重新被恩典震撼。',
      B:'這個掙扎很普遍，也很誠實。律法主義的根，往往不是我們以為的「驕傲」，而是我們不敢相信真的可以「白白」得到愛。',
      C:'這正是保羅要傳遞的核心——稱義的根基是基督的義，不是我們的義。「被完全接納」這個感受，就是福音最深的意思。',
      D:'「情感上覺得要先夠格」——這是很多信徒的真實狀態。保羅說「白白」，是要拆掉那道「我必須先準備好」的牆。神不是在等你夠好才靠近。'
    },
    reflectionTitle:'白白的恩典',
    reflection:'「白白地稱義」——不是因為你夠好，不是因為你努力夠了，而是因為基督。\n\n你最近有沒有一個地方，你還在試著「證明自己夠格」被神愛？那個地方，你願意讓「白白」的恩典進去嗎？',
    baseItem:{emoji:'🎯',name:'公義的箭矢',desc:'「世人都犯了罪，虧缺了神的榮耀」',slot:'hand'},
    bonusItem:{emoji:'🎁',name:'白白的禮物',desc:'「如今卻蒙神的恩典，因基督耶穌的救贖，就白白地稱義。」',slot:'hat'}
  },

  // ── 羅馬書 4 ──
  {
    chapter:'ROM4', sceneEmoji:'⭐',
    readTime:4,
    guide:{
      intro:'第4章保羅用亞伯拉罕作例子，證明稱義從來不是靠割禮或律法，而是靠信心——而且這個原則在律法頒布之前、割禮施行之前就已經成立了。亞伯拉罕在最不可能的處境下相信神的應許，這就是信心的原型。',
      outline:[
        {nodes:'1-8節', text:'亞伯拉罕是因信稱義，不是因行為——引用創世記和詩篇證明'},
      {nodes:'9-12節', text:'稱義發生在割禮之前——亞伯拉罕是所有因信稱義之人的父'},
      {nodes:'13-17節', text:'應許不是藉律法而來，是藉信心的義而來，使恩典得以確立'},
      {nodes:'18-22節', text:'亞伯拉罕在無可指望時仍抱著指望，不疑惑，確信神能成就 ✦'},
      {nodes:'23-25節', text:'「算為他義」不只是為亞伯拉罕寫的，也是為我們寫的'}
      ],
      focus:'今日情境題聚焦在 18-21節——亞伯拉罕「在無可指望的時候，仍然抱著指望」。'
    },
    verse:'「亞伯拉罕信神，這就算為他的義。」',
    verseRef:'—— 羅馬書 4:3',
    scene:'保羅用亞伯拉罕來證明：稱義從來不是靠割禮或律法，而是靠信心。亞伯拉罕在受割禮之前就被稱為義了。他在「無可指望的時候」仍然相信神的應許——那時他已經老邁，撒拉的子宮也已死了。',
    q:'亞伯拉罕在「無可指望的時候，仍然抱著指望」——你有沒有一個看起來毫無希望、但你仍然選擇相信的事？',
    choices:[
      {k:'A',text:'有——那種信心不是因為我看見了希望，而是因為我選擇相信神比現實更大。'},
      {k:'B',text:'老實說，我在「無可指望」的時候很難抱持指望，我更傾向於接受現實。'},
      {k:'C',text:'我覺得「抱著指望」和「否認現實」之間很難拿捏，亞伯拉罕是怎麼做到的？'},
      {k:'D',text:'我現在就有一個這樣的處境，我還在學習怎麼在其中信靠。'}
    ],
    responses:{
      A:'這種信心是最真實的信心——不是因為感覺好，不是因為看見了，而是因為相信神說的是真的。亞伯拉罕的信心和你的信心，有同一個根基。',
      B:'這個誠實很重要。「接受現實」本身不是信心的反面——問題是那個「現實」是以人的眼光看，還是以神的眼光看。兩種「現實」有時候很不一樣。',
      C:'保羅說亞伯拉罕「心裡不疑惑」——但這不代表他沒有看見現實。他知道自己的身體已死、撒拉的子宮已死，但他相信那位應許的神有能力成就。信心不是眼閉，而是眼睛放在正確的對象上。',
      D:'「在學習怎麼信靠」——這本身就是信仰最真實的樣子。亞伯拉罕也不是一次就信得完美，他的旅程也是一步一步的。'
    },
    reflectionTitle:'無可指望的指望',
    reflection:'亞伯拉罕「在無可指望的時候，仍然抱著指望」——他相信的不是情況會改變，而是應許他的那一位是可信的。\n\n你現在有沒有一個「無可指望」的地方？你對那個地方，有沒有一個來自神的應許可以抓住？',
    baseItem:{emoji:'🌻',name:'無可指望時的指望',desc:'「他在無可指望的時候，因信仍有指望，就得以作多國的父，正如先前所說：「你的後裔將要如此。」」',slot:'bg'},
    bonusItem:{emoji:'🌱',name:'應許的嫩芽',desc:'「亞伯拉罕所信的，是那叫死人復活、使無變為有的神，他在主面前作我們世人的父。如經上所記：「我已經立你作多國的父。」」',slot:'hand'}
  },

  // ── 羅馬書 5 ──
  {
    chapter:'ROM5', sceneEmoji:'🕊️',
    readTime:4,
    guide:{
      intro:'第5章是稱義之後的果實——與神相和、在患難中有喜樂、神的愛澆灌在心裡。保羅也引入了亞當與基督的對比：罪和死藉亞當進入世界，恩典和生命藉基督進入世界。一個人帶來毀滅，一個人帶來更大的救贖。',
      outline:[
        {nodes:'1-5節', text:'稱義的果實：與神相和、在患難中歡喜、盼望不至於羞恥 ✦'},
      {nodes:'6-11節', text:'神愛的證明：我們還是罪人的時候，基督就為我們死了'},
      {nodes:'12-14節', text:'亞當與基督的對比開始：罪藉一人進入世界，死又因罪傳給眾人'},
      {nodes:'15-17節', text:'恩賜不像過犯——基督帶來的遠超亞當造成的'},
      {nodes:'18-21節', text:'總結：一次的義行，使眾人稱義得生；恩典在罪增多的地方更加增多'}
      ],
      focus:'今日情境題聚焦在 1-5節——患難生忍耐，忍耐生老練，老練生盼望，這條鏈條你走到哪一站？'
    },
    verse:'「我們既因信稱義，就藉著我們的主耶穌基督得與神相和。」',
    verseRef:'—— 羅馬書 5:1',
    scene:'保羅說稱義帶來「與神相和」——原來是敵對的關係，現在和好了。然後他說了一句讓人意外的話：我們在患難中也是歡歡喜喜的。不是忍受患難，而是在患難中有喜樂。因為患難生忍耐，忍耐生老練，老練生盼望。',
    q:'「患難生忍耐，忍耐生老練，老練生盼望」——你有沒有經歷過這個鏈條？一個苦難，最後真的帶出了盼望？',
    choices:[
      {k:'A',text:'有——但那個「盼望」不是在苦難中間出現的，而是在走過之後回頭才看見的。'},
      {k:'B',text:'我還在某個苦難的中間，還沒走到「盼望」那一站，現在還在「忍耐」。'},
      {k:'C',text:'我對「在患難中歡喜」這件事有點懷疑——這是真的，還是強迫自己正向思考？'},
      {k:'D',text:'我覺得「老練」這個詞很有意思——苦難不是讓人麻木，而是讓人更有深度。'}
    ],
    responses:{
      A:'「回頭才看見」——這是很多人的經歷。神的作為常常在我們過了那個山谷之後，才看得見祂一直在那裡的痕跡。謝謝你願意回頭看。',
      B:'「還在忍耐那一站」——這是最真實、也最需要被陪伴的地方。保羅說神把愛澆灌在我們心裡，不是等我們走到「盼望」才給，而是在「忍耐」的時候就已經在了。',
      C:'這個懷疑是健康的。保羅說的「歡喜」不是否認痛苦，而是因為有一個比痛苦更大的真實——神的愛已經藉聖靈澆灌在我們心裡。那個喜樂的根基不是感覺，而是確定。',
      D:'「老練」在希臘原文是「被試驗過後被確認的品格」——就像金被火試過之後才知道成色。苦難帶來的不是傷痕，而是深度，是你不能用其他方式得到的東西。'
    },
    reflectionTitle:'患難的鏈條',
    reflection:'患難→忍耐→老練→盼望——這不是一個理論，而是保羅從自己生命中提煉出來的真實。\n\n你現在在這個鏈條的哪一站？你能看見神在那一站陪著你的痕跡嗎？',
    baseItem:{emoji:'🕊️',name:'相和的橄欖枝',desc:'「我們既因信稱義，就藉著我們的主耶穌基督得與神相和。」',slot:'hand'},
    bonusItem:{emoji:'🌈',name:'患難後的彩虹',desc:'「患難生忍耐，忍耐生老練，老練生盼望」',slot:'bg'}
  },

  // ── 羅馬書 6 ──
  {
    chapter:'ROM6', sceneEmoji:'💧',
    readTime:4,
    guide:{
      intro:'第6章回應一個邏輯上的問題：「既然恩典在罪增多的地方更加增多，我們可以繼續犯罪讓恩典顯多嗎？」保羅的回答是：絕對不可！你已經受洗歸入基督的死，就當向罪死，向神活。你的身份已經改變了。',
      outline:[
        {nodes:'1-4節', text:'絕對不可！我們受洗歸入基督的死，好叫我們也在新生的樣式中生活'},
      {nodes:'5-10節', text:'與基督同死同活——舊人已被釘死，罪的身體廢掉，我們對罪死了'},
      {nodes:'11-14節', text:'要「算」自己向罪是死的，向神是活的——這是一個主動的選擇 ✦'},
      {nodes:'15-19節', text:'你從前作罪的奴僕，現在要作義的奴僕——獻上肢體作義的器具'},
      {nodes:'20-23節', text:'罪的工價是死，神的恩賜是永生——兩條路的對比'}
      ],
      focus:'今日情境題聚焦在 11節——「向罪也當看自己是死的」，這是一種選擇，還是一種感覺？'
    },
    verse:'「這樣，你們向罪也當看自己是死的；向神在基督耶穌裡，卻當看自己是活的。」',
    verseRef:'—— 羅馬書 6:11',
    scene:'保羅回應一個問題：「我們可以繼續在罪中，讓恩典顯多嗎？」他說：絕對不可！你已經受洗歸入基督的死，就當向罪死，向神活。罪不再能作你的主，因為你已不在律法之下，乃在恩典之下。',
    q:'「向罪也當看自己是死的」——這是一個選擇，還是一種感覺？你認為這句話在實際生活中是什麼意思？',
    choices:[
      {k:'A',text:'是一個選擇——每次面對試探時，選擇以「我對這件事已死」的身份回應。'},
      {k:'B',text:'我覺得這更像一個需要不斷操練的真理，不是一次就能完全實踐的。'},
      {k:'C',text:'老實說，我知道這個道理，但實際面對試探時，那個「死」的感覺完全消失了。'},
      {k:'D',text:'我覺得關鍵是「在基督裡」——這個身份是真實的，不是靠感覺維持的。'}
    ],
    responses:{
      A:'這是保羅說的「算」的意思——你把它當作事實來對待，不是等感覺告訴你你已死。這種「以信心算定」是基督徒生活很核心的操練。',
      B:'這個理解很真實。保羅這裡用的是命令語氣「要算自己是死的」，意味著這是一個需要主動、持續的行動，不是被動發生的狀態。',
      C:'歡迎來到每一個基督徒的掙扎。這不是你信心不夠——而是因為我們仍然活在身體裡，試探是真實的。保羅說的「死」是身份的真實，不是感覺的真實。每次你選擇不順從，就是在活出那個身份。',
      D:'完全正確。「在基督裡」是這句話的關鍵。你的新身份不是你創造的，是基督給你的，是客觀的事實。感覺會說謊，身份不會。'
    },
    reflectionTitle:'向罪死，向神活',
    reflection:'「向罪死，向神活」——這是一個身份的宣告，不只是一個道德要求。\n\n你生命中有沒有一個反覆的試探，你很想「算自己是死的」？今天，你願不願意在那個地方做一個宣告？',
    baseItem:{emoji:'💧',name:'受洗的水',desc:'「所以，我們藉著洗禮歸入死，和他一同埋葬，原是叫我們一舉一動有新生的樣式，像基督藉著父的榮耀從死裡復活一樣。」',slot:'bg'},
    bonusItem:{emoji:'✝️',name:'十字架的印記',desc:'「這樣，你們向罪也當看自己是死的；向神在基督耶穌裡，卻當看自己是活的。」',slot:'hat'}
  },

  // ── 羅馬書 7 ──
  {
    chapter:'ROM7', sceneEmoji:'😔',
    readTime:4,
    guide:{
      intro:'第7章是保羅最誠實的自我剖白之一。他描述一個認識神的人內心的掙扎——知道善卻做不到，不想做的惡卻偏偏去做。這章讓幾千年來的信徒大大鬆了一口氣：原來連保羅也這樣。然後第8章立刻接著說：聖靈有答案。',
      outline:[
        {nodes:'1-6節', text:'律法的比喻：婚姻關係因死得自由——我們向律法死了，歸於基督'},
      {nodes:'7-12節', text:'律法本身不是罪，但罪藉律法在我裡面發動，讓我看見自己的真實狀態'},
      {nodes:'13-17節', text:'律法叫我看見：我所做的不是我所願意的，住在我裡面的罪做了這事'},
      {nodes:'18-23節', text:'我知道在我裡頭沒有良善，立志為善由得我，行出來卻由不得我 ✦'},
      {nodes:'24-25節', text:'我真是苦啊！誰能救我？感謝神，靠著耶穌基督就能脫離！'}
      ],
      focus:'今日情境題聚焦在 18-24節——「我所願意的善，我反不做」，這個掙扎你熟悉嗎？'
    },
    verse:'「我真是苦啊！誰能救我脫離這取死的身體呢？感謝神，靠著我們的主耶穌基督就能脫離了。」',
    verseRef:'—— 羅馬書 7:24-25',
    scene:'保羅說了一段讓很多人大受安慰的自白：「我所願意的善，我反不做；我所不願意的惡，我倒去做。」他不是在說他信主之前，而是在描述一個認識神的人內心的掙扎——知道善卻行不出來。',
    q:'「我所願意的善，我反不做」——你有沒有一個地方，你非常清楚什麼是對的，卻仍然一再做不到？',
    choices:[
      {k:'A',text:'有——那種「明知故犯」的感覺讓我覺得自己很失敗，有時會懷疑自己是不是真的信主。'},
      {k:'B',text:'有——這段話讓我大大鬆了一口氣，原來連保羅也這樣。'},
      {k:'C',text:'我覺得這種掙扎正是我需要每天倚靠聖靈的原因——靠自己的意志力是不夠的。'},
      {k:'D',text:'「誰能救我？」——保羅的答案是耶穌，不是「努力一點」。這讓我重新思考解決方式。'}
    ],
    responses:{
      A:'「懷疑自己是不是真的信主」——這個掙扎本身，反而是你確實在意聖潔的證明。完全不在乎的人，不會有這種掙扎。保羅說的正是一個真實信主的人的狀態。',
      B:'這也是神學家讀到這段話的反應——保羅的誠實是一份禮物，讓幾千年來的信徒知道：這個掙扎不是你的失敗，而是所有人的實況。',
      C:'完全對。羅馬書7章是「我做不到」的哀嘆，羅馬書8章馬上接著說「聖靈的律勝過了罪和死的律」。解決方案不是意志力，而是另一個更大的力量。',
      D:'「誰能救我」是一個完全正確的問題方向——不是「我怎麼做才能改變」，而是「誰能做我做不到的事」。這個轉向，是從律法思維到恩典思維的關鍵。'
    },
    reflectionTitle:'良善的掙扎',
    reflection:'「我真是苦啊！」——這是一個信主的人發出的誠實哀嘆，不是軟弱的表現，而是對聖潔的渴望遇見自己的有限。\n\n你有沒有一個「我真是苦啊」的地方？你願意把那個地方帶到保羅的答案面前——感謝神，靠著耶穌基督？',
    baseItem:{emoji:'😔',name:'掙扎的眼淚',desc:'「我所願意的善，我反不做」',slot:'hand'},
    bonusItem:{emoji:'🙌',name:'感謝的雙手',desc:'「感謝神！靠著我們的主耶穌基督就能脫離了」',slot:'hat'}
  },

  // ── 羅馬書 8 ──
  {
    chapter:'ROM8', sceneEmoji:'🔥',
    readTime:6,
    guide:{
      intro:'第8章是整本羅馬書的高峰，也是整本聖經最令人振奮的章節之一。從「不定罪」開始，到「聖靈幫助我們的軟弱」，到「萬事互相效力」，到「誰能使我們與基督的愛隔絕？」——保羅用一連串的問題和宣告，讓讀者看見：在基督裡，什麼都不能把我們與神的愛分開。',
      outline:[
        {nodes:'1-4節', text:'如今不定罪了！聖靈的律勝過罪和死的律'},
      {nodes:'5-11節', text:'體貼聖靈的是生命平安，聖靈住在你裡面，你的靈因義是活的'},
      {nodes:'12-17節', text:'我們不是欠肉體的債，靠聖靈治死身體的惡行，就必活著——神的兒子'},
      {nodes:'18-27節', text:'現在的苦楚不足以比將來的榮耀，萬物嘆息，聖靈為我們代求'},
      {nodes:'28-30節', text:'萬事互相效力，叫愛神的人得益處——從預知到得榮耀的鏈條 ✦'},
      {nodes:'31-39節', text:'神若幫助我們，誰能抵擋？誰能使我們與基督的愛隔絕？沒有任何事能！'}
      ],
      focus:'今日情境題聚焦在 28節和31-39節——「萬事互相效力」和「什麼都不能隔絕」，哪句話你今天最需要？'
    },
    verse:'「如今，那些在基督耶穌裏的就不定罪了。」',
    verseRef:'—— 羅馬書 8:1',
    scene:'羅馬書第8章是整本書信的高峰。從「不定罪」開始，到「聖靈幫助我們的軟弱」，到「萬事互相效力」，到「誰能使我們與基督的愛隔絕？」——保羅用一連串的問題宣告：什麼都不能。',
    q:'「萬事互相效力，叫愛神的人得益處」——這句話在你生命中，有沒有真實被驗證過？',
    choices:[
      {k:'A',text:'有——有一件我當時完全看不見意義的事，後來才看見神如何把它用在更大的圖畫裡。'},
      {k:'B',text:'我還在等待某件事「效力」，目前我只看見困難，還沒看見益處。'},
      {k:'C',text:'我對這節話有點掙扎——有些事情我真的看不出來怎麼可能「效力」成益處。'},
      {k:'D',text:'「愛神的人」這個條件讓我注意到——這個應許不是給所有人的，而是給有關係的人的。'}
    ],
    responses:{
      A:'這種「後來才看見」的經歷，是信仰最真實的見證之一。神的作為有時候需要時間才能看清楚。今天，你願不願意把那件事跟一個你信任的人分享，讓他也被鼓勵？',
      B:'「還在等待」是誠實的、也是需要被陪伴的狀態。保羅說「效力」，不是說「變好」——神可以用任何事朝向你的益處工作，那個工作可能現在就在進行。今天，你願不願意對神說：「我還看不見，但我選擇相信祢正在做」？',
      C:'這個掙扎是合理的。「萬事效力」不是說每件事本身都是好的，而是說神有能力把任何事導向愛祂之人的益處。今天，那件你覺得「不可能效力」的事，你願不願意帶著它禱告一次：「神，這件事祢真的能用嗎？」',
      D:'這個觀察很細膩。「愛神的人」不是條件門檻，而是描述一種關係——在這段關係裡，神的恩典以這種方式運作。今天，你願不願意問自己：「我跟神的關係，現在是什麼狀態？」'
    },
    reflectionTitle:'萬事效力',
    reflection:'「如今，那些在基督耶穌裡的，就不定罪了」——羅馬書8章從這裡開始，以「什麼都不能使我們與神的愛隔絕」結束。\n\n你現在最需要聽到的，是開頭的「不定罪」，還是結尾的「什麼都不能隔絕」？為什麼？',
    baseItem:{emoji:'🔥',name:'聖靈的火焰',desc:'「體貼聖靈的，乃是生命、平安。」',slot:'hat'},
    bonusItem:{emoji:'🏆',name:'得勝的冠冕',desc:'「靠著愛我們的主，在這一切的事上已經得勝有餘了。」',slot:'hand'}
  },

  // ── 羅馬書 9 ──
  {
    chapter:'ROM9', sceneEmoji:'🏺',
    readTime:5,
    guide:{
      intro:'第9章進入羅馬書最艱難的神學討論——神的揀選與人的責任。保羅為以色列人的不信深感憂傷，然後面對一個殘酷的問題：神對以色列的應許失效了嗎？他用窰匠和泥土的比喻說：神有主權，但祂的目的是榮耀和憐憫，不是隨意。',
      outline:[
        {nodes:'1-5節', text:'保羅為以色列人的憂傷——他們有諸多特權，但多數拒絕了彌賽亞'},
      {nodes:'6-13節', text:'神的話沒有落空——以色列的真正含義是按應許的後裔，不是按血統'},
      {nodes:'14-18節', text:'神不是不公義——祂要憐憫誰就憐憫誰，這是祂的主權'},
      {nodes:'19-24節', text:'窰匠和泥土——神有權柄從一團泥做貴重或卑賤的器皿 ✦'},
      {nodes:'25-33節', text:'外邦人因信得著義，以色列人因不信跌倒——引用先知書的預言'}
      ],
      focus:'今日情境題聚焦在 19-24節——窰匠和泥土的比喻，神的主權和你對「公平」的感受之間的張力。'
    },
    verse:'「窰匠難道沒有權柄從一團泥裏拿一塊做成貴重的器皿，又拿一塊做成卑賤的器皿嗎？」',
    verseRef:'—— 羅馬書 9:21',
    scene:'保羅在這章面對一個艱難的問題：神的選民以色列，為什麼多數拒絕了彌賽亞？這引出了關於神的主權和人的責任之間最深的張力。保羅用窰匠和泥土的比喻說：神有主權，但問題不在公平，而是在祂的美意。',
    q:'「窰匠有沒有權柄」——這個問題觸及神的主權和我們的自由意志。你怎麼看待這個張力？',
    choices:[
      {k:'A',text:'我接受神有主權，但這章對我來說是聖經裡最難接受的部分之一。'},
      {k:'B',text:'我覺得這個比喻的重點不是「泥土沒有選擇」，而是「窰匠有善意的目的」。'},
      {k:'C',text:'老實說，我對「神揀選」的神學沒有完全想通，但我選擇信靠那位揀選的神。'},
      {k:'D',text:'這章讓我意識到：我對神的「公平」有很多預設，但神的標準可能和我的不一樣。'}
    ],
    responses:{
      A:'這個誠實是可以被接受的。羅馬書9-11章是神學上最有爭議的部分，幾千年來神學家都在辯論。你不是唯一覺得難的人。今天，你願不願意帶著這個「難」對神說：「我不完全懂，但我還是在這裡」？',
      B:'這個角度很重要。保羅說神是「忍耐寬容」地對待器皿的——窰匠不是任意的，而是有目的的。今天，你願不願意問神：「祢造我的目的是什麼？」',
      C:'「沒有完全想通，但選擇信靠」——這是一種成熟的信仰姿態，不是逃避問題，而是承認有些問題的答案在我們能理解的範圍之外。今天，有沒有一個你想不通的問題，你願意暫時放在神那裡，不急著要答案？',
      D:'「神的標準可能和我的不一樣」——這正是保羅在這章要說的。今天，你心裡那個覺得「不公平」的地方，你願不願意把它攤開在神面前，就說：「我覺得不公平，但我想聽祢怎麼說」？'
    },
    reflectionTitle:'窰匠與泥土',
    reflection:'保羅在這章沒有完全「解決」主權與自由的張力，他只是把我們帶到神的面前，說：祂是窰匠，我們是泥土，祂的目的是善的。\n\n你現在有沒有一個地方，你在跟神說「這不公平」？你願意把那個地方帶到窰匠面前，問問祂的目的是什麼？',
    baseItem:{emoji:'🏺',name:'窰匠的陶器',desc:'「受造之物豈能對造他的說：你為甚麼這樣造我呢？」',slot:'hand'},
    bonusItem:{emoji:'✨',name:'榮耀的器皿',desc:'「又要將他豐盛的榮耀彰顯在那蒙憐憫、早預備得榮耀的器皿上。」',slot:'hat'}
  },

  // ── 羅馬書 10 ──
  {
    chapter:'ROM10', sceneEmoji:'👟',
    readTime:4,
    guide:{
      intro:'第10章從神學轉向實際——以色列人的問題不是沒有機會，而是不順從。他們有熱心，卻不是按照真知識。保羅說出了那條著名的救恩鏈：聽道→信→呼求→得救。然後問：怎能信所沒有聽見的？怎能聽沒有人傳的？',
      outline:[
        {nodes:'1-4節', text:'以色列人有熱心但不是按真知識，自己立義，不服神的義'},
      {nodes:'5-10節', text:'信道的義：口裡承認、心裡相信耶穌是主，就必得救'},
      {nodes:'11-13節', text:'凡呼求主名的就必得救——猶太人和外邦人沒有分別'},
      {nodes:'14-15節', text:'救恩的鏈條：差遣→傳→聽→信→呼求——佳美的腳蹤 ✦'},
      {nodes:'16-21節', text:'以色列人聽見了嗎？是的，但他們不順從——引用以賽亞書'}
      ],
      focus:'今日情境題聚焦在 14-15節——「傳福音的人，他們的腳蹤何等佳美」，誰的腳蹤把福音帶到你面前？'
    },
    verse:'「報福音、傳喜信的人，他們的腳蹤何等佳美！」',
    verseRef:'—— 羅馬書 10:15',
    scene:'保羅說信心來自聽道，聽道從傳道而來。然後他問：怎能信所沒有聽見的？怎能聽沒有傳道的？怎能傳沒有被差遣的？這是一個關於「誰來傳」的緊迫問題——以色列人聽見了嗎？是的，但他們不順從。',
    q:'「那傳福音、報好信息的人，他們的腳蹤何等佳美」——你生命中有沒有一個人，他的「腳蹤」把福音帶到了你面前？',
    choices:[
      {k:'A',text:'有——我現在的信仰，跟某一個特定的人有直接的關係，他/她的腳蹤很佳美。'},
      {k:'B',text:'不是一個人，而是一些人一起拼出了我認識神的路。'},
      {k:'C',text:'我是在很特別的情況下信主的，好像不太像「有人傳給我」那種模式。'},
      {k:'D',text:'這讓我想到：我有沒有成為某人的「佳美腳蹤」？我有沒有把福音帶到什麼人面前？'}
    ],
    responses:{
      A:'那個人的腳蹤，影響了你的永恆。今天，你願不願意傳一句話給那個人：「謝謝你當初把福音帶到我面前」？',
      B:'「一些人一起拼出」——這正是保羅說的鏈條在真實生活中的樣子。今天，那些人裡面，有沒有一個你特別想感謝的？你願不願意讓他知道？',
      C:'神有很多帶人歸向祂的方式，不一定都是「某人傳福音」的模式。但幾乎每個人回頭看，都會發現有一些人、一些話、一些事，是神用來鋪路的。今天，你能找到那條路上的第一個人嗎？',
      D:'這個轉向自己的問題很重要。你今天站在信仰裡，有人的腳蹤走在你前面。今天，你的腳蹤正在走向誰？你願不願意為那個人禱告一次？'
    },
    reflectionTitle:'佳美的腳蹤',
    reflection:'「他們的腳蹤何等佳美」——保羅引用以賽亞書，描述把好消息帶來的人。\n\n誰的腳蹤把福音帶到你面前？你有沒有感謝過他/她？而你自己的腳蹤，正在走向誰？',
    baseItem:{emoji:'👟',name:'佳美的腳蹤',desc:'「報福音、傳喜信的人，他們的腳蹤何等佳美！」',slot:'hand'},
    bonusItem:{emoji:'📢',name:'傳道者的號角',desc:'「信道是從聽道來的，聽道是從基督的話來的」',slot:'hat'}
  },

  // ── 羅馬書 11 ──
  {
    chapter:'ROM11', sceneEmoji:'🌳',
    readTime:6,
    guide:{
      intro:'保羅用一棵橄欖樹講神的救恩計畫。以色列暫時被「鋸下幾根枝子」是為了讓外邦人能被接上樹根的肥汁；但這不是棄絕，而是奧秘——時候到了，被折下的枝子要重新接回。這一章從擔憂（神棄絕祂的百姓嗎？）走到讚嘆（深哉，神豐富的智慧和知識！），最後在「萬有都是本於他，倚靠他，歸於他」中安息。',
      outline:[
        {nodes:'1-10節', text:'神並沒有棄絕以色列——照著揀選的恩典，還有所留的餘數'},
        {nodes:'11-15節', text:'以色列的過失反倒讓救恩臨到外邦人，要激動他們發憤'},
        {nodes:'16-24節', text:'✦ 橄欖樹的比喻——野橄欖被接上，不可向舊枝子誇口'},
        {nodes:'25-32節', text:'奧秘揭曉：以色列全家都要得救，神將眾人都圈在不順服之中，要憐恤眾人'},
        {nodes:'33-36節', text:'頌讚詩——深哉，神豐富的智慧和知識，萬有都歸於他'}
      ],
      focus:'今日情境題聚焦在 16-24節——野橄欖被接上的人，要怎麼站在這份恩典裡。'
    },
    verse:'「你就不可向舊枝子誇口；若是誇口，當知道不是你托著根，乃是根托著你。」',
    verseRef:'—— 羅馬書 11:18',
    scene:'保羅在跟一群以外邦人為主的羅馬信徒講話。他用一棵橄欖樹比喻整個救恩史——舊枝子是以色列，新接上的野橄欖是外邦信徒。他看見一個危險的情緒正在萌芽：外邦信徒開始覺得「我被接上是因為我比較好」，於是他用一句話釘住他們：不是你托著根，乃是根托著你。',
    q:'保羅警告外邦信徒不要向被折下的枝子誇口——因為立得住的人，最容易忘記自己是被接上來的。回到你自己身上，這段經文最戳中你哪裡？',
    choices:[
      {k:'A',text:'我確實常常忘記，我的信不是我爭來的，是根托著我才站得住。'},
      {k:'B',text:'「不可自高，反要懼怕」——這種敬畏的緊張感，我其實已經很久沒有了。'},
      {k:'C',text:'我會不自覺地看不起某些「不信的人」，沒意識到自己也曾是那枝被折下的。'},
      {k:'D',text:'老實說，我現在連「站得住」都很勉強，談不上向誰誇口。'}
    ],
    responses:{
      A:'你願意承認這件事本身就是恩典——很多人一輩子都覺得是自己努力才有今天的信。今天的你，要對那條「托著你的根」說一句什麼？',
      B:'敬畏不是恐懼神懲罰你，是知道自己是「被接上」的、不是天生就在這棵樹上。這份緊張感弱了，往往是因為太久沒回頭看自己的來時路。今天試著回想一件神留你下來的事。',
      C:'保羅看見的就是這個——人一站穩，就忘了自己也曾在外面。願意承認這個的人，已經比大部分人離恩典更近一步。下次你心裡又升起那種優越感時，能不能小聲對自己說一句「我也是被接上的」？',
      D:'這句話不是責備你的——是給你看，連「站得住」都是根托著你的，不是你自己撐的。今天不用談誇口，能說出「我累了，請你繼續托住我」，就已經夠了。'
    },
    reflectionTitle:'被接上的人',
    reflection:'橄欖樹的比喻裡，最容易被忽略的一句話是：「不是你托著根，乃是根托著你。」站得住的人最容易忘記這件事——以為立得穩是因為自己夠好、信得夠深、做得夠對。\n\n回想你的信仰歷程，有沒有哪一刻，是「根托著你」而不是「你撐住自己」的證據？此刻，你願意把那個被托住的感覺，再一次交還給神嗎？',
    baseItem:{emoji:'🌳',name:'橄欖根的肥汁',desc:'「你這野橄欖得接在其中，一同得著橄欖根的肥汁」',slot:'bg'},
    bonusItem:{emoji:'👑',name:'難測的智慧',desc:'「深哉，神豐富的智慧和知識！他的判斷何其難測！他的蹤跡何其難尋！」',slot:'hat'}
  },

  // ── 羅馬書 12 ──
  {
    chapter:'ROM12', sceneEmoji:'🫀',
    readTime:4,
    guide:{
      intro:'第12章是羅馬書從神學進入生活的轉折點。保羅用「所以」連接了前11章的一切——因為神做了這一切，所以你的回應是什麼？活祭、心意更新、謙卑看自己、在群體中用恩賜服事、彼此相愛——這是福音活出來的樣子。',
      outline:[
        {nodes:'1-2節', text:'將身體獻上當活祭——不效法世界，心意更新，察驗神的旨意 ✦'},
      {nodes:'3-8節', text:'謙卑看自己，按信心的大小——身體各肢體有不同恩賜，各盡其職'},
      {nodes:'9-13節', text:'愛要無偽，恨惡惡事，在患難中忍耐，在禱告上恆切，供給聖徒的需用'},
      {nodes:'14-16節', text:'逼迫你的要祝福，與喜樂的同樂，與哀哭的同哭，不要自以為聰明'},
      {nodes:'17-21節', text:'不以惡報惡，盡力與眾人和睦，不要自己伸冤，要以善勝惡'}
      ],
      focus:'今日情境題聚焦在 1-2節——「活祭」這個意象，在你的日常生活中意味著什麼？'
    },
    verse:'「所以弟兄們，我以神的慈悲勸你們，將身體獻上，當作活祭，是聖潔的，是神所喜悅的；你們如此事奉乃是理所當然的。」',
    verseRef:'—— 羅馬書 12:1',
    scene:'保羅在前11章講完所有神學之後，用「所以」開始了第12章——這是回應的邀請。不是宗教儀式，而是把自己的身體、日常生活獻上。不要效法世界，要心意更新，去察驗神的旨意。',
    q:'「將身體獻上，當作活祭」——「活祭」這個意象，對你的日常生活有什麼具體的意涵？',
    choices:[
      {k:'A',text:'讓我想到：我的日常工作、家庭、習慣，都可以是這個祭壇上的一部分。'},
      {k:'B',text:'「活祭」最難的地方是「活」——死祭只需死一次，活祭每天都要選擇繼續擺上。'},
      {k:'C',text:'「不要效法世界」讓我思考：我的生活方式有多少是被文化塑造的，有多少是被神塑造的？'},
      {k:'D',text:'「理所當然」這個詞讓我有感——不是勉強做，而是因為明白了神的慈悲，這是自然的回應。'}
    ],
    responses:{
      A:'「日常生活都是祭壇的一部分」——這正是保羅說「活祭」的意思。今天，你的日常裡有沒有一個時刻——吃飯、通勤、跟家人說話——你願意對神說：「這個時刻也是祢的」？',
      B:'「每天都要選擇繼續擺上」——這是對活祭最深刻的理解。今天，你那個最難「繼續」的地方是什麼？你願不願意帶著它對神說：「我需要祢的恩典來繼續」？',
      C:'「有多少是被文化塑造的」——這是「不要效法世界」的實際操練。今天，你願意在哪一個具體的地方，讓神來重塑你的思考模式？',
      D:'「理所當然」——希臘原文是「合乎邏輯的」。如果你真的理解了神對你做的一切，把自己獻上是唯一說得通的回應。今天，你願不願意停下來，想一件神為你做過的事，然後讓那份感恩帶你走出下一步？'
    },
    reflectionTitle:'活祭的日常',
    reflection:'「所以」——保羅把11章的神學和12章的生活用這個字連起來。因為神做了這一切，所以你的回應是什麼？\n\n你今天的日常生活中，有哪一個具體的地方，你願意把它放上這個「活祭」的祭壇？',
    baseItem:{emoji:'🫀',name:'活祭的心',desc:'「將身體獻上，當作活祭，是聖潔的，是神所喜悅的。」',slot:'body'},
    bonusItem:{emoji:'🔄',name:'更新的心意',desc:'「不要效法這個世界，只要心意更新而變化，叫你們察驗何為神的善良、純全、可喜悅的旨意。」',slot:'hat'}
  },

  // ── 羅馬書 13 ──
  {
    chapter:'ROM13', sceneEmoji:'👥',
    readTime:3,
    guide:{
      intro:'第13章談到兩件看似不同的事：順服執政掌權者，和愛的命令。但它們有一個共同的根基——愛。順服政府是因為神設立了秩序，愛鄰舍是因為愛就完全了律法。保羅還加上了一個時間感：救恩近了，要脫去暗昧的行為。',
      outline:[
        {nodes:'1-7節', text:'順服執政掌權者——神設立的，不順服就是抵擋神；納糧納稅，給當得的'},
      {nodes:'8-10節', text:'愛的債是唯一允許的虧欠——愛人就完全了律法，愛是律法的總結 ✦'},
      {nodes:'11-14節', text:'時候到了，要從睡夢中醒來——救恩近了，脫去暗昧，穿上光明的軍裝'}
      ],
      focus:'今日情境題聚焦在 8-10節——「惟有彼此相愛要常以為虧欠」，你有沒有一個愛的債想要還？'
    },
    verse:'「凡事都不可虧欠人，惟有彼此相愛要常以為虧欠，因為愛人的就完全了律法。」',
    verseRef:'—— 羅馬書 13:8',
    scene:'保羅談到順服執政掌權者，然後說到愛的債——這是唯一允許的「虧欠」。愛鄰舍就是完全了律法的意思，因為「不可姦淫、不可殺人、不可偷盜」都包括在「愛人如己」這一句話裡。',
    q:'「惟有彼此相愛要常以為虧欠」——你現在生命中，有沒有一個關係是你覺得「愛的債」還沒還清的？',
    choices:[
      {k:'A',text:'有——有一個人我知道我應該更多付出，但一直沒有行動。'},
      {k:'B',text:'我覺得「愛的債永遠還不清」這個概念，讓愛變成動詞而不是名詞——是持續的行動。'},
      {k:'C',text:'有一個關係我覺得我付出很多，但對方好像不在乎——這讓我不確定要繼續嗎？'},
      {k:'D',text:'「愛人如己」——我有時候覺得愛自己都不夠，怎麼愛別人呢？'}
    ],
    responses:{
      A:'「知道應該，但沒行動」——這個知與行的距離，有時候只需要一個小小的第一步。今天是什麼？一通電話？一封訊息？一個擁抱？',
      B:'「愛是持續的行動」——完全正確。保羅說「常以為虧欠」，意思是愛不是可以還清的債，而是一種持續的姿態。今天，有沒有一個人，你可以對他做一件小事，讓愛這個動詞再動一次？',
      C:'這是很真實的掙扎。保羅說「愛人如己」，沒有說「等對方也愛你才愛」。但這不代表要讓自己受傷。今天，你願不願意問自己：「我在這段關係裡，需要的是更多的愛，還是更清楚的邊界？」',
      D:'「愛自己都不夠」——這個感覺值得停下來看看。保羅說的「如己」，是以「自己需要被愛、值得被愛」為前提的。今天，你願不願意對神說：「我需要先被祢愛，才知道怎麼愛別人」？'
    },
    reflectionTitle:'愛的債',
    reflection:'「惟有彼此相愛，要常以為虧欠」——這是唯一允許持續的債。\n\n你現在有沒有一個「愛的債」想要還？今天可以做什麼具體的小事，朝著那個方向走一步？',
    baseItem:{emoji:'👥',name:'鄰舍的手',desc:'「愛人如己」',slot:'hand'},
    bonusItem:{emoji:'❤️',name:'永不還清的愛',desc:'「惟有彼此相愛，要常以為虧欠」',slot:'hat'}
  },

  // ── 羅馬書 14 ──
  {
    chapter:'ROM14', sceneEmoji:'🍽️',
    readTime:4,
    guide:{
      intro:'第14章處理教會內部的「灰色地帶」紛爭——有人吃一切食物，有人只吃蔬菜；有人看某日比別的日子重要，有人看每日都一樣。保羅說：不要論斷對方，也不要讓你的自由成為別人跌倒的石頭。各人在神面前站立，以建立對方為目標。',
      outline:[
        {nodes:'1-4節', text:'接納信心軟弱的人，不要為飲食論斷——他是神的僕人，由神評判'},
      {nodes:'5-9節', text:'各人心裡要確定，無論吃不吃、守日不守日，都是為主'},
      {nodes:'10-12節', text:'你為何論斷弟兄？我們各人必要將自己的事在神面前說明 ✦'},
      {nodes:'13-18節', text:'不叫弟兄跌倒——你的自由不能成為別人的絆腳石，神的國不在吃喝'},
      {nodes:'19-23節', text:'追求和睦與彼此建立，不因食物毀壞神的工程；各人要憑信心而行'}
      ],
      focus:'今日情境題聚焦在 10-13節——你有沒有在教會群體中，因不同標準與人產生過摩擦？'
    },
    verse:'「這樣看來，我們各人必要將自己的事在神面前說明。所以，我們不可再彼此論斷，寧可定意誰也不給弟兄放下絆腳跌人之物。」',
    verseRef:'—— 羅馬書 14:12-13',
    scene:'教會裡有信心軟弱的人和信心剛強的人——有人覺得可以吃一切食物，有人只吃蔬菜；有人看某日比別的日子重要，有人看每日都一樣。保羅說：不要論斷對方，各人要在神面前站立，不要讓你的自由成為別人跌倒的原因。',
    q:'「不要論斷對方，也不要使弟兄跌倒」——你有沒有在教會群體中，因為不同的信仰習慣或標準，而與人產生過摩擦？',
    choices:[
      {k:'A',text:'有——我覺得自己在某些「灰色地帶」的立場和別人不同，讓我有點孤立的感覺。'},
      {k:'B',text:'我比較是被論斷的那方——有人覺得我「不夠聖潔」，這讓我很受傷。'},
      {k:'C',text:'我有時候是論斷別人的那方——我對某些行為有很強的意見，但保羅讓我反思這一點。'},
      {k:'D',text:'「各人必要將自己的事在神面前說明」——這讓我想到，最後的評審不是弟兄，是神。'}
    ],
    responses:{
      A:'「不同立場帶來孤立」——這是教會真實的張力。保羅的解方不是「大家都一樣」，而是「在各自立場上，都以神為主，都不論斷對方」。今天，那個跟你立場不同的人，你願不願意先放下立場，問他：「你最近好嗎？」',
      B:'「被論斷，很受傷」——這是保羅在這章要保護的那一方。你受的傷，保羅是看見的。今天，你願不願意帶著那份受傷對神說：「祢知道我的痛，請祢來醫治」？',
      C:'「我是論斷別人的那方」——這個誠實需要勇氣。保羅問：他也是在為主而活，各人的良心在神面前。今天，你願不願意在心裡對那個你論斷過的人說：「我不是你的審判者」？',
      D:'「最後的評審是神」——這個提醒同時解放了被論斷的人，也約束了論斷人的人。今天，有沒有一個你正在用自己的標準評斷的人或事，你願不願意把那個評斷交給神？'
    },
    reflectionTitle:'灰色地帶',
    reflection:'保羅說：神的國不在乎吃喝，只在乎公義、和平，並聖靈中的喜樂。\n\n你在信仰群體裡，有沒有一個「灰色地帶」的議題讓你跟人有摩擦？你能不能把那個議題暫時放下，先看看彼此身上有沒有「公義、和平、喜樂」？',
    baseItem:{emoji:'🫒',name:'追求和睦',desc:'「所以，我們務要追求和睦的事與彼此建立德行的事。」',slot:'hand'},
    bonusItem:{emoji:'🕊️',name:'和平的使者',desc:'「因為神的國不在乎吃喝，只在乎公義、和平，並聖靈中的喜樂。」',slot:'body'}
  },

  // ── 羅馬書 15 ──
  {
    chapter:'ROM15', sceneEmoji:'🤝',
    readTime:5,
    guide:{
      intro:'保羅在羅馬書接近尾聲，從神學轉向實際的群體生活。這一章談的是：強壯的人如何對待軟弱的人，以及基督如何成為我們的榜樣。',
      outline:[
        {nodes:'1-6節', text:'堅固的人應該擔代不堅固人的軟弱，不求自己的喜悅——效法基督的榜樣'},
        {nodes:'7-13節', text:'彼此接納，如同基督接納我們——外邦人與猶太人同蒙應許'},
        {nodes:'14-21節', text:'保羅說明自己的使命：把福音傳到基督名未曾被稱過的地方'},
        {nodes:'22-33節', text:'保羅分享旅行計畫，請求羅馬信徒為他禱告'}
      ],
      focus:'今日情境題聚焦在1-7節——強壯的人如何在群體中擔代軟弱的人，以及接納的功課。'
    },
    verse:'「所以，你們要彼此接納，如同基督接納你們一樣，使榮耀歸與神。」',
    verseRef:'—— 羅馬書 15:7',
    scene:'保羅說「堅固的人應該擔代不堅固人的軟弱，不求自己的喜悅」——然後他說基督也是這樣做的。接納，不是因為對方夠好，而是因為基督先這樣接納了我們。',
    q:'保羅說「堅固的人要擔代不堅固的人」——在你的生命裡，你通常扮演哪一個角色？',
    choices:[
      {k:'A',text:'我常常是那個「堅固的人」，但有時候會覺得累，想被人擔代。'},
      {k:'B',text:'我常常是那個「不堅固的人」，很感謝身邊有人願意擔代我。'},
      {k:'C',text:'我在不同情境下會換角色，有時強有時弱。'},
      {k:'D',text:'老實說，我不太確定自己是哪一種，我還在摸索。'}
    ],
    responses:{
      A:'「堅固的人也需要被擔代」——這是保羅沒有明說但暗示的真實。你的疲倦不是軟弱，而是你一直在給出的證明。今天，有沒有一個人，你可以告訴他：「我最近其實有點撐不住」？',
      B:'被擔代是一種恩典，能接受幫助本身就需要勇氣。你願意讓別人進來，這也是信任的功課。今天，有沒有機會跟那個擔代你的人說：「我其實很感謝你那時候在」？',
      C:'流動性其實很健康——群體的美麗就在於我們不需要永遠是同一個角色。今天，你現在比較靠哪一邊？你現在需要的，是有人陪，還是有人幫你做什麼？',
      D:'不確定自己是哪一種，有時候反而是因為你對自己很誠實。今天，有沒有一個你信任的人，你可以跟他說：「我最近其實有點搞不清楚自己在幹嘛」？'
    },
    reflectionTitle:'接納的功課',
    reflection:'保羅說基督「不求自己的喜悅」，而是擔代了我們的軟弱。這是接納的最高形式——不是因為對方夠好，而是因為祂先這樣接納了我們。\n\n你生命中有沒有一個人，接納他對你來說很難？今天，你願不願意把基督接納你的方式，試著用在那個人身上——哪怕只是心裡先說一聲「我願意試試」？',
    baseItem:{emoji:'🤝',name:'擔代的手',desc:'「我們堅固的人，應該擔代不堅固人的軟弱」',slot:'hand'},
    bonusItem:{emoji:'🌿',name:'接納的橄欖枝',desc:'「如同基督接納你們一樣」',slot:'hat'}
  },

  // ── 羅馬書 16 ──
  {
    chapter:'ROM16', sceneEmoji:'📜',
    readTime:4,
    guide:{
      intro:'羅馬書16章是一長串的問安名單——32個人名，其中10位是女性，各種身份的人都有。很多人讀到這章想跳過，但保羅把每一個人都記念，因為他們對他都有意義。',
      outline:[
        {nodes:'1-16節', text:'保羅問安名單——弟兄姐妹、同工、在主裡受苦的人，一個都沒有被遺忘'},
        {nodes:'17-20節', text:'警告要留意那些造成分裂、使人跌倒的人'},
        {nodes:'21-24節', text:'同工們的問安'},
        {nodes:'25-27節', text:'榮耀歸給神——羅馬書的最終頌讚'}
      ],
      focus:'今日情境題聚焦在1-16節——保羅如何記念每一個人，以及我們生命中那些值得被感謝的人。'
    },
    verse:'「問百基拉和亞居拉安。他們在基督耶穌裡與我同工，也為我的命將自己的頸項置之度外。」',
    verseRef:'—— 羅馬書 16:3-4',
    scene:'羅馬書16章是一長串的問安名單，32個人名，10位女性。很多人讀到這章就想跳過，但保羅把這些人一個個列出來，是因為他們每一個人對他都有意義。百基拉和亞居拉甚至為他的命把頸項置之度外——保羅把這件事寫進了聖經，讓幾千年來的人都知道。',
    q:'保羅在信末一個個記念這些人——你有沒有一個人，他在你信仰旅程中扮演了重要的角色，但你可能從來沒有好好感謝過？',
    choices:[
      {k:'A',text:'有——有一個人的陪伴或話語，在我最需要的時候出現，我一直沒有機會說謝謝。'},
      {k:'B',text:'我想到的不是一個人，而是一群人——小組、教會，很多人共同塑造了我。'},
      {k:'C',text:'我覺得感謝這件事我做得不夠好，總覺得「對方應該知道」就沒有說出口。'},
      {k:'D',text:'老實說，我現在想不到特定的人，但這個問題讓我想去回想。'}
    ],
    responses:{
      A:'那個「沒有機會說謝謝」，有時候只是一個行動的距離。今天，你願不願意傳一句話給那個人：「我一直想跟你說，你那時候在，對我來說真的很重要」？',
      B:'群體的恩典往往是最容易被視為理所當然的。今天，有沒有其中一個人，你可以讓他知道：「你是那群人裡面，我很感謝神把你放在我生命裡的」？',
      C:'「對方應該知道」是感謝最常見的天敵。說出口的感謝和沒說出口的感謝，對對方的意義完全不同。今天，你願不願意說出那句一直沒說出口的話？',
      D:'光是願意去回想，就已經是一種感恩的姿態了。今天，給自己五分鐘，想想誰在你生命裡留下過痕跡——如果想到了，你願不願意傳一句話讓他知道？'
    },
    reflectionTitle:'被記念的人',
    reflection:'保羅記念百基拉和亞居拉「為我的命把頸項置之度外」——他們為保羅冒過生命危險，保羅把這件事寫進了聖經，讓幾千年來的人都知道他們的名字。\n\n你生命中有沒有一個「百基拉和亞居拉」？他們或許沒有為你冒生命危險，但在某個關鍵時刻，他們為你付出了很多。今天，你願不願意讓他們知道——他們在你心裡，是被記念的人？',
    baseItem:{emoji:'📜',name:'記念的名冊',desc:'「問百基拉和亞居拉安，他們在基督耶穌裡與我同工」',slot:'hand'},
    bonusItem:{emoji:'🕊️',name:'同工的信物',desc:'「與我同工的提摩太，和我的親屬路求、耶孫、所西巴德，問你們安。」',slot:'hat'}
  },

  // ── 哥林多前書 1 ──
  {
    chapter:'COR1_1', sceneEmoji:'✉️',
    readTime:4,
    guide:{
      intro:'保羅寫信給哥林多教會——一個問題很多的教會。開門見山，他就提到教會裡有分黨分派，然後說了一句讓人意外的話：基督是不可分的。',
      outline:[
        {nodes:'1-9節', text:'問安與感謝——保羅肯定哥林多信徒在恩賜上的豐富'},
        {nodes:'10-17節', text:'分黨分派的問題——「我是屬保羅的、我是屬亞波羅的」，保羅嚴肅指出這是錯誤'},
        {nodes:'18-25節', text:'十字架的道理——在世人看來是愚拙，在得救的人卻是神的大能'},
        {nodes:'26-31節', text:'神揀選的邏輯——不是揀選有智慧、有能力的，而是揀選世上愚拙的'}
      ],
      focus:'今日情境題聚焦在18-25節——十字架的道理在世人看來是愚拙的，你如何面對信仰被人覺得「不理性」？'
    },
    verse:'「因為十字架的道理，在那滅亡的人為愚拙，在我們得救的人，卻為神的大能。」',
    verseRef:'—— 哥林多前書 1:18',
    scene:'哥林多是一座充滿智慧與辯論文化的城市，教會裡的人也把這種文化帶進來——比較老師、分黨派、追求高深的道理。保羅說：不是的，十字架才是核心。而十字架，在世人眼中，是愚拙的。',
    q:'保羅說十字架的道理「在世人看來是愚拙的」——你有沒有一個時刻，你的信仰讓你在別人眼中看起來很奇怪或不理性？',
    choices:[
      {k:'A',text:'有——我在某個場合說了關於信仰的話，被別人用奇怪的眼神看，那個眼神我還記得。'},
      {k:'B',text:'我還沒有真正面對過這種處境，我的信仰大部分時間是「隱形」的。'},
      {k:'C',text:'我有時候會調整自己表達信仰的方式，讓它聽起來「比較合理」，但我不確定這樣對不對。'},
      {k:'D',text:'老實說，我自己有時候也覺得某些信仰的部分很難說清楚，不只是別人覺得奇怪。'}
    ],
    responses:{
      A:'那個眼神很真實，也很難受。但保羅說十字架本來就是「愚拙」的——不是因為它沒有道理，而是因為它的邏輯跟世界的邏輯不同。今天，你願不願意回想那個時刻，問自己：「那次之後，我有沒有因此縮起來？」',
      B:'信仰隱形不一定是問題，但值得問自己：是環境讓它隱形，還是我讓它隱形？今天，有沒有一個場合，你其實可以輕輕說一句關於信仰的話，但你沒有說？',
      C:'調整表達方式本身不是問題，問題是調整的目的——是為了讓對方更容易理解，還是為了讓自己不要太突出？今天，你願不願意問自己：「我最近有沒有因為怕被看奇怪，而說了一個比較安全的版本？」',
      D:'「說不清楚」有時候正是信仰最真實的地方——因為它超出了我們能用邏輯完全框住的範圍。今天，有沒有一個你一直說不清楚的信仰問題，你願不願意帶著它去禱告，就說：「我不太懂，但我還是在這裡」？'
    },
    reflectionTitle:'愚拙的智慧',
    reflection:'「神的愚拙，總比人智慧；神的軟弱，總比人強壯。」保羅說的這句話，翻轉了所有關於「強大」和「有道理」的定義。十字架不是因為沒有道理才被稱為愚拙，而是因為它的道理太不像這個世界的邏輯。\n\n你現在生命中有沒有一件事，用「世界的邏輯」看是說不通的，但你選擇用信心繼續走？那件事是什麼？今天，你願不願意在心裡對神說：「這件事我不完全懂，但我選擇相信祢」？',
    baseItem:{emoji:'✉️',name:'哥林多的書信',desc:'「奉神旨意，蒙召作耶穌基督使徒的保羅，同兄弟所提尼，」',slot:'hand'},
    bonusItem:{emoji:'⚡',name:'十字架的大能',desc:'「在我們得救的人，卻為神的大能」',slot:'bg'}
  },

  // ── 哥林多前書 2 ──
  {
    chapter:'COR1_2', sceneEmoji:'🕯️',
    readTime:3,
    guide:{
      intro:'哥林多前書第2章，保羅說明他傳福音的方式——不是用高言大智，而是帶著軟弱、懼怕，單單傳講耶穌基督並祂釘十字架。然後他談到聖靈的工作：祂讓我們明白神所賜給我們的恩典。',
      outline:[
        {nodes:'1-5節', text:'保羅說明自己傳道的方式——不靠言語智慧，只靠聖靈和大能的明證'},
        {nodes:'6-10節', text:'神隱藏的智慧——這世代的人看不見，但神藉著聖靈向愛祂的人顯明'},
        {nodes:'11-13節', text:'聖靈的工作——讓我們明白神所賜給我們的恩典'},
        {nodes:'14-16節', text:'屬靈的人與屬血氣的人——只有屬靈的人才能看見屬靈的事'}
      ],
      focus:'今日情境題聚焦在1-5節——保羅說他是帶著軟弱、懼怕來到哥林多的，這讓我們思考：軟弱和信心可以同時存在嗎？'
    },
    verse:'「我在你們那裏，又軟弱，又懼怕又甚戰兢。」',
    verseRef:'—— 哥林多前書 2:3',
    scene:'保羅去哥林多之前，剛在雅典遭遇挫折——他在亞略巴古的講道幾乎沒有什麼回應。帶著這樣的經歷，他來到哥林多。他沒有假裝沒事，他說：「我在你們那裡，又軟弱，又懼怕，又甚戰兢。」但他繼續傳講。',
    q:'保羅說他傳福音時是「軟弱、懼怕、戰兢」的——你有沒有一件你覺得神呼召你做、但你一直覺得自己不夠的事？',
    choices:[
      {k:'A',text:'有——我知道那件事，但我一直在等自己「準備好」，結果一直沒有開始。'},
      {k:'B',text:'有——我已經在做了，但我心裡常常覺得自己不夠格，怕被人看穿。'},
      {k:'C',text:'我不確定神有沒有呼召我做什麼特別的事，我還在尋找方向。'},
      {k:'D',text:'老實說，我覺得「呼召」這件事對我來說很遙遠，我還沒認真想過。'}
    ],
    responses:{
      A:'「等準備好」是一個很誠實的狀態，但保羅告訴我們：他從來沒有準備好，他是帶著軟弱去的。今天，那件事裡，有沒有一個最小的第一步，小到不需要你準備好也能做？',
      B:'「怕被人看穿」說明你其實很在乎那件事——不在乎的人不會怕。保羅也怕，但他繼續傳講。今天，你願不願意告訴神：「我很怕，但我還是想繼續」？',
      C:'還在尋找方向是真實的，不是問題。有時候呼召不是一個大聲音，而是一個小小的「這件事好像跟我有關」。今天，有沒有一件事，你心裡有過這種感覺，但你沒有認真對待它？',
      D:'「沒認真想過」是一個很誠實的回答。呼召有時候不是在特別的時刻出現，而是在日常生活裡慢慢清晰。今天，你願不願意帶著這個問題禱告一次：「神，祢要我做什麼？」'
    },
    reflectionTitle:'軟弱裡的信心',
    reflection:'保羅說他去哥林多時「又軟弱，又懼怕，又甚戰兢」——這不是謙虛的說法，而是真實的狀態。但他沒有因此不去。他的力量不是來自自信，而是來自聖靈和大能的明證。\n\n你生命中有沒有一件事，你是帶著軟弱和懼怕去做的？那件事後來怎麼了？今天，你願不願意把你現在的軟弱告訴神，然後問祂：「這樣的我，祢還能用嗎？」',
    baseItem:{emoji:'🕯️',name:'戰兢的燈火',desc:'「我在你們那裡，又軟弱，又懼怕，又甚戰兢」',slot:'hand'},
    bonusItem:{emoji:'🌟',name:'聖靈的啟示',desc:'「只有神藉着聖靈向我們顯明了。」',slot:'hat'}
  },

  // ── 哥林多前書 3 ──
  {
    chapter:'COR1_3', sceneEmoji:'🌱',
    readTime:3,
    guide:{
      intro:'保羅繼續處理哥林多教會的分黨問題。他用農業和建築兩個比喻說明：傳道人只是工人，神才是主人。教會是神的田地，也是神的建築——根基只有一個，就是耶穌基督。',
      outline:[
        {nodes:'1-9節', text:'保羅和亞波羅只是工人——一個栽種、一個澆灌，但叫他生長的是神'},
        {nodes:'10-15節', text:'建造的比喻——根基是耶穌基督，各人要謹慎怎樣在上面建造'},
        {nodes:'16-17節', text:'你們是神的殿——聖靈住在你們裡面，這殿是聖的'},
        {nodes:'18-23節', text:'不要自欺——世上的智慧在神看來是愚拙的，萬有都是你們的'}
      ],
      focus:'今日情境題聚焦在1-9節——保羅說他只是栽種的，亞波羅只是澆灌的，叫他生長的是神。這讓我們思考：我們在信仰旅程中，誰是那個「栽種」和「澆灌」的人？'
    },
    verse:'「我栽種了，亞波羅澆灌了，惟有神叫他生長。」',
    verseRef:'—— 哥林多前書 3:6',
    scene:'哥林多教會有人說「我是屬保羅的」，有人說「我是屬亞波羅的」——好像在比較哪個老師比較厲害。保羅說：你們都搞錯了。我只是栽種的，亞波羅只是澆灌的，真正讓生命成長的，是神。',
    q:'回想你的信仰旅程，有沒有一個人是神用來「栽種」或「澆灌」你的？',
    choices:[
      {k:'A',text:'有——有一個人說過一句話，或做過一件事，讓我跟信仰的關係有了不一樣的轉折。'},
      {k:'B',text:'有——不是一個人，是很多人，在不同的時期一棒接一棒地陪著我走。'},
      {k:'C',text:'我說不清楚是誰，但我知道我今天的信仰不是自己走到這裡的。'},
      {k:'D',text:'老實說，我現在的信仰還很脆弱，我不確定有沒有人真的在澆灌我。'}
    ],
    responses:{
      A:'那句話或那件事，可能那個人自己都不記得了——但它在你生命裡留下了根。今天，你願不願意告訴那個人：「你可能不知道，但你那時候說的話，我一直記得」？',
      B:'一棒接一棒——這是教會最美的樣子。每一個人都是神手裡的工具，在你生命裡的不同季節出現。今天，你願不願意想想，現在是誰在澆灌你？',
      C:'「不是自己走到這裡的」——這個認識本身就是一種感恩。今天，你願不願意對神說：「謝謝祢一路安排那些人在我旁邊」？',
      D:'「信仰還很脆弱」是一個很誠實的狀態。保羅說叫他生長的是神——不是你要先夠強，神才能工作。今天，你願不願意跟神說：「我很脆弱，但我還是來了」？'
    },
    reflectionTitle:'栽種與澆灌',
    reflection:'保羅說「我栽種了，亞波羅澆灌了，惟有神叫他生長」——這句話把所有的功勞都還給了神。傳道人、老師、小組長，他們都只是工人，真正讓生命改變的，從來都是神。\n\n你現在的生命裡，有沒有一個人正在等待被「栽種」或「澆灌」？也許是你的家人、朋友、同事。今天，你願不願意問神：「祢要我成為誰生命裡的那個工人？」',
    baseItem:{emoji:'🌱',name:'栽種的種子',desc:'「我栽種了，亞波羅澆灌了，惟有神叫他生長。」',slot:'hand'},
    bonusItem:{emoji:'🏛️',name:'神殿的根基',desc:'「因為那已經立好的根基，就是耶穌基督，此外沒有人能立別的根基。」',slot:'bg'}
  },

  // ── 哥林多前書 4 ──
  {
    chapter:'COR1_4', sceneEmoji:'⚖️',
    readTime:3,
    guide:{
      intro:'保羅繼續回應哥林多教會的分黨問題。這一章他談到使徒的身份和處境——不是世人眼中的成功者，而是像被判死刑的囚犯、世界的污穢。他說這些不是抱怨，而是讓哥林多人看清楚：什麼才是真正的跟隨基督。',
      outline:[
        {nodes:'1-5節', text:'使徒是基督的執事——審判我的是主，不是你們，也不是我自己'},
        {nodes:'6-13節', text:'使徒的真實處境——飢餓、口渴、赤身、挨打，成了世界的污穢'},
        {nodes:'14-17節', text:'保羅以父親的心說話——我在基督裡用福音生了你們，提摩太會提醒你們我的行事為人'},
        {nodes:'18-21節', text:'保羅的警告——我要到你們那裡，要看的不是言語，乃是權能'}
      ],
      focus:'今日情境題聚焦在1-5節——保羅說審判他的是主，不是人，也不是他自己。這讓我們思考：我們是活在人的眼光裡，還是活在神的眼光裡？'
    },
    verse:'「我被你們論斷，或被別人論斷，我都以為極小的事；連我自己也不論斷自己。」',
    verseRef:'—— 哥林多前書 4:3',
    scene:'哥林多教會的人在評論保羅——比較他和亞波羅，議論他的言語和行事。保羅說了一句讓人意外的話：你們怎麼看我，對我來說是極小的事。不是因為他不在乎人，而是因為他知道真正的審判者是誰。',
    q:'你在生活中，有沒有一件事你一直很在意別人怎麼看你、怎麼評論你？',
    choices:[
      {k:'A',text:'有——我很在意某個人或某些人對我的看法，他們的評論會影響我很久。'},
      {k:'B',text:'有——我在意的不是特定的人，而是一種「被人評論」的感覺，我很怕被誤解。'},
      {k:'C',text:'我知道不應該太在意，但做起來很難，我還在學習怎麼放下。'},
      {k:'D',text:'老實說，我有時候連自己也不放過自己，我對自己的論斷比別人還嚴苛。'}
    ],
    responses:{
      A:'那個人的評論在你心裡佔了多少空間？保羅說他把這件事看作「極小」——不是因為他麻木，而是因為他知道誰的話才算數。今天，你願不願意把那個人的評論放在神面前，問祂：「祢怎麼看我？」',
      B:'「怕被誤解」說明你其實很想被真正看見。保羅也被誤解，但他選擇把自己交給那位真正了解他的神。今天，你願不願意告訴神：「我很怕被誤解，但我選擇相信祢看見我真實的樣子」？',
      C:'「知道但做不到」是信仰成長最誠實的狀態。今天，有沒有一個你一直放不下的評論？你願不願意就帶著它禱告，不用先放下，就說：「神，我還放不下，但我想試試」？',
      D:'「對自己最嚴苛」——保羅說「連我自己也不論斷自己」，這句話對你說的是：你不需要當自己的法官。今天，你願不願意對自己說一句你最需要聽到的話？'
    },
    reflectionTitle:'誰的眼光',
    reflection:'保羅說「我被你們論斷，或被別人論斷，我都以為極小的事」——這不是冷漠，而是一種深深的自由。他知道在神面前，人的評論和自我評論都不是最終的裁決。\n\n你生命中有沒有一個評論——來自別人或來自你自己——你一直沒能放下？今天，你願不願意把那個評論帶到神面前，問祂：「祢怎麼說？」',
    baseItem:{emoji:'⚖️',name:'公義的天秤',desc:'「我被你們論斷，或被別人論斷，我都以為極小的事。」',slot:'hand'},
    bonusItem:{emoji:'👑',name:'主的審判台',desc:'「那時，各人要從神那裡得著稱讚。」',slot:'hat'}
  },

  // ── 哥林多前書 5 ──
  {
    chapter:'COR1_5', sceneEmoji:'🚪',
    readTime:3,
    guide:{
      intro:'哥林多前書5章，保羅處理一件教會裡發生的嚴重事件——有人與繼母同居，而教會不但沒有處理，反而還自誇。保羅嚴肅指出：教會對罪的態度，關係到整個群體的健康。',
      outline:[
        {nodes:'1-5節', text:'保羅指責教會的驕傲——這樣的事應該哀痛，要把犯罪的人交給撒但'},
        {nodes:'6-8節', text:'酵的比喻——一點酵能使全團發起，要把舊酵除盡，用無酵餅守節'},
        {nodes:'9-13節', text:'保羅澄清他的意思——不是叫你們不與世上犯罪的人來往，而是不與教會裡犯罪的弟兄來往'}
      ],
      focus:'今日情境題聚焦在6-8節——「一點酵能使全團發起」。這讓我們思考：我們生命裡有沒有一些「小事」，其實正在悄悄影響整個生命的走向？'
    },
    verse:'「你們既是無酵的麵，應當把舊酵除淨，好使你們成為新團；因為我們逾越節的羔羊基督，已經被殺獻祭了。」',
    verseRef:'—— 哥林多前書 5:7',
    scene:'保羅用一個猶太節期的比喻說話——逾越節前，家裡所有的酵都要除盡。哪怕只是一點點酵，也能讓整團麵發起來。他說：你們已經是無酵的麵了，那就活出無酵的樣子。',
    q:'「一點酵能使全團發起」——你生命裡有沒有一個你知道應該處理、但一直沒有處理的「小事」？',
    choices:[
      {k:'A',text:'有——我知道那件事，我也知道它在影響我，但我一直在拖，因為處理它很麻煩。'},
      {k:'B',text:'有——我一直告訴自己「這只是小事」，但心裡其實知道它不小。'},
      {k:'C',text:'我不確定是哪一件事，但我隱約感覺生命裡有什麼地方不太對，說不清楚。'},
      {k:'D',text:'老實說，我現在想不到，但這個問題讓我想認真想一想。'}
    ],
    responses:{
      A:'「因為處理它很麻煩」——這是最誠實的理由。但保羅說要把舊酵除盡，不是因為容易，而是因為值得。今天，那件事裡，有沒有一個最小的第一步，你今天可以做？',
      B:'「心裡知道它不小」——你其實已經知道答案了。今天，你願不願意把那件事說出來——對神，或對一個你信任的人說：「我一直在逃避這件事」？',
      C:'「隱約感覺不太對」是一個很重要的訊號，值得認真對待。今天，你願不願意安靜下來，讓神指給你看——就禱告說：「神，祢看見我生命裡那個地方，請祢告訴我」？',
      D:'願意認真想一想，就已經是開始了。今天，給自己五分鐘的安靜，問神：「祢想讓我看見什麼？」不用急著找答案，就讓這個問題在心裡停留一下。'
    },
    reflectionTitle:'除盡舊酵',
    reflection:'保羅說「你們既是無酵的麵，應當把舊酵除淨」——這句話的邏輯很特別：不是「你們要努力成為無酵的麵」，而是「你們已經是無酵的麵了，現在活出你們本來的樣子」。\n\n你生命裡有沒有一個「舊酵」——一個習慣、一段關係、一個模式——你知道它不屬於你現在的身份，但你還沒有認真處理它？今天，你願不願意帶著那件事禱告，就說：「神，我知道這個需要處理，我需要祢的幫助」？',
    baseItem:{emoji:'🍞',name:'無酵的新餅',desc:'「所以，我們守這節不可用舊酵，也不可用惡毒、邪惡的酵，只用誠實真正的無酵餅。」',slot:'hand'},
    bonusItem:{emoji:'🐑',name:'逾越節的羔羊',desc:'「你們既是無酵的麵，應當把舊酵除淨，好使你們成為新團；因為我們逾越節的羔羊基督，已經被殺獻祭了。」',slot:'bg'}
  },

  // ── 哥林多前書 6 ──
  {
    chapter:'COR1_6', sceneEmoji:'⚡',
    readTime:4,
    guide:{
      intro:'哥林多前書6章，保羅處理兩個問題：一是信徒彼此告上法庭，二是身體的聖潔。這兩個看似不同的問題，保羅用同一個核心回答：你們的身體是聖靈的殿，你們是用重價買來的。',
      outline:[
        {nodes:'1-8節', text:'信徒彼此告狀——為什麼不情願吃虧呢？在外邦人面前打官司是羞恥'},
        {nodes:'9-11節', text:'不義的人不能承受神的國——但你們奉主耶穌的名，並藉著神的靈，已經洗淨、成聖、稱義了'},
        {nodes:'12-20節', text:'身體的聖潔——身體不是為淫亂，乃是為主；你們的身子就是聖靈的殿'}
      ],
      focus:'今日情境題聚焦在19-20節——「你們的身子就是聖靈的殿」。核心不是身體管理，而是主權與歸屬：你不屬於自己，你是重價買來的。'
    },
    verse:'「豈不知你們的身子就是聖靈的殿嗎？這聖靈是從神而來，住在你們裡頭的；並且你們不是自己的人，因為你們是重價買來的。所以，要在你們的身子上榮耀神。」',
    verseRef:'—— 哥林多前書 6:19-20',
    scene:'哥林多是一座道德風氣非常開放的城市，「凡事都可行」是當時流行的口號。保羅說：是的，凡事都可行，但不都有益處。然後他說了一句話，把整個討論拉到另一個層次：你們的身子就是聖靈的殿。',
    q:'「你們不是自己的人，因為你們是重價買來的」——這句話讓你有什麼感受？',
    choices:[
      {k:'A',text:'這句話讓我感到被珍視——我的價值不是由我的表現決定的，而是在十字架上就定了。'},
      {k:'B',text:'這句話讓我有點慚愧——我常常活得好像自己是自己的主人，沒有考慮到神。'},
      {k:'C',text:'老實說，我跟自己的身體關係很複雜，這句話讓我有點感動，但也有點掙扎。'},
      {k:'D',text:'我知道這個道理，但在生活的壓力下，我常常忘記自己是屬於神的。'}
    ],
    responses:{
      A:'「重價買來的」——這個價值是十字架定的，不是你的表現決定的。今天，有沒有一個你覺得自己「不夠好」的地方，你願不願意帶著它對神說：「但祢說我是重價買來的」？',
      B:'「活得好像自己是自己的主人」——這是很誠實的狀態。今天，有沒有一個你一直自己做主的地方，你願不願意把它交給神，說：「這裡也是祢的」？',
      C:'「有點感動，也有點掙扎」——這兩個感受可以同時存在。今天，你願不願意帶著這個掙扎告訴神：「我不太喜歡自己的身體，但謝謝祢住在裡面」？',
      D:'「常常忘記」——不是你沒有信心，而是生活太快。今天，你願不願意讓這句話在心裡停留一下：「我是重價買來的，我不是自己的人」？'
    },
    reflectionTitle:'重價買來的',
    reflection:'保羅說「你們不是自己的人，因為你們是重價買來的」——這句話翻轉了所有關於「我的身體我做主」的邏輯。不是說身體不重要，而是說身體比你以為的更重要，重要到神願意用祂兒子的命來買回它。\n\n你今天對待自己的方式，反映出你相信自己的價值是什麼？今天，你願不願意帶著這個問題安靜片刻，讓神告訴你：「你在我眼中是重價買來的」？',
    baseItem:{emoji:'🏛️',name:'聖靈的殿',desc:'「但與主聯合的，便是與主成為一靈。」',slot:'bg'},
    bonusItem:{emoji:'🫧',name:'奉主名的洗淨',desc:'「你們中間也有人從前是這樣；但如今你們奉主耶穌基督的名，並藉著我們神的靈，已經洗淨，成聖，稱義了。」',slot:'hat'}
  },

  // ── 哥林多前書 7 ──
  {
    chapter:'COR1_7', sceneEmoji:'💍',
    readTime:6,
    guide:{
      intro:'哥林多前書7章是聖經裡對婚姻與獨身討論最完整的一章。保羅的核心不是「結婚好還是獨身好」，而是：無論哪種狀態，都是神給的恩賜，都可以全心事奉神。',
      outline:[
        {nodes:'1-9節', text:'婚姻與獨身——各有各的恩賜，若不能自制就應當嫁娶'},
        {nodes:'10-16節', text:'已婚者的原則——不可離婚；若配偶不信，仍當與他同住'},
        {nodes:'17-24節', text:'各人當照神所呼召的過活——無論什麼狀態，都可以在其中與神同行'},
        {nodes:'25-40節', text:'獨身的好處——可以不分心地事奉主，但這是建議，不是命令'}
      ],
      focus:'今日情境題聚焦在17-24節——「各人當照神所呼召他的過活」。這讓我們思考：我們現在的生命狀態，是我們與神同行的地方，還是我們一直想逃離的地方？'
    },
    verse:'「各人蒙召的時候是甚麼身分，仍要守住這身分。」',
    verseRef:'—— 哥林多前書 7:20',
    scene:'哥林多教會有人問保羅：我應該結婚嗎？我應該離婚嗎？我應該維持現狀嗎？保羅的回答出乎意料：不管你現在是什麼狀態，那個狀態本身就是神呼召你的地方。問題不是「我在哪裡」，而是「我在這裡怎麼與神同行」。',
    q:'保羅說「各人蒙召的時候是甚麼身分，仍要守住這身分」——你現在的生命狀態，是你願意全心投入的地方，還是你一直想逃離的地方？',
    choices:[
      {k:'A',text:'我大致上接受現在的狀態，但有時候會羨慕別人的處境，覺得那樣比較好。'},
      {k:'B',text:'我現在的狀態讓我很掙扎，我很難說這是神給我的呼召，感覺更像是困住我的地方。'},
      {k:'C',text:'我在學習接受現在的狀態，但這個過程比我想像的難很多。'},
      {k:'D',text:'老實說，我還沒認真想過「在這個狀態裡與神同行」是什麼意思。'}
    ],
    responses:{
      A:'羨慕別人的處境是很人性的感受，不需要為此自責。但保羅說的「守住這身分」不是叫你假裝滿足，而是邀請你在這裡找到神。今天，你現在的狀態裡，有沒有一件事是只有你在這個位置才能做的？',
      B:'「困住我的地方」——這個感受非常真實，保羅沒有否定這種掙扎。他說的不是「你要喜歡你的狀態」，而是「神在這裡與你同在」。今天，你願不願意帶著這個掙扎告訴神：「我不喜歡現在的狀態，但我願意讓祢在這裡找到我」？',
      C:'「比我想像的難」——接受現實有時候需要很長的時間，這不是信心不夠，而是人心很真實。今天，這個過程裡，有沒有一個最難的地方，你願不願意把它說出來——對神，或對一個你信任的人？',
      D:'「還沒認真想過」是一個很誠實的起點。今天，你願不願意帶著這個問題安靜片刻：「神，祢呼召我在這個狀態裡，祢要我做什麼？」'
    },
    reflectionTitle:'蒙召的地方',
    reflection:'保羅說「各人蒙召的時候是什麼身分，仍要守住這身分」——這句話不是叫人認命，而是叫人看見：你現在站的地方，就是神呼召你的地方。不需要先到另一個狀態，才能開始與神同行。\n\n你現在的生命狀態——無論是婚姻、單身、工作、家庭——有沒有一個地方，是你還沒有邀請神進來的？今天，你願不願意把那個地方打開，對神說：「這裡也是祢的地方」？',
    baseItem:{emoji:'💍',name:'蒙召的印記',desc:'「各人蒙召的時候是甚麼身分，仍要守住這身分。」',slot:'hand'},
    bonusItem:{emoji:'🕊️',name:'不分心的事奉',desc:'「沒有娶妻的，是為主的事掛慮，想怎樣叫主喜悅。」',slot:'hat'}
  },

  // ── 哥林多前書 8 ──
  {
    chapter:'COR1_8', sceneEmoji:'🍖',
    readTime:3,
    guide:{
      intro:'哥林多教會吵起來了——市場上的肉很多是先拜過偶像才賣出來的，吃還是不吃？保羅沒有給一個簡單的「可以」或「不可以」，而是把焦點從「我有沒有自由」轉到「我的自由會不會讓弟兄跌倒」。這一章的張力，是知識與愛心的對話。',
      outline:[
        {nodes:'1-3節', text:'開場——知識叫人自高自大，惟有愛心能造就人'},
        {nodes:'4-6節', text:'真理層面——偶像算不得甚麼，神只有一位'},
        {nodes:'7-9節 ✦', text:'轉折——有人良心軟弱，你的自由可能成為他的絆腳石'},
        {nodes:'10-13節', text:'結論——若食物叫弟兄跌倒，我就永遠不吃肉'}
      ],
      focus:'今日情境題聚焦在 7-13節——當「我有自由」遇上「弟兄會跌倒」，保羅選了愛心。'
    },
    verse:'「所以，食物若叫我弟兄跌倒，我就永遠不吃肉，免得叫我弟兄跌倒了。」',
    verseRef:'—— 哥林多前書 8:13',
    scene:'哥林多市場裡的肉，大半是廟裡拜過才送出來賣的。有人說「偶像又不是真的，吃了沒事」；也有人剛信主，看別人吃完心裡就動搖：「是不是我也可以回去拜一下？」保羅沒有罵任何一邊，他只問——你的自由，要不要為了那個還站不穩的弟兄停一下？',
    q:'你身邊有沒有一件事，你「可以做、做了也沒事」，但有個信主沒多久的朋友看到會困惑？這時候你會怎麼處理？',
    choices:[
      {k:'A',text:'我會繼續做，但找機會解釋給他聽——讓他知道這件事的界線在哪。'},
      {k:'B',text:'在他面前我會收一點，私下做沒關係——不想讓他卡關。'},
      {k:'C',text:'我會直接停掉，反正也不是非做不可，省得心裡有疙瘩。'},
      {k:'D',text:'老實說，我之前沒想那麼多——我以為「我的事」就是我的事。'}
    ],
    responses:{
      A:'解釋是好的，但保羅在這章看見一件事——有些人聽得懂道理，心還是過不去。下次你打算解釋之前，先問問他：「你看到的時候，心裡怎麼想？」也許他要的不是答案，是被看見。',
      B:'這已經是愛了。保羅說「我就永遠不吃肉」——他不是在演什麼，他是真的在意那個弟兄。你願意在他面前收一點，就是同樣的東西。',
      C:'這個選擇很乾脆，也很愛弟兄。只是有時候我們停下來之後，心裡會默默記著「我為他犧牲了什麼」。今天如果有這個念頭浮上來，能不能試著對主說，而不是放在心裡記著？',
      D:'這個誠實很珍貴。大多數人都是這樣長大的——先學會「我可以」，後來才學會「我為誰而做」。下次你做某件事之前，問自己一句就好：「身邊有沒有人，會因為我這樣做而困惑？」這一句就是起點。'
    },
    reflectionTitle:'為他停一下',
    reflection:'保羅有自由可以吃肉——他知道偶像算不得甚麼。但他選擇不吃，不是因為怕罪，是因為怕弟兄跌倒。這是一種把別人放在自己自由之前的愛。\n\n你最近有沒有一件事，你「可以做」但有人在旁邊看？你願不願意為了那個人，把這件事先放一放？',
    baseItem:{emoji:'❤️',name:'造就人的愛心',desc:'「但知識是叫人自高自大，惟有愛心能造就人。」',slot:'body'},
    bonusItem:{emoji:'🪨',name:'不絆腳的腳步',desc:'「只是你們要謹慎，恐怕你們這自由竟成了那軟弱人的絆腳石。」',slot:'hand'}
  },

  // ── 哥林多前書 9 ──
  {
    chapter:'COR1_9', sceneEmoji:'🏃',
    readTime:5,
    guide:{
      intro:'哥林多前書9章，保羅用自己的生命示範了一件事：他有權利得到支持，但他放棄了這個權利，為的是讓福音暢行無阻。然後他用運動員的比喻說：屬靈的競賽需要嚴格的自律。',
      outline:[
        {nodes:'1-14節', text:'使徒的權利——保羅有權利得到支持，但他沒有用這個權利'},
        {nodes:'15-23節', text:'保羅放棄權利的原因——為要得更多的人，向什麼人就作什麼人'},
        {nodes:'24-27節', text:'運動員的比喻——跑步要得獎賞、打拳要有目標，保羅攻克己身，免得傳福音給別人，自己反被棄絕'}
      ],
      focus:'今日情境題聚焦在24-27節——不是為了自律而自律，而是因為有更重要的目標在前面。這讓我們思考：我們在信仰裡有沒有那個讓我們願意約束自己的目標？'
    },
    verse:'「豈不知在場上賽跑的都跑，但得獎賞的只有一人？你們也當這樣跑，好叫你們得著獎賞。」',
    verseRef:'—— 哥林多前書 9:24',
    scene:'保羅把信仰生命比作一場運動競賽。運動員為了得獎賞，在各事上節制——不是因為那些事是壞的，而是因為有更重要的目標在前面。保羅說：我也是這樣跑的，不是無定向地跑，而是有目標地跑。',
    q:'保羅說他「攻克己身」，為的是不讓自己在傳福音之後反而被棄絕——你生命裡有沒有一個「攻克己身」的功課，是你知道需要操練但一直沒有認真面對的？',
    choices:[
      {k:'A',text:'有——我知道那個功課，我也知道它影響著我的信仰，但我一直沒有找到方法認真面對它。'},
      {k:'B',text:'有——我曾經認真操練過，但最近鬆懈了，感覺自己在退步。'},
      {k:'C',text:'我不確定我的「攻克己身」是什麼，我的信仰生活感覺比較像是隨波逐流，沒有明確的方向。'},
      {k:'D',text:'老實說，「自律」這件事對我來說很沉重，我怕自己做不到，所以乾脆不去想。'}
    ],
    responses:{
      A:'「知道但沒有方法」——有時候不是方法的問題，而是還沒有認真開始。今天，那個功課裡，有沒有一個最小的行動，小到你今天就可以做一次？',
      B:'「鬆懈了」——這是很多人信仰旅程中真實的循環。保羅說的不是「永遠不能失敗」，而是「繼續跑」。今天，你願不願意重新開始——不是從頭，而是從現在這一步？',
      C:'「隨波逐流」說明你其實渴望有方向。保羅說他「不是無定向地跑」——今天，你願不願意問神：「祢要我操練的是什麼？」',
      D:'「怕做不到所以不去想」——這是很誠實的自我保護。但保羅說的自律不是靠意志力，而是有目標地跑。今天，你願不願意先問自己：「我的目標是什麼？」——不用先想怎麼做到。'
    },
    reflectionTitle:'有目標地跑',
    reflection:'保羅說「我是攻克己身，叫身服我，恐怕我傳福音給別人，自己反被棄絕了」——這句話不是出於恐懼，而是一種對自己狀態很清醒的警覺。他知道信仰不是一個人的事，他的生命狀態會影響他帶給別人的福音。\n\n你現在的信仰生命，是有方向地跑，還是隨著環境飄？今天，你願不願意問神：「祢要我操練的那件事，我今天可以從哪裡開始？」',
    baseItem:{emoji:'🏃',name:'競賽者的步伐',desc:'「豈不知在場上賽跑的都跑，但得獎賞的只有一人？你們也當這樣跑，好叫你們得著獎賞。」',slot:'bg'},
    bonusItem:{emoji:'🏆',name:'不能朽壞的冠冕',desc:'「他們不過是要得能壞的冠冕，我們卻是要得不能壞的冠冕。」',slot:'hat'}
  },

  // ── 哥林多前書 10 ──
  {
    chapter:'COR1_10', sceneEmoji:'🪨',
    readTime:5,
    guide:{
      intro:'哥林多前書10章，保羅用以色列人在曠野的故事作警戒——他們都蒙了恩典，卻因為貪戀惡事、拜偶像、行淫、試探主而倒斃。保羅說：這些事都是鑑戒，寫在聖經裡是為了警戒我們。',
      outline:[
        {nodes:'1-13節', text:'以色列人的鑑戒——他們蒙了恩典卻倒斃，我們不要貪戀惡事；神是信實的，不讓你們受試探過於所能受的'},
        {nodes:'14-22節', text:'逃避偶像——你們不能喝主的杯，又喝鬼的杯'},
        {nodes:'23-33節', text:'凡事都可行，但不都有益處——為了別人的益處，不求自己的喜悅'}
      ],
      focus:'今日情境題聚焦在13節——「神是信實的，必不叫你們受試探過於所能受的」。這讓我們思考：在我們最掙扎的試探裡，我們真的相信神為我們開了出路嗎？'
    },
    verse:'「你們所遇見的試探，無非是人所能受的。神是信實的，必不叫你們受試探過於所能受的；在受試探的時候，總要給你們開一條出路，叫你們能忍受得住。」',
    verseRef:'—— 哥林多前書 10:13',
    scene:'保羅提醒哥林多人：以色列人在曠野蒙了神很大的恩典——過紅海、吃嗎哪、喝磐石的水——但他們仍然倒下了。不是因為神不夠好，而是因為他們在試探來的時候選擇了不順服的路。保羅說：那條出路是真實的。',
    q:'「神必不叫你們受試探過於所能受的，總要給你們開一條出路」——你現在生命裡最大的試探或掙扎，你相信神有為你開出路嗎？',
    choices:[
      {k:'A',text:'我相信，但有時候在那個掙扎最深的時刻，我感覺不到那條出路在哪裡。'},
      {k:'B',text:'我知道這個應許，但老實說，我有時候懷疑它是不是真的適用在我這個情況。'},
      {k:'C',text:'我現在面對的掙扎讓我很疲倦，我不確定我還有力氣去找那條出路。'},
      {k:'D',text:'老實說，我現在沒有特別大的試探，但我想為將來做準備。'}
    ],
    responses:{
      A:'「感覺不到出路」和「出路不存在」是兩件不同的事。保羅說神「總要給你們開一條出路」——不是有時候，是總要。今天，你願不願意在那個掙扎裡禱告一次：「神，我看不到出路，但我相信祢開了一條」？',
      B:'「懷疑它是不是適用在我這個情況」——這是很誠實的信心狀態。今天，你願不願意把這個懷疑直接告訴神：「我不確定這個應許是不是給我的，但我想相信」？',
      C:'「很疲倦」——這個感受非常真實。保羅說的出路不是要你更努力，而是神為你開的。今天，你願不願意就帶著這個疲倦禱告，不用先振作，就說：「神，我很累了，請祢帶我找到那條路」？',
      D:'為將來做準備是很有智慧的姿態。今天，你願不願意把這節經文記在心裡，讓它在將來試探來的時候成為你的錨？'
    },
    reflectionTitle:'那條出路',
    reflection:'保羅說神「總要給你們開一條出路，叫你們能忍受得住」——這句話的重點不是「試探會消失」，而是「出路是真實存在的」。以色列人的問題不是試探太大，而是他們在試探裡沒有選擇神的路。\n\n你現在生命裡最大的掙扎，你有沒有認真去找那條出路？今天，你願不願意帶著那個掙扎安靜片刻，問神：「祢開的那條出路，在哪裡？」',
    baseItem:{emoji:'🪨',name:'磐石的活水',desc:'「也都喝了一樣的靈水。所喝的，是出於隨著他們的靈磐石；那磐石就是基督。」',slot:'bg'},
    bonusItem:{emoji:'🙌',name:'凡事榮耀神',desc:'「所以，你們或吃或喝，無論做甚麼，都要為榮耀神而行。」',slot:'hand'}
  },

  // ── 哥林多前書 11 ──
  {
    chapter:'COR1_11', sceneEmoji:'🍷',
    readTime:5,
    guide:{
      intro:'哥林多前書第11章處理兩個問題：禮拜時的蒙頭問題，以及聖餐時的混亂。後半段保羅嚴肅地重述主設立聖餐的經過，提醒信徒：這不是普通的聚餐，而是紀念主的死，直等到祂來。',
      outline:[
        {nodes:'1-16節', text:'禮拜中蒙頭的教導——反映當時文化中的秩序觀念'},
        {nodes:'17-22節', text:'聖餐的混亂——有人先吃喝醉，有人沒有食物，這不是吃主的晚餐'},
        {nodes:'23-26節', text:'主設立聖餐的經過——這是我的身體，為你們捨的；這杯是用我的血所立的新約'},
        {nodes:'27-34節', text:'人應當自己省察——不按理吃喝的，就是吃喝自己的罪了'}
      ],
      focus:'今日情境題聚焦在23-29節——聖餐的意義和「自己省察」的邀請。'
    },
    verse:'「你們每逢吃這餅，喝這杯，是表明主的死，直等到他來。」',
    verseRef:'—— 哥林多前書 11:26',
    scene:'哥林多教會的聚餐變質了——有錢人帶著豐盛的食物先吃先喝，甚至喝醉，窮人卻餓著肚子。保羅說：這樣做不是吃主的晚餐。然後他重述了耶穌設立聖餐的那個夜晚——「這是我的身體，為你們捨的。」每一次聖餐，都是在重新記念那個夜晚。',
    q:'保羅說聖餐前「人應當自己省察」——如果今天要你在領聖餐之前安靜省察，你心裡最先浮現的是什麼？',
    choices:[
      {k:'A',text:'我想到的是一段關係——有一個人我知道我需要和好，但我一直沒有面對。'},
      {k:'B',text:'我想到的是一個習慣或狀態——有一件事我知道不對，但我一直在逃避處理。'},
      {k:'C',text:'老實說，我對聖餐的感覺已經變成一種儀式，我好像很久沒有真正被「這是我的身體」這句話觸動了。'},
      {k:'D',text:'我想到的是感恩——省察不只是看見罪，也是看見恩典。我想起神在我生命中做的事。'}
    ],
    responses:{
      A:'那段關係浮現在你心裡，可能就是聖靈在提醒你。保羅說「先省察，再吃這餅」——不是要你完美才來，而是要你誠實地面對。今天，你願不願意為那個人禱告一次，就說：「神，幫我找到和好的勇氣」？',
      B:'「知道不對但一直逃避」——省察就是把燈打開，讓自己看見那個角落。保羅不是要你先處理完才來領聖餐，而是要你不帶著假裝來。今天，你願不願意把那件事帶到神面前，不用先解決，就先承認：「這件事我一直在逃」？',
      C:'「變成儀式」是很誠實的狀態，也是很多信徒走過的階段。保羅重述聖餐的設立，就是要我們回到那個原點——一個人，在被出賣的那一夜，拿起餅說：「這是為你們捨的。」今天，你願不願意用最慢的速度，重新讀一次這段話，讓它再觸動你一次？',
      D:'省察不只是認罪，也是數恩典——這個角度很重要。今天，你心裡浮現的那件恩典，你願不願意把它說出來——對神，或對一個你信任的人？'
    },
    reflectionTitle:'省察與記念',
    reflection:'「你們每逢吃這餅，喝這杯，是表明主的死，直等到他來。」——聖餐不是過去式的回憶，而是現在式的宣告：主的死是真實的，祂的再來也是真實的。在這兩個真實之間，我們活著。\n\n下一次你領聖餐的時候，你想帶著什麼樣的心去領？你願不願意現在就開始那個省察——不是等到聖餐桌前，而是現在，在這裡？',
    baseItem:{emoji:'🍷',name:'立約的杯',desc:'「這杯是用我的血所立的新約，你們每逢喝的時候，要如此行，為的是記念我。」',slot:'hand'},
    bonusItem:{emoji:'🍞',name:'擘開的餅',desc:'「這是我的身體，為你們捨的，你們應當如此行，為的是記念我。」',slot:'bg'}
  },

  // ── 哥林多前書 12 ──
  {
    chapter:'COR1_12', sceneEmoji:'🫂',
    readTime:5,
    guide:{
      intro:'哥林多前書12章是保羅最著名的比喻之一——教會是基督的身體，每個信徒是不同的肢體。哥林多人在比較恩賜的大小，保羅說：眼不能對手說我不需要你，頭也不能對腳說我不需要你。',
      outline:[
        {nodes:'1-11節', text:'屬靈恩賜的多樣性——聖靈隨己意分給各人，都是為了叫人得益處'},
        {nodes:'12-20節', text:'身體的比喻——肢體雖多，身子是一個；腳不能說我不是手就不屬身子'},
        {nodes:'21-26節', text:'彼此需要——眼不能對手說我不需要你；看似軟弱的肢體更不可少'},
        {nodes:'27-31節', text:'你們就是基督的身子——神在教會中設立不同的職分，要追求更大的恩賜'}
      ],
      focus:'今日情境題聚焦在12-26節——你在群體中覺得自己是哪一種「肢體」？'
    },
    verse:'「你們就是基督的身子，並且各自作肢體。」',
    verseRef:'—— 哥林多前書 12:27',
    scene:'哥林多教會的人在比較恩賜——會說方言的覺得自己比較屬靈，不會的覺得自己不重要。保羅說：身體不能只有一個肢體。腳不能因為不是手就說「我不屬於身體」，眼也不能對手說「我不需要你」。每一個肢體都不可少。',
    q:'保羅說教會是基督的身體，每個人是不同的肢體——你在你的信仰群體裡，覺得自己比較像哪一種肢體？',
    choices:[
      {k:'A',text:'我覺得自己是比較不起眼的肢體——默默做事，不太被注意到，但少了我好像也沒差。'},
      {k:'B',text:'我不太確定自己的「功能」是什麼，我還在找自己在群體裡的位置。'},
      {k:'C',text:'我覺得自己在群體裡有一定的角色，但有時候會羨慕別人的恩賜，覺得他們的更重要。'},
      {k:'D',text:'老實說，我現在沒有一個穩定的信仰群體，這個比喻讓我意識到我可能需要找到一個。'}
    ],
    responses:{
      A:'保羅特別提到「那看似軟弱的肢體更是不可少的」——不起眼不等於不重要。今天，你願不願意問問身邊的人：「你覺得我在這個群體裡帶來了什麼？」也許答案會讓你意外。',
      B:'還在找位置是一個真實的過程，不是問題。保羅說聖靈「隨自己的意思」分給各人——你的位置不需要你去發明，而是去發現。今天，有沒有一件你做起來特別自然的事，你願不願意在群體裡試試？',
      C:'羨慕別人的恩賜很人性，但保羅的重點是：眼不能對手說我不需要你。每個恩賜的價值不在大小，而在它是否被使用。今天，你願不願意把羨慕放下，問自己：「我手上已經有的，我有沒有好好用？」',
      D:'信仰不是設計來獨自走的——身體需要肢體，肢體也需要身體。今天，你願不願意踏出一步，去參加一次小組或聚會，讓自己被連結？'
    },
    reflectionTitle:'不可少的肢體',
    reflection:'保羅說「若一個肢體受苦，所有的肢體就一同受苦；若一個肢體得榮耀，所有的肢體就一同快樂」——這是群體最美的樣子。\n\n你現在的信仰群體裡，有沒有一個正在受苦的肢體？你有沒有注意到？今天，你願不願意主動關心他一下？',
    baseItem:{emoji:'🫂',name:'肢體的連結',desc:'「若一個肢體受苦，所有的肢體就一同受苦；若一個肢體得榮耀，所有的肢體就一同快樂。」',slot:'hand'},
    bonusItem:{emoji:'🧩',name:'安排的智慧',desc:'「但如今，神隨自己的意思把肢體俱各安排在身上了。」',slot:'hat'}
  },

  // ── 哥林多前書 13 ──
  {
    chapter:'COR1_13', sceneEmoji:'❤️',
    readTime:3,
    guide:{
      intro:'哥林多前書13章——聖經裡最著名的「愛的篇章」。保羅剛談完恩賜，現在說：就算你有最大的恩賜，沒有愛，就什麼都不是。然後他定義了愛：不是感覺，而是一連串的動詞。',
      outline:[
        {nodes:'1-3節', text:'沒有愛，一切都是虛空——說萬人的方言、有先知的能力、甚至捨己，若沒有愛就算不得什麼'},
        {nodes:'4-7節', text:'愛的定義——恆久忍耐、有恩慈、不嫉妒、不自誇、凡事包容、凡事相信、凡事盼望、凡事忍耐'},
        {nodes:'8-12節', text:'愛是永不止息——先知講道、說方言都會歸於無有，但愛永不止息'},
        {nodes:'13節', text:'如今常存的有信、有望、有愛，其中最大的是愛'}
      ],
      focus:'今日情境題聚焦在4-7節——愛的定義裡，哪一個對你來說最難做到？'
    },
    verse:'「如今常存的有信，有望，有愛這三樣，其中最大的是愛。」',
    verseRef:'—— 哥林多前書 13:13',
    scene:'保羅用一連串的動詞定義愛：忍耐、恩慈、不嫉妒、不自誇、不張狂、不求自己的益處、不輕易發怒、不計算人的惡。這不是浪漫的感覺，而是每一天的選擇。然後他說：信心和盼望都很重要，但最大的是愛。',
    q:'「愛是恆久忍耐，又有恩慈...不輕易發怒，不計算人的惡」——這些定義裡，哪一個對你來說最難做到？',
    choices:[
      {k:'A',text:'「不輕易發怒」——我知道不應該，但有些人或有些事就是會讓我一秒失控。'},
      {k:'B',text:'「不計算人的惡」——我很難忘記別人傷害我的事，就算嘴上說原諒了，心裡的帳還在。'},
      {k:'C',text:'「不求自己的益處」——我常常不自覺地先想到自己，然後才想到對方。'},
      {k:'D',text:'「恆久忍耐」——短期我可以，但長期面對同一個人同一個問題，我的耐心會用完。'}
    ],
    responses:{
      A:'「一秒失控」說明那個觸發點碰到了你心裡很深的地方。保羅說的「不輕易」不是「永遠不」，而是有一個停頓的空間。今天，下次那個時刻來的時候，你願不願意在反應之前，給自己三秒鐘？',
      B:'「心裡的帳還在」——這是最誠實的狀態。「不計算人的惡」不是失憶，而是選擇不再拿那筆帳來定義那個人。今天，那筆帳，你願不願意對神說：「我還放不下，但我不想再被它綁住」？',
      C:'「先想到自己」是人的本能，不是你特別自私。但保羅說愛是一個不同的方向——從自己轉向對方。今天，有沒有一個具體的情境，你可以刻意先問：「對方需要什麼？」',
      D:'「耐心用完」是真實的極限，不是信心不夠。保羅說「恆久」不是靠意志力撐，而是每天重新從神那裡支取。今天，你願不願意為那個讓你耐心用完的人禱告：「神，給我明天的耐心就好」？'
    },
    reflectionTitle:'最大的是愛',
    reflection:'保羅說「如今常存的有信，有望，有愛這三樣，其中最大的是愛」——信心會變成眼見，盼望會變成實現，但愛永遠不會過時。\n\n你現在最需要操練的，是信、望、還是愛？你今天可以在哪一段關係裡，讓愛多走一步？',
    baseItem:{emoji:'❤️',name:'愛的篇章',desc:'「愛是恆久忍耐，又有恩慈；愛是不嫉妒；愛是不自誇，不張狂。」',slot:'hand'},
    bonusItem:{emoji:'🪞',name:'面對面的盼望',desc:'「我們如今彷彿對着鏡子觀看，模糊不清，到那時就要面對面了。」',slot:'bg'}
  },

  // ── 哥林多前書 14 ──
  {
    chapter:'COR1_14', sceneEmoji:'🗣️',
    readTime:6,
    guide:{
      intro:'哥林多前書14章處理方言和先知講道的問題。哥林多人追捧說方言，保羅說：方言是對神說的，先知講道是造就人的。聚會的目的不是展示恩賜，而是彼此造就。凡事都要規規矩矩地按次序行。',
      outline:[
        {nodes:'1-5節', text:'先知講道比方言更造就教會——說方言是對神說的，先知講道是造就、安慰、勸勉人'},
        {nodes:'6-19節', text:'方言若沒有翻出來，對聽的人沒有益處——寧可說五句能教導人的話'},
        {nodes:'20-25節', text:'方言是不信之人的證據，先知講道是信徒的造就'},
        {nodes:'26-40節', text:'聚會的秩序——凡事都當造就人，神不是叫人混亂，乃是叫人安靜'}
      ],
      focus:'今日情境題聚焦在26節——「凡事都當造就人」。在你的信仰群體裡，你帶來的是造就，還是混亂？'
    },
    verse:'「凡事都要規規矩矩地按着次序行。」',
    verseRef:'—— 哥林多前書 14:40',
    scene:'哥林多教會的聚會很混亂——大家同時說方言、搶著發言、沒有人翻譯。保羅說：神不是叫人混亂的神。聚會的每一個環節——詩歌、教訓、啟示、方言——都應該以「造就人」為目標，而不是展示自己。',
    q:'保羅說聚會時「凡事都當造就人」——在你參與的聚會或小組裡，你覺得自己的參與是在造就別人，還是比較像在完成一個義務？',
    choices:[
      {k:'A',text:'我覺得我的參與有在造就人，但有時候我不確定別人是否真的被幫助到。'},
      {k:'B',text:'老實說，我在聚會裡比較像旁觀者，我不太主動貢獻什麼。'},
      {k:'C',text:'我有時候會在聚會裡說太多，事後才想到可能應該多聽少說。'},
      {k:'D',text:'我參加聚會主要是為了自己的需要，「造就別人」這個角度我沒有認真想過。'}
    ],
    responses:{
      A:'願意造就人，但不確定效果——這份謙卑很好。今天，你願不願意在下次聚會後問一個人：「剛才我說的那些，對你有沒有幫助？」直接的回饋比猜測更有用。',
      B:'「比較像旁觀者」——有時候是因為不知道怎麼參與。保羅說各人「或有詩歌，或有教訓」——你不需要很厲害才能貢獻。今天，下次聚會你願不願意試試主動說一句：「我最近在想...」？',
      C:'「說太多」的自覺本身就是成長。保羅說寧可說五句能教導人的話。今天，下次聚會前，你願不願意先問自己：「我等一下要說的，是為了造就人，還是為了被聽見？」',
      D:'「為了自己的需要」不是壞事——我們都需要被餵養。但保羅提醒我們：聚會是雙向的。今天，你願不願意在下次聚會裡，除了接受，也試著給出一些什麼？'
    },
    reflectionTitle:'造就的聚會',
    reflection:'保羅說「凡事都當造就人」——這個原則不只適用在教會聚會，也適用在每一次你跟人的互動。\n\n回想你最近一次參加的聚會或小組，你帶走了什麼？你留下了什麼？今天，你願不願意在下一次聚會前禱告：「神，讓我成為造就人的那一個」？',
    baseItem:{emoji:'🗣️',name:'造就人的言語',desc:'「但作先知講道的，是對人說，要造就、安慰、勸勉人。」',slot:'hand'},
    bonusItem:{emoji:'🕊️',name:'安靜的秩序',desc:'「因為神不是叫人混亂，乃是叫人安靜。」',slot:'bg'}
  },

  // ── 哥林多前書 15 ──
  {
    chapter:'COR1_15', sceneEmoji:'🌅',
    readTime:8,
    guide:{
      intro:'哥林多前書15章是整本書信的神學高峰——復活。有人質疑死人復活的事，保羅從基督的復活開始論證：如果基督沒有復活，我們的信就是枉然。然後他描述了復活的榮耀：必朽壞的變成不朽壞的，最後一個仇敵——死——也要被毀滅。',
      outline:[
        {nodes:'1-11節', text:'基督復活的見證——照聖經所說死了、埋葬了、第三天復活了，有五百多人見過'},
        {nodes:'12-19節', text:'若基督沒有復活——我們的信便是枉然，我們就比眾人更可憐'},
        {nodes:'20-34節', text:'基督是初熟的果子——在亞當裡眾人都死了，在基督裡眾人也都要復活'},
        {nodes:'35-49節', text:'復活的身體——天上的形體和地上的形體不同，血肉之體變成靈性的身體'},
        {nodes:'50-58節', text:'最後的勝利——死被得勝吞滅了！感謝神使我們得勝，所以你們務要堅固'}
      ],
      focus:'今日情境題聚焦在55-58節——「死啊，你得勝的權勢在哪裏？」復活的盼望如何影響你今天的生活？'
    },
    verse:'「所以，我親愛的弟兄們，你們務要堅固，不可搖動，常常竭力多做主工；因為知道，你們的勞苦在主裏面不是徒然的。」',
    verseRef:'—— 哥林多前書 15:58',
    scene:'保羅用整章的篇幅論證復活，最後到達高潮：「死啊！你得勝的權勢在哪裏？死啊！你的毒鈎在哪裏？」然後他說：感謝神，使我們藉着主耶穌基督得勝。因為復活是真實的，所以你今天做的每一件事，都不是徒然的。',
    q:'保羅說「你們的勞苦在主裏面不是徒然的」——你有沒有一個時刻，覺得自己做的事好像沒有意義，徒勞無功？',
    choices:[
      {k:'A',text:'有——我在服事或工作中覺得看不見果效，有時候會懷疑這一切有什麼意義。'},
      {k:'B',text:'有——我在某段關係裡付出很多，但對方好像沒有改變，我開始覺得是不是白費了。'},
      {k:'C',text:'「不是徒然的」這句話讓我重新看我的日常——也許意義不是馬上看見的，而是在主裏面被記念的。'},
      {k:'D',text:'老實說，我現在的狀態比較像是疲倦，不是懷疑。我知道有意義，但我好累。'}
    ],
    responses:{
      A:'看不見果效的服事是最需要信心的服事。保羅說「不是徒然的」——不是說馬上會看見結果，而是說在主裏面，沒有一滴汗水會被浪費。今天，你願不願意對神說：「我看不見，但我相信祢在用」？',
      B:'在關係裡付出卻看不見改變——這是很深的疲倦。但保羅說的「不是徒然」不是指對方會改變，而是你的付出在神眼中被看見。今天，你願不願意把那份疲倦交給神：「這段關係的結果，我交給祢」？',
      C:'「在主裏面被記念」——這是一個很深的安慰。你今天做的每一件小事，在神的帳本裡都不是零。今天，有沒有一件你覺得「沒人看見」的事，你願不願意帶著「神看見了」的心去做？',
      D:'疲倦不是不信，是人的極限。保羅自己也說「我今日成了何等人，是蒙神的恩才成的」——他的力量不是自己的。今天，你願不願意允許自己休息，然後對神說：「我累了，但我還在這裡」？'
    },
    reflectionTitle:'不是徒然的',
    reflection:'「死啊！你得勝的權勢在哪裏？」——保羅用這句話宣告：死亡不是終點。因為復活是真實的，所以你今天的每一個選擇、每一份付出、每一次忍耐，都有永恆的重量。\n\n你現在生命裡最「看起來徒然」的那件事是什麼？你願不願意帶著復活的盼望重新看它一次？',
    baseItem:{emoji:'🌅',name:'復活的晨光',desc:'「但基督已經從死裏復活，成為睡了之人初熟的果子。」',slot:'bg'},
    bonusItem:{emoji:'🏆',name:'得勝的凱歌',desc:'「死啊！你得勝的權勢在哪裏？死啊！你的毒鈎在哪裏？」',slot:'hat'}
  },

  // ── 哥林多前書 16 ──
  {
    chapter:'COR1_16', sceneEmoji:'✋',
    readTime:3,
    guide:{
      intro:'哥林多前書的最後一章——保羅處理完所有神學和倫理問題後，用實際的安排結束：捐獻的事、旅行計畫、對同工的推薦。最後他留下一句簡短有力的勸勉：「你們務要警醒，在真道上站立得穩，要作大丈夫，要剛強。凡你們所做的都要憑愛心而做。」',
      outline:[
        {nodes:'1-4節', text:'為耶路撒冷聖徒的捐獻——每逢七日的第一日，各人按進項收起來'},
        {nodes:'5-12節', text:'保羅的旅行計畫——經馬其頓到哥林多，提摩太和亞波羅的行程'},
        {nodes:'13-14節', text:'最後的勸勉——警醒、站穩、剛強、憑愛心做一切'},
        {nodes:'15-24節', text:'對司提法那一家的推薦、問安、保羅親筆的祝福'}
      ],
      focus:'今日情境題聚焦在13-14節——保羅給哥林多教會最後的叮嚀，這也是他對你說的話。'
    },
    verse:'「你們務要警醒，在真道上站立得穩，要作大丈夫，要剛強。凡你們所做的都要憑愛心而做。」',
    verseRef:'—— 哥林多前書 16:13-14',
    scene:'保羅寫完了這封長信——處理了分黨、淫亂、訴訟、婚姻、偶像、聖餐、恩賜、復活。在信的最後，他把所有的教導濃縮成兩節話：警醒、站穩、剛強——然後加了一句：凡你們所做的都要憑愛心而做。剛強不能沒有愛，愛也需要剛強。',
    q:'保羅最後的叮嚀是「警醒、站穩、剛強、憑愛心」——這四個裡面，你現在最需要哪一個？',
    choices:[
      {k:'A',text:'「警醒」——我覺得自己最近在信仰上有點鬆懈，需要重新提高注意力。'},
      {k:'B',text:'「站立得穩」——我最近面對一些挑戰，讓我的信心有點搖晃。'},
      {k:'C',text:'「剛強」——我知道該做什麼，但我缺乏勇氣去行動。'},
      {k:'D',text:'「憑愛心」——我最近做事比較靠責任感驅動，愛的成分變少了。'}
    ],
    responses:{
      A:'「鬆懈」是一個溫水煮青蛙的過程，你能意識到，就是警醒的開始。今天，有沒有一個你最近忽略的屬靈習慣——禱告、讀經、聚會——你願不願意今天就恢復一次？',
      B:'信心搖晃不代表信心消失——搖晃中還站著的人，比從來沒搖過的人更堅強。今天，你願不願意把那個讓你搖晃的挑戰帶到神面前，就說：「我在搖，但我還站著」？',
      C:'缺乏勇氣是很真實的感受。保羅說「要作大丈夫，要剛強」——但緊接著說「憑愛心而做」。真正的勇氣不是硬撐，而是因為愛所以願意踏出去。今天，那件你缺乏勇氣做的事，是為了誰？想到那個人，會不會讓你多一點動力？',
      D:'「責任感驅動」做久了會枯竭——因為責任是有限的燃料，愛才是可以持續的源頭。今天，你願不願意在做那件「應該做的事」之前，先停下來想：「我為什麼開始做這件事的？」回到起初的愛。'
    },
    reflectionTitle:'最後的叮嚀',
    reflection:'「凡你們所做的都要憑愛心而做。」——這是保羅給哥林多教會最後一句勸勉。整封信談了那麼多問題，最後的答案只有一個字：愛。\n\n如果你要給自己寫一封信，最後一句勸勉會是什麼？你現在最需要聽到的那句話是什麼？今天，你願不願意把那句話說給自己聽？',
    baseItem:{emoji:'✋',name:'最後的叮嚀',desc:'「你們務要警醒，在真道上站立得穩，要作大丈夫，要剛強。」',slot:'hand'},
    bonusItem:{emoji:'💌',name:'愛心的印記',desc:'「凡你們所做的都要憑愛心而做。」',slot:'hat'}
  },

  // ── 哥林多後書 1 ──
  {
    chapter:'COR2_1', sceneEmoji:'🤗',
    readTime:5,
    guide:{
      intro:'哥林多後書是保羅最私密的一封信。他開篇就談到安慰——不是抽象的神學概念，而是他自己剛經歷過的苦難。他說：神安慰我們，是要我們能去安慰別人。',
      outline:[
        {nodes:'1-7節', text:'安慰的神——神在我們一切患難中安慰我們，使我們能安慰那遭各樣患難的人'},
        {nodes:'8-11節', text:'保羅在亞細亞遭遇的苦難——被壓太重，力不能勝，甚至連活命的指望都絕了'},
        {nodes:'12-14節', text:'保羅的良心——在世為人是靠神的聖潔和誠實'},
        {nodes:'15-24節', text:'保羅改變行程的原因——不是反覆無常，而是為了寬容他們'}
      ],
      focus:'今日情境題聚焦在3-7節——安慰的循環：你受過的安慰，如何成為別人的安慰？'
    },
    verse:'「我們在一切患難中，他就安慰我們，叫我們能用神所賜的安慰去安慰那遭各樣患難的人。」',
    verseRef:'—— 哥林多後書 1:4',
    scene:'保羅剛經歷了一場嚴重的苦難——在亞細亞被壓太重，連活命的指望都絕了。但他沒有從苦難裡退縮，反而說：神安慰了我，所以我現在可以去安慰你們。安慰不是停在自己身上的，它有一個流動的方向。',
    q:'保羅說「神安慰我們，是要我們能去安慰別人」——你有沒有一段被安慰的經歷，後來成為你安慰別人的資源？',
    choices:[
      {k:'A',text:'有——我走過的某段低谷，後來讓我能理解別人類似的處境，我的陪伴變得更真實。'},
      {k:'B',text:'我還在被安慰的階段，我現在的狀態還沒有能力去安慰別人。'},
      {k:'C',text:'我不太習慣接受安慰，覺得應該自己撐過去，所以安慰也比較少流到別人那裡。'},
      {k:'D',text:'老實說，我覺得有些痛苦太深了，我不確定它真的能變成安慰別人的資源。'}
    ],
    responses:{
      A:'你走過的低谷，成了別人的路標——這是安慰最美的循環。今天，有沒有一個正在低谷的人，你可以跟他說：「我懂，因為我也走過」？',
      B:'「還在被安慰的階段」是完全合理的——你不需要痊癒了才能被使用。今天，你願不願意接受一個安慰，不急著給出去，就讓自己先被照顧？',
      C:'「自己撐過去」有時候是因為不想麻煩別人，有時候是因為怕脆弱。保羅說安慰是神賜的——它需要先被接受才能流動。今天，有沒有一個人，你願意讓他看見你不那麼堅強的一面？',
      D:'有些痛苦確實很深，保羅自己也說「連活命的指望都絕了」。但他後來發現，正是那個最深的地方，安慰也最深。今天，你願不願意帶著那份痛對神說：「祢能用這個嗎？」'
    },
    reflectionTitle:'安慰的循環',
    reflection:'保羅說安慰有一個方向：從神→到我→到別人。它不是停在我身上的禮物，而是經過我流到別人生命裡的河流。\n\n你生命裡最深的安慰，是從哪裡來的？那份安慰，有沒有流到別人那裡？今天，有誰需要你把那份安慰傳遞給他？',
    baseItem:{emoji:'🤗',name:'安慰的手',desc:'「我們在一切患難中，他就安慰我們，叫我們能用神所賜的安慰去安慰那遭各樣患難的人。」',slot:'hand'},
    bonusItem:{emoji:'🕯️',name:'患難中的光',desc:'「弟兄們，我們不要你們不曉得，我們從前在亞細亞遭遇苦難，被壓太重，力不能勝，甚至連活命的指望都絕了；」',slot:'bg'}
  },

  // ── 哥林多後書 2 ──
  {
    chapter:'COR2_2', sceneEmoji:'🌸',
    readTime:3,
    guide:{
      intro:'哥林多後書第2章，保羅處理一個具體的教會紀律事件——之前犯罪的弟兄已經悔改，保羅說：夠了，現在應該赦免他、安慰他，免得他被憂愁吞滅。然後保羅談到基督的香氣。',
      outline:[
        {nodes:'1-4節', text:'保羅沒有去哥林多是因為不忍心讓他們憂愁——他寫信是出於愛'},
        {nodes:'5-11節', text:'赦免犯罪的弟兄——懲罰已經夠了，現在要赦免安慰他，免得被撒但利用'},
        {nodes:'12-13節', text:'保羅在特羅亞傳福音，但掛念提多，沒有心安'},
        {nodes:'14-17節', text:'基督的香氣——在得救的人和滅亡的人身上有不同的作用'}
      ],
      focus:'今日情境題聚焦在5-11節——赦免的功課：懲罰之後，什麼時候該赦免？'
    },
    verse:'「倒不如赦免他，安慰他，免得他憂愁太過，甚至沉淪了。」',
    verseRef:'—— 哥林多後書 2:7',
    scene:'哥林多教會之前有人犯了嚴重的罪，教會按照保羅的指示進行了紀律處理。現在那個人悔改了，但教會的人還在排擠他。保羅說：夠了，現在是赦免和接納的時候了。如果繼續排擠，撒但會趁虛而入。',
    q:'保羅說對悔改的人要「赦免他、安慰他」——你有沒有一段關係，對方已經道歉了，但你心裡還是過不去？',
    choices:[
      {k:'A',text:'有——我知道應該赦免，但「知道」和「做到」之間有一段很長的距離。'},
      {k:'B',text:'有——我嘴上說原諒了，但每次想起那件事，情緒還是會回來。'},
      {k:'C',text:'我反而是需要被赦免的那方——我做過傷害人的事，不確定對方是否真的原諒了我。'},
      {k:'D',text:'老實說，我覺得有些事情不是「赦免」就能解決的，傷害太深了。'}
    ],
    responses:{
      A:'「知道和做到之間的距離」——赦免不是一個瞬間的決定，往往是一個過程。今天，你願不願意走出一小步——不是忘記，而是決定不再用那件事來懲罰對方？',
      B:'「情緒還是會回來」不代表你沒有原諒——記憶和赦免是兩件事。赦免是選擇不追討，不是選擇失憶。今天，下次那個情緒回來的時候，你願不願意對自己說：「我已經選擇赦免了，這個情緒會過去的」？',
      C:'需要被赦免的感覺很沉重。保羅說教會應該「安慰他」——你也值得被安慰。今天，你願不願意主動問那個人：「你真的原諒我了嗎？」有時候，確認比猜測更能帶來平安。',
      D:'有些傷害確實很深，保羅沒有否定這一點。但他提醒：不赦免，撒但會利用——不是利用對方，是利用你。今天，你願不願意把那份傷帶到神面前，說：「我還做不到赦免，但我不想被這份傷繼續綑綁」？'
    },
    reflectionTitle:'赦免的時候',
    reflection:'保羅說「免得他憂愁太過，甚至沉淪了」——赦免不只是為了對方，也是為了群體的健康，更是為了你自己的自由。\n\n你心裡有沒有一個「還沒赦免」的重擔？今天，你願不願意把它放在神面前，讓祂幫你一步一步走向赦免？',
    baseItem:{emoji:'🌸',name:'赦免的花',desc:'「倒不如赦免他，安慰他，免得他憂愁太過，甚至沉淪了。」',slot:'hand'},
    bonusItem:{emoji:'🌿',name:'基督的香氣',desc:'「因為我們在神面前，無論在得救的人身上或滅亡的人身上，都有基督馨香之氣。」',slot:'hat'}
  },

  // ── 哥林多後書 3 ──
  {
    chapter:'COR2_3', sceneEmoji:'📝',
    readTime:4,
    guide:{
      intro:'哥林多後書第3章，保羅用舊約和新約的對比來說明他的職事。摩西的臉在西奈山上發光，但那光會褪去。基督的約帶來的榮光是永不褪去的。保羅說：主的靈在哪裡，哪裡就得以自由。',
      outline:[
        {nodes:'1-6節', text:'你們就是我的推薦信——不是寫在石版上，而是寫在心版上；字句叫人死，精意叫人活'},
        {nodes:'7-11節', text:'舊約的榮光會褪去，新約的榮光長存——那廢掉的尚且有榮光，長存的更有榮光'},
        {nodes:'12-16節', text:'摩西蒙臉的帕子——以色列人心裡有帕子，但歸向主時帕子就除去'},
        {nodes:'17-18節', text:'主的靈在哪裡，哪裡就得以自由——我們眾人敞著臉得以看見主的榮光，就變成主的形狀'}
      ],
      focus:'今日情境題聚焦在17-18節——「主的靈在哪裡，那裡就得以自由」。什麼是真正的自由？'
    },
    verse:'「主就是那靈；主的靈在哪裏，那裏就得以自由。」',
    verseRef:'—— 哥林多後書 3:17',
    scene:'保羅比較摩西的約和基督的約。摩西從西奈山下來，臉上發光，但他要用帕子蒙住臉，因為那光會褪去。保羅說：我們不需要帕子了。在基督裡，帕子已經除去，我們可以敞著臉面對神的榮光，而且我們自己也在慢慢變成那個形狀。',
    q:'保羅說「主的靈在哪裏，那裏就得以自由」——你生命裡有沒有一個地方，你渴望自由但還沒有得到？',
    choices:[
      {k:'A',text:'有——有一個習慣或心態一直綑綁著我，我知道不對但掙脫不了。'},
      {k:'B',text:'有——我常常活在別人的期待裡，很少有真正做自己的感覺。'},
      {k:'C',text:'我不確定「自由」對我來說是什麼意思，我的信仰生活有時候感覺更像是規矩和義務。'},
      {k:'D',text:'保羅說我們「變成主的形狀」——這讓我想到：自由不是隨心所欲，而是越來越像基督。'}
    ],
    responses:{
      A:'綑綁的感覺很真實。保羅說的自由不是靠你自己掙脫，而是「主的靈」帶來的。今天，你願不願意把那個綑綁指名帶到神面前：「這件事我自己掙脫不了，我需要祢的靈」？',
      B:'活在別人的期待裡，就像摩西蒙著帕子——遮住了真實的自己。保羅說帕子可以除去。今天，有沒有一個你一直戴著的「帕子」，你願不願意在神面前把它放下？',
      C:'「信仰像規矩」——這正是保羅說的「字句叫人死」。規矩不是壞事，但它不是目的。今天，你願不願意問神：「祢要給我的自由是什麼樣子？」',
      D:'「越來越像基督」——這是自由最深的定義。不是不受限制，而是活出本來被造的樣子。今天，你覺得自己在哪一方面正在「變成主的形狀」？那個改變，感謝神。'
    },
    reflectionTitle:'得以自由',
    reflection:'保羅說「我們眾人既然敞著臉得以看見主的榮光，好像從鏡子裡返照，就變成主的形狀，榮上加榮，如同從主的靈變成的」——自由不是一個終點，而是一個過程。\n\n你生命裡有沒有一個「帕子」——一個遮住你看見神榮光的東西？今天，你願不願意讓主的靈幫你把它拿開？',
    baseItem:{emoji:'📝',name:'心版上的信',desc:'「你們明顯是基督的信，藉着我們修成的。不是用墨寫的，乃是用永生神的靈寫的。」',slot:'hand'},
    bonusItem:{emoji:'✨',name:'榮上加榮',desc:'「我們眾人既然敞着臉得以看見主的榮光，好像從鏡子裏返照，就變成主的形狀，榮上加榮，如同從主的靈變成的。」',slot:'bg'}
  },

  // ── 哥林多後書 4 ──
  {
    chapter:'COR2_4', sceneEmoji:'🏺',
    readTime:4,
    guide:{
      intro:'哥林多後書第4章是保羅最有名的篇章之一。他說：我們有這寶貝放在瓦器裡——神的榮耀放在脆弱的人裡面。我們四面受敵卻不被困住，心裡作難卻不至失望。外體雖然毀壞，內心卻一天新似一天。',
      outline:[
        {nodes:'1-6節', text:'保羅的傳道方式——不用詭詐手段，而是把真理表明出來'},
        {nodes:'7-12節', text:'瓦器裡的寶貝——四面受敵卻不被困住，打倒了卻不至死亡'},
        {nodes:'13-15節', text:'信心使我們說話——知道復活的主也必叫我們復活'},
        {nodes:'16-18節', text:'外體毀壞，內心更新——至暫至輕的苦楚，要為我們成就極重無比的榮耀'}
      ],
      focus:'今日情境題聚焦在7-10節——「瓦器裡的寶貝」：你的脆弱裡，有沒有看見神的能力？'
    },
    verse:'「我們有這寶貝放在瓦器裏，要顯明這莫大的能力是出於神，不是出於我們。」',
    verseRef:'—— 哥林多後書 4:7',
    scene:'保羅承認自己的脆弱——四面受敵、心裡作難、遭逼迫、被打倒。但他說：正是因為我們是瓦器（脆弱的、容易碎的），才能顯明寶貝的價值。如果容器是金的，人會注意容器；容器是瓦的，人才會注意裡面的寶貝。',
    q:'保羅說「我們有這寶貝放在瓦器裏」——你生命裡有沒有一個脆弱的地方，後來反而讓別人看見了神？',
    choices:[
      {k:'A',text:'有——我曾經在最軟弱的時候，反而對別人說出最真實的話，那個真實比我堅強時更有力量。'},
      {k:'B',text:'我不太確定。我覺得自己的脆弱就是脆弱，我不知道神怎麼用它。'},
      {k:'C',text:'我更有感的是「外體毀壞，內心一天新似一天」——我現在正在經歷某種衰退，但內心確實有什麼在更新。'},
      {k:'D',text:'老實說，我現在的感覺比較像「四面受敵」的那個階段，我還沒看見「不被困住」的那一面。'}
    ],
    responses:{
      A:'最軟弱的時候說出最真實的話——這就是瓦器的力量。不是你變強了，是寶貝透出來了。今天，你願不願意繼續允許自己脆弱，讓神的能力在你的不足裡彰顯？',
      B:'「脆弱就是脆弱」——這是最誠實的感受。但保羅說的重點不是脆弱會變成力量，而是寶貝已經在瓦器裡面了。今天，你願不願意對神說：「我很脆弱，但祢的寶貝在我裡面」？',
      C:'「外體毀壞，內心更新」——你正在經歷的就是保羅說的。那個更新不是你的努力，而是神在做的。今天，那個正在更新的部分，你能描述它是什麼嗎？把它說出來就是一種感恩。',
      D:'「四面受敵」是真實的狀態。保羅沒有說「不會受敵」，他說「卻不被困住」。今天，你願不願意在那個受困的感覺裡禱告：「神，我被圍住了，但請祢不要讓我被困住」？'
    },
    reflectionTitle:'瓦器裡的寶貝',
    reflection:'「至暫至輕的苦楚，要為我們成就極重無比、永遠的榮耀。」——保羅不是否定苦楚的真實，而是把它放在更大的框架裡看。\n\n你現在正在經歷的苦楚，你能把它放在「永恆的榮耀」這個框架裡看嗎？今天，你願不願意嘗試一次：不是忽略苦楚，而是讓它被更大的盼望包圍？',
    baseItem:{emoji:'🏺',name:'瓦器的寶貝',desc:'「我們有這寶貝放在瓦器裏，要顯明這莫大的能力是出於神，不是出於我們。」',slot:'hand'},
    bonusItem:{emoji:'🌅',name:'永恆的榮耀',desc:'「我們這至暫至輕的苦楚，要為我們成就極重無比、永遠的榮耀。」',slot:'bg'}
  },

  // ── 哥林多後書 5 ──
  {
    chapter:'COR2_5', sceneEmoji:'🦋',
    readTime:5,
    guide:{
      intro:'哥林多後書第5章包含兩個最著名的宣告：「若有人在基督裏，他就是新造的人」和「與神和好的職分」。保羅說我們現在是行事為人憑著信心，不是憑著眼見。然後他說：神把和好的使命交給了我們。',
      outline:[
        {nodes:'1-5節', text:'地上的帳棚若拆毀了，必得神在天上永存的房屋——等候被穿上'},
        {nodes:'6-10節', text:'行事為人是憑著信心，不是憑著眼見——我們立志要得主的喜悅'},
        {nodes:'11-15節', text:'基督的愛激勵我們——一人替眾人死，眾人就都死了；活著不再為自己活'},
        {nodes:'16-21節', text:'新造的人——若有人在基督裏就是新造的人，舊事已過都變成新的了；和好的職分'}
      ],
      focus:'今日情境題聚焦在17節——「若有人在基督裏，他就是新造的人」。你生命裡有沒有真實感受到「新造」的經歷？'
    },
    verse:'「若有人在基督裏，他就是新造的人，舊事已過，都變成新的了。」',
    verseRef:'—— 哥林多後書 5:17',
    scene:'保羅用「新造的人」來描述信主後的生命——不是修補，是重造。舊事已過，都變成新的了。然後他說：這個新造不是為了自己，而是為了和好的使命——神透過我們，把和好的信息帶給世界。',
    q:'「若有人在基督裏，他就是新造的人，舊事已過，都變成新的了」——這句話對你來說，是已經經歷的真實，還是還在等待的盼望？',
    choices:[
      {k:'A',text:'我確實感受過「新造」——信主前後的我有明顯的不同，雖然不完美，但方向變了。'},
      {k:'B',text:'「舊事已過」對我來說很掙扎——有些舊事還是會回來纏繞我，我不確定它們真的「過了」。'},
      {k:'C',text:'我覺得「新造」是一個持續的過程，不是一次性的事件。我每天都在被更新，但也每天都在掙扎。'},
      {k:'D',text:'老實說，我羨慕那些有明顯「前後對比」的見證，我的改變比較安靜、不戲劇化。'}
    ],
    responses:{
      A:'方向變了——這可能是「新造」最真實的描述。不是變完美了，而是面對的方向不同了。今天，你願不願意回想一下：你的方向是在什麼時候轉的？那個轉彎是神做的。',
      B:'「舊事會回來」不代表你不是新造的——它代表你還活在舊世界裡。保羅說「舊事已過」是身份的宣告，不是感覺的描述。今天，下次舊事回來的時候，你願不願意對自己說：「我是新造的人，這不是我的身份了」？',
      C:'「持續的過程」——這其實是最合乎聖經的理解。新造是一個起點，更新是每天的旅程。今天，你生命裡最近被更新的一個地方是什麼？看見它，就是感恩。',
      D:'安靜的改變不代表不真實——水滴穿石比爆炸更持久。不是每個人的見證都要很戲劇化。今天，你願不願意把你「安靜的改變」說出來？它可能比你以為的更有力量。'
    },
    reflectionTitle:'新造的人',
    reflection:'「若有人在基督裏，他就是新造的人，舊事已過，都變成新的了。」——這不是說你不會再犯錯，而是說你的身份已經不同了。你不再是「努力變好的舊人」，而是「正在成長的新人」。\n\n你今天願不願意用「新造的人」這個身份來看自己？有什麼事情，是「舊的你」會做但「新的你」可以選擇不做的？',
    baseItem:{emoji:'🦋',name:'新造的翅膀',desc:'「若有人在基督裏，他就是新造的人，舊事已過，都變成新的了。」',slot:'bg'},
    bonusItem:{emoji:'🤝',name:'和好的使者',desc:'「一切都是出於神；他藉着基督使我們與他和好，又將勸人與他和好的職分賜給我們。」',slot:'hand'}
  },

  // ── 哥林多後書 6 ──
  {
    chapter:'COR2_6', sceneEmoji:'🫂',
    readTime:5,
    guide:{
      intro:'哥林多後書6章是保羅情感最直接外露的一章。前半段他列出新約執事的真實處境——榮耀與羞辱、貧窮卻叫人富足、一無所有卻樣樣都有。然後他突然停下來，對哥林多人說了一句近乎呼喊的話：「我們向你們，口是張開的，心是寬宏的。」這不是教義，是一個父親在拜託他的孩子們把心打開。',
      outline:[
        {nodes:'1-2節', text:'與神同工的勸勉——現在正是悅納的時候，現在正是拯救的日子'},
        {nodes:'3-10節', text:'保羅事工的真實處境——患難、鞭打、監禁中仍歡喜，貧窮卻叫許多人富足'},
        {nodes:'11-13節', text:'保羅的真情告白——「我們向你們，口是張開的，心是寬宏的」 ✦'},
        {nodes:'14-16節', text:'不要與不信的同負一軛——我們是永生神的殿'},
        {nodes:'17-18節', text:'神的應許——你們從他們中間出來，我就作你們的父，你們作我的兒女'}
      ],
      focus:'今日情境題聚焦在11-13節——保羅說「你們狹窄，原不在乎我們，是在乎自己的心腸狹窄」。是什麼讓我們的心慢慢變窄了？'
    },
    verse:'「哥林多人哪，我們向你們，口是張開的，心是寬宏的。你們狹窄，原不在乎我們，是在乎自己的心腸狹窄。」',
    verseRef:'—— 哥林多後書 6:11-12',
    scene:'保羅剛剛述說完自己事工中所經歷的鞭打、患難、貧窮——然後他停下來，對哥林多人說了一句真情的話：「我的心是寬宏的，不是我向你們關上了什麼，是你們自己把心關上了。」這像是一個父親拜託孩子：請你也把心打開一點。',
    q:'保羅說哥林多人「狹窄，是在乎自己的心腸狹窄」——你有沒有感覺自己的心，比以前更窄了一點？',
    choices:[
      {k:'A',text:'有——某些人或某些事讓我受過傷，現在我很難像以前那樣輕易打開心。'},
      {k:'B',text:'有——我以為自己只是「變成熟」，但有時候會懷疑，那其實是變冷了。'},
      {k:'C',text:'老實說，我覺得「心寬宏」很危險，這個世界讓我越來越不敢敞開。'},
      {k:'D',text:'我反而是被別人說「心太寬」的那個——我不確定那是優點還是缺點。'}
    ],
    responses:{
      A:'受傷之後心會收窄，這是身體的自我保護，不是你的錯。保羅自己被打、被監禁、被誤解，他有一千個理由把心關上——但他沒有。也許不用一次就重新打開所有的門，但今天你願不願意問自己：「有沒有一個人，我可以先把那一道小門打開一點點？」',
      B:'「以為是成熟，其實是變冷」——這個誠實很珍貴，很多人一輩子分不清楚這兩件事。成熟是看清現實之後仍然選擇去愛，冷漠是看清現實之後決定不再去愛。你願意這樣問自己嗎：「我最近一次真的被一個人感動，是什麼時候？」',
      C:'你說的「危險」是真實的——敞開的心確實會受傷，這不是想像。但保羅在這一章告訴我們，他的「寬宏」不是因為世界對他溫柔，他的處境比我們大多數人都艱難。寬宏不是天真，是一個選擇。今天，你不需要對全世界寬宏，但有沒有一個你信任的人，是你願意稍微鬆開那道防備的？',
      D:'「被說心太寬」——這背後可能有一個沒被看見的代價。心寬宏的人，往往是那些把痛吞下去的人。今天，這句話也許是給你的：「你願不願意對自己也寬宏一點？」'
    },
    reflectionTitle:'心的寬窄',
    reflection:'保羅說：「你們狹窄，原不在乎我們，是在乎自己的心腸狹窄。」心會在不知不覺中收窄——通常不是因為一件大事，而是一連串小小的失望、誤解、自我保護。\n\n回想一下，你的心是從什麼時候開始變窄的？那個讓你決定「以後不要這麼容易相信人」的時刻，是什麼樣的？如果今天可以對那時候的自己說一句話，你會說什麼？',
    baseItem:{emoji:'💗',name:'寬宏的心',desc:'「哥林多人哪，我們向你們，口是張開的，心是寬宏的。」',slot:'body'},
    bonusItem:{emoji:'👨‍👧',name:'父的應許',desc:'「我要作你們的父；你們要作我的兒女。這是全能的主說的。」',slot:'bg'}
  },

  // ── 哥林多後書 7 ──
  {
    chapter:'COR2_7', sceneEmoji:'😢',
    readTime:3,
    guide:{
      intro:'哥林多後書第7章，保羅終於見到提多，聽到好消息：哥林多教會讀了他的信之後悔改了。保羅高興得不得了。他區分了兩種憂愁：依著神的意思憂愁（生出悔改和救恩），和世俗的憂愁（只生出死亡）。',
      outline:[
        {nodes:'1-4節', text:'保羅的勸勉——潔淨自己的心靈和肉體，在敬畏神之中成為聖潔'},
        {nodes:'5-7節', text:'在馬其頓見到提多——神安慰喪氣的人，提多帶來好消息'},
        {nodes:'8-12節', text:'兩種憂愁——依著神的意思憂愁生出悔改來，世俗的憂愁生出死來'},
        {nodes:'13-16節', text:'保羅為哥林多教會歡喜——提多的心因他們而安慰'}
      ],
      focus:'今日情境題聚焦在8-11節——兩種憂愁的區別：你的憂愁帶你往哪裡走？'
    },
    verse:'「因為依着神的意思憂愁，就生出沒有後悔的懊悔來，以致得救；但世俗的憂愁是叫人死。」',
    verseRef:'—— 哥林多後書 7:10',
    scene:'保羅之前寫了一封很嚴厲的信給哥林多教會，寫完之後他很後悔——怕傷了他們。但提多帶回來的消息是：他們讀了信之後真的悔改了。保羅說：有一種憂愁是好的，它會帶你走向悔改和生命；另一種憂愁只會讓你越陷越深。',
    q:'保羅說有兩種憂愁——一種帶來悔改，一種帶來死亡。你最近經歷的憂愁，帶你往哪個方向走？',
    choices:[
      {k:'A',text:'我最近的憂愁讓我看見了需要改變的地方——它是一個提醒，不是終點。'},
      {k:'B',text:'老實說，我最近的憂愁比較像世俗的那種——它讓我越來越沮喪，沒有方向。'},
      {k:'C',text:'我分不太清楚自己的憂愁是哪一種。有時候覺得有出路，有時候覺得沒有。'},
      {k:'D',text:'我最近沒有特別憂愁，但這個區分讓我為將來做準備——下次憂愁來的時候，我想分辨它是哪一種。'}
    ],
    responses:{
      A:'憂愁成了提醒——這是「依著神的意思」的標記。它不讓你停在那裡，而是推你往前走。今天，那個需要改變的地方，你的第一步是什麼？',
      B:'「越來越沮喪，沒有方向」——這是世俗憂愁的特徵。它會告訴你「沒有用了」，但那是謊言。今天，你願不願意找一個人說出你的狀態，讓光照進那個角落？',
      C:'分不清楚是正常的——有時候兩種憂愁會混在一起。一個簡單的辨別方式：你的憂愁有沒有帶你靠近神，還是離開神？今天，你願不願意帶著這個憂愁禱告，問神：「這個憂愁要帶我去哪裡？」',
      D:'提前做準備很有智慧。保羅的區分可以成為你的工具——下次憂愁來的時候問自己：「這個憂愁讓我想改變，還是讓我想放棄？」把這個問題記住。'
    },
    reflectionTitle:'兩種憂愁',
    reflection:'保羅說依著神的意思憂愁「生出沒有後悔的懊悔」——意思是：那個憂愁帶來的改變，你不會後悔。它是痛的，但它是好的。\n\n你最近有沒有一個「痛但是好的」的經歷？那個經歷帶你改變了什麼？今天，你願不願意感謝神：那份痛是有目的的？',
    baseItem:{emoji:'😢',name:'悔改的淚',desc:'「因為依着神的意思憂愁，就生出沒有後悔的懊悔來，以致得救。」',slot:'hand'},
    bonusItem:{emoji:'😊',name:'安慰的喜樂',desc:'「但那安慰喪氣之人的神藉着提多來安慰了我們。」',slot:'hat'}
  },

  // ── 哥林多後書 8 ──
  {
    chapter:'COR2_8', sceneEmoji:'💰',
    readTime:4,
    guide:{
      intro:'哥林多後書8-9章是保羅談奉獻最完整的段落。他用馬其頓教會的榜樣——他們在極窮之間仍然慷慨——來鼓勵哥林多教會。核心不是金額，而是心態：基督本來富足，卻為你們成了貧窮。',
      outline:[
        {nodes:'1-7節', text:'馬其頓教會的榜樣——在患難中有滿足的快樂，在極窮之間格外顯出樂捐的厚恩'},
        {nodes:'8-9節', text:'基督的榜樣——他本來富足，卻為你們成了貧窮，叫你們因他的貧窮可以成為富足'},
        {nodes:'10-15節', text:'奉獻的原則——按力量，不是勉強；按所有的，不是按所沒有的'},
        {nodes:'16-24節', text:'保羅派提多和弟兄去收捐獻——光明正大，在神和人面前都是好的'}
      ],
      focus:'今日情境題聚焦在8-9節——基督的榜樣和奉獻的動機：你的給予是出於什麼？'
    },
    verse:'「你們知道我們主耶穌基督的恩典：他本來富足，卻為你們成了貧窮，叫你們因他的貧窮，可以成為富足。」',
    verseRef:'—— 哥林多後書 8:9',
    scene:'保羅告訴哥林多人一個讓他驚嘆的故事：馬其頓的教會非常窮，但他們捐獻的慷慨超出了保羅的預期。他們不是因為有多餘才給，而是因為愛所以給。然後保羅說：看看基督的榜樣——他放棄了一切來給你。',
    q:'保羅說基督「本來富足，卻為你們成了貧窮」——在你的生活中，你有沒有為了別人放棄過什麼？那個經驗是什麼感覺？',
    choices:[
      {k:'A',text:'有——我為了家人或朋友放棄過一些東西，雖然不容易，但我覺得值得。'},
      {k:'B',text:'老實說，我在「給」這件事上比較保守，我常常擔心自己給了之後不夠用。'},
      {k:'C',text:'我覺得奉獻不只是金錢，也是時間和精力——我比較常給的是後面這些。'},
      {k:'D',text:'這節話讓我重新想「富足」的定義——也許真正的富足不是擁有多少，而是願意給多少。'}
    ],
    responses:{
      A:'「覺得值得」——這就是保羅說的甘心。不是因為義務，而是因為愛。今天，有沒有一個機會，你可以再為某個人「給」一次——不一定是錢，可能是時間、陪伴、或一句鼓勵？',
      B:'「擔心不夠用」是很真實的考量。保羅說的不是「把自己掏空」，而是「按力量」。今天，有沒有一件你其實給得起、但一直沒給的東西？那個東西可能比你以為的小。',
      C:'時間和精力往往比金錢更珍貴——因為它們是不可再生的。今天，你願不願意問自己：「我把最好的時間和精力給了誰？」那個答案會告訴你什麼最重要。',
      D:'「願意給多少」——這個定義很接近保羅的意思。基督的富足不是他擁有的，而是他願意給的。今天，你願不願意問神：「祢要我給出什麼？」'
    },
    reflectionTitle:'成了貧窮',
    reflection:'「他本來富足，卻為你們成了貧窮」——這不是一個關於錢的教導，而是一個關於愛的示範。基督給的方式，是放下自己。\n\n你今天可以怎樣「成為貧窮」一點——不是自虐，而是為了讓別人因為你的給予而富足？那個人是誰？那件事是什麼？',
    baseItem:{emoji:'💰',name:'慷慨的心',desc:'「你們知道我們主耶穌基督的恩典：他本來富足，卻為你們成了貧窮，叫你們因他的貧窮，可以成為富足。」',slot:'hand'},
    bonusItem:{emoji:'🎁',name:'樂捐的恩',desc:'「我可以證明，他們是按著力量，而且也過了力量，自己甘心樂意地捐助，」',slot:'hat'}
  },

  // ── 哥林多後書 9 ──
  {
    chapter:'COR2_9', sceneEmoji:'🌾',
    readTime:3,
    guide:{
      intro:'哥林多後書第9章延續奉獻的主題。保羅用農業的比喻：少種的少收，多種的多收。然後說出那句最著名的奉獻經文：「各人要隨本心所酌定的，不要作難，不要勉強，因為捐得樂意的人是神所喜愛的。」',
      outline:[
        {nodes:'1-5節', text:'保羅提醒哥林多人預備好捐獻——不要到時候才手忙腳亂'},
        {nodes:'6-9節', text:'少種少收，多種多收——捐得樂意的人是神所喜愛的；神能多多加恩'},
        {nodes:'10-11節', text:'神會供應你所需——叫你們凡事常常充足，能多行各樣善事'},
        {nodes:'12-15節', text:'這供給的事不但補聖徒的缺乏，也叫許多人感謝神——感謝神，他有說不盡的恩賜'}
      ],
      focus:'今日情境題聚焦在6-8節——「捐得樂意的人」：你的給予是出於樂意，還是出於壓力？'
    },
    verse:'「各人要隨本心所酌定的，不要作難，不要勉強，因為捐得樂意的人是神所喜愛的。」',
    verseRef:'—— 哥林多後書 9:7',
    scene:'保羅說奉獻有一個簡單的原則：不勉強。不是「你應該給多少」，而是「你心裡酌定多少就給多少」。神不是看金額，是看心態。然後他說：你不用怕給了之後不夠——因為神能多多加恩給你們。',
    q:'「不要作難，不要勉強，因為捐得樂意的人是神所喜愛的」——你在「給」的時候，通常是樂意的，還是有壓力的？',
    choices:[
      {k:'A',text:'我給的時候通常是樂意的，但偶爾會在給了之後有點心疼。'},
      {k:'B',text:'老實說，我在教會裡的奉獻有時候是出於壓力或習慣，不太確定是不是「樂意」。'},
      {k:'C',text:'我覺得「樂意」是可以培養的——一開始不樂意，但做了之後慢慢感受到喜樂。'},
      {k:'D',text:'這段話讓我鬆了一口氣——原來神不是要我給到痛，而是要我給得開心。'}
    ],
    responses:{
      A:'「給了之後心疼」很真實——那個心疼有時候是捨不得，有時候是信心還在成長。今天，下次那個心疼出現的時候，你願不願意跟神說：「我給了，但我有點不確定，請祢堅固我的信心」？',
      B:'「出於壓力」的給不是神要的——保羅說得很清楚。今天，你願不願意重新問自己：「如果沒有任何壓力，我想給多少？」那個數字可能比你以為的更真實。',
      C:'「樂意是可以培養的」——這是一個很成熟的觀察。有時候行動走在感覺前面。今天，有沒有一件你本來不太想做的善事，你願不願意先做了再看看心裡的感覺？',
      D:'「給得開心」——是的，神不需要你的犧牲感，祂要的是你的心。今天，有沒有一個你可以「開心地給」的機會？找到它，享受那個給予。'
    },
    reflectionTitle:'樂意的給予',
    reflection:'保羅說「神能將各樣的恩惠多多地加給你們，使你們凡事常常充足，能多行各樣善事」——給不會讓你變窮，因為神會補足。\n\n你最近有沒有一個「樂意的給予」經驗？那個經驗讓你學到什麼？今天，你可以怎樣再經歷一次那種喜樂？',
    baseItem:{emoji:'🌾',name:'多種的種子',desc:'「少種的少收，多種的多收。」',slot:'hand'},
    bonusItem:{emoji:'🎉',name:'說不盡的恩賜',desc:'「感謝神，因他有說不盡的恩賜！」',slot:'hat'}
  },

  // ── 哥林多後書 10 ──
  {
    chapter:'COR2_10', sceneEmoji:'⚔️',
    readTime:4,
    guide:{
      intro:'從第10章開始，保羅的語氣明顯變了——變得嚴厲。有人批評他「見面時軟弱，寫信時大膽」。保羅回應：我們爭戰的兵器不是屬世的，而是在神面前有能力，可以攻破堅固的營壘。',
      outline:[
        {nodes:'1-6節', text:'保羅的爭戰——兵器不是屬血氣的，乃是在神面前有能力，攻破堅固的營壘'},
        {nodes:'7-11節', text:'保羅的權柄——不是為了拆毀，而是為了建立；寫信時大膽，見面時也大膽'},
        {nodes:'12-18節', text:'不要自我推薦——不以別人的功勞誇口，得主稱許的才是蒙悅納的'}
      ],
      focus:'今日情境題聚焦在3-5節——「攻破堅固的營壘」：你心裡有沒有一個「營壘」需要被攻破？'
    },
    verse:'「我們爭戰的兵器本不是屬血氣的，乃是在神面前有能力，可以攻破堅固的營壘。」',
    verseRef:'—— 哥林多後書 10:4',
    scene:'有人在哥林多教會散布對保羅的批評：他寫信時很兇，但見了面就軟弱。保羅說：你們不要誤會我的溫柔。我們爭戰用的不是屬世的方法——不是辯論、不是權力——而是在神面前有能力的兵器，可以攻破那些攔阻人認識神的堅固營壘。',
    q:'保羅說要「攻破堅固的營壘」——「營壘」是那些深根在心裡、攔阻你認識神的想法或模式。你心裡有沒有一個這樣的營壘？',
    choices:[
      {k:'A',text:'有——我心裡有一個根深蒂固的想法：「我不夠好，神不會真的接納我。」'},
      {k:'B',text:'有——我對某些事情有很強的控制慾，很難把主權交給神。'},
      {k:'C',text:'有——我對人有不信任感，這影響了我跟神的關係，因為我也很難信任神。'},
      {k:'D',text:'老實說，我不太確定自己有什麼營壘。但也許看不見的才是最堅固的。'}
    ],
    responses:{
      A:'「我不夠好」是最常見的營壘之一——它用你的失敗來定義你的價值。保羅說這個營壘可以被攻破。今天，你願不願意對那個聲音說：「你不是真的。神說我是重價買來的」？',
      B:'控制慾的背後通常是恐懼——怕失控就怕失去。把主權交給神不是放棄控制，而是把控制交給更可靠的那一位。今天，有沒有一件你一直抓著不放的事，你願不願意試著鬆手？',
      C:'不信任的營壘往往來自過去被傷害的經歷。它很堅固，因為它曾經保護過你。但保羅說神的兵器可以攻破它。今天，你願不願意對神說：「我想信任祢，但我很怕。請祢耐心地帶我」？',
      D:'「看不見的才最堅固」——這個自覺本身就是營壘開始鬆動的跡象。今天，你願不願意問神：「我心裡有沒有一個我看不見的營壘？請祢指給我看」？'
    },
    reflectionTitle:'堅固的營壘',
    reflection:'保羅說要「將各樣的計謀，各樣攔阻人認識神的那些自高之事，一概攻破了，又將人所有的心意奪回，使他都順服基督」——營壘不只是壞習慣，更是那些根深蒂固的想法和信念。\n\n你心裡最堅固的那個營壘是什麼？今天，你願不願意讓神的兵器對準它？',
    baseItem:{emoji:'⚔️',name:'屬靈的兵器',desc:'「我們爭戰的兵器本不是屬血氣的，乃是在神面前有能力，可以攻破堅固的營壘。」',slot:'hand'},
    bonusItem:{emoji:'🏰',name:'攻破的營壘',desc:'「將各樣的計謀，各樣攔阻人認識神的那些自高之事，一概攻破了。」',slot:'bg'}
  },

  // ── 哥林多後書 11 ──
  {
    chapter:'COR2_11', sceneEmoji:'💪',
    readTime:5,
    guide:{
      intro:'哥林多後書11章，保羅被迫為自己辯護。有「超級使徒」在哥林多教會自我推銷，保羅用反諷的方式說：你們要聽誇口嗎？好，那我就誇我的軟弱。然後他列出一長串他受過的苦。',
      outline:[
        {nodes:'1-6節', text:'保羅的「愚妄話」——他怕哥林多人被假使徒引誘偏離純一的心'},
        {nodes:'7-15節', text:'保羅不接受哥林多的供養——那些假使徒裝作光明的天使'},
        {nodes:'16-21節', text:'保羅的反諷——你們容忍人強取、侮慢、打你們的臉'},
        {nodes:'22-33節', text:'保羅的受苦清單——被打、被囚、遇船難、在各樣危險中，還有為眾教會掛心'}
      ],
      focus:'今日情境題聚焦在22-30節——保羅誇的不是成就，而是苦難。這翻轉了「成功」的定義。'
    },
    verse:'「我若必須自誇，就誇那關乎我軟弱的事便了。」',
    verseRef:'—— 哥林多後書 11:30',
    scene:'保羅被那些「超級使徒」挑戰——他們比較學歷、比較口才、比較成就。保羅說：好吧，要比就比。我被打過五次四十減一下、被棍打過三次、被石頭打過一次、遇過三次船難、在海裡漂過一晝一夜。你們要跟我比嗎？',
    q:'保羅說「我若必須自誇，就誇那關乎我軟弱的事」——在你的生命中，有沒有一個你的「軟弱」反而成了你最真實的見證？',
    choices:[
      {k:'A',text:'有——我在最軟弱的時候，反而經歷了神最真實的同在和幫助。'},
      {k:'B',text:'我不太習慣談自己的軟弱，我怕被人看不起或失去信任。'},
      {k:'C',text:'「誇軟弱」這個概念對我來說很新——我一直以為信仰是要越來越強大。'},
      {k:'D',text:'老實說，我覺得保羅說的軟弱跟我的不一樣——他的是為了福音受苦，我的是個人的問題。'}
    ],
    responses:{
      A:'在軟弱裡經歷神——這正是保羅要說的。神的能力不需要你的強大才能運作，反而在你最弱的時候最清晰。今天，你願不願意把這個見證跟一個正在軟弱的人分享？',
      B:'「怕被看不起」——這是為什麼保羅的做法如此反文化。世界說：展示你的強。保羅說：展示你的弱，讓神的強被看見。今天，有沒有一個安全的人，你願意讓他看見你不堅強的一面？',
      C:'「越來越強大」是世界的邏輯，不是福音的邏輯。福音說：你越承認自己的軟弱，神的能力越能在你身上彰顯。今天，你願不願意把「我要更強」改成「我需要祢」？',
      D:'保羅的軟弱和你的軟弱，在神眼裡都是一樣的——都是「人做不到」的地方。不需要比較誰的軟弱比較屬靈。今天，你願不願意把你「個人的問題」帶到神面前，讓祂在那裡工作？'
    },
    reflectionTitle:'誇軟弱',
    reflection:'保羅說「我若必須自誇，就誇那關乎我軟弱的事」——世界說強者才值得被聽見，保羅說軟弱的人才讓神的能力被看見。\n\n你生命裡最不想讓人知道的軟弱是什麼？如果那個軟弱成為神彰顯能力的地方，你會怎麼看待它？',
    baseItem:{emoji:'💪',name:'軟弱的力量',desc:'「有誰軟弱，我不軟弱呢？有誰跌倒，我不焦急呢？」',slot:'hand'},
    bonusItem:{emoji:'🩹',name:'苦難的印記',desc:'「我比他們多受勞苦，多下監牢，受鞭打是過重的，冒死是屢次有的。」',slot:'body'}
  },

  // ── 哥林多後書 12 ──
  {
    chapter:'COR2_12', sceneEmoji:'🌹',
    readTime:4,
    guide:{
      intro:'哥林多後書12章包含保羅最私密的啟示——他被提到第三層天的經歷。但緊接著，他談到了一根「刺」加在他的肉體上。他三次求主拿走它，主說：我的恩典夠你用的。',
      outline:[
        {nodes:'1-6節', text:'保羅被提到第三層天——聽到隱祕的言語，是人不可說的'},
        {nodes:'7-10節', text:'肉體上的刺——三次求主拿走，主說：我的恩典夠你用的，我的能力在人的軟弱上顯得完全'},
        {nodes:'11-13節', text:'保羅的使徒印記——在你們中間行了百般的忍耐，用神蹟奇事異能證明'},
        {nodes:'14-21節', text:'保羅第三次要去哥林多——不是求你們的財物，乃是求你們的心'}
      ],
      focus:'今日情境題聚焦在7-10節——「我的恩典夠你用的」：你有沒有一根「刺」，求神拿走但祂沒有？'
    },
    verse:'「他對我說：「我的恩典夠你用的，因為我的能力是在人的軟弱上顯得完全。」所以，我更喜歡誇自己的軟弱，好叫基督的能力覆庇我。」',
    verseRef:'—— 哥林多後書 12:9',
    scene:'保羅有過最高的屬靈經歷——被提到第三層天。但神為了讓他不驕傲，給了他一根「刺」。保羅三次求主拿走它。主的回答不是「好，拿走了」，而是「我的恩典夠你用的」。那根刺沒有消失，但恩典在那裡。',
    q:'保羅三次求主拿走那根刺，主說「我的恩典夠你用的」——你有沒有一件事，你反覆求神改變，但祂到現在都沒有？',
    choices:[
      {k:'A',text:'有——有一個處境我禱告了很久，但一直沒有改變。我開始懷疑神有沒有在聽。'},
      {k:'B',text:'有——我慢慢接受那件事可能不會改變，但我在學習在那裡面找到恩典。'},
      {k:'C',text:'我覺得「我的恩典夠你用」是最難接受也最美的回答——它不拿走問題，但它給你撐下去的力量。'},
      {k:'D',text:'老實說，我現在更需要的不是「恩典夠用」，而是「那根刺拿走」。我知道這不太屬靈，但這是我的真實。'}
    ],
    responses:{
      A:'「懷疑神有沒有在聽」——保羅也求了三次，第三次才得到回答。神的沉默不是拒絕，有時候是在等你準備好聽一個不同的答案。今天，你願不願意問神：「祢的答案是什麼，即使它不是我想要的？」',
      B:'「在裡面找到恩典」——這是保羅最終走到的地方。刺還在，但恩典也在。今天，那個恩典的樣子是什麼？你能把它描述出來嗎？說出來就是在見證神的信實。',
      C:'「最難接受也最美」——你說的正是福音的矛盾。十字架也是最醜也最美的東西。今天，你生命裡有沒有一個「難但美」的地方？你願不願意在那裡停留一下，感受神的同在？',
      D:'「我想要拿走」——這份真實比假裝屬靈好一百倍。保羅也是想拿走的，他不是第一次就說「恩典夠了」。今天，你願不願意繼續求，同時也說：「但如果答案不同，請給我接受的力量」？'
    },
    reflectionTitle:'恩典夠用',
    reflection:'「我的恩典夠你用的」——這是整本聖經最安慰的句子之一。它不承諾問題會消失，但它承諾：無論發生什麼，恩典都在。\n\n你生命裡的那根「刺」是什麼？今天，你願不願意在那根刺旁邊，也看見恩典？就對神說：「我不喜歡這根刺，但謝謝祢的恩典一直在」。',
    baseItem:{emoji:'🌹',name:'刺中的恩典',desc:'「他對我說：「我的恩典夠你用的，因為我的能力是在人的軟弱上顯得完全。」」',slot:'hand'},
    bonusItem:{emoji:'☁️',name:'第三層天',desc:'「我認得一個在基督裏的人，他前十四年被提到第三層天上去。」',slot:'bg'}
  },

  // ── 哥林多後書 13 ──
  {
    chapter:'COR2_13', sceneEmoji:'🙏',
    readTime:2,
    guide:{
      intro:'哥林多後書的最後一章——保羅最後的警告和祝福。他要求他們自我省察：「你們總要自己省察有信心沒有，也要自己試驗。」然後以三一神的祝福結束這封最私密的書信。',
      outline:[
        {nodes:'1-4節', text:'保羅的警告——我第三次到你們那裡去，要憑兩三個見證人的口定準'},
        {nodes:'5-6節', text:'自我省察——你們總要自己省察有信心沒有，也要自己試驗'},
        {nodes:'7-10節', text:'保羅的心意——不是要顯出自己有權柄，而是要你們行善'},
        {nodes:'11-14節', text:'最後的勸勉和祝福——要喜樂、要完全、要安慰、要同心、要和睦；願主耶穌基督的恩惠、神的慈愛、聖靈的感動，常與你們眾人同在'}
      ],
      focus:'今日情境題聚焦在5節和14節——省察與祝福：你的信仰現在是什麼狀態？'
    },
    verse:'「願主耶穌基督的恩惠、神的慈愛、聖靈的感動，常與你們眾人同在！」',
    verseRef:'—— 哥林多後書 13:14',
    scene:'保羅寫完了這封最私密的信——談了安慰、赦免、自由、瓦器、新造、奉獻、軟弱、恩典。最後，他留下了基督教最常使用的祝福語：「願主耶穌基督的恩惠、神的慈愛、聖靈的感動，常與你們眾人同在。」',
    q:'保羅在信的結尾說「你們總要自己省察有信心沒有」——如果現在做一個信仰健康檢查，你會給自己什麼評語？',
    choices:[
      {k:'A',text:'我覺得我的信仰是活的，但有時候會疲倦，需要休息和充電。'},
      {k:'B',text:'老實說，我的信仰最近比較像在「維持」，沒有什麼成長的感覺。'},
      {k:'C',text:'我正在經歷一個信仰上的掙扎期，但我覺得掙扎本身也是信仰的一部分。'},
      {k:'D',text:'保羅最後的祝福讓我很感動——恩惠、慈愛、感動，這三個我現在最需要的是哪一個？'}
    ],
    responses:{
      A:'「活的但疲倦」——這是最真實的信仰狀態。你不需要永遠充滿能量。今天，你願不願意允許自己休息，然後對神說：「我累了，但我還在這裡」？',
      B:'「在維持」——有時候維持本身就是信心的表現。在看不見成長的季節裡還在走，這不是停滯，是忍耐。今天，你願不願意問神：「祢在我看不見的地方，有沒有在做什麼？」',
      C:'「掙扎也是信仰的一部分」——完全正確。不掙扎的信仰是還沒被考驗的信仰。今天，你願不願意把那個掙扎具體說出來，讓它從「模糊的不安」變成「可以禱告的題目」？',
      D:'恩惠、慈愛、感動——三位一體的祝福。今天，你最需要哪一個？恩惠（基督的禮物）、慈愛（父神的擁抱）、還是感動（聖靈的觸摸）？找到那個，讓它成為你今天的禱告。'
    },
    reflectionTitle:'常與你同在',
    reflection:'「願主耶穌基督的恩惠、神的慈愛、聖靈的感動，常與你們眾人同在！」——這是保羅能給的最好的祝福。不是「願你成功」，不是「願你健康」，而是「願三一神與你同在」。\n\n今天，你願不願意接受這個祝福？就安靜一下，讓這句話停在心裡：恩惠、慈愛、感動，常與你同在。',
    baseItem:{emoji:'🙏',name:'三一的祝福',desc:'「願主耶穌基督的恩惠、神的慈愛、聖靈的感動，常與你們眾人同在！」',slot:'hand'},
    bonusItem:{emoji:'🔍',name:'省察的鏡子',desc:'「你們總要自己省察有信心沒有，也要自己試驗。」',slot:'hat'}
  },

  // ── 加拉太書 1 ──
  {
    chapter:'GAL1', sceneEmoji:'⚡',
    readTime:3,
    guide:{
      intro:'加拉太書是保羅最激烈的一封信。一開頭沒有客套，他直接質問加拉太人——為什麼這麼快就離開那位藉著恩典召你們的，去從別的福音？接著辯護：他傳的福音不是從人來的，是從耶穌基督直接的啟示。',
      outline:[
        {nodes:'1-5節', text:'問安——並不是從人來的使徒，乃是因耶穌基督和叫他從死裡復活的父神'},
        {nodes:'6-10節', text:'譴責——你們這麼快離開那召你們的去從別的福音；若是討人喜歡，就不是基督的僕人'},
        {nodes:'11-17節', text:'保羅蒙召的見證——他傳的福音不是從人領受的，乃是從耶穌基督啟示來的'},
        {nodes:'18-24節', text:'三年後保羅才上耶路撒冷見彼得，然後到外邦地'}
      ],
      focus:'今日情境題聚焦在 10 節——你內心的「審判席」上，最常坐著的是誰：神，還是其他人？'
    },
    verse:'「我豈是討人的喜歡嗎？若仍舊討人的喜歡，我就不是基督的僕人了。」',
    verseRef:'—— 加拉太書 1:10',
    scene:'保羅寫信通常開頭都很溫暖——但這一封，他連客套都不講。他剛聽到加拉太教會被另一群人帶偏了：他們改了福音的條件，加上「你還必須遵守某些規矩才算數」。保羅整個被點燃——不是為他自己，是為福音的純度。',
    q:'想想你最近一次「為了不被誤解，把真話吞下去」——當時你心裡擔心的是什麼？',
    choices:[
      {k:'A',text:'怕關係變僵——對方是我重要的人，我不想因為一句話讓彼此尷尬。'},
      {k:'B',text:'怕被貼標籤——「太宗教」「太偏激」這種誤解一旦貼上去就洗不掉。'},
      {k:'C',text:'其實我也不確定那是不是真話，所以乾脆不說，安全。'},
      {k:'D',text:'我沒有把真話吞下去——但我發現自己常常在語氣上就先軟掉了。'}
    ],
    responses:{
      A:'關係的代價是真實的，這不是軟弱，是愛的成本。但保羅的提醒是：如果你發現自己在每段重要關係裡都不敢說真話，那不是體貼，是綁架。今天，你願不願意問自己：「最近一次我吞下去的話，神看見了嗎？」',
      B:'「太宗教」這個標籤很重，我懂。但保羅遇到的標籤更重——他被當成叛徒、瘋子、危險人物。他的回答是：「若仍舊討人的喜歡，我就不是基督的僕人了。」今天，你願不願意把那個「我怕被貼上的標籤」對神講一次？',
      C:'「不確定就不說」是誠實的，這比硬講漂亮話好。但保羅這封信整本都在說：有些事是確定的——基督為我們捨了自己。今天，你願不願意找一件你「確定的事」開口告訴一個人？',
      D:'「語氣先軟掉」這個自我觀察很細——很多人到死都沒看到自己這層。保羅有時也軟，他會「對甚麼樣的人，我就作甚麼樣的人」。但有些核心他絕不軟。今天，你願不願意分清楚：哪些可以軟，哪些不行？'
    },
    reflectionTitle:'不討人喜歡',
    reflection:'保羅說：「若仍舊討人的喜歡，我就不是基督的僕人了。」——這句話刺人。因為我們大部分人，從小被訓練的就是「要做別人喜歡的人」。\n\n今天問自己一個誠實的問題：上一次你做了「神喜歡但別人不喜歡」的決定，是什麼時候？如果想不起來——保羅這封信可能就是寫給你的。',
    baseItem:{emoji:'📜',name:'啟示的福音',desc:'「因為我不是從人領受的，也不是人教導我的，乃是從耶穌基督啟示來的。」',slot:'hand'},
    bonusItem:{emoji:'🌟',name:'歸榮耀的見證',desc:'「他們就為我的緣故，歸榮耀給神。」',slot:'bg'}
  },

  // ── 加拉太書 2 ──
  {
    chapter:'GAL2', sceneEmoji:'✝️',
    readTime:3,
    guide:{
      intro:'保羅在這章公開回憶了一件不舒服的事——他當面責備過彼得。原因：彼得本來跟外邦弟兄一起吃飯，但「奉割禮的人」一來，彼得就退開裝樣子。保羅說這是「不正直，不合福音的真理」。然後他講出整封信最有名的宣告：因信稱義，不廢掉神的恩。',
      outline:[
        {nodes:'1-10節', text:'保羅與雅各、彼得、約翰交通——他們承認他傳的福音，向外邦傳；他們向受割禮的傳'},
        {nodes:'11-14節', text:'保羅當面責備彼得——你既是猶太人，若隨外邦人行事，怎麼還勉強外邦人隨猶太人呢？'},
        {nodes:'15-21節', text:'因信稱義的核心——人稱義不是因行律法，乃是因信耶穌基督；我已經與基督同釘十字架；我不廢掉神的恩'}
      ],
      focus:'今日情境題聚焦在 11-14 節+21 節——你有沒有為了「混進某個圈子」，把自己原本的樣子調掉，或把恩典做小？'
    },
    verse:'「我不廢掉神的恩；義若是藉着律法得的，基督就是徒然死了。」',
    verseRef:'—— 加拉太書 2:21',
    scene:'保羅描述的場面非常具體：彼得本來在安提阿，跟外邦信徒一起吃飯——這在當時的猶太人是禁忌。但有一天，從雅各那邊來了一群「保守派」，彼得馬上退開、不再跟外邦人吃飯。其他猶太信徒看了也跟著退。保羅看不下去——他在大家面前指著彼得：「你這是什麼？」',
    q:'你曾經為了「不被某個圈子排擠」，把自己的某一部分藏起來嗎——就算那一部分明明是真的？',
    choices:[
      {k:'A',text:'有過——在某些場合我會隱藏自己的信仰，怕被當成異類。'},
      {k:'B',text:'相反——在某些場合我會「裝得比較屬靈」，怕被當成不夠認真。'},
      {k:'C',text:'我發現我兩種都做過，看是哪個圈子。'},
      {k:'D',text:'沒有——但我有看過別人這樣做，那畫面其實很心疼。'}
    ],
    responses:{
      A:'隱藏信仰是一種「向下的偽裝」。彼得在安提阿做的就是這個——他不想被「保守派」當成過度開放。但保羅說：這不只是社交策略，是「不合福音的真理」。今天，你願不願意對神說：「我下次想試著不藏」？',
      B:'「向上的偽裝」其實更累——你要時時刻刻表演「我很屬靈」。神不需要你表演。今天，你願不願意找一個你信任的人，把那個「裝出來的部分」告訴他？',
      C:'「看圈子調整自己」是社交本能，不是壞事——但保羅的提醒是：在福音的核心上不要這樣做。今天，你願不願意問自己：「有沒有哪件事，是我在所有圈子裡都應該一致的？」',
      D:'「看別人這樣很心疼」是有感受力的人才會有的反應。下次你再看到，能不能多做一點——不是責備那個人，是讓他在你面前不需要表演。今天，你願不願意對某個人說一句：「在我面前，你不用裝。」'
    },
    reflectionTitle:'不廢掉的恩',
    reflection:'保羅說：「我不廢掉神的恩；義若是藉着律法得的，基督就是徒然死了。」——這句話刺到一個我們都會掉進去的試探：以為「我多努力一點，神就會更愛我」。\n\n但這恰恰是「廢掉神的恩」——把白白的禮物當成可以賺的工資。今天找一件你心裡覺得「我做好了神才愛我」的事，把順序倒過來：「神愛我，所以我做」。順序對了，恩典就活了。',
    baseItem:{emoji:'🌱',name:'向神活着',desc:'「我因律法，就向律法死了，叫我可以向神活着。」',slot:'body'},
    bonusItem:{emoji:'💝',name:'捨己的愛',desc:'「他是愛我，為我捨己。」',slot:'hat'}
  },

  // ── 加拉太書 3 ──
  {
    chapter:'GAL3', sceneEmoji:'🌌',
    readTime:4,
    guide:{
      intro:'保羅這一章用力推到極致——回到亞伯拉罕。他說：律法是後來才加的，亞伯拉罕本來就是「因信稱義」。律法不是壞的，但它的功能是「啟蒙的師傅」——把你帶到基督那裡，然後它的工作就結束了。',
      outline:[
        {nodes:'1-9節', text:'亞伯拉罕因信稱義——你們既是聖靈起首，難道現在要靠肉身成全嗎？'},
        {nodes:'10-14節', text:'律法的咒詛——基督既為我們受了咒詛，就贖出我們脫離律法的咒詛'},
        {nodes:'15-25節', text:'律法是訓蒙的師傅——引我們到基督那裡，使我們因信稱義'},
        {nodes:'26-29節', text:'你們在基督裡都是神的兒子——並不分猶太人、希臘人，自主的、為奴的，或男或女'}
      ],
      focus:'今日情境題聚焦在 28 節——「在基督裡都成為一」——這對你今天的人際關係意味著什麼？'
    },
    verse:'「並不分猶太人、希臘人，自主的、為奴的，或男或女，因為你們在基督耶穌裏都成為一了。」',
    verseRef:'—— 加拉太書 3:28',
    scene:'保羅在第一世紀講這句話有多激進，現代人很難體會。當時的世界把人分成：猶太人 vs 外邦人、自由人 vs 奴隸、男人 vs 女人——這三條線是當時社會的硬壁。保羅說：在基督裡這三條線都被打通了。不是說差異消失了，是說在「神面前的價值」上，這些都不算數。',
    q:'你最近一次因為「身份」感覺被定義或被低估，是什麼時候？',
    choices:[
      {k:'A',text:'工作上——我的職位／資歷讓某些人不太把我的話當回事。'},
      {k:'B',text:'家庭裡——「你是老幾」這個位置好像永遠決定了我能說什麼。'},
      {k:'C',text:'信仰圈——我覺得我的「屬靈資歷」不夠，所以發言時會自我懷疑。'},
      {k:'D',text:'我比較常做的是相反的事——用身份去定義或低估別人。'}
    ],
    responses:{
      A:'職位是現實的——它真的會影響別人怎麼聽你——但保羅的提醒是：神不是按職位聽你。今天，你願不願意把那段「沒被聽見」的對話對神講一次，讓祂聽？',
      B:'家庭最難——身份是從小定的，要改寫很慢。但「在基督裡都成為一」這句話的意思之一是：你在神眼中不是「老幾」，是兒子／女兒。今天，你願不願意先在禱告裡領受這個身份，再回去面對家裡？',
      C:'「屬靈資歷」是一個很奇怪的東西——它本來不該存在於福音裡。保羅說「在基督裡都成為一」就是要打掉這個。今天，你願不願意試著像「年輕的弟兄／姐妹」那樣發言一次——不要先預設自己沒資格？',
      D:'這個自覺很重要——很多人一輩子沒看到自己這層。下次你發現自己在用身份框別人時，停一秒，問自己：「我這樣看他，神也這樣看他嗎？」今天，找一個你最近用身份框過的人，重新看他一次。'
    },
    reflectionTitle:'都成為一',
    reflection:'保羅說：「在基督耶穌裏都成為一了。」——「都成為一」不是說大家都變一樣，是說你跟那個你看不順眼的人、那個讓你覺得自己不夠好的人、那個你覺得高你一階的人——你們在神面前是同一個層次。\n\n今天找一個你心裡有距離的人——不管是高是低——在禱告裡，把他放在你旁邊，看神怎麼看你們兩個。',
    baseItem:{emoji:'🌳',name:'以信得福',desc:'「可見那以信為本的人和有信心的亞伯拉罕一同得福。」',slot:'bg'},
    bonusItem:{emoji:'⭐',name:'因信的兒子',desc:'「所以，你們因信基督耶穌都是神的兒子。」',slot:'hat'}
  },

  // ── 加拉太書 4 ──
  {
    chapter:'GAL4', sceneEmoji:'👨‍👦',
    readTime:4,
    guide:{
      intro:'保羅這章把「律法 vs 恩典」用一個家庭的比喻講清楚——你以前是奴僕，現在是兒子。然後他用亞伯拉罕的兩個兒子（夏甲生的以實瑪利、撒拉生的以撒）來對比——一個按肉體生的，一個憑應許生的。',
      outline:[
        {nodes:'1-7節', text:'從奴僕到兒子——神就差他兒子的靈進入你們的心，呼叫：阿爸！父！'},
        {nodes:'8-20節', text:'保羅的痛心——你們從前不認識神的時候，為奴僕；現在認識了，怎麼又轉去歸回那懦弱無用的小學？'},
        {nodes:'21-31節', text:'兩個約的比喻——夏甲與撒拉，奴僕與自主，律法與恩典'}
      ],
      focus:'今日情境題聚焦在 6-7 節——「兒子的靈」——你現在跟神的關係，是兒子的關係還是奴僕的關係？'
    },
    verse:'「你們既為兒子，神就差他兒子的靈進入你們的心，呼叫：『阿爸！父！』」',
    verseRef:'—— 加拉太書 4:6',
    scene:'「阿爸」是亞蘭文，是當時小孩叫爸爸的口語——不是「父親」這個正式的稱呼，是「爸爸」、「爹地」這種親密的叫法。保羅刻意用這個字——他在說：你跟神的關係不是員工跟老闆，不是奴僕跟主人，是孩子跟爸爸。',
    q:'最近一次你跟神講話，比較像「員工跟老闆」報告，還是「孩子跟爸爸」聊天？',
    choices:[
      {k:'A',text:'大部分時候像員工——我會記得「該做的禱告」，但很少有「想跟祂說話」的衝動。'},
      {k:'B',text:'比較像「客戶跟客服」——我有需要才找祂，沒事就不打擾。'},
      {k:'C',text:'有時候像孩子——但通常是我心情不好、需要被抱的時候。'},
      {k:'D',text:'其實我從來不確定該怎麼跟神講話，所以一直在試。'}
    ],
    responses:{
      A:'「員工模式」是很多人靈修生活的真相——做完該做的就交差。但「兒子的靈」呼叫的是「阿爸」，不是「老闆」。今天，你願不願意在禱告開頭省略「天父啊」，直接喊一聲「爸」？',
      B:'「有事才找」其實也是一種承認——你知道祂在。但兒子的關係是：沒事也可以打。今天，你願不願意找一個沒目的的時間——不求什麼、不解決什麼——就是想跟祂坐一下？',
      C:'「需要被抱才像孩子」是好事——至少你在脆弱的時候找對人。但如果只有脆弱才能來，恩典就被你做小了。今天，你願不願意在「沒有特別需要」的時候，也回家一次？',
      D:'「一直在試」是最誠實的開始。耶穌教門徒禱告就一句「我們在天上的父」——剩下都是練習。今天，你願不願意只跟神講一句話：「爸，我在這裡」，然後安靜一分鐘？'
    },
    reflectionTitle:'阿爸父',
    reflection:'保羅說：「神就差他兒子的靈進入你們的心，呼叫：『阿爸！父！』」——「阿爸」這個字背後是一個畫面：小孩跑到爸爸腿邊、抱住、喊爸爸。不是禮儀，是依附；不是請求，是回家。\n\n今天，閉上眼睛，試著喊一聲「爸」——那個你心裡覺得彆扭的感覺，就是你還沒完全進入兒子身份的證據。慢慢來，祂等你。',
    baseItem:{emoji:'🏠',name:'兒子的後嗣',desc:'「可見，從此以後，你不是奴僕，乃是兒子了；既是兒子，就靠着神為後嗣。」',slot:'body'},
    bonusItem:{emoji:'💛',name:'基督成形',desc:'「我小子啊，我為你們再受生產之苦，直等到基督成形在你們心裏。」',slot:'hat'}
  },

  // ── 加拉太書 5（5+6合併） ──
  {
    chapter:'GAL5', sceneEmoji:'🍇',
    readTime:4,
    guide:{
      intro:'加拉太書5章是整封信的轉折——前面保羅一直在拆「靠律法稱義」的假福音，這章他正面講：那真正的自由是什麼？他給了一個很多人會誤解的定義——基督釋放我們得自由，但這自由不是「想做什麼就做什麼」，而是「用愛心互相服事」。然後他畫出兩條路：放縱情慾的事（一長串很現實的清單）vs 順著聖靈而行（仁愛、喜樂、和平、忍耐、恩慈、良善、信實、溫柔、節制）。',
      outline:[
        {nodes:'1-12節', text:'真自由 vs 律法的軛——基督釋放了你，不要再回去戴枷鎖'},
        {nodes:'13-15節', text:'自由不是放縱——你蒙召得自由，只是要用愛心互相服事，不是相咬相吞'},
        {nodes:'16-26節', text:'順著聖靈而行——情慾與聖靈相爭，但聖靈所結的果子，沒有律法禁止 ✦'}
      ],
      focus:'今日情境題聚焦在 16、22-23 節——「順著聖靈而行」與「聖靈所結的果子」——真實生活裡，「順著聖靈」不是飄渺的感覺，是某一刻你選了忍耐而不是發火、選了恩慈而不是回嘴。'
    },
    verse:'「弟兄們，你們蒙召是要得自由，只是不可將你們的自由當作放縱情慾的機會，總要用愛心互相服事。」',
    verseRef:'—— 加拉太書 5:13',
    scene:'保羅在這章列了兩張清單。一張是「情慾的事」——仇恨、爭競、忌恨、惱怒、結黨、嫉妒這些，每一個都很日常，不是什麼驚天大罪，就是你我每天會冒出來的反應。另一張是「聖靈所結的果子」——仁愛、喜樂、和平、忍耐、恩慈、良善、信實、溫柔、節制。保羅說的「順著聖靈而行」，不是進入某種屬靈狀態，是在那個你快要回嘴、快要翻臉的瞬間，選了另一條路。',
    q:'回想最近一次你「差一點就發作」——快回嗆、快翻白眼、快爆氣——後來怎麼了？',
    choices:[
      {k:'A',text:'我忍下來了，但心裡其實一直在重播那一幕，沒有真的放下。'},
      {k:'B',text:'我沒忍住，發作了，事後有點後悔，但當下覺得「他活該」。'},
      {k:'C',text:'我表面平靜，但用很冷淡的方式回應——沒爆，但也談不上有愛。'},
      {k:'D',text:'老實說，「順著聖靈」對我太抽象了，我根本分不清那是聖靈還是我在壓抑自己。'}
    ],
    responses:{
      A:'「忍下來但一直重播」——這其實是很多人的真相，外面風平浪靜，裡面還在打仗。保羅說的果子裡有「忍耐」，但忍耐後面還有「平安」——光忍不夠，那口氣得有地方去。今天，你願不願意找個沒人的時候，把那句你沒說出口的話，原原本本講給神聽一次？講完，問祂：「這個我可以放下了嗎？」',
      B:'「他活該」這四個字很誠實——大部分發作的當下，我們都覺得自己有理。保羅沒有罵發脾氣的人是壞人，他只是把「惱怒、爭競」跟「溫柔、節制」並排放著，讓你自己看。今天不用逼自己道歉，但你願不願意誠實問一句：「就算他活該，這樣回應之後，我自己有比較好過嗎？」',
      C:'冷淡是最難被抓到的一種——它不犯規，但它也不結果子。保羅那張清單裡沒有「冷漠」，因為冷漠連爭都懶得爭了，它是悄悄關門。今天，你願不願意對那個你冷淡對待的人，做一件小到不像和好的事——一句正常的問候、一個不帶刺的回覆——先把那道門推開一條縫？',
      D:'你這個分不清，比那些以為自己很屬靈的人誠實太多了。其實連保羅都說「情慾和聖靈相爭」——裡面有兩股力量在拉，分不清是正常的，不是你信得不好。今天先不用分辨那麼多，只挑一件事：下一次你快發作時，先在心裡停三秒，跟神說一句「這個我不想自己處理」，然後再決定怎麼回應。一次就好。'
    },
    reflectionTitle:'快發作時',
    reflection:'保羅把「情慾的事」和「聖靈的果子」兩張清單並排放著——不是要你背起來，是要你照鏡子。仇恨、爭競、惱怒這些不是別人的罪，是我們每天在通訊軟體上、在飯桌上、在開車時冒出來的反應。而「順著聖靈而行」，往往就濃縮在那關鍵的幾秒鐘——你選了哪一條。\n\n回想最近一次你「差一點就發作」的場景，把它在腦中重播一次。如果可以回到那三秒，你會希望自己怎麼回應？把那個畫面帶到神面前，告訴祂：下一次遇到同樣的時刻，我想試試另一條路。',
    baseItem:{emoji:'🍇',name:'聖靈的果子',desc:'「聖靈所結的果子，就是仁愛、喜樂、和平、忍耐、恩慈、良善、信實、溫柔、節制。這樣的事沒有律法禁止。」',slot:'bg'},
    bonusItem:{emoji:'⛓️‍💥',name:'釋放的自由',desc:'「基督釋放了我們，叫我們得以自由。所以要站立得穩，不要再被奴僕的軛挾制。」',slot:'body'}
  },

  // ── 加拉太書 6（5+6合併取6） ──
  {
    chapter:'GAL6', sceneEmoji:'🌾',
    readTime:3,
    guide:{
      intro:'加拉太書最後一章——保羅給出非常實際的指導。彼此擔當重擔、各人察驗自己、種甚麼收甚麼、行善不可喪志。這是一封怒火滿天的信的結尾，但結尾異常溫柔——他用親手寫的字結束：「願恩惠常在你們的心裡」。',
      outline:[
        {nodes:'1-5節', text:'彼此擔當重擔——若有人被過犯所勝，你們屬靈的人就當用溫柔的心把他挽回過來'},
        {nodes:'6-10節', text:'種與收——人種的是甚麼，收的也是甚麼；行善，不可喪志；若不灰心，到了時候就要收成'},
        {nodes:'11-18節', text:'保羅親手寫的結語——但我斷不以別的誇口，只誇我們主耶穌基督的十字架；願恩常在你們心裏'}
      ],
      focus:'今日情境題聚焦在 9 節——「行善，不可喪志」——你最近有沒有想放棄什麼好的事？'
    },
    verse:'「我們行善，不可喪志；若不灰心，到了時候就要收成。」',
    verseRef:'—— 加拉太書 6:9',
    scene:'這節經文寫給已經做了一段時間、開始懷疑「值得嗎？」的人。保羅沒有用「加油」、「堅持」這種表面話——他用了一個農夫的比喻：你撒了種，就要等。等的時候看不到任何進展，但種子在地下動。「到了時候」——不是按你的時間表，是按神的時間表——你會收成。',
    q:'你最近有沒有想放棄一件「明明是好的、但看不到回報」的事？',
    choices:[
      {k:'A',text:'有——某段關係（家人／同事／某個朋友），我一直在付出，但對方好像沒在乎。'},
      {k:'B',text:'有——一個習慣（讀經／運動／早睡），做了一陣子覺得沒什麼差，想停了。'},
      {k:'C',text:'有——一個服事（小組／義工／教會的角色），我已經累到不知道為什麼還在做。'},
      {k:'D',text:'其實我的問題不是想放棄——是已經放棄太多次了，現在連「該不該繼續」都懶得想。'}
    ],
    responses:{
      A:'付出沒被看見的痛是真的。保羅說「到了時候就要收成」——這個「時候」可能不是你想像的樣子，可能不是對方變了，是你在這個過程裡變得更像基督。今天，你願不願意把這段付出當成「不是給對方，是給神」？',
      B:'好習慣的中後期最難熬——前期靠新鮮感、後期靠意志、中期是地獄。保羅的話不是「再撐一下」，是「種子在動，你看不到」。今天，你願不願意降低標準（不是停止），給自己一個「最低限度也算數」的版本？',
      C:'服事到累的時候，最容易忘記為什麼開始。「不可喪志」不是「不准累」——是「累的時候，記得你在收成的路上」。今天，你願不願意找一個信任的人，讓他幫你看一下——你現在這個累，是該休息，還是該停？兩個都是合理的選擇。',
      D:'「懶得想」其實是最深的累——已經累到沒力氣評估「該不該繼續」。保羅這節經文不是寫給有力氣的人，是寫給快放手的人。今天，你不需要決定任何事——只需要對神說一句：「我快沒力了，祢看著辦。」'
    },
    reflectionTitle:'到了時候',
    reflection:'保羅說：「我們行善，不可喪志；若不灰心，到了時候就要收成。」——「到了時候」這四個字最關鍵。不是「快了」，不是「明天」，是「到了時候」——按神的曆，不是你的曆。\n\n今天，把你那件「想放棄但又捨不得放棄」的事帶到神面前。不必逼自己決定繼續，只問祂：「現在是什麼時候？」',
    baseItem:{emoji:'🤝',name:'擔當的重擔',desc:'「你們各人的重擔要互相擔當，如此，就完全了基督的律法。」',slot:'hand'},
    bonusItem:{emoji:'🙏',name:'結尾的恩',desc:'「弟兄們，願我主耶穌基督的恩常在你們心裏。阿們！」',slot:'hat'}
  },

  // ── 以弗所書 1 ──
  {
    chapter:'EPH1', sceneEmoji:'🎁',
    readTime:4,
    guide:{
      intro:'以弗所書第一章——保羅一開口就停不下來。希臘原文 3 到 14 節是一個超長的句子，他像在數一份清單：揀選、預定、救贖、赦免、印記、得基業……全都不是「你做到才有」，而是「在基督裡，你早就有了」。後半段（15-23 節）他換成禱告：求神打開你心裡的眼睛，讓你真的看見自己擁有什麼。',
      outline:[
        {nodes:'1-2節', text:'問安——保羅寫信給在以弗所的聖徒，願恩惠平安歸與你們'},
        {nodes:'3-14節', text:'在基督裡的屬靈福氣大清單——揀選、預定、救贖、赦免、受聖靈為印記、得基業，一句接一句都是「在他裡面」 ✦'},
        {nodes:'15-19節', text:'保羅的禱告——求神照明你心中的眼睛，叫你知道蒙召的指望、基業的豐盛、能力的浩大'},
        {nodes:'20-23節', text:'這能力大到使基督從死裡復活、坐在神的右邊，作教會萬有之首'}
      ],
      focus:'今日情境題聚焦在 3-14節——這串「你早就擁有」的福氣清單，碰上一個很現實的問題：擁有這麼多，為什麼還是常常覺得空？'
    },
    verse:'「願頌讚歸與我們主耶穌基督的父神！他在基督裡曾賜給我們天上各樣屬靈的福氣。」',
    verseRef:'—— 以弗所書 1:3',
    scene:'保羅寫這封信的時候，人正關在監獄裡。照理說該抱怨的是他，但他開頭沒提自己一句苦，反而一連串地數：在基督裡，我們被揀選、被收養、被救贖、被赦免、蓋了聖靈的印記、領了將來的基業。這不是一張等你達標才發的清單——是一份你信主那天就已經到手、卻常常忘了自己有的禮物。',
    q:'說真的，當你聽到「你在基督裡已經擁有這麼多」，你心裡第一個反應是什麼？',
    choices:[
      {k:'A',text:'有點感動，但也有點心虛——道理我知道，可是日常生活裡我感覺不太到。'},
      {k:'B',text:'說實話，我常常覺得空。擁有再多屬靈名詞，也補不了那個空。'},
      {k:'C',text:'我比較在意「揀選」這兩個字——憑什麼是我？我配嗎？這念頭一直跑出來。'},
      {k:'D',text:'老實說我沒什麼感覺。這種「你已經擁有一切」的話，我聽過太多次，已經麻木了。'}
    ],
    responses:{
      A:'「知道」和「感覺到」中間，常常隔著一段很長的路——這不是你信得不夠，是這份禮物太大，需要時間一點一點認領。保羅後面那段禱告就是為你這種人寫的：「求神照明你心中的眼睛。」今天不必逼自己有感覺，只挑一樣（被赦免，或被揀選），對神說一句：「這個我先信，求祢讓我慢慢看見。」',
      B:'這個「空」很誠實，也很重要——它不是信心出問題，是它在提醒你：屬靈名詞如果只停在腦袋，是填不滿心的。保羅數的不是名詞，是一個關係：「在基督裡」。今天，與其再讀一遍清單，不如安靜下來問祂一句：「祢在這裡嗎？我想要的不是清單，是祢。」',
      C:'「我配嗎」這個問題，本身就證明你聽懂了恩典——因為揀選的重點剛好是「不憑你配不配」。經文說神是「按著自己意旨所喜悅的」揀選你，不是按你的表現。今天，當「憑什麼是我」又跑出來時，試著不要急著回答它，只回一句：「對，我不配，但祂選了。」這句話可以說很多次。',
      D:'麻木不是你的錯——一句話聽太多次而沒被真實對待，本來就會鈍掉。保羅不是要你再激動一次，他是在禱告求神「照明你心中的眼睛」，意思是：看不見，本來就需要被打開，不是你自己硬擠。今天你什麼都不用感覺，只需要說一句最誠實的話：「神，我麻木了，如果這些是真的，求祢讓我重新看見一次。」'
    },
    reflectionTitle:'已經擁有',
    reflection:'保羅在監獄裡，卻一口氣數出在基督裡擁有的一切：揀選、救贖、赦免、聖靈的印記、將來的基業。他沒有說「你要努力得到」，他說的是「你已經有了」——只是常常忘了，或從沒真的相信過。\n\n今天，從那份清單裡挑一樣你最不敢相信是真的（也許是「被赦免」，也許是「被揀選」）。把它寫下來，然後誠實告訴神：你信這個信到幾分？卡在哪裡？不必假裝全信，祂要的是真話。',
    baseItem:{emoji:'🩸',name:'救贖的恩典',desc:'「我們藉這愛子的血得蒙救贖，過犯得以赦免，乃是照他豐富的恩典。」',slot:'hand'},
    bonusItem:{emoji:'🕊️',name:'聖靈的印記',desc:'「你們既聽見真理的道，就是那叫你們得救的福音，也信了基督，既然信他，就受了所應許的聖靈為印記。」',slot:'hat'}
  },

  // ── 以弗所書 2 ──
  {
    chapter:'EPH2', sceneEmoji:'🧱',
    readTime:4,
    guide:{
      intro:'以弗所書第 2 章是整本聖經裡最濃縮的「翻轉」現場。前半段講個人——你本來是死的（死在過犯罪惡中），是神的恩典把你叫活過來，這份救恩「不是出於自己」，免得有人自誇。後半段話鋒一轉，講群體——猶太人和外邦人之間有一道又厚又久的牆，基督用自己的身體把它拆了，讓兩群本來互看不順眼的人，變成「同國」、變成「一家人」。一句話：恩典不只救你個人，還要把你跟那個你不想靠近的人，黏成一家。',
      outline:[
        {nodes:'1-3節', text:'你的出身——本來死在過犯罪惡中，隨從今世的風俗，本為可怒之子，和別人一樣，沒有例外'},
        {nodes:'4-10節', text:'神的介入——然而神既有豐富的憐憫，叫我們與基督一同活過來；你們得救是本乎恩，不是出於行為，免得有人自誇'},
        {nodes:'11-13節', text:'從前的距離——你們從前與基督無關，在以色列國民以外，沒有指望，沒有神；如今卻靠著他的血得親近了'},
        {nodes:'14-18節', text:'拆牆的工程——他使我們和睦，拆毀了中間隔斷的牆，使兩下歸為一體，與神和好 ✦'},
        {nodes:'19-22節', text:'新的身分——你們不再作外人和客旅，是與聖徒同國，是神家裡的人，同被建造成為神居住的所在'}
      ],
      focus:'今日情境題聚焦在 14-18節——基督「拆毀了中間隔斷的牆」。不是你心裡的牆，是你和另一個具體的人之間那道牆。'
    },
    verse:'「你們從前遠離神的人，如今卻在基督耶穌裡，靠著他的血，已經得親近了。」',
    verseRef:'—— 以弗所書 2:13',
    scene:'保羅在這一章畫了一道牆。不是比喻——當時猶太人和外邦人之間有真實的敵意，甚至聖殿裡有實體的隔斷，外邦人越線會被處死。保羅說，基督「拆毀了中間隔斷的牆」，把兩群恨彼此恨了幾百年的人，變成一家人。這節經文逼著我們問一個很私人的問題：那道牆，在你的生活裡，是誰？',
    q:'你現在的生活裡，有沒有一個人，是你和他之間有一道牆——不一定吵架，但就是過不去？',
    choices:[
      {k:'A',text:'有——是家裡的人。傷得太深、太久了，表面客氣，心裡那道牆沒拆過。'},
      {k:'B',text:'有——是教會或小組裡的某個人。我們都信耶穌，但我就是沒辦法跟他親近。'},
      {k:'C',text:'有——但與其說是某個人，不如說是「某一類人」。我心裡對他們有條線，過不去。'},
      {k:'D',text:'老實說，牆我看得到，但要我去拆？我做不到，也還不想。先放著吧。'}
    ],
    responses:{
      A:'家人之間的牆最痛，因為本來該是最近的。保羅沒有說「你去把牆拆了」——他說的是「他（基督）拆毀了」。拆牆的不是你，是祂；你的功課只是不再親手往上加磚。今天，先不急著修復關係，只做一件小事：對神說出那個人的名字，一個字都不用多。',
      B:'信同一位主，卻親近不起來，這種尷尬很多人有，只是沒人講。保羅說基督把「兩下歸為一體」——不是叫你們變熟，是叫你們同屬一個身體，就算還不喜歡彼此。今天，下次再見到那個人，試試看在心裡對自己說一句：「我們是同一家的。」不用笑得很真，先承認這件事就好。',
      C:'對「一類人」有條線，比對單一個人更難察覺，因為它躲在「我只是不喜歡那種人」後面。保羅當年拆的，正是「猶太人 vs 外邦人」這種整群對整群的牆。今天，給那條線一個具體的臉——想一個屬於「那類人」的真實名字，光是讓他從「一類」變回「一個人」，牆就鬆了一塊。',
      D:'謝謝你沒有假裝。「我做不到，也還不想」是這一章最誠實的回應——保羅自己以前也是親手砌牆的人，是基督先動的工，不是他先願意的。所以你「還不想」沒有把你關在門外。今天什麼都不用做，只要把這句話原封不動帶到神面前：「那道牆我知道，但我現在拆不動，也還不想，祢看著辦。」'
    },
    reflectionTitle:'那道牆',
    reflection:'保羅說，基督「拆毀了中間隔斷的牆」，把兩群恨了彼此幾百年的人變成一家。他強調拆牆的是基督，不是靠人努力修復關係——這對「不想原諒、也修復不來」的人，其實是鬆綁，不是壓力。\n\n今天，想那一個人，或那一類人——你和他之間的牆。先不問「我該怎麼拆」，只問神一個問題：「這道牆，祢想從哪一塊磚開始？」然後安靜聽，不急著有答案。',
    baseItem:{emoji:'🎁',name:'本乎恩的禮',desc:'「你們得救是本乎恩，也因著信；這並不是出於自己，乃是神所賜的；」',slot:'hat'},
    bonusItem:{emoji:'🏠',name:'神家的門牌',desc:'「這樣，你們不再作外人和客旅，是與聖徒同國，是神家裡的人了；」',slot:'bg'}
  },
  {
    chapter:'EPH3', sceneEmoji:'🙏',
    readTime:4,
    guide:{
      intro:'以弗所書第 3 章很特別——保羅在 v.1 開頭說「因此，我為你們屈膝禱告」，但話講到一半被自己岔題，跑去解釋一個藏了很多世代的奧秘：原來外邦人也能跟猶太人一樣，靠著耶穌成為神的家人。講完這 12 節，他才在 v.14 回到原本要做的禱告：求神「叫你們心裡的力量剛強起來」，讓你們真的體會到基督的愛有多長闊高深。最後他用一句很大的話收尾——神能照著運行在你心裡的大力，成就超過你所求所想的。',
      outline:[
        {nodes:'1-6節', text:'奧秘揭曉——外邦人也在福音裡同為後嗣、同為一體、同蒙應許，這是藏了好多世代才公開的事'},
        {nodes:'7-13節', text:'保羅的身分——他本來是聖徒裡最小的，卻被派去把「基督那測不透的豐富」傳給外邦人'},
        {nodes:'14-19節', text:'保羅的禱告——求神叫你心裡的力量剛強起來，讓你能體會基督的愛是何等長闊高深 ✦'},
        {nodes:'20-21節', text:'結尾頌讚——神能照著運行在我們心裡的大力，成就超過我們所求所想的'}
      ],
      focus:'今日情境題聚焦在 14-20節——保羅的禱告不是「願神保守你」這種客套話，他求的是一件很具體又很挑戰的事：你真的相信祂在你心裡有大能嗎？'
    },
    verse:'「神能照著運行在我們心裡的大力充充足足地成就一切，超過我們所求所想的。」',
    verseRef:'—— 以弗所書 3:20',
    scene:'保羅在監獄裡，本來要為以弗所信徒禱告，結果一講就停不下來。他先把「外邦人也能成為神家裡的人」這件事講完，才回到禱告——而且這個禱告很大膽：他不是求神讓你少受點苦，他求的是「叫你心裡的力量剛強起來」、「使基督住在你心裡」、「叫你能體會基督的愛何等長闊高深」。最後他說了一句幾乎像在打賭的話：神能在你心裡成就的，遠遠超過你敢求、敢想的。',
    q:'說真的，當你聽到「神能成就超過你所求所想」這句話，你心裡第一個反應是什麼？',
    choices:[
      {k:'A',text:'有點感動，但說實話，我已經很久沒求過什麼大的事了——好像不敢期待，怕失望。'},
      {k:'B',text:'我有在求，但每次求完就懷疑：祂真的在聽嗎？「超過所求所想」聽起來離我好遠。'},
      {k:'C',text:'這句話我聽過太多次，已經變成口號了——道理我懂，但日常生活裡我感覺不到那個「大力」。'},
      {k:'D',text:'老實說，我現在卡在一件具體的事，已經求很久了，看不到答案。這句經文對我有點刺。'}
    ],
    responses:{
      A:'「不敢期待」常常不是信心問題，是過去失望累積出來的自我保護——你不是不信祂能，是怕再被自己的期待傷一次。保羅這句經文沒有要你立刻變勇敢，他用的詞是「運行在我們心裡的大力」——重點是祂在裡面動工，不是你先把期待調高。今天，與其勉強自己「敢求大事」，不如做一件小事：對神說一句「我不敢期待了，但這件事我先告訴祢」，然後把那件事的名字說出來。',
      B:'「我有在求，但懷疑祂有沒有在聽」——這種糾結很多在禱告路上走久的人都有，你不是信心差，是你還在認真。保羅這節經文有個容易漏掉的細節：神成就的方式是「照著運行在我們心裡的大力」——不一定是外面馬上變、而是裡面先動。今天先不急著要答案，試著問祂一句：「祢在我心裡動的是什麼？是不是有什麼我還沒看見？」',
      C:'「道理懂、感覺不到」是這個世代最普遍的靈性疲勞，不是你信得淺，是話聽太多、心鈍掉了。保羅的禱告反而是給你這種人寫的——他求的不是「你振作起來」，他求「神叫你心裡的力量剛強起來」，主詞是神，不是你。今天什麼都不用感覺，只需要說一句最誠實的話：「神，這句話我已經麻木了，如果祢真的在裡面動，求祢讓我重新感覺到一次。」',
      D:'那一節經文對你「有點刺」——這個感覺很重要，不要急著壓下去。當你正在求一件具體的事、又看不到答案時，「超過所求所想」聽起來像在嘲諷，這是真的。但保羅寫這節時人正關在監獄裡——他求的不是被放出來，他求的是「在裡面被剛強」。今天，把那件求很久的事，原封不動帶到神面前，加一句：「答案我還沒看到，但求祢先在我裡面成就一件——讓我撐得住等。」'
    },
    reflectionTitle:'裡面的大力',
    reflection:'保羅在監獄裡為以弗所信徒禱告，他沒有求神改變他們外面的處境，他求的是「叫你們心裡的力量剛強起來」、「使基督住在你們心裡」。然後他用一句很大的話收尾——神能照著運行在我們心裡的大力，成就超過我們所求所想的。重點是「運行在我們心裡」——祂動工的位置，先在裡面。\n\n今天，想一件你最近在求、卻看不到動靜的事。先不問「為什麼還沒成就」，改問一句：「神，這段等的日子，祢在我裡面動的是什麼？」然後安靜下來聽，不急著有答案。',
    baseItem:{emoji:'🙏',name:'坦然的禱告',desc:'「我們因信耶穌，就在他裡面放膽無懼，篤信不疑地來到神面前。」',slot:'hand'},
    bonusItem:{emoji:'🌱',name:'有根有基的愛',desc:'「使基督因你們的信，住在你們心裡，叫你們的愛心有根有基，」',slot:'body'}
  },
  {
    chapter:'EPH4', sceneEmoji:'🌅',
    readTime:5,
    guide:{
      intro:'以弗所書第 4 章是整封信的轉折點。前半段（1-16 節）保羅講教會的「合一」——但他講的合一不是「大家變一樣」，是「有人作使徒、有人作先知、有人作牧師教師」，各盡其職卻同連於元首基督。後半段（17-32 節）話鋒一轉，從天上拉回地上的日常：脫去舊人、穿上新人。怎麼脫？保羅列得很具體——不撒謊、不含怒到日落、不偷竊、污穢的言語不出口、彼此饒恕。一句話：合一不是空話，是從「今晚這口氣要不要吞下去」開始的。',
      outline:[
        {nodes:'1-6節', text:'合一的根基——一主、一信、一洗、一神，凡事謙虛溫柔忍耐，用愛心互相寬容'},
        {nodes:'7-16節', text:'恩賜的多樣——他賜下使徒、先知、傳福音的、牧師和教師，各盡其職，連於元首基督'},
        {nodes:'17-24節', text:'舊人與新人——脫去從前因私慾漸漸變壞的舊人，穿上照神形像造的新人'},
        {nodes:'25-32節', text:'新人的日常——棄絕謊言、生氣卻不要犯罪、不可含怒到日落、污穢的言語一句不可出口、以恩慈相待彼此饒恕 ✦'}
      ],
      focus:'今日情境題聚焦在 26-27節——「不可含怒到日落」。不是叫你不准生氣，是不要把那口氣帶過夜，給魔鬼留地步。'
    },
    verse:'「生氣卻不要犯罪；不可含怒到日落，」',
    verseRef:'—— 以弗所書 4:26',
    scene:'保羅沒有說「基督徒不可以生氣」——他承認生氣是真的、會發生。但他加了一句很狠的提醒：不要含怒到日落。意思是，今天的氣，不要帶到明天。氣本身不是罪，可是當你把它捂著、餵著、過夜留著，它就會慢慢變成另一個東西，給魔鬼留下做工的縫隙。今晚熄燈前，你心裡有沒有一口還沒消的氣？',
    q:'你最近是不是有一口氣，已經帶過好幾個晚上了？想到那個人或那件事，胸口還會悶一下？',
    choices:[
      {k:'A',text:'有——而且不只一個晚上，是好幾個禮拜、甚至好幾個月了。我也知道該放下，但就是放不下。'},
      {k:'B',text:'有，但我覺得我有理由生氣。對方真的做錯了，憑什麼我先消氣？'},
      {k:'C',text:'有，但我表面上裝沒事。我自己以為過去了，可是聽到那個名字心還是會抽一下。'},
      {k:'D',text:'老實說我做不到「日落前消氣」。今天能不爆出來已經很努力了，要我當天放下？不可能。'}
    ],
    responses:{
      A:'帶過幾個月的那口氣，已經不是「氣」了，是住進你心裡的房客——保羅說「不可給魔鬼留地步」就是這個意思，那塊地原本不是給它的。今天先不急著「放下」（那是個太大的詞），只做一件小事：把那個人的名字、或那件事的關鍵字，誠實寫一行帶到神面前，告訴祂：「祢知道我為什麼還在氣，我先不假裝沒事。」承認它住在你裡面，是它搬走的第一步。',
      B:'「我有理由」很可能是真的——保羅也沒否認你的氣有來源，他只說「不要犯罪」、「不要含怒到日落」。理由成立，不代表代價要你一個人扛過夜。今晚試一句話：「神，我的理由我留著，但這口氣我先寄放在祢這裡，明早再說。」不是放棄立場，是不讓那口氣替你決定怎麼睡覺、怎麼開明天的會。',
      C:'「裝沒事」是最累的一種累——因為要同時應付那口氣、和「不能承認自己還有氣」這兩件事。心會抽一下，就是身體比腦袋先誠實。今天，找一個只有自己的時間（散步、洗澡、開車都行），對自己說出來：「我其實還在意。」光是這句話被你自己聽見，就鬆開一塊。',
      D:'你說得很真——保羅這節經文常被讀成標準，但他的原意更像是「警報」：氣本身不是罪，過夜才有危險。如果你今天能不爆出來，那已經是一場勝仗，神看見了。今晚熄燈前，不要逼自己消氣，只做一件事——對神說一句：「這口氣我搞不定，今晚祢替我看著它，別讓它在我睡著的時候做工。」交出去，比解決它更重要。'
    },
    reflectionTitle:'過夜的氣',
    reflection:'保羅在以弗所書 4 章說「生氣卻不要犯罪；不可含怒到日落」——他不是叫人不准生氣，是說氣不要過夜。一過夜，它就不只是情緒了，會變成牆、變成偏見、變成「我跟那個人之間從此不一樣」的那道縫。所以他接著說「不可給魔鬼留地步」——那道縫，就是地步。\n\n今晚熄燈前，安靜一下：心裡那口還沒消的氣，是給了誰？把那個名字、或那件事，悄悄帶到神面前——不必馬上原諒，不必裝大方，只告訴祂：「這口氣我先交給祢，今晚別讓它替我做任何決定。」',
    baseItem:{emoji:'🤲',name:'恩慈相待的手',desc:'「並要以恩慈相待，存憐憫的心，彼此饒恕，正如神在基督裡饒恕了你們一樣。」',slot:'hand'},
    bonusItem:{emoji:'🕊️',name:'寬容的外袍',desc:'「凡事謙虛、溫柔、忍耐，用愛心互相寬容，」',slot:'body'}
  },
  {
    chapter:'EPH5', sceneEmoji:'⏳',
    readTime:4,
    guide:{
      intro:'以弗所書第 5 章，保羅從「該效法神、憑愛心行事」開頭，一路往下講「光明的子女」要怎麼活。中段（15-17 節）他丟出一個很現實的提醒：你們要謹慎行事，當像智慧人，要愛惜光陰——因為現今的世代邪惡。「愛惜光陰」原文有「把握時機、買回時間」的味道，不是叫你不准休息，而是問你：那些被偷走的時間，你想不想把它買回來？',
      outline:[
        {nodes:'1-2節', text:'總綱——你們該效法神，憑愛心行事，正如基督為我們捨了自己'},
        {nodes:'3-7節', text:'光明子女的反面——淫亂、貪婪、戲笑的話都不相宜；不要與悖逆之子同夥'},
        {nodes:'8-14節', text:'從暗昧到光明——你們從前是暗昧的，如今在主裡面是光明的，光明所結的果子就是良善、公義、誠實'},
        {nodes:'15-17節', text:'愛惜光陰——你們要謹慎行事，要愛惜光陰，要明白主的旨意如何 ✦'},
        {nodes:'18-21節', text:'被聖靈充滿——用詩章靈歌彼此對說，凡事奉主名感謝父神，存敬畏基督的心彼此順服'},
        {nodes:'22-33節', text:'家庭關係——夫妻之間如同基督與教會（今日略過，留給家庭主題日）'}
      ],
      focus:'今日情境題聚焦在 15-17節——「要愛惜光陰」碰上一個你心裡其實很清楚、但一直拖著沒處理的問題：你的時間，到底被誰偷走了？'
    },
    verse:'「要愛惜光陰，因為現今的世代邪惡。」',
    verseRef:'—— 以弗所書 5:16',
    scene:'保羅這段話寫得很直接：你們要謹慎行事，不要像愚昧人，當像智慧人，要愛惜光陰。「愛惜光陰」的原文有「贖回、買回時間」的意思——好像時間被人偷走了，你要把它買回來。保羅沒有說「快點做更多事」，他說的是「明白主的旨意如何」。重點不是塞滿行程，是問自己：神今天要的，跟我今天在做的，是同一件事嗎？',
    q:'說真的，過去這一週，你的時間最常被什麼偷走？',
    choices:[
      {k:'A',text:'手機。一滑就一兩個小時，回神才發現晚上又沒做想做的事。'},
      {k:'B',text:'工作或學業。表面是「該做的」，但塞太滿，連靜下來的空間都沒有。'},
      {k:'C',text:'人際應酬。不太想去卻不好意思拒絕，回家又累又空虛。'},
      {k:'D',text:'老實說我沒被偷——是我自己「不想做該做的事」，賴著、拖著、躺著。'}
    ],
    responses:{
      A:'手機是這個時代最公平的小偷——它不挑人，連自律的人也擋不太住。保羅說「愛惜光陰」原文是「贖回」的意思，意思是：時間已經被偷走了，沒關係，問題是你想不想買回來。今天不要逼自己戒，只挑一個時段（例如睡前 30 分鐘），對自己說一句：「這段時間我想要回來。」做不到也沒關係，光是「想要回來」這個念頭，就是起點。',
      B:'「該做的事」最會偷時間，因為它有理直氣壯的外衣。保羅問的不是「你做得夠不夠多」，是「你明不明白主的旨意」——這兩個問題的答案可能差很遠。今天，挑一件你正在做、但其實沒人逼你做的事，誠實問一句：「這真的是神要的，還是我自己給自己加的？」答案不一定要馬上動手改，光是看見就夠了。',
      C:'「不好意思拒絕」這四個字，藏了很多人的疲憊。保羅說要「明白主的旨意」——不是叫你變得冷漠，是邀請你分清楚：哪些應酬是愛的延伸，哪些是你怕讓人失望。今天，想一個下週的邀約，先不急著回覆，給自己一晚的時間問神：「這個我去，是為了愛，還是為了不被討厭？」答案出來再回。',
      D:'謝謝你說實話——這個答案比前三個都需要勇氣。「躺著拖著」常常不是懶，是心裡有什麼還沒過去（累、失望、提不起勁）。保羅說「不要作糊塗人，要明白主的旨意」，但他沒說「要立刻振作」。今天什麼都不用做，只把這句話帶到神面前：「我知道時間在流，但我現在動不了，祢來看我。」這就是一步了。'
    },
    reflectionTitle:'贖回時間',
    reflection:'保羅說「要愛惜光陰」——原文的意思是「贖回、買回時間」。他預設你的時間已經被偷走了，沒有人時間是滿格的。重點不是責備你「為什麼浪費」，是邀請你問：「我想不想把它買回來？」\n\n今天，想一段你最常流失的時間（睡前？通勤？週末某個下午？）。先不急著定計畫，只問神一句：「這段時間，祢想跟我一起做什麼？」聽聽看，答案可能很小——可能只是「陪我安靜五分鐘」。',
    baseItem:{emoji:'💡',name:'光明的衣',desc:'「從前你們是暗昧的，但如今在主裡面是光明的，行事為人就當像光明的子女。」',slot:'body'},
    bonusItem:{emoji:'🎵',name:'感謝的詩歌',desc:'「凡事要奉我們主耶穌基督的名常常感謝父神。」',slot:'hat'}
  },
  {
    chapter:'EPH6', sceneEmoji:'🛡️',
    readTime:5,
    guide:{
      intro:'以弗所書到了第 6 章——保羅整本書到這裡收網。前半段他繼續講家裡和職場上的關係：兒女與父母（1-4 節）、僕人與主人（5-9 節）。然後他話鋒一轉，把整本書最有名的一段話放在最後：「要穿戴神所賜的全副軍裝」（10-20 節）。注意保羅沒有叫你去打仗、去攻擊誰；他用了一個很安靜的動詞——「站立得穩」。屬靈爭戰不是戲劇化的妖魔鬼怪，是日常的撐住、警醒、禱告。最後他用一封短短的問安收尾（21-24 節）。',
      outline:[
        {nodes:'1-4節', text:'家裡的次序——兒女在主裡聽從父母，父親不要惹兒女的氣，要照著主的教訓和警戒養育他們'},
        {nodes:'5-9節', text:'職場的次序——僕人甘心事奉好像服事主，主人也要記得「他們和你們同有一位主在天上」'},
        {nodes:'10-13節', text:'剛強壯膽——你們要靠著主，倚賴他的大能大力作剛強的人；要拿起神所賜的全副軍裝，好在磨難的日子還能站立得住 ✦'},
        {nodes:'14-17節', text:'軍裝六件——真理的腰帶、公義的護心鏡、平安福音的鞋、信德的盾牌、救恩的頭盔、聖靈的寶劍'},
        {nodes:'18-20節', text:'壓軸是禱告——靠著聖靈，隨時多方禱告祈求；並要在此警醒不倦，為眾聖徒祈求，也為我祈求'},
        {nodes:'21-24節', text:'結語問安——推基古會把保羅的景況告訴你們；願平安、仁愛、信心、恩惠歸與弟兄們'}
      ],
      focus:'今日情境題聚焦在 10-13節——保羅說「要站立得住」。注意他用的動詞不是衝鋒、不是攻擊，是「站住」。這句話對「現在快撐不住」的你，是一個很重要的提醒。'
    },
    verse:'「所以，要拿起神所賜的全副軍裝，好在磨難的日子抵擋仇敵，並且成就了一切，還能站立得住。」',
    verseRef:'—— 以弗所書 6:13',
    scene:'保羅在這段沒有給你一份「打怪攻略」。他用的關鍵動詞，從頭到尾都是「站」——「能抵擋」「站立得住」「站穩了」。他知道你面對的不是看得見的對手，而是那種讓人慢慢洩氣、慢慢妥協、慢慢失去站立力氣的東西。所以軍裝不是用來衝鋒的，是用來「在磨難的日子，還能站著」的。今天的問題很簡單：你現在最需要哪一件，讓你今天可以不倒下？',
    q:'這陣子的你，最需要哪一件「軍裝」，才能在當下的處境裡站著？',
    choices:[
      {k:'A',text:'真理的腰帶——我最近有點被謊言纏住（包括自己騙自己的那種），需要一句真話把自己束起來。'},
      {k:'B',text:'平安福音的鞋——我不是要衝去哪，我只是需要走出門、走完今天，腳底下踩得穩一點。'},
      {k:'C',text:'信德的盾牌——那些火箭一直射過來：質疑、焦慮、自我懷疑，我需要擋住，不然會被點燃。'},
      {k:'D',text:'老實說我連穿軍裝的力氣都沒有了。叫我「剛強壯膽」？我現在只想躺平。'}
    ],
    responses:{
      A:'你願意承認「被謊言纏住」，本身已經是真理在動工——很多人連這層都看不到。保羅說「用真理當作帶子束腰」，腰帶是內衣，不外顯，但少了它整套都鬆掉。今天不必處理一大堆謊言，挑一句最常騙自己的話（譬如「我不夠好」「沒人在乎」），對神說：「這句話我聽太多次了，今天我想換一句真的。」然後安靜等祂給你那一句。',
      B:'保羅用的不是「跑步鞋」，是「預備走路的鞋」——他知道你不是要衝刺，是要走得完。「平安的福音」當鞋的意思是：你今天踩出去的每一步，底下都有一個事實在撐你——「神已經和你和好了」。今天出門前，低頭看一眼你的腳，對自己說一句：「我今天只要走完，不必走得漂亮。」',
      C:'那些「火箭」最狠的地方，是它們聽起來都很像你自己的聲音——所以你以為要跟自己吵架。保羅說盾牌叫「信德」，不是叫你變強，是叫你「擋」，把那些不屬於你的話擋在身分之外。今天當下一支火箭飛過來時，先不要急著反駁它，只說一句：「這不是神對我說的話。」這句話就是盾牌。',
      D:'謝謝你沒有假裝穿得起來。保羅說「要靠著主，倚賴他的大能大力作剛強的人」——重點不在「作剛強的人」，重點在「倚賴他的」。「剛強」不是你擠出來的，是被祂撐起來的。所以你「躺平」不是失敗，是承認自己沒力——這正是這節經文的起點。今天什麼都不必穿，只說一句：「我沒力了，祢撐我。」這就是穿軍裝的第一步。'
    },
    reflectionTitle:'站著就好',
    reflection:'保羅整段講「全副軍裝」，但他沒有叫你去打仗——他的動詞一直是「站立得住」「站穩了」。屬靈爭戰不是戲劇化的妖魔鬼怪，是日常的、安靜的「在磨難的日子，還能站著」。對很多人來說，今天能不倒下，就已經是勝利。\n\n今天，想一下你「最需要哪一件軍裝」——真理、平安、信德、救恩、神的道，或就只是「站著」的力氣。把它寫下來，然後告訴神：你現在站著的力氣有幾分？卡在哪裡？不必裝剛強，祂要的是真話。',
    baseItem:{emoji:'💪',name:'剛強的源頭',desc:'「我還有末了的話：你們要靠著主，倚賴他的大能大力作剛強的人。」',slot:'body'},
    bonusItem:{emoji:'🙏',name:'警醒的禱告',desc:'「靠著聖靈，隨時多方禱告祈求；並要在此警醒不倦，為眾聖徒祈求，」',slot:'hand'}
  },
  // ── 腓立比書 1 ──
  {
    chapter:'PHP1', sceneEmoji:'⛓️',
    readTime:4,
    guide:{
      intro:'腓立比書第一章——保羅人在羅馬的監獄裡，捆鎖在身（v.7、v.13、v.17 都提到），照理該是抱怨、求援、撐不下去的場景，但他寫出來的整章，從頭到尾飄著一種怪怪的喜樂。他說「我每逢想念你們，就感謝我的神」（v.3），他說「我為你們大家祈求的時候，常是歡歡喜喜的」（v.4），他甚至說「無論是生是死，總叫基督在我身上照常顯大」（v.20）。這不是粉飾太平的正能量，是把「我被關著」這件事誠實放在桌上，然後仍然說「我喜樂」。',
      outline:[
        {nodes:'1-2節', text:'問安——保羅與提摩太寫信給腓立比的眾聖徒，願恩惠平安歸與你們'},
        {nodes:'3-11節', text:'感謝與禱告——每逢想念你們就感謝神，深信那在你們心裡動了善工的，必成全這工'},
        {nodes:'12-18節', text:'捆鎖叫福音興旺——我所遭遇的事更是叫福音興旺，連御營全軍都知道我是為基督受捆鎖'},
        {nodes:'19-26節', text:'活著就是基督——無論是生是死，總叫基督在我身上照常顯大；因我活著就是基督，我死了就有益處 ✦'},
        {nodes:'27-30節', text:'勸勉——你們行事為人要與基督的福音相稱；你們蒙恩，不但得以信服基督，並要為他受苦'}
      ],
      focus:'今日情境題聚焦在 19-26節——保羅在監獄裡說「我活著就是基督」。這句話不是英雄宣言，是一個被困住的人，仍然找到活下去的方向。'
    },
    verse:'「因我活著就是基督，我死了就有益處。」',
    verseRef:'—— 腓立比書 1:21',
    scene:'保羅寫這封信的時候，正被羅馬政府關在牢裡，前途未卜——可能被釋放，也可能被處死。一般人在這種處境會做兩件事：抱怨、或求被救出去。保羅兩件都沒做。他寫的是：「無論是生是死，總叫基督在我身上照常顯大。」然後接一句更重的話——「因我活著就是基督，我死了就有益處。」他不是不在乎自己會怎樣，他是把「自己會怎樣」這件事，鬆手交給神，然後在等待的時間裡，繼續活著。',
    q:'最近有沒有一個處境，你卡在裡面、覺得撐不下去，但又走不開——你會怎麼跟自己說「再撐一下」？',
    choices:[
      {k:'A',text:'我會告訴自己這是神給的功課，學會了就會過去。但說實話，講久了我自己也半信半疑。'},
      {k:'B',text:'我不太跟自己對話，就是硬撐——上班、做家事、回訊息，把每天填滿，不讓自己想太多。'},
      {k:'C',text:'我會試著找意義感——「至少還能陪家人」「至少還有工作」——但有時候連這個都找不到。'},
      {k:'D',text:'老實說我撐不住，常常想「乾脆放掉算了」。「活著就是基督」這句話，現在的我說不出口。'}
    ],
    responses:{
      A:'「講久了自己也半信半疑」——這句話比任何屬靈格言都誠實。保羅不是用一句口號撐過監獄的，他是在每一天的捆鎖裡，一點一點重新發現「基督還在這裡」。你不必每次都全信，半信半疑的時候，可以對神說：「我今天先信一半，剩下那半，請祢自己證明。」',
      B:'把日子填滿是一種生存策略——不是逃避，是先讓自己活下來。但保羅在監獄裡沒辦法填滿，他只能面對。今天不必逼自己停下來面對全部，只挑一個十分鐘的空檔（睡前、坐車時），不滑手機，問自己一句：「我現在真的還好嗎？」答案不必馬上有，問了就好。',
      C:'找得到意義感的時候很珍貴，找不到的時候不是你失敗了，是處境真的太重。保羅在監獄裡找到的意義感不是「至少還有什麼」，是「基督還在這裡」——當所有「至少」都消失，祂仍在。今天，當你又找不到意義感時，試試看不去找，只說一句：「神，今天我只能撐到這裡，剩下祢看著辦。」',
      D:'「乾脆放掉算了」這句話如果你有人可以說、有地方可以說，就先說出來——對神說、對信得過的人說、對自己說都可以。保羅寫這章時也不是滿格的，他寫過「情願離世」（v.23），就是「我也想放掉」的意思。但他最後沒放，是因為他發現「仍住在肉身對你們更是要緊」（v.24）——還有人需要他。今天不必逼自己活得有力，只問一句：「我活著，對誰是要緊的？」一個名字也好。'
    },
    reflectionTitle:'仍然活著',
    reflection:'保羅在監獄裡寫下「我活著就是基督，我死了就有益處」——這句話聽起來像勝利宣言，但它真實的脈絡是一個前途未卜的囚徒，每天醒來都要重新決定「我今天為什麼還在這裡」。他沒有粉飾自己的處境，他誠實地說「情願離世」（v.23）；但他也誠實地說「仍住在肉身對你們更是要緊」（v.24）。喜樂不是因為他不痛苦，而是因為他在痛苦裡找到了一個不會消失的對象——基督。\n\n今天，想一個你現在卡著的處境——不必是大事，可能就是一段疲憊、一個關係、一份說不出口的失望。誠實寫下：你現在「為什麼還在這裡」？不必有漂亮的答案，半句話也可以。神看得懂半句話。',
    baseItem:{emoji:'🌱',name:'動了善工的應許',desc:'「我深信那在你們心裡動了善工的，必成全這工，直到耶穌基督的日子。」',slot:'hat'},
    bonusItem:{emoji:'⛓️',name:'蒙恩的捆鎖',desc:'「因為你們蒙恩，不但得以信服基督，並要為他受苦。」',slot:'body'}
  },
  // ── 腓立比書 2 ──
  {
    chapter:'PHP2', sceneEmoji:'🤝',
    readTime:6,
    guide:{
      intro:'腓立比 2 章是整本聖經最重要的基督論段落之一。保羅先勸腓立比信徒「凡事不可結黨，不可貪圖虛浮的榮耀」（v.3），叫他們「看別人比自己強」、「也要顧別人的事」（v.4）——然後筆鋒一轉，給出宇宙級的範本：基督本來與神同等，卻取了奴僕的形像，降卑、順服、死，且死在十字架上（v.6-8）。這個「向下」的方向，就是要信徒跟著走的方向。注意：「虛己」不是「貶低自我」，是「主動放下尊榮去服事」；保羅沒有叫你看輕自己，他是叫你把眼光也分一些給別人。',
      outline:[
        {nodes:'1-2節', text:'若在基督裡還有勸勉、安慰、交通、慈悲憐憫，就要意念相同、愛心相同，使保羅的喜樂可以滿足'},
        {nodes:'3-4節', text:'凡事不可結黨、不可貪圖虛浮的榮耀，存心謙卑看別人比自己強；不要單顧自己的事，也要顧別人的事 ✦'},
        {nodes:'5-8節', text:'基督的虛己——本有神的形像，卻取了奴僕的形像、成為人的樣式，自己卑微、存心順服，以至於死在十字架上'},
        {nodes:'9-11節', text:'所以神將他升為至高，賜給他超乎萬名之上的名，叫一切在天上、地上、地底下的，無不屈膝、無不口稱耶穌基督為主'},
        {nodes:'12-16節', text:'恐懼戰兢作成得救的工夫——因為是神在你們心裡運行；凡所行的不要發怨言、起爭論，好像明光照耀'},
        {nodes:'17-30節', text:'保羅、提摩太、以巴弗提——三個「顧別人的事」的真實範本，與 v.4 的勸勉互相對照'}
      ],
      focus:'今日情境題聚焦在 3-4 節——「各人看別人比自己強」「也要顧別人的事」。這不是叫你看輕自己，是叫你把眼光也分一些給別人。重點在那個「也」字。'
    },
    verse:'「凡事不可結黨，不可貪圖虛浮的榮耀；只要存心謙卑，各人看別人比自己強。」',
    verseRef:'—— 腓立比書 2:3',
    scene:'保羅在監獄裡寫這封信，但他不是叫腓立比信徒可憐他，他擔心的是他們之間「結黨」「貪圖虛浮的榮耀」——教會內看不見的爭功、比較、互相不爽。他開的藥方不是「不要在意自己」，是「也要顧別人的事」（v.4）。注意那個「也」字——保羅沒有叫你只顧別人、不顧自己，他是叫你把眼光也分一些出去。最近這幾天，有沒有一個人需要你關注一下，但你只想到自己？',
    q:'最近這陣子，有沒有一個人其實需要你關注一下，但你大部分時間只想到自己？',
    choices:[
      {k:'A',text:'有，腦海裡馬上跳出一個人的臉——我知道我該關心他，但我一直找理由拖。'},
      {k:'B',text:'其實我已經在顧別人了，顧到累——現在反而是「我需要有人顧我一下」。'},
      {k:'C',text:'我最近自己的事都自顧不暇，連抬頭看別人的力氣都沒有。'},
      {k:'D',text:'老實說我也不太想看別人比自己強，那是我心裡卡很久的點。'}
    ],
    responses:{
      A:'你能說出「那個人的臉」就跳出來，已經比大部分人誠實了——保羅說「各人不要單顧自己的事」，重點在「不要單顧」，不是「不准顧自己」。聖靈會把人放在心裡，是邀請不是控訴。今天不必修補整段關係，只做一件最小的事：傳一句訊息，或撥一通電話，問他一句「最近怎麼樣？」——三秒鐘的動作，比一個禮拜的內疚有用。',
      B:'你說的是真的——「看別人比自己強」這節經文，從來不是寫給已經透支的人的，是寫給「結黨、貪圖虛浮的榮耀」的人的（v.3 上半）。你顧別人顧到累，本身已經走在這條路上很遠了。今天不用再多顧誰，反過來——對神說一句：「祢看見我累了，我也需要被顧。」你不是退步，你是在學保羅 v.4 那個「也」字的另一半：「也要顧自己」，因為你也是別人要顧的「別人」。',
      C:'自顧不暇不是失敗，是真實。基督的虛己（v.7）是「主動放下尊榮去服事」，不是「把自己壓到底」——所以你現在沒力氣看別人，不要再多加一條「我應該」上去。今天只做一件事：把你「自顧不暇」的那件事，老實對神講一遍。等你心裡有一點點空間了，再抬頭看別人不遲。對自己說一句：「我先把今天過完，再說。」',
      D:'謝謝你沒有假裝。「看別人比自己強」對很多人來說，聽起來就像「承認我比較差」——但保羅寫這句話的脈絡是 v.3 上半的「結黨、貪圖虛浮的榮耀」，他要對付的不是你的自尊，是教會裡那種暗暗較勁。基督的虛己是「本來就強，卻主動放下」（v.6-7），不是「我什麼都不值」。今天可以對神說一句：「我心裡卡在這個點很久了，祢知道為什麼——我不假裝不在意，我把這個給祢。」承認卡點，本身就是鬆動的開始。'
    },
    reflectionTitle:'那個「也」字',
    reflection:'保羅在 v.4 寫的是「各人不要單顧自己的事，也要顧別人的事」——重點在那個「也」字。他沒有叫你不顧自己，他是叫你把眼光分一些出去。基督的虛己也是這樣：祂「本有神的形像」（v.6），是有的，是滿的——祂是從「有」裡面願意放下，不是從「沒有」裡面被掏空。\n\n今天，想一個你最近其實心裡有印象、但一直沒去顧的人。你不必馬上解決什麼，只問自己一句：「現在，我有沒有三秒鐘可以為他做一件最小的事？」一句訊息、一個禱告、一個記得他名字的時刻——都算。把它寫下來，告訴神你打算什麼時候做。',
    baseItem:{emoji:'💛',name:'基督的心',desc:'「你們當以基督耶穌的心為心。」',slot:'hat'},
    bonusItem:{emoji:'⚙️',name:'裡面的運行',desc:'「因為你們立志行事，都是神在你們心裡運行，為要成就他的美意。」',slot:'body'}
  },
  // ── 腓立比書 3 ──
  {
    chapter:'PHP3', sceneEmoji:'🏃',
    readTime:5,
    guide:{
      intro:'腓立比 3 章是保羅的「反履歷」。他把自己原本最值得誇耀的身分、學歷、熱心，一條一條列出來，然後說：「這些我現在當作糞土。」不是因為它們不好，而是因為他遇見了一個更好的——基督。但保羅不是裝清高的人。寫到後面他自己承認：「我不是以為自己已經得著了。」他還在路上。他只是學會了一件事：不被背後困住，向著標竿直跑。',
      outline:[
        {nodes:'1-3節', text:'要靠主喜樂——保羅警告要防備「犬類」、那些妄行割禮的人；真受割禮的是我們以神的靈敬拜的'},
        {nodes:'4-6節', text:'保羅的「履歷」——若論肉體可誇的，他都有：第八天受割禮、便雅憫支派、希伯來人、法利賽人、熱心逼迫教會'},
        {nodes:'7-11節', text:'反過來看——我先前以為與我有益的，我現在因基督都當作有損的；不但如此，我也將萬事當作有損的'},
        {nodes:'12-14節', text:'保羅的誠實——我不是以為自己已經得著了；我只有一件事：忘記背後，努力面前，向著標竿直跑 ✦'},
        {nodes:'15-21節', text:'我們是天上的國民，等候救主從天降臨；他要將我們這卑賤的身體改變形狀，和他自己榮耀的身體相似'}
      ],
      focus:'今日情境題聚焦在 12-14節——保羅一面說「忘記背後」，一面承認自己「還沒得著」。重點不是逼你放下，是邀請你不被困住。'
    },
    verse:'「向著標竿直跑，要得神在基督耶穌裡從上面召我來得的獎賞。」',
    verseRef:'—— 腓立比書 3:14',
    scene:'你打開抽屜，看見一張多年前的舊照片。那段日子有些事你還沒完全放下——可能是一次失敗、一段關係、一句別人說過的話、一個自己當年的選擇。它不是每天都跳出來，但只要被觸動，胸口還是會悶一下。保羅在這章說「忘記背後」，但他自己也承認「我不是以為自己已經得著了」——他不是要你假裝沒事，是要你別被困在那裡。',
    q:'面對那些「還回頭看」的事，你現在最誠實的狀態是？',
    choices:[
      {k:'A',text:'我以為早就過去了，但今天打開抽屜還是會卡一下。'},
      {k:'B',text:'我知道該往前，但腳像被黏住，走不動。'},
      {k:'C',text:'我願意往前，只是還沒準備好把那件事「放下」。'},
      {k:'D',text:'老實說，我不確定自己想不想往前——回頭看比較安全。'}
    ],
    responses:{
      A:'原來「過去了」跟「不再被觸動」是兩件事。保羅沒有說「忘記背後」就是要你刪除記憶——他自己在 v.5-6 還能一條一條列出他的過去。差別是：他不再把過去當作他「現在的身分」。今天不用逼自己什麼都放下，先承認一句：「這件事還會痛，但它不再決定我是誰。」',
      B:'腳被黏住的感覺很真實。保羅在 v.12 說「我不是以為自己已經得著了，我乃是竭力追求」——他承認自己也還在追，不是已經到了。今天不用一次走十步，只走一步：把那件事寫下來，或對一個信任的人說出口。動起來，黏的地方才會慢慢鬆開。',
      C:'這個誠實很珍貴。「放下」這個詞其實有點重，好像要你一刀切。保羅用的是「忘記背後努力面前」——重點不是擦掉背後，是把眼睛轉向前面。今天不用處理那件事，只做一件：問自己「我現在最想往哪個方向走？」往那個方向，先抬一次頭。',
      D:'老實說「回頭看比較安全」的人，其實已經在面對自己了，這比假裝往前的人勇敢。回頭有時候不是逃避，是還沒準備好。保羅自己也是在認識基督之後，才捨得把舊履歷當糞土——他不是用意志力放下的，是因為看見更好的。今天不用強迫自己往前，先求一件事：「讓我看見值得我往前的那個東西。」'
    },
    reflectionTitle:'還在跑的人',
    reflection:'保羅在 v.13-14 寫「忘記背後，努力面前，向著標竿直跑」，但他在 v.12 先誠實承認：「我不是以為自己已經得著了。」他不是已經到終點的人，他是還在跑的人。重點不是「忘記」，是「不被困住」；不是「假裝沒事」，是「把臉轉向前面」。\n\n今天，想一件你心裡那件「還會回頭看」的事——不必現在處理它，只問自己一句：它對我來說，還有什麼份量？而我，願意把臉轉向前面多少？半步也算。寫下來，告訴神你今天願意走的那半步是什麼。',
    baseItem:{emoji:'🎽',name:'竭力追求的跑者',desc:'「這不是說我已經得著了，已經完全了；我乃是竭力追求，或者可以得著基督耶穌所以得著我的。」',slot:'body'},
    bonusItem:{emoji:'⚖️',name:'重新秤過的天平',desc:'「只是我先前以為與我有益的，我現在因基督都當作有損的。」',slot:'hand'}
  },
  // ── 腓立比書 4 ──
  {
    chapter:'PHP4', sceneEmoji:'🌬️',
    readTime:4,
    guide:{
      intro:'保羅寫這封信時，人在羅馬的監牢裡。他不是站在岸上對我們喊「不要焦慮」，他是浸在水裡，說「我學了怎麼活在水裡」。第 4 章是整卷腓立比書的收束，金句密度高到嚇人——喜樂、平安、知足、凡事都能作，每一句都被引用到爛。但拿掉勵志的濾鏡，這章其實在講一件很具體的小事：當你心裡裝著一件放不下的擔憂，你可以怎麼做。',
      outline:[
        {nodes:'1-3節', text:'對腓立比教會的最後叮嚀——靠主站立得穩，兩個女人要在主裡同心'},
        {nodes:'4-5節', text:'靠主常常喜樂，謙讓的心叫眾人知道，因為主已經近了'},
        {nodes:'6-7節', text:'一無掛慮，凡事禱告祈求感謝，神的平安必保守你的心懷意念 ✦'},
        {nodes:'8-9節', text:'思念真實、可敬、清潔、可愛的事，賜平安的神就與你們同在'},
        {nodes:'10-13節', text:'我學了在卑賤豐富裡都知足；凡事都能作的祕訣不是想做什麼都成，是在景況裡能站住'},
        {nodes:'14-20節', text:'感謝腓立比人多次的供給，我的神必照他榮耀的豐富使你們充足'},
        {nodes:'21-23節', text:'結語問安，願主耶穌基督的恩常在你們心裡'}
      ],
      focus:'今日情境題聚焦在 6-7節——那些你怎麼禱告也放不下的事，保羅說可以一件件交出去，不是因為神保證會照你想的成全，而是平安會先來。'
    },
    verse:'「應當一無掛慮，只要凡事藉著禱告、祈求，和感謝，將你們所要的告訴神。」',
    verseRef:'—— 腓立比書 4:6',
    scene:'深夜十一點多，你躺在床上滑手機。明天那件事還沒著落——可能是工作的回覆、孩子的狀況、家人的健檢報告、一段尷尬的關係。你已經為它禱告過好幾次了，可是每次禱告完，過十分鐘焦慮又回來。手機螢幕亮了又暗，你嘆口氣，把它放到枕頭旁邊。',
    q:'面對這件「禱告了還是放不下」的事，你今晚會怎麼做？',
    choices:[
      {k:'A',text:'再禱告一次，把細節說得更清楚，連最壞的結果也交給神。'},
      {k:'B',text:'寫下來。把擔心的事一條一條列在紙上，旁邊寫一句「這條我交了」。'},
      {k:'C',text:'老實說我做不到「一無掛慮」，但我願意把擔憂跟神講，至少不是一個人扛。'},
      {k:'D',text:'我已經很累了，今天先睡，明天再說。先求一個能睡著的夜晚。'}
    ],
    responses:{
      A:'把最壞的結果也說出口，是很有勇氣的禱告。很多時候我們不敢這樣禱告，是因為怕說出口就成真——但保羅說的「將你們所要的告訴神」，包含那個你最不敢講的版本。講完不一定立刻有答案，但你會發現心裡的重量，從「我一個人扛」變成「有人聽見了」。今晚試著在禱告最後加一句：「就算不是我想的那樣，求祢的平安先到。」',
      B:'寫下來這個動作本身就有療癒力。焦慮在腦裡會自己繁殖——一件變三件、三件變十件；寫在紙上它就只有那麼多，而且你可以看見「原來就這些」。在每一條旁邊寫「這條我交了」，不是儀式而已，是給自己一個視覺的提醒：這件事的主權，不在我這裡。明天早上再看一次那張紙，看哪幾條神已經接住了。',
      C:'謝謝你誠實。「一無掛慮」這四個字，老實說沒幾個人真的做得到——保羅自己也不是天生會的，他說「這是我已經學會了」（v.11），學會就表示原本不會。你願意把擔憂跟神講，就已經在學了。重點不是達標，是不要關門。今晚就用最白話的方式跟神說：「祢知道我在擔心什麼，我交不出去，但我跟祢講了。」這樣就夠了。',
      D:'先睡是對的。「神所賜出人意外的平安」這節經文，緊接在「一無掛慮」後面——平安不是你掙來的，是神給的。你的身體現在最需要的不是再禱告一輪，是闔眼。睡前可以只說一句：「神，這件事先放在祢那裡過夜，明天我再來想。」交託有時候不是長禱告，是允許自己關燈。願你今晚睡個好覺。'
    },
    reflectionTitle:'今晚那條放不下的',
    reflection:'保羅在獄裡寫下「一無掛慮」的時候，他自己手腳上應該還銬著鎖鏈。他不是沒有處境，是學會在處境裡禱告。「應當一無掛慮」（v.6）緊接著「神所賜出人意外的平安，必在基督耶穌裡保守你們的心懷意念」（v.7）——禱告之後不是事情變了，是心被守住了。\n\n停一分鐘，想一件最近一直在你心裡轉、怎麼禱告也放不下的事。不用想怎麼解，只想一句話——你今晚願意怎麼跟神說這件事？寫下來，或在心裡輕輕說一次也好。',
    baseItem:{emoji:'🛡️',name:'心懷意念的護盾',desc:'「神所賜出人意外的平安，必在基督耶穌裡保守你們的心懷意念。」',slot:'body'},
    bonusItem:{emoji:'🎒',name:'知足的祕訣',desc:'「我並不是因缺乏說這話；我無論在甚麼景況都可以知足，這是我已經學會了。」',slot:'hat'}
  },
  // ── 歌羅西書 1 ──
  {
    chapter:'COL1', sceneEmoji:'🕯️',
    readTime:5,
    guide:{
      intro:'歌羅西書是保羅在監獄裡寫的信。他從沒見過這群人，卻為他們禱告、為他們流淚。整章像一封情書，又像一份禮物——他把「住在你心裡的基督」這個祕密，輕輕放進信封裡。',
      outline:[
        {nodes:'1-2節', text:'問安——寫給一群保羅沒見過、卻牽掛的弟兄姊妹'},
        {nodes:'3-14節', text:'感謝與代禱——謝謝神在他們身上動工，求他們滿心知道神的旨意，照他榮耀的權能在各樣的力上加力'},
        {nodes:'15-20節', text:'基督至高——他是不能看見之神的像，萬有都是靠他造的、為他造的'},
        {nodes:'21-27節', text:'福音的奧祕——那位創造萬有的基督，如今住在你心裡，成了有榮耀的盼望 ✦'},
        {nodes:'28-29節', text:'保羅的勞苦——要把各人在基督裡完完全全的引到神面前'}
      ],
      focus:'今日情境題聚焦在 21-27節——那位「萬有靠他而立」的基督，竟然挑了「你的心」作為祂的住處；當你發現自己對信仰只剩道理、沒剩溫度，這節經文怎麼讀？'
    },
    verse:'「就是基督在你們心裡成了有榮耀的盼望。」',
    verseRef:'—— 歌羅西書 1:27',
    scene:'你坐在熟悉的位置上，週報拿在手裡，詩歌唱完了，講員在台上講道。你跟著翻聖經、跟著低頭禱告，一切都很正常。只是回家的路上你忽然發現——心裡是空的。不是懷疑，不是憤怒，就是......沒火。信很久了，道理都懂，但「基督在你心裡」這句話，你已經很久沒有真的感覺到了。',
    q:'當「基督在你心裡」變成一句你會背、卻感受不到的話，你會怎麼面對這個禮拜的自己？',
    choices:[
      {k:'A',text:'想辦法重燃——找退修會、找特會、找一個能再被感動的方法。'},
      {k:'B',text:'老實承認：我現在心裡沒火，但我不想假裝有。'},
      {k:'C',text:'提醒自己「感覺不是重點」，繼續按時間表讀經禱告。'},
      {k:'D',text:'等小組或某個朋友先把我拉一把，我自己一個人撐不住。'}
    ],
    responses:{
      A:'想重燃，是因為你還記得火曾經是什麼樣子——這份記憶本身就是恩典。只是要小心，特會帶來的熱度像營火，會旺、也會熄；而 v.27 說的「在你們心裡」是一個更安靜的東西，比較像爐子的餘溫。今天不一定要找到大火，可以先問自己：上一次心裡有一點點被觸動，是什麼時候、為了什麼事？把那個小火苗找回來，比衝去點一場新的煙火更要緊。',
      B:'謝謝你願意這樣說。整本歌羅西書最珍貴的地方，是保羅沒有要你「裝有」——他是寫給一群他相信「基督已經住進去」的人，即便他們自己感覺不到。「在你心裡」不是因為你有火才成立，是基督自己選擇住下來。你今天不用勉強感動，只要承認「我現在這樣」，這份誠實本身就是禱告。今晚睡前，可以對神說一句：「我知道祢在，雖然我感覺不到。」這樣就夠了。',
      C:'「感覺不是重點」這句話一半對、一半危險。對的是——信心確實不靠感覺撐著；危險的是，它有時候會變成我們麻痺自己的藉口，讓「沒感覺」變成不去處理的理由。v.27 用的詞是「有榮耀的盼望」，盼望本來就帶著一點溫度，不是冷冰冰的義務。今天的功課不是逼自己有感覺，是允許自己問一句：「主，我這份冷淡，祢看見了嗎？」把冷淡端到祂面前，比假裝沒事更接近祂。',
      D:'會想等人拉一把，不丟臉——保羅自己也是在監獄裡靠著代禱活下來的。但你心裡其實知道，再好的朋友也只能拉到門口，門裡面的那盞燈，要由住在裡面的那位點起來。今天不用一個人硬撐，可以傳訊息給一個你信任的人說「我最近有點空」；同時也試著留五分鐘，安靜地對心裡那位說：「祢還在嗎？」這兩件事一起做，不矛盾。'
    },
    reflectionTitle:'寫給住在我心裡的那位',
    reflection:'保羅說「基督在你們心裡成了有榮耀的盼望」——那位創造萬有、托住萬有的，竟然挑了「我的心」作住處。不是因為我心裡夠乾淨、夠熱，而是祂自己願意。\n\n如果此刻祂正坐在我心裡那把舊椅子上，我會想對祂說什麼？是抱怨最近的冷淡，是承認我已經很久沒認真看祂，還是只是安靜地坐下來，陪祂一會兒？把心裡那句最真實的話寫下來，不用漂亮，只要是真的。',
    baseItem:{emoji:'💪',name:'忍耐寬容的力',desc:'「照他榮耀的權能，得以在各樣的力上加力，好叫你們凡事歡歡喜喜的忍耐寬容；」',slot:'body'},
    bonusItem:{emoji:'🗝️',name:'愛子國的鑰匙',desc:'「他救了我們脫離黑暗的權勢，把我們遷到他愛子的國裡。」',slot:'hand'}
  },
  // ── 歌羅西書 2 ──
  {
    chapter:'COL2', sceneEmoji:'🌬️',
    readTime:4,
    guide:{
      intro:'保羅在這一章按下暫停鍵。他說：你們已經接受了基督，現在最該小心的不是外面的敵人，是那些聽起來很有道理、卻悄悄把你從基督身邊帶走的聲音。',
      outline:[
        {nodes:'1-5節', text:'保羅遠遠掛心他們，盼望他們在愛裡聯絡、在悟性中站穩'},
        {nodes:'6-8節', text:'既然接受了主，就在祂裡面生根；要謹慎，免得被理學和妄言擄去 ✦'},
        {nodes:'9-15節', text:'神一切的豐盛都在基督裡，你也在祂裡面得了豐盛、與祂同死同活'},
        {nodes:'16-23節', text:'外在的規條像影兒，真正的形體是基督；不要在影子裡轉圈'}
      ],
      focus:'今日情境題聚焦在 6-8節——當你已經有了基督，誰還在悄悄把你帶走？'
    },
    verse:'「你們要謹慎，恐怕有人用他的理學，和虛空的妄言，不照著基督，乃照人間的遺傳，和世上的小學，就把你們擄去。」',
    verseRef:'—— 歌羅西書 2:8',
    scene:'夜裡十一點半，你又一次在手機上滑到停不下來。剛剛那支影片講「成功的人都這樣做」，再上一支說「真正屬靈的人不會這樣」，再上一支是某個你不太熟的網紅在評論教會。你忽然發現，這一個小時你聽了很多聲音，但沒有一個聲音是耶穌的。',
    q:'回頭看這一週，有哪個聲音最常住在你腦袋裡，悄悄把你從基督那邊帶走？',
    choices:[
      {k:'A',text:'是「別人在做什麼」——演算法餵的、誰又成功了、誰又怎樣了。'},
      {k:'B',text:'是「我應該更屬靈」——某個屬靈榜樣、某種看起來更虔誠的樣子。'},
      {k:'C',text:'其實沒注意過，今天才發現腦袋裡那麼吵。'},
      {k:'D',text:'我知道，但那聲音比耶穌大太多，我拉不回來。'}
    ],
    responses:{
      A:'演算法不是中性的，它一直在告訴你「你不夠」、「別人都在前面」。這些不算「妄言」嗎？不一定。但當它住進你腦袋的時間比基督的話多很多，它就已經在擄你了。今晚睡前，把手機放在離床遠一點的地方，給耶穌一個進來的安靜。',
      B:'想更像耶穌不是錯，但「想更像某個屬靈的樣子」很容易變成另一種轄制——你不是在跟基督建立關係，是在追一個版本的自己。今天為自己禱告一句：「主，我要的是祢，不是更好版本的我。」',
      C:'能在這裡停下來、發現腦袋很吵，已經是聖靈在動工了。不用急著處理，先承認就好。今晚找三分鐘，什麼都不做，只在心裡說：「主，我在這裡。」這就是生根的第一步。',
      D:'謝謝你誠實。保羅說「擄去」這個字本來就很重——被擄的人不是不想回家，是回不去。你不需要先變強才能來找耶穌，你可以就帶著那個拉不回來的自己來。今天只做一件事：把這句話念出聲——「主，我被帶走了，請祢來找我。」'
    },
    reflectionTitle:'今天，我聽見的聲音裡，哪一個其實不是祢？',
    reflection:'主，我以為我是自由的，但我發現我的腦袋裡塞滿了不是祢的聲音。那些聲音聽起來都很有道理，所以我沒察覺它們悄悄把我帶離了祢。\n\n求祢幫助我，在祢裡面生根，比在任何聲音裡都更深。今晚就先做一件最小的事：把手機放遠一點，給祢一個進來的安靜。',
    baseItem:{emoji:'🌱',name:'遵行的根',desc:'「你們既然接受了主基督耶穌，就當遵他而行；」',slot:'body'},
    bonusItem:{emoji:'🏛️',name:'生根的柱',desc:'「在他裡面生根建造，信心堅固，正如你們所領的教訓，感謝的心也更增長了。」',slot:'bg'}
  },
  // ── 歌羅西書 3 ──
  {
    chapter:'COL3', sceneEmoji:'🏠',
    readTime:6,
    guide:{
      intro:'保羅在第 3 章接續上一章的提醒——你們已經與基督一同復活了，那就活得像個復活的人。他用一個強烈的畫面：脫去舊人，穿上新人。但這不是換衣服那麼簡單。真正的考驗不在教會、不在同工群組，而在你打開家門、放下包包、看見最親近的那個人那一刻。',
      outline:[
        {nodes:'1-4節', text:'與基督一同復活的人，要思念上面的事；生命已經與基督一同藏在神裡面，這是新人的根'},
        {nodes:'5-11節', text:'治死舊人的肢體：淫亂、惱恨、忿怒、毀謗、說謊；脫下舊的，穿上新的——這新人在知識上漸漸更新'},
        {nodes:'12-15節', text:'新人穿什麼？憐憫、恩慈、謙虛、溫柔、忍耐；最要緊的是愛心，是聯絡全德的，叫基督的平安在心裡作主 ✦'},
        {nodes:'16-17節', text:'把基督的道理豐豐富富存在心裡，無論作甚麼，都奉主耶穌的名'},
        {nodes:'18-25節', text:'夫妻、親子、主僕——保羅把新人帶回家。在外面對人「以恩相待」很容易，回到最親近的人面前還能不能持續？這才是試金石'}
      ],
      focus:'今日情境題聚焦在 12-15節——你說你已經穿上新人了，那回到家裡，那份憐憫、恩慈、忍耐還能不能持續？'
    },
    verse:'「在這一切之外，要存著愛心；愛心就是聯絡全德的。」',
    verseRef:'—— 歌羅西書 3:14',
    scene:'晚上九點，你剛回到家。客廳燈是暗的，只有廚房一盞小燈。同住的家人（配偶、父母、室友、或孩子——你心裡浮現的那個人）坐在那裡，沒抬頭。你心裡知道，今天早上出門前你們有點不愉快，話沒講完。你今天在外面對同事很客氣，對小組成員很有愛心，剛剛還在群組裡傳了一句鼓勵的話。但現在——你站在玄關，背包還沒放下。',
    q:'你打開家門的那一刻，你還是同一個人嗎？',
    choices:[
      {k:'A',text:'放下包包，先過去輕輕問一句「你還好嗎？」——對外的耐心，回家也要有。'},
      {k:'B',text:'我也累了。先不講話，洗個澡冷靜一下，明天再說。'},
      {k:'C',text:'心裡默禱：主，我對外面的人比對家人還好，求祢憐憫我這個落差。'},
      {k:'D',text:'老實說，我現在連回家都覺得累。對家人「彼此包容」這幾個字，我做不到。'}
    ],
    responses:{
      A:'你做了一件很小但很難的事——把對外的那份溫柔，帶回了玄關。多數人剛好相反：在外面披得整整齊齊，一進門就把新人脫在門口。你今天沒有脫。那句「你還好嗎」可能不會立刻化解什麼，對方甚至可能還是沒抬頭。沒關係，憐憫從來不是為了立刻有回應，是因為基督先這樣對你。今晚就算只多陪坐五分鐘，也夠了。',
      B:'你選擇了一個誠實的距離。這不是逃避——有時候在情緒滿載的時候硬講話，反而把舊人又穿回去了。保羅說「存忍耐的心」，忍耐有時就是給自己和對方一點空間。但記得「明天」要真的來——洗完澡躺下前，跟主說一句「明天我願意先開口」，別讓這個冷靜變成另一場冷戰的開頭。',
      C:'你看見了那個落差，這已經是新人在工作了。多少人對外笑臉，回家板臉，卻從不覺得有什麼問題。你願意在主面前承認這件事，本身就是「穿上謙虛」的動作。今晚不用急著補救什麼，先讓這個禱告停留久一點——求主把你對小組成員的那份耐心，分一點回給家裡的人。明天醒來，從一個小動作開始就好。',
      D:'謝謝你說出來。回家累、對最親的人耐心耗光、連「包容」兩個字都覺得沉重——這不是信仰失敗，這是你已經撐了很久。保羅寫 v.15 不是說「你要有平安」，是說「叫基督的平安在你們心裡作主」——主動權在祂，不在你硬擠出來。今晚不用做任何事，就把這份累放在祂面前。如果連禱告都說不出口，就坐著，讓祂陪你坐。'
    },
    reflectionTitle:'回到家的那一刻，你是同一個人嗎？',
    reflection:'保羅列出新人的五件衣服——憐憫、恩慈、謙虛、溫柔、忍耐——然後立刻把場景拉回家裡。他知道，信仰最容易掉漆的地方，從來不是世界，是家門口。\n\n今晚，不要急著當一個更好的家人。先停下來想一件事：那個你今天對外人特別溫柔的瞬間，是不是也可以分一點點，留給那個跟你同住的人？哪怕只是放下手機，多看他一眼。基督的平安會慢慢作主，從這一眼開始。',
    baseItem:{emoji:'🧥',name:'五色新衣',desc:'「所以你們既是神的選民，聖潔蒙愛的人，就要存憐憫、恩慈、謙虛、溫柔、忍耐的心。」',slot:'body'},
    bonusItem:{emoji:'🕊️',name:'心中作主的平安',desc:'「又要叫基督的平安在你們心裡作主；你們也為此蒙召，歸為一體；且要存感謝的心。」',slot:'hat'}
  },
  // ── 歌羅西書 4 ──
  {
    chapter:'COL4', sceneEmoji:'🧂',
    readTime:4,
    guide:{
      intro:'歌羅西書最後一章，保羅從天上的高度落到地上的日常。前面三章談基督是萬有的元首、新人的樣式、家庭與職場的次序，到了第四章，他把鏡頭轉向兩件最近身的事：禱告生活，還有「你怎麼跟人說話」。',
      outline:[
        {nodes:'1節', text:'對僕人公平——延續第三章家庭職場篇的尾聲'},
        {nodes:'2-4節', text:'恆切禱告，儆醒感恩——保羅請求代禱，求神開傳道的門'},
        {nodes:'5-6節', text:'用智慧與外人交往，言語要像用鹽調和——保羅用「鹽」比喻一種既有味道又不腐敗的對話品格 ✦'},
        {nodes:'7-18節', text:'結語——推基古、阿尼西謀同去報信；馬可、路加等同工問安，最後親筆署名'}
      ],
      focus:'今日情境題聚焦在 5-6節——「用鹽調和」的言語，最難的不是對陌生人，而是回家面對最熟的人。'
    },
    verse:'「你們的言語要常常帶著和氣，好像用鹽調和，就可知道該怎樣回答各人。」',
    verseRef:'—— 歌羅西書 4:6',
    scene:'同事在會議裡踩你一句，你笑笑帶過，還補一句「沒關係啦」。下班回家，家人問你晚餐要吃什麼，你脫口而出：「都可以啊，你決定，每次都問我很煩耶。」走進房間關門那刻，你愣住了。',
    q:'為什麼你能對外人「言語帶著和氣」，卻對最親的人最沒耐心？',
    choices:[
      {k:'A',text:'因為對外人是社交禮貌，對家人才是真實的我。'},
      {k:'B',text:'老實說我沒想過這件事，被你一問才發現。'},
      {k:'C',text:'在外面忍太多了，回家才有地方可以鬆下來。'},
      {k:'D',text:'我不覺得這是問題，家人本來就該包容彼此。'}
    ],
    responses:{
      A:'你這句話戳到一個關鍵：如果「和氣」只是社交禮貌，那它就只是表演，不是品格。保羅說「言語要常常帶著和氣」——「常常」這兩個字很狠，意思是它得能穿過家門。先別急著改，今晚先注意一個瞬間：回家後第一句話的語氣。光是看見，就是改變的起點。',
      B:'誠實是這題最珍貴的答案。很多事情我們做了很多年都沒想過，一旦被照出來，就回不去了。今天不用立刻變得溫柔，只要做一件小事：晚餐時對家人說一句「謝謝你」——哪怕只是謝謝對方倒了一杯水。鹽，是一點一點調進去的。',
      C:'你說的是真的，外面忍太多，家是唯一不用裝的地方。但「不用裝」跟「可以亂講」是兩件事。或許今天可以試試：回家前在門口深呼吸三秒，把外面的疲憊先放下，再開門。家人不該承接你一整天的氣，但他們值得你帶著還沒散掉的溫柔回家。',
      D:'家人之間確實有包容的空間，這沒錯。但包容不該是單方面被消耗——你被包容的同時，對方也在默默吞下你的話。今天的邀請很小：留意一下，最近一次你對家人說重話，對方的表情。不是要你愧疚，是要你看見。看見了，就有機會。'
    },
    reflectionTitle:'帶著和氣回家',
    reflection:'保羅用「鹽」這個比喻很妙。鹽有兩個作用：調味，讓食物有味道；防腐，讓食物不會壞。「言語像鹽調和」的意思是——你說的話，要讓關係有味道（不無聊、不冷漠），也要讓關係不腐敗（不刻薄、不傷人）。\n\n回想最近一次你對家人講話的語氣。如果把同樣那句話、同樣那個音量，搬到公司對同事講，你還敢講嗎？如果不敢——那不是家人該承受的，是你還沒學會把「鹽」也帶回家。今晚回家，試著對家人說一句你今天對同事說過的客氣話。',
    baseItem:{emoji:'🕯️',name:'儆醒的禱燭',desc:'「你們要恆切禱告，在此儆醒感恩。」',slot:'hand'},
    bonusItem:{emoji:'⏳',name:'智慧的沙漏',desc:'「你們要愛惜光陰，用智慧與外人交往。」',slot:'bg'}
  },
  // ── 帖撒羅尼迦前書 1 ──
  {
    chapter:'TH1_1', sceneEmoji:'🔥',
    readTime:4,
    guide:{
      intro:'帖撒羅尼迦前書是保羅最早的書信之一，寫給一群在患難中信主、卻信得火熱的年輕教會。第 1 章從感謝開始——保羅不是稱讚他們傳道技巧高明，而是看見他們在大難之中仍有喜樂，這份生命的改變自己就傳了開來，連保羅都不用再多說什麼。',
      outline:[
        {nodes:'1節', text:'問安——保羅、西拉、提摩太一同寫信，願恩惠平安歸給帖撒羅尼迦教會'},
        {nodes:'2-4節', text:'感謝——保羅在神面前記念他們因信心所做的工夫、因愛心所受的勞苦、因盼望所存的忍耐 ✦'},
        {nodes:'5-7節', text:'福音的果效——福音不只是言語，更帶著權能與聖靈，他們在患難中仍有喜樂，成了眾人的榜樣'},
        {nodes:'8-10節', text:'活的見證——他們的信心向各處傳開，因為他們離棄偶像、歸向又真又活的神'}
      ],
      focus:'今日情境題聚焦在 2-4節——保羅記念的不是他們做了多少，而是信、愛、望如何在他們生命裡長出工夫、勞苦與忍耐。'
    },
    verse:'「並且你們在大難之中，蒙了聖靈所賜的喜樂，領受真道，就效法我們，也效法了主。」',
    verseRef:'—— 帖撒羅尼迦前書 1:6',
    scene:'保羅離開帖撒羅尼迦後，心裡掛念這群在患難中信主的人。但消息傳來——他們不只站住了，還活得喜樂，連周圍的人都看見了。保羅提筆寫的第一件事不是叮嚀，是感謝：你們的生命，自己就在說話。',
    q:'保羅說，帖撒羅尼迦人信主之後，整個生命變得周圍人都看得見。你信主之後（或開始認真面對信仰之後），自己生命裡有哪一處變得不一樣了嗎？',
    choices:[
      {k:'A',text:'有——我看得出某個地方變柔軟了，雖然別人不一定知道原因。'},
      {k:'B',text:'好像有，但很細微，我自己都不太確定那算不算「改變」。'},
      {k:'C',text:'老實說我看不太出來，日子照舊過，信仰比較像放在心裡的一塊。'},
      {k:'D',text:'我比較怕的是「被看見」這件事，好像信了就得活成榜樣，壓力很大。'}
    ],
    responses:{
      A:'這個「變柔軟」很珍貴——它不是你刻意演出來的，是被慢慢改變的痕跡。帖撒羅尼迦人也是這樣，他們沒有要表演什麼，只是活著活著就不一樣了。下次你又感覺到那份柔軟時，可以悄悄跟神說一句：「這是你做的，我知道。」',
      B:'細微到自己都不確定，其實是很真實的狀態。改變很少是轟轟烈烈的，多半是回頭才發現「我以前不是這樣的」。要不要試著想一件半年前的你會做、現在不太想做的小事？那可能就是答案。',
      C:'謝謝你這麼老實。「放在心裡的一塊」其實也是一種真實的信——它沒有消失，只是還沒長到外面來。保羅讚美帖撒羅尼迦人不是因為他們表現好，是因為神在他們裡面動工。神的工作有自己的時間，不急。這禮拜，你願意給神一個小小的空間嗎，哪怕只是睡前一句話。',
      D:'這個害怕很值得被聽見——很多人就是被「要活成榜樣」這句話壓得喘不過氣。但帖撒羅尼迦人不是因為表現完美才被稱讚，他們只是在患難中還能喜樂，那不是裝出來的。你不必當榜樣，你只要誠實地活著就好。能說出「我怕被看見」，本身已經很誠實了。'
    },
    reflectionTitle:'信心的工夫',
    reflection:'保羅在神面前記念帖撒羅尼迦人的，不是他們的成就，而是三樣東西長出來的痕跡——因信心所做的工夫，因愛心所受的勞苦，因盼望所存的忍耐。信、愛、望不是掛在嘴上的詞，它們會在生活裡變成具體的動作、付出和等待。\n\n回想你信主以來，有沒有哪一件「工夫」「勞苦」或「忍耐」，是因為信仰才做得出來的？把它寫下來，那是神在你身上動工的證據。',
    baseItem:{emoji:'🔥',name:'又真又活的記號',desc:'「你們是怎樣離棄偶像，歸向神，要服事那又真又活的神，」',slot:'hat'},
    bonusItem:{emoji:'⏳',name:'盼望的忍耐',desc:'「因盼望我們主耶穌基督所存的忍耐。」',slot:'hand'}
  },
  // ── 帖撒羅尼迦前書 2 ──
  {
    chapter:'TH1_2', sceneEmoji:'🤱',
    readTime:4,
    guide:{
      intro:'保羅回頭講他當初在帖撒羅尼迦的那段日子。他沒有炫耀講道多精彩，反而一直在講「我們是怎麼對待你們的」——不是用詭詐、不是討好、不是貪心。他說他像媽媽奶孩子那樣溫柔，像爸爸勸自己孩子那樣懇切。',
      outline:[
        {nodes:'1-4節', text:'保羅說：我們傳福音不是要討人喜歡，是要對得起那位察驗人心的神'},
        {nodes:'5-8節', text:'他不用諂媚、不貪榮耀，反倒像母親乳養孩子，連性命都願意給出去 ✦'},
        {nodes:'9-12節', text:'他親手做工不拖累人，像父親一樣勸勉、安慰、囑咐每一個人'},
        {nodes:'13-20節', text:'他為這群人感謝神，說他們是他將來在主面前所盼望、所喜樂、所誇的冠冕'}
      ],
      focus:'今日情境題聚焦在 7-8節——保羅說他愛這群人愛到連命都願意給；今天想問你的是，你最近一次為一個人付出，是為了讓他「被看見」，還是為了讓他「被愛」？'
    },
    verse:'「我們既是這樣愛你們，不但願意將神的福音給你們，連自己的性命也願意給你們，因你們是我們所疼愛的。」',
    verseRef:'—— 帖撒羅尼迦前書 2:8',
    scene:'你最近為某個人花了不少心力——可能是孩子、學生、新來的同事，或是教會裡那個剛信主的人。你陪他、教他、替他擔心。某個累到不行的晚上，你忽然問自己一個有點扎心的問題：我這麼拼，到底是希望他好，還是希望別人看見「我把他帶得很好」？',
    q:'你最近一次為一個人付出，心底比較靠近哪一邊——是想讓他「被看見」，還是想讓他「被愛」？',
    choices:[
      {k:'A',text:'說真的，有一部分是想被肯定——希望別人看見我付出了多少。'},
      {k:'B',text:'我是真心想對他好，只是常常累到懷疑自己還撐得住。'},
      {k:'C',text:'我也搞不清楚，兩個動機混在一起，分不出哪個多一點。'},
      {k:'D',text:'老實說我現在連付出的力氣都沒有，光是顧好自己就很勉強了。'}
    ],
    responses:{
      A:'願意承認「有一部分是想被肯定」，這比假裝自己很無私誠實多了。其實想被看見不是罪，是人之常情——我們都怕白費力氣、怕沒人知道。保羅厲害的地方不是他沒有這個渴望，是他把渴望交給了「那察驗人心的神」，讓神看見就夠了。今天可以試一句：「主，我做的這些，祢看見就好。」說出口，你會發現心鬆了一點。',
      B:'你會累到懷疑，正是因為你給的是真的——假的付出不會痛。保羅說他「連自己的性命也願意給」，但他不是鐵打的，他也在腓立比被害受辱過。真心的愛本來就會把人掏空，所以你需要的不是更努力，是先讓自己被神乳養一次。今晚別再想那個人了，留十分鐘，只讓神疼你一下：問問自己「今天有誰來疼我嗎？」如果答案是沒有，就讓神來。',
      C:'動機混在一起，幾乎是所有真心付出的人的常態——純度100%的愛只有神有。你不用先把自己洗乾淨才能繼續愛人，反而可以帶著這團分不清的心去找神。保羅的標準不是「動機要純」，是「願意被神察驗」。今天做一件小事就好：把那個人的名字放在禱告裡，然後加一句「主，我的心很混，請祢幫我分。」',
      D:'謝謝你這麼老實。連顧自己都勉強的時候，還被要求去愛別人，那真的太重了。聖經這裡其實不是在催你付出更多——保羅是「先被神愛過」才有東西給人的。你現在不是失職，是空了，空的人需要先被填滿。今天什麼都不用為別人做，只做一件事：找一個能讓你喘口氣的人或角落，對神說一句「我空了，先來找祢。」這一步，也是愛——是愛自己。'
    },
    reflectionTitle:'被看見，還是被愛',
    reflection:'保羅形容自己對帖撒羅尼迦人「如同母親乳養自己的孩子」——乳養是沒有觀眾的事，半夜餵奶沒有人鼓掌，純粹是因為愛。他說連性命都願意給，因為「你們是我們所疼愛的」。這份付出不為被看見，只為對方真的被愛。\n\n回想最近你為某個人做的一件事：如果這件事永遠不會有人知道、沒有人會謝你、沒有人會稱讚你，你還願意做嗎？把心裡最真實的答案寫下來，不論是「願意」還是「我不確定」，都帶到神面前。',
    baseItem:{emoji:'📜',name:'領受的道',desc:'「為此，我們也不住地感謝神，因你們聽見我們所傳神的道就領受了；不以為是人的道，乃以為是神的道。」',slot:'hand'},
    bonusItem:{emoji:'👑',name:'所誇的冠冕',desc:'「我們的盼望和喜樂，並所誇的冠冕是甚麼呢？豈不是我們主耶穌來的時候、你們在他面前站立得住嗎？」',slot:'hat'}
  },
  // ── 帖撒羅尼迦前書 3 ──
  {
    chapter:'TH1_3', sceneEmoji:'🤝',
    readTime:3,
    guide:{
      intro:'保羅這一章不是在「關心」遠方的教會，而是在說一件更深的事——他的心跟帖撒羅尼迦人綁在一起。他因為太掛念、「無法再忍」，差派提摩太去看他們在患難中站得住嗎。提摩太帶回好消息，保羅整個人就活過來了。',
      outline:[
        {nodes:'1-5節', text:'無法再忍——保羅獨自留在雅典，差提摩太去堅固他們，恐怕他們被患難搖動'},
        {nodes:'6-8節', text:'好消息回來了——提摩太報告他們的信心和愛心；保羅說「你們若靠主站立得穩，我們就活了」 ✦'},
        {nodes:'9-13節', text:'禱告——晝夜切切祈求再見他們，又求主叫他們彼此相愛的心多而又多'}
      ],
      focus:'今日情境題聚焦在 7-8節——保羅在自己的患難裡，竟然是因為「別人站得穩」而得安慰。你生命裡有沒有一個人，他過得好不好，會直接牽動你的心？'
    },
    verse:'「你們若靠主站立得穩，我們就活了。」',
    verseRef:'—— 帖撒羅尼迦前書 3:8',
    scene:'保羅人在外地，自己正經歷困苦患難。但他在信裡說的不是「我撐得很辛苦」，而是把心思全放在帖撒羅尼迦那群人身上——他派提摩太專程去看他們還站得住嗎。提摩太回來報好消息：他們的信心、愛心都還在。保羅聽完，說了一句很重的話：「你們若靠主站立得穩，我們就活了。」他的命，是跟他們綁在一起的。',
    q:'你生命裡有沒有一個人——他過得好不好，會直接決定你今天的心情？',
    choices:[
      {k:'A',text:'有，而且很明確——某個人一通電話報平安，我整天就鬆了；他出事，我也跟著垮。'},
      {k:'B',text:'有，但我不太敢承認——把自己綁這麼緊，好像太依賴、太沉重了。'},
      {k:'C',text:'好像沒有耶——我習慣把每個人都放在一個安全距離，誰都別太靠近。'},
      {k:'D',text:'老實說，我現在連自己過得好不好都顧不太上，更別說為誰活了。'}
    ],
    responses:{
      A:'這種「他好我才活得了」的綁定，正是保羅在說的。它不是不健康——它是愛真實的形狀，連使徒都逃不掉。只是這種愛會痛，因為你把自己交出去了一塊。今天可以對那個人說一句：「你最近還好嗎，我是真的會放在心上的那種。」',
      B:'會怕「太依賴」，通常是因為以前被綁過、又被放掉過。但保羅把命跟人綁在一起，靠的不是對方夠不夠穩，是「靠主」站立得穩——重心在主，綁才不會把人壓垮。今天先不用做什麼，只要承認一件事：「我心裡其實是有那個人的。」',
      C:'把每個人都放在安全距離，常常不是冷淡，是太知道靠近的代價。這沒有錯，是一種保護。但保羅活著的方式剛好相反——他選擇被牽動。你不用馬上拆掉那道牆，今天只要問自己：「如果哪天我願意讓一個人靠近一點，會是誰？」',
      D:'連自己都顧不上的時候，要你為誰活，太重了。先別急。保羅寫這封信時自己也在患難裡——他不是行有餘力才去愛，是在自己也撐著的時候被人撐住。今天這一步只跟你有關：「我願意先讓主把我扶穩。」其他的，之後再說。'
    },
    reflectionTitle:'命綁在一起',
    reflection:'保羅人在患難中，照理該是他需要被安慰。但他說的卻是：「我們在一切困苦患難之中，因著你們的信心就得了安慰」——讓他活過來的，不是自己的處境變好，是聽見「你們還站得住」。他的生命，早就跟那群人綁在一起了。\n\n停下來想一個人：他過得好不好，會真的牽動你的人。不是你「應該」關心的人，是你心裡真的綁著的那一個。你上一次讓他知道「你在我心上」，是什麼時候？',
    baseItem:{emoji:'💌',name:'好消息的安慰',desc:'「所以弟兄們，我們在一切困苦患難之中，因著你們的信心就得了安慰。」',slot:'hand'},
    bonusItem:{emoji:'💞',name:'多而又多的愛',desc:'「又願主叫你們彼此相愛的心，並愛眾人的心，都能增長、充足。」',slot:'bg'}
  },
  // ── 帖撒羅尼迦前書 4 ──
  {
    chapter:'TH1_4', sceneEmoji:'🌾',
    readTime:4,
    guide:{
      intro:'帖撒羅尼迦前書 4 章，保羅寫信給一群信主不久、卻活在外邦城市裡的新信徒。他像帶過一程的朋友，一句句叮嚀他們怎麼把信仰活進日常——怎麼過聖潔的生活、怎麼彼此相愛，也包括一段很實際的勸勉：別老想著出人頭地，安安靜靜把自己的本分做好。章末他談到已經過世的弟兄姊妹，安慰他們不要像沒有指望的人那樣憂傷。',
      outline:[
        {nodes:'1-2節', text:'勸勉他們照著已經領受的教訓，行事為人更討主的喜悅'},
        {nodes:'3-8節', text:'神的旨意是要他們成為聖潔，在身體與情慾上分別為聖'},
        {nodes:'9-12節', text:'弟兄相愛已經在做了，更要立志作安靜人、親手做工，在外人面前行事端正 ✦'},
        {nodes:'13-18節', text:'論到已經睡了的人——主再來時，在基督裡死了的人必先復活，用這些話彼此勸慰'}
      ],
      focus:'今日情境題聚焦在 11-12節——「又要立志作安靜人，辦自己的事，親手做工」。在一個習慣比較、人人都被推著往前衝的時代，「安靜把自己的事做好」其實是一件很不容易的事。'
    },
    verse:'「叫你們可以向外人行事端正，自己也就沒有甚麼缺乏了。」',
    verseRef:'—— 帖撒羅尼迦前書 4:12',
    scene:'你滑著手機，又看到一個同齡的人換了新工作、買了房、孩子得獎。你關掉螢幕，心裡有點悶——好像自己怎麼努力都慢半拍。保羅卻對一群新信徒說了一句很反潮流的話：立志作安靜人，把自己的事做好，親手做工就好。不是要你躺平，是不被那股「一定要贏過誰」的節奏綁架。',
    q:'在這個很容易跟人比較、覺得自己「不夠好」的時代，「立志作安靜人，把自己的事做好」對你來說，難在哪裡？',
    choices:[
      {k:'A',text:'難在停不下來。一安靜下來，就覺得自己落後了，好像在浪費時間。'},
      {k:'B',text:'難在別人的眼光。我其實知道自己在做什麼，但很在意別人覺得我「不夠拼」。'},
      {k:'C',text:'其實我蠻嚮往安靜過日子，但現實逼著我一直追，根本停不下來。'},
      {k:'D',text:'老實說我做不到。比較和焦慮已經是我的預設值，我不知道怎麼開始安靜。'}
    ],
    responses:{
      A:'那種「一安靜就覺得在浪費時間」的感覺，其實很多人都有，只是不敢說。但你有沒有發現，保羅把「安靜」當成一件要「立志」去做的事——它不是偷懶，是需要刻意練習的功課。停下來不等於落後，有時候是讓自己看清楚到底在追什麼。今天找一個十分鐘，什麼都不做，就坐著，不滑手機。看看那十分鐘裡，焦慮會不會慢慢鬆一點。',
      B:'在意別人眼光，是因為你心裡有一把尺，而那把尺是別人遞給你的。保羅說「向外人行事端正」，重點不是讓外人覺得你夠拼，是讓他們看見你活得踏實、不虛。你不欠任何人一個「夠努力」的證明。今天試著對自己說一次：「我把今天的本分做好，這樣就夠了。」說出口，聽聽看心裡有沒有比較安穩一點。',
      C:'被現實推著跑，停不下來——這不是你不夠想安靜，是你真的累了。保羅這句話本來就是寫給活在忙碌城市裡的普通人的，他懂那種身不由己。安靜不一定是辭職或躲起來，有時候只是在追趕的縫隙裡，給自己留一個喘息的角落。今天睡前，把手機放遠一點，問自己一句：「我這麼拚，是為了什麼？」不用馬上有答案，先讓問題陪你一晚。',
      D:'謝謝你這麼誠實。比較和焦慮成了預設值，這不是你的錯——整個時代都在這樣運轉，你只是被泡在裡面。保羅說「立志作安靜人」，用「立志」這個詞，就表示它本來就不是自然會的事，是要一點一點學的。你不用一次戒掉焦慮，先從承認開始。今天就跟神說一句：「我停不下來，也不知道怎麼安靜，求祢幫我。」光是把這句話講出來，就已經是第一步了。'
    },
    reflectionTitle:'安靜作工',
    reflection:'保羅寫這封信時，帖撒羅尼迦教會裡有些人因為期待主快回來，索性不做工、到處張羅閒事。保羅的勸勉很實際：「又要立志作安靜人，辦自己的事，親手做工」（v.11）。在那個時代，「親手做工」是指靠自己的勞力過日子、不白白依賴別人——重點不是「不工作的人沒價值」，而是「安靜地、踏實地、靠自己的本分過活」這件事本身，就是一種美好的見證。\n\n停一分鐘，想想最近讓你最焦慮、最想跟別人比的那一件事。如果今天你願意暫時把那把「跟別人比」的尺放下，只專心把眼前的本分做好——你心裡會多出一點什麼？少掉一點什麼？輕輕跟神說說看。',
    baseItem:{emoji:'🌾',name:'安靜人的本分',desc:'「又要立志作安靜人，辦自己的事，親手做工，正如我們從前所吩咐你們的，」',slot:'hand'},
    bonusItem:{emoji:'😊',name:'討主喜悅的腳步',desc:'「你們原曉得，我們憑主耶穌傳給你們甚麼命令。」',slot:'hat'}
  },
  // ── 帖撒羅尼迦前書 5 ──
  {
    chapter:'TH1_5', sceneEmoji:'🌅',
    readTime:4,
    guide:{
      intro:'這是保羅寫給帖撒羅尼迦教會的信的最後一章。前半段他談「主再來的日子」像夜裡的賊，提醒這群人是「光明之子」，要儆醒、要謹守；後半段他像臨走前在門口一連串叮嚀，丟出一句句很短的命令——彼此和睦、不要以惡報惡、要常常喜樂、不住地禱告、凡事謝恩，最後用一段祝福收尾。短句很多，但別把它們讀成「待辦清單」，它們是一個牧者對他放不下的人說的話。',
      outline:[
        {nodes:'1-11節', text:'主的日子像夜間的賊，但你們是光明之子，不在黑暗裡——所以要儆醒、要謹守，彼此勸慰、互相建立'},
        {nodes:'12-15節', text:'敬重在你們中間勞苦的人，彼此和睦；警戒不守規矩的、勉勵灰心的、扶助軟弱的，不要以惡報惡'},
        {nodes:'16-18節', text:'要常常喜樂，不住地禱告，凡事謝恩——這是神在基督耶穌裡向你們所定的旨意 ✦'},
        {nodes:'19-22節', text:'不要消滅聖靈的感動，不要藐視先知的講論，但要凡事察驗，善美的持守、惡事禁戒'},
        {nodes:'23-28節', text:'結語祝福——願賜平安的神親自使你們全然成聖，那召你們的本是信實的，他必成就這事'}
      ],
      focus:'今日情境題聚焦在 16-18節——「要常常喜樂」這句話被引用到我們耳朵都長繭了，但當你現在就是喜樂不起來的時候，這節經文到底是責備，還是一個歸宿？焦點不在「你達標了沒」，而在「神在這裡」。'
    },
    verse:'「要常常喜樂，不住地禱告，凡事謝恩；因為這是神在基督耶穌裡向你們所定的旨意。」',
    verseRef:'—— 帖撒羅尼迦前書 5:16-18',
    scene:'這幾天你過得不太好。可能是一場病、一段關係、一個還沒好起來的失去，或就是說不上來的低落。偏偏小組查經今晚讀到這節——「要常常喜樂」。你看著這六個字，心裡有點堵：我現在連笑都笑不太出來，這節經文是不是在說，我不夠喜樂，所以我不夠屬靈？',
    q:'當「要常常喜樂」這句話，現在讀起來像責備而不是安慰時，你會怎麼面對自己？',
    choices:[
      {k:'A',text:'提醒自己這是命令也是應許，試著數算還能感恩的小事，慢慢把心轉過來。'},
      {k:'B',text:'去把這三句的上下文讀清楚——保羅是在什麼處境對誰說這話的，再決定怎麼讀。'},
      {k:'C',text:'我做不到「常常」，但我可以「不住地禱告」這一句——至少把難過跟神講。'},
      {k:'D',text:'老實說我現在喜樂不起來，勉強裝出來只會更累。我想先讓自己不用假裝。'}
    ],
    responses:{
      A:'數算小事是真的有力量的——它不是叫你否認難過，是幫你把視線挪一寸。但要小心一件事：喜樂如果變成「我必須擠出正向情緒」，反而會壓垮你。保羅這句「常常喜樂」底下，其實還壓著一個更穩的東西：喜樂的源頭不是你的心情，是「神在這裡」。今晚數感恩之前，可以先說一句：「神，我今天能感謝的不多，但我知道祢在。」從這裡開始，比硬擠笑容真實。',
      B:'這個直覺很好——這三句被單獨抽出來引用太多次，久了就變成屬靈口號。回到脈絡你會發現：保羅寫信的對象是一群正在受逼迫、剛失去親人（4:13）、活在患難裡的人。他不是站在順境對失意的人喊「開心點」，他是在患難裡對患難中的人說：喜樂不靠處境，靠那位不變的神。讀懂這個，「常常喜樂」就不再是責備，是陪你站在難處裡的一句話。今晚帶著這個背景，再把 16-18 節輕輕讀一遍。',
      C:'你抓到了一個很重要的東西——這三句是連在一起的。「常常喜樂」前面做不到沒關係，後面那句「不住地禱告」你做得到：難過的時候不轉身離開神，反而轉向他，把堵在心裡的話倒出來，這本身就是一種喜樂的雛形。你不用先變開心才能禱告，你可以哭著禱告。今晚就用最白話的方式跟神說：「我喜樂不起來，但我還在跟祢講話。」這一句，神聽得比任何漂亮的感謝都清楚。',
      D:'謝謝你這麼誠實，這需要勇氣。先說清楚一件事：這節經文不是在說「喜樂不起來的人不夠屬靈」。聖經裡滿是喜樂不起來的人——詩篇一半在哭，耶穌自己也曾「心裡甚是憂傷」。「常常喜樂」不是要你否認痛苦，是要你知道，就算現在笑不出來，那位神也沒有離開。你不用假裝，神要的從來不是表演。今晚你可以什麼感謝都不說，只跟他講一句：「我現在很難過，但我把這個樣子的我交給祢。」喜樂不起來的你，神一樣抱著。'
    },
    reflectionTitle:'喜樂不起來時',
    reflection:'「要常常喜樂，不住地禱告，凡事謝恩」（5:16-18）是保羅整封信的結尾，寫給一群在逼迫和喪親之痛裡的人。關鍵在第 18 節後半句——「因為這是神在基督耶穌裡向你們所定的旨意」。神所定的旨意，不是要你時時刻刻情緒高昂，而是要你在任何處境裡都不切斷與他的連線。喜樂、禱告、謝恩，三件事其實是同一件事的三個面：無論光景如何，神都在這裡。\n\n停一分鐘，誠實地問自己：最近有沒有一件事，讓你喜樂不起來？你不用先把它變好、也不用先擠出感恩，只要試著把現在這個「笑不出來的你」帶到神面前。你今晚願意怎麼跟他說這件事？',
    baseItem:{emoji:'🕊️',name:'信實的應許',desc:'「那召你們的本是信實的，他必成就這事。」',slot:'hat'},
    bonusItem:{emoji:'🌿',name:'全然成聖的祝福',desc:'「願賜平安的神親自使你們全然成聖！又願你們的靈與魂與身子得蒙保守，在我們主耶穌基督降臨的時候，完全無可指摘！」',slot:'body'}
  },
  // ── 帖撒羅尼迦後書 1 ──
  {
    chapter:'TH2_1', sceneEmoji:'⚖️',
    readTime:3,
    guide:{
      intro:'帖撒羅尼迦後書緊接著前書，寫給同一群在逼迫中持守信仰的信徒。第 1 章保羅先為他們在患難中「仍舊存忍耐和信心」感謝神，再安慰他們：你們現在受的苦，神都看見了，神是公義的，必不誤事。最後是保羅為他們的一段禱告。',
      outline:[
        {nodes:'1-2節', text:'問安——保羅、西拉、提摩太一同寫信，願恩惠平安歸給帖撒羅尼迦教會'},
        {nodes:'3-4節', text:'感謝與誇口——保羅為他們信心增長、彼此相愛感謝神，更為他們在一切逼迫患難中仍存忍耐和信心而誇口 ✦'},
        {nodes:'5-10節', text:'神是公義的——你們現在為神的國受苦，神看見了，公義的神必不誤事'},
        {nodes:'11-12節', text:'保羅的禱告——求神看他們配得所蒙的召，成就他們一切所羨慕的良善'}
      ],
      focus:'今日情境題聚焦在 3-4節——保羅誇口的不是他們有多堅強，而是他們在看不到盡頭的患難裡，仍然沒有放掉忍耐和信心。'
    },
    verse:'「甚至我們在神的各教會裡為你們誇口，都因你們在所受的一切逼迫患難中，仍舊存忍耐和信心。」',
    verseRef:'—— 帖撒羅尼迦後書 1:4',
    scene:'帖撒羅尼迦的信徒一邊信主、一邊還在被逼迫，日子撐得很辛苦，難免會想：神到底看不看得見？保羅寫信來，第一件事不是叫他們再忍耐一點，而是說——你們撐住的這件事，我們在各教會裡到處說，因為神都看見了。',
    q:'你有沒有一段撐了很久、卻看不到盡頭的處境——工作、關係、身體、或某個禱告很久的事？在那裡面，你會不會偷偷懷疑：神到底看不看得見我？',
    choices:[
      {k:'A',text:'會，但我還是選擇相信祂看見了，只是時候還沒到。'},
      {k:'B',text:'我撐著，可是心裡常常在問「還要多久」，信和累是同時存在的。'},
      {k:'C',text:'老實說我已經有點麻了，懷疑久了，連懷疑的力氣都快沒了。'},
      {k:'D',text:'我最氣的是——好像認真撐的人在受苦，不在乎的人反而過得好。'}
    ],
    responses:{
      A:'這份「時候還沒到」的相信，其實很有重量——它不是看不見痛，是痛著還願意把時間交給神。保羅誇口帖撒羅尼迦人，誇的正是這個。今晚可以跟神說一句：「我還在等你，但我沒有走。」',
      B:'信和累同時存在，這不是信心不足，這是真實在撐的人才有的樣子。保羅沒有要他們假裝不累，他只說「你們的忍耐，神都看在眼裡」。你不用把「還要多久」這句話藏起來——它可以直接帶到神面前問。今天就把這句問出口，不用先想好答案。',
      C:'謝謝你說得這麼老實。「麻了」不是你不夠堅強，是你已經撐太久了，累到這個地步是真的。保羅安慰受苦的人，從來不是叫他們再用力一點，而是說「神看見了」。所以這幾天，你什麼都不用做，只要讓神看著你麻掉的這個樣子就好。要不要試著對神說一句：「我撐不動了，剩下的你看著辦。」',
      D:'這個氣很真實，也很多人不敢講出來——明明該是好人有好報，現實卻常常相反。聖經沒有要你把這口氣吞下去，保羅自己也在處理同一個問題，他的答案是：神是公義的，祂沒有睡著，也沒有算錯。你不必假裝不在意，但可以把這份不平交給那位看得比你更清楚的神。要不要跟祂說：「這不公平，我把它交給你，因為我自己扛不動。」'
    },
    reflectionTitle:'神看見了',
    reflection:'保羅在各教會裡為帖撒羅尼迦人誇口，誇的不是他們做了多大的事，而是他們在一切逼迫患難中，仍舊存忍耐和信心。他沒有對受苦的人說「忍忍就過去了」，他說的是——你們撐住的這件事，神看見了，神是公義的。受苦時最難的不是痛本身，是那種「好像沒人看見」的孤單。\n\n你現在有沒有一處正在撐、卻覺得沒人看見的地方？把它寫下來，不用美化，也不用先找到意義。只是把它放在神面前，讓那位看得見的神，看見你。',
    baseItem:{emoji:'⚖️',name:'公義的明證',desc:'「這正是神公義判斷的明證，叫你們可算配得神的國，你們就是為這國受苦。」',slot:'bg'},
    bonusItem:{emoji:'🙏',name:'代禱的羨慕',desc:'「又用大能成就你們一切所羨慕的良善，和一切因信心所做的工夫。」',slot:'hand'}
  },
  // ── 帖撒羅尼迦後書 2 ──
  {
    chapter:'TH2_2', sceneEmoji:'📰',
    readTime:4,
    guide:{
      intro:'帖撒羅尼迦的信徒被一個謠言嚇壞了——有人說「主的日子已經到了」，弄得大家心慌意亂。保羅寫這一章，不是要嚇他們，反而是要他們冷靜下來：不要輕易動心，也不要驚慌。最後他求主親自安慰他們的心。',
      outline:[
        {nodes:'1-2節', text:'有謠言說主的日子已經到了，叫信徒驚慌；保羅勸他們不要輕易動心，也不要驚慌 ✦'},
        {nodes:'3-12節', text:'保羅提醒那日子來到前會發生的事，叫他們不要被人迷惑'},
        {nodes:'13-15節', text:'神從起初就揀選了你們，所以要站立得穩，凡所領受的教訓都要堅守'},
        {nodes:'16-17節', text:'保羅為他們禱告：但願主親自安慰你們的心，在一切善行善言上堅固你們'}
      ],
      focus:'今日情境題聚焦在 1-2節——當「你該怕」的消息滿天飛，你的心怎麼站得穩，不被驚慌帶走？'
    },
    verse:'「我勸你們：無論有靈、有言語、有冒我名的書信，說主的日子現在到了，不要輕易動心，也不要驚慌。」',
    verseRef:'—— 帖撒羅尼迦後書 2:2',
    scene:'你正在做事，手機跳出一則訊息：某個你信任的人轉來一段話，說「情況很嚴重，你最好趕快準備」。你心跳忽然快了一下。接下來半小時，你一直在看相關的消息，越看越慌——有人說會更糟，有人說已經來不及了。你說不上來是真是假，但那股「我是不是該怕」的感覺，已經在心裡住下來了。',
    q:'當一則「你該怕」的消息忽然讓你心慌，那一刻你通常會怎麼反應？',
    choices:[
      {k:'A',text:'整個人被抓住，停不下來地一直查、一直滑，想確認到底有多嚴重。'},
      {k:'B',text:'心裡知道不該慌，但身體已經先慌了，要很久才平復。'},
      {k:'C',text:'會先深呼吸，提醒自己「先別急著反應」，再去查證。'},
      {k:'D',text:'老實說，我超容易被嚇到，一慌起來根本想不起神在哪裡。'}
    ],
    responses:{
      A:'那股「一直查」的衝動，其實是恐慌在找出口——它以為只要查夠多，心就會安。但消息越查越多，心反而越亂。保羅對一群被謠言嚇壞的人說：不要輕易動心。今天試一件小事：下次心跳開始變快時，先把手機蓋起來十秒，問自己一句「我現在是在求真相，還是在餵恐慌？」',
      B:'你說的這個落差很真實——道理我懂，可是身體比腦袋先慌。這不是信心不夠，這是人。保羅沒有罵那些驚慌的信徒，他只是溫柔地把他們的心重新扶穩。今天給自己一句話帶在身上：「我可以慢慢平復，神沒有在計時。」',
      C:'你已經有一個很寶貴的本能——在反應之前先停一下。但有時候連你都會被某些消息打中，那種時候別怪自己。保羅求主「安慰你們的心」，連最穩的人也需要被安慰。今天為一個比你更容易慌的人禱告一句，把你的穩定分一點出去。',
      D:'謝謝你這麼老實。你不是軟弱，你只是誠實地說出很多人不敢承認的事——慌起來的時候，神好像整個消失了。但保羅這章正是寫給「已經驚慌」的人，不是寫給從不害怕的人。你不用先冷靜下來才配得到安慰。今天只做一件事：在最慌的那一刻，把這句話念出聲——「主，我慌了，求祢安慰我的心。」'
    },
    reflectionTitle:'我慌的時候，誰扶我的心？',
    reflection:'主，這個世界有太多「你該怕」的聲音了——壞消息、末日的傳言、各種讓人心慌的訊息。我常常還沒查清楚是真是假，心就已經先亂了。保羅當年寫信，正是因為有人被謠言嚇壞，他要他們不要輕易動心，也不要驚慌。\n\n求祢親自安慰我的心。當我又被某則消息抓住、停不下來的時候，幫助我記得回頭看祢。今晚就先做一件最小的事：把一個讓我心慌的消息放下，安靜一分鐘，對祢說「我把心交回給祢」。',
    baseItem:{emoji:'🪨',name:'站穩的腳',desc:'「所以，弟兄們，你們要站立得穩，凡所領受的教訓，不拘是我們口傳的，是信上寫的，都要堅守。」',slot:'body'},
    bonusItem:{emoji:'🤲',name:'被安慰的心',desc:'「安慰你們的心，並且在一切善行善言上堅固你們。」',slot:'hat'}
  },
  // ── 帖撒羅尼迦後書 3 ──
  {
    chapter:'TH2_3', sceneEmoji:'🌱',
    readTime:3,
    guide:{
      intro:'這是保羅寫給帖撒羅尼迦教會的信的最後一章，也是全書的收尾。他先請大家為他禱告，好叫福音傳得開、也叫他脫離惡人的攪擾；接著他把焦點轉回這群人身上，說了一句很穩的話——「主是信實的，要堅固你們，保護你們脫離那惡者」。中段他處理了教會裡一些不守規矩的人的問題，但別停在那裡——保羅最後丟下的重點是一句短短的叮嚀：「你們行善不可喪志。」這封信以平安的祝福作結。',
      outline:[
        {nodes:'1-2節', text:'請你們為我們禱告，好叫主的道理快快傳開、得著榮耀，也叫我們脫離無理的惡人'},
        {nodes:'3-5節', text:'但主是信實的，要堅固你們、保護你們脫離那惡者；願主引導你們的心，叫你們愛神並學基督的忍耐'},
        {nodes:'6-12節', text:'勸戒教會裡不按規矩、甚麼工都不作、反倒專管閒事的少數人，要安靜作工'},
        {nodes:'13節', text:'弟兄們，你們行善不可喪志——別因為少數人的問題就灰心，繼續做對的事 ✦'},
        {nodes:'14-18節', text:'對不聽勸的人要記下、卻不可當仇人；結語祝福——願賜平安的主隨時隨事親自給你們平安'}
      ],
      focus:'今日情境題聚焦在 13節——「你們行善不可喪志」。這句話不是要你咬牙硬撐，焦點在它前面那節：主是信實的，他會堅固你。當你長期付出卻看不到回報、開始懷疑「還有意義嗎」的時候，撐住你的不是意志力，是那位不變的神。'
    },
    verse:'「弟兄們，你們行善不可喪志。」',
    verseRef:'—— 帖撒羅尼迦後書 3:13',
    scene:'有一件好事，你已經默默做了很久。可能是照顧家裡一個生病的人，可能是教會裡那個一直沒人想接的服事，可能是你每週都去、卻好像沒人在乎的探訪。一開始你做得很甘心，但日子久了，你開始累，也開始懷疑：我這樣做，到底還有沒有意義？有沒有人看見？要不要乾脆放掉算了？',
    q:'當你做了很久的一件好事，做到開始懷疑「還有意義嗎」、想放棄的時候，你會怎麼面對自己？',
    choices:[
      {k:'A',text:'提醒自己這是對的事，神都看在眼裡，調整一下心態，繼續做下去。'},
      {k:'B',text:'我想搞清楚這節經文的力氣是從哪來的——保羅憑甚麼叫人「不可喪志」？'},
      {k:'C',text:'我撐不住「一直做」，但我可以先跟神說我累了，求他堅固我，再走一步看看。'},
      {k:'D',text:'老實說我已經喪志了。我有點想放棄，也對「再撐一下」這種話有點麻木了。'}
    ],
    responses:{
      A:'你願意繼續，這份心很珍貴。但有一件事想跟你說：保羅叫人「行善不可喪志」，他的底氣不是「你要更努力、更正向」，是前面那一句——「主是信實的，要堅固你們」。如果繼續做下去靠的是你咬牙撐，你遲早會被掏空；但如果是靠那位看見你、也堅固你的神，你就還有後路。今晚調整心態之前，可以先把這件事交回給神：「這件事我做累了，求祢堅固我，不是叫我硬撐。」這跟「我再加把勁」很不一樣。',
      B:'這個問題問得很好——「不可喪志」這四個字，如果沒有來源，就只是一句口號。回到上下文你會看見，保羅在第 3 節先說了「主是信實的，要堅固你們，保護你們脫離那惡者」，第 5 節又說「願主引導你們的心，叫你們愛神並學基督的忍耐」，然後才說「行善不可喪志」。順序很關鍵：先有那位信實的神托住你，「不喪志」才不是叫你逞強，是有人在背後撐著你。今晚帶著這個順序，再把 13 節讀一遍，你會聽見不一樣的語氣。',
      C:'你抓到了一個很真實的東西——「一直做」這種承諾太大了，大到讓人光想就累。但你說的這一步剛剛好：先承認累，再求神堅固，然後走一步。這正是保羅的邏輯——不喪志的力量不是從你裡面擠出來的，是從「主是信實的，要堅固你們」來的。你不用先變得有力氣才能繼續，你可以累著繼續，因為托住你的不是你自己。今晚就用最白話的方式跟神說：「我累了，但我還沒走。求祢堅固我，陪我走下一步。」',
      D:'謝謝你這麼誠實，喪志了還願意說出來，這本身就不簡單。先把一件事說清楚：「行善不可喪志」這句話，不是在責備已經喪志的你。保羅寫這句時，旁邊還站著一句更重要的話——「主是信實的，要堅固你們」。意思是，當你自己撐不住了，神的信實沒有跟著垮掉。你可以想放棄、可以對「再撐一下」麻木，這些都不會把你踢出神的眼界之外。今晚你甚麼都不用決定，不用承諾繼續、也不用逼自己重新有動力，只跟神說一句：「我喪志了，我把這個累壞的我交給祢。」剩下的，讓那位信實的神接手。'
    },
    reflectionTitle:'行善喪志時',
    reflection:'「弟兄們，你們行善不可喪志」（3:13）這句話，前面緊接著保羅處理教會裡少數人不做工、專管閒事的問題。但保羅沒有讓那群人成為焦點——他轉過頭來對其餘繼續默默付出的人說：別因為少數人的問題就灰心。而這句「不可喪志」真正的支撐，藏在第 3 節：「主是信實的，要堅固你們，保護你們脫離那惡者。」行善不喪志的力量，從來不是「再累也要撐下去」的意志力，是那位信實的神親自堅固你、把你托住。\n\n停一分鐘，誠實地問自己：最近有沒有一件你做了很久、卻開始懷疑「還有意義嗎」的好事？你不用先讓自己重新有動力，也不用承諾「我會繼續」，只要試著把這個累了的自己帶到神面前。你今晚願意怎麼跟他說這件事？',
    baseItem:{emoji:'🛡️',name:'信實的堅固',desc:'「但主是信實的，要堅固你們，保護你們脫離那惡者。」',slot:'hat'},
    bonusItem:{emoji:'🕊️',name:'隨時隨事的平安',desc:'「願賜平安的主隨時隨事親自給你們平安！願主常與你們眾人同在！」',slot:'bg'}
  },
  // ── 提摩太前書 1 ──
  {
    chapter:'TIM1_1', sceneEmoji:'🕊️',
    readTime:4,
    guide:{
      intro:'這是保羅寫給他屬靈兒子提摩太的第一封信。提摩太當時牧養以弗所教會，年輕、責任重。保羅在開頭提醒他要面對教會裡的假教師，但話鋒一轉，談起自己——這個曾經逼迫教會的人，怎麼會蒙神憐憫、被神使用。第 1 章的核心，是「連最不配的人，神都還要用」。',
      outline:[
        {nodes:'1-2節', text:'問安——保羅以使徒身分寫信給「因信主作我真兒子」的提摩太'},
        {nodes:'3-11節', text:'囑咐——要對抗那些教導異端、爭辯無謂家譜的人，並說明律法的正當用途'},
        {nodes:'12-14節', text:'見證——保羅回顧自己從前褻瀆、逼迫人，卻蒙了憐憫，主的恩格外豐盛'},
        {nodes:'15-17節', text:'核心——「基督耶穌降世，為要拯救罪人」，保羅自稱罪魁，蒙憐憫成了榜樣 ✦'}
      ],
      focus:'今日情境題聚焦在 15-16節——保羅稱自己是「罪魁」卻蒙了憐憫，這份恩典是給每個覺得自己「不配」的人看的。'
    },
    verse:'「『基督耶穌降世，為要拯救罪人。』這話是可信的，是十分可佩服的。在罪人中我是個罪魁。」',
    verseRef:'—— 提摩太前書 1:15',
    scene:'保羅寫信給年輕的提摩太，談著談著，竟談起了自己——這個曾經親手逼迫教會、抓拿信徒的人。他沒有把過去藏起來，反而說：在罪人中我是個罪魁。然後他說，正是這樣的我，神還是憐憫了，還是用了。這封信一開始，就把「不配」和「蒙恩」放在同一句話裡。',
    q:'保羅說「在罪人中我是個罪魁」，卻說自己蒙了憐憫。你心裡有沒有一件事，是你覺得「神大概不會原諒這個」的？',
    choices:[
      {k:'A',text:'有，有一件事我幾乎沒跟人講過，連禱告時都會自動跳過它。'},
      {k:'B',text:'道理上我知道神會原諒，但心裡那個「我不配」的感覺一直拿不掉。'},
      {k:'C',text:'我比較難相信的不是神原諒「別人」，而是神願意原諒「我」。'},
      {k:'D',text:'老實說我沒在想原諒這件事，我連自己哪裡需要被原諒都還沒看清楚。'}
    ],
    responses:{
      A:'有一件事連禱告都會繞過去，那它在你心裡其實很重。保羅把他最不堪的過去寫進聖經裡，不是因為他不痛，是因為他發現「攤在神面前」比「藏著」輕鬆。你願不願意，今天就在心裡，第一次把那件事的名字，安靜地對神講一次？',
      B:'「道理知道、感覺拿不掉」——這幾乎是每個誠實的人都會卡的地方。憐憫不是先有感覺才成立的，保羅是先信了「這話是可信的」，感覺才慢慢跟上。下次那個「我不配」又冒出來時，試著不跟它吵，只回一句：「對，我不配，但祂還是要我。」',
      C:'這句話很多人不敢承認——相信神愛世人很容易，相信神愛「我」很難。但保羅特意說「在罪人中我是個罪魁」，就是要讓你知道：如果神連他都要，那「我」這個字裡面，一定有你。你覺得，是什麼讓你把自己排在神的憐憫之外？',
      D:'這份誠實其實很乾淨，沒有假裝。不是每個人都要從「罪疚感」進門，有些人是慢慢才看清楚自己。你不用急著生出懊悔，今天只要帶著一個問題去讀就好：神，如果有一件我還沒看見的，求你讓我看見。'
    },
    reflectionTitle:'罪魁蒙恩',
    reflection:'保羅曾經是教會最大的敵人——他抓人、逼迫信徒、看著司提反被打死。如果有誰「不配」被神使用，那應該是他。但他在這裡說，正因為這樣的我都蒙了憐憫，後來的人就有了榜樣：原來神的恩，連罪魁都接得住。\n\n你心裡有沒有一個「神大概不會用這種人」的標準？如果那個標準對保羅都不成立，它對你還成立嗎？',
    baseItem:{emoji:'🕊️',name:'憐憫的印記',desc:'「然而，我蒙了憐憫，是因耶穌基督要在我這罪魁身上顯明他一切的忍耐，給後來信他得永生的人作榜樣。」',slot:'hat'},
    bonusItem:{emoji:'🌊',name:'格外豐盛的恩',desc:'「並且我主的恩是格外豐盛，使我在基督耶穌裡有信心和愛心。」',slot:'bg'}
  },
  // ── 提摩太前書 2 ──
  {
    chapter:'TIM1_2', sceneEmoji:'🙏',
    readTime:4,
    guide:{
      intro:'提摩太前書第 2 章，保羅教導教會「禱告」這件事。他說禱告的範圍要很寬——為萬人禱告，連君王、在上位的、跟我們不同立場的人都要為他們求。因為神的心意是「願意萬人得救」，這份愛沒有把任何人排除在外。',
      outline:[
        {nodes:'1-2節', text:'要為萬人禱告，連君王和在位的也要為他們代求 ✦'},
        {nodes:'3-4節', text:'這在神面前是好的，因為神願意萬人得救、明白真道'},
        {nodes:'5-6節', text:'只有一位神、一位中保，就是為人捨命的基督耶穌'},
        {nodes:'7-8節', text:'保羅自述蒙召作外邦人的師傅；男人禱告要無忿怒爭論'},
        {nodes:'9-15節', text:'對會眾敬拜與生活的其他叮嚀'}
      ],
      focus:'今日情境題聚焦在 1-2節——保羅要我們為「萬人」禱告，特別是為在上位、跟我們立場不同的人代求。'
    },
    verse:'「我勸你，第一要為萬人懇求、禱告、代求、祝謝，」',
    verseRef:'—— 提摩太前書 2:1',
    scene:'保羅寫信給在以弗所牧養教會的提摩太。一開頭談禱告，他沒有先教人怎麼為自己求，而是把眼光拉到「萬人」——包括掌權的、在上位的。在一個立場對立、人人有敵人的時代，這份「為所有人禱告」的呼召，格外不容易。',
    q:'想一個你很難認同、甚至有點討厭的人（立場相反的、傷害過你的、你就是看不順眼的）。你願意為他禱告嗎？',
    choices:[
      {k:'A',text:'願意，我相信為他禱告會先改變我自己的心。'},
      {k:'B',text:'可以試試看，但我大概只能擠出一句「神祢看著辦」這種禱告。'},
      {k:'C',text:'理智上知道該做，情感上很抗拒，會卡在那裡禱告不出來。'},
      {k:'D',text:'老實說我做不到，要我為那個人禱告，我心裡就是過不去。'}
    ],
    responses:{
      A:'這是一個很成熟的看見——為對方禱告，往往是神先動工在我們心裡。你不必假裝已經原諒了，光是願意把他的名字帶到神面前，就是一個真實的開始。今天就試著只說一句：「神，我把他交給祢。」',
      B:'「神祢看著辦」其實已經是禱告了——你願意把這個人從你手裡放到神手裡，這比你想的更不容易。不用勉強自己說漂亮話。就照你能說出口的講，神聽得懂那句卡卡的、不情願的禱告。',
      C:'理智和情感打架，是很誠實的狀態，不是信心不夠。你不用先處理好情緒才能禱告——可以把那份抗拒本身帶進去：「神，我很不想為他禱告，這份不想，我也交給祢。」承認卡住，就是鬆動的開始。',
      D:'過不去就是過不去，這不是你的失敗，傷害是真的，你的感受也是真的。神沒有要你今天就為他祝福。也許今天能做的，只是對神說一句：「我還沒辦法為他禱告。」光是把這句話說出來，神就在那裡聽著了。'
    },
    reflectionTitle:'為萬人',
    reflection:'保羅要提摩太「第一要為萬人懇求」，連君王、在位的都包括在內——而當時的羅馬皇帝，正是逼迫教會的人。神的心意是「願意萬人得救」，這份愛沒有把任何人排除在名單外。\n\n你的禱告名單上，有沒有一個你一直跳過、不想提起的名字？如果今天願意把他放進來，哪怕只是放上去、還沒有祝福，你會寫下誰？',
    baseItem:{emoji:'📜',name:'萬人代求的禱告',desc:'「他願意萬人得救，明白真道。」',slot:'hand'},
    bonusItem:{emoji:'🕊️',name:'中保的恩典',desc:'「因為只有一位神，在神和人中間，只有一位中保，乃是降世為人的基督耶穌；」',slot:'hat'}
  },
  // ── 提摩太前書 3 ──
  {
    chapter:'TIM1_3', sceneEmoji:'🪟',
    readTime:4,
    guide:{
      intro:'提摩太前書第 3 章，保羅列出教會裡「監督」和「執事」這些服事者該有的樣子。但你仔細看那張清單——無可指責、有節制、端正、溫和、不爭競、不貪財、在教外有好名聲——其實講的不是「當官的條件」，而是一個成熟的人會長成的模樣。最後保羅用一首詩收尾：「就是神在肉身顯現」，把敬虔的核心指向了基督。',
      outline:[
        {nodes:'1-7節', text:'監督該有的樣子——無可指責、有節制、端正、溫和、不爭競、不貪財，連在信仰圈外也要有好名聲 ✦'},
        {nodes:'8-13節', text:'執事也是如此——端莊、不一口兩舌、存清潔的良心、固守真道'},
        {nodes:'14-15節', text:'教會是永生神的家，是真理的柱石和根基'},
        {nodes:'16節', text:'敬虔的奧祕——這一切的核心，是神在肉身顯現'}
      ],
      focus:'今日情境題聚焦在 7節——把「在教外有好名聲」翻成一個你我都會被問的問題：在沒人是基督徒的場合，別人會怎麼形容你這個人？'
    },
    verse:'「監督也必須在教外有好名聲，恐怕被人毀謗，落在魔鬼的網羅裡。」',
    verseRef:'—— 提摩太前書 3:7',
    scene:'保羅寫信給年輕的提摩太，談教會裡服事的人該有的樣子。寫到監督時，他多補了一句很有意思的話：這個人不只在教會裡要好，「在教外」——在那些根本沒人信主的地方——也要有好名聲。換句話說，信仰圈外的人怎麼看你，也是真實的一部分。',
    q:'在一個「沒人是基督徒」的場合（公司、社群、陌生的飯局），如果別人要形容你這個人，你猜他們會怎麼說？',
    choices:[
      {k:'A',text:'應該還行吧——溫和、好相處，至少不會讓人覺得難搞。'},
      {k:'B',text:'我在教會裡是一個樣子，在外面好像是另一個樣子，這落差讓我有點不安。'},
      {k:'C',text:'老實說我沒想過別人怎麼看我，我光是把自己顧好就很累了。'},
      {k:'D',text:'我其實滿在意口碑的，但有時候會發現，我在意的是「面子」而不是「真實的好」。'}
    ],
    responses:{
      A:'「溫和、好相處」——這正是保羅清單裡的詞（不爭競、溫和）。能讓人不覺得難搞，已經是一種安靜的見證了。今天，如果要再往前一小步，你願意對某個共事的人，多一點點主動的善意嗎？哪怕只是記得對方說過的一件小事。',
      B:'那個落差，你願意誠實看見它，已經很不容易了。保羅說「在教外有好名聲」，不是要你演得更像，而是讓裡外慢慢長成同一個人。今天，你能不能挑一個「在外面」的場合，試著用你在教會裡那個比較柔軟的自己去面對？',
      C:'光顧好自己就很累——這是很誠實的話，謝謝你說出來。其實保羅那張清單，與其說是壓力，不如說是描述一個「不必那麼用力」的人會有的樣子。今天不用想別人怎麼看你，只問一句就好：此刻的我，最需要被誰好好對待一下？',
      D:'你能分辨「面子」和「真實的好」，這個自覺本身就很珍貴。很多人一輩子卡在面子裡都不知道。今天，找一個沒人會看見、沒人會稱讚的小地方——做一件對的事，只給神看。那一次，你會嘗到「真實的好」是什麼味道。'
    },
    reflectionTitle:'教外口碑',
    reflection:'保羅列監督資格時補了一句：「在教外有好名聲」。在那個信徒是少數、隨時可能被毀謗的時代，他知道——信仰圈外的人怎麼看你，會直接影響別人怎麼看你所信的神。你的為人，是別人認識神的一扇窗。\n\n在那些沒人跟你談信仰的地方，你是個什麼樣的人？有沒有一個具體的場合，你希望自己「在外面」也能活得更像神所盼望的樣子？',
    baseItem:{emoji:'🕊️',name:'溫和的器皿',desc:'「不因酒滋事，不打人，只要溫和，不爭競，不貪財；」',slot:'hat'},
    bonusItem:{emoji:'🏛️',name:'真理的柱石',desc:'「這家就是永生神的教會，真理的柱石和根基。」',slot:'bg'}
  },
  // ── 提摩太前書 4 ──
  {
    chapter:'TIM1_4', sceneEmoji:'💪',
    readTime:4,
    guide:{
      intro:'保羅寫信給年輕的傳道人提摩太，提醒他防備那些用「禁止結婚、不准吃某些食物」來綁住人的假教導，回到真正重要的事：在敬虔上操練自己。保羅用了一個健身的比喻——敬虔不是天生的，是像肌肉一樣練出來的。最後他鼓勵被人嫌年輕、資歷淺的提摩太：別讓人看輕你，反而要活出榜樣。',
      outline:[
        {nodes:'1-5節', text:'防備假教導：有人禁止嫁娶、禁戒食物，把神所造的好東西說成不潔'},
        {nodes:'6-10節', text:'操練敬虔：操練身體益處還少，惟獨敬虔凡事都有益處，因有今生和來生的應許'},
        {nodes:'11-16節', text:'不要叫人小看你年輕，總要在言語行為上作榜樣；不要輕忽所得的恩賜，殷勤去作使人看出你的長進 ✦'}
      ],
      focus:'今日情境題聚焦在 11-16節——當你因為年輕、資歷淺、不夠格而被人看輕時，保羅說的不是「等你夠格再說」，而是「現在就活出來」。'
    },
    verse:'「不可叫人小看你年輕，總要在言語、行為、愛心、信心、清潔上，都作信徒的榜樣。」',
    verseRef:'—— 提摩太前書 4:12',
    scene:'提摩太被派去帶領一群比他年長的信徒，常常有人因為他年紀輕、資歷淺，私下不太把他當一回事。保羅沒有要他去爭一個頭銜，也沒叫他裝老成——而是告訴他：別人怎麼看是一回事，你能做的，是用你的言語、行為、愛心，一點一點讓人看見。',
    q:'你有沒有因為「年輕／資歷淺／不夠格」而被人看輕過？那時候你心裡是什麼反應？',
    choices:[
      {k:'A',text:'有，我會很想證明自己，憋著一口氣要做給他們看'},
      {k:'B',text:'有，但我會默默退到後面，覺得「算了，反正輪不到我」'},
      {k:'C',text:'老實說我也常覺得自己不夠格，是真的有點心虛'},
      {k:'D',text:'我盡量不去管別人怎麼看，把該做的做好就好'}
    ],
    responses:{
      A:'那口氣其實藏著一個渴望——你想被認真對待。這沒有錯。只是保羅給提摩太的路不是「爭一場」，而是「活出來」：言語、行為、愛心，這些不是一次證明，是慢慢被看見的。也許你不用急著贏，可以先問自己：今天，我願意在哪一件小事上，誠實地把它做好？',
      B:'退到後面的時候，心裡是不是有個聲音說「我講了也沒用」？那個聲音很真實，也很累。但保羅看著年輕的提摩太說的是「不可叫人小看你」——不是要你硬撐，是捨不得你把自己縮小。下次想退的時候，試著留在原地多待一下下，哪怕只是把心裡那句話，輕輕說出口。',
      C:'謝謝你說了實話，這比裝得很有把握難多了。其實「覺得自己不夠格」幾乎是每個被神使用的人都有過的心情，提摩太也是。敬虔不是等你夠格才開始，是邊做邊長出來的——你不必先變強，只要願意先走一小步。今天，有沒有一件你一直覺得「我不夠格做」、但其實可以試試看的小事？',
      D:'把該做的做好，這本身就是一種底氣，保羅也很看重這個。只是偶爾留意一下：不在意別人的眼光，會不會有時候也悄悄關上了「被人影響、被人鼓勵」的門？作榜樣不只是做好自己，也包括讓別人看見、被你帶動。也許可以想想：有沒有一個人，其實正在默默看著你怎麼做？'
    },
    reflectionTitle:'操練敬虔',
    reflection:'保羅用了一個很妙的比喻：操練身體益處還少，惟獨敬虔凡事都有益處。健身的人都知道，肌肉不是一天長出來的，是一次次、不完美地練出來的。敬虔也一樣——它不是「自律滿分的人」的特權，而是給願意持續、哪怕一週只動了三天的人留的位置。重點從來不是完美，是不放棄地回來。\n\n回頭看你的信仰，你是把它當成「應該會自動長好」的東西，還是願意像操練一樣，持續地、笨拙地練？如果做不到每天靈修讓你有點罪惡感，那也沒關係——今天你能回來，就已經是在操練了。哪一個小小的、做得到的習慣，是你願意這禮拜先撿起來的？',
    baseItem:{emoji:'💪',name:'操練的肌理',desc:'「只是要棄絕那世俗的言語和老婦荒渺的話，在敬虔上操練自己。」',slot:'body'},
    bonusItem:{emoji:'🌱',name:'長進的印記',desc:'「這些事你要殷勤去作，並要在此專心，使眾人看出你的長進來。」',slot:'hat'}
  },
  // ── 提摩太前書 5 ──
  {
    chapter:'TIM1_5', sceneEmoji:'👨‍👩‍👧‍👦',
    readTime:4,
    guide:{
      intro:'這一章保羅在教提摩太一件很實際的事——怎麼跟教會裡各種不同的人相處。他一開頭就給了一個很溫暖的原則：對待不同年紀的人，要像對待自己的家人一樣（勸老年人如同父親，勸少年人如同弟兄）。接著他談到怎麼照顧失去丈夫的婦女、怎麼敬重那些辛苦帶領大家的長老。整章的底色是：在信仰群體裡，我們不是陌生人，是一家人。',
      outline:[
        {nodes:'1-2節', text:'對待不同年齡的人，用家人的方式——勸老年人如同父親，勸少年人如同弟兄，勸老年婦女如同母親，勸少年婦女如同姊妹，總要清清潔潔的 ✦'},
        {nodes:'3-16節', text:'怎麼照顧那些失去倚靠的寡婦，教會與家人各自該擔起的責任'},
        {nodes:'17-21節', text:'敬重那些善於帶領、勞苦傳道的長老；處理控告與責備時，不可存成見、也不可有偏心'},
        {nodes:'22-25節', text:'按手立人不可急促，要看清楚——有些人的好與壞一眼看得出來，有些要日久才顯明'}
      ],
      focus:'今日情境題聚焦在 1-2節——保羅說，對待老年人、年輕人、長輩、同輩，都要「像對家人那樣」。這不是叫你裝親切，是換一種眼光看人：那個讓你不耐煩的長輩、那個讓你皺眉的年輕人，如果他是你爸、你弟、你媽、你妹，你會怎麼說話？'
    },
    verse:'「勸老年婦女如同母親，勸少年婦女如同姊妹；總要清清潔潔的。」',
    verseRef:'—— 提摩太前書 5:2',
    scene:'生活裡總有那麼一兩種人，特別容易踩到你的線。可能是長輩反覆的叮嚀、不停的「我這都是為你好」；可能是年輕人那種你看不懂的態度；也可能是同輩之間，那種藏在客氣底下的比較。對著別人你都還能好好說話，偏偏對「這種人」，你的耐心就是特別短。',
    q:'有沒有哪個年齡層、哪一種人，你特別容易對他失去耐心？如果把他當成自己的家人來看，你的反應會不一樣嗎？',
    choices:[
      {k:'A',text:'有，但我會提醒自己用尊重的態度，盡量把對方當家人看，好好說話。'},
      {k:'B',text:'我想先搞懂——保羅為甚麼要用「父親、弟兄、母親、姊妹」這種家人的比喻來講相處？'},
      {k:'C',text:'我知道該把對方當家人，但情緒上來的那一刻，我常常做不到，事後才後悔。'},
      {k:'D',text:'老實說，有些人我就是受不了。叫我把他當家人，我現在還真的做不到。'}
    ],
    responses:{
      A:'你願意用尊重的態度去待人，這已經是很成熟的選擇了。不過保羅這句話裡藏了一個更柔軟的東西——他沒說「要有禮貌」，他說的是「如同父親」「如同母親」。禮貌是一種距離，家人是一種靠近。對家人，我們會嘮叨、會直接、有時也會不耐煩，但底下有一份「我們是一起的」。今晚可以挑一個你最近覺得難相處的人，試著在心裡問一句：如果他是我的長輩、我的手足，我會怎麼跟他說這句話？光是換這個角度，語氣可能就軟下來了。',
      B:'這個問題問得很細——保羅大可以說「要對人客氣」，他卻偏偏用了「父親、弟兄、母親、姊妹」。為甚麼？因為在那個時代，信主的人來自四面八方，有奴隸有自由人、有老有少，彼此可能根本不熟。保羅是在重新定義這群人的關係：你們不是同一個社團的會員，你們是一家人。家人不會因為一句話不中聽就翻臉，因為底下有割不斷的連結。今晚帶著這個角度，把第 1、2 節再讀一遍，你會發現他講的不是「相處技巧」，是「你眼中的對方，到底是誰」。',
      C:'你說的這個「情緒上來那一刻就做不到」，太真實了——道理我們都懂，難的永遠是當下那幾秒。先別急著責備自己，能在事後後悔，代表你心裡其實很在乎要好好待人。保羅這句話不是一道要你當場滿分的考題，它更像一個方向：慢慢地，讓「他也是我的家人」這個念頭，比「他又來了」更先冒出來。今晚不用要求自己下次一定做到，只要記住一個畫面就好——下次情緒快上來時，先在心裡看一眼：他如果是我爸、我媽、我弟、我妹。光是多看這一眼，就已經在轉彎了。',
      D:'謝謝你這麼誠實，這種話很多人心裡有、卻不敢說出口。先講清楚：保羅這句「如同父親、如同母親」，不是在審判「你怎麼連這個都做不到」。有些人確實傷過你、踩過你的底線，受不了是有原因的，這份感受是真的，不用假裝沒事。把人當家人看，從來不是要你立刻原諒、立刻親近，那太重了。今晚你甚麼都不用勉強，只要對神誠實說一句就好：「這個人我現在真的當不了家人，我把這份受不了交給祢。」能把難關係交到神手上，本身就是一小步——剩下的，不用今晚就走完。'
    },
    reflectionTitle:'當他是家人',
    reflection:'「不可嚴責老年人，只要勸他如同父親；勸少年人如同弟兄」（5:1），保羅接著說「勸老年婦女如同母親，勸少年婦女如同姊妹」（5:2）。他在教提摩太一件很實際的事——年輕的傳道人面對年長的會友，很容易要嘛畏縮、要嘛擺出權威。保羅給的不是技巧，是一種眼光：把每一個人，都放回家人的位置上去看。對父親不會疾言厲色，對母親會多一份體貼，對手足會有一份直接卻不傷人的親近。當你把對方看成家人，你說話的方式自然就不一樣了。\n\n停一分鐘，想想你生活裡最容易失去耐心的那種人——某個年齡層、某種態度的人。如果他就是你的長輩、你的手足，你會怎麼重新看他、怎麼重新跟他說話？你今晚願意先為哪一個人，試著換上這副「家人的眼光」？',
    baseItem:{emoji:'🤝',name:'家人的眼光',desc:'「不可嚴責老年人，只要勸他如同父親；勸少年人如同弟兄；」',slot:'hat'},
    bonusItem:{emoji:'⚖️',name:'無偏心的囑咐',desc:'「我在神和基督耶穌並蒙揀選的天使面前囑咐你：要遵守這些話，不可存成見，行事也不可有偏心。」',slot:'hand'}
  },
  // ── 提摩太前書 6 ──
  {
    chapter:'TIM1_6', sceneEmoji:'⚖️',
    readTime:4,
    guide:{
      intro:'提摩太前書最後一章，保羅直接談「錢」。在一個敬虔被當成發財門路的環境裡，他提醒提摩太：真正的大利不是財富，而是「敬虔加上知足的心」。這章也囑咐富足的人不要倚靠錢財，要樂善好施。',
      outline:[
        {nodes:'1-5節', text:'提防那些把敬虔當成「得利門路」的人——表面虔誠，骨子裡是為了好處'},
        {nodes:'6-10節', text:'知足的心便是大利：我們沒有帶甚麼到世上來，也不能帶甚麼去；貪財（不是錢本身）是萬惡之根 ✦'},
        {nodes:'11-16節', text:'囑咐提摩太逃避貪婪，追求公義敬虔，為真道打那美好的仗'},
        {nodes:'17-21節', text:'囑咐今世富足的人不要倚靠無定的錢財，要在好事上富足、甘心施捨'}
      ],
      focus:'今日情境題聚焦在 6-8節——「敬虔加上知足的心便是大利」「只要有衣有食，就當知足」，談那個在這時代裡讓人「永遠覺得不夠」的焦慮。'
    },
    verse:'「只要有衣有食，就當知足。」',
    verseRef:'—— 提摩太前書 6:8',
    scene:'保羅在信末談一件很現實的事——錢。他見過有人把信仰當成發財的門路，也見過有人因為貪戀錢財，「用許多愁苦把自己刺透了」。然後他說了一句很安靜的話：我們來的時候甚麼都沒帶，走的時候也帶不走。只要有衣有食，就當知足。',
    q:'保羅說「只要有衣有食，就當知足」。在這個好像永遠覺得「還不夠」的時代，你上一次真心覺得「這樣，就夠了」，是什麼時候？',
    choices:[
      {k:'A',text:'最近有過——某個很普通的時刻，突然覺得自己擁有的其實已經很多了。'},
      {k:'B',text:'很難想起來。我好像總在追下一個目標，達到了又馬上看向更遠的地方。'},
      {k:'C',text:'老實說，我覺得「知足」聽起來很美，但我做不到——帳單和比較一直在提醒我「不夠」。'},
      {k:'D',text:'我會區分：物質上我其實夠了，但心裡那個「不夠」的聲音，跟錢沒太大關係。'}
    ],
    responses:{
      A:'那個「突然覺得已經很多了」的瞬間，其實很珍貴——它不是因為你那天得到了什麼，而是因為你那天看見了什麼。保羅說的知足就是這種看見。今天，要不要把那個時刻記下來，下次「不夠」的聲音又響起時，拿出來提醒自己？',
      B:'「達到了又馬上看向更遠」——這不是你的毛病，這幾乎是這個時代的呼吸方式。追求本身沒有錯，保羅自己也在「打那美好的仗」。只是有時候，停下來問一句會很不一樣：「我現在手上的這些，我有真的好好享受過嗎？」今天，挑一樣你早就擁有、卻一直沒空感謝的東西，多看它一眼。',
      C:'謝謝你這麼誠實。知足從來不是叫你假裝帳單不存在，也不是叫你接受不該接受的處境——保羅不是在說「窮一點才屬靈」。他要對付的，是那個無論擁有多少都喊「不夠」的焦慮。今天不用做到知足，只要做一件小事：把那個「不夠」的聲音，說給神聽一次——「我心裡一直覺得不夠，這讓我很累。」',
      D:'你摸到了這章最深的一層——保羅警告的是「貪財」，是心裡的那個追逐，不是錢本身。物質夠了，心卻還在喊餓，這是很多人不敢承認的真實。今天，要不要試著問那個聲音一句話：「你到底在怕什麼？」答案往往不是錢。'
    },
    reflectionTitle:'帶不走的',
    reflection:'保羅說「我們沒有帶甚麼到世上來，也不能帶甚麼去」。這不是叫人看輕擁有，而是把擁有放回它真正的位置——它是路上用的，不是要抓著進墳墓的。看清這一點，反而讓人鬆一口氣：原來不必把全部的安全感都壓在會帶不走的東西上。\n\n如果今晚就要兩手空空地離開，你會發現哪些一直追的東西其實沒那麼重要？又有哪些你一直忽略、卻真正帶得走的東西，值得你現在多投資一點？',
    baseItem:{emoji:'⚖️',name:'知足的心',desc:'「然而，敬虔加上知足的心便是大利了；」',slot:'hat'},
    bonusItem:{emoji:'🏃',name:'屬神之人的追求',desc:'「但你這屬神的人，要逃避這些事，追求公義、敬虔、信心、愛心、忍耐、溫柔。」',slot:'body'}
  },
  // ── 提摩太後書 1 ──
  {
    chapter:'TIM2_1', sceneEmoji:'🔥',
    readTime:4,
    guide:{
      intro:'這是保羅在獄中，寫給屬靈兒子提摩太的最後一封信的開頭。保羅快走到生命盡頭，提摩太還年輕、還在恐懼裡。保羅沒有先講大道理，而是提起一件溫暖的事——提摩太裡面那份信，是外祖母羅以、母親友妮基一代一代傳下來的。然後他輕輕地說：不要膽怯，因為你不是孤單一個人在信。',
      outline:[
        {nodes:'1-2節', text:'問安——保羅以使徒身分，寫信給「我親愛的兒子」提摩太'},
        {nodes:'3-5節', text:'感恩——保羅想念提摩太的眼淚，也想到那從外祖母、母親傳下來的「無偽之信」'},
        {nodes:'6-7節', text:'提醒——把神所給的恩賜如火挑旺起來，因為神給的不是膽怯的心，乃是剛強、仁愛、謹守 ✦'},
        {nodes:'8-12節', text:'呼召——不要以見證為恥，要為福音同受苦難；保羅自己受苦，卻不以為恥，因為「知道我所信的是誰」 ✦'},
        {nodes:'13-18節', text:'囑咐——守住純正的話語，靠聖靈牢牢守著所交託的善道'}
      ],
      focus:'今日情境題聚焦在 5-7節與 12節——在恐懼與羞辱面前，仍能因「知道所信的是誰」而把害怕託付出去；這份信，是被人一代代傳下來的。'
    },
    verse:'「因為知道我所信的是誰，也深信他能保全我所交付他的，直到那日。」',
    verseRef:'—— 提摩太後書 1:12',
    scene:'保羅這封信是在監牢裡寫的，他大概知道自己快走到盡頭了。收信的提摩太還年輕，正在恐懼和退縮裡。保羅沒有逼他堅強，反而提起一件很溫柔的事：你裡面那份信，是外祖母羅以、母親友妮基傳給你的，你不是孤單一個人在信。然後他說：我也在受苦，也會被人看不起，但我不羞愧，因為我知道我所信的是誰。',
    q:'保羅在牢裡還能說「我知道我所信的是誰」。你有沒有一件正在害怕、卻又不知道能交給誰的事？',
    choices:[
      {k:'A',text:'有，而且我已經學會把它一點一點交出去，雖然手還是會發抖。'},
      {k:'B',text:'我知道理論上可以交給神，但真的把害怕放手，對我來說好難。'},
      {k:'C',text:'我容易焦慮、容易怕，有時會覺得「會這麼怕，是不是我信得不夠」。'},
      {k:'D',text:'老實說我現在就是很怕，還沒辦法交給誰，只能先撐著。'}
    ],
    responses:{
      A:'手會發抖，但你還是交出去了——這不是不怕，是怕著還願意鬆手，這比假裝勇敢珍貴太多。保羅也是在鎖鍊裡寫下那句話的，他不是不痛，是知道「交付」的那一位接得住。今天交的時候，可以對神說一句：「我還是會抖，但我選擇相信祢接得住。」',
      B:'「知道可以、但放不了手」幾乎是每個人的真實處境。放手難，是因為那件事對你很重要，不是因為你信得差。你不用一次全放，試著只鬆開一根手指就好——今天挑那件事的一個小角落，對神說：「這一塊，我先交給祢。」',
      C:'先停一下——會怕、會焦慮，跟「信得不夠」不是同一件事。保羅說神給的不是膽怯的心，不是在罵會害怕的人，而是在說：你不用靠自己硬撐出勇敢。一個容易焦慮的人，照樣可以是有信心的人。今天試著把那句責備自己的話換掉，改成：「我很怕，但我還在這裡，這就夠了。」',
      D:'很怕、還撐著——光是你今天還在這裡，就已經是一種力量了，不是軟弱。神沒有要你現在就勇敢起來，也沒有要你馬上把它交出去。你能做的，也許只是對神說一句：「我很怕，我先把『我很怕』這件事告訴祢。」把害怕說出口，神就在那裡聽著了。'
    },
    reflectionTitle:'傳下來的信',
    reflection:'保羅在獄中提醒提摩太：你心裡那份信，是先在外祖母羅以、母親友妮基心裡的。原來信心不是憑空長出來的，是被人一代一代傳下來、活給你看的。在你最害怕、最想退縮的時候，那份從別人手裡接過來的信，會悄悄扶住你。\n\n回頭看，你的信是從誰那裡接過來的？有沒有一個人，曾經活出一種讓你想跟著信下去的樣子？如果你想得到，他叫什麼名字？',
    baseItem:{emoji:'🔥',name:'剛強的心',desc:'「因為神賜給我們，不是膽怯的心，乃是剛強、仁愛、謹守的心。」',slot:'hat'},
    bonusItem:{emoji:'🕯️',name:'無偽之信',desc:'「這信是先在你外祖母羅以和你母親友妮基心裡的，我深信也在你的心裡。」',slot:'bg'}
  },
  // ── 提摩太後書 2 ──
  {
    chapter:'TIM2_2', sceneEmoji:'🤲',
    readTime:4,
    guide:{
      intro:'保羅在監獄裡寫信給他的屬靈兒子提摩太，知道自己時日不多。這一章的核心，是「傳承」——把領受的好東西，交託給下一個忠心的人。保羅用了三個比喻：當兵的精兵、比武的選手、勞力的農夫，講的都是同一件事：忠心，是要忍耐、要堅持的，不是一時的表現。最後他留下一句安慰：就算我們軟弱失信，神仍然是可信的。',
      outline:[
        {nodes:'1-2節', text:'要在恩典上剛強，把所領受的教導交託給那忠心能教導別人的人 ✦'},
        {nodes:'3-7節', text:'三個比喻——精兵不被世務纏身、比武要按規矩、農夫先得糧食，都在講忍耐與忠心 ✦'},
        {nodes:'8-13節', text:'記念復活的基督；保羅為福音受捆綁，但神的道不被捆綁；縱然失信，神仍可信'},
        {nodes:'14-26節', text:'勸提摩太作無愧的工人，遠避虛談，溫柔待人'}
      ],
      focus:'今日情境題聚焦在 1-7節——把自己領受的好東西，忠心地交託、傳給下一個人，重點是忠心傳承，不是自己要先夠完美。'
    },
    verse:'「我們縱然失信，他仍是可信的，因為他不能背乎自己。」',
    verseRef:'—— 提摩太後書 2:13',
    scene:'保羅在牢裡寫信，知道自己快走到盡頭了。他沒有交代財產，他交代的是「把你從我這裡聽見的，再傳給下一個忠心的人」。他用精兵、比武的選手、勞力的農夫三個畫面，講同一件事：忠心是要忍耐的。然後他輕輕補上一句：就算你軟弱、失信了，神也不會因此離開你——因為他不會背叛他自己。',
    q:'你心裡有沒有一個好東西（一段信仰、一個提醒、一份愛），是你很想傳給某個人，卻覺得「我自己都做不好，哪有資格教別人」的？',
    choices:[
      {k:'A',text:'有，我心裡有個對象，只是一直在等自己「夠好」才敢開口。'},
      {k:'B',text:'我想傳，但很怕對方覺得我言行不一，乾脆就不講了。'},
      {k:'C',text:'我比較相信「以身作則」，與其用講的，不如自己默默做好。'},
      {k:'D',text:'老實說我自己都還在掙扎，根本沒想過要傳什麼給誰。'}
    ],
    responses:{
      A:'「等自己夠好」這個念頭，會讓人等一輩子。保羅在監獄裡、戴著鎖鏈，他也不是「夠好」了才交託——他是知道時間不多了，所以現在就傳。你不用等到無懈可擊，你只要願意把手裡那個好東西，先遞出去。今天可以先想一件事：那個對象，你想先跟他分享的是哪一句話？',
      B:'怕言行不一，其實是因為你很看重這件事的真實——這不是壞事。但傳承從來不是「我做到了所以我教你」，而是「我也在路上，我們一起走」。你可以很誠實地對那個人說：「這個我自己也還在學，但我覺得對你有用。」誠實本身，就是最好的言行一致。',
      C:'以身作則很珍貴，但有時候人需要的，是你親口說的那一句。默默做好，對方不一定看得懂你在做什麼；說出來，他才知道那是可以學的。你不用變成愛說教的人，只要在某個自然的時刻，把你做這件事的「為什麼」講給他聽。今天可以留意：有沒有一個適合開口的時機？',
      D:'還在掙扎，就先別急著傳什麼——這份誠實很好。保羅也不是先把自己整理好了才有資格說話，他是一邊受苦、一邊軟弱，一邊還是把好東西傳下去。也許你現在能傳的，不是答案，而是「我也在掙扎」這件事本身。今天先對神說一句：「我自己都還沒站穩，但我願意。」'
    },
    reflectionTitle:'忠心傳承',
    reflection:'保羅在生命的末了，最掛念的不是自己的安危，而是「福音有沒有人接下去」。他要提摩太把聽見的，交託給「那忠心能教導別人的人」——注意，他要的是「忠心」，不是「完美」、不是「有恩賜」、不是「夠資格」。傳承這條線能不能延續，靠的是一棒一棒願意忠心的人，而不是每一棒都很強。\n\n你會不會也常常覺得「等我自己做好了再說」？如果忠心而不是完美才是傳承的條件，那你現在手裡，有沒有一個好東西，其實已經可以開始傳出去了？你會想先傳給誰？',
    baseItem:{emoji:'🤲',name:'交託的囑咐',desc:'「你在許多見證人面前聽見我所教訓的，也要交託那忠心能教導別人的人。」',slot:'hand'},
    bonusItem:{emoji:'💪',name:'剛強的恩典',desc:'「我兒啊，你要在基督耶穌的恩典上剛強起來。」',slot:'body'}
  },
  // ── 提摩太後書 3 ──
  {
    chapter:'TIM2_3', sceneEmoji:'⚓',
    readTime:4,
    guide:{
      intro:'保羅寫信給年輕的提摩太，提醒他末後的世代人心會變得很亂、很自我。但保羅沒有停在描述混亂，而是把提摩太引回一個從小就可靠的定錨——神的話。世界再怎麼晃，這本聖經不會晃。',
      outline:[
        {nodes:'1-5節', text:'末世人心的寫照：專顧自己、有敬虔的外貌卻沒有實意。保羅誠實地說出時代的混亂'},
        {nodes:'6-13節', text:'保羅提醒那些偷進人家、迷惑人的假教師終必顯露，也坦白敬虔度日的人會受逼迫、世界越來越複雜'},
        {nodes:'14-17節', text:'轉折與出口：回到你從小所學的聖經。它是神所默示的、於人有益，能在動盪裡使你站立得穩 ✦'}
      ],
      focus:'今日情境題聚焦在 14-17節——當外面一切都在搖晃，那個從小可以倚靠、不會動搖的定錨在哪裡。'
    },
    verse:'「並且知道你是從小明白聖經，這聖經能使你因信基督耶穌，有得救的智慧。」',
    verseRef:'—— 提摩太後書 3:15',
    scene:'保羅老了，在監獄裡，世界正亂。他寫信給年輕的提摩太，沒有叫他去對抗誰、糾正誰，只說了一句很溫柔的話：別忘了你從小所學的。那些你還是孩子時就握在手裡的話，到現在還能撐住你。',
    q:'當你覺得周遭很亂、心也跟著晃的時候，你會本能地抓住什麼？',
    choices:[
      {k:'A',text:'我會想起一句經文或一首詩歌，它好像真的能穩住我。'},
      {k:'B',text:'我會找人聊，但聊完還是有點空。'},
      {k:'C',text:'老實說我什麼都抓不住，就只是硬撐過去。'},
      {k:'D',text:'我以前有過那種「被話穩住」的經驗，只是最近離得有點遠。'}
    ],
    responses:{
      A:'那句話、那首歌會冒出來，不是你記性好，是它早就住在你裡面了。下次它又浮上來的時候，停一下，把它輕輕說出口一次——讓它從腦袋走到嘴邊。',
      B:'聊完還是空，不代表你找錯人，只是有些重量人接不住。今晚睡前，試著把那個「聊完還是空」的感覺，直接講給神聽一句，哪怕只是「我還是覺得空」。',
      C:'硬撐其實很費力，你已經撐了很久了。沒有抓住什麼也沒關係，先承認「我現在抓不住」這件事本身，就已經是誠實。要不要找一節最短的經文，先放在手機螢幕上，不用懂，先放著。',
      D:'那個「被話穩住」的經驗沒有不見，它只是在等你回頭。你不用一次補回所有距離，今天先翻開一節從小就熟的經文，像回老地方一樣，讀一遍就好。'
    },
    reflectionTitle:'從小的話',
    reflection:'保羅提醒提摩太：你是從小明白聖經的。在一個越來越混亂、人人專顧自己的世代裡，保羅給的定錨不是更強的意志力，而是那本從小就陪著他的話。神的話是神所默示的，於人有益，它不隨世界搖晃。\n\n回想看看，有沒有哪一句經文、哪一個信仰的記憶，是你很小的時候就埋下的？最近這段日子，你離那個定錨是更近了，還是更遠了？今天可以做哪一件很小的事，往它靠回去一點？',
    baseItem:{emoji:'⚓',name:'心裡的定錨',desc:'「但你所學習的，所確信的，要存在心裡。」',slot:'hat'},
    bonusItem:{emoji:'📖',name:'神所默示的話',desc:'「聖經都是神所默示的，於教訓、督責、使人歸正、教導人學義都是有益的。」',slot:'hand'}
  },
  // ── 提摩太後書 4 ──
  {
    chapter:'TIM2_4', sceneEmoji:'🏁',
    readTime:4,
    guide:{
      intro:'這是保羅人生最後一封信的最後一章，寫於羅馬的監獄裡，他知道自己快要被處死了。他先鄭重囑咐提摩太要堅持傳道、無論順不順都要忠心；接著話鋒一轉，開始回顧自己的一生——「那美好的仗我已經打過了，當跑的路我已經跑盡了，所信的道我已經守住了」。但別把這想成風光的告別：這時候同伴底馬離棄了他，第一次上法庭沒有一個人來幫他。然而他說，就在那最孤單的時刻，「主站在我旁邊，加給我力量」。信的最後是一連串想念的名字和平安的祝福。',
      outline:[
        {nodes:'1-5節', text:'保羅鄭重囑咐提摩太：務要傳道，無論得時不得時都要忠心，凡事謹慎、忍受苦難、盡你的職分'},
        {nodes:'6-8節', text:'保羅回顧自己走過的路——那美好的仗已經打過、當跑的路已經跑盡、所信的道已經守住，有公義的冠冕為他存留'},
        {nodes:'9-15節', text:'交代近況：底馬貪愛世界離棄了他，只剩路加在身邊；請提摩太快來、把馬可和那件外衣帶來'},
        {nodes:'16-18節', text:'第一次上法庭沒有人來幫他、都離棄了他，但主站在他旁邊加給他力量，把他從獅子口裡救出來 ✦'}
      ],
      focus:'今日情境題聚焦在 7-8 節與 16-17 節——保羅說「那美好的仗我已經打過了」，不是站在領獎台上說的，是在獄中等死、被同伴離棄、第一次上庭沒人來幫的時候說的。重點不是「我贏了」，是「我守住了，一步一步走到了這裡」。就算狼狽、就算孤單，主一直站在旁邊。'
    },
    verse:'「那美好的仗我已經打過了，當跑的路我已經跑盡了，所信的道我已經守住了。」',
    verseRef:'—— 提摩太後書 4:7',
    scene:'保羅在監獄裡，知道自己快要被處死了。這時候，跟過他的同伴底馬離開了他，第一次上法庭時，沒有一個人站出來幫他說話。就在這樣孤單、狼狽、走到盡頭的時刻，他回頭看自己這一生，說了一句話：「那美好的仗我已經打過了，當跑的路我已經跑盡了，所信的道我已經守住了。」這不是勝利的宣言，是一個累壞了、卻一路守住了的人，終於走到了終點。',
    q:'回頭看你信主到現在走過的這段路，你會怎麼形容自己這一仗打得如何？',
    choices:[
      {k:'A',text:'有跌倒、有軟弱，但我還在，沒有離開神——這樣我願意說一聲「守住了」。'},
      {k:'B',text:'我想弄懂保羅憑甚麼這樣說——他明明在等死、被人離棄，怎麼還說這是「美好的仗」？'},
      {k:'C',text:'我不敢說自己打得好，但如果是「沒放棄、還在走」，那我大概勉強算數。'},
      {k:'D',text:'老實說我覺得我沒打好這仗。我跌太多次了，根本不敢說自己守住了甚麼。'}
    ],
    responses:{
      A:'「有跌倒、有軟弱，但我還在」——這句話比任何漂亮的見證都更接近保羅的意思。注意他說的是「守住了」，不是「我贏了」、不是「我做得很好」。守住，是在一切想讓你放手的力量底下，你還抓著沒鬆手。你跌倒過、軟弱過，但你沒走，這就是守住。今晚可以對神說一句很實在的話：「我這一路跌跌撞撞，但我還在祢這裡，謝謝祢一直沒放開我的手。」',
      B:'這個問題問到核心了——保羅說「美好的仗」的時候，處境一點都不美好：他在牢裡等死，底馬離棄了他，上法庭沒人來幫。答案藏在 17 節：「惟有主站在我旁邊，加給我力量。」這仗之所以「美好」，不是因為過程順利、結局風光，是因為從頭到尾有主陪著走。所以「打過了」的重點不在戰績，在那個「陪你打完」的人。今晚帶著這個角度，把 7 節和 17 節連著讀一遍，你會聽見一個累壞了卻不孤單的人的聲音。',
      C:'「沒放棄、還在走」——你知道嗎，這正是保羅整句話的重量所在。他用的詞是「跑盡了」，不是「跑贏了」；是「守住了」，不是「守得漂亮」。能一路走到這裡、沒有掉頭離開，這件事本身就不簡單，不需要你再加上「打得好不好」去評分。今晚不必逼自己交出一份漂亮成績單，只要對神說：「我走得不好看，但我還在路上，求祢繼續陪我走。」這一句，神聽得懂。',
      D:'謝謝你這麼老實。「我覺得我沒打好這仗」——願意說出這句話，需要勇氣，而且我想先把一件事跟你說清楚：保羅說這話的時候，旁邊不是一群為他鼓掌的人，是一個離棄他的同伴和一個沒人來幫的法庭。他靠的也不是自己有多強，是「主站在我旁邊，加給我力量」。所以「守住」從來不是「我夠好」，是那位陪你走的主夠信實。你跌很多次、不敢說守住了甚麼，這都沒有把你踢出這條路——你還在這裡讀這段，本身就是還沒放手的證據。今晚甚麼都不用結算，只跟神說一句：「我覺得我打得很糟，但我把這個跌跌撞撞的我，交給祢。」'
    },
    reflectionTitle:'守住了',
    reflection:'保羅寫「那美好的仗我已經打過了，當跑的路我已經跑盡了，所信的道我已經守住了」（4:7）的時候，正坐在羅馬的監牢裡等候處死。緊接著的幾節說得很清楚：底馬貪愛世界離棄了他（4:10），第一次上法庭「沒有人前來幫助，竟都離棄我」（4:16）。這不是一個功成名就的人在台上回顧輝煌，是一個被同伴離棄、孤單赴死的人，在盡頭回頭看，承認自己一路守住了。而他守得住的真正原因在 4:17——「惟有主站在我旁邊，加給我力量」。重點從來不是「我贏了」，是「我沒放手，因為有主陪著我走到這裡」。\n\n停一分鐘，誠實地回頭看你信主到現在走過的路。你不用先給自己打一個漂亮的分數，也不用假裝這一仗打得好看。如果你覺得自己跌太多、不敢說守住了甚麼，那更要把這段話聽進去：守住，靠的不是你夠強，是那位一直站在你旁邊的主。今晚，你願意怎麼跟他說你這一路走來的感受？',
    baseItem:{emoji:'🤝',name:'旁邊的同在',desc:'「惟有主站在我旁邊，加給我力量，使福音被我盡都傳明，叫外邦人都聽見；我也從獅子口裡被救出來。」',slot:'bg'},
    bonusItem:{emoji:'👑',name:'公義的冠冕',desc:'「從此以後，有公義的冠冕為我存留，就是按著公義審判的主到了那日要賜給我的；不但賜給我，也賜給凡愛慕他顯現的人。」',slot:'hat'}
  },
  {
    chapter:'TIT1', sceneEmoji:'🪨',
    readTime:3,
    guide:{
      intro:'提多書是保羅寫給同工提多的信。保羅把提多留在克里特島，要他把教會「沒有辦完的事」整理好，並在各城設立長老。前半是長老、監督該有的品格；後半警告一種假教師——他們嘴上說認識神，做出來的事卻完全相反，還用敬虔的外表牟利。',
      outline:[
        {nodes:'1-4節', text:'問安——神的僕人、耶穌基督的使徒保羅，寫給共信之道作他真兒子的提多'},
        {nodes:'5-9節', text:'設立長老的品格——監督既是神的管家，必須無可指責，不任性、不貪財，堅守所教真實的道理'},
        {nodes:'10-14節', text:'警告假教師——有許多人說虛空話欺哄人，因貪財敗壞人的全家，要嚴嚴地責備'},
        {nodes:'15-16節', text:'表裡的落差——他們說是認識神，行事卻和他相背，在各樣善事上是可廢棄的 ✦'}
      ],
      focus:'今日情境題聚焦在 16 節——誠實看看自己「相信的」和「活出來的」之間，那段距離有多遠。'
    },
    verse:'「他們說是認識神，行事卻和他相背；本是可憎惡的，是悖逆的，在各樣善事上是可廢棄的。」',
    verseRef:'—— 提多書 1:16',
    scene:'保羅在克里特島看到一種人：他們很會講屬靈的話，開口就是「我認識神」，可是日子怎麼過、怎麼對人，卻跟嘴上說的完全對不起來。保羅沒有要提多去戳破誰，而是提醒整個教會——信仰真不真，最後不是看你說了什麼，是看你活成什麼樣子。',
    q:'你心裡有沒有某一塊，是「相信的」跟「真的活出來的」差得有點遠的？',
    choices:[
      {k:'A',text:'有——有些事我講得頭頭是道，但自己其實做不太到，想起來會心虛。'},
      {k:'B',text:'好像還好——不過真要我細看，可能是我不太敢看那麼仔細。'},
      {k:'C',text:'老實說我懶得對自己這麼誠實，這樣看下去太累了。'},
      {k:'D',text:'我比較常拿這把尺去量別人——量自己的時候手就軟了。'}
    ],
    responses:{
      A:'會心虛，其實是好事——代表你心裡那把尺還沒鈍掉。保羅講這段不是要你羞愧，是要你把那塊「說得到做不到」的地方，從藏起來變成可以攤開來面對。今天先挑一件最小的，對神說一句：「這件事我說的比做的多，我想讓它們靠近一點。」',
      B:'「不敢看那麼仔細」這句話本身就已經很誠實了。我們常常怕一細看，就會發現自己沒有想像中那麼好。但神看你不是要扣分，是要陪你看。今天能不能只挑一個角落，輕輕問自己一句：「這裡，我是真的，還是裝的？」',
      C:'會累是真的——一直審視自己像永遠交不完的作業。保羅這段其實不是要你拷問自己到精疲力盡，假教師的問題是「裝」，不是「不完美」。今天不用大掃除，只要一個很小的動作：對一個人，把你原本想包裝的話，講得老實一點點。',
      D:'這個觀察很準——量別人的時候眼睛特別利，量自己就突然近視。這幾乎是每個人的本能，你能看見它，已經比很多人前面了。今天試試把那把尺轉個方向：「同一件事，如果是我做的，我會怎麼替自己解釋？」然後把那份體諒，留一點給自己，也留一點給別人。'
    },
    reflectionTitle:'說與做',
    reflection:'保羅描述的假教師，毛病不在「不夠完美」，而在「表裡不一」——說是認識神，行事卻和他相背，還用敬虔的外表牟利。他要提多守住的，不是一份「夠不夠格」的考核表，而是信仰能不能老老實實地落到日子裡。\n\n今天不必跟那些假教師比，也不必拿長老的品格清單來打分數。只問自己一個誠實的問題：有沒有一件事，是我「相信」很久了，卻一直沒讓它「活出來」？把它寫下來——不是為了自責，是為了讓說的和做的，今天起靠近一步。',
    baseItem:{emoji:'📖',name:'持守真道的口',desc:'「堅守所教真實的道理，就能將純正的教訓勸化人，又能把爭辯的人駁倒了。」',slot:'hand'},
    bonusItem:{emoji:'🕊️',name:'無謊言的神',desc:'「盼望那無謊言的神在萬古之先所應許的永生，」',slot:'hat'}
  },
  {
    chapter:'TIT2', sceneEmoji:'💞',
    readTime:4,
    guide:{
      intro:'保羅繼續教提多怎麼牧養克里特島的教會。這一章先是一連串很具體的叮嚀：對老年人、老年婦人、少年婦人、少年人、還有當時社會裡作僕人的，各自該活出怎樣的樣子。然後話鋒一轉，講出全章的核心——「神救眾人的恩典已經顯明出來」，正是這恩典在教我們過自守、公義、敬虔的生活。重點不是一堆規矩在壓著你，是恩典在你裡面教你；而你怎麼活，會直接影響別人怎麼看這位救主。',
      outline:[
        {nodes:'1-5節', text:'保羅請提多按各人的身分勸勉：老年人要有節制、自守，老年婦人舉止恭敬、用善道教訓人，好指教少年婦人愛丈夫愛兒女、料理家務、待人有恩'},
        {nodes:'6-10節', text:'勸少年人要謹守；提多自己凡事要作善行的榜樣、言語純全無可指責；當時作僕人的要忠誠、不私拿東西——這些都是為了「凡事尊榮我們救主－神的道」'},
        {nodes:'11-12節', text:'全章的心臟：神救眾人的恩典已經顯明出來，正是這恩典在教訓我們除去不敬虔，在今世過自守、公義、敬虔的生活 ✦'},
        {nodes:'13-15節', text:'我們一邊這樣活、一邊等候耶穌基督榮耀顯現；他為我們捨了自己、贖我們、潔淨我們，要我們作他熱心為善的子民'}
      ],
      focus:'今日情境題聚焦在 11-14 節——保羅前面講了一長串「該怎麼活」，但他沒有把這些當成壓人的規矩。他在 11 節掀開底牌：這一切的源頭，是「神救眾人的恩典已經顯明出來」，是恩典在「教訓我們」。所以今天問的不是「你守規矩了沒」，而是：在你真實的處境裡，那種出於被愛、被恩典推著走的誠實，長什麼樣子？'
    },
    verse:'「因為神救眾人的恩典已經顯明出來，教訓我們除去不敬虔的心和世俗的情慾，在今世自守、公義、敬虔度日，」',
    verseRef:'—— 提多書 2:11-12',
    scene:'保羅給克里特島的提多寫信，前面細細交代了各種人該活出的樣子，聽起來像一長串要求。然後他停下來，講出這一切背後真正的動力：「因為神救眾人的恩典已經顯明出來。」不是規矩在逼我們變好，是恩典先臨到我們，然後在我們裡面慢慢教我們，怎麼在這個世界誠實、乾淨地活。',
    q:'在你真實的生活裡，有沒有哪一個地方，是你想活得更誠實、更乾淨，但很難？想想看，如果這不是規矩在壓你，而是有人已經先愛了你、想陪你慢慢來，那會差在哪？',
    choices:[
      {k:'A',text:'有一件事我一直想做對，以前覺得是該守的本分，現在好像能理解，這比較像是被愛之後自然想回應。'},
      {k:'B',text:'我想弄懂「恩典教訓我們」是什麼意思——不是規矩，那到底是什麼東西在推著人改變？'},
      {k:'C',text:'我大概知道誠實是好的，但老實說我多半還是靠「我應該」在撐，不是因為感受到什麼恩典。'},
      {k:'D',text:'老實說我現在的處境，光是撐住就很難了，「自守、公義、敬虔」這些字離我好遠。'}
    ],
    responses:{
      A:'你描述的這個轉變，正是保羅整章想說的——同一件事，從「我必須」變成「我想回應」，差別不在那件事本身，而在你心裡的源頭換了。11 節說恩典「已經顯明出來」，是先發生的事；你的誠實是後來的回應，不是換取愛的條件。這很珍貴，請別小看它。今晚可以對神說一句很具體的話：「這件事我以前是硬撐的，現在我想因為祢先愛了我，慢慢把它活對。」',
      B:'這個問題問得很好，而且答案就藏在這幾節裡。「恩典教訓我們」這個「教訓」，不是拿著鞭子在後面趕，比較像一個你深愛、也深知道愛你的人，在你身邊一點一點地影響你——你會因為不想辜負這份愛，自己慢慢調整。14 節說得更清楚：他「為我們捨了自己」，是這份捨命的愛在裡面動工，不是條文在外面施壓。今晚帶著一個問題慢慢想：如果我相信有人已經為我付出到這個地步，我最想先誠實面對的，會是哪一件事？',
      C:'謝謝你這麼誠實，「靠我應該在撐」這句話，其實很多認真的人都是這樣，包括很愛神的人。保羅不是要你否定「我應該」，而是想讓你知道，在那個「應該」的底下，還有一層更穩的東西——是神的恩典先臨到你，你才有力氣撐。撐久了會累，是因為只記得責任、忘了自己是被愛的。今晚不用勉強自己馬上「有感覺」，只要試著對神說一句：「我一直在硬撐，求祢讓我重新感受到，我是被祢愛著的，不只是被要求的。」',
      D:'我聽見了，謝謝你願意說出「光是撐住就很難了」這句話。先說清楚一件事：保羅這段話不是要再壓你一個擔子，更不是要你在難處裡假裝自己很敬虔。如果「自守、公義、敬虔」這些字現在離你好遠，那很正常，這段話此刻對你的處境也許先不適用，沒關係。我更想讓你聽見的是 14 節——「他為我們捨了自己」。在你撐不太住的時候，重點不是你要再做到什麼，而是有一位已經為你捨命的主，正抓著你。今晚什麼都不用達成，只跟他說一句：「我現在很難，我先不談活得多好，我只想知道祢還在。」'
    },
    reflectionTitle:'恩典先到',
    reflection:'提多書第2章前面有一長串很具體的叮嚀，對老年人、老年婦人、少年人，還有當時社會處境裡作僕人的，各自說該怎麼活。如果只讀這些，很容易以為基督信仰就是一套行為規範。但保羅在 11 節按下了真正的開關：「因為神救眾人的恩典已經顯明出來，教訓我們除去不敬虔的心和世俗的情慾，在今世自守、公義、敬虔度日」（2:11-12）。順序很重要——恩典「已經顯明」是先發生的，我們的改變是被這恩典「教訓」出來的回應。14 節說明這恩典的具體模樣：「他為我們捨了自己」。不是規矩在外面逼你，是捨命的愛在裡面教你。\n\n停一分鐘，想想你生活裡那個一直想活得更誠實、卻很難的地方。你是不是常常用「我應該」在硬撐？如果今晚換一個源頭——不是因為怕做不夠好，而是因為有一位已經為你捨了自己的主，正陪著你慢慢來——你會想先把哪一件事，誠實地交給他？',
    baseItem:{emoji:'💞',name:'捨己的恩典',desc:'「他為我們捨了自己，要贖我們脫離一切罪惡，又潔淨我們，特作自己的子民，熱心為善。」',slot:'hat'},
    bonusItem:{emoji:'🌅',name:'盼望的顯現',desc:'「等候所盼望的福，並等候至大的神和我們救主耶穌基督的榮耀顯現。」',slot:'bg'}
  },
  {
    chapter:'TIT3', sceneEmoji:'🕊️',
    readTime:3,
    guide:{
      intro:'提多書最後一章，保羅交代提多怎麼教導信徒「在世上怎麼活」——順服掌權的、預備行善、不毀謗人、向眾人溫柔。然後筆鋒一轉，講出全卷最溫暖的一段：我們從前也是無知、悖逆、被各樣私慾捆綁的人，但神救了我們，不是因我們做得好，乃是照他的憐憫。',
      outline:[
        {nodes:'1-2節', text:'怎麼待人——順服作官掌權的、預備行善、不毀謗、不爭競、向眾人大顯溫柔 ✦'},
        {nodes:'3-7節', text:'我們從前也一樣——無知悖逆受迷惑；是神的恩慈和憐憫救了我們，不是因我們所行的義'},
        {nodes:'8-11節', text:'勸提多把這些事講明，要遠避無益的辯論紛爭；分門結黨的人警戒過一兩次就棄絕'},
        {nodes:'12-15節', text:'保羅的私人交代——打發同工、為西納和亞波羅送行、學習正經事業、問安'}
      ],
      focus:'今日情境題聚焦在 1-2 節，錨在 3-5 節——當你想對一個人嚴厲、想瞧不起誰時，記得「我從前也是這樣，是憐憫救了我」。'
    },
    verse:'「他便救了我們；並不是因我們自己所行的義，乃是照他的憐憫，藉著重生的洗和聖靈的更新。」',
    verseRef:'—— 提多書 3:5',
    scene:'保羅快寫完這封信了。他叫提多教導信徒怎麼在外人面前活——不要毀謗人、不要跟人爭、向所有人溫柔。但他沒有把信徒擺在道德高地上，反而立刻補一句：我們從前也是無知悖逆、被各樣私慾捆綁的人。一樣可恨、一樣彼此相恨。是神救了我們，不是因為我們夠好。',
    q:'想想最近一個讓你「打從心裡瞧不起」或「特別想嚴厲對待」的人——是什麼讓你覺得自己站得比他高？',
    choices:[
      {k:'A',text:'他做的事我絕對做不出來，我跟他不一樣，這點我很確定。'},
      {k:'B',text:'我嘴上沒說，但心裡確實在打分數——而且常常給人不及格。'},
      {k:'C',text:'我知道不該瞧不起人，但「我從前也一樣」這種話，我講不出口，太假了。'},
      {k:'D',text:'老實說我沒在想這些，誰惹到我我就煩誰，沒那麼多反省。'}
    ],
    responses:{
      A:'「我跟他不一樣」——這句話我們都說過。但保羅把自己跟最不堪的人放在同一句裡：「我們從前也是無知、悖逆、受迷惑。」他不是裝謙虛，是真的記得自己被救之前的樣子。今天可以試試這句：「我跟他的差別，不是我比較好，是我先被救了。」',
      B:'心裡默默打分數，其實是很多人共同的祕密——不說出口，但分數一直在算。保羅沒有罵這件事，他只是提醒：那位被你打不及格的人，神是「照他的憐憫」救人的，不是照分數。今天可以對神說一句：「我心裡給某某人打的那個分數，求你幫我放下。」',
      C:'你不想講假話，這份誠實很難得——很多人「我也一樣」掛在嘴上，心裡根本不信。先不急著講出口，先讓它變成真的。今天可以問自己一個問題：「我被恩典救之前，是什麼樣子？」——想起來了，那句話就不假了。',
      D:'這個誠實很痛快，至少你沒假裝自己很屬靈。誰惹你你就煩誰，這是人之常情。只是煩著煩著，人會越來越硬。今天不用勉強原諒誰，只要記得一件事就好：你也曾經是「那個讓人很煩的人」，而神沒有放棄你。'
    },
    reflectionTitle:'我也一樣',
    reflection:'保羅在勸信徒對人溫柔、不毀謗之後，立刻把自己也擺進去：「我們從前也是無知、悖逆、受迷惑……」他沒有站在乾淨的地方對髒的人說教。他記得自己也是被救上岸的，所以對還在水裡的人，他只有憐憫，沒有鄙視。\n\n今天誠實地想一個人——那個你心裡偷偷瞧不起、或一想到就有氣的人。如果神對待你，是「照他的憐憫」而不是照你配不配——那你打算怎麼對待他？',
    baseItem:{emoji:'🕊️',name:'溫柔的器皿',desc:'「不要毀謗，不要爭競，總要和平，向眾人大顯溫柔。」',slot:'body'},
    bonusItem:{emoji:'⛓️',name:'蒙憐憫的記號',desc:'「我們從前也是無知、悖逆、受迷惑、服事各樣私慾，和宴樂，常存惡毒嫉妒的心，是可恨的，又是彼此相恨。」',slot:'hat'}
  },
  {
    chapter:'PHM1', sceneEmoji:'⛓️',
    readTime:3,
    guide:{
      intro:'腓利門書是保羅最短、也最私人的一封信——全卷只有一章 25 節，不是寫給教會，是寫給一個人。事情的背景很沉重：腓利門是個有錢人，家裡蓄奴；他的一個奴隸阿尼西謀逃跑了，輾轉跑到坐牢的保羅身邊，在那裡信了主。按當時羅馬的法律，逃跑的奴隸抓回去可以被烙印、甚至處死。保羅卻寫了這封信，請腓利門收他回去——而且不是當回奴隸，是當「親愛的兄弟」（v.16）。這封信沒有正面廢除奴隸制，但它在腓利門的家門口放了一顆炸彈：當福音把一個人從「財產」變回「弟兄」，主奴關係還站得住嗎？',
      outline:[
        {nodes:'1-7節', text:'問安與感謝——為基督被囚的保羅寫信給腓利門，先感謝他的愛心，說眾聖徒的心因他得了暢快'},
        {nodes:'8-14節', text:'保羅的求情——他不用使徒權柄吩咐，寧可憑愛心求；阿尼西謀是他在捆鎖中所生的兒子，他本想留下他，卻不願勉強腓利門'},
        {nodes:'15-18節', text:'不再是奴僕，乃是弟兄——求腓利門收納阿尼西謀如同收納保羅自己；阿尼西謀若虧負了他、欠了他甚麼，都記在保羅的帳上 ✦'},
        {nodes:'19-25節', text:'保羅親筆擔保——「我必償還」，並提醒腓利門連他自己也虧欠於保羅；末了託付、問安、祝福'}
      ],
      focus:'今日情境題聚焦在 15-18節——保羅替一個破裂的主奴關係出面，求對方把曾經的「財產」當成弟兄收回去，還自願替對方的虧負買單。'
    },
    verse:'「不再是奴僕，乃是高過奴僕，是親愛的兄弟。」',
    verseRef:'—— 腓利門書 1:16',
    scene:'阿尼西謀是腓利門家的奴隸——在那個時代，奴隸是「財產」，不是「人」。他逃跑了，這是死罪等級的事。後來他遇見坐牢的保羅，信了主。保羅大可以替他求個從寬發落就好，但他求的遠不只這個：他求腓利門收他回去時，「不再是奴僕，乃是高過奴僕，是親愛的兄弟」。保羅沒有假裝這段關係沒裂過、沒有說「算了既往不咎」，他知道阿尼西謀真的虧負過腓利門。他做的是另一件事——「他若虧負你，或欠你甚麼，都歸在我的帳上」。福音在這裡做的，是把一個人從「財產」還原成「弟兄」，並且讓中間有人願意替那道裂痕買單。',
    q:'你心裡有沒有一個人，是你很難再用「平等的、把他當人」的眼光去看的——可能你曾被他虧負，可能你們之間有一道很難跨的權力或身分落差？',
    choices:[
      {k:'A',text:'有，而且我知道問題不在他做了什麼，是在我心裡早就把他「歸類」了——歸到某一格，就懶得再認真看他這個人。'},
      {k:'B',text:'有一個人確實虧負過我，我沒有恨他，但要我把他當「親愛的」，太遠了，我做不到。'},
      {k:'C',text:'我比較像那個「欠人帳」的阿尼西謀——我知道我虧負過誰，只是一直沒勇氣面對，怕對方不肯收我。'},
      {k:'D',text:'老實說，有些關係我根本不想修復，也不覺得非修不可。硬要我去和好，我會抗拒。'}
    ],
    responses:{
      A:'把人「歸類」是我們省力氣的方式——歸到某一格，就不用每次重新認識他了。但保羅做的恰恰相反：他逼腓利門把阿尼西謀從「逃奴」那一格，移到「親愛的兄弟」那一格。這很費力，因為要重新看一個你以為早就看懂的人。今天不必移動整個人，先挑那個被你歸類的人，在心裡補一句你一直沒承認的話：「其實我不太認識現在的他。」承認這一句，格子就鬆了一點。',
      B:'「我沒有恨他，但要當親愛的，太遠了」——這句話很誠實，也很重要。保羅沒有要求腓利門「假裝沒事」，他承認阿尼西謀真的虧負過人（v.18）。從「被虧負」到「親愛的」中間，隔著一段不能跳過的路，有些人走得完，有些人需要很久，有些人需要先立界線才走得動。今天你不必走到「親愛的」，只走到一句你說得出口的就好：「我還沒辦法當你親愛的，但我願意先不把你當敵人。」走得到這裡，已經是真的在走。',
      C:'你看見了一個很多人看不見的角度——這封信不只是寫給「該不該原諒人」的腓利門，也是寫給「怕不被收回去」的阿尼西謀。他逃過、虧負過，卻還是回去了，因為有保羅說「都歸在我的帳上」。你不必獨自扛著那筆帳去面對對方。今天，先把那個名字、那件你虧負過的事，悄悄對神說出口：「這件事我一直不敢面對，我先在祢面前承認。」承認，是回去的第一步。',
      D:'「我不想修復，也不覺得非修不可」——謝謝你說了實話，這比勉強自己說「我願意和好」要誠實太多。要說清楚：保羅在這封信裡求的是腓利門，神從不靠「逼你和好」來愛你。有些關係需要時間，有些需要界線，有些這輩子可能都修不回來，這都不等於你信得不夠。今天你完全不必處理那段關係，只問自己一個問題就好：「我抗拒的，是這個人，還是『被要求一定要原諒』這件事？」分清楚這兩個，你心裡會鬆一點。'
    },
    reflectionTitle:'歸在我帳上',
    reflection:'腓利門書是保羅替一個逃跑的奴隸寫的求情信。阿尼西謀曾是腓利門的「財產」，逃跑、可能還虧負了主人，按律法回去凶多吉少。但保羅求腓利門收他回去時「不再是奴僕，乃是高過奴僕，是親愛的兄弟」（v.16），又說「他若虧負你，或欠你甚麼，都歸在我的帳上」（v.18）。這封短信沒有喊口號廢除奴隸制，卻做了更狠的一件事——它把一個被當成物品的人，還原成弟兄，並且讓一位中保自願替那道裂痕買單。這正是福音的形狀：有人替你欠的帳簽了名。\n\n今天，想一個你心裡那道難跨的關係——也許你是被虧負的那個，也許你才是欠帳的那個。你不必假裝裂痕不存在，也不必逼自己馬上和好。只誠實地問神一個問題：在這段關係裡，我最害怕面對的那一句話是什麼？把它寫下來，半句也好。神讀得懂還沒說完的話。',
    baseItem:{emoji:'✉️',name:'求情的書信',desc:'「你若以我為同伴，就收納他，如同收納我一樣。」',slot:'hand'},
    bonusItem:{emoji:'🧾',name:'歸我帳上的擔保',desc:'「他若虧負你，或欠你甚麼，都歸在我的帳上；」',slot:'bg'}
  },
  {
    chapter:'HEB1', sceneEmoji:'🕊️', readTime:4,
    guide:{
      intro:'希伯來書一開頭就是一句大宣告：神一直都在說話。從前他藉著一個又一個先知，一點一點地對人說；到了如今這末後的日子，他親自藉著「兒子」對我們說話。這位兒子，就是那位創造世界，又用他的話托住萬有的主。',
      outline:[
        {nodes:'1-3節', text:'神開口說話了。從前藉先知，如今藉兒子。這位兒子是神榮耀的光輝，神本體的真像，托住萬有，也親自俯身向人說話。 ✦'},
        {nodes:'4-9節', text:'這位兒子遠超過天使。神從來沒有對任何天使說「你是我的兒子」，卻對子說「神啊，你的寶座是永永遠遠的」。'},
        {nodes:'10-14節', text:'天地都會像舊衣服一樣改變，唯有他永不改變，年數無窮。天使不過是服役的靈，奉差遣服事那將要承受救恩的人。'}
      ],
      focus:'今日情境題聚焦在 1-3節——那位托住萬有的，正親自開口向你說話，而你有沒有在聽。'
    },
    verse:'「就在這末世藉著他兒子曉諭我們；又早已立他為承受萬有的，也曾藉著他創造諸世界。」',
    verseRef:'—— 希伯來書 1:2',
    scene:'從前神說話，要透過一位又一位先知，隔著好幾層傳到人耳邊。但這封信一開頭就說，如今神不再隔著誰了，他親自藉著兒子，直接對你我說話。那位托住整個宇宙的主，竟然願意俯下身來，對一個渺小的你開口。',
    q:'如果神真的此刻就在對你說話，你覺得自己最近，有在聽嗎？',
    choices:[
      {k:'A', text:'有，我最近確實感覺神在跟我說些什麼'},
      {k:'B', text:'好像有，但我太忙了，常常沒空好好聽'},
      {k:'C', text:'老實說我聽不到，甚至不太確定他在不在'},
      {k:'D', text:'我比較怕聽到，怕他要我去做我做不到的事'}
    ],
    responses:{
      A:'能感覺到神在說話，是很珍貴的。那不一定是大事，可能只是一句經文忽然有了重量，或心裡某個念頭格外清楚。今天可以試著回他一句：「我聽見了，謝謝你還願意對我說話。」',
      B:'神不嫌你忙，他只是一直在那裡，等你停下來的那一刻。不用等到很有空，很屬靈才聽得到。今天就在最忙的縫隙裡，留三十秒問一句：「主啊，現在這一刻，你想對我說什麼？」',
      C:'聽不到，不確定他在不在，這份誠實神都看得見，他不會因此走開。有時候不是他沒說話，是聲音被太多噪音蓋住了。你不必假裝聽得到，可以就這樣對他說：「如果你真的在，我願意被你找到。」',
      D:'會怕，是因為你把神想成一個不斷對你提要求的人。但這一章說的那位，是先俯下身來，親自對你說話的主——他靠近你，不是為了壓垮你。今天可以對他說一句心裡話：「我怕聽到你，但我更不想錯過你。」'
    },
    reflectionTitle:'他向你說話',
    reflection:'希伯來書的作者在開頭就鋪了一個對比：從前神藉著眾先知「多次多方地」說話，那是片片段段，隔了好幾手的。如今神藉著兒子說話，是親自，是直接，是面對面的。寫信的人要讓這群正在動搖，想放棄信仰的讀者重新看見——對他們說話的，不是一個遙遠的概念，而是那位托住萬有，又願意俯身就近他們的主。\n\n你心裡，是不是也常覺得神離得很遠，遠到他的話傳到你這裡早就模糊了？如果今天有一句話，一節經文，一個念頭，是神想親自對你說的，你覺得會是什麼？你願意先安靜下來，給他一個對你說話的機會嗎？',
    baseItem:{emoji:'📜', name:'曉諭的話語', desc:'「神既在古時藉著眾先知多次多方地曉諭列祖，」', slot:'hand'},
    bonusItem:{emoji:'✨', name:'本體的真像', desc:'「他是神榮耀所發的光輝，是神本體的真像，常用他權能的命令托住萬有。」', slot:'hat'}
  },
  {
    chapter:'HEB2', sceneEmoji:'🤲', readTime:4,
    guide:{
      intro:'希伯來書第2章先給一個慎重的提醒：這麼大的救恩，別讓它從我們指縫間漏掉，隨流失去。然後筆鋒一轉，講到一件溫柔的事——耶穌甘願成為比天使小一點的，親自走過死亡，凡事與我們一樣，好成為一位真懂我們的大祭司。',
      outline:[
        {nodes:'1-4節', text:'作者鄭重提醒：不要隨流失去這麼大的救恩。這不是威脅，是因為神太鄭重，不想失去你。'},
        {nodes:'5-9節', text:'耶穌成為比天使小一點的，為人人嘗了死味，受死的苦卻得了尊貴榮耀為冠冕。'},
        {nodes:'10-13節', text:'救我們的元帥因受苦難得以完全，祂稱我們為弟兄，不以為恥。'},
        {nodes:'14-18節', text:'祂親自成了血肉之體，凡事與弟兄相同，作慈悲忠信的大祭司，搭救受試探的人。 ✦'}
      ],
      focus:'今日情境題聚焦在 14-18節——有一位真的懂你此刻的難，因為祂也走過。'
    },
    verse:'「他自己既然被試探而受苦，就能搭救被試探的人。」',
    verseRef:'—— 希伯來書 2:18',
    scene:'有些苦說出來，怕別人只會給建議，卻沒真的懂過。希伯來書說，有一位大祭司不是隔著距離同情你——祂親自成了血肉之體，被試探過，受過苦，所以祂搭救你的時候，是從裡面懂的。',
    q:'當你正走在一段很難的路上，最讓你撐得住的，是哪一種「被懂」？',
    choices:[
      {k:'A', text:'有人真的也走過同樣的苦，他懂'},
      {k:'B', text:'知道神沒有走開，祂在'},
      {k:'C', text:'老實說我現在沒感覺被誰懂，很孤單'},
      {k:'D', text:'我還在懷疑，神真的懂我這種具體的難嗎'}
    ],
    responses:{
      A:'「他也走過」這四個字，有時候比一百句安慰都有力量。耶穌正是這樣的一位——祂被試探過，受過苦，不是站在岸上喊你加油。今天如果有一個也走過這條路的人，你願不願意傳一句話給他，就說「我最近也在走這段，想到你」？',
      B:'你抓住了最穩的那根繩子——不是感覺，是「祂在」這個事實。即使路還是難，祂沒走開。今晚睡前，可以對祂說一句很短的：「我知道你在，請陪我走過今天。」',
      C:'孤單的時候硬說「我被懂」，反而更累。你不用假裝。希伯來書裡那位大祭司，恰恰是為了「沒人懂」的時刻來的——祂嘗過被離棄的味道。要不要先不急著找誰懂你，就把這句孤單，原原本本說給祂聽：「我現在很孤單，沒人懂。」',
      D:'會問「祂真的懂我這種具體的難嗎」，代表你沒有用客套話打發自己，這很誠實。聖經的回答是：祂不是抽象地懂，是親自成了血肉之體，被試探，受過苦地懂。你可以把心裡最具體的那個難，挑一件，直接問祂：「這件事，你真的懂嗎？」把懷疑帶到祂面前，本身就是一種靠近。'
    },
    reflectionTitle:'祂也走過',
    reflection:'希伯來書第2章說，耶穌「凡事該與他的弟兄相同」，親自成了血肉之體，被試探而受苦。祂不是隔著玻璃看你流淚的神，而是走進來，和你一樣經歷過軟弱與痛的那一位。所以當祂搭救你，是從裡面懂你的。\n\n你此刻正走的那段難路，最希望有人懂的是哪一個部分？如果耶穌此刻坐在你旁邊，祂是那位也走過的，你想先跟祂說哪一句？',
    baseItem:{emoji:'🩹', name:'慈悲的大祭司', desc:'「所以，他凡事該與他的弟兄相同，為要在神的事上成為慈悲忠信的大祭司，為百姓的罪獻上挽回祭。」', slot:'body'},
    bonusItem:{emoji:'🤝', name:'救拔的手', desc:'「他並不救拔天使，乃是救拔亞伯拉罕的後裔。」', slot:'hand'}
  },
  {
    chapter:'HEB3', sceneEmoji:'🪨', readTime:4,
    guide:{
      intro:'希伯來書第3章把耶穌和摩西放在一起比較。摩西很偉大，但他是神家裡忠心的僕人；耶穌卻是治理這個家的兒子，所以更尊貴。接著作者引用以色列人在曠野的往事，提醒大家別重蹈覆轍，別讓心慢慢變硬。',
      outline:[
        {nodes:'1-6節', text:'耶穌比摩西更尊貴。摩西是神家中忠心的僕人，基督是治理這家的兒子，我們是屬於他的家。'},
        {nodes:'7-11節', text:'聖靈借詩篇95篇提出警告，當年以色列人在曠野硬著心，試探神，結果不得進入神的安息。'},
        {nodes:'12-15節', text:'別讓心剛硬。要趁著還有今日，天天彼此相勸，免得有人被罪迷惑，不知不覺心就硬了。 ✦'},
        {nodes:'16-19節', text:'回顧那一代人為何進不去：說到底，是因為不信。神仍在等他們回頭，他們卻硬是不肯。'}
      ],
      focus:'今日情境題聚焦在 12-15節，特別是13節「趁著還有今日，天天彼此相勸」——心變硬不是一次崩壞，是一天天不知不覺的事。'
    },
    verse:'「總要趁著還有今日，天天彼此相勸，免得你們中間有人被罪迷惑，心裡就剛硬了。」',
    verseRef:'—— 希伯來書 3:13',
    scene:'心變硬，很少是某一天突然發生的。比較像一塊本來柔軟的土，被太陽曬久了，一點一點地乾掉，裂開，結成硬塊，連自己都沒察覺。聖經說，這事不會一夜之間，是「天天」累積的，所以也要「天天」彼此提醒。',
    q:'最近的你，心裡有沒有某一塊，正在悄悄變硬，變麻木？',
    choices:[
      {k:'A', text:'有，對某個人或某件事，我已經懶得有感覺了'},
      {k:'B', text:'好像有一點，但我說不太上來是哪裡'},
      {k:'C', text:'老實說，就算發現硬了，我也不知道怎麼讓它軟回來'},
      {k:'D', text:'我這陣子心還算柔軟，神講話我聽得進去'}
    ],
    responses:{
      A:'你說得很誠實，麻木是真的，那不是你裝出來的。會麻木，常常是因為那裡曾經太痛，或失望太多次了。今天先不急著逼自己重新有感覺。你可以先輕輕對神說一句：「這裡我已經沒力氣了，你來。」',
      B:'說不上來，反而是還來得及的訊號——表示那塊還沒完全結成硬塊，你還感覺得到一點不對勁。今天找個安靜的時刻問問自己：最近哪一個瞬間，我本來該有感覺，卻刻意把它滑過去了？',
      C:'謝謝你把這句話說出來，這比假裝沒事勇敢多了。讓心軟回來，本來就不是我們自己使勁就能做到的，這正是「今日」這個邀請的意思——神還在說話，你不必先變好才靠近他。今天就帶著這份「我也不知道怎麼辦」去找他，這本身就是一步。',
      D:'能保有這份柔軟，是很值得珍惜的。經文說心會硬是「天天」一點點來的，所以柔軟也需要天天顧。今天可以為身邊一個你知道正在累，正在硬起來的人禱告，或傳一句話去「彼此相勸」，陪他一段。'
    },
    reflectionTitle:'趁著今日',
    reflection:'希伯來書借用以色列人出埃及後在曠野的往事當鏡子。他們親眼見過神蹟，卻在一次次的試探中硬著心，最後那一代人進不了應許之地。作者沒有要嚇唬讀者，而是反覆強調一個溫柔的字眼——「今日」。意思是：神現在還在說話，現在回應都還來得及。\n\n如果你發現自己心裡有一塊正在變硬，你願不願意趁著「還有今日」，誠實把它說給神聽？你不需要先讓它軟回來才開口；說不出怎麼軟回來，也可以原原本本地說。',
    baseItem:{emoji:'🏠', name:'兒子的家業', desc:'「但基督為兒子，治理神的家；我們若將可誇的盼望和膽量堅持到底，便是他的家了。」', slot:'bg'},
    bonusItem:{emoji:'🔔', name:'今日的回聲', desc:'「經上說：『你們今日若聽他的話，就不可硬著心，像惹他發怒的日子一樣。』」', slot:'hat'}
  },
  {
    chapter:'HEB4', sceneEmoji:'👑', readTime:5,
    guide:{
      intro:'希伯來書第4章接著上一章談「安息」。作者提醒：神給的安息應許還沒過期，今天仍向你敞開，不要因為怕趕不上而硬著心。中段筆鋒一轉，說神的道是活潑的，能剖開人心，無一不顯露；但全章的高峰不是「被看穿」的可怕，而是末了那份安慰——我們有一位曾凡事受過試探，卻沒有犯罪的大祭司，所以可以坦然無懼地來到神面前。',
      outline:[
        {nodes:'1-11節', text:'進入神安息的應許仍然存留，今日若聽見就不要硬心；務必竭力進入，免得像曠野那代不信從的人跌倒。'},
        {nodes:'12-13節', text:'神的道活潑有功效，比兩刃的劍更快，能剖開人心最深的思念，萬物在祂眼前都是赤露敞開的。'},
        {nodes:'14-16節', text:'我們有一位體恤軟弱，凡事受過試探卻沒有犯罪的大祭司，所以只管坦然無懼地來到施恩的寶座前，得憐恤，蒙恩惠。 ✦'}
      ],
      focus:'今日情境題聚焦在 15-16節——因為這位大祭司「懂」你的軟弱，你不必先把自己整理好，就可以坦然地來。'
    },
    verse:'「所以，我們只管坦然無懼地來到施恩的寶座前，為要得憐恤，蒙恩惠，作隨時的幫助。」',
    verseRef:'—— 希伯來書 4:16',
    scene:'你心裡有件一直不敢端到神面前的事。可能是反覆跌倒的軟弱，可能是不太屬靈的情緒，也可能只是太累了。你總覺得，要先把自己收拾乾淨，表現好一點，才有資格來。但這一章說，那位坐在寶座上的，是一位曾經凡事受過試探，完全懂你的大祭司。',
    q:'帶著還沒整理好的軟弱來到神面前，對你來說容易嗎？',
    choices:[
      {k:'A', text:'不容易。我總想先做好一點再來，不然會覺得羞愧'},
      {k:'B', text:'我來，但會先在心裡解釋一堆，先道歉一輪才敢開口'},
      {k:'C', text:'老實說，我有點怕被祂看穿，乾脆躲著不來'},
      {k:'D', text:'我願意試試看，就帶著現在這個樣子來'}
    ],
    responses:{
      A:'那份「要先夠好才有資格」的重量，神其實看見了。但這節經文說的是「坦然無懼」，不是「準備好了再來」。祂要的不是你修好的版本，是你真實的這個。今天可以對祂說一句：「我還沒整理好，但我就這樣來了。」',
      B:'你願意來，已經很不容易了。只是你不必先繳一份檢討報告才被接納——那位大祭司「凡事受過試探，與我們一樣」，祂不是不懂才需要你解釋。下次來的時候，試著把開場白省掉，直接說那件最難說的事。',
      C:'會怕被看穿，是因為你以為「被看見」等於「被定罪」。但這章把「神的道剖開人心」和「坦然來到施恩寶座」放在一起說：你被完全看見了，卻仍然被歡迎。被祂看穿的盡頭，不是審判，是憐恤。今天就帶著那件最怕被看見的事，來一次看看。',
      D:'這一步很美。你不是因為夠好才來，是因為祂夠好你才敢來。「坦然無懼」這四個字，今天就是為你寫的。來到祂面前時，把那件你最想藏起來的事，第一個說出口。'
    },
    reflectionTitle:'坦然來到',
    reflection:'希伯來書這一章先說了一件會讓人發抖的事：神的道能剖開人心，萬物在祂眼前都是赤露敞開的。沒有人能在神面前裝沒事。但作者沒有停在這份可怕裡——他立刻轉向一位大祭司，一位曾凡事受過試探，卻沒有犯罪，完全體恤你軟弱的大祭司。被全然看見，卻仍被全然歡迎，這就是「坦然無懼」的底氣。\n\n有沒有一件事，是你一直覺得「要先處理好才能拿到神面前」的？如果此刻不必先整理好自己，你會帶著這件事，對祂說什麼？',
    baseItem:{emoji:'👑', name:'體恤的大祭司', desc:'「因我們的大祭司並非不能體恤我們的軟弱。他也曾凡事受過試探，與我們一樣，只是他沒有犯罪。」', slot:'hat'},
    bonusItem:{emoji:'⚔️', name:'活潑的道', desc:'「神的道是活潑的，是有功效的，比一切兩刃的劍更快，甚至魂與靈，骨節與骨髓，都能刺入、剖開，連心中的思念和主意都能辨明。」', slot:'hand'}
  },
  {
    chapter:'HEB5', sceneEmoji:'😭', readTime:4,
    guide:{
      intro:'希伯來書第五章承接大祭司的主題。作者說明大祭司是從人間挑選的，能體諒那些愚蒙失迷的人，因為他自己也有軟弱；接著指出基督照著神所定，照麥基洗德的等次作大祭司。最特別的是，這位大祭司在世時曾大聲哀哭，流淚禱告，在苦難中學了順從。末段話鋒一轉，責備讀者本該長進卻仍停在最基礎的地方。',
      outline:[
        {nodes:'1-4節', text:'大祭司從人間挑選，能體諒愚蒙失迷的人，因為自己也被軟弱所困；這尊榮不是自取，是蒙神所召。'},
        {nodes:'5-10節', text:'基督照神所定作大祭司。祂在肉體時大聲哀哭流淚禱告，因所受的苦難學了順從，成了凡順從祂之人永遠得救的根源。 ✦'},
        {nodes:'11-14節', text:'作者轉而責備：你們本該作師傅，如今卻還像只能吃奶的嬰孩，需要有人重新教導最基礎的開端。'}
      ],
      focus:'今日情境題聚焦在 7-9節——這位大祭司的禱告，也曾是大聲哀哭，流淚的；所以我們狼狽的禱告，祂懂。'
    },
    verse:'「基督在肉體的時候，既大聲哀哭，流淚禱告，懇求那能救他免死的主，就因他的虔誠蒙了應允。」',
    verseRef:'—— 希伯來書 5:7',
    scene:'我們常以為，禱告該是平靜的，有條理的，信心十足的。可是這一章說，基督自己的禱告，曾是大聲哀哭，流淚的——那是一個在苦難裡狼狽不堪的人，會發出的聲音。原來這位坐在天上的大祭司，懂得什麼叫哭著禱告。',
    q:'當你最狼狽，最說不出漂亮話的時候，你還禱告得出來嗎？',
    choices:[
      {k:'A', text:'禱告得出來，但只剩眼淚和幾個字，連句子都拼不完整'},
      {k:'B', text:'那種時候我反而安靜不下來，只能在心裡一直喊救命'},
      {k:'C', text:'老實說我會躲開神，覺得這麼狼狽的自己不該出現在祂面前'},
      {k:'D', text:'我會禱告，但會先把自己整理好，不想讓神看到我崩潰的樣子'}
    ],
    responses:{
      A:'眼淚和幾個拼不完整的字，已經是禱告了。基督的禱告也曾是大聲哀哭，流淚的，神聽見的從來不是漂亮的句子，是那顆願意抬頭的心。下次哭著禱告時，可以對神說一句：這就是我現在所有的話了，求你聽。',
      B:'喊救命也是禱告，而且是很真實的那一種。聖經沒有要求禱告必須安靜，基督自己也曾大聲哀哭，懇求那能救他免死的主。你心裡那聲喊，神都收到了。試著今天就把那句喊出來：神啊，我撐不住了，你在嗎。',
      C:'你願意誠實說出這個躲，已經很不容易了。但這一章說，這位大祭司「能體諒那愚蒙的和失迷的人」——你狼狽的樣子，不會把祂嚇跑，那正是祂為你預備位置的地方。也許今天不用先變好，只要輕輕說一句：我來了，雖然我很狼狽。',
      D:'想先整理好自己，是因為你很在乎這段關係，這份心意是好的。但基督流淚禱告的那一刻，並沒有先把自己整理好——神願意看見你崩潰的樣子。試著有一次，不先整理，就帶著原本的狼狽來，對祂說：今天我不想假裝了。'
    },
    reflectionTitle:'哭著禱告',
    reflection:'希伯來書第五章描繪了一位很不一樣的大祭司。祂不是高高在上，不食人間煙火的，而是在肉體的時候，曾大聲哀哭，流淚禱告，懇求那能救祂免死的主。祂因所受的苦難學了順從，也因此能體諒那愚蒙失迷的人——包括還在最基礎的地方掙扎的我們。\n\n你上一次哭著禱告，是什麼時候？那時你覺得神離你很遠，還是很近？如果這位大祭司自己也哭過，那麼此刻你說不出口，只能流淚的那些，祂會怎麼接住？',
    baseItem:{emoji:'🤲', name:'體諒的大祭司', desc:'「他能體諒那愚蒙的和失迷的人，因為他自己也是被軟弱所困。」', slot:'hat'},
    bonusItem:{emoji:'🌅', name:'永遠得救的根源', desc:'「他既得以完全，就為凡順從他的人成了永遠得救的根源，」', slot:'bg'}
  },
  {
    chapter:'HEB6', sceneEmoji:'⚓', readTime:5,
    guide:{
      intro:'希伯來書寫給一群信了主，卻信得很累，開始想往後退的人。第6章先講了全卷最讓人心驚的一段話：那些已經蒙光照，嘗過天恩，後來卻公然離棄的人，光景有多嚴重。但作者話沒停在這裡——他緊接著對讀信的人說「我深信你們強過這些」，最後把整章收在一個畫面上：神親自起了誓，要托住每一個逃向祂的人，這指望像一個錨，又堅固又牢靠。',
      outline:[
        {nodes:'1-3節', text:'別停在基礎道理上原地打轉，要往前進到完全的地步'},
        {nodes:'4-8節', text:'全卷最嚴厲的警告——已經嘗過天恩卻公然離棄，把神兒子重釘十字架的人，光景如同長滿荊棘，必被廢棄的田地（這是經文忠實的呈現，不是對你的判決）'},
        {nodes:'9-12節', text:'話鋒一轉——「親愛的弟兄們，我深信你們強過這些」；神不會忘記你所做的工和愛心，總要存著滿足的指望一直到底'},
        {nodes:'13-20節', text:'神向亞伯拉罕起誓，又拿自己的誓言作保；憑這兩件不更改的事，逃往避難所的人可以大得勉勵，這指望如同靈魂的錨 ✦'}
      ],
      focus:'今日情境題聚焦在 9-11節與 18-19節——當你害怕自己是不是已經犯太多，回不去了，這段話把焦點從「我會不會失去救恩」轉到「神已經起了誓，祂不會放手」。'
    },
    verse:'「我們有這指望，如同靈魂的錨，又堅固又牢靠，且通入幔內。」',
    verseRef:'—— 希伯來書 6:19',
    scene:'有一段經文你一直不太敢讀，就是這章前面那幾節——「嘗過天恩卻離棄的人，不能叫他們重新懊悔」。你愈讀心愈涼，因為你想起自己也曾經離開過，也犯過一些你以為神不會原諒的事。一個聲音在心裡說：會不會我就是那種已經回不去的人？這一章如果只讀到第8節，是會讓人睡不著的。但作者沒有讓你停在那裡。',
    q:'當你心裡冒出「我是不是已經沒救了」這種恐懼時，你通常怎麼處理它？',
    choices:[
      {k:'A', text:'我會拚命做更多，多禱告，多奉獻，多服事，想證明自己還在神這邊。'},
      {k:'B', text:'我不敢深想，趕快把這念頭壓下去，假裝沒聽見。'},
      {k:'C', text:'我會把這份害怕老實帶到神面前，問祂：我還能回來嗎？'},
      {k:'D', text:'老實說，我真的很怕，我不確定自己到底還算不算得救。'}
    ],
    responses:{
      A:'想用更多的努力把自己拉回安全地帶，這份拚命背後，是真的在乎——而「在乎」正是這段經文要你聽見的關鍵。6:4-6 講的那種「不能重新懊悔」，是一個人公然背棄，轉身把基督重釘十字架那樣決絕剛硬的狀態；一個還會擔心，還想靠近的人，恰恰不是那種人。你不需要用業績去贖回神的心，因為 6:17-18 說，神是親自起誓要托住你的。今天可以少做一件「證明自己」的事，多留五分鐘，只是安靜地待在祂面前，什麼都不必交。',
      B:'把可怕的念頭壓下去，是一種本能的自保，不用為這個自責——有些恐懼太重，能先活下來已經不容易。只是壓住的東西不會消失，它會在半夜回來。這段經文其實很想對你說一句話：你會這麼怕，本身就說明你的心還在神這裡，還在乎祂怎麼看你；真正「回不去」的人，是連怕都不會怕的。下次那個念頭又冒出來時，試著不要立刻關掉它，而是輕輕對神說一句：「這個我自己扛不動，先交給祢。」',
      C:'你願意把害怕直接端到神面前，開口問「我還能回來嗎」，這已經是一個很勇敢的動作了——而這個問題的答案，整段 6:18 早就寫好了：神為那些「逃往避難所」的人預備了確據。你問這句話的時候，其實就已經在往避難所跑了。回家的門從來不是你關上的，是祂一直開著的。今天可以把那句問話完整地對神說出來，然後加一句：「我聽見祢說門還開著了。」',
      D:'謝謝你敢說出這句話，這比任何「我很好」都更靠近神。先放下一個重擔：這段經文不是要逼你「現在立刻確信自己得救」，也不是在對你下「再不悔改就來不及」的最後通牒——這些都不是它的意思。它真正在做的，是指著一件事實：神向承受應許的人「起誓為證」，祂用自己的誓言作保，好叫逃向祂的人「可以大得勉勵」。你不確定的時候，祂是確定的；你抓不住的時候，是祂抓住你。今天你不必逼自己相信「我一定得救」，只要做一件小事就好——對神說：「我不確定，但我來了。」來，就夠了。'
    },
    reflectionTitle:'靈魂的錨',
    reflection:'這章前半段的警告是真的，作者沒有軟化它。但他寫那段話的對象，是「親愛的弟兄們」，而且他緊接著說「我深信你們強過這些」（6:9）。然後他把整章收在一個畫面上：神因為沒有比自己更大的可以指著起誓，就指著自己起誓，要托住每一個逃向祂的人。這份指望，像一個拋進深海，扣住磐石的錨——風浪再大，船不會漂走。\n\n你心裡有沒有一件事，讓你偷偷懷疑自己是不是已經被神放棄了？如果可以把那件事輕輕放到「神已經起誓」這個事實旁邊，你會發現它的份量變得不一樣。今天，你願不願意試著相信：抓住你的不是你的手，是祂起了誓的手？把你最怕的那句話寫下來，然後在旁邊寫上：「但祂起了誓。」',
    baseItem:{emoji:'🏃', name:'逃往避難所的腳', desc:'「藉這兩件不更改的事，神決不能說謊，好叫我們這逃往避難所、持定擺在我們前頭指望的人可以大得勉勵。」', slot:'body'},
    bonusItem:{emoji:'💗', name:'不被忘記的愛心', desc:'「因為神並非不公義，竟忘記你們所做的工和你們為他名所顯的愛心，就是先前伺候聖徒，如今還是伺候。」', slot:'hat'}
  },
  {
    chapter:'HEB7', sceneEmoji:'🙏', readTime:4,
    guide:{
      intro:'希伯來書第7章在講一位很特別的祭司——麥基洗德。他在創世記裡只出現一下子，沒有記載父母，沒有族譜，沒有生死的開始與結束，作者說他「與神的兒子相似」，用他來預表基督。重點是：舊約的祭司靠的是血統，一代一代換，因為人會死；但基督這位大祭司不靠血統，不靠律法，而是憑「無窮之生命的大能」，永遠活著，職任永不更換。所以祂能把靠近神的人「拯救到底」，因為祂長遠活著，一直在替他們祈求。',
      outline:[
        {nodes:'1-10節', text:'麥基洗德是誰——他是撒冷王，至高神的祭司，無父無母，無族譜，連亞伯拉罕都向他獻上十分之一，領受他的祝福，可見他何等尊貴'},
        {nodes:'11-19節', text:'為甚麼需要新的祭司——舊的祭司職任與律法不能使人完全，所以神照麥基洗德的等次另立一位，引進更美的指望，叫我們可以進到神面前'},
        {nodes:'20-25節', text:'這位祭司永不換班——別的祭司會死，會換人，但耶穌是起誓立的，永遠常存，所以祂能把靠近神的人拯救到底，因為祂長遠活著，替他們祈求 ✦'},
        {nodes:'26-28節', text:'祂正合我們所需——這位聖潔，無玷污，高過諸天的大祭司，只一次把自己獻上就成全了一切，是成全到永遠的'}
      ],
      focus:'今日情境題聚焦在 25節——撇開麥基洗德的譜系考據，鎖在一個很實在的安慰：此刻有一位永不下班，長遠活著的大祭司，正在替你祈求。'
    },
    verse:'「凡靠著他進到神面前的人，他都能拯救到底；因為他是長遠活著，替他們祈求。」',
    verseRef:'—— 希伯來書 7:25',
    scene:'這一章用了很多篇幅在論「等次」「血統」「律法」，讀起來像在上一堂神學課。但作者繞了一大圈，其實是要帶到一個很溫暖的結論：你有一位大祭司，祂不像地上的祭司會老，會死，會換班，祂永遠活著。而祂活著在做甚麼？經文說，祂「替他們祈求」。也就是說，此刻，當你在忙，在累，甚至忘了禱告的時候，有一位從不下班的，正在為你向神開口。',
    q:'「此刻有一位一直在為你禱告，從不下班的大祭司」——這句話，現在的你聽進去是甚麼感覺？',
    choices:[
      {k:'A', text:'有點被安慰到。我常覺得自己禱告斷斷續續，原來有人一直替我補上。'},
      {k:'B', text:'我想多懂一點——祂「替我祈求」到底是甚麼意思？是真的在為具體的我說話嗎？'},
      {k:'C', text:'道理上知道，但感覺很遠。我很難真的相信「此刻」有誰在為我禱告。'},
      {k:'D', text:'老實說無感。我連自己都顧不好了，很難想像有誰會一直惦記著我。'}
    ],
    responses:{
      A:'被安慰到，是因為這句話正好接住了你心裡那個一直過不去的愧疚——「我禱告得太少，太斷續」。經文沒有要你先禱告得夠多才配被記得，它說的是：有一位「長遠活著」的，一直在替你開口，從沒停過。你的斷續，不會中斷祂的祈求。今晚可以很輕鬆地對祂說一句：「謝謝祢在我禱告不出來的時候，一直替我說話。」',
      B:'這個想懂的心很好，而且答案就藏在那幾個字裡——「替他們祈求」。不是泛泛地為全世界，是「他們」，是一個一個進到神面前的人，包括此刻在讀這段的你。祂不是把你交給一份名單就走開，是長遠活著，親自為具體的你開口。這禮拜可以帶著一個問題去讀禱告：如果真有一位此刻正在為我祈求，祂最可能在為我求的是哪一件事？把那件事，今晚也自己向神說一次。',
      C:'「道理上知道，但感覺很遠」——願意這樣說很誠實，而且這正是這章經文體貼的地方。它沒有叫你先「感覺到」才算數，它陳述的是一個事實：祂「長遠活著，替他們祈求」，不管你此刻感覺得到感覺不到，祂都在做這件事。感覺會起起伏伏，祂的代求不會。今晚不用勉強自己生出感動，只要試著對祂說一句：「我感覺不到，但如果祢真的在為我禱告，求祢讓我慢慢信得過。」',
      D:'謝謝你這麼老實，「我連自己都顧不好」這句話裡的累，是真的。我想先慢下來跟你說：這章經文最溫柔的地方，正是它沒有要求你先有力氣，先顧好自己，才輪得到被惦記。它說有一位「長遠活著」的，此刻就在替你祈求——在你顧不動自己，無力開口的時候，祂替你撐著那個禱告。你不必先變好才被記得。今晚甚麼都不用做，只把這個累壞的自己擺在祂面前，說一句：「我顧不了了，這個我，先交給祢。」'
    },
    reflectionTitle:'替我祈求',
    reflection:'希伯來書第7章繞著一個對比在走：地上的祭司「數目本來多，是因為有死阻隔，不能長久」（7:23），一代換一代；但基督這位大祭司「是永遠常存的，他祭司的職任就長久不更換」（7:24）。祂不靠血統，不靠律法，而是「照無窮之生命的大能」作祭司（7:16）。所以全章的結論落在25節這句安慰上——「凡靠著他進到神面前的人，他都能拯救到底；因為他是長遠活著，替他們祈求」。重點不是麥基洗德的譜系，是你有一位永不換班，此刻仍在為你開口的大祭司。\n\n停一分鐘，想想此刻你心裡最放不下，最沒力氣自己禱告的那一件事。經文說，有一位「長遠活著」的，正在替你向神祈求那件事——不是等你禱告夠多才開始，是此刻就在進行。如果真有一位從不下班，一直在為你代求的，這對現在的你意味著甚麼？你願意把哪一件交給祂，讓祂替你也替你自己向神說一次？',
    baseItem:{emoji:'🔥', name:'無窮生命的大能', desc:'「他成為祭司，並不是照屬肉體的條例，乃是照無窮之生命的大能。」', slot:'hat'},
    bonusItem:{emoji:'♾️', name:'永不換班的職任', desc:'「這位既是永遠常存的，他祭司的職任就長久不更換。」', slot:'body'}
  },
  {
    chapter:'HEB8', sceneEmoji:'📜', readTime:4,
    guide:{
      intro:'希伯來書整卷在跟一群快要走回頭路的信徒說：耶穌比你以前熟悉的一切都更美。第8章把焦點放在「約」這個字上——約，就是兩方之間的承諾關係。作者說，耶穌作了一個「更美之約」的中保，這約最特別的地方在於：神不再把規矩刻在石版上要你照著做，而是把律法放進你心裡，還親口說「我不再記得你的罪」。這一章，是寫給每個總覺得自己達不到標準的人。',
      outline:[
        {nodes:'1-2節', text:'我們有這樣一位大祭司，已經坐在天上至大者寶座的右邊，在真帳幕裡服事'},
        {nodes:'3-5節', text:'地上的祭司供奉的，本是天上事的形狀和影像，照著神在山上指示的樣式'},
        {nodes:'6-7節', text:'耶穌所得的職任更美，作更美之約的中保，這約是憑更美之應許立的'},
        {nodes:'8-9節', text:'神引耶利米書的話：日子將到，祂要與以色列家另立新約，不像從前那約'},
        {nodes:'10-12節', text:'新約的內容——神要把律法寫在人心上，作他們的神，並且不再記念他們的罪愆 ✦'},
        {nodes:'13節', text:'神既說「新約」，就表明祂主動向人重新立約的恩典臨到了'}
      ],
      focus:'今日情境題聚焦在 10 和 12節——神說祂要把律法寫進你心裡，還說祂「不再記念」你的罪愆；對一個總是記得自己每一次失敗的人，神選擇遺忘，是什麼感覺？'
    },
    verse:'「我要將我的律法放在他們裡面，寫在他們心上；我要作他們的神；他們要作我的子民。」',
    verseRef:'—— 希伯來書 8:10',
    scene:'夜深了，你又想起那件事。可能是很久以前說過的一句傷人的話，做過一個讓自己羞愧的決定，或某段你寧願沒發生過的關係。別人早就忘了，神也說祂「不再記念」，可是你自己記得清清楚楚，每次安靜下來它就浮上來。你信神已經赦免你了——道理你懂——但「被神選擇性地遺忘」這件事，你好像一直沒辦法真的領受。',
    q:'神說祂「不再記念」你的罪愆，可是你自己一直記得。面對這個落差，你今晚會怎麼面對自己？',
    choices:[
      {k:'A', text:'試著相信神的版本：祂說忘了，那就是真的忘了，我不必比神更記得。'},
      {k:'B', text:'把那件一直放不下的事，具體地對神說一次，問祂「這個，祢真的不記得了嗎」。'},
      {k:'C', text:'老實說我做不到「原諒自己」，神忘了是神的事，我還是過不去。'},
      {k:'D', text:'我連神到底有沒有真的赦免我都不太確定，更別說感覺到了。'}
    ],
    responses:{
      A:'你願意相信神的版本，而不是自己的記憶，這是很大的一步。神說「不再記念」，用的是一個主動的，選擇性的動作——不是祂失憶，是祂決定不再翻舊帳。你比神更記得自己的罪，有時候不是謙卑，是不肯接受自己已經被放下了。今晚可以試著對神說一句：「祢說祢忘了，那我也學著，不再每天替祢記著。」',
      B:'把那件具體的事說出口，比泛泛地說「求祢赦免我所有的罪」更需要勇氣，因為你得直視它。但神的「不再記念」從來不是對著一團模糊的罪，是對著你心裡那件最清楚，最不敢提的事說的。你今晚不用解決它，只要把它的名字輕輕講給神聽，然後問祂：「這一件，祢真的不記得了嗎？」聽聽看心裡的回答。',
      C:'謝謝你這麼誠實。「神忘了，我卻過不去」——這種卡住的感覺，比假裝自己已經釋懷要真實得多。其實經文沒有要你「原諒自己」，它說的是神不再記念；你要做的不是放過自己，是慢慢相信神已經放過你了。這兩件事不一樣，後者輕省得多。今晚先不勉強，只要對神說：「我還過不去，但我聽見祢說祢過得去了。」這樣就好。',
      D:'連有沒有被赦免都不確定，這種懸著的感覺其實很多人都有，只是不敢講。神在這章主動說話——是祂開口立約，祂說要寫在你心上，祂說不再記念，整件事的主動權都在祂那邊，不在你夠不夠相信。你今晚不用先擠出確據才能來到祂面前。可以就帶著這份不確定問祂：「祢說的這個約，也算我一份嗎？」把問題交出去，是禱告的開始。'
    },
    reflectionTitle:'祂選擇遺忘',
    reflection:'希伯來書 8 章引用了耶利米書裡神的應許：祂要與人另立新約，「我要將我的律法放在他們裡面，寫在他們心上」（v.10），並且「不再記念他們的罪愆」（v.12）。這不是人努力修來的關係，是神主動開口，主動立約，主動選擇遺忘。律法從冰冷的石版，搬進了有溫度的人心；罪愆從一筆筆的記帳，變成神親口說的「我不記得了」。\n\n安靜一分鐘，想一件你一直替神記著，神卻說祂早已放下的事。如果此刻神就坐在你對面，溫柔地說「那件事，我真的不記得了」，你會有什麼反應——是鬆一口氣，是不敢相信，還是眼眶忽然熱了？把那句最真實的反應，寫下來或在心裡對祂說一次。',
    baseItem:{emoji:'🤝', name:'更美之約的中保', desc:'「如今耶穌所得的職任是更美的，正如他作更美之約的中保；這約原是憑更美之應許立的。」', slot:'hand'},
    bonusItem:{emoji:'🕊️', name:'被遺忘的罪愆', desc:'「我要寬恕他們的不義，不再記念他們的罪愆。」', slot:'hat'}
  },
  {
    chapter:'HEB9', sceneEmoji:'🩹', readTime:5,
    guide:{
      intro:'希伯來書第九章把舊約的敬拜場景攤開來看：從前的大祭司一年一次，獨自帶著牛羊的血進到至聖所，為自己和百姓贖罪，年年如此，沒完沒了。但這一章話鋒一轉，宣告基督只一次用自己的血進入聖所，成了永遠贖罪的事。整章的重點不是血的沉重，而是一個釋放的好消息：祂一次就把事情辦成了，你不必再反覆地贖，反覆地還。',
      outline:[
        {nodes:'1-10節', text:'回顧舊約的會幕與條例：頭一層帳幕擺著燈臺，桌子，至聖所裡有約櫃。但那條例叫人看見，所獻的禮物祭物就著良心說，都不能叫敬拜的人真正得以完全。'},
        {nodes:'11-14節', text:'基督作了大祭司，不用山羊牛犢的血，乃用自己的血，只一次進入聖所。祂的血更能洗淨你們的心，除去死行，使你們可以坦然事奉永生神。 ✦'},
        {nodes:'15-22節', text:'祂作了新約的中保。經文也照實說，舊約立約，潔淨幾乎都用血，若不流血，罪就不得赦免；這份沉重，正襯托出新約的不一樣。'},
        {nodes:'23-28節', text:'基督不像那大祭司年年獻祭，乃是在末世顯現一次，把自己獻為祭，好除掉罪；將來還要向等候祂的人第二次顯現，那一次與罪無關，乃是為了拯救。'}
      ],
      focus:'今日情境題聚焦在 14 和 26節——如果有一位已經「一次」把罪除掉，把良心洗淨了，你還需要沒完沒了地自我懲罰，反覆償還嗎？'
    },
    verse:'「並且不用山羊和牛犢的血，乃用自己的血，只一次進入聖所，成了永遠贖罪的事。」',
    verseRef:'—— 希伯來書 9:12',
    scene:'有些錯，你好像永遠還不完。明明已經道歉了，悔改了，過幾天那份愧疚又爬回來，逼你再內疚一次，再懲罰自己一次，像在還一筆還不清的債。這一章說了一件相反的事：基督只一次獻上自己，就把贖罪的事永遠辦成了。不是叫你年年贖，天天還，而是一次付清。',
    q:'面對自己一錯再錯的地方，你是不是常覺得「我得一直還，一直贖」？',
    choices:[
      {k:'A', text:'對，我心裡好像有本帳，犯一次就記一筆，怎麼還都還不完'},
      {k:'B', text:'我知道神已經赦免了，但情緒上還是放不下，會一直自責'},
      {k:'C', text:'老實說，我不太敢相信真有「一次付清」這種事，太便宜了'},
      {k:'D', text:'我想學著把這筆債交出去，不再反覆懲罰自己'}
    ],
    responses:{
      A:'那本一直在記帳的本子，真的很累人吧。但這一章說，基督「只一次」就成了永遠贖罪的事——這句話的意思是，那本帳祂已經結清了，不是要你繼續往下記。今天可以對神說一句：這筆我一直在還的，我聽見你說「付清了」。',
      B:'頭腦相信，情緒卻還沒跟上，這不是你信心不夠，是愧疚很頑固。經文說祂的血能「洗淨你們的心」，被洗淨的不只是罪的紀錄，還有那顆放不下的良心。下次又開始自責時，試著停一下，輕聲說：這件事已經被洗淨了，我可以鬆手。',
      C:'會覺得「太便宜」，其實是因為你太認真看待自己的錯了，這份認真不是壞事。只是這一章正是要說：贖罪從來不便宜，那是基督用自己的命換的，貴重得很——只是這份貴重，是祂付的，不是你付的。今天不必馬上全信，先問祂一句：如果真有人替我付清了，那會是什麼感覺？',
      D:'這一步很不容易，因為自我懲罰有時反而讓人有種「我有在負責」的安全感。但經文說祂獻上自己是「好除掉罪」，不是好讓你繼續還。把債交出去，不是不負責，是相信有人已經替你扛了。今天就把那件你還最久的事，指名交給祂：這個，我不再自己還了。'
    },
    reflectionTitle:'一次付清',
    reflection:'希伯來書第九章先帶我們看舊約的敬拜：大祭司一年一次，獨自帶著血進入至聖所，為百姓贖罪，年年重複。那是一幅沉重的畫面——罪要一遍又一遍地處理，永遠處理不完。但作者要說的是一個翻轉：基督不用牛羊的血，乃用自己的血，只一次進入聖所，就成了永遠贖罪的事。經文說，祂的血能洗淨你們的心，除去你們的死行；祂在末世顯現一次，把自己獻為祭，好除掉罪。一次，就夠了。\n\n你心裡有沒有一筆「還不完的債」——一個你已經反覆懊悔，卻仍不肯放過自己的地方？如果有一位真的已經一次把它付清了，你願不願意試著停下那場沒完沒了的自我償還，對祂說一句什麼？',
    baseItem:{emoji:'🩹', name:'洗淨的良心', desc:'「何況基督藉著永遠的靈，將自己無瑕無疵獻給神，他的血豈不更能洗淨你們的心，除去你們的死行，使你們事奉那永生神嗎？」', slot:'body'},
    bonusItem:{emoji:'🕊️', name:'除罪的獻祭', desc:'「但如今在這末世顯現一次，把自己獻為祭，好除掉罪。」', slot:'bg'}
  },
  {
    chapter:'HEB10', sceneEmoji:'🚪', readTime:4,
    guide:{
      intro:'希伯來書第10章寫給一群開始灰心、甚至想放棄信仰的人。作者告訴他們：舊約的祭年年獻卻除不盡罪，但基督一次獻上自己，就叫人永遠完全，神說「我不再記念他們的罪愆」。所以我們可以憑耶穌的血，坦然來到神面前。',
      outline:[
        {nodes:'1-18節', text:'律法的祭年年重獻，總不能真正除罪；基督只一次獻上自己的身體，就叫那得以成聖的人永遠完全，神並且說不再記念他們的罪愆。'},
        {nodes:'19-25節', text:'既然有這位大祭司、又有一條又新又活的路，就當存充足的信心坦然來到神面前，堅守指望不致搖動，因為那應許我們的是信實的。 ✦'},
        {nodes:'26-31節', text:'全卷第二個重警告：得知真道以後若故意犯罪、踐踏神的兒子，贖罪的祭就不再有了，落在永生神手裡是可怕的。'},
        {nodes:'32-39節', text:'回頭勉勵：想起從前受苦仍然站住的日子，不可丟棄勇敢的心，義人必因信得生，我們是有信心以致靈魂得救的人。 ✦'}
      ],
      focus:'今日情境題聚焦在 19-23節與 35-39節——當我怕自己犯的錯已經無可挽回時，可以抓住的不是「我會不會失救」，而是祂已經為我開了一條又新又活的路、祂是信實的。'
    },
    verse:'「也要堅守我們所承認的指望，不至搖動，因為那應許我們的是信實的。」',
    verseRef:'—— 希伯來書 10:23',
    scene:'希伯來書寫給一群走到半路、開始想放棄的人。作者告訴他們：耶穌已經用自己的身體，為我們開了一條又新又活的路，可以坦然來到神面前。這一章也很誠實地警告，離棄神是嚴重的事；但它最後停在一句鼓勵——不要丟棄勇敢的心，因為那位應許我們的神是信實的。',
    q:'當你想起某件做過的、讓你很後悔的事，心裡冒出「我是不是已經回不去了」的念頭時，你會怎麼面對？',
    choices:[
      {k:'A', text:'提醒自己：耶穌已經為我開了一條路，那扇門還開著，我可以再走近。'},
      {k:'B', text:'我知道理論上有赦免，但「我搞砸太多次了」的重量還是壓在心上。'},
      {k:'C', text:'我會先做點什麼來補償，覺得要先夠好，才敢再靠近神。'},
      {k:'D', text:'老實說，我很怕自己已經沒機會了，不確定神還要不要我。'}
    ],
    responses:{
      A:'你抓住的，正是這一章要說的——這條路不是你自己撐開的，是耶穌用祂的身體開的，門一直留著。有時候我們會忘記，靠近神不是因為今天表現夠好，而是因為那條路早就為你預備了。今晚可以試著輕輕說一句：「謝謝祢，為我把門留著。」',
      B:'那份「我搞砸太多次了」的重量，很多人都揹過。你知道嗎，你會覺得沉，正是因為你還在乎、還想靠近——如果真的不在乎了，就不會有這份重。理論和心之間的距離，不用今天就走完。或許可以先對神說一句實話：「我知道祢說有赦免，但我心裡還沒放下，請幫我。」',
      C:'想先做點什麼、先夠好才敢靠近，這種心情很誠實，也很累人。可是這一章偏偏說，那條又新又活的路是耶穌開的，不是我們補償出來、掙來的入場券。你不需要先把自己修好，才被歡迎。可以問問自己：如果不用先夠好，我現在最想對神說的第一句話會是什麼？',
      D:'謝謝你這麼老實。先放一件事在你心上：這一章裡那段很重的警告（26-31節），講的是一個人得知真道以後，仍然公然、決絕地轉身，把神的兒子踐踏在腳下的那種剛硬背棄。可是你現在的心情剛好相反——你會怕、你還想回到神面前，這份怕本身就說明你的心還在祂這裡，你不是那段話在描述的人。沒有人要逼你現在就確定「我一定得救」，也沒有「再犯一次就來不及」這種最後通牒。這一章真正要你看見的，是耶穌已經開了一條又新又活的路，那扇門還開著。如果你心裡有一件一直跌倒、跌到不知道還有沒有臉回去的事，你不用一個人扛——可以先只說這一句：「神，我不確定，但我還在這裡。」'
    },
    reflectionTitle:'坦然進前',
    reflection:'希伯來書第10章先講了一件讓人鬆一口氣的事：舊約的祭要年年獻，卻永遠除不盡罪，但基督一次獻上自己，就叫「那得以成聖的人永遠完全」，神甚至說祂不再記念我們的罪愆。正因如此，作者說我們可以「因耶穌的血得以坦然進入至聖所」，存著充足的信心來到神面前。這一章中間也有一段很嚴厲的警告，忠實地讓我們看見背棄神有多嚴重；但整章的落點，是「不可丟棄勇敢的心」，因為「那應許我們的是信實的」。\n\n你心裡有沒有一件事，一想起就冒出「我是不是回不去了」？試著把它輕輕放在神面前，不用先解決、不用先夠好。問問自己：如果那條又新又活的路真的還開著，我今天願不願意，只往前挪一小步？',
    baseItem:{emoji:'🌄', name:'又新又活的路', desc:'「是藉著他給我們開了一條又新又活的路，從幔子經過，這幔子就是他的身體。」', slot:'bg'},
    bonusItem:{emoji:'❤️‍🔥', name:'勇敢的心', desc:'「所以，你們不可丟棄勇敢的心；存這樣的心必得大賞賜。」', slot:'hat'}
  },
  {
    chapter:'HEB11', sceneEmoji:'🌌', readTime:5,
    guide:{
      intro:'希伯來書11章是整本聖經最有名的「信心榜」：作者一口氣點名亞伯，挪亞，亞伯拉罕，摩西，喇合這些憑著信往前的人。但作者沒有把它寫成一串成功故事——很多人到死都沒看到神應許的實現，還有人為信心受盡苦難。這一章想說的是，信心不是贏得什麼，是在看不見裡仍然往前走。',
      outline:[
        {nodes:'1-3節', text:'信的定義：信就是所望之事的實底，是未見之事的確據；連整個世界都是憑信才明白是神造的。'},
        {nodes:'4-31節', text:'因著信的長名單：亞伯，挪亞，亞伯拉罕，摩西，喇合……一個個憑信往前，但他們不是天生的偉人。'},
        {nodes:'13、39-40節', text:'這些人都存著信心死了，並沒有得著所應許的，只從遠處望見，承認自己在世上是客旅，是寄居的。 ✦'},
        {nodes:'32-38節', text:'還有人為信受盡嚴刑，被鋸鋸死，飄流曠野；信心名單裡也有滿是傷痕的人。'}
      ],
      focus:'今日情境題聚焦在 1、13、39-40節——信不是超人的戰績，是一群看不見結局，甚至沒得著應許的人，仍存著信心往前。'
    },
    verse:'「信就是所望之事的實底，是未見之事的確據。」',
    verseRef:'—— 希伯來書 11:1',
    scene:'希伯來書11章像一份長長的點名冊，作者把歷世歷代憑信心往前的人一個個寫下來。可是讀著讀著會發現，這些人很多到死都沒看到神應許的實現，有人甚至為信心受盡苦難。信心榜原來不是一面得獎牆，是一群在看不見裡仍往前走的人。',
    q:'我信得跌跌撞撞，也看不到神的應許在我身上實現，這樣算不算信？',
    choices:[
      {k:'A', text:'有時我信得很用力，卻好像什麼都沒發生，會懷疑是不是自己不夠好。'},
      {k:'B', text:'我信，但老實說看不到神的應許實現，有點灰心。'},
      {k:'C', text:'我大概能接受「還沒得著」也是信的一部分，只是需要有人陪我這樣走。'},
      {k:'D', text:'老實說我信心很小，看到聖經那些偉人只覺得離自己好遠。'}
    ],
    responses:{
      A:'你信得那麼用力，這件事本身就很不容易。這一章裡有人存著信心死了，也沒看到應許實現，聖經沒說他們信心不夠，反而把他們寫進名單裡。你不是不夠好，你是還在路上。今晚可以試著對神說一句：「我還沒看到，但我還在。」',
      B:'灰心不是沒信心，是你真的在乎，才會失望。11章13節那群人並沒有得著所應許的，卻仍是信心的榜樣——原來看不到，也可以是信的一部分。你不用假裝不灰心。找一個你信得過的人，把「我有點撐不下去了」這句話說出口，不用自己扛。',
      C:'你已經摸到這一章最深的地方了——信不是一個人硬撐，是一群客旅結伴往前。需要有人陪，不是軟弱，是誠實。這禮拜可以主動找一個人問：「我們可以一起走一段嗎？」同行本身就是恩典。',
      D:'那些名字聽起來很遠，但亞伯拉罕說過謊，喇合當過妓女，他們不是天生的偉人，是一群跌跌撞撞卻沒有停下來的人。你的信心小沒關係，這名單從來不是績效榜，是同行的隊伍，也留了位置給你。今晚不用勉強自己相信什麼大道理，只要說一句：「神，我信得很小，但我在這裡。」'
    },
    reflectionTitle:'未見之信',
    reflection:'希伯來書11章被稱為「信心榜」，一個個名字排下來——亞伯，挪亞，亞伯拉罕，摩西，喇合。但這名單不全是風光：13節說，這些人都是存著信心死的，並沒有得著所應許的；35到38節更有人受盡嚴刑，被鋸鋸死，飄流在曠野和山洞裡。原來信心不是超人的戰績，是一群看不見結局，卻仍往前走的人。\n\n你現在有沒有一件事，信了很久卻還沒看到答案？如果神今天沒有要你信得更多，更強，只是要你在看不見裡再往前一小步，那一步會是什麼？',
    baseItem:{emoji:'🧭', name:'客旅的印記', desc:'「這些人都是存著信心死的，並沒有得著所應許的；卻從遠處望見，且歡喜迎接，又承認自己在世上是客旅，是寄居的。」', slot:'hat'},
    bonusItem:{emoji:'🏙️', name:'天上的家鄉', desc:'「他們卻羨慕一個更美的家鄉，就是在天上的。所以神被稱為他們的神，並不以為恥，因為他已經給他們預備了一座城。」', slot:'bg'}
  },
  {
    chapter:'HEB12', sceneEmoji:'🏃', readTime:5,
    guide:{
      intro:'希伯來書第12章像一場賽跑的畫面。作者說，在你前面已經有一大群跑完全程的人，像雲彩一樣圍著你；你只管放下重擔，望向那位跑在最前面，也親自走過苦路的耶穌。接著他談到神的管教，說神待我們像父親待兒女，不是為了處罰，而是要我們得益處；最後帶我們來到錫安山，來到那位新約中保耶穌的面前。',
      outline:[
        {nodes:'1-3節', text:'見證人如同雲彩圍著你，放下重擔往前奔，把眼光放在那位也親自受過苦的耶穌身上。 ✦'},
        {nodes:'5-11節', text:'神的管教像父親待兒女，當時覺得愁苦，後來卻結出平安的義果。這管教是要我們有份於祂的聖潔，不是為了某個過錯處罰你。'},
        {nodes:'12-17節', text:'把下垂的手，發酸的腿挺起來；追求與眾人和睦，也追求聖潔，別像以掃為了一點食物賣了長子的名分。'},
        {nodes:'18-29節', text:'你來到的不是那座使人戰兢的山，而是錫安山，來到那位新約中保耶穌的面前；所以不可棄絕那位向你說話的主，因為我們得了不能震動的國。'}
      ],
      focus:'今日情境題聚焦在 1-3節——有一位跑在你前面，也親自走過苦路的耶穌，正等你把眼光放在祂身上。'
    },
    verse:'「仰望為我們信心創始成終的耶穌。他因那擺在前面的喜樂，就輕看羞辱，忍受了十字架的苦難，便坐在神寶座的右邊。」',
    verseRef:'—— 希伯來書 12:2',
    scene:'人生總有些階段，像在跑一段看不到終點的長路，重擔壓著肩膀，很想停下來。希伯來書說，在你前面早已有一大群跑完的人，像雲彩一樣圍著你；而最前面那一位是耶穌——祂不是站在終點喊你加油，而是自己先跑過，還為你忍受了十字架的苦。',
    q:'你最近有沒有一段路，是又累又看不到終點的？當有人對你說『把眼光放在耶穌身上』，你心裡真正的反應是什麼？',
    choices:[
      {k:'A', text:'這句話幫得上我，想到祂也走過，我就還能再撐一下'},
      {k:'B', text:'我知道該望向祂，但眼前的重擔太大，很難把眼光移開'},
      {k:'C', text:'我願意試著望向祂，只是現在還很模糊，抓不太到'},
      {k:'D', text:'老實說我現在只覺得痛，還沒辦法去想這代表什麼意思'}
    ],
    responses:{
      A:'『祂也走過』這件事，有時候比任何道理都更讓人撐得住。你不是一個人在跑，前面那位跑過同一段路，還受過更重的苦。今天累的時候，可以抬頭對祂說一句：『耶穌，你也走過，我跟著你再走一步。』',
      B:'重擔很重的時候，要人立刻把眼光移開幾乎不可能，這不是你不夠屬靈。經文沒有叫你假裝重擔不存在，是說可以『放下』——一次放下一點。今天挑那個最沉的，試著對祂說出口：『這一件太重了，我先交給你扛一下。』',
      C:'望向祂卻覺得模糊，抓不太到，這種狀態很真實，很多人都有過。信心不是一次就看清楚，是在模糊裡還願意抬一下頭。今天不用勉強自己看清，就先說一句：『耶穌，我看不太清楚你，但我願意朝你的方向多待一會兒。』',
      D:'只覺得痛，還沒辦法去想這代表什麼，這不是信心不夠，是痛本來就有重量。聖經自己也很老實，說有些過程『當時不覺得快樂，反覺得愁苦』——它沒有要你馬上把苦想通，也沒有說這是誰在罰你。你的苦是什麼意思，不必急著現在給答案。今天可以只說這一句，剩下的留給以後：『我現在就是很痛，我把這個痛，先放在你面前。』'
    },
    reflectionTitle:'有祂在前',
    reflection:'希伯來書第12章緊接在『信心榜』（第11章）後面。作者剛數完一長串憑信心走過的前輩，接著說：這許多見證人如同雲彩圍著我們，所以可以放下重擔，奔前面的路程，仰望那位信心創始成終的耶穌。祂不是遠遠看你跑，而是自己先跑過整段，還忍受了十字架的苦難。這一章也很誠實，它沒有把苦說得輕鬆，反而承認有些過程『當時不覺得快樂，反覺得愁苦』。\n\n你現在正在跑的那一段，最重的重擔是什麼？如果耶穌就在你前面幾步，是那位也走過苦路的，你想先跟祂說哪一句真心話？如果你今天還想不通這段路的意義，也沒關係，你可以只是把它放在祂面前，不急著找答案。',
    baseItem:{emoji:'☁️', name:'圍繞的見證人', desc:'「我們既有這許多的見證人，如同雲彩圍著我們，就當放下各樣的重擔，脫去容易纏累我們的罪，存心忍耐，奔那擺在我們前頭的路程，」', slot:'bg'},
    bonusItem:{emoji:'👑', name:'兒子的名分', desc:'「你們所忍受的，是神管教你們，待你們如同待兒子。焉有兒子不被父親管教的呢？」', slot:'hat'}
  },
  {
    chapter:'HEB13', sceneEmoji:'⚓', readTime:4,
    guide:{
      intro:'希伯來書最後一章，是整卷長篇論述之後的溫柔收尾。作者不再談深奧的道理，而是回到最實際的叮嚀——怎麼相愛，怎麼生活，怎麼把心安放在對的地方。所有勸勉的落點只有一句：主永不撇下你，而且祂昨日今日一直到永遠都不改變。',
      outline:[
        {nodes:'1-4節', text:'收尾的實際勸勉：常存弟兄相愛，用愛心接待客旅，記念被捆綁和遭苦害的人，也看重婚姻的聖潔。'},
        {nodes:'5-8節', text:'存心不可貪愛錢財，要以自己所有的為足，因為主親口說「我總不撇下你，也不丟棄你」，所以我們可以放膽說主是幫助我的；而這位耶穌基督，從昨日到永遠都是一樣的，永不改變。 ✦'},
        {nodes:'9-16節', text:'不要被怪異的教訓勾引，人心要靠神的恩典得堅固；當出到營外就近耶穌，常常以頌讚為祭獻上，也不忘記行善和捐輸。'},
        {nodes:'17-19節', text:'想念並依從那些引導你們，為你們靈魂時刻警醒的人，也為傳道人代禱。'},
        {nodes:'20-25節', text:'末了的祝福：願那使群羊的大牧人耶穌從死裡復活，又賜下平安的神，在各樣善事上成全你們；願榮耀歸給祂，最後以問安作結。'}
      ],
      focus:'今日情境題聚焦在 5-8節——在錢財、變動，以及自己的反覆不定裡，抓住主親口的應許「我總不撇下你，也不丟棄你」，還有那位昨日今日一直到永遠都不改變的耶穌。'
    },
    verse:'「耶穌基督昨日、今日、一直到永遠，是一樣的。」',
    verseRef:'—— 希伯來書 13:8',
    scene:'整卷希伯來書講了十二章的大祭司與更美之約，最後一章卻回到最日常的叮嚀：好好相愛，看重婚姻，不要貪錢，學會知足。講完這些，作者停在主親口的一句話上——『我總不撇下你，也不丟棄你。』在一切會變的東西之後，他要你記得那位不變的：『耶穌基督昨日、今日、一直到永遠，是一樣的。』',
    q:'你生活裡有什麼一直在變——你的心情，你和人的關係，你對自己的評價，或你對神的感覺？當這些全都在晃的時候，「有一位不撇下你，也不改變」這句話，對現在的你像什麼？',
    choices:[
      {k:'A', text:'這句話現在是我的浮木，我抓著它撐過很多晃動的日子。'},
      {k:'B', text:'我理性上相信，但情緒上還是常常覺得是自己在撐，沒人接住。'},
      {k:'C', text:'老實說，我心裡有個聲音一直覺得神會撇下我，尤其在我搞砸的時候。'},
      {k:'D', text:'我最近變動太多，連我自己都反覆不定，很難去想那位「不變的」是什麼感覺。'}
    ],
    responses:{
      A:'你已經把重量放對地方了——不是放在你抓得多緊，而是放在祂不會鬆手。祂的不撇下，從來不取決於你今天信得夠不夠穩。今晚可以對祂說一句：「我今天又靠祢的不撇下撐過來了，謝謝祢一直都在。」',
      B:'理性相信，情緒卻還是覺得孤單，這不是你信得不夠，而是你太久都自己一個人撐了。祂的應許不是要你假裝不累，而是要在你快撐不住的那一刻接住你。試著把「其實我好累，我需要有人接住我」這句話，先對祂說一次——不用先感覺得到，只要先說出來。',
      C:'那個「祂會在我搞砸的時候撇下我」的聲音，多半不是從神來的，而是某個曾經真的離開過你的人，留在你心裡的回音。但主親口說的是「我總不撇下你，也不丟棄你」——祂沒有在後面加上「除非你表現得夠好」。這週那個聲音再出現的時候，可以輕輕問自己一句：「這是神說的，還是別人留給我的？」',
      D:'當你自己都反覆不定的時候，有一個好消息——那位不變的，不需要你先穩定下來，才願意靠近你。你不用先把自己整理好。可以只做一件很小的事：找一個安靜的片刻，什麼都不用想，只對祂說「我現在很亂，但我知道祢沒有變」。'
    },
    reflectionTitle:'祂不放手',
    reflection:'希伯來書寫給一群信了耶穌卻在壓力下想退回老路的人。作者花了十二章講耶穌比一切都更美更完全，最後卻落在最樸素的一句安慰上：主親口說「我總不撇下你，也不丟棄你」。這句話神在舊約就對祂的百姓說過，如今作者把它重新送給每一個覺得快撐不住的人——你所倚靠的這一位，從昨天到今天，一直到永遠，都不會變。\n\n你現在最怕被誰撇下？又在哪一件事上，你偷偷覺得神會像那個人一樣，最後也離開你？把那件事，還有那個名字，安靜地帶到祂面前，聽祂再對你說一次那句話——我總不撇下你。',
    baseItem:{emoji:'🫂', name:'不撇下的應許', desc:'「你們存心不可貪愛錢財，要以自己所有的為足；因為主曾說：『我總不撇下你，也不丟棄你。』」', slot:'hat'},
    bonusItem:{emoji:'🛡️', name:'不懼怕的膽量', desc:'「所以我們可以放膽說：主是幫助我的，我必不懼怕；人能把我怎麼樣呢？」', slot:'hand'}
  },
  {
    chapter:'JAS1', sceneEmoji:'🧭', readTime:4,
    guide:{
      intro:'雅各書一開場就講一件很違反直覺的事：人生落在一關又一關的試煉裡，居然可以當成喜樂。雅各不是要你假裝不苦，而是說這些難若有神在其中，能把信心磨出忍耐，磨向成熟。他還補了一個很實際的出口——你若覺得自己沒有智慧走過去，可以直接開口求神，祂厚厚地賜給人，也不責備你問。',
      outline:[
        {nodes:'1-8節', text:'落在百般試煉中要以為大喜樂，因為信心經過試驗就生忍耐，忍耐使人成熟完備；缺智慧的可以求那厚賜與眾人的神，只要憑信心求。 ✦'},
        {nodes:'9-12節', text:'卑微的弟兄升高，富足的降卑，都像草上的花一樣會過去；忍受試探的人是有福的，必得生命的冠冕。'},
        {nodes:'13-18節', text:'試探不是從神來的，而是人被自己的私慾牽引；但各樣美善的恩賜都是從眾光之父那裡降下來的，祂沒有改變。'},
        {nodes:'19-27節', text:'要快快地聽，慢慢地說，慢慢地動怒；不要單單聽道，更要行道，看顧患難中的孤兒寡婦，保守自己不沾染世俗，才是真虔誠。'}
      ],
      focus:'今日情境題聚焦在 1:2-5節——重點放在第5節那個出口：當你落在試煉裡，暫時喜樂不起來的時候，可以求神給你走過去的智慧。'
    },
    verse:'「你們中間若有缺少智慧的，應當求那厚賜與眾人、也不斥責人的神，主就必賜給他。」',
    verseRef:'—— 雅各書 1:5',
    scene:'雅各一開口就說，落在百般試煉裡要以為大喜樂。可是說真的，人在難裡的時候，多半喜樂不出來，只覺得累，覺得撐。雅各沒有停在那句口號，他接著給了一條很實際的路：你若覺得自己沒有智慧走過眼前這關，可以直接開口求神，祂厚厚地賜給人，也不會嫌你問。',
    q:'想想你現在正卡著的那件難事——如果暫時還喜樂不起來，你願不願意先求神給你一點走過去的智慧？',
    choices:[
      {k:'A', text:'願意，我現在就想求神幫我看清這關該怎麼走'},
      {k:'B', text:'我試試看，雖然一邊求還是一邊覺得很難'},
      {k:'C', text:'老實說我連喜樂都擠不出來，更別說開口求了'},
      {k:'D', text:'我一直覺得要自己撐過去，很難想到可以求神'}
    ],
    responses:{
      A:'你不是先擠出喜樂才有資格求，而是一發現自己缺，就直接開口——這正是雅各說的那條路。神厚厚地賜給人，也不責備你問。今天就把那件卡住的事挑一個最具體的點，對祂說：「這一關我不知道怎麼走，求祢給我智慧。」',
      B:'一邊求，一邊還是覺得難，這不是信心不夠，這就是真實走在試煉裡的樣子。雅各沒有要你先感覺好起來才來求。你可以照實對神說：「我還是很難受，但我先把這件事交給祢。」把難和求，一起帶到祂面前，都可以。',
      C:'喜樂擠不出來，是真的，你不用為了「該喜樂」而假裝。雅各那句「以為大喜樂」不是要壓你，而這一章也留了位置給現在只覺得難的你——連求都提不起勁的時候，光是誠實說一句「神啊，我現在只覺得難」，就已經是把心轉向祂了。今天，就說這一句，夠了。',
      D:'一直覺得要自己撐，可能是你太習慣扛，也可能沒人告訴過你「其實可以求」。雅各特別點出：缺智慧的，可以求那厚賜與眾人的神。求，不是軟弱，是把重擔放對地方。今天試著鬆一點點手，對祂說一句：「這件事，我不想再自己一個人扛了。」'
    },
    reflectionTitle:'缺了就求',
    reflection:'雅各寫這封信給正在經歷各樣試煉的信徒。他一開頭沒有叫人硬撐，也沒有叫人假裝快樂，他說的是：這些試煉若交在神手裡，能把信心磨出忍耐，磨向成熟。而緊接著，他給了一個很溫柔的出口——你若在其中覺得沒有智慧，不知道怎麼走，就求那厚賜與眾人的神。祂給的時候是厚厚地給，而且不責備你問。\n\n此刻你心裡那件最難的事，是什麼？如果你暫時還喜樂不起來，沒關係，那很真實。但你願不願意，就在這個還沒走出來的地方，先向神求一點智慧——不是求祂馬上把難拿走，而是求祂讓你看見，下一步可以怎麼走？',
    baseItem:{emoji:'👑', name:'生命的冠冕', desc:'「忍受試探的人是有福的，因為他經過試驗以後，必得生命的冠冕；這是主應許給那些愛他之人的。」', slot:'hat'},
    bonusItem:{emoji:'🌟', name:'美善的恩賜', desc:'「各樣美善的恩賜和各樣全備的賞賜都是從上頭來的，從眾光之父那裡降下來的；在他並沒有改變，也沒有轉動的影兒。」', slot:'bg'}
  },
  {
    chapter:'JAS2', sceneEmoji:'👐', readTime:4,
    guide:{
      intro:'雅各書第2章談一件很生活的事：信仰不是只停在嘴上，而是會流進你怎麼對待人。前半段雅各責備那種看人穿著就決定態度的勢利，後半段講出全卷最有名的一句「信心若沒有行為就是死的」，並用亞伯拉罕和喇合說明真信心會自然活出來。',
      outline:[
        {nodes:'1-13節', text:'雅各提醒大家不要按外貌待人，看到穿金戴銀的就巴結，看到衣衫破舊的就冷落；真正的信仰會活出愛人如己的憐憫。 ✦'},
        {nodes:'14-17節', text:'光嘴上說自己有信心，卻不理會身邊人的冷暖，這樣的信心是空的，像身體沒有呼吸一樣。'},
        {nodes:'18-26節', text:'雅各舉亞伯拉罕和喇合為例，說明真信心會自然長出行為，兩者本是一體，分不開。'}
      ],
      focus:'今日情境題聚焦在 1-4節——雅各說不可按外貌待人。我們把它當成一個溫柔的邀請：讓信仰流到你怎麼對待身邊的人，而不是拿來檢查自己做得夠不夠。'
    },
    verse:'「這樣，信心若沒有行為就是死的。」',
    verseRef:'—— 雅各書 2:17',
    scene:'雅各寫信給一群信主的人，卻發現他們聚會時，看到帶金戒指，穿華美衣服的就熱情招待，看到衣衫破舊的窮人就叫他站到一邊。雅各心疼地提醒：你信的是那位不看外貌的主，你待人的方式，其實正在說出你心裡信的是什麼。',
    q:'如果信仰會悄悄影響你怎麼對待身邊的人，最近你最想把這份善意多給一點的，是誰？',
    choices:[
      {k:'A', text:'心裡浮現一個名字，我知道我可以對他更溫柔一點。'},
      {k:'B', text:'我對合得來的人很好，對「麻煩」的人就本能地保持距離，這點我知道。'},
      {k:'C', text:'我也想，但我常常是那個累到沒力氣顧別人的人。'},
      {k:'D', text:'說到「信心要有行為」我就心虛，覺得自己活得很不像樣，不太敢想。'}
    ],
    responses:{
      A:'你心裡已經浮現那個名字，這本身就是信心在動的樣子——它不是壓力，是一股想靠近人的溫柔。不用做大事，也許就是下次見到他，多問一句「你最近還好嗎」。你願意讓那句話，這禮拜真的說出口嗎？',
      B:'我們都有「合得來」和「嫌麻煩」的分別，雅各不是要罵你，是想讓你看見：那個你本能想閃的人，也是主看重的人。先不用勉強自己喜歡他，只要下次不急著轉身。這週再遇到那個「麻煩」的人時，試著慢一秒再決定怎麼回應，好嗎？',
      C:'累到沒力氣顧別人，不是你信心不夠，是你自己也需要被顧。雅各講的行為，從來不是壓垮人的績效；真信心有時候長出來的第一個行為，是誠實說「我需要休息」。今天先照顧好自己，這也算數。你願意對神說一句「我先歇一下」嗎？',
      D:'「覺得自己活得很不像樣」——你會這樣想，正是因為你真的在乎，一個不在乎的人根本不會為這個心虛。信心不是一張成績單，神看的不是你達標沒有，是你還願意回頭看祂。你不用一次就變好，只要今天別再對自己判死刑。試著跟神說：「我很糟，但我還在這裡。」祂會接住這句話。'
    },
    reflectionTitle:'活的信心',
    reflection:'雅各說「信心若沒有行為就是死的」，很多人讀到這句話會嚇一跳，以為神在拿行為打分數。但他的意思其實更溫柔：真的信心是活的，活的東西會呼吸，會長大，會自然流出對人的善意，就像亞伯拉罕和喇合那樣。他不是在替你打分數，而是在說信心本來就會活出來，你不需要用力擠。\n\n回想這一天，你對身邊的人，哪一個微小的舉動，其實是你心裡的信仰悄悄流出來的？如果最近你覺得自己什麼都流不出來，那也沒關係——先讓神來愛你，不用急著證明什麼，你願意嗎？',
    baseItem:{emoji:'📜', name:'至尊的律法', desc:'「經上記著說：『要愛人如己。』你們若全守這至尊的律法才是好的。」', slot:'hand'},
    bonusItem:{emoji:'🤝', name:'神的朋友', desc:'「這就應驗經上所說：『亞伯拉罕信神，這就算為他的義。』他又得稱為神的朋友。」', slot:'hat'}
  },
  {
    chapter:'JAS3', sceneEmoji:'🔥', readTime:4,
    guide:{
      intro:'雅各書第三章談一件我們每天都在做，卻最難管好的事——說話。雅各說舌頭雖然是身上最小的部位，卻像小小的火苗，能點起一整片森林，連最有經驗的人也沒辦法完全馴服它。但他沒有停在自責，而是把我們的眼光帶向另一種說話的方式：從上頭來的智慧，先是清潔，然後是和平，溫柔又充滿憐憫。',
      outline:[
        {nodes:'1-6節', text:'話語上的過失最難避免；舌頭雖是身上最小的部位，卻像馬嘴裡的嚼環，像大船上的小舵，牽動著全身。'},
        {nodes:'7-8節', text:'各樣的走獸飛禽都能被人制伏，唯獨舌頭沒有人能制伏——連寫這封信的雅各自己也承認做不到。 ✦'},
        {nodes:'9-12節', text:'同一張口，既頌讚神又咒詛人；雅各說這是不應當的，提醒我們話語有祝福人，也有傷人的兩面。'},
        {nodes:'13-18節', text:'雅各對比兩種智慧：屬地的帶著嫉妒和紛爭，只會帶來擾亂；從上頭來的，先是清潔，後是和平，多結善果。'}
      ],
      focus:'今日情境題聚焦在 7-8節——連使徒雅各都老實承認，沒有人能完全制伏自己的舌頭，所以偶爾說錯話，不代表你信仰失敗。我們一起看看，一句讓自己後悔的話，可以怎麼溫柔地面對。'
    },
    verse:'「惟獨舌頭沒有人能制伏，是不止息的惡物，滿了害死人的毒氣。」',
    verseRef:'—— 雅各書 3:8',
    scene:'雅各在信裡談到一件很誠實的事：舌頭是全身最小的部位，卻最難管。他說各樣的走獸飛禽都被人制伏了，唯獨舌頭，沒有人能完全制伏。這不是要我們為說錯話而定自己的罪，而是一種釋放——連寫下這封信的人都承認做不到，那麼偶爾脫口而出的一句話，並不等於你整個人失敗了。',
    q:'回想最近，有沒有一句你說出口以後，心裡有點後悔的話？當它又浮上心頭時，你的反應比較接近哪一種？',
    choices:[
      {k:'A', text:'我會一直反覆想那句話，覺得自己怎麼又搞砸了。'},
      {k:'B', text:'我想去把它修補回來，哪怕只是簡單說一句對不起。'},
      {k:'C', text:'我會提醒自己，下次說話前先停個半秒。'},
      {k:'D', text:'老實說，話都說出去了，收不回來，我覺得只能算了。'}
    ],
    responses:{
      A:'一直重播那句話，其實說明你在乎——你在乎有沒有傷到人，這份在乎本身就是柔軟的心。雅各說沒有人能制伏舌頭，連他自己也算在裡面；所以你說錯的那一次，不是你這個人壞掉了，只是舌頭本來就難管。要不要試著把那句在腦裡轉了很多遍的話，換成一句對自己說的話：「那句我確實說得不好，但我不是壞人。」',
      B:'想去修補，是很有勇氣的一步——因為承認自己說錯，比假裝沒事難多了。你不需要長篇大論，有時候一句「我那天說的話，我想跟你道個歉」就夠了。今天可以先在心裡想好一個對象，想好一句話；如果還沒準備好開口，光是把這句道歉在心裡練一遍，也已經在往和好的方向走了。',
      C:'「說話前先停半秒」聽起來很小，其實是很實際的智慧——雅各說從上頭來的智慧，先是清潔，後是和平，常常就藏在那半秒的停頓裡。不用要求自己每次都做到，先挑一個最容易失言的場合，也許是很累的時候，或是面對最親近的人，在那裡練習就好。下次那個場合來臨前，可以先對自己說一句：「這一次，我慢一點。」',
      D:'你說得很真實——話一旦出口，確實收不回來，這種無力感，其實很多人都懂。雅各也沒有假裝舌頭可以被完全馴服，他反而老實地承認，沒有人能制伏它。所以「算了」有時候不是放棄，而是承認自己的有限，這並不丟臉。如果心裡其實還輕輕掛著那句話，先不用急著做什麼大事，可以問問自己：「這件事，我現在更需要的，是原諒對方，還是先原諒自己？」'
    },
    reflectionTitle:'難管的舌',
    reflection:'雅各用了三個畫面來形容舌頭：馬嘴裡的嚼環，大船上的小舵，還有能點起整片森林的小火苗。他想說的是，話語雖小，重量卻很大。但他接著承認了一件讓人鬆一口氣的事——連他自己，也沒辦法完全制伏自己的舌頭。所以這段經文從來不是要你變成一個永遠不失言的人。\n\n如果連使徒都說沒有人能制伏舌頭，那麼今天，你可以怎麼溫柔一點地對待那個曾經說錯話的自己？而在你心裡，有沒有一句話，是你想重新好好說一次的——不管是對別人，還是對自己？',
    baseItem:{emoji:'🕊️', name:'溫柔裡的善行', desc:'「你們中間誰是有智慧有見識的呢？他就當在智慧的溫柔上顯出他的善行來。」', slot:'hat'},
    bonusItem:{emoji:'☀️', name:'從上頭來的智慧', desc:'「惟獨從上頭來的智慧，先是清潔，後是和平，溫良柔順，滿有憐憫，多結善果，沒有偏見，沒有假冒。」', slot:'bg'}
  },
  {
    chapter:'JAS4', sceneEmoji:'🤲', readTime:4,
    guide:{
      intro:'雅各書第 4 章談的是紛爭的根源：原來我們與人之間的衝突，很多時候是從自己心裡的慾望交戰來的。雅各沒有停在指責，而是給出路——神阻擋驕傲的人，卻賜恩給謙卑的人；只要你願意回轉親近祂，祂就親近你。最後他提醒：別為明天誇口，因為生命短得像一片雲霧。',
      outline:[
        {nodes:'1-3節', text:'雅各戳破紛爭的真相：那些爭吵鬥毆，其實是從心裡沒停過的私慾交戰來的；想要卻得不著，於是彼此傷害。'},
        {nodes:'4-10節', text:'神阻擋驕傲的人，賜恩給謙卑的人。就在最緊的地方，雅各遞出邀請：「你們親近神，神就必親近你們」——不是等你夠好才靠近，是你先挪一步，祂就迎上來。 ✦'},
        {nodes:'11-12節', text:'不要彼此批評論斷，因為設立律法的只有一位；先照顧自己怎麼待人，而不是急著審判別人。'},
        {nodes:'13-17節', text:'不要為明天張狂誇口，因為生命如同一片雲霧，出現少時就不見了；把「主若願意」放回每個計畫裡。'}
      ],
      focus:'今日情境題聚焦在 8節「你們親近神，神就必親近你們」——把後面潔淨手和清潔心讀成回轉的邀請，而不是資格門檻，邀請你先向神鬆開心裡那場角力。'
    },
    verse:'「你們親近神，神就必親近你們。」',
    verseRef:'—— 雅各書 4:8',
    scene:'雅各戳破一個我們常忽略的真相：外面的爭吵，常常是心裡一場沒停過的角力——為了想得到，為了比高下，為了那件放不下的事。就在這樣的心裡，他遞出一句話：「你們親近神，神就必親近你們。」這不是門檻，是邀請；不是等你夠乾淨了才靠近，而是你先挪一步，祂就迎上來。',
    q:'你心裡是不是也有一場正在進行的角力——為某件事跟人較勁，或跟自己過不去？如果神現在對你說「你先靠近就好」，你願意先鬆開哪一根手指？',
    choices:[
      {k:'A', text:'願意試試看，今天就把這件正在角力的事，安靜帶到神面前說一說。'},
      {k:'B', text:'我知道該放下，但那口氣還沒消，現在要我鬆手真的很難。'},
      {k:'C', text:'老實說我根本還不想放，那件事我覺得我沒錯，憑什麼是我先鬆手？'},
      {k:'D', text:'我甚至沒發現自己一直在角力，被這樣一問才愣住。'}
    ],
    responses:{
      A:'願意先靠近，本身就是一種勇敢——你不是等自己準備好了才來，是帶著還沒解開的結來。神從不要求你先擺平一切才配靠近祂。今天不用急著求答案，就對祂說一句：「這件事我還在氣，但我先把它交在祢這裡。」',
      B:'那口氣還在，是很誠實的狀態，不用假裝已經放下了。鬆手不是一瞬間的事，有時是先承認「我還握著」。你可以今天先不急著放，只是輕輕問祂：「這件事為什麼讓我這麼難鬆手？」——光是願意問，你已經往祂那邊挪了一步。',
      C:'「憑什麼是我先鬆手」這句話裡，藏著很多還沒被看見的委屈，那是真的。神不是要你認輸，也不是要你假裝沒事；祂邀請的「親近」，是連這份不甘心都可以一起帶過去的。你不用今天就放，可以先誠實對祂說：「這件事我覺得我沒錯，我先把這份不甘心放在祢面前。」說出來，不等於認輸。',
      D:'被問住而愣住，其實是很珍貴的時刻——你剛剛看見了心裡那場一直在跑，自己卻沒察覺的角力。不用急著處理它，光是看見就已經是開始。今天可以留一句話給自己：「原來我一直在為這件事使力。」看見了，就有機會鬆開。'
    },
    reflectionTitle:'先靠近',
    reflection:'雅各書第 4 章一路講心裡的私慾交戰，講神阻擋驕傲的人，卻賜恩給謙卑的人。就在最緊的地方，他給了一句最溫柔的話：「你們親近神，神就必親近你們。」順序很重要——不是神等你夠好了才靠近你，是你一挪步，祂就迎上來。後面說的潔淨手和清潔心，不是資格審查，而是回轉的樣子：一個轉身，你就已經在祂面前了。\n\n此刻你心裡，有沒有一件正在角力的事？如果不必先解決它，只是先靠近，你會想對神說哪一句還沒說出口的話？',
    baseItem:{emoji:'👑', name:'謙卑者的冠冕', desc:'「務要在主面前自卑，主就必叫你們升高。」', slot:'hat'},
    bonusItem:{emoji:'🌫️', name:'雲霧的謙卑', desc:'「你們原來是一片雲霧，出現少時就不見了。」', slot:'bg'}
  },
  {
    chapter:'JAS5', sceneEmoji:'🙏', readTime:4,
    guide:{
      intro:'雅各書第五章是全書的結尾。雅各先嚴厲責備那些欺壓工人，虧欠工錢的富足人，警告苦難將臨到他們；接著他轉向受苦的弟兄，勸他們忍耐等候主再來，就像農夫耐心等候秋雨春雨。最後他把話收在一個很暖的畫面上：受苦的，生病的，軟弱的，都可以彼此認罪，互相代求，不必一個人扛——因為主是滿心憐憫，大有慈悲的。',
      outline:[
        {nodes:'1-6節', text:'雅各嚴厲責備欺壓工人，虧欠工錢，只顧自己享樂的富足人，警告苦難將臨（這段是說給壓迫者聽的，不是對正在受苦的你的指控）。'},
        {nodes:'7-12節', text:'勸弟兄忍耐等候主來，像農夫等秋雨春雨；不要彼此埋怨；以先知和約伯為受苦忍耐的榜樣，並看見主是滿心憐憫，大有慈悲的。'},
        {nodes:'13-18節', text:'受苦的就禱告，喜樂的就歌頌；生病的可以請長老來抹油禱告；彼此認罪，互相代求，並以以利亞的禱告為例。 ✦'},
        {nodes:'19-20節', text:'若有人使失迷真道的弟兄回轉，便是救了一個靈魂。'}
      ],
      focus:'今日情境題聚焦在 13-16節——雅各說「彼此認罪，互相代求」，把焦點放在「我可不可以不一個人扛，讓人陪我一起禱告」，也放在那位滿心憐憫（5:11）的主身上，而不是「禱告會不會換來醫治」。'
    },
    verse:'「所以你們要彼此認罪，互相代求，使你們可以得醫治。義人祈禱所發的力量是大有功效的。」',
    verseRef:'—— 雅各書 5:16',
    scene:'雅各書快結束時，寫了一段很體貼的話。他先重重責備了那些欺壓工人，虧欠工錢的富足人（那是說給壓迫者聽的，不是說給正在受苦的你）；接著他轉過身來，對受苦，生病，撐得很累的弟兄說：你不用一個人扛。有難處就禱告，也可以請教會的長老來，為你抹油禱告；彼此認罪，互相代求。原來在神的家裡，軟弱不是要藏起來的秘密，而是可以有人陪你一起帶到神面前的。',
    q:'有一件你一直一個人扛著的事——也許是一個重擔，一個傷，或一場久久沒好的病——你會願意讓別人陪你一起禱告嗎？',
    choices:[
      {k:'A', text:'願意，我其實很想有人陪，只是一直開不了口。'},
      {k:'B', text:'我會挑一兩個很信任的人，小小聲地說，不敢讓太多人知道。'},
      {k:'C', text:'老實說我做不到，把軟弱攤開給別人看，對我來說太難了，我寧可自己扛。'},
      {k:'D', text:'我已經禱告很久了，狀況還是沒變，我不太確定再找人一起禱告有什麼用。'}
    ],
    responses:{
      A:'「很想有人陪，卻一直開不了口」——這種卡住其實很多人都懂，那不是你不夠好，是把軟弱交出去本來就需要勇氣。雅各說「彼此認罪，互相代求」，正是因為神知道，人是需要有人陪著一起禱告的。你不用一次就攤開全部。今天可以先傳一句話給一個你信得過的人：「我最近有件事想請你幫我一起禱告，方便嗎？」',
      B:'你懂得挑信得過的人，小小聲地說，這不是膽小，是一種健康的智慧——軟弱本來就不必公告天下，能有一兩個安全的人已經很珍貴。雅各講的「互相代求」，要的正是這種真實的，彼此托住的關係，不是人多熱鬧。下次跟那一兩個人在一起時，可以試著把藏最深的那件事，也放進你們一起的禱告裡：「這個我一直沒說，今天想讓你們陪我一起交給神。」',
      C:'你願意誠實說「我做不到」，這句話本身就很不容易，一點都不用因此覺得自己信心差。把軟弱攤開給人看，對很多人來說真的很難，神不會因為你暫時做不到就少愛你一分。也許今天不用勉強找人，你可以先只跟神說，把那個「我寧可自己扛」的心情，原原本本告訴祂：「神啊，我還沒辦法讓別人看見，但我先讓祢看見。」等哪天預備好了，再往前一小步就好。',
      D:'這是最需要被溫柔對待的一種心情。你禱告了很久，狀況還是沒變，那種累和失望是真實的——請先聽清楚一件事：聖經從來沒有說「病沒好，是因為你信心不夠」，那不是神的心意，也不是這段經文的意思。雅各說「義人祈禱所發的力量是大有功效的」，但他緊接著提醒我們，主是「滿心憐憫，大有慈悲」的——祂沒有在你身上算帳。找人一起禱告，不是為了「換來一個結果」，是為了在還沒有答案的日子裡，你不必一個人撐。今天你什麼都不必求成，只要對神說一句：「我還在痛，但我不想再自己一個人了。」'
    },
    reflectionTitle:'不必獨扛',
    reflection:'雅各書的結尾很溫柔。他責備完欺壓工人的富足人之後，話鋒轉向那些正在受苦，生病，撐得很累的人，對他們說：你不必獨自面對。有受苦的就禱告，有病的可以請長老來，奉主的名為他禱告；並且「彼此認罪，互相代求」。這裡最要緊的，不是「禱告一定會換來醫治」的公式——雅各在同一章裡也說，主是「滿心憐憫，大有慈悲」的，就像祂當年沒有丟下受盡苦難的約伯。神看重的，是在軟弱裡不再有人孤單。\n\n有沒有一件事，是你一直咬著牙自己扛，從來沒讓任何人陪你一起禱告過的？如果神此刻就坐在你旁邊，滿心憐憫地看著你，你會想先跟祂說哪一句？試著寫下一個你也許可以開口的人的名字——不是要你今天就找他，只是讓你知道，你不是非得一個人不可。',
    baseItem:{emoji:'💗', name:'滿心的憐憫', desc:'「那先前忍耐的人，我們稱他們是有福的。你們聽見過約伯的忍耐，也知道主給他的結局，明顯主是滿心憐憫，大有慈悲。」', slot:'hat'},
    bonusItem:{emoji:'🌧️', name:'等雨的農夫', desc:'「弟兄們哪，你們要忍耐，直到主來。看哪，農夫忍耐等候地裡寶貴的出產，直到得了秋雨春雨。」', slot:'bg'}
  },
  {
    chapter:'PE1_1', sceneEmoji:'🪙', readTime:5,
    guide:{
      intro:'彼得寫這封信，是寫給一群分散在各地，正在為信仰吃苦的人。他一開口就宣告一個很大的盼望：因為耶穌基督從死裡復活，我們得以重生，進入一個不會朽壞，為我們存留在天上的基業。可是彼得沒有假裝眼前不苦，他接著說，信心會在百般試煉裡被火試驗，就像金子被火煉一樣；他要說的是，這樣熬過來的信心，比會壞的金子更寶貴。',
      outline:[
        {nodes:'1-5節', text:'願頌讚歸給神，因祂照著自己的大憐憫，藉耶穌基督從死裡復活，重生了我們，叫我們有活潑的盼望，得著不能朽壞，存留在天上的基業。'},
        {nodes:'6-9節', text:'如今在百般試煉中暫時憂愁，是要叫信心經過試驗，比那被火試驗仍能壞的金子更寶貴；你們雖沒見過基督，卻因信祂，有說不出來，滿有榮光的大喜樂。 ✦'},
        {nodes:'10-12節', text:'這救恩連眾先知都曾切切尋求查考，連天使也願意詳細察看，是何等寶貴的一件事。'},
        {nodes:'13-25節', text:'所以要約束己心，謹慎自守，專心盼望；既蒙重生，就要彼此切實相愛，因為你們是藉著神活潑常存的道重生的。'}
      ],
      focus:'今日情境題聚焦在 1:6-7節——不是要你為難處高興，而是問一個很誠實的問題：當你正在苦裡，暫時喜樂不起來的時候，那個「活潑的盼望」，還能不能跟你的痛，一起待在同一個地方。'
    },
    verse:'「叫你們的信心既被試驗，就比那被火試驗仍然能壞的金子更顯寶貴，可以在耶穌基督顯現的時候得著稱讚、榮耀、尊貴。」',
    verseRef:'—— 彼得前書 1:7',
    scene:'彼得對一群正在受苦的人說「要大有喜樂」，可是他沒有停在這句話。他緊接著照實說：你們如今在百般的試煉中，是暫時憂愁的。他不是要你假裝不痛，而是說，這場難若交在神手裡，能把信心像金子一樣煉過，煉出比金子更寶貴的東西。只是說真的，人在苦裡的時候，「喜樂」這兩個字，常常怎麼也擠不出來。',
    q:'想想你現在正在難裡的那件事——如果你暫時喜樂不起來，聽到「要喜樂」甚至覺得有點喘不過氣，這時候的你，比較靠近哪一種？',
    choices:[
      {k:'A', text:'我心裡其實還留著一點盼望，雖然很淡，但它還在。'},
      {k:'B', text:'我信這場難有意義，只是現在還看不到，也還笑不出來。'},
      {k:'C', text:'老實說我只覺得累，盼望對現在的我有點遙遠。'},
      {k:'D', text:'我現在真的喜樂不起來，也不想假裝自己很好。'}
    ],
    responses:{
      A:'「還留著一點盼望，雖然很淡」——這一點點，其實就是彼得說的那個活潑的盼望；它不必很亮，只要還在，就夠了。盼望從來不是要你蓋過眼前的痛，而是能跟痛一起待著。今天不用把它放大，只要對神說一句：「這件事我還在難裡，但我沒有完全放掉盼望。」',
      B:'你信這場難有意義，卻還笑不出來——這兩件事可以同時是真的，你不用逼自己先笑得出來，才算有信心。彼得說信心是「被火試驗」出來的，火燒著的時候，本來就熱，就痛。今天可以誠實一點對祂說：「我相信這裡面有祢，可是我現在還很難受。」意義和眼淚，一起帶到祂面前，都可以。',
      C:'只覺得累，盼望變得很遙遠——這不是你信心不夠，是人在長期的難裡，本來就會這樣。彼得沒有要你硬生出盼望，他自己也說信徒是「暫時憂愁」的。今天不用勉強自己盼望什麼，光是把這句累說出口就好：「神啊，我現在只覺得累。」把累帶到祂面前，就已經是一種靠近了。',
      D:'喜樂不起來，也不想假裝——謝謝你這麼誠實，這比擠出一個笑容珍貴多了。神從來不需要你演給祂看，彼得那句「要大有喜樂」，也不是要壓你，要你否認現在的苦。你可以就這樣，不加修飾地對祂說：「我現在不好，我也不想假裝好。」祂接得住這句話，也接得住這樣的你。'
    },
    reflectionTitle:'盼望與痛',
    reflection:'彼得寫信給一群正在各樣試煉裡的信徒，他一開頭就講一個很大的盼望——因為基督從死裡復活，我們重生了，有一個不會朽壞，存留在天上的盼望。但他沒有用這個盼望去否認眼前的苦，他很誠實地說，你們「暫時憂愁」；他把盼望和憂愁，放進了同一句話裡。他要說的是，信心是在火裡被煉出來的，而火燒的時候，本來就會痛。\n\n此刻你心裡最難的那件事，是什麼？你會不會也覺得，一邊苦，一邊還要「有盼望」，是件很矛盾的事？其實不必二選一——你願不願意試試看，讓那一點點還沒熄的盼望，就安安靜靜地，跟你的痛待在一起，不用蓋過它，也不用假裝它不在？',
    baseItem:{emoji:'🌅', name:'活潑的盼望', desc:'「願頌讚歸與我們主耶穌基督的父神！他曾照自己的大憐憫，藉耶穌基督從死裡復活，重生了我們，叫我們有活潑的盼望，」', slot:'bg'},
    bonusItem:{emoji:'✨', name:'滿有榮光的喜樂', desc:'「你們雖然沒有見過他，卻是愛他；如今雖不得看見，卻因信他就有說不出來、滿有榮光的大喜樂；」', slot:'hat'}
  },
  {
    chapter:'PE1_2', sceneEmoji:'👑', readTime:5,
    guide:{
      intro:'彼得對一群在外邦人中被輕看，受欺負的信徒說：你們是活石，一塊一塊被神建造成為靈宮，作聖潔的祭司。第9節是整章的高峰，他一口氣給了他們一個全新的身分——被揀選的族類，有君尊的祭司，聖潔的國度，屬神的子民。章的後半（18-25節）談到第一世紀的家僕如何順服主人，並把眼光帶到基督身上：祂為我們受了苦，給我們留下腳蹤。',
      outline:[
        {nodes:'1-10節', text:'你們來到主面前，就像活石，被建造成為靈宮；你們是被揀選的族類，是有君尊的祭司，是屬神的子民，要宣揚那召你們出黑暗入奇妙光明者的美德。 ✦'},
        {nodes:'11-17節', text:'要在外邦人中品行端正，順服人間的制度，用行善堵住糊塗人的口；作神的僕人，卻要愛眾人，敬畏神。'},
        {nodes:'18-20節', text:'這是彼得對第一世紀「家僕」說的話——就算遇到乖僻的主人，因著良心仍能忍耐。這是那個時代家奴處境下的勸勉，不是美化奴隸制，也不是叫今天的人默默忍受傷害。'},
        {nodes:'21-25節', text:'基督為我們受過苦，給我們留下榜樣；祂被罵不還口，受害不說威嚇的話，只把自己交託那按公義審判人的主。這是「祂為我們受苦」的恩典，不是「所以你也該默默受苦」的命令。'}
      ],
      focus:'今日情境題聚焦在 2:9節——當你在一段不對等的關係裡（職場，體制，被看輕）懷疑自己到底有沒有價值，這一節經文想重新告訴你，你在神眼中是誰。（18-25節的受苦榜樣，我們放在導讀裡忠實呈現，但今天不會叫你去順服任何傷害你的人。）'
    },
    verse:'「惟有你們是被揀選的族類，是有君尊的祭司，是聖潔的國度，是屬神的子民，要叫你們宣揚那召你們出黑暗入奇妙光明者的美德。」',
    verseRef:'—— 彼得前書 2:9',
    scene:'彼得寫信的對象，很多是當時社會裡沒有地位的人——寄居的，作家僕的，常被人看輕的。就在這樣一群人面前，他說出一句幾乎顛覆他們自我認知的話：你們是被揀選的族類，是有君尊的祭司，是屬神的子民。不是等你們爬到某個位置才算數，而是此刻，就在你被輕看的地方，神已經這樣稱呼你了。',
    q:'最近有沒有一個場合，或一段關係，讓你悄悄覺得自己「不太重要」「沒什麼價值」？如果神此刻要重新告訴你「你是屬我的」，你聽得進去哪一種說法？',
    choices:[
      {k:'A', text:'我願意試著相信，就算現在被看輕，我在神眼中還是有份量的。'},
      {k:'B', text:'道理我懂，但那個「我沒價值」的感覺，還是常常比較大聲。'},
      {k:'C', text:'老實說，我已經被否定到有點麻木，連自己是誰都快不確定了。'},
      {k:'D', text:'我現在正在一段一直傷害我的關係裡，我不確定我還撐不撐得下去。'}
    ],
    responses:{
      A:'「就算被看輕，我在神眼中還是有份量」——你願意這樣試著相信，本身就是一種很安靜的勇敢。彼得說這話的對象，正是當時最沒地位的一群人；神給的身分，從來不是獎賞給表現好的人，而是先給了你。今天可以把這句話留在身上：「這個位置也許看輕我，但我是屬神的。」需要的時候，就對自己再說一次。',
      B:'「我沒價值」的感覺比較大聲，這很誠實，也很多人一樣。那個聲音，常常是被別人，被環境一遍一遍說進去的，不代表它是真的。神說你是「被揀選的族類」，這句話不需要你先感覺得到才成立。今天不用跟那個聲音辯論，只要在它響起的時候，輕輕加一句：「可是神說我是屬祂的。」讓這句話，跟那個聲音並排站著。',
      C:'被否定到麻木，連自己是誰都不確定了——這是很深的累，我很心疼你走到這裡。你不用馬上找回那個「我是誰」，彼得那句身分的宣告，此刻可以先由神替你記得，不必你自己扛。今天什麼都不用證明，只要對祂說一句：「我快認不得自己了，祢先替我記得我是誰，好嗎？」',
      D:'你正在一段一直傷害你的關係裡——謝謝你說出口，這需要很大的力氣。有件事想先講清楚：彼得談到僕人順服，是第一世紀家奴處境下的話，那從來不是要你留在一個傷害你的地方默默忍受。有些關係是該設界線的，有些處境是該離開的；離開不是不順服，而是看重神所看重的那個你。今天不必做出什麼大決定，但你可以先找一個信得過的人，把「我撐得很辛苦」這句話，說給一個真實的人聽。你不需要一個人扛。'
    },
    reflectionTitle:'你是誰',
    reflection:'彼得寫信的那群人，在當時的社會裡多半沒什麼地位——寄居的，作家僕的，被人看輕的。就在這樣一群人面前，他說出全章的高峰：你們是被揀選的族類，是有君尊的祭司，是聖潔的國度，是屬神的子民。這身分不是他們掙來的，是神先給的。（後面彼得也談到僕人順服，基督受苦的榜樣，那是說基督為我們受了苦的恩典，不是要你在傷害裡默默忍耐。）\n\n此刻，有沒有一個地方，讓你覺得自己很小，很沒份量？如果神看你的眼光，跟那個地方看你的眼光不一樣，你比較願意先相信哪一個？而如果你正待在一段讓你不斷懷疑自己價值，甚至傷害你的關係裡，也想輕輕跟你說一句：看重你的神，不會要你用「一直忍受」來證明你是屬祂的。',
    baseItem:{emoji:'🧱', name:'靈宮的活石', desc:'「你們來到主面前，也就像活石，被建造成為靈宮，作聖潔的祭司，藉著耶穌基督奉獻神所悅納的靈祭。」', slot:'hand'},
    bonusItem:{emoji:'🐑', name:'靈魂的牧人', desc:'「你們從前好像迷路的羊，如今卻歸到你們靈魂的牧人監督了。」', slot:'bg'}
  },
  {
    chapter:'PE1_3', sceneEmoji:'🛡️', readTime:4,
    guide:{
      intro:'彼得在這一章先對夫妻說話，講妻子與丈夫如何彼此相待，再轉向所有人，勸大家同心，彼此體恤，以恩慈相待。今天的重點落在後半段（14-17節）：你若是為了對的事而受苦，被人誤解，其實是有福的；不要怕，只要心裡尊主基督為聖，有人問起你心中那份盼望是從哪來的，就用溫柔又敬畏的心回答他。',
      outline:[
        {nodes:'1-7節', text:'彼得對當時的妻子與丈夫說話，勸妻子順服，丈夫敬重。這是寫給那個時代家庭處境的話，忠實呈現在這裡，但它不是拿來對正在受壓，甚至受傷的人施壓的命令。'},
        {nodes:'8-12節', text:'總而言之，要同心，彼此體恤，相愛如弟兄，存慈憐謙卑的心；不以惡報惡，只要祝福，因為主的眼看顧義人。'},
        {nodes:'13-17節', text:'為義受苦也是有福的，不要怕人的威嚇；只要心裡尊主為聖，常作準備，以溫柔敬畏，回答那問你盼望緣由的人。 ✦'},
        {nodes:'18-22節', text:'基督也曾一次為罪受苦，就是義的代替不義的，為要引我們到神面前；祂受死又復活，成了我們盼望的根基。'}
      ],
      focus:'今日情境題聚焦在 3:14-17節——當你為了做對的事，或因為信仰付了代價，被人誤解時，那份「還願意溫柔」的力氣，可以從哪裡來。（1-7節的夫妻守則，我們在導讀裡忠實呈現，但今天不會拿它去要求任何正在受壓的人順服。）'
    },
    verse:'「只要心裡尊主基督為聖。有人問你們心中盼望的緣由，就要常作準備，以溫柔、敬畏的心回答各人；」',
    verseRef:'—— 彼得前書 3:15',
    scene:'彼得對一群因為信仰而被周圍人誤解，甚至排擠的人說：你們就算為義受苦，也是有福的，不用怕。他沒有叫他們去吵贏，去反擊，而是說——把心安定在主那裡，若有人問起你為什麼還能有盼望，就溫柔地，帶著敬畏地回答。被誤解的時候還能溫柔，這其實一點都不容易。',
    q:'最近有沒有一件事，你明明是為了對的，或為了心裡相信的東西，卻反而被誤會，被說閒話，付了代價？那個時候的你，心裡比較接近哪一種？',
    choices:[
      {k:'A', text:'我還是想好好回應，就算被誤解，也不想失了溫柔。'},
      {k:'B', text:'我想溫柔，但心裡其實有一團委屈和火氣，還壓著。'},
      {k:'C', text:'我懶得解釋了，覺得說再多對方也不會懂。'},
      {k:'D', text:'老實說我做不到不還口，被這樣對待，我很難不生氣。'}
    ],
    responses:{
      A:'「被誤解也不想失了溫柔」——這份心，正是彼得說的那種力量：不是沒有情緒，而是先把心安定在主那裡，才有餘力溫柔。你不用把自己撐成一個完美的人，只要在下次被誤會的時候，先深吸一口氣，對神說一句：「這件事我先交給祢，求祢讓我的回應帶著祢的溫柔。」',
      B:'委屈和火氣還壓著，卻仍想溫柔——這不是虛偽，這是很真實的掙扎，彼得也沒有要你假裝沒事。溫柔不是把情緒吞掉，是先讓它有地方去。今天可以先不急著對人溫柔，而是誠實對神說：「我心裡有一團火，我先在祢這裡把它放下來。」把委屈交給祂，比硬擠出溫柔，更靠近祂要的。',
      C:'「說再多對方也不會懂」——這句話底下，其實藏著很多次不被理解的疲累。彼得說的「常作準備回答」，從來不是要你去說服每一個人；有時候閉口不辯，也是一種智慧。你不用勉強自己再去解釋，但也許可以留一個問題給自己：「我不想再解釋，是因為真的放下了，還是因為太累，太受傷了？」誠實分辨這一點，就好。',
      D:'「做不到不還口」——被那樣對待，會生氣是再正常不過的事，你不用因為這個覺得自己不夠屬靈。彼得舉的那個「被罵不還口」的榜樣是基督自己，那是祂的恩典，不是拿來壓你的標準。神不會因為你還口，就少愛你一分。今天不用要求自己馬上做到溫柔，只要在氣還沒消的時候，對祂說一句實話：「我很氣，我現在做不到溫柔，但我把這口氣，先帶到祢面前。」'
    },
    reflectionTitle:'盼望的緣由',
    reflection:'彼得寫信給一群因信仰被誤解，被排擠的人。他沒有教他們怎麼吵贏，而是說：你們就算為義受苦，也是有福的，不要怕。祕訣在於「心裡尊主基督為聖」——先把心安定在主那裡，才有力氣在被問起的時候，溫柔地，帶著敬畏地說出自己盼望的緣由。溫柔不是軟弱，是一種很有根的力量。（這一章前面對夫妻說的話，是寫給當時的家庭處境；若你正在一段受壓的關係裡，那段話此刻也許先不適用。）\n\n回想最近，有沒有一件事，是你為了對的，為了你相信的東西，卻反而被誤會，付了代價？在那個委屈裡，你心中那份盼望，還在嗎？如果現在有人問你「你為什麼還撐得下去」，你會想怎麼回答——不用漂亮的答案，就是你心裡最真實的那一句。',
    baseItem:{emoji:'🤝', name:'慈憐謙卑的心', desc:'「總而言之，你們都要同心，彼此體恤，相愛如弟兄，存慈憐謙卑的心。」', slot:'body'},
    bonusItem:{emoji:'🌾', name:'承受的福氣', desc:'「不以惡報惡，以辱罵還辱罵，倒要祝福；因你們是為此蒙召，好叫你們承受福氣。」', slot:'hat'}
  },
  {
    chapter:'PE1_4', sceneEmoji:'🔥', readTime:4,
    guide:{
      intro:'彼得勸這些正在受苦的信徒，用受苦的心志把自己武裝起來，不再隨從從前的私慾，並且提醒他們：最要緊的是彼此切實相愛，因為愛能遮掩許多的罪。今天的重點在後半段（12-19節）——當火一樣的試煉臨到，不要覺得奇怪，好像出了什麼差錯；那照著神旨意受苦的人，可以把自己的靈魂，交給那位信實的創造主。',
      outline:[
        {nodes:'1-6節', text:'既然基督在肉身受過苦，就當用同樣的心志把自己武裝起來，不再隨從人的私慾，只求遵行神的旨意。'},
        {nodes:'7-11節', text:'萬物的結局近了，要謹慎自守；最要緊的是彼此切實相愛，因為愛能遮掩許多的罪，各人也要照所得的恩賜彼此服事。'},
        {nodes:'12-16節', text:'有火煉的試驗臨到，不要以為奇怪，好像遭遇了非常的事；為著作基督徒而受苦，並不必羞恥。 ✦'},
        {nodes:'17-19節', text:'那照著神旨意受苦的人，要一心為善，把自己的靈魂交給那位信實的造化之主。'}
      ],
      focus:'今日情境題聚焦在 4:12-19節——當你正在受苦，卻被自己或旁人急著解讀成「這是神在煉你」「一定有什麼屬靈的原因」時，其實你可以不用馬上替這場苦找到意義。重點不是為苦難高興，而是允許自己「暫時找不到理由」。'
    },
    verse:'「所以，那照神旨意受苦的人要一心為善，將自己靈魂交與那信實的造化之主。」',
    verseRef:'—— 彼得前書 4:19',
    scene:'彼得對正在受苦的信徒說：有火煉的試驗臨到你們，不要覺得奇怪，好像出了什麼差錯。他沒有急著替他們的苦貼上一個解釋，也沒有說「這一定是神在懲罰你」或「這是神在煉淨你」。他只是說，那照著神旨意受苦的人，可以把自己交給那位信實的創造主。有時候，苦難最難的不是痛本身，而是身邊的人（或自己）急著幫它找一個理由。',
    q:'你最近在受的苦裡，有沒有被自己或別人急著下一個結論——「這一定是神在提醒你什麼」「你是不是哪裡做錯了」？聽到這種話的時候，你心裡比較接近哪一種？',
    choices:[
      {k:'A', text:'我願意先不急著找答案，把這件事單純交給神。'},
      {k:'B', text:'我一直想弄懂「為什麼是我」，找不到理由讓我更焦慮。'},
      {k:'C', text:'有人跟我說「這是神在煉你」，我聽了其實有點受傷。'},
      {k:'D', text:'老實說我找不到任何意義，就是很苦，也不想被硬塞一個解釋。'}
    ],
    responses:{
      A:'「先不急著找答案，單純交給神」——這是很成熟的信心；彼得說的「交與那信實的造化之主」正是這個意思：不是先想通了才交，是還沒想通就先交。你不用逼自己理解這場苦，今天可以只做一個很小的動作，對祂說：「這件事我還不懂，但我先把我自己，交在祢手上。」',
      B:'「為什麼是我」——這個問題會一直轉，是因為你在很努力地想抓住一點掌控感，這很人性，不是你信心不好。但彼得沒有要你先找到理由才能撐下去；有時候答案不會來，而苦還是可以被神接住。今天不用再逼自己解題，可以把那個問題原封不動地交出去：「神啊，我還是不懂為什麼，但我把這個『不懂』，也交給祢。」',
      C:'「這是神在煉你」——這句話聽了會受傷，是很真實的，因為它常常在你最痛的時候，把責任又推回你身上。彼得從來沒有這樣對受苦的人說話，他反而說「不要以為奇怪」，等於是先讓你安心。你的苦，不需要被誰下這種診斷。今天可以輕輕對自己說一句：「我不必接受別人硬塞給我的解釋，我的苦，神自己會看顧。」',
      D:'「找不到任何意義，就是很苦」——謝謝你這麼誠實，這句話裡沒有半點假裝，很珍貴。信仰不是規定你每一場苦都要找到意義，才准喊痛；有時候苦就是苦，找不到理由，也不代表你哪裡錯了。神接得住一個「我不懂，我很苦」的你。今天什麼都不用想通，只要對祂說一句：「我找不到意義，但我還在這裡，我沒有走開。」這就夠了。'
    },
    reflectionTitle:'不必解釋',
    reflection:'彼得寫信給一群正在受苦的信徒，他對他們說：有火煉的試驗臨到，不要以為奇怪。他沒有急著替他們的苦找理由，也沒有說「這是神在懲罰你」或「你一定哪裡做錯了」。他只是把一條出路放在他們面前——那照著神旨意受苦的人，可以把自己的靈魂，交給那位信實的創造主。交託，不需要先想通。\n\n此刻你正在受的苦，有沒有被誰（或被你自己）急著貼上一個解釋？如果今天沒有人要求你想通「為什麼」，你會不會鬆一口氣？你願不願意試試看，把那個還沒有答案的苦，先原封不動地交給神——不是因為你懂了，而是因為祂信實？',
    baseItem:{emoji:'🫂', name:'遮罪的愛', desc:'「最要緊的是彼此切實相愛，因為愛能遮掩許多的罪。」', slot:'body'},
    bonusItem:{emoji:'🎁', name:'百般恩賜的管家', desc:'「各人要照所得的恩賜彼此服事，作神百般恩賜的好管家。」', slot:'hand'}
  },
  {
    chapter:'PE1_5', sceneEmoji:'🤲', readTime:4,
    guide:{
      intro:'彼得在信的最後，勸教會的長老要甘心樂意地牧養群羊，勸年輕的順服年長的，也勸所有人彼此以謙卑相待。今天的重點在6-7節：你可以安心地在神大能的手下自卑，把心裡一切的憂慮，一股腦地卸給祂——因為祂顧念你，祂在乎你過得好不好。',
      outline:[
        {nodes:'1-4節', text:'彼得勸長老們，要甘心樂意地牧養神的群羊，不是勉強，也不是為利，而是甘心作群羊的榜樣。'},
        {nodes:'5-7節', text:'你們要以謙卑束腰，彼此順服；在神大能的手下自卑，把一切的憂慮都卸給祂，因為祂顧念你們。 ✦'},
        {nodes:'8-9節', text:'要謹慎警醒，因為仇敵魔鬼如同吼叫的獅子遍地遊行；你們要用堅固的信心抵擋牠。'},
        {nodes:'10-14節', text:'那賜諸般恩典的神，必在你們暫受苦難之後，親自成全，堅固你們，賜力量給你們。'}
      ],
      focus:'今日情境題聚焦在 5:6-7節——當你的焦慮反反覆覆，怎麼也卸不乾淨，甚至被暗示「還在焦慮就是信心不夠」時，這節經文想告訴你：卸下憂慮是可以一次又一次練習的，焦慮不是一場屬靈的考試。'
    },
    verse:'「你們要將一切的憂慮卸給神，因為他顧念你們。」',
    verseRef:'—— 彼得前書 5:7',
    scene:'彼得對一群正在受苦，心裡有很多重擔的信徒說：把一切的憂慮，都卸給神吧，因為祂顧念你們。「卸」這個字，像是把扛在肩上的重物放下來。可是很多人都有過這種經驗——才剛卸下，沒多久又不知不覺扛回身上；然後開始怪自己：我是不是信心不夠，怎麼一直卸不掉？',
    q:'你心裡最近有沒有一份卸不掉的憂慮，反反覆覆，放下了又扛起來？當你發現自己又在焦慮的時候，心裡比較接近哪一種？',
    choices:[
      {k:'A', text:'我願意再一次把它交給神，就算已經交過很多遍了。'},
      {k:'B', text:'我很想卸下，但一閉上眼，那些擔心又全部湧回來。'},
      {k:'C', text:'我會怪自己，覺得還在焦慮就是我信得不夠好。'},
      {k:'D', text:'老實說我根本卸不掉，現在還是很焦慮，這讓我有點灰心。'}
    ],
    responses:{
      A:'「就算已經交過很多遍，還是願意再交一次」——這正是彼得說的那個「卸」，它從來不是一次就永遠放下的績效，而是一個可以一直重複的動作。你交過幾百遍，都不算失敗；每一次交，都是信心在動。今天再交一次就好，對祂說：「這件事我又扛回來了，我現在，再一次放在祢這裡。」',
      B:'「一閉上眼，擔心又全部湧回來」——這種身不由己，很多人都懂；那不是你不夠努力，是憂慮本來就頑固。彼得說「卸給神」，可沒有說「卸一次就不准再想」。今天不用要求自己徹底放空，可以在那些擔心湧回來的時候，一件一件地，慢慢地對祂說：「這一件，我先給祢；還有這一件……」卸不完沒關係，卸一件是一件。',
      C:'「還在焦慮就是我信得不夠好」——這個念頭，其實比焦慮本身更折磨人，因為它讓你在受苦的時候還要自責。但彼得那句「卸給神」，前提是「因為祂顧念你」——重點不在你卸得夠不夠乾淨，而在祂一直在接。焦慮，不是一場信心考試。今天可以先放下那個對自己的評分，對祂說一句：「我還在焦慮，但我相信祢還是顧念我。」',
      D:'「根本卸不掉，還是很焦慮，有點灰心」——謝謝你這麼誠實，願意承認卸不掉，其實比假裝已經平安更真實。彼得沒有要求你先變得不焦慮，才配把憂慮交出去；恰恰相反，是「因為祂顧念你」，所以你可以帶著滿身的焦慮，就這樣來。今天什麼都不用解決，只要把這份灰心也一起說出來：「神啊，我卸不掉，我很焦慮，連這份灰心，我也一起交給祢。」祂顧念的，正是這樣的你。'
    },
    reflectionTitle:'一再地卸',
    reflection:'彼得在信的最後，對一群心裡扛著很多重擔的人說：把一切的憂慮卸給神，因為祂顧念你們。「卸」這個字很有畫面，像把肩上的重物放下來。但他用的不是一個「一次就永遠放下」的說法——因為他知道，人的憂慮總是放下了又扛起來。這句話真正的重心，其實在後半句：「因為他顧念你們。」你卸得乾不乾淨是一回事，祂顧念你，是一直都在的事。\n\n此刻你心裡，有沒有一份反反覆覆，卸了又扛回來的憂慮？如果沒有人會因為你「還在焦慮」而扣你的分，你會不會比較敢承認，其實你還沒放下？願不願意，就在這個還沒放下的地方，再一次，很簡單地，把它交給那位一直顧念你的神——不是因為你這次一定能卸乾淨，而是因為祂一直都在接？',
    baseItem:{emoji:'🙌', name:'必叫你升高', desc:'「所以，你們要自卑，服在神大能的手下，到了時候，他必叫你們升高。」', slot:'hat'},
    bonusItem:{emoji:'🌟', name:'賜諸般恩典的神', desc:'「那賜諸般恩典的神曾在基督裡召你們，得享他永遠的榮耀，等你們暫受苦難之後，必要親自成全你們，堅固你們，賜力量給你們。」', slot:'bg'}
  },
  {
    chapter:'PE2_1', sceneEmoji:'🌱', readTime:5,
    guide:{
      intro:'彼得後書一開頭，講一個很有安慰的順序：神的神能，已經把一切關乎生命和敬虔的，都先賜給我們了——不是要你先努力到某個程度才配得，而是恩典先給了。在這個基礎上，他才邀請我們在信心上一點一點加上德行，再加上知識，節制，忍耐，敬虔，還有愛。他也提醒，我們所信的有先知更確的預言，聖經是神所默示的，站得住。',
      outline:[
        {nodes:'1-4節', text:'神的神能已把一切關乎生命和敬虔的事都賜給我們，還賜下又寶貴又極大的應許，叫我們得與神的性情有分；這一切都是恩典先給的。'},
        {nodes:'5-11節', text:'正因這緣故，就在信心上加上德行，再加上知識，節制，忍耐，敬虔，還有愛；這些若一點一點增長，就不至於閒懶不結果子，也使所蒙的恩召和揀選更堅定。 ✦'},
        {nodes:'12-15節', text:'彼得說，他趁著還在世的時候，要一再提醒他們這些事，好叫他們常常記得。'},
        {nodes:'16-21節', text:'他們所傳的不是隨口編出來的故事，而是親眼見過主的榮耀；並且有先知更確的預言，聖經是人被聖靈感動，說出神的話來。'}
      ],
      focus:'今日情境題聚焦在 1:5-11節——當你覺得自己的信心好像卡住了，沒在長進，也結不出什麼果子的時候。這一章想先提醒你一件事：長進不是得救的門檻，而是領受了恩典之後，可以一點一點回應的路。'
    },
    verse:'「神的神能已將一切關乎生命和虔敬的事賜給我們，皆因我們認識那用自己榮耀和美德召我們的主。」',
    verseRef:'—— 彼得後書 1:3',
    scene:'彼得後書開頭有一個很重要的順序：神的神能，已經把一切關乎生命和敬虔的，都先賜給我們了。換句話說，你不是空著手在努力，你是站在「已經被給了」的基礎上，才開始學著長進。彼得接著才說，可以在信心上一樣一樣加添——但那是領受之後的回應，不是拿來換取神的愛的門票。',
    q:'你最近會不會覺得，自己的信心好像卡在原地，沒什麼長進，也看不到自己結出什麼果子？面對這種「停滯感」，你心裡比較接近哪一種？',
    choices:[
      {k:'A', text:'我願意相信，就算慢，我還是可以一點一點往前加一點點。'},
      {k:'B', text:'我知道恩典是先給的，但心裡還是忍不住想拿成果來證明自己。'},
      {k:'C', text:'我看著別人好像都在長進，只有我原地踏步，有點灰心。'},
      {k:'D', text:'老實說我覺得自己根本沒在長進，也結不出什麼果子。'}
    ],
    responses:{
      A:'「就算慢，還是可以加一點點」——這正是彼得說的那條路：不是一次到位，而是一樣一樣慢慢加添。而且別忘了，起點是神已經先把一切關乎生命的都給了你，你是從「已經足夠」出發，不是從「還不夠」出發。今天不用逼自己突飛猛進，只要挑一件很小的，對祂說：「這一點，我想跟祢一起慢慢練。」',
      B:'「忍不住想拿成果證明自己」——這種心情很老實，我們太習慣用表現來衡量價值了。但彼得把順序講得很清楚：神的恩典先給，長進是後面的回應，不是你買回神的愛的價碼。今天可以試著把那句「我要夠好才行」放下一點，對祂說：「我知道祢已經接納我了，我想從被愛出發，不是為了被愛才做。」',
      C:'看著別人都在長進，只有自己原地踏步——這種比較的灰心，其實很多人心裡都有。但信心的長進沒有進度表，也不是賽跑；神看你，不是看你跑得比誰快，是看你有沒有還在祂手裡。今天先不用跟任何人比，只要輕輕問祂一句：「在祢眼中，我這一段時間，真的什麼都沒有嗎？」也許祂看見的，跟你以為的不一樣。',
      D:'「根本沒在長進，也結不出果子」——謝謝你這麼誠實。但有件事想先跟你說：這句話不代表你的信心是假的，也不代表揀選沒有你的份。彼得整段話的地基是「神已經先把一切都給了你」——就算你現在覺得兩手空空，那份恩典也沒有收回去。今天什麼果子都不用結，只要對祂說一句：「我覺得自己很乾，但我還在祢這裡。」留在祂那裡，本身就是還沒枯掉的證據。'
    },
    reflectionTitle:'恩典先給',
    reflection:'彼得後書一開頭，講了一個很容易被我們顛倒的順序。我們常以為，要先長進，先結果子，先夠好，神才會賜下恩典；但彼得說的正好相反——神的神能，已經把一切關乎生命和敬虔的，都先賜給我們了。長進，是站在這份「已經被給」上面的回應，不是換取神接納的條件。所以就算你現在覺得停滯，那份恩典也還在你腳下，沒有動搖。\n\n此刻，你會不會也在用「有沒有長進，有沒有結果子」來給自己打分數？如果神此刻對你說的第一句不是「你怎麼還沒長大」，而是「我已經把你需要的都給你了」，你聽了會有什麼感覺？今天不用逼出任何成果，只要挑一件很小的事，讓自己在祂已經給的恩典裡，往前挪一小步，就好。',
    baseItem:{emoji:'🌿', name:'與神性情有分', desc:'「因此，他已將又寶貴又極大的應許賜給我們，叫我們既脫離世上從情慾來的敗壞，就得與神的性情有分。」', slot:'body'},
    bonusItem:{emoji:'🏰', name:'永遠的國', desc:'「這樣，必叫你們豐豐富富地得以進入我們主－救主耶穌基督永遠的國。」', slot:'bg'}
  },
  {
    chapter:'PE2_2', sceneEmoji:'🔍', readTime:5,
    guide:{
      intro:'彼得後書第二章，警告一件很現實的事：教會裡會冒出假師傅，偷偷帶進似是而非的教導，用漂亮的話包裝，吸引人跟隨。他用幾個舊約的例子提醒：神既然搭救過挪亞和羅得，也知道怎麼保護愛祂的人。這一章有些話說得很重，像「狗轉過來吃所吐的」，那是形容那些明知故犯的假師傅，不是拿來嚇唬正在努力信的你。',
      outline:[
        {nodes:'1-3節', text:'彼得警告，將來會有假師傅私自引進陷害人的異端，用捏造的話把人當生意做；許多人會隨從他們。 ✦'},
        {nodes:'4-9節', text:'他舉洪水中的挪亞，所多瑪中的羅得為例，說明主知道怎麼搭救敬虔的人脫離試探，也知道怎麼處理不義的人。'},
        {nodes:'10-16節', text:'這些假師傅膽大任性，說虛妄矜誇的大話，像沒有理性的畜類，只憑本能行事。'},
        {nodes:'17-22節', text:'他們應許人得以自由，自己卻是敗壞的奴僕。彼得甚至用「狗所吐的，牠轉過來又吃；豬洗淨了又回到泥裡去滾」這樣很重的話，形容假師傅回到老路的可悲；這些話是說那些明知故犯的假師傅，不是說被他們迷惑的人。'}
      ],
      focus:'今日情境題聚焦在 2:1-3 和 2:18-19節——這一章責備的是那些販賣「假自由」的假師傅，你站的位置是「被保護，要學分辨」的那一邊，不是被指控的人。今天想陪你看的是：面對包裝得很漂亮的聲音，你可以怎麼站穩。'
    },
    verse:'「主知道搭救敬虔的人脫離試探，把不義的人留在刑罰之下，等候審判的日子。」',
    verseRef:'—— 彼得後書 2:9',
    scene:'彼得警告，教會裡會有假師傅，偷偷帶進似是而非的教導。他們最擅長的，是把話說得很漂亮——應許人「自由」，聽起來很吸引人，其實是把人帶進另一種捆綁。彼得在這一堆警告中間，放了一句很穩的話：主知道怎麼搭救敬虔的人脫離試探。也就是說，你不是孤軍奮戰地去分辨，有一位一直在保護你。',
    q:'現在資訊很多，各種聲音都說自己才對——有些包裝成「更自由」「更成功」「更屬靈」。你有沒有遇過某種說法，一時分不清它到底是真的好，還是只是聽起來很美？那個時候的你，比較接近哪一種？',
    choices:[
      {k:'A', text:'我會停下來，把它放在神和聖經面前對一對，再決定要不要信。'},
      {k:'B', text:'我心裡有點警覺，但說不太出來哪裡怪，只是隱隱不安。'},
      {k:'C', text:'老實說，我很容易被講得漂亮，講得篤定的人帶著走。'},
      {k:'D', text:'我不太確定自己分不分得清，怕哪天就這樣被似是而非的話帶偏了。'}
    ],
    responses:{
      A:'「放在神和聖經面前對一對」——這正是彼得要教的分辨：不是靠感覺哪個講得動聽，而是回到那個穩的地方去核對。你願意多花那幾秒鐘停下來，本身就是一種成熟。今天如果又遇到一個很吸引你的說法，可以先在心裡問一句：「這跟我所認識的神，對得起來嗎？」讓這個小小的停頓，慢慢成為你的習慣。',
      B:'「隱隱不安卻說不出哪裡怪」——那份不安其實很寶貴，它常常比你的理性更早聞到不對勁。你不用馬上分析出一個道理，先允許自己「先不急著相信」。今天可以把那份說不清的警覺，交給神：「我說不上來哪裡怪，但我先不衝動投入，求祢讓我看得更清楚。」',
      C:'「很容易被講得漂亮，講得篤定的人帶著走」——會這樣，往往是因為你渴望確定，渴望被帶領，這份渴望本身沒有錯。彼得警告的假師傅，正是專門利用這種渴望。你不用因此責怪自己，只要多給自己一點緩衝。今天可以練習一件小事：遇到讓你很心動的說法，先不當場答應，給自己一天，對神說：「祢若要我走這條路，求祢讓我在冷靜下來以後也還是清楚。」',
      D:'「不確定自己分不分得清，怕被帶偏」——謝謝你這麼誠實，願意承認自己會被搖動，這不是信心差，反而是清醒。彼得寫這一章，正是因為知道人會被似是而非的話影響，所以他不是在罵你，是在提醒，在保護你。而那句「主知道搭救敬虔的人脫離試探」，說的就是：分辨這件事，你不是一個人在扛。今天不用逼自己變得很會分辨，只要對祂說一句：「我怕自己被帶偏，求祢親自保守我。」把這份怕，交在那位會搭救你的主手上。'
    },
    reflectionTitle:'假的自由',
    reflection:'彼得後書第二章，責備的是那些販賣「假自由」的假師傅——他們把話說得很漂亮，應許人自由，自己卻是敗壞的奴僕。彼得為了讓人看清楚，甚至用了「狗所吐的，牠轉過來又吃」這種很重的話。但要記得，這些重話是說那些明知故犯的假師傅，不是說會被迷惑，會不小心走偏的一般人。在整章的警告中間，他放了一句最穩的話：主知道搭救敬虔的人脫離試探。\n\n這個世代，各種聲音都在搶你的相信——有些包裝成更自由，更成功，更屬靈。你有沒有一時分不清，差點被帶著走的經驗？如果你也會被搖動，那不代表你信得不夠好，只代表你是個誠實的人。今天不用逼自己變成分辨高手，只要記得：分辨的路上，有一位一直在保護你。你會想把哪一種正在拉扯你的聲音，先帶到祂面前，讓祂幫你看清楚？',
    baseItem:{emoji:'🚢', name:'傳義道的挪亞', desc:'「神也沒有寬容上古的世代，曾叫洪水臨到那不敬虔的世代，卻保護了傳義道的挪亞一家八口。」', slot:'bg'},
    bonusItem:{emoji:'🛡️', name:'蒙搭救的義人', desc:'「只搭救了那常為惡人淫行憂傷的義人羅得。」', slot:'body'}
  },
  {
    chapter:'PE2_3', sceneEmoji:'⏳', readTime:4,
    guide:{
      intro:'彼得後書的最後一章，回應一個很多人心裡的疑問：主應許要再來，怎麼等這麼久還沒來？彼得說，末世會有人這樣譏笑。但他給了一個溫柔的解釋：在神那裡，一日如千年，千年如一日；主看起來「慢」，其實不是拖延，是在寬容，因為祂不願有一個人沉淪，情願給人更多回轉的時間。等待的盡頭，是一個有義居住的新天新地。',
      outline:[
        {nodes:'1-7節', text:'末世會有好譏誚的人出來問：主再來的應許在哪裡呢？彼得提醒，這樣的譏笑其實並不新鮮。'},
        {nodes:'8-9節', text:'在神那裡，一日如千年，千年如一日。主看似耽延，其實是寬容，不願有一人沉淪，乃願人人都悔改。 ✦'},
        {nodes:'10-13節', text:'主的日子會像賊一樣忽然臨到，天地都要更新；但我們照著神的應許，盼望的是一個有義居在其中的新天新地。'},
        {nodes:'14-18節', text:'既然這樣，就存著盼望殷勤度日，安然等候；並且要在主的恩典和知識上有長進。'}
      ],
      focus:'今日情境題聚焦在 3:3-13節——當你覺得等太久了，對「主會再來」半信半疑，甚至覺得自己還沒準備好的時候。這一章想告訴你：神的「慢」，不是不理你，是在等，是給人（包括你）回轉的時間；而等待的另一頭，有盼望。'
    },
    verse:'「主所應許的尚未成就，有人以為他是耽延，其實不是耽延，乃是寬容你們，不願有一人沉淪，乃願人人都悔改。」',
    verseRef:'—— 彼得後書 3:9',
    scene:'彼得後書寫到最後，回應一個很誠實的疑問：主說要再來，怎麼等這麼久了還沒動靜？有人因此開始譏笑，也有人只是默默地懷疑。彼得沒有用審判嚇他們，他說的是——在神眼中，一日如千年；主看起來「慢」，其實是在寬容，因為祂不願有一個人沉淪，情願多等一等，好讓更多人回頭。',
    q:'有沒有一件你一直在等，卻遲遲沒有回應的事——可能是一個禱告，一個盼望，或就是「主到底會不會再來」這種大哉問？在這樣的等待裡，你心裡比較接近哪一種？',
    choices:[
      {k:'A', text:'我還在等，也還願意相信，就算不知道要等到什麼時候。'},
      {k:'B', text:'我信歸信，但等太久了，說不累是騙人的。'},
      {k:'C', text:'我有點怕自己還沒準備好，主就突然來了。'},
      {k:'D', text:'老實說，我心裡是懷疑的，我不確定主到底會不會再來。'}
    ],
    responses:{
      A:'「還在等，也還願意相信」——在看不到回應的時候還願意等，這是一種很深的信心，一點都不比熱切的禱告小。彼得說神的「慢」是寬容，不是忘了你；你的等待，祂都看在眼裡。今天不用勉強自己表現得很篤定，只要對祂說一句：「我還在等，也還在信，求祢在我等的時候陪著我。」',
      B:'「等太久了，說不累是騙人的」——這句話太誠實了，等待本身就是會磨人的，累是真的，不用假裝。神不會因為你等到累了就扣你的分；連彼得都知道，人會覺得主「耽延」。今天可以把這份累原原本本地說出來：「主啊，我還在等，但我真的有點累了。」把累交給祂，不等於放棄等待。',
      C:'「怕自己還沒準備好，主就突然來了」——會這樣想，其實說明你在乎，你不是漫不經心的人。但彼得講主再來，基調從來不是「快檢查你夠不夠格」，而是「神在寬容，還在給你時間」。祂等待的心，正是為了你這樣還在路上的人。今天不用急著把自己準備到完美，只要對祂說一句：「我知道我還沒準備好，謝謝祢還在等我。」',
      D:'「我心裡是懷疑的，不確定主到底會不會再來」——謝謝你敢把這句說出來，懷疑不是罪，把懷疑藏起來假裝虔誠才更累。聖經裡從來不缺一邊信一邊問的人，神接得住你的疑問。彼得回應譏笑的人用的不是恐嚇，是「神在寬容，不願一人沉淪」——這句話裡也有給你的位置。今天不用逼自己一定要相信，只要願意把懷疑帶到祂面前：「我還在懷疑，但我把這個懷疑，也交給祢。」帶著疑問靠近，也是一種靠近。'
    },
    reflectionTitle:'慢不是忘',
    reflection:'彼得後書的最後，回應一個很多人心裡都有的疑問：主應許要再來，怎麼等這麼久？有人因此譏笑，更多人只是默默懷疑。彼得沒有用末日的可怕來嚇人，他反而把神的「慢」，翻譯成一個很溫柔的字——寬容。在神那裡，一日如千年；祂看起來的耽延，其實是在等，因為祂不願有一個人沉淪，情願多給時間，好讓還在路上的人回頭。等待的盡頭，不是毀滅，是一個有義居住的新天新地。\n\n此刻，你心裡有沒有一件等了很久，卻還沒有回應的事？在那樣的等待裡，你是不是也偷偷懷疑過？如果神的「還沒有」不是拒絕，也不是忘記，而是「我還在等你，也還在等更多人」，你會不會比較放心一點？今天不用把懷疑趕走，也不用把自己準備到完美，只要帶著現在這個還在等，還在問的你，輕輕靠近祂一步。',
    baseItem:{emoji:'⏳', name:'一日如千年', desc:'「親愛的弟兄啊，有一件事你們不可忘記，就是主看一日如千年，千年如一日。」', slot:'hat'},
    bonusItem:{emoji:'🌈', name:'新天新地', desc:'「但我們照他的應許，盼望新天新地，有義居在其中。」', slot:'bg'}
  },
  {
    chapter:'JN1_1', sceneEmoji:'💡', readTime:4,
    guide:{
      intro:'約翰寫這封信，是要幫信的人確認一件事：他們真的認識神，也真的有永生。他一開頭就講了一個很單純卻很深的真理——神就是光，在祂裡面毫無黑暗。既然這樣，跟隨祂的人也要活在光裡；而活在光裡，不是假裝自己沒有黑暗，反而是敢把自己的罪，誠實地拿到光底下。',
      outline:[
        {nodes:'1-4節', text:'約翰見證他親眼看過，親手摸過的生命之道，把這道傳給我們，好叫我們與父並祂兒子相交，使喜樂滿足。'},
        {nodes:'5-7節', text:'神就是光，在祂毫無黑暗；我們若在光明中行，就彼此相交，祂兒子耶穌的血也洗淨我們一切的罪。'},
        {nodes:'8-10節', text:'我們若說自己無罪，便是自欺；我們若認自己的罪，神是信實公義的，必赦免我們，洗淨我們一切的不義。 ✦'}
      ],
      focus:'今日情境題聚焦在 1:8-9節——不是要你把自己講得很糟，而是問一個很誠實的問題：那件你心裡知道，卻一直不太敢攤開的事，你願不願意，就試著把它拿到光底下。'
    },
    verse:'「我們若認自己的罪，神是信實的，是公義的，必要赦免我們的罪，洗淨我們一切的不義。」',
    verseRef:'—— 約翰一書 1:9',
    scene:'約翰說「神就是光」，聽起來很美，可是光有一個特質——它會把角落照出來。人很自然地會想躲，把不太光彩的部分收在暗處，連在神面前也想裝作沒事。但約翰說的剛好相反：在光裡走，不是等自己乾淨了才敢靠近，而是敢帶著還沒處理好的自己，走到光底下。因為那裡等著的不是責備，是洗淨。',
    q:'有一件事，你心裡其實知道不太對，或一直沒去面對——當你想到要把它攤在神面前，你比較靠近哪一種？',
    choices:[
      {k:'A', text:'我願意誠實認，把它拿到神面前，不再藏。'},
      {k:'B', text:'我知道該面對，但還沒準備好，心裡還有點怕。'},
      {k:'C', text:'老實說我習慣先遮著，假裝沒事，好像比較輕鬆。'},
      {k:'D', text:'我不太確定認了有用，也不確定祂會不會真的赦免我。'}
    ],
    responses:{
      A:'「願意把它拿出來，不再藏」——這一步其實比你想的更大。約翰說神是信實的，是公義的，你一認，祂那邊早就準備好赦免了，不會拿它再數落你一次。今天不用一次講完，先挑那件最沉的，輕輕對祂說一句：「這件事，我不想再藏了。」',
      B:'還沒準備好，心裡有點怕——這很正常，攤開從來不容易，會怕表示你其實在乎。神不急著逼你，光也不會硬把你拉過去。今天可以先不處理那件事，只對祂說一句實話：「我知道有件事該面對，可是我現在還怕。」把「怕」講出來，本身就已經是走向光的一小步了。',
      C:'習慣先遮著，假裝沒事——謝謝你這麼誠實，光是說出「我在遮」這幾個字，就已經不算完全躲在暗裡了。約翰說我們若說自己無罪就是自欺，他不是要定你的罪，是心疼你一個人撐著假裝。今天什麼都不用改，只要對祂說：「有些事我一直在假裝沒事。」讓祂先陪你，不用急著攤開。',
      D:'不確定認了有沒有用——這個懷疑是可以說出來的，神不會因為你先懷疑就把門關上。你可以不帶結論地問祂一句：「如果我認了，祢真的會接住嗎？」把這個問號留在祂面前，不用馬上有答案；有時候，願意問，就已經是靠近的開始。'
    },
    reflectionTitle:'走到光裡',
    reflection:'約翰親眼見過耶穌，他把一個很單純的信息傳下來：神就是光，在祂裡面毫無黑暗。可是他接著講的，不是要我們先變得夠亮才能靠近，而是說——在光明中行的人，是敢把自己的罪也帶到光底下的人。因為光底下有的，不是審問，是那位信實公義的神，和祂兒子耶穌洗淨我們的血。\n\n此刻你心裡，有沒有一件一直收在暗處，不太敢看的事？你不用今天就把它全部解決，只是想邀請你試試看：把它輕輕挪到光邊上一點點就好。你覺得，如果那裡等著你的不是責備，而是洗淨，你會不會，願意再靠近一步？',
    baseItem:{emoji:'🩸', name:'光中的洗淨', desc:'「我們若在光明中行，如同神在光明中，就彼此相交，他兒子耶穌的血也洗淨我們一切的罪。」', slot:'body'},
    bonusItem:{emoji:'☀️', name:'毫無黑暗的光', desc:'「神就是光，在他毫無黑暗。這是我們從主所聽見、又報給你們的信息。」', slot:'bg'}
  },
  {
    chapter:'JN1_2', sceneEmoji:'🕯️', readTime:5,
    guide:{
      intro:'約翰接著提醒信的人：真認識神，會活出來——會遵守祂的命令，會愛弟兄。他說了一句很直的話：說自己在光明中，卻恨他的弟兄，其實還在黑暗裡；愛弟兄的，才是住在光明中。這一章也提醒不要愛世界，因為世界和其上的情慾都要過去，惟獨遵行神旨意的永遠常存。',
      outline:[
        {nodes:'1-6節', text:'若有人犯罪，在父那裡我們有一位中保，就是那義者耶穌基督；我們遵守祂的命令，就知道是認識祂。'},
        {nodes:'7-11節', text:'愛弟兄的，就住在光明中；惟獨恨弟兄的，是在黑暗裡，行在黑暗中，不知道往哪裡去。 ✦'},
        {nodes:'12-17節', text:'不要愛世界和世界上的事；這世界和其上的情慾都要過去，惟獨遵行神旨意的，是永遠常存。'},
        {nodes:'18-29節', text:'約翰提醒有敵基督者出來迷惑人，但你們從那聖者受了恩膏，凡事都有真理教訓你們；要住在主裡面，凡行義的都是從祂生的。'}
      ],
      focus:'今日情境題聚焦在 2:9-11節——約翰把「愛弟兄」跟「住在光明中」綁在一起。不是要你假裝跟每個人都很好，而是問：有沒有一個人，你心裡對他一直卡著，放不下？'
    },
    verse:'「這世界和其上的情慾都要過去，惟獨遵行神旨意的，是永遠常存。」',
    verseRef:'—— 約翰一書 2:17',
    scene:'約翰講了一句很不留情面的話：說自己在光裡，卻恨弟兄，其實還在黑暗中。這裡的「恨」不一定是咬牙切齒，很多時候是那種你一想到某個人就胃緊，就想閃，心裡有根拔不掉的刺。約翰不是要你立刻愛得起來，他是把一件事點出來：那根刺卡著的時候，走在暗裡最難受的，其實是我們自己。',
    q:'想想有沒有一個人，你一想到就心裡卡卡的，放不下——這時候的你，比較靠近哪一種？',
    choices:[
      {k:'A', text:'我願意把這個人，這份卡，帶到神面前禱告。'},
      {k:'B', text:'我知道該放下，但那道傷還在，現在做不到。'},
      {k:'C', text:'老實說我不想原諒，他不配，我也還很氣。'},
      {k:'D', text:'我不確定「愛弟兄」對這種傷有沒有用，感覺離我很遠。'}
    ],
    responses:{
      A:'願意把這個人帶到神面前——這不代表你認為對方沒錯，也不代表你得馬上和好。你只是不想再一個人扛著這根刺走在暗裡。今天禱告可以很短，短到只有一句：「神，這個人我放不下，我把他交給祢。」交出去，不等於你輸了，是你終於不用自己撐著恨。',
      B:'傷還在，現在做不到——那就先不要勉強，硬擠出來的原諒不是原諒。約翰說恨弟兄的人「行在黑暗裡，不知道往哪裡去」，他不是在罵你，是在描述那種被傷困住，走不出來的累。今天你什麼都不用放下，只要對神說一句：「我還在痛，這道傷還沒好。」讓祂先看見你的傷，比先要求你原諒更重要。',
      C:'不想原諒，他不配——這句話很誠實，也很有力量，你不用為了「屬靈」假裝不氣。氣，代表你真的被傷到了。神接得住你的憤怒，你可以不修飾地把它倒出來：「祂真的傷我很深，我現在一點都不想原諒。」把氣講給神聽，總好過自己一個人在心裡反覆燒；剩下的，慢慢來。',
      D:'不確定有沒有用——這個懷疑很真實，尤其當傷夠深的時候，「愛弟兄」聽起來會像一句離地的口號。你不用先相信它有用才開口，你可以就這樣問祂：「面對這種傷，祢說的那種愛，到底長什麼樣子？」帶著問號來，不用帶著答案；願意問，就沒有真的走遠。'
    },
    reflectionTitle:'那根刺',
    reflection:'約翰把「愛弟兄」跟「住在光明中」放在一起講，又說恨弟兄的人，其實是在黑暗裡走，連自己往哪裡去都不知道。他不是要我們裝出一副跟每個人都和樂的樣子，而是很誠實地指出：當我們心裡對一個人卡著，放不下的時候，最累，最走不出來的，往往是我們自己。\n\n此刻你心裡，有沒有那麼一個人，一想到就卡卡的？約翰的話不是要定你的罪，而是想邀請你，不用再獨自扛著那根刺。你願不願意，今天先不急著原諒，也不急著和好，只是把這個人的名字，輕輕放到神面前，讓祂陪你一起看那道傷？',
    baseItem:{emoji:'🤝', name:'光明中的相愛', desc:'「愛弟兄的，就是住在光明中，在他並沒有絆跌的緣由。」', slot:'body'},
    bonusItem:{emoji:'♾️', name:'永生的應許', desc:'「主所應許我們的就是永生。」', slot:'hat'}
  },
  {
    chapter:'JN1_3', sceneEmoji:'🫂', readTime:5,
    guide:{
      intro:'約翰在這章講了一個讓人安心的身分：看哪，父賜給我們何等的慈愛，讓我們得稱為神的兒女——而我們真的就是。接著他把「相愛」講得很具體：不要只在言語和舌頭上，總要在行為和誠實上。章的最後，他還安慰那些容易自責的人：就算我們的心責備自己，神比我們的心更大。',
      outline:[
        {nodes:'1-3節', text:'父賜給我們何等的慈愛，使我們得稱為神的兒女；我們也真是祂的兒女。'},
        {nodes:'4-10節', text:'從神生的，不會一直活在罪的權勢下；行義的，愛弟兄的，才顯出是屬神的。'},
        {nodes:'11-18節', text:'我們應當彼此相愛；不要只在言語和舌頭上，總要在行為和誠實上相愛。 ✦'},
        {nodes:'19-24節', text:'我們的心若責備我們，神比我們的心大，一切事沒有不知道的；我們就可以坦然無懼。'}
      ],
      focus:'今日情境題聚焦在 3:18-20節——約翰說相愛要落在行為上，可他馬上接一句安慰：就算你的心一直責備你，神比你的心更大。今天想問的是：你會不會，常常對自己比對別人更嚴厲？'
    },
    verse:'「小子們哪，我們相愛，不要只在言語和舌頭上，總要在行為和誠實上。」',
    verseRef:'—— 約翰一書 3:18',
    scene:'約翰說，相愛不要只停在嘴上，要落在行為和誠實裡。這話聽起來像在要求，可他接著講的，卻是給那些一直覺得自己做得不夠的人的安慰——「我們的心若責備我們，神比我們的心大。」很多真心想愛，想做好的人，反而最容易自責，覺得自己愛得不夠，做得不夠。約翰像是在說：你的心會定你的罪，但神看你，比你看自己更清楚，也更寬。',
    q:'你會不會常常覺得自己「做得不夠」——不夠愛，不夠好，不夠付出？當這種自責冒出來，你比較靠近哪一種？',
    choices:[
      {k:'A', text:'我願意相信神看我，比我看自己更寬更清楚。'},
      {k:'B', text:'我知道神比我的心大，但我還是很難不苛責自己。'},
      {k:'C', text:'老實說我常覺得自己做得很爛，這種聲音停不下來。'},
      {k:'D', text:'我不太確定神真的不嫌棄我，那個責備的聲音比較大。'}
    ],
    responses:{
      A:'願意相信神看你比你看自己更寬——這一步很不容易，因為自責的聲音通常很大聲。約翰說神「一切事沒有不知道」，這句話反過來聽其實很溫柔：祂連你努力過，掙扎過，沒說出口的那些，全都看見了。今天當那個「不夠」的聲音又冒出來，可以輕輕對自己說一句：「神看我，比我看我自己更清楚。」',
      B:'知道神比心大，卻還是苛責自己——這很真實，道理懂了，情緒不一定馬上跟上。你不用因為「還做不到不自責」而再多責備自己一層。約翰沒有叫你停止感受，他只是把一個事實放在你旁邊：神比你的心大。今天可以練習一句話就好：「我又在苛責自己了，可是神那邊，沒有在定我的罪。」',
      C:'常覺得自己很爛，聲音停不下來——謝謝你說出來，那個停不下來的聲音，真的很磨人。約翰知道人的心會反覆責備自己，所以他特意寫下「神比我們的心大」，就是講給此刻的你聽的。今天不用跟那個聲音辯贏，只要在它最大聲的時候，對神說一句：「祢看到的我，真的跟我以為的不一樣嗎？」讓祂來回答，而不是那個聲音。',
      D:'不確定神真的不嫌棄我——這個不確定，本身就很痛，因為你其實很想被接納。你不用先說服自己相信，才能來到祂面前。你可以帶著這個問號問祂：「祢看我的時候，眼神真的是慈愛的嗎？」約翰說我們是「神的兒女」，這不是你要掙來的身分，是父先給的；願意問，就表示你心裡還留著一扇門。'
    },
    reflectionTitle:'神比心大',
    reflection:'約翰先給了我們一個很穩的身分——我們是神的兒女，這是父的慈愛白白給的。接著他把相愛講得很實在，說不要只在言語上，要在行為和誠實上。但他很懂人，話鋒一轉，就去安慰那些因此更容易自責的人：我們的心若責備我們，神比我們的心大，祂一切都知道。\n\n你是不是也常常對自己特別嚴厲，覺得怎麼做都不夠？約翰想讓你知道，那個一直說你「不夠」的聲音，不是神的聲音。神比你的心更大，看得更清楚，也更寬。今天，當自責又上來的時候，你願不願意，試著把「神比我的心大」這句話，放在那個聲音的旁邊，讓它陪你一下？',
    baseItem:{emoji:'🫶', name:'神兒女的身分', desc:'「你看父賜給我們是何等的慈愛，使我們得稱為神的兒女；我們也真是他的兒女。世人所以不認識我們，是因未曾認識他。」', slot:'bg'},
    bonusItem:{emoji:'🤲', name:'比心更大的神', desc:'「我們的心若責備我們，神比我們的心大，一切事沒有不知道的。」', slot:'hand'}
  },
  {
    chapter:'JN1_4', sceneEmoji:'💗', readTime:5,
    guide:{
      intro:'這一章是整卷書的高峰，約翰講了一句大家都聽過的話：神就是愛。他說我們能愛，是因為神先愛了我們；而在成熟的愛裡面，是沒有懼怕的，因為愛把懼怕除去了。約翰想帶我們看見：如果跟神的關係一直卡在害怕裡，那不是神要給你的樣子——祂的愛還要繼續往裡走，把那個怕慢慢除去。',
      outline:[
        {nodes:'1-6節', text:'要試驗那些靈是否出於神，因為世上有許多假先知；那認耶穌基督是成了肉身來的，就是出於神。'},
        {nodes:'7-12節', text:'我們應當彼此相愛，因為愛是從神來的；神差祂兒子為我們的罪作了挽回祭，這就是愛。'},
        {nodes:'13-16節', text:'神就是愛；住在愛裡面的，就是住在神裡面，神也住在他裡面。'},
        {nodes:'17-21節', text:'愛裡沒有懼怕；愛既完全，就把懼怕除去，因為懼怕裡含著刑罰。 ✦'}
      ],
      focus:'今日情境題聚焦在 4:18節——約翰說愛裡沒有懼怕。今天想輕輕問一個問題：你跟神之間，比較多的是「被愛」的踏實，還是「怕祂不高興，怕自己不夠好」的緊張？'
    },
    verse:'「愛裡沒有懼怕；愛既完全，就把懼怕除去。因為懼怕裡含著刑罰，懼怕的人在愛裡未得完全。」',
    verseRef:'—— 約翰一書 4:18',
    scene:'「神就是愛」這句話太熟了，熟到有時候我們沒真的信。因為很多人心裡的神，其實比較像一個嚴格的，隨時在打分數的對象——你會怕做錯，怕祂失望，怕自己不夠好。約翰說，那種一直提心吊膽的關係，還不是他講的那份愛；因為真正的愛進來的時候，會把那個「怕」慢慢除掉。他不是怪你會怕，他是想讓你知道，你本來可以不用那麼怕的。',
    q:'想想你跟神相處的時候，心裡多半是哪一種感覺？',
    choices:[
      {k:'A', text:'大部分時候我感覺被祂愛著，是踏實的。'},
      {k:'B', text:'我知道祂愛我，但心裡還是常常怕做錯，怕祂失望。'},
      {k:'C', text:'老實說我跟祂之間，緊張多過安心，很怕不夠好。'},
      {k:'D', text:'我不太確定祂是不是真的愛我，這件事我一直抓不準。'}
    ],
    responses:{
      A:'大部分時候感覺被愛著——這是很珍貴的地方，別小看它。約翰說住在愛裡面的，就是住在神裡面；你心裡那份踏實，正是祂住在你裡面的記號。今天可以做一件簡單的事：停下來，對祂說一句「謝謝祢一直愛著我」，讓這份踏實，被你自己也認出來一次。',
      B:'知道祂愛我，卻還常常怕——你不孤單，很多真心愛神的人都這樣。約翰說「愛既完全，就把懼怕除去」，注意他說的是「完全」，那是一個過程，不是你今天就該達到的標準。你不用逼自己不怕，今天可以誠實對祂說：「我知道祢愛我，可是我還是常常在怕。」把怕講給愛你的那位聽，怕就會慢慢小一點。',
      C:'緊張多過安心，很怕不夠好——謝謝你這麼老實，這種一直繃著的感覺，其實很累。約翰說「懼怕裡含著刑罰」，他不是要嚇你，是心疼你把跟神的關係，過成了一場永遠考不好的考試。今天不用改變什麼，只要問祂一句：「祢看我的時候，真的是失望的嗎？」讓祂親自回答，而不是你心裡那個嚴格的想像。',
      D:'不確定祂是不是真的愛我——這個抓不準，很折磨人，因為這是最根本的一件事。你不用先確定了才敢靠近，你可以帶著這個不確定問祂：「祢對我，到底是什麼樣的心？」約翰說「我們愛，因為神先愛我們」——祂那邊的愛，不是等你先確定才開始的；它早就在了，只是你還在慢慢看清。願意問，就是在往那份愛靠近。'
    },
    reflectionTitle:'不用那麼怕',
    reflection:'約翰講了整卷書最有名的一句話：神就是愛。他說我們之所以能愛，是因為神先愛了我們；而在那份完全的愛裡面，是沒有懼怕的，因為愛會把懼怕除去。他很清楚，很多人跟神的關係其實一直繃著一根弦——怕做錯，怕不夠好，怕祂哪天就不要自己了。\n\n你跟神之間，比較多的是被愛的踏實，還是那種提心吊膽的緊張？約翰不是要你責怪自己怎麼還在怕，他是想告訴你一個好消息：你本來可以不用那麼怕的。今天，你願不願意，把心裡那個最大的「怕」，帶到那位先愛了你的神面前，讓祂的愛，一點一點地，把它除去？',
    baseItem:{emoji:'💞', name:'從神來的愛', desc:'「親愛的弟兄啊，我們應當彼此相愛，因為愛是從神來的。凡有愛心的，都是由神而生，並且認識神。」', slot:'body'},
    bonusItem:{emoji:'❤️', name:'祂先愛我們', desc:'「我們愛，因為神先愛我們。」', slot:'hat'}
  },
  {
    chapter:'JN1_5', sceneEmoji:'🕊️', readTime:4,
    guide:{
      intro:'約翰寫這封信，到最後說出了他的目的：我把這些話寫給你們信奉神兒子之名的人，是要叫你們「知道」自己有永生。整卷書談了光，談了愛，談了相愛，最後落在一個很穩的確據上——不是要你猜，要你擔心自己夠不夠格，而是要你知道。他也說，凡從神生的，就勝過世界，而勝過世界的，就是我們的信。',
      outline:[
        {nodes:'1-5節', text:'凡信耶穌是基督的，都是從神生的；使我們勝了世界的，就是我們的信心。'},
        {nodes:'6-13節', text:'神為祂兒子作見證；人有了神的兒子就有生命。約翰寫下這些，是要叫你們知道自己有永生。 ✦'},
        {nodes:'14-17節', text:'我們若照祂的旨意求什麼，祂就聽我們；也要為犯罪的弟兄祈求。約翰提到的「至於死的罪」歷來解釋不一，不是本章重點。'},
        {nodes:'18-21節', text:'凡從神生的必保守自己，那惡者無法害他；我們要自守，遠避偶像。'}
      ],
      focus:'今日情境題聚焦在 5:13節——約翰寫這封信的目的，是要你「知道」自己有永生。今天想問：這件事，你心裡是踏實的知道，還是常常在懷疑，抓不太住？'
    },
    verse:'「我將這些話寫給你們信奉神兒子之名的人，要叫你們知道自己有永生。」',
    verseRef:'—— 約翰一書 5:13',
    scene:'整卷書寫到最後，約翰把他的目的講明了：他寫這些，是要信的人「知道」自己有永生。他用的是「知道」，不是「希望」，不是「大概」。因為信仰走久了，很多人反而愈來愈不確定——今天覺得神很近，明天又懷疑自己是不是真的得救，夠不夠格。約翰像是要按住那顆搖來搖去的心說：這件事你可以知道，而且是現在就知道，不是等到最後才揭曉。',
    q:'「我是屬神的，我有永生」這件事，此刻在你心裡是什麼狀態？',
    choices:[
      {k:'A', text:'我心裡是踏實的，知道自己在祂手裡。'},
      {k:'B', text:'大部分時候知道，但遇到低潮就會開始懷疑。'},
      {k:'C', text:'老實說我常常抓不住，不太確定自己算不算數。'},
      {k:'D', text:'我不太確定我真的信，也不確定這個「知道」屬於我。'}
    ],
    responses:{
      A:'心裡踏實，知道自己在祂手裡——這份確據很寶貴，是約翰寫整封信最想給你的。它不是因為你表現得好才有的，是因為你有神的兒子，就有了生命。今天可以把這份踏實，變成一句簡單的話對祂說：「謝謝祢，我知道我是屬祢的。」讓這個「知道」，在你心裡再扎深一點。',
      B:'平時知道，低潮就懷疑——這太真實了，情緒低的時候，連最確定的事都會晃。約翰特意寫下「要叫你們知道」，就是因為他曉得人的心會搖。你的得救不是靠你今天的感覺撐著的，它靠的是神的兒子。今天低潮的時候，可以對自己說一句：「我現在感覺很晃，但我在不在祂手裡，不是我的感覺決定的。」',
      C:'常常抓不住，不確定自己算不算數——謝謝你這麼誠實，這種抓不住的感覺，其實很不安。約翰說「人有了神的兒子就有生命」，他把重點放在「有沒有祂」，而不是「你夠不夠好」。今天不用先讓自己有把握，只要對祂說一句：「我想知道我是屬祢的，求祢讓我抓得住。」把這個渴望說出來，祂聽得見。',
      D:'不確定我真的信——這個誠實很重要，比勉強說「我信」珍貴多了。約翰不怕人有疑問，他整封信就是寫給還在確認的人看的。你可以就這樣把問號交給神：「我不確定我信不信，但我願意來到祢面前。」信心有時候不是一次到位的，而是一次一次地，願意再靠近；願意來，就已經在路上了。'
    },
    reflectionTitle:'你可以知道',
    reflection:'約翰談了光，談了愛，談了彼此相愛，寫到最後，他把整封信的目的說了出來：他寫這些，是要信奉神兒子之名的人「知道」自己有永生。他刻意用「知道」這個詞，而不是「盼望」或「大概」。因為他曉得，信仰走久了，人反而容易愈來愈沒把握，被自己的感覺和表現拉著跑。\n\n「我是屬神的，我有永生」——這件事此刻在你心裡，是踏實的，還是常常在晃？約翰想告訴你，這份確據不是建立在你今天做得好不好，而是建立在「你有沒有神的兒子」。今天，如果你的心正在搖，你願不願意，把約翰這句話接過來放在心上：這件事，你不是只能盼望，你可以知道。',
    baseItem:{emoji:'🛡️', name:'勝過世界的信', desc:'「因為凡從神生的，就勝過世界；使我們勝了世界的，就是我們的信心。」', slot:'hand'},
    bonusItem:{emoji:'🙏', name:'坦然無懼的祈求', desc:'「我們若照他的旨意求甚麼，他就聽我們，這是我們向他所存坦然無懼的心。」', slot:'body'}
  },
  {
    chapter:'JN2_1', sceneEmoji:'💌', readTime:3,
    guide:{
      intro:'約翰二書是一封很短的信，寫給「蒙揀選的太太和她的兒女」（可能是指一間教會和裡面的信徒）。約翰在信裡把兩件事放在一起：真理和愛。他一面提醒大家要彼此相愛，一面也提醒要小心那些不認耶穌基督是成了肉身來的迷惑者。愛和真理，在約翰這裡從來不是二選一。',
      outline:[
        {nodes:'1-3節', text:'約翰因真理愛這家人；恩惠，憐憫，平安，在真理和愛心上，必常與我們同在。'},
        {nodes:'4-6節', text:'他很歡喜見他們按真理而行；並勸大家彼此相愛，這愛就是遵行神的命令。 ✦'},
        {nodes:'7-11節', text:'世上有許多迷惑人的，不認耶穌基督是成了肉身來的；要小心，不要失去所做的工。'},
        {nodes:'12-13節', text:'約翰還有許多話，但盼望能當面談，使彼此的喜樂滿足。'}
      ],
      focus:'今日情境題聚焦在「真理與愛並行」——約翰不要我們為了愛而不分是非，也不要我們為了守真理而變得冷硬。今天想問：面對一個你覺得「觀念不太對」的人，你比較容易往哪一邊倒？'
    },
    verse:'「我們若照他的命令行，這就是愛。你們從起初所聽見當行的，就是這命令。」',
    verseRef:'—— 約翰二書 1:6',
    scene:'約翰寫這封短信，一直把「真理」和「愛」綁在一起。這其實是很多信主的人會卡住的地方：有些人為了愛，什麼都說好，什麼都不敢講，怕傷感情；有些人為了守住真理，講話變得很硬，很容易論斷人。約翰兩個都不要。他要的是一種既站在真理上，又帶著愛的活法——難，但那才是他說的，從起初就領受的命令。',
    q:'面對一個你覺得「想法不太對」或「路走偏了」的人，你比較容易往哪一邊倒？',
    choices:[
      {k:'A', text:'我會試著又堅持真理，又不失掉對他的愛。'},
      {k:'B', text:'我通常為了不傷感情，就什麼都不講了。'},
      {k:'C', text:'老實說我一急，講話就變硬，容易論斷對方。'},
      {k:'D', text:'我不太確定怎麼拿捏，常常兩邊都沒做好。'}
    ],
    responses:{
      A:'想同時守住真理又不失掉愛——這正是約翰整封信的心願，也是最不容易的一條路。你願意兩個都不放掉，本身就很成熟。今天可以為那個人做一件小事：在開口之前，先為他禱告一句「求祢讓我說的話，既誠實，又帶著愛」，讓真理和愛，在你心裡先合在一起。',
      B:'為了不傷感情就什麼都不講——這背後其實有一份很想保護關係的溫柔，不是壞事。但約翰把「真理」也放進了愛裡，有時候真正的愛，是願意冒一點險說實話。今天不用勉強自己立刻去講什麼，可以先問神一句：「這份不敢講，是因為愛他，還是因為我怕衝突？」分清楚了，再決定要不要開口，也不遲。',
      C:'一急講話就變硬，容易論斷——謝謝你這麼誠實，會意識到這點，已經是改變的開始。約翰要的真理是「在愛心上」的真理，不是拿來壓人的。今天可以練習一件事：下次想指正誰之前，先在心裡停三秒，問自己「我是想幫他，還是想贏他？」光是這個停頓，就能讓話軟一點。',
      D:'不確定怎麼拿捏，兩邊都沒做好——這種卡住的感覺很真實，因為真理和愛的平衡，真的很難抓。你不用今天就找到答案，約翰自己也說「還有許多話，盼望當面談」，有些拿捏是要在關係裡慢慢學的。今天可以把這個難處交給神：「我常常兩邊都沒做好，求祢教我。」願意學，就已經走在對的方向上了。'
    },
    reflectionTitle:'真理與愛',
    reflection:'約翰二書很短，但它一直在做一件事：把真理和愛放在一起。約翰一面提醒大家彼此相愛，一面也提醒要小心那些迷惑人的。他不要我們為了愛而不分是非，也不要我們為了守真理而變得冷硬——在他這裡，真理和愛從來不是二選一，而是要一起活出來的一件事。\n\n在你的關係裡，面對一個你覺得想法不太對，或路走偏了的人，你比較容易往哪一邊倒？是為了不傷感情就什麼都不說，還是一急就講得太硬？今天，你願不願意把那個具體的人帶到神面前，求祂讓你學會那種既站在真理上，又不失掉愛的說話方式？',
    baseItem:{emoji:'🤍', name:'真理與愛心', desc:'「恩惠、憐憫、平安從父神和他兒子耶穌基督在真理和愛心上必常與我們同在！」', slot:'bg'},
    bonusItem:{emoji:'🌿', name:'遵行真理的喜樂', desc:'「我見你的兒女，有照我們從父所受之命令遵行真理的，就甚歡喜。」', slot:'hat'}
  },
  {
    chapter:'JN3_1', sceneEmoji:'📨', readTime:3,
    guide:{
      intro:'約翰三書是寫給一位叫該猶的弟兄，稱讚他忠心接待外來的傳道人。信裡出現了一個對比：一邊是好客，按真理而行的該猶，和有好名聲的低米丟；另一邊是一個「好為首」，不肯接待人，還把接待的人趕出教會的丟特腓。約翰用一句話點出重點：不要效法惡，只要效法善。',
      outline:[
        {nodes:'1-8節', text:'約翰稱讚該猶按真理而行，忠心接待遠來的弟兄；這樣待客，就是與真理同工。'},
        {nodes:'9-11節', text:'丟特腓好為首，不接待弟兄，還禁止別人接待；不要效法惡，只要效法善。 ✦'},
        {nodes:'12節', text:'低米丟有眾人給他作見證，又有真理給他作見證，是個好榜樣。'},
        {nodes:'13-15節', text:'約翰還有許多話，但盼望快快見面，當面談；末了彼此問安，願你平安。'}
      ],
      focus:'今日情境題聚焦在 約翰三書 1:11節——約翰說「不要效法惡，只要效法善」。今天不是要你去評斷誰是丟特腓，而是往內問：在你有一點權力，一點主導權的地方，你是怎麼對待人的？'
    },
    verse:'「親愛的兄弟啊，不要效法惡，只要效法善。行善的屬乎神；行惡的未曾見過神。」',
    verseRef:'—— 約翰三書 1:11',
    scene:'約翰三書裡有個不太好看的角色叫丟特腓，他「好為首」——喜歡當老大，掌控局面，不但自己不接待外來的弟兄，還攔著別人接待，甚至把願意接待的人趕出教會。約翰把他跟好客的該猶，有好名聲的低米丟擺在一起，然後說了一句很簡單的話：不要效法惡，只要效法善。這話的重點不在評斷丟特腓，而在提醒每一個手上握有一點主導權的人——你會怎麼用它。',
    q:'在你有一點主導權的地方（家裡，職場，群組，服事），你比較靠近哪一種？',
    choices:[
      {k:'A', text:'我會提醒自己用這份主導權去接納人，成全人。'},
      {k:'B', text:'我大致還好，但偶爾會想掌控，想照自己的意思來。'},
      {k:'C', text:'老實說我有時候會用它壓人，或見不得別人比我好。'},
      {k:'D', text:'我不太確定自己算不算，這種事好像很難看清自己。'}
    ],
    responses:{
      A:'提醒自己用主導權去接納，成全人——這正是約翰說的「效法善」。權力放在願意成全人的人手上，會變成祝福。今天可以想一個具體的人：在你能影響的範圍裡，有沒有誰是你可以多接納一點，多成全一點的？為他做一件小事，就是把善活出來。',
      B:'大致還好，偶爾想掌控——會誠實承認「偶爾想照自己的意思來」，就已經比丟特腓清醒多了。想掌控是人之常情，關鍵是有沒有察覺。今天可以留意一個時刻：當你很想主導，很想別人聽你的時候，停一下問自己「我是為了大家好，還是為了我自己爽？」這個停頓，就是效法善的起點。',
      C:'有時候會用它壓人，見不得別人好——謝謝你這麼誠實，這種話很難說出口，能說，代表你心裡其實不想這樣。約翰沒有把丟特腓寫死，他只是說「不要效法惡」——意思是路還沒走絕，隨時可以換一條。今天不用一次改掉，只要在下次想壓人或嫉妒冒出來時，對神說一句：「我又這樣了，幫我。」看見，就是轉彎的開始。',
      D:'不確定自己算不算——看自己確實很難，這個不確定很誠實。你不用急著給自己定論，可以把這件事交給神：「如果我在某個地方變得像丟特腓，求祢讓我看見。」約翰說行善的屬乎神——願意讓神來照你這個角落，本身就是一種往善靠近的心。'
    },
    reflectionTitle:'效法善',
    reflection:'約翰三書裡擺了兩種人：一種是好客，按真理而行的該猶，和有好名聲的低米丟；另一種是「好為首」，不肯接待人，還把人趕出教會的丟特腓。約翰沒有花很多力氣去罵丟特腓，他只是淡淡地下了一個結論：不要效法惡，只要效法善；行善的屬乎神，行惡的未曾見過神。\n\n這封信的提醒，其實是往內的。在你有一點主導權的地方——家裡，職場，群組，服事——你是用它來接納人，成全人，還是不知不覺想掌控，想壓過別人？今天不是要你去評斷身邊的誰是丟特腓，而是輕輕問自己：我手上這一點點的影響力，正在把我帶向善，還是惡？',
    baseItem:{emoji:'👣', name:'按真理而行', desc:'「我聽見我的兒女們按真理而行，我的喜樂就沒有比這個大的。」', slot:'body'},
    bonusItem:{emoji:'🌱', name:'凡事興盛的祝福', desc:'「親愛的兄弟啊，我願你凡事興盛，身體健壯，正如你的靈魂興盛一樣。」', slot:'bg'}
  },
  {
    chapter:'JUD1', sceneEmoji:'🛡️', readTime:5,
    guide:{
      intro:'猶大本來想寫一封談論救恩的信，卻臨時改了主意，改成勸大家「為從前一次交付聖徒的真道竭力爭辯」。因為有些人偷偷混進來，把神的恩典當成放縱的藉口。這封信用了很多嚴厲的例子警告這種偏差；但它的結尾非常溫暖——把我們交託給那位「能保守你們不失腳」的神。',
      outline:[
        {nodes:'1-4節', text:'猶大勸信徒為真道竭力爭辯，因為有人偷著進來，把神的恩變作放縱情慾的機會。'},
        {nodes:'5-16節', text:'他舉了以色列人，犯罪的天使，所多瑪等例子，嚴厲警告那些走偏，又帶壞別人的人。'},
        {nodes:'17-23節', text:'但你們要在至聖的真道上造就自己，在聖靈裡禱告，保守自己常在神的愛中。 ✦'},
        {nodes:'24-25節', text:'願榮耀歸給那位能保守你們不失腳，叫你們無瑕無疵站在祂榮耀之前的神。'}
      ],
      focus:'今日情境題聚焦在 猶大書 1:20-21節——這封信前面有很多嚴厲的警告，但它給信徒的正面功課其實很溫柔：在真道上造就自己，然後「保守自己常在神的愛中」。今天想問的，不是你怕不怕審判，而是：你有沒有一直待在神的愛裡？'
    },
    verse:'「保守自己常在神的愛中，仰望我們主耶穌基督的憐憫，直到永生。」',
    verseRef:'—— 猶大書 1:21',
    scene:'猶大書讀起來有點嚇人——它用了好幾個嚴厲的例子，警告那些把恩典當放縱藉口，又帶壞別人的人。但如果你以為這封信是要嚇信徒，那就誤會了。猶大對「你們」——就是真心跟隨神的人——說的話，其實很溫柔：在至聖的真道上造就自己，在聖靈裡禱告，然後「保守自己常在神的愛中」。他不是要你活在害怕被審判的陰影裡，而是邀請你，穩穩地待在神的愛裡面。',
    q:'「保守自己常在神的愛中」——這句話對此刻的你來說，比較靠近哪一種？',
    choices:[
      {k:'A', text:'我願意刻意做一些事，讓自己一直待在神的愛裡。'},
      {k:'B', text:'我知道該這樣，但生活一忙，就常常離開那份愛。'},
      {k:'C', text:'老實說我最近離神的愛有點遠，感覺不太到了。'},
      {k:'D', text:'我不太確定「神的愛」是什麼感覺，這句話對我有點抽象。'}
    ],
    responses:{
      A:'願意刻意讓自己待在神的愛裡——這正是猶大給信徒的功課，而且他說得很實際：在真道上造就自己，在聖靈裡禱告。愛不是被動等它發生，是可以刻意去靠近的。今天挑一件小事就好——讀一段話，禱告一句，安靜一下——當作你今天「待在祂愛裡」的方式，讓它慢慢成為習慣。',
      B:'一忙就離開那份愛——這太真實了，生活的忙不是藉口，是每個人的實況。猶大說「保守自己常在神的愛中」，用的是「保守」這個詞，代表這是要刻意顧著的，不是自動就會留著。今天不用檢討自己怎麼又忙到忘了神，只要現在，就停十秒對祂說一句：「我今天又跑遠了，我回來一下。」回來，隨時都可以。',
      C:'最近離神的愛有點遠，感覺不太到——謝謝你這麼誠實，那種「感覺不到」的空，其實很難受。猶大書結尾說，是「神能保守你」不失腳，不是你要自己死命抓住祂。就算你現在感覺不到，祂的手也沒有放開。今天不用勉強自己生出感覺，只要對祂說一句：「我最近感覺不到祢，但我還在這裡。」在，就夠了。',
      D:'不確定神的愛是什麼感覺——這個誠實很寶貴，很多人假裝有感覺，你卻願意承認抓不到。你不用先搞懂它，先感覺到它，才有資格待在裡面。你可以帶著這個問號問祂：「祢的愛，如果是真的，能不能讓我也認得出來？」猶大書最後說的是神「能保守」你——這份保守，不是等你先感覺到愛才啟動的；它一直都在，你只是還在慢慢認得它。'
    },
    reflectionTitle:'保守在愛中',
    reflection:'猶大本來想寫救恩，卻改成勸大家為真道爭辯，因為有人把神的恩典當成了放縱的藉口。這封信用了不少嚴厲的例子發出警告，讀起來確實有點沉重。但別忘了，這些警告是針對那些故意走偏，又帶壞別人的人；猶大對真心跟隨神的「你們」，說的是另一種話——在真道上造就自己，在聖靈裡禱告，保守自己常在神的愛中。\n\n猶大書的重點，從來不是要信徒活在怕被審判的陰影裡，而是邀請你穩穩地待在神的愛裡面。此刻的你，離那份愛是近的還是遠的？就算你覺得遠，覺得感覺不到，也別忘了這封信最後那句話：能保守你不失腳的，是神，不是你自己緊抓的力氣。今天，你願不願意，就做一件小事，讓自己往那份愛，靠回去一點點？',
    baseItem:{emoji:'👑', name:'保守你不失腳', desc:'「那能保守你們不失腳、叫你們無瑕無疵、歡歡喜喜站在他榮耀之前的我們的救主－獨一的神，願榮耀、威嚴、能力、權柄，因我們的主耶穌基督歸與他，從萬古以前並現今，直到永永遠遠。阿們！」', slot:'hat'},
    bonusItem:{emoji:'🕊️', name:'多多加給的平安', desc:'「願憐恤、平安、慈愛多多地加給你們。」', slot:'bg'}
  },
  {
    chapter:'REV1', sceneEmoji:'🕯️', readTime:5,
    guide:{
      intro:'約翰年老時被流放到拔摩海島，孤單，看不到未來。就在那裡，他遇見了復活的主。主站在七個金燈臺中間，那榮耀太震撼，約翰嚇得仆倒在地像死了一樣。而祂做的第一件事，不是責備，是伸出右手按著他，說不要懼怕。',
      outline:[
        {nodes:'1-3節', text:'耶穌基督把將要成就的事指示約翰，念這書上預言的，和那些聽見又遵守的，都有福了。'},
        {nodes:'4-8節', text:'約翰向亞細亞七個教會問安；那位昔在今在以後永在的神說，祂是阿拉法，是俄梅戛。'},
        {nodes:'9-16節', text:'約翰在拔摩海島被聖靈感動，看見七個金燈臺中間有一位好像人子，眼目如同火焰，面貌如同烈日放光。'},
        {nodes:'17-20節', text:'約翰一看見就仆倒像死了一樣，但人子隨即用右手按著他說，不要懼怕，我是首先的也是末後的，是那存活的。 ✦'}
      ],
      focus:'今天的情境題聚焦在那隻主動按住你的手——你心裡的神，是遠的可怕的，還是會伸手扶你的那一位？'
    },
    verse:'「主神說：「我是阿拉法，我是俄梅戛，是昔在、今在、以後永在的全能者。」」',
    verseRef:'—— 啟示錄 1:8',
    scene:'約翰被流放在拔摩海島，孤單，年老，看不到未來。就在這樣的處境裡，他遇見了復活的主。那榮耀太大，他整個人仆倒在地，動不了。而主俯下身來，用右手按住他，對他說的第一句話是：不要懼怕。',
    q:'當你想到神，你心裡浮現的第一個畫面是什麼？',
    choices:[
      {k:'A', text:'一位嚴厲的，正在看我哪裡做不好的神。'},
      {k:'B', text:'有點遠，好像在很高的地方，跟我的日常沒什麼關係。'},
      {k:'C', text:'會伸手扶我的那一位，雖然我常常忘記。'},
      {k:'D', text:'老實說我腦中一片空白，我不太確定祂對我是什麼樣子。'}
    ],
    responses:{
      A:'你心裡那位嚴厲的神，可能擋住了另一個畫面——主在約翰嚇到仆倒時，做的不是責備，是伸手按住他。下次那個「祂在挑我毛病」的念頭冒出來時，試著多問自己一句：如果祂其實是想扶我呢？',
      B:'覺得神很遠，不是你的錯，很多時候祂真的安靜得讓人以為祂不在。但約翰也正是在最孤單的海島上，才遇見那隻按住他的手。這禮拜如果有一刻你覺得撐不住，可以小聲說一句：祢在的話，我需要祢靠近一點。',
      C:'你記得祂會扶你，這已經很不容易了。忘記，是人都會的，主也知道。今天就讓自己被這句話按住一次：不要懼怕，我是首先的，也是末後的。',
      D:'腦中一片空白，其實是很誠實的答案，你沒有硬湊一個標準答案，這很好。也許今天不用先弄懂祂是誰，先讓那隻手按著你就好。你願意讓祂靠近看看嗎？'
    },
    reflectionTitle:'按住我的手',
    reflection:'約翰看見的人子，眼目如同火焰，面貌如同烈日放光，威嚴到他仆倒像死了一樣。可是那位威嚴的主，第一個動作卻是伸出右手按住他，說不要懼怕。神的大，和神的溫柔，原來是同一位。\n\n有沒有一件事，讓你這陣子在神面前抬不起頭，覺得自己撐不住？如果此刻有一隻手輕輕按在你肩上，對你說不要懼怕，你最想把哪一件事，先交給祂？',
    baseItem:{emoji:'🔑', name:'死亡和陰間的鑰匙', desc:'「又是那存活的；我曾死過，現在又活了，直活到永永遠遠；並且拿著死亡和陰間的鑰匙。」', slot:'hand'},
    bonusItem:{emoji:'📖', name:'遵守的有福了', desc:'「念這書上預言的和那些聽見又遵守其中所記載的，都是有福的，因為日期近了。」', slot:'bg'}
  },
  {
    chapter:'REV2', sceneEmoji:'✉️', readTime:6,
    guide:{
      intro:'主寫信給四個教會——以弗所，士每拿，別迦摩，推雅推喇。每一封信祂都先說我知道你的行為，有稱讚，也有責備。祂看見他們撐住的地方，也看見他們鬆掉的地方。',
      outline:[
        {nodes:'1-7節', text:'主稱讚以弗所勞碌又能分辨假使徒，卻責備他們把起初的愛心離棄了，呼籲他們回想並悔改。'},
        {nodes:'8-11節', text:'主對受苦的士每拿說，你將要受的苦不用怕，務要至死忠心，我就賜給你生命的冠冕。'},
        {nodes:'12-17節', text:'別迦摩住在有撒但座位之處仍堅守主的名，主雖責備他們容讓錯誤的教訓，也應許得勝的必得那隱藏的嗎哪。'},
        {nodes:'18-29節', text:'主稱讚推雅推喇末後所行的比起初更多；祂責備的是他們容讓那自稱先知的耶洗別引誘人，並說要叫她病臥在床，那些與她行淫又不悔改的人也要同受大患難，連她的黨類也必被殺——這番重話的對象是耶洗別和跟從她的人，不是整個教會。 ✦'}
      ],
      focus:'今天聚焦在主寫信的第一句話——我知道你的行為。祂看見的不只是你的缺點，也包括你一直默默撐住的那些。'
    },
    verse:'「我知道你的行為、愛心、信心、勤勞、忍耐，又知道你末後所行的善事，比起初所行的更多。」',
    verseRef:'—— 啟示錄 2:19',
    scene:'推雅推喇是個常被責備的教會，但主給他們的第一句話卻是：我知道你的行為，你的愛心，你的信心。祂甚至說，你末後所做的，比剛開始還多。在一連串責備之前，主先看見了他們的進步。',
    q:'你會怎麼看自己這一年在信仰上的變化？',
    choices:[
      {k:'A', text:'好像退步了，剛信的時候比較熱，現在越來越冷淡。'},
      {k:'B', text:'差不多吧，沒什麼長進，也沒特別退步。'},
      {k:'C', text:'有一些小小的成長，雖然別人可能看不出來。'},
      {k:'D', text:'我不太敢看，怕一認真回想，會覺得自己很失敗。'}
    ],
    responses:{
      A:'覺得自己不如當初那麼熱，這份在意本身，就說明你還在乎——真正冷掉的人，是不會為這個難過的。主對以弗所說回想起初，不是要你自責，是邀請你走回頭，找回那份愛。這禮拜挑一件當初你很愛做，現在卻放掉的小事，重新做一次看看。',
      B:'覺得平平的，沒退步其實就是一種撐住。信仰不是每天都要有大進展，能一直待在這裡，就已經是忠心。今天可以謝謝自己一句：這一年，我沒有走掉。',
      C:'你看見了自己的小成長，這很珍貴，因為主看見的正是這個——祂對推雅推喇說，你末後所行的比起初更多。把那件小小的成長，今天在心裡對祂說出來一次。',
      D:'不敢回想，是因為你把回想跟審判綁在一起了。但主翻開你這一年，第一眼看的是你撐住的地方，不是你跌倒的地方。要不要試試看，只列一件你今年做到的事就好？'
    },
    reflectionTitle:'祂看見的',
    reflection:'主寫給推雅推喇的信，責備不算輕，但祂開口的第一句是：我知道你的行為，你的愛心，信心，勤勞，忍耐。祂甚至說，你末後所行的比起初更多。責備之前，先有看見。\n\n如果主現在翻開你的這一年，你猜祂會先看見什麼？先不急著檢討做不好的地方——有哪一件你默默撐住的事，是你希望祂有看見的？',
    baseItem:{emoji:'🥇', name:'生命的冠冕', desc:'「你將要受的苦你不用怕。魔鬼要把你們中間幾個人下在監裡，叫你們被試煉，你們必受患難十日。你務要至死忠心，我就賜給你那生命的冠冕。」', slot:'hat'},
    bonusItem:{emoji:'⭐', name:'賜下的晨星', desc:'「我又要把晨星賜給他。」', slot:'hand'}
  },
  {
    chapter:'REV3', sceneEmoji:'🚪', readTime:5,
    guide:{
      intro:'主寫信給最後三個教會——撒狄，非拉鐵非，老底嘉。這章有全卷最扎心的一句你不冷不熱，但別急著對號入座。主說這話的前提是凡我所疼愛的我就責備，而祂最後站的位置，是門外，一下一下地敲門。',
      outline:[
        {nodes:'1-6節', text:'主對撒狄說，你按名是活的其實是死的，要儆醒；但那些未曾污穢衣服的必穿白衣，得勝的名字必不從生命冊上塗抹。'},
        {nodes:'7-13節', text:'主對非拉鐵非說，你略有一點力量，也沒有棄絕我的名，看哪我在你面前給你一個敞開的門，是無人能關的。'},
        {nodes:'14-18節', text:'主對老底嘉說，你既如溫水我必把你吐出去；祂勸他們向祂買火煉的金子，買白衣遮羞，買眼藥好能看見。'},
        {nodes:'19-22節', text:'主說凡我所疼愛的我就責備管教他，看哪我站在門外叩門，若有人聽見我的聲音就開門，我要進去與他一同坐席。 ✦'}
      ],
      focus:'今天聚焦的不是你合不合格，而是你願不願意開門——如果主此刻就站在你的門外敲門，你會怎麼回應？'
    },
    verse:'「看哪，我站在門外叩門，若有聽見我聲音就開門的，我要進到他那裡去，我與他，他與我一同坐席。」',
    verseRef:'—— 啟示錄 3:20',
    scene:'老底嘉這封信，常讓人心裡一沉——不冷不熱，好像說的就是我。但很多會這樣想的人，其實正是那些一直在意，怕自己不夠愛神的人。主說這些重話的最後，沒有轉身離開，祂站在門外，敲門，等你來開。',
    q:'如果主現在就站在你的心門外敲門，你會怎麼回應？',
    choices:[
      {k:'A', text:'想開，可是覺得裡面太亂了，有點不好意思讓祂進來。'},
      {k:'B', text:'會開，我一直在等祂，只是不太確定祂真的會來。'},
      {k:'C', text:'有點猶豫，我怕祂進來會看到我不想被看到的地方。'},
      {k:'D', text:'老實說我可能假裝沒聽見，因為我不知道自己準備好了沒。'}
    ],
    responses:{
      A:'你覺得裡面太亂不好意思，這種心情很真實。但主敲門的時候，從來不是為了先檢查你有沒有打掃乾淨。祂想進來的那個亂，正是祂要陪你一起整理的。你可以先開一條小縫，跟祂說：裡面很亂，祢還願意進來嗎？',
      B:'你一直在等，這份等待本身就是一種愛。祂會來的——祂說站在門外叩門的，不是路過，是特地為你停下。今晚睡前，試著留一句話給祂：我在等祢，我把門留著。',
      C:'怕被看見不想被看見的地方，是每個人都有的。但主不是來查房的人，祂是敲門的客人，而且祂早就知道裡面有什麼，還是想進來。要不要挑一個你最不想被看見的角落，今天先只讓祂站在門口看一眼就好？',
      D:'假裝沒聽見，其實也是一種誠實，你不想敷衍祂。準備好了沒有，從來不是開門的條件，主也沒有要求你先變好。門的把手在你這邊，你不用今天就開，但你可以先問祂一句：祢真的願意等我嗎？'
    },
    reflectionTitle:'門外叩門',
    reflection:'老底嘉那句不冷不熱，嚇退了很多其實很愛神的人。可是別忘了主接下來說的話：凡我所疼愛的，我就責備管教。責備的前提，是疼愛。而祂最後站的位置，不是高高在上的審判台，是你的門外，一下一下地敲。\n\n你心裡有沒有一扇門，是你一直不太敢打開讓神進去的？那扇門後面是什麼？如果祂說祂願意等，你想先跟祂說一句什麼？',
    baseItem:{emoji:'🚪', name:'敞開的門', desc:'「我知道你的行為，你略有一點力量，也曾遵守我的道，沒有棄絕我的名。看哪，我在你面前給你一個敞開的門，是無人能關的。」', slot:'bg'},
    bonusItem:{emoji:'📃', name:'生命冊上的名', desc:'「凡得勝的必這樣穿白衣，我也必不從生命冊上塗抹他的名；且要在我父面前，和我父眾使者面前，認他的名。」', slot:'hand'}
  },
  {
    chapter:'REV4', sceneEmoji:'🌈', readTime:3,
    guide:{
      intro:'前面三章都在講教會的掙扎，這一章鏡頭突然往上——約翰被帶到天上，看見一個寶座。四活物和二十四位長老晝夜不停地敬拜，不為求什麼，只因為坐在寶座上的那位配得。這是一口喘息，也是一個提醒：宇宙的中心，是敬拜。',
      outline:[
        {nodes:'1-3節', text:'天上有一道門開了，約翰被邀請上去，看見一位坐在寶座上，四圍有虹好像綠寶石。'},
        {nodes:'4-6節', text:'寶座周圍有二十四位長老身穿白衣戴著金冠冕，前面像一片玻璃海如同水晶，又有四個滿了眼睛的活物。'},
        {nodes:'7-8節', text:'四活物晝夜不住地說，聖哉聖哉聖哉，主神是昔在今在以後永在的全能者。'},
        {nodes:'9-11節', text:'二十四位長老俯伏敬拜，把自己的冠冕放在寶座前說，我們的主我們的神，祢是配得榮耀尊貴權柄的。 ✦'}
      ],
      focus:'今天聚焦在最單純的敬拜——不是為了求什麼，只因為祂是誰。你上一次這樣敬拜，是什麼時候？'
    },
    verse:'「我們的主，我們的神，你是配得榮耀、尊貴、權柄的；因為你創造了萬物，並且萬物是因你的旨意被創造而有的。」',
    verseRef:'—— 啟示錄 4:11',
    scene:'約翰剛看完七封信裡教會的種種軟弱，鏡頭突然往上拉，拉到天上的寶座前。那裡沒有焦慮，沒有比較，只有四活物和長老不停地說：聖哉，聖哉，聖哉。他們敬拜，不是因為有難處需要被解決，是因為坐在寶座上的那位，值得。',
    q:'你有沒有試過，不為求任何事，只是單純地跟神說祢很好？',
    choices:[
      {k:'A', text:'常常耶，安靜下來看看天空，就會想謝謝祂。'},
      {k:'B', text:'很少，我到神面前幾乎都是有事要求，或有難要解。'},
      {k:'C', text:'好像忘了怎麼敬拜了，禱告都變成了報告和許願。'},
      {k:'D', text:'我不太懂敬拜是什麼感覺，對我來說有點抽象。'}
    ],
    responses:{
      A:'你已經嚐到那個味道了——敬拜不是任務，是抬頭看見祂就好的那種輕。今天再給自己一次那樣的時刻，找個窗邊，只跟祂說一句：祢真好，我今天不求什麼。',
      B:'幾乎都帶著事情去找神，這太正常了，祂也從不嫌你麻煩。只是偶爾，你也值得經歷一次不談事情的相聚。今天試試看，把請祢幫我先放一放，只說祢是誰，你會發現心會鬆一點。',
      C:'禱告變成報告和許願，是很多認真生活的人的實況，不用自責。敬拜其實沒有你想的那麼難——它可以只是一句祢在，真好。今天就用這一句，重新開始一次。',
      D:'覺得敬拜很抽象，是很誠實的。其實敬拜不用有特別的感覺，它可以只是承認一件事實：祂比我大，而祂是好的。今天你不用勉強生出感動，先安靜三十秒，看看心裡有沒有一點點想對祂說的？'
    },
    reflectionTitle:'單純敬拜',
    reflection:'天上的敬拜，沒有交換條件。四活物晝夜說聖哉，長老把自己的冠冕放在寶座前——連他們得的獎賞，都拿來還給神。他們敬拜，只因為祂配得，不因為祂剛解決了什麼。\n\n如果現在請你，不提任何需要，不求任何答案，只單純對神說一句話，你會說什麼？把那句話，慢慢地，說給祂聽。',
    baseItem:{emoji:'🎶', name:'聖哉的頌歌', desc:'「四活物各有六個翅膀，遍體內外都滿了眼睛。他們晝夜不住地說：聖哉！聖哉！聖哉！主神是昔在、今在、以後永在的全能者。」', slot:'hat'},
    bonusItem:{emoji:'🌌', name:'天上的寶座', desc:'「我立刻被聖靈感動，見有一個寶座安置在天上，又有一位坐在寶座上。」', slot:'bg'}
  },
  {
    chapter:'REV5', sceneEmoji:'📜', readTime:4,
    guide:{
      intro:'天上出現一卷用七印封著的書，卻沒有一個人配打開，約翰難過到大哭。就在這時，長老說：不要哭。因為有一位已經得勝了——不是靠力量，是靠捨命。那位被稱為獅子的，走近時，竟是一隻像被殺過的羔羊。',
      outline:[
        {nodes:'1-4節', text:'坐寶座的右手中有一卷用七印封嚴的書，天上地上沒有一人配展開，約翰因此大哭。'},
        {nodes:'5-7節', text:'長老中有一位對約翰說，不要哭，猶大支派的獅子已經得勝；約翰一看，那位卻是像被殺過的羔羊，走上前接過了書卷。 ✦'},
        {nodes:'8-10節', text:'四活物和長老俯伏在羔羊面前唱新歌，說祢配拿書卷，因為祢曾被殺，用自己的血從各族各方買了人來歸給神。'},
        {nodes:'11-14節', text:'千千萬萬的天使和天地間一切被造之物同聲頌讚，說願頌讚尊貴榮耀權勢都歸給坐寶座的和羔羊。'}
      ],
      focus:'今天聚焦在約翰的那場大哭——當你心裡也有一件看起來沒有出路的事，也許答案不是一個方法，是一位已經得勝的羔羊。'
    },
    verse:'「長老中有一位對我說：「不要哭！看哪，猶大支派中的獅子，大衛的根，他已得勝，能以展開那書卷，揭開那七印。」」',
    verseRef:'—— 啟示錄 5:5',
    scene:'約翰哭了，哭得很傷心，因為那卷關乎一切結局的書，沒有人配打開，好像所有的盼望都卡住了。就在他哭的時候，有人對他說：不要哭。得勝的那一位已經來了——祂不是用武力贏的，祂是那隻曾經被殺，又活過來的羔羊。',
    q:'你心裡現在有沒有一件，看起來沒有出路的事？',
    choices:[
      {k:'A', text:'有，而且我已經想不到任何辦法了，只能擺著。'},
      {k:'B', text:'有一件，我還在硬撐，但其實不知道能撐多久。'},
      {k:'C', text:'暫時沒有卡住的事，但我知道那種無力的感覺是什麼。'},
      {k:'D', text:'有，但我不太敢去看它，一想到就覺得很沉。'}
    ],
    responses:{
      A:'想不到辦法只能擺著，那種感覺真的很累。但約翰大哭的時候，答案不是突然冒出一個方法，而是有一位已經得勝的走了過來。你不一定要現在就解決它，今天可以只做一件事：把那件擺著的事，交到那位羔羊手上，說一句祢來吧。',
      B:'還在硬撐，其實很勇敢，只是你也需要有人接手。羔羊得勝，不是叫你更用力，是要你知道結局已經有人扛住了。這禮拜當你又快撐不住時，試著鬆一點點手，對祂說：這件事，我撐不動了，換祢。',
      C:'你現在沒被卡住，是好事，但你記得那種無力，代表你也懂別人的難。也許今天的羔羊，不只是為你，也為你心裡想到的那個正在撐的人。要不要為他，也向羔羊說一句話？',
      D:'一想到就很沉，不敢看，這很誠實，有些事光是正視它就需要勇氣。你不用今天就處理它，但也許可以先讓羔羊陪你看一眼——祂曾走過死亡又活過來，祂不怕你心裡最沉的那個角落。你願意讓祂靠近它嗎？'
    },
    reflectionTitle:'不要哭',
    reflection:'約翰的哭，是因為看不到出路——那卷書沒有人能開。但天上的回應不是責備他哭，而是溫柔地說：不要哭，因為已經有一位得勝了。而那位得勝者的樣子，不是威風的獅子，是一隻像被殺過的羔羊。祂得勝的方式，是先捨了自己。\n\n你心裡那件沒有出路的事，如果此刻有一位曾經走過死亡的羔羊，坐在你旁邊對你說不要哭，你會想把哪一件事，第一個告訴祂？',
    baseItem:{emoji:'👑', name:'歸給羔羊的頌讚', desc:'「我又聽見在天上、地上、地底下、滄海裡，和天地間一切所有被造之物，都說：但願頌讚、尊貴、榮耀、權勢都歸給坐寶座的和羔羊，直到永永遠遠！」', slot:'bg'},
    bonusItem:{emoji:'🐑', name:'配得的羔羊', desc:'「大聲說：曾被殺的羔羊是配得權柄、豐富、智慧、能力、尊貴、榮耀、頌讚的。」', slot:'body'}
  },
  {
    chapter:'REV6', sceneEmoji:'🐎', readTime:4,
    guide:{
      intro:'上一刻還在為羔羊配得而歡呼，這一章羔羊就開始揭開七印，世界搖動起來——四匹馬出來，帶著刀劍和饑荒，還有殉道者在祭壇下的呼求。這是沉重的一章。但在所有動盪的中間，有一段很特別：受苦的人可以直接向神發問，而神給的回應，是白衣和安息。',
      outline:[
        {nodes:'1-8節', text:'羔羊揭開前四印，四匹馬相繼出來，帶著征戰，刀劍，饑荒和死亡，臨到地上。'},
        {nodes:'9-11節', text:'第五印揭開，祭壇底下有為神的道被殺之人的靈魂大聲呼求，要等到幾時呢；神的回應是賜給他們各人白衣，叫他們安息片時。 ✦'},
        {nodes:'12-14節', text:'第六印揭開，地大震動，日頭變黑，滿月變紅像血，天上的星辰墜落於地；天也挪移如同書卷被捲起，山嶺海島都離開了本位。'},
        {nodes:'15-17節', text:'地上的人都躲藏起來，躲避坐寶座者的面目和羔羊的忿怒，說誰能站得住呢。'}
      ],
      focus:'「誰能站得住呢」那句話，是地上躲避的人說的，不是主對你的提問。今天聚焦在祭壇下的呼求——原來在神面前，你是可以問還要多久的。'
    },
    verse:'「於是有白衣賜給他們各人；又有話對他們說，還要安息片時，等著一同作僕人的和他們的弟兄也像他們被殺，滿足了數目。」',
    verseRef:'—— 啟示錄 6:11',
    scene:'上一刻，天上還在為羔羊大聲歡呼；下一刻，羔羊揭開封印，世界開始搖動。在這片動盪裡，鏡頭停在一個安靜卻沉重的地方：祭壇底下，那些為信仰被殺的人，正在向神喊，還要多久？他們沒有被責備。神給了他們白衣，要他們再安息一會兒。',
    q:'你有沒有一件事，一直在心裡問神還要多久？',
    choices:[
      {k:'A', text:'有，我等一個答案等好久了，久到快沒力氣問了。'},
      {k:'B', text:'有，但我一直不敢問出口，怕這樣顯得我不夠信。'},
      {k:'C', text:'有等待的事，但我還撐得住，只是偶爾會累。'},
      {k:'D', text:'我不太確定我在等什麼，只知道心裡一直有種懸著的感覺。'}
    ],
    responses:{
      A:'等到快沒力氣，這種累是真的。但你看祭壇下那些人，他們也在喊還要多久，而神沒有嫌他們吵——祂給的不是催他們閉嘴，是一件白衣和一句再安息一會兒。今天你也可以把那句問了很久的還要多久，原原本本地對祂再說一次，不用修飾。',
      B:'不敢問，怕顯得不夠信，但這章告訴你正好相反：向神喊還要多久的，正是那些至死忠心的人。問，不是不信，是還在等祂。這禮拜找一個安靜的時刻，把那句你一直吞著的問句，小聲說給祂聽。',
      C:'你還撐得住，這很好，但偶爾的累也是真的，不用假裝沒有。神記得每一個在等的人，連他們的疲倦都算數。今天累的時候，可以對祂說一句：我還在等，但我有點累了，祢知道就好。',
      D:'心裡懸著卻說不清在等什麼，這種感覺其實很多人有。你不用先弄清楚，才能來到神面前。今天就把那個懸著的感覺，整團交給祂，說一句：我不知道我在等什麼，但祢知道，請祢看著。'
    },
    reflectionTitle:'還要多久',
    reflection:'祭壇底下的靈魂，向神喊的是一句很直接的話：還要多久？那不是抱怨，是信任——只有還相信神會回應的人，才會繼續問。而神的回應很溫柔，祂沒有解釋為什麼要那麼久，祂給了他們白衣，請他們再安息片時。\n\n你心裡有沒有一句問了很久的還要多久？如果神此刻遞給你一件白衣，對你說再安息一會兒，你會想把哪一份等待，先交給祂看顧？',
    baseItem:{emoji:'🎟️', name:'可以發問的憑據', desc:'「大聲喊著說：「聖潔真實的主啊，你不審判住在地上的人，給我們伸流血的冤，要等到幾時呢？」」', slot:'hand'},
    bonusItem:{emoji:'🛐', name:'祭壇下的靈魂', desc:'「揭開第五印的時候，我看見在祭壇底下，有為神的道、並為作見證被殺之人的靈魂，」', slot:'bg'}
  },
  {
    chapter:'REV7', sceneEmoji:'🌴', readTime:4,
    guide:{
      intro:'六印的動盪之後，鏡頭轉向一群人。先是以色列各支派受印的數目，然後是一大群沒有人數得過來的人，從各國各族來，穿著白衣，手拿棕樹枝，站在寶座前。他們是從大患難中出來的，而神要親手擦去他們一切的眼淚。',
      outline:[
        {nodes:'1-8節', text:'四位天使先按住地上的風，等神的僕人額上受了印；以色列各支派中受印的數目是十四萬四千。'},
        {nodes:'9-12節', text:'此後約翰看見一大群沒有人能數過來的人，從各國各族各民各方來，身穿白衣手拿棕樹枝，站在寶座和羔羊面前大聲頌讚。'},
        {nodes:'13-14節', text:'長老說，這些穿白衣的人是從大患難中出來的，曾用羔羊的血把衣裳洗白淨了。'},
        {nodes:'15-17節', text:'他們不再飢也不再渴，寶座中的羔羊必牧養他們，領他們到生命水的泉源，神也必擦去他們一切的眼淚。 ✦'}
      ],
      focus:'今天聚焦在那個最溫柔的畫面——神親手擦去眼淚。你正在經過的那件難事，終點也許就是這個樣子。'
    },
    verse:'「因為寶座中的羔羊必牧養他們，領他們到生命水的泉源；神也必擦去他們一切的眼淚。」',
    verseRef:'—— 啟示錄 7:17',
    scene:'這群站在寶座前的人，不是沒有受過苦——他們正是從大患難中走出來的。他們哭過，累過，撐過。而現在，神做的最後一件事，不是頒獎，是俯下身，親手擦去他們臉上每一滴眼淚。所有的等待，都在這一刻被看見。',
    q:'你現在正在經過的那件難事，你希望它的終點，是什麼樣子？',
    choices:[
      {k:'A', text:'我希望有一天回頭看，會發現這一切都值得。'},
      {k:'B', text:'我只希望它快點結束，我真的累了。'},
      {k:'C', text:'我還看不到終點，但我想相信它會有結束的一天。'},
      {k:'D', text:'老實說我不敢想終點，怕想了又落空。'}
    ],
    responses:{
      A:'你盼望有一天回頭看會覺得值得，這份盼望很有力量。那群從大患難出來的人，就是走到了那一天——而迎接他們的，是神親手擦淚。今天當那件難事又壓下來時，記得對自己說一句：這不是結局，神會擦去這一切的眼淚。',
      B:'只想快點結束，因為真的累了，這種誠實不需要修飾。神沒有要你先變得堅強才配得安息。祂應許的是不再飢不再渴，是親手擦淚。今天你可以只做一件事：把那句我累了，原原本本地告訴祂，讓祂替你記得。',
      C:'看不到終點卻仍想相信會有結束，這種盼望特別珍貴，因為它是在黑暗裡點的。你不用假裝有把握，光是願意相信，就已經是走向那道生命水的泉源了。今晚可以對祂說：我看不到，但我把終點交給祢。',
      D:'不敢想終點，怕落空，這種小心翼翼是被失望磨出來的，很讓人心疼。你不用勉強自己去盼望。但也許可以先讓神替你保管那個終點——祂應許親手擦淚的那一位，不會讓你的盼望落空。你願意先把它寄放在祂那裡嗎？'
    },
    reflectionTitle:'擦去眼淚',
    reflection:'站在寶座前的那一大群人，全都是從大患難中走出來的。他們不是沒哭過的人，是哭過以後被神擦乾的人。聖經沒有說他們的苦不算什麼，而是說神會親手，一滴一滴，把那些眼淚擦去。\n\n你這陣子流過的眼淚，有沒有哪一滴，是你希望神看見的？如果有一天祂真的伸手，輕輕替你擦去，你最想先被擦乾的，是哪一份難過？',
    baseItem:{emoji:'🏞️', name:'不再飢渴之地', desc:'「他們不再飢，不再渴；日頭和炎熱也必不傷害他們。」', slot:'bg'},
    bonusItem:{emoji:'🏛️', name:'寶座前的事奉', desc:'「所以，他們在神寶座前，晝夜在他殿中事奉他。坐寶座的要用帳幕覆庇他們。」', slot:'hand'}
  },
  {
    chapter:'REV8', sceneEmoji:'🪔', readTime:4,
    guide:{
      intro:'第七印揭開的那一刻，天上沒有雷聲，反而寂靜了約有二刻。接著約翰看見眾聖徒的祈禱和香一同升到神面前，然後前四位天使吹號，地與海與江河與日月各受了災。',
      outline:[
        {nodes:'1-2節', text:'羔羊揭開第七印，天上寂靜約有二刻；七位天使領了七枝號。'},
        {nodes:'3-5節', text:'天使拿著金香爐，眾聖徒的祈禱和香一同升到神面前；香爐的火倒在地上，號聲預備響起。 ✦'},
        {nodes:'6-9節', text:'前兩號吹響，地的三分之一被燒了，海的三分之一變成血。'},
        {nodes:'10-13節', text:'第三和第四號擊打眾水與日月；空中飛著的鷹大聲宣告，還有三位天使要吹號，地上的民有禍了。'}
      ],
      focus:'今天聚焦在3到5節——你以為沒被聽見的禱告，正和香一同放在神面前。'
    },
    verse:'「那香的煙和眾聖徒的祈禱從天使的手中一同升到神面前。」',
    verseRef:'—— 啟示錄 8:4',
    scene:'你有沒有禱告過很久卻好像沒有回應的事？在天上一片寂靜的時刻，約翰看見的第一個畫面不是災難，是一位天使拿著金香爐，把眾聖徒的祈禱一同獻在寶座前的金壇上。原來那些你以為散掉的禱告，一句都沒有不見。',
    q:'想到一件你禱告了很久卻還沒有答案的事，你現在的心情比較接近哪一種？',
    choices:[
      {k:'A', text:'我還在禱告，雖然不知道神什麼時候回應'},
      {k:'B', text:'我其實已經停了，覺得說了也沒有用'},
      {k:'C', text:'我不敢再期待，怕又失望一次'},
      {k:'D', text:'老實說我不確定神有沒有在聽'}
    ],
    responses:{
      A:'繼續禱告不是因為你特別堅強，是因為你還願意把那件事放在神面前。這章給你看的畫面是——它們都在金壇上，一句也沒有掉在地上。今天禱告時可以加一句：「祢都收著，我就繼續說。」',
      B:'停了不代表你不信，可能只是累了。但這章說，你從前說過的那些，此刻就在寶座前的金壇上，沒有過期。如果今天願意，只要說一句就好：「神啊，那件事我還是想提。」',
      C:'怕失望是誠實的，因為你真的痛過。可是注意這個順序——香和祈禱先升上去，號才吹響。神不是沒聽見才不動，祂是聽見了，收好了，在祂的時間動。今晚可以只說：「我不敢期待，但我把它留在祢那裡。」',
      D:'這個懷疑很多人有，只是不敢說出來。約翰看見的正好回答這件事：祈禱沒有消失，是被天使捧著獻上去的。你不用先解決懷疑才能禱告，可以帶著懷疑說：「如果祢真的在聽，這句也請祢收下。」'
    },
    reflectionTitle:'沒有不見',
    reflection:'啟示錄八章在七印的末尾安排了一段寂靜，天上停了約有二刻。接著出現的不是號聲，是香爐——眾聖徒的祈禱和香一同升到神面前，然後地上的事才開始動。這個順序是刻意的：在一切震動之前，神先讓人看見，禱告都在祂面前。\n\n你心裡那件禱告了很久的事，還在嗎？今天不用逼自己多有信心，只要把它再放上去一次。也可以寫下：如果那些禱告真的都被收著，你想對神說什麼？',
    baseItem:{emoji:'⚱️', name:'金香爐', desc:'「另有一位天使，拿著金香爐來，站在祭壇旁邊。有許多香賜給他，要和眾聖徒的祈禱一同獻在寶座前的金壇上。」', slot:'hand'},
    bonusItem:{emoji:'🕰️', name:'二刻的寂靜', desc:'「羔羊揭開第七印的時候，天上寂靜約有二刻。」', slot:'bg'}
  },
  {
    chapter:'REV9', sceneEmoji:'🌑', readTime:5,
    guide:{
      intro:'第五和第六位天使吹號，蝗蟲從無底坑的煙裡出來，馬軍從幼發拉底大河被釋放，是整卷書最沉重的段落之一。但其中有一條界線——傷害越不過神的印記；也有一句宣告——第一樣災禍過去了。',
      outline:[
        {nodes:'1-6節', text:'第五號吹響，無底坑開了，蝗蟲出來傷害額上沒有神印記的人；那些日子人求死也不得死。'},
        {nodes:'7-12節', text:'蝗蟲的形狀像預備出戰的馬，牠們的王是無底坑的使者；接著經文宣告——第一樣災禍過去了。 ✦'},
        {nodes:'13-19節', text:'第六號吹響，四個使者被釋放，馬軍殺了人的三分之一。'},
        {nodes:'20-21節', text:'其餘未曾被殺的人仍舊不悔改自己手所做的，還是去拜偶像。'}
      ],
      focus:'今天聚焦在12節那句短短的話——第一樣災禍過去了。再難的一段，都有過去的一天。'
    },
    verse:'「第一樣災禍過去了，還有兩樣災禍要來。」',
    verseRef:'—— 啟示錄 9:12',
    scene:'這一章很難讀——煙從無底坑上來，蝗蟲和馬軍接連出場。但約翰在中間寫下一句幾乎會被略過的話：第一樣災禍過去了。還在災難的序列裡，就先宣告了一個結束。你正在熬的那件事，也是這樣——你還在裡面，但它有盡頭。',
    q:'你現在有沒有一件正在熬著，看不到盡頭的事？你通常怎麼撐？',
    choices:[
      {k:'A', text:'咬著牙撐，告訴自己再撐一下就好'},
      {k:'B', text:'我會找人說，說出來至少好一點'},
      {k:'C', text:'我已經麻木了，不太去想有沒有盡頭'},
      {k:'D', text:'老實說我快撐不住了'}
    ],
    responses:{
      A:'你很能撐，這是你的強項，也是你的重擔。這章讓你看見的是——「過去了」不是你撐出來的，是神宣告的。你可以繼續撐，但今天試著加一句：「神啊，這件事的盡頭在祢手裡，不在我的牙關裡。」',
      B:'願意說出來是健康的。這章還想多給你一個對象——那位宣告第一樣災禍過去了的神。下次跟人說完，也跟祂說一次：「祢說過會過去，我把這句話當真。」',
      C:'麻木有時是自我保護，不是罪。但麻木的人最需要聽見這句：第一樣災禍過去了。不是要你立刻振作，只是想讓你知道——它不會永遠是現在這樣。今天可以小聲說一句：「原來這件事，是可以過去的。」',
      D:'謝謝你說真話，這句比任何屬靈的話都重要。快撐不住的時候，不需要大信心，只需要一個事實：災禍是會過去的，經文親口這樣說。今晚就把這句放在心上：「第一樣災禍過去了——我的也會。」'
    },
    reflectionTitle:'會過去的',
    reflection:'啟示錄九章是災難最密集的章節之一，蝗蟲與馬軍接連出現。但神在其中留了兩個記號：傷害越不過額上有神印記的人，以及那句安靜的宣告——第一樣災禍過去了。災難在神的手裡有範圍，也有期限。\n\n那件你正在熬的事，如果它真的有盡頭，你希望走出來的那天，自己是什麼樣子？把此刻的心情寫下來，留給那一天的你回頭看。',
    baseItem:{emoji:'🗝️', name:'無底坑的鑰匙', desc:'「第五位天使吹號，我就看見一個星從天落到地上，有無底坑的鑰匙賜給它。」', slot:'hat'},
    bonusItem:{emoji:'📏', name:'越不過的界線', desc:'「並且吩咐牠們說，不可傷害地上的草和各樣青物，並一切樹木，惟獨要傷害額上沒有神印記的人。」', slot:'hand'}
  },
  {
    chapter:'REV10', sceneEmoji:'🍯', readTime:4,
    guide:{
      intro:'在號與號之間，約翰看見一位大力的天使，手裡拿著展開的小書卷。約翰被吩咐把書卷吃下去——口中甜如蜜，肚子卻發苦。這是連續災難章之間難得的緩衝，講的是領受神話語的滋味。',
      outline:[
        {nodes:'1-4節', text:'一位大力的天使從天降下，手裡拿著展開的小書卷；七雷發聲，約翰卻被吩咐封住不可寫。'},
        {nodes:'5-7節', text:'天使指著永活者起誓——不再有時日了，神的奧祕就要成全。'},
        {nodes:'8-10節', text:'約翰照吩咐把小書卷吃下去，在口中甜如蜜，吃了以後肚子覺得發苦。 ✦'},
        {nodes:'11節', text:'約翰領受新的差遣——你必指著多民多國多方多王再說預言。'}
      ],
      focus:'今天聚焦在8到10節——神的話吃下去，有甜也有苦，兩種都是真的。'
    },
    verse:'「我就走到天使那裡，對他說：「請你把小書卷給我。」他對我說：「你拿著吃盡了，便叫你肚子發苦，然而在你口中要甜如蜜。」」',
    verseRef:'—— 啟示錄 10:9',
    scene:'每天讀經的你，可能懂這種感覺：有些日子讀到一句話，甜得像蜜，剛好接住你；有些日子讀完，心裡反而沉沉的，像吃了什麼消化不了的東西。約翰吃小書卷的經驗跟你的一樣——先甜，後苦，都是領受。',
    q:'最近這段時間讀經或靈修，你比較常嘗到哪種滋味？',
    choices:[
      {k:'A', text:'甜的多——常常覺得被接住'},
      {k:'B', text:'苦的多——越讀心裡越沉'},
      {k:'C', text:'有時甜有時苦，說不準'},
      {k:'D', text:'老實說常常沒什麼感覺'}
    ],
    responses:{
      A:'為這段甜的日子感恩，也把它存起來——不是每一段路都這麼甜，存糧是給後面用的。今天可以跟神說：「謝謝祢這陣子餵我的，我記住了。」',
      B:'讀了心裡發沉，不代表你讀錯了。約翰吃的是神親手給的書卷，照樣肚子發苦——有些真話本來就重。苦的時候不用勉強自己喜樂，可以照實說：「主啊，這段好重，陪我消化。」',
      C:'說不準才是常態，信仰不是每天同一個味道。這章把甜和苦放在同一卷書裡，就是要說：兩種都算數。今天讀到什麼滋味，就照那個滋味禱告，不用修飾。',
      D:'沒感覺的日子，很多人不敢承認，你說了，很好。沒滋味不等於沒領受——飯每天吃，也不是每餐都有味道，但人就是這樣被養活的。今天可以只求一件事：「神啊，讓我再嘗一次祢話語的味道。」'
    },
    reflectionTitle:'甜與苦',
    reflection:'約翰奉命把小書卷吃下去，在口中甜如蜜，吃了以後肚子覺得發苦。神的話語從來不是只有一種滋味——安慰的時候甜，對付的時候苦，但都是同一卷書，同一位神。\n\n回想最近一次讀經特別有感覺的時刻，那是甜還是苦？它想帶你去哪裡？寫下來，下次讀到同一段的時候回來對照。',
    baseItem:{emoji:'⌛', name:'不再耽延的起誓', desc:'「指著那創造天和天上之物，地和地上之物，海和海中之物，直活到永永遠遠的，起誓說：「不再有時日了。」」', slot:'bg'},
    bonusItem:{emoji:'🗺️', name:'再說預言的差遣', desc:'「天使對我說：「你必指著多民、多國、多方、多王再說預言。」」', slot:'hand'}
  },
  {
    chapter:'REV11', sceneEmoji:'🕯️', readTime:5,
    guide:{
      intro:'兩個見證人忠心作見證，卻被殺害，屍首倒在大城的街上被人觀看。但三天半後，神的生氣進入他們裡面。第七號吹響時，天上宣告：世上的國成了我主和主基督的國。',
      outline:[
        {nodes:'1-6節', text:'約翰奉命量神的殿；兩個見證人穿著毛衣作見證，有能力在傳道的日子叫天閉塞不下雨。'},
        {nodes:'7-10節', text:'見證完了，從無底坑上來的獸把他們殺了；住在地上的人為此歡喜快樂，屍首被觀看三天半。'},
        {nodes:'11-14節', text:'過了三天半，生氣從神那裡進入他們裡面，他們就站起來，駕著雲上了天。'},
        {nodes:'15-19節', text:'第七位天使吹號，天上有大聲音說——世上的國成了我主和主基督的國，祂要作王直到永永遠遠。 ✦'}
      ],
      focus:'今天聚焦在15節的宣告——做對的事暫時看不到結果，但結局不是停在街上，是停在寶座。'
    },
    verse:'「第七位天使吹號，天上就有大聲音說：世上的國成了我主和主基督的國；他要作王，直到永永遠遠。」',
    verseRef:'—— 啟示錄 11:15',
    scene:'見證人做了對的事，結果卻是被殺，連屍首都被圍觀。如果故事停在這裡，忠心就像一個笑話。但故事沒有停在這裡——三天半後他們站了起來，第七號吹響，天上宣告祂要作王直到永永遠遠。你做對的事，結局也還沒有寫完。',
    q:'你有沒有做了對的事，卻沒有好結果的經驗？現在回想起來，你的感覺是？',
    choices:[
      {k:'A', text:'還是覺得不值得，早知道就不做了'},
      {k:'B', text:'不後悔，但心裡確實有委屈'},
      {k:'C', text:'我相信總有一天會被看見，只是不知道哪一天'},
      {k:'D', text:'老實說我開始懷疑，做對的事到底有沒有意義'}
    ],
    responses:{
      A:'「不值得」是誠實的帳——你付的代價是真的。但這章要你看完整個故事再結帳：見證人被殺是第9節，站起來是第11節。帳還沒結完。今天可以跟神說：「這件事我還是覺得虧，請祢記得我付過的。」',
      B:'委屈跟忠心可以同時存在，不衝突。神沒有要你假裝不委屈，祂是把結局寫給你看——祂要作王，直到永永遠遠。委屈的時候可以說：「主啊，這口氣我嚥不太下去，先放在祢那裡。」',
      C:'這個「總有一天」就是本章的信息——三天半，不是永遠。你不知道哪一天，但有一天。等的時候可以固定跟神說一句：「祢的時間到了，記得叫我起來。」',
      D:'懷疑做對的事有沒有意義，通常是因為付出過又受過傷。這一章不輕看你的懷疑——它先讓你看見證人倒在街上，才讓你看他們站起來。今天不用急著恢復信心，只要說：「神啊，如果結局真的在祢手裡，求祢讓我再看見一次。」'
    },
    reflectionTitle:'還沒寫完',
    reflection:'兩個見證人的故事有一個殘忍的中段——被殺，被觀看，被慶祝。但啟示錄十一章不停在中段：生氣從神那裡進入他們裡面，第七號吹響，世上的國成了我主和主基督的國。神讓忠心的人看見，歷史的最後一筆是祂寫的。\n\n那件你做對了卻沒有好結果的事，如果結局真的還沒寫完，你希望神怎麼寫下去？把它寫下來，當作你和祂之間的一個記號。',
    baseItem:{emoji:'🫶', name:'昔在今在的感謝', desc:'「說：昔在、今在的主神－全能者啊，我們感謝你！因你執掌大權作王了。」', slot:'hand'},
    bonusItem:{emoji:'🌬️', name:'從神來的生氣', desc:'「過了這三天半，有生氣從神那裡進入他們裡面，他們就站起來；看見他們的人甚是害怕。」', slot:'bg'}
  },
  {
    chapter:'REV12', sceneEmoji:'🐉', readTime:5,
    guide:{
      intro:'天上出現兩個異象：身披日頭的婦人，和要吞吃她孩子的大紅龍。這個婦人所指為何，歷來有不同的理解；但本章最清楚的一句話是——弟兄勝過牠，是因羔羊的血和自己所見證的道。',
      outline:[
        {nodes:'1-6節', text:'天上現出大異象——身披日頭的婦人在生產的艱難中呼叫，大紅龍等著要吞吃她的孩子；孩子被提到神寶座那裡，婦人逃到神給她預備的地方。'},
        {nodes:'7-9節', text:'天上起了爭戰，大龍被摔在地上——牠就是那古蛇，名叫魔鬼，又叫撒但。'},
        {nodes:'10-12節', text:'天上有大聲音宣告神的救恩；弟兄勝過牠，是因羔羊的血和自己所見證的道。 ✦'},
        {nodes:'13-18節', text:'龍逼迫婦人，地卻幫助婦人；龍去與她其餘的兒女爭戰，站在海邊的沙上。'}
      ],
      focus:'今天聚焦在10到12節——得勝靠的不是你夠強，是羔羊的血，和你自己所見證的道。'
    },
    verse:'「弟兄勝過牠，是因羔羊的血和自己所見證的道。他們雖至於死，也不愛惜性命。」',
    verseRef:'—— 啟示錄 12:11',
    scene:'龍很大，婦人在逃，戰場從天上打到地上。但這一章把得勝的原因寫得出奇地小：不是軍隊，不是奇兵，是羔羊的血，和一群人「自己所見證的道」——他們說得出神在自己身上做過的事。你撐到今天，靠的是什麼？',
    q:'回頭看你走過最難的那一段，你覺得自己是靠什麼撐過來的？',
    choices:[
      {k:'A', text:'靠神——現在回頭看，真的是祂扶著'},
      {k:'B', text:'靠身邊的人，家人朋友把我接住'},
      {k:'C', text:'靠自己硬撐，撐過去就過去了'},
      {k:'D', text:'老實說我也不知道自己是怎麼過來的'}
    ],
    responses:{
      A:'能這樣回答的人，通常是路上真的遇過祂。把那段經歷說出來——那就是這章講的「自己所見證的道」。它不只是你的回憶，是你的武器。找一天，把這段見證講給一個需要的人聽。',
      B:'被人接住是真實的恩典，神常常透過人動工。也許可以再往回看一步：那些剛好出現的人，是誰安排的？今天可以為他們禱告：「謝謝祢派他們來，也求祢在我看不見的地方繼續動工。」',
      C:'你的硬撐是真的，沒有人可以否定你付出的力氣。這章只是想多給你一樣東西——下一段難路，可以不用只剩自己。試著說一次：「神啊，下次我撐的時候，祢也在場好嗎？」',
      D:'「不知道怎麼過來的」——這句話本身可能就是答案的一半：有一雙你沒看見的手。不用急著給那段日子下結論，可以先說：「如果那時候是祢，謝謝祢；如果祢還在，請讓我認得祢。」'
    },
    reflectionTitle:'靠什麼得勝',
    reflection:'啟示錄十二章的戰場橫跨天地，但得勝的關鍵卻不在武力。天上的大聲音宣告：弟兄勝過牠，是因羔羊的血和自己所見證的道。羔羊的血是神做成的那一半，所見證的道是你開口說出的那一半——兩樣加起來，勝過那條龍。\n\n神在你身上做過的事，你上一次說出口是什麼時候？寫下一件你願意見證的事，哪怕很小。寫下來的這一刻，它就開始作工了。',
    baseItem:{emoji:'⛺', name:'預備好的地方', desc:'「婦人就逃到曠野，在那裡有神給她預備的地方，使她被養活一千二百六十天。」', slot:'bg'},
    bonusItem:{emoji:'⛰️', name:'相助的地土', desc:'「地卻幫助婦人，開口吞了從龍口吐出來的水。」', slot:'hand'}
  },
  {
    chapter:'REV13', sceneEmoji:'🛡️', readTime:5,
    guide:{
      intro:'兩隻獸相繼上來，一隻從海中，一隻從地中，權柄大到全地的人都跟從牠。在最黑的段落裡，經文為聖徒留了兩個記號——名字記在被殺之羔羊的生命冊上，以及那句：聖徒的忍耐和信心就是在此。',
      outline:[
        {nodes:'1-4節', text:'一個獸從海中上來，龍將自己的能力和大權柄都給了牠；全地的人都希奇跟從那獸。'},
        {nodes:'5-8節', text:'獸得了說誇大褻瀆話的口，任意而行四十二個月，又與聖徒爭戰；凡住在地上名字沒有記在被殺之羔羊生命冊上的人，都要拜牠。'},
        {nodes:'9-10節', text:'凡有耳的就應當聽——擄掠人的必被擄掠，用刀殺人的必被刀殺；聖徒的忍耐和信心就是在此。 ✦'},
        {nodes:'11-18節', text:'另一個獸從地中上來，叫人拜頭一個獸的像，又叫眾人受印記，沒有印記的不得做買賣；末了說到獸的數目是六百六十六——這是給當時受逼迫信徒的暗語，歷代解釋不一，不是本章的重點。'}
      ],
      focus:'今天聚焦在9到10節——在整個環境都不友善的時候，神要你握住的不是勝過誰，是忍耐和信心。'
    },
    verse:'「擄掠人的，必被擄掠；用刀殺人的，必被刀殺。聖徒的忍耐和信心就是在此。」',
    verseRef:'—— 啟示錄 13:10',
    scene:'獸的權柄大到可以管控買賣，不從的人連生活都困難。這種「整個環境都跟你的信仰過不去」的處境，今天的你可能也嘗過一點——在某些場合，表明自己是基督徒需要勇氣。這章給那樣的時刻留了一句話：聖徒的忍耐和信心就是在此。',
    q:'有沒有什麼場合，讓你覺得表明信仰很不容易？那種時候你通常怎麼做？',
    choices:[
      {k:'A', text:'我會說出來，雖然有時要付一點代價'},
      {k:'B', text:'我不主動說，但被問到不會否認'},
      {k:'C', text:'我通常選擇沉默，怕氣氛變僵或被貼標籤'},
      {k:'D', text:'老實說我曾經裝作不是，事後一直有點過不去'}
    ],
    responses:{
      A:'願意付代價的表明，就是這章說的忍耐和信心的樣子。也留意——本章的得勝不是打贏獸，是持守得住。累的時候不用一直衝，可以跟神說：「我今天守住了，剩下的交給祢。」',
      B:'不主動但不否認，這也是一種持守，不必跟別人比大聲。神看的是你被問到的那一刻沒有鬆手。可以為下一次被問到禱告：「到時候，給我剛剛好的勇氣。」',
      C:'怕氣氛僵是真實的人際壓力，不用把自己說成膽小鬼。本章的忍耐是長期戰——今天沉默了，不等於出局。可以先從小處練：下次吃飯前的謝飯禱告，不刻意遮掩。就從這種小小的表明開始。',
      D:'謝謝你連這個都說了。彼得也否認過主，而主後來親自去找他。過不去的那件事，今天可以拿出來跟主說：「那次我沒站住，請祢赦免，也請祢下次扶我一把。」祂修復人的方式，從來不是翻舊帳。'
    },
    reflectionTitle:'就是在此',
    reflection:'啟示錄十三章描寫了信仰環境最壞的樣子：權柄被獸拿走，說真話的空間被壓縮，連買賣都被印記綁住。但經文在正中間放了一句話：聖徒的忍耐和信心就是在此。神給祂子民的路，不是變得更強去贏，而是在壓力裡持守得住。\n\n你的生活裡，哪一個場合最需要這種「守住」的力量？為那個場合禱告，也寫下一個你做得到的最小的表明。',
    baseItem:{emoji:'📔', name:'羔羊的生命冊', desc:'「凡住在地上、名字從創世以來沒有記在被殺之羔羊生命冊上的人，都要拜牠。」', slot:'hand'},
    bonusItem:{emoji:'👂', name:'應當聽的耳', desc:'「凡有耳的，就應當聽！」', slot:'hat'}
  },
  {
    chapter:'REV14', sceneEmoji:'🌾', readTime:5,
    guide:{
      intro:'場景從獸轉回羔羊：與羔羊同站在錫安山上的人在寶座前唱新歌，三位天使飛在空中傳信息，然後是地上的收割。本章正中央有一句給疲累之人和思念之人的話——在主裡面而死的人有福了。',
      outline:[
        {nodes:'1-5節', text:'羔羊站在錫安山，同著祂的有額上寫著父名的十四萬四千人，他們在寶座前唱新歌。'},
        {nodes:'6-12節', text:'三位天使相繼傳話——永遠的福音要傳給地上的人，巴比倫傾倒了，拜獸受印記的人要受痛苦；聖徒的忍耐就在此。'},
        {nodes:'13節', text:'從天上有聲音說，在主裡面而死的人有福了；他們息了自己的勞苦，做工的果效也隨著他們。 ✦'},
        {nodes:'14-20節', text:'地上的莊稼熟了，人子和天使動手收割，葡萄被丟進神忿怒的酒醡。'}
      ],
      focus:'今天聚焦在13節——息了勞苦，做工的果效也隨著他們。你的付出和你想念的人，神都記著。'
    },
    verse:'「我聽見從天上有聲音說：「你要寫下：從今以後，在主裡面而死的人有福了！」聖靈說：「是的，他們息了自己的勞苦，做工的果效也隨著他們。」」',
    verseRef:'—— 啟示錄 14:13',
    scene:'「在主裡面而死的人有福了。」如果你曾送別過在主裡的親人，或者曾覺得自己做的事沒有人看見——這節經文是為你寫的。勞苦會息，果效會跟上，沒有一樣白費。',
    q:'讀到「息了自己的勞苦，做工的果效也隨著他們」，你第一個想到的是什麼？',
    choices:[
      {k:'A', text:'想到一位已經安息的人，心裡酸酸的'},
      {k:'B', text:'想到自己——常覺得做的事沒人看見'},
      {k:'C', text:'想到「息了」兩個字，我真的好想休息'},
      {k:'D', text:'老實說我對死後的事有點怕，不太敢想'}
    ],
    responses:{
      A:'那份酸是愛還在的證據，不用急著把它收起來。這節經文沒有說不要難過，它說的是——在主裡面的人有福了，做過的工神都收著。想念的時候可以這樣禱告：「神啊，我把我的想念放在祢那裡，也謝謝祢記得他做過的每一件事。」',
      B:'「沒人看見」大概是付出裡最累的部分。但這節經文的邏輯是——果效不靠人看見才成立，它「隨著」做工的人，神親自記帳。今天做完該做的事，跟神說一句：「這件事祢看見了，這樣就夠。」',
      C:'想休息不是不屬靈，是身體在說真話。「息了自己的勞苦」是神給的應許，而安息的原則是每週就能先領一點。這週找一段時間，什麼都不做，跟神說：「這段安靜，是祢給的。」',
      D:'怕是誠實的，很多信了很久的人也不敢想。這節經文不是要你想通死亡，它只給一個方向：「在主裡面」——不管那一天什麼時候來，重點是在誰裡面。今天可以只禱告這句：「主啊，讓我活著在祢裡面，那一天也在祢裡面。」'
    },
    reflectionTitle:'沒有白費',
    reflection:'啟示錄十四章在收割的異象之前，先安插了一句從天上來的話：在主裡面而死的人有福了。聖靈接著說，他們息了自己的勞苦，做工的果效也隨著他們。在神的帳本裡，勞苦有終點，果效不失蹤——無論是已經安息的人，還是仍在勞苦的你。\n\n你有想念的人嗎？或者有一件你默默做了很久的事？把名字或那件事寫下來，跟神說：這筆帳，我相信祢記得。',
    baseItem:{emoji:'⚓', name:'守道的忍耐', desc:'「聖徒的忍耐就在此；他們是守神誡命和耶穌真道的。」', slot:'body'},
    bonusItem:{emoji:'🎵', name:'寶座前的新歌', desc:'「他們在寶座前，並在四活物和眾長老前唱歌，彷彿是新歌；除了從地上買來的那十四萬四千人以外，沒有人能學這歌。」', slot:'hand'}
  },
  {
    chapter:'REV15', sceneEmoji:'🌅', readTime:3,
    guide:{
      intro:'七碗倒下之前，約翰先看見一幕：那些勝了獸的人站在玻璃海上，拿著神的琴，在災難還沒有結束的時候就開口唱歌。這是連續九天裡最開闊的一章。',
      outline:[
        {nodes:'1-2節', text:'七位天使掌管末了的七災；那些勝了獸的人都站在玻璃海上，拿著神的琴。'},
        {nodes:'3-4節', text:'他們唱神僕人摩西的歌和羔羊的歌，稱頌全能者的作為大哉奇哉，萬民都要來敬拜。 ✦'},
        {nodes:'5-6節', text:'天上那存法櫃的殿開了，掌管七災的七位天使從殿中出來，穿著潔白光明的細麻衣。'},
        {nodes:'7-8節', text:'七個金碗交給七位天使，殿中因神的榮耀充滿了煙，直等到七災完畢。'}
      ],
      focus:'今天聚焦在3到4節——他們是在七災之前唱的。有些歌，不必等事情過去才唱。'
    },
    verse:'「唱神僕人摩西的歌和羔羊的歌，說：主神－全能者啊，你的作為大哉！奇哉！萬世之王啊，你的道途義哉！誠哉！」',
    verseRef:'—— 啟示錄 15:3',
    scene:'注意這一幕的時間點：七碗還沒有倒，災難還沒有結束，但得勝的人已經站在玻璃海上唱歌了。他們唱的不是「都過去了真好」，是「祢的作為大哉奇哉」——在還沒結束的時候，先數算神是誰。',
    q:'事情還沒好轉的時候，你有辦法先找到一件可以感謝的事嗎？',
    choices:[
      {k:'A', text:'可以——我練過，再難都找得到一兩件'},
      {k:'B', text:'很難，事情沒解決我就是感謝不出來'},
      {k:'C', text:'我會感謝，但心裡覺得有點假假的'},
      {k:'D', text:'老實說我現在就卡在一件還沒好轉的事裡'}
    ],
    responses:{
      A:'這是操練出來的肌肉，恭喜你有。玻璃海上的歌再往前一步——他們感謝的不是事情，是神自己：祢的作為，祢的道途。今天試著感謝一輪，只講神是誰，一件事都不提。',
      B:'感謝不出來的時候，勉強擠出來的確沒有意思。可以換個入口：不感謝事情，只描述神——祂是全能者，祂的道途義哉誠哉。描述不需要心情好。今天就唸一次15章3節，當作借來的歌詞。',
      C:'假假的感覺，代表你對神誠實，這比流利的感恩更值錢。玻璃海上的人唱的本來就是借來的歌——摩西的歌，是別人先寫的詞。你也可以先借：找一首詩歌跟著唱，唱到有一句變成你自己的。',
      D:'那你就是這一章寫給的人。不用急著唱，可以先站著——他們也是「站在」玻璃海上。今天只做一件事：把你卡住的事講給神聽，講完加一句：「祢是全能者，這件事祢管得動。」'
    },
    reflectionTitle:'先唱的歌',
    reflection:'啟示錄十五章的合唱安排在一個特別的時間點：七災將要倒下，一切還沒有結束。但勝了獸的人已經拿著神的琴，唱摩西的歌和羔羊的歌——那本是走出紅海之後回頭唱的歌，如今卻在風暴之前先唱了。信心有時候，就是提早唱歌。\n\n如果要你現在寫一句「還沒結束就先唱」的歌詞，你會寫什麼？寫下來，等事情真的過去的那天，回來看這一句。',
    baseItem:{emoji:'🥋', name:'潔白光明的細麻衣', desc:'「那掌管七災的七位天使從殿中出來，穿著潔白光明的細麻衣，胸間束著金帶。」', slot:'body'},
    bonusItem:{emoji:'🌐', name:'萬民的敬拜', desc:'「主啊，誰敢不敬畏你，不將榮耀歸與你的名呢？因為獨有你是聖的。萬民都要來在你面前敬拜，因你公義的作為已經顯出來了。」', slot:'bg'}
  },
  {
    chapter:'REV16', sceneEmoji:'🥣', readTime:5,
    guide:{
      intro:'七碗接連倒下，是這卷書災難序列的最後一輪。就在第六碗與哈米吉多頓之間，經文忽然插進一句不屬於災難的話——看哪，我來像賊一樣，那警醒的人有福了。這也是連續九天災難章的最後一天。',
      outline:[
        {nodes:'1-7節', text:'七位天使奉命把碗倒下，地生毒瘡，海與江河變成血；天使與祭壇中的聲音稱義神的判斷。'},
        {nodes:'8-11節', text:'第四碗叫日頭能用火烤人，第五碗使獸的國黑暗了；人因疼痛褻瀆神，並不悔改所行的。'},
        {nodes:'12-16節', text:'第六碗倒在幼發拉底大河，鬼魔的靈叫眾王聚集在哈米吉多頓；中間插進一句應許——看哪我來像賊一樣，那警醒看守衣服的有福了。 ✦'},
        {nodes:'17-21節', text:'第七碗倒在空中，寶座有大聲音說成了；大地震與大雹子臨到，人仍舊褻瀆神。'}
      ],
      focus:'今天聚焦在15節——混亂越大，主越提醒你只管一件事：警醒，看守你自己的衣服。'
    },
    verse:'「看哪，我來像賊一樣。那警醒、看守衣服、免得赤身而行、叫人見他羞恥的有福了！」',
    verseRef:'—— 啟示錄 16:15',
    scene:'這一章很吵：碗一個接一個倒下，江河變血，眾王聚集，地大震動。但正中間插著一句安靜的話，像有人在混亂裡拍了拍你的肩膀——看哪，我來像賊一樣，那警醒的人有福了。世界的亂你管不了，你能顧的是自己有沒有醒著。',
    q:'生活很亂的時候，你最容易先丟掉的是哪一樣？',
    choices:[
      {k:'A', text:'靈修和禱告——一忙就先砍這個'},
      {k:'B', text:'睡眠和休息，整個人越轉越快停不下來'},
      {k:'C', text:'耐性——對最親近的人先失去溫柔'},
      {k:'D', text:'老實說是盼望，亂久了會覺得就這樣了'}
    ],
    responses:{
      A:'你不是一個人，大部分人的優先順序都是這樣掉的。本節說的警醒剛好相反——越亂，越要有一個地方是醒著的。不用一次補全部，今天先撿回五分鐘：一句禱告，一節經文，就算醒過了。',
      B:'停不下來的時候，身體會先垮，然後才是心。警醒不是撐著不睡，是知道自己在哪裡。今晚睡前留一分鐘，只說：「主啊，今天到這裡，剩下的祢看著。」然後安心去睡。',
      C:'對最親的人失去耐性，然後又自責——這個循環很多人懂。看守衣服的意思是顧好自己的樣子，包括說出口的話。下次快爆的時候，先離開現場十秒，說：「主啊，幫我把這句話收回去。」',
      D:'盼望被磨掉是最深的損耗，謝謝你說出來。這節應許正是給亂到麻木的人——主會來，在你沒想到的時候。今天不用擠出盼望，只要留一句：「主啊，祢說祢會來，我把這句留著。」'
    },
    reflectionTitle:'醒著等',
    reflection:'啟示錄十六章是七碗倒盡的一章，混亂寫到頂點，結尾是「成了」。但神在第六碗和大戰之間，特意留了一句給讀的人：看哪，我來像賊一樣，那警醒的人有福了。災難的段落走到這裡告一段落，主留下的功課只有一個——醒著等祂。\n\n走完連續九天的災難段落，你心裡留下最深的一句是哪句？把它寫下來——後面的路還沒走完，讓這句話陪你繼續走。',
    baseItem:{emoji:'🔔', name:'祭壇中的聲音', desc:'「我又聽見祭壇中有聲音說：是的，主神－全能者啊，你的判斷義哉！誠哉！」', slot:'hand'},
    bonusItem:{emoji:'🏁', name:'成了的宣告', desc:'「第七位天使把碗倒在空中，就有大聲音從殿中的寶座上出來，說：「成了！」」', slot:'bg'}
  },
  {
    chapter:'REV17', sceneEmoji:'🌃', readTime:4,
    guide:{
      intro:'約翰被帶去看一個異象：大淫婦坐在眾水上，騎著朱紅色的獸。這個異象所指為何，歷來有不同的理解；但天使把結局說得很清楚——與羔羊爭戰的，羔羊必勝過他們。',
      outline:[
        {nodes:'1-6節', text:'約翰被帶到曠野，看見大淫婦坐在眾水上，騎著七頭十角的獸，並且喝醉了聖徒的血。'},
        {nodes:'7-11節', text:'天使解明獸的奧祕——先前有，如今沒有，將要從無底坑裡上來，又要歸於沉淪。'},
        {nodes:'12-14節', text:'十角就是十王，他們同心把能力權柄給那獸，與羔羊爭戰；羔羊必勝過他們，同著羔羊的也必得勝。 ✦'},
        {nodes:'15-18節', text:'淫婦坐的眾水就是多民多國；十角與獸必恨這淫婦；神使諸王同心合意，遵行祂的旨意，直到神的話都應驗了。'}
      ],
      focus:'今天聚焦在12到14節——你不是靠自己贏，你是站在必定得勝的羔羊那一邊。'
    },
    verse:'「他們與羔羊爭戰，羔羊必勝過他們，因為羔羊是萬主之主、萬王之王。同著羔羊的，就是蒙召、被選、有忠心的，也必得勝。」',
    verseRef:'—— 啟示錄 17:14',
    scene:'這一章的畫面很壓迫：淫婦坐在眾水上，獸有七頭十角，十王同心把權柄交給獸——看起來那一邊聲勢浩大。而羔羊這一邊呢？經文只說了一句：羔羊必勝過他們。你有沒有過那種感覺——自己站的立場，人少，聲音小，很沒把握。',
    q:'堅持信仰立場卻覺得自己這一邊人很少的時候，你通常是什麼狀態？',
    choices:[
      {k:'A', text:'還是站得穩，因為我知道結局在誰手裡'},
      {k:'B', text:'會動搖，尤其看到對面聲勢浩大的時候'},
      {k:'C', text:'我會安靜下來，不表態，等風頭過去'},
      {k:'D', text:'老實說我懷疑過——人這麼少，是不是我們錯了'}
    ],
    responses:{
      A:'這份穩不是來自你的個性，是來自你看見的結局——羔羊必勝過他們。穩的人還有一個任務：站在還在搖的人旁邊。今天想一個正在動搖的人，為他禱告一句。',
      B:'動搖不丟臉，聲勢本來就會影響人。但注意這節的排序——勝負不是比人數，是看誰同著羔羊。下次動搖的時候可以默唸：「我這一邊有羔羊，夠了。」',
      C:'安靜有時是智慧，不是每一仗都要當場打。但安靜跟消失不一樣——你心裡那個立場還在就好。今天跟神說：「我沒有大聲，但我沒有離開祢那一邊。」',
      D:'「人少是不是就是錯了」——這個懷疑值得認真對待，因為它誠實。這章的回答是：對錯不由人數決定，由羔羊決定。你可以帶著懷疑禱告：「主啊，如果祢真的必勝，求祢讓我站得住。」'
    },
    reflectionTitle:'站哪一邊',
    reflection:'啟示錄十七章給了一個對比：一邊是坐在眾水上的淫婦和十王同心的獸，聲勢浩大；另一邊是羔羊，和同著羔羊的人。經文沒有說這一邊人多，只說了結局——羔羊必勝過他們，因為羔羊是萬主之主，萬王之王。\n\n你的生活裡，哪一個場合最讓你覺得「我這一邊人好少」？把那個場合寫下來，也寫下你為什麼還站在這一邊。',
    baseItem:{emoji:'🖋️', name:'必應驗的話', desc:'「因為神使諸王同心合意，遵行他的旨意，把自己的國給那獸，直等到神的話都應驗了。」', slot:'hand'},
    bonusItem:{emoji:'🏜️', name:'曠野裡的看見', desc:'「我被聖靈感動，天使帶我到曠野去，我就看見一個女人騎在朱紅色的獸上；那獸有七頭十角，遍體有褻瀆的名號。」', slot:'bg'}
  },
  {
    chapter:'REV18', sceneEmoji:'🏚️', readTime:5,
    guide:{
      intro:'有大權柄的天使宣告巴比倫大城傾倒了。地上的君王和客商為她哀哭，天上卻呼喚神的民從城中出來，並因神的伸冤歡喜。傾倒與哀哭之間，神先開了一扇門。',
      outline:[
        {nodes:'1-8節', text:'有大權柄的天使宣告：巴比倫大城傾倒了！天上有聲音呼喚：我的民哪，你們要從那城出來——她的罪惡滔天，神已經想起來了。 ✦'},
        {nodes:'9-19節', text:'地上的君王與客商與船主為她哭泣哀號——一時之間，這麼大的富厚就歸於無有了。'},
        {nodes:'20節', text:'天上的呼喊轉為歡喜——神已經在巴比倫身上，為聖徒伸了冤。'},
        {nodes:'21-24節', text:'大力的天使把大磨石扔在海裡：巴比倫必這樣猛力地被扔下去，決不能再見了；先知和聖徒的血都在這城裡看見了。'}
      ],
      focus:'今天聚焦在1到8節那聲呼喚——我的民哪，你們要從那城出來。這是保護，不是趕逐。'
    },
    verse:'「我又聽見從天上有聲音說：我的民哪，你們要從那城出來，免得與她一同有罪，受她所受的災殃；因她的罪惡滔天；她的不義，神已經想起來了。」',
    verseRef:'—— 啟示錄 18:4-5',
    scene:'「我的民哪，你們要從那城出來。」在整章的傾倒和哀哭之前，神先做了一件事：把祂的民叫出來。你的生活裡可能也有一座「城」——一段關係，一個習慣，一種生活方式——你心裡其實知道該離開，卻一直沒有走。',
    q:'有沒有一件你心裡知道該離開，卻一直沒有走的事？',
    choices:[
      {k:'A', text:'有，而且我正在慢慢往外走'},
      {k:'B', text:'有，但我捨不得——那裡面有我很多年的投入'},
      {k:'C', text:'有，可是我不知道走出去之後要去哪裡'},
      {k:'D', text:'老實說有，但我現在還做不到，也不想被逼'}
    ],
    responses:{
      A:'正在走就是走了，方向比速度重要。18章4節的呼喚沒有規定時速，只給了方向。累的時候記得：這聲「出來」是保護你的聲音，不是催促你的鞭子。今天為自己的下一小步禱告。',
      B:'捨不得是真的，因為你投入的年日是真的。神知道叫人離開一座住慣的城有多難——所以祂用的稱呼是「我的民哪」，是帶著關係說的。今天可以先誠實地說：「主啊，我捨不得，祢知道。」',
      C:'「出去之後去哪裡」是最實際的問題，不確定的前方比熟悉的城更可怕。可以把順序倒過來：不是先看清路才走，是先聽清楚是誰在叫你。今天只求一件事：「祢叫我出來，就請祢接住我。」',
      D:'謝謝你連「不想被逼」都說了——這章也沒有要逼你。神的呼喚跟人的施壓不一樣，祂說完就在那裡等。做不到的今天，可以只做一件事：把這件事原原本本跟神說一次，說完就好。'
    },
    reflectionTitle:'出來',
    reflection:'巴比倫傾倒的宣告震動整章，但神在審判臨到之前，先發出了一聲呼喚：我的民哪，你們要從那城出來。這個順序本身就是福音——神不是等人跟城一起倒，祂先開了門，先叫了名字。離開，是祂給的保護。\n\n你心裡那座該離開的城，今天有沒有清楚一點？不用今天就搬完，先寫下它的名字，和你願意跨出的第一小步。',
    baseItem:{emoji:'🎊', name:'伸了冤的歡喜', desc:'「天哪，眾聖徒、眾使徒、眾先知啊，你們都要因她歡喜，因為神已經在她身上伸了你們的冤。」', slot:'hat'},
    bonusItem:{emoji:'🌠', name:'發光的榮耀', desc:'「此後，我看見另有一位有大權柄的天使從天降下，地就因他的榮耀發光。」', slot:'bg'}
  },
  {
    chapter:'REV19', sceneEmoji:'💒', readTime:5,
    guide:{
      intro:'天上響起四次哈利路亞，羔羊婚娶的時候到了。接著天開了，騎白馬者出現，祂的名稱為神之道；獸與假先知被擒，被扔在火湖裡。婚筵與爭戰，同在一章。',
      outline:[
        {nodes:'1-5節', text:'天上群眾大聲說哈利路亞，因為神的判斷是真實公義的；寶座有聲音呼召眾僕人都要讚美神。'},
        {nodes:'6-10節', text:'羔羊婚娶的時候到了，新婦也預備好了；凡被請赴羔羊之婚筵的有福了——這是神真實的話。 ✦'},
        {nodes:'11-16節', text:'天開了，騎白馬者出現，稱為誠信真實，名稱為神之道；祂是萬王之王，萬主之主。'},
        {nodes:'17-21節', text:'獸與假先知被擒拿，被扔在燒著硫磺的火湖裡；其餘的被騎白馬者口中的劍殺了。'}
      ],
      focus:'今天聚焦在6到10節——婚筵的請帖不是你賺來的，是有人請你。'
    },
    verse:'「天使吩咐我說：「你要寫上：凡被請赴羔羊之婚筵的有福了！」又對我說：「這是神真實的話。」」',
    verseRef:'—— 啟示錄 19:9',
    scene:'前一章的哀哭還沒散去——巴比倫倒了，君王和客商在遠處痛哭。可是鏡頭一轉到天上，響起的卻是另一種聲音：哈利路亞！同一個事件，地上聽是輓歌，天上聽是婚禮的前奏。然後天使說了一句給你的話：凡被請赴羔羊之婚筵的有福了。',
    q:'「被請赴宴」——你有沒有過覺得自己不太夠格出席什麼場合的經驗？',
    choices:[
      {k:'A', text:'常常有，我總覺得自己配不上好的東西'},
      {k:'B', text:'偶爾有，但我學著提醒自己：是主人請我來的'},
      {k:'C', text:'沒什麼感覺，宴席的比喻對我有點遠'},
      {k:'D', text:'老實說我連神的筵席都懷疑——真的有我的位子嗎'}
    ],
    responses:{
      A:'「配不上」這個感覺很重，很多人一輩子背著它。但請帖的邏輯剛好相反——宴席從來不是配得的人賺來的，是主人決定請誰。你的名字是被寫上去的，不是你自己擠上去的。今天試著說一次：「謝謝祢請我。」',
      B:'這個提醒是對的方向——目光從「我夠不夠格」移到「是誰請的」。下次那個不配的感覺又上來，可以再說一次：「是羔羊請我來的，我就進來。」',
      C:'比喻有距離感沒關係，換個說法：有人特地留了你的位子。信仰有時候不是感動，是先知道這個事實。今天可以只記住一句——經文說，那是「神真實的話」。',
      D:'這個懷疑問得誠實。19章9節特地補了一句：「這是神真實的話。」——好像天使早知道有人會不敢信。你不用先說服自己，可以把懷疑帶進禱告：「如果那裡真的有我的位子，求祢讓我知道。」'
    },
    reflectionTitle:'有你的位子',
    reflection:'哈利路亞在啟示錄十九章響起四次，慶祝的不只是巴比倫的結局，更是婚筵的開始——羔羊婚娶的時候到了。天使吩咐約翰寫下的那句話，是給每一個讀的人的：凡被請赴羔羊之婚筵的有福了，這是神真實的話。\n\n「被請」和「夠格」是兩回事。今天把你心裡那句「我配不上」寫下來，然後在旁邊寫上19章9節的那句話，看著它們放在一起。',
    baseItem:{emoji:'🎼', name:'眾水般的頌聲', desc:'「我聽見好像群眾的聲音，眾水的聲音，大雷的聲音，說：哈利路亞！因為主－我們的神、全能者作王了。」', slot:'bg'},
    bonusItem:{emoji:'📣', name:'讚美的呼召', desc:'「有聲音從寶座出來說：神的眾僕人哪，凡敬畏他的，無論大小，都要讚美我們的神！」', slot:'hat'}
  },
  {
    chapter:'REV20', sceneEmoji:'📖', readTime:4,
    guide:{
      intro:'這是全卷最沉重的一章：龍被捆綁一千年，白色大寶座的審判，死亡和陰間被扔在火湖裡。但章首先留了一句話——在頭一次復活有分的有福了。',
      outline:[
        {nodes:'1-6節', text:'天使把那龍捆綁一千年——這一千年歷來有不同的理解；為耶穌作見證的人活了，與基督一同作王；在頭一次復活有分的有福了。 ✦'},
        {nodes:'7-10節', text:'一千年完了，撒但被釋放出來迷惑列國，聚集爭戰；那迷惑他們的魔鬼被扔在硫磺的火湖裡。'},
        {nodes:'11-13節', text:'白色的大寶座出現，天地都逃避；死了的人無論大小都站在寶座前，案卷展開了，另有生命冊展開，他們都照各人所行的受審判。'},
        {nodes:'14-15節', text:'死亡和陰間也被扔在火湖裡，這是第二次的死；若有人名字沒記在生命冊上，他就被扔在火湖裡——名字記在生命冊上的，不在此列。'}
      ],
      focus:'今天聚焦在1到6節——在全卷最重的一章裡，先站進「有福了」的那句話。'
    },
    verse:'「在頭一次復活有分的有福了，聖潔了！第二次的死在他們身上沒有權柄。他們必作神和基督的祭司，並要與基督一同作王一千年。」',
    verseRef:'—— 啟示錄 20:6',
    scene:'這一章有全卷最重的畫面：白色的大寶座，案卷展開。但同一章也有一句常被跳過的話：「在頭一次復活有分的有福了，聖潔了！」——「有分」這兩個字很溫柔，意思是：那裡面有你的一份。你有沒有過以為自己已經沒份了，後來發現還有的經驗？',
    q:'回想一次「我以為我已經沒機會了，結果還有」的經驗——那時候你的感覺是？',
    choices:[
      {k:'A', text:'鬆了好大一口氣，像被撈回來一樣'},
      {k:'B', text:'不敢相信，反覆確認了好幾次才敢接受'},
      {k:'C', text:'我好像沒有這種經驗——錯過的就是錯過了'},
      {k:'D', text:'老實說我現在正覺得自己沒份，對神的恩典也是'}
    ],
    responses:{
      A:'那口氣鬆下來的感覺，值得記住——因為那就是「有分」兩個字的滋味。20章6節說的福分不是抽籤抽中的，是神定意要給的。今天為那次被撈回來的經驗，補一句謝謝。',
      B:'反覆確認才敢接受——這很像人面對恩典的樣子，好東西反而不敢信。神知道，所以祂把話說得很滿：「有福了，聖潔了！」連用兩個驚嘆。你可以慢慢確認，祂不會收回。',
      C:'「錯過的就是錯過了」——人生很多事確實如此，這是真實的痛。但這章想給你看一個例外：在神那裡有一個「有分」的名單，那份名單不看你錯過了什麼。今天可以問一句：「神啊，那裡面有我的份嗎？」',
      D:'「正覺得自己沒份」——謝謝你說出來，這句話很重。請聽清楚這章的排序：先說「有分的有福了」，才說審判。神先發的是邀請，不是判決。今天可以只禱告一句：「主啊，我想要有份，求祢把我算進去。」'
    },
    reflectionTitle:'有你的份',
    reflection:'啟示錄二十章莊嚴到讓人屏息：白色的大寶座，展開的案卷，和生命冊。但在這一切之前，經文先放了一句溫柔的話——在頭一次復活有分的有福了，聖潔了。「有分」的意思，是神的救恩裡面有一份是你的；生命冊的重點，從來是名字記在上面的人。\n\n你有沒有哪件事，一直覺得自己「沒份」——被愛的份，被赦免的份，重新開始的份？把它寫下來，然後跟神要：「這一份，我想要。」',
    baseItem:{emoji:'⚜️', name:'與基督同作王', desc:'「我又看見幾個寶座，也有坐在上面的，並有審判的權柄賜給他們。我又看見那些因為給耶穌作見證，並為神之道被斬者的靈魂，和那沒有拜過獸與獸像，也沒有在額上和手上受過他印記之人的靈魂，他們都復活了，與基督一同作王一千年。」', slot:'hat'},
    bonusItem:{emoji:'⛓️', name:'天使手中的大鍊子', desc:'「我又看見一位天使從天降下，手裡拿著無底坑的鑰匙和一條大鍊子。」', slot:'hand'}
  },
  {
    chapter:'REV21', sceneEmoji:'🌤️', readTime:5,
    guide:{
      intro:'審判過後，約翰看見新天新地：神的帳幕在人間，神要親自與人同住，擦去他們一切的眼淚。接著天使帶他看那從天而降的聖城新耶路撒冷。',
      outline:[
        {nodes:'1-4節', text:'新天新地出現，海也不再有了；神的帳幕在人間，祂要與人同住，親手擦去他們一切的眼淚。 ✦'},
        {nodes:'5-8節', text:'坐寶座的說：看哪，我將一切都更新了！生命泉的水要白白賜給口渴的人；但膽怯的與不信的與行可憎之事的，他們的分是在火湖裡。'},
        {nodes:'9-21節', text:'天使帶約翰看聖城新耶路撒冷：有十二個門與十二根基，城是精金，牆是碧玉，光輝如同極貴的寶石。'},
        {nodes:'22-27節', text:'城內不用日月光照，因神的榮耀光照，羔羊為城的燈；凡不潔淨的總不得進，只有名字寫在羔羊生命冊上的才得進去。'}
      ],
      focus:'今天聚焦在1到4節——神不是遠遠擦掉問題，是親自搬到人間，擦去眼淚。'
    },
    verse:'「我聽見有大聲音從寶座出來說：「看哪，神的帳幕在人間。他要與人同住，他們要作他的子民。神要親自與他們同在，作他們的神。神要擦去他們一切的眼淚；不再有死亡，也不再有悲哀、哭號、疼痛，因為以前的事都過去了。」」',
    verseRef:'—— 啟示錄 21:3-4',
    scene:'走過二十章的震動，這一章的第一個畫面不是城，是神自己搬了家：「看哪，神的帳幕在人間。」祂要與人同住，然後親手做一件事——擦去他們一切的眼淚。不是遠端把問題刪掉，是靠得夠近，近到擦得到你的臉。',
    q:'你有沒有一種眼淚，是你希望有一天真的可以不用再流的？',
    choices:[
      {k:'A', text:'有，是為一個人流的'},
      {k:'B', text:'有，是為一件過不去的事流的'},
      {k:'C', text:'我很久沒哭了，眼淚好像被收起來了'},
      {k:'D', text:'老實說我怕這個應許太美，不敢當真'}
    ],
    responses:{
      A:'為人流的眼淚最長，因為愛還在。21章4節沒有說「現在就別哭了」——它說的是有一天，神要親手擦去。在那天之前，你的眼淚可以繼續流，也可以繼續愛。今天為那個人禱告，哭著禱告也可以。',
      B:'過不去的事帶著的眼淚，常常混著不甘心。這個應許給的不是「快點過去」，是「以前的事都過去了」的那一天真的存在。今天不用勉強放下，可以說：「主啊，這件事我還在痛，我等祢擦的那一天。」',
      C:'眼淚被收起來，有時是因為流過太多次沒人接。但21章3節先說了「神的帳幕在人間」——祂搬過來，就是要接的。今天不用逼自己哭，可以只說：「神啊，如果祢真的在，我的眼淚給祢保管。」',
      D:'怕太美不敢當真——這個反應很人性。所以21章5節特地補了一句：「這些話是可信的，是真實的。」神知道人不敢信，先把保證寫上了。你可以先當它是真的活一天，看看有什麼不一樣。'
    },
    reflectionTitle:'擦眼淚的手',
    reflection:'啟示錄二十一章的安慰不是一個地方，是一個動作：神要擦去他們一切的眼淚。擦眼淚需要靠得很近——所以這章先說神的帳幕在人間，祂要與人同住。不再有死亡，也不再有悲哀，因為那位擦眼淚的，自己搬到了流眼淚的人中間。\n\n如果有一天神真的伸手替你擦眼淚，你希望祂先擦掉哪一滴？把那滴眼淚的名字寫下來——它已經被記住了。',
    baseItem:{emoji:'💫', name:'一切都更新', desc:'「坐寶座的說：「看哪，我將一切都更新了！」又說：「你要寫上；因這些話是可信的，是真實的。」」', slot:'bg'},
    bonusItem:{emoji:'🏅', name:'兒子的名分', desc:'「得勝的，必承受這些為業：我要作他的神，他要作我的兒子。」', slot:'body'}
  },
  {
    chapter:'REV22', sceneEmoji:'⛲', readTime:5,
    guide:{
      intro:'全卷的最後一章：生命水的河從神和羔羊的寶座流出來，不再有黑夜。主說「我必快來」，聖靈和新婦都說「來」——啟示錄的結尾，是一個敞開的邀請。',
      outline:[
        {nodes:'1-5節', text:'生命水的河明亮如水晶，從神和羔羊的寶座流出來；不再有咒詛，不再有黑夜，主神要光照他們直到永遠。'},
        {nodes:'6-11節', text:'主說：看哪，我必快來！遵守這書上預言的有福了；日期近了，不可封了這書上的話。'},
        {nodes:'12-17節', text:'我是阿拉法，我是俄梅戛；聖靈和新婦都說來，聽見的人也該說來——口渴的人也當來，願意的都可以白白取生命的水喝。 ✦'},
        {nodes:'18-21節', text:'書末的鄭重警告——這書上的預言不可加添也不可刪去；最後是禱告與祝福：主耶穌啊，我願祢來。'}
      ],
      focus:'今天聚焦在12到17節——走到全卷最後，留給你的是一句邀請：願意的，都可以來。'
    },
    verse:'「聖靈和新婦都說：「來！」聽見的人也該說：「來！」口渴的人也當來；願意的，都可以白白取生命的水喝。」',
    verseRef:'—— 啟示錄 22:17',
    scene:'全卷的最後一章，畫面回到水邊：生命水的河，明亮如水晶，從寶座流出來。然後是全書最後的邀請——聖靈和新婦都說「來」，口渴的，願意的，都可以白白取生命的水喝。從第一章的「不要懼怕」走到這裡，剩下的只有一句話要說。',
    q:'陪著啟示錄走到最後一天——現在你心裡最想跟主說的一句話是什麼？',
    choices:[
      {k:'A', text:'謝謝祢——這一卷把我嚇過，也把我接住過'},
      {k:'B', text:'主啊，我還有好多不懂的地方'},
      {k:'C', text:'求祢幫我把讀過的，變成活出來的'},
      {k:'D', text:'老實說我最想說的就是那句：主耶穌啊，我願祢來'}
    ],
    responses:{
      A:'又怕又被接住——這大概是讀啟示錄最誠實的心得。這卷書從來不是要嚇人，是要人在震動裡看見寶座沒有空著。把這句謝謝好好說完，今天的靈修就完整了。',
      B:'不懂的地方很多是正常的，讀了兩千年的教會也還在讀。這卷書的結尾不是考卷，是邀請——不懂的人也可以來喝水。把最不懂的那一段記下來，帶著它繼續走，答案有時候在路上。',
      C:'這個禱告神最喜歡接。可以從最小的開始：這段日子裡哪一句經文最戳你？把它寫在看得到的地方，活它一個禮拜。',
      D:'那你已經抵達這卷書的終點了——因為全書的最後一個禱告就是這句。教會兩千年來都這樣禱告，今天你的聲音也加進去了。就這樣說：「主耶穌啊，我願祢來。」'
    },
    reflectionTitle:'我願祢來',
    reflection:'啟示錄的第一章，主用右手按著仆倒的約翰說「不要懼怕」；最後一章，聖靈和新婦說「來」，口渴的人白白喝生命的水。整卷書繞了一大圈——七印，七號，七碗，獸與大城——最後停在一個敞開的邀請上。讀完的人會發現，全書真正的主角不是災難，是那位一直說「我必快來」的主。\n\n二十二章走完了。寫下你最想留住的一句經文，然後用全書最後的禱告收尾：主耶穌啊，我願祢來。',
    baseItem:{emoji:'🌞', name:'不再有黑夜', desc:'「不再有黑夜；他們也不用燈光、日光，因為主神要光照他們。他們要作王，直到永永遠遠。」', slot:'bg'},
    bonusItem:{emoji:'📿', name:'我願祢來', desc:'「證明這事的說：「是了，我必快來！」阿們！主耶穌啊，我願你來！」', slot:'hand'}
  },
  {
    chapter:'GEN1', sceneEmoji:'🌌', readTime:5,
    guide:{
      intro:'聖經的第一章：神用六日創造天地萬物，說有就有，每造一樣就看著是好的；第六日照著自己的形像造人。六日的「日」有多長，與科學怎麼對起來，歷來有不同的理解——經文自己強調的是另一件事：這一切不是偶然，是神造的，而且祂看著都甚好。',
      outline:[
        {nodes:'1-5節', text:'起初神創造天地。神說要有光就有了光，又把光暗分開，稱光為晝，稱暗為夜——這是頭一日。'},
        {nodes:'6-13節', text:'神造穹蒼稱為天，又聚水露出旱地；地發生青草，結種子的菜蔬和結果子的樹木。'},
        {nodes:'14-25節', text:'神造兩個大光管晝夜，又造眾星；水中滋生活物，飛鳥飛在地面以上；地也生出牲畜，昆蟲和走獸——各從其類。'},
        {nodes:'26-31節', text:'神說我們要照著我們的形像造人，於是照自己的形像造男造女，賜福給他們；神看著一切所造的都甚好。 ✦'}
      ],
      focus:'今天聚焦在26到31節——神照自己的形像造人，並且看著一切所造的都甚好。這個甚好，包括人。'
    },
    verse:'「神就照著自己的形像造人，乃是照著他的形像造男造女。」',
    verseRef:'—— 創世記 1:27',
    scene:'世界的第一頁。神說一句就成一樣：光，天空，海洋，陸地，星辰，飛鳥，走獸——每造一樣，神看著是好的。最後神照著自己的形像造人，然後看著這一切：甚好。',
    q:'神看著一切所造的都甚好——人也在其中。可是把眼光轉回自己身上的時候，很多人第一眼看到的都是缺點。你有沒有一部分的自己，是你一直不覺得好的？',
    choices:[
      {k:'A', text:'有，是外表或身體——有些地方我從來沒喜歡過'},
      {k:'B', text:'有，是個性——我常常嫌棄自己的某些反應'},
      {k:'C', text:'我知道神造我有祂的心意，只是知道和感受是兩回事'},
      {k:'D', text:'老實說，我幾乎沒用「好」這個字想過自己'}
    ],
    responses:{
      A:'鏡子是很誠實也很殘忍的東西，這種不喜歡常常跟了人很多年。經文沒有要你假裝喜歡，它只是記下另一雙眼睛的看法：造你的那一位看著祂造的一切，說甚好。今天照鏡子的時候，試著多停一秒，在心裡說一句：這也是祂造的。',
      B:'對自己個性的嫌棄，往往比對外表的更磨人——因為它跟著你進每一段關係。但注意經文的順序：神是先造了，才說甚好；不是人先表現好，祂才說好。下次又嫌棄自己的時候，先停一下，跟神說：這個我不喜歡的我，是祢造的，祢怎麼看？',
      C:'你說出了很多人的實話：教義都知道，感受跟不上。這個落差不是不屬靈，是誠實。今天不用勉強把感受修正過來，只要記得有另一種眼光存在，然後跟祂說一句：祢看的和我看的不一樣，我想學祢那樣看。',
      D:'謝謝你的誠實——「好」這個字確實很少人往自己身上放。今天也不必勉強得出結論。只是這一章留下了一筆記錄：神看著祂所造的一切，說甚好，而你就在那個一切裡面。把這句話帶回去就好，哪天想起來，拿出來看一眼。'
    },
    reflectionTitle:'神的眼光',
    reflection:'創世記第一章有一個重複的節奏：神造，神看，神說好——七次說好，最後一次是甚好。而人是唯一照著神形像造的。這一章沒有回答所有問題，六日的長短歷來有不同理解；它把最要緊的事說得很清楚：你不是偶然，你的存在是神定意的，並且在祂眼中看為甚好。\n\n神看你的眼光，和你看自己的眼光，今天差在哪裡？如果請祂告訴你祂怎麼看你，你想聽嗎？',
    baseItem:{emoji:'🏔️', name:'一切所造的都甚好', desc:'「神看著一切所造的都甚好。有晚上，有早晨，是第六日。」', slot:'bg'},
    bonusItem:{emoji:'🔆', name:'要有光', desc:'「神說：「要有光」，就有了光。」', slot:'hat'}
  },
  {
    chapter:'GEN2', sceneEmoji:'🌿', readTime:4,
    guide:{
      intro:'創造完成後的特寫。神在第七日安息，賜福給這一日；又把人安置在伊甸園，讓他修理看守。然後神說了創世記裡第一句「不好」：那人獨居不好——並且親手為此做了一件事。記住這一章：這裡是神設計的理想樣式，明天讀第三章時要回頭對照。',
      outline:[
        {nodes:'1-3節', text:'天地萬物都造齊了。神在第七日歇了一切的工，賜福給第七日，定為聖日。'},
        {nodes:'4-14節', text:'耶和華神用塵土造人，將生氣吹在他鼻孔裡，他就成了有靈的活人；又在東方的伊甸立了一個園子，園中有各樣的樹，有四道河從伊甸流出來。'},
        {nodes:'15-17節', text:'神把人安置在園中，使他修理看守；各樣樹上的果子可以隨意吃，只是分別善惡樹上的果子不可吃。'},
        {nodes:'18-25節', text:'耶和華神說那人獨居不好，要為他造一個配偶幫助他；於是用那人的肋骨造成一個女人——這是我骨中的骨，肉中的肉。 ✦'}
      ],
      focus:'今天聚焦在18到25節——重點不在你有沒有伴，而在神先看見了那人的孤單，並且採取行動。'
    },
    verse:'「耶和華神說：「那人獨居不好，我要為他造一個配偶幫助他。」」',
    verseRef:'—— 創世記 2:18',
    scene:'園子裡什麼都不缺：河流，果樹，可作的工，還有神的同在。但神看著那人，說了一句話——那人獨居不好。在那人自己開口之前，神已經注意到他的孤單，並且動手處理。',
    q:'神在那人開口之前，就先看見了他的孤單。你呢——你心裡有沒有一種孤單，是你以為沒有人注意到的？',
    choices:[
      {k:'A', text:'有，人群裡笑著笑著，忽然覺得沒有人真的認識我'},
      {k:'B', text:'現在還好，這陣子沒什麼孤單感——倒是想到身邊有個人可能正在那裡'},
      {k:'C', text:'我身邊有人陪，但有些話還是找不到人說'},
      {k:'D', text:'有，但我覺得那是人生常態，不太需要誰來解'}
    ],
    responses:{
      A:'熱鬧中的孤單，常常比一個人的孤單更重——因為說出來顯得矯情，只好一直笑。這一章記下的是：孤單不需要先被人看懂才算數；神在那人開口之前就看見了。下次那個瞬間又來的時候，試著在心裡說一句：祢看見我，對嗎？',
      B:'不孤單的時候，也可以讀這一章——因為這章裡先看見孤單的不是那人自己，是神；那人甚至還沒開口。經文沒有寫祂等人求助才行動，而是先說「那人獨居不好」。你現在站的位置，正好可以做同樣的事：那個你剛剛想到的人，今天傳一句話給他，不用理由，就說想到他。',
      C:'有人陪卻無處說，是一種很特別的孤單——它常常發生在最親的關係裡。經文說配偶是幫助，沒有說人能接住彼此的全部。那些找不到人說的話，其實有一個去處：今天的默想欄就是。挑一句，寫給神。',
      D:'把孤單當常態，是一種很清醒的活法，經文沒有反對這種清醒。但它記了一個順序：神說「那人獨居不好」的時候，那人自己沒有喊不好——判斷是神先下的，不是人先感覺到的。所以「不需要誰來解」很可能是真的，只是「有沒有人先看見」跟「需不需要解」是兩件事。今天不用做什麼，只在心裡把這句話放著：原來不好，是祂先說的。'
    },
    reflectionTitle:'先看見',
    reflection:'第七日神安息了，但祂沒有停止在意。創世記第二章記下神設計的理想：人有工作，有園子，有神的同在——而神仍然說「那人獨居不好」。注意順序：不是那人抱怨了，是神先看見；配偶是神主動的行動，不是人爭取來的。這一章的重點從來不是每個人都該有伴，而是孤單這件事，神看得見，也在意。\n\n哪一種孤單是你收得最深的？如果神其實早就看見了，你想對祂說什麼？',
    baseItem:{emoji:'🪷', name:'第七日的安息', desc:'「神賜福給第七日，定為聖日；因為在這日，神歇了他一切創造的工，就安息了。」', slot:'hat'},
    bonusItem:{emoji:'🌬️', name:'有靈的活人', desc:'「耶和華神用地上的塵土造人，將生氣吹在他鼻孔裡，他就成了有靈的活人，名叫亞當。」', slot:'body'}
  },
  {
    chapter:'GEN3', sceneEmoji:'🍂', readTime:5,
    guide:{
      intro:'世界在這一章壞掉了。人吃了神吩咐不可吃的果子，咒詛隨之而來——懷胎生產的苦楚，管轄，地的咒詛，終身勞苦。要用昨天的第二章來讀它：那裡是神設計的理想，這裡是關係破裂之後的現況——咒詛在描述世界壞掉之後變成什麼樣子，不是在規定它應該是這樣，更不是在說你個人的遭遇是懲罰。而宣告完這一切，神做的最後一件事，是親手為他們做衣服。',
      outline:[
        {nodes:'1-7節', text:'蛇引誘女人，女人和丈夫吃了分別善惡樹的果子；二人眼睛明亮了，才知道自己赤身露體，便拿無花果樹的葉子為自己編做裙子。'},
        {nodes:'8-13節', text:'天起了涼風，耶和華神呼喚那人：你在哪裡？那人因赤身露體害怕躲藏；追問之下，人推給女人，女人推給蛇。'},
        {nodes:'14-19節', text:'咒詛逐一宣告：蛇必受咒詛，用肚子行走；女人懷胎的苦楚必多多加增，她必戀慕丈夫，丈夫必管轄她；地因人的緣故受咒詛，人必終身勞苦，汗流滿面才得糊口，直到歸回塵土。'},
        {nodes:'20-24節', text:'耶和華神為亞當和他妻子用皮子做衣服給他們穿，然後打發他們出伊甸園，又安設基路伯把守生命樹的道路。 ✦'}
      ],
      focus:'今天聚焦在20到24節——神把咒詛一句一句說完之後，做的下一件事是為他們做衣服。順序本身就是信息。'
    },
    verse:'「耶和華神為亞當和他妻子用皮子做衣服給他們穿。」',
    verseRef:'—— 創世記 3:21',
    scene:'他們吃了果子，眼睛明亮了，第一個發現是自己赤身露體，只能拿葉子遮，聽見神的聲音就躲。接下來是追問，是推諉，是一條一條的咒詛。然後——在他們離開伊甸園之前——神親手為這兩個狼狽的人做了衣服。',
    q:'無花果葉是自己遮的，皮衣是神做的。你有沒有過在最狼狽，最不想被看見的時候，被誰不聲不響地遮蓋過？',
    choices:[
      {k:'A', text:'有，那次我搞砸了，有個人一句也沒多問就先接住我'},
      {k:'B', text:'我通常是遮蓋別人的那一個，自己狼狽時反而不讓人靠近'},
      {k:'C', text:'想不起來——我的狼狽多半是自己硬撐過去的'},
      {k:'D', text:'老實說，我現在就正在一個很想躲起來的狀態裡'}
    ],
    responses:{
      A:'被那樣接住過的人，會記得一輩子——重點常常不是對方做了多少，是他沒有先問你為什麼搞砸。3章21節做的就是這件事：神知道全部經過，還是先做衣服。如果那個人還在你生命裡，找個機會跟他說一句：那次，謝謝你。',
      B:'會遮蓋別人的人，多半自己淋過雨。但你發現了嗎——你給別人的，正是你不讓自己領的。皮衣是給躲起來的人做的，不是給表現好的人。下次輪到你狼狽的時候，試一次就好：讓一個信得過的人知道，不用全說。',
      C:'硬撐過去的人會越來越能撐，也越來越難開口。注意經文一個細節：那兩個人也沒有開口求，衣服是神主動做的。撐習慣的人可以從一句禱告開始：神啊，這一次，我不想再自己撐了。',
      D:'謝謝你願意選這一格——它不好選。那就先不談別的，只說這一章的順序：神把最重的話都說完了，然後為狼狽的人做衣服，沒有再補一句責備。你現在不需要表現，也不需要交代。今天只做一件事：把最重的那一句話，寫進等一下的默想裡，交給祂。'
    },
    reflectionTitle:'皮衣',
    reflection:'創世記第三章的順序值得慢慢看：人犯罪之後，第一個動作是拿無花果樹的葉子遮自己，然後躲。神來了，先問「你在哪裡」，再把後果一句一句說清楚——經文沒有跳過任何一條咒詛。但這一章的最後一個動作是：耶和華神為亞當和他妻子用皮子做衣服給他們穿。在宣告咒詛之後，在離開伊甸園之前，神親手遮蓋了他們的羞恥。葉子會枯，皮衣是神做的。\n\n你最不想讓人看見的那一塊，如果神說祂看見了，並且願意親手遮蓋——不是假裝沒看見，是看見了還為你做衣服——你願意讓祂靠近嗎？',
    baseItem:{emoji:'🍃', name:'你在哪裡的呼喚', desc:'「耶和華神呼喚那人，對他說：「你在哪裡？」」', slot:'hand'},
    bonusItem:{emoji:'🌾', name:'女人的後裔', desc:'「我又要叫你和女人彼此為仇；你的後裔和女人的後裔也彼此為仇。女人的後裔要傷你的頭；你要傷他的腳跟。」', slot:'bg'}
  },
  {
    chapter:'GEN4', sceneEmoji:'🐑', readTime:4,
    guide:{
      intro:'人類的第一宗兄弟相殘。該隱和亞伯獻祭，耶和華看中了亞伯和他的供物，只是看不中該隱和他的供物——經文沒有解釋為什麼，歷來有不同的理解，我們不替它補上原因。該隱大大發怒；神的第一個反應是來問他，不是定罪。到最後，連殺了人的該隱，神也給他立了一個保護的記號。',
      outline:[
        {nodes:'1-7節', text:'該隱種地，亞伯牧羊，二人各獻供物；耶和華看中了亞伯和他的供物，只是看不中該隱和他的供物。該隱大大發怒，神對他說：你為甚麼發怒呢？你若行得好，豈不蒙悅納？ ✦'},
        {nodes:'8-12節', text:'該隱在田間起來打他兄弟亞伯，把他殺了。耶和華問他：你兄弟亞伯在哪裡？地開了口接收亞伯的血，該隱必流離飄蕩在地上。'},
        {nodes:'13-16節', text:'該隱說我的刑罰太重過於我所能當的。耶和華就給該隱立一個記號，免得人遇見他就殺他；該隱於是離開耶和華的面，住在伊甸東邊挪得之地。'},
        {nodes:'17-26節', text:'該隱的後代建城發展各樣手藝；亞當又生塞特，塞特生以挪士——那時候，人才求告耶和華的名。'}
      ],
      focus:'今天聚焦在1到7節——神看見該隱的怒氣時，第一句話是問句，不是判決。'
    },
    verse:'「耶和華對該隱說：「你為甚麼發怒呢？你為甚麼變了臉色呢？你若行得好，豈不蒙悅納？你若行得不好，罪就伏在門前。它必戀慕你，你卻要制伏它。」」',
    verseRef:'—— 創世記 4:6-7',
    scene:'兩兄弟各自帶著供物來到神面前：該隱獻上地裡的出產，亞伯獻上羊群中頭生的。神看中了亞伯的供物，沒有看中該隱的。那種感覺我們都認得——別人被看見了，你沒有。該隱大大發怒，變了臉色。這時神開口了，用的是一個問句。',
    q:'先不談該隱後來做的事，只說那個當下的感受——你有沒有過那種，別人被看見了，你沒有，的時刻？',
    choices:[
      {k:'A', text:'老實說最近沒有——我可能比較常是被看見的那一個'},
      {k:'B', text:'有，在家裡——總覺得爸媽比較看重另一個孩子'},
      {k:'C', text:'有，甚至在教會——別人的服事被感謝，我的沒人記得'},
      {k:'D', text:'老實說，我連禱告都懷疑過：神是不是比較聽別人的'}
    ],
    responses:{
      A:'站在被看見的那一邊，也可以讀這一章——而且讀起來會不一樣。注意經文的鏡頭：亞伯的供物被看中之後，經文一句都沒有再寫亞伯；它寫的是神轉向那個臉色變了的人，主動走過去問他。被看見的人沒有錯，只是這一章示範了另一件事：先注意到沒被看見的那一個。今天想一個跟你一樣努力、卻沒什麼人稱讚的人，具體說出你看見他做的哪一件事。',
      B:'家裡的天平，是最早也最深的傷——很多人到了中年，心裡還住著那個沒被選中的孩子。這一章特別的地方是：神來找的，正是那個覺得自己沒被看中的。今天可以跟祂說一句：那些年沒人看見的我，祢看見了嗎？',
      C:'在最該被記念的地方被忽略，比在外面被忽略更難受。你可以把這件事直接告訴神——祂在這一章示範了祂的回應方式：祂注意到該隱的臉色，主動走過去。今晚跟祂說：我的那一份服事，我想親手交給祢，不經過別人的眼睛。',
      D:'這句話說出口需要勇氣。注意這一章常被漏看的細節：神沒有看中該隱的供物——但神來找的是該隱，對他說話的也是該隱。經文從頭到尾沒有說原因，更沒有說是因為該隱有問題，我們也不替神補這個理由。下次禱告的時候，可以把懷疑原封不動地說給祂聽：祢是不是比較聽別人的？——這句話本身，就是一句祂會回應的禱告。'
    },
    reflectionTitle:'神先問',
    reflection:'神看中亞伯不看中該隱，經文沒有解釋原因——歷代有很多猜測，但那些都是經文沒說的。經文說清楚的是接下來的事：該隱發怒變了臉色，神注意到了，並且主動走向他。「你為甚麼發怒呢？」——神的第一句話是問句，不是判決；祂提醒該隱：罪就伏在門前，它必戀慕你，你卻要制伏它。這一章的最後，神還給殺了人的該隱立了一個保護的記號。被看不中的人，神沒有不管。\n\n你心裡那句還沒說出口的不平——別人被看見了，你沒有——如果神現在先來問你：你為甚麼發怒呢？你會怎麼回答祂？',
    baseItem:{emoji:'✳️', name:'該隱的記號', desc:'「耶和華對他說：「凡殺該隱的，必遭報七倍。」耶和華就給該隱立一個記號，免得人遇見他就殺他。」', slot:'hat'},
    bonusItem:{emoji:'🛐', name:'求告耶和華的名', desc:'「塞特也生了一個兒子，起名叫以挪士。那時候，人才求告耶和華的名。」', slot:'hand'}
  },
  {
    chapter:'GEN5', sceneEmoji:'📜', readTime:4,
    guide:{
      intro:'一份從亞當到挪亞的家譜。每一代的格式幾乎相同：活了多少歲，生兒養女，然後「就死了」——這句話在本章重複了八次，讀起來是沉的。但名單走到第七代，格式忽然斷了：以諾與神同行，神將他取去，他沒有那句「就死了」。',
      outline:[
        {nodes:'1-5節', text:'亞當的後代記在下面。當神造人的日子，是照著自己的樣式造的；亞當活到九百三十歲，就死了。'},
        {nodes:'6-20節', text:'塞特，以挪士，該南，瑪勒列，雅列——一代接一代，同樣的節奏：活了多少歲，生兒養女，就死了。'},
        {nodes:'21-24節', text:'以諾生瑪土撒拉之後，與神同行三百年，並且生兒養女。神將他取去，他就不在世了——名單裡唯一沒有「就死了」的人。 ✦'},
        {nodes:'25-32節', text:'瑪土撒拉活了九百六十九歲；拉麥生挪亞，說這個兒子必安慰我們；挪亞五百歲生了閃，含，雅弗。'}
      ],
      focus:'今天聚焦在21到24節——長長的名單裡有一行不一樣，那個不一樣本身就是信息。',
      hard:[
        '一整章都是「活了多少歲、生了誰、就死了」：格式是刻意重複的，讀出節奏就好，不用記年歲。',
        '第 22-24 節的以諾沒有「就死了」——整章唯一的例外，導讀聚焦就在這裡。',
      ]
    },
    verse:'「以諾與神同行，神將他取去，他就不在世了。」',
    verseRef:'—— 創世記 5:24',
    scene:'這一章像一面墓碑牆：名字，歲數，然後是同一句結尾。可是讀到第七代，格式忽然斷了——以諾與神同行三百年，一邊生兒養女，一邊與神同行。他的結尾不是死亡，是神將他取去。',
    q:'家譜提醒我們：日子會一天一天過完。以諾的三百年，是在生兒養女的日常裡跟神一起走過的。你有沒有一件事，是你想跟神一起做到底的？',
    choices:[
      {k:'A', text:'有，我想把我的家人，一個一個帶到神面前'},
      {k:'B', text:'有，是手上的工作或服事——我想做到祂說可以了為止'},
      {k:'C', text:'說不出具體的事，但我羨慕那種同行的日常'},
      {k:'D', text:'老實說，我的日子只是在過，還沒想過跟神一起這件事'}
    ],
    responses:{
      A:'這可能是最長跑的一件事——有的人走了幾十年，名單才多一個名字。以諾的三百年提醒我們：同行是用日子算的，不是用成果算的。今天先為名單上最掛心的那一個禱告一句就好：神啊，這條路我想走到底，祢陪我。',
      B:'把工作做到神面前，是很少被講的一種忠心。以諾的與神同行，就穿插在生兒養女這種最日常的字眼中間——同行不在日常之外，就在日常裡面。今天收工前，把手上的事在心裡舉一下：這一份，也算我們一起做的。',
      C:'羨慕本身就是一個開始——它說明你心裡知道自己要什麼。同行的日常不是從大決定開始的，是從小到不好意思說的事開始的。今天挑一件最普通的事，走路或洗碗都可以，做的時候跟祂說一句話。就從這裡起步。',
      D:'日子只是在過——這句話比很多屬靈的話都誠實。以諾的三百年也是一天一天過的，差別只在有沒有人同路。不用一次改變什麼，今天睡前只說一句：明天的日子，祢要不要一起？'
    },
    reflectionTitle:'同行',
    reflection:'創世記第五章用同一個格式送走一代又一代：活了多少歲，生兒養女，就死了——八次。經文不解釋那些高壽的數字，只是安靜地往下數。然後在第七代，節奏斷了：以諾與神同行三百年，並且生兒養女；神將他取去，他就不在世了。經文沒有記載以諾做過什麼大事，他被記住的方式只有一個——同行。而那三百年，就走在最平凡的日常裡。\n\n與神同行不是家譜裡那一行的特權。你的日常裡，有哪一段路是這個禮拜就可以邀祂一起走的？',
    baseItem:{emoji:'👣', name:'與神同行三百年', desc:'「以諾生瑪土撒拉之後，與神同行三百年，並且生兒養女。」', slot:'bg'},
    bonusItem:{emoji:'🧣', name:'挪亞的安慰', desc:'「給他起名叫挪亞，說：「這個兒子必為我們的操作和手中的勞苦安慰我們；這操作勞苦是因為耶和華咒詛地。」」', slot:'body'}
  },
  {
    chapter:'GEN6', sceneEmoji:'🪵', readTime:4,
    guide:{
      intro:'世界壞到了什麼程度？這一章先給規模：人在地上罪惡很大，終日所思想的盡都是惡，地上滿了強暴；神看見了，心中憂傷，說要把所造的從地上除滅。但在同一段裡，經文記下一個例外——惟有挪亞在耶和華眼前蒙恩。神對他說話，要他造方舟，並且說：我卻要與你立約。',
      outline:[
        {nodes:'1-4節', text:'人在世上多起來。「神的兒子們」娶人的女子為妻——這幾節歷來有不同的理解，經文本身沒有多解釋。耶和華說，人的日子還可到一百二十年。'},
        {nodes:'5-8節', text:'耶和華見人在地上罪惡很大，終日所思想的盡都是惡；祂後悔造人，心中憂傷，說要把所造的人和活物都從地上除滅。惟有挪亞在耶和華眼前蒙恩。 ✦'},
        {nodes:'9-12節', text:'挪亞是個義人，與神同行。但世界在神面前敗壞，地上滿了強暴，凡有血氣的人在地上都敗壞了行為。'},
        {nodes:'13-22節', text:'神對挪亞說：盡頭已經來到。祂吩咐造方舟、說明尺寸、預告洪水，又說「我卻要與你立約」。挪亞就這樣行，凡神所吩咐的，他都照樣行了。'}
      ],
      focus:'今天聚焦在5到8節——先讀清楚壞到什麼程度，再看經文在那個地方記下了什麼。'
    },
    verse:'「惟有挪亞在耶和華眼前蒙恩。」',
    verseRef:'—— 創世記 6:8',
    scene:'經文不留情面：罪惡很大，終日所思想的盡都是惡，地上滿了強暴。神看見了全部，祂心中憂傷。這不是一個無動於衷的神在執行程序——祂會為壞掉的事動心。然後，在同一段話裡，出現了一個「惟有」。',
    q:'你有沒有看過一件事——一段關係、一個地方、一個局面——壞到你覺得已經沒救了？',
    choices:[
      {k:'A', text:'老實說最近沒有，我身邊的事大致都還在正軌上'},
      {k:'B', text:'有過。後來它真的就那樣壞掉了，沒有轉圜'},
      {k:'C', text:'有，但我還在裡面撐著，不想承認它沒救了'},
      {k:'D', text:'我不確定，或者我現在說不出口'}
    ],
    responses:{
      A:'日子在正軌上，是可以老實說的，不用為了配合這一章硬找一件壞事。但注意經文的順序：它先把整個局面寫完——罪惡很大、終日都是惡——然後才寫「惟有挪亞」。挪亞的平安不是他身邊沒有壞事，是他在一片壞掉的局面中間被看見。你現在的平順，很可能就在某個人正看著沒救的事的旁邊。今天想一個正在那種處境裡的人，問他一句：那件事，後來怎麼樣了？然後聽他說完。',
      B:'有些事真的就壞掉了，沒有翻轉。這一章也沒有假裝那不痛——它說神心中憂傷。你為那件事難過，不是軟弱，是跟神同一個方向。那件事過去了，難過不必跟著過去。它可以留著——神自己也沒有把憂傷從這一章裡刪掉。',
      C:'還在裡面撐著，不肯說沒救——這不是逞強，很多時候是因為你還在意。這一章讓人喘不過氣的地方，是連神都說「盡頭已經來到」；可是就在那裡，經文寫了「惟有」。不是情況變好了，是有一個人被看見了。你不必今天決定撐或放。今天只做一件事：跟祂說，我還在裡面，祢看得見我嗎？',
      D:'說不出口沒關係。這一章讀起來本來就重，讀完不想說話是正常的。經文自己在這裡也沒有多說什麼——在一大段壞掉的敘述中間，它只安靜地記了一句：惟有挪亞在耶和華眼前蒙恩。那一句不需要你回應，它只是在那裡。今天不用回答任何問題，讀到這裡就可以了。'
    },
    reflectionTitle:'惟有',
    reflection:'創世記第六章把世界的狀況寫到底：人在地上罪惡很大，終日所思想的盡都是惡；地上滿了強暴，凡有血氣的人都敗壞了行為。神看見了——經文說祂後悔造人在地上，心中憂傷。這一章不軟化，也不解釋洪水的範圍或那些難解的名詞（「神的兒子們」是誰，歷來有不同的理解）；它只忠實記下神的反應：祂會為壞掉的事動心，然後祂說出盡頭。可是就在宣告除滅的那一段，經文寫了一個「惟有」：惟有挪亞在耶和華眼前蒙恩。不是世界變好了，是在整個壞掉的世界裡，神的眼睛停在一個人身上。\n\n你心裡有沒有一件你已經判定「沒救了」的事？今天不用急著翻案。只把它放在神眼前，問祂一句：在這件事裡，祢的眼睛停在哪裡？',
    baseItem:{emoji:'🚶', name:'與神同行的義人', desc:'「挪亞的後代記在下面。挪亞是個義人，在當時的世代是個完全人。挪亞與神同行。」', slot:'body'},
    bonusItem:{emoji:'🤝', name:'我卻要與你立約', desc:'「我卻要與你立約；你同你的妻，與兒子兒婦，都要進入方舟。」', slot:'hand'}
  },
  {
    chapter:'GEN7', sceneEmoji:'🚪', readTime:4,
    guide:{
      intro:'洪水來了。這一章幾乎全是動作與數字：七天、四十晝夜、六百歲、二月十七日、一百五十天；進方舟的名單一對一對地數過去。然後水勢浩大，天下的高山都淹沒了，凡在旱地上、鼻孔有氣息的生靈都死了，只留下方舟裡的。中間有一句很短的話：耶和華就把他關在方舟裡頭。',
      outline:[
        {nodes:'1-5節', text:'耶和華對挪亞說：你和你的全家都要進入方舟。潔淨的畜類帶七公七母，不潔淨的帶一公一母；再過七天，要降雨四十晝夜。挪亞就遵著所吩咐的行了。'},
        {nodes:'6-16節', text:'洪水氾濫那年挪亞六百歲。他和妻子、兒子、兒婦，以及各從其類的活物，一對一對地進入方舟。二月十七日，大淵的泉源裂開，天上的窗戶敞開。耶和華就把他關在方舟裡頭。 ✦'},
        {nodes:'17-24節', text:'水往上長，方舟從地上漂起；天下的高山都淹沒了，凡在地上有血肉的、所有的人，都死了——只留下挪亞和那些與他同在方舟裡的。水勢浩大，在地上共一百五十天。'}
      ],
      focus:'今天聚焦在16節——關門這個動作，經文寫得很清楚是誰做的。'
    },
    verse:'「凡有血肉進入方舟的，都是有公有母，正如神所吩咐挪亞的。耶和華就把他關在方舟裡頭。」',
    verseRef:'—— 創世記 7:16',
    scene:'門關上之後，裡面的人看不到外面。外面是四十晝夜的大雨，是淹過高山的水，是這一章不肯省略的死亡。裡面是一個密閉的空間，和一句短短的記載：門不是挪亞自己關的，是耶和華把他關在方舟裡頭。保護與困住，在這裡是同一個動作。',
    q:'你有沒有被關在一個你沒選的處境裡——出不去，也看不到外面怎麼了——那是什麼感覺？',
    choices:[
      {k:'A', text:'悶。我知道這樣可能是對我好，但我就是很想出去'},
      {k:'B', text:'害怕。我聽得見外面的聲音，卻完全不知道會怎樣'},
      {k:'C', text:'有點安心，說出來怪怪的——至少在裡面不用面對外面'},
      {k:'D', text:'我現在就在裡面，還說不清楚那是什麼感覺'}
    ],
    responses:{
      A:'想出去是很正常的反應。這一章沒說方舟裡面舒服，它只記下一件事：門是關上的，而且不是挪亞自己關的。我們不替神解釋你現在的處境是什麼、為什麼——經文沒說，我們就不說。但你可以把那個畫面帶進禱告。今天只說一句：我很想出去，祢知道我在裡面。',
      B:'聽得見外面、卻不知道會怎樣——這一章就是寫在這種處境裡的。經文沒有省略外面的事：四十晝夜的雨，淹沒高山的水，所有的人都死了。它不軟化。可是它也記下了：門是耶和華關的。害怕不需要先處理掉才能禱告。今天就把害怕原樣交出去：我很怕。祢在門的這一邊嗎？',
      C:'說出來怪怪的，但這一點也不怪。被關住的另一面就是被保護——經文把這兩件事寫成同一個動作：耶和華就把他關在方舟裡頭。你不需要為「鬆了一口氣」感到抱歉。這一章也沒有要挪亞在裡面做什麼；門關上之後，經文只寫水怎麼漲——裡面的人，就是被留在裡面。安心，在這裡是被允許的。',
      D:'還在裡面、說不清楚——那就先不用說清楚。這一章給的也不是解釋，是一個很短的句子：耶和華就把他關在方舟裡頭。經文沒有寫挪亞在裡面的感覺，沒有寫他說了什麼，只寫了門是誰關的。你不必知道這件事對你的意思是什麼，也不必現在判斷它是保護還是困住。說不清楚的時候，經文也是允許的——它自己就留了很多空白。'
    },
    reflectionTitle:'關門的手',
    reflection:'創世記第七章的節奏是清單與數字：七公七母、一公一母，四十晝夜，六百歲，二月十七日，一百五十天。經文用近乎記帳的方式，把進方舟的一一數過；然後用同樣平靜的筆，記下外面發生的事——水勢比山高過十五肘，凡在旱地上、鼻孔有氣息的生靈都死了。這是全本聖經最大規模的審判之一，經文沒有降低它的重量。在這一切之間，第16節有一個很容易讀過去的動作：耶和華就把他關在方舟裡頭。門不是挪亞自己關的。關門的那隻手，是神的。\n\n你現在有沒有一扇你沒有選擇、是別人替你關上的門？今天不急著判斷那是保護還是困住。只在門的這一邊，跟祂說一句話。',
    baseItem:{emoji:'🛶', name:'進入方舟', desc:'「挪亞就同他的妻和兒子兒婦都進入方舟，躲避洪水。」', slot:'hand'},
    bonusItem:{emoji:'🌊', name:'從地上漂起', desc:'「洪水氾濫在地上四十天，水往上長，把方舟從地上漂起。」', slot:'bg'}
  },
  {
    chapter:'GEN8', sceneEmoji:'🕊️', readTime:4,
    guide:{
      intro:'水停了，但退得很慢。這一章的時間感很長：一百五十天，七月十七日，十月初一日，又過了四十天，七天，又七天，正月初一日，二月二十七日。挪亞放出烏鴉，放出鴿子，等，再等。整章的第一句話就是轉折點：神記念挪亞。',
      outline:[
        {nodes:'1-5節', text:'神記念挪亞和方舟裡的一切活物。神叫風吹地，水勢漸落；泉源與窗戶閉塞，大雨止住了。方舟停在亞拉臘山上；十月初一日，山頂都現出來了。 ✦'},
        {nodes:'6-14節', text:'挪亞開了窗戶，放出烏鴉、放出鴿子。鴿子找不著落腳之地就回來，挪亞伸手把牠接進方舟；七天後再放，鴿子嘴裡叼回一個橄欖葉子；又七天，鴿子不再回來。到二月二十七日，地就都乾了。'},
        {nodes:'15-19節', text:'神對挪亞說：你和你的妻子、兒子、兒婦都可以出方舟。於是一家人和各類活物都出了方舟。'},
        {nodes:'20-22節', text:'挪亞為耶和華築壇獻燔祭。耶和華心裡說：不再因人的緣故咒詛地，也不再像這一次一樣滅各種活物；地還存留的時候，稼穡、寒暑、冬夏、晝夜就永不停息。'}
      ],
      focus:'今天聚焦在第1節——在漫長的等待開始之前，經文先記下了誰先動。'
    },
    verse:'「神記念挪亞和挪亞方舟裡的一切走獸牲畜。神叫風吹地，水勢漸落。」',
    verseRef:'—— 創世記 8:1',
    scene:'方舟裡面沒有窗外的消息，只有時間：一百五十天，再四十天，再七天，再七天。鴿子飛出去，又回來；飛出去，叼回一片葉子；再飛出去，就不回來了。這一章把等待寫得很長。可是它的第一句話不是「水退了」，而是「神記念挪亞」。',
    q:'你有沒有覺得自己被忘記過——禱告很久沒有回應、一個處境拖了很久、沒有人問起你？現在有沒有這種感覺？',
    choices:[
      {k:'A', text:'有過。後來過去了，但那段日子我記得很清楚'},
      {k:'B', text:'現在沒這種感覺——倒是想到，可能有人正在等我想起他'},
      {k:'C', text:'我不覺得被人忘記，但我常懷疑神是不是把我忘了'},
      {k:'D', text:'我現在就是這樣，還沒過去'}
    ],
    responses:{
      A:'記得很清楚，是因為那段日子真的很長。這一章也不假裝等待很短——數字一個接一個，鴿子放出去又回來。但經文把「神記念挪亞」放在最前面，在水退之前、在鴿子回來之前。經文沒有說你那段日子裡發生了什麼，它說的是神是怎樣的神：記念，是祂先動的。這一節，你是後來才讀到的。記得的人是你，記念的是神——兩件事，發生在不同的時間點。',
      B:'從等待的另一頭讀這一章，會看見不同的東西。經文把「神記念挪亞」放在第一句，在水退之前、鴿子回來之前——記念是先動的那一方做的事，方舟裡的人只能等。經文沒有寫挪亞知不知道自己被記念了；他大概不知道。你剛剛想到的那個人，也大概不知道你想到他。今天就讓他知道：一則訊息、一通電話，不用理由，就說我想到你。',
      C:'懷疑神忘了你——這比很多表面的信心都誠實。經文沒有寫挪亞在方舟裡想什麼，也沒有寫他有沒有懷疑；它只寫「神記念挪亞」，而且寫在第一句。記念這件事不是人提醒神的，是神先做的。你的懷疑不會取消那一句。今天可以連懷疑一起帶過去：我不確定祢還記得我。如果祢記得，讓我知道。',
      D:'還沒過去——那我們就不假裝它過去了。這一章最長的部分就是等待，而且是不知道還要等多久的等待。經文在那段等待的最前面放了一句話：神記念挪亞。它不是說「很快就好了」，它是說：在水還沒退的時候，神先動了。你不用撐、不用走出來，也不用現在就信這句話。它就在第1節，等你哪一天想回來看的時候，它還在那裡。'
    },
    reflectionTitle:'記念',
    reflection:'創世記第八章的主角是時間。一百五十天，七月十七日，十月初一日，四十天，七天，再七天，正月初一日，二月二十七日——經文一個日期一個日期地記，等待被寫得一點也不短。烏鴉飛來飛去；鴿子找不著落腳之地回來了，挪亞伸手把牠接進方舟；再放，叼回一個新擰下來的橄欖葉子；再放，就不回來了。而這一切的最前面，是第1節：神記念挪亞。不是挪亞提醒神，不是他做了什麼才被想起；記念的主詞是神，祂先動，然後風才吹、水才落。經文在這裡沒有承諾等待會很短，它只說清楚了誰先動。\n\n你現在正在等什麼？如果「神記念」是這段等待的第一句，而不是最後一句，今天你想對祂說什麼？',
    baseItem:{emoji:'🫴', name:'接進方舟', desc:'「但遍地上都是水，鴿子找不著落腳之地，就回到方舟挪亞那裡，挪亞伸手把鴿子接進方舟來。」', slot:'hand'},
    bonusItem:{emoji:'🌿', name:'新擰下來的橄欖葉子', desc:'「到了晚上，鴿子回到他那裡，嘴裡叼著一個新擰下來的橄欖葉子，挪亞就知道地上的水退了。」', slot:'hat'}
  },
  {
    chapter:'GEN9', sceneEmoji:'🌈', readTime:5,
    guide:{
      intro:'出了方舟之後，神先賜福、立規矩，然後立約。約的內容是：凡有血肉的，不再被洪水滅絕；記號是雲彩中的虹。這個約是神自己設立、自己記念的，經文沒有要挪亞先做什麼。章末記下了挪亞醉酒、含看見父親赤身，以及挪亞醒後說的話——人物的失敗，經文沒有美化。',
      outline:[
        {nodes:'1-7節', text:'神賜福給挪亞和他的兒子：要生養眾多，遍滿了地。活物可以作食物，但肉帶著血不可吃；凡流人血的，他的血也必被人所流，因為神造人是照自己的形像造的。'},
        {nodes:'8-17節', text:'神與挪亞、他的後裔，並一切活物立約：不再有洪水毀壞地。神把虹放在雲彩中作為記號；雲彩蓋地、虹現出來的時候，神便記念這約。 ✦'},
        {nodes:'18-29節', text:'挪亞作起農夫，栽了葡萄園，喝醉了，在帳棚裡赤著身子。含看見父親赤身，告訴弟兄；閃和雅弗倒退著進去給父親蓋上。挪亞醒後咒詛迦南、稱頌閃的神、祝福雅弗——為什麼受咒詛的是迦南，歷來有不同的理解，經文沒有說明。挪亞又活了三百五十年，就死了。'}
      ],
      focus:'今天聚焦在8到17節——這個約是誰立的、對誰立的、要求對方先做什麼。'
    },
    verse:'「我把虹放在雲彩中，這就可作我與地立約的記號了。」',
    verseRef:'—— 創世記 9:13',
    scene:'洪水剛過，地還是濕的。神對一家人說話，內容不是條件，是承諾：我與你們立約，不再有洪水毀壞地。然後祂指著雲彩說，記號在那裡——虹。記號是祂放的，記念的也是祂；這一段從頭到尾，沒有一句「你們要先做到什麼」。',
    q:'有沒有一件事，是對方先向你伸出手，而你什麼都還沒做、也還沒證明什麼？那是什麼感覺？',
    choices:[
      {k:'A', text:'有。我記得那一刻，我幾乎不敢接'},
      {k:'B', text:'有，但我後來一直覺得欠對方，想辦法要還'},
      {k:'C', text:'我想不起來。我習慣的是先做到，才有人對我好'},
      {k:'D', text:'老實說，不用先做什麼的關係，我不太相信真的存在'}
    ],
    responses:{
      A:'不敢接，是因為知道自己沒有付出什麼。這一章的約也是這樣來的：神先說「我與你們立約」，然後自己把記號放在雲彩中。經文沒有記挪亞回答了什麼——重點不在回答，在誰先開口。今天可以把那一刻再想起來一次，然後跟祂說：那隻先伸過來的手，我想接住。',
      B:'覺得欠、想還——很多人在恩典面前的第一個反應就是這個。可是這一章的約有一個細節：記念的是神（「我便記念」），看見虹的也是神（「我看見」）。祂沒有把「記得這個約」的責任放在人身上。你不用急著還。記號掛在雲彩中，不是掛在你的帳上。那種感覺也許不會一下子消失，沒關係——它影響的是你的心情，不是約本身。',
      C:'先做到才有人對你好——這可能是你從小學會的規則，它不是你的錯。只是這一章的約裡沒有條件句：經文沒有寫「你們若怎樣，我才怎樣」。神先賜福、先立約、先把記號放上去。你不用馬上相信這套順序，今天只試著讀一遍第13節，然後問祂一句：這個順序，也適用於我嗎？',
      D:'不太相信——這很誠實，而且說不定是因為你被辜負過。這一章不要求你先相信；它只是記下一個事實：有一個約，記號是神放的，記念的是神，對象包括「一切有血肉之物」，約本身沒有附條件。信不信得過，可以慢慢來。被辜負過的人對「不用先做什麼」保持懷疑，是合理的自我保護；經文沒有因此把這個約收回去——虹還是放在雲彩中。你可以先只是看著它。'
    },
    reflectionTitle:'記號',
    reflection:'創世記第九章的約，方向很清楚：「我與你們和你們的後裔立約」——是神開口，對挪亞一家、對一切活物、對地。內容是不再有洪水毀壞地；記號是虹，「我把虹放在雲彩中」；記念的也是神，「我便記念我與你們和各樣有血肉的活物所立的約」。整段經文沒有一句「你們若怎樣」。約是單向的：祂立、祂放、祂記得。在這一段裡，挪亞一句話也沒有說。而同一章的後半，經文沒有替挪亞遮掩——他醉了，赤著身子，醒來之後說了咒詛的話。人物的失敗和神所稱的「永約」寫在同一章裡。\n\n你習慣把神想成一個需要你先做到什麼的對象嗎？今天讀第13節的時候，試著把自己放在「被立約的一方」，而不是「被審查的一方」——那會改變你想對祂說的第一句話嗎？',
    baseItem:{emoji:'🪧', name:'立約的記號', desc:'「神對挪亞說：「這就是我與地上一切有血肉之物立約的記號了。」」', slot:'hat'},
    bonusItem:{emoji:'☁️', name:'我便記念', desc:'「我使雲彩蓋地的時候，必有虹現在雲彩中，我便記念我與你們和各樣有血肉的活物所立的約，水就再不氾濫、毀壞一切有血肉的物了。」', slot:'bg'}
  },
  {
    chapter:'GEN10', sceneEmoji:'🗺️', readTime:4,
    guide:{
      intro:'這一章沒有故事，只有名字：挪亞三個兒子的後代，幾十個人名、族名、地名，一個接一個。經文在每一支後面加上差不多的結語——各隨他們的宗族、方言，所住的地土、邦國。這份名單裡你可能一個都不認識，但經文把他們每一個都記了下來。',
      outline:[
        {nodes:'1-5節', text:'雅弗的後代：歌篾、瑪各、瑪代、雅完、土巴、米設、提拉，再往下一代。這些人的後裔將各國的地土、海島分開居住，各隨各的方言、宗族立國。'},
        {nodes:'6-20節', text:'含的後代：古實、麥西、弗、迦南。其中記了寧錄，他國的起頭是巴別等城，後來往亞述去建造尼尼微；迦南的諸族和境界也列在這裡。結語：各隨他們的宗族、方言，所住的地土、邦國。'},
        {nodes:'21-31節', text:'閃的後代：以攔、亞述、亞法撒、路德、亞蘭，往下到希伯，再到法勒與約坍。結語同樣是：各隨他們的宗族、方言，所住的地土、邦國。'},
        {nodes:'32節', text:'這些都是挪亞三個兒子的宗族，各隨他們的支派立國。洪水以後，他們在地上分為邦國。 ✦'}
      ],
      focus:'今天聚焦在32節——整章名單走完之後的結語：分為邦國，而每一支都被記了下來。',
      hard:[
        '幾十個人名、族名、地名，一個都不認識是正常的：這章在做的是「把洪水後的全人類都記下來」，不是要你背。',
        '每一支結尾那句「各隨他們的宗族、方言……」重複出現，是分段記號；看到它就知道換一支了。',
      ]
    },
    verse:'「這些都是挪亞三個兒子的宗族，各隨他們的支派立國。洪水以後，他們在地上分為邦國。」',
    verseRef:'—— 創世記 10:32',
    scene:'這一章讀起來像在翻一本族譜：誰生誰，誰的兒子是誰，住在哪裡。沒有對話，沒有情節。可是這些名字沒有被省略成「等等」，經文一個一個寫下來，然後在每一支後面說：各隨他們的宗族、方言，所住的地土、邦國。名單裡沒有一個是你認識的人，但每一個都有名字。',
    q:'這份名單裡沒有一個你認識的名字，但經文把他們都寫了下來。你有沒有覺得自己太渺小、太普通，不值得被記住？',
    choices:[
      {k:'A', text:'常常。我做的事沒有人看見，也不會有人記得'},
      {k:'B', text:'有時候。在人多的地方、在教會裡，我覺得自己只是個數字'},
      {k:'C', text:'以前會，現在比較不會了——但偶爾還是會冒出來'},
      {k:'D', text:'老實說，我不確定自己想不想被記住'}
    ],
    responses:{
      A:'沒有人看見、不會有人記得——這種感覺很重，而且常常是事實：人真的會忘。這一章有趣的地方在於，它是一份連讀經的人都會想跳過的名單；可是經文沒有跳過，一個名字一個名字寫下來，每一支後面還寫上他們住哪裡、說什麼話。被記住，在這裡不是因為做了什麼大事，是因為有名字。今天可以跟祂說一次：我的名字，祢記得嗎？',
      B:'在人群裡覺得自己只是個數字——在教會裡有這種感覺，尤其難說出口。第十章的名單裡，大部分人也只出現這一次，沒有故事，沒有台詞。可是他們不是數字，他們是名字；三支後面都各有一句結語，宗族、方言、地土、邦國，一支都沒少。今天散會的時候，或是在人群裡的時候，試著在心裡對祂說：這裡這麼多人，祢知道我叫什麼名字。',
      C:'偶爾冒出來，是正常的；那個念頭不會一次就消失。這一章沒有什麼安慰的話，它只是很安靜地把名字寫完——幾十個名字，一個都沒跳過。它給的不是一句鼓勵，是一個事實：被記下來的人，多半沒做過什麼值得寫進故事的事。下次那個念頭冒出來的時候，不用趕它走。名單裡的人，也沒有一個是為自己爭取過才被寫進去的。',
      D:'不確定想不想被記住——有時候被記住也是一種壓力，或是以前被記住的方式並不好。這份名單裡的人幾乎沒有評語，只是被寫下來：叫什麼，從誰而出，住在哪裡。沒有分數，沒有排名，也沒有人被要求表態。你可以先不決定想不想。這一章的名單不催人，它只是安安靜靜地在那裡——被記住這件事，在這裡不需要你先同意。'
    },
    reflectionTitle:'有名字',
    reflection:'創世記第十章通常被叫作「列國表」。它沒有敘事，從雅弗、含、閃三支往下數，一個名字一個名字，一座城一座城；每一支數完，經文都加一句結語：各隨他們的宗族、方言，所住的地土、邦國。這些名字與後世哪些民族、哪些地方對應，歷來有很多推論，經文本身沒有畫那張地圖——它只做了一件事：把名字記下來。沒有一個被省略成「等等」，幾乎沒有一個附帶評語。在洪水之後，地上重新分為邦國，而經文選擇用一份名單告訴我們：萬族從一開始就在神的記載裡。\n\n如果你的名字也在一份這樣的名單上——沒有事蹟，沒有評語，只是被記下來——那對你來說夠嗎？今天試著對祂說：祢記下我的名字，這件事我想先收下。',
    baseItem:{emoji:'📖', name:'後代記在下面', desc:'「挪亞的兒子閃、含、雅弗的後代記在下面。洪水以後，他們都生了兒子。」', slot:'hand'},
    bonusItem:{emoji:'🏝️', name:'各國的地土、海島', desc:'「這些人的後裔將各國的地土、海島分開居住，各隨各的方言、宗族立國。」', slot:'bg'}
  },
  {
    chapter:'GEN11', sceneEmoji:'🗼', readTime:4,
    guide:{
      intro:'洪水之後，人類聚在示拿平原，要建城造塔「傳揚我們的名，免得我們分散」。耶和華下來變亂口音，人就停工分散，那城名叫巴別。下半章突然安靜下來：一份閃的家譜，一個名字一個名字，數到亞伯蘭——鏡頭從全人類，收窄到一家人。',
      outline:[
        {nodes:'1-4節', text:'天下人口音一樣，往東遷到示拿平原。他們燒磚造城造塔，塔頂通天，為要傳揚自己的名，免得分散在全地上。'},
        {nodes:'5-9節', text:'耶和華降臨察看，變亂他們的口音，使言語彼此不通；人停工分散，那城名叫巴別。 ✦'},
        {nodes:'10-26節', text:'閃的後代記在下面：從閃、亞法撒一路往下，數到他拉生亞伯蘭、拿鶴、哈蘭。'},
        {nodes:'27-32節', text:'他拉帶著亞伯蘭、羅得與撒萊出迦勒底的吾珥，要往迦南地去；走到哈蘭就住下，他拉死在哈蘭。撒萊不生育，沒有孩子。'}
      ],
      focus:'今天聚焦在造塔的動機——「傳揚我們的名，免得我們分散」背後，那份怕被沖散、怕被忘記的焦慮。'
    },
    verse:'「他們說：「來吧！我們要建造一座城和一座塔，塔頂通天，為要傳揚我們的名，免得我們分散在全地上。」」',
    verseRef:'—— 創世記 11:4',
    scene:'一群人在平原上燒磚，彼此說：來吧，建城造塔，塔頂通天，傳揚我們的名。動機讀起來不太像誇耀，更像害怕——怕散掉、怕沒沒無聞。神下來變亂口音，塔停在半空，人散開了。然後故事忽然轉成一份安靜的家譜，一個名字接一個名字，數到一個叫亞伯蘭的人。',
    q:'「為要傳揚我們的名，免得我們分散」——造塔的人怕的其實是被忘記。你有沒有過那種焦慮：如果不做出一點成績，自己好像就會被忘記？',
    choices:[
      {k:'A', text:'有，而且很深。我常覺得要一直有表現，別人才會記得我'},
      {k:'B', text:'以前很在意，這幾年已經放下，現在做事不太看誰在看'},
      {k:'C', text:'老實說沒這種焦慮，我做事不太在意有沒有人記得'},
      {k:'D', text:'老實說，我反而是那種躲起來、不想被看見的人'}
    ],
    responses:{
      A:'「要一直有表現，別人才會記得我」——照這句話活，人會很累，因為表現是會斷的。巴別塔造到一半就停了；而上一章那份名單裡被記下來的人，一件事蹟都沒有。在神這裡，被記得跟表現從來不掛鉤。今天可以試著問祂一句平常不敢問的：如果我什麼都不做，祢還記得我嗎？',
      B:'放下了，是走過一段路才到得了的位置，值得記一筆。注意經文的寫法：塔停了、人散了，經文一句都沒寫這些人後來怎麼樣，倒是花了整段篇幅寫一份名單——閃的後代，一個一個名字。被記下來的不是蓋塔的人，是過日子的人。你既然已經不看誰在看，今天可以做一件只有自己知道的事：把它做好，然後不告訴任何人。',
      C:'不在意被記得，是一種自由，也值得珍惜。不過注意這章的鏡頭：塔停在半空之後，經文接著寫的是一份家譜——一群沒有事蹟、只有名字的人，被一個一個記下來。神記人，不看成績。你既然不需要蓋塔，就有餘裕去做記名字的那一個：今天想一個平常沒什麼成績、常被略過的人，叫他的名字，跟他說一句話。',
      D:'躲起來不想被看見——這跟造塔看起來相反，其實常常是同一種怕，只是方向不同：怕被看見之後不夠好。名單裡的人沒有一個是自己爭取曝光才被寫進去的，他們只是被寫下來。你不需要先變得敢站出來。今天可以只做一件最小的事：對祂說，我在這裡。',
    },
    reflectionTitle:'誰的名',
    reflection:'巴別塔常被讀成人的驕傲，但經文記下的動機還有後半句——「免得我們分散在全地上」。那是怕。人拿磚和石漆，想把自己的名字固定在一座塔上；神變亂口音，塔停了，人散了。然後經文接上一份安靜的家譜，從閃一路數到亞伯蘭。下一章，神要對這個人說：我必叫你的名為大。人自己蓋的名沒有站住，神要給的名，還在後面。\n\n你現在最想被誰記得？那個「怕被忘記」的地方，今天可以直接攤在祂面前——不需要先蓋好什麼，才來見祂。',
    baseItem:{emoji:'🧱', name:'燒透的磚', desc:'「他們彼此商量說：「來吧！我們要做磚，把磚燒透了。」他們就拿磚當石頭，又拿石漆當灰泥。」', slot:'hand'},
    bonusItem:{emoji:'🧭', name:'往迦南去的路', desc:'「他拉帶著他兒子亞伯蘭和他孫子哈蘭的兒子羅得，並他兒婦亞伯蘭的妻子撒萊，出了迦勒底的吾珥，要往迦南地去；他們走到哈蘭，就住在那裡。」', slot:'bg'}
  },
  {
    chapter:'GEN12', sceneEmoji:'🏕️', readTime:4,
    guide:{
      intro:'神呼召七十五歲的亞伯蘭離開本地、本族、父家，往未知之地去，並應許：地上的萬族都要因你得福。他去了——卻在饑荒中下埃及，因為怕死，把妻子說成妹子。神介入，把人和應許都保住了。',
      outline:[
        {nodes:'1-3節', text:'呼召與應許：離開，往我所要指示你的地去；我必賜福給你，叫你的名為大，萬族都要因你得福。 ✦'},
        {nodes:'4-9節', text:'亞伯蘭照著吩咐動身，帶撒萊與羅得進迦南；神顯現重申應許，他在示劍與伯特利築壇，求告耶和華的名。'},
        {nodes:'10-16節', text:'那地遭遇大饑荒，亞伯蘭下埃及暫居；因怕被殺，要撒萊自稱是他的妹子。撒萊被帶進法老的宮。'},
        {nodes:'17-20節', text:'耶和華降大災與法老全家；法老質問亞伯蘭，把他和妻子並所有的都送走了。'}
      ],
      focus:'今天聚焦在神的應許——以及應許在人跌倒之後，仍然沒有被收回。'
    },
    verse:'「我必叫你成為大國。我必賜福給你，叫你的名為大；你也要叫別人得福。」',
    verseRef:'—— 創世記 12:2',
    scene:'一個七十五歲的人聽見一句話：離開本地、本族、父家，往我所要指示你的地去。他真的去了。可是新的地方迎接他的是饑荒；他逃到埃及，又因為害怕，把妻子說成妹子。這位剛被應許要使萬族得福的人，第一站就跌倒了。把事情接住的不是他，是神。',
    q:'亞伯蘭剛領受呼召，就在第一個難關因為害怕說了謊。回頭看你自己：你有沒有在很想好好跟隨神的時候，還是做了讓自己失望的事？',
    choices:[
      {k:'A', text:'有，而且不只一次。我常懷疑神還要不要用我'},
      {k:'B', text:'有。那件事我到現在都不太敢想'},
      {k:'C', text:'有，但後來經歷過修復，現在比較能回頭看它了'},
      {k:'D', text:'老實說，我更怕的是連「想好好跟隨」的心都快沒有了'}
    ],
    responses:{
      A:'「神還要不要用我」——亞伯蘭大概也這樣想過。但看這一章的結構：說謊的是亞伯蘭，出手的是神；最後連人帶財物都被送回來。應許沒有因為他搞砸而作廢，因為應許從頭到尾不是靠他的表現立的。今天跟祂說一句就好：我又搞砸了，但我不想走掉。',
      B:'不太敢想的那件事，今天也不用逼自己攤開。值得注意的是，經文對亞伯蘭的謊一句評語都沒有：沒有寫「他犯了大錯」，只是記下神怎麼把事情接住。也許你需要的第一步不是重新檢討那件事，而是知道：它沒有取消你。今天可以只說一句：那件事，祢都知道。',
      C:'經歷過修復、能回頭看了——這是恩典留下的疤，不再流血，但記得住事。亞伯蘭後來回到伯特利起先築壇的地方，重新求告耶和華的名；回得去的路一直在。今天可以為那條「回得去的路」謝謝祂，也想一個還在半路上的人，為他禱告一句。',
      D:'連想跟隨的心都快沒了——這比跌倒更累，因為連站起來的理由都模糊了。那就注意呼召的順序：不是亞伯蘭先有一顆火熱的心，是神先開口。心冷掉的時候，應許還是神在拿著，不是你。今天不用擠出熱情，只要不掛電話——跟祂說：我還在聽。',
    },
    reflectionTitle:'約還在',
    reflection:'創世記十二章是整本聖經的樞紐之一：神揀選一個人，為要使地上萬族得福。上一章，人自己蓋塔傳名，失敗了；這一章，神說「我必叫你的名為大」。但敘事毫不遮掩地接著記下：這位蒙召的人，在第一個考驗面前就靠說謊自保。經文不評論，只讓兩件事並排站著——人的軟弱，和沒有被收回的應許。\n\n有沒有一個你覺得「搞砸了、所以大概不算數了」的呼召或託付？今天重新拿出來看一眼，然後問一個問題：取消它的，是神，還是你自己的羞愧？',
    baseItem:{emoji:'🪨', name:'起先築的壇', desc:'「耶和華向亞伯蘭顯現，說：「我要把這地賜給你的後裔。」亞伯蘭就在那裡為向他顯現的耶和華築了一座壇。」', slot:'hand'},
    bonusItem:{emoji:'🌄', name:'指示你的地', desc:'「你要離開本地、本族、父家，往我所要指示你的地去。」', slot:'bg'}
  },
  {
    chapter:'GEN13', sceneEmoji:'🐑', readTime:3,
    guide:{
      intro:'亞伯蘭與羅得都富足到那地容不下，兩家牧人相爭。亞伯蘭把先選權讓給姪兒；羅得挑走約旦河滋潤的全平原，漸漸挪到所多瑪。羅得離開之後，神要亞伯蘭舉目向東西南北觀看，把全地和無數的後裔應許給他。',
      outline:[
        {nodes:'1-4節', text:'亞伯蘭從埃及上來，回到伯特利起先築壇的地方，又在那裡求告耶和華的名。'},
        {nodes:'5-7節', text:'兩家財物甚多，那地容不下；亞伯蘭的牧人和羅得的牧人相爭。'},
        {nodes:'8-13節', text:'亞伯蘭說：你我不可相爭，因為我們是骨肉。他讓羅得先選；羅得選了全平原，漸漸挪移帳棚直到所多瑪。 ✦'},
        {nodes:'14-18節', text:'羅得走後，耶和華對亞伯蘭說：舉目向東西南北觀看，凡你所見的地我都要賜給你和你的後裔，你的後裔要如地上的塵沙。'}
      ],
      focus:'今天聚焦在「讓」——先選權讓出去之後，神才開口。'
    },
    verse:'「遍地不都在你眼前嗎？請你離開我：你向左，我就向右；你向右，我就向左。」',
    verseRef:'—— 創世記 13:9',
    scene:'兩家的牛羊多到土地容不下，牧人吵了起來。照輩分，亞伯蘭可以先選；他卻把選擇權整個讓出去：你向左，我就向右。羅得舉目一看，挑走了最滋潤的平原。然後——是在羅得離開之後——神才對亞伯蘭說：舉目觀看，凡你所見的地，我都要賜給你。',
    q:'讓出去之後，對方拿走了最好的那塊——你有沒有過這種經驗？當下你的心裡比較靠近哪一種？',
    choices:[
      {k:'A', text:'不甘心，覺得自己虧了，好幾天都放不下'},
      {k:'B', text:'表面說沒關係，其實一直記著'},
      {k:'C', text:'真的可以放下，因為知道自己要的不在那裡'},
      {k:'D', text:'老實說我很少讓——先搶先贏比較實際'}
    ],
    responses:{
      A:'不甘心是誠實的反應，不用假裝屬靈。注意這一章的時間差：神的應許是在羅得離開「以後」才來的；讓出去的當下，亞伯蘭手上什麼保證都沒有，那幾天的空是真的空。今天可以把那件放不下的事講給祂聽，講完加一句：我想學舉目，不想一直盯著被拿走的那塊。',
      B:'「表面沒關係、其實一直記著」是最消耗的一種，因為帳在心裡天天生利息。亞伯蘭沒有站在原地算帳——神叫他舉目看東西南北，他就把眼睛從「失去的那塊」挪開了。今天試著把記了很久的那筆帳跟祂交接：這筆先放祢那裡，我看不動了。',
      C:'讓得下，因為知道自己要的不在那裡——這種自由很珍貴。亞伯蘭讓得起，不是因為大方，是因為他的「得」不掛在這塊地上。可以想一想這份自由是怎麼來的，為它謝謝祂；也留意身邊有沒有人正在為被拿走的那塊難受——這週去陪他一下。',
      D:'「先搶先贏比較實際」——謝謝你說真話，多數時候世界確實是這樣運作的。這一章沒有罵這種活法，只是把另一種放在旁邊：有個人讓了，然後神叫他舉目。不用馬上改。今天可以只做一件事：想一個你最不想讓的場合，問問祂：在這裡讓，我是在怕失去什麼？',
    },
    reflectionTitle:'讓一步',
    reflection:'亞伯蘭與羅得分手，是聖經裡最早的「分家」故事之一。經文很小心地記下順序：先是亞伯蘭放棄先選權，羅得拿走了看起來最好的；然後，羅得離開之後，神才開口，把「舉目所見的一切地」給了那個讓的人。讓步的當下沒有掌聲，也沒有立刻的補償，中間有一段什麼都沒有發生的空白——信心多半就活在那段空白裡。\n\n你現在手上有沒有一塊正在計較的「被拿走的地」？把它說給祂聽。然後試著做亞伯蘭做的那個動作：舉目，從你所在的地方，往東西南北看一看。',
    baseItem:{emoji:'🕊️', name:'不相爭的話', desc:'「你我不可相爭，你的牧人和我的牧人也不可相爭，因為我們是骨肉。」', slot:'hand'},
    bonusItem:{emoji:'👣', name:'走遍這地', desc:'「你起來，縱橫走遍這地，因為我必把這地賜給你。」', slot:'bg'}
  },
  {
    chapter:'GEN14', sceneEmoji:'⚔️', readTime:5,
    guide:{
      intro:'四王與五王開戰，住在所多瑪的羅得被擄。亞伯蘭率家中三百一十八個壯丁連夜追擊，把人和財物全數奪回。回程遇上兩位王：撒冷王麥基洗德帶著餅和酒出來祝福，亞伯蘭獻上十分之一；所多瑪王要分財物給他，他連一根線、一根鞋帶都不拿。',
      outline:[
        {nodes:'1-12節', text:'四王戰五王，所多瑪淪陷，羅得和他的財物被擄去。'},
        {nodes:'13-16節', text:'亞伯蘭聽見姪兒被擄，率三百一十八人夜間分隊追擊，把被擄的一切都奪回來。'},
        {nodes:'17-20節', text:'撒冷王麥基洗德——至高神的祭司——帶著餅和酒出來迎接，為亞伯蘭祝福；亞伯蘭把所得的拿出十分之一給他。'},
        {nodes:'21-24節', text:'所多瑪王要把財物給亞伯蘭；亞伯蘭起誓：凡是你的東西，一根線、一根鞋帶都不拿，免得你說「我使亞伯蘭富足」。 ✦'}
      ],
      focus:'今天聚焦在兩種「得」的分別——從神領受的祝福坦然收下，會被人拿住把柄的好處分文不取。',
      hard:[
        '開頭的四王對五王、一串陌生的王名和地名（1-11 節）：只要抓到「羅得被擄」這一件事就夠了，後面才是重點。',
        '麥基洗德（18 節）突然出現又消失，這一章沒有再解釋他；希伯來書會回頭談他，這裡先照著讀。',
      ]
    },
    verse:'「凡是你的東西，就是一根線、一根鞋帶，我都不拿，免得你說：『我使亞伯蘭富足！』」',
    verseRef:'—— 創世記 14:23',
    scene:'一場古代的戰爭，把住在所多瑪的羅得捲了進去。亞伯蘭連夜帶人把他救回來。打完仗、最累的時刻，有一個人帶著餅和酒出來迎接——撒冷王麥基洗德，來歷幾乎沒有交代，做完祝福就退場。接著另一位王開出優渥的條件，亞伯蘭卻一口回絕：一根線、一根鞋帶都不拿。',
    q:'打完硬仗、最累的時候，有人帶著餅和酒出來迎接。你呢——最近一場「硬仗」之後，你是怎麼撐過來的？',
    choices:[
      {k:'A', text:'自己硬撐。我不太想麻煩別人'},
      {k:'B', text:'有人接住過我，現在想起來還是很感謝'},
      {k:'C', text:'沒有人發現我在打仗，我也沒有說'},
      {k:'D', text:'老實說我還在仗裡，還沒有「之後」'}
    ],
    responses:{
      A:'習慣硬撐的人，常常是因為以前開過口、沒被接住。看麥基洗德的做法：他什麼都沒問，就帶著餅和酒出來——有些接應不需要你先開口。今天練習一小步：下次有人遞東西給你，一杯水、一句慰問，先不要說「不用」，說「謝謝」。',
      B:'被接住過的記憶是資產，值得常常拿出來數。麥基洗德在故事裡出現得很突然，來歷不多說，祝福完就退場——很多接住過我們的人也是這樣，出現一下就走了。今天花一分鐘，為那個人的名字謝謝神；如果聯絡得上，傳個訊息讓他知道。',
      C:'在打仗、但沒有人發現——這可能是最孤單的一種。請注意：麥基洗德是「出來迎接」的，不是亞伯蘭去求來的；神的接應有時走在求助之前。今天先跟祂說出那場仗的名字——讓至少一位聽的人知道你在打仗。這是求助的第一步，也是最小的一步。',
      D:'還在仗裡——那現在最需要的不是檢討，是補給。麥基洗德帶的是餅和酒，最普通的東西，不是慶功宴。今天允許自己接受一份最普通的補給：好好吃一頓、睡一覺，然後跟祂說：仗還沒打完，求祢在中場接住我。',
    },
    reflectionTitle:'餅和酒',
    reflection:'這一章的前半是古代近東的戰報，王名地名密密麻麻；但敘事真正放慢的地方，是戰後的兩場相遇。先是麥基洗德——一位來歷幾乎不交代的祭司——帶著餅和酒出來迎接，為亞伯蘭祝福；然後是所多瑪王開出的條件，被亞伯蘭一口回絕：一根線、一根鞋帶都不拿。一收、一拒之間有一條清楚的線：從神來的，他全然領受；會讓人說「是我使你富足」的，他分文不取。\n\n看看你手上的「得」：哪些是可以坦然收下的餅和酒？有沒有哪一份好處，其實一直讓你覺得被誰拿住了？今天跟祂聊聊那一份。',
    baseItem:{emoji:'🍞', name:'餅和酒', desc:'「又有撒冷王麥基洗德帶著餅和酒出來迎接；他是至高神的祭司。」', slot:'hand'},
    bonusItem:{emoji:'✨', name:'至高神的祝福', desc:'「至高的神把敵人交在你手裡，是應當稱頌的！」', slot:'hat'}
  },
  {
    chapter:'GEN15', sceneEmoji:'🌌', readTime:4,
    guide:{
      intro:'神在異象中對亞伯蘭說「不要懼怕，我是你的盾牌」；亞伯蘭卻把積了很久的失望說出來：我連兒子都沒有。神帶他到外面數星星，「亞伯蘭信耶和華，耶和華就以此為他的義」。日落之後，冒煙的爐與燒著的火把獨自從劈開的祭牲中經過——立約的路，神自己走完。',
      outline:[
        {nodes:'1-6節', text:'神說不要懼怕；亞伯蘭直說失望：你還賜我甚麼呢？神領他出去數星星——後裔將如眾星。亞伯蘭信耶和華，耶和華就以此為他的義。 ✦'},
        {nodes:'7-11節', text:'亞伯蘭問「我怎能知道」；神吩咐預備祭牲，劈開擺列。'},
        {nodes:'12-16節', text:'沉睡與大黑暗中，神預告：後裔必寄居別人的地四百年，但必帶著許多財物出來；你必平安歸到列祖那裡。'},
        {nodes:'17-21節', text:'日落天黑，冒煙的爐與燒著的火把從肉塊中經過——當那日，耶和華與亞伯蘭立約。'}
      ],
      focus:'今天聚焦在亞伯蘭的誠實——失望先被接住，信心才長出來。'
    },
    verse:'「這事以後，耶和華在異象中有話對亞伯蘭說：「亞伯蘭，你不要懼怕！我是你的盾牌，必大大地賞賜你。」」',
    verseRef:'—— 創世記 15:1',
    scene:'神開口就說：不要懼怕，我是你的盾牌，必大大地賞賜你。亞伯蘭的回答卻不是感謝，而是一句積了很久的話：你還賜我甚麼呢？我連兒子都沒有。神沒有生氣，把他領到外面：向天觀看，數算眾星。之後，在日落的黑暗裡，冒煙的爐與燒著的火把獨自從劈開的祭牲中間經過。',
    q:'神說完「必大大賞賜你」，亞伯蘭第一句回話卻是失望。把真正的失望直接對神說出來——你做得到嗎？',
    choices:[
      {k:'A', text:'做不到。禱告的時候，我只敢說「該說的話」'},
      {k:'B', text:'偶爾會，但說完就後悔，怕不敬'},
      {k:'C', text:'會。我跟神吵過架，關係反而更真'},
      {k:'D', text:'我連自己在失望什麼，都還沒整理清楚'}
    ],
    responses:{
      A:'只敢說「該說的話」的禱告，久了會越來越薄，因為真正的你留在門外。亞伯蘭那句「你還賜我甚麼呢」幾乎是頂嘴，神卻沒有責備，反而帶他出去看星星——失望先被接住，應許才聽得進去。今天挑一件真的失望的事，用最直白的話跟祂說，不修飾。',
      B:'說完就後悔、怕不敬——但看神的反應：祂對亞伯蘭的頂嘴沒有發怒，是給了更具體的應許，然後經文記下「以此為他的義」。信心在這裡不是不懷疑，是把懷疑帶到祂面前，而不是帶去別的地方。下次那句真心話說出口之後，先不要急著道歉——停三秒，聽聽看。',
      C:'跟神吵過架、關係反而更真——這是詩篇的作者們都走過的路。注意第 6 節的位置：「亞伯蘭信耶和華」是記在他問完「你還賜我甚麼」之後的。誠實跟信心從來不是對立的。你的這段經驗，對還不敢誠實禱告的人很寶貴——找個機會，跟一個人分享一次。',
      D:'連失望是什麼都還沒整理清楚——那就從不整理開始。神帶亞伯蘭出去看星星的時候，沒有先要求他把問題想清楚。今天不用寫出條列式的禱告，可以只是出去走一圈，仰頭看一次天，跟祂說：我說不清楚，但祢都知道。',
    },
    reflectionTitle:'說出失望',
    reflection:'古代立約，雙方要從劈開的祭牲中間走過，意思近乎起誓：背約者就如此牲。但創世記十五章的立約現場，從肉塊中間經過的，只有冒煙的爐與燒著的火把——神臨在的記號；亞伯蘭沉沉睡著，一步都沒有走。這個約的成立與維持，從頭到尾押的是神自己。也許正因如此，這一章開頭，亞伯蘭才敢把「你還賜我甚麼呢」說出口——約的另一端，扛得住他的誠實。\n\n有沒有一句你在禱告裡繞開很久的真心話？今天把它說完。說完以後記得：算他為義的那一位，當時聽見的是一句頂嘴。',
    baseItem:{emoji:'⭐', name:'數不過來的星', desc:'「於是領他走到外邊，說：「你向天觀看，數算眾星，能數得過來嗎？」又對他說：「你的後裔將要如此。」」', slot:'bg'},
    bonusItem:{emoji:'🔥', name:'冒煙的爐與火把', desc:'「日落天黑，不料有冒煙的爐並燒著的火把從那些肉塊中經過。」', slot:'hand'}
  },
  {
    chapter:'GEN16', sceneEmoji:'🏜️', readTime:4,
    guide:{
      intro:'撒萊等不到孩子，把使女夏甲給亞伯蘭為妾——這是當時的辦法，經文照實記下，不等於認可。夏甲懷孕後主僕關係破裂，被苦待而逃進曠野。耶和華的使者在水泉旁遇見她、叫她的名字；她成了聖經裡第一個為神起名字的人：「看顧人的神」。',
      outline:[
        {nodes:'1-6節', text:'撒萊出主意，亞伯蘭聽從；夏甲懷孕後小看主母，撒萊苦待她，她就逃走了。這個家裡，沒有一個人是全對的。'},
        {nodes:'7-12節', text:'耶和華的使者在曠野書珥路上的水泉旁遇見夏甲，叫她的名字，問她：你從哪裡來？要往哪裡去？並應許她後裔極其繁多。'},
        {nodes:'13-14節', text:'夏甲稱那對她說話的耶和華為「看顧人的神」；那井就叫庇耳‧拉海‧萊。 ✦'},
        {nodes:'15-16節', text:'夏甲生了以實瑪利，那年亞伯蘭八十六歲。'}
      ],
      focus:'今天聚焦在神的動作——祂找到被當成工具的人，叫她的名字。'
    },
    verse:'「夏甲就稱那對她說話的耶和華為「看顧人的神」。因而說：「在這裡我也看見那看顧我的嗎？」」',
    verseRef:'—— 創世記 16:13',
    scene:'這是一個大家都受傷的故事：等不到孩子的撒萊出了主意，亞伯蘭照做了；懷孕的夏甲輕看主母，撒萊苦待夏甲，夏甲逃進曠野。沒有一個人是全對的。然後，在書珥路上的水泉旁，耶和華的使者開口——這是整章第一次，有人叫她的名字：夏甲。',
    q:'你有沒有過那種感覺——在一個家、一個群體、一份工作裡，自己好像是多餘的，隨時可以被取代？',
    choices:[
      {k:'A', text:'現在就是這種感覺'},
      {k:'B', text:'有過。那段時間，我選擇了逃'},
      {k:'C', text:'有過。後來在那個位置上被誰看見了，才慢慢好起來'},
      {k:'D', text:'我好像是反過來的——我可能讓別人有過這種感覺'}
    ],
    responses:{
      A:'如果你現在就站在那個位置，先聽一件這一章做的事：全聖經第一個給神起名字的人，不是亞伯蘭，是這位在家裡只被稱作「使女」的埃及人。所有人把她當工具，神的使者卻叫她的名字，問她：你從哪裡來？要往哪裡去？今天把這兩個問題當成祂在問你，各試著答一句。',
      B:'逃，是夏甲的選項，經文沒有責備她。更要緊的是：使者是在逃亡的路上遇見她的——不是等她回去以後。祂不等人先站回「對的位置」才理人。如果你正在某段逃的路上，今天不用急著決定回不回去，先讓祂遇見你：把逃出來的原因，跟祂說一遍。',
      C:'「被看見了，才慢慢好」——你經歷過的，正是夏甲的轉折點。她的處境並沒有立刻改變（使者要她回去），改變的是她知道了一件事：有一位看顧人的神看見她。環境沒變，但知道被看見，人就撐得住。想想你身邊誰正站在「多餘」的位置上——這週去叫一次他的名字。',
      D:'願意承認「我可能讓別人有過這種感覺」，這很少見，也很寶貴。留意一個細節：撒萊和亞伯蘭在這一章從頭到尾沒有叫過夏甲的名字，只叫「使女」；叫她名字的，只有神。今天想一個你叫得出名字、卻很久沒有好好對待的人，用他的名字，開始一次對話。',
    },
    reflectionTitle:'被看見',
    reflection:'創世記十六章照實記下一個古代家庭的辦法與代價：不孕的壓力、把使女給丈夫為妾的安排、隨之而來的輕看與苦待。經文一句都沒有美化，也一句都沒有辯護——記下來，不等於認可。而整章真正的光，出現在曠野：那位在家裡沒有名字、只被稱作「使女」的埃及人，成了聖經裡第一個為神起名字的人——「看顧人的神」。她的環境沒有馬上改變，但她從曠野帶回去一個知道：我被看見了。\n\n「你從哪裡來？要往哪裡去？」——今天把使者問夏甲的這兩個問題，各自誠實地回答一次。答不出來的那一題，正好留在禱告裡。',
    baseItem:{emoji:'💧', name:'水泉旁的相遇', desc:'「耶和華的使者在曠野書珥路上的水泉旁遇見她」', slot:'bg'},
    bonusItem:{emoji:'🪣', name:'看顧我的井', desc:'「所以這井名叫庇耳‧拉海‧萊。這井正在加低斯和巴列中間。」', slot:'hand'}
  },
  {
    chapter:'GEN17', sceneEmoji:'📜', readTime:5,
    guide:{
      intro:'亞伯蘭九十九歲，距離上次的應許又過了十三年，孩子仍然沒有來。神向他顯現，先做了一件事：改名——亞伯蘭要叫亞伯拉罕，「多國的父」；撒萊要叫撒拉。神設立割禮作約的記號，並把日期說清楚：明年這時節，撒拉必生以撒。亞伯拉罕俯伏喜笑，當日就遵命而行。',
      outline:[
        {nodes:'1-8節', text:'神顯現立約：你要作多國的父；你的名不再叫亞伯蘭，要叫亞伯拉罕。迦南全地要賜給你和你的後裔，我要作你們的神。 ✦'},
        {nodes:'9-14節', text:'割禮——世世代代立約的證據，立在肉體上作永遠的約。'},
        {nodes:'15-22節', text:'撒萊改名撒拉；亞伯拉罕俯伏喜笑：一百歲還能得孩子嗎？他求以實瑪利活在神面前；神說：不然，撒拉必給你生以撒，明年這時節。'},
        {nodes:'23-27節', text:'正當那日，亞伯拉罕遵著神的命，給全家的男丁都行了割禮。'}
      ],
      focus:'今天聚焦在順序——應許還沒兌現，神先改了名字。'
    },
    verse:'「從此以後，你的名不再叫亞伯蘭，要叫亞伯拉罕，因為我已立你作多國的父。」',
    verseRef:'—— 創世記 17:5',
    scene:'又過了十三年，亞伯蘭九十九歲，孩子還是沒有來。神再次顯現，先做了一件出人意料的事：改名。從今以後你不叫亞伯蘭，要叫亞伯拉罕——多國的父。一個膝下無子的老人，從此每一次被人呼喚，都在聽一次還沒兌現的應許。他俯伏在地，笑了：一百歲的人，還能得孩子嗎？',
    q:'九十九歲、等了二十幾年還沒看見兒子，神卻先把他的名字改成「多國的父」。等一件遲遲沒有發生的事——你現在比較靠近哪種心情？',
    choices:[
      {k:'A', text:'快等不下去了，開始懷疑是不是自己會錯了意'},
      {k:'B', text:'會像亞伯拉罕一樣苦笑——怎麼可能'},
      {k:'C', text:'還在等，但學著在等的時候照常生活'},
      {k:'D', text:'老實說，我已經放棄等了'}
    ],
    responses:{
      A:'懷疑自己會錯意，是長期等待的正常磨損，不是小信的證據。看神在這一章做的事：祂沒有先給以撒，先給了名字——每次有人喊「亞伯拉罕」，這位無子的老人就再聽見一次應許。今天把你在等的那件事寫下來，放在看得到的地方，權當你的新名字。',
      B:'那個苦笑，經文一字不漏地記下來了：亞伯拉罕「俯伏在地喜笑」——他是俯伏著笑的，懷疑跟敬拜擠在同一個動作裡，而神照樣往下說。你可以帶著苦笑繼續禱告，那不算失格。今天照樣把那件「怎麼可能」的事，再跟祂提一次。',
      C:'等的時候照常生活——亞伯拉罕的版本是「正當那日」就給全家行了割禮：應許還沒兌現，他先做了自己這邊該做的。你的「正當那日」是什麼？今天挑一件不必等應許兌現就能做的事，把它做了。',
      D:'放棄等了——謝謝你沒有假裝還在等。注意亞伯拉罕的提案：「但願以實瑪利活在你面前」——他也試過說服神接受次好的方案。神沒有罵他，只是說：不然。有些「不然」不是拒絕，是堅持要給你更好的。今天跟祂攤牌也可以：我不等了。然後留一點空，聽聽看祂怎麼說。',
    },
    reflectionTitle:'先改名',
    reflection:'這一章的順序值得看三遍：先改名，再重申應許，最後才是——明年的——以撒。神把「多國的父」這個名字，掛在一個等了二十幾年、垂垂老矣、膝下無子的人身上；從此他每一次自我介紹，都在重複一次還沒兌現的應許。亞伯拉罕俯伏喜笑，心裡那句「怎麼可能」一字不漏地被記進聖經；神沒有收回名字，只是把日期說得更清楚：明年這時節。\n\n神看你的眼光，常常走在事實前面。今天想一想：如果祂現在為你改一個名字——照著祂應許你會成為的樣子取的——你猜那會是什麼？用那個名字，禱告一次。',
    baseItem:{emoji:'📜', name:'永遠的約', desc:'「我要與你並你世世代代的後裔堅立我的約，作永遠的約，是要作你和你後裔的神。」', slot:'hand'},
    bonusItem:{emoji:'🌱', name:'明年這時節', desc:'「到明年這時節，撒拉必給你生以撒，我要與他堅定所立的約。」', slot:'bg'}
  },
  {
    chapter:'GEN18', sceneEmoji:'🌳', readTime:6,
    guide:{
      intro:'亞伯拉罕正午坐在幔利橡樹下，忽然抬頭見三個人站在對面。他認出不尋常，立刻起身款待——打水洗腳、烤餅、宰牛犢奉上。席間，客人重申去年的應許：明年這時候，撒拉必生一個兒子；撒拉在帳棚門口暗笑，被問起就說「我沒有笑」。三人起身，望向所多瑪；耶和華把心裡的事告訴亞伯拉罕：那城的罪惡甚重。二人轉身離開，亞伯拉罕卻沒有轉身——他一次次上前，為那城討價還價，從五十個義人問到十個。',
      outline:[
        {nodes:'1-8節', text:'午間，三人站在對面；亞伯拉罕跑去俯伏迎接，打水給客人洗腳，又親自張羅餅與牛犢款待他們。'},
        {nodes:'9-15節', text:'客人重申應許——明年這時候，撒拉必生一個兒子；撒拉在帳棚門口暗笑，被問起就不承認：「我沒有笑。」'},
        {nodes:'16-21節', text:'三人起行望向所多瑪；耶和華說要親自下去察看那城的罪惡是否真如所聞。'},
        {nodes:'22-33節', text:'二人轉身離開，亞伯拉罕仍站在耶和華面前，一次次近前代求——從五十個義人問到十個，每問一次都先說一句求主不要動怒。 ✦'}
      ],
      focus:'今天聚焦在最後一段——亞伯拉罕怎麼一次次開口，為一座他其實說不出理由該被留下的城市討價還價。'
    },
    verse:'「亞伯拉罕說：我雖然是灰塵，還敢對主說話。」',
    verseRef:'—— 創世記 18:27',
    scene:'三人起身，望向所多瑪。耶和華把心裡的事告訴了亞伯拉罕：那城的罪惡甚重，聲聞於他。二人轉身離開，亞伯拉罕卻沒有轉身——他上前，一次次開口：五十個義人呢？四十五個？四十個？三十？二十？十個呢？每問一次，他都先說一句「求主不要動怒」，像是自己也知道這樣一直問，有點得寸進尺。',
    q:'亞伯拉罕明知自己「不過是灰塵」，還是一次次為一座跟他沒有直接關係的城市開口，從五十問到十。你曾經為別人這樣一次次開口嗎——即使不確定自己是不是問太多次了？',
    choices:[
      {k:'A', text:'會，而且會像亞伯拉罕一樣，一次比一次小心翼翼地問'},
      {k:'B', text:'通常問一次就停了，怕自己顯得太得寸進尺'},
      {k:'C', text:'心裡一直在意，但從沒真的開口為對方求過'},
      {k:'D', text:'老實說，我沒那個膽子一直問——怕神嫌我煩'}
    ],
    responses:{
      A:'注意亞伯拉罕的問法：每次都先說「求主不要動怒」——他一邊往前問，一邊清楚知道自己在得寸進尺。膽量不是不怕，是怕了還往前問。今天想著那個人，再往前問一次。',
      B:'停下來不算失敗——亞伯拉罕最後也停在十個，不是零。經文沒有寫神不耐煩，寫的是「為這十個的緣故，我也不毀滅那城」，每一次都照樣回答。你可以先問一次，看看神怎麼回應，再決定要不要往下問。',
      C:'在意但沒開口，是很多代求的起點——只是還停在起點。今天把那個人的名字說出來，哪怕只有一句、只有你自己聽得見：神啊，是他／她。',
      D:'謝謝你老實說。亞伯拉罕開口前，先承認了同一種心虛：「我雖然是灰塵，還敢對主說話」——他也覺得自己沒資格，還是說了。今天試著說一句同樣誠實的話：我知道我人微言輕，但我還是想為他求。',
    },
    reflectionTitle:'灰塵開口',
    reflection:'這一段值得數一遍：五十、四十五、四十、三十、二十、十——亞伯拉罕一次次往下問，神一次次照樣回答，沒有一次說「你問太多了」。最後停下來的是亞伯拉罕自己，不是神先喊停。他開口的第一句話，是承認自己「不過是灰塵」，卻還是敢對主說話——謙卑和膽量，在這一段經文裡是同一件事。\n\n今天的默想只寫一行：一個名字，加上你為他向神開口的那一句話。不用求到底、不用求出結果，也不用寫你為什麼停過——亞伯拉罕也只是一次一次地問。就這一行。',
    baseItem:{emoji:'💧', name:'僕人的水', desc:'「容我拿點水來，你們洗洗腳，在樹下歇息歇息。」', slot:'hand'},
    bonusItem:{emoji:'⚖️', name:'審判全地的主', desc:'「將義人與惡人同殺，將義人與惡人一樣看待，這斷不是你所行的。審判全地的主豈不行公義嗎？」', slot:'bg'}
  },
  {
    chapter:'GEN19', sceneEmoji:'🤝', readTime:5,
    guide:{
      intro:'亞伯拉罕才剛為所多瑪向神求情過（上一章），兩個天使當晚就進了城，羅得把他們接進家門。那一夜之後，天使要羅得帶全家離開——天都亮了，羅得卻遲延不走，最後是被拉著手領出城的。城毀了，他的妻子在後邊回頭一看，變成一根鹽柱；亞伯拉罕清早遠望，只看見煙氣上騰。',
      outline:[
        {nodes:'1-11節', text:'兩個天使晚上到了所多瑪，羅得起來迎接、接他們回家過夜；城裡的人圍住房子，那二人伸手把羅得拉進屋、把門關上，並使門外的人眼都昏迷。'},
        {nodes:'12-16節', text:'天使告訴羅得這地方要被毀滅，叫他帶全家出去；女婿們以為他說的是戲言。天明催逼，羅得卻遲延不走——「耶和華憐恤羅得」，二人就拉著他們一家人的手，把他們領到城外。 ✦'},
        {nodes:'17-23節', text:'不可回頭看，要往山上逃；羅得說他逃不到山上，求准進一座又小又近的城，天使應允了，那城名叫瑣珥。'},
        {nodes:'24-29節', text:'硫磺與火降下，平原諸城盡毀；羅得的妻子在後邊回頭一看，就變成了一根鹽柱。亞伯拉罕清早遠望，只見煙氣上騰。神記念亞伯拉罕，把羅得從傾覆之中領了出來。'},
        {nodes:'30-38節', text:'羅得帶兩個女兒離開瑣珥，住到山洞裡；那裡發生的事，經文照實記下、不加一句評論，成了摩押人與亞捫人的起源。'}
      ],
      focus:'今天聚焦在 16 節那個動作——羅得沒有自己走出去，是被牽著手領出去的。'
    },
    verse:'「但羅得遲延不走。二人因為耶和華憐恤羅得，就拉著他的手和他妻子的手，並他兩個女兒的手，把他們領出來，安置在城外；」',
    verseRef:'—— 創世記 19:16',
    scene:'兩個天使晚上進了所多瑪，羅得把他們接進家門，連夜烤餅擺席。那一夜，城裡的人圍住房子，是那二人伸出手來，把羅得拉進屋、關上門。天亮了，天使催他：起來，帶著妻子和兩個女兒走。羅得卻遲延不走。經文沒有責備他一句，只寫下：二人因為耶和華憐恤羅得，就拉著他的手，把他們領到城外。',
    q:'天使已經說了「起來，走」，羅得站在原地沒有動。有一件你心裡知道該離開、該面對、或該開始的事——你現在比較靠近哪一種？',
    choices:[
      {k:'A', text:'知道該動，但一想到要放下的東西就邁不開腳'},
      {k:'B', text:'心裡一直說「再一天就好」，這句話已經說了很久'},
      {k:'C', text:'我是被人硬拉了一把才動的，現在回頭想真的多虧那個人'},
      {k:'D', text:'老實說我到現在還是動不了，也不想假裝我做得到'}
    ],
    responses:{
      A:'羅得也是這樣。他在那座城裡有房子、有女婿、有一整份安頓好的生活，天使說走，他站著不動。經文沒有記下一句責備，只給了一個理由：耶和華憐恤羅得——然後是一雙手。神的動作不是等你自己站起來，是先伸手。今天可以跟神說一句實話：我知道該走，可是我捨不得，你拉我一把。',
      B:'「再一天就好」在這一章有回音——羅得去告訴女婿們要離開，他們以為他說的是戲言，那件事就這樣被放過去了。但羅得自己也遲延；經文接下來寫的不是他終於下定決心，是天使拉住他的手。拖著，不等於被放棄。今天挑最小的一步做掉：不是那件大事，是那件大事前面的第一個動作。',
      C:'那一把正是這一章的重點。羅得不是自己跑贏了火，他是被牽著手領出去的，而經文把那雙手的來歷寫得很清楚：耶和華憐恤羅得。有人在你人生裡當過那雙手，多半也不是偶然。今天傳個訊息給那個人：那時候多虧有你。',
      D:'謝謝你沒有假裝。你再讀一次 16 節會發現，這一章從頭到尾沒有一句是「羅得終於想通了」——它寫的是耶和華憐恤他，然後有人握住他的手，把他領出去。這件事的起頭不在羅得那一邊。你今天可以什麼都不做，只跟神說一句：我動不了，你來拉我。'
    },
    reflectionTitle:'被拉出來',
    reflection:'這一章有兩個動作值得並排看。一個是「遲延不走」——天使已經開口催了，天也亮了，羅得還站在原地；另一個是「拉著他的手」——經文給的理由只有一句：耶和華憐恤羅得。神沒有等他自己想通，也沒有先要求他把心志整理好才伸手。後面還記了一句：羅得的妻子在後邊回頭一看，就變成了一根鹽柱。經文沒有解釋這一句，歷來也有不同的理解，我們就不替它解釋；只留意到，這一家人是被牽著手領出來的，不是靠自己的腳程逃贏了火。\n\n你這一陣子有沒有一件事，是你明明知道該動、卻站在原地的？先不要急著檢討自己為什麼還沒動。今天把它寫下來，然後回答一個問題：如果現在有一雙手伸過來，你希望它拉你去哪裡？把那句話當禱告，跟神說一次。',
    baseItem:{emoji:'🫓', name:'連夜的無酵餅', desc:'「羅得切切地請他們，他們這才進去，到他屋裏。羅得為他們預備筵席，烤無酵餅，他們就吃了。」', slot:'hand'},
    bonusItem:{emoji:'🌅', name:'從傾覆之中', desc:'「當神毀滅平原諸城的時候，他記念亞伯拉罕，正在傾覆羅得所住之城的時候，就打發羅得從傾覆之中出來。」', slot:'hat'}
  },
  {
    chapter:'GEN20', sceneEmoji:'🏕️', readTime:3,
    guide:{
      intro:'亞伯拉罕向南遷到基拉耳寄居，又一次稱撒拉為妹子——同樣的話，多年前在埃及已經說過一次，撒拉又一次被王取了去。神在夜間進到亞比米勒的夢中把事情攔住，並且說明：是我攔阻了你。亞伯拉罕被當面質問時給的三個理由都站不住，神卻仍要他為亞比米勒禱告，那一家也就得了醫治。',
      outline:[
        {nodes:'1-2節', text:'亞伯拉罕遷到加低斯和書珥中間的基拉耳寄居，稱他的妻撒拉為妹子；基拉耳王亞比米勒差人把撒拉取了去。這句話，他不是第一次說。'},
        {nodes:'3-7節', text:'神夜間在夢中對亞比米勒說：她原是別人的妻子。亞比米勒申明自己心正手潔，神說「我也攔阻了你」，並要他把人歸還。 ✦'},
        {nodes:'8-13節', text:'亞比米勒清早召人來，眾人甚懼怕；他當面質問亞伯拉罕。亞伯拉罕答了三個理由：我以為這地方的人不懼怕神、她實在是我同父異母的妹子、這是我離開父家時就與她講好的辦法。'},
        {nodes:'14-18節', text:'亞比米勒把牛羊僕婢賜給亞伯拉罕，歸還撒拉，並開放全地任他居住；亞伯拉罕禱告神，神就醫好了亞比米勒一家。'}
      ],
      focus:'今天聚焦在神的動作——人重蹈覆轍的時候，神在夜裡先攔住了。'
    },
    verse:'「神在夢中對他說：「我知道你做這事是心中正直；我也攔阻了你，免得你得罪我，所以我不容你沾著她。」」',
    verseRef:'—— 創世記 20:6',
    scene:'又是那句話。多年前在埃及，亞伯拉罕說撒拉是他的妹子；如今在基拉耳，同一句話再說一次，撒拉又一次被帶走——而承擔風險的，始終不是說話的那個人。經文沒有替他辯解，連他事後那三個理由都照樣記下來。那一夜，神進到一個外邦王的夢裡，先把事情攔住了。',
    q:'同一個錯，你有沒有犯過第二次？——不是新的失敗，是你以為自己早就走出來的那個坑。',
    choices:[
      {k:'A', text:'有，而且第二次比第一次更難開口'},
      {k:'B', text:'有，但我心裡總能替自己找到理由'},
      {k:'C', text:'不太敢細想，怕想下去發現不只兩次'},
      {k:'D', text:'老實說，我已經不敢再答應自己「下次不會了」'}
    ],
    responses:{
      A:'第二次難開口，正是因為第一次你已經知道那是錯的。這一章沒有替亞伯拉罕遮掩：同一套說辭他用了第二次，代價由撒拉承擔。但留意經文的順序——在他被人當面質問之前，神已經在夜裡動手攔住了；保守沒有等他先改好才開始。今天不必先把悔改的話整理好，先說一句就夠：「這件事，我又做了一次。」',
      B:'找理由這件事，亞伯拉罕做得很齊全——他一口氣說了三個：這地方的人不懼怕神、她本來就是我同父異母的妹子、這是我離家時就跟她講好的。三個都有幾分事實，合起來卻是把妻子推出去。經文一句都沒有反駁，只是照樣記下來，讓理由自己說話。今天挑一個你最常用的理由，寫下來看它站不站得住，然後跟神說：「這個理由，其實我自己也不太信。」',
      C:'不敢細想，通常代表你還在意——那個怕本身不是罪證。這一章可以慢慢看：神對亞比米勒說的是「我也攔阻了你」，攔阻是神做的事，不是人先做到的。你不需要數清楚犯過幾次，才有資格來到他面前。今天只做一件很小的事：把那件事寫成三個字，然後說：「你知道的，我不想再來一次。」',
      D:'謝謝你沒有再許一次連自己都不相信的願。亞伯拉罕犯第二次的時候，神沒有收回他的身分——神對亞比米勒說的是「他是先知，他要為你禱告」。那句話不是在誇他，是說神仍然要用他。你不必先做到，才算數。今天不用發誓，說一句實話就好：「我大概還會再犯，但我不想離開你。」',
    },
    reflectionTitle:'第二次',
    reflection:'這是同一個錯的第二次。多年前在埃及，亞伯拉罕說撒拉是他的妹子；如今在基拉耳，同一句話、同一個理由、同樣的結果——撒拉被帶走，承擔風險的始終不是他。創世記沒有替他潤飾，連他事後那套「她也實在是我的妹子」的辯白都原樣記下，讓理由自己說話。整章真正的轉折不在人這邊：那一夜，神進到一個外邦王的夢裡，說「她原是別人的妻子」，又說「我也攔阻了你」。神先動了手，才輪到人開口解釋。\n\n神的保守，不是發給已經改好的人的獎賞。今天想一件你重複過的事——不用交代前因後果，也不用先承諾下次不會。把它帶到神面前，只說一句：「這件事，我又做了。」說完停一下，聽聽看。',
    baseItem:{emoji:'🙏', name:'代求的禱告', desc:'「亞伯拉罕禱告神，神就醫好了亞比米勒和他的妻子，並他的眾女僕，她們便能生育。」', slot:'hand'},
    bonusItem:{emoji:'🌙', name:'夜裡來的話', desc:'「但夜間，神來，在夢中對亞比米勒說：「你是個死人哪！因為你取了那女人來；她原是別人的妻子。」」', slot:'bg'}
  },
  {
    chapter:'GEN21', sceneEmoji:'👂', readTime:5,
    guide:{
      intro:'以撒出生了，家裡終於有了亞伯拉罕與撒拉盼了二十五年的笑聲。斷奶那天大擺筵席，撒拉卻看見夏甲的兒子以實瑪利戲笑，要亞伯拉罕把這對母子趕出去。亞伯拉罕為此極其憂愁——經文照實記下他的難過。神告訴他不必憂愁，可以聽撒拉的話，同時應許以實瑪利也必成為一國，因為他也是亞伯拉罕的兒子。夏甲帶著孩子在曠野走迷了路，水盡了，她把孩子放在小樹底下痛哭，神聽見了童子的聲音。',
      outline:[
        {nodes:'1-8節', text:'耶和華照著所說的眷顧撒拉，以撒出生、行了割禮；斷奶那天，亞伯拉罕大擺筵席，撒拉說：神使我喜笑，凡聽見的必與我一同喜笑。'},
        {nodes:'9-14節', text:'撒拉看見以實瑪利戲笑，要亞伯拉罕把這對母子趕出去；亞伯拉罕因兒子的緣故很憂愁，神應許以實瑪利也必成為一國；亞伯拉罕清早打發夏甲和孩子走了。'},
        {nodes:'15-21節', text:'水用盡了，夏甲把孩子放在小樹底下痛哭；神聽見童子的聲音，開了夏甲的眼睛，她就看見一口水井；童子在曠野漸長，成了弓箭手。 ✦'},
        {nodes:'22-34節', text:'亞伯拉罕與亞比米勒在別是巴立約，又在那裡求告耶和華永生神的名。'}
      ],
      focus:'今天聚焦在神聽見的對象——不是只有夏甲的哭聲，還有那個還不會為自己說話的孩子的聲音。'
    },
    verse:'「神使夏甲的眼睛明亮，她就看見一口水井，便去將皮袋盛滿了水，給童子喝。」',
    verseRef:'—— 創世記 21:19',
    scene:'以撒出生，家裡多了一個笑聲。斷奶那天大擺筵席，撒拉卻看見夏甲的兒子以實瑪利戲笑，要亞伯拉罕把這對母子趕出去；亞伯拉罕為此極其憂愁，經文照實記下他的難過，沒有把這個決定寫成理所當然。夏甲帶著孩子在曠野走迷了路，水用盡了，她把孩子放在小樹底下，自己走開放聲大哭。神聽見了童子的聲音，開了她的眼睛，讓她看見一口水井。',
    q:'夏甲在曠野裡覺得撐不下去了，把孩子放下，自己走開放聲大哭——那一刻她沒有力氣去想「有沒有人聽見」。你有沒有過類似的時刻：撐著撐著，覺得自己或在乎的人快不行了，卻感覺不到有誰在聽？',
    choices:[
      {k:'A', text:'現在正在那種時刻裡，覺得沒人聽見'},
      {k:'B', text:'有過。後來才知道，原來當時真的有人聽見了'},
      {k:'C', text:'有過，我當時忙著撐住別人，沒空管自己有沒有被聽見'},
      {k:'D', text:'老實說，我已經喊了很久，還是感覺不到回應'}
    ],
    responses:{
      A:'如果你現在就在那個位置，先把這件事記住：夏甲那一刻沒有力氣禱告，是孩子的哭聲先被聽見的——經文寫的是「神聽見童子的聲音」，不是「神聽見夏甲的禱告」。你不需要先把話說好，才會被聽見。今天不用假裝已經好了，就把心裡那句「我快撐不下去了」，原封不動地說給神聽一次。',
      B:'「後來才知道」——這正是夏甲的經歷。使者出現之前，孩子已經先被聽見了，只是她當下不知道。有時候我們是回頭看，才發現原來那段最沉的時間，其實已經有人在聽。今天回想一件當時覺得沒人在意、後來才知道有人記得的事，找機會謝謝那個人一次。',
      C:'夏甲當時把孩子放在小樹底下，自己走開一箭之地才敢哭——她連崩潰都想著別讓孩子看見。經文寫的是「神聽見童子的聲音」，不是只有夏甲的聲音；他沒有漏掉那個還不會為自己說話的孩子，也沒有漏掉在旁邊撐著的夏甲。今天也讓自己被聽見一次——把你一直撐著的那件事，講給一個信得過的人聽。',
      D:'「喊了很久，還是感覺不到回應」——這句話很誠實，經文也沒有跳過那段等待：夏甲是先絕望地走開痛哭，使者才出現的，中間那段空白，一個字都沒有省略。他聽見的時間，不一定跟我們知道的時間對得上。今天不用假裝有把握，就跟他說一句：我已經喊了很久，你到底有沒有聽見。',
    },
    reflectionTitle:'神聽見了',
    reflection:'創世記二十一章照實記下一件家庭的傷：撒拉看見以實瑪利戲笑，要亞伯拉罕把使女和她的兒子趕出去；亞伯拉罕為此極其憂愁——經文特別寫下他的難過，沒有把這個決定寫成理所當然。夏甲帶著孩子在別是巴的曠野走迷了路，水用盡了，她把孩子放在小樹底下，自己走開放聲大哭：我不忍見孩子死。而神在這裡做的第一件事，不是評斷這個家誰對誰錯，是聽見——他聽見了童子的聲音，那個還說不清楚自己處境的孩子的聲音。\n\n夏甲的眼睛隨後開了，看見一口原本就在那裡、她卻沒看見的水井。今天換一種寫法：先用一個詞，寫下你在這一章遇見的神是怎樣的神；再寫一句話，是你想對那個坐在樹底下放聲大哭的人說的。寫完看一看，那句話是不是也正好是你自己需要聽見的。',
    baseItem:{emoji:'😄', name:'神給的喜笑', desc:'「撒拉說：神使我喜笑，凡聽見的必與我一同喜笑；」', slot:'hat'},
    bonusItem:{emoji:'🏹', name:'曠野裡的弓箭手', desc:'「神保佑童子，他就漸長，住在曠野，成了弓箭手。」', slot:'hand'}
  },
  {
    chapter:'GEN22', sceneEmoji:'🪵', readTime:4,
    guide:{
      intro:'走到這裡先回頭看一眼：從十二章「你要離開本地、本族、父家」到二十一章以撒出生，亞伯拉罕跟著神走了十章、等了二十五年。這些事以後，神試驗亞伯拉罕，吩咐他把獨生的兒子以撒獻為燔祭。亞伯拉罕清早起來，備驢、劈柴，走了三天的路；以撒在路上問：火與柴都有了，羊羔在哪裡呢？父親只答一句：神必自己預備。到了山上，刀舉起來的那一刻被天上的聲音攔住——「一點不可害他」；亞伯拉罕舉目看見一隻公羊，兩角扣在稠密的小樹中，就獻上牠代替兒子，並給那地方起名叫「耶和華以勒」。神為何要如此試驗他，經文一句都沒有解釋，歷來也有不同的理解；經文寫清楚的是結局：神攔住了刀，祭物是神自己預備的。',
      outline:[
        {nodes:'1-2節', text:'神呼叫亞伯拉罕，他答「我在這裡」；神吩咐他帶著獨生的兒子以撒往摩利亞地去。'},
        {nodes:'3-8節', text:'亞伯拉罕清早起來備驢劈柴，走了三天；以撒問「燔祭的羊羔在哪裡呢」，父親答「神必自己預備」，於是二人同行。'},
        {nodes:'9-14節', text:'刀舉起來的那一刻，天上的聲音攔住他：一點不可害他。亞伯拉罕舉目看見一隻公羊，取來獻上代替兒子，給那地方起名叫「耶和華以勒」。 ✦'},
        {nodes:'15-24節', text:'使者第二次呼叫，重申賜福與後裔的應許；亞伯拉罕回到別是巴。末段記下拿鶴一家的後代，其中一個名字是利百加。'}
      ],
      focus:'今天聚焦在還沒看見羊的那三天路——以及亞伯拉罕在還不知道結果的時候，說的那一句話。'
    },
    verse:'「亞伯拉罕說：「我兒，神必自己預備作燔祭的羊羔。」於是二人同行。」',
    verseRef:'—— 創世記 22:8',
    scene:'從十二章那句「你要離開本地、本族、父家」起，亞伯拉罕跟著神走了十章的路：經過饑荒與埃及、跟羅得分手、撒拉在帳棚門口的笑，等了二十五年才等到以撒。然後神又開口了：帶著你獨生的兒子以撒，往摩利亞地去。吩咐下來的那一夜，經文一個字都沒有寫亞伯拉罕的心情，只寫了第二天的動作：清早起來，備上驢，劈好柴，上路。走了三天。路上以撒問了一句：父親哪，火與柴都有了，但燔祭的羊羔在哪裡呢？他答：我兒，神必自己預備作燔祭的羊羔。——他說這句話的時候，那隻羊還沒有出現。',
    q:'以撒問的那句話很實際：火與柴都有了，羊羔在哪裡呢？該備的都備齊了，最關鍵的那一塊還沒出現——這種時候，你比較像哪一種？',
    choices:[
      {k:'A', text:'我現在就在這裡：能做的都做了，就差那一塊'},
      {k:'B', text:'會邊走邊問，一路問到底'},
      {k:'C', text:'我通常不等了，自己想辦法把缺口補上'},
      {k:'D', text:'老實說我不敢動——沒看見那隻羊，我不會出發'}
    ],
    responses:{
      A:'「能做的都做了，就差那一塊」——這一章沒有跳過那段路，它老老實實記了三天。亞伯拉罕說「神必自己預備」的時候，手上也還是只有火與柴，羊是到了山上才出現的。經文不是在保證你要的那一塊會在哪一天到，它記下的是：那一天，他沒有空手走完。今天把「就差的那一塊」講出來，一句話就好：這件事我只剩這個缺口了，其他我都做了。',
      B:'邊走邊問，一路問到底——以撒就是這樣問的，而經文把他的問題原封不動留著，沒有寫父親叫他別問。問題跟同行是可以並存的：那一節的結尾是「於是二人同行」。今天把心裡最卡的那個問題，照原樣問出來，先不要幫它想好答案。',
      C:'自己想辦法把缺口補上——很多時候那正是負責任的做法，這一章也沒有反對人動手：亞伯拉罕劈柴、備驢、走了三天，該做的全做了。差別只在他一路上把「羊在哪裡」這一題留給神答。今天挑一件你正在硬撐的事，做完該做的部分，然後把最後那一塊留著，跟他說：這一塊我補不了。',
      D:'「沒看見那隻羊，我不會出發」——這是誠實，不是小信。而且要說清楚：這一章不是在要求你先豁出去、神才會出手；經文的順序是神先開口，最後也是神自己預備。你不必逼自己走一趟還不敢走的路。今天可以只走一步小的：把那件你按著不動的事，跟他說一次「我還不敢」。'
    },
    reflectionTitle:'羊在哪裡',
    reflection:'神為什麼要用這種方式試驗亞伯拉罕，經文一句都沒有解釋，歷來也有很多不同的理解，沒有人能替他回答。經文寫得清清楚楚的是另外三件事：亞伯拉罕清早起來就上路；以撒問「羊羔在哪裡呢」，父親答「神必自己預備」，那時羊還沒出現；刀舉起來的時候，天上的聲音攔住了他——「一點不可害他」，那孩子好好地下了山。神從頭到尾沒有要以撒的命，最後獻上的是神自己預備的公羊。所以這一章不能讀成「神會拿走你最珍惜的來試你」。經文記的是那一天山上發生的事，不是一條保證每個人都會照樣經歷的規律——有人走完那段路，等到的不是這樣的結局，那不是他們信得不夠。這一章能給的，是亞伯拉罕在還不知道結果的時候說的那一句：神必自己預備。\n\n亞伯拉罕給那座山起的名字是「耶和華以勒」，意思是耶和華必預備。他不是在事情還沒發生時先喊出來的，是下山的時候回頭命名的。你的人生裡，有沒有哪一段路，是回頭看才看見有東西被預備好了？今天把那一件寫下來；如果你現在正走在還沒看見的那段路上，就寫下你在等的那隻羊，然後交給他。',
    baseItem:{emoji:'🐏', name:'代替的公羊', desc:'「亞伯拉罕舉目觀看，不料，有一隻公羊，兩角扣在稠密的小樹中。亞伯拉罕就取了那隻公羊來，獻為燔祭，代替他的兒子。」', slot:'hand'},
    bonusItem:{emoji:'⛰️', name:'耶和華以勒', desc:'「亞伯拉罕給那地方起名叫「耶和華以勒」，直到今日人還說：「在耶和華的山上必有預備。」」', slot:'bg'}
  },
  {
    chapter:'GEN23', sceneEmoji:'🪦', readTime:5,
    guide:{
      intro:'撒拉死在希伯崙，享壽一百二十七歲，是聖經少數清楚記下歲數的女性。亞伯拉罕沒有立刻處理任何事，他先為她哀慟哭號；然後才起身，去向當地的赫人商量一塊安葬之地——雖然神應許要把迦南全地賜給他，他此刻卻連一塊墳地都沒有，得像個外人一樣開口求地、照足價付款。',
      outline:[
        {nodes:'1-2節', text:'撒拉在希伯崙離世，享壽一百二十七歲。亞伯拉罕為她哀慟哭號。 ✦'},
        {nodes:'3-9節', text:'亞伯拉罕向赫人自稱「外人、寄居的」，求他們讓他買以弗崙的麥比拉洞作墳地。'},
        {nodes:'10-16節', text:'以弗崙起初表示願意白送，亞伯拉罕堅持照足價支付，秤了四百舍客勒銀子。'},
        {nodes:'17-20節', text:'麥比拉洞和田地正式歸亞伯拉罕所有，撒拉安葬在那裡——這是他在應許之地第一塊真正屬於自己的地。'}
      ],
      focus:'今天聚焦在一個順序：他先哭夠了，才去處理現實的事，沒有人催他快點好起來。'
    },
    verse:'「撒拉死在迦南地的基列‧亞巴，就是希伯崙。亞伯拉罕為她哀慟哭號。」',
    verseRef:'—— 創世記 23:2',
    scene:'撒拉走了，享壽一百二十七歲。亞伯拉罕沒有先去處理喪事該辦的事，他先為她哀慟哭號。然後，一個手握應許、將來要承受迦南全地的人，卻發現自己連一塊埋妻子的地都沒有——他得像個外人一樣，向當地的赫人開口求地，還堅持照足價付清四百舍客勒銀子，只為了讓那塊地真正屬於自己。',
    q:'撒拉走了，亞伯拉罕先哭，然後才去談買地的事——哭沒有讓他停下該做的事，也沒有人叫他別哭。你有沒有經歷過那種：一邊承受重大的失去，一邊還得處理很現實的事？',
    choices:[
      {k:'A', text:'有，那陣子沒有喘氣的空間，一邊心碎一邊還得處理各種現實的事'},
      {k:'B', text:'有，但我覺得自己應該先把情緒處理好，才有資格去面對那些事'},
      {k:'C', text:'沒有經歷過那麼大的失去，但知道心力交瘁是什麼感覺'},
      {k:'D', text:'老實說，遇到那種狀況我大概會先躲起來，能拖多久算多久'}
    ],
    responses:{
      A:'他先哭，然後才去處理現實的事——這個順序，經文一個字都沒有跳過：先「哀慟哭號」，再「起來」去談地。你正在經歷的，他也經歷過，不是你哪裡不對。今天可以做的事：把哪一段哀傷還沒說出口的，說給一個聽得懂的人聽，然後照樣去處理今天該處理的那一件事。',
      B:'你不用先把情緒處理好，才有資格去面對現實——亞伯拉罕沒有等眼淚乾才起身，他是帶著哭過的臉，直接去向赫人下拜、開口求地的。兩件事同時發生，不是哪一件比較高尚。今天試著鬆開這個順序：先去做那件被卡住的事，眼淚沒收乾也沒關係。',
      C:'沒有經歷過那麼大的失去，但認得那種心力交瘁——這已經是很誠實的靠近了。這一章給的不是「你要撐住」，而是「連亞伯拉罕都哭了，而且沒有人叫他別哭」。今天想一個你身邊正在心力交瘁的人，傳一句話給他就好，不用講道理。',
      D:'會想先躲起來，很誠實。留意經文沒有寫「亞伯拉罕假裝沒事就去談判」——他是真的哭過，而且是被記下來的那種哭，才起來的。今天不用面對全部，只要做一件最小的事：告訴一個人，你正在逃避哪件事。',
    },
    reflectionTitle:'哀慟哭號',
    reflection:'撒拉死在希伯崙，享壽一百二十七歲。經文只用一句話記下亞伯拉罕的反應——「為她哀慟哭號」，沒有省略，也沒有要他趕快振作。然後他起身，去向當地的赫人商量一塊安葬之地。儘管神應許要把迦南全地賜給他，他此刻卻連一塊墳地都沒有，得像個外人一樣開口求地；以弗崙一度說要白送，亞伯拉罕卻堅持照足價支付四百舍客勒銀子——不是不領情，是這塊地要真正屬於他。\n\n那塊為了埋葬撒拉而買下的地，成了亞伯拉罕在應許之地第一塊真正屬於自己的地——不是為了住，是為了送別。今天如果你也正走在哀傷裡，不用讓任何人催你趕快好起來；如果你正在處理一件因為失去而不得不面對的現實事務，那也不是你不夠堅強。把還沒說完的話，跟神說一次。',
    baseItem:{emoji:'🏕️', name:'寄居者的自白', desc:'「我在你們中間是外人，是寄居的。求你們在這裏給我一塊地，我好埋葬我的死人，使她不在我眼前。」', slot:'bg'},
    bonusItem:{emoji:'🗺️', name:'第一塊地', desc:'「從此，那塊田和田間的洞就藉著赫人定準歸與亞伯拉罕作墳地。」', slot:'hand'}
  },
  {
    chapter:'GEN24', sceneEmoji:'🐪', readTime:6,
    guide:{
      intro:'亞伯拉罕年紀老邁，一心要在有生之年看以撒成家，卻立下嚴格條件：不可從迦南女子中娶，只能回本族去。他派最信任的老僕人上路，僕人牽著十匹駱駝走了很遠的路，天將晚時到了亞伯拉罕本族所在的城外水井旁。他不認得任何人，也沒有人能替他拿主意，於是先做了一件事：停下來禱告，把要看見的憑據講得極其具體。',
      outline:[
        {nodes:'1-9節', text:'亞伯拉罕叫僕人指著耶和華起誓：不從迦南女子娶妻，要往本地本族去；只是無論如何，不可帶以撒回那裡。 ✦'},
        {nodes:'10-27節', text:'僕人在井旁禱告，求一個具體到近乎冒失的憑據；利百加出現，一一應驗，僕人俯伏稱頌：耶和華在路上引領我。'},
        {nodes:'28-49節', text:'到了利百加家中，僕人原原本本說出整段經過，一句沒有省略，也把決定權交還給對方。'},
        {nodes:'50-61節', text:'拉班和彼土利應允，利百加自己說「我去」，一家人為她祝福送行。'},
        {nodes:'62-67節', text:'以撒黃昏在田間默想，抬頭見駱駝隊而來；娶了利百加，自母親離世後這才得了安慰。'}
      ],
      focus:'今天聚焦在僕人那句禱告——具體到近乎冒失，卻正是這樣的具體，讓他知道神確實回應了。'
    },
    verse:'「耶和華－我主人亞伯拉罕的神是應當稱頌的，因他不斷地以慈愛誠實待我主人。至於我，耶和華在路上引領我，直走到我主人的兄弟家裏。」',
    verseRef:'—— 創世記 24:27',
    scene:'亞伯拉罕年紀老邁，想在有生之年看以撒成家，卻只有一個條件：不從迦南人中娶，要回本族去。老僕人牽著十匹駱駝，走了很遠的路，天將晚時到了城外的水井旁。他誰也不認得，也沒有人能替他做決定，於是他做了一件事：向耶和華禱告，把要看見的憑據講得非常具體——具體到會讓人替他捏一把冷汗。',
    q:'僕人求的不是「請引導我」這種空泛的話，而是精確到——如果那女子主動說要幫十匹駱駝打水，那就是了。你在等一個決定的時候，有沒有向神求過一個具體到自己都覺得不好意思的憑據？',
    choices:[
      {k:'A', text:'有，還真的開口求過那種具體到像是討價還價的憑據'},
      {k:'B', text:'只敢求個大方向，不敢求太具體，怕神沒回應顯得自己很傻'},
      {k:'C', text:'通常自己做決定就好，很少為一個決定停下來禱告'},
      {k:'D', text:'老實說，我求過憑據，後來什麼都沒發生，就沒再求了'}
    ],
    responses:{
      A:'僕人求的憑據具體到近乎冒失——一個陌生女子主動要幫十匹駱駝打水，那是來回井邊幾十趟的重活，不是隨口一句「請喝」就能撐過去的。他沒有把「具體」當作對神不敬，反而覺得那樣才算數。你也一樣，敢把話說死，不是不信，是把神當真。今天把你在等的那個決定，寫下一句具體到近乎冒失的「如果……我就當是你回應了」。',
      B:'只敢求方向不敢求具體，其實是怕失望——求得太清楚，神沒回應就無所遁形。但僕人的禱告話音都還沒落，利百加就出現了，他冒的險換來的是清清楚楚知道「是這個」。今天挑一件正在等的事，試著把禱告說得比平常再具體一點點，就算只多一句話也算。',
      C:'僕人在動身找人搭話之前，先做的是停下來禱告——不是走到一半才想起神，是還沒開口問路就先求。你習慣自己拿主意，也不是不對，只是今天可以試一次不一樣的順序：在做那個決定之前，先停下來，把你要的憑據講出來，哪怕只講給自己聽。',
      D:'求過憑據卻沒有下文，那種落空是真的，不必假裝沒事。經文沒有應許每一次具體的禱告都會像僕人這樣話音剛落就應驗——這一章記的是那一次發生的事，不是公式。今天不必再求一次憑據，只需要跟他說一句話：那次沒有回音，但我還在。',
    },
    reflectionTitle:'路上引領',
    reflection:'僕人的禱告從頭到尾沒有含糊——他要看見的憑據精確到會讓人捏一把冷汗：一個素不相識的女子，主動開口要為十匹駱駝打水，那是來回井邊幾十趟的重活，不是隨口一句客套話能矇混過去的。禱告的話音還沒落，利百加就出現了，一步一步照著他求的發生。他做的第一件事不是歡呼，是低頭下拜，稱頌耶和華——用的字眼是「在路上引領我」，不是走到終點才承認，是走到一半就先認。\n\n你正走的哪一段路，還沒到終點，但如果你願意停下來看，其實已經有引領的痕跡在裡面？今天不必求一個新的大憑據，只是回頭看一眼這一路走來，哪一步不是巧合。',
    baseItem:{emoji:'🏺', name:'打水的憑據', desc:'「我向那一個女子說：『請你拿下水瓶來，給我水喝。』她若說：『請喝！我也給你的駱駝喝。』願那女子就作你所預定給你僕人以撒的妻。」', slot:'hand'},
    bonusItem:{emoji:'🌾', name:'田間的默想', desc:'「天將晚，以撒出來在田間默想，舉目一看，見來了些駱駝。」', slot:'bg'}
  },
  {
    chapter:'GEN25', sceneEmoji:'🍲', readTime:4,
    guide:{
      intro:'亞伯拉罕活到一百七十五歲離世，以撒和以實瑪利一同把他葬在麥比拉洞——上一代的故事在這裡收尾。以撒的妻子利百加懷了雙胞胎，神在她還沒生產前就說了一句翻轉常理的話：將來大的要服事小的。故事很快跳到雙胞胎長大後一個平常的黃昏：以掃打獵回來，餓得受不了，用長子的名分換了一碗紅豆湯。',
      outline:[
        {nodes:'1-11節', text:'亞伯拉罕又娶基土拉，生了幾個兒子，把家業都給了以撒，庶出的兒子只分到財物就被打發往東方去；亞伯拉罕一百七十五歲離世，以撒、以實瑪利一同把他葬在麥比拉洞，神賜福給以撒。'},
        {nodes:'12-18節', text:'以實瑪利的十二個兒子按著家譜列出，各自作了族長；以實瑪利一百三十七歲離世。'},
        {nodes:'19-26節', text:'以撒為不生育的利百加向耶和華祈求，利百加懷了雙胞胎，孩子在腹中相爭；耶和華對她說，將來大的要服事小的。先出生的渾身有毛，取名以掃；隨後出生的手抓住哥哥的腳跟，取名雅各。'},
        {nodes:'27-34節', text:'兩個孩子長大，以掃善於打獵，雅各為人安靜；以撒偏愛以掃，利百加偏愛雅各。有一天以掃打獵回來累昏了，向雅各要一碗紅豆湯，雅各要他先拿長子的名分來換，以掃就此把長子的名分賣了。 ✦'}
      ],
      focus:'今天聚焦在33-34節那個交易的瞬間——不是評斷以掃的人品，是看那一刻的心態：一個人在什麼狀態下，會願意用長遠看重的東西，換一個馬上能解決的難受。',
      hard:['25:1-18 基土拉的兒子與以實瑪利的十二個兒子，是家譜性質的名單，不必刻意記人名，讀過去就好，重點在19節起以撒一家的故事。']
    },
    verse:'「於是雅各將餅和紅豆湯給了以掃，以掃吃了喝了，便起來走了。這就是以掃輕看了他長子的名分。」',
    verseRef:'—— 創世記 25:34',
    scene:'以掃是打獵的人，常常一整天在外面奔波；雅各是顧家的人，常留在帳棚附近煮東西。那天以掃從田野回來，累到說不出別的話，只剩一句：把那紅湯給我，我快不行了。雅各沒有直接遞湯，開了一個條件：你今天把長子的名分賣給我。以掃幾乎沒有猶豫——他吃了、喝了，然後站起來，像什麼事都沒發生一樣，走了。',
    q:'以掃不是笨，他當下要的只是讓那種餓昏的難受快點過去；長子的名分再重要，也遠得摸不著。你有沒有過那種——為了讓眼前的難受快一點結束，把一個你其實很看重、卻不是「現在」用得上的東西，很輕易地讓掉的時候？',
    choices:[
      {k:'A', text:'老實說，我常常在很累、很委屈的時候，先讓自己好受一點，其他事以後再說——不只發生過一次'},
      {k:'B', text:'讀到以掃這樣做，沒有很激動的感覺，比較像是想起自己也做過類似的選擇，只是沒有這麼戲劇化'},
      {k:'C', text:'通常我會逼自己先等一下，看清楚代價再決定要不要放掉重要的東西——這種當下衝動的事很少發生在我身上'},
      {k:'D', text:'知道應該想遠一點，可是真的到那個地步——餓、累、煩到受不了——理智整個斷線，等回過神已經做了決定，老實說我做不到'}
    ],
    responses:{
      A:'以掃那句「我將要死，這長子的名分於我有甚麼益處呢」，是餓昏頭時的誇大——經文沒有寫他真的快餓死了，那碗紅豆湯解決的，只是眼前那一刻的難受，換走的卻是遠遠更大的東西。你也一樣：那個當下覺得「先讓這感覺過去比較重要」的判斷，往往是餓、累、委屈在替你做決定，不是你自己在做決定。今天不用去改哪個決定，只是對自己說一句話：那一刻的難受是真的，但它不是全部。',
      B:'會讀到自己在裡面，不代表你也做過一樣戲劇化的交易——多數時候，我們讓掉重要東西的方式安靜得多，甚至事後很久才發現少了什麼。經文寫以掃「吃了喝了，便起來走了」，若無其事到讓人心驚——那份若無其事，才是這一章最不舒服的地方，不是他有多餓。今天留意一下，有沒有哪件事，你也是這樣吃了喝了就起來走了，很久以後才想起代價。',
      C:'會先讓自己等一下再決定，是一件值得留著的習慣——不是每個人在飢餓、疲憊或委屈的當下，都還有力氣按暫停鍵。這一章沒有替以掃找藉口，也沒有說他罪有應得，只是老實記下那一刻發生了什麼。今天可以做的，是把這個習慣講給一個你信得過的人聽：我通常會逼自己等一下再決定。',
      D:'理智斷線那一刻，不是意志力不夠，是餓、累、煩已經先佔滿了整個人——以掃在那一刻大概也不覺得自己在做什麼重大決定，只覺得眼前這口氣終於能喘過來。經文沒有停在那裡審判他，反而是很久以後才讓代價浮出來。今天不用假裝自己下次會不一樣，只需要記得一件事：等回過神來，看看自己剛剛用了什麼換了什麼。',
    },
    reflectionTitle:'輕看的那一刻',
    reflection:'「這就是以掃輕看了他長子的名分」——這句話是敘事者的評語，不是神當場的審判，也不是以掃自己說的懺悔。經文只是誠實記下：在那個又餓又累的午後，長遠的名分，輸給了眼前立刻能解決的難受。這不是在說以掃這個人有多輕率，是在說「餓」這種很小、很立即的感受，力氣有時候比我們以為的大得多。\n\n你手上有沒有一件事，是你嘴上說很看重，卻常常在累、餓、煩、委屈的那一刻，第一個被你放掉的？不用現在就想出答案，只是先老實承認：那一刻的難受是真的，只是它從來不是全部。',
    baseItem:{emoji:'🍲', name:'那碗紅豆湯', desc:'「以掃對雅各說：『我累昏了，求你把這紅湯給我喝。』因此以掃又叫以東。」', slot:'hand'},
    bonusItem:{emoji:'📜', name:'腹中的宣告', desc:'「耶和華對她說：兩國在你腹內；兩族要從你身上出來。這族必強於那族；將來大的要服事小的。」', slot:'bg'}
  },
  {
    chapter:'GEN26', sceneEmoji:'💧', readTime:4,
    guide:{
      intro:'饑荒再度來臨，以撒本可仿效父親下埃及，耶和華卻在這時顯現，吩咐他留在這地，並重申對亞伯拉罕起的誓。他在基拉耳說了跟父親同一個謊，神仍保守了他和利百加。後半章的重心轉到井——以撒重新挖開父親留下的井，非利士人卻一再爭奪；他不留下來爭，換地方再挖，直到有一口井沒有人再跟他搶。',
      outline:[
        {nodes:'1-6節', text:'饑荒再臨，耶和華吩咐以撒不要下埃及，要住在他所指示的地，並重申對亞伯拉罕起的誓——後裔繁多、萬國因你得福；以撒就住在基拉耳。'},
        {nodes:'7-11節', text:'那地的人問起利百加，以撒像父親一樣，怕人為她的美貌殺他，就說她是妹子；亞比米勒從窗戶看穿了這謊，卻下令全民不可加害他們。'},
        {nodes:'12-16節', text:'以撒在那地耕種，一年收成百倍，耶和華賜福給他，他就日增月盛，成了大富戶；非利士人因此嫉妒，把他父親當年所挖的井全都塞住，亞比米勒也請他離開。'},
        {nodes:'17-22節', text:'以撒離開，在基拉耳谷重新挖開父親的舊井，又挖出一口活水井；基拉耳的牧人兩次與他相爭，他兩次讓井、換地方再挖，直到第三口井沒有人再爭，就給那井起名利河伯，說耶和華給他們寬闊之地。 ✦'},
        {nodes:'23-35節', text:'以撒上別是巴去，耶和華當夜向他顯現，重申「不要懼怕、我與你同在」的應許；他在那裡築壇、挖井。亞比米勒帶著朋友和軍長主動來求和，兩人設筵立約，平平安安分開；末了兩節記下以掃娶了外族女子為妻，使父母心裡愁煩。'}
      ],
      focus:'今天聚焦在兩次讓井、第三次才有寬闊之地——以撒沒有留下來爭，換地方再挖，直到有一口井沒有人跟他搶。',
      hard:[
        '亞比米勒這名字在創世記出現不只一次（20章亞伯拉罕遇到的、這裡以撒遇到的），很可能是那個時代非利士王共用的頭銜或名字，不必糾結是不是同一個人，不影響本章的意思。',
        '井名（埃色、西提拿、利河伯、示巴）不用刻意背，重點只是次數的變化：前兩次被爭，第三次沒人爭。',
        '34-35節以掃娶妻像是突然接上的兩節，跟前面井的故事沒有直接關聯，讀過去即可，不必費力找連結。'
      ]
    },
    verse:'「以撒離開那裡，又挖了一口井，他們不為這井爭競了，他就給那井起名叫利河伯。他說：『耶和華現在給我們寬闊之地，我們必在這地昌盛。』」',
    verseRef:'—— 創世記 26:22',
    scene:'以撒重新挖開父親留下的水井，才剛有活水冒出來，基拉耳的牧人就跑來說「這水是我們的」。他沒有跟他們吵，讓了井，換個地方再挖；第二口井，同樣的事又發生一次。他還是沒有留下來爭，再往前走，再挖一口——這一次，沒有人跟他搶，他說：耶和華給我們寬闊之地了。',
    q:'以撒不是打不過——他的僕人、牲畜比對方多得多，卻兩次都選擇讓井、換地方，而不是留下來爭到底。直到第三口井沒有人再爭，他說「耶和華現在給我們寬闊之地」——把寬闊算在神身上的，是以撒自己。你回頭看，那些讓你終於能喘口氣的地方，是你自己爭來的，還是走著走著才出現的？',
    choices:[
      {k:'A', text:'有，遇到這種事我通常就直接換地方重新開始，不太會留下來吵'},
      {k:'B', text:'多半是我自己爭來的吧，只是說不生氣是騙人的，每次心血被人一句話拿走，我都氣到手在抖，只是沒表現出來'},
      {k:'C', text:'說不上來，我只知道道理我都懂，但要我笑著讓開、看自己做的東西變成別人的，我真的做不到'},
      {k:'D', text:'我通常會據理力爭，覺得是我先做的、先花的力氣，憑什麼要我讓'}
    ],
    responses:{
      A:'經文沒有寫以撒讓井時心裡在想什麼，只記下動作——他讓，他走，他再挖一口；而他上別是巴的那一夜，是神先對他說「不要懼怕！因為我與你同在」。也許你也是這樣，不是沒有感覺，只是選擇不留下來吵。今天不用做什麼，只需要在心裡記下一句：這次，我又換了地方，而不是留下來吵。',
      B:'氣還沒消，不代表你做得不好——以撒把那口井叫埃色，就是「相爭」的意思，他沒有假裝不生氣，連井名都留下了痕跡。你的氣，也可以先被看見，不必立刻消化成平靜。今天可以問自己一句：如果不用忍耐、不用假裝沒事，我現在最想做的是什麼？',
      C:'「笑著讓開」本來就不是這一章教的功課——經文沒有寫以撒笑著讓開，只記下他讓了、走了、再挖了一口，中間的表情經文沒有交代。你不需要假裝輕鬆。今天可以跟他說一句最誠實的話：這次我讓，不是因為我不介意。',
      D:'據理力爭沒有不對——以撒後來面對主動來講和的亞比米勒，也直接問了一句「你們既然恨我，為什麼到我這裡來」，不是笑臉相迎。只是這一章記的兩次讓井，不是因為他打不過。今天如果正在一件值得爭的事上，可以先做一件事：去問對方一句「你們要的到底是什麼」，而不是先擺出防守的姿態。',
    },
    reflectionTitle:'寬闊之地',
    reflection:'以撒重新挖開父親留下的井，非利士人卻兩次跑來說「這水是我們的」；他沒有留下來爭對錯，也沒有找亞比米勒理論，兩次都是讓了井、換個地方再挖。經文沒有解釋他心裡怎麼想，只記下動作和井名——埃色、西提拿，都是「相爭」的意思。直到第三口井，沒有人再跟他搶，他才說了一句話：耶和華現在給我們寬闊之地。\n\n你有沒有一件事，是你已經讓了不只一次，卻還沒有等到那個「沒有人再爭」的地方？今天不必決定要不要繼續讓，只是問自己一句：我現在讓，是因為信有寬闊之地在前面，還是只是太累了？兩者都可以誠實承認。',
    baseItem:{emoji:'🪣', name:'重新挖出的井', desc:'「當他父親亞伯拉罕在世之日所挖的水井因非利士人在亞伯拉罕死後塞住了，以撒就重新挖出來，仍照他父親所叫的叫那些井的名字。」', slot:'hand'},
    bonusItem:{emoji:'🌌', name:'不要懼怕的應許', desc:'「我是你父親亞伯拉罕的神，不要懼怕！因為我與你同在，要賜福給你，並要為我僕人亞伯拉罕的緣故，使你的後裔繁多。」', slot:'bg'}
  },
  {
    chapter:'GEN27', sceneEmoji:'🏹', readTime:6,
    guide:{
      intro:'以撒年老，眼睛昏花到認不出眼前站的是誰，他把大兒子以掃叫來，要他去田野打獵、做成美味，好在死前給他祝福。利百加在旁邊全聽見了，趁以掃還在田野，讓小兒子雅各穿上哥哥的衣服、用山羊羔皮包住光滑的手，端著羊肉走進父親的帳棚。祝福說出口就收不回來——等以掃真的端著野味回來，屋子裡只剩下父親的戰兢，和他自己的哭聲。',
      outline:[
        {nodes:'1-4節', text:'以撒年老眼睛昏花，叫以掃拿器械往田野打獵、照他所愛的做成美味，要在未死之先給他祝福。'},
        {nodes:'5-17節', text:'利百加聽見了，叫雅各去羊群裏拿兩隻肥山羊羔；她做成美味，把以掃上好的衣服給雅各穿上，又用羊羔皮包在他的手上和頸項的光滑處。'},
        {nodes:'18-29節', text:'雅各冒名進去。以撒問了、摸了、又聞了衣服上的香氣，仍辨不出他來，就把天上的甘露、地上的肥土、多國跪拜都祝福給了他。'},
        {nodes:'30-40節', text:'以掃端著野味回來，才知道福已經給出去了。他放聲痛哭：「我父啊，求你也為我祝福！」以撒大大地戰兢，最後仍開口對他說了話。 ✦'},
        {nodes:'41-46節', text:'以掃怨恨雅各，心裏盤算要殺他；利百加打發雅各連夜逃往哈蘭投奔拉班，又對以撒說起赫人女子的事。'}
      ],
      focus:'今天聚焦在以掃喊出來的那一句——「你只有一樣可祝的福嗎？」這一章沒有替誰辯護，它先讓這個哭聲被聽見。',
      hard:[
        '讀到雅各騙成了、還真的得了福，很容易卡在「神是不是站在騙子那邊」。這一章沒有稱讚雅各的做法，也沒有寫這是神吩咐他做的；它只記下事情怎麼發生，以及代價——雅各當天就得連夜逃命，離開家。先讀它記了什麼，不急著替它下判決。',
        '「祝福已經給出去就收不回來」對現代人很難懂：講錯了改口不就好了嗎？在那個年代，父親臨終前當眾說出的祝福是有效力的交代，說出口就算數。知道這一點，才會懂以撒為什麼「大大地戰兢」，以掃為什麼只剩下哭。'
      ]
    },
    verse:'「以掃對他父親說：『父啊，你只有一樣可祝的福嗎？我父啊，求你也為我祝福！』以掃就放聲而哭。」',
    verseRef:'—— 創世記 27:38',
    scene:'以撒老了，眼睛昏花到認不出眼前的人是誰。他把大兒子以掃叫來，要他去打獵做一頓美味，好在死前給他祝福。利百加在旁邊聽見了，趁以掃還在田野，讓小兒子雅各穿上哥哥的衣服、用山羊羔皮包住光滑的手，端著羊肉走進父親的帳棚。等以掃真的打完獵、做好美味、端進來，福已經給出去了。他站在父親面前，放聲痛哭。',
    q:'以掃是照著父親說的一步一步做的：拿了弓箭、去了田野、打了獵、做成美味、端進帳棚。等他把盤子放下，才知道那份福已經是別人的了。他沒有問「這公不公平」，他喊的是——「你只有一樣可祝的福嗎？」在你自己的家裡，你有沒有過那種：該輪到你的，好像已經被誰拿走了？',
    choices:[
      {k:'A', text:'有，那種「明明是我做的，看見的卻是別人」在家裡發生過，到現在提起還會悶'},
      {k:'B', text:'老實說我大概是家裡被偏愛的那一個，這題我得從另一邊想'},
      {k:'C', text:'我家沒有這種事，或者說我很早就不跟人比了，誰拿到什麼我沒特別感覺'},
      {k:'D', text:'家裡的事我不太想翻出來，能不談就不談'}
    ],
    responses:{
      A:'以掃的哭沒有被寫得體面——經文寫了一次「放聲痛哭」，隔幾節又寫了一次「放聲而哭」。它沒有替雅各說一句好話，也沒有寫一句「以掃該懂事一點」；它就讓那個哭聲留在那裡，沒有人來把它收走。你悶到現在，不是你小氣。今天不必去跟誰要一個公道，只要對自己把那句沒說完的話說完整：「那件事，我到現在還在意。」',
      B:'從被偏愛的那一邊看這一章，其實更難。雅各得了福，當天就得連夜逃命；他拿到的東西，沒有讓家裡任何一個人變得比較好過。你不需要為自己被偏愛道歉，但你可能是家裡唯一看得見另一個人站在門外的人。今天挑家裡那個常常被排在後面的人，跟他說一句具體的——不是安慰，是承認：「那次是你做的，我記得。」',
      C:'不比較是一種安穩，不必為了做這一題硬去挖出什麼感覺來。只是這一章裡真正說話的人只有兩個，另一個人一直在門外沒出聲。今天不用逼自己有感覺，只留一個問題在心裡走一天：我家有沒有一個人，他做的那一份，一直沒有人提起？',
      D:'不想翻，通常不是因為不在意，是因為知道翻開會痛。以掃那句話卡了很多年才喊出來，喊出來的時候也沒有立刻換到什麼。你今天不用打開它。只要跟神說一句就好：「那裡我還打不開，你先知道就好。」'
    },
    reflectionTitle:'放聲痛哭',
    reflection:'以掃做的每一件事都照著父親講的：拿了器械往田野去、打了獵、照他父親所愛的做成美味、端進帳棚。他沒有偷懶、沒有走捷徑。等他把盤子放下，福已經給了別人。他問出來的那句話很難聽，也很誠實——「你只有一樣可祝的福嗎？」那不是在爭家產，那是一個兒子在問：在你這裡，有沒有哪怕一份，是留給我的。經文沒有替雅各的欺騙說任何好話，也沒有在這一章下任何判決；它只是把那個哭聲原原本本留在紙上，寫了兩次。\n\n你家裡有沒有一件事，是你照著做了、做完了，卻沒有輪到你？今天不必去要一個公道，也不必先原諒誰。只把那句一直沒說出口的話寫下來，寫完整，不刪字——先讓它被說出來一次。',
    baseItem:{emoji:'🍖', name:'端進來的野味', desc:'「也做了美味，拿來給他父親，說：『請父親起來，吃你兒子的野味，好給我祝福。』」', slot:'hand'},
    bonusItem:{emoji:'🌄', name:'留給以掃的話', desc:'「他父親以撒說：地上的肥土必為你所住；天上的甘露必為你所得。」', slot:'bg'}
  },
  {
    chapter:'GEN28', sceneEmoji:'🪜', readTime:4,
    guide:{
      intro:'雅各剛用假裝的聲音、借來的衣服，騙走了本該屬於以掃的祝福，這時哥哥正等著要他的命。以撒把他打發往巴旦‧亞蘭去，說是要他在本族中娶妻，其實也是把他支開避難。他孤身上路，天黑了，前不着村後不着店，撿起一塊石頭枕在頭下，就睡在曠野地上——這是他這輩子最狼狽的一晚，神卻在這個時候先開口。',
      outline:[
        {nodes:'1-5節', text:'以撒祝福雅各，打發他往巴旦‧亞蘭去，到母舅拉班家中娶妻。'},
        {nodes:'6-9節', text:'以掃見狀，才明白父親不喜迦南女子，於是又娶了以實瑪利的女兒瑪哈拉。'},
        {nodes:'10-17節', text:'雅各出了別是巴，向哈蘭走，日落野宿，夢見天梯與神的使者上去下來；神先開口，應許與他同在，總不離棄他；雅各醒後懼怕，說「耶和華真在這裏，我竟不知道」。 ✦'},
        {nodes:'18-22節', text:'雅各清早起來，把所枕的石頭立作柱子，澆油在上面，起名伯特利，並許願。'}
      ],
      focus:'今天留意神開口的順序——雅各什麼都還沒做、什麼都還沒求，甚至還沒醒，神已經先開口把應許說給他聽。',
      hard:['6-9節以掃另娶瑪哈拉，經文沒有寫他當時在想什麼，不必替他猜動機，讀過去即可。','地名：這地方原本叫路斯，雅各醒來後改名叫「伯特利」（神的殿），是同一個地方換了名字，不是兩個地方。']
    },
    verse:'「我也與你同在。你無論往哪裏去，我必保佑你，領你歸回這地，總不離棄你，直到我成全了向你所應許的。」',
    verseRef:'—— 創世記 28:15',
    scene:'雅各才騙了父親、搶了哥哥應得的祝福，正因哥哥要殺他而逃命。他一個人走在往哈蘭的路上，日頭落了，前不着村後不着店，撿起一塊石頭當枕頭，就睡在曠野地上。這一夜，神先開口——在雅各醒來、認錯、開口求之前，就已經把應許說給了他聽：「我也與你同在。」',
    q:'雅各什麼都還沒做、什麼都還沒求，甚至還在睡，神已經先開口說了應許。你有沒有過那種——在自己都覺得難以見人的時候，有人（或神）先一步靠近，不是等你先低頭、先證明自己沒事，才理你？',
    choices:[
      {k:'A', text:'有，還不只一次——在我最不像話的時候，還是有人先開口找我，不是等我先低頭'},
      {k:'B', text:'說實話我很渴望這種事，但每次都要我先開口道歉、先證明自己沒事，才有人理我'},
      {k:'C', text:'我比較覺得關係是雙向的，總要有人先伸手，與其等，不如我自己先開口比較實際'},
      {k:'D', text:'老實說我做不到——對方沒先低頭、沒先說清楚，我很難先靠近，寧可先算了'}
    ],
    responses:{
      A:'經文沒有說雅各配得這個應許——他前一刻還在騙人、正在逃命，這一刻神已經開口說「我也與你同在」。神的開口沒有等雅各先說明白、先認錯。你如果也遇過這樣的事，那不是運氣好，是那個人（或神）選擇先靠近。今天去跟那個曾經先靠近你的人說一句：「那次你先開口，我一直記得。」',
      B:'經文裡雅各是先被找到，不是先證明自己配得——神在雅各什麼都還沒做之前就先開口。你渴望的那種「先被找到」是合理的渴望，不是要求太多。今天不必再等對方先低頭，你可以主動去找一個人說：「我不想每次都先證明自己沒事才被在乎，這次可以先說嗎？」',
      C:'「先伸手比較實際」這個想法沒有錯，但這一章記的不是雅各先伸手換來神的應許，而是神先開口，雅各什麼都還沒做。經文沒有要你放棄這個理性判斷，只是留了一個問題給你：如果神對你，也不是先等你證明自己配得呢？今天帶著這個問題，選一件小事，試着不先算對方夠不夠資格，就先開口一次。',
      D:'這個「做不到」是真的，不用勉強自己突破。經文也沒有說雅各先跨出了哪一步——他睡着的時候什麼都沒做，是神先開口的。你不必先去靠近誰，今天只需要留意一件事：有沒有一件小事，是別人不等你先低頭、就先靠近你的？看到了，記下來就好，不必現在就有回應。',
    },
    reflectionTitle:'他先開口',
    reflection:'雅各出別是巴時，身份很清楚——他是騙子，是逃亡者，前一刻才用假裝的聲音、借來的衣服騙走了父親的祝福，這時哥哥正等着要他的命。他沒有行李，沒有僕人隨行，只有腳下的路和身後追來的怒氣。天黑了，前不着村後不着店，他撿起一塊石頭枕着，就睡在曠野地上——這大概是他這輩子最狼狽的一晚。神卻是在這個時候開口，不是等他先醒來認錯，也不是等他先走到目的地證明自己浪子回頭，他先說了「我也與你同在」。\n\n雅各醒來說的第一句話不是感謝，是驚訝——「耶和華真在這裏，我竟不知道」。他沒想到神會在這種地方、這種時候找上他。你有沒有想過，神願意開口的時候，未必是等你先把自己收拾好？',
    baseItem:{emoji:'🪨', name:'頭下的石頭', desc:'「到了一個地方，因為太陽落了，就在那裏住宿，便拾起那地方的一塊石頭枕在頭下，在那裏躺臥睡了，」', slot:'hand'},
    bonusItem:{emoji:'🪜', name:'立在地上的梯子', desc:'「夢見一個梯子立在地上，梯子的頭頂著天，有神的使者在梯子上，上去下來。」', slot:'bg'}
  },
  {
    chapter:'GEN29', sceneEmoji:'👁️', readTime:5,
    guide:{
      intro:'雅各離開家往東走，在井旁遇見拉結，被舅舅拉班接進家門。他為拉結服事七年，婚宴之夜卻被送進了大女兒利亞；他再服事七年才娶到拉結。這一章的後半轉了鏡頭——不再寫雅各愛誰，而是寫那個沒被愛的人，和她給四個兒子起的名字。',
      outline:[
        {nodes:'1-14節', text:'雅各到了東方人之地，在井旁遇見牧羊的拉結，放聲而哭；拉班跑來迎接，說「你實在是我的骨肉」。'},
        {nodes:'15-20節', text:'拉班問他要甚麼工價。雅各說願為小女兒拉結服事七年——他因為深愛拉結，看這七年如同幾天。'},
        {nodes:'21-30節', text:'婚宴那晚拉班送來的是利亞。到了早晨雅各才看見，質問拉班；拉班以「這地方沒有這規矩」回覆，雅各又服事七年，並且愛拉結勝似愛利亞。'},
        {nodes:'31-35節', text:'耶和華見利亞失寵，就使她生育。她連生四子，每個名字都是她自己取的，每個名字後面都跟著她說的一句話。 ✦'}
      ],
      focus:'今天聚焦在 31-35 節那四個名字——名字是利亞自己說出口的話，不是族譜的裝飾。讀的時候把每個名字和它後面那句話連起來看。',
      hard:[
        '17 節「利亞的眼睛沒有神氣」歷來有不同的理解，有人讀作視力不好，有人讀作眼神黯淡。經文只給了這一句，不必替她下定論，讀過去就好。',
        '一整晚為甚麼認不出人來，經文完全沒有交代，只寫「到了早晨，雅各一看是利亞」。不用停在這裡推理，重量在早晨那一句。',
        '悉帕、辟拉兩個婢女的名字在 24、29 節突然出現，是為後面幾章鋪路的；這一章不用記，往下讀自然會再遇到。'
      ]
    },
    verse:'「耶和華見利亞失寵，就使她生育，拉結卻不生育。」',
    verseRef:'—— 創世記 29:31',
    scene:'雅各為了拉結服事拉班七年，因為深愛拉結，看這七年如同幾天。婚宴那晚，拉班把大女兒利亞送了進來；到了早晨，雅各一看是利亞。他再服事七年娶了拉結，經文接著補上一句：他愛拉結勝似愛利亞。故事到這裡轉了鏡頭——後半沒有再寫雅各，寫的是利亞，和她連著生的四個兒子。',
    q:'利亞被送進一段本來不是為她準備的婚姻，經文寫她「失寵」。她給第一個兒子起名的時候說：「如今我的丈夫必愛我」——這句話，經文後來沒有說它實現了。你有沒有過那種感覺：自己是被留下的那一個，不是被選的那一個？',
    choices:[
      {k:'A', text:'有，而且到現在還會痛——我很清楚自己在誰心裡不是第一順位'},
      {k:'B', text:'有，但我不會講出來，講了好像在討拍'},
      {k:'C', text:'沒有特別這種感覺，我大多時候不太去比自己排第幾'},
      {k:'D', text:'這種感覺我以前很重，現在比較不等誰轉過來看我了——重心早就放在別的地方'}
    ],
    responses:{
      A:'這一章沒有寫雅各後來改變了。它寫的是「耶和華見利亞失寵，就使她生育」——動的是神，不是雅各。利亞第一個兒子的名字裡那句「如今我的丈夫必愛我」，經文自始至終沒有回頭說它應驗了。你的痛不需要被翻譯成一堂功課才有資格存在。今天不必想通，也不必原諒誰，只對自己說一句實話：「這件事到現在還會痛。」說完就好。',
      B:'怕講了像討拍，所以連提都不提——很多人的預設就是這樣。利亞沒有把話吞下去，她把話放進兒子的名字裡，那句話從此每天被叫上好幾次。你不必做到那樣。今天只找一個人，一個就好，跟他說一句：「有件事我一直沒講。」講不講得下去都算數。',
      C:'不常量自己排第幾，那是一個好處境，不用替自己補上一段沒有的傷。這一章你可以站在旁邊看：經文用四節寫完四個孩子的名字，卻先用一整節寫神看見那個沒被愛的人。今天甚麼都不用做，只把 31 節那句記下來——耶和華見利亞失寵。哪天你身邊有人正好是那個沒被選上的，你會想起這一句。',
      D:'不再等那個人轉過來，這是真的走過來了，不是麻木——兩者從外面看很像，只有你自己分得出來。利亞走到第四個名字的時候，句子裡也不再有「我的丈夫」，她說的是「這回我要讚美耶和華」；但經文寫的動的是神，不是雅各，她的重心是被接住之後才移過去的。今天想一個現在真的承接你的地方，把它的名字說出來——一個人、一個小組，或一件你每天回去做的事。'
    },
    reflectionTitle:'四個名字',
    reflection:'利亞的四個兒子，名字都是她自己取的，每一個後面都接著她說的一句話。呂便——「耶和華看見我的苦情，如今我的丈夫必愛我」；西緬——「耶和華因為聽見我失寵」；利未——「我給丈夫生了三個兒子，他必與我聯合」。前三個名字繞著同一個人轉：我的丈夫。到了第四個，她說「這回我要讚美耶和華」，給他起名叫猶大。這一章寫到這裡就停了——沒有說雅各後來愛她了，也沒有說她從此不再難過。經文說的是神看見、神聽見，不是說那個人變了。\n\n你心裡有沒有一個名字、一段關係，是你一直在等對方轉過來看你一眼的？今天不必逼自己「不在乎了」，那不是這一章在做的事。只問一句：如果那個人始終沒有轉過來，你手上還剩下甚麼是真的？想到甚麼就寫下來，一句也好。',
    baseItem:{emoji:'🏷️', name:'苦情的名', desc:'「利亞懷孕生子，就給他起名叫呂便，因而說：『耶和華看見我的苦情，如今我的丈夫必愛我。』」', slot:'hand'},
    bonusItem:{emoji:'🎵', name:'讚美的名', desc:'「她又懷孕生子，說：『這回我要讚美耶和華』，因此給他起名叫猶大。這才停了生育。」', slot:'hat'}
  },
  {
    chapter:'GEN30', sceneEmoji:'🐑', readTime:5,
    guide:{
      intro:'雅各在拉班家娶了利亞和拉結兩姊妹——一個是他愛的，一個是先生孩子的。這一章接著上一章往下寫：利亞連生四子之後，拉結終於開口了。整章讀下來會發現一件事，這裡的孩子名字幾乎都是母親在說一句話，而且是說給對方聽的。後半章鏡頭換到羊群，雅各和拉班算工價、算羊，算法一樣精細。',
      outline:[
        {nodes:'1-8節', text:'拉結見自己沒有生育，嫉妒姊姊，對雅各說「你給我孩子，不然我就死了」；她把使女辟拉給雅各，生下的兩個兒子，一個名字是「神伸了我的冤」，一個記著「我與我姊姊大大相爭，並且得勝」。 ✦'},
        {nodes:'9-13節', text:'利亞見自己停了生育，也把使女悉帕給雅各；兩個兒子的名字一個叫「萬幸」，一個叫「我有福啊」。'},
        {nodes:'14-21節', text:'呂便在田裡尋見風茄，兩姊妹為風茄和丈夫討價；利亞又生了三個兒子與女兒底拿，她說「我丈夫必與我同住」。'},
        {nodes:'22-24節', text:'神顧念拉結，她生下約瑟，說「神除去了我的羞恥」。'},
        {nodes:'25-43節', text:'雅各要回本鄉，與拉班議定工價；他挑出有紋有點的羊、用剝了白紋的枝子牧羊，末了雅各極其發大。'}
      ],
      focus:'今天聚焦在名字上——但、拿弗他利、迦得、亞設，每個名字背後都是一句「我比她……」或「我終於……」。孩子成了兩個女人的計分板，經文原樣記下，一句評語也沒有加。',
      hard:['3-13 節的做法今天讀來很刺：把使女給丈夫，生下的孩子算主母的。那是當時的家族做法，經文只是記下來，沒有一句稱讚它，也沒有把它寫成解決辦法——接下來發生的是更多的相爭。','14 節的「風茄」是當時被當作助孕的植物。值得留意的是：拿到風茄的是拉結，接著懷孕的卻是利亞（17 節）；經文沒有說風茄有效。','37-42 節雅各用剝了白紋的枝子讓羊配種，讀不懂那個做法沒關係——敘事的重點不是育種原理，是羊群最後歸了誰。']
    },
    verse:'「拉班對他說：『我若在你眼前蒙恩，請你仍與我同住，因為我已算定，耶和華賜福與我是為你的緣故』」',
    verseRef:'—— 創世記 30:27',
    scene:'利亞一個接一個生兒子，拉結一個也沒有。拉結對雅各說：「你給我孩子，不然我就死了。」接下來就是兩個女人的拉鋸——使女、孩子、名字，連田裡的風茄都能拿來換一夜。到了後半章鏡頭一換，變成雅各和拉班在算羊：誰的羊多、工價怎麼分。整整一章的人都在數自己有多少，以及比對方少了多少。',
    q:'這一章從頭到尾都在數：誰生了幾個、誰的名字裡寫著誰贏了、誰的羊比較多。連雅各自己也在算——「我未來之先，你所有的很少，現今卻發大眾多」。你有沒有一件事，是你會不自覺拿去跟別人比，比完就覺得自己少了一塊的？',
    choices:[
      {k:'A', text:'有，而且很具體——某個人的近況一出現，我心裡就會刺一下'},
      {k:'B', text:'我會直接去問對方是怎麼做到的——與其在旁邊算，不如去要方法'},
      {k:'C', text:'我沒特別在比，這章看下來比較像在看別人家的事'},
      {k:'D', text:'老實說我不想承認，乾脆不看——那個人的消息我都直接滑過去'}
    ],
    responses:{
      A:'經文把拉結那句話原樣記下來——「你給我孩子，不然我就死了」——後面沒有加一句評語，沒有說她不該這樣講，也沒有解釋為什麼姊姊生得出來、她生不出來。那一刺是真的，你不必先把它處理乾淨，才有資格站在這裡讀。今天對那個人說一句真心話——不是客套的稱讚，是你真正想說的那句。',
      B:'雅各也在算：「我未來之先，你所有的很少，現今卻發大眾多」，然後問「如今，我甚麼時候才為自己興家立業呢」。算得出來的東西，通常也是最容易被拿去排名的東西；去問方法，是把尺換成路——你不再站在旁邊量，而是走上去。這禮拜真的去問一個人：你當初是怎麼開始的？',
      C:'也好，這不是每個人隨時都在的狀態，硬要挖出一件來反而假。倒是這一章裡有兩個女人，一輩子被放在同一把尺上量，而量她們的不只是彼此。今天可以想一個你知道正被拿來比的人，傳一句「最近還好嗎」給他，不加建議、不加鼓勵。',
      D:'不看，是一種讓自己過得下去的方式，不必為此道歉。只是滑掉他的近況，通常滑不掉那件事本身。今天不必去看，只問自己一句：我滑過去的是那個人，還是那件我其實還在意的事？'
    },
    reflectionTitle:'少一塊',
    reflection:'這一章的孩子幾乎每一個都被命名成一句話：但是「神伸了我的冤」，拿弗他利是「我與我姊姊大大相爭，並且得勝」，迦得是「萬幸」，亞設是「我有福啊」。兩個女人拿孩子當計分板，連田裡的風茄都能拿來交換一夜；後半章換成雅各和拉班算羊，算得一樣精細。經文一句評語都沒有加，沒有裁定誰對誰錯，也沒有解釋為什麼一個生得出來、一個生不出來。到了 22 節寫「神顧念拉結」——那是記在拉結身上的一件事，不是一條規則；同一章裡，利亞要的是「我丈夫必與我同住」，經文到最後也沒有寫成應允。\n\n奇怪的是，那句「耶和華賜福與我是為你的緣故」，是拉班說的——一個佔了雅各便宜的人，反而先看見雅各身上有什麼；而雅各自己還在算什麼時候才能興家立業。你心裡那把尺，量的是哪一件事？今天不必得出「其實我也不差」這個結論，只要把那把尺拿出來看一眼：這件事，你是從什麼時候開始拿去跟人比的，比的又是誰？',
    baseItem:{emoji:'🌿', name:'剝了白紋的枝子', desc:'「雅各拿楊樹、杏樹、楓樹的嫩枝，將皮剝成白紋，使枝子露出白的來」', slot:'hand'},
    bonusItem:{emoji:'✨', name:'有福的名字', desc:'「利亞說：『我有福啊，眾女子都要稱我是有福的』，於是給他起名叫亞設。」', slot:'hat'}
  },
  {
    chapter:'GEN31', sceneEmoji:'🐫', readTime:7,
    guide:{
      intro:'雅各在拉班家做工二十年，娶妻十四年、牧羊六年，工價還被改了十次。這些年他一直沒有大聲說出來，直到拉班的臉色變了、神吩咐他回本地去，他才悄悄帶著家人牲畜離開；拉結也背著他偷了父親的神像。拉班追上，當面指控他偷竊，雅各被逼到牆角，二十年的委屈這才一次講完。',
      outline:[
        {nodes:'1-16節', text:'拉班的兒子抱怨雅各奪去父親的產業，拉班的臉色也變了；耶和華吩咐雅各回本地去，他召拉結和利亞到田野，一一說明這些年被欺哄、工價被改了十次的事，兩人都同意跟他走。'},
        {nodes:'17-21節', text:'雅各帶著妻子兒女和二十年積蓄的牲畜財物起行；拉班剪羊毛去了，他趁機不告而別，拉結也悄悄偷了父親家中的神像。'},
        {nodes:'22-32節', text:'拉班追了七日才在基列山趕上，前一夜神已在夢中警告他不可對雅各說好說歹；拉班仍當面指控雅各偷了神像，搜遍帳棚卻沒搜出來——拉結把神像藏在駱駝馱簍下，坐在上頭瞞了過去。'},
        {nodes:'33-42節', text:'雅各被冤枉指控，終於發怒——二十年沒說出口的委屈這次一次講完：野獸咬死的自己賠，白日曬黑夜凍不敢閉眼，工價被改了十次。「神看見我的苦情和我的勞碌，就在昨夜責備你。」 ✦'},
        {nodes:'43-55節', text:'拉班與雅各在米斯巴立石為證，彼此起誓不越界相害；雙方獻祭吃喝，拉班清早與外孫女兒親嘴道別，各自回鄉。'}
      ],
      focus:'今天聚焦在雅各那段二十年沒說出口的委屈——他不是挑了一個最好的時機才開口，是被逼到牆角才說；而神的看見，其實走在他開口之前。',
      hard:['31:19 拉結偷了父親家中的神像——經文沒有解釋她為什麼要偷，不必自己猜一個理由（怕父親用假神加害？捨不得離開？），照經文字面往下讀就好，重點不在這裡。','31:47 一堆石頭有兩個名字「伊迦爾‧撒哈杜他」（拉班用亞蘭話）和「迦累得」（雅各用希伯來話）——不是兩件事，是兩個人各自用自己的語言為同一堆石頭取名，讀到不用停下來想是不是漏看了什麼。']
    },
    verse:'「若不是我父親以撒所敬畏的神，就是亞伯拉罕的神與我同在，你如今必定打發我空手而去。神看見我的苦情和我的勞碌，就在昨夜責備你。」',
    verseRef:'—— 創世記 31:42',
    scene:'雅各服事拉班整整二十年，工價被改了十次，野獸咬死的羊自己賠，日曬夜霜沒睡過一個安穩覺——這些他一直沒有大聲說。直到拉班追上他，當著眾人的面指控他偷了神像（其實是拉結背著他偷的，雅各根本不知情），雅各才被逼到牆角。積了二十年的委屈，這次一次全部倒出來。',
    q:'雅各二十年沒開口的委屈，是被逼到牆角才一次講完的。你心裡有沒有一件也是這樣——忍了很久，一直沒找到「對的時機」才敢說出口的事？',
    choices:[
      {k:'A', text:'有，每次想起來心裡還是會揪一下，只是我沒讓任何人知道'},
      {k:'B', text:'有，但要我當面說出來，我做不到，寧可自己收著'},
      {k:'C', text:'有過，但後來找機會講開了，講完真的輕省很多'},
      {k:'D', text:'老實說我沒什麼特別委屈，回頭看那些辛苦大多是我自己甘願的'}
    ],
    responses:{
      A:'雅各憋了二十年才把話說出來——不是等到準備好，是被拉班當面指控偷神像，逼到牆角才一次倒出來。經文記下一件在他開口之前就發生的事：拉班追上他的前一夜，神已經在夢中警告拉班「不可與雅各說好說歹」（31:24）。神的看見，走在雅各的話之前。今天不必馬上找人講，你可以先想一個問題：如果有一個人可以放心聽，我最想先讓誰知道？',
      B:'雅各也不是隨時想說就敢說——他忍了二十年，直到被逼到牆角，才一次全倒出來。經文沒有寫他刻意選了一個「對的時機」，是情況把他推到那裡，話才出來的。你不必現在就去找那個時機，它也不一定會自己出現。今天不必勉強自己去講，只需要在心裡承認一件事：這件事真的委屈，不是我小題大作。',
      C:'雅各後來把話一次講完，不是為了討公道講贏，是把二十年攢著的事攤在陽光下——你也做過這件事，而且知道講開之後真的輕省。經文把他的委屈寫得很具體：野獸咬死的自己賠、十次改工價、白日曬黑夜凍睡不著，不是籠統喊一句「我很苦」。今天你可以做的，是回頭跟當初那個還沒開口的自己說一句：「你後來真的說出來了。」',
      D:'雅各二十年不是隨口喊冤——他列的清單很具體：野獸咬死的自己賠、十次改工價、日曬夜霜睡不著，那是真的過分，不是小題大作。經文沒有說「凡辛苦都是委屈」，如果你回頭看，那些辛苦真的是你甘願的，那很好，不必硬找一件委屈來湊。今天只要對自己說一句：「我現在，是甘心的。」',
    },
    reflectionTitle:'終於說了',
    reflection:'雅各在拉班家做了二十年，聘禮十四年、羊群六年，工價還被改了十次。這些委屈他不是沒感覺，是一直沒說——直到被拉班當面指控偷了神像，那份被冤枉逼到牆角的憤怒，才把二十年的帳一次算清：野獸咬死的自己賠，白日曬黑夜凍，不敢閉眼睡足一覺。而經文記下一件事發生在他開口之前——拉班追上他的前一夜，神已經在夢中警告拉班「不可與雅各說好說歹」（31:24）。雅各還沒說一個字，神已經先看見、先動了手。\n\n你心裡有沒有一件也是這樣——忍了很久、一直找不到「對的時機」才敢說的事？雅各的委屈不是靠他自己說得漂亮才被聽見的，是神先看見了。今天不必急著把整件事一次講給誰聽，你可以先問自己一句：如果神已經看見了，我還需要等到誰才能說？',
    baseItem:{emoji:'📜', name:'同在的應許', desc:'「耶和華對雅各說：「你要回你祖、你父之地，到你親族那裏去，我必與你同在。」」', slot:'hand'},
    bonusItem:{emoji:'🪨', name:'作證的石堆', desc:'「這石堆作證據，這柱子也作證據。我必不過這石堆去害你；你也不可過這石堆和柱子來害我。」', slot:'bg'}
  },
  {
    chapter:'GEN32', sceneEmoji:'🌙', readTime:5,
    type:'node', node:{title:'雅博渡口', text:'從十二章亞伯拉罕離開本地，到雅各在雅博渡口被改名以色列，應許走到了第三代。創世記五十章，你已經走過三十二章了。'},
    guide:{
      intro:'雅各離開舅舅拉班二十年後，帶著兩個妻子、十一個兒子和大批牲畜往迦南走，卻在半路上先收到一個消息：哥哥以掃正帶著四百人迎面而來。二十年前，雅各是騙走以掃長子名分與父親祝福才連夜逃亡的那個人，如今再也躲不掉，只能往前走去見他。他把家人牲畜分成兩隊求自保，連夜送出大批禮物想解以掃的恨，最後獨自留在雅博渡口過夜，遇見一個人與他摔跤直到天亮。',
      outline:[
        {nodes:'1-8節', text:'神的使者迎面而來，雅各卻先聽到以掃帶著四百人來的消息，就甚懼怕，而且愁煩，把人口牲畜分做兩隊，想著就算一隊被擊殺，另一隊還可以逃避。 ✦'},
        {nodes:'9-12節', text:'雅各在懼怕中向神禱告，提醒神自己曾經的應許，也誠實承認：「你向僕人所施的一切慈愛和誠實，我一點也不配得。」'},
        {nodes:'13-21節', text:'連夜揀選成群的牲畜當禮物，一批接一批先遣送過去，盤算著要用禮物解以掃的恨，然後才敢見他的面。'},
        {nodes:'22-32節', text:'眾人與禮物都先渡過雅博河，雅各獨自留下，有一個人來和他摔跤直到黎明，大腿窩扭了，被改名以色列，那地方起名叫毗努伊勒。'}
      ],
      focus:'今天聚焦在32:7——不是後面摔跤那一夜的戲劇性，而是雅各聽到「以掃帶著四百人來了」那一刻的懼怕與愁煩，那才是這整章情緒真正的起點。',
      hard:['地名一次出現好幾個（瑪哈念、西珥、以東、雅博、毗努伊勒），不用一一記住位置——只要抓住雅博是雅各獨自留下摔跤的渡口、毗努伊勒是他隔天給那地方取的名字，就夠讀下去。']
    },
    verse:'「雅各就甚懼怕，而且愁煩，便把那與他同在的人口和羊群、牛群、駱駝分做兩隊，」',
    verseRef:'—— 創世記 32:7',
    scene:'雅各離開舅舅拉班二十年後，正往迦南走，路上先收到消息：哥哥以掃正帶著四百人迎面而來。二十年前，他用一個假身分騙走了父親的祝福，然後連夜逃走，這麼多年沒再見過以掃的面。消息一到，他甚懼怕，而且愁煩——不是那種轉頭就能忘記的懼怕，是那種讓人開始盤算「萬一」的懼怕。他把家人和牲畜分成兩隊，想著就算一隊被擊殺，另一隊還能逃。',
    q:'雅各接下來做的每一件事——分隊、送禮、禱告——都是在等天亮，等那個他躲了二十年的人出現在眼前。你有沒有一個人，你知道自己虧欠他、或者這麼多年沒把話說開，一想到可能要面對面，心裡就開始不安？',
    choices:[
      {k:'A', text:'有，而且我前陣子已經先開口聯絡了，還沒完全和好，但至少破冰了'},
      {k:'B', text:'有，而且一想到就會失眠，腦子一直在演等一下見面要說什麼'},
      {k:'C', text:'說真的沒有特別想到誰，該算清的帳大概都算清了，或者根本沒放在心上'},
      {k:'D', text:'有這樣一個人，但老實說，我寧可繼續躲著，還沒準備好要面對'}
    ],
    responses:{
      A:'雅各也沒有等到面對面才開始行動——他先打發人送消息，再送禮物，一批一批讓別人先到，自己最後才上場。你先開口那一步，其實跟雅各「藉著在我前頭去的禮物解他的恨」是同一個邏輯：不必等破冰完成才敢見面，破冰本身就是一步一步在做的事。下次聯絡時，可以先說一句具體的話，比如「我想直接跟你把上次的事說開」。',
      B:'經文寫雅各「甚懼怕，而且愁煩」，這兩個詞經文都直接給了，沒有省略，也沒有美化成雅各心裡篤定。你的睡不著，不是你信心不夠的證明，是雅各也曾經歷的同一種夜晚。今晚睡不著時，可以把明天想說的第一句話先寫下來，不求寫得完美，只求有個開頭。',
      C:'不是每個人都欠著一筆二十年沒還的帳，雅各的懼怕不是每個人都要有的標準配備。帳確實清了，那就是清了，不必硬找一個人來讓自己不安。倒是可以留意，有沒有反過來——某個人正站在雅各的位置上，不是你欠他，是他可能正在等你先開口。',
      D:'雅各也不是準備好了才動身——他懼怕、愁煩，把最壞的可能都算過一遍，還是走在往以掃那裡去的路上。經文沒有說他是想通了才敢見面，只說了他懼怕卻仍然照著計畫走。你可以還沒準備好，但今天不必立刻約見面，可以先做一個小得多的動作：傳一句話給那個你在躲的人；如果連這個都還沒辦法，也可以誠實承認——今天不躲，但也還沒到能約見面的那一步。',
    },
    reflectionTitle:'黎明之前',
    reflection:'雅博渡口那一夜，雅各先讓家人和禮物都過了河，自己一個人留下來。經文沒有解釋他為什麼選擇獨自留下，只說「只剩下雅各一人」，然後「有一個人來和他摔跤，直到黎明」。那一夜他沒有睡——不是失眠那種睡不著，是真的整夜都在摔跤，直到大腿窩被摸的那一下，才知道這不是普通的對手。天亮以後，那人給他改了名字，也留給他一條瘸腿。\n\n你正在等的那個天亮，是不是也覺得——不管今晚睡不睡得著，明天終究要到？雅各不是等到心裡篤定才起行，他是帶著懼怕、也帶著一個新名字和一條瘸腿走向以掃的。如果你今晚也在等一個天亮，那件放不下的事，你想先做的第一個動作是什麼？',
    baseItem:{emoji:'🎁', name:'先行的禮物', desc:'「我藉著在我前頭去的禮物解他的恨，然後再見他的面，或者他容納我。」', slot:'hand'},
    bonusItem:{emoji:'🌄', name:'毗努伊勒的清晨', desc:'「我面對面見了神，我的性命仍得保全。」', slot:'bg'}
  },
  {
    chapter:'GEN33', sceneEmoji:'🫂', readTime:4,
    guide:{
      intro:'雅各前一夜與神摔跤到天亮，天一亮就看見以掃帶著四百人迎面而來——二十年前他騙走了哥哥的祝福，逃到現在才要面對。他把家人分成幾隊，最疼愛的拉結和約瑟排在最後面，自己走在最前頭，一連七次俯伏在地，像是準備好要承受任何後果。但故事在這裡轉了彎：以掃沒有質問、沒有算舊帳，直接跑過來抱住他，兩個人抱著哭了。',
      outline:[
        {nodes:'1-3節', text:'雅各舉目看見以掃帶著四百人前來，把家人分成幾隊，最疼愛的拉結和約瑟安排在最後面；自己走在最前頭，一連七次俯伏在地，才挨近哥哥。'},
        {nodes:'4-11節', text:'以掃跑來抱住他，摟著他的頸項親嘴，兩人一起哭了。雅各一再請以掃收下禮物，說「我見了你的面，如同見了神的面」；以掃先推辭「我的已經夠了」，後來才收下。 ✦'},
        {nodes:'12-17節', text:'以掃邀雅各同行，雅各以孩子牛羊禁不起催趕為由婉拒，也謝絕以掃留人隨行；兩人各自上路，雅各到疏割為自己和牲畜蓋屋搭棚。'},
        {nodes:'18-20節', text:'雅各平平安安到了迦南地的示劍，買地支搭帳棚，在那裡築了一座壇，起名叫伊利‧伊羅伊‧以色列。'}
      ],
      focus:'今天留意第4節和第10節——以掃的反應跟雅各原本的準備完全不成比例，經文沒有解釋以掃這一夜之間為什麼變了，只記下他做了什麼。',
      hard:['疏割、示劍、哈抹是陌生地名，不用記——疏割是雅各暫住搭棚的地方，示劍是他後來買地定居築壇的地方，順著故事讀下去就好。', '伊利‧伊羅伊‧以色列是這座壇的名字，直譯是「神，以色列的神」，記住意思即可，不必記發音。']
    },
    verse:'「以掃跑來迎接他，將他抱住，又摟著他的頸項，與他親嘴，兩個人就哭了。」',
    verseRef:'—— 創世記 33:4',
    scene:'雅各前一夜跟神摔跤到天亮，這時抬頭看見以掃帶著四百人迎面而來——二十年前他騙走了哥哥的祝福，逃到現在才要面對。他把家人分成幾隊，最疼愛的拉結和約瑟排在最後面，自己走在最前頭，一連七次俯伏在地，像是準備好要承受任何後果。但以掃沒有算舊帳，直接跑過來抱住他，兩個人抱著哭了。',
    q:'雅各準備了一肚子的道歉、七次俯伏的姿態，甚至把家人排好陣式防最壞的狀況；結果以掃什麼都沒問，直接跑過來抱住他哭。你有沒有一段關係，你做好了要低頭、要解釋、要承受後果的準備，結果對方比你想的更快、更簡單就接住了你——你反而愣住，不知道該怎麼接？',
    choices:[
      {k:'A', text:'老實說，我跟某個人之間還沒和好，我也沒打算主動和好'},
      {k:'B', text:'我跟對方早就和好了，這段經文對我來說沒有特別觸動'},
      {k:'C', text:'有，準備了好多要說的話，結果對方一句都沒問，直接抱住我，我反而不知道怎麼接'},
      {k:'D', text:'對方先伸出手了，我卻還在觀察，不太敢真的把防備放下'}
    ],
    responses:{
      A:'經文沒有告訴我們以掃這二十年是怎麼想通的，也沒有說雅各準備了多久才敢回來——它就是沒有替「該多久才和好」設下時間表。你現在還沒準備好也是真的，不用因為讀了這一章就覺得自己該立刻軟化。今天不必做什麼，只是找一天，把那個人的名字寫下來，不用寫理由，也不用寫打算怎麼辦。',
      B:'早就和好的關係讀這一章可能真的沒什麼觸動，這不代表你讀得不夠認真——不是每一章都得刺中你才算數。如果真要說，這一章倒是留了一個問題給你：你們是像雅各以掃那樣真的抱過、哭過、把話說開了，還是只是各自沒再提起？今天可以想一下這兩種「和好」有什麼不一樣，不用現在回答。',
      C:'以掃跑過來的時候，雅各那一連七次俯伏、排好家人順序的準備幾乎都還沒用上——經文只寫「以掃跑來迎接他，將他抱住……兩個人就哭了」，沒有一句對話。你準備的那些話，可能也不是白準備的，只是這次輪不到你先開口。今天如果見到那個人，試著讓自己也說一句「我很高興你先開口了」，不用比誰準備得多。',
      D:'雅各也是這樣——以掃抱著他哭過之後，他還是婉拒了同行、婉拒了留人跟著，自己帶著孩子牛羊走了另一條路去疏割。經文沒有說這是雅各不夠信任，也沒有說以掃不悅，兩件事都只是照著發生的樣子記下來。你現在還在觀察也是一樣的道理——不用因為對方先伸手，就覺得自己也該立刻全交出去。今天可以只做一件事：接受對方的好意，但保留自己選路的權利。',
    },
    reflectionTitle:'見了你的面',
    reflection:'雅各在以掃面前一再地說「求你收下我帶來給你的禮物」，還加了一句幾乎像告白的話：「因為我見了你的面，如同見了神的面，並且你容納了我。」以掃一開始推辭：「兄弟啊，我的已經夠了，你的仍歸你吧！」直到雅各再三地求，他才收下。經文沒有解釋以掃這二十年是怎麼放下的——上一章雅各才剛跟神摔跤到天亮，這一章以掃就已經跑著迎上來了，中間那段轉折，聖經沒有寫。\n\n你有沒有一段關係，你以為要花很多力氣才能修補，結果對方先一步伸出手，反而是你在後面追著要把準備好的道歉說完？今天不必替對方的改變找理由，只需要問自己一句：如果他先接住了你，你準備怎麼接住這份好意？',
    baseItem:{emoji:'🪨', name:'示劍平安壇', desc:'「在那裏築了一座壇，起名叫伊利‧伊羅伊‧以色列。」', slot:'bg'},
    bonusItem:{emoji:'🧺', name:'重逢的獻禮', desc:'「雅各說：『不然，我若在你眼前蒙恩，就求你從我手裏收下這禮物；因為我見了你的面，如同見了神的面，並且你容納了我。』」', slot:'hand'}
  },
  {
    chapter:'GEN34', sceneEmoji:'🏕️', readTime:5,
    guide:{
      intro:'雅各一家從巴旦亞蘭回來之後，在示劍城外支搭帳棚。這一章記的是他的女兒底拿在這座城裡遭遇的事，以及她的哥哥們接下來做了什麼——經文從頭寫到尾，一件也沒有省略，最後停在一句沒有人回答的反問。全章沒有出現一句神的話。',
      outline:[
        {nodes:'1-7節', text:'底拿出去要見那地的女子們；那地的主、希未人哈抹的兒子示劍看見她，玷辱她，事後心繫戀她，求父親為他聘她為妻。雅各聽見的時候兒子們正在田野，他閉口不言，等他們回來；兒子們聽見這事，人人忿恨，十分惱怒。'},
        {nodes:'8-17節', text:'哈抹來商議，提出兩家彼此結親、同住做買賣；示劍說「你們向我要甚麼，我必給你們」。雅各的兒子們用經文自己說的「詭詐的話」回答，只提一個條件：全城男丁都要受割禮。'},
        {nodes:'18-24節', text:'哈抹和示劍到本城的門口說服全城的人，理由裡也算進了雅各家的群畜和貨財；凡從城門出入的男丁都受了割禮。'},
        {nodes:'25-29節', text:'到第三天，眾人正在疼痛的時候，西緬和利未各拿刀劍進城，把一切男丁都殺了，又殺了哈抹和示劍，把底拿從示劍家裡帶出來；其餘的兒子來到城中擄掠。'},
        {nodes:'30-31節', text:'雅各責備西緬和利未「你們連累我」，兒子們回他「他豈可待我們的妹子如同妓女嗎？」經文就停在這句反問，沒有給任何一方判決，全章也沒有一句神的話。 ✦'}
      ],
      focus:'今天的聚焦只有一件事：讀的時候留意，這一章從第一節到最後一節，底拿沒有說過一句話，也沒有出現一句「耶和華說」。',
      hard:['34:13 的「詭詐」是經文自己用的字，不是後人加上去的評語。讀到這裡不必替誰翻案，也不必替誰辯護，經文怎麼寫就怎麼讀。','讀到 34:25 會很想立刻判斷誰對誰錯。經文在這裡沒有給判斷，可以先讓它停著，讀完 31 節再回頭看整章。','最後一節是一個問句，不是答案。經文沒有回答它，讀的人也不必替它回答。']
    },
    verse:'「雅各聽見示劍玷污了他的女兒底拿。那時他的兒子們正和群畜在田野，雅各就閉口不言，等他們回來。」',
    verseRef:'—— 創世記 34:5',
    scene:'雅各一家住在示劍城外。利亞給雅各所生的女兒底拿出去，要見那地的女子們；那地的主、哈抹的兒子示劍看見她，拉住她，玷辱她，事後卻要父親去為他提親。雅各聽見這件事的時候，兒子們還在田野，他閉口不言，等他們回來。接下來發生的事，經文一件也沒有省略地寫到底，卻沒有給任何一方一句判決。',
    q:'這一章從頭到尾，底拿沒有說過一句話，也沒有一個人在裡面求問神；經文把事情寫完，就停在一句反問那裡結束，沒有給讀的人一個結論。讀到這樣一段經文，你的第一個反應比較接近哪一種？',
    choices:[
      {k:'A', text:'想快點翻過去，讀下一章'},
      {k:'B', text:'覺得聖經願意把這種事原原本本記下來，這件事本身就很重要'},
      {k:'C', text:'不知道該怎麼想，讀完就卡在那裡'},
      {k:'D', text:'老實說，這一章讀過去我沒有特別的感覺'}
    ],
    responses:{
      A:'想快點翻過去，是很誠實的反應。這一章沒有一句安慰，也沒有一個人在裡面求問神——經文只記下發生的事，然後在一句反問那裡停住。翻過去不代表你不夠敬虔，這一章本來就沒有給讀的人一個可以著陸的地方。今天不必替它找一個結論，讀過去就是讀過去了。',
      B:'聖經沒有把這一段修掉。示劍做了什麼寫在上面，雅各的兒子們用的是經文自己說的「詭詐的話」也寫在上面，誰都沒有被美化；經文全部記下來了，卻沒有替任何一方下判決，連一句神的話都沒有出現。今天可以對自己說一句：有些事不必先變成一個道理，才值得被記下來。',
      C:'卡在那裡，是這一章讀完最常見的位置。底拿從第一節到最後一節沒有說過一句話，全章也沒有一句「耶和華說」；經文把事情寫完，就停在雅各的責備和兒子的反問之間，沒有告訴讀的人該站哪一邊。你那句「不知道該怎麼想」，正好就是經文留下來的樣子。今天可以對自己說一句：我可以先不知道，不急著換成一個想法。',
      D:'沒有特別的感覺，也是一種讀法，不必因此覺得自己冷淡。這一章不是寫來讓人有感覺的——它只是把發生的事記下來：提親、條件、割禮、第三天、擄掠，然後停在一句反問。經文沒有要求讀的人先產生什麼情緒。今天不必製造感覺，把它當成一段記錄讀完就好。'
    },
    reflectionTitle:'沒有結論',
    reflection:'底拿出去要見那地的女子們，示劍看見她，拉住她，玷辱她；事後他反倒要父親去提親，還說「你們向我要甚麼，我必給你們」。雅各聽見的時候閉口不言，等兒子們從田野回來。接下來經文一件也沒有省略：雅各的兒子們用詭詐的話回答，提出全城男丁都要受割禮的條件；哈抹和示劍到城門口說服了全城的人；到第三天，眾人正在疼痛的時候，西緬和利未各拿刀劍進城，把一切男丁都殺了，其餘的兒子擄掠那城。最後雅各說「你們連累我」，兒子們回他「他豈可待我們的妹子如同妓女嗎？」——這一章就在這句反問那裡結束。從第 1 節到第 31 節，底拿沒有說過一句話，也沒有出現一句「耶和華說」。\n\n你會怎麼讀一段沒有結論的經文？有些章讀完會給你一句可以帶走的話，這一章沒有——它只記下發生了什麼，然後停住。今天不必替它補一個結論，也不必逼自己交出一個心得；如果讀完你心裡想的是「經文為什麼把這一段留在這裡」，那就是這一章可以陪你想的事。',
    baseItem:{emoji:'🏛️', name:'示劍的城門', desc:'「凡從城門出入的人就都聽從哈抹和他兒子示劍的話；於是凡從城門出入的男丁都受了割禮。」', slot:'bg'},
    bonusItem:{emoji:'📜', name:'利亞的女兒', desc:'「利亞給雅各所生的女兒底拿出去，要見那地的女子們。」', slot:'hand'}
  },
  {
    chapter:'GEN35', sceneEmoji:'🌳', readTime:4,
    type:'review', reviewOf:['GEN28','GEN29','GEN30','GEN31','GEN32','GEN33','GEN34'],   // 9/30 第一次回顧章：從伯特利出發到回伯特利
    guide:{
      intro:'雅各一家剛從示劍那場血案裡脫身，正是最不安穩的時候，神在這時開口，叫他起來上伯特利去。那是他二十多年前逃命時路過的地方——當年他在那裡許了願，之後就一路往外走，娶妻、生子、發家，再也沒有回去。神這次說的不是「去一趟」，是「住在那裏」。雅各聽了沒有立刻趕路，他先做了一件別的事。',
      outline:[
        {nodes:'1-4節', text:'神叫雅各上伯特利去築壇；雅各先要全家除掉外邦神、自潔、更換衣裳，把神像和耳環都埋在示劍的橡樹底下。 ✦'},
        {nodes:'5-15節', text:'一家平安上路，神使周圍城邑的人驚懼；雅各在伯特利築壇，利百加的奶母底波拉死了葬在橡樹底下；神又向他顯現、賜福、改名以色列，他立了一根石柱奠酒澆油。'},
        {nodes:'16-20節', text:'從伯特利起行，離以法他還有一段路，拉結臨產甚是艱難，生下便‧俄尼，父親給他起名叫便雅憫；拉結死了，葬在路旁，雅各在她墳上立了一統碑。'},
        {nodes:'21-26節', text:'呂便與父親的妾辟拉同寢，以色列也聽見了；接著是雅各十二個兒子的名單，按四位母親分列。'},
        {nodes:'27-29節', text:'雅各回到父親以撒那裡；以撒共活了一百八十歲，氣絕而死，以掃和雅各一同把他埋葬了。'}
      ],
      focus:'今天聚焦在雅各對全家說的那句話——他認的那位神，不是靠地名認的，是「在我遭難的日子應允我的禱告、在我行的路上保佑我的那位」。',
      hard:[
        '22-26 節的十二個兒子名單，按四位母親分四段列：不用記誰生誰，抓到「雅各共有十二個兒子」這一句就夠了，後面全本聖經都要用到這個數字。',
        '這一章前後死了三個人（底波拉、拉結、以撒），經文只記下他們葬在哪裡、立了什麼碑，沒有替每一次死亡補上解釋；讀的時候不用勉強替每一個找意義。'
      ]
    },
    verse:'「我們要起來，上伯特利去，在那裏我要築一座壇給神，就是在我遭難的日子應允我的禱告、在我行的路上保佑我的那位。」',
    verseRef:'—— 創世記 35:3',
    scene:'二十多年前，雅各一個人從伯特利逃出去；這一週你跟著他從那一夜走到現在：曠野裡的石枕、利亞的早晨、數不完的羊和名字、忍了二十年才說出口的委屈、黎明之前的懼怕、以掃跑過來的擁抱、示劍城外那一章的沉默。現在神開口叫他回伯特利——回到起點，不是去看一眼，是住下來。雅各上路前先做了一件事：叫全家把外邦神像和耳朵上的環子交出來，埋在橡樹底下。',
    q:'從伯特利出發到回伯特利，這一週走了七章。回頭看一眼，哪一幕最貼近你現在的處境？',
    choices:[
      {k:'A', ref:'GEN28', text:'曠野那一夜——我什麼都還沒做、還沒開口，神先靠近了'},
      {k:'B', ref:'GEN29', text:'利亞的早晨——我是被留下的那一個，不是被選的那一個'},
      {k:'C', ref:'GEN32', text:'黎明之前——有一個人、一件事，我躲了很久，快躲不掉了'},
      {k:'D', ref:'GEN33', text:'以掃的擁抱——我準備好要承受後果，結果被接住了，反而愣住'}
    ],
    responses:{
      A:'曠野那一夜，雅各是個逃命的人，睡在石頭上，什麼都還沒求；神先開口說「我也與你同在」。這一章雅各回頭認那位神的說法也是這樣：「在我遭難的日子應允我的禱告」——他記得的是自己最狼狽那天神先靠近。如果這週最貼近你的是這一幕，今天就把那個「先靠近你的時刻」寫下一句，不必寫成見證，就記下那天發生了什麼。',
      B:'利亞給第一個兒子起名的時候說「如今我的丈夫必愛我」，經文沒有說它實現了；但這一章末尾的十二個兒子名單裡，利亞的六個兒子排在最前面，猶大也在裡面——後來君王和彌賽亞的那一支。經文沒有替她補一句安慰，只把她的名字一個一個記下來。如果這週你一直是被留下的那一個，今天只做一件事：把你手上那些沒人看見的東西，像利亞那樣，一個一個叫出名字。',
      C:'黎明之前的雅各，分隊、送禮、禱告，每一件事都是在等那個他躲了二十年的人出現。這一章神叫他回去的，也是他最狼狽那天路過的地方——神提起那一天，不是要算帳，是說「我就是那時候向你顯現的那位」。如果你也有一件躲了很久的事，今天不必去面對它，只跟他說一句：那件事我還在躲，但我知道你知道。',
      D:'以掃跑過來抱住他，兩個人抱著哭——雅各準備了七次俯伏、一肚子的話，全都沒用上。這一章雅各回伯特利，神也一樣沒有先問他這些年怎麼過，第一句就是「起來！上伯特利去」。被接住的時候愣住很正常，那表示你原本以為要付的代價很大。今天可以做的是：把那個接住你的人的名字寫下來，然後跟他說一次謝謝，不用解釋為什麼。'
    },
    reflectionTitle:'回伯特利',
    reflection:'雅各離開伯特利的時候是個逃命的人，一無所有；再被叫回去的時候，他已經有妻有子、有牛羊僕婢，中間隔了二十多年。神開口的第一句不是問他這些年過得怎樣，是「起來！上伯特利去，住在那裏」——不是回去看一眼，是住下來。而雅各聽見之後做的第一件事不是趕路，是回頭清理：叫全家把外邦神像和耳環交出來，埋在示劍的橡樹底下。他對全家說那位神是誰的時候，講的不是那個地名，是「在我遭難的日子應允我的禱告、在我行的路上保佑我的那位」——他認的是一整段路，不是一個地點。同一章裡拉結死在路上，經文只記下她葬在哪裡、雅各立了一統碑，沒有多說一個字。\n\n這一週你跟著雅各從伯特利走到伯特利，七章的路。今天換一種寫法：把最貼近你的那一幕挑出來，寫一句話就好——那一幕裡的哪一個人，最像現在的你？寫完看一看，雅各回伯特利之前先埋在橡樹底下的東西，你有沒有一件也該一起埋下去的。',
    baseItem:{emoji:'💍', name:'交出的環子', desc:'「他們就把外邦人的神像和他們耳朵上的環子交給雅各；雅各都藏在示劍那裏的橡樹底下。」', slot:'hand'},
    bonusItem:{emoji:'🗿', name:'奠酒的石柱', desc:'「雅各便在那裏立了一根石柱，在柱子上奠酒，澆油。」', slot:'bg'}
  },
  {
    chapter:'GEN36', sceneEmoji:'🐑', readTime:4,
    guide:{
      intro:'以掃不是承受應許、把血脈往下傳的那個兒子——那是雅各。可是創世記36章整整一章，從以掃的妻子兒女，到他的孫輩成了族長，再到後來以東地一個接一個的列王，經文一個名字都沒有省略。這一章的起點很清楚：兩兄弟的財物、牲畜太多，寄居的地方容不下他們，以掃就帶著一切離開，往西珥山去，自己成了一族的起頭。',
      outline:[
        {nodes:'1-8節', text:'以掃就是以東，他的後代記在下面。以掃娶了迦南人和以實瑪利的女兒為妻，生了以利法、流珥、耶烏施、雅蘭、可拉。後來因為兩兄弟的牛羊、牲畜、貨財太多，寄居的地方容不下，不能同住，以掃就帶著妻子兒女、一切所有的離了雅各，住進西珥山；以掃就是以東。 ✦'},
        {nodes:'9-19節', text:'以掃在西珥山作以東人的始祖，他的兒子、孫輩一一列出，各自成了族長；經文重複一句話：以上的族長都是以掃的子孫，以掃就是以東。'},
        {nodes:'20-30節', text:'西珥山原本住的是何利人，他們的族長名字也被記下來——這些人不是以掃的後代，卻與以掃同住一片土地。'},
        {nodes:'31-43節', text:'以東地陸續有自己的列王，一個接一個接續作王；章末再列一次族長名單，收在一句話：所有的族長都是以東人的始祖以掃的後代。'}
      ],
      focus:'今天聚焦在1-8節——以掃帶著一切離開雅各，自己成了一族的起頭。',
      hard:[
        '整章幾十個人名不用記，只要抓住第1節「以掃就是以東」和6-8節兩兄弟因財物太多分開住這件事，其餘名單知道「有記下來」就好，不用背。',
        '31-43節的列王名單「⋯死了，⋯接續他作王」不斷重複，是過渡句，看到就知道換下一位，不用記得每個名字。'
      ]
    },
    verse:'「以掃就是以東，他的後代記在下面。」',
    verseRef:'—— 創世記 36:1',
    scene:'創世記36章整章記的是以掃的家譜——他不是那位承受應許、要往下傳血脈的兒子，蒙揀選的是雅各。可是這一章從他的妻子兒女，到後來成了以東人的族長、以東地的列王，一個接一個名字寫下來，一節都沒有省略。36:6-8說，兩兄弟的牛羊、牲畜太多，寄居的地方容不下他們，以掃就帶著一切離開，往西珥山去，自己成了一族的起頭。',
    q:'以掃不是那位蒙揀選、承受應許的兒子——那是雅各。可是創世記用了一整章記下他的後代，從名字到列王，一個都沒少。你有沒有覺得自己好像不在故事的主線上，比較像是配角？',
    choices:[
      {k:'A', text:'常有，尤其看到別人的故事被大書特寫，自己好像連配角都算不上'},
      {k:'B', text:'老實說，我讀這種整章都是名字的地方通常直接跳過，沒想那麼多'},
      {k:'C', text:'沒有特別想過，我也不覺得自己是配角'},
      {k:'D', text:'有這種感覺，但不知道怎麼跟它相處，只能先擱著'}
    ],
    responses:{
      A:'連配角都算不上——那種感覺很具體，不是隨口說說的。這一章剛好相反著寫：以掃不是承受應許的那個，可是經文給他的篇幅一節都沒省，連他孫輩的族長、後來的列王都記了下來。被寫下來，跟站不站在主線上，原來是兩件事。今天可以試著把這句話說完整一點：不是「我不重要」，是「我還沒被寫進我以為的那個故事線」——這兩句不一樣。',
      B:'整章都是名字，會想跳過很正常，大部分人都這樣讀家譜。這一章特別的地方是，經文沒有因為讀者可能會跳過就寫少一點——四十三節，從以掃的兒子到後來的列王，一個沒漏。今天不用逼自己整章讀完，只讀到第8節「以掃就是以東」就好，看看跳過名單之前那幾節在說什麼。',
      C:'沒有特別想過，也不覺得自己是配角——這樣就好，不用為了配合靈修硬找一個感覺出來。這一章本來也沒有要說服誰什麼，它只是把以掃的後代、後來的族長和列王記下來，沒有多加一句「所以你要覺得⋯」。今天可以就單純把這一章當一份存在的記錄來讀，不必勉強對到自己身上。',
      D:'有這種感覺又不知道怎麼相處，先擱著也是一種相處方式，不用急著解決。創世記36:6-8只記了一件事——兩人的牛羊、牲畜太多，寄居的地方容不下，所以以掃離開，雅各留下；經文沒有說誰因此吃虧，也沒有評價誰的選擇比較對。今天不用想通，先跟自己說一句：這件事我還沒想通，但我知道自己現在人在哪裡。'
    },
    reflectionTitle:'不是配角',
    reflection:'創世記36章記的是以掃的家譜。他不是那位承受應許、把血脈往下傳的兒子——那是雅各。可是這一整章，從以掃的妻子兒女，到他的孫輩成了族長，再到後來以東地一個接一個的列王，經文一個名字都沒有省略。36:6-8說，兩兄弟的牛羊、牲畜太多，寄居的地方容不下他們，不能同住，以掃就帶著一切離開，往西珥山去，自己成了一族的起頭；他沒有留在雅各身邊爭一個位置，就自己走了自己的路。\n\n如果你也覺得自己不在別人故事的主線上，這一章沒有給你安慰的話，只給了一個事實：不在主線上的那個人，聖經也給了他一整章。今天可以想一想——你現在走的這條路，是不是也值得被完整地記下來，不用先確認它是不是主線？',
    baseItem:{emoji:'🐐', name:'帶著一切離開的人', desc:'「以掃帶著他的妻子、兒女，與家中一切的人口，並他的牛羊、牲畜，和一切貨財，就是他在迦南地所得的，往別處去，離了他兄弟雅各。」', slot:'hand'},
    bonusItem:{emoji:'🏔️', name:'西珥山', desc:'「於是以掃住在西珥山裏；以掃就是以東。」', slot:'bg'}
  },
  {
      chapter:'GEN37', sceneEmoji:'🌌', readTime:4,
      guide:{
        intro:'雅各終於在迦南安頓下來，本章卻立刻把焦點轉到十七歲的約瑟身上——他是雅各年老才生的兒子，父親特別疼他，還做了一件彩衣給他穿。約瑟接連做了兩個夢，夢裡哥哥們的禾捆、日月星辰都向他下拜；他把夢照實說給家人聽，換來的不是驚奇，是哥哥們一天比一天更深的恨。',
        outline:[
          {nodes:'1-2節', text:'雅各住在迦南地，就是他父親寄居的地；約瑟十七歲，與哥哥們一同牧羊，把哥哥們的惡行報告給父親。'},
          {nodes:'3-11節', text:'以色列愛約瑟過於愛其他兒子，給他做了一件彩衣；哥哥們見狀就恨他，連句和睦的話都不跟他說。約瑟接連做了兩個夢——禾捆下拜、日月星辰下拜——照實說給哥哥們和父親聽，哥哥們因此更加嫉妒，父親卻把這話存在心裡。 ✦'},
          {nodes:'12-24節', text:'約瑟奉父親差遣去示劍找哥哥們，哥哥們遠遠看見他，就商量要殺他；呂便出言勸阻，他們改為剝去他的彩衣，把他丟進一個沒有水的枯坑裡。'},
          {nodes:'25-36節', text:'哥哥們看見米甸的以實瑪利商隊經過，猶大提議把約瑟賣掉，眾人就以二十舍客勒銀子把他賣給商人，帶到埃及去；他們把彩衣染血，拿去騙父親說約瑟被野獸撕碎了，雅各撕裂衣服、悲哀多日，不肯受安慰。'}
        ],
        focus:'今天聚焦在3-11節——約瑟把心裡的夢照實說了出來，換來的是哥哥們更深的恨，父親也只是把話存在心裡，沒有多說什麼。'
      },
      verse:'「約瑟的哥哥們見父親愛約瑟過於愛他們，就恨約瑟，不與他說和睦的話。」',
      verseRef:'—— 創世記 37:4',
      scene:'約瑟是雅各最疼愛的小兒子，父親特別給他做了一件彩衣。約瑟做了兩個夢，夢裡哥哥們、甚至父母都要向他下拜，他老老實實把夢說了出來，換來的是哥哥們一天比一天更深的恨，連話都不跟他好好說。後來哥哥們趁他單獨來找他們，把他丟進坑裡，再賣給路過的商隊，還拿染血的彩衣去騙父親說他被野獸咬死了。',
      q:'約瑟把心裡的夢老老實實說了出來，得到的不是驚奇，是哥哥們更深的恨，甚至不再跟他說一句和睦的話。你有沒有經歷過——說了一件很誠實的事，換來的卻是跟家人之間更冷、更疏遠？',
      choices:[
        {k:'A', text:'常有，說了真心話，換來的卻是家人跟我更疏遠，那種感覺很痛'},
        {k:'B', text:'這對我不難，我家人就算意見不合，還是會把話說開，不至於冷戰不理我'},
        {k:'C', text:'老實說，我不知道要怎麼讓那種疏遠感過去，只能先躲著、少說話'},
        {k:'D', text:'有，但我通常會先反過來想，是不是自己講話的方式或時機不對'}
      ],
      responses:{
        A:'說出真心話卻換來更深的疏遠，那種痛很具體。經文寫得很直接——約瑟才把夢說完，「他們就越發恨他」，經文沒有說他哪裡說錯了話，也沒有說他應該把夢藏起來不說；恨意的增加，寫在哥哥們那一邊，不是約瑟的責任。今天可以做一件小事：如果家裡現在也有一段因為某件事變冷的關係，找個時間，主動跟對方說一句普通的話——不必解釋、不必道歉，先把冷掉的空氣挪動一下就好。',
        B:'家人就算有意見也會把話說開，這是很扎實的一件事，不是每個人都有——這一章剛好對照著寫：約瑟的哥哥們是「不與他說和睦的話」，話直接斷掉，什麼都沒說開。今天可以趁著這份「說得開」還在，主動找一位家人聊聊最近的事，不用特別的理由，就當作是把這件事再確認一次還在。',
        C:'不知道怎麼讓疏遠感過去，只能先躲著，這是很誠實的答案，不用假裝自己已經想通。經文裡雅各聽到約瑟的夢，也沒有立刻講什麼道理，只是「把這話存在心裡」——先放著，不代表沒放在意。今天不用馬上處理那份疏遠，先問自己一句：如果現在有個小小的機會可以跟對方說一句話，我會想說什麼？不用真的去說，先想過就好。',
        D:'會反過來檢討自己講話的方式或時機，這是很理性的處理方式。但這一章並沒有把約瑟說錯話當成哥哥們恨他的原因——他只是把做的夢照實說了，經文沒有評論這樣說對不對，恨意加深的原因，經文寫在哥哥們那一邊。今天如果你也常常先檢討自己的表達方式，可以試著在下一次類似的場合，先把話照實說一次，看看結果是不是真的都出在表達方式上。'
      },
      reflectionTitle:'越說越遠',
      reflection:'約瑟把兩個夢照實說給哥哥們聽——夢裡他們的禾捆向他下拜，甚至日月星辰也向他下拜。他沒有添油加醋，也沒有藏著不說，可是說出口的結果，是哥哥們「越發恨他」，連一句和睦的話都不再跟他說；父親聽了雖然責備他，卻也「把這話存在心裡」，沒有多說什麼。整段經文裡，約瑟只是說出了自己心裡真實發生的事。\n\n如果你也曾經因為說了一件真實的事，換來家人之間一種說不清楚、但確實存在的疏遠，這一章沒有教你要不要說、要怎麼說才對——它只是誠實地寫下說出口之後會發生什麼。今天可以想一想：現在家裡有沒有一句話，你其實很想找個時間，好好跟某個人說開？',
      baseItem:{emoji:'🎨', name:'那件彩衣', desc:'「以色列原來愛約瑟過於愛他的眾子，因為約瑟是他年老生的；他給約瑟做了一件彩衣。」', slot:'body'},
      bonusItem:{emoji:'🪐', name:'十一顆星的夢', desc:'「後來他又做了一夢，也告訴他的哥哥們說：「看哪，我又做了一夢，夢見太陽、月亮，與十一個星向我下拜。」」', slot:'hat'}
  },
  {
      chapter:'GEN38', sceneEmoji:'🔖', readTime:4,
      guide:{
        intro:'創世記38章突然把鏡頭從約瑟身上移開，插進猶大自己的一段家事。猶大離開弟兄下去，娶了迦南人書亞的女兒，生了三個兒子；長子珥娶了她瑪，珥和俄南先後死了，猶大就叫她瑪回父家守寡，說等最小的示拉長大。示拉後來確實長大了，猶大卻沒有把他給她瑪——這一章接下來發生的事，都是從這個沒有兌現的話開始的。',
        outline:[
          {nodes:'1-11節', text:'猶大離開弟兄下去，到亞杜蘭人希拉家裡，在那裡娶了迦南人書亞的女兒，生了珥、俄南、示拉。猶大為長子珥娶妻，名叫她瑪。珥在耶和華眼中看為惡，耶和華就叫他死了；俄南所做的在耶和華眼中看為惡，耶和華也就叫他死了。猶大心裡怕示拉也死，就叫她瑪回父親家守寡，等示拉長大。'},
          {nodes:'12-19節', text:'過了許久，猶大的妻子死了；他得了安慰，就和朋友希拉上亭拿去剪羊毛。她瑪見示拉已經長大，還沒有娶她為妻，就脫了作寡婦的衣裳，用帕子蒙著臉，坐在亭拿路上的伊拿印城門口。猶大看見她，以為是妓女，因為她蒙著臉；他不知道是自己的兒婦，就向她要求同寢，並依她所求，把自己的印、帶子和手裡的杖留下作當頭。她瑪從猶大懷了孕，起來走了，仍舊穿上作寡婦的衣裳。'},
          {nodes:'20-23節', text:'猶大託朋友送一隻山羊羔去換回當頭，卻找不著人，那地方的人也說這裡並沒有妓女。猶大說：「任憑她拿去吧，免得我們被羞辱。」'},
          {nodes:'24-26節', text:'約過了三個月，有人告訴猶大說他的兒婦她瑪有了身孕，猶大說：「拉出她來，把她燒了！」她瑪被拉出來的時候，打發人把印、帶子和杖送去給她公公，請他認一認。猶大承認說：「她比我更有義，因為我沒有將她給我的兒子示拉。」 ✦'},
          {nodes:'27-30節', text:'她瑪生產，腹裡是一對雙生。一個孩子先伸出一隻手，收生婆拿紅線拴在他手上，說這是頭生的；那孩子又把手收回去，另一個先生出來，取名法勒斯，後來那手上有紅線的生出來，取名謝拉。'}
        ],
        focus:'今天聚焦在24-26節——猶大先喊出一句最重的話，等到那三樣東西送到他面前，他改口說了另一句。',
        hard:[
          '這一章突然離開約瑟，插進猶大的家事，讀起來像跑題：不用勉強找它跟前後章的關聯，就當作另一條線單獨讀完，回到39章約瑟的故事會接得上。',
          '第8節「向她盡你為弟的本分，為你哥哥生子立後」講的是當時的規矩：哥哥死了沒有兒子，弟弟要娶寡嫂，生的第一個兒子算哥哥的後代，寡婦才有依靠。知道這條規矩，就明白她瑪為什麼一直在等示拉。'
        ]
      },
      verse:'「猶大承認說：「她比我更有義，因為我沒有將她給我的兒子示拉。」從此猶大不再與她同寢了。」',
      verseRef:'—— 創世記 38:26',
      scene:'創世記38章突然離開約瑟，插進猶大的一段家事。猶大的長子娶了她瑪，後來兩個兒子先後死了，猶大擔心最小的示拉也出事，就叫她瑪回娘家守寡，說等示拉長大——示拉長大了，猶大卻一直沒有把他給她瑪。多年之後，她瑪蒙著臉坐在路口，猶大沒認出那是自己的兒婦，把自己的印、帶子和手裡的杖留在她那裡作當頭。三個月後有人來告訴猶大說她瑪有了身孕，猶大當場說「拉出她來，把她燒了！」，她瑪就把那三樣東西送到他面前，請他認一認。',
      q:'猶大先喊出「把她燒了」，等到證據送到面前，他改口說「她比我更有義」。當有人把證據擺在你面前，指出這件事是你做錯了，而你心裡也知道對方沒說錯——你的第一反應通常是什麼？',
      choices:[
        {k:'A', text:'臉先熱起來，人還沒開口認，情緒已經先衝上來了'},
        {k:'B', text:'我會先分辨對方講的哪幾句是真的、哪幾句誇大了，再決定要認多少'},
        {k:'C', text:'其實我認錯還算快，講一句「對，是我不對」對我不算太難'},
        {k:'D', text:'老實說我通常先躲，把話題帶開，等它自己過去；要當面認，我做不到'}
      ],
      responses:{
        A:'臉先熱起來，是身體比嘴巴快——那不是在裝鎮定失敗，是真的被打中了。猶大認的時候並沒有先解釋自己那天為什麼會在那條路上，他只講了自己欠她瑪的那一件事：「我沒有將她給我的兒子示拉。」情緒衝上來的時候，人最容易連著講一大串前因後果，反而把最該說的那一句蓋掉。今天挑一件最近被說中的事，練習用一句話講完你錯在哪，後面不接「可是」。',
        B:'先分辨哪幾句是真的，不是狡猾，是很多人真實的第一步——被指出來的當下，人本來就同時在聽內容和聽語氣。這一章有個地方值得注意：經文沒有記猶大評價她瑪的做法對不對，他只說了「她比我更有義」，就停在那裡，沒有再往下追究誰欠誰。如果你手上正好有一件還在分辨的事，今天先回答自己一個問題就好：對方講的那些話裡面，哪一句是你其實反駁不了的？',
        C:'認錯快是一種能力，不用因為這一章讀起來沉重，就懷疑自己是不是認得太輕鬆。經文也沒有稱讚猶大認得漂亮，沒有寫他痛哭，也沒有給他一段悔改的過程，只記下他說了那一句，然後就換段講別的了。今天什麼都不用做，只在心裡記下一句話：「我認得快，是因為＿＿＿。」空格裡填什麼，你自己知道就好。',
        D:'先躲、先把話題帶開、等它自己過去——這是很多人真的會做的事，能講出來已經不容易。猶大第一時間也不是認，他先喊了「拉出她來，把她燒了！」，經文沒有替他這一句修飾，也沒有寫他花了多久才轉過來，只寫了東西送到他面前之後，他開口了。今天不必當面認，先對自己說一句：那件事我還沒認，我知道我在躲。'
      },
      reflectionTitle:'認一認',
      reflection:'創世記38章夾在約瑟被賣（37章）和約瑟下埃及（39章）中間，講的是猶大自己的一段家事。他的長子珥娶了她瑪，珥死了；按當時的規矩，弟弟俄南要為哥哥生子立後，俄南也死了。猶大怕最小的示拉也出事，就叫她瑪回父親家守寡，說等示拉長大——示拉長大了，猶大沒有把他給她瑪。後面的事經文寫得很直接，沒有替任何人辯護，也沒有評論她瑪做得對不對：她瑪拿到了猶大的印、帶子和杖；三個月後有人來告，猶大的第一句話是「拉出她來，把她燒了！」；等那三樣東西送到他面前，他說：「她比我更有義，因為我沒有將她給我的兒子示拉。」\n\n被人拿著證據指出來的那一刻，多數人第一個反應不是認，是先想辦法把自己撐住。猶大手上握著權柄，他喊出那句話的時候沒有人攔得住他；讓他改口的不是誰講贏了他，是他自己認得出那三樣東西是誰的。今天可以想一件事：有沒有一件事，你其實知道自己欠了誰一個交代，只是一直沒有講出口？不必今天就去講，先在心裡把那件事的名字叫出來就好。',
      baseItem:{emoji:'🪢', name:'留下的當頭', desc:'「她瑪被拉出來的時候便打發人去見她公公，對他說：「這些東西是誰的，我就是從誰懷的孕。請你認一認，這印和帶子並杖都是誰的？」」', slot:'hand'},
      bonusItem:{emoji:'🧵', name:'拴在手上的紅線', desc:'「到生產的時候，一個孩子伸出一隻手來；收生婆拿紅線拴在他手上，說：「這是頭生的。」」', slot:'hat'}
  },
  {
      chapter:'GEN39', sceneEmoji:'⛓️', readTime:4,
      guide:{
        intro:'約瑟被哥哥們賣到埃及，這一章接著寫他在那裡的日子。整章出現三次「耶和華與約瑟同在」——第一次在他當管家、百事順利的時候，另外兩次在他被誣告、下在監裡以後。中間發生的事，經文寫得很短，短到沒有替任何人多說一句話。',
        outline:[
          {nodes:'1-6節', text:'約瑟被帶下埃及，法老的內臣、護衛長波提乏從以實瑪利人手下買了他。耶和華與約瑟同在，他就百事順利；主人見了，就派他管理家務，把一切所有的都交在他手裡，連家裡和田間一切所有的都因約瑟的緣故蒙耶和華賜福。 ✦'},
          {nodes:'7-18節', text:'主人的妻子要約瑟與她同寢，約瑟不從，說「我怎能作這大惡，得罪神呢？」。她天天和他說，他不聽從，也不和她在一處。有一天他進屋裡辦事，屋裡沒有別人，她拉住他的衣裳，他把衣裳丟在她手裡跑到外邊去；她就拿著那件衣裳，對家裡的人和回家的主人指控他。'},
          {nodes:'19-20節', text:'主人聽見妻子說的話就生氣，把約瑟下在監裡，就是王的囚犯被囚的地方；約瑟就在那裡坐監。'},
          {nodes:'21-23節', text:'但耶和華與約瑟同在，向他施恩，使他在司獄的眼前蒙恩；司獄把監裡所有的囚犯都交在約瑟手下，凡經他手的事一概不察，因為耶和華與約瑟同在。 ✦'}
        ],
        focus:'今天聚焦在全章重複三次的那一句——「耶和華與約瑟同在」（2節、21節、23節）。第一次在他順利的時候，後兩次在他坐監以後。',
        hard:[
          '7-18節這一段讀起來會不舒服。經文用的是敘事句，沒有描寫細節，只記下誰說了什麼、誰做了什麼，也沒有加上任何評語；讀的時候照著句子讀過去就好，不用停在那裡替誰補上心裡的戲。',
          '第6節末了「約瑟原來秀雅俊美」是接下一段的轉場句。經文沒有把這句話寫成後面那件事的原因，讀的時候也不用替它補上因果。'
        ]
      },
      verse:'「但耶和華與約瑟同在，向他施恩，使他在司獄的眼前蒙恩。」',
      verseRef:'—— 創世記 39:21',
      scene:'約瑟被哥哥們賣到埃及，成了護衛長波提乏家裡的奴僕。經文說耶和華與他同在，他做什麼都順利，主人索性把家中一切所有的都交在他手裡。後來主人的妻子要他與她同寢，他不從；有一天她拉住他的衣裳，他把衣裳丟下就跑到外邊去，那件衣裳後來成了告他的證據。經文沒有記下約瑟辯白過一句話，他就被下在監裡——而經文接著寫的下一句是：「但耶和華與約瑟同在。」',
      q:'這一章有一句話出現了三次——「耶和華與約瑟同在」。第一次是他在主人家裡百事順利的時候，另外兩次是他被誣告、下在監裡以後。同一句話，前後的處境差很遠。如果現在有人對你說「神與你同在」，你聽起來會是什麼感覺？',
      choices:[
        {k:'A', text:'有點刺耳。我現在的日子不太像有誰跟我同在'},
        {k:'B', text:'理智上我知道這句是真的，但它跟我眼前的狀況對不上，只能先分開放著'},
        {k:'C', text:'還好，我最近沒什麼特別難的事，這句話聽起來就是一句平常的祝福'},
        {k:'D', text:'老實說我不知道那是什麼感覺，就算真的同在，我也沒把握自己認得出來'}
      ],
      responses:{
        A:'刺耳是很正常的反應，尤其這句話多半是在人最不順的時候被說出口的。這一章特別的地方是，它把同一句話放在兩個差很遠的處境裡：2節他百事順利的時候是這句，21節他被關進監裡以後還是這句——經文沒有說神很快就替他翻案，也沒有交代那個誣告他的人後來怎麼樣，一個字都沒有。這禮拜如果有人再對你說這句話，你可以老實回一句：「我現在聽到這句會有點難受。」說出來不是不信，是不裝。',
        B:'把兩件對不上的事先分開放著，其實比硬湊成一句口號誠實得多。這一章的順序剛好是：下在監裡在前（20節），耶和華與他同在在後（21節）——經文沒有把「同在」寫成「所以事情很快就會好轉」，它接著寫的是他在監裡辦的那些日常的事。今天可以問自己一個問題：如果「神與我同在」不等於「事情會變好」，那它還可能是在說什麼？',
        C:'最近沒什麼特別難的事，那就是實話，不用為了配合這一章硬找一件苦事出來。這句話第一次出現（2節）的時候，約瑟也正是順利的日子，跟後來在監裡的那兩次是同一句，經文沒有分等級。今天可以對自己說一句：「現在這段還算平順的日子，不是理所當然的。」記著就好，不用多做什麼。',
        D:'認不出來，是很誠實的說法。「耶和華與約瑟同在」這句話是記事的人寫的，不是約瑟說的——整章沒有一處寫約瑟當時感覺到什麼，也沒有寫他有沒有把握，他只是繼續做手上的事。今天不用先弄懂，只跟神說一句：「我認不出你在不在，但我還在這裡。」'
      },
      reflectionTitle:'仍然同在',
      reflection:'創世記39章寫的是約瑟到埃及以後的日子。他在波提乏家裡當奴僕，經文說耶和華與他同在，他百事順利，主人把一切所有的都交在他手裡。後來主人的妻子要他與她同寢，他不從；有一天她拉住他的衣裳，他把衣裳丟下跑出去，那件衣裳成了告他的證據。經文沒有記下約瑟辯白過一句話，他就被下在監裡。這裡經文也沒有替他喊冤，沒有交代那個誣告他的人後來怎麼樣，只寫下一句：「但耶和華與約瑟同在。」章末他仍然在監裡——他做了對的事，處境卻更差了，而這一章給的不是翻案，是同在。\n\n如果你正在一段「做對了事、日子卻更難」的時候，這一章不會告訴你什麼時候會翻轉，它只把同一句話講了三次：那位神在那裡。今天可以想一想——這幾年裡有沒有哪一段日子，是你當時覺得完全被丟下、後來回頭才發現有些事其實一直被撐著的？如果想不到也沒關係，那就先把你現在的處境記下來，不用急著給它一個解釋。',
      baseItem:{emoji:'🏡', name:'蒙福的家與田', desc:'「自從主人派約瑟管理家務和他一切所有的，耶和華就因約瑟的緣故賜福與那埃及人的家；凡家裏和田間一切所有的都蒙耶和華賜福。」', slot:'bg'},
      bonusItem:{emoji:'🔒', name:'監裡經他手的事', desc:'「司獄就把監裏所有的囚犯都交在約瑟的手下；他們在那裏所辦的事都是經他的手。」', slot:'hand'}
  },
  {
    chapter:'GEN40', sceneEmoji:'🌙', readTime:4,
    guide:{
      intro:'約瑟仍然被關在監裡，這一章他不是主角——真正的主角是兩個新來的囚犯：法老的酒政和膳長。約瑟主動問候他們的愁容，幫兩人解開了各自的夢，還趁機開口拜託酒政記得自己；三天後夢應驗了，可是最後一句話卻是轉折。',
      outline:[
        {nodes:'1-8節', text:'埃及王的酒政和膳長得罪了法老，被關進約瑟所在的監裡，由約瑟伺候他們。同一夜兩人各自做了一個夢，早晨卻見他們面帶愁容；約瑟一問，兩人說沒有人能解，約瑟便說「解夢不是出於神嗎？請你們將夢告訴我。」'},
        {nodes:'9-15節', text:'酒政先說夢：三根枝子發芽開花，結出的葡萄成熟後被他擠汁遞給法老；約瑟解夢：三天內酒政必官復原職。約瑟接著開口拜託：「但你得好處的時候，求你記念我，施恩與我，在法老面前提說我，救我出這監牢。」 ✦'},
        {nodes:'16-19節', text:'膳長見酒政的夢解得好，也說出自己的夢：頭上頂著三筐白餅，飛鳥卻來吃筐裡的食物；約瑟照實解夢，三天內膳長必被斬首，這不是好消息。'},
        {nodes:'20-23節', text:'到了第三天，法老的生日筵席上，酒政果然官復原職，膳長果然被處死，正如約瑟向他們所解的話；可是經文接著寫：「酒政卻不記念約瑟，竟忘了他。」 ✦'}
      ],
      focus:'今天聚焦在40:14約瑟開口拜託酒政記念他，與40:23酒政卻把他忘了——約瑟解對了兩個夢，換來的卻是一句「竟忘了他」。'
    },
    verse:'「但你得好處的時候，求你記念我，施恩與我，在法老面前提說我，救我出這監牢。」',
    verseRef:'—— 創世記 40:14',
    scene:'約瑟仍然被關在監裡，這天監裡來了兩個新囚犯——法老的酒政和膳長，他們同一夜各自做了一個夢，怎麼解都解不出來。約瑟主動問候他們的愁容，並且幫兩人解夢：酒政三天後會官復原職，膳長三天後卻會被處死。約瑟趁機拜託酒政，等他被釋放，記得在法老面前替自己說一句話；三天後夢果然應驗，酒政也真的復職了，卻把約瑟忘得一乾二淨。',
    q:'約瑟幫酒政解對了夢，還開口拜託他記得自己，結果酒政一得釋放就把他忘了。你有沒有幫過誰、對誰付出過，後來卻被那個人忘記，甚至好像從沒發生過？',
    choices:[
      {k:'A', text:'有，而且到現在想起來還是有點悶——好像自己付出的那部分，對方根本沒放在心上'},
      {k:'B', text:'沒有讓我特別耿耿於懷的例子，就算真的被忘記，我大概也不會太放在心上'},
      {k:'C', text:'有想過，但後來告訴自己，幫忙本來就不是為了讓對方記得，所以也沒多想'},
      {k:'D', text:'有，但老實說我不知道該拿這種感覺怎麼辦，說難過像小題大作，說沒事又不是真的沒事'}
    ],
    responses:{
      A:'這種「我做了、對方卻沒放在心上」的感覺，是真的、不是小題大作。約瑟開口拜託酒政的那句話很具體——「求你記念我」，不是含糊地幫忙，是明白說出口的請求；換來的卻是23節那句「竟忘了他」，經文沒有多加一句安慰、也沒有說約瑟後來又去問了誰。今天可以先對自己說一句：「這件事我記得，就算對方不記得。」',
      B:'沒有特別耿耿於懷的例子、被忘記也不太放在心上——這樣很好，代表這件事目前沒有壓在你身上。這一章裡約瑟開口拜託，酒政答應之後卻忘了，經文就這樣寫下去，沒有停下來要求誰有反應。如果剛好想到有誰曾經幫過你、你也還沒回頭謝過，今天可以做一個小動作：傳一句話給那個人，說一聲謝謝。',
      C:'「幫忙本來就不是為了讓對方記得」——這句話本身沒有錯，只是有時候是真心這樣想，有時候是拿來蓋住那一點點失落。經文在這裡沒有幫約瑟說話，也沒有說酒政後來良心不安，就只是平靜地寫下「竟忘了他」，接著故事翻頁到下一章。今天不用勉強自己去感覺什麼，只記一句就好：「這件事，我知道就好。」',
      D:'不知道該拿這種感覺怎麼辦——說難過怕小題大作，說沒事又不是真的沒事，這種卡在中間的狀態很真實。約瑟這裡也沒有得到答案，經文直接跳到「酒政卻不記念約瑟，竟忘了他」就結束這一章，沒有給約瑟一個交代。今天可以只跟神說一句話：「這件事我還沒想通，祢知道。」'
    },
    reflectionTitle:'沒被記得',
    reflection:'約瑟在監裡遇見兩個新囚犯——法老的酒政和膳長，主動問候他們的愁容，還幫兩人解了夢。解夢的時候，約瑟難得為自己開了口：「求你記念我，救我出這監牢」，這是他在創世記裡少數主動為自己求助的一次。三天後夢應驗了，酒政真的官復原職，可是經文只寫了一句「酒政卻不記念約瑟，竟忘了他」，就翻頁到下一章「過了兩年」——中間約瑟又在監裡多待了整整兩年，經文沒有多說那兩年他是怎麼過的。\n\n如果你也曾經開口拜託過誰、或單純幫過誰，後來卻發現對方好像忘了這件事，那種感覺經文沒有幫你消化掉，只是照實寫下來。今天不用想通「為什麼」，先想一件小事就好：有沒有一個人，你其實也還沒回頭跟他說一聲謝謝？',
    baseItem:{emoji:'🥂', name:'遞在王手中的杯', desc:'「法老的杯在我手中，我就拿葡萄擠在法老的杯裏，將杯遞在他手中。」', slot:'hand'},
    bonusItem:{emoji:'🕸️', name:'沒人記得的角落', desc:'「酒政卻不記念約瑟，竟忘了他。」', slot:'bg'}
  },
  {
      chapter:'GEN41', sceneEmoji:'🌊', readTime:4,
      guide:{
        intro:'上一章結束在酒政出獄之後，把約瑟忘得一乾二淨。這一章開頭「過了兩年」四個字，就是那段被遺忘的日子過了多久。直到法老連續做了兩個沒人能解的怪夢——七隻肥牛被七隻瘦牛吃盡、七個飽滿的麥穗被七個枯焦的麥穗吞盡——酒政才想起監裡那個少年人。約瑟被急忙提出監，向法老解夢、獻上治理的計畫，一步從囚犯被立為埃及的宰相。這一章的結尾，他在七個豐年裡生了兩個兒子，用他們的名字，把那段從被賣、被誣陷到終於等到轉機的日子做了一次回顧。',
        outline:[
          {nodes:'1-8節', text:'「過了兩年」，法老接連做了兩個夢——母牛與麥穗都是七隻／七穗，肥壯飽滿的被醜陋枯焦的吞盡；埃及所有的術士、博士都解不出來。 ✦'},
          {nodes:'9-13節', text:'酒政這時才想起兩年前的事，向法老提起約瑟曾經又快又準地為他解夢。'},
          {nodes:'14-36節', text:'約瑟被急忙從監裡提出來，剃頭、刮臉、換衣裳去見法老；他解開兩個夢的意思——七個豐年之後接著七個荒年，並提出趁豐年預先積糧的辦法。'},
          {nodes:'37-45節', text:'法老當場拍板，把治理埃及全地的權柄交給約瑟，賜他戒指、細麻衣、金鍊，又替他娶妻安家。'},
          {nodes:'46-57節', text:'七個豐年裡約瑟聚斂的五穀多到無法計算，這段日子裡他也生了瑪拿西、以法蓮兩個兒子，用命名把那段等待與受苦的意義說了出來；荒年一到，天下的人都往埃及糴糧。 ✦'}
        ],
        focus:'今天聚焦在41:1「過了兩年」與41:51-52約瑟為兩個兒子的命名——他怎麼回頭稱呼那段從被遺忘到終於等到轉機的日子。',
        hard:['45節法老賜給約瑟的埃及名字「撒發那忒‧巴內亞」、岳父「波提非拉」、妻子「亞西納」這些陌生稱謂不用記，知道那代表約瑟正式在埃及有了新身分、新家庭就好。']
      },
      verse:'「過了兩年，法老做夢，夢見自己站在河邊，」',
      verseRef:'—— 創世記 41:1',
      scene:'距離約瑟在監裡為酒政解夢，已經過了整整兩年——酒政真的把他忘了，約瑟依舊是那個被誣陷下監的奴隸。這一天法老一連做了兩個怪夢：七隻肥牛被七隻瘦牛吃掉、七個飽滿的麥穗被七個枯焦的麥穗吞盡，埃及所有的術士都解不出來，酒政這才想起監裡那個少年人。約瑟被急忙提出監，向法老解夢：七個豐年之後有七個荒年，他因此一步登天，被立為埃及的宰相，也在這段日子生了兩個兒子。',
      q:'約瑟等了兩年才等到轉機，回頭卻用兩個兒子的名字，把那段日子的意義說了出來——「神使我忘了」、「神使我昌盛」。你有沒有一段等了很久的日子？約瑟是把那段日子的名字記在神身上的；換成你，如果現在要替那段時間取個名字，你取得出來嗎？',
      choices:[
        {k:'A', text:'有，那段日子還沒結束，回頭看很累，暫時想不出溫柔一點的名字'},
        {k:'B', text:'我人生目前還沒有那種等很久的階段，這一章讀完沒有特別的感覺'},
        {k:'C', text:'有，但我不太想回頭去看那段日子，能不想就不想'},
        {k:'D', text:'有，那段日子我心裡早就有一個說法了，要我講出來也不算難'}
      ],
      responses:{
        A:'還沒結束的等待最累人——約瑟等的那兩年是在監裡度過的，經文只用「過了兩年」四個字就帶過去，看似輕描淡寫，但監裡的每一天都是真實的兩年。他也是直到瑪拿西、以法蓮出生才回頭替那段日子取名，不是在獄中就想通了才等下去。今天不用急著幫還沒結束的等待想出溫柔的說法，可以先說一句：這段日子還沒完，我還沒有力氣幫它取名字，但我知道它有一天會有名字。',
        B:'沒有特別的感覺就是沒有，不用勉強套一個等待的故事上去。這一章約瑟的兩個兒子名字——瑪拿西、以法蓮——是他自己回頭下的註解，經文沒有替每個人都做這種註解，也沒有規定此刻每個人都要有一段等待的故事可以講。今天不用做什麼，只要記下一句就好：這一章我沒有特別的感覺，這樣也是誠實的。',
        C:'不想回頭看，也是一種辦法。經文並沒有寫約瑟每天都在回顧那兩年——他是在兒子出生那天，才一次把名字定下來，不是天天翻舊帳。不想看的時候不用逼自己現在就看。今天可以先跟自己說一句：那段日子我現在還不想打開，等我準備好了再說。',
        D:'心裡早就有一個說法，代表你已經替那段日子做過一次整理，這不是每個人都做得到。約瑟也是這樣——瑪拿西是「神使我忘了一切的困苦和我父的全家」，以法蓮是「神使我在受苦的地方昌盛」，他沒有把名字留在心裡，是替兒子取名，講給全家聽的。這禮拜找一個知道那段日子的人，把你給它取的那個說法講給他聽一次。'
      },
      reflectionTitle:'回頭命名',
      reflection:'創世記41章開頭「過了兩年」四個字，帶過的是約瑟在監裡最後那段沒有盡頭的日子——直到法老做了兩個沒人能解的夢，酒政才想起他。約瑟解夢後一步登天，被立為埃及的宰相，也在這段日子生了兩個兒子。他沒有用抱怨或感謝簡單帶過那段等待，而是用兩個兒子的名字把它說清楚：瑪拿西——「神使我忘了一切的困苦和我父的全家」；以法蓮——「神使我在受苦的地方昌盛」。一個對著過去，一個對著現在。\n\n你有沒有一段等了很久、現在回頭看已經過去的日子？如果現在要你像約瑟一樣，給那段時間取一個名字，不用急著想出漂亮的詞，你會先想到哪一個字？',
      baseItem:{emoji:'📛', name:'瑪拿西的名字', desc:'「約瑟給長子起名叫瑪拿西，因為他說：「神使我忘了一切的困苦和我父的全家。」」', slot:'hat'},
      bonusItem:{emoji:'🌽', name:'受苦之地的昌盛', desc:'「他給次子起名叫以法蓮，因為他說：「神使我在受苦的地方昌盛。」」', slot:'bg'}
    },
  {
    chapter:'GEN42', sceneEmoji:'👜', readTime:4,
    guide:{
      intro:'上一章饑荒臨到，約瑟已經作了埃及的宰相，掌管糧倉。這一章饑荒也蔓延到迦南，雅各打發十個兒子下埃及糴糧，卻把最小的便雅憫留在身邊——他怕便雅憫也遭遇不測。哥哥們到了埃及，向治理糧食的官員下拜，那人正是二十年前被他們賣掉的約瑟，只是他們完全認不出來。',
      outline:[
        {nodes:'1-5節', text:'迦南地也鬧饑荒，雅各見埃及有糧，打發十個兒子下埃及糴糧，卻把約瑟的親兄弟便雅憫留在身邊。'},
        {nodes:'6-17節', text:'哥哥們到了埃及，向治理那地的約瑟下拜；約瑟認得他們，他們卻認不出他。約瑟裝作生人，說話嚴厲，指控他們是奸細，把他們關了三天。'},
        {nodes:'18-24節', text:'第三天，約瑟開出條件：留一人作人質，其餘人帶糧回去，再把小兄弟帶來驗證。哥哥們彼此說起二十年前那件事——他們對約瑟的哀求視而不見。呂便接著責備弟兄。約瑟聽懂了每一句話，轉身哭了一場，才回來把西緬捆綁扣下。 ✦'},
        {nodes:'25-38節', text:'哥哥們帶著糧食回迦南，途中發現銀子竟還在口袋裡，個個心驚；回到家告訴雅各始末，雅各因約瑟、西緬接連沒了，又要帶走便雅憫，說出重話，呂便願以兩個兒子性命擔保，雅各仍不肯放行。'}
      ],
      focus:'今天聚焦在18-24節——被關的第三天，哥哥們自己說起二十年前那件他們一直沒提的事。'
    },
    verse:'「他們彼此說：「我們在兄弟身上實在有罪。他哀求我們的時候，我們見他心裏的愁苦，卻不肯聽，所以這場苦難臨到我們身上。」」',
    verseRef:'—— 創世記 42:21',
    scene:'饑荒也蔓延到迦南，雅各打發十個兒子下埃及糴糧，卻把最小的便雅憫留在身邊。哥哥們到了埃及，在治理糧食的官員面前下拜——那人正是被他們多年前賣掉的約瑟，只是他們認不出來。約瑟裝作生人，指控他們是奸細，把他們關了三天。第三天被放出來的時候，哥哥們忽然彼此說起二十年前那件事：當年約瑟哀求他們，他們沒有聽。',
    q:'哥哥們被關在監裡三天，忽然對彼此說起二十年前那件他們一直沒提的事。你有沒有一件很久以前的事，明明已經過了很久，卻會在某個時刻突然自己浮上來？',
    choices:[
      {k:'A', text:'常有，那種感覺常常挑一個很安靜的時刻冒出來，防不勝防'},
      {k:'B', text:'有，但我通常提醒自己那已經過去了，再想也改變不了什麼'},
      {k:'C', text:'沒有特別想到什麼，我這輩子好像沒有那種一直沒解決完的舊事'},
      {k:'D', text:'有，而且我不知道拿它怎麼辦，只能先擱著，連細想都有點不敢'}
    ],
    responses:{
      A:'那種毫無預警冒出來的感覺，很真實。這段經文也是這樣寫的——哥哥們被關的第三天，沒有人逼問，也沒有人計畫好要懺悔，那句話就是自己說出口的：「我們在兄弟身上實在有罪。」經文沒有說他們是想通了才說，只說事情剛好在那個處境裡浮上來。今天可以先跟自己說一句：「我知道這件事還在，我不用現在就把它處理完。」',
      B:'提醒自己「已經過去了」，某種程度上也是一種照顧自己的方式，不是壞事。只是這一章的哥哥們原本也是這樣撐了二十年，直到被關在監裡，那件事還是自己冒出來——它不一定真的過去，只是暫時沒被叫出來而已。今天可以問自己一句就好，不用馬上有答案：「我是真的放下了，還是只是把它推得比較遠？」',
      C:'這樣很好，不用為了配合這一章硬找一件事出來套。這一章講的是哥哥們在監裡忽然想起舊事，但不是每個人都有這種埋了很久的事，沒有也不是缺了什麼。今天可以就對自己說一句：「目前我想不到有這樣的事，這樣也很好。」',
      D:'有，又不知道怎麼辦，這種懸著的感覺也很累。經文裡呂便那句「我豈不是對你們說過，不可傷害那孩子嗎？只是你們不肯聽」，聽起來也很重——但他也只是說出來，沒有立刻找到解法。今天不用想通，可以先找一個你信得過的人，說一句「我心裡有件事，改天想跟你聊」就好，不用現在就講完。'
    },
    reflectionTitle:'舊事重提',
    reflection:'哥哥們被約瑟關在監裡三天，放出來的那一刻，沒有人問起這件事，是他們自己開口的：「我們在兄弟身上實在有罪。他哀求我們的時候，我們見他心裏的愁苦，卻不肯聽，所以這場苦難臨到我們身上。」二十年前那件事，他們原本可以繼續不提，可是關在監裡的那幾天，舊事自己找上門。呂便接著說了一句更重的話：「我豈不是對你們說過，不可傷害那孩子嗎？只是你們不肯聽。」約瑟就站在他們面前，聽得懂每一句話，轉身出去哭了一場，才回來繼續辦事。\n\n如果你也有一件很久以前的事，會在某個沒有預警的時刻自己冒出來——這一章沒有要你現在就把它解決掉，也沒有要你現在就原諒誰或懺悔什麼。它只是把那個時刻寫實地記下來：舊事回來的時候，人通常是措手不及的。今天不用急著處理，先想一件事就好：那件事上一次浮上來，是什麼時候？',
    baseItem:{emoji:'🪙', name:'翻出來的銀包', desc:'「後來他們倒口袋，不料，各人的銀包都在口袋裏；他們和父親看見銀包就都害怕。」', slot:'hand'},
    bonusItem:{emoji:'🎭', name:'裝作生人的臉', desc:'「約瑟看見他哥哥們，就認得他們，卻裝作生人，向他們說些嚴厲話，問他們說：「你們從哪裏來？」他們說：「我們從迦南地來糴糧。」」', slot:'body'}
  },
  {
    chapter:'GEN43', sceneEmoji:'😢', readTime:4,
    guide:{
      intro:'饑荒還沒過去，糧食吃盡了，猶大只能用自己的性命作保，才說服父親讓便雅憫同行下埃及；以色列送他們出門前，說了一句很重的話。一行人到了埃及，家宰把他們領進約瑟的屋子設宴款待，兄弟們一開始還戰戰兢兢；等約瑟看見同母的弟弟便雅憫，情緒忽然湧上來，來不及在人前處理，只能先躲起來哭一場，洗了臉才出來繼續主持那場宴席。',
      outline:[
        {nodes:'1-14節', text:'饑荒仍重，猶大以自己作保，說服父親讓便雅憫同去糴糧；以色列勉強應允，說「我若喪了兒子，就喪了吧！」'},
        {nodes:'15-25節', text:'兄弟們帶著加倍的銀子與便雅憫下埃及，站在約瑟面前；約瑟吩咐設宴，一行人起初害怕，家宰安撫他們，並把西緬領出來交還給他們。'},
        {nodes:'26-31節', text:'約瑟接見眾兄弟，先問父親是否平安；看見便雅憫後說「願神賜恩給你」，接著愛弟之情發動，急忙進屋去哭了一場，洗臉出來勉強隱忍，才吩咐人擺飯。 ✦'},
        {nodes:'32-34節', text:'宴席按長幼次序分開排列，便雅憫所得的食物比別人多五倍，眾弟兄與約瑟一同飲酒宴樂。'}
      ],
      focus:'今天聚焦在26-31節，尤其30節「約瑟愛弟之情發動，就急忙尋找可哭之地」——那個必須先躲起來才能處理的情緒時刻。'
    },
    verse:'「約瑟愛弟之情發動，就急忙尋找可哭之地，進入自己的屋裏，哭了一場。」',
    verseRef:'—— 創世記 43:30',
    scene:'饑荒還沒過去，糧食吃盡，猶大用自己作保才說服父親讓便雅憫同行下埃及。到了埃及，家宰設宴款待，兄弟們戰戰兢兢地被領進約瑟的屋子；約瑟一看見同母的弟弟便雅憫，心裡的情緒忽然湧上來，來不及在人前處理，只能先找地方躲起來哭一場，洗了臉才出來繼續吃飯。',
    q:'約瑟看見便雅憫那一刻，愛弟之情發動，他來不及在人前處理，只能先急忙找一個地方躲起來哭一場，洗了臉才出來吃飯。你有沒有過那種——情緒忽然滿到快要出來，但你知道眼前這個場合不是可以讓它出來的地方，只能先躲起來、等一下再回來面對的經驗？',
    choices:[
      {k:'A', text:'有，常常這樣，情緒一來我就知道自己得先躲起來，不然會在人前崩潰'},
      {k:'B', text:'這對我不難，我本來就習慣先把情緒收好，找沒人的時候再處理'},
      {k:'C', text:'我通常會先弄清楚自己為什麼會有這種感覺，想通了，情緒也就退下去了'},
      {k:'D', text:'老實說我不知道要躲去哪裡，情緒上來的時候我常常就是硬撐著，撐不下去也不知道怎麼辦'}
    ],
    responses:{
      A:'「常常這樣」——約瑟也是這樣的人。經文沒有寫他考慮要不要哭，只寫他做了什麼：愛弟之情發動，就急忙尋找可哭之地，進入自己的屋裏，哭了一場。他不是先忍住等宴席結束才處理，是主動去找一個地方讓自己哭完。這禮拜情緒滿上來的時候，試著幫自己找一個具體的「可哭之地」——不一定要在家裡，一段路、一通只打給自己的電話都可以，讓自己先去那裡，再回來。',
      B:'先把情緒收好、找沒人的時候再處理，聽起來像是你早就練出來的一套方法，不必因為約瑟也這樣做才覺得自己合理。經文也沒有說約瑟這樣做不夠堅強——他照樣主持了整場宴席，還把便雅憫的那份多分了五倍，這件事他一句話都沒解釋。這禮拜找一個你信得過的人，主動告訴他一件你最近自己處理掉、沒特別跟人說的情緒，不必談細節，只要讓他知道你剛剛做了這件事。',
      C:'先弄清楚原因、想通了情緒才會退，這是很多人真實的處理方式，不是逃避。這一章沒有交代約瑟哭完之後想通了什麼，經文只寫他「洗了臉出來，勉強隱忍」，就去吩咐擺飯——他沒有先把情緒解釋完才回來，是先把自己收好，事情照樣繼續做。下次弄清楚原因之後，多留一個問題給自己：想通歸想通，那件事現在還需要你做什麼嗎？',
      D:'不知道要躲去哪裡、撐不下去也不知道怎麼辦——這句話很誠實，很多人說不出口。約瑟那天有自己的屋子可以進去，家宰也照他的吩咐把人都領開，他有一個現成可以躲的地方；不是每個人在情緒上來的當下都有這種空間，經文沒有假裝這是誰都做得到的事。這禮拜情緒上來又找不到地方的時候，先對自己說一句：我現在撐不住了，不代表我有問題。'
    },
    reflectionTitle:'可哭之地',
    reflection:'猶大用自己的性命作保，才說服父親讓便雅憫同行；以色列送他們出門前說了一句很重的話——「我若喪了兒子，就喪了吧！」到了埃及，約瑟見了便雅憫，問候完父親是否平安之後，對著這個同母的弟弟說「小兒啊，願神賜恩給你！」，接著經文寫他「愛弟之情發動，就急忙尋找可哭之地，進入自己的屋裏，哭了一場」。他沒有在兄弟們面前哭，是先躲起來，哭完才「洗了臉出來，勉強隱忍，吩咐人擺飯」，繼續主持那場宴席，還把便雅憫的那份多分了五倍。\n\n你有沒有一種情緒，是你知道此刻的場合不適合讓它出來，只能先找地方讓它過去，回來以後照常做事的？今天想一想：那個「可哭之地」，對你來說現在會是哪裡？',
    baseItem:{emoji:'🍽️', name:'多分的那一份', desc:'「約瑟把他面前的食物分出來，送給他們；但便雅憫所得的比別人多五倍。」', slot:'hand'},
    bonusItem:{emoji:'😇', name:'全能者的憐憫', desc:'「但願全能的神使你們在那人面前蒙憐憫，釋放你們的那弟兄和便雅憫回來。我若喪了兒子，就喪了吧！」', slot:'hat'}
  },
  {
      chapter:'GEN44', sceneEmoji:'🙇', readTime:5,
      guide:{
        intro:'約瑟把自己的銀杯偷偷放進便雅憫的糧袋，隔天一早又故意派人追上去搜查。杯真的從便雅憫的口袋裡搜出來，照約瑟自己定的規矩，便雅憫得留下作奴僕，其餘的人可以平平安安回家。這時候站出來說話的是猶大。',
        outline:[
          {nodes:'1-13節', text:'約瑟吩咐家宰把銀杯藏進便雅憫的口袋，隔天一早又派人追上去、當眾搜查；杯果然從便雅憫口袋裡搜出來，眾兄弟撕裂衣服，一起回城去。'},
          {nodes:'14-17節', text:'猶大和眾兄弟俯伏在約瑟面前；約瑟宣布只留便雅憫作奴僕，其餘的人可以平平安安回父親那裡去。'},
          {nodes:'18-34節', text:'猶大挨近約瑟，一口氣說出整件事的來龍去脈——父親原本捨不得讓便雅憫離開、自己怎麼向父親作保、父親的命與這孩子的命相連——最後求約瑟容自己代替便雅憫留下作奴僕，讓孩子跟哥哥們一起回去。 ✦'}
        ],
        focus:'今天聚焦在猶大整段懇求（18-34節），特別是33節「讓我代替他留下來」那句話。',
        hard:[
          '18-34節猶大整段是把第42-43章已經發生過的對話重新講一次給約瑟聽——不用擔心自己是不是漏看了新情節，這段本來就是回顧，重點在他最後怎麼收尾（33節）。',
          '28節猶大口中「他必是被撕碎了」的哥哥，其實就是眼前的約瑟本人——猶大這時候還不知道，這是全卷最強的一次戲劇反差，知道這層意思就好，不用另外解讀。'
        ]
      },
      verse:'「現在求你容僕人住下，替這童子作我主的奴僕，叫童子和他哥哥們一同上去。」',
      verseRef:'—— 創世記 44:33',
      scene:'約瑟設局把自己的銀杯藏進弟弟便雅憫的糧袋，隔天故意派人追上去搜查，杯真的從便雅憫那裡搜出來。照約瑟自己定的規矩，便雅憫得留下作奴僕，其他人可以平安回家。這時候，猶大站出來，把父親年老、疼愛便雅憫、自己曾經向父親擔保要把孩子安全帶回去的整件事，一口氣說給約瑟聽，最後開口說：讓我代替他留下來。',
      q:'猶大最後對約瑟說的是：「讓我代替他留下來作奴僕，讓孩子跟哥哥們一起回去。」他情願自己留下，換弟弟脫身。你有沒有經歷過——有人在某件事上，實際上是替你留下來、擋在你前面，讓你可以脫身或往前走？',
      choices:[
        {k:'A', text:'有，這件事我到現在想起來還是說不清楚，好像欠了那個人一些什麼'},
        {k:'B', text:'有，這件事我一直都記得，但沒有特別放在心上去想，就是知道有這麼一回事'},
        {k:'C', text:'有，但我一直想不明白，對方當時到底是為了什麼願意這樣做'},
        {k:'D', text:'老實說我想不起來有誰替我做過這種事，也可能是我沒有意識到'}
      ],
      responses:{
        A:'猶大那句「讓我代替他留下來」，經文沒有寫便雅憫後來有沒有機會跟猶大好好道謝——約瑟聽完這段話馬上就相認了，場面整個翻過去，便雅憫可能連反應的時間都沒有。有些人替你擋下來的事，你也一直沒能好好謝過。這禮拜找個機會，對那個人說一句具體的：「那次的事，我一直記得。」',
        B:'一直記得，又沒有特別放在心上，這種狀態很真實——不是每件被人扛過的事都需要重新翻出來處理。猶大自己也是這樣，話說完就說完了，經文沒有再交代後續。今天不用做什麼，只是心裡記一句：那件事，我知道是誰替我留下來的。',
        C:'想不明白對方當時為什麼願意，是很自然的反應——猶大自己倒是講得很清楚：他曾經向父親「作保」，說如果沒把便雅憫平安帶回來，就要在父親面前永遠擔罪（32節）。經文把他的理由寫得很明白，不是憑空的犧牲，是先欠了一個承諾在先。你想不通的那個人，他的理由不一定要你猜對才算數。今天可以直接問他一句：「你那時候為什麼願意這樣做？」',
        D:'想不起來，或者根本沒意識到，都很正常——不是每一次被人擋下來的事都會留下清楚的痕跡。今天不用勉強想出答案，只要接下來這幾天，如果剛好留意到有人正在替你多扛一點，心裡對自己說一句：「這大概就是那種事吧。」'
      },
      reflectionTitle:'代替留下',
      reflection:'約瑟設了一個局，把自己的銀杯藏進便雅憫的糧袋，隔天故意派人追上去搜查。杯真的從便雅憫那裡搜出來，照約瑟自己定的規矩，便雅憫得留下作奴僕，其他人可以平平安安回家。這時候站出來的是猶大——他把父親年老、疼愛便雅憫、自己曾經向父親擔保要把這孩子安全帶回來的整件事，一口氣說給約瑟聽，最後說：「現在求你容僕人住下，替這童子作我主的奴僕，叫童子和他哥哥們一同上去。」他沒有問約瑟能不能商量，直接把自己放進去換。\n\n你有沒有一件事，是有人這樣替你留下來過——不一定像猶大那麼戲劇化，可能只是某次有人多留了一步、多扛了一點，讓你可以先走。這禮拜不用做什麼，如果那個人的臉浮現出來，記下他是誰就好。',
      baseItem:{emoji:'🥈', name:'搜出的銀杯', desc:'「家宰就搜查，從年長的起到年幼的為止，那杯竟在便雅憫的口袋裡搜出來。」', slot:'hand'},
      bonusItem:{emoji:'🧍', name:'作保的人', desc:'「因為僕人曾向我父親為這童子作保，說：『我若不帶他回來交給父親，我便在父親面前永遠擔罪。』」', slot:'body'}
  },
  {
    chapter:'GEN45', sceneEmoji:'🥹', readTime:4,
    guide:{
      intro:'上一章猶大才剛說完，願意自己留下作奴僕、放便雅憫回去，約瑟就再也忍不住了。他把左右站著的埃及人全部趕出去，只剩下他和這幾個弟兄，然後開口說出那句他們二十多年沒有聽過的話：「我是約瑟。」他哭得很大聲，聲音大到埃及人和法老家中的人都聽見了。',
      outline:[
        {nodes:'1-8節', text:'約瑟屏退左右，放聲大哭，向弟兄們表明身分。他先指名說「我是你們的兄弟約瑟，就是你們所賣到埃及的」，接著才叫他們不要自憂自恨，說神差他在他們以先來，為要保全生命。 ✦'},
        {nodes:'9-15節', text:'約瑟要他們趕緊回去接父親下來，住在歌珊地——還有五年饑荒，他要在那裡奉養全家。他伏在便雅憫的頸項上哭，又與眾弟兄親嘴、抱著他們哭，弟兄們這才和他說話。'},
        {nodes:'16-20節', text:'風聲傳到法老宮裡，法老和臣僕都很喜歡，吩咐約瑟叫弟兄們帶車輛回迦南，把父親和眷屬全部搬來，家具不必愛惜。'},
        {nodes:'21-24節', text:'約瑟給他們車輛、路上用的食物、各人一套衣服，另給便雅憫三百銀子和五套衣服，又備了公驢母驢各十匹送給父親。打發他們走的時候，他說了一句：「你們不要在路上相爭。」'},
        {nodes:'25-28節', text:'他們回到迦南告訴雅各約瑟還在，雅各心裏冰涼、不信他們；直到看見約瑟打發來接他的車輛，心才甦醒過來，說要趁未死以先去見他一面。'}
      ],
      focus:'今天聚焦在4-8節——約瑟是先說出「就是你們所賣到埃及的」，然後才說出「神差我在你們以先來」。順序是他自己排的，話也是他自己說自己的事。',
      hard:[
        '45:8「差我到這裏來的不是你們，乃是神」讀起來像在說兄弟們沒有責任。但第4節約瑟才剛親口指名「就是你們所賣到埃及的」，他沒有把那件事抹掉。這句話是被賣的那一個人自己說的，經文沒有讓賣他的人拿這句話替自己說話。',
        '45:26「雅各心裏冰涼」不是難過的意思，是整個人愣住、反應不過來；要到第27節看見車輛，他的心才「甦醒」。'
      ]
    },
    verse:'「神差我在你們以先來，為要給你們存留餘種在世上，又要大施拯救，保全你們的生命。」',
    verseRef:'—— 創世記 45:7',
    scene:'約瑟被親哥哥們賣掉那年十七歲。二十多年後，他成了埃及的宰相，饑荒中管糧的那個人；哥哥們為了買糧來到他面前，卻認不出他是誰。這一章，約瑟把屋裡的埃及人全部趕出去，只剩他們兄弟幾個，然後開口：「我是約瑟。」他先說明自己就是當年被他們賣掉的那一個，接著才說出那句話——神差我在你們以先來。',
    q:'約瑟說得出「神差我在你們以先來」的時候，離他被賣已經過了二十多年，而且那是他自己在講自己走過的路。你回頭看自己走過的某一段路，有沒有看見一些當時看不見的東西？',
    choices:[
      {k:'A', text:'有，現在確實看見一些當時看不到的，可是想起那段還是會痛'},
      {k:'B', text:'我試著回頭看過，看不出什麼意思，那就是一段難熬的日子'},
      {k:'C', text:'我最近沒有特別在回頭看什麼，日子照過，這章對我沒有特別的感覺'},
      {k:'D', text:'有一段路我到現在都不敢回頭看，一想起來就想跳過'}
    ],
    responses:{
      A:'看見了，還是會痛——這兩件事本來就可以同時成立。這一章把它們並排放著：約瑟一邊說神差他在弟兄以先來，一邊放聲大哭，哭到埃及人和法老家中的人都聽見了；經文沒有寫他看見意思之後就不痛了，也沒有寫他從此不提被賣的事，他反而是先指名說出來的那個人。這禮拜找一個知道那件事的人，跟他說一句完整的話：那段日子我現在看得懂一些了，可是它還是會痛。',
      B:'看不出意思，就先讓它沒有意思，這不是你看得不夠用力。約瑟說那句話的時候，人已經在宰相的位子上，中間隔了二十多年——被賣、作奴僕、坐監、被答應要記念他的人忘掉；經文一句也沒有記他在坑裡或在監裡看出了什麼。意思是後來才出現的，不是當時逼自己想就會有。今天只問自己一個問題：那段日子我現在真正需要的，是一個解釋，還是有人知道我經歷過這件事？',
      C:'沒有特別的感覺就沒有，不用為了配合靈修硬找一個出來。這一章裡兩個人的反應差很多：約瑟哭到整棟屋子都聽見，雅各聽見兒子還活著的消息，第一時間卻是「心裏冰涼」，什麼也感覺不到，要等看見那些車輛，心才慢慢甦醒過來；經文沒有催他，也沒有說他反應太慢。今天不用找感覺，只對自己說一句：我現在沒什麼特別的感覺，這樣也可以。',
      D:'不敢回頭看，跟不願意面對是兩回事。約瑟要講那件事之前，先做了一個動作——把左右站著的人全部趕出去，「並沒有一人站在他面前」，他是先把場地清空，才開得了口。你還回不去，很可能不是你不夠勇敢，是還沒有一個夠安全的地方可以講。今天不用回頭看，只記下一件事就好：那段路如果有一天要講，你希望誰不在場、希望誰在。'
    },
    reflectionTitle:'回頭看',
    reflection:'約瑟被賣的時候十七歲，說出「神差我在你們以先來」的時候，已經是埃及的宰相，中間隔了二十多年——作過奴僕、坐過監、被答應要記念他的人忘記。他說這句話之前，先說了另一句：「我是你們的兄弟約瑟，就是你們所賣到埃及的。」他沒有跳過那件事，也沒有說那件事沒發生過，他是先指名，才說到神。而這句話，是被賣的那一個人自己說的；經文沒有讓賣他的兄弟拿這句話替自己開脫，他們站在他面前「都驚惶」，一句話也答不上來，約瑟接下來做的事是叫他們近前來。\n\n你走過的路裡，有沒有一段是你到現在還沒想通的？不用急著替它找一個意思，也不用替傷過你的人先想好理由——約瑟也是隔了二十多年才說得出那句話，而且那是他在說自己的事。今天可以先問一個小一點的問題：那段日子裡，有沒有哪一件很小的事，是你當時完全沒注意、現在回頭卻看得見的？',
    baseItem:{emoji:'👕', name:'各人一套衣服', desc:'「又給他們各人一套衣服，惟獨給便雅憫三百銀子，五套衣服；」', slot:'body'},
    bonusItem:{emoji:'🛞', name:'接他的車輛', desc:'「他們便將約瑟對他們說的一切話都告訴了他。他們父親雅各又看見約瑟打發來接他的車輛，心就甦醒了。」', slot:'bg'}
  },
  {
    chapter:'GEN46', sceneEmoji:'🐫', readTime:4,
    guide:{
      intro:'雅各已經年紀老邁，本以為早已不在人世的兒子約瑟其實還活著，而且在埃及作了宰相。要不要離開住了一輩子的迦南地，去投靠他，是雅各人生最後一次的大搬動。動身之前，他先到別是巴，向他父親以撒的神獻祭；神就在那個夜裡兩次呼喚他的名字，說出一句貫穿全章的話——不要害怕，我要與你同去。',
      outline:[
        {nodes:'1-4節', text:'以色列帶著一切所有的起身，來到別是巴，獻祭給他父親以撒的神。夜間神在異象中兩次呼喚「雅各！雅各！」，對他說：我是神，就是你父親的神，你下埃及去不要害怕，因為我必使你在那裏成為大族；我要和你同下埃及去，也必定帶你上來，約瑟必給你送終。 ✦'},
        {nodes:'5-7節', text:'雅各就從別是巴起行，兒子們扶著父親和自己的妻子兒女坐上法老送來的車，帶著在迦南地所得的牲畜、貨財，一同來到埃及。'},
        {nodes:'8-27節', text:'來到埃及的以色列人名字一一記在下面——從呂便到便雅憫，各房的兒孫逐一列出，最後合計：雅各全家來到埃及的，連他自己在內共有七十人。'},
        {nodes:'28-34節', text:'雅各打發猶大先去見約瑟，請他派人引路往歌珊去；約瑟隨即套車前去迎接父親，一見面就伏在父親的頸項上，哭了許久。約瑟又吩咐弟兄們，法老問起他們的職業時該怎麼回答，好讓他們能安頓在歌珊地。'}
      ],
      focus:'今天聚焦在1-4節——雅各在別是巴的那個夜裡，神對他說「不要害怕，我要和你同下埃及去，也必定帶你上來」。',
      hard:['8-27節列出七十個名字的家族名單，不用一一記住，只要抓住經文最後給的結論——雅各全家連他自己在內共七十人一同下了埃及，其餘名字知道「有被完整記下來」就好。']
    },
    verse:'「神說：「我是神，就是你父親的神。你下埃及去不要害怕，因為我必使你在那裏成為大族。我要和你同下埃及去，也必定帶你上來；約瑟必給你送終。」」',
    verseRef:'—— 創世記 46:3-4',
    scene:'雅各已經年紀老邁，本來可以留在住了一輩子的迦南地終老，卻收到消息：以為早已不在的兒子約瑟還活著，而且在埃及當了宰相，可以接他們一家過去躲過饑荒、彼此團聚。動身之前，他先在別是巴向神獻祭；當夜，神在異象中對他說：「不要害怕下埃及去，我要和你同下埃及去，也必定帶你上來，約瑟必給你送終。」一家七十口人就這樣起行，來到埃及；約瑟一聽見父親到了，親自套車前去迎接，兩人一見面，就伏在彼此的頸項上，哭了許久。',
    q:'雅各年紀已經老邁，原本可以留在熟悉的地方安頓下來，卻在別是巴的那個夜裡，被神一句話推去做一件不小的事——帶著全家搬到陌生的埃及。你有沒有經歷過，本來以為可以安頓下來了，卻還是得整個搬動、重新開始一次？',
    choices:[
      {k:'A', text:'有，現在就正在經歷這種還沒安頓好的搬動，心裡滿是不安'},
      {k:'B', text:'沒有特別想到自己身上，我現在的生活挺穩定，沒有要整個重新開始的處境'},
      {k:'C', text:'遇到這種大搬動，我通常會先冷靜下來，一步一步把該辦的事安排好'},
      {k:'D', text:'光是想到要整個重新開始，我就已經卻步了，不知道該怎麼跨出第一步'}
    ],
    responses:{
      A:'這種還沒安頓好的不安是真的——雅各也不是笑著出發的，他是先在別是巴獻祭，好像也需要一點儀式感才敢往下走。經文沒有說神應許這趟路會很輕鬆，只記下神說的是「不要害怕」——這句話本身就承認了，這件事真的會讓人怕。今天可以只做一件事：把你現在正在經歷的這場搬動，用一句話說給一個信任的人聽，不用等到安頓好才說。',
      B:'這章沒有特別觸動你，也很正常——不是每個人現在都剛好在搬動的處境裡，這章也不是要說服誰現在該有感覺。倒是可以反過來想：你身邊有沒有正經歷這種還沒安頓好、要整個重新開始的人？今天就傳一句話給他，跟他說一句「我知道你正在經歷不小的事」，不用給建議，說到就好。',
      C:'面對大搬動先冷靜安排，這是很實際的能力——雅各出發前也做了類似的事，他不是隨便就走，是先在別是巴鄭重地獻祭，把這件事當一個開始的動作。經文接著記下的不是他自己算出來的計畫，是神親口加上的應許「我要和你同下埃及去，也必定帶你上來」。今天除了把該辦的事排好，也可以留一句話給自己：這件事我在準備，但不是只靠我自己在扛。',
      D:'光想到要整個重新開始就卻步，這是很老實的感覺，不用逼自己現在就有力氣。雅各出發那一夜，神說的第一句話是「不要害怕」，不是「你不應該怕」，是先承認這件事本來就會讓人怕，然後才接著應許同去。今天不用想通怎麼跨出第一步，只要跟自己說一句：我還沒準備好，但我知道自己在怕什麼。'
    },
    reflectionTitle:'不要害怕',
    reflection:'雅各年紀已經老邁，本來的家在迦南地，卻收到消息——以為早已不在的兒子約瑟還活著，而且在埃及當了宰相，可以接全家過去。他動身之前，先到別是巴向他父親以撒的神獻祭；當夜，神在異象中兩次呼喚他的名字：「雅各！雅各！」對他說：「我是神，就是你父親的神。你下埃及去不要害怕，因為我必使你在那裏成為大族。我要和你同下埃及去，也必定帶你上來；約瑟必給你送終。」神沒有說這趟路會很輕鬆，只應許他會同去，也會帶他回來。一家七十口人就這樣起行，後來約瑟親自套車去迎接父親，一見面就伏在父親的頸項上，哭了許久。\n\n你有沒有在覺得可以安頓下來的年紀或階段，卻還是被要求整個搬動、重新開始？那一夜神對雅各說的不是「這不難」，是「不要害怕」，然後才說「我與你同去」。今天可以想一想：如果有一句話能陪你走過現在這段還沒安頓好的路，你希望它是什麼？',
    baseItem:{emoji:'🌃', name:'夜間的呼喚', desc:'「夜間，神在異象中對以色列說：「雅各！雅各！」他說：「我在這裏。」」', slot:'hat'},
    bonusItem:{emoji:'🫂', name:'歌珊的重逢', desc:'「約瑟套車往歌珊去，迎接他父親以色列，及至見了面，就伏在父親的頸項上，哭了許久。」', slot:'bg'}
  },
  {
      chapter:'GEN47', sceneEmoji:'👴', readTime:4,
      guide:{
        intro:'約瑟已經是埃及的宰相，他把父親雅各和眾兄弟接來，安頓在歌珊地放牧牲畜，又帶著年邁的雅各去見法老。法老照禮數問雅各的年紀，雅各卻沒有客套幾句帶過，直接說出一句意料之外的話：「我平生的年日又少又苦」。這一年埃及遇上大饑荒，約瑟一路收銀子、換牲畜，最後甚至買下埃及全地；雅各年紀漸長，也開始交代自己身後要葬回迦南的心願。',
        outline:[
          {nodes:'1-6節', text:'約瑟進去告訴法老，說父親和弟兄已經帶著羊群牛群從迦南來到歌珊地；他挑出五個兄弟見法老，法老問他們的營生，他們說是牧羊的。法老聽了，把埃及地最好的、蘭塞境內的地賜給雅各一家居住。'},
          {nodes:'7-10節', text:'約瑟領父親雅各進到法老面前，雅各給法老祝福；法老問雅各平生的年日是多少，雅各回答：「我寄居在世的年日是一百三十歲，我平生的年日又少又苦，不及我列祖在世寄居的年日。」說完再給法老祝福，就退出去了。 ✦'},
          {nodes:'11-12節', text:'約瑟把埃及最好的地分給父親和弟兄居住，作為產業，又用糧食奉養父親全家老小，照各家人口分配。'},
          {nodes:'13-26節', text:'饑荒甚大，埃及和迦南的百姓餓昏了；約瑟先收百姓的銀子換糧，銀子用盡後又用糧食換他們的牲畜，最後百姓把自己和田地都賣給法老求活命。約瑟為法老定下規矩：收成的五分之一要納給法老，只有祭司的地例外。'},
          {nodes:'27-31節', text:'以色列人在歌珊地安居，生育繁多。雅各在埃及住了十七年，年一百四十七歲；病重前叫約瑟來，要他起誓，將來要把自己帶出埃及、葬在祖先的墳地，不要葬在埃及。約瑟起了誓，以色列就在床頭上敬拜神。'}
        ],
        focus:'今天聚焦在7-10節——雅各在法老面前回頭看自己這一生，說出「又少又苦」這句話。'
      },
      verse:'「我寄居在世的年日是一百三十歲，我平生的年日又少又苦，不及我列祖在世寄居的年日。」',
      verseRef:'—— 創世記 47:9',
      scene:'約瑟已經是埃及的宰相，他把父親雅各和眾兄弟接來，安頓在歌珊地放牧牲畜。約瑟帶著年邁的雅各去見法老，法老照禮貌問雅各的年紀，雅各卻沒有客套幾句帶過，直接說出一句意料之外的話：「我平生的年日又少又苦，不及我列祖在世寄居的年日。」這一年埃及遇上大饑荒，約瑟一路收銀子、換牲畜，最後甚至買下埃及全地；雅各年紀漸長，也開始交代自己身後要葬回迦南的心願。',
      q:'法老只是照禮數問了一句年紀，雅各卻沒有客套幾句帶過，當著埃及王的面直接說：「我平生的年日又少又苦。」你有沒有過那種——在一個大家都在講場面話的場合，實話忽然自己跑出來的經驗？',
      choices:[
        {k:'A', text:'有，而且話一出口我自己都嚇一跳，可是那確實是我當下的真心話'},
        {k:'B', text:'我大概會看場合，先答一句得體的，真心話留給私下再說'},
        {k:'C', text:'這對我不難，我本來就不太會為了場面把話講得漂亮'},
        {k:'D', text:'老實說我做不到，那種場合我一定是回一句「還好」就帶過去了'}
      ],
      responses:{
        A:'話自己跑出來、講完連自己都嚇一跳——雅各那句也是這樣，法老問的只是年紀，他回的卻是「又少又苦，不及我列祖在世寄居的年日」。經文沒有替他把這句話修得好聽一點，法老也沒有反駁他，他接著還是給法老祝福才退出去。真心話說出口，場面沒有因此塌掉。今天找一個你信任的人，把上次那句實話再講一次，這回是你自己選的時機。',
        B:'先答一句得體的、真心話留給私下說，這是很多人真實的做法，也不是虛偽。雅各那天沒有這樣做，但經文也沒有說他做得比較好——它只是把他說的話原原本本記下來，沒有加評語。今天挑一個你已經覺得夠安全的人，把最近那句只留在心裡的話，實際講給他聽一次。',
        C:'不太會為了場面把話講得漂亮，那就是你的樣子，不用因為這章讀起來沉重，就覺得自己該有更複雜的感覺。雅各說完那句話，經文沒有加一句「其實你這一生很蒙福」去修正他，也沒有裁定他這樣講對不對。今天什麼都不用做，只在心裡把這句話說完一次就好：「如果現在有人問我最近過得怎樣，我會說——」，說完就放著。',
        D:'那種場合只回一句「還好」就帶過去，能講出來已經很老實了。雅各活了一百三十年才說出那句話，不是誰隨口都答得出來；經文也沒有說他是想了很久才準備好，只記下他說了。今天不用勉強自己在人前說什麼，先問自己一個問題就好：如果只能用一個字形容這幾年，我會選哪個字？'
      },
      reflectionTitle:'又少又苦',
      reflection:'約瑟把父親雅各領到法老面前，法老照禮貌問他的年紀，雅各卻沒有客套幾句帶過，直接說：「我寄居在世的年日是一百三十歲，我平生的年日又少又苦，不及我列祖在世寄居的年日。」說完給法老祝了福就退出去了——經文沒有替他把這句話修飾得好聽一點，法老也沒有反駁他，說「你這一生其實過得不錯」。同一章接下來寫饑荒甚大，約瑟一路收銀子、換牲畜，最後買下埃及全地；雅各晚年住在埃及十七年，臨終前只交代一件事：要約瑟起誓，把他帶出埃及，葬回迦南的祖墳。\n\n雅各這句「又少又苦」，不是絕望的哭喊，也不是要人安慰他的抱怨，比較像一個活過一百三十年的人，在一個本來只需要客套的場合，選擇把實話說出來。今天可以想一想：最近有沒有一句實話，是你嚥回去、沒有說出口的？不用急著現在去說，先承認它在那裡就好。',
      baseItem:{emoji:'🍚', name:'全家的口糧', desc:'「約瑟用糧食奉養他父親和他弟兄，並他父親全家的眷屬，都是照各家的人口奉養他們。」', slot:'hand'},
      bonusItem:{emoji:'🛐', name:'床頭的敬拜', desc:'「於是以色列在床頭上敬拜神。」', slot:'bg'}
    },
  {
    chapter:'GEN48', sceneEmoji:'👐', readTime:4,
    guide:{
      intro:'雅各病重，約瑟帶著兩個兒子去看他。這原本是一次病榻探視，卻在雅各的祝福裡出現一個轉折——他故意把祝福的手交叉，放在按規矩不該優先領受的那個孫子頭上；也是在這一刻，年邁的雅各說出了他這輩子怎麼稱呼神的一句話。',
      outline:[
        {nodes:'1-7節', text:'有人告訴約瑟，他父親病了，約瑟就帶著瑪拿西和以法蓮去看他。年邁的雅各勉強在床上坐起來，向約瑟重述神在路斯向他顯現、應許他子孫眾多得地為業的往事，也提到拉結死在往伯利恆路上、他親手安葬她的事。'},
        {nodes:'8-14節', text:'雅各看見約瑟的兩個兒子，問「這是誰」，聽約瑟說明後就要兩個孩子上前，抱著他們、親他們，把他們認作自己的兒子。約瑟把弟弟以法蓮領到雅各左手邊、哥哥瑪拿西領到右手邊，雅各卻故意把雙手交叉，右手按在以法蓮頭上，左手按在瑪拿西頭上。'},
        {nodes:'15-16節', text:'雅各就在這個交叉手的動作裡開口祝福，說出他一生怎麼稱呼神——亞伯拉罕、以撒所事奉的神，「就是一生牧養我直到今日的神」，也是「救贖我脫離一切患難的那使者」。 ✦'},
        {nodes:'17-22節', text:'約瑟看見父親的手放錯位置，想糾正過來，雅各卻堅持不改，解釋兩個孩子將來各自的路。臨了，雅各再對約瑟說，自己要死了，但神必與他們同在，領他們回到列祖之地，並且要把奪來的那塊地多分給約瑟一份。'}
      ],
      focus:'今天聚焦在15-16節——雅各用哪一句話，講完他這一生裡的神。',
      hard:[
        '13-20節左手右手、長子次子換來換去，容易看暈——其實故事重點只有一件事：雅各故意把祝福的手放在按規矩不該優先領受的那個孫子頭上，不用逐字理清楚誰站哪邊。',
        '7節「以法他就是伯利恆」是經文自己加的地名注解，看到括號說明放心接受就是同一個地方，不用查地圖。'
      ]
    },
    verse:'「他就給約瑟祝福說：「願我祖亞伯拉罕和我父以撒所事奉的神，就是一生牧養我直到今日的神，救贖我脫離一切患難的那使者，賜福與這兩個童子。願他們歸在我的名下和我祖亞伯拉罕、我父以撒的名下。又願他們在世界中生養眾多。」」',
    verseRef:'—— 創世記 48:15-16',
    scene:'雅各病重，約瑟帶著兩個兒子瑪拿西和以法蓮前去探望。老邁的雅各把兩個孫子認作自己的兒子，親自為他們祝福——祝福的時候，他故意把右手放在弟弟以法蓮頭上、左手放在哥哥瑪拿西頭上，約瑟想糾正，雅各卻堅持不改。就在這個祝福禱詞裡，雅各沒有先講兩個孩子的將來，先講了一句關於神的話：「一生牧養我直到今日的神。」',
    q:'雅各在這裡用一句話講完了他這一生裡的神——「一生牧養我直到今日的神」。如果現在要你也用一句話，講神在你這段路上扮演的角色，你會怎麼說？',
    choices:[
      {k:'A', text:'有，心裡其實一直放著一句話，是這段時間常常想起神怎麼帶我到現在的'},
      {k:'B', text:'有想過，但每次要講成一句話都覺得不夠準，講了又收回'},
      {k:'C', text:'老實說最近比較講不出來——不是不信，是這陣子太亂，還沒理出一句話'},
      {k:'D', text:'沒有，我從來沒有這樣整理過，也還不確定要不要現在做這件事'}
    ],
    responses:{
      A:'心裡已經放著一句話，這不是小事，代表你已經回頭看過一段路了。雅各也是走到年老病榻上才把這句話說出口——他沒有在事情發生的當下就講出「一生牧養我直到今日的神」，是回頭看了才敢這樣說。你的那句話，今天可以試著自己講一次，出聲說給自己聽也可以。',
      B:'講了又收回，代表你在乎那句話準不準，不是隨便交差。經文裡雅各這句話其實也不是一次成形的——3-4節他先重述神在路斯的應許，7節提拉結的死，到15-16節才把整段路收成一句話，中間隔了好幾段往事。你的那句話也可以先不完整，今天不用急著把它講出口，只要在心裡記一件事：我正在找那句話，還沒找到，這樣就好。',
      C:'太亂的時候講不出一句話，很合理，不是信心的問題，是現在真的還在亂裡面。經文沒有寫雅各是在平順的日子裡想出這句話的，48章一開頭他病得起不了身，這句祝福是躺在病榻上說的。今天如果願意，可以做一件小事：把「我最近有點亂，還理不出頭緒」這句話，傳給一個你信任的人，不用急著換成完整答案。',
      D:'沒有整理過，也還不確定要不要現在做，這樣說出來已經很老實了。經文沒有規定人一定要先有一句現成的話才能靠近神——雅各這句話是他自己走了一輩子才說出來的，不是年輕時就準備好的台詞。今天如果只做一件事，可以試著跟神說一句很短的話：「我還沒想過這個，但我在。」不用比這句更多。'
    },
    reflectionTitle:'一路的神',
    reflection:'雅各病重，約瑟帶著兩個兒子去看他。年邁的雅各認養了瑪拿西和以法蓮，親手為他們祝福——祝福時他故意把右手交叉放在弟弟以法蓮頭上，這個動作本身就是這一章的轉折。可是雅各在祝福詞裡，先講的不是兩個孩子的將來，是他自己一生怎麼稱呼神：「一生牧養我直到今日的神」「救贖我脫離一切患難的那使者」。這是走到人生盡頭才敢這樣說的一句話，不是年輕時就準備好的台詞。\n\n如果現在要你也用一句話，講神在你這段路上扮演的角色，你會怎麼說？不用急著找到最準確的用詞，先讓那句話說出來，看它是什麼樣子。',
    baseItem:{emoji:'🖐️', name:'按手的祝福', desc:'「以色列伸出右手來，按在以法蓮的頭上（以法蓮乃是次子），又剪搭過左手來，按在瑪拿西的頭上（瑪拿西原是長子）。」', slot:'hat'},
    bonusItem:{emoji:'🛤️', name:'領你們回去的路', desc:'「以色列又對約瑟說：「我要死了，但神必與你們同在，領你們回到你們列祖之地。並且我從前用弓用刀從亞摩利人手下奪的那塊地，我都賜給你，使你比眾弟兄多得一分。」」', slot:'bg'}
  },
  {
      chapter:'GEN49', sceneEmoji:'🛏️', readTime:5,
      guide:{
        intro:'雅各知道自己要死了，把十二個兒子都叫到床邊，一個一個對他們說話。這不是一場溫和的臨別祝福——最前面三個兒子聽到的是重話：呂便本當大有尊榮，卻必不得居首位；西緬和利未被說要分散在以色列地中。後面幾個各用一個圖像帶過，猶大是小獅子，以薩迦是強壯的驢，便雅憫是撕掠的狼，最長的祝福落在約瑟頭上。說完這些，雅各交代了要葬在哪裡，就把腳收在床上，氣絕而死。',
        outline:[
          {nodes:'1-2節', text:'雅各把十二個兒子叫到床邊，說要把他們日後必遇的事告訴他們，要他們聚集而聽。'},
          {nodes:'3-7節', text:'呂便、西緬、利未聽到的是責備：呂便是長子，本當大有尊榮，卻因為上了父親的床，必不得居首位；西緬和利未趁怒殺害人命，雅各說要使他們分散在雅各家和以色列地中。這三段話講完就結束了，經文沒有再補一句緩和的話。'},
          {nodes:'8-12節', text:'猶大得的是祝福：弟兄們必讚美他，圭與杖不離開他，直等細羅來到；後面接的是小獅子、葡萄樹和葡萄酒的圖像。'},
          {nodes:'13-21節', text:'西布倫、以薩迦、但、迦得、亞設、拿弗他利，各用一兩句圖像帶過；講到一半，第18節突然插進一句禱告——「耶和華啊，我向來等候你的救恩。」'},
          {nodes:'22-27節', text:'約瑟得的祝福最長：多結果子的枝子、弓箭手苦害他而他的弓仍舊堅硬、天上所有的福和地裡所藏的福都降在他頭上；最後一句留給便雅憫，說他是個撕掠的狼。'},
          {nodes:'28節', text:'一句話收尾：這一切是以色列的十二支派，這也是他們的父親對他們所說的話，都是按著各人的福分為他們祝福。 ✦'},
          {nodes:'29-33節', text:'雅各囑咐兒子們要把他葬在麥比拉田間的洞裡，和亞伯拉罕、撒拉、以撒、利百加、利亞在一處；說完就把腳收在床上，氣絕而死。'}
        ],
        focus:'今天聚焦在第28節——經文把這一章從頭到尾，包括前面那幾段重話，通稱為「他們的父親對他們所說的話」，沒有再加一句評語。',
        hard:[
          '第3節起幾乎整章都是詩，一句一句對仗，講的又都是動物和圖像——獅子、驢、蛇、母鹿、狼。不用一個一個去解每個圖像代表什麼，讀的時候抓住「這個兒子聽到的是重話還是好話」就夠了。',
          '十二個兒子的名字，加上細羅、西頓、麥比拉、幔利這些人名地名，一次讀過去記不住很正常。名字不用背，抓住第28節那句總結，就接得上明天的內容。'
        ]
      },
      verse:'「這一切是以色列的十二支派；這也是他們的父親對他們所說的話，為他們所祝的福，都是按著各人的福分為他們祝福。」',
      verseRef:'—— 創世記 49:28',
      scene:'雅各快要死了，把十二個兒子都叫到床邊，一個一個對他們說話。呂便、西緬、利未聽到的是重話——長子的位分沒了，另外兩個被說要分散在以色列地中；猶大和約瑟得的是祝福，其餘幾個各用一句圖像帶過。說完這些，雅各交代要葬在哪裡，就把腳收在床上，氣絕而死。那些話從此再也改不了，也再問不到說話的人。',
      q:'雅各臨終把十二個兒子叫到床邊，一個一個說話，說完就死了，那些話從此再也改不了。你身上有沒有一句話，是家裡的長輩很久以前說的，到現在還跟著你？',
      choices:[
        {k:'A', text:'有，是一句不好聽的，到現在想起來還會縮一下'},
        {k:'B', text:'有，而且是句好話，我到現在還常拿出來給自己打氣，這對我不難'},
        {k:'C', text:'我家長輩不太講這種話，沒有哪一句特別留在我身上'},
        {k:'D', text:'有，但我一直不知道該拿它怎麼辦，只能先擱著'}
      ],
      responses:{
        A:'「縮一下」這個說法很準——不是還在生氣，是身體比腦袋先記住。創世記49章把雅各對呂便、西緬、利未說的重話一句不刪地記下來，可是到了第28節，經文只說這是「他們的父親對他們所說的話」，沒有再加一句「所以他們就是這樣的人」。話被記下來，跟那句話說中了你，是兩件事。今天不用原諒誰，只把那句話原原本本寫下來一次，寫完在後面加一行：這是他說的，不是我對自己的判決。',
        B:'一句好話能被人帶著走幾十年，這件事本身就不小。雅各床邊那些話，有的兒子聽到的是重話，有的聽到的是祝福，經文沒有解釋為什麼這樣分配，只是把話都記了下來——你手上剛好有一句好的。這禮拜找一個人，把那句話原原本本講給他聽一次，順便說是誰說的、在什麼場合說的；好話留在自己身上會慢慢淡，講出去才會再活一次。',
        C:'沒有哪一句特別留下來，很可能不是長輩沒說，是那一輩多半不靠「說一句話」傳東西。創世記49章記的是話，但雅各交代的最後一件事其實不是話——是要葬在哪裡、要跟誰在一處。今天回頭想一個問題：你家裡有什麼是沒人講過、卻一代一代做下來的？那可能就是你收到的那一句。',
        D:'不知道該拿它怎麼辦，先擱著，這不是逃避，是還沒到時候。雅各說完那些話就死了，兒子們沒有機會回話，也沒有機會問他到底什麼意思——經文一句也沒有寫他們當場的反應。你比他們多的，就是時間。今天什麼都不用處理，只記下一件事：那句話是誰說的、在什麼場合說的。哪天你想動它，至少知道它從哪裡來。'
      },
      reflectionTitle:'床邊的話',
      reflection:'創世記49章是雅各的遺囑。他把十二個兒子叫到床邊，一個一個說話：呂便本當大有尊榮，卻因為上了父親的床，必不得居首位；西緬和利未趁怒殺害人命，雅各說要使他們分散在雅各家和以色列地中。猶大得的是圭與杖，約瑟得的是天上所有的福和地裡所藏的福。講到一半，第18節還突然插進一句禱告——「耶和華啊，我向來等候你的救恩。」說完這些，雅各交代要葬在麥比拉田間的洞裡，跟亞伯拉罕、以撒、利亞在一處，然後把腳收在床上，氣絕而死。經文沒有替那些重話補上解釋，也沒有寫兒子們聽完說了什麼。\n\n長輩留下的話，好的壞的都會跟著人很久，而且說的人常常已經不在了，你連問一句「你那時候到底什麼意思」都沒有地方問。今天想一件事就好：跟著你最久的那句話，是誰說的？如果它是好的，你有沒有把它傳給過誰；如果它是不好的，你願不願意先承認它還在，今天不急著處理它。',
      baseItem:{emoji:'💬', name:'父親的話', desc:'「雅各的兒子們，你們要聚集而聽，要聽你們父親以色列的話。」', slot:'hat'},
      bonusItem:{emoji:'⛲', name:'泉旁的枝子', desc:'「約瑟是多結果子的樹枝，是泉旁多結果的枝子；他的枝條探出牆外。」', slot:'bg'}
  },
  {
      chapter:'GEN50', sceneEmoji:'😰', readTime:4,
      guide:{
        intro:'創世記的最後一章，其實只有兩件事：雅各的喪事，和一場遲到了二十多年的道歉。約瑟十七歲被哥哥們賣掉，到這時已經過了大半輩子，兄弟們也在埃及跟他同住了十七年，中間沒有出過事。可是父親一下葬，哥哥們立刻慌了——他們一直以為，壓著這件事沒有爆開的人是父親。',
        outline:[
          {nodes:'1-3節', text:'雅各死了，約瑟伏在父親的面上哀哭，與他親嘴；他吩咐醫生用香料薰他父親，薰屍的常例是四十天，埃及人為他哀哭了七十天。'},
          {nodes:'4-14節', text:'哀哭的日子過了，約瑟請法老准他上迦南葬父——那是雅各臨終要他起的誓。法老的臣僕、埃及國的長老、約瑟的全家一同上去，那一幫人甚多；他們在約旦河外亞達的禾場大大地號咷痛哭，約瑟為父親哀哭了七天，把他葬在麥比拉田間的洞裡，然後都回埃及去了。'},
          {nodes:'15-21節', text:'父親一下葬，哥哥們就說「或者約瑟懷恨我們」，怕他報復。他們沒有直接去問，先打發人捎口信，說父親臨終交代要約瑟饒恕他們；約瑟聽了就哭了。哥哥們又親自來俯伏在他面前說「我們是你的僕人」；約瑟叫他們不要害怕，說自己豈能代替神，又說從前他們的意思是要害他、神的意思原是好的，要保全許多人的性命，最後答應養活他們和他們的婦人孩子，用親愛的話安慰他們。 ✦'},
          {nodes:'22-26節', text:'約瑟和父親的眷屬都住在埃及，活了一百一十歲，見到以法蓮第三代的子孫。臨終時他對弟兄說「神必定看顧你們」，又叫以色列的子孫起誓，要把他的骸骨從這裡搬上去；他死後，人用香料將他薰了，收殮在棺材裡，停在埃及——創世記就停在這一句。'}
        ],
        focus:'今天聚焦在15-18節——父親一下葬，哥哥們立刻怕了起來；他們怕的不是新發生的事，是一件他們以為早就過去的事。',
        hard:[
          '2-3節的香料薰屍四十天、舉國哀哭七十天，是當時埃及規格最高的喪禮程序，不是什麼宗教儀式；看到這兩個數字，知道「這場喪事辦得很大、拖得很久」就夠了，不用細究做法。',
          '20節那句「神的意思原是好的」很有名，常被拿來安慰正在受苦的人。讀的時候可以留意它是誰說的：那是約瑟對發生在他自己身上的事說的，是當事人隔了幾十年才說得出口的話，不是拿來解釋別人的傷口用的。'
        ]
      },
      verse:'「約瑟的哥哥們見父親死了，就說：『或者約瑟懷恨我們，照著我們從前待他一切的惡足足地報復我們。』」',
      verseRef:'—— 創世記 50:15',
      scene:'雅各死在埃及，約瑟用當地最高的規格為父親辦喪事，還親自帶著一大隊人上迦南地，把他葬進祖先的墳地。喪事一辦完，哥哥們心裡就慌了——當年是他們把約瑟賣掉的，這些年有父親在，約瑟不會怎麼樣；現在父親不在了。他們沒有直接去問約瑟，先打發人捎了一段口信過去，說父親臨終交代，要他饒恕哥哥們。',
      q:'哥哥們跟約瑟已經在埃及同住了十七年，沒出過事；父親一下葬，他們立刻怕了起來——他們怕的是一件自己以為早就翻篇的舊事。你身邊有沒有這樣一件事：表面上已經過去了，兩邊也都不再提，可是你心裡並不太確定它真的過去了？',
      choices:[
        {k:'A', text:'有，那件事早就沒人提了，可是每次見到他，我心裡都會先繃一下'},
        {k:'B', text:'想過，真要說的話，怕它沒過去的其實是我自己，不是對方'},
        {k:'C', text:'我沒有這種事，該過去的對我來說大概真的都過去了'},
        {k:'D', text:'老實說我不知道，我從來不敢去確認對方到底怎麼想'}
      ],
      responses:{
        A:'見到他就先繃一下——那個反應通常比想法快，也比較誠實。這一章的哥哥們也不是想通了才去的：他們先打發人去傳話，再親自來俯伏在約瑟面前說「我們是你的僕人」，經文沒有寫他們去之前心裡已經不怕了。今天不必先把那一下繃緊解掉，只挑一個安全的人，把「我見到他還是會緊張」這句話說出口一次。',
        B:'能想到這一步，其實已經走得很遠了。這一章有個常被跳過的細節：哥哥們的口信才說完，經文寫的是「約瑟就哭了」——這件事在他心裡也不是沒有重量，只是他沒有拿它去對付誰。如果怕它沒過去的是你自己，那要處理的對象就不是他，是你。今天可以問自己一個有方向的問題：他要說出哪一句話，我才會覺得這件事真的結束了？',
        C:'該過去的都過去了，那就這樣就好，不用為了配合今天的題目硬翻出一件舊事來。這一章也不是每個人都在害怕——經文寫的是哥哥們怕，沒有寫約瑟怕；同一件事在兩邊心裡的重量，本來就可以差很多。今天什麼都不用做，只在心裡記一句：這件事我這邊是真的放下了。',
        D:'不敢去確認，很多時候不是懦弱，是因為一開口就得聽到答案。哥哥們也沒有直接問，他們先打發人隔著一層去傳話，等到親自來的時候才俯伏下去；經文沒有評論這個做法對不對，只寫約瑟聽完就哭了。今天不用去問他，只要對自己說一句：我不是不在乎，我是還沒準備好聽答案。'
      },
      reflectionTitle:'過去了嗎',
      reflection:'雅各死了，約瑟按埃及的規矩把整場喪事辦完：香料薰屍四十天，全國哀哭七十天，然後一大隊人上迦南地，在亞達的禾場號咷痛哭七天，把父親葬進麥比拉田間的洞裡，再一起回埃及。喪事一辦完，哥哥們就說：「或者約瑟懷恨我們，照著我們從前待他一切的惡足足地報復我們。」他們跟約瑟在埃及同住了十七年，這十七年裡約瑟供養他們、什麼事都沒發生，可是父親一走，二十多年前的那件事整個浮上來。他們沒有直接去問，先打發人捎口信，抬出父親臨終的交代；等到親自來的時候，是俯伏在他面前說「我們是你的僕人」。約瑟聽完哭了，叫他們不要害怕，答應養活他們和他們的婦人孩子，用親愛的話安慰他們。經文沒有再寫他們後來還怕不怕。\n\n哥哥們怕的不是新發生的事，是一件他們以為早就結束的事。你身邊有沒有這樣一段關係——事情看起來過去了，兩邊也都不提，可是你心裡有一塊還在等對方的某一句話？也可能是反過來的：有人一直對你小心翼翼，你才發現他以為你還在記恨。今天不用去把話講開，只要先分清楚一件事：這件事還沒過去的，是你這邊，還是他那邊？',
      baseItem:{emoji:'😭', name:'亞達禾場的哀哭', desc:'「他們到了約旦河外、亞達的禾場，就在那裏大大地號咷痛哭。約瑟為他父親哀哭了七天。」', slot:'bg'},
      bonusItem:{emoji:'👁️', name:'必定看顧的應許', desc:'「約瑟對他弟兄們說：『我要死了，但神必定看顧你們，領你們從這地上去，到他起誓所應許給亞伯拉罕、以撒、雅各之地。』」', slot:'hat'}
  },
  {
    chapter:'EXO1', sceneEmoji:'👶', readTime:4,
    guide:{
      intro:'雅各全家七十人下到埃及，那一代的人都死了以後，以色列人在埃及生養眾多、極其強盛。新的埃及王不認識約瑟，怕他們人多會反過來對付自己，就派督工加重擔苦害他們，後來更直接下令，要接生的婦人在男孩出生的時候把他殺了。這一章留下來的，是兩個收生婆敬畏神、沒有照王的吩咐做，而經文特地把她們的名字記了下來。',
      outline:[
        {nodes:'1-7節', text:'以色列的眾子各帶家眷，跟雅各一同下到埃及，從雅各而生的共有七十人。約瑟和他的弟兄、那一代的人都死了以後，以色列人生養眾多，並且繁茂，極其強盛，滿了那地。'},
        {nodes:'8-14節', text:'有不認識約瑟的新王起來，對他的百姓說這以色列民比他們還多、比他們強盛，怕日後遇上爭戰會連合仇敵。於是埃及人派督工的轄制他們、加重擔苦害他們，叫他們為法老建造比東和蘭塞兩座積貨城；越苦害卻越多起來，埃及人就更嚴嚴地使他們和泥、做磚、做田間各樣的工。'},
        {nodes:'15-21節', text:'埃及王直接吩咐兩個希伯來的收生婆施弗拉和普阿：希伯來婦人臨盆的時候若是男孩，就把他殺了；若是女孩，就留她存活。但是收生婆敬畏神，不照埃及王的吩咐行，存留了男孩的性命。王召她們來質問，她們回答說希伯來婦人本是健壯的，收生婆還沒有到就已經生產了。經文接著寫：神厚待收生婆，又因為她們敬畏神，叫她們成立家室。 ✦'},
        {nodes:'22節', text:'法老於是越過收生婆，把命令下到他的眾民身上：以色列人所生的男孩都要丟在河裡，女孩才留她存活。這一章就停在這道命令上，沒有給出解答。'}
      ],
      focus:'今天聚焦在17節和20-21節——收生婆敬畏神，沒有照埃及王的吩咐行，而經文接著說神厚待她們。',
      hard:[
        '1:11「積貨城」是儲存糧食物資的倉庫城，比東和蘭塞是這兩座城的名字。提這兩個名字是要說明：以色列人的苦工是在替埃及蓋國家工程，不是零星的雜役。',
        '1:15 記下了兩個收生婆的名字——施弗拉、普阿；而下命令的那一位，整章都只被稱作「埃及王」和「法老」，沒有留下名字。',
        '1:19 收生婆對法老說的那番話，經文只記下她們說了什麼，接著就寫「神厚待收生婆」，沒有評論這番話本身；這一節歷來有不同的理解。'
      ]
    },
    verse:'「但是收生婆敬畏神，不照埃及王的吩咐行，竟存留男孩的性命。」',
    verseRef:'—— 出埃及記 1:17',
    scene:'約瑟那一代死了以後，以色列人在埃及繁衍成一大群人，也成了新王眼中的威脅。苦工一層一層加上去，越加人卻越多，於是埃及王把命令下到兩個接生的婦人身上——施弗拉和普阿。她們什麼也改變不了：命令是王下的，苦工還在做，整個國家都站在王那一邊。她們只做了一件事——不照那個吩咐行。',
    q:'收生婆改不了法老的命令，也停不了那些苦工，她們能決定的只有自己手上那一件事；這一章沒有寫她們後來變成英雄，只寫了一句「神厚待收生婆」。你有沒有過那種處境——大的局面你改不了，只能在自己搆得著的那一小塊，守住一件很小的事？',
    choices:[
      {k:'A', text:'有，我一直有在做那件小事，只是它太小了，對我來說也沒什麼特別的'},
      {k:'B', text:'有，可是做久了沒人看見，會懷疑自己是不是在白費力氣'},
      {k:'C', text:'我通常會先算這樣做有沒有用，覺得沒用就不會開始'},
      {k:'D', text:'老實說我做不到，該不照做的時候，我多半還是低頭過去了'}
    ],
    responses:{
      A:'太小了、沒什麼特別的——這一章給的答案跟這個感覺剛好相反。收生婆做的事在當時看不出份量：法老的命令沒有被推翻，苦工一天也沒有停，她們只是「不照埃及王的吩咐行」。經文沒有寫她們改變了埃及，也沒有寫她們得到什麼表揚，只寫了一句「神厚待收生婆」，然後把名字留了下來——施弗拉、普阿；下命令的那個王，整章反而沒有名字。今天不用把那件小事變大，只對自己說一句：這件事一直有人看見。',
      B:'做久了沒人看見，會懷疑自己在白費力氣——這句話很誠實，而且這一章沒有反駁它。收生婆做的事確實沒有被誰看見：法老不知道，百姓不知道，經文也沒有寫有誰替她們說話，她們還得站到王面前被質問。真正把這件事記下來的是經文自己——它在第20節換了主詞，從法老怎麼做，改成「神厚待收生婆」。今天問自己一個問題就好：這件事如果一輩子都沒有人知道，我還會不會做？',
      C:'先算有沒有用，這是很多人做決定的方式，不算錯。只是這一章裡，如果照這個算法，收生婆大概不會動手：兩個人擋不住一個國家的命令，而且第22節法老很快就繞過她們，把命令直接下給全國的百姓——從結果看，她們沒有攔下任何一件事。可是經文沒有用「有沒有用」來記這件事，它記的是「收生婆敬畏神」。今天不必做什麼決定，只要記下一句：有一件我算過覺得沒用、但心裡一直過不去的事，是什麼。',
      D:'低頭過去了，這件事本身就很重——會低頭，通常是因為那個當下真的有代價。收生婆面對的是埃及王，被召去問話的時候，她們身上沒有任何靠山；經文沒有寫她們不怕，也沒有把她們寫成勇敢的人，只寫了她們「敬畏神」，然後做了那一件事。這一章從頭到尾沒有一句話責備做不到的人，被責備的是下命令的那一邊。今天不用挑戰什麼大的事，只做一個小動作：找一個你信得過的人，把那件你低頭過去的事講給他聽。'
    },
    reflectionTitle:'兩個名字',
    reflection:'這一章裡有名字的人只有兩個——施弗拉、普阿，兩個希伯來的收生婆。下令的那一位，經文從頭到尾只稱他「埃及王」和「法老」，沒有留下名字。她們做的事在當時看不出什麼份量：命令沒有被推翻，苦工沒有停，第22節法老甚至直接繞過她們，把命令下到全國百姓身上。經文沒有說她們扭轉了局勢，只寫了一句「但是收生婆敬畏神，不照埃及王的吩咐行」，接著在第20節換了主詞——「神厚待收生婆」，又因為她們敬畏神，叫她們成立家室。守住那一件事的是她們，記下這件事、也記下她們名字的是神。\n\n你現在有沒有一件這樣的小事？不是那種能改變什麼的大事，是你在自己搆得著的範圍裡，安靜守著、也沒有人特別知道的一件事。你不用先證明它有用，也不用先看到結果——這一章的兩個名字被記下來的時候，埃及的苦工還在繼續。今天可以想一想：如果有一天有人把你這段日子記下來，你會希望被記下的是哪一件事？',
    baseItem:{emoji:'🪶', name:'記下的兩個名字', desc:'「有希伯來的兩個收生婆，一名施弗拉，一名普阿；」', slot:'hand'},
    bonusItem:{emoji:'🏡', name:'成立的家室', desc:'「收生婆因為敬畏神，神便叫她們成立家室。」', slot:'bg'}
  },
  {
    chapter:'EXO2', sceneEmoji:'🧺', readTime:4,
    guide:{
      intro:'這一章從摩西出生寫起：他被藏了三個月，母親把他放進蒲草箱擱在河邊，後來被法老女兒收養，取名摩西。他長大後離開埃及，逃到米甸，在那裡成家、生了兒子；章末鏡頭轉到還留在埃及做苦工的以色列人，寫他們的歎息哀聲，以及神聽見了。',
      outline:[
        {nodes:'1-10節', text:'一個利未家的女子生了一個兒子，見他俊美就藏了三個月；藏不住了，便取蒲草箱抹上石漆石油，把孩子放進去，擱在河邊蘆荻中，姊姊在遠處看著。法老的女兒來河邊洗澡，發現了箱子，可憐這孩子；孩子的姊姊安排讓生母來奶他，後來孩子漸長，就成了法老女兒的兒子，被取名叫摩西。'},
        {nodes:'11-15節', text:'摩西長大後出去看他弟兄的重擔，見一個埃及人打希伯來人，就把那埃及人打死，藏在沙土裡。第二天他想勸阻兩個爭鬥的希伯來人，卻被反問「難道你要殺我，像殺那埃及人嗎」，摩西這才懼怕，知道事情已經被人知道；法老聽見後想殺他，他便躲避法老，逃往米甸地居住。'},
        {nodes:'16-22節', text:'摩西在米甸一口井旁坐下，遇見祭司流珥的七個女兒來打水飲羊，卻被牧羊的人趕走；摩西起來幫助她們，又替她們飲了群羊。女兒們回去告訴父親，流珥便請摩西來吃飯，摩西後來甘心和他同住，娶了女兒西坡拉為妻，生了兒子革舜，取名的意思是「因我在外邦作了寄居的」。'},
        {nodes:'23-25節', text:'過了多年，埃及王死了，以色列人仍因做苦工歎息哀求，哀聲達到神那裡。神聽見他們的哀聲，記念他與亞伯拉罕、以撒、雅各所立的約，看顧以色列人，也知道他們的苦情。 ✦'}
      ],
      focus:'今天聚焦在23-25節——以色列人的哀聲「達於神」以後，神聽見、記念、看顧、知道，四個動詞一次寫出來，中間隔了一句「過了多年」。',
      hard:[
        '2:11「後來」到2:23「過了多年」，中間隔了摩西在米甸成家立業的整段歲月，經文幾句話就帶過，不用去補上中間到底發生了什麼。',
        '2:22「革舜」這名字的意思「因我在外邦作了寄居的」，是摩西自己給孩子取的名字，說的是他當時的心情，不是後來才有人替他加上去的解釋。'
      ]
    },
    verse:'「神聽見他們的哀聲，就記念他與亞伯拉罕、以撒、雅各所立的約。」',
    verseRef:'—— 出埃及記 2:24',
    scene:'摩西是被法老女兒從河裡撿回來養大的，在埃及宮裡長大成人；後來因為一件事逃離埃及，到米甸這個陌生的地方重新開始，娶妻生子。而他離開的那段日子裡，留在埃及做苦工的以色列人日子並沒有變好，他們只能歎息、哀求，不知道有沒有人在聽。這一章的最後幾節，鏡頭從摩西身上移開，轉到神身上。',
    q:'以色列人在埃及做苦工，歎息哀求了很久，經文接著只寫一句「過了多年」，然後才一次寫出神聽見、記念、看顧、知道。你有沒有過那種歎息了很久，覺得應該沒有人聽見的時候？',
    choices:[
      {k:'A', text:'有，那段時間真的覺得沒人聽見，現在想起來心裡還是有點酸'},
      {k:'B', text:'我知道道理上神都知道，但心裡沒什麼感覺，比較像知識不是感受'},
      {k:'C', text:'我最近沒有特別在歎息什麼，日子還算過得去，這章對我沒有特別的感覺'},
      {k:'D', text:'老實說我不太確定自己現在算不算在歎息，好像有點麻木，說不太出來'}
    ],
    responses:{
      A:'你想起來心裡還是酸，這不代表那段感受沒有意義。這一章裡，以色列人歎息哀求，經文接著寫的不是「神馬上出現」，是「過了多年」以後才寫神聽見、記念、看顧、知道——中間那段沒人回應的時間，經文沒有省略，是照實記下來的。歎息本身沒有白費，只是你當時看不到有誰在聽。這禮拜找一個安靜的時候，把那段日子的一句感受寫下來或說出來，不用等到想通了才說。',
      B:'知道道理，跟心裡有感覺，本來就是兩件事，經文沒有要你先感覺到才算數。24節寫「神聽見」「記念」「看顧」「知道」，四個動詞主詞全部是神，經文沒有寫以色列人是先感覺到被聽見才繼續撐下去的——他們是先歎息，神才記念，順序在經文裡很清楚。你現在只有知識沒有感覺，不代表哪裡壞掉了。今天不用逼自己找感覺，只問自己一句：我現在需要的，是道理，還是有人陪。',
      C:'沒有特別的感覺，就不用硬找一個出來配合這一章。以色列人歎息了很多年，神才在23-25節一次被寫出來聽見，這中間漫長的沉默經文也照實記下，不是每天都要有感覺才算數。日子還算過得去，是值得記下的一件事，不是要否定掉的東西。今天不用做什麼，只在心裡或紙上記一句：這陣子過得還可以。',
      D:'說不出來，不代表沒有感覺，也可能是撐太久了，連歎息都提不起力氣。摩西那些年，經文只用「躲避」「逃往」幾個字帶過，沒有寫他那段路上心裡在想什麼——不是每一段難走的路，都有辦法馬上說清楚感受。你現在說不出來，是真的說不出來，不用勉強編一個版本。今天不用說出來，只需要對自己說一句：現在說不出來，也沒關係。'
    },
    reflectionTitle:'神聽見了',
    reflection:'以色列人在埃及做苦工，歎息哀求，經文沒有寫神馬上回應，中間只用一句「過了多年」帶過。等到23-25節，四個動詞才一次被寫出來：神聽見他們的哀聲，記念他與亞伯拉罕、以撒、雅各所立的約，看顧以色列人，也知道他們的苦情。歎息的人不知道自己被聽見了，經文卻讓讀的人先知道——那段看似沒有回應的日子，其實一直有人在聽。\n\n你有沒有一段歎息了很久、覺得應該沒人聽見的日子？不用急著替它找一個「神其實都聽見了」的結論，也不用勉強自己現在就有感覺。今天可以先問一個小一點的問題：那段日子裡，我最想被聽見的，其實是哪一句話？',
    baseItem:{emoji:'🪣', name:'打滿的水槽', desc:'「她們來打水，打滿了槽，要飲父親的群羊。」', slot:'hand'},
    bonusItem:{emoji:'🏕️', name:'寄居者的名字', desc:'「因我在外邦作了寄居的。」', slot:'bg'}
  },
  {
    chapter:'EXO3', sceneEmoji:'🥾', readTime:4,
    guide:{
      intro:'摩西逃到米甸已經很多年，如今是牧羊人，不是那個曾經想解救同胞卻失手殺人的年輕人了。這一章，他在何烈山遇見一叢燒不毀的荊棘，神從裡面呼叫他的名字，要打發他回埃及見法老，把以色列人領出來。摩西的第一句回應不是答應，而是反問神：我是什麼人？',
      outline:[
        {nodes:'1-6節', text:'摩西牧羊到了何烈山，看見荊棘被火燒著卻沒有燒毀。耶和華的使者從荊棘裡向他顯現，呼叫他的名字，吩咐他脫鞋，因為所站之地是聖地；神說明自己是他祖宗的神，摩西蒙上臉，因為怕看神。'},
        {nodes:'7-10節', text:'神說已經看見百姓在埃及所受的困苦，也聽見他們的哀聲，知道他們的痛苦，要打發摩西去見法老，將以色列人從埃及領出來。'},
        {nodes:'11-12節', text:'摩西回應：「我是甚麼人，竟能去見法老」。神沒有回答他配不配，只說「我必與你同在」，又給他一個要等以後才驗證的證據——將來百姓要在這山上事奉神。 ✦'},
        {nodes:'13-15節', text:'摩西問神，若百姓問起打發他來的是誰、叫什麼名字，他該怎麼回答。神說「我是自有永有的」，又交代要用「耶和華」這個名字，這是他的紀念，直到萬代。'},
        {nodes:'16-22節', text:'神吩咐摩西去招聚以色列的長老，把神顯現、眷顧百姓的話告訴他們；又預告法老起初不會答應放人，神要伸手施行奇事攻擊埃及，最後百姓出去的時候不至於空手而去。'}
      ],
      focus:'今天聚焦在11-12節——摩西的第一句回應是「我是甚麼人」，神的回答不是說明他配得上，而是「我必與你同在」，還加了一個要等以後才應驗的證據。',
      hard:[
        '3:14「我是自有永有的」這句話歷來有不同的譯法與解釋，這裡不展開哪一種說法對，只需要知道這是神回答摩西一路追問名字的方式。',
        '3:8、3:17 迦南人、赫人、亞摩利人、比利洗人、希未人、耶布斯人這六個名字，只是神當時對迦南地原有住民的稱呼，不需要一一記住是誰。'
      ]
    },
    verse:'「我必與你同在。你將百姓從埃及領出來之後，你們必在這山上事奉我；這就是我打發你去的證據。」',
    verseRef:'—— 出埃及記 3:12',
    scene:'摩西這時已經在米甸牧羊多年，成了岳父葉忒羅家裡的女婿與牧人，日子過得平靜。這一天他照常領羊群往野外去，走到何烈山，忽然看見一叢荊棘燒著卻沒有燒毀。他好奇地走近想看個究竟，沒想到神的呼喚從荊棘裡傳出來——這一叫，把他從放羊的日子，叫進一個他覺得自己承擔不起的差事。',
    q:'摩西聽到神要打發他去見法老的時候，第一句話不是「好」，是「我是甚麼人，竟能去見法老」。你有沒有被叫去做一件事，第一反應也是覺得自己算不上什麼？',
    choices:[
      {k:'A', text:'有一件事我最近正在做，一開始也覺得自己配不上，後來就先做了'},
      {k:'B', text:'有，那種「我憑什麼」的感覺很重，到現在還沒放下'},
      {k:'C', text:'有，但我後來想的是這件事該不該我做，不是我夠不夠格'},
      {k:'D', text:'老實說我現在遇到這種事只想閃，不覺得自己做得到'}
    ],
    responses:{
      A:'你已經在做了，這件事很重要——摩西不是想通「我夠格」才出發的，神根本沒有回答他配不配，只說「我必與你同在」。經文沒有寫神稱讚摩西的勇氣，也沒有寫他後來就不再懷疑自己，他是帶著「我是甚麼人」的心情往前走的。這幾天找一個也在做著自己覺得配不上的事的人，跟他說一句：我看見你在做，你做得到。',
      B:'「我憑什麼」的感覺沒有錯，也沒有攔住摩西往前走——他把這句話老實問出口，神沒有反駁他，只給了一個他當下驗證不了的應許：你們要在這山上事奉我，那要等他出發以後才會發生。經文沒有寫這個感覺什麼時候會消失。今天不用等它先消失，只需要對自己說一句：這個重量我先背著，先走一步再說。',
      C:'你想的方向其實貼著這段經文走——神吩咐摩西的時候，重點一直是「我要打發你去」「我必與你同在」，不是先審核他夠不夠資格。11節摩西問「我是甚麼人」，12節神沒有正面回答這個問題，直接給了一個要等以後才驗證的證據。今天可以問自己一句：這件事到底是不是我該做的，還是我一直在回答一個沒有人問我的問題？',
      D:'「只想閃」很誠實，這一章其實給誠實留了位置——摩西不是默默接受差遣，他一路追問到13節還在問神的名字要怎麼回答百姓，這不是配合，是猶豫也是害怕。經文沒有寫神因此收回這個差遣。今天不用逼自己現在就準備好，只需要老實記一句：我現在還沒準備好，這是真的。'
    },
    reflectionTitle:'我算什麼',
    reflection:'摩西在何烈山看見荊棘被火燒著卻沒有燒毀，耶和華的使者從裡面向他顯現。神呼叫他的名字，吩咐他脫鞋，因為他所站的是聖地；接著神說明自己已經看見百姓的困苦，聽見他們的哀聲，要打發摩西去見法老，把以色列人領出來。摩西的第一句回應不是答應，是反問：「我是甚麼人，竟能去見法老，將以色列人從埃及領出來呢？」神沒有回答他配不配，只說：「我必與你同在。」又給他一個當下驗證不了的證據——將來百姓要在這山上事奉神。摩西後來又追問神的名字，神說：「我是自有永有的。」\n\n你有沒有被交付一件事，第一反應也是「我算什麼」？這一章沒有寫神說服摩西相信自己夠格，神給的是同在的應許，不是資格的證明。今天不用先想通自己配不配，只需要問一句：如果不是靠我自己夠不夠格，而是有人與我同在，這件事會不會不一樣？',
    baseItem:{emoji:'⛰️', name:'何烈山', desc:'「到了神的山，就是何烈山。」', slot:'bg'},
    bonusItem:{emoji:'👂', name:'我也聽見了', desc:'「我的百姓在埃及所受的困苦，我實在看見了；他們因受督工的轄制所發的哀聲，我也聽見了。」', slot:'hat'}
  },
  {
    chapter:'EXO4', sceneEmoji:'🦯', readTime:5,
    guide:{
      intro:'上一章神在荊棘火中叫住摩西，要差他回埃及。這一章摩西還在推辭：他們不會信我、我口才不好、你打發別人去吧。神給了他三個記號、安排哥哥亞倫替他說話，最後摩西帶著妻兒和手中那根杖回埃及；亞倫在曠野迎接他，兩人把話帶到以色列眾長老面前，百姓就信了。',
      outline:[
        {nodes:'1-9節', text:'摩西說百姓必不信他，也不聽他的話。神問他：「你手裡是甚麼？」他說是杖；杖丟在地上變作蛇，摩西便跑開，神叫他拿住尾巴，蛇在他手中又變回杖。接著是第二個記號——手放在懷裡抽出來長了大痲瘋，再放進去就復原；神又說，若這兩個都不信，從河裡取的水倒在旱地上必變作血。 ✦'},
        {nodes:'10-17節', text:'摩西說自己素日不是能言的人，本是拙口笨舌的。神反問誰造人的口，並說「我必賜你口才」。摩西再推一次：「主啊，你願意打發誰，就打發誰去吧！」神向他發怒，指出哥哥亞倫是能言的，要亞倫替他對百姓說話，並吩咐他手裡要拿這杖。'},
        {nodes:'18-23節', text:'摩西回米甸辭別岳父葉忒羅，葉忒羅送他平平安安地去。神說尋索他命的人都死了，摩西便帶著妻子和兩個兒子回埃及，手裡拿著神的杖。路上神交代他在法老面前行奇事，又說「我要使他的心剛硬」，並要他對法老說：以色列是我的兒子、我的長子，你不容他去，我就要殺你的長子。'},
        {nodes:'24-26節', text:'在路上住宿的地方，耶和華遇見摩西，想要殺他。西坡拉拿一塊火石割下兒子的陽皮，丟在摩西腳前，說：「你真是我的血郎了。」耶和華才放了他。'},
        {nodes:'27-31節', text:'神打發亞倫往曠野去迎接摩西，兩人在神的山相見。摩西把神所說的話和所吩咐的神蹟都告訴亞倫，兩人招聚以色列的眾長老；亞倫述說一切話、在百姓眼前行了那些神蹟，百姓就信了，聽見耶和華眷顧他們、鑒察他們的困苦，就低頭下拜。'}
      ],
      focus:'今天聚焦在第2節——摩西說自己不行的時候，神沒有先給他新的東西，而是先問他手上已經有什麼。',
      hard:[
        '4:21「但我要使他的心剛硬」這一節讀起來會卡住。經文在這裡只把這句話記下來，沒有交代它是怎麼運作的；後面幾章也有法老自己心裡剛硬的說法，兩種寫法並排放著。這句話說的是法老這個人的事。',
        '4:24-26 耶和華在路上遇見摩西、想要殺他，西坡拉割禮、說「血郎」的這三節，歷來有不同的理解，經文沒有說明原因，也沒有交代前因後果。可以先照它記下的讀過去，不必停在這裡找答案。',
        '4:16「你要以他當作口，他要以你當作神」的意思是分工：亞倫負責開口對百姓說話，摩西負責把神的話交給亞倫。這是說話的次序，不是說摩西成了神。'
      ]
    },
    verse:'「耶和華對摩西說：「你手裡是甚麼？」他說：「是杖。」」',
    verseRef:'—— 出埃及記 4:2',
    scene:'摩西這時已經在米甸牧了四十年的羊，是有妻有子的牧羊人。神要差他回埃及去面對法老，他一連推辭：他們必不信我、我本是拙口笨舌的、你願意打發誰就打發誰去吧。神沒有先答應給他別的，只問了一句很短的話：「你手裡是甚麼？」他手上拿著的，是那根天天用來趕羊的杖。',
    q:'摩西一路說自己不行，神沒有先給他新的東西，只問了一句「你手裡是甚麼？」他答「是杖」——那是他四十年來天天趕羊的木頭。如果現在有人這樣問你，你手裡是什麼？',
    choices:[
      {k:'A', text:'我大概答得出來——手上就那幾樣，做久了的工作、幾個熟的人，沒什麼特別'},
      {k:'B', text:'我第一個想到的是我缺的那些，手上有什麼反而說不出來'},
      {k:'C', text:'我會先想這件事需要什麼，再看手上這些搭不搭得上'},
      {k:'D', text:'老實說我看不出手上有什麼派得上用場，感覺就是空的'}
    ],
    responses:{
      A:'答得出來，而且答得很平常——這其實跟摩西那句「是杖」是同一種答法。他手上那根木頭沒有什麼特別，四十年來天天拿著趕羊；經文沒有寫神換了一根給他，後來被稱作「神的杖」的，還是同一根。做久了的工作、幾個熟的人，聽起來沒什麼，可是那就是真的在手上的東西。今天不用多做什麼，只對自己說一句：我現在手上就這些，這樣也可以。',
      B:'先想到缺的，這個反應摩西整章都在做：他們必不信我、我本是拙口笨舌的、你願意打發誰就打發誰去吧。神一句也沒有反駁他缺的那些，只是問了另一件事——「你手裡是甚麼？」缺的是真的，手上的杖也是真的，兩件事可以同時在。今天做一件小事：把你手上已經有的東西具體寫下三樣，不寫你缺的，只寫已經在的。',
      C:'先看這件事需要什麼，再對手上的東西，這是很實在的做法，這一章也是這樣走的——神沒有給摩西新的本事，是讓他看清楚已經拿在手上的那一根杖，後來那根杖被稱作「神的杖」，還是同一根。不過摩西最後一次開口已經不是在盤點了，是「你願意打發誰，就打發誰去吧」。今天可以問自己一個問題：你最近說「我還沒準備好」的那件事，是真的還缺條件，還是條件其實夠了、只是不想動？',
      D:'覺得手上是空的，這不是你一個人的說法。摩西一連講了四次：他們必不信我、我本是拙口笨舌的、主啊你願意打發誰就打發誰去吧。經文沒有把這些話刪掉，也沒有寫他後來突然變成能言的人；第14節神給的回應是「不是有你的哥哥利未人亞倫嗎？」，安排了另一個人跟他一起去，一個負責開口，一個負責帶話。你推掉的那件事，如果不是你一個人扛，會不會不一樣？這禮拜可以跟一個人說一句：這件事我一個人做不來，你願不願意跟我一起？'
    },
    reflectionTitle:'手裡的杖',
    reflection:'摩西被叫住的時候，已經在米甸牧了四十年的羊。他一連推辭四次：他們必不信我、我本是拙口笨舌的、主啊你願意打發誰就打發誰去吧。神在中間問了他一句很短的話——「你手裡是甚麼？」他答：「是杖。」那是牧羊人天天拿在手上的一根木頭，不是新給的東西。杖丟在地上變作蛇，摩西便跑開；神叫他伸手拿住尾巴，牠在他手中又變回杖。到了第17節，神說的還是那一句：「你手裡要拿這杖，好行神蹟。」經文沒有寫神換掉摩西的口，也沒有寫他從此變成能言的人，只寫神說「我必賜你口才」，又安排亞倫替他對百姓說話。\n\n你手上現在有的是什麼？不是你希望有的，是已經在的——一份做了很久的工作、一個熟到不必想的手藝、一段別人願意聽你講話的關係、一點時間。這一章沒有要求摩西先變成另一個人，神問的是他當下拿著的那一樣。今天可以想一件小事：最近有沒有一件你覺得自己不夠格的事，其實你手上已經有一樣東西用得上？如果想得到，它是什麼；如果一時想不到，也可以只寫下你這個禮拜真的拿在手上的三樣東西。',
    baseItem:{emoji:'🪵', name:'行神蹟的杖', desc:'「你手裡要拿這杖，好行神蹟。」', slot:'hand'},
    bonusItem:{emoji:'🙇', name:'低頭下拜的百姓', desc:'「百姓就信了。以色列人聽見耶和華眷顧他們，鑒察他們的困苦，就低頭下拜。」', slot:'body'}
  },
  {
    chapter:'EXO5', sceneEmoji:'🧱', readTime:4,
    guide:{
      intro:'摩西、亞倫奉耶和華的吩咐去見法老，求他容以色列人往曠野去守節、祭祀耶和華。法老不但拒絕，還認定百姓是閒著才會想去祭祀，反而加重了他們的工作。事情不但沒有變好，還連累以色列人的官長挨打，被怪在摩西、亞倫頭上。',
      outline:[
        {nodes:'1-5節', text:'摩西、亞倫去見法老，求他容百姓往曠野去守節、祭祀耶和華。法老回說「耶和華是誰，使我聽他的話」，不但拒絕，還斥責他們叫百姓曠工。'},
        {nodes:'6-14節', text:'法老當天吩咐督工的不給草，做磚的數目卻一點不可減少，認定百姓是懶惰才想去祭祀。百姓分散到埃及遍地撿碎稭當草，仍然完不成工作，以色列人的官長被督工的責打。'},
        {nodes:'15-19節', text:'官長哀求法老，說責任其實在法老的百姓身上；法老仍斥責「你們是懶惰的」，磚照數要交、草卻不給。官長這才知道是遭遇禍患了。'},
        {nodes:'20-21節', text:'官長離了法老出來，正遇見摩西、亞倫站在對面，就向他們說「願耶和華鑒察你們、施行判斷」，怪他們使百姓在法老和臣僕面前有了臭名，把刀遞在他們手中殺他們。'},
        {nodes:'22-23節', text:'摩西回到耶和華那裡，說：「主啊，你為甚麼苦待這百姓呢？為甚麼打發我去呢？」他說自從去見法老、奉神的名說話，神一點也沒有拯救這百姓。 ✦'}
      ],
      focus:'今天聚焦在22-23節——摩西回到耶和華那裡，質問「你為甚麼苦待這百姓」「為甚麼打發我去呢」。經文照實記下這句質問，沒有接著寫神責備他。',
      hard:[
        '5:21官長出來，是先怪罪摩西、亞倫「把刀遞在他們手中殺我們」；5:22摩西沒有跟官長對罵，是「回到耶和華那裡」把同一個問題丟給神。經文把這兩個方向擺在一起，沒有說哪一個對，但摩西那句「你為甚麼」，經文沒有接一句責備他。',
        '5:3「走三天的路程」是摩西當時提出的具體請求，不是最終要帶百姓去的地方；這裡先不用想後面的路程，只看這一次的求問被拒絕了。'
      ]
    },
    verse:'「摩西回到耶和華那裡，說：「主啊，你為甚麼苦待這百姓呢？為甚麼打發我去呢？」」',
    verseRef:'—— 出埃及記 5:22',
    scene:'摩西、亞倫奉耶和華的吩咐去見法老，求他容百姓往曠野去守節、祭祀耶和華。法老不但拒絕，還認定這是百姓閒著才會想去祭祀神，當天就吩咐督工的不給草，做磚的數目卻一點不可減少。百姓因此分散去撿碎稭當草，仍然完不成工作，以色列人的官長還為此挨打；官長出來遇見摩西、亞倫，把這一切怪在他們兩個人身上。',
    q:'你有沒有過那種明明是照著該做的方向去走，結果不但沒有變好，反而更糟，還被身邊的人怪罪的經驗？',
    choices:[
      {k:'A', text:'有，照著做了卻更糟，還被人怪罪，那種委屈說不出口'},
      {k:'B', text:'最近沒遇到這種事，這章對我沒有特別的感覺'},
      {k:'C', text:'有過，我當下會直接去把話講開，弄清楚到底是誰的問題'},
      {k:'D', text:'有，老實說我不知道該跟誰說，連要不要說都不知道'}
    ],
    responses:{
      A:'這份委屈，經文其實也記了一筆——第20到21節寫的是官長出來遇見摩西、亞倫，對他們說「願耶和華鑒察你們、施行判斷」，幾乎把整件事都怪在他們兩個人身上，說是他們害百姓在法老和臣僕面前有了臭名。經文沒有寫摩西當場辯解，也沒有寫他把這口氣吞下去裝作沒事，下一節接的是他自己走的另一步。這星期，把那句沒能說出口的委屈，寫給一個你信任的人看，不用長，一句就好。',
      B:'沒有特別感覺，那就先這樣，不用硬找一個出來。這一章記的是「照著神的吩咐去做，結果反而更糟」這種處境——摩西、亞倫是奉命去的，法老卻因此加重百姓的工作，連官長都因此挨打；經文沒有寫這是因為他們哪裡做錯了。這種處境你現在沒遇到，不代表以後不會遇到。今天不用做什麼，只記一句就好：原來經文也記過這種「照做卻更糟」的處境。',
      C:'把話講開，是很需要力氣的做法。這一章的官長也是這樣走的——他們先去哀求法老「為甚麼這樣待你的僕人」，把責任攤在法老面前，得到的回答卻是「你們是懶惰的」，磚照數要交、草還是不給。經文沒有寫他們講錯了，也沒有寫講開以後事情就好轉，只寫他們「就知道是遭遇禍患了」。話講開了，事情不一定會變好，這兩件事經文分得很清楚。今天可以問自己一句：這件事我最想講清楚的，是誰的責任，還是我自己那份委屈？',
      D:'不知道該跟誰說，也不知道要不要說，這一章剛好給了一個可以照著走的方向，不是一個道理。摩西被官長怪罪之後，經文接下來寫的不是他去跟官長解釋，也不是他自己忍下來，而是「摩西回到耶和華那裡」，直接問：「主啊，你為甚麼苦待這百姓呢？為甚麼打發我去呢？」經文照實記下這句質問，沒有接一句責備他。今天不用想清楚要對誰說、要怎麼說，只需要知道：可以先去跟神說這一句，方向對了就夠。'
    },
    reflectionTitle:'回去問神',
    reflection:'摩西、亞倫是奉耶和華的吩咐去見法老的，要求容百姓去曠野守節。法老不但拒絕，還認定這是百姓閒著才會想去祭祀，於是當天就吩咐不給草卻磚的數目照舊，百姓因此分散去撿碎稭當草，仍然完不成工作，以色列人的官長還因此挨打。官長出來遇見摩西、亞倫，把這一切怪在他們兩個人身上，說他們害百姓在法老和臣僕面前有了臭名。摩西沒有跟官長爭辯，經文接著寫的是「摩西回到耶和華那裡」，直接問：你為甚麼苦待這百姓呢？為甚麼打發我去呢？這話說得很直，經文照實記下來，沒有接一句責備他。\n\n你有沒有過那種明明是照著該做的方向去走，結果不但沒有變好，反而更糟，還被身邊的人怪罪的經驗？那種時候，你通常往哪裡去——是自己扛下來，是去跟人解釋，還是像摩西一樣，直接去跟神說這句「你為甚麼」？今天不用急著替這件事找答案，只需要知道：把這句問句說出口，經文沒有攔你。',
    baseItem:{emoji:'🌾', name:'撿來的碎稭', desc:'「於是百姓散在埃及遍地，撿碎稭當作草。」', slot:'hand'},
    bonusItem:{emoji:'⛺', name:'向我守節', desc:'「容我的百姓去，在曠野向我守節。」', slot:'bg'}
  },
  {
    chapter:'EXO6', sceneEmoji:'📜', readTime:5,
    guide:{
      intro:'摩西剛從法老那裡碰了一鼻子灰回來，回到耶和華面前抱怨過（上一章）。這一章耶和華沒有責備他，反而把整個拯救計劃更完整地說了一遍，一連七次說「我要」。摩西照樣把這話告訴百姓，百姓卻因為做苦工做得太累、太煩，一句也聽不進去。中間還插入一段摩西、亞倫的家族譜系，交代他們是誰家的兒子。',
      outline:[
        {nodes:'1節', text:'耶和華先對摩西說一句話：你必看見我向法老所行的事——他因我大能的手，不但容以色列人去，還要把他們趕出他的地。'},
        {nodes:'2-9節', text:'神曉諭摩西，重申「我是耶和華」，回顧他與亞伯拉罕、以撒、雅各所立的約，又說他聽見了以色列人的哀聲、記念這約。接著一連說了七次「我要」——要用伸出來的膀臂刑罰埃及人、救贖他們、以他們為百姓、作他們的神、領他們進應許之地。摩西照樣把這話告訴百姓，百姓卻因為苦工愁煩，不肯聽他的話。 ✦'},
        {nodes:'10-13節', text:'耶和華再吩咐摩西進去對法老說話，摩西卻回說，連百姓都不聽他的話了，法老這樣的人怎麼會聽他這個拙口笨舌的人呢？耶和華仍然吩咐摩西、亞倫往以色列人和法老那裡去。'},
        {nodes:'14-27節', text:'這裡插入一段摩西、亞倫的家族譜系，從呂便、西緬列到利未支派，交代暗蘭生了亞倫和摩西，亞倫又生了拿答、亞比戶、以利亞撒、以他瑪。這段家譜只做一件事——說清楚摩西、亞倫是誰家的人，最後兩次點名「這摩西、亞倫」作結。'},
        {nodes:'28-30節', text:'敘事回到耶和華對摩西說話的那一天，耶和華把交代的話再說一次，摩西也把「拙口笨舌」這句話又說了一次。'}
      ],
      focus:'今天的情境題聚焦在6-9節——神一口氣說了七個「我要」，把整個拯救的計劃講給摩西聽，摩西也照樣告訴了百姓，可是百姓因為苦工愁煩，一句也聽不進去。',
      hard:[
        '6:14-27的家譜名字很多，不容易記，其實不需要記——它只做一件事：交代摩西、亞倫是利未支派、是誰家的兒子，讓讀的人知道這兩個人不是憑空冒出來的。',
        '6:12、6:30兩次「拙口笨舌」都是摩西自己說的，經文沒有另外評論他講話到底行不行。'
      ]
    },
    verse:'「摩西將這話告訴以色列人，只是他們因苦工愁煩，不肯聽他的話。」',
    verseRef:'—— 出埃及記 6:9',
    scene:'上一章摩西才剛回到耶和華那裡，質問他為什麼苦待百姓，結果不但沒有改善，工還加重了。這一章耶和華沒有責備他，反而把拯救的計劃重新講一遍，親口說了七次「我要」。摩西照樣去告訴百姓，可是百姓正被苦工壓得喘不過氣，好話一句也聽不進去。',
    q:'你有沒有講過一句自己覺得是好消息、是盼望的話，對方卻因為太累、太苦，一句也聽不進去？',
    choices:[
      {k:'A', text:'有，而且後來我還是照樣去做了——不管對方那時候聽不聽得進去'},
      {k:'B', text:'有，對方沒反應的那一刻，我心裡挺受傷的，懷疑是不是自己講錯了什麼'},
      {k:'C', text:'有，不過我後來想通了——不是我講得不好，是對方那時候真的太累，什麼都聽不進去'},
      {k:'D', text:'老實說，被那樣不理過一次之後，我現在比較不太敢主動開口了'}
    ],
    responses:{
      A:'摩西也是這樣。百姓因苦工愁煩不肯聽，他沒有因此就不去見法老——耶和華再吩咐一次，他就再去一次，連自己都覺得「拙口笨舌」，還是照樣去了。經文沒有寫他等百姓先聽懂了才肯行動，也沒有寫他心裡舒坦了才去。這禮拜，把那句你當時說了、對方卻沒聽進去的話，找一個機會，對同一個人再說一次——不是為了說服他，是讓他知道你還在。',
      B:'沒關係，你可以受傷。經文記下百姓「因苦工愁煩，不肯聽他的話」，沒有寫他們不對，也沒有寫摩西講得不夠好——有時候一句話沒被聽進去，單純是因為對方那時候太累了，跟你講得好不好沒有關係。今天不用急著想通，只對自己說一句：我剛才那句話是認真的，對方沒接住，不代表它不重要。',
      C:'你想通的方向，經文其實也是這樣寫的——不是摩西的話有問題，是百姓「因苦工愁煩」，身心都被壓垮了，才聽不進任何話，包括最好的消息。看懂這件事不代表下次講話就會輕鬆，但至少你知道，那次沒被聽進去，原因不在你身上。找一個曾經對你說過類似的話、你當時沒聽進去的人，今天回他一句：那句話我現在聽懂了。',
      D:'不敢再開口，不是因為你懦弱，是因為上一次真的受傷了。摩西也一樣自稱「拙口笨舌」，他不是逞強說自己很會講，是老實承認自己怕、覺得自己不行，可是耶和華沒有因此換人，還是照樣吩咐他去。今天不用勉強自己馬上再開口，只記下一件事就好：那次不敢開口的感覺，是真的，不用假裝它很快就會過去。'
    },
    reflectionTitle:'聽不進去',
    reflection:'這一章，耶和華把整個拯救計劃重新對摩西說了一遍——連用七次「我要」，要用伸出來的膀臂刑罰埃及人、救贖他們、以他們為百姓、作他們的神、領他們進那應許之地。這是一段極重的應許，可是摩西把這話告訴百姓的時候，經文只用一句話交代結果：「他們因苦工愁煩，不肯聽他的話。」不是他們不相信，是他們當時的處境重到聽不進任何話，包括最好的消息。中間插入一段摩西、亞倫的家族譜系，只做一件事——說明這兩個要去見法老的人，是誰家的兒子。\n\n你有沒有講過一句自己覺得很重要、很有盼望的話，結果對方那時候剛好被別的事壓得喘不過氣，一句也聽不進去？那不一定是你講得不好，也不一定是那句話不重要。今天可以想一想：那句話，現在有沒有機會再找個時間說一次？',
    baseItem:{emoji:'💪', name:'伸出來的膀臂', desc:'「我要用伸出來的膀臂重重地刑罰埃及人，救贖你們脫離他們的重擔，不做他們的苦工。」', slot:'hand'},
    bonusItem:{emoji:'🤝', name:'以你們為我的百姓', desc:'「我要以你們為我的百姓，我也要作你們的神。」', slot:'body'}
  },
  {
    chapter:'EXO7', sceneEmoji:'🏞️', readTime:4,
    guide:{
      intro:'耶和華再一次差摩西、亞倫去見埃及王法老，要他放以色列人走，並且先把話說在前頭：法老必不聽。他們照著吩咐進宮，亞倫把杖丟在法老面前，杖變作蛇，埃及行法術的也照樣做了一次；法老心裡剛硬，不肯聽從。接著是第一災——亞倫舉杖擊打河水，河水都變作血，魚死了、河腥臭了，埃及人只好在河的兩邊挖地找水喝，法老轉身進宮，不把這事放在心上。',
      outline:[
        {nodes:'1-7節', text:'耶和華交代摩西：亞倫是替他向法老說話的，凡吩咐的都要說。神先把後面的事說在前頭——「但法老必不聽你們」，並說要使法老的心剛硬，也要在埃及地多行神蹟奇事。摩西、亞倫就照樣行了；那時摩西八十歲，亞倫八十三歲。'},
        {nodes:'8-13節', text:'他們進去見法老，亞倫把杖丟在法老和臣僕面前，杖變作蛇。法老召了博士和術士來，他們也用邪術照樣而行，各人的杖也變作蛇，但亞倫的杖吞了他們的杖。法老心裡剛硬，不肯聽從摩西、亞倫。 ✦'},
        {nodes:'14-18節', text:'耶和華說法老心裡固執，不肯容百姓去，吩咐摩西明日早晨到河邊迎接他，手裡拿著那變過蛇的杖，向他宣告：要用手裡的杖擊打河中的水，水就變作血，河裡的魚必死，河也要腥臭。'},
        {nodes:'19-21節', text:'亞倫照吩咐在法老和臣僕眼前舉杖擊打河裡的水，河裡的水都變作血了；魚死了，河腥臭了，埃及人不能喝這河裡的水，埃及遍地都有了血。'},
        {nodes:'22-25節', text:'埃及行法術的也用邪術照樣而行。法老心裡剛硬，不肯聽摩西、亞倫，轉身進宮，也不把這事放在心上。埃及人都在河的兩邊挖地，要得水喝。耶和華擊打河以後滿了七天。'}
      ],
      focus:'今天聚焦在8-13節——摩西、亞倫照吩咐把該說的說了、該做的做了，法老看過以後，心裡剛硬，不肯聽從他們。',
      hard:[
        '7:3 說「我要使法老的心剛硬」，7:13、7:22 又寫「法老心裡剛硬」。兩種說法這一章都記下來了，經文沒有交代兩者的先後或關係，這幾節歷來有不同的理解，這裡不展開任何一說。',
        '7:1「我使你在法老面前代替神」讀起來突兀，緊接著的下一句是「你的哥哥亞倫是替你說話的」，兩句是一組，說的是這場對話裡誰開口、話是從哪裡來的。',
        '7:11 出現的「博士和術士」「行法術的」，經文只寫他們也用邪術照樣而行，沒有解釋他們是怎麼做到的，只記下一件事：亞倫的杖吞了他們的杖。'
      ]
    },
    verse:'「法老心裡剛硬，不肯聽從摩西、亞倫，正如耶和華所說的。」',
    verseRef:'—— 出埃及記 7:13',
    scene:'摩西和亞倫奉差去見埃及王法老，要他放以色列人走。這一章他們進了宮，話照著耶和華吩咐的說了，杖也丟在法老和臣僕面前，變作蛇；法老召了博士和術士來，他們用邪術照樣做了一次。經文接著記下的是：法老心裡剛硬，不肯聽從摩西、亞倫。後面河水變血那一段結束的時候，寫的還是同一句話。',
    q:'摩西、亞倫把該說的話說完了，該做的也做了，法老看過以後，心裡剛硬，不肯聽。話講完了、對方一點反應也沒有，接下來那段什麼都沒發生的空白，你通常是怎麼過的？',
    choices:[
      {k:'A', text:'有，對方沒反應的時候，我會一直回想是不是自己講得不好'},
      {k:'B', text:'有過，後來我想開了，對方要不要聽本來就不是我能決定的'},
      {k:'C', text:'我最近沒有什麼非講不可的話，這章對我沒有特別的感覺'},
      {k:'D', text:'老實說我現在寧可不講，講了沒回應太難受，我做不到再開一次口'}
    ],
    responses:{
      A:'講完之後回頭檢查自己那句話，幾乎是本能。這一章把摩西、亞倫做的事一項一項記下來：耶和華怎樣吩咐他們，他們就照樣行了；杖丟在法老和臣僕面前，是照吩咐行的；隔天早晨到河邊，也去了。經文沒有一句寫他們哪裡說錯、哪裡做少了，下一句寫的是法老心裡剛硬。該做的都做完了，結果還是那樣。今天不急著檢討自己。如果那件事還壓在心上，找一個當時不在場的人，把你講了什麼、對方怎麼回應，原原本本說一遍給他聽。',
      B:'你已經替自己找到一個站得住的位置：對方要不要聽，不在你手上。這一章也是這樣分開記的——摩西、亞倫負責把話說完，法老的反應是另一件事。不過「分得清楚」跟「心裡不介意」是兩回事；摩西後來還是一次次走回法老面前，也一次次把同樣的話再講一遍。今天問自己一個問題就好：這件事我理智上已經放下了，那心裡呢？如果還有一點沒放下，它是卡在對方身上，還是卡在「那我講這些到底有沒有用」？',
      C:'沒有特別的感覺就是沒有，不用為了今天硬找一件事來對號入座。這一章的收尾其實也很安靜：事情做完了，最後一句只寫「耶和華擊打河以後滿了七天」——七天就這樣過去，經文沒有記這七天裡發生了什麼，也沒有催任何人。有些日子本來就是這樣過的。今天只對自己說一句：我現在沒有什麼非講不可的話，這樣也可以。',
      D:'講了沒有回應，比沒講還累，會想乾脆不要再開口——這是很誠實的反應。這一章沒有要你再開一次口。它記下的是另一件事：摩西、亞倫出發以前，耶和華就先說了「但法老必不聽你們」；他們不是帶著一定會被聽進去的把握去的，去了以後也真的沒有被聽進去。你現在不想再講，先不用逼自己。今天只記下一句話就好：上一次我開口之後，最難受的是哪一刻。'
    },
    reflectionTitle:'講完之後',
    reflection:'摩西八十歲、亞倫八十三歲的時候，站到法老面前說話。耶和華交代的話他們說了，吩咐的事他們做了——「耶和華怎樣吩咐他們，他們就照樣行了」。然後經文寫下這一章一直重複的那句：法老心裡剛硬，不肯聽從摩西、亞倫。同樣的話，13節寫了一次，22節又寫了一次。值得留意的是，出發以前神就先說過「但法老必不聽你們」，他們不是抱著會被聽進去的把握才去的。這一章的最後一句，只記了一件事：耶和華擊打河以後滿了七天。\n\n你有沒有一句話，是講出去以後就沒有下文的？可能是對家人說的，可能是在某個群組裡打了很久才送出去的一段訊息，對方看了，然後什麼也沒有。講的那一刻，你心裡在期待什麼？後來那個期待落空，你是怎麼把自己收拾好、繼續過日子的？不用現在就想出答案，先把當時的感覺說得具體一點就好。',
    baseItem:{emoji:'🐍', name:'那變過蛇的杖', desc:'「明日早晨，他出來往水邊去，你要往河邊迎接他，手裡要拿著那變過蛇的杖，」', slot:'hand'},
    bonusItem:{emoji:'⏳', name:'滿了七天', desc:'「耶和華擊打河以後滿了七天。」', slot:'bg'}
  },
  {
    chapter:'EXO8', sceneEmoji:'🐸', readTime:5,
    guide:{
      intro:'這一章一連三場災臨到埃及：青蛙、虱子、蒼蠅。前兩場法老都撐到底，災禍一鬆緩就硬著心；到了蒼蠅這一場，耶和華在災禍臨到以前，先說了一句話——他要把百姓所住的歌珊地分別出來，那裡不會有蒼蠅。法老兩次在災情最重的時候把摩西、亞倫叫來求代禱，答應放百姓走，事後又反悔。',
      outline:[
        {nodes:'1-15節', text:'耶和華吩咐摩西去見法老，若不放百姓走，要使青蛙糟蹋埃及全地；亞倫伸杖，青蛙就上來遮滿埃及地，行法術的也用邪術照樣使青蛙上來。法老召摩西、亞倫來，求他們向耶和華祈求除滅青蛙，應許容百姓去祭祀；青蛙都死了，遍地卻因此腥臭。但法老見災禍鬆緩，就硬著心，不肯聽他們。'},
        {nodes:'16-19節', text:'耶和華吩咐亞倫伸杖擊打地上的塵土，塵土就在埃及遍地變作虱子。行法術的想照樣用邪術生出虱子，卻做不到；他們對法老說：「這是神的手段。」法老心裡剛硬，仍不肯聽摩西、亞倫。'},
        {nodes:'20-23節', text:'耶和華吩咐摩西清早站在法老面前，再次警告：若不容百姓去，成群的蒼蠅要到埃及人和法老身上、房屋。但耶和華說，他要分別百姓所住的歌珊地，使那裡沒有蒼蠅，好叫法老知道耶和華是天下的神；他要將自己的百姓和法老的百姓分別出來。 ✦'},
        {nodes:'24-32節', text:'蒼蠅成群，進入法老的宮殿和臣僕的房屋，埃及遍地因此敗壞。法老召摩西、亞倫來，讓步說可以在曠野祭祀，只是不要走遠，又求他們為他祈禱；摩西求耶和華使蒼蠅離開，法老卻又硬著心，不容百姓去。'}
      ],
      focus:'今天聚焦在22-23節——耶和華在蒼蠅臨到以前，先說「我必分別我百姓所住的歌珊地」「我要將我的百姓和你的百姓分別出來」。同一場災裡，有一塊地方先被說定不會被碰到。',
      hard:[
        '8:8、15、28、32：法老兩次在災禍最凶的時候把摩西、亞倫叫來求代禱，答應放百姓走；災禍一鬆緩，他又反悔、硬著心。這一章忠實記下這個反覆的模式，這裡不多做延伸解讀。'
      ]
    },
    verse:'「我要將我的百姓和你的百姓分別出來。明天必有這神蹟。」',
    verseRef:'—— 出埃及記 8:23',
    scene:'這是十災中的第二到第四災：青蛙、虱子、蒼蠅接連臨到埃及全地。法老兩次在災情最重的時候把摩西、亞倫叫來，求他們向耶和華祈求，答應放百姓去祭祀；等災禍一減輕，又反悔不肯放人。到了蒼蠅這一場，耶和華先告訴摩西一件事——他要把百姓所住的歌珊地分別出來，那一帶不會有蒼蠅。',
    q:'耶和華在蒼蠅成群以前，先說了一句「我要將我的百姓和你的百姓分別出來」——同一場災裡，有一塊地方先被說定會留下來。你正在經歷的難處裡，有沒有哪一塊地方、哪一件事，好像也被留了下來，沒有一起壞掉？',
    choices:[
      {k:'A', text:'我本來就會留意生活裡有沒有留著什麼沒被碰到的角落，這對我不難'},
      {k:'B', text:'說不出哪裡有留著，我現在滿眼看到的都是壞掉的部分'},
      {k:'C', text:'我會想試著去找找看，這場難處裡有沒有什麼還完好的'},
      {k:'D', text:'老實說我不知道，也沒力氣去找'}
    ],
    responses:{
      A:'留意得到，這也是一種能力，不用因為它「不難」就覺得不算什麼。這一章耶和華沒有解釋歌珊地為什麼被分別出來，只是在災禍臨到之前先開口說了這句話——「我要將我的百姓和你的百姓分別出來」，經文沒有多加說明理由，只記下他說了、也做了。你能看見那個角落，是一件值得留著的事。今天不用做什麼，只記下一句話就好：那個沒被碰到的角落，我看見了。',
      B:'看不出來，不代表沒有，也不代表你不夠用心找。這一章法老兩次求耶和華除掉災禍，答應放百姓走，災禍一輕，又反悔——經文沒有說耶和華因此就收回這句話，也沒有說歌珊地的百姓自己是怎麼發現被分別出來的，他們大概也是後來才知道。眼前全是壞的，是真的在壞，不用逼自己現在就找出一塊完好的。今天可以找一個人，說一句：我現在什麼都看不到，只看到壞的。',
      C:'想去找，這個動作本身就不小。歌珊地的百姓大概不是一夜之間發現自己被分別出來的，經文只記下耶和華先開口說了這句話，沒有描述他們是怎麼發現、什麼時候發現的——找，本來就需要一點時間，不是一時找不到就代表沒有。今天可以做一件具體的小事：找一件這禮拜還算完好的事，寫下來，不用是大事。',
      D:'不知道，也沒力氣去找，這不是意志力不夠。這一章的蒼蠅是「成群」地來，經文用的詞很重——埃及遍地就因此敗壞；在那樣的處境裡，本來就不容易分心去找一塊完好的地方。你不用現在就找到答案。今天不用去找，只需要跟神說一句最短的話：我現在真的沒力氣。'
    },
    reflectionTitle:'分別出來',
    reflection:'這一章連著三場災：青蛙、虱子、蒼蠅。前兩場法老都撐到底，心硬著不肯放人；到了蒼蠅這一場，耶和華在災禍臨到以前，先對摩西說了一句話——「我必分別我百姓所住的歌珊地，使那裡沒有成群的蒼蠅」「我要將我的百姓和你的百姓分別出來」。經文沒有解釋為什麼是歌珊地被分別出來，也沒有說百姓自己是怎麼發現的，只記下耶和華先開口說了這句話，然後照著做了。\n\n你現在經歷的難處，如果也像這一章的蒼蠅一樣，成群地來、遍地都因此壞掉，先別急著問「為什麼我沒有被分別出來」——這一章沒有給那個答案。可以先問一個小一點的問題：這段日子裡，有沒有哪一塊地方，好像也還留著，沒有一起壞掉？不急著現在就找到，先把這個問題放在心裡。',
    baseItem:{emoji:'🏘️', name:'被分別的歌珊地', desc:'「當那日，我必分別我百姓所住的歌珊地，使那裡沒有成群的蒼蠅，好叫你知道我是天下的耶和華。」', slot:'bg'},
    bonusItem:{emoji:'👆', name:'神的手段', desc:'「這是神的手段。」', slot:'hand'}
  },
  {
    chapter:'EXO9', sceneEmoji:'🌨️', readTime:5,
    guide:{
      intro:'這一章連著三場災：牲畜瘟疫、身上長瘡的瘡災，還有冰雹。冰雹降下之前，神特別透過摩西先把話說清楚——明天這個時候會下冰雹，還提醒把人和牲畜收進屋裡，等於先給了一個機會。法老的臣僕聽到同一句話，卻分成兩種反應；冰雹真的來了以後，法老一度承認自己犯了罪，可是雨一停又硬著心。',
      outline:[
        {nodes:'1-7節', text:'耶和華吩咐摩西去見法老，警告牲畜將有瘟疫，但以色列的牲畜會分別出來、一樣不死。第二天瘟疫真的臨到，埃及的牲畜幾乎都死了，以色列人的一個都沒死；法老打發人去查看，確認之後心裡卻仍然固執，不肯放百姓走。'},
        {nodes:'8-12節', text:'耶和華叫摩西、亞倫取爐灰向天揚起，灰在埃及全地變成塵土，落在人和牲畜身上成了起泡的瘡，連行法術的人自己也長瘡，站立不住。這一段特別提到，是耶和華使法老的心剛硬，不聽摩西、亞倫。'},
        {nodes:'13-21節', text:'冰雹之前，神特別把話講清楚：明天這個時候會有重大的冰雹，還在田裡的人和牲畜都會被打死，所以要把牲畜和田間所有的催進來。法老的臣僕聽到這句話，反應分成兩種——懼怕耶和華這話的，把奴僕和牲畜都收進家裡；不把這話放在心上的，就留在田裡。 ✦'},
        {nodes:'22-26節', text:'摩西向天伸杖，冰雹夾雜著火降下，是埃及開國以來沒有過的猛烈，打壞了田間的人、牲畜、菜蔬和樹木；唯獨以色列人所住的歌珊地沒有冰雹。'},
        {nodes:'27-35節', text:'法老打發人召摩西、亞倫來，說「我犯了罪了，耶和華是公義的」，求他們禱告使雷雹止住，答應放百姓走。摩西出城舉手禱告，雷雹真的止住了，可是雨一停，法老和臣僕又硬著心，不肯讓百姓去，正如耶和華早先所說的。'}
      ],
      focus:'今天聚焦在20-21節——法老的臣僕聽到同一句警告，一種人懼怕這話、把牲畜收進家裡，一種人沒有把這話放在心上、留在田裡。',
      hard:[
        '9:12「耶和華使法老的心剛硬」，跟第七章一樣——經文有時寫神使法老心剛硬，有時寫法老自己心裡剛硬（9:34-35），兩種寫法都照實記著，這裡不裁定先後因果，也不展開解釋。',
        '9:27「我犯了罪了」是法老自己嘴上承認的話，可是雨一停他和臣僕就又硬著心（9:34）。經文照實記下這個前後不一致，不需要幫他找理由。',
        '9:31-32 括號裡提到麻和大麥被打壞，小麥和粗麥卻沒事，只是說明當時麥子還沒長成、不是這場冰雹沒有殺傷力，不必深究其中的農業細節。'
      ]
    },
    verse:'「法老的臣僕中，懼怕耶和華這話的，便叫他的奴僕和牲畜跑進家來。」',
    verseRef:'—— 出埃及記 9:20',
    scene:'這是第七場災，冰雹之前，神特別透過摩西把話講清楚：明天約這個時候會下重大的冰雹，凡是還留在田裡的人和牲畜都會被打死。這是一句提前給的警告，不是災難本身，時間也留得很清楚——法老的臣僕還有一整天可以決定要不要當一回事。',
    q:'法老的臣僕聽到的是同一句警告，卻分成兩種人：一種把奴僕和牲畜收進家裡，一種留在田裡沒有動。你有沒有經歷過類似的時刻——一句提醒或警告明明白白擺在眼前，當下要決定信不信、要不要放在心上？',
    choices:[
      {k:'A', text:'有，那種提醒我聽到通常會當真，該收的就先收好'},
      {k:'B', text:'有一次我沒放在心上，後來真的出事，現在想起來還是會懊悔'},
      {k:'C', text:'我會先觀察情況再決定，不會一聽到警告就照單全收'},
      {k:'D', text:'老實說我常常聽過就過去了，不是不信，是沒真的放在心上過'}
    ],
    responses:{
      A:'你會把警告當真、把該收的先收好，這不是件小事——這一章裡不是每個人都這樣做。經文只寫「懼怕耶和華這話的」跟「不把這話放在心上的」是兩種人，沒有解釋原本的差別是什麼，也沒有說前者比較聰明，就是照實記下兩種選擇。今天可以做一個很小的動作：把你最近聽到、還沒行動的一句提醒，找一個人講出來，不用等到自己想清楚才開口。',
      B:'沒放在心上、後來真的出事，那份懊悔是真的，不用急著把它壓下去。這一章裡冰雹是提前警告過的，不是毫無徵兆的災，但經文也沒有因此去指責那些留在田裡的人是活該，它只是照實記下結果。你的懊悔不代表你當時是故意大意，很多時候是真的沒放在心上。今天不用做什麼大動作，只問自己一句：那件事現在，還來得及補救嗎？',
      C:'先觀察再決定，不是不信，是你習慣的方式。這一章裡神給的警告本身很具體——時間、後果、該怎麼因應都講清楚了，不是含糊的一句話；聽的人要不要當真，靠的是自己的判斷。今天可以練習一件事：挑一句你最近聽到、還在觀察的提醒，到了哪一天，你會停止觀察、做出決定？',
      D:'常常聽過就過去，不代表你不信，可能只是還沒有一件事真的推你一把去記住它。這一章裡，把牲畜留在田裡的人，經文也沒有寫他們後來怎麼樣，故事的焦點在願意當真的那群人身上。你不用為忘記自責，今天只做一件很小的事——找一句你最近聽過、卻沒放心上的話，寫下來，不用馬上決定要不要做，先讓它留在看得到的地方。'
    },
    reflectionTitle:'放在心上',
    reflection:'摩西告訴法老，明天約這個時候會有重大的冰雹，還提醒他把人和牲畜收進屋裡——這句話是在災難發生之前先講清楚的。法老的臣僕聽到同一句話，卻分成兩種反應：懼怕耶和華這話的，把奴僕和牲畜都收進家裡；沒有把這話放在心上的，仍舊留在田裡。經文沒有解釋這兩種人原本有什麼不同，只是照實記下——同一句提醒，兩種選擇。\n\n你生命裡有沒有一句類似的提醒？可能是別人早就跟你說過、你當時沒放在心上的一句話，也可能是你心裡自己知道、卻選擇不去想的一件事。這句話現在還來得及回應嗎？如果還來得及，今天可以先做哪一件很小的事？',
    baseItem:{emoji:'🙏', name:'舉手禱告', desc:'「我一出城，就要向耶和華舉手禱告；」', slot:'hand'},
    bonusItem:{emoji:'🌤️', name:'雷雹止住', desc:'「摩西離了法老出城，向耶和華舉手禱告；雷和雹就止住，雨也不再澆在地上了。」', slot:'bg'}
  },
  {
    chapter:'EXO10', sceneEmoji:'🦗', readTime:5,
    guide:{
      intro:'摩西再次去見法老，警告蝗災將臨——這一次連法老的臣僕都撐不住，勸法老放百姓走。法老卻只肯放壯年男子去，不放婦人孩子和牲畜，摩西亞倫被攆了出去。蝗蟲把埃及地上剩下的一切吃得精光之後，緊接著降下第九場災：黑暗。埃及遍地烏黑了三天，人與人彼此看不見，只有以色列人家裡仍有亮光。',
      outline:[
        {nodes:'1-11節', text:'神吩咐摩西再去見法老，宣告蝗災將臨。這一次法老的臣僕先撐不住，對法老說「這人為我們的網羅要到幾時呢？容這些人去事奉耶和華－他們的神吧！埃及已經敗壞了，你還不知道嗎？」法老把摩西亞倫召回來，卻只肯放「壯年人」去事奉耶和華，不放婦人孩子和牲畜，於是把他們從面前攆出去。'},
        {nodes:'12-20節', text:'摩西向埃及地伸杖，東風把蝗蟲颳來，遮滿地面，把冰雹所剩的菜蔬樹木吃得一點青的都不留。法老急忙召摩西亞倫來，說「我得罪耶和華－你們的神，又得罪了你們」，求他們代求；西風把蝗蟲颳進紅海，一個也沒留下，但耶和華使法老的心剛硬，仍不肯放百姓去。'},
        {nodes:'21-23節', text:'神吩咐摩西向天伸杖，使埃及地黑暗——這黑暗似乎摸得著。埃及遍地烏黑了三天，三天之久人不能相見，誰也不敢起來離開本處；惟有以色列人家中都有亮光。 ✦'},
        {nodes:'24-29節', text:'法老讓步，願意放百姓和婦人孩子同去，只求把羊群牛群留下；摩西堅持連一蹄都不留。法老翻臉，警告摩西不要再見他的面，見面那日就必死；摩西回一句：「你說得好！我必不再見你的面了。」'}
      ],
      focus:'今天聚焦在21-23節——埃及遍地烏黑了三天，人與人彼此看不見，惟有以色列人家中都有亮光。',
      hard:[
        '10:1「我使他和他臣僕的心剛硬」與10:16-17法老自己說「我得罪耶和華，又得罪了你們」，這幾節歷來有不同的理解，經文沒有進一步解釋兩者的關係。',
        '10:21「這黑暗似乎摸得著」是形容黑暗濃到像用手能摸到的程度，不是說黑暗變成了一個實體的東西。'
      ]
    },
    verse:'「惟有以色列人家中都有亮光。」',
    verseRef:'—— 出埃及記 10:23',
    scene:'這是連續第八場、第九場的災。蝗蟲把冰雹剩下的都吃光了，埃及遍地已經沒有一點綠色；緊接著三天黑暗降下，濃到人與人彼此看不見，誰也不敢起來離開自己待的地方。經文只用一句話帶過以色列人那邊的狀況：他們家裡都有亮光，沒有多寫那道光是什麼樣子、有多亮。',
    q:'埃及三天不能相見，只有以色列人家裡有亮光——經文沒有說那道光長什麼樣子，只說它在那裡。你自己的生活裡，有沒有某個角落，是四周都暗下來的時候，仍然留著一點亮光的？',
    choices:[
      {k:'A', text:'有，我看得出那道光是什麼——是某個人、某件事，一直都在，撐著我'},
      {k:'B', text:'有，但那道光很微弱，弱到我常懷疑它算不算數'},
      {k:'C', text:'比起去感受那道光，我更習慣先想它為什麼在那裡、是怎麼來的'},
      {k:'D', text:'老實說我現在看不出哪裡有光，四周就是暗的，我說不出來'}
    ],
    responses:{
      A:'經文沒有描述以色列人那道光是什麼樣子、有多亮，只用一句話帶過——他們家裡都有亮光，別的什麼都沒多寫。你已經看得出那道光是誰、是什麼，這其實不是理所當然的事，很多人是走到很暗的時候，都還說不出自己有什麼在撐著。今天不用做別的，只要在心裡對自己說一句話，把那道光的名字說出來：那是誰，或那件事是什麼。',
      B:'光很微弱、常常懷疑算不算數，這種懷疑本身不代表光不存在。經文寫以色列人的亮光時，沒有形容它多亮、多穩，只說他們家裡「都有亮光」，判斷有沒有光的標準，不是看它耀不耀眼。你不用先確定那道光夠不夠亮，才承認它存在。今天可以做一件小事：找一個信得過的人，跟他說一句——我覺得好像有一點光，但我不太確定。',
      C:'先想它為什麼在那裡、怎麼來的，不是在逃避感受，這就是你面對事情的方式。經文對這件事也沒有解釋機制，只說神吩咐摩西向天伸杖，黑暗就臨到，亮光也沒說明原因，單單記下「惟有以色列人家中都有亮光」。你可以繼續想下去，但不用等到想通了，才承認那道光存在。今天可以做的是，把你觀察到的那個「為什麼」寫下一句就好，不用寫結論。',
      D:'看不出哪裡有光、說不出來，這不是你不夠用心找。經文寫埃及那三天「人不能相見，誰也不敢起來離開本處」，連自己家裡什麼樣子都看不清楚，更別說看見誰家有光。你現在什麼都看不見，是合理的，不是你的問題。今天不用逼自己找出一道光，只要在心裡記住一句就好：我現在真的看不見，這是事實，不是我的失敗。'
    },
    reflectionTitle:'暗處微光',
    reflection:'蝗災之後緊接著是黑暗——埃及遍地烏黑了三天，人與人彼此看不見，誰也不敢起來離開本處；經文只用一句話帶過以色列人那邊的狀況：他們家裡都有亮光，沒有多寫那道光有多亮、是什麼樣子。而這場災開始之前，神先對摩西說了一句話：這一切要「傳於你兒子和你孫子的耳中，好叫你們知道我是耶和華」——這件事不是要摩西自己知道就好，是要一路傳下去的。\n\n你的生活裡，有沒有一段是四周都暗下來、但某個角落還留著一點亮光的？那道光不用很亮，也不用你先解釋得出它為什麼在那裡——經文裡的以色列人也沒有解釋，只是那道光真的在。如果有一天你也要把這段經歷「傳於子孫的耳中」，你會怎麼形容那道光？',
    baseItem:{emoji:'📣', name:'傳於子孫耳中的事', desc:'「並要叫你將我向埃及人所做的事，和在他們中間所行的神蹟，傳於你兒子和你孫子的耳中，好叫你們知道我是耶和華。」', slot:'hand'},
    bonusItem:{emoji:'🌑', name:'烏黑三天', desc:'「摩西向天伸杖，埃及遍地就烏黑了三天。」', slot:'bg'}
  },
  {
    chapter:'EXO11', sceneEmoji:'🚪', readTime:3,
    guide:{
      intro:'這一章只有十節，是摩西最後一次站在法老面前說話。他把耶和華交代的話原原本本講完——約到半夜，神要出去巡行埃及遍地，從坐寶座的法老直到磨子後的婢女，所有的長子以及一切頭生的牲畜都必死，埃及遍地必有大哀號。講完之後，他沒有等法老回答，轉身就走了。',
      outline:[
        {nodes:'1-3節', text:'耶和華先告訴摩西，還有一樣災殃要臨到法老和埃及，之後法老必容他們離開，而且會催逼他們出去。神又吩咐百姓向鄰舍要金器銀器；百姓在埃及人眼前蒙恩，摩西在埃及地、在法老臣僕和百姓的眼中看為極大。'},
        {nodes:'4-6節', text:'摩西當著法老把耶和華的話說出來：約到半夜，神要出去巡行埃及遍地，從坐寶座的法老直到磨子後的婢女，所有的長子以及一切頭生的牲畜都必死；埃及遍地必有大哀號，從前沒有這樣的，後來也必沒有。'},
        {nodes:'7節', text:'至於以色列，無論是人是牲畜，連狗也不敢向他們搖舌——這是要叫人知道，耶和華把埃及人和以色列人分別出來。'},
        {nodes:'8節', text:'摩西說，法老這一切臣僕都要俯伏來見他，說「求你和跟從你的百姓都出去」，然後他才會出去。話說到這裡就停了，經文接著記下一句：於是，摩西氣忿忿地離開法老，出去了。 ✦'},
        {nodes:'9-10節', text:'耶和華對摩西說，法老必不聽他們，好使他的奇事在埃及地多起來。摩西、亞倫在法老面前行了這一切奇事；耶和華使法老的心剛硬，不容以色列人出離他的地。'}
      ],
      focus:'今天聚焦在第8節最後那一句——摩西把該說的都說完了，沒有等回答，氣忿忿地離開法老出去了。',
      hard:[
        '11:5「磨子後的婢女」指的是推磨的女僕，在埃及是最底層的人。這句話從「坐寶座的法老」一路講到她，是在說這件事沒有一家例外。',
        '11:10 說「耶和華使法老的心剛硬」，前面幾章也寫過法老自己心裡剛硬。兩種說法經文都留下來，沒有交代先後，也沒有解釋原因，這幾節歷來有不同的理解；讀的時候照它寫的讀就好。'
      ]
    },
    verse:'「於是，摩西氣忿忿地離開法老，出去了。」',
    verseRef:'—— 出埃及記 11:8',
    scene:'摩西和亞倫已經來回見過法老很多次，每一次講完，法老不是不聽，就是鬆口了又反悔。這一章是摩西最後一次站在他面前——他把耶和華交代的話一句不漏地說完，包括那段最沉重的預告，最後告訴法老：你這一切臣僕都要俯伏來見我。話說到這裡就停了。他沒有等回答，轉身就走出去。',
    q:'你有沒有過這種時候——該說的都說完了，對方一點反應也沒有，你只能帶著一股氣轉身離開？那口氣後來怎麼了？',
    choices:[
      {k:'A', text:'這種事我遇多了，該講的講完就走，我還算放得下'},
      {k:'B', text:'有，那口氣我到現在還嚥不下去，想起來就悶'},
      {k:'C', text:'我比較會回頭想是不是自己哪裡沒講清楚，氣倒是還好'},
      {k:'D', text:'老實說我做不到轉身就走，我通常把氣吞回去，繼續耗在那裡'}
    ],
    responses:{
      A:'放得下是真的能力，不用把它說成冷漠。這一章有意思的地方在於，經文並沒有評價摩西那股氣——它只寫了「摩西氣忿忿地離開法老，出去了」，沒說他做錯，也沒說他做得好，就只是記下來。走得開的人，有時候是因為心裡早就算清楚了，有時候是因為那口氣被放到別的地方去了。今天什麼都不用做，只記一句話給自己看：最近一次我轉身走開，是因為我真的不在意了，還是因為留下來太累。',
      B:'嚥不下去，就是還沒過去，不是你小氣。摩西那時候已經來回見了法老這麼多次，話講了一次又一次，最後一次他把話說完，連回答都沒等就走了——經文用的字是「氣忿忿地」，留在聖經裡，沒有人替他修飾成別的樣子。你那口氣如果現在還在，它不必先變成什麼比較體面的東西，才可以被承認。今天可以找一個安全的人，把那句一直沒說出口的話說完整：那件事我到現在還在生氣，因為我覺得我講的話沒有被當一回事。',
      C:'回頭想自己講得夠不夠清楚，這是一種認真，但也可能是一種太快把責任攬回自己身上的方式。這一章寫得很直接：摩西把話講完了，第9節接著說「法老必不聽你們」——經文把「沒有被聽進去」放在法老那一邊，沒有寫成摩西表達得不好。有些時候話沒有進去，真的不是講的人的問題。今天可以問自己一個問題：那件事我已經檢討過幾輪了，有沒有哪一輪其實是在替對方找理由？',
      D:'吞回去、繼續耗著，這件事本身就很花力氣，只是別人看不見。摩西這一次講完就走出去了，可是他不是一開始就走得掉的人——前面他推辭過，也回頭問過神為什麼。經文沒有寫他從此變得果斷，只寫了這一次他是氣忿忿地出去的。你現在走不掉，很可能不是因為你軟弱，是那個位置上還有你放不下的人或責任。今天不用勉強自己轉身，只先分清楚一件事：我留下來，是為了誰？'
    },
    reflectionTitle:'那口氣',
    reflection:'這是摩西最後一次站在法老面前說話。他把耶和華的話一句一句講完，那是一段非常沉重的話——約到半夜，從坐寶座的法老直到磨子後的婢女，埃及遍地必有大哀號，從前沒有這樣的，後來也必沒有。講完之後，他沒有等法老回答，經文只記了一句：「於是，摩西氣忿忿地離開法老，出去了。」聖經沒有替這股怒氣加註解，沒有說他不該生氣，也沒有稱讚他有義怒，就是照著寫下來。而下一節耶和華對他說的第一句話，也不是責備，是「法老必不聽你們」。\n\n你最近一次帶著氣離開，是什麼時候？那口氣後來去了哪裡——散掉了，被你壓下去了，還是換了一個地方冒出來？不用急著把它處理掉，也不用先判斷自己氣得對不對。今天只問一個小一點的問題：那件事裡，我最想要對方聽見的，其實是哪一句話？',
    baseItem:{emoji:'🪙', name:'金器銀器', desc:'「你要傳於百姓的耳中，叫他們男女各人向鄰舍要金器銀器。」', slot:'hand'},
    bonusItem:{emoji:'🐕', name:'連狗也不敢搖舌', desc:'「至於以色列中，無論是人是牲畜，連狗也不敢向他們搖舌，好叫你們知道耶和華是將埃及人和以色列人分別出來。」', slot:'bg'}
  },
  {
    chapter:'EXO12', sceneEmoji:'🌙', readTime:6,
    guide:{
      intro:'這一章是以色列人在埃及的最後一夜。神先交代了一整套做法：本月初十各家按人數取羊羔，十四日黃昏宰了，血塗在門框和門楣上，肉用火烤了，與無酵餅和苦菜同吃。到了半夜，埃及全地頭生的都被擊殺，法老連夜叫他們走；天還沒亮，這群人就扛著還沒發起來的麵，離開了住了四百三十年的地方。',
      outline:[
        {nodes:'1-13節', text:'神吩咐摩西、亞倫，要以這個月為正月，作一年之首。各家按著人數取一隻無殘疾、一歲的公羊羔，留到十四日黃昏宰了，血塗在門框和門楣上；肉用火烤了，與無酵餅和苦菜同吃，不可剩下一點留到早晨。吃的時候要腰間束帶、腳上穿鞋、手中拿杖，趕緊地吃。 ✦'},
        {nodes:'14-20節', text:'接著是除酵節的定例：七日吃無酵餅，頭一日要把酵從各家中除去，頭一日和第七日都當有聖會，除了預備各人所要吃的以外，無論何工都不可做。神說這要作世世代代永遠的定例，因為他正當這日把他們的軍隊從埃及地領出來。'},
        {nodes:'21-28節', text:'摩西把以色列的眾長老召來，照樣吩咐下去，另外加了兩句：拿一把牛膝草蘸盆裡的血，打在門楣上和左右的門框上；誰也不可出自己的房門，直到早晨。他也先交代了日後兒女問「行這禮是甚麼意思」的時候要怎麼回答。百姓低頭下拜，然後照著行了。'},
        {nodes:'29-36節', text:'到了半夜，耶和華把埃及地所有的長子，從坐寶座的法老，直到被擄囚在監裡之人的長子，以及一切頭生的牲畜，盡都殺了。埃及有大哀號，無一家不死一個人的。法老夜間召了摩西、亞倫來，叫他們帶著人和羊群牛群出去；埃及人也催促百姓快快離開，說「我們都要死了」。'},
        {nodes:'37-51節', text:'以色列人從蘭塞起行，往疏割去，除了婦人孩子，步行的男人約有六十萬，還有許多閒雜人和羊群牛群同行。他們把沒有發起來的生麵帶著走，路上烤成無酵餅，因為被催逼離開，不能耽延。經文記下他們在埃及住了四百三十年，也記下這一夜——「這夜是耶和華的夜」。末了還有一段逾越節的條例，然後說：正當那日，耶和華將以色列人從埃及地領出來。'}
      ],
      focus:'今天聚焦在11節——那頓飯是腰帶束著、鞋穿著、杖拿在手上吃的；還有42節，事情都過去以後，經文回頭給這一夜起了名字：「這夜是耶和華的夜」。',
      hard:[
        '12:2「你們要以本月為正月，為一年之首」是把年曆的起點改了。這句話說在他們還沒有走出埃及以前——日子從這一晚重新開始算。',
        '12:43-49 是逾越節可以由誰吃的條例，夾在故事中間讀起來會被打斷。它交代的是一件事：這個節不是只給生下來就是以色列人的人守的，寄居的外人受了割禮也可以一同守，「本地人和寄居在你們中間的外人同歸一例」。'
      ]
    },
    verse:'「你們吃羊羔當腰間束帶，腳上穿鞋，手中拿杖，趕緊地吃；這是耶和華的逾越節。」',
    verseRef:'—— 出埃及記 12:11',
    scene:'這是以色列人在埃及的最後一夜。他們在這地住了四百三十年，前面的災一場一場過去，法老一次次改口，這天晚上他們還在自己的房子裡。神吩咐的那頓飯很不尋常——不是坐下來慢慢吃，是腰帶束著、鞋穿著、杖拿在手上，趕緊地吃。門外的事都還沒有發生，他們只知道要隨時能走。',
    q:'那一夜他們是穿著鞋吃飯的，手裡還拿著杖。事情還沒發生，他們不知道那一夜會怎麼過去，只知道要隨時能動。你有沒有過那種時候——事情還沒有明朗，你卻得先把自己預備好、隨時能走？',
    choices:[
      {k:'A', text:'有，我一直是這樣過日子的，隨時準備好對我不算什麼'},
      {k:'B', text:'有過，可是那種一直繃著、不敢放鬆的日子真的很累'},
      {k:'C', text:'我習慣等事情清楚了再動，還不明朗的時候我不會先做什麼'},
      {k:'D', text:'老實說我現在連鞋都穿不上，什麼都預備不了'}
    ],
    responses:{
      A:'一直是這樣過的人，通常不是因為喜歡，是因為別無選擇的日子過久了。這一章寫他們束帶、穿鞋、拿杖地吃那頓飯，寫的全是動作，沒有寫他們心裡在想什麼，也沒有寫他們對那一夜有沒有把握——經文只記下他們照著行了。你已經有這個本事，這禮拜有沒有一個你知道正在等消息、心懸著的人，可以聽你說一句具體的話：這幾天我都在，要跑腿、要接送、要有人陪著坐，開口就好？',
      B:'一直繃著，是真的會把人耗乾。這一章沒有把那一夜寫得很壯烈——它寫的是「不能耽延」，是麵還沒發起來就得包進衣服扛在肩上，是被人催著離開。要到 42 節，事情都過去了，才有人回頭說「這夜是耶和華的夜」；那句話是後來才說得出來的，當晚沒有一個人這樣講。所以你現在說不出那種話，不代表你走錯了。今天只問自己一句：這段一直繃著的日子裡，有沒有哪一件事其實可以先放著，放了也不會塌？',
      C:'等事情清楚了再動，這不是拖延，是想把力氣用在對的地方。這一章其實也不是叫人閉著眼睛往外衝——初十取羊羔、十四日黃昏宰了、當夜吃完、天亮以前不出房門，時間、做法、範圍都交代得很細。他們不知道的是門外會怎樣，不是不知道自己今晚該做什麼。也許你缺的不是決心，是有人把「現在該做的那一件」講清楚。今天可以做一件小事：把你正在等的那件事寫下來，旁邊補一行——就算它到明天還是沒有答案，我今天做得到的是什麼？',
      D:'連鞋都穿不上的時候，「趕緊地吃」這句話聽起來會很遠。這一章裡沒有一個人是自己撐著預備好的——羊羔是按著父家取的，一家的人太少吃不了一隻，就和隔壁的鄰舍共取一隻；連那袋沒有發起來的麵，也是被催著走的時候包進衣服、扛在肩頭上的。經文從頭到尾沒有要求誰一個人扛完。今天什麼都不必預備，只認一件事，不用說給任何人聽：我現在沒有力氣，這不是我不夠好。'
    },
    reflectionTitle:'先穿鞋',
    reflection:'神吩咐的那頓飯，細節多得有點反常：初十取羊羔、十四日黃昏宰了、當夜用火烤、與無酵餅和苦菜同吃、不可剩下一點留到早晨。然後是吃的姿勢——腰間束帶，腳上穿鞋，手中拿杖，趕緊地吃。那是一頓在屋子裡吃、卻整個人擺出要上路的樣子的飯。他們吃的時候，外面什麼都還沒有發生，他們也不知道那一夜會怎麼過去。要到這一切都過去以後，經文才回頭說了一句：「這夜是耶和華的夜。」那句話是事後才說得出來的，不是當晚就有的把握。\n\n你現在有沒有一件事，還沒有明朗，你卻已經在等？不用逼自己先想通它的意思，也不用假裝有把握——他們那一晚也沒有。今天可以問一個小一點的問題：如果明天真的有動靜，我手邊有哪一件是現在就可以先預備好的？可能只是一通還沒打的電話、一份還沒整理好的資料，或是一句一直沒說出口的話。',
    baseItem:{emoji:'🫓', name:'烤成無酵餅', desc:'「他們用埃及帶出來的生麵烤成無酵餅。這生麵原沒有發起；因為他們被催逼離開埃及，不能耽延，也沒有為自己預備甚麼食物。」', slot:'hand'},
    bonusItem:{emoji:'🌌', name:'耶和華的夜', desc:'「這夜是耶和華的夜；因耶和華領他們出了埃及地，所以當向耶和華謹守，是以色列眾人世世代代該謹守的。」', slot:'bg'}
  },
  {
    chapter:'EXO13', sceneEmoji:'🌤️', readTime:4,
    guide:{
      intro:'這一章接在逾越節那一夜之後：神先吩咐把頭生的分別為聖歸他，也定下往後年年要守的無酵節。百姓終於出了埃及，神卻沒有選最近的那條路，反而領他們繞道走紅海曠野；日間有雲柱、夜間有火柱，一直在他們前面帶路。',
      outline:[
        {nodes:'1-2節', text:'耶和華吩咐摩西：以色列中凡頭生的，無論是人是牲畜，都是他的，要分別為聖歸他。'},
        {nodes:'3-10節', text:'摩西吩咐百姓要記念從埃及為奴之家出來的這日，接下來七日要吃無酵餅，不可見有酵的物；日後兒子問起，就告訴他這是因耶和華在出埃及的時候為他們所行的事，要按著日期年年守這禮。'},
        {nodes:'11-16節', text:'將來進了迦南地，一切頭生的牲畜要歸耶和華，頭生的驢要用羊羔代贖，頭生的兒子也都要贖出來；日後兒女問起這是什麼意思，就要照著埃及頭生的都被擊殺、他們卻蒙救贖的事回答。'},
        {nodes:'17-22節', text:'法老讓百姓走的時候，神沒有領他們走非利士地的近路，因為「恐怕百姓遇見打仗後悔，就回埃及去」，反倒領他們繞道走紅海曠野的路；摩西照約瑟的遺言把他的骸骨一同帶去。日間耶和華在雲柱中領他們的路，夜間在火柱中光照他們，總不離開百姓的面前。 ✦'}
      ],
      focus:'今天聚焦在17-18節神特意不領百姓走非利士地的近路，繞道而行；還有21-22節日間雲柱、夜間火柱，總不離開百姓的面前。',
      hard:[
        '13:1-16 頭生的分別為聖與無酵節條例，是把12章那一夜變成每年要做的事；重點在13:8、13:14，交代兒女問起是什麼意思的時候要怎麼回答。'
      ]
    },
    verse:'「日間，耶和華在雲柱中領他們的路；夜間，在火柱中光照他們，使他們日夜都可以行走。」',
    verseRef:'—— 出埃及記 13:21',
    scene:'法老終於讓百姓走了，眼前其實有一條比較近的路，通往非利士地。神卻沒有選這條路——因為知道他們一旦遇見打仗，可能會後悔，轉頭回埃及去。於是這群人走的是繞遠的路，穿過紅海邊的曠野。往前看不到目的地，只有日間的雲柱、夜間的火柱，一直在他們前面。',
    q:'神帶他們走的不是近路，是繞遠的路，理由是「恐怕百姓遇見打仗後悔，就回埃及去」——他們自己還沒開口，神已經先看見那個可能。你有沒有過類似的處境：不是眼前這條路比較難，而是有人（或你自己）判斷你現在還撐不住，所以先繞了一段路？',
    choices:[
      {k:'A', text:'老實說，繞遠路對我不是新鮮事，我這幾年做的決定本來就很少是走最短那條'},
      {k:'B', text:'有，也曾經想過乾脆回頭去做原本熟悉的事，至少那裡不用面對還沒準備好的關卡'},
      {k:'C', text:'我會想先弄清楚為什麼要繞路，知道理由我才走得下去'},
      {k:'D', text:'老實說我現在看不到前面有什麼在帶路，只覺得自己在繞圈子'}
    ],
    responses:{
      A:'繞遠路對你不是新鮮事，這幾年大概習慣了很多決定本來就不是走最短那條。這一章神繞道而行的理由也不是路況——不是非利士地的路比較危險，是神看見「百姓遇見打仗後悔，就回埃及去」這個可能，他們自己都還沒開口。經文沒有說近路難走，說的是神在意他們撐不撐得住。今天可以對自己說一句話：這次繞的路，我心裡真的預備好了嗎？',
      B:'想過乾脆回頭做熟悉的事，不是退步，是那裡至少不用面對還沒準備好的關卡。以色列人也是這樣——神繞開近路，正是因為看穿了「遇見打仗，就回埃及去」這個念頭，連他們自己都還沒說出口。想回頭的念頭不代表你走錯方向，只是提醒你現在還沒準備好面對前面那一關。給自己一句話：我現在需要的不是回去，是多一點時間。',
      C:'想先弄清楚為什麼要繞路，是想把力氣放在對的地方，不是走不動。這一章其實把理由講得很清楚——不是地形問題，是神看見他們的心還撐不住「遇見打仗」這件事，所以帶他們繞另一條路。你缺的可能不是理由，是有沒有人先把「為什麼」說清楚。這幾天可以做一件事：把你正在等答案的那件事寫下來，旁邊補一句——就算今天還沒有全部理由，我現在能信任的是什麼？',
      D:'看不到前面有什麼在帶路，只覺得自己在繞圈子，這種時候真的很累。但這一章裡雲柱火柱「總不離開百姓的面前」，不是走一段才出現一次，是日夜都在。你現在感覺不到帶領，不代表帶領不在，只是此刻看不見。今天不必勉強自己看見什麼，只記一句話就好，不用說給任何人聽：我現在看不清楚，但我還在往前走。'
    },
    reflectionTitle:'繞道而行',
    reflection:'法老讓百姓走的那一刻，其實有一條比較近的路——非利士地的路。神卻沒有領他們走這條路，理由寫得很直接：「恐怕百姓遇見打仗後悔，就回埃及去。」於是神領他們繞道，走紅海曠野的路。這一段路怎麼走，經文沒有留白：日間耶和華在雲柱中領他們的路，夜間在火柱中光照他們，總不離開百姓的面前。路遠，但前面一直有東西。\n\n用一個詞形容你今天讀到的這位神，再寫一句話說為什麼。',
    baseItem:{emoji:'☁️', name:'雲柱火柱', desc:'「日間雲柱，夜間火柱，總不離開百姓的面前。」', slot:'hat'},
    bonusItem:{emoji:'🏜️', name:'繞道而行', desc:'「所以神領百姓繞道而行，走紅海曠野的路。」', slot:'bg'}
  },
  {
    chapter:'EXO14', sceneEmoji:'🌊', readTime:5,
    type:'node', node:{title:'紅海邊', text:'從殺嬰令下的收生婆，到荊棘火中的一句「我必與你同在」，出埃及記走到第十四章，這群人第一次站在再也回不去的地方。'},
    guide:{
      intro:'從法老下的殺嬰令，到荊棘裡燒著卻沒有燒毀的火，再到那一夜穿著鞋吃完的飯，這群人終於走出埃及，這一章他們第一次停下來。神吩咐他們轉回、安營在海邊；法老和臣僕改了主意，帶著六百輛特選的車追上來，以色列人舉目一看，前面是海，後面是車輪的聲音。摩西說「不要懼怕，只管站住」，神接著對摩西說的卻是「你吩咐以色列人往前走」；當夜大東風把海吹開，他們走過乾地，追下海的埃及全軍連一個也沒有剩下，天亮的時候，以色列人看見他們的死屍都在海邊。',
      outline:[
        {nodes:'1-9節', text:'耶和華吩咐摩西，叫以色列人轉回，安營在比‧哈希錄前，密奪和海的中間，靠近海邊。有人告訴埃及王「百姓逃跑」，法老和他的臣僕就向百姓變心，說：「我們容以色列人去，不再服事我們，這做的是甚麼事呢？」法老預備車輛，帶著六百輛特選的車和埃及所有的車，在他們安營的地方追上了。'},
        {nodes:'10-15節', text:'以色列人舉目看見埃及人趕來，就甚懼怕，向耶和華哀求，也對摩西說：「難道在埃及沒有墳地，你把我們帶來死在曠野嗎？」他們提起在埃及時就說過的話——服事埃及人比死在曠野還好。摩西回答：「不要懼怕，只管站住！看耶和華今天向你們所要施行的救恩。」又說：「耶和華必為你們爭戰；你們只管靜默，不要作聲。」接著耶和華對摩西說的第一句話是：「你為甚麼向我哀求呢？你吩咐以色列人往前走。」 ✦'},
        {nodes:'16-20節', text:'神叫摩西舉手向海伸杖，把水分開，以色列人要下海中走乾地；神也說要使埃及人的心剛硬，跟著下去。原本走在以色列營前的神的使者轉到他們後邊去，雲柱也從前邊轉到後邊立住；在埃及營和以色列營中間有雲柱，一邊黑暗，一邊發光，終夜兩下不得相近。'},
        {nodes:'21-25節', text:'摩西向海伸杖，耶和華用大東風使海水一夜退去，水便分開，海成了乾地。以色列人下海中走乾地，水在他們的左右作了牆垣。埃及人追趕他們，法老一切的馬匹、車輛和馬兵都跟著下到海中；到了晨更的時候，耶和華從雲火柱中向埃及的軍兵觀看，使他們混亂，車輪脫落，難以行走。'},
        {nodes:'26-31節', text:'耶和華吩咐摩西再向海伸杖，天一亮海水就復原，水回流淹沒了車輛和馬兵，那些跟著下海法老的全軍，連一個也沒有剩下。以色列人卻在海中走乾地，水在他們的左右作了牆垣。當日，以色列人看見埃及人的死屍都在海邊；他們看見耶和華向埃及人所行的大事，就敬畏耶和華，又信服他和他的僕人摩西。'}
      ],
      focus:'今天聚焦在10-15節——他們看見追兵就甚懼怕，摩西說的是「不要懼怕，只管站住」，神接著說的卻是「你吩咐以色列人往前走」。',
      hard:[
        '14:2 的比‧哈希錄、密奪、巴力‧洗分是海邊一帶的地名，今天已經不能確定在哪裡。讀的時候知道一件事就夠了：他們是照著吩咐轉回、停在海邊的。',
        '14:4、14:8、14:17 三次提到「耶和華使法老的心剛硬」。這幾節歷來有不同的理解，這裡不展開任何一說，可以先把它當作經文的敘述放著，順著故事往下讀。',
        '13節說「只管站住」，15節說「往前走」，兩句話中間只隔了一節。經文沒有解釋這兩句怎麼合在一起，只是照順序記下來：先是站住，然後是往前走。'
      ]
    },
    verse:'「耶和華必為你們爭戰；你們只管靜默，不要作聲。」',
    verseRef:'—— 出埃及記 14:14',
    scene:'這卷書從一道殺嬰令開始，中間有荊棘裡燒著卻沒有燒毀的火，有一場一場的災，有一夜腰束帶、腳穿鞋、手拿杖吃完的飯。現在他們出來了，照著吩咐轉回，安營在海邊。有人把消息帶到埃及王那裡，法老和他的臣僕改了主意，預備車輛，帶著六百輛特選的車追上來。以色列人舉目一看，埃及人趕來了——前面是海，後面是車輪的聲音，走過的路已經回不去。他們甚懼怕，向耶和華哀求，也對摩西說了很重的話。那一夜還沒有過去，他們就站在那裡，海還是海。',
    q:'前面是海，後面是追兵，他們聽見的第一句話是「不要懼怕，只管站住」；緊接著，神對摩西說的卻是「你吩咐以色列人往前走」。你有沒有過那種時候——一邊有聲音叫你先站住、別慌，一邊又有事情催著你趕快動？',
    choices:[
      {k:'A', text:'有過，我通常就是先站在那裡等，等到事情自己過去，這對我不算什麼'},
      {k:'B', text:'有，那種前面堵住、後面又追上來的感覺，我到現在想起來都還會緊'},
      {k:'C', text:'我不太會停在原地，我會先找出眼前還能做的一件事去做'},
      {k:'D', text:'老實說我現在既站不住也走不動，不知道該往哪裡'}
    ],
    responses:{
      A:'先站在那裡等，是一種很少被看見的本事。這一章把他們站住的那一刻寫得很細——他們甚懼怕，向耶和華哀求，還衝著摩西說出「難道在埃及沒有墳地」這樣的話。這些都被原原本本記下來，經文沒有一句責備，也沒有說他們應該更鎮定一點。站住和心裡不平靜，在同一段裡是並存的。今天什麼都不用做，也不用說給任何人聽，只在心裡記一句：我現在站在這裡，這不是我沒有在動。',
      B:'那種前後都堵住的感覺，身體會記得比腦袋久。經文沒有把他們寫成勇敢的人——十節寫的是「甚懼怕」，十一節是他們對摩西說「難道在埃及沒有墳地，你把我們帶來死在曠野嗎？」。這些話留在裡面，經文沒有替他們修飾，也沒有回頭評論他們說得對不對。所以你到現在想起來還會緊，不是你不夠成熟。這禮拜可以找一個你信得過的人，說一句實話就好：那段日子我到現在還沒有真的緩過來。',
      C:'先找出還能做的一件事，是很務實的活法。這一章有意思的地方在於，神接下來說的並不是「你們什麼都別做」——十五節是「你吩咐以色列人往前走」，十六節交代得更具體：舉手，向海伸杖。摩西手上確實有一件事要做，只是那件事本身不能把海分開，海是大東風吹了一夜才開的。你手上大概也有那件能做的事。今天可以問自己一個問題：我正在忙的這些，哪一件是我真的能決定的，哪一件本來就不在我手上？',
      D:'既站不住也走不動的時候，這一章讀起來會有點刺耳，因為兩句話聽起來都像要求。可是經文的順序是這樣的：他們先向耶和華哀求，十五節神開口的第一句是「你為甚麼向我哀求呢」，然後才說往前走。經文只記下這句問話，沒有交代語氣，也沒有說他們錯在哪裡。海是一夜東風吹開的，不是因為誰站得夠穩。今天不必決定要站住還是往前，只認一件事，不用說給誰聽：我現在動不了，這不是我把事情搞砸了。'
    },
    // 2026-10-11 經文互動試驗（規格 docs/spec-scripture-interaction-2026-10-11.md）：取代情境題那一格。
    // 上面的 q／choices／responses 刻意保留：改章前已完成的人重看與日記仍要對得到他當時的四格。
    interact:{
      kind:'order',
      prompt:'那一夜海邊發生了這幾件事。照經文的先後，把它們排排看。',
      items:[
        {id:'a', text:'照吩咐轉回，安營在海邊', ref:'14:2'},
        {id:'b', text:'法老帶六百輛特選的車追上來', ref:'14:7-9'},
        {id:'c', text:'百姓哀求，說「難道在埃及沒有墳地」', ref:'14:10-12'},
        {id:'d', text:'摩西說「只管站住」，神說「往前走」', ref:'14:13-15'},
        {id:'e', text:'伸杖，大東風吹了一夜，海成了乾地', ref:'14:21-22'},
        {id:'f', text:'海水復原，埃及全軍連一個也沒有剩下', ref:'14:27-28'}
      ],
      hint:'摩西還沒伸杖以前，百姓已經先開口了。',
      doneText:'對一下經文的順序，有一件事很容易被跳過去：百姓先哀求（第十節），神才說「往前走」（第十五節）；而海也不是他們一往前走就開的，是摩西伸杖之後，大東風吹了一整夜才退去的（第二十一節）。站住、哀求、往前走、等一夜——這幾件事在經文裡是有先後的，沒有哪一步被省掉。今天不用做什麼，只在心裡留一句：我現在是在哪一幕？',
      skipText:'沒關係，這一幕今天先放著。海邊那一夜的順序，哪天想起來再看一次就好。'
    },
    reflectionTitle:'兩句話',
    reflection:'這一章有兩句話挨得很近。十三節，摩西對著一群剛看見追兵的人說：「不要懼怕，只管站住！看耶和華今天向你們所要施行的救恩。」十四節接著說：「耶和華必為你們爭戰；你們只管靜默，不要作聲。」然後只隔了一節，十五節耶和華對摩西說：「你為甚麼向我哀求呢？你吩咐以色列人往前走。」一句叫他們站住，一句叫他們往前走，中間沒有任何解釋。那一夜實際發生的是：大東風吹了一整夜，海才退去分開——他們站住的時候，海還沒有開；他們往前走的時候，那條乾地已經在那裡了。\n\n你現在的處境裡，有沒有哪一件事也是這樣兩邊拉著——有人叫你別急、再等等，也有事情催著你趕快決定？不用急著判斷哪一邊才對。今天可以想一件小一點的事：這件事裡面，哪一部分是現在就得動的，哪一部分其實可以先擱著，等天亮再說？如果一時想不出來，把「我在等」這三個字寫下來也可以，那也是一個位置。',
    baseItem:{emoji:'👘', name:'舉目哀求', desc:'「法老臨近的時候，以色列人舉目看見埃及人趕來，就甚懼怕，向耶和華哀求。」', slot:'body'},
    bonusItem:{emoji:'🌬️', name:'一夜的東風', desc:'「摩西向海伸杖，耶和華便用大東風，使海水一夜退去，水便分開，海就成了乾地。」', slot:'bg'}
  },
  {
    chapter:'EXO15', sceneEmoji:'🪘', readTime:5,
    guide:{
      intro:'過紅海之後，摩西和以色列人向耶和華唱了一首歌，唱的是法老的車輛軍兵已經拋在海中、是神的右手施展能力，歌的後半轉向前面的路——神要把他們領進去，栽於他產業的山上；米利暗和眾婦女拿著鼓跳舞，應聲唱了同樣的話。歌唱完，隊伍就往前走，在曠野走了三天，找不著水。好不容易到了瑪拉，那裡的水是苦的，百姓向摩西發怨言，摩西呼求耶和華，神指示他一棵樹，水就變甜了；再往前，他們到了以琳，那裡有十二股水泉、七十棵棕樹。',
      outline:[
        {nodes:'1-12節', text:'摩西和以色列人向耶和華唱歌。歌的前半整段唱的是紅海那一夜的結局——「將馬和騎馬的投在海中」、法老特選的軍長都沉於紅海、深水淹沒他們如同石頭墜到深處。中間有一句轉向唱歌的人自己：「耶和華是我的力量，我的詩歌，也成了我的拯救。」9 節還把仇敵當時說的話一句一句唱了出來。這是當時的人在岸邊唱的，經文照原樣記下來。'},
        {nodes:'13-18節', text:'歌的後半轉向前面的路：「你憑慈愛領了你所贖的百姓；你憑能力引他們到了你的聖所。」接著唱外邦人聽見就發顫，以東的族長、摩押的英雄、迦南的居民都驚惶，等候這群百姓過去；末了唱神要將他們領進去，栽於他產業的山上，「耶和華必作王，直到永永遠遠」。'},
        {nodes:'19-21節', text:'經文回頭補記那一夜的事：法老的馬匹、車輛和馬兵下到海中，惟有以色列人在海中走乾地。然後是米利暗——亞倫的姊姊、女先知，手裡拿著鼓，眾婦女也跟她出去拿鼓跳舞，她應聲把同一句話又唱了一遍。'},
        {nodes:'22-27節', text:'摩西領以色列人從紅海往前行，到了書珥的曠野，在曠野走了三天，找不著水。到了瑪拉，那裡的水不能喝，因為水苦，那地就叫瑪拉。百姓向摩西發怨言說：「我們喝甚麼呢？」摩西呼求耶和華，耶和華指示他一棵樹，他把樹丟在水裡，水就變甜了；經文接著記下神在那裡為他們定了律例、典章，也在那裡試驗他們，並說了一段有條件的話。最後他們到了以琳，那裡有十二股水泉、七十棵棕樹，就在水邊安營。 ✦'}
      ],
      focus:'今天聚焦在22到24節——鼓聲才停下，隊伍往前走，在曠野走了三天找不著水；好不容易到了瑪拉，那裡的水是苦的。',
      hard:[
        '15:1-18 是一首歌，不是敘事。它唱的是紅海那一夜——法老的車輛軍兵拋在海中、深水淹沒他們，後半才轉向前面的路。這是當時的人在岸邊唱出來的話，經文照原樣記下來。',
        '書珥、瑪拉、以琳都是路上的地名。瑪拉這個名字的意思就是苦，經文自己說明了原因：「因為水苦，所以那地名叫瑪拉。」以琳是再往前的下一個落腳處，有十二股水泉和七十棵棕樹。',
        '25 節後半突然轉了話題：「耶和華在那裡為他們定了律例、典章，在那裡試驗他們。」經文沒有寫這些律例、典章的內容是什麼，只記下這件事發生在瑪拉的水邊，讀到這裡一句帶過就好。'
      ]
    },
    verse:'「摩西領以色列人從紅海往前行，到了書珥的曠野，在曠野走了三天，找不著水。」',
    verseRef:'—— 出埃及記 15:22',
    scene:'岸邊，亞倫的姊姊米利暗手裡拿著鼓，眾婦女也跟著她出去拿鼓跳舞，她一應聲，那句話就一遍一遍傳過整片沙地。那是剛過完海的那一天。往後數三天，同一批拿鼓的女人跟著隊伍走在書珥的曠野裡，鼓還在手上，水卻沒有了——走了三天，找不著水。好不容易到了瑪拉，那裡有水，水卻是苦的。',
    q:'那一天她們在岸邊拿著鼓跳舞，三天後在曠野裡找不著水。你有沒有過同樣的感受——一件真的發生過的好事才過去沒多久，日子卻很快回到不夠用的地方，連最基本的都成了問題？',
    choices:[
      {k:'A', text:'有過，但我沒特別感覺，日子起起伏伏本來就是這樣'},
      {k:'B', text:'有，而且那種落差最難受——才剛謝過神，轉頭又什麼都沒有了'},
      {k:'C', text:'我會先去看還缺什麼、下一步能做什麼，情緒的部分我不太處理'},
      {k:'D', text:'老實說我現在就在苦水那邊，好聽的話我說不出來，也不想再期待了'}
    ],
    responses:{
      A:'日子起起伏伏，人不被拋上拋下，這是一種真本事。這一章其實也沒有替那三天下任何註解——經文寫他們走了三天找不著水，寫水是苦的，寫百姓發怨言，一句一句記下來，沒有說他們不該抱怨，也沒有說他們信心不夠，就照著發生的順序寫。所以你沒有特別感覺，也不必解讀成自己冷淡。今天什麼都不用做，只在心裡記下一句話，不必說給任何人聽：那三天，經文也沒有多說什麼。',
      B:'才剛謝過神，轉頭又什麼都沒有——這種落差比一路都不順還難受，因為你手上有對照。這一章把兩件事貼得很近：21 節還是鼓聲，22 節就是「在曠野走了三天，找不著水」，中間沒有任何過渡。經文沒有解釋為什麼會這樣，也沒有回頭說岸邊那一天是假的；兩件事都留在同一章裡。今天可以對自己說一句話，說完就算數：那天的事沒有變成假的，現在的難也不是我想像出來的。',
      C:'先看還缺什麼、下一步能做什麼，這是把力氣放在有用的地方。這一章裡真正讓事情動起來的也是這種次序——摩西沒有先安撫誰，他呼求耶和華，然後把那棵樹丟在水裡，水就變甜了。只是有一樣東西不處理它也會自己冒出來：百姓那句「我們喝甚麼呢」，是渴到說不出別的話的時候才會問的。今天問自己一個問題就好：這幾天我一直在解決的那件事底下，有沒有一種我還沒承認的、比較不好處理的感覺？',
      D:'人在苦水那邊的時候，說不出好聽的話是很正常的事。這一章沒有要求百姓先把態度調好——他們發怨言，摩西呼求耶和華，神指示一棵樹，水就變甜了；經文從頭到尾沒有寫神先責備他們什麼。順序是先有苦水，才有那棵樹，不是先有好態度，才輪得到水。你現在不想再期待，這件事不必今天解決。這禮拜如果有人問你「最近還好嗎」，可以只回一句實話：最近有點苦，我還在走。'
    },
    reflectionTitle:'三天以後',
    reflection:'紅海過去以後，岸邊有一整段歌。摩西和以色列人唱，米利暗和眾婦女拿著鼓跳舞，把同一句話又應聲唱了一遍。經文把那一天記得很清楚，也把接下來的日子記得一樣清楚：「摩西領以色列人從紅海往前行，到了書珥的曠野，在曠野走了三天，找不著水。」三天。中間沒有過渡，沒有解釋，鼓聲和苦水就這樣挨在一起寫下來。到了瑪拉，好不容易有水，水卻是苦的，百姓向摩西發怨言，摩西呼求耶和華，神指示他一棵樹，水就變甜了；再往前走，才是以琳的十二股水泉和七十棵棕樹。\n\n你有沒有一件確實發生過的好事，現在想起來反而讓眼前更難？不用急著去分辨那件事是不是真的，也不用先判自己不知足——那三天是經文自己記下來的，它沒有把後來的難當成前面的否定。今天想一件小事就好：你現在最渴的是什麼？不是「應該渴什麼」，是真的那一件。如果一下子說不上來，也可以先借用瑪拉那裡就有人問過的一句：「我們喝甚麼呢？」',
    baseItem:{emoji:'🎶', name:'我的詩歌', desc:'「耶和華是我的力量，我的詩歌，也成了我的拯救。」', slot:'hat'},
    bonusItem:{emoji:'🌿', name:'一棵樹', desc:'「摩西呼求耶和華，耶和華指示他一棵樹。他把樹丟在水裡，水就變甜了。」', slot:'hand'}
  },
  {
    chapter:'EXO16', sceneEmoji:'🍞', readTime:5,
    guide:{
      intro:'以色列人從以琳起行，走到汛的曠野，才一個多月就開始想念埃及的肉鍋，向摩西、亞倫發怨言。耶和華應允從天上降下糧食——早晨的嗎哪、晚上的鵪鶉，卻吩咐百姓只能收當天的分量，多收也沒有用，留到隔夜的還會生蟲變臭。第六天例外，可以多收一倍，好讓百姓在安息日那天什麼都不用做。',
      outline:[
        {nodes:'1-3節', text:'以色列全會眾在出埃及後第二個月十五日到了汛的曠野，向摩西、亞倫發怨言，說寧可當初死在埃及的肉鍋旁邊，也不要被領到這曠野來等餓死。'},
        {nodes:'4-12節', text:'耶和華對摩西說，要將糧食從天降給他們，百姓可以出去，每天收每天的分，好試驗他們遵不遵他的法度。摩西、亞倫轉告百姓：到了晚上必有肉吃，早晨必有食物得飽，這都是耶和華聽見了怨言的回應。 ✦'},
        {nodes:'13-21節', text:'到了晚上，鵪鶉飛來遮滿了營；早晨露水上升後，地上有如白霜的小圓物，百姓不知道是什麼。摩西吩咐他們按人數各拿一俄梅珥，不許留到早晨。有人不聽，留到早晨的就生蟲變臭了。'},
        {nodes:'22-30節', text:'到第六天，百姓收了雙倍的食物，官長來告訴摩西；摩西轉達耶和華的話：明天是聖安息日，要煮要烤的今天先做好，留到早晨也不會壞。果然那次留到早晨的既不臭也沒有蟲。第七天有人出去收，卻什麼也找不著；耶和華問他們不肯守誡命要到幾時。'},
        {nodes:'31-36節', text:'這食物以色列家叫嗎哪，樣子像芫荽子，顏色是白的，滋味如同攙蜜的薄餅。耶和華吩咐留一滿俄梅珥存在法櫃前，作世世代代的記念。以色列人吃嗎哪共四十年，直到進了迦南境界。'}
      ],
      focus:'今天聚焦在4節「百姓可以出去，每天收每天的分」、18節「多收的也沒有餘，少收的也沒有缺」，以及19-20節留到早晨就生蟲變臭這幾節。',
      hard:[
        '16:22-30 第六天多收一倍、第七天不用出去收，這是安息日條例正式頒布前先出現的做法，一句帶過就好，不用在這裡展開安息日神學。'
      ]
    },
    verse:'「百姓可以出去，每天收每天的分，我好試驗他們遵不遵我的法度。」',
    verseRef:'—— 出埃及記 16:4',
    scene:'以色列人才離開埃及一個多月，肉鍋和飽足的記憶還很新，眼前卻只有曠野。神應許給糧食，方法卻跟他們想的不一樣——不是一次送到手上囤起來，而是每天早上自己出去收，只夠當天吃。收多了也沒有用，留到隔天的反而長蟲發臭。',
    q:'嗎哪只能收今天的分，存起來也留不住；你有沒有正在過一種只能顧今天、沒辦法多存一點的日子——不是不想規劃，是這件事現在真的沒辦法一次備齊？',
    choices:[
      {k:'A', text:'說老實話，我早就習慣一天算一天，不去想明天怎樣，這對我不難'},
      {k:'B', text:'有，那種只能看今天、不敢想明天的日子，其實很讓人不安'},
      {k:'C', text:'我比較習慣先規劃、先存一點，完全不能存讓我不太適應'},
      {k:'D', text:'老實說我現在光是今天都快撐不過去，明天的事我想都不敢想'}
    ],
    responses:{
      A:'一天算一天，你已經很熟悉了——這不需要被誇獎，也不需要被同情。這一章其實也沒有寫嗎哪能存起來給明天用；經文說的是「每天收每天的分」，留到早晨的反而生蟲變臭了。你的「不去想明天」，某種意義上跟這一章的節奏是對得上的。這禮拜找一個也在過這種日子的人，主動問他一句今天過得怎樣，或者分他一點什麼。',
      B:'只能看今天、不敢想明天，那種不安是真的。這一章裡的人也是這樣——才離開埃及一個多月，就開始想念肉鍋。神給的辦法不是讓他們一次拿到能安心一輩子的存糧，是每天早上重新給一次。這不代表你的不安是不對的，只是這一章的答案，從一開始就不是「存夠了才安心」，是「明天，神再給一次」。今天把心裡那個「如果明天沒有怎麼辦」的念頭寫下來，不用解決它。',
      C:'喜歡先規劃、先存一點，是你很正常的能力，不是缺點。這一章寫得很清楚，多收的沒有餘，少收的也沒有缺，留到早晨的還會生蟲變臭——不是他們不會規劃，是這件事本來就設計成不能囤積。經文沒有說規劃是不好的，只是這一次，能規劃的空間本來就很小。今天可以做的，不是放棄規劃，是把規劃縮小到只看今天：這一件事，我現在可以先準備好的是什麼？',
      D:'連今天都快撐不過去，明天想都不敢想，這種時候不用假裝自己還有餘力。這一章從頭到尾在講的，剛好就是不用預備明天這件事——神吩咐的是每天出去收每天的分，不是要他們一次備齊一輩子的糧。你現在撐不住，不是因為準備得不夠，是今天本來就已經很重了。今天不用想遠，找一個人說一句就好：我現在只要撐過今天。'
    },
    // 2026-10-12 經文互動第一週（規格 docs/spec-scripture-interaction-2026-10-11.md 第八節）：配對題取代情境題那一格。
    // 要讓玩家注意到的一件事：同樣是「留到早晨」，不聽吩咐留的生蟲變臭，第六天照吩咐留的卻不臭也沒有蟲；夠不夠不看手上抓了多少。
    // q／choices／responses 刻意保留：改章前已完成的人重看與日記仍要對得到他當時的四格。
    interact:{
      kind:'match',
      prompt:'同一樣嗎哪，不同的日子、不同的做法，結果各不一樣。左邊是做法，右邊是結果，連連看。',
      pairs:[
        {l:'多收的、少收的', r:'沒有餘，也沒有缺', ref:'16:18'},
        {l:'摩西說不許留，有人留了', r:'生蟲變臭了', ref:'16:19-20'},
        {l:'第六天照吩咐留到早晨', r:'不臭，也沒有蟲子', ref:'16:24'},
        {l:'第七天出去收', r:'甚麼也找不著', ref:'16:27'}
      ],
      hint:'有兩條都是留到早晨，結果卻不一樣——差別不在嗎哪，在是哪一天、是不是照吩咐。',
      doneText:'連完對一下，有一件事很容易滑過去：留到早晨的嗎哪，一次生蟲變臭了（第二十節），一次卻不臭、裡頭也沒有蟲子（第二十四節）。嗎哪是同一樣，手上做的也是同一件事，差別只在那一天是不是神說可以留的日子。多收的沒有餘、少收的沒有缺（第十八節）也是同一回事——夠不夠，不是看手上抓了多少。今天不用做什麼，只在心裡問一句：我現在緊緊留著不敢放的那一份，是今天的分，還是我怕明天沒有？',
      skipText:'沒關係，今天先不連。嗎哪明天早晨還會再有，這幾條線索哪天想起來再看就好。'
    },
    reflectionTitle:'今天的分',
    reflection:'神說要把糧食從天降下，方法卻很特別——不是一次給一大批，是「百姓可以出去，每天收每天的分」。多收的人量一量才發現，並沒有比別人多；留到早晨的，反而生蟲變臭了。只有第六天，神特別讓他們多收一倍，好留到安息日；那一次留到隔天，卻沒有壞。這一章沒有教人怎麼存糧，只教人怎麼領每天那一份。\n\n今天不用想太遠，寫一句今天的禱告就好，不超過一行——不用完整、不用漂亮，只要是今天真心想對神說的那一句話。',
    baseItem:{emoji:'🥣', name:'俄梅珥的量', desc:'「及至用俄梅珥量一量，多收的也沒有餘，少收的也沒有缺；各人按著自己的飯量收取。」', slot:'body'},
    bonusItem:{emoji:'🍯', name:'攙蜜的薄餅', desc:'「這食物，以色列家叫嗎哪；樣子像芫荽子，顏色是白的，滋味如同攙蜜的薄餅。」', slot:'hand'}
  },
  {
    chapter:'EXO17', sceneEmoji:'🙌', readTime:4,
    guide:{
      intro:'以色列人離開汛的曠野，一路安營到利非訂，那裡沒有水喝。百姓和摩西爭鬧，摩西呼求耶和華，神吩咐他到何烈的磐石那裡擊打磐石，水就流出來給百姓喝；摩西給那地方起名叫瑪撒，又叫米利巴。後半章亞瑪力人來到利非訂與以色列人爭戰，摩西上了山頂舉著神的杖，手發沉的時候，亞倫與戶珥搬石頭讓他坐下，一人一邊扶著他的手，直到日落。',
      outline:[
        {nodes:'1-4節', text:'以色列全會眾遵著耶和華的吩咐，按著站口從汛的曠野往前行，在利非訂安營。那裡百姓沒有水喝，就與摩西爭鬧，說「給我們水喝吧」；摩西問他們為什麼與他爭鬧、為什麼試探耶和華。百姓甚渴，向摩西發怨言，說他把他們從埃及領出來，是要叫他們和兒女牲畜都渴死。摩西呼求耶和華說：「我向這百姓怎樣行呢？他們幾乎要拿石頭打死我。」'},
        {nodes:'5-7節', text:'耶和華吩咐摩西拿著先前擊打河水的杖，帶著以色列的幾個長老，從百姓面前走過去；神說他必在何烈的磐石那裡站在摩西面前，摩西要擊打磐石，水就從磐石裡流出來給百姓喝。摩西在長老眼前照著行了。他給那地方起名叫瑪撒，又叫米利巴，因為以色列人在那裡爭鬧，又試探耶和華，說：「耶和華是在我們中間不是？」'},
        {nodes:'8-11節', text:'亞瑪力人來到利非訂，和以色列人爭戰。摩西吩咐約書亞選出人來出去應戰，自己第二天要手裡拿著神的杖站在山頂上。約書亞照著行了，摩西、亞倫與戶珥都上了山頂。經文接著記下一件事：摩西何時舉手，以色列人就得勝，何時垂手，亞瑪力人就得勝。'},
        {nodes:'12節', text:'摩西的手發沉了。亞倫與戶珥搬石頭來放在他以下，讓他坐在上面，然後一個在這邊、一個在那邊扶著他的手，他的手就穩住，直到日落的時候。整段沒有記下他們說過一句話。 ✦'},
        {nodes:'13-16節', text:'約書亞用刀殺了亞瑪力王和他的百姓。耶和華對摩西說，要將亞瑪力的名號從天下全然塗抹了，並且叫他把這話寫在書上作紀念，念給約書亞聽。摩西築了一座壇，起名叫「耶和華尼西」，又說耶和華已經起了誓，必世世代代和亞瑪力人爭戰。'}
      ],
      focus:'今天聚焦在12節——摩西的手發沉了，亞倫與戶珥搬了石頭讓他坐下，一個在這邊，一個在那邊扶著他的手，一直扶到日落。',
      hard:[
        '17:7 瑪撒、米利巴這兩個名字，是從那天百姓的「試探」和「爭鬧」來的。經文把他們問的那句話原封不動記下來：「耶和華是在我們中間不是？」它沒有評論這句話，也沒有寫神怎麼回應這句話，只記下水已經流出來了。',
        '17:11 寫摩西何時舉手以色列人就得勝、何時垂手亞瑪力人就得勝。經文只把看見的寫下來，沒有交代舉手和戰況之間是怎麼一回事，也沒有給這個舉手的動作下任何定義。',
        '17:14-16 是耶和華對亞瑪力說的話，以及摩西築壇起名「耶和華尼西」。這幾節歷來有不同的理解，讀的時候只需要看清楚經文記下了什麼——那天說了這些話、做了這件事。'
      ]
    },
    verse:'「亞倫與戶珥扶著他的手，一個在這邊，一個在那邊，他的手就穩住，直到日落的時候。」',
    verseRef:'—— 出埃及記 17:12',
    scene:'那天上山頂的有三個人。山下有一場仗正在打，摩西站在山頂上，手裡拿著神的杖舉著；亞倫和戶珥在旁邊，山下的事他們插不上手。時間一長，那隻手開始往下沉——不是他不肯舉，是舉不動了。他們沒有問他要不要幫忙，就去搬了一塊石頭來放在他底下讓他坐，然後一人一邊把他的手扶住，一直扶到日落。',
    q:'那兩個人做的事很小——搬一塊石頭來，把手扶住。經文沒有記他們說了什麼，只記了他們站的位置：一個在這邊，一個在那邊。你有沒有當過那個在旁邊扶著的人，或者有沒有一段日子，是別人在旁邊扶著你才走過去的？',
    choices:[
      {k:'A', text:'兩邊我都當過，對我來說算日常，沒什麼特別的'},
      {k:'B', text:'我大多是扶人的那一個，但很少有人問過我撐不撐得住'},
      {k:'C', text:'我不太習慣讓人扶，自己的事我想自己處理'},
      {k:'D', text:'老實說我現在旁邊沒有人，也不知道可以找誰'}
    ],
    responses:{
      A:'兩邊都當過的人，通常是在很自然的情況下就做了，事後也不會覺得那是什麼大事。這一章寫亞倫和戶珥的時候也是這樣——經文沒有記他們說了什麼安慰的話，沒有寫他們扶得辛不辛苦，只記了一個姿勢：一個在這邊，一個在那邊。從頭到尾他們兩個人沒有一句台詞。這禮拜可以做一件很小的事：想一個你知道最近手在往下沉的人，去做一件不用他先開口的事——送個東西過去、載他一趟，或是坐下來陪他吃一頓飯。',
      B:'一直扶著別人的人，很少有人回頭問他的手酸不酸。這一章有一個地方值得看清楚：發沉的那隻手是摩西的。那是當時帶頭的人，經文一點都沒有替他遮掩，就寫「摩西的手發沉」，接著寫別人怎麼扶他，沒有補一句解釋，也沒有把這件事寫成他的虧欠。你也可以是那個先說出來的人。今天想一件事就好：這陣子誰的面前，你可以不加解釋地說一句我最近有點累？如果一時想不到人，先把這句話留給自己也算數。',
      C:'自己的事自己處理，這多半不是逞強，是學來的——靠人靠過一次不成，下次就不靠了。這一章也沒有寫摩西開口求援。經文只寫他的手發沉，然後寫另外兩個人搬了石頭來，他們是看見了才動的，不是等他說。你不習慣開口，不代表旁邊沒有人在看。今天問自己一個問題就好：最近有誰替你做過一件你根本沒開口要求的小事？那個人現在還在你旁邊嗎？',
      D:'旁邊沒有人的時候，讀到「一個在這邊，一個在那邊」會特別空。這一章沒有把亞倫和戶珥寫成摩西臨時找來的幫手——他們本來就在那裡，是跟他一起上山的人。經文沒有交代他們是什麼時候變成能扶他的人的，只寫到那一天他們站在兩邊。有時候不是沒有人，是還沒有走到一起。今天什麼都不用做，只認一句，不必說給誰聽：現在沒有人扶著我，這不是因為我不值得被扶。'
    },
    reflectionTitle:'一邊一個',
    reflection:'那天山頂上有三個人。摩西手裡拿著神的杖，站著舉起來；亞倫和戶珥在旁邊。經文沒有寫他們在山上待了多久，只寫了一件事：摩西的手發沉了。那是舉不動了，不是不肯舉。接下來的動作寫得很細——他們搬石頭來，放在他以下，他就坐在上面；亞倫與戶珥扶著他的手，一個在這邊，一個在那邊，他的手就穩住，直到日落的時候。整段沒有一句對話，他們沒有問他要不要幫忙，也沒有說什麼鼓勵的話，就是搬了一塊石頭，站到兩邊去，扶到天黑。\n\n你身邊有沒有一個人，他的手最近在往下沉？你不一定看得出來，因為手發沉的人通常不會先講。也可能那個人是你。今天不用決定要為誰做什麼大事，只想一想：這禮拜有沒有一件你做得到的小事，是不用對方先開口的？搬一塊石頭這種事，做的人當下也不會覺得自己在做什麼了不起的事。',
    baseItem:{emoji:'🪨', name:'何烈的磐石', desc:'「我必在何烈的磐石那裡，站在你面前。」', slot:'hat'},
    bonusItem:{emoji:'⛺', name:'一路安營的會眾', desc:'「以色列全會眾都遵耶和華的吩咐，按著站口從汛的曠野往前行，在利非訂安營。」', slot:'body'}
  },
  {
    chapter:'EXO18', sceneEmoji:'🤝', readTime:5,
    guide:{
      intro:'這一章是摩西的岳父葉忒羅來探望女婿。他聽見神為以色列所做的一切，帶著女兒西坡拉和兩個外孫來到曠野，第二天卻看見摩西一個人從早到晚坐著審判百姓。葉忒羅開口問了原因，又給了一個具體的建議——揀選一批人分擔審判的工作，大事才呈到摩西這裡。',
      outline:[
        {nodes:'1-12節', text:'葉忒羅聽見神為摩西和以色列所行的一切事，帶著西坡拉和兩個兒子革舜、以利以謝，來到摩西在曠野安營的地方。摩西向岳父下拜、與他親嘴，把一路所遭遇的艱難與耶和華怎樣搭救都述說給他聽。葉忒羅聽了甚歡喜，稱頌耶和華，又獻上燔祭和平安祭，亞倫和以色列的眾長老都來了，與他在神面前吃飯。'},
        {nodes:'13-16節', text:'第二天，摩西坐著審判百姓，百姓從早到晚都站在他的左右。葉忒羅看見女婿向百姓所做的一切事，就問他：你為什麼獨自坐著，眾百姓從早到晚都站在你的左右呢？摩西說，這是因百姓到他這裡來求問神，有事就來，他便在兩造之間施行審判，又叫他們知道神的律例和法度。'},
        {nodes:'17-23節', text:'葉忒羅說，你這做的不好。你和這些百姓必都疲憊，因為這事太重，你獨自一人辦理不了。他為摩西出個主意：摩西可以將案件奏告神，將律例法度教訓百姓；又要從百姓中揀選敬畏神、誠實無妄、恨不義之財的人，派他們作千夫長、百夫長、五十夫長、十夫長，管理百姓，隨時審判，大事才呈到摩西這裡，小事他們自己可以審判。這樣摩西就輕省些，百姓也可以平平安安歸回住處。 ✦'},
        {nodes:'24-27節', text:'摩西聽從他岳父的話，按著他所說的去行，從以色列人中揀選有才能的人，立他們作千夫長、百夫長、五十夫長、十夫長，管理百姓。難斷的案件才呈到摩西那裡，各樣小事他們自己審判。此後，摩西讓他的岳父回本地去了。'}
      ],
      focus:'今天聚焦在17-18節——葉忒羅對摩西說「你這做的不好……你獨自一人辦理不了」；今天的互動從葉忒羅來的這兩天先後看起。',
      hard:[
        '18:3-4 兩個兒子的名字，經文自己有解釋：革舜是因為「我在外邦作了寄居的」，以利以謝是因為「我父親的神幫助了我，救我脫離法老的刀」——名字本身就是兩句禱告詞，不用另外查資料。'
      ]
    },
    verse:'「你和這些百姓必都疲憊；因為這事太重，你獨自一人辦理不了。」',
    verseRef:'—— 出埃及記 18:18',
    scene:'葉忒羅是摩西的岳父，米甸的祭司。他聽見神為女婿和百姓所行的一切事，就帶著女兒西坡拉、兩個外孫，來到摩西紮營的曠野。頭一天，翁婿相見、獻祭同吃，氣氛是歡喜的。第二天，他看見的畫面卻不一樣——女婿一個人坐著，百姓從早到晚排在他左右等候，一件一件案子聽下去，身邊沒有一個人分擔。',
    q:'葉忒羅看著女婿一個人坐著，從早到晚應付所有的人，忍不住開口問。你有沒有一件事，你一直一個人扛著，旁邊的人看在眼裡都覺得看不下去，你卻沒讓自己歇一歇？',
    choices:[
      {k:'A', text:'有，不過我早就習慣自己扛了，這種程度對我來說不算什麼'},
      {k:'B', text:'有，而且我心裡一直希望有人主動說一句「這樣不行，換我來」'},
      {k:'C', text:'有，但分給別人我還要重新交代一次，想想覺得不如自己來比較快'},
      {k:'D', text:'老實說我不知道要怎麼開口叫人幫忙，講出來就好像在承認自己不行'}
    ],
    responses:{
      A:'一直習慣自己扛的人，通常不是不會累，是撐習慣了。這一章裡，摩西自己也沒有先開口說「我快撐不住了」——是葉忒羅站在旁邊看了一整天，才問出那句「你為什麼獨自坐著」。經文沒有寫摩西自己發現有問題，是別人先看見的。今天可以對自己說一句：我撐了這麼久，這是真的，不是誇張。',
      B:'希望有人主動說「這樣不行，換我來」，不是軟弱，是撐到需要有人接住了。葉忒羅那句話，摩西自己一整天都沒有說出口，是岳父看在眼裡才講的。你現在盼著的那句話，也許不會自己出現——但可以先讓一個人知道你正在扛什麼。今天找一個你信得過的人，說一句：這件事我一個人扛有點久了。',
      C:'覺得分給別人不如自己來，往往不是因為別人不行，是重新交代一次太費力。這一章其實把這件事寫得很具體——摩西被交代的不是「放手」，而是先教訓律例法度、再揀選人分擔，大事仍舊呈到他這裡，經文沒有要他一次全放掉。今天可以想一件小事：有沒有一件小事，是我可以先交出去、不用先講清楚全部道理的？',
      D:'不知道怎麼開口，怕講出來像在承認自己不行——這一章裡，開口的人從來不是摩西，是葉忒羅先看見、先問的。經文沒有寫摩西自己求救，也沒有寫他因此被說軟弱。今天什麼都不用開口，先問自己一句：如果有人願意先開口問我，我希望他問的是什麼？'
    },
    // 2026-10-12 經文互動第一週（規格 docs/spec-scripture-interaction-2026-10-11.md 第八節）：排序題取代情境題那一格。
    // 要讓玩家注意到的一件事：葉忒羅說「不好」不是一來就說，先聽完一路的事、一起吃過飯，第二天看見了才開口；摩西只有一句「聽從」。
    // q／choices／responses 刻意保留：改章前已完成的人重看與日記仍要對得到他當時的四格。
    interact:{
      kind:'order',
      prompt:'岳父來的這兩天，發生了這幾件事。照經文的先後，把它們排排看。',
      items:[
        {id:'a', text:'葉忒羅帶著西坡拉和兩個兒子來到曠野', ref:'18:5'},
        {id:'b', text:'摩西把路上的艱難和神的搭救都說給岳父聽', ref:'18:8'},
        {id:'c', text:'葉忒羅獻祭，眾長老一同在神面前吃飯', ref:'18:12'},
        {id:'d', text:'第二天，摩西獨自坐著審判，百姓從早站到晚', ref:'18:13-14'},
        {id:'e', text:'岳父說「你這做的不好」，為他出個主意', ref:'18:17-19'},
        {id:'f', text:'摩西聽從岳父的話，揀選千夫長、百夫長', ref:'18:24-25'}
      ],
      hint:'葉忒羅說「不好」以前，先聽完摩西說了一路的事，也一起吃過飯——那是第一天。',
      doneText:'對一下順序，有件事值得停一下：葉忒羅說「你這做的不好」（第十七節），不是一來就說的。頭一天他先聽摩西把一路的艱難和搭救都說完（第八節），一起獻祭、一起吃飯（第十二節）；第二天看見了，才開口。摩西那邊，經文只寫了一句：「聽從他岳父的話，按著他所說的去行」（第二十四節），沒有寫他想了多久。今天可以想一個人：那個看得見你太累、而你也聽得進去的人，是誰？',
      skipText:'沒關係，這兩天的事今天先放著。岳父什麼時候開口、摩西什麼時候聽，哪天想起來再看一次就好。'
    },
    reflectionTitle:'分擔',
    reflection:'摩西的岳父葉忒羅來看女婿，看見的畫面是這樣的：摩西一個人坐著審判百姓，從早到晚，百姓排在他左右等著。葉忒羅沒有稱讚這是盡忠，反而說「你這做的不好，你和這些百姓必都疲憊；因為這事太重，你獨自一人辦理不了」。後來摩西聽從了岳父的話，揀選了一批人分擔審判的工作，大事才呈到他這裡，小事交給別人去斷。\n\n你有沒有一件事，也是這樣一個人從早扛到晚，久到旁邊的人都看得出來，你自己卻已經習慣了？不用急著想怎麼解決，先問一個小一點的問題：如果今天有人願意接手一小部分，我會先讓出哪一件事？',
    baseItem:{emoji:'😊', name:'岳父的歡喜', desc:'「葉忒羅因耶和華待以色列的一切好處，就是拯救他們脫離埃及人的手，便甚歡喜。」', slot:'hat'},
    bonusItem:{emoji:'🍽️', name:'神面前的筵席', desc:'「亞倫和以色列的眾長老都來了，與摩西的岳父在神面前吃飯。」', slot:'bg'}
  },
  {
    chapter:'EXO19', sceneEmoji:'⛰️', readTime:4,
    guide:{
      intro:'以色列人出埃及滿了三個月，來到西奈的曠野安營。神先透過摩西回顧了自己所做的事，再向他們提出要成為祭司的國度、聖潔的國民的呼召，百姓同聲答應遵行。接下來的幾天是預備——自潔、洗衣服、定界限，直到第三天，神在雷轟閃電、密雲角聲中降臨西奈山，摩西率百姓出營站在山下。',
      outline:[
        {nodes:'1-8節', text:'以色列人出埃及後滿了三個月，來到西奈的曠野，在山下安營。神吩咐摩西告訴百姓：他向埃及人所行的事，他們都看見了，且看見他如鷹將他們背在翅膀上，帶來歸他；如今他們若聽從他的話、遵守他的約，就要在萬民中作屬他的子民，歸他作祭司的國度、為聖潔的國民。百姓同聲回答：「凡耶和華所說的，我們都要遵行。」 ✦'},
        {nodes:'9-15節', text:'耶和華對摩西說，要在密雲中臨到他那裡，使百姓在他們說話的時候可以聽見，也可以永遠信摩西。他吩咐百姓今天明天自潔、洗衣服，第三天耶和華要在眾百姓眼前降臨西奈山；又要在山的四圍定界限，凡摸這山的，必要治死他。'},
        {nodes:'16-19節', text:'到了第三天早晨，山上有雷轟、閃電、密雲，角聲甚大，營中的百姓盡都發顫。西奈全山冒煙，因為耶和華在火中降於山上，山的煙氣上騰，如燒窯一般，遍山大大地震動。摩西率領百姓出營迎接神，都站在山下；角聲漸漸地高而又高，摩西就說話，神有聲音答應他。'},
        {nodes:'20-25節', text:'耶和華降臨在西奈山頂上，召摩西上山頂。他吩咐摩西下去囑咐百姓，不可闖過來觀看，恐怕許多人死亡；又叫親近他的祭司自潔，恐怕他忽然出來擊殺他們。摩西下到百姓那裡，把這些話告訴了他們。'}
      ],
      focus:'今天聚焦在4-6節——神先說「我如鷹將你們背在翅膀上，帶來歸我」，然後才說「你們要歸我作祭司的國度，為聖潔的國民」。',
      hard:[
        '19:10-15 吩咐百姓自潔、洗衣服、不可親近女人，是要百姓外在、身體上都預備好迎見神，不是對誰的道德評分。',
        '19:22「親近我的祭司」這時已經存在——祭司制度正式立起來是後面的事，這裡指的是當時已經在百姓中擔任獻祭之責的人，不必深究他們是誰，一句帶過即可。'
      ]
    },
    verse:'「我向埃及人所行的事，你們都看見了，且看見我如鷹將你們背在翅膀上，帶來歸我。」',
    verseRef:'—— 出埃及記 19:4',
    scene:'以色列人出埃及滿了三個月，來到西奈的曠野，在山下安營。神先透過摩西對百姓說：「我向埃及人所行的事，你們都看見了，且看見我如鷹將你們背在翅膀上，帶來歸我。」接著才說，如今他們若聽從他的話、遵守他的約，就要在萬民中作屬他的子民，歸他作祭司的國度、為聖潔的國民。到了第三天早晨，山上雷轟、閃電、密雲，角聲甚大，摩西率領百姓出營，站在山下。',
    q:'神先說的是「我如鷹將你們背在翅膀上，帶來歸我」，然後才說「你們要歸我作祭司的國度」——次序是先背你來，才對你說話。你有沒有過這種經歷：先是被誰承接、被帶到了一個地方，後來才聽見對方對你有什麼期待或要求？',
    choices:[
      {k:'A', text:'有，我知道自己是先被接住的，才慢慢聽懂後面的要求，這對我不難'},
      {k:'B', text:'有，只是每次聽到「要求」兩個字，我心裡先緊一下，忘了前面那句是背著我來的'},
      {k:'C', text:'我會分開來看：誰先幫了我是一回事，對方後來要什麼是另一回事，不會因為先接住我就照單全收'},
      {k:'D', text:'老實說我根本想不起自己是怎麼被帶到現在這裡的，更別說聽懂後面的要求'}
    ],
    responses:{
      A:'先被接住、後來才聽懂對方要什麼，這不是一件容易的事，很多人反而先記住了後面的要求，把前面被背著的那段忘了。這一章的次序其實很清楚——4節先說「我如鷹將你們背在翅膀上，帶來歸我」，5-6節才說「你們要歸我作祭司的國度」，經文沒有把兩句話的次序換掉，也沒有省略前面那句去講後面那句的重量。今天什麼都不用做，只記一句就好：這個次序，我今天還記得。',
      B:'心裡先緊一下，這反應很常見——「要求」這兩個字太容易先跳出來，把前面那句蓋過去。這一章其實沒有把「我如鷹將你們背在翅膀上」當成後面要求的鋪墊或交換條件，兩句話是分開說的；經文也沒有寫百姓當下的反應是感動還是害怕，只寫了他們同聲回答「凡耶和華所說的，我們都要遵行」。你現在心裡先緊一下，不代表你聽錯了。今天可以對自己說一句：我可以先緊一下，不代表我沒聽懂前面那句。',
      C:'先分開看誰幫了你、對方後來要什麼，這是清楚的頭腦，不是冷淡。這一章其實也沒有把兩件事焊在一起變成交換——4節講的是已經發生的事，5節用的是「如今你們若」，是往後才成立的條件句，不是回頭去討前面那件事的帳。你分得清楚，反而沒有把自己欠上一筆說不清的債。今天問自己一句：如果拿掉後面的要求，單看前面那句，我心裡是不是踏實一點？',
      D:'想不起自己是怎麼被帶到現在這裡的，這種時候很多人都有過。這一章裡的百姓其實也沒有主動做什麼讓自己被背起來——4節是神先講他做過的事，不是百姓先證明了什麼換來的。你現在想不起來、說不清楚，不代表那件事沒發生過，只是你暫時看不清而已。今天什麼都不用做，只對自己說一句，不用說給任何人聽：就算我想不起來，不代表沒有人背過我。'
    },
    reflectionTitle:'山下一句',
    reflection:'以色列人出埃及滿了三個月，來到西奈的曠野安營。神先透過摩西說了一句回顧的話——「我向埃及人所行的事，你們都看見了，且看見我如鷹將你們背在翅膀上，帶來歸我」，然後才說，如今他們若聽從他的話、遵守他的約，就要歸他作祭司的國度、為聖潔的國民。百姓同聲回答：「凡耶和華所說的，我們都要遵行。」到了第三天，山上雷轟閃電、密雲角聲，摩西率領百姓出營，都站在山下——他們是先被這樣帶到這裡，然後才在山下聽見接下來的話。\n\n如果可以對那天站在山下、聽見雷轟閃電、看見全山冒煙的那群人說一句話，你會寫什麼？寫一句就好，不用多。',
    baseItem:{emoji:'👑', name:'祭司的國度', desc:'「你們要歸我作祭司的國度，為聖潔的國民。」', slot:'hat'},
    bonusItem:{emoji:'🌋', name:'如燒窯的山', desc:'「西奈全山冒煙，因為耶和華在火中降於山上。山的煙氣上騰，如燒窯一般，遍山大大地震動。」', slot:'bg'}
  },
  {
    chapter:'EXO20', sceneEmoji:'📜', readTime:5,
    guide:{
      intro:'這一章是十誡。神當著眾百姓開口說話，第一句不是任何一條要求，是「我是耶和華－你的神，曾將你從埃及地為奴之家領出來」，然後才是那十條——從只可有這一位神、不可雕刻偶像、不可妄稱他的名、當記念安息日，到孝敬父母、不可殺人、不可姦淫、不可偷盜、不可作假見證陷害人、不可貪戀人一切所有的。百姓在山下聽見雷轟、閃電、角聲，就都發顫，遠遠地站著，求摩西代他們聽；摩西說「不要懼怕」，然後自己挨近神所在的幽暗之中。',
      outline:[
        {nodes:'1-2節', text:'神吩咐這一切的話。開場那一句話不是誡命，是一段已經發生過的事：「我是耶和華－你的神，曾將你從埃及地為奴之家領出來。」他先說自己是誰、他們是從哪裡出來的，接下來的條例都掛在這句話後面。 ✦'},
        {nodes:'3-11節', text:'前面幾條：「除了我以外，你不可有別的神」；不可為自己雕刻偶像，也不可跪拜事奉那些像——這裡接著兩句並列的話，一句說恨他的，他必追討他的罪，自父及子直到三四代，一句說愛他、守他誡命的，他必向他們發慈愛直到千代；不可妄稱耶和華的名，妄稱他名的，耶和華必不以他為無罪；當記念安息日，守為聖日，這一日連兒女、僕婢、牲畜，並城裡寄居的客旅，無論何工都不可做。'},
        {nodes:'12-17節', text:'後面六條：當孝敬父母，使日子在神所賜的地上得以長久；不可殺人；不可姦淫；不可偷盜；不可作假見證陷害人；不可貪戀人的房屋，也不可貪戀人的妻子、僕婢、牛驢，並他一切所有的。'},
        {nodes:'18-21節', text:'眾百姓見雷轟、閃電、角聲、山上冒煙，就都發顫，遠遠地站立，對摩西說：「求你和我們說話，我們必聽；不要神和我們說話，恐怕我們死亡。」摩西對他們說「不要懼怕」，說神降臨是要試驗他們，叫他們時常敬畏他，不致犯罪。於是百姓遠遠地站立，摩西挨近神所在的幽暗之中。 ✦'},
        {nodes:'22-26節', text:'接著是築壇的條例。神叫摩西這樣對以色列人說：你們自己看見我從天上和你們說話了，所以不可做金銀的神像與我相配；要築土壇，在上面獻牛羊為燔祭和平安祭；若築石壇，不可用鑿成的石頭；上壇也不可用臺階。'}
      ],
      focus:'今天聚焦在2節——十條誡命前面先有這一句「我是耶和華－你的神，曾將你從埃及地為奴之家領出來」；還有18到21節，百姓聽見了，是遠遠地站著的。',
      hard:[
        '20:5-6 兩句並列：一句是「恨我的，我必追討他的罪，自父及子，直到三四代」，緊接著的一句是「愛我、守我誡命的，我必向他們發慈愛，直到千代」。經文把這兩句放在一起說，不用替它算數學；這幾節歷來有不同的理解，讀的時候也不需要拿它回推自己家裡發生過什麼事。',
        '20:8-11 的安息日條例列了一長串人：你和你的兒女、僕婢、牲畜，並你城裡寄居的客旅。這條寫的不只是家主自己歇一天，它把家裡最沒辦法替自己開口的那幾種人，一起寫進了不做工的名單。',
        '20:22-26 從十誡忽然跳到築壇，讀起來像換了話題。這段交代的是另一件事——他們已經聽見神從天上說話了，接下來人要怎麼靠近他：用土築壇，石頭不可鑿，也不可用臺階。'
      ]
    },
    verse:'「於是百姓遠遠地站立；摩西就挨近神所在的幽暗之中。」',
    verseRef:'—— 出埃及記 20:21',
    scene:'神開口說話的時候，百姓正在山下。山上雷轟、閃電、角聲不斷，還冒著煙，他們站得遠遠的，發著顫。而神說的第一句話不是任何一條要求——是「我是耶和華－你的神，曾將你從埃及地為奴之家領出來」。那十條，排在這句話後面。',
    q:'神開口，第一句是「我是耶和華－你的神，曾將你從埃及地為奴之家領出來」——先說我是誰、我帶你走過哪一段路，那十條排在這句話後面。你有沒有遇過這樣的順序：有人先讓你知道他站在你這邊、他為你做過什麼，然後才對你有所期待？還是你遇到的，多半是要求先來？',
    choices:[
      {k:'A', text:'有，我身邊就有這樣的人——先讓我知道他在，才提要求，這對我不難懂'},
      {k:'B', text:'我遇到的多半是要求先來，久了會一直覺得自己做得不夠'},
      {k:'C', text:'我不太在意順序，要求就是要求，做到就好'},
      {k:'D', text:'老實說那句我沒讀進去，我看到的就是一長串規定'}
    ],
    responses:{
      A:'身邊真的有人這樣待你，這件事本身就不容易。這一章的順序寫得很清楚：神開口的第一句不是任何一條要求，是「我是耶和華－你的神，曾將你從埃及地為奴之家領出來」——先說我是誰、我帶你走過什麼路，然後才是那十條。你已經在關係裡經驗過這種順序，所以你聽得懂它在說什麼。今天不必多做什麼，只對自己說一句、不用給別人聽：有人先站到我這邊，才對我有所要求，這件事我沒有當作理所當然。',
      B:'要求先來、關係後到的日子過久了，人會很自然地把自己換算成「我做到幾成」。這一章不是這樣開場的——十條誡命前面，神先說的是「曾將你從埃及地為奴之家領出來」；經文沒有寫他們是先做對了什麼才被領出來的，那件事發生在所有要求以前。你現在覺得自己做得不夠，這種累是真的，不是你想太多。今天可以問自己一個小一點的問題：這種「不夠」的感覺，最早是從誰、從哪一段日子開始的？',
      C:'把要求做到，是很實在的態度，也常常是最省事的活法。這一章倒是把順序擺得很明白：先有一句「我是耶和華－你的神，曾將你從埃及地為奴之家領出來」，然後才有那十條——條例不是憑空落下來的，它掛在一段已經發生過的事上面。你不在意順序，也可能是因為順序從來沒有幫上你的忙。今天可以做一件小事：挑一件你正在照做、卻從沒問過為什麼的事，跟身邊一個知道來龍去脈的人問一句——這件事當初是怎麼開始的？',
      D:'只看見一長串規定，這是很多人讀十誡時的第一個感覺，不用為此覺得抱歉。這一章裡連百姓自己都受不了——他們見雷轟、閃電、角聲、山上冒煙就都發顫，遠遠地站立，對摩西說「求你和我們說話，我們必聽；不要神和我們說話，恐怕我們死亡」。經文沒有責備他們站得遠，也沒有叫他們走近一點；摩西回的第一句是「不要懼怕」。今天什麼都不用做，只記下一句，不必說給誰聽：我今天讀不進去，我還在這裡。'
    },
    reflectionTitle:'先有一句',
    reflection:'十條誡命前面有一句話，讀的時候常常被跳過去：「我是耶和華－你的神，曾將你從埃及地為奴之家領出來。」神先說自己是誰，說他們是從哪裡出來的，然後才是那十條。條例不是憑空掉下來的規矩，它接在一段已經發生過的事後面。這一章的結尾也不是一幅壯闊的畫面——百姓聽見雷轟和角聲就都發顫，遠遠地站著，寧可請摩西代他們聽。摩西沒有責備他們，只說了「不要懼怕」，然後自己挨近神所在的幽暗之中。\n\n你有沒有過這樣的經驗——先接到要求，很久以後才知道對方是誰、他為什麼會這樣要求你？或者是相反的：有人先讓你知道他站在哪裡，你才聽得下他後來說的話。今天可以想一件正在壓著你的要求：它是誰給的？如果先把那條要求放到一邊，你和給你要求的那個人之間，已經有過什麼？想不出來也沒有關係，把「想不出來」也算一個答案。',
    baseItem:{emoji:'👣', name:'從為奴之家領出來', desc:'「我是耶和華－你的神，曾將你從埃及地為奴之家領出來。」', slot:'body'},
    bonusItem:{emoji:'🪨', name:'我必到那裡賜福', desc:'「凡記下我名的地方，我必到那裡賜福給你。」', slot:'hand'}
  },
  {
    chapter:'EXO21', sceneEmoji:'⚖️', readTime:5,
    guide:{
      intro:'這一章接在十誡後面，是神吩咐摩西在百姓面前所要立的典章，一條一條寫下來：奴僕服事六年、第七年可以自由出去，打人、打父母、拐帶人口的要怎麼處置，彼此相爭傷了人要怎麼賠，牛觸死了人、井口沒有遮蓋、牛傷了別人的牛又各歸誰。整章讀起來像一份很細的條文清單，而被寫進去的，多半是當時最沒有位置替自己說話的人——奴僕、婢女、受了傷躺在床上的人。',
      outline:[
        {nodes:'1-11節', text:'開頭一句「你在百姓面前所要立的典章是這樣」，接著第一條就是關於奴僕：買來的希伯來人服事六年，第七年可以自由，白白地出去；孤身來的孤身去，有妻的妻子同他出去。5-6 節記下另一種情形——奴僕若明說他愛主人和妻子兒女，不願意自由出去，主人就帶他到審判官那裡，靠近門框用錐子穿他的耳朵，他就永遠服事主人。7-11 節是人若賣女兒作婢女的條例，末了說若不向她行那三樣，她就可以不用錢贖，白白地出去。'},
        {nodes:'12-17節', text:'四條連在一起的重話：打人以致打死的、打父母的、拐帶人口的、咒罵父母的，都是「必要把他治死」。中間 13 節分出一種情形——不是埋伏著殺人的，神設下一個地方可以往那裡逃跑；14 節則說任意用詭計殺了鄰舍的，就是逃到壇那裡也當捉去。'},
        {nodes:'18-27節', text:'再往下是彼此相爭傷了人的算法：打得躺臥在床、後來能起來扶杖而出的，那打他的要賠他耽誤的工夫，並要將他全然醫好。20-25 節是用棍子打奴僕婢女、爭鬥中傷害有孕婦人的條文，以及「以命償命，以眼還眼，以牙還牙」那一串。26-27 節收在一個很具體的地方：打壞了奴僕或婢女的一隻眼，就要因他的眼放他去得以自由；打掉了一個牙，也是一樣。 ✦'},
        {nodes:'28-36節', text:'最後一段是物主的責任，一條一條把賠償算清楚：牛觸死人要用石頭打死那牛、牛主可算無罪；素來會觸人卻不拴著的，牛主也必治死或照所罰的贖命；人若敞著井口或挖井不遮蓋，有牲畜掉在裡頭，井主要拿錢賠還本主人；這人的牛傷了那人的牛，要賣了活牛平分價值，也要平分死牛。'}
      ],
      focus:'今天聚焦在 2 節和 26-27 節——第七年可以白白地出去，還有那隻眼睛、那顆牙齒被算成一個人可以走出去的理由。',
      hard:[
        '21:7-11「人若賣女兒作婢女」這幾節沒有討論這件事該不該發生，它寫的是主人被限制到哪裡：不喜歡她就要許她贖身、不可賣給外邦人、若選定給自己的兒子就當待她如同女兒、若另娶一個，那女子的吃食、衣服，並好合的事仍不可減少；三樣裡少了一樣，她就可以不用錢贖，白白地出去。',
        '21:24「以眼還眼，以牙還牙」常被單獨拿出來引用，但在這一章裡，它是接著 21:22-23 爭鬥中傷害有孕婦人的條文寫下來的，講的是審判官斷案時的尺度——賠的不可以多過所受的傷。讀的時候知道它原本長在哪一段裡就好。',
        '21:12-17 連著四條「必要把他治死」，經文把它們並排列出，沒有加任何解釋；21:20-21 用棍子打奴僕婢女的那兩節，歷來有不同的理解。這兩處讀過去就好，不用停在那裡替它算清楚。'
      ]
    },
    verse:'「人若打壞了他奴僕或是婢女的一隻眼，就要因他的眼放他去得以自由。」',
    verseRef:'—— 出埃及記 21:26',
    scene:'百姓剛在山下聽完那十句話，摩西又被叫上前去，接下來是一長串典章——「你在百姓面前所要立的典章是這樣」。排在最前面的不是敬拜的規矩，也不是節期，是一個被買來的人：他服事六年，第七年可以自由，白白地出去。再往下，條文一條一條落在很具體的人身上——被打傷躺在床上的人、被打壞一隻眼睛的僕人、被牛觸到的人。這些人在當時多半沒有替自己說話的位置，可是他們一個一個被寫進去了。',
    q:'這一章的條文，寫進去的多半是當時最沒有位置替自己說話的人——被買來的僕人、被打傷的人。他們的處境沒有因此變得容易，但有一條線被劃下來了。你有沒有待過那樣的位置——沒有規則保護你，事情怎麼算全看對方，你只能自己吞下去？',
    choices:[
      {k:'A', text:'我現在的位置還算穩，這種事離我有點遠'},
      {k:'B', text:'有，那種沒人管、只能自己吞的日子我太熟了'},
      {k:'C', text:'有過，但我習慣自己找方法撐住，去計較規則沒有用'},
      {k:'D', text:'老實說我不知道我算不算，我連怎麼講我的處境都說不清楚'}
    ],
    responses:{
      A:'離得遠是好事，不用勉強替自己找一個受過的傷來對號。這一章其實也不是寫給受傷的人拿來自我檢查的——它是寫給手上有權力的那一邊看的：主人可以做到哪裡、打傷了人要賠到什麼程度、牛主人知道自己的牛素來會觸人卻不拴著要負什麼責任。條文限制的，是能決定事情怎麼算的那一方。今天什麼都不用做，只在心裡記一句：我現在的位置是穩的，這件事本身值得停一下。',
      B:'「只能自己吞」這幾個字，通常是很多年累出來的。這一章沒有把那些人的委屈寫成一段故事，也沒有記下他們說了什麼、有沒有哭——經文只是把他們寫進條文裡：打壞了一隻眼，就要因他的眼放他去得以自由；打掉了一個牙，也是一樣。一顆牙齒，在那個時候被算成一個人可以走出去的理由。你吞下去的那些，不會因為沒有人看見就不算數。今天可以問自己一句：那件事裡，有沒有哪一句話是我一直沒有機會說出口的？',
      C:'自己找方法撐住，是在沒有人接住你的時候學會的本事。這一章一點都不浪漫，它整章都在算——耽誤的工夫要用錢賠補、要將他全然醫好、牛傷了牛要賣了活牛平分價值、井沒有遮蓋的要拿錢賠還本主人。經文沒有說忍下來比較屬靈，它是一條一條把該算的算清楚。你的撐住是真的，只是不一定所有事都得算在自己頭上。這禮拜有沒有一件事，是你可以先弄清楚「照規矩本來該怎麼算」，再決定要不要開口？',
      D:'說不清楚，不代表沒有發生。這一章的條文寫得極細——第七年、一隻眼、一個牙、耽誤的工夫、一口沒有遮蓋的井——細到讓人覺得，這些事本來就很容易被含糊過去，所以才要一條一條寫下來。你現在講不清楚，多半不是因為你遲鈍，是那個處境本來就是模糊的；而模糊對誰比較有利，你心裡其實隱約知道。今天不用整理出一個說法，只跟自己說一句：我講不清楚這件事，但我知道它讓我不舒服，這樣就夠了。'
    },
    reflectionTitle:'寫進去',
    reflection:'「你在百姓面前所要立的典章是這樣」——這一章開頭就這麼一句，然後是一條一條的條文。排在最前面的不是敬拜的規矩，是一個被買來的人：他服事六年，第七年可以自由，白白地出去。再往下，是打傷了人要賠他耽誤的工夫、要將他全然醫好；是打壞了僕人的一隻眼、打掉了一個牙，就要放他去得以自由。這一章沒有討論這些做法本身該不該存在，它做的是另一件事——把「可以做到哪裡」寫下來，而那條線，落在當時最沒有聲音的人身上。\n\n你有沒有一個地方，是沒有人替你劃線的？可能是一段關係、一個位置，或是一件你一直說不上來哪裡不對、卻總是讓你先退一步的事。今天不用替它下定論，也不用馬上決定要怎麼辦。可以問自己一個小一點的問題：在那件事裡，如果有一條線，我希望它劃在哪裡？把那條線寫下來，就寫一句，不用給任何人看。',
    baseItem:{emoji:'🕊️', name:'第七年的自由', desc:'「第七年他可以自由，白白地出去。」', slot:'hat'},
    bonusItem:{emoji:'🩹', name:'全然醫好', desc:'「若再能起來扶杖而出，那打他的可算無罪；但要將他耽誤的工夫用錢賠補，並要將他全然醫好。」', slot:'hand'}
  },
  {
    chapter:'EXO22', sceneEmoji:'🧥', readTime:5,
    guide:{
      intro:'這一章接著上一章，還是一條一條的條例。前半段講賠償：偷了牛羊要賠幾倍、牲畜吃了別人的田要賠、火燒了別人的禾捆要賠，東西寄放在鄰舍家裡卻不見了算誰的，借來的牲畜受了傷又算誰的。後半段轉到另一類條例，中間有幾條把最容易被欺負的人寫了進來——寄居的、寡婦、孤兒、借錢的窮人，還有那個只剩一件衣服的人。',
      outline:[
        {nodes:'1-15節', text:'賠償的條例。偷牛羊的要以五牛賠一牛、四羊賠一羊；所偷的牲畜若仍在他手下存活，就要加倍賠還。放牲畜去吃了別人的田、點火燒了別人堆積的禾捆，都要賠。銀錢家具寄放在鄰舍家裡卻被偷走、寄養的牲畜死了傷了被趕走了、向鄰舍借的東西受了傷——每一種情形分開處理：誰要賠、誰不必賠、找不到賊的時候要到審判官面前，寫得很細。'},
        {nodes:'16-20節', text:'轉入另一類條例。先是引誘沒有受聘的處女的人，總要交出聘禮娶她為妻；女子的父親決不肯將女子給他，就要按處女的聘禮交出錢來。接著是三條最重的判決：行邪術的女人、與獸淫合的、祭祀別神的。這幾節歷來有不同的理解。'},
        {nodes:'21-27節', text:'語氣在這裡換了。不可虧負欺壓寄居的，因為「你們在埃及地也作過寄居的」；不可苦待寡婦和孤兒，若是苦待他們一點，神說「他們向我一哀求，我總要聽他們的哀聲」，接著是發烈怒的話。借錢給同住的窮人不可如放債的取利；拿了鄰舍的衣服作當頭，必在日落以先歸還他——因為他只有這一件當蓋頭，是他蓋身的衣服。 ✦'},
        {nodes:'28-31節', text:'最後幾條：不可毀謗神，也不可毀謗百姓的官長；莊稼中的穀和酒醡中滴出來的酒要拿來獻上，不可遲延，頭生的兒子要歸給神，牛羊頭生的七天當跟著母、第八天也要歸給神；田間被野獸撕裂的牲畜的肉不可吃，要丟給狗吃。'}
      ],
      focus:'今天聚焦在22-23節和26-27節——寡婦孤兒哀求的時候，神說「我總要聽他們的哀聲」；還有那件被拿去作當頭的衣服，日落以先要還回去，因為那個人只有這一件。',
      hard:[
        '整章都是法律條文，讀起來像在翻一本判例集，很容易失去焦點。一個讀法是先看每一條在保護誰、限制誰：五牛賠一牛限制的是偷的人，日落以先歸還限制的是收當頭的人，這些條文寫的多半是「有權的那一方不可以做到什麼地步」。',
        '22:18-20 是三條最重的判決——行邪術的女人、與獸淫合的、祭祀別神的。這幾節歷來有不同的理解，這裡只照經文記下有這幾條，不展開任何一說。',
        '22:23-24 兩句是連在一起的：「我總要聽他們的哀聲」後面緊接著「並要發烈怒，用刀殺你們」。經文把聽見哀聲和動怒寫成同一件事的兩面，不用替它調和。'
      ]
    },
    verse:'「他們向我一哀求，我總要聽他們的哀聲」',
    verseRef:'—— 出埃及記 22:23',
    scene:'這一章大部分是條文，一條一條，語氣平平：誰賠幾倍、誰不必賠、找不到賊要到哪裡去。讀到二十二節的時候，句子忽然換了人稱——不再是「他就要賠還」，而是神自己出聲：「他們向我一哀求，我總要聽他們的哀聲」。再往下幾節，講到收窮人的衣服作當頭，神說出一句很具體的話：那件衣服是他蓋身的，「若是沒有，他拿甚麼睡覺呢？」整章條文裡，這幾句是神說到自己會做什麼的地方。',
    q:'在這一整章的條文中間，神說到自己會做什麼：哀聲他會聽，只剩一件衣服的人他放在心上。你有沒有過那種時候——手上什麼都不剩了，或是有人一直在跟你要一樣你給不出來的東西？',
    choices:[
      {k:'A', text:'我現在手上還過得去，讀這幾條沒有特別想到自己'},
      {k:'B', text:'有，被人一直追著要的那種感覺，我到現在想起來還會胃緊'},
      {k:'C', text:'有過，我通常先把欠多少、怎麼還算清楚，情緒的部分放後面'},
      {k:'D', text:'老實說我不知道神有沒有在聽，我哀求過，沒有感覺被聽見'}
    ],
    responses:{
      A:'手上還過得去的時候，讀這一章比較像在讀別人的事。這幾條寫的正是這種位置的人——有東西可以借出去的人、有能力收當頭的人、田裡有莊稼的人。條文沒有稱讚他們，也沒有指責他們，只是把界線畫出來：日落以先要把衣服還回去，因為那件衣服是別人晚上蓋身用的。你正好站在還有餘的那一邊，這禮拜有沒有一個你知道正被追著要錢、要交代、要答覆的人？可以只傳一句：這幾天我有空，要陪你去、要幫你打電話，說一聲就好。',
      B:'被人一直追著要，身體會先記得——胃緊、手心冒汗，電話一響就想躲。這幾節有一個很少見的地方：它沒有把哀求的人寫成不夠努力，也沒有交代他是怎麼窮到只剩一件衣服的，經文一句都沒有解釋他的處境是怎麼來的。它只說了一件事——「他哀求我，我就應允」。你現在想起來還會胃緊，那不是你太脆弱，是那段日子真的重。今天可以對自己說一句：那時候是我一個人扛著的，我撐過來了，那不是我活該。',
      C:'先算清楚、把數字擺出來，這是很實在的能力。這一章前半段也是這樣做事的：偷牛賠五牛、偷羊賠四羊、本主同在一處就不必賠——一條一條，情緒不多。可是到了寡婦孤兒和那件當頭的衣服，語氣換了：神說「我總要聽他們的哀聲」，理由是那人只有這一件，晚上要拿它蓋身。算得清的部分條文算得很清楚，算不清的部分神說他聽見。今天留一個問題給自己：我算得最清楚的那件事裡面，有沒有一塊是算不出來、我一直繞開不看的？',
      D:'哀求過、卻沒有感覺被聽見，這種話不容易說出口。這幾節沒有寫神多久會回應，也沒有寫哀聲上去以後會發生什麼、什麼時候發生——經文只記下「我總要聽他們的哀聲」這一句，後面接的是發烈怒的話，沒有給任何時間表。所以你現在感覺不到，跟這句話是不是真的，經文並沒有把這兩件事綁在一起。今天什麼都不用做，只把一件事記下來，不用給誰看：我哀求過了。'
    },
    reflectionTitle:'只剩一件',
    reflection:'這一章從頭到尾是條文。前半段算的是賠償——五牛賠一牛、四羊賠一羊，牲畜吃了別人的田要賠、火燒了禾捆要賠，寄放的東西不見了誰負責、借來的東西壞了誰負責，一條一條，語氣很平。讀到二十二節，句子換了人稱：不再是「他就要賠還」，是神自己說話——不可苦待寡婦和孤兒，若是苦待他們一點，「他們向我一哀求，我總要聽他們的哀聲」。再往下，講到收窮人的衣服作當頭，神說那件衣服是他蓋身的，「若是沒有，他拿甚麼睡覺呢？」一件衣服這麼小的事，被寫進了條例裡。\n\n今天只做一件事：用一個詞形容你今天讀到的這位神，然後寫一句你想對一個正在被追討的人說的話——可能是還不出錢的人、被要求交代的人，也可能是你自己。',
    baseItem:{emoji:'🍇', name:'田間上好的', desc:'「人若在田間或在葡萄園裡放牲畜，任憑牲畜上別人的田裡去吃，就必拿自己田間上好的和葡萄園上好的賠還。」', slot:'bg'},
    bonusItem:{emoji:'👕', name:'蓋身的衣服', desc:'「因他只有這一件當蓋頭，是他蓋身的衣服，若是沒有，他拿甚麼睡覺呢？他哀求我，我就應允，因為我是有恩惠的。」', slot:'body'}
  },
  {
    chapter:'EXO23', sceneEmoji:'🚶', readTime:5,
    guide:{
      intro:'這一章接在前面的律法之後，是一連串具體的規矩：怎麼作見證、怎麼待仇敵的牲畜、怎麼待窮人和寄居的人。中間插入安息年、安息日、三大節期的條例，最後神應許差遣使者在他們前面，帶他們進到將要承受的地方。',
      outline:[
        {nodes:'1-9節', text:'不可隨夥佈散謠言、不可作偽證，也不可在爭訟的事上偏護窮人或屈枉正直；遇見仇敵的牛驢失迷了路要牽回來，看見恨你的人的驢壓在重馱之下要一同抬開；不可欺壓寄居的，因為你們在埃及地作過寄居的，知道寄居的心。 ✦'},
        {nodes:'10-13節', text:'六年耕種田地，第七年要叫地歇息，使民中的窮人和野獸都有吃的；六日做工，第七日安息，使牛、驢、婢女的兒子和寄居的都可以舒暢；別神的名不可提，也不可從口中傳說。'},
        {nodes:'14-19節', text:'一年三次要向耶和華守節：除酵節、收割節、收藏節，一切男丁都要朝見主耶和華；後面還有幾條獻祭與初熟之物的細則。'},
        {nodes:'20-33節', text:'神應許差遣使者在他們前面，在路上保護、領他們到所預備的地方；若聽從他的話，神就與他們同仇敵愾。使者要領他們到迦南各族那裡，神說不是一年之內、是漸漸地把那些民族從他們面前趕出去，直到人數加多、承受那地為業；末了吩咐不可與他們或他們的神立約。'}
      ],
      focus:'今天聚焦在9節——「不可欺壓寄居的；因為你們在埃及地作過寄居的，知道寄居的心。」',
      hard:[
        '23:10-13 安息年、安息日一句帶過：地跟人一樣要歇——連牛驢、婢女的兒子、寄居的都在放假的名單裡。',
        '23:14-19 三大節期（除酵節、收割節、收藏節）是刻在年曆上的定期聚集，細則不少，一句帶過即可，不是本章重點。'
      ]
    },
    verse:'「不可欺壓寄居的；因為你們在埃及地作過寄居的，知道寄居的心。」',
    verseRef:'—— 出埃及記 23:9',
    scene:'這段律法把很具體的場景擺在一起：怎麼作見證、怎麼待仇敵的牲畜、怎麼待窮人。中間有一句不是規矩，是理由——不可欺壓寄居的，因為你們自己也曾經是寄居的，知道那是什麼滋味。後面還應許要領他們進那地，卻說不是一年之內就把人趕出去，是漸漸地。',
    q:'經文說「你們在埃及地作過寄居的，知道寄居的心」——不是在講道理，是在講你自己也懂那種感覺。你有沒有一段日子，是在一個地方沒有根、看人臉色、不確定自己算不算數？那種心情，你現在還認不認得？',
    choices:[
      {k:'A', text:'有，我認得那種心，現在遇到處在同樣位置的人我會多留意一下'},
      {k:'B', text:'有，可是這幾年反而讓我變得比較沒耐性去體諒別人的難處'},
      {k:'C', text:'我沒有那種被排除在外的經驗，比較難真的感同身受'},
      {k:'D', text:'老實說我現在自己都自身難保，沒有餘力管別人的心情'}
    ],
    responses:{
      A:'知道那種心，是很難得的本事——不是聽別人講出來的道理，是自己走過。這一章沒有停在情感上多說什麼，它把「知道寄居的心」直接接到具體規矩上：仇敵的牛驢迷路要牽回來，恨你的人的驢壓在重馱下要一同抬開。經文沒有說「等你原諒了對方再去做」，它把動作放在感受前面。你已經懂那種心情，這禮拜遇到一個處境類似的人，可以在心裡對自己說一句話：我認得這種感覺，所以我可以多站一下。',
      B:'耐性用久了會磨損，這是真的，不是你不夠愛人。這一章把「知道寄居的心」放在一堆具體的規矩中間，不是要人單靠情感撐著——不可隨夥佈散謠言、不可在爭訟上偏行，都是可以照著做的行為，不需要每次都先生出感覺才能動。你現在覺得自己麻木一點，不代表你就不再是那個懂的人。今天可以問自己一句：如果我現在做不出貼心，我還做得出來哪一件具體、不需要靠感覺撐著的小事？',
      C:'沒有那種經驗，不代表你就沒有辦法懂。這一章其實也沒有要求先有相同的遭遇才能守規矩——它把「不可偏護窮人」「不可在爭訟上屈枉正直」寫成可以直接照做的行為，經文說的是知道那種心的人要記得牽回仇敵的牛驢，沒有說沒經歷過的人就不用管別人的處境。你可以從觀察開始：這禮拜留意一個身邊處境跟你很不一樣的人，不急著懂他的感受，先問一句——他現在需要的是什麼？',
      D:'自身難保的時候，連多看別人一眼都是奢侈，這不是冷漠。這一章寫的規矩很多，但沒有一條是「你必須先把自己顧好才能開始」——律法對窮人、寄居的、連牛驢都有安排，卻沒有一句是關於「你先要有餘力」。你現在沒有餘力，不代表你以後也沒有，也不代表你不算數。今天不用管別人的心情，只記一件事：我現在自己也在苦裡，這是真的，不是我的錯。'
    },
    reflectionTitle:'寄居的心',
    reflection:'這一章把很多具體的規矩放在一起——怎麼作見證、怎麼待仇敵的牲畜、怎麼待窮人，安息年、安息日、三大節期的條例也夾在裡面。但9節那一句最特別：「不可欺壓寄居的；因為你們在埃及地作過寄居的，知道寄居的心。」神沒有說「你們應該同情寄居的人」，說的是「你們知道」——好像在提醒他們，這件事他們其實已經懂，不是要重新學。\n\n你有沒有一段日子活得像個寄居的人——在一個地方沒有根、要看人臉色、不確定自己算不算數？那段日子教會你的東西，可能到現在都還在。今天可以想一個人，他現在正處在你當年那種位置，你不必做什麼大事，只要想一想：我現在認不認得出那種心情？',
    baseItem:{emoji:'🧭', name:'在你前面的使者', desc:'「看哪，我差遣使者在你前面，在路上保護你，領你到我所預備的地方去。」', slot:'hat'},
    bonusItem:{emoji:'🌾', name:'窮人有吃的', desc:'「只是第七年要叫地歇息，不耕不種，使你民中的窮人有吃的；他們所剩下的，野獸可以吃。」', slot:'body'}
  },
  {
    chapter:'EXO24', sceneEmoji:'☁️', readTime:4,
    guide:{
      intro:'這一章分兩段：先是山下的立約儀式，摩西宣讀命令典章，百姓齊聲應允遵行，血一半灑在壇上、一半灑在百姓身上；接著摩西、亞倫、拿答、亞比戶和七十位長老一起上山，看見了神，又吃又喝。儀式結束後，摩西再往山裡去，進入雲中，一去四十晝夜。',
      outline:[
        {nodes:'1-2節', text:'耶和華吩咐摩西，要他和亞倫、拿答、亞比戶並以色列長老中的七十人上山，遠遠地下拜；只有摩西可以親近耶和華，其他人不可親近，百姓也不可一同上來。'},
        {nodes:'3-8節', text:'摩西下山，把耶和華的命令典章都述說給百姓聽，眾百姓齊聲說「耶和華所吩咐的，我們都必遵行」。摩西清早築了一座壇，按十二支派立十二根柱子，獻了燔祭和平安祭；他把血一半盛在盆中，一半灑在壇上；又把約書念給百姓聽，百姓再次應允；然後把盆裡的血灑在百姓身上，說這是立約的憑據。'},
        {nodes:'9-11節', text:'摩西、亞倫、拿答、亞比戶並七十位長老都上了山，看見以色列的神——他腳下彷彿有平鋪的藍寶石，如同天色明淨；他的手沒有向這些尊者伸出加害，他們就在山上觀看神，又吃又喝。 ✦'},
        {nodes:'12-14節', text:'耶和華對摩西說，要他上山來，領受石版和神所寫的律法誡命，好教訓百姓。摩西和幫手約書亞起來上了神的山，臨走前吩咐長老在山下等著，有亞倫、戶珥同在，凡有爭訟的可以就近他們去。'},
        {nodes:'15-18節', text:'摩西上了山，雲彩把山遮蓋，耶和華的榮耀停在西奈山上，雲彩遮山六天，第七天他才從雲中召摩西；耶和華的榮耀在山頂上，在以色列人眼前形狀如烈火。摩西進入雲中，上了山，在山上四十晝夜。'}
      ],
      focus:'今天聚焦在9-11節——七十位長老和摩西他們一起上山，看見了神，又吃又喝；還有16節，看完之後是雲彩遮山六天的等候。',
      hard:[
        '24:6-8 摩西把血一半灑在壇上、一半灑在百姓身上，這是古代立約儀式的做法，經文自己說明了用意——「這是立約的血，是耶和華……立約的憑據」，不是懲罰或傷害的畫面。'
      ]
    },
    verse:'「他的手不加害在以色列的尊者身上。他們觀看神；他們又吃又喝。」',
    verseRef:'—— 出埃及記 24:11',
    scene:'我是那天上山的七十個長老之一。我們看見以色列的神，他腳下彷彿有平鋪的藍寶石，天色一樣明淨；他沒有向我們這些人伸手加害，我們就在山上，又吃又喝，像平常一頓飯那樣自然地吃了。後來摩西又往山裡去，雲彩把山遮住，一連六天，我們只能在山下等，不知道要等到什麼時候。',
    q:'那天他們在山上看見神，又吃又喝——不是什麼特別的儀式，就是很平常地吃了一頓飯。可是接下來，雲彩把山遮住，一連六天，沒有人知道要等多久。你有沒有過那種時候——某一刻你很確定神在，後來卻是很長一段等待，什麼都沒有發生？',
    choices:[
      {k:'A', text:'有，那種等我已經很習慣了，不太覺得難熬'},
      {k:'B', text:'有，可是等待的時候我很容易開始懷疑，那一刻是不是自己想太多'},
      {k:'C', text:'我通常會找點事做讓自己撐過那段等待，不會一直想著要等多久'},
      {k:'D', text:'老實說我不確定自己有沒有那種「很確定神在」的時刻，可能有我沒認出來'}
    ],
    responses:{
      A:'一直很習慣等待的人，通常是因為經歷過太多次「等」了，早就練出這個本事。這一章也沒有把那六天寫得很戲劇化——雲彩遮山，第七天才召摩西，經文就這樣平平地記了一句，沒有解釋為什麼要等那麼久。你的習慣不是麻木，是走過的路留下來的。這禮拜，有沒有一個也在等消息的人，你可以主動找他吃頓飯，或傳一句話問他：這幾天還好嗎？',
      B:'很確定的那一刻，後來被懷疑一點一點沖淡，是很常見的事。這一章寫「他們觀看神，又吃又喝」，是很篤定的畫面，可是接下來的六天，經文完全沒有寫他們心裡在想什麼——沒有寫他們心慌，也沒有寫他們安穩，就是雲彩擋著，什麼都沒發生。你會懷疑，不代表那一刻是假的。今天可以做一件事：把那個讓你確定神在的時刻寫下來，就算現在懷疑，先留住它。',
      C:'找點事做讓自己撐過等待，是很務實的作法。這一章的等，是外面等的人完全看不到山裡在發生什麼——雲彩遮著，連摩西自己也是進了雲裡才走進四十晝夜。找事做不是逃避，是讓自己在看不見的時候還能往前走一步。今天可以做的一件小事：挑一件你一直想做、卻被「等消息」拖住的事，現在先做那一步。',
      D:'不確定自己有沒有「很確定神在」的時刻，不代表你比別人少了什麼。這一章裡那七十個長老看見的，是「他的手不加害在以色列的尊者身上」——他們看見的重點不是自己夠不夠格，是神沒有動手。你不需要先確認自己有過那種畫面，才能往下走。今天不用勉強自己想出一個答案，只要問自己一句：如果神今天在，我會希望他先跟我說哪一句話？'
    },
    reflectionTitle:'看見之後',
    reflection:'摩西下山向百姓宣讀耶和華的命令典章，百姓齊聲應允遵行；他築了壇，獻了祭，把血一半灑在壇上、一半灑在百姓身上，宣告這是立約的憑據。接著他和亞倫、拿答、亞比戶，並七十位長老一起上了山，看見以色列的神——他腳下彷彿有平鋪的藍寶石，天色一樣明淨；他沒有向這些尊者伸手加害，他們就在山上，又吃又喝。看完了、吃完了，摩西又往山裡去，雲彩把山遮住，一連六天，山下的人只能等，直到第七天才聽見耶和華從雲中召摩西。\n\n你有沒有一個時刻，像那七十個長老一樣，確定神就在那裡，清楚得像一頓飯那樣真實？後來呢——那個確定有沒有被接下來很長的等待沖淡？這禮拜，如果你願意，找一個時間把那個時刻寫下來，不是為了證明什麼，只是留住它；然後問自己一句：現在這段等待裡，我還記得那個時刻嗎？',
    baseItem:{emoji:'📜', name:'所念的約書', desc:'「又將約書念給百姓聽。」', slot:'hand'},
    bonusItem:{emoji:'💎', name:'腳下的藍寶石', desc:'「他們看見以色列的神，他腳下彷彿有平鋪的藍寶石，如同天色明淨。」', slot:'bg'}
  },
  {
    chapter:'EXO25', sceneEmoji:'🕎', readTime:5,
    guide:{
      intro:'這一章，神在西奈山上開始對摩西交代一件事：他要住在以色列人中間，所以要造一座聖所。整章先是招募禮物，再一件一件列出裡面的傢具——櫃、桌子、燈臺。裡頭尺寸和材料很多，但整章的方向只有一個：神要有一個地方，可以和他的百姓相會。',
      outline:[
        {nodes:'1-9節', text:'耶和華吩咐摩西，告訴以色列人送禮物來，金、銀、銅、各色線、皮、木、油、香料和寶石都在清單上，只收「凡甘心樂意的」。接著說明用途：「又當為我造聖所，使我可以住在他們中間」，帳幕和器具都要照他指示的樣式。 ✦'},
        {nodes:'10-16節', text:'用皂莢木做一個櫃，裡外包上精金，四腳安四個金環，穿上槓子好抬著走；槓子要常在環內，不可抽出來。神要賜給摩西的法版，要放進這個櫃裡。'},
        {nodes:'17-22節', text:'用精金做施恩座，兩頭各有一個錘出來的基路伯，張著翅膀，臉對臉朝著施恩座。神說：「我要在那裏與你相會」，又要從二基路伯中間，把要傳給以色列人的話告訴摩西。 ✦'},
        {nodes:'23-30節', text:'再做一張包金的桌子，同樣有金環和槓子，桌上有盤子、調羹、奠酒的爵和瓶，並且「在我面前，常擺陳設餅」。'},
        {nodes:'31-40節', text:'用一塊精金錘出一個燈臺，兩旁各三個枝子，上有杏花形狀的杯、球和花，共七個燈盞，祭司要點這燈。最後一節再提醒一次：要照著在山上指示的樣式做。'}
      ],
      focus:'今天聚焦在8節和22節——神要住在他們中間，並且約定在施恩座那裡與摩西相會。',
      hard:[
        '25:10-39 的長、寬、高都以「肘」計，不用換算成公分，也不用記數字；讀的時候留意這一章用什麼材料就夠了。',
        '施恩座、基路伯、陳設餅、燈臺這些名字很陌生，不用逐一弄懂，只要抓住一件事：這些都是神要住的地方裡面的傢具。'
      ]
    },
    verse:'「又當為我造聖所，使我可以住在他們中間。」',
    verseRef:'—— 出埃及記 25:8',
    scene:'以色列人剛在西奈山下安營，摩西上山，神開口說的第一件事，是要他們送禮物來——不是硬性收取，是「凡甘心樂意的」才收。接著神說，他要一個聖所，好住在他們中間。然後他說了一個約定：在那個櫃上的施恩座那裡，「我要在那裏與你相會」。',
    q:'神先說他要住在他們中間，再說他會在哪一個地方，和摩西相會。這是一個固定的約定——去那裡，就找得到他。你有沒有過這樣的約定：有人和你說好一個固定的地方或時間，讓你知道去那裡就找得到他？',
    choices:[
      {k:'A', text:'有，我有個固定會去見的地方或人，這對我不難，一直都是這樣'},
      {k:'B', text:'有，只是時間快到的時候，我常常有點緊張，不知道見面要說什麼'},
      {k:'C', text:'我比較想知道，為什麼一定要約在固定的地方，隨時找不是更方便嗎'},
      {k:'D', text:'老實說我沒有這樣的約定，也不確定自己想不想要有'}
    ],
    responses:{
      A:'有一個固定的地方、固定的時間可以去，是很踏實的事。這一章也沒有把「相會」寫得很戲劇化：神只說了一句「我要在那裏與你相會」，然後交代那裡要用什麼木頭、包什麼金。經文沒有寫那天會說什麼，只寫了約好的地方。你已經習慣了的那種安穩，不用特別說成什麼。今天只要對自己說一句：「這個固定的約定，我是真的有的。」',
      B:'快到時間就緊張、不知道要說什麼，其實很像要去見一個很在意的人。這一章寫神約了摩西相會，也只寫了一句，之後是「從二基路伯中間，和你說我所要吩咐你傳給以色列人的一切事」——經文把重點放在神要開口說，沒有寫摩西要準備好什麼話。所以你不用先想好台詞。下次那個時間快到，可以在去之前先對那個人說一句：「我今天可能不太會說，但我會來。」',
      C:'想先問清楚為什麼要固定，是很誠實的問題。這一章也沒有解釋原因：經文只說「我要在那裏與你相會」，還有「使我可以住在他們中間」，沒有寫為什麼偏偏是這個櫃、這個地方。可以確定的是，這是神自己開的約，不是人去找他才有的。今天可以做一件小事：想想你生活裡有一個固定的時間或地方，讓某個人隨時找得到你，把它寫下來，一句就好。',
      D:'沒有這樣的約定，也不確定想不想要，這個誠實我聽見了。這一章裡，先開口的是神，「又當為我造聖所，使我可以住在他們中間」，經文裡沒有條件說人要先準備好什麼心情才算數。你不需要今天就決定要不要有一個固定的地方。只要對自己說一句：「我不確定，但我今天先讀了這一章。」說完這一句就夠了。'
    },
    reflectionTitle:'相會之處',
    reflection:'神在西奈山上先說了兩件事：一是「凡甘心樂意的」可以送禮物來，二是要造一座聖所，好讓他住在他們中間。接著他一件一件交代裡面的傢具：包金的櫃，上面有施恩座，兩個基路伯張翅對臉；一張擺陳設餅的桌子；一個用整塊精金錘出來的燈臺，七個燈盞要點著。神說，他要在櫃上的施恩座那裡與摩西相會，從二基路伯中間，把要吩咐的話說出來。尺寸和材料寫得很細，每一件都要照著在山上指示的樣式。\n\n你有沒有一個地方或一個時間，是你知道去了就找得到某個人的？那個約定是誰先開口的？你通常在那裡會想說什麼，又有什麼是你不太想說的？這禮拜，如果你願意，寫下那個地方或時間，再寫一句：我通常在那裡會想說什麼，或者不想說什麼。',
    baseItem:{emoji:'🫓', name:'常擺的陳設餅', desc:'「又要在桌子上，在我面前，常擺陳設餅。」', slot:'hand'},
    bonusItem:{emoji:'🎁', name:'甘心的禮物', desc:'「你告訴以色列人當為我送禮物來；凡甘心樂意的，你們就可以收下歸我。」', slot:'hat'}
  },
  {
    chapter:'EXO26', sceneEmoji:'🪡', readTime:5,
    guide:{
      intro:'這一章是帳幕的施工說明：先是用細麻和彩線織成的十幅幔子，外面再蓋山羊毛的罩棚，接著是豎板、銀座、閂，最後是內裡的幔子和門簾。全章每一樣東西都寫了材料、數目和做法，中間只有一句點明依據：要照著神在山上指示的樣式。',
      outline:[
        {nodes:'1-14節', text:'十幅細麻彩線的幔子分成兩組，各五幅相連，用五十個鈕扣和金鉤連成一個帳幕；上面再用十一幅山羊毛幔子作罩棚，用銅鉤相連，最外面蓋染紅的公羊皮和海狗皮。'},
        {nodes:'15-25節', text:'用皂莢木做豎板，每塊長十肘、寬一肘半，各有兩榫；南面二十塊、北面二十塊、後面六塊加拐角兩塊，每塊板底下有兩個銀座承接。'},
        {nodes:'26-29節', text:'皂莢木做的閂，每一面五根，穿過板上的金環，板和閂都用金子包裹。'},
        {nodes:'30節', text:'一句總結：要照著在山上指示你的樣式立起帳幕。 ✦'},
        {nodes:'31-37節', text:'另用藍、紫、朱紅線和細麻織一道繡著基路伯的幔子，掛在四根包金的柱子上，經文說這幔子把聖所和至聖所隔開；法櫃安在幔子內，桌子和燈臺安在幔子外；帳幕的門口另有繡花的門簾，掛在五根柱子上。'}
      ],
      focus:'今天聚焦在30節——全章幾十處尺寸與做法之間，只有這一節交代了依據：照著在山上指示的樣式。',
      hard:[
        '尺寸、數目、材料（肘、鈕扣、銀座）不用記，也不用換算；讀的時候看它們一板一眼、一層一層往下排就好。',
        '1-14節與15-29節的結構相近，各自把「這邊怎麼做、那邊也照樣做」說了兩次，重複是這類文字本來的寫法，不是你漏看了什麼。',
        '幔子、罩棚、板、閂、座這些陌生名詞，只要抓住一件事：這是一座可以拆裝、搬動的帳幕，每個零件都有指定的材料與位置。'
      ]
    },
    verse:'「要照著在山上指示你的樣式立起帳幕。」',
    verseRef:'—— 出埃及記 26:30',
    scene:'摩西在山上領受的話，這一章幾乎都是尺寸和做法。幔子要長二十八肘、寬四肘，十幅「都要一樣的尺寸」；板要有兩榫，銀座要有兩卯，連鈕扣也要「兩兩相對」。中間只有一句交代依據：要照著在山上指示的樣式立起帳幕。',
    q:'這一章從頭到尾都是「要這樣做、要照樣做」，連鈕扣都規定好了數目，沒有留下自己發揮的地方。你有沒有做過這樣的一件事——完全照著別人給的樣式、一板一眼做完，沒有自己改動的空間？',
    choices:[
      {k:'A', text:'做過，照著做我不覺得怎樣，跟著步驟走反而輕鬆'},
      {k:'B', text:'做過，而且做到一半會有點悶，覺得自己只是在照辦'},
      {k:'C', text:'做過，我會想先知道為什麼要這樣，不然很難安心照做'},
      {k:'D', text:'老實說我不確定自己能不能做到，要一板一眼我怕會出錯'}
    ],
    responses:{
      A:'照著樣式做、不覺得有什麼，這是很實在的一種習慣。這一章也沒有要人在每個鈕扣上掙扎——經文只寫了怎麼做，沒有寫做的人當時心裡想什麼，也沒有說這樣做是輕鬆還是辛苦。你這種不計較的態度，本身就是一種穩當。今天只要在心裡記下一句：「這種照著做的事，我做得還算自在。」記下來就夠了。',
      B:'做到一半覺得悶，是很多人做規定好的事都會有的感覺。這一章幾十個鈕扣、板和銀座一路寫下來，經文確實沒有給任何人發揮的空間；可是第一節也提到「巧匠的手工」繡上基路伯，樣式規定了，手工還是要人來做。悶的時候，可以對身邊的人說一句：「這件事我做得有點悶，但我會做完。」說出口，悶就有人知道。',
      C:'想知道為什麼，是想把事情做對的人才會問的。這一章只有一句交代依據：「照著在山上指示你的樣式」，其餘的尺寸和數目，經文沒有一一解釋原因，就是照著寫。想問為什麼，不代表不願意照做。下次遇到那種一板一眼的事，可以直接問交代的人一句：「這一步為什麼要這樣？」問清楚再做，也是一種認真。',
      D:'怕出錯、不確定做不做得到，是很誠實的話。這一章的要求密密麻麻，經文也沒有說這些要由一個人在一天內全部記住、做完；它只是把樣式一件一件寫下來。你不用現在就判斷自己能不能做到那種程度。如果手上正有一件這樣的事，今天先挑它最小的一個步驟，只做那一步，其餘的明天再看。'
    },
    reflectionTitle:'照著樣式',
    reflection:'這一章記的是帳幕的搭建方式：十幅細麻彩線的幔子，上面蓋山羊毛的罩棚，下面是皂莢木的豎板、銀座和金環包裹的閂，內裡有一道繡著基路伯的幔子，門口另有繡花的門簾。每一樣都寫了材料、尺寸和數目，連「兩兩相對」的鈕扣、板底下的銀座，都沒有省略。全章只有第三十節交代了依據：要照著神在山上指示摩西的樣式，把帳幕立起來。\n\n寫一句：上一次你完全照著別人給的樣式做完一件事，做完的那一刻是什麼感覺？',
    baseItem:{emoji:'🧶', name:'繡花的門簾', desc:'「你要拿藍色、紫色、朱紅色線，和撚的細麻，用繡花的手工織帳幕的門簾。」', slot:'body'},
    bonusItem:{emoji:'🛖', name:'罩棚的頂蓋', desc:'「又要用染紅的公羊皮做罩棚的蓋；再用海狗皮做一層罩棚上的頂蓋。」', slot:'bg'}
  },
  {
    chapter:'EXO27', sceneEmoji:'🪔', readTime:3,
    guide:{
      intro:'這一章接著上一章的器具，講會幕前院的銅壇和圍著帳幕的院子：壇怎麼做、帷子和柱子怎麼立，都是尺寸和材料。最後兩節轉到一件很小的事——燈要常常點著，亞倫和他的兒子從晚上到早晨，在耶和華面前經理這燈。',
      outline:[
        {nodes:'1-8節', text:'用皂莢木做一座四方的壇，長五肘、寬五肘、高三肘，四個角與壇連成一塊，整座用銅包裹；盆、鏟子、盤子、肉鍤子、火鼎都用銅做，兩旁穿槓用來抬壇。末了說，壇都照著在山上指示的樣式做。'},
        {nodes:'9-19節', text:'做帳幕的院子：南北兩面各用撚的細麻做帷子，長一百肘，西面寬五十肘，東面是門，門簾用藍、紫、朱紅色線和細麻繡花織成。柱子上的鉤子和杆子用銀做，帶卯的座用銅做，院子裡一切的橛子都用銅做。'},
        {nodes:'20-21節', text:'耶和華吩咐以色列人，把為點燈搗成的清橄欖油拿來，使燈常常點著。亞倫和他的兒子，要在會幕中法櫃前的幔外，從晚上到早晨，在耶和華面前經理這燈；這要作以色列人世世代代永遠的定例。 ✦'}
      ],
      focus:'今天聚焦在20-21節——全章最短的兩節，講的是從晚上到早晨有人經理那盞燈。',
      hard:[
        '27:1-19 銅壇和院子的尺寸、柱子與座的數目不用記，南面和北面的描述幾乎一字不差重複，讀的時候看出「這是一座壇、一個圍起來的院子」就夠了。',
        '陌生器物名（盆、鏟子、肉鍤子、火鼎、橛子）只要抓一件事：這些都是壇上要用的工具，全部用銅做，不必一一對上樣子。'
      ]
    },
    verse:'「在會幕中法櫃前的幔外，亞倫和他的兒子，從晚上到早晨，要在耶和華面前經理這燈。」',
    verseRef:'—— 出埃及記 27:21',
    scene:'會幕裡有一盞燈，經文吩咐要常常點著。以色列人把搗成的清橄欖油拿來，亞倫和他的兒子負責，從晚上到早晨，在法櫃前的幔外經理這燈。天黑了，營裡的人都睡了，這件事照樣要做；經文沒有寫有誰在旁邊看著。',
    q:'有些事是在夜裡做的，沒有人看見——值夜、守著病人、陪著睡不著的孩子，或是一個人把該顧的事顧完。你有沒有過那種時候，一件事要持續做下去，而且大部分時間沒有人知道？',
    choices:[
      {k:'A', text:'有，我常在夜裡做這種事，已經習慣了，不太覺得累或孤單'},
      {k:'B', text:'有，守著沒人看見的夜，我有時會覺得有點孤單，也有點委屈'},
      {k:'C', text:'我會想：這件事有沒有人在意、值不值得，我才撐得下去'},
      {k:'D', text:'老實說我撐不太住，一個人守著的夜，我不確定自己能做多久'}
    ],
    responses:{
      A:'習慣在夜裡做事的人，通常也是別人最放心的那個人。這一章對守燈的人只寫了一個要求：從晚上到早晨，在耶和華面前經理這燈。經文沒有寫會有誰來看，也沒有寫守的人要有什麼心情。你不覺得累，不代表這份守著沒有分量。這禮拜找個早晨，對那個被你守過夜的人，或一起撐過夜的人，說一句：「昨晚辛苦了。」',
      B:'守著沒人看見的夜，覺得孤單、有點委屈，是很真實的感覺。這一章寫了燈要從晚上點到早晨，也寫了亞倫和他的兒子要經理，但對守夜的人心裡怎麼想，經文一個字也沒提。所以你的委屈不用藏起來，也不必先把它想通。今天可以做一件小事：下次有人問你最近好不好，不要只回「還好」，挑一件你守著的事，老實說一句：「那件事我撐得有點累。」',
      C:'想知道值不值得，才撐得下去，是很實際的想法。這一章對這盞燈的交代，是「要作以色列人世世代代永遠的定例」，把它放進了一個長久的安排，而不是靠誰某一晚的心情。但經文沒有寫守燈的人是怎麼看待這件事的。今天可以做的一件小事：挑一件你一直在守的事，用一句話寫下它到底是為了誰，留給自己看。',
      D:'一個人守著夜、不確定能撐多久，這個誠實的話不丟臉。這一章裡守燈的是亞倫和他的兒子，不是一個人，而且是「從晚上到早晨」，有一個頭，也有一個尾。經文沒有要求任何人無限期撐下去。今天不用想要守多久，只要把那件事裡最重的一個晚上或一個部分，找一個你信得過的人，開口說：「這部分我需要你換我一下。」'
    },
    reflectionTitle:'夜裡的燈',
    reflection:'前面幾章神吩咐摩西做會幕的器具，這一章先講會幕前面那座包銅的壇，再講圍著帳幕的院子，尺寸、柱子、帷子一項一項交代。最後兩節轉到一件很小的事：以色列人要把搗成的清橄欖油拿來，使燈常常點著；亞倫和他的兒子，要在會幕中法櫃前的幔外，從晚上到早晨，在耶和華面前經理這燈。經文把這件事定為以色列人世世代代永遠的定例，但沒有寫這盞燈由誰看見，也沒有寫守燈的人在夜裡想什麼。\n\n你現在有沒有一件事，是在沒人看見的時候默默守著的？它是從什麼時候開始的，這個禮拜裡最重的是哪一個晚上？如果你願意，用幾句話寫下來，不用寫成道理，也不用寫得好看，只是讓這件被你守著的事，今天至少被你自己看見一次。',
    baseItem:{emoji:'🔱', name:'壇上的四角', desc:'「要在壇的四拐角上做四個角，與壇接連一塊，用銅把壇包裹。」', slot:'hat'},
    bonusItem:{emoji:'🕯️', name:'常常點著的燈', desc:'「你要吩咐以色列人，把那為點燈搗成的清橄欖油拿來給你，使燈常常點著。」', slot:'bg'}
  },
  {
    chapter:'EXO28', sceneEmoji:'🏷️', readTime:5,
    guide:{
      intro:'這一章是神吩咐摩西，為亞倫和他的兒子做供祭司職分穿的聖衣：以弗得、胸牌、外袍、冠冕、腰帶。整章像一張裁縫單，但其中有兩處特別提到名字——以色列十二個兒子的名字，刻在寶石上，由亞倫穿戴，帶進耶和華面前。',
      outline:[
        {nodes:'1-5節', text:'耶和華要摩西從以色列人中，使亞倫和他的四個兒子拿答、亞比戶、以利亞撒、以他瑪就近前來，供祭司的職分；又吩咐心中有智慧的人，用金線和藍、紫、朱紅色線並細麻，給亞倫做聖衣。'},
        {nodes:'6-14節', text:'以弗得有兩條肩帶。要取兩塊紅瑪瑙，六個名字刻在這塊、六個名字刻在那塊，照他們生來的次序，鑲在金槽上，安在兩條肩帶上，為以色列人做紀念石。亞倫要在兩肩上擔他們的名字，在耶和華面前作為紀念。 ✦'},
        {nodes:'15-30節', text:'決斷的胸牌用同樣的材料做，鑲四行共十二塊寶石，每一塊刻一個支派的名字，用金鍊子和藍細帶子繫在以弗得上。亞倫進聖所的時候，要把刻著以色列兒子名字的胸牌帶在胸前，在耶和華面前常作紀念；烏陵和土明也放在胸牌裡，經文沒有說明它們是什麼。'},
        {nodes:'31-38節', text:'外袍全是藍的，底邊織石榴，中間掛金鈴鐺，亞倫進出聖所時，袍上的響聲必被聽見，使他不至於死亡。又用精金做一面牌，刻著「歸耶和華為聖」，用藍細帶子繫在冠冕前面，常在亞倫的額上。'},
        {nodes:'39-43節', text:'內袍、冠冕、腰帶，以及亞倫兒子們的內袍、腰帶、裹頭巾，還有遮掩下體的細麻布褲子。亞倫和他兒子進會幕或就近壇供職時必須穿上，免得擔罪而死；這要作永遠的定例。'}
      ],
      focus:'今天聚焦在9-12節——兩塊紅瑪瑙上刻著十二個支派的名字，由亞倫擔在兩肩上，在耶和華面前作為紀念；也可以順著看29節，名字同樣帶在胸前。',
      hard:[
        '顏色、寶石名稱、金槽、鍊子、金環這些細節不用記，也不用在腦中拼出完整的樣子；這章只要抓住一件事：十二個支派的名字，被刻下來，由亞倫帶到耶和華面前。',
        '28:30 的烏陵和土明，經文只說放在胸牌裡，沒有說明它們是什麼，也沒有說怎麼用，讀到這裡不需要替它找答案。',
        '28:35、28:43 兩次提到「不至於死亡」「免得擔罪而死」，經文只是記下供職時要穿這些衣服，沒有進一步解釋，照字面讀過去就好。'
      ]
    },
    verse:'「亞倫要在兩肩上擔他們的名字，在耶和華面前作為紀念。」',
    verseRef:'—— 出埃及記 28:12',
    scene:'我是以色列人，不是祭司，進不了聖所。聽說亞倫的肩帶上有兩塊紅瑪瑙，六個名字刻在這塊，六個刻在那塊，照著生來的次序，我們支派的名字也在裡面。他進到耶和華面前的時候，名字就在他兩肩上，也在他胸前。',
    q:'亞倫的肩上和胸前帶著十二個支派的名字，走進只有他能進去的地方。你有沒有過這樣的經驗——有人把你的名字帶在身上、記在心上，去到你自己去不了的地方？',
    choices:[
      {k:'A', text:'有，身邊一直有人這樣記著我，我已經很習慣了'},
      {k:'B', text:'有，想到有人在我不在的地方提起我，心裡會暖，也有點不好意思'},
      {k:'C', text:'我會想知道，他是真的把我放在心上，還是只是順口說會記著'},
      {k:'D', text:'老實說我不確定有沒有，也不太敢相信會有人這樣記著我'}
    ],
    responses:{
      A:'身邊一直有人這樣記著，久了就成了日常，反而不太會特別去想。這一章也沒有把名字的事寫得很戲劇化：就是兩塊石頭、十二個名字，照生來的次序刻好，亞倫擔在肩上。經文只說了名字被帶著，沒有說被帶的人要做什麼回應。今天可以對自己說一句：有人記著我，這件事我收下了。',
      B:'心裡會暖，又有點不好意思，這兩種感覺常常一起出現。這一章寫的是亞倫要在兩肩上擔他們的名字，十二個支派的名字刻在石頭上，經文沒有寫被記著的人有沒有做過什麼才配得上，只寫了名字被刻好、被帶著。不好意思不用硬壓下去，可以跟暖一起留著。今天可以傳一句話給那個人：「前陣子你記得我，我有收到。」不用多說。',
      C:'想先弄清楚是真的記著，還是客套話，這個問題很實際。這一章給的是看得見的東西：名字不是只被口頭提起，是刻在寶石上，鑲在金槽裡，用鍊子繫牢，連胸前也有一份。經文沒有寫「記著」是什麼感覺，只寫了怎麼被記著。你可以挑一個人，想想他有沒有做過什麼讓你相信他記得你，然後對自己說：這一件，我算作證據。',
      D:'不確定有沒有，也不太敢相信，這是很老實的話。這一章的名字是照「生來的次序」刻的，經文沒有挑出哪些人值得被刻，是十二個名字全部一起被帶進去。你不必現在就相信自己也在其中。今天只要在心裡留一個空位，對自己說一句：如果有人記著我，我願意之後慢慢看見他。'
    },
    reflectionTitle:'刻著的名字',
    reflection:'神吩咐摩西為亞倫做聖衣，其中以弗得的兩條肩帶上，要安兩塊紅瑪瑙，六個名字刻在這塊，六個名字刻在那塊，都照著以色列十二個兒子生來的次序，鑲在金槽上。亞倫要在兩肩上擔他們的名字，在耶和華面前作為紀念。胸牌上又鑲著十二塊寶石，每一塊刻一個支派的名字，亞倫進聖所的時候，要把刻著以色列兒子名字的胸牌帶在胸前。名字被刻下來、被帶著，一般的以色列人不能親自進到那裡，名字卻已經在那裡了。\n\n想一想：有誰曾經把你的名字帶在身上，或是記在心上，去了你去不了的地方？那個人是誰，他當時為你做了什麼，或說了什麼？你當時知道嗎，還是很久以後才發現？如果現在有機會回個話，不用說得很漂亮，你會對他說哪一句？',
    baseItem:{emoji:'📿', name:'刻名的胸牌', desc:'「亞倫進聖所的時候，要將決斷胸牌，就是刻著以色列兒子名字的，帶在胸前，在耶和華面前常作紀念。」', slot:'body'},
    bonusItem:{emoji:'🌟', name:'為榮耀為華美', desc:'「你要給你哥哥亞倫做聖衣為榮耀，為華美。」', slot:'hat'}
  },
  {
    chapter:'EXO29', sceneEmoji:'🫗', readTime:6,
    guide:{
      intro:'這一章是神吩咐摩西，怎麼把亞倫和他的兒子分別出來作祭司。從洗身、穿衣、膏油，到三樣祭牲、一連七天的承接聖職禮，每一步都由神一項一項交代。章末講到每日早晚獻的羊羔，最後神說，他要在會幕與以色列人相會，住在他們中間。',
      outline:[
        {nodes:'1-9節', text:'神吩咐要預備的東西：公牛犢、兩隻無殘疾的公綿羊，和一筐無酵餅。亞倫和他兒子先到會幕門口用水洗身，然後給亞倫穿上內袍、外袍、以弗得，帶上胸牌，戴上冠冕和聖冠，把膏油倒在他頭上；再叫他的兒子來，給他們穿上內袍、束上腰帶、包上裹頭巾。 ✦'},
        {nodes:'10-21節', text:'依序獻上公牛（贖罪祭）和兩隻公綿羊（燔祭，以及承接聖職的羊）。亞倫和他兒子每次都要按手在牲畜頭上。第二隻羊的血，要抹在亞倫和他兒子的右耳垂、右手大拇指、右腳大拇指上，再把膏油和壇上的血彈在他們和他們的衣服上。'},
        {nodes:'22-34節', text:'羊的脂油、右腿和餅要在耶和華面前搖一搖，燒在壇上；羊的胸和腿歸亞倫和他兒子。承接聖職的肉要煮在聖處，亞倫和他兒子在會幕門口吃，外人不可吃，留到早晨的要用火燒了。'},
        {nodes:'35-37節', text:'這樣的承接聖職禮，要向亞倫和他兒子行七天；每天獻公牛一隻，也要潔淨壇、用膏抹壇七天。'},
        {nodes:'38-46節', text:'每天早晨一隻、黃昏一隻一歲的羊羔，世世代代常獻。神說他要在那裡與以色列人相會、說話，也說「我要住在以色列人中間，作他們的神」。'}
      ],
      focus:'今天聚焦在4-9節——亞倫和他兒子洗身、穿衣、束帶，一步一步被預備；還有35節，這樣的禮要行七天。',
      hard:[
        '10-34節的祭牲程序（公牛、兩隻羊、血怎麼處理、哪個部位燒、哪個部位吃）不用記步驟，讀過去就好，只要留意每一步都是神吩咐的。',
        '20節血抹在右耳垂、右手大拇指、右腳大拇指，經文只記了這個做法，沒有在這一章解釋含意，讀的時候照著經文看就可以。'
      ]
    },
    verse:'「我要住在以色列人中間，作他們的神。」',
    verseRef:'—— 出埃及記 29:45',
    scene:'我們站在會幕門口，看著亞倫和他的兒子。先是用水洗身，再一件一件穿上衣服，束上腰帶，包上頭巾，膏油倒在亞倫頭上。接下來一連七天，天天都有這樣一步一步的禮，沒有人趕著要做完。',
    q:'那一天，亞倫和他兒子不是被叫來就直接上場，而是先洗身、穿衣、束帶、膏抹，一步一步被慎重地預備，連續七天。你有沒有過這種經驗：被人用這麼慎重的方式對待，沒有人草率地把你推上場？',
    choices:[
      {k:'A', text:'有，我被人好好帶過，習慣一步一步來，這章我沒有特別的感覺'},
      {k:'B', text:'有，可是被這樣慎重對待的時候，我反而會不好意思，覺得自己不值得'},
      {k:'C', text:'我會想知道為什麼要做這麼多步、這麼多天，每一步真的都需要嗎'},
      {k:'D', text:'老實說我不確定有沒有人這樣對待過我，也許有，只是我沒發現'}
    ],
    responses:{
      A:'被好好帶過、習慣一步一步來的人，通常是因為前面有人願意花時間，讓你不必猜、不必硬撐。這一章也是這樣寫的，神一項一項吩咐，連衣服怎麼穿、先穿哪一件都交代了，沒有寫亞倫和他兒子心裡有什麼感覺。沒有特別的感覺，不代表那份慎重不存在。今天什麼都不用做，只要記下一句：是誰曾經這樣慢慢帶過你？',
      B:'被慎重對待，反而覺得不好意思，是很多人都有的感覺。這一章沒有寫亞倫有沒有覺得自己不配，經文只寫了神吩咐的每一個步驟，從洗身到戴冠，一件一件，沒有哪一步在問他夠不夠格。你的不好意思是真的，這份慎重也是真的，兩件事可以同時放著。今天可以對自己說一句：這個人這樣做，是因為他在意這件事，也在意我。',
      C:'想知道為什麼這麼多步、這麼多天，是很誠實的問題。這一章沒有解釋為什麼是七天、為什麼是這個順序，只記下神吩咐了什麼、要怎麼做。經文沒有回答的，我們也不必替它補答案。你可以帶著這個問題繼續讀下去，不必現在就得到結論。今天可以做的一件小事：把你最想問的那一個「為什麼」，用一句話寫在手機備忘錄裡。',
      D:'不確定有沒有人這樣對待過你，不代表你沒有被人慎重對待過，也不代表你缺了什麼。這一章寫的是亞倫和他兒子被預備的過程，經文沒有要求你要先想起一個類似的經驗。有些事當下沒有感覺，是過了很久才看見的。今天不用硬想，只要留一個小小的空位：如果之後想起來了，再回來記一句，是誰、做了什麼。'
    },
    reflectionTitle:'被預備',
    reflection:'神對摩西交代，要把亞倫和他兒子分別出來作祭司。他們先到會幕門口用水洗身，亞倫穿上內袍、外袍、以弗得，戴上胸牌、冠冕，膏油倒在頭上；他的兒子也穿上內袍，束上腰帶，包上裹頭巾。接著是公牛、公綿羊，血抹在右耳垂、右手大拇指和右腳大拇指上，這樣的承接聖職禮要行七天。經文一路交代每個步驟，到了結尾，神說他要在會幕與以色列人相會，住在他們中間，作他們的神。\n\n寫一句話：有一次，誰曾經慎重地、一步一步預備過你，或預備過你的某件事？',
    baseItem:{emoji:'👘', name:'給兒子的內袍', desc:'「要叫他的兒子來，給他們穿上內袍。」', slot:'body'},
    bonusItem:{emoji:'🖐️', name:'手上的搖祭', desc:'「都放在亞倫的手上和他兒子的手上，作為搖祭，在耶和華面前搖一搖。」', slot:'hand'}
  },
  {
    chapter:'EXO30', sceneEmoji:'🪙', readTime:5,
    guide:{
      intro:'這一章是會幕的最後幾件配備：先是一座燒香的壇，然後是一項人口登記時要收的贖價銀子，接著是洗濯盆、聖膏油和香的配方。最容易記住的是中間那一段：人人出一樣的半舍客勒，不分貧富。',
      outline:[
        {nodes:'1-10節', text:'用皂莢木做一座燒香的壇，包上金子，放在法櫃前的幔子外。亞倫每天早晨收拾燈的時候、黃昏點燈的時候，都要在壇上燒香，一年一次在壇角上行贖罪之禮。'},
        {nodes:'11-16節', text:'耶和華吩咐摩西數點以色列人，被數的人各自為自己的生命把贖價奉給耶和華，免得數的時候有災殃。每人銀子半舍客勒，二十歲以上都要出；富足的不可多出，貧窮的也不可少出。收來的銀子作為會幕的使用，在耶和華面前作紀念。 ✦'},
        {nodes:'17-21節', text:'用銅做洗濯盆和盆座，放在會幕和壇的中間，盛水。亞倫和他的兒子進會幕或到壇前供職之前，要洗手洗腳，免得死亡，這是世世代代的定例。'},
        {nodes:'22-33節', text:'用沒藥、香肉桂、菖蒲、桂皮和橄欖油，按做香之法調成聖膏油，抹會幕、法櫃和各樣器具，也膏亞倫和他的兒子。這膏油不可倒在別人身上，也不可仿造；凡調和相似的，或把這膏抹在別人身上的，這人要從民中剪除。'},
        {nodes:'34-38節', text:'另外取拿他弗、施喜列、喜利比拿和淨乳香，加鹽做成清淨聖潔的香，搗細放在法櫃前，耶和華說他要在那裡與摩西相會。這香不可為自己仿做，凡做相同的香為了聞香味的，這人要從民中剪除。'}
      ],
      focus:'今天聚焦在12-16節——每人半舍客勒，富足的不多出，貧窮的也不少出，這筆銀子收來是為了會幕。',
      hard:[
        '30:2、30:23-24、30:34 的尺寸和香料名稱（肘、舍客勒、沒藥、桂皮、拿他弗……）不用記，也不用換算，讀過去就好。',
        '30:12 的「災殃」、30:33 和 30:38 的「從民中剪除」，經文只這樣寫，沒有進一步說明是什麼，讀的時候照字面讀過就好。',
        '這章有四件東西（壇、盆、油、香），不用全記，今天只要抓住第 15 節那一句。'
      ]
    },
    verse:'「他們為贖生命將禮物奉給耶和華，富足的不可多出，貧窮的也不可少出，各人要出半舍客勒。」',
    verseRef:'—— 出埃及記 30:15',
    scene:'摩西要數點以色列人。被數的人，每個二十歲以上的，都要奉上銀子半舍客勒。排隊的人裡有富足的，也有貧窮的，每個人手上拿的都是一樣的數目。收來的銀子，是要用在會幕上的。',
    q:'在那個隊伍裡，不管你有多少，站到前面來，出的都是同一個數字，不多也不少。你生活裡有沒有這樣的地方——在那裡你跟其他人是同一個價，沒有人比較多，也沒有人被當成比較少？',
    choices:[
      {k:'A', text:'有，這種地方我本來就有，也覺得很自然，沒特別感覺什麼'},
      {k:'B', text:'有，在那種地方我會鬆一口氣，不用想自己夠不夠格'},
      {k:'C', text:'我比較好奇，為什麼要規定每個人一樣，而不是依收入比例'},
      {k:'D', text:'老實說我不確定，我想不到哪裡是完全不用跟別人比的'}
    ],
    responses:{
      A:'已經有這樣的地方，而且覺得理所當然，那是一件好事。這章的規定寫得很短，富足的不可多出，貧窮的也不可少出，經文沒有交代人們當時怎麼想，只寫了這個數字。有時候最平常的一視同仁，正是因為太平常，反而沒人會特別講。這禮拜，找一個和你同在那個地方的人，對他說一句：有你在這裡，我覺得很自在。',
      B:'會鬆一口氣，是因為不用先證明什麼。這章裡一個人不管有多少，站到前面拿出來的是同一個數目，經文沒有寫這讓人輕鬆還是為難，只寫了「富足的不可多出，貧窮的也不可少出」。你的感覺很真實，不需要再解釋。這禮拜，如果那個地方有一個你信任的人，對他說一句：在這裡我不用裝，謝謝你讓我這樣。',
      C:'好奇為什麼是同一個數字，是個很誠實的問題。經文在這裡只寫了規定，沒有解釋為什麼不依收入比例，也沒有說這樣算是什麼意思，經文沒寫的，我們也不用替它補。你可以先把這個問題留著。這禮拜，遇到一個你信任的人，問他一句：你有沒有碰過人人都出一樣、你反而覺得合理的事？',
      D:'想不到這樣的地方，不代表你少了什麼。這章裡的隊伍很明確：富足和貧窮的人站在同一個數字前面，經文沒有說他們心裡有沒有比較，只是把規定寫下來。你不用現在就找到那個地方，也不用急著說出一個答案。這禮拜，若有人問你最近怎麼樣，可以只回一句：我最近有點想找一個不用跟人比的地方。'
    },
    reflectionTitle:'同一個價',
    reflection:'耶和華吩咐摩西數點以色列人。被數的人，每個二十歲以上的，各人要為自己的生命，把半舍客勒銀子奉給耶和華，作為贖價，免得數的時候有災殃。這筆銀子的數目，經文說得很清楚：富足的不可多出，貧窮的也不可少出。收來的贖罪銀，是作為會幕的使用，也在耶和華面前為以色列人作紀念。這一章其餘的部分是香壇、洗濯盆、聖膏油和香，各有不可仿造的規定；而這一段，只有一個很簡單的數字，每個人都一樣。\n\n你有沒有在哪個地方，是跟旁邊的人站在同一個價的——不管各人有多少，進去的條件都一樣？那裡是什麼樣子，有哪些人在？如果一時想不到，也可以寫寫看：你最希望有這樣一個地方的時候，通常是在哪一種日子，身邊是誰，你會想對他們說什麼。',
    baseItem:{emoji:'🥈', name:'半舍客勒', desc:'「凡過去歸那些被數之人的，每人要按聖所的平，拿銀子半舍客勒；這半舍客勒是奉給耶和華的禮物（一舍客勒是二十季拉）。」', slot:'hand'},
    bonusItem:{emoji:'🌫️', name:'黃昏的香', desc:'「黃昏點燈的時候，他要在耶和華面前燒這香，作為世世代代常燒的香。」', slot:'hat'}
  },
  {
    chapter:'EXO31', sceneEmoji:'🛠️', readTime:3,
    guide:{
      intro:'會幕的圖樣在前面幾章都交代完了，這一章回頭講「誰來做」：耶和華提名召了一個叫比撒列的人，又分派亞何利亞伯與他同工。後半段是第二次提到安息日，經文把它稱為神與以色列人之間的記號，也寫下違犯的嚴厲後果。最後，神把兩塊法版交給摩西。',
      outline:[
        {nodes:'1-5節', text:'耶和華對摩西說，他已經提名召了猶大支派的比撒列，用他的靈充滿他，使他有智慧、聰明、知識，能做各樣的工：想出巧工，用金、銀、銅製造各物，刻寶石、雕刻木頭。 ✦'},
        {nodes:'6-11節', text:'但支派的亞何利亞伯與比撒列同工；神也使凡心裡有智慧的人更有智慧。他們要做的，是會幕、法櫃、施恩座、桌子、燈臺、香壇、燔祭壇、洗濯盆、聖衣、膏油和香料，都照神所吩咐的去做。'},
        {nodes:'12-17節', text:'神吩咐以色列人守安息日，說這是他與百姓之間世世代代的證據。六日做工，第七日是安息聖日；經文寫明干犯這日的「必要把他治死」、做工的「必從民中剪除」，並說這是永遠的約，因為六日之內耶和華造天地，第七日便安息。'},
        {nodes:'18節', text:'耶和華在西奈山和摩西說完了話，把兩塊法版交給他，是神用指頭寫的石版。'}
      ],
      focus:'今天聚焦在2-5節——神提名召一個工匠，又以他的靈充滿他，讓他能做各樣的工；還有6節亞何利亞伯與他同工。',
      hard:[
        '6-11節是前面25到30章所有器物的名單，這裡只是重新點名一遍，名稱不用逐一記，知道「這些都是要做出來的東西」就夠了。',
        '14-15節寫的刑罰很重，經文沒有附任何解釋，讀的時候照字面讀過去就好，不用急著替它找理由。'
      ]
    },
    verse:'「看哪，猶大支派中，戶珥的孫子、烏利的兒子比撒列，我已經提他的名召他。」',
    verseRef:'—— 出埃及記 31:2',
    scene:'我是猶大支派戶珥的孫子、烏利的兒子比撒列。耶和華對摩西說，他已經提我的名召我，用他的靈充滿我，使我有智慧、有聰明、有知識，能做各樣的工。我要用金、銀、銅製造各物，刻寶石、雕刻木頭，但支派的亞何利亞伯與我同工，要做的是會幕和裡面一切的器具。',
    q:'這一章神是用名字叫人：先說比撒列是誰的孫子、誰的兒子，再把一整套會幕的工交給他。你有沒有過這樣的時候——有人叫了你的名字，把一件事明確地交給你？',
    choices:[
      {k:'A', text:'有，被人這樣交付事情對我是平常事，我通常接得住也不太緊張'},
      {k:'B', text:'有，可是被點名的那一刻我其實有點慌，很怕自己做不好辜負對方'},
      {k:'C', text:'有，我會先問清楚為什麼是我，還有做到什麼程度才算完成'},
      {k:'D', text:'老實說我不確定有沒有人這樣明確交過事情給我，可能是我沒當一回事'}
    ],
    responses:{
      A:'被交付事情對你是平常事，代表你長期都是被信得過的那一個人，這是一種實在的本事。這一章神交代的方式很具體：先提名字，再說要做哪些工。經文沒有寫比撒列接下來說了什麼，只記下神交給他的事和同工的人。今天如果你願意，可以對自己說一句：「別人把這件事交給我，是因為信得過我。」說完，記在心裡就好，不用多做什麼。',
      B:'被點名那一刻先慌，是很多認真的人都會有的反應，因為你把這件事看得很重。這一章裡，神點名比撒列之後，馬上補了一句「亞何利亞伯與他同工」，經文沒有寫比撒列是否緊張，只寫了他不是一個人做。你可以今天挑一件別人交給你的事，把它最小的第一步寫在紙條上，然後只做這一步。',
      C:'先問清楚為什麼是我、做到哪裡算完成，是負責任的人才會問的問題。這一章神的交代剛好也很清楚：做哪些工、用什麼材料、跟誰同工，6到11節都列出來了，還說「都要照我一切所吩咐的去做」。經文沒有說比撒列問過什麼。如果你手上有一件還不清楚的事，今天可以對交給你的人說一句：「我想確認一下，做到什麼程度算完成？」',
      D:'不確定有沒有人明確交付過事情給你，不代表你沒被需要，有時候是別人沒說出口，或我們沒聽成交付。這一章神是把名字、家族和工作全部說出來，經文沒有暗示每個人都有這麼清楚的時刻。你不需要現在就想出一個答案。今天可以先對自己說一句：「我想知道，有哪件事是我一直默默在做的。」然後只要記下一件就好。'
    },
    reflectionTitle:'提名召工',
    reflection:'耶和華對摩西說，他已經提名召了猶大支派的比撒列，用他的靈充滿他，使他有智慧、聰明、知識，能做各樣的工：想出巧工，用金、銀、銅製造各物，刻寶石，雕刻木頭。但支派的亞何利亞伯與他同工，神也使凡心裡有智慧的人更有智慧，能做他一切所吩咐的。經文一路把要做的器物點名列出來，後面神再一次吩咐以色列人守安息日，最後在西奈山把兩塊法版交給摩西。\n\n回想一次有人叫你的名字、把一件事明確交給你的經驗。那件事是什麼？他說了哪一句話，讓你知道這是明確交給你的，而不是順口帶過？你當時的第一個反應是什麼？寫下一兩句就好。',
    baseItem:{emoji:'🧢', name:'智慧聰明冠', desc:'「我也以我的靈充滿了他，使他有智慧，有聰明，有知識，能做各樣的工」', slot:'hat'},
    bonusItem:{emoji:'🪚', name:'雕刻的手藝', desc:'「又能刻寶石，可以鑲嵌，能雕刻木頭，能做各樣的工。」', slot:'hand'}
  },
  {
    chapter:'EXO32', sceneEmoji:'🙏', readTime:5,
    guide:{
      intro:'摩西在山上四十晝夜，山下的百姓等不下去了。這一章從百姓聚集到亞倫那裡、要一個可以在他們前面引路的神像開始，金環鑄成了牛犢；山上，耶和華要向他們發烈怒，摩西開口懇求。下山之後，法版摔碎、牛犢焚毀，營中約有三千人被殺；第二天，摩西又回到耶和華那裡，為同一群人求赦免。',
      outline:[
        {nodes:'1-6節', text:'百姓見摩西遲延不下山，聚集到亞倫那裡，要他做神像在前面引路。亞倫叫他們摘下金環，鑄了一隻牛犢；百姓說這是領他們出埃及地的神，亞倫在牛犢前築壇，宣告明日要向耶和華守節，第二天百姓獻祭、吃喝、玩耍。'},
        {nodes:'7-14節', text:'耶和華吩咐摩西下山，說百姓已經敗壞，是硬著頸項的百姓，要向他們發烈怒、將他們滅絕，使摩西的後裔成為大國。摩西懇求：這百姓是你從埃及地領出來的；不要讓埃及人議論；求你記念亞伯拉罕、以撒、以色列和你起過的誓。於是耶和華後悔，不把所說的禍降與他的百姓。 ✦'},
        {nodes:'15-24節', text:'摩西手拿兩面都寫著字的法版下山，看見牛犢和跳舞的人，發烈怒把版扔在山下摔碎，又把牛犢燒了、磨碎、撒在水面上叫以色列人喝。摩西問亞倫這百姓向他做了什麼，亞倫說出當時的經過。'},
        {nodes:'25-29節', text:'摩西站在營門中，召屬耶和華的人到他那裡，利未的子孫都聚集過來；摩西傳耶和華的話，叫他們把刀跨在腰間，在營中往來殺人。利未的子孫照著行了，那一天百姓中被殺的約有三千。'},
        {nodes:'30-35節', text:'第二天，摩西對百姓說他們犯了大罪，又上到耶和華那裡求他赦免，說若不赦免，就從冊上塗抹自己的名。耶和華回答誰得罪他就塗抹誰的名，仍差摩西領百姓往前走，使者必在前面引路，到追討的日子必追討他們的罪。最後一節記下：耶和華殺百姓，緣故是他們同亞倫做了牛犢。'}
      ],
      focus:'今天聚焦在11-14節——百姓剛做了牛犢，摩西就在山上替他們開口；也可以留意31-32節，第二天他又為同一群人回到耶和華那裡。',
      hard:[
        '32:27-28 利未的子孫在營中殺了約三千人，32:35 又記耶和華殺百姓。這兩段歷來有不同理解，經文沒有附解釋，讀的時候不用替它找理由，照它寫的讀過去就好。',
        '32:14「耶和華後悔」這句怎麼理解，歷來有不同的說法；經文沒有展開，只記下摩西求了，耶和華就不降那禍。',
        '32:32 句子在「倘或你肯赦免他們的罪」之後就斷開，接著是「不然」，經文原本就是這樣，讀到這裡停一下就好。'
      ]
    },
    verse:'「於是耶和華後悔，不把所說的禍降與他的百姓。」',
    verseRef:'—— 出埃及記 32:14',
    scene:'摩西在山上四十晝夜，山下的百姓等不下去，把金環交給亞倫，鑄成一隻牛犢，說這是領他們出埃及地的神。山上，耶和華告訴摩西百姓已經敗壞，要向他們發烈怒。摩西沒有替他們說他們沒做錯，他開口說的是：這百姓是你親手領出來的，求你記念你向亞伯拉罕起過的誓。於是耶和華後悔，不把所說的禍降與他的百姓。',
    q:'這一章裡，百姓剛做了牛犢，摩西就在山上替他們開口——他沒有說他們沒做錯，只是一直求神記念自己領出來的百姓、自己起過的誓。你有沒有過這種經驗：在你很不堪的時候，有人替你說過話；或是你曾經替一個明顯做錯事的人開過口？',
    choices:[
      {k:'A', text:'這章讀起來我比較像在旁邊看，一時想不到這種經驗'},
      {k:'B', text:'有，想起那個替我說話的人，到現在心裡還是會熱一下'},
      {k:'C', text:'我比較在意摩西拿什麼理由開口，他好像沒有替百姓說好話'},
      {k:'D', text:'老實說，要我替一個剛搞砸事情的人說話，我不確定做得到'}
    ],
    responses:{
      A:'在旁邊看，其實也是這一章裡很多人的位置。經文沒有寫山下的百姓知道山上有人替他們開了口，32:14 只寫「耶和華後悔，不把所說的禍降與他的百姓」，沒有寫誰回頭告訴了他們。想不到這種經驗也沒關係，今天什麼都不用做，只在心裡記一句：有些替我說的話，我可能從來沒聽見過。',
      B:'會熱一下，代表那句話一直留在你身上。這一章摩西替百姓說話的時候，百姓並不在場，他們正在山下吃喝玩耍；經文也沒有寫摩西回頭告訴他們山上說了什麼。替你說話的那個人，當時可能也沒讓你知道全部。如果那個人還找得到，這禮拜可以傳一句給他：「那時候你替我說話，我一直記得。」',
      C:'你看到的正是經文寫的。摩西在 32:11-13 一句也沒有說百姓其實不壞，他講的三件事都在神那一邊：這百姓是你用大能的手領出來的、不要讓埃及人議論、求你記念向亞伯拉罕起的誓。第二天他對百姓說的也是「你們犯了大罪」。替人說話不一定要先把錯說小。今天可以對自己說一句：我可以承認他錯了，同時還替他開口。',
      D:'不確定做得到，是很實在的話。經文裡就算是摩西，下山看見牛犢的時候也發了烈怒，把法版摔碎；可是到了第二天，他又上山，說「或者可以為你們贖罪」。經文沒有寫他什麼時候氣消了，只寫他回去了。今天不用逼自己替誰說話，可以先在紙上寫下一個你現在說不出口的名字，放著就好。'
    },
    reflectionTitle:'替人開口',
    reflection:'摩西在山上四十晝夜，山下的百姓不知道他遭了什麼事，聚集到亞倫那裡要一個在前面引路的神像，用摘下的金環鑄了一隻牛犢。山上，耶和華說這是硬著頸項的百姓，要向他們發烈怒、將他們滅絕，使摩西的後裔成為大國。摩西便懇求：這百姓是你從埃及地領出來的，求你記念亞伯拉罕、以撒、以色列。耶和華就後悔，不降那禍。下山之後，法版摔碎、牛犢焚毀，利未的子孫在營中拿刀，那一天約有三千人被殺；第二天，摩西又回到耶和華面前，為同一群人求赦免，甚至說不然就從冊上塗抹自己的名。\n\n你記得有誰在你不在場的時候替你說過話嗎？你是後來才知道的，還是到現在都只是猜？如果換成你，有沒有一個人，你知道他做錯了，卻還是想在別人面前替他說一句——那句話會是什麼？不用寫得漂亮，寫下第一個冒出來的就好。',
    baseItem:{emoji:'🪧', name:'兩塊法版', desc:'「摩西轉身下山，手裏拿著兩塊法版。」', slot:'hand'},
    bonusItem:{emoji:'🏔️', name:'山上的懇求', desc:'「求你記念你的僕人亞伯拉罕、以撒、以色列。」', slot:'bg'}
  },
  {
    chapter:'EXO33', sceneEmoji:'🤲', readTime:4,
    guide:{
      intro:'金牛犢的事之後，耶和華吩咐摩西帶百姓往應許之地去，會差使者在前面開路，卻說「我自己不同你們上去」。百姓聽見就悲哀，把身上的妝飾摘下來。這一章的轉折在摩西：他在營外的會幕裡和耶和華說話，求他親自同去，耶和華答應了；摩西又求看他的榮耀，耶和華讓他站在磐石穴中，只看見背。',
      outline:[
        {nodes:'1-6節', text:'耶和華吩咐摩西領百姓上迦南地去，要差遣使者在前面攆出那地的各族；但他說自己不同他們上去，因為他們是硬著頸項的百姓，恐怕在路上把他們滅絕。百姓聽見這凶信就悲哀，從何烈山以後，把身上的妝飾摘得乾淨。'},
        {nodes:'7-11節', text:'摩西素常把帳棚支搭在營外遠處，稱為會幕，凡求問耶和華的都到那裡去。摩西進會幕時，雲柱降下立在門前，百姓各在自己帳棚門口下拜；耶和華與摩西面對面說話，好像人與朋友說話一般。約書亞不離開會幕。'},
        {nodes:'12-17節', text:'摩西對耶和華說，你叫我領這百姓上去，卻沒讓我知道你要打發誰與我同去；求你把你的道指示我，也求你想到這民是你的民。耶和華說「我必親自和你同去」。摩西說，你若不親自和我同去，就不要把我們從這裡領上去。耶和華答應了他的所求。 ✦'},
        {nodes:'18-23節', text:'摩西求耶和華顯出榮耀給他看。耶和華說要使他一切的恩慈在摩西面前經過、宣告他的名，但摩西不能看見他的面；他要把摩西放在磐石穴中，用手遮掩，等他過去再把手收回，摩西就得見他的背。'}
      ],
      focus:'今天聚焦在12-17節——摩西聽見「我自己不同你們上去」之後，開口求了一次，15節說「你若不親自和我同去，就不要把我們從這裏領上去」。',
      hard:[
        '33:7-11 的「會幕」是摩西支搭在營外的帳棚，不是25-31章正在吩咐建造的那座帳幕，兩者不用混在一起讀。',
        '33:3 說「我自己不同你們上去」，33:14 又說「我必親自和你同去」，中間是摩西的求告；照著經文的次序讀下去就好，不用替前後兩句找理由排解。',
        '33:11 說「面對面說話」，33:20 又說「你不能看見我的面」，經文兩句都寫了，沒有附上解釋，這一點歷來有不同的理解，讀的時候先記住兩句都在就好。'
      ]
    },
    verse:'「你若不親自和我同去，就不要把我們從這裏領上去。」',
    verseRef:'—— 出埃及記 33:15',
    scene:'金牛犢的事過後，耶和華說他要差使者在前面開路，自己卻不同百姓上去，百姓聽了就悲哀，把妝飾都摘下來。摩西在營外的會幕裡和耶和華說話，雲柱立在門前，百姓遠遠站在自己帳棚門口望著。摩西開口求：「你若不親自和我同去，就不要把我們從這裏領上去。」耶和華回答：「你這所求的我也要行。」',
    q:'摩西前面有使者開路、有應許之地可去，他卻說：「你若不親自和我同去，就不要把我們從這裏領上去。」寧可留在原地，也不要少了那一位。你有沒有過這種心情——一件事，如果某個人不陪你，你寧可乾脆不去？',
    choices:[
      {k:'A', text:'有，重要的事我本來就會找對的人一起去，這對我不難'},
      {k:'B', text:'有，可是說出「沒有你我就不去」的時候，我會怕對方覺得我太依賴'},
      {k:'C', text:'我會先想清楚那件事是不是非做不可，該去的我還是會自己去'},
      {k:'D', text:'老實說我不確定有誰是我會這樣說的對象，好像多半都是自己去'}
    ],
    responses:{
      A:'知道哪些事要有對的人一起，這是走過一些路才有的判斷。這一章摩西也不是第一次開口，他在會幕裡和耶和華「面對面說話，好像人與朋友說話一般」，所以15節那句話是說給一位熟悉的對象聽的。你心裡大概也有那個常陪你去的人。今天可以傳一句話給他，不用解釋原因：「上次你陪我去那件事，我一直記得，謝謝你。」',
      B:'怕被覺得太依賴，是很多人不敢把需要說出口的原因。可是這一章摩西說得很直接——「你若不親自和我同去，就不要把我們從這裏領上去」，經文沒有寫他先修飾、先道歉，也沒有寫這句話被當成軟弱；接下來是耶和華說「你這所求的我也要行」。把需要說清楚，不等於黏人。今天可以對自己說一句：我需要有人陪，這不丟臉。',
      C:'先想清楚非做不可的事、該去就自己去，這是很實在的做法。這一章摩西也不是不肯動身，他是把「誰與我同去」這件事問清楚——12節他說「卻沒有叫我知道你要打發誰與我同去」，問清楚了，才說後面那句。分辨哪件事可以自己扛、哪件事真的要有人在，也是一種清楚。今天可以把手上一件事拆開看：哪一段我自己去，哪一段我想找人陪？',
      D:'好像多半都是自己去，這很常見，也不代表你哪裡做錯了。這一章摩西一開始也說，「卻沒有叫我知道你要打發誰與我同去」——他也不知道誰會陪他，只是把這件事說出口了。經文沒有寫他當時有沒有把握，只寫他問了。你不用今天就找到那個人。今天只要做一件事：在心裡或紙上寫下一個名字，一個你曾經希望他陪你去的人。'
    },
    reflectionTitle:'不要少了你',
    reflection:'金牛犢的事過後，耶和華吩咐摩西帶百姓往流奶與蜜之地去，要差遣使者在前面攆出那地的各族，卻說「我自己不同你們上去」。百姓聽見就悲哀，把妝飾摘得乾淨。摩西在營外的會幕裡和耶和華說話，耶和華與他面對面，好像人與朋友說話一般。摩西開口求他同去，說若是不同去，就不要把他們從這裡領上去；耶和華答應了。摩西又求看他的榮耀，耶和華把他放在磐石穴中，用手遮掩，讓他只看見背。\n\n如果可以對那天在會幕裡開口求「同去」的摩西說一句話，你會寫什麼？寫一句就好。',
    baseItem:{emoji:'🪨', name:'磐石上的地方', desc:'「看哪，在我這裏有地方，你要站在磐石上。」', slot:'bg'},
    bonusItem:{emoji:'🕊️', name:'同去的安息', desc:'「我必親自和你同去，使你得安息。」', slot:'body'}
  },
  {
    chapter:'EXO34', sceneEmoji:'✨', readTime:5,
    guide:{
      intro:'金牛犢之後，摩西重新鑿出兩塊石版，再上西奈山一次。耶和華在雲中降臨，親口宣告自己的名，接著重新立約，重申不可敬拜別神和幾個節期的條例。摩西在山上四十晝夜，下山時臉上發了光，自己卻不知道。',
      outline:[
        {nodes:'1-9節', text:'耶和華吩咐摩西鑿出兩塊石版，和先前摔碎的一樣，清晨獨自上山。耶和華在雲中降臨，在他面前宣告自己的名：有憐憫有恩典，不輕易發怒，有豐盛的慈愛和誠實，為千萬人存留慈愛，赦免罪孽、過犯和罪惡；也萬不以有罪的為無罪，必追討他的罪，自父及子直到三四代。摩西急忙伏地下拜，求神在他們中間同行，赦免他們。'},
        {nodes:'10-17節', text:'耶和華說他要立約，在百姓面前行奇妙的事。他要從他們面前攆出那地的六族，吩咐他們不可與那地的居民立約，要拆毀那地的祭壇、打碎柱像、砍下木偶，因為耶和華是忌邪的神；又說明若與那地的人立約、通婚，百姓就會隨從別神。最後一句：不可為自己鑄造神像。'},
        {nodes:'18-28節', text:'接著是幾條條例：守除酵節、頭生的歸耶和華、六日做工第七日安息、守七七節和收藏節、男丁一年三次朝見耶和華。耶和華吩咐摩西把這些話寫上；摩西在耶和華那裡四十晝夜，不吃飯也不喝水，耶和華將十條誡寫在兩塊版上。'},
        {nodes:'29-35節', text:'摩西拿著法版下山，不知道自己的面皮因耶和華和他說話就發了光。亞倫和眾人看見，怕挨近他；摩西叫他們來，把耶和華所說的一切話都吩咐他們。說完話，他就用帕子蒙上臉；進去見耶和華時揭去，出來傳話時，眾人又看見他的臉發光。 ✦'}
      ],
      focus:'今天聚焦在29-30節——摩西下山時臉上發光，眾人看得見，他自己卻不知道；也可以回頭看6節，神在雲中宣告自己是怎樣的神。',
      hard:[
        '34:6-7 神宣告自己的名，兩面放在一起：前面是「為千萬人存留慈愛，赦免罪孽、過犯，和罪惡」，後面是「萬不以有罪的為無罪，必追討他的罪，自父及子，直到三、四代」。經文把兩面並列，沒有替讀者算帳；這句歷來有不同的理解，讀的時候不需要拿它回推自己家裡發生過什麼事。',
        '34:11-16 攆出那地的六族、拆毀祭壇柱像，是對當時要進入那地的以色列人說的吩咐，重點落在 34:14「不可敬拜別神」。',
        '34:18-26 的節期、頭生、安息條例，大多在 13 章和 23 章已經出現過，不用逐條記，知道這是重新立約時再說一次就夠了。'
      ]
    },
    verse:'「摩西手裏拿著兩塊法版下西奈山的時候，不知道自己的面皮因耶和華和他說話就發了光。」',
    verseRef:'—— 出埃及記 34:29',
    scene:'金牛犢之後，摩西又鑿了兩塊石版，一個人清晨上山。耶和華在雲中降臨，在他面前宣告自己的名：有憐憫有恩典，不輕易發怒。四十晝夜之後，摩西拿著石版下山，亞倫和眾人看見他的臉在發光，都怕挨近他——摩西自己卻不知道。',
    q:'摩西在山上四十晝夜，下山的時候臉在發光，大家一看就怕挨近他；經文特別寫了一句，他自己卻不知道。你有沒有過一段日子，身邊的人看得出你有什麼不一樣，你自己卻沒發覺？',
    choices:[
      {k:'A', text:'這章我沒特別感覺，別人怎麼看我，我平常不太會去想'},
      {k:'B', text:'有，有人說我那陣子變了，我聽了很驚訝，也有點不好意思'},
      {k:'C', text:'我會想知道別人看到的是什麼，是真的不一樣，還是他們想太多'},
      {k:'D', text:'老實說我不確定，我想不起來有誰說過我哪裡不一樣'}
    ],
    responses:{
      A:'不太去想別人怎麼看你，其實跟這一章的摩西很像。經文寫他下山時「不知道自己的面皮因耶和華和他說話就發了光」，沒有寫他照鏡子，也沒有寫他在意；他做的事很簡單，把大家叫過來，把聽到的話說給他們聽。不去想別人的眼光，不等於沒有東西在你身上留下來。今天睡前，可以對自己說一句：「別人看得到的，我不一定看得到，這也沒關係。」',
      B:'被人說「你變了」，又驚訝又不好意思，是很真實的反應。這一章亞倫和眾人看見摩西的臉，第一個反應也不是稱讚，而是怕挨近他；經文沒有寫摩西覺得尷尬，只寫他把大家叫過來，跟他們說話。不一樣的地方被看見，不一定要馬上解釋。下次再有人說你哪裡不一樣，可以試著只回一句：「真的嗎？你看到什麼？」然後聽他說完。',
      C:'想知道別人看到的是不是真的，是很合理的問題。這一章的經文也很節制：它只說摩西的面皮「因耶和華和他說話」發了光，沒有說這光代表他變得多好，也沒有叫他去證明什麼。光從哪裡來，經文寫了；打幾分，經文沒寫。這禮拜可以把別人說你「不一樣」的那句話寫下來，旁邊寫上那陣子你常跟誰說話、常聽見什麼，放在一起看看。',
      D:'想不起來有誰說過你哪裡不一樣，很正常。這一章最常被記住的是發光的臉，可是在那之前，經文先寫的是神在雲中宣告自己「是有憐憫有恩典的神，不輕易發怒」——這句話是在一個重新鑿石版、再上山一次的人面前說的，不是等臉發光以後才說。你不需要先變得不一樣，才算在這一章裡。今天可以做一件小事：把這一句抄下來，放在明天早上會看到的地方。'
    },
    reflectionTitle:'臉上的光',
    reflection:'金牛犢之後，摩西照耶和華的吩咐，重新鑿出兩塊石版，一個人清晨上西奈山。耶和華在雲中降臨，在他面前宣告自己的名：有憐憫有恩典，不輕易發怒，有豐盛的慈愛和誠實，赦免罪孽，也萬不以有罪的為無罪。摩西伏地下拜，求神在他們中間同行。耶和華重新與他們立約，摩西在山上四十晝夜，不吃不喝。他拿著法版下山時，臉因耶和華和他說話發了光，眾人怕挨近他，他自己卻不知道；後來他跟百姓說完話，就用帕子蒙上臉，進去見耶和華時再揭開。\n\n最近有沒有人說你哪裡不一樣——說話的方式、臉上的神情，或是你處理事情的樣子？你自己覺得呢，是真的變了，還是還沒察覺？如果你願意，寫下這段日子你常跟誰說話、常聽見什麼，看看那些話有沒有在你身上留下什麼——就算現在還看不出來，也先記著。',
    baseItem:{emoji:'🧣', name:'蒙臉的帕子', desc:'「摩西與他們說完了話就用帕子蒙上臉。」', slot:'hat'},
    bonusItem:{emoji:'🌫️', name:'雲中的宣告', desc:'「耶和華在雲中降臨，和摩西一同站在那裏，宣告耶和華的名。」', slot:'bg'}
  },
  {
    chapter:'EXO35', sceneEmoji:'🧵', readTime:4,
    guide:{
      intro:'這一章是動工的開頭：摩西招聚全會眾，先重申安息日，再轉達耶和華的吩咐，請百姓拿禮物來，也請心裡有智慧的人來做工。接著經文記下百姓怎麼回應：男的女的，各把自己有的東西拿來；最後介紹被耶和華提名、又被充滿的兩位工匠。',
      outline:[
        {nodes:'1-3節', text:'摩西招聚以色列全會眾，先說安息日：六日做工，第七日當向耶和華守為安息聖日，這一日不可在住處生火。'},
        {nodes:'4-19節', text:'摩西轉達耶和華的吩咐：凡樂意獻的，可以拿金、銀、銅，線、細麻、皮、木、油、香料和寶石來；凡心裡有智慧的，都來做帳幕、櫃、桌子、燈臺、壇和聖衣。這份清單和前面吩咐圖樣的幾章大致相同。'},
        {nodes:'20-29節', text:'會眾從摩西面前退去。凡心裡受感、甘心樂意的，都拿禮物來：男的女的帶來金器，有智慧的婦女親手紡線，眾官長拿來寶石、香料和油。經文反覆用「甘心樂意」來寫這些人。 ✦'},
        {nodes:'30-35節', text:'摩西告訴百姓：猶大支派的比撒列，耶和華已經提他的名召他，用神的靈充滿他，使他能做各樣的工；但支派的亞何利亞伯和他一同被使心裡靈明，也能教導人。'}
      ],
      focus:'今天聚焦在20-29節——百姓照著摩西的話，把各自有的東西一樣一樣拿來，其中有一句專門寫婦女親手紡線。',
      hard:[
        '4-19節的材料和器物清單，前面幾章已經出現過，這裡不用重新記，掃過去知道「要拿的東西很多」就夠。',
        '35:2 寫安息日做工的人「必把他治死」，是經文的原話，這一章沒有再展開；今天的重心在後面20-29節。'
      ]
    },
    verse:'「凡心裏受感和甘心樂意的都拿耶和華的禮物來，用以做會幕和其中一切的使用，又用以做聖衣。」',
    verseRef:'—— 出埃及記 35:21',
    scene:'我是以色列的婦女，心中有智慧，會親手紡線。摩西說凡樂意的，可以把耶和華的禮物拿來，我就把所紡的藍色、紫色、朱紅色線和細麻都拿了來。那天男的女的都有人來，有人帶來胸前針、耳環、戒指和手釧，眾官長拿來了寶石、香料和油。',
    q:'那天百姓一個個把自己有的東西拿來，經文反覆寫他們是「甘心樂意」的。你有沒有過那種時刻——把一樣東西交出去（時間、錢、手藝、一件自己的東西），交出去的那一下，心裡是什麼感覺？',
    choices:[
      {k:'A', text:'把東西交出去這件事，我通常蠻自然的，不太覺得有什麼感覺'},
      {k:'B', text:'交出去的當下會有點捨不得，過一陣子才慢慢覺得值得'},
      {k:'C', text:'我會先想清楚這東西給出去有沒有用，確定了才比較放心給'},
      {k:'D', text:'老實說我不確定，自己給的時候到底是甘心，還是只是不好意思拒絕'}
    ],
    responses:{
      A:'交出去很自然的人，通常是平常就習慣了，不用每次都掙扎一回。這一章也沒有把拿禮物寫成多大的事，經文只是平平地記：有金器的拿金器，有線的拿線，有木頭的拿木頭，每個人拿的是自己手上有的。你不需要讓這件事變得更有感覺。今天什麼都不用多做，只要在心裡記一句：最近我交出去過的一樣東西，是什麼。',
      B:'當下捨不得，過一陣子才覺得值得，這是很真實的順序。這一章只記了百姓拿來的東西、拿的人是誰，沒有寫他們交出去的那一刻心裡有沒有一點不捨，經文沒有說。所以你的捨不得不需要被趕走，也不需要被當成不夠甘心。今天可以做一件小事：想一樣你最近交出去的東西，對自己說一句：「那時候我是有點捨不得，但我還是給了。」',
      C:'先想清楚有沒有用，才比較放心給，是很踏實的做法。這一章裡，摩西先把要什麼、要做什麼講得很清楚：金銀銅、線、木頭、油、寶石，各有各的去處，百姓拿來的時候，是知道這些東西會被做成什麼的。有交代，才放心給，不是小氣。今天可以做一個動作：挑一樣你一直想給、卻卡在「不知道用在哪」的東西，寫下一句你需要先弄清楚的問題。',
      D:'分不清自己是甘心，還是不好意思拒絕，這種不確定很誠實。這一章用「心裡受感」「甘心樂意」來寫那些人，可是經文沒有寫每個人拿東西時心裡到底怎麼想，也沒有替任何一個人打分數。你不需要先把動機分得很乾淨，才有資格給。今天可以對自己說一句：「我現在還分不清，這樣也可以。」'
    },
    reflectionTitle:'甘心交出',
    reflection:'摩西向全會眾轉達耶和華的吩咐，請百姓拿禮物來，也請心裡有智慧的人來做工。會眾退去以後，經文接著寫他們怎麼回應：凡心裡受感、甘心樂意的，男的女的，都把自己有的東西拿來，有金器，有藍色、紫色、朱紅色的線，有細麻、山羊毛、皂莢木、寶石、香料和油。其中特別寫到，心中有智慧的婦女親手紡線，再把所紡的拿來。最後摩西介紹猶大支派的比撒列和但支派的亞何利亞伯，說耶和華已經提名召了他們，用神的靈充滿他們，使他們能做各樣的工，也能教導人。\n\n想一樣你最近交出去的東西，可能是時間、錢，也可能是你的手藝。給的時候，心裡是什麼感覺？是輕鬆、捨不得，還是說不上來？現在回頭看，那一刻你會想對自己說什麼？如果這個禮拜又有一次可以給，你想從手上哪一樣開始？',
    baseItem:{emoji:'🧶', name:'親手紡的線', desc:'「凡心中有智慧的婦女親手紡線，把所紡的藍色、紫色、朱紅色線，和細麻都拿了來。」', slot:'hand'},
    bonusItem:{emoji:'👘', name:'精工做的聖衣', desc:'「精工做的禮服和祭司亞倫並他兒子在聖所用以供祭司職分的聖衣。」', slot:'body'}
  },
  {
    chapter:'EXO36', sceneEmoji:'✋', readTime:4,
    type:'review', reviewOf:['EXO31','EXO32','EXO33','EXO34','EXO35'],
    guide:{
      intro:'帳幕終於開工了。比撒列、亞何利亞伯和一群心裡有智慧的人，從摩西手裡接過百姓拿來的禮物，照山上指示的樣式動手做。可是禮物一直沒有停，百姓每天早上還在拿，多到做工的人放下手上的活去找摩西——這一章的前七節，是全卷少見的一道命令：夠了，別再拿了。',
      outline:[
        {nodes:'1-7節', text:'比撒列、亞何利亞伯和一切心裡有智慧的人從摩西收了禮物開工；百姓每早晨還把甘心獻的拿來，做工的人去對摩西說「富富有餘」；摩西傳命全營，不必再拿，這樣才攔住百姓。 ✦'},
        {nodes:'8-19節', text:'用十幅細麻幔子、五十個金鉤連成帳幕；用十一幅山羊毛幔子、五十個銅鉤連成罩棚；上面再蓋染紅的公羊皮和海狗皮。'},
        {nodes:'20-34節', text:'用皂莢木做帳幕的豎板，每塊底下有兩個帶卯的銀座；再做閂把板穿起來，板和閂都用金子包裹。'},
        {nodes:'35-38節', text:'織繡上基路伯的幔子，做四根柱子；又織帳幕的門簾，做五根柱子和銅座。'}
      ],
      focus:'今天聚焦在3-7節——百姓每天早上還把禮物拿來，多到做工的人停下工去找摩西，摩西只好傳令全營別再拿了。',
      hard:[
        '8-38 節幾乎逐字重複 26 章的帳幕樣式，差別只在 26 章是神吩咐要做，這裡是真的做了；幾肘長、幾塊板、幾個座都不用對照，知道是照樣式做出來的就夠。',
        '幔子、罩棚、豎板、帶卯的銀座、閂這些名詞，只要抓一件事：帳幕是一層一層搭起來、一層一層蓋上去的一頂大帳棚。',
        '這一章拿禮物來的，和 32 章摘金環的是同一群百姓；經文沒有把兩件事放在一起評論，讀的時候也不用替他們算前後的分數。'
      ]
    },
    verse:'「摩西傳命，他們就在全營中宣告說：『無論男女，不必再為聖所拿甚麼禮物來。』這樣才攔住百姓不再拿禮物來。」',
    verseRef:'—— 出埃及記 36:6',
    scene:'這一週你跟著摩西在山上山下來回走了五章：神叫出工匠比撒列的名字，用自己的靈充滿他；山下的百姓摘下耳上的金環鑄了牛犢，摩西卻上山替他們求，求到願意把自己的名字從冊上塗抹；他對神說「你若不親自和我同去，就不要把我們從這裏領上去」；神在他面前宣告自己的名，他下山時面皮發光，自己卻不知道；然後百姓一個一個把東西拿來。今天這一章，同一群人每天早上還在拿，多到做工的人放下手上的活去告訴摩西：已經有餘了。摩西只好傳令全營，不必再拿。',
    q:'從神叫出比撒列的名字，到百姓的禮物多到要被攔住，這一週走了五章。回頭看一眼，哪一幕最貼近你現在的處境？',
    choices:[
      {k:'A', ref:'EXO35', text:'甘心拿來的那一幕——我手上有的東西，拿出來給人用，對我不難'},
      {k:'B', ref:'EXO31', text:'比撒列被叫名字那一幕——我想弄清楚，交到我手上的那份工到底是什麼'},
      {k:'C', ref:'EXO32', text:'摩西替人求情那一幕——有人在我最糟的時候替我開過口，我一直記得'},
      {k:'D', ref:'EXO33', text:'摩西求神親自同去那一幕——老實說，我不確定他這陣子有沒有跟我一起走'}
    ],
    responses:{
      A:'35 章把拿來的東西記得很細：有人拿耳環、戒指，有婦女親手紡線，也有人扛來皂莢木，經文一樣一樣列出來，沒有分誰給得多、誰給得少。到了這一章，同一群人每天早上還在拿，拿到摩西要傳令攔住。給出去對你不難，這是真的，不用謙虛。今天可以把這份不難往外推一步：找一個也常在付出、卻很少被提起的人，跟他說一句：你做的那些，我有看見。',
      B:'神叫比撒列的時候，先說出他的名字，再說用自己的靈充滿他，然後把要做的工一件一件列出來——會幕、法櫃、桌子、燈臺、聖衣。經文沒有寫比撒列是自己去找這份工的。到了這一章，他真的帶著一群人動手了。想弄清楚自己那份工是什麼，是很實在的問題，不是想太多。今天可以先把一件你正在做、而且有人靠著你的事寫下來，看看它是不是已經算一份工。',
      C:'金牛犢那一章，摩西聽見神要滅絕這百姓，他沒有替他們找理由，只是求神轉意；第二天又上山，說如果不赦免，就把他自己的名字從冊上塗抹。經文記下的，是一個人替一群剛做錯事的人開口。這一章，那群人每天早上拿著禮物來——經文沒有把兩件事放在一起評論。如果有人曾經這樣替你開過口，今天可以傳一句話給他：那件事，我一直記得。',
      D:'33 章裡，神說「我自己不同你們上去」，摩西沒有假裝沒聽見，他把話講白：你若不親自同去，就不要領我們上去。經文寫的是摩西開了口，沒有寫他是先確定了才敢開口。不確定他有沒有跟你一起走，經文也沒有給一個檢查的方法，你不必先替自己判出答案。今天只做一件事：把摩西那句話換成你自己的話，寫下一句——這段路，我想要你一起走。'
    },
    reflectionTitle:'富富有餘',
    reflection:'帳幕要開工了。比撒列、亞何利亞伯和一切心裡有智慧的人，從摩西手裡接過百姓拿來的禮物，開始照山上指示的樣式做。可是禮物沒有停：百姓每天早上還把甘心獻的東西拿來，多到做工的人放下手上的活，一起去對摩西說，已經富富有餘了。摩西只好傳令全營，不必再拿，這樣才攔住百姓。這是同一群人——不久前他們摘下耳上的金環，鑄了一隻牛犢；摩西上山替他們求，神沒有把所說的禍降下。經文沒有把這兩件事並排評論，只是把這一次也記了下來。接下來的大半章，就是幔子、豎板、銀座、門簾，一件一件照樣式做出來。\n\n這一週你走了五章：被叫名字的工匠、替人求情的摩西、不肯沒有神同去的那句話、自己不知道的發光、甘心拿來的禮物。最貼近你的是哪一幕？那一幕裡，你比較像誰——被叫的那一個、開口替人求的那一個，還是把東西拿來的那一個？這一週，有沒有一樣東西是你願意拿出來、拿到有人跟你說夠了的？',
    baseItem:{emoji:'🎁', name:'每早的禮物', desc:'「百姓每早晨還把甘心獻的禮物拿來。」', slot:'hand'},
    bonusItem:{emoji:'🧺', name:'有餘的材料', desc:'「因為他們所有的材料夠做一切當做的物，而且有餘。」', slot:'bg'}
  },
  {
    chapter:'EXO37', sceneEmoji:'🔨', readTime:4,
    guide:{
      intro:'二十五章到三十一章，神在山上把會幕和裡面的器物一件一件說過一遍；到了這一章，說過的東西開始真的被做出來。做的人是比撒列，他先做約櫃和施恩座，再做桌子、燈臺和香壇，寫法和二十五章幾乎一樣，只是動詞從「要做」變成「做了」。',
      outline:[
        {nodes:'1-9節', text:'比撒列用皂莢木做櫃，裡外包上精金，鑄金環、做槓子以便抬櫃；又用精金做施恩座，用金子錘出兩個基路伯，安在施恩座的兩頭，高張翅膀遮掩施恩座，臉對臉朝著施恩座。'},
        {nodes:'10-16節', text:'他用皂莢木做一張桌子，包上精金，四圍鑲金牙邊，安金環、穿槓子以便抬桌子；又用精金做桌子上的盤子、調羹、奠酒的瓶和爵。'},
        {nodes:'17-24節', text:'他用精金做一個燈臺，座、幹、杯、球、花，都是接連一塊錘出來的；兩旁杈出六個枝子，加上七個燈盞、蠟剪和蠟花盤，一共用了精金一他連得。 ✦'},
        {nodes:'25-29節', text:'他用皂莢木做四方的香壇，用精金包裹，安金環、穿槓子以便抬壇；又按做香之法做聖膏油和馨香料的淨香。'}
      ],
      focus:'今天聚焦在17-24節——燈臺的座和幹、杯、球、花，是接連一塊錘出來的，22節再說一次：「都是一塊精金錘出來的」。',
      hard:[
        '這一章和二十五章幾乎逐字重複：尺寸（肘、掌）、金環、槓子、金牙邊都不用記，也不用拿來對照，讀過一遍知道「做了」就夠。',
        '器物名（施恩座、基路伯、燈臺、香壇）陌生也沒關係，只要抓一件事：二十五章神說「要做」的東西，這裡寫成「做了」。'
      ]
    },
    verse:'「球和枝子是接連一塊，都是一塊精金錘出來的。」',
    verseRef:'—— 出埃及記 37:22',
    scene:'二十五章，神在山上把會幕裡的櫃、桌子、燈臺一件一件說過一遍，那時候都還只是「要做」。到了這一章，比撒列用皂莢木做櫃，包上精金，用金子錘出兩個基路伯，又做了桌子、燈臺和香壇。燈臺的座和幹、杯、球、花，是接連一塊錘出來的。',
    q:'二十五章神說過要做的東西，到了這一章，經文寫的是「他做了」，而且一樣一樣都寫下來。你有沒有一件事，很久以前就說過要做，直到最近才真的動手把它做出來？',
    choices:[
      {k:'A', text:'有，我說過要做的事大多都會去做，這種事對我不算難'},
      {k:'B', text:'有，真的動手做的那天，我才發現自己拖了好久，心裡一直放不下'},
      {k:'C', text:'有，我會想弄清楚，當初為什麼拖到現在才做，是時機還是我自己'},
      {k:'D', text:'老實說我有一件說了很久的事到現在還沒動手，我不確定自己做不做得出來'}
    ],
    responses:{
      A:'說了就去做的人，常常不覺得自己做了什麼了不起的事，因為對你來說那只是順手。這一章的寫法也是這個口氣：二十五章說過的櫃、桌子、燈臺、香壇，到了三十七章，經文只平平地寫「比撒列用皂莢木做櫃」，一件一件做出來，沒有多加一句讚美。今天對自己說一句就好：我說了就做的事，我不用急著把它看小。',
      B:'做出來那天才發現自己拖了很久，還一直放不下，這種感覺不少人都有過。這一章裡，經文沒有寫比撒列從說到做之間隔了多久，也沒有寫他心裡怎麼想，只寫了他做了什麼、用什麼做。你放不下的，不代表你做得不夠好，只代表這件事對你有重量。今天可以先告訴一個人：那件事，我終於動手了。',
      C:'想先弄清楚為什麼拖，是很清楚的頭腦，不是找藉口。這一章沒有解釋從「要做」到「做了」之間發生了什麼，經文只記下結果，連燈臺怎麼錘出來都沒有交代過程。你不需要現在就把原因找齊，才可以往前一步。今天挑那件事最小的一個動作，大概五分鐘能做完的那種，現在就先做它。',
      D:'一件事說了很久還沒動手，你不確定自己做不做得出來，這是誠實的話。這一章是一整章「做了」，但經文也沒有寫他們動手前有沒有把握，只是一件一件寫下去。你不用先確定做得出來，才可以靠近它。今天找一個你信得過的人，對他說一句：我有一件事說很久了，還沒開始，我想先讓你知道。'
    },
    reflectionTitle:'說過的做成了',
    reflection:'二十五章到三十一章，神在山上把會幕和裡面的器物一件一件說過一遍：櫃和施恩座、桌子、燈臺、香壇，尺寸和材料都交代得很細。到了這一章，比撒列真的動手做出來了，經文用的幾乎是同樣的話，只是把「要做」換成「做了」。連燈臺那一塊，座和幹、杯、球、花，也是接連一塊，從一塊精金錘出來的。最後香壇和聖膏油、香也做成了，這一章就停在那裡。\n\n寫一句：有一件說過的事，我這個禮拜可以先動手的最小一步是什麼？',
    baseItem:{emoji:'🕯️', name:'精金的燈盞', desc:'「用精金做燈臺的七個燈盞，並燈臺的蠟剪和蠟花盤。」', slot:'hand'},
    bonusItem:{emoji:'🥇', name:'金牙邊', desc:'「又包上精金，四圍鑲上金牙邊。」', slot:'hat'}
  },
  {
    chapter:'EXO38', sceneEmoji:'🪞', readTime:4,
    guide:{
      intro:'這一章接續前面的「要做」，變成一件一件「做成了」：燔祭壇、洗濯盆、帳幕四圍的院子，最後是一份清點，記下做這一切用了多少金、銀、銅。整章的重心在器物與數字，只有一句話提到做洗濯盆用的材料，是會幕門前伺候的婦人的鏡子。',
      outline:[
        {nodes:'1-7節', text:'比撒列用皂莢木做燔祭壇，四方形，四個角與壇連成一塊，全部用銅包裹；壇上的盆、鏟子、盤子、肉鍤子、火鼎都是銅做的，另有銅網、環子和包銅的槓子，用來抬壇。'},
        {nodes:'8節', text:'他用銅做洗濯盆和盆座，用的是會幕門前伺候的婦人的鏡子。整章只有這一句提到這件事，經文沒有再多說什麼。 ✦'},
        {nodes:'9-20節', text:'接著做帳幕的院子：南北兩面各有一百肘的細麻帷子，西面五十肘，東面五十肘，帶卯的銅座、銀鉤、銀杆，門簾用藍、紫、朱紅線和細麻繡成，橛子都是銅的。'},
        {nodes:'21-23節', text:'這是帳幕所用物件的總數，由祭司亞倫的兒子以他瑪點算；這一切都是猶大支派的比撒列做的，與他同工的有但支派的亞何利亞伯，他是雕刻匠，又是巧匠，又能繡花。'},
        {nodes:'24-31節', text:'最後記下獻上的金、銀、銅各有多少，銀子來自每個被數的人所出的半舍客勒，並說明這些材料各用在哪些座、鉤、壇和橛子上。'}
      ],
      focus:'今天聚焦在第8節——洗濯盆是用會幕門前伺候的婦人的鏡子做的，這一句很短，前後都是器物與數字。',
      hard:[
        '9-20 節的尺寸、柱子與座的數目不用記，只要看出院子四面圍著帷子。',
        '24-31 節的金銀銅總數是帳目，讀過去就好，不用算也不用背。',
        '9-12 節南、北兩面的句子幾乎一模一樣，看到重複的句子，讀一次就夠了。'
      ]
    },
    verse:'「他用銅做洗濯盆和盆座，是用會幕門前伺候的婦人之鏡子做的。」',
    verseRef:'—— 出埃及記 38:8',
    scene:'我是在會幕門前伺候的婦人之一。我們把自己的鏡子拿來了。比撒列用這些銅，做成洗濯盆和盆座。',
    q:'整章都是尺寸和材料，只有一句提到，洗濯盆是用在會幕門前伺候的婦人的鏡子做的。經文沒有寫她們怎麼想，只寫了鏡子被拿去做成別的東西。你有沒有把一樣自己每天貼身用的東西，交出去過？',
    choices:[
      {k:'A', text:'我沒有特別捨不得的東西，要交就交了，這對我不難'},
      {k:'B', text:'有，交出去那天心裡空了一下，後來才慢慢習慣沒有它'},
      {k:'C', text:'我會先問這東西交出去之後用在哪裡，知道了才放得下手'},
      {k:'D', text:'老實說我做不到，每天用慣的東西，我很難放手'}
    ],
    responses:{
      A:'對你來說不難，就是不難，這不需要被說成輕描淡寫。這一章對這件事也寫得很平：鏡子被拿去做成洗濯盆，經文只用了一句話，沒有寫誰捨得、誰不捨得，也沒有給這個舉動加上評語。你不用再多想一層什麼。今天什麼都不用做，只要在心裡記一句：我手上用的東西，有的可以輕輕交出去，有的不行，兩種我都先看見就好。',
      B:'空了一下，是真的。這一章沒有寫那些婦人交出鏡子時心裡怎麼樣，經文只說鏡子變成了洗濯盆，並沒有告訴我們她們是不是也有一點空。所以你的空，不需要用經文去對照，也不需要被解釋掉。習慣沒有它之前，那一段本來就會有點不自在。如果身邊有人知道你交出過那樣東西，今天可以跟他說一句：「那時候其實我有點捨不得。」',
      C:'想知道交出去用在哪裡，是很自然的。這一章剛好有答案：鏡子被做成洗濯盆，放在會幕的院子裡，整章的材料都有清清楚楚的去處，最後還有一份帳目記下用了多少。經文沒有寫那些婦人當時知不知道，也沒有說她們問不問。你想先知道，不是小氣，是要放得安心。下次有人要你交出什麼，可以先問一句：「這個會用在哪裡？」問清楚再決定。',
      D:'做不到，也是一句實話。這一章沒有要誰比較，經文只寫了那一句，沒有寫別人有沒有捨不得，也沒有說一定要交。你不需要現在就找出一樣東西來交。每天用慣的東西，本來就連著很多日子。今天可以拿起那樣東西，對自己說一句：「這個我還要留著，現在不交。」'
    },
    reflectionTitle:'門前的鏡子',
    reflection:'出埃及記三十八章是會幕工程的後半段：比撒列用皂莢木做了燔祭壇，用銅做洗濯盆和盆座，再做成帳幕四圍的院子。後面是一份帳目，記下獻上的金、銀、銅各有多少，每個被數的人出半舍客勒，銀子用來鑄座和鉤。整章幾乎都是尺寸與數目，唯一提到人的，是第8節那一句：洗濯盆是用會幕門前伺候的婦人的鏡子做的。經文沒有說她們是誰，也沒有說她們怎麼想。\n\n讀完這一章，如果只記一個畫面，你會記下哪一個？是第8節那一句話，還是後面一份份寫得清清楚楚的帳？有沒有哪一樣你每天都在用的東西，你從來沒想過它有一天可能被拿去做別的用處？寫下一個畫面，或一樣東西的名字就夠了。',
    baseItem:{emoji:'🔥', name:'銅做的器具', desc:'「他做壇上的盆、鏟子、盤子、肉鍤子、火鼎；這一切器具都是用銅做的。」', slot:'hand'},
    bonusItem:{emoji:'🧶', name:'繡花的巧工', desc:'「他是雕刻匠，又是巧匠，又能用藍色、紫色、朱紅色線，和細麻繡花。」', slot:'body'}
  },
  {
    chapter:'EXO39', sceneEmoji:'🥼', readTime:5,
    guide:{
      intro:'這一章是做完的一章：比撒列和做工的人，照著前面吩咐過的樣式，把以弗得、胸牌、外袍、內袍和聖冠上的牌一件一件做成，接著所有器具都送到摩西那裡。全章最後一句，才是這一章的重點——摩西看見，然後祝福。',
      outline:[
        {nodes:'1-21節', text:'做以弗得、肩帶上刻名字的兩塊紅瑪瑙，以及鑲了四行寶石的胸牌。這一段與第 28 章吩咐的內容幾乎逐字相同，多次重複「是照耶和華所吩咐摩西的」。'},
        {nodes:'22-31節', text:'做以弗得的藍色外袍，底邊有石榴和金鈴鐺；為亞倫和他的兒子做內袍、冠冕、頭巾、褲子和腰帶；又用精金做聖冠上的牌，刻著「歸耶和華為聖」。'},
        {nodes:'32-41節', text:'帳幕和會幕的工做完了。他們把帳幕和每一樣器具、每一件聖衣，都送到摩西那裡，經文一項一項列出來。'},
        {nodes:'42-43節', text:'「這一切工作都是以色列人照耶和華所吩咐摩西做的。」摩西看見一切的工都做成了，就給他們祝福。 ✦'}
      ],
      focus:'今天聚焦在 42-43 節——工做完了，摩西「看見」，然後「給他們祝福」。',
      hard:[
        '1-31 節的衣服尺寸、寶石名稱、金環鍊子的接法，不用記，也不用一項一項對照；這一段和第 28 章幾乎逐字重複，讀的時候看到「是照耶和華所吩咐摩西的」反覆出現，抓住這一個節奏就夠了。',
        '33-41 節是器具清單，名稱陌生是正常的；只要知道這是「做好的東西被送到摩西面前」，讀到 43 節停下來就好。'
      ]
    },
    verse:'「耶和華怎樣吩咐的，他們就怎樣做了。摩西看見一切的工都做成了，就給他們祝福。」',
    verseRef:'—— 出埃及記 39:43',
    scene:'帳幕和會幕的工做完了，聖衣也一件一件織好、縫好。做工的人把所有的東西都送到摩西面前，從鉤子、板子，到燈臺、香料，再到亞倫和他兒子要穿的聖衣。經文沒有寫摩西說了多少話，只寫他看見一切的工都做成了，就給他們祝福。',
    q:'做了這麼久的工，最後被人認真看過，然後聽到一句「好」——經文只用一節寫完這個場面。你有沒有過這樣的時候：你做完一件事，有人真的把它從頭看過，然後對你說了一句好話？',
    choices:[
      {k:'A', text:'有，我身邊有人會這樣看我做的事，這部分我不缺'},
      {k:'B', text:'有過一次，到現在我還記得那句話，每次想起來心裡都暖暖的'},
      {k:'C', text:'我比較在意的是做出來的東西對不對，有沒有人說好其實不是重點'},
      {k:'D', text:'老實說我很少讓別人看到我做完的東西，也不太確定自己想不想被看'}
    ],
    responses:{
      A:'身邊有人會好好看你做的東西，是一份不容易的福氣，也是別人用心給你的。這一章最後那一節很安靜：「摩西看見一切的工都做成了，就給他們祝福。」經文沒有寫他說了什麼長篇大論，只寫了他看見、然後祝福。你已經有這樣的人，這份日常值得多留意一下。這週找個機會，對那個人說一句：「上次你看完說的那句話，我後來一直記得。」',
      B:'一句好話可以放很久，這是很多人都知道的事。這一章寫得很簡單：工做完，摩西看見，就給他們祝福，沒有寫祝福的話是什麼。可見重點是「他真的看了」，而不只是話本身。你還記得那句話，也許也是因為那個人當時真的看過你的東西。今天可以做的一件事：想一個你也這樣看過的人，對他說一句：「我有看到你做的那件事，做得很好。」',
      C:'在意東西本身對不對，是做事認真的人會有的樣子。這一章也是這樣開始的：整章反覆寫「是照耶和華所吩咐摩西的」，工都是照著做的。可是最後一節沒有停在「做對了」，它多寫了一句：摩西看見，就給他們祝福。經文沒有說這份祝福是必要的，只是把它寫了下來。今天不用改變什麼想法，只記一句：我最近做完的那件事，有沒有人真的看過。',
      D:'很少讓人看到，也不確定想不想被看，這兩件事都是真的，不用先分出誰對誰錯。這一章沒有要求做工的人站出來接受稱讚；經文寫的是東西被送到摩西面前，摩西看見了，祝福他們。它沒有寫那些人當時的心情。今天不用做什麼大事，只要找一件你做完的小東西，對一個信得過的人說一句：「你可以看一下這個嗎？」'
    },
    reflectionTitle:'被看見的完成',
    reflection:'這一章是前面許多章的回聲：從第 25 章起，神吩咐摩西造帳幕、做聖衣，每一樣都有樣式；到了第 39 章，比撒列和做工的人一件一件照著做成。以弗得、胸牌、外袍、冠上的牌，一一列出，一再重複「是照耶和華所吩咐摩西的」。到了 32 節以後，所有的器具被送到摩西面前，經文連鉤子和橛子都沒有略過。最後的 43 節只有兩個動作：摩西看見一切的工都做成了，就給他們祝福。經文沒有寫祝福的內容，也沒有寫做工的人有什麼反應。\n\n寫下一個你做完的東西，和一個認真看過它的人。',
    baseItem:{emoji:'🟦', name:'全藍的外袍', desc:'「他用織工做以弗得的外袍，顏色全是藍的。」', slot:'body'},
    bonusItem:{emoji:'👑', name:'聖冠上的牌', desc:'「他用精金做聖冠上的牌，在上面按刻圖書之法，刻著『歸耶和華為聖』。」', slot:'hat'}
  },
  {
    chapter:'EXO40', sceneEmoji:'🏕️', readTime:5,
    type:'node', node:{title:'榮光充滿帳幕', text:'從開頭幾章在埃及的哀聲，到這一章雲彩遮蓋會幕，出埃及記四十章你走完了。一群被奴役的人被領出埃及、在西奈山立約、照圖樣造好帳幕，最後神住進他們中間。'},
    guide:{
      intro:'出埃及記從一群在埃及做苦工、向神哀求的奴隸開始，走過十災、紅海、曠野和西奈山，最後停在這一章。這一章前半是耶和華吩咐摩西在正月初一立起帳幕、擺好每一件器具、膏抹亞倫和他的兒子；後半是摩西一件一件照著做完。工一做完，雲彩就遮蓋會幕，耶和華的榮光充滿了帳幕；從此以後，雲彩收上去，以色列人就起程，雲彩不收上去，他們就停下來。',
      outline:[
        {nodes:'1-15節', text:'耶和華吩咐摩西：正月初一日要立起帳幕，把法櫃、桌子、燈臺、金壇、燔祭壇、洗濯盆一一安放好，用膏油抹帳幕和器具，又要給亞倫和他兒子穿上聖衣、膏他們供祭司的職分。'},
        {nodes:'16-33節', text:'摩西都照著做了。第二年正月初一日帳幕立起來，他一件一件安放器具，每做完一件，經文就記一句「是照耶和華所吩咐他的」；最後立了院帷、掛上門簾，摩西就完了工。'},
        {nodes:'34-35節', text:'雲彩遮蓋會幕，耶和華的榮光充滿了帳幕，連摩西也不能進去，因為雲彩停在其上。'},
        {nodes:'36-38節', text:'從此雲彩收上去，以色列人就起程；雲彩不收上去，他們就等。白天雲彩在帳幕上，夜間雲中有火，在以色列全家眼前，在他們所行的路上都是這樣。 ✦'}
      ],
      focus:'今天聚焦在38節——全卷最後一句「在他們所行的路上都是這樣」，不是某一天的奇事，而是往後每一天的樣子。',
      hard:[
        '1-15節是吩咐、16-33節是照做，內容幾乎一模一樣，器具名稱前幾章都出現過，不用逐件對照；只要注意後半每做完一件就重複一句「是照耶和華所吩咐他的」，這一句全章出現了八次。',
        '35節說摩西不能進會幕，經文給的理由是「雲彩停在其上，並且耶和華的榮光充滿了帳幕」，照這個理由讀就好，經文沒有說是摩西做錯了什麼。'
      ]
    },
    verse:'「日間，耶和華的雲彩是在帳幕以上；夜間，雲中有火，在以色列全家的眼前。在他們所行的路上都是這樣。」',
    verseRef:'—— 出埃及記 40:38',
    scene:'這一卷是從埃及的磚窯開始的，那時候以色列人做著苦工，向神哀求。後來他們出了埃及，過了紅海，在曠野裡吃嗎哪，在西奈山下聽見十條誡命，也在山下造了金牛犢。第二年正月初一日，摩西照著山上指示的樣式，把帳幕一件一件立起來，最後把院子的門簾掛上，就完了工。就在那時候，雲彩遮蓋會幕，耶和華的榮光充滿了帳幕，連摩西也不能進去。從那天起，雲彩收上去，他們就拔營起程；雲彩停著，他們就留下來等。白天是雲，夜裡雲中有火，在他們所行的路上都是這樣。',
    q:'出埃及記最後一句不是某一天的奇事，而是「在他們所行的路上都是這樣」——走了四十章，回頭看，原來每一段路都有雲彩在上面。你有沒有走完一段很長的路，回頭看才發現「原來一路都是這樣」的時候？',
    choices:[
      {k:'A', text:'有，我滿常回頭看的，一路有人陪著走過來，這對我來說不陌生'},
      {k:'B', text:'有，回頭看的那一刻突然很想哭，原來那麼長一段路是這樣撐過來的'},
      {k:'C', text:'我會想，回頭看到的「一路都是這樣」，會不會是事後才整理出來的'},
      {k:'D', text:'老實說我還在路的中間，回頭看不太出什麼，不確定是不是一路都這樣'}
    ],
    responses:{
      A:'常回頭看的人，通常不是一次就看清楚的，是一次一次對照出來的。這一章也是這樣寫的：摩西每做完一件，經文就補一句「是照耶和華所吩咐他的」，前後一共八次，像在一路點名。你已經習慣回頭數算，這是走過的路留給你的。今天可以對自己說一句具體的話，把那個陪你走過來的人的名字放進去：「那一段，是有他在我才走得過來。」',
      B:'回頭看的那一刻想哭，不是軟弱，是那段路的重量終於被看見了。經文沒有寫以色列人看見榮光充滿帳幕時是什麼表情，只寫了雲彩怎麼停、怎麼收上去，平平地記下來。可是對一群從磚窯走出來的人，那平平的一句可能很重。今天可以找一個陪你走過那段路的人，跟他說：「回頭看才知道，那時候多虧有你。」',
      C:'這個問題很誠實。這一章最後三節，確實是寫的人站在後面總結的口氣：「在他們所行的路上都是這樣」。但它總結的內容很具體——雲彩收上去就起程、不收上去就等，白天是雲、夜裡是火，是一天一天看得見的事。回頭整理不一定是事後編出來的，也可能是走完了才看清楚。今天可以找一個認識你夠久的人，問他一句：「你看我這幾年，是怎麼走過來的？」',
      D:'還在路中間看不出什麼，是很正常的事。以色列人在曠野裡也是一天一天走，雲彩收上去就起程，不收上去就等，經文沒有說他們當時都看得懂。「在他們所行的路上都是這樣」是放在全卷最後的一句，不是放在半路上。你不用現在就看出全貌，今天只要記下一件這週真的發生過的小事，留給以後回頭的自己看。'
    },
    reflectionTitle:'一路如此',
    reflection:'出埃及記從一群在埃及做苦工的人開始，他們的哀聲達到神面前；接著是摩西蒙召、十災、逾越節、過紅海，曠野裡的苦水、嗎哪和磐石出水，西奈山上的十條誡命，還有山下的金牛犢和摩西的代求。最後幾章，百姓甘心把東西拿來，工匠照著山上的樣式把帳幕做好。這一章摩西把帳幕立起來，工一完，雲彩就遮蓋會幕，耶和華的榮光充滿了帳幕，連摩西都不能進去。全卷的最後一句，不是一個大場面，而是往後每一天的樣子：雲彩收上去就走，不收上去就等，在他們所行的路上都是這樣。\n\n如果把你最近這幾年寫成一卷書，開頭會是哪一天，那時候你在哀求什麼？走到現在，有沒有哪一段，當時只顧著一天一天走，看不出什麼，現在回頭才看得出「原來一直都是這樣」？如果這一卷要寫一句最後的話，像出埃及記那樣不是大場面、而是往後每一天的樣子，你會寫什麼？',
    baseItem:{emoji:'🌥️', name:'充滿帳幕的榮光', desc:'「當時，雲彩遮蓋會幕，耶和華的榮光就充滿了帳幕。」', slot:'bg'},
    bonusItem:{emoji:'📐', name:'照所吩咐的', desc:'「摩西這樣行，都是照耶和華所吩咐他的。」', slot:'hat'}
  }
,
  // ══ 利未記 LEV1-27（2026-10-23 產批，11/20-12/14；合併日 11/27 利 8+9、12/09 利 21+22）══
  {
      // LEV1 一般章（開卷）｜路徑 B｜hand／bg
      chapter:'LEV1', sceneEmoji:'⛺', readTime:4,
      guide:{
        intro:'出埃及記最後，耶和華的榮光充滿了帳幕，摩西連進都進不去。利未記一開頭，聲音就從會幕裡出來，呼叫摩西的名字。這一章是整卷書的第一份條例：有人要獻燔祭給耶和華，該怎麼獻。燔祭是整隻牲畜全部燒在壇上的祭，經文照牛、羊、鳥三種供物各寫一遍。',
        outline:[
          {nodes:'1-2節', text:'耶和華從會幕中呼叫摩西，吩咐他告訴以色列人：若有人要獻供物，要從牛群羊群中獻牲畜。'},
          {nodes:'3-9節', text:'供物若是牛，要獻沒有殘疾的公牛，在會幕門口獻上。獻的人按手在牲的頭上，燔祭便蒙悅納；之後祭司照步驟把牲畜擺在壇上燒。 ✦'},
          {nodes:'10-13節', text:'供物若是綿羊或山羊，要獻沒有殘疾的公羊，步驟和牛大致相同。'},
          {nodes:'14-17節', text:'供物若是鳥，要獻斑鳩或雛鴿；祭司把鳥拿到壇前，除掉嗉子和髒物，把鳥撕開但不撕斷，燒在壇上。'}
        ],
        focus:'今天聚焦在第4節——按手在牲的頭上，燔祭「便蒙悅納」。',
        hard:[
          '3-17 節宰、切、洗、燒的步驟，牛、羊、鳥各寫一遍，句子很像。不用背，抓住三個重複的結尾就好：「這是燔祭，是獻與耶和華為馨香的火祭」。',
          '「燔祭」是整隻牲畜全部燒在壇上；後面幾章會讀到另外幾種祭，各有各的用途，今天只看這一種。'
        ]
      },
      verse:'「他要按手在燔祭牲的頭上，燔祭便蒙悅納，為他贖罪。」',
      verseRef:'—— 利未記 1:4',
      scene:'帳幕才剛立好，耶和華的榮光充滿了裡面，摩西進不去。這時候，聲音從會幕裡傳出來，叫他的名字，然後吩咐他：你去告訴以色列人，若有人要獻供物給我，該怎麼獻。',
      q:'第4節只寫了一個動作：按手在牲的頭上，燔祭「便蒙悅納」。經文沒有寫獻的人要先表現得怎麼樣，也沒有寫他要先把自己整理好，只寫了按手，然後蒙悅納。讀到這一句，你心裡比較像哪一種反應？',
      choices:[
        {k:'A', text:'還好，「被接納」這件事我大致有底，今天讀起來沒有特別卡'},
        {k:'B', text:'我會先想「蒙悅納」在這裡是什麼意思，跟後面的「為他贖罪」怎麼接，想清楚才讀得下去'},
        {k:'C', text:'讀到有點鬆一口氣，可是又不太敢信，好像哪裡還有條件沒讀到'},
        {k:'D', text:'老實說我進不去這句話，我習慣的是要表現好才算數'}
      ],
      responses:{
        A:'有底就是有底，不需要硬找出一個卡住的地方。這一章也寫得很平：蒙悅納是順著按手這個動作寫下來的，經文沒有加上「要先怎麼樣」。你的踏實，今天原樣放著就好。要留一句的話，對自己說：「蒙悅納，是被給的。」說完就繼續讀下去。',
        B:'想先弄清楚，是認真讀的樣子。這一節有兩件事並排寫：蒙悅納，還有為他贖罪；經文沒有告訴我們兩者之間誰先誰後，也沒有多解釋。能確定的是，第1節是耶和華先開口，呼叫摩西，這份條例從頭到尾是神先交代的。讀完今天，可以問自己一個問題：這一章裡，是誰先開口的？',
        C:'鬆一口氣，加上不敢信，兩個感覺可以一起存在。經文說了按手，也說了蒙悅納；它沒有說「但是還要加上什麼」，這一節沒有寫第二個條件。不敢信的那一部分，不必壓下去。今天可以在備忘錄記一句：「我讀到蒙悅納，有點不敢信。」只是記下來，不用解決。',
        D:'習慣要表現好才算數，那是很多人過日子的方式，不是你的毛病。這一節沒有要你立刻改掉這個習慣，它也沒有寫獻的人先做了什麼好事。你不需要現在就相信它。今天只要對神說一句：「我讀到了，這句我還進不去。」說這一句就夠了。'
      },
      reflectionTitle:'會幕裡的聲音',
      reflection:'利未記第一章，是整卷書的開頭。出埃及記的最後，榮光充滿帳幕，摩西進不去；這裡，耶和華從會幕中呼叫他，接著交代燔祭怎麼獻。經文照牛、羊、鳥三種供物各寫一遍，每一種都是沒有殘疾的，每一種的結尾都說這是獻與耶和華為馨香的火祭。中間的第4節只有一句：按手在牲的頭上，燔祭便蒙悅納。\n\n讀完這一章，如果只留一個畫面，你會留哪一個？是第1節那個從會幕裡出來的聲音，還是第4節按手的那一個動作？寫一個畫面，或一個詞就夠了。',
      baseItem:{emoji:'🌲', name:'擺在火上的柴', desc:'「祭司亞倫的子孫要把火放在壇上，把柴擺在火上。」', slot:'hand'},
      bonusItem:{emoji:'🔔', name:'會幕中的呼叫', desc:'「耶和華從會幕中呼叫摩西，對他說：」', slot:'bg'}
    },
  {
      // 一般章（條例段）・路徑 C 處境提問・無互動
      chapter:'LEV2', sceneEmoji:'🧂', readTime:3,
      guide:{
        intro:'上一章是從牛羊鳥類取來的燔祭，這一章換成田裡和灶上的東西：細麵、油、乳香、鹽。這叫素祭，是給當時以色列人的條例，說明用這些東西獻給耶和華，要怎麼準備、祭司取哪一部分、剩下的歸誰。全章十六節，大半是在重複同一件事：細麵加油，用不同的方法做成。',
        outline:[
          {nodes:'1-3節', text:'素祭的基本做法：細麵澆上油，加上乳香，帶到祭司那裡。祭司取出一把，燒在壇上作紀念，所剩的歸給亞倫和他的子孫。'},
          {nodes:'4-10節', text:'三種做法：爐中烤的、鐵鏊上做的、煎盤做的。三種都是細麵和油，說完同樣交代：帶到耶和華面前，祭司取出作紀念的燒在壇上，所剩的歸給亞倫和他的子孫。'},
          {nodes:'11-13節', text:'不可有酵，也不可燒酵和蜜；一切供物都要配鹽，不可缺了「你神立約的鹽」。 ✦'},
          {nodes:'14-16節', text:'若獻初熟之物，要用烘了的新穗子，抹上油，加上乳香；祭司把作紀念的部分焚燒。'}
        ],
        focus:'今天聚焦在第13節——整章講的都是平常的東西，到了這一節，連鹽也被特別提出來。',
        hard:[
          '4-10 節烤、鏊、煎三種做法不用分辨，只要看出三種都是細麵和油，結尾的交代也一樣。',
          '「作為紀念」是祭司從供物中取出一把燒在壇上的那一部分，讀到這個詞，知道是那一把就夠了。',
          '酵、蜜、鹽三樣規定，經文只寫了「不可」和「要」，沒有寫每一樣代表什麼；讀的時候把規定看過就好，不用急著替它們找意思。'
        ]
      },
      verse:'「凡獻為素祭的供物都要用鹽調和，在素祭上不可缺了你神立約的鹽。一切的供物都要配鹽而獻。」',
      verseRef:'—— 利未記 2:13',
      scene:'我們家今年的新麥磨成了細麵。我拿一點出來，調上油，加了乳香，走到會幕的院子，交給亞倫的子孫。祭司從裡面抓出一把，放在壇上燒。剩下的那些，他說是他們的份。',
      q:'素祭用的是細麵、油、乳香、鹽，都是平常灶上的東西。祭司只取出一把燒在壇上，其餘的歸給祭司。你有沒有覺得，自己手上能拿出來的，只是這種平常的東西，好像不太算什麼？',
      choices:[
        {k:'A', text:'有，我常覺得自己手上的太普通，好像不值得拿出來'},
        {k:'B', text:'我手上本來就是平常日子裡的東西，我沒有覺得不夠'},
        {k:'C', text:'老實說我不太想去想這個，今天只想把這章讀完'},
        {k:'D', text:'我比較好奇：為什麼細麵、油、鹽要寫得這麼細，各有什麼用'}
      ],
      responses:{
        A:'覺得不值得，是很真的感覺。這一章整章寫的就是平常的東西：細麵、油、乳香，連做法也只是烤一烤、煎一煎。經文有寫祭司取出一把，沒有寫要多少量，也沒有寫拿來的人手上寬裕不寬裕。你覺得普通，不需要被說服成不普通。今天找一件你平常每天在做的小事，對自己說一句：「這個也是我的日子。」',
        B:'平常日子裡的東西，本來就是日子的一部分，沒覺得不夠，這很踏實。這一章也沒有把平常的東西寫成小事：「凡獻給耶和華的素祭」、「一切的供物都要配鹽」，連鹽都被提出來，說明是「你神立約的鹽」。經文沒有寫這些東西多貴重，只寫它們被帶到耶和華面前。今天什麼都不用做，只要在心裡記一句：我手上平常的東西，我先看見它們。',
        C:'今天只想讀完，這樣也可以。這一章不長，十六節，大半是同一件事的重複，讀快一點不會漏掉什麼重要的步驟。經文也沒有要誰停在哪一節。要是還想多停一下，可以只看第13節，那一節把鹽特別提出來。今天的小步：讀到第13節，在心裡停三秒再往下。',
        D:'會好奇它為什麼寫得這麼細，這很誠實。這一章有寫到每一樣的規定：不可有酵，不可燒酵和蜜，要用鹽調和，鹽是「你神立約的鹽」。經文沒有解釋這些東西各自代表什麼，只寫了該怎麼做。可以先不替它們找意思，只問一個問題：這一章把這麼多平常的東西，一件一件帶到耶和華面前，我讀到的是什麼？'
      },
      reflectionTitle:'平常的物',
      reflection:'利未記第二章是素祭的條例。獻的不是牛羊，是細麵、油、乳香，可以烤、可以在鐵鏊上做、也可以煎；不可以有酵，也不可燒酵和蜜，每一份都要配鹽，並且稱為「你神立約的鹽」。祭司從供物中取出一把作為紀念，燒在壇上，所剩的歸給亞倫和他的子孫。若獻的是初熟之物，就用烘了的新穗子，抹上油，加上乳香。\n\n讀完這一章，有哪一樣平常的東西，是你今天用了好幾次的？寫下它的名字就夠了，不用寫它有什麼意義。',
      baseItem:{emoji:'🌾', name:'初熟的新穗子', desc:'「若向耶和華獻初熟之物為素祭，要獻上烘了的禾穗子，就是軋了的新穗子，當作初熟之物的素祭。」', slot:'hat'},
      bonusItem:{emoji:'🤍', name:'至聖的一份', desc:'「這是獻與耶和華的火祭中為至聖的。」', slot:'body'}
    },
  {
      // 一般章｜路徑 B｜平安祭｜一句式默想
      chapter:'LEV3', sceneEmoji:'🪑', readTime:3,
      guide:{
        intro:'這一章是第三種祭：平安祭。條例分成三段，依獻上的是牛、羊還是山羊來寫，每一段的流程幾乎一樣：獻的人把手按在供物的頭上，在會幕前宰了，亞倫的子孫把血灑在壇的周圍，再把脂油取下，燒在壇上，獻給耶和華。這一章只寫獻上的這一邊；獻的人自己怎麼吃，要到第七章才寫到。',
        outline:[
          {nodes:'1-5節', text:'從牛群中獻：公的母的都可以，必用沒有殘疾的，獻在耶和華面前。獻的人按手在供物的頭上，宰於會幕門口；亞倫的子孫把血灑在壇的周圍，把脂油和腰子、肝上的網子取下，燒在壇上，是獻與耶和華為馨香的火祭。'},
          {nodes:'6-11節', text:'從羊群中獻：公的母的都可以，必用沒有殘疾的；若獻羊羔，必在耶和華面前獻上。步驟同前，只多提到整肥尾巴要在靠近脊骨處取下；祭司在壇上焚燒，是獻給耶和華為食物的火祭。'},
          {nodes:'12-16節', text:'若是山羊，也必在耶和華面前獻上。同樣按手、宰、灑，把脂油取下，燒在壇上，作為馨香火祭的食物。經文說：「脂油都是耶和華的。」 ✦'},
          {nodes:'17節', text:'全章收在一條定例：在你們一切的住處，脂油和血都不可吃；這要成為世世代代永遠的定例。'}
        ],
        focus:'今天聚焦在「在耶和華面前」這一句——三段各寫了一次，經文沒有寫獻的人心裡在想什麼，只寫他們按手、然後獻在耶和華面前。',
        hard:[
          '1-16節是同一套流程寫了三遍（牛、羊、山羊），讀一遍就夠了，另外兩段只看不同的地方：羊多提了整肥尾巴，山羊沒有。',
          '脂油、腰子、肝上的網子是牲畜內臟部位的名稱，不用記；只要知道這些是被取下、燒在壇上的部分，經文說都是耶和華的。',
          '這一章只寫獻上的條例，沒有寫什麼場合獻、為什麼獻；用途要到第七章才多交代，今天先不追。'
        ]
  },
      verse:'「人的供物若是山羊，必在耶和華面前獻上。」',
      verseRef:'—— 利未記 3:12',
      scene:'會幕剛立好，條例一章一章交代下來，今天輪到第三種祭。獻的人牽著牛、羊或山羊來到會幕前，先把手按在供物的頭上。三段經文各寫了一次同樣的話：在耶和華面前。經文沒有記下獻的人說了什麼，只記下他把手按上去，然後把供物獻在耶和華面前。',
      q:'三段經文各寫了一次「在耶和華面前」，牛、羊、山羊都一樣。經文沒有寫獻的人心裡怎麼想、有沒有話要說，只寫他把手按在供物的頭上。你現在有沒有一件事，是想帶到神面前、卻還沒帶的？',
      choices:[
        {k:'A', text:'有，我想先弄清楚該怎麼帶、什麼時候帶，我才放心開口'},
        {k:'B', text:'老實說我做不到，一想到要把它擺在神面前，我就想把它收回去'},
        {k:'C', text:'我已經習慣把事情一件一件帶到神面前，這對我不難'},
        {k:'D', text:'有，一想到它心裡就很重，連怎麼開口都不知道'}
      ],
      responses:{
        A:'想先弄清楚怎麼帶，是很實際的想法。這一章剛好是一份很實際的說明：按手在供物的頭上，獻在耶和華面前，三段的步驟幾乎一模一樣。可是經文沒有寫獻的人要先準備好什麼心情，也沒有寫他要先說一段什麼話，這些都沒有提。所以你不一定要先把步驟湊齊，才算帶到了。今天可以問自己一個問題：我是真的缺一個步驟，還是缺一個開口的時候？',
        B:'想把它收回去，也是實話。這一章列了牛、羊、山羊三種，每一種都寫「在耶和華面前」，經文沒有排哪一種比較有分量，也沒有寫獻的人是不是準備好了才來。你今天不必把它拿出來，也不用現在決定要不要帶。只在心裡記一句：這件事我還握在手上，現在先握著。',
        C:'對你來說不難，就是不難，不需要被說成輕描淡寫。這一章三段都寫了「在耶和華面前」，牛、羊、山羊都一樣，經文沒有說哪一次比較隆重。你一件一件帶來的習慣，跟這三段的節奏很像。今天可以對一個人說一句：「最近有件事，我一直有在禱告。」',
        D:'心裡很重的時候，連開口都費力，這很真實。這一章整章沒有記下獻的人說過一句話，經文寫的是按手、獻在耶和華面前，沒有寫台詞。所以你不需要先找到一句漂亮的話。今天可以把那件事用幾個字寫在一張紙上，放在看得到的地方；不用解釋，也不用跟誰說。'
  },
      reflectionTitle:'面前的事',
      reflection:'利未記三章是平安祭的條例，分成三段：牛、羊、山羊。每一段的流程幾乎一樣：獻的人把手按在供物的頭上，在會幕前宰了，亞倫的子孫把血灑在壇的周圍，再把脂油取下燒在壇上，是獻給耶和華的火祭。三段裡都有同一句：在耶和華面前。牛和羊還特別寫了公的母的都可以，山羊則沒有特別交代。最後一節說，脂油和血都不可吃，這要成為世世代代永遠的定例。這一章只寫了獻上的這一邊；獻的人怎麼吃，要到第七章才寫到。\n\n今天的默想只寫一句。可以是一句禱告，可以是給那個把手按在供物上的人的一句話，也可以只是一個詞：你想把什麼事，擺在神面前？不用寫理由，也不用寫完。就這一句。',
      baseItem:{emoji:'🌸', name:'獻與耶和華的馨香', desc:'「亞倫的子孫要把這些燒在壇的燔祭上，就是在火的柴上，是獻與耶和華為馨香的火祭。」', slot:'body'},
      bonusItem:{emoji:'🧾', name:'世世代代的定例', desc:'「這要成為你們世世代代永遠的定例。」', slot:'hand'}
    },
  {
      // 一般章（路徑 C 處境提問；四格 退縮／現況／情緒／理性）
      chapter:'LEV4', sceneEmoji:'🔍', readTime:5,
      guide:{
        intro:'這一章整章都在回答同一個問題：如果一個人犯了神吩咐不可行的事，自己卻不知道，或是沒有存心，那怎麼辦？經文為這種「誤犯」留了一條路，而且分成四種身分各寫一遍：受膏的祭司、以色列全會眾、官長、民中的一個人。每一段的步驟都差不多：知道了，把供物帶到神面前，祭司為他贖罪。這是給當時以色列人的條例，這一章看的是，神把「不知道」也當一回事，為它預備了出路。',
        outline:[
          {nodes:'1-12節', text:'受膏的祭司若犯罪，使百姓陷在罪裡，要為自己所犯的罪獻一隻沒有殘疾的公牛犢作贖罪祭。這一段記下獻祭的步驟，包括血的處理和牛的各個部分。'},
          {nodes:'13-21節', text:'以色列全會眾若誤犯了罪，是「隱而未現、會眾看不出來的」，會眾一知道，就要獻一隻公牛犢；長老們按手，祭司為他們贖罪，「他們必蒙赦免」。 ✦'},
          {nodes:'22-26節', text:'官長若誤犯了罪，所犯的罪自己知道了，要牽一隻沒有殘疾的公山羊；祭司為他贖了，「他必蒙赦免」。'},
          {nodes:'27-35節', text:'民中的一個人若誤犯了罪，所犯的罪自己知道了，要牽一隻沒有殘疾的母山羊，或一隻母綿羊羔；祭司為他贖罪，「他必蒙赦免」。'}
        ],
        focus:'今天聚焦在13節和20節——「隱而未現、會眾看不出來的」，到「他們必蒙赦免」。',
        hard:[
          '這一章四段的句子很像，只換了身分和牲畜。不用記每一種牲畜，抓住每一段的次序就夠了：誤犯了，知道了，把供物帶到神面前，祭司贖罪。',
          '5-7節、16-18節是祭司在會幕內處理血和抹壇的細節，這是當時的儀式步驟，讀過去就好，不用背，也不用想像出每一個動作。',
          '「誤犯」在這一章的意思，是沒有存心去犯，或是犯的時候自己還不知道；經文在這一章只寫了這一種，故意犯的情形不在這一章的範圍裡。'
        ]
      },
      verse:'「以色列全會眾若行了耶和華所吩咐不可行的甚麼事，誤犯了罪，是隱而未現、會眾看不出來的，會眾一知道所犯的罪就要獻一隻公牛犢為贖罪祭，牽到會幕前。」',
      verseRef:'—— 利未記 4:13-14',
      scene:'會幕前，有人來到祭司面前。他行了一件耶和華吩咐不可行的事，做的時候，他自己沒有發現，旁邊的人也沒有看出來。後來有一天，他知道了。經文從這一天開始寫：知道了以後，有一條路。',
      q:'這一章的條例，講的是「做的時候不知道，後來才知道」的事。你有沒有過這樣的一件事：當時你沒有發現，後來才發現自己做錯了，或是傷到了誰？',
      choices:[
        {k:'A', text:'有一些，可是我不太想去翻，翻出來只會更難受'},
        {k:'B', text:'我一時想不到有什麼，這一章我沒有特別的感覺'},
        {k:'C', text:'有，想起來還是會心虛，那時候真的不知道，可是還是傷到人了'},
        {k:'D', text:'我比較想先弄清楚：不知道的事，到底怎麼算'}
      ],
      responses:{
        A:'不想翻，很正常。有些事一翻出來，比當時更難受，所以不想碰，不代表你不在乎。這一章也沒有叫誰回頭把過去的每一件事挖一遍：經文是從「一知道」那一刻開始寫的，沒有寫要他們先去把所有可能的錯都找出來。今天不用翻什麼，只在心裡記一句：有些事我現在還不想碰，我先讓它放著。',
        B:'沒有特別的感覺，也是一句實話。這一章寫的是一條給當時以色列人的條例，不是每個讀的人都會馬上想到自己的一件事，你不用硬找一件來對號入座。經文四段都是這樣開頭的：「若」有人誤犯了罪。「若」，就是還沒有，也可能不會有。今天對自己說一句就好：這一章我讀過了，沒有特別的感覺，這樣也可以。',
        C:'心虛，是因為你在乎那個被傷到的人。「那時候真的不知道」，這句話是真的，這一章也沒有把它忽略：經文把這種事叫作「誤犯」，沒有說「不知道就算了」，也沒有說「不知道就跟故意一樣」。它寫的是兩個動作：知道了，然後有人為他贖罪，「他必蒙赦免」。你心裡那一點不安，不用被壓下去。如果你願意，可以對神說一句：「那件事我當時真的不知道，現在我知道了，我把它放在你面前。」',
        D:'想先弄清楚，是認真讀的人會有的問題。這一章能看到的是：四段開頭都是「若」誤犯了罪，後面三段結尾都是「必蒙赦免」。經文在這一章沒有解釋怎樣才算誤犯、界線劃在哪裡，這一章只寫了誤犯，也沒有說這條條例今天要怎麼套用。所以你的問題，這一章不會一次回答完，你不用假裝它回答完了。今天可以問自己一個問題：這四段的開頭都是「若」，結尾都是「必蒙赦免」，神想先讓人知道的是哪一句？'
      },
      reflectionTitle:'一知道',
      reflection:'利未記第四章是給「誤犯」的人的條例。經文把人分成四種身分，一段一段寫：受膏的祭司、以色列全會眾、官長、民中的一個人。每一段都從「若」開頭，每一段的次序都差不多：誤犯了罪，知道了，把供物帶到神面前，祭司贖罪。後面三段都是用「必蒙赦免」收尾。第13節特別提到，有些事是「隱而未現、會眾看不出來的」，連做的人自己也還沒有發現；經文說，等到「一知道」，就有路。\n\n讀完這一章，你有沒有想到一件事：當時沒有人看出來，包括你自己，後來才知道？不用把它寫完，也不用替它找原因。寫下一個詞，或是一句話，今天這樣就夠了。如果你不想寫，什麼都不寫也可以。',
      baseItem:{emoji:'🌤️', name:'必蒙赦免', desc:'「祭司要為他們贖罪，他們必蒙赦免。」', slot:'bg'},
      bonusItem:{emoji:'🗣️', name:'開口的吩咐', desc:'「耶和華對摩西說：」', slot:'hat'}
  },
  {
      // LEV5：一般章，路徑 A（情緒對位），四格 現況／情緒／退縮／理性，現況格小步＝什麼都不做只記一句
      chapter:'LEV5', sceneEmoji:'🐦', readTime:4,
      guide:{
        intro:'這一章接續第 4 章，繼續講「有了罪」時怎麼辦：先列出幾種情形（作見證不開口、碰了不潔的物、冒失發誓、在聖物上誤犯），一知道就要承認，再把供物帶到耶和華面前，祭司要為他贖罪。這是給當時以色列人的條例。這一章最特別的地方，是同一件事寫了三個等級——羊、鳥、一把麵。',
        outline:[
          {nodes:'1-6節', text:'先列出幾種「有了罪」的情形：看見或知道卻不說出來、摸了不潔的物卻不知道、冒失發誓。一知道了，就要承認所犯的罪，把羊牽到耶和華面前，祭司要為他贖了。'},
          {nodes:'7-10節', text:'「他的力量若不夠獻一隻羊羔」，可以改帶兩隻斑鳩或是兩隻雛鴿，一隻作贖罪祭，一隻作燔祭。結尾是：「他必蒙赦免。」'},
          {nodes:'11-13節', text:'「他的力量若不夠獻兩隻斑鳩或是兩隻雛鴿」，可以改帶細麵伊法十分之一，不加油也不加乳香。祭司取出一把作紀念，燒在壇上，結尾同樣是：「他必蒙赦免。」 ✦'},
          {nodes:'14-19節', text:'在聖物上誤犯的，要獻一隻沒有殘疾的公綿羊，另外照原價加五分之一償還，給祭司。若有人行了不可行的事，雖然不知道，還是有了罪，一知道就要照樣處理，也是「他必蒙赦免」。'}
        ],
        focus:'今天聚焦在 7 節和 11 節各自開頭的那句話——「他的力量若不夠」——還有 10 節、13 節同樣的結尾。',
        hard:[
          '1-4 節那幾種情形讀起來很拗口，不用逐項記，只要看出共同點：多半是「他卻不知道」或「冒失」，一知道了，就是要處理的時候。',
          '7-13 節是三個等級：羊、鳥、麵。不用背祭的名字和做法，抓住「他的力量若不夠」出現兩次，和「他必蒙赦免」出現兩次就夠了。',
          '15-18 節的估價、舍客勒、五分之一是算法細節，不用算，讀到「他必蒙赦免」停下來就好。'
        ]
      },
      verse:'「他的力量若不夠獻兩隻斑鳩或是兩隻雛鴿，就要因所犯的罪帶供物來，就是細麵伊法十分之一為贖罪祭；不可加上油，也不可加上乳香，因為是贖罪祭。」',
      verseRef:'—— 利未記 5:11',
      scene:'有一個人發現自己在一件事上有了該處理的罪，一知道，就要把供物帶到祭司那裡。照條例該帶一隻羊，可是他的力量不夠。經文為他留了第二條路：兩隻鳥。若連鳥也拿不出，還有第三條：一把細麵。',
      q:'這一章把同一件事寫了三個等級，後兩個都從「他的力量若不夠」開始，經文沒有責備那個力量不夠的人，只是為他多開一條路。你有沒有過「我能拿出來的，比別人少」的時候？不一定是錢，可以是時間、力氣、說得出口的話。',
      choices:[
        {k:'A', text:'我現在手上還夠用，這句話讀起來沒什麼特別的感覺'},
        {k:'B', text:'有，那時候特別不好意思，怕被人看出我只拿得出這麼一點'},
        {k:'C', text:'老實說，我寧可不拿，也不想讓人看見我只拿得出一點點'},
        {k:'D', text:'我會先想：為什麼同一件事，要寫成三個不一樣的拿法？'}
      ],
      responses:{
        A:'沒特別感覺，就是沒特別感覺，不用硬讀出什麼來。這一章也沒有為「夠用」的人多寫一句評語，羊那一級只用了一小段，重點反而落在後面的「若不夠」。今天什麼都不用做，只要在心裡記一句：我現在手上拿得出來的，是這些。',
        B:'不好意思是真的，而且很常見。這一章的經文沒有寫那個人心裡怎麼想，只寫了他拿來的東西被收下，祭司照樣為他贖了，結尾是「他必蒙赦免」。這句話對羊和對麵，寫的是一模一樣的字。下次輪到你只拿得出一點點的時候，可以先對身邊的人說一句：「我今天就這麼多。」',
        C:'寧可不拿，也是一種很誠實的想法，不用被說成驕傲。經文沒有寫他「不好意思」，也沒有寫他有沒有猶豫，只寫了更小的一格：不可加油、不可加乳香，仍然叫「這是贖罪祭」。第 12 節的結尾也是這一句。今天可以問自己一個小問題：我手上最小的一樣，是什麼？',
        D:'會這樣問，很有道理。經文自己沒有解釋為什麼分三級，只重複了兩句話：「他的力量若不夠」，和「他必蒙赦免」。從羊到鳥到麵，收尾的那句沒有變。你可以把這個觀察帶著讀下去，不需要今天就得出答案。如果身邊有人也在讀，可以問他一句：你覺得這三級裡，哪一個字沒有變？'
      },
      reflectionTitle:'若不夠',
      reflection:'利未記五章接續前一章，講一個人知道自己有了罪之後，要把供物帶到耶和華面前。第一等是一隻羊，若力量不夠，改帶兩隻斑鳩或是兩隻雛鴿；若連鳥也不夠，就帶細麵伊法十分之一，不加油，也不加乳香。經文裡這兩次「力量若不夠」，後面都跟著同一句：「他必蒙赦免。」後半章講在聖物上誤犯，要照原價加五分之一償還，並獻一隻沒有殘疾的公綿羊。\n\n寫一句：你想到「我能拿出來的比別人少」的時候，想對那個自己說的是什麼？可以只寫一個詞。',
      baseItem:{emoji:'🤲', name:'取出的一把', desc:'「他要把供物帶到祭司那裡，祭司要取出自己的一把來作為紀念，按獻給耶和華火祭的條例燒在壇上；這是贖罪祭。」', slot:'hand'},
      bonusItem:{emoji:'🌼', name:'一樣的赦免', desc:'「至於他在這幾件事中所犯的罪，祭司要為他贖了，他必蒙赦免。剩下的麵都歸與祭司，和素祭一樣。」', slot:'body'}
    },
  {
      // LEV6：一般章（路徑 B 神的動作；四格 情緒／理性／現況／退縮；默想一般）
      chapter:'LEV6', sceneEmoji:'🪵', readTime:5,
      guide:{
        intro:'這一章分成兩半。前半（1-7節）講一個人在鄰舍的東西上行了詭詐、搶奪、說謊起誓之後該怎麼辦：先如數歸還，另外加上五分之一，再到耶和華面前，由祭司為他贖罪，經文說他「都必蒙赦免」。後半（8-30節）是交給亞倫和他子孫的條例，講燔祭、素祭、贖罪祭各自由祭司怎麼辦，其中一句反覆出現：壇上的火要常常燒著，不可熄滅。',
        outline:[
          {nodes:'1-7節', text:'人若在交付的物、交易、撿到的東西、起誓的事上虧負了鄰舍，要如數歸還，另外加上五分之一，在查出來的日子還給本主；也要把贖愆祭牲牽到耶和華面前，祭司為他贖罪，他就蒙赦免。 ✦'},
          {nodes:'8-13節', text:'燔祭的條例：燔祭從晚上到天亮都放在壇上，祭司早晨收灰、換衣服、把灰拿到營外潔淨之處，壇上的火「要常常燒著」，經文在第12節與第13節連說兩次不可熄滅。'},
          {nodes:'14-23節', text:'素祭的條例：亞倫的子孫在壇前獻上，取一把細麵、油和乳香燒在壇上，剩下的由亞倫和他子孫在聖處吃；亞倫受膏的日子起，常獻的素祭是早晨一半、晚上一半。'},
          {nodes:'24-30節', text:'贖罪祭的條例：在宰燔祭牲的地方宰牲，祭司在聖處、會幕的院子裡吃；沾到的衣服、煮過的器皿要怎麼處理，經文逐項交代，最後說明血帶進會幕的那一種，肉不可吃，要用火焚燒。'}
        ],
        focus:'今天聚焦在兩個地方：第7節祭司在耶和華面前贖罪、「都必蒙赦免」，以及第13節壇上那把常常燒著的火。',
        hard:[
          '8-30 節是交給祭司的操作細則：灰怎麼收、衣服怎麼換、哪一份誰可以吃。不用記，看出「祭司每天都有事要做」就夠了。',
          '這章每一段都以「耶和華曉諭摩西說」或「……的條例乃是這樣」開頭，讀的時候抓住這個記號，知道換到下一種祭就不會迷路。'
        ]
      },
      verse:'「祭司要在耶和華面前為他贖罪；他無論行了甚麼事，使他有了罪，都必蒙赦免。」',
      verseRef:'—— 利未記 6:7',
      scene:'會幕的院子裡，有人帶著要還給鄰舍的東西，也牽著要獻的羊，站到耶和華面前。壇上的火從昨晚一直燒到天亮，祭司穿上細麻布衣服，把灰收到壇旁。經文把這兩件事放在同一章：人欠人的要還，壇上的火不能斷。',
      q:'前半說，人在鄰舍的東西上行了詭詐，要如數歸還、再加五分之一，然後到耶和華面前，由祭司贖罪，經文說「都必蒙赦免」。後半說，壇上的火從晚上到天亮都燒著，一再寫「不可熄滅」。讀完這兩段，哪一個畫面先停在你心裡？',
      choices:[
        {k:'A', text:'「都必蒙赦免」那一句，我讀了又讀，心裡鬆了一口氣'},
        {k:'B', text:'我先注意到順序：先還給人，再到耶和華面前，兩件事分開寫得很清楚'},
        {k:'C', text:'這章我沒有特別的感覺，讀過去就是讀過去，對我不難也不重'},
        {k:'D', text:'老實說我今天沒力氣想這麼多，只想把這章讀完'}
      ],
      responses:{
        A:'鬆一口氣，是這一句該有的重量。這一章值得留意的是：經文把「蒙赦免」接在祭司在耶和華面前贖罪的後面，這一步動手的是祭司，不是人自己把自己洗乾淨。你不用急著把這口氣解釋成什麼，先讓它在那裡。今晚睡前，可以對自己說一句：「這一步，不是我自己做的。」',
        B:'你抓到的順序是真的。經文先寫歸還：如數還，另外加五分之一，在查出來的日子交還本主；然後才寫牽到耶和華面前，祭司為他贖罪。經文沒有寫「還了人，罪就自動沒了」，也沒有寫「到了耶和華面前，就不必還」，兩件事各自寫完，各有各的位置。下次讀條例，可以先問一句：「這一條裡，神動手的是哪一步？」',
        C:'沒有特別感覺，也是一種老實。這一章本來就多是條例：誰收灰、火怎麼燒、哪一份誰吃，經文寫得平平的，沒有要誰讀到動容。你讀過去，就是讀過去了，不需要硬擠出一個感想。今天有一件很小的事可以順手做：把一則拖著沒回的訊息回掉，一句「剛看到」就夠了。',
        D:'沒力氣就是沒力氣，今天不必讀出什麼。這一章如果只留一句，可以是第13節：壇上要有常常燒著的火，不可熄滅。經文沒有寫誰整夜守著、累不累，只寫火要常常燒著。你什麼都不用補，只要在心裡記一句：「壇上的火，今晚也燒著。」'
      },
      reflectionTitle:'常燒的火',
      reflection:'利未記六章先講一個人虧負了鄰舍之後的路：如數歸還，另外加上五分之一，再把贖愆祭牲牽到耶和華面前，祭司為他贖罪，經文說他無論行了什麼事，都必蒙赦免。接下來是交給亞倫和他子孫的條例，燔祭、素祭、贖罪祭各一段，其中最常被重複的一句，是壇上的火要常常燒著，不可熄滅，祭司每天早晨在上面燒柴。\n\n讀完這一章，如果只帶一句話走，你會帶哪一句？是第7節的「都必蒙赦免」，還是第13節那把不可熄滅的火？寫下那一句，也可以寫你為什麼停在那裡。',
      baseItem:{emoji:'🏮', name:'不可熄滅的火', desc:'「在壇上必有常常燒著的火，不可熄滅。」', slot:'bg'},
      bonusItem:{emoji:'☀️', name:'早晚各一半', desc:'「當亞倫受膏的日子，他和他子孫所要獻給耶和華的供物，就是細麵伊法十分之一，為常獻的素祭：早晨一半，晚上一半。」', slot:'hat'}
    },
  {
      // 回顧章：reviewOf LEV1-LEV6（獻祭七章收尾）
      chapter:'LEV7', sceneEmoji:'🗂️', readTime:5,
      type:'review', reviewOf:['LEV1','LEV2','LEV3','LEV4','LEV5','LEV6'],
      guide:{
        intro:'一到五章多半是對來獻祭的人說的：帶什麼來、怎麼獻；從六章後半到這一章，是對亞倫和他的子孫說的：祭物獻上之後怎麼處理、哪一份歸誰、什麼時候要吃完。這一章講完贖愆祭和平安祭，最後兩節把七章收成一句話——這些條例，都是耶和華在西奈山吩咐的。',
        outline:[
          {nodes:'1-10節', text:'贖愆祭的條例：這祭是至聖的，祭司中的男丁要在聖處吃；贖罪祭和贖愆祭是一個條例；燔祭牲的皮、各樣素祭也都歸祭司，乾的素祭由亞倫的子孫大家均分。'},
          {nodes:'11-21節', text:'平安祭的條例：為感謝獻的，要連同各樣的餅一同獻上，肉要在獻的日子吃完；為還願或甘心獻的，可以吃到第二天，第三天剩下的要用火焚燒；不潔淨的人不可吃。'},
          {nodes:'22-36節', text:'脂油和血都不可吃；平安祭的胸要在耶和華面前作搖祭，右腿作舉祭，歸給祭司，作亞倫和他子孫世世代代永得的分。'},
          {nodes:'37-38節', text:'總結：燔祭、素祭、贖罪祭、贖愆祭、平安祭的條例，和承接聖職的禮，都是耶和華在西奈山所吩咐摩西的。 ✦'}
        ],
        focus:'今天聚焦在37-38節——經文自己把一到七章收成一句話，正好回頭看這一週走過的六章。',
        hard:[
          '這一章很多內容在前面幾章出現過，差別在角度：前面講獻祭的人怎麼獻，這裡講祭司怎麼處理、哪一份歸誰。不用逐條對照，抓住「哪一份歸誰、什麼時候吃完」就夠。',
          '五種祭的名字容易混，可以拿 37 節當目錄：燔祭是全燒在壇上的，素祭是細麵和油，平安祭是獻的人也能吃的，贖罪祭和贖愆祭是為犯了的錯獻的。',
          '「必從民中剪除」在 20、21、25、27 節出現了四次，是這幾條裡最重的話；經文在這裡沒有說明怎麼執行，讀的時候知道「這幾條很嚴重」，就可以往下讀。'
        ]
      },
      verse:'「這就是燔祭、素祭、贖罪祭、贖愆祭，和平安祭的條例，並承接聖職的禮，都是耶和華在西奈山所吩咐摩西的，就是他在西奈曠野吩咐以色列人獻供物給耶和華之日所說的。」',
      verseRef:'—— 利未記 7:37-38',
      scene:'這一週你讀了六章條例。第一章從耶和華在會幕中呼叫摩西開始：獻燔祭的人按手在燔祭牲的頭上，經文說燔祭便蒙悅納。素祭是細麵和油，每一份都要配鹽，不可缺了神立約的鹽。平安祭有一份燒在壇上，今天這一章再補上另一半：肉要在獻的日子吃。第四章給不知道而犯錯的人一條路，祭司、全會眾、官長、平民各有一條。第五章兩次寫「力量若不夠」，可以改獻兩隻斑鳩，再不夠，細麵也行。第六章說虧負了人要如數歸還，另外加上五分之一；壇上的火要常常燒著，不可熄滅。今天第七章講完祭司的分，最後兩節把這一切收成一句：都是耶和華在西奈山所吩咐的。',
      q:'從按手在燔祭牲頭上，到壇上的火常常燒著，這一週走了六章條例，今天經文自己把它們收成一句話。回頭看一眼，哪一幕最貼近你現在的處境？',
      choices:[
        {k:'A', ref:'LEV3', text:'平安祭那一幕——獻上一份，獻的人也坐下來吃；跟人一起吃飯感謝，對我不難'},
        {k:'B', ref:'LEV6', text:'歸還還要加五分之一那一幕——我想弄清楚，錯了以後要怎麼補，補到哪裡才算數'},
        {k:'C', ref:'LEV5', text:'力量不夠可以改獻斑鳩那一幕——我最近力量真的不太夠，讀到那裡心裡鬆了一下'},
        {k:'D', text:'老實說，這一週讀到的宰殺、灑血、焚燒離我很遠，哪一幕都不太像我'}
      ],
      responses:{
        A:'平安祭是這幾種祭裡，獻的人自己也吃得到的那一種。今天這一章寫得很具體：為感謝獻的，要連同調油的無酵餅一起帶來，肉要在獻的日子吃完，一點不可留到早晨；經文還說，凡潔淨的人都要吃。它沒有規定吃的時候要說什麼，只寫了要一起、要當天。跟人一起吃飯、一起感謝對你不難，這是真的，不用謙虛。這週跟人吃一頓飯的時候，開口說一件你最近想感謝的事，說出來就好，不必解釋。',
        B:'第六章的順序很清楚：先如數歸還，另外加上五分之一，在查出來的那一天交還本主；然後才帶贖愆祭到耶和華面前，祭司為他贖罪，經文說「他無論行了甚麼事，使他有了罪，都必蒙赦免」。經文沒有把「還給人」和「到神面前」拆成兩件不相干的事，是寫在同一段裡。想弄清楚怎麼補、補到哪裡，是很實在的問題。今天對自己說一句：錯了是有路可以走的，我不用一直卡在原地。',
        C:'第五章的寫法很少見：獻一隻羊羔是本來的樣子；接著經文說，他的力量若不夠，就帶兩隻斑鳩或兩隻雛鴿；再不夠，十分之一伊法的細麵也可以。每一條路的最後，經文寫的都是同一句：祭司要為他贖了，他必蒙赦免。經文沒有叫力量不夠的人等到夠了再來。讀到那裡心裡鬆了一下，那一下是真的。今天可以跟神說一句：我這陣子只有斑鳩那麼多，我還是想來。',
        D:'這幾章本來就是條例，宰殺、灑血、焚燒，一段接一段，讀起來遠是很自然的，不用替自己裝出感覺。值得留意的是，經文自己也沒有要讀的人一邊讀一邊有感覺；它在今天最後兩節只做了一件事，把這一切收成一句：「都是耶和華在西奈山所吩咐摩西的」。而這一卷的第一句，是耶和華從會幕中呼叫摩西。今天什麼都不用多做，只記下一個你這週讀的時候停了一下的詞，就算只是「鹽」或「斑鳩」也可以。'
      },
      reflectionTitle:'收成一句',
      reflection:'這一章是對祭司說的：贖愆祭是至聖的，要在聖處吃；平安祭為感謝獻的，肉要在獻的日子吃完，為還願或甘心獻的可以吃到第二天，第三天剩下的就要燒掉；平安祭的胸和右腿歸給祭司，作亞倫和他子孫世世代代永得的分。講完這些，最後兩節把一到七章收成一句話：燔祭、素祭、贖罪祭、贖愆祭、平安祭的條例，和承接聖職的禮，都是耶和華在西奈山所吩咐摩西的，就是他在西奈曠野吩咐以色列人獻供物給他的那一天。這些條例，從頭到尾都寫成神說出來的話。\n\n這一週你讀了按手蒙悅納、配鹽的素祭、在耶和華面前的平安祭、不知道而犯的錯也有路、力量不夠可以改獻、歸還之後的赦免和常燒的火。把這幾幕放在一起看，你看見神在乎的是什麼？哪一幕你讀的時候停了一下——那一下停住，是因為什麼？',
      baseItem:{emoji:'🥣', name:'大家均分', desc:'「凡素祭，無論是油調和的是乾的，都要歸亞倫的子孫，大家均分。」', slot:'hat'},
      bonusItem:{emoji:'🥖', name:'為感謝獻的餅', desc:'「他若為感謝獻上，就要用調油的無酵餅和抹油的無酵薄餅，並用油調勻細麵做的餅，與感謝祭一同獻上。」', slot:'hand'}
  },
  { // LEV8 一般章｜路徑 B｜合併日之一（11/27）
      chapter:'LEV8', sceneEmoji:'🕍', readTime:5,
      guide:{
        intro:'這一章是前面幾章吩咐的事真的做出來：摩西照耶和華的吩咐，在全會眾面前，把亞倫和他兒子帶到會幕門口，洗他們、給他們穿上聖衣、用膏油膏他們，再一步一步獻上三種祭，替他們行承接聖職的禮。經文最後交代：他們要七天晝夜守在會幕門口。',
        outline:[
          {nodes:'1-5節', text:'耶和華吩咐摩西，把亞倫和他兒子、聖衣、膏油和獻祭用的牲畜與無酵餅，都帶到會幕門口，又招聚會眾。摩西說：「這就是耶和華所吩咐當行的事。」'},
          {nodes:'6-13節', text:'摩西用水洗亞倫和他兒子，給亞倫穿上內袍、腰帶、外袍、以弗得，戴上胸牌和冠冕；又用膏油抹帳幕、壇和器皿，把膏油倒在亞倫頭上；再給他的兒子們穿衣、束腰帶、包頭巾。'},
          {nodes:'14-30節', text:'接著依序獻上贖罪祭的公牛、燔祭的公綿羊，和承接聖職之禮的第二隻公綿羊，並把餅放在他們手上在耶和華面前搖一搖。這一段動作多、步驟細，每段結尾幾乎都是同一句「都是照耶和華所吩咐摩西的」。'},
          {nodes:'31-36節', text:'摩西吩咐亞倫父子在會幕門口吃祭肉和筐子裡的餅，剩下的用火燒掉；七天不可出會幕的門，晝夜住在那裡，等承接聖職的日子滿了。亞倫和他兒子就行了耶和華藉著摩西所吩咐的一切事。 ✦'}
        ],
        focus:'今天聚焦在最後一段（31-36節）——整章亞倫和他兒子大多是被帶來、被洗、被穿、被膏，最後被吩咐在門口住七天。',
        hard:[
          '14-30 節的獻祭步驟（按手、抹、灑、搖、燒）不用一步一步記，只要看出每一步都有一句「照耶和華所吩咐摩西的」，這一段的節奏就是照著吩咐做。',
          '6-9 節衣服的名稱（內袍、以弗得、胸牌）陌生是正常的，出埃及記第 28 章已經詳細寫過，這裡只要看出是「一件一件穿上去」就夠了。'
        ]
      },
      verse:'「你們七天不可出會幕的門，等到你們承接聖職的日子滿了，因為主叫你們七天承接聖職。」',
      verseRef:'—— 利未記 8:33',
      scene:'會眾聚集在會幕門口。亞倫和他兒子被摩西帶到前面，洗過了、穿上了衣服、頭上被倒了膏油。禮儀做完，摩西對他們說：接下來的七天，你們不可離開這扇門。',
      q:'這一章裡，亞倫和他兒子幾乎沒有自己決定什麼：被帶來、被洗、被穿上衣服、被膏，最後被吩咐要在門口住七天。經文沒有寫這七天裡他們說了什麼、心裡怎麼想。你有沒有過一段日子，是別人（或神）替你安排好的，你只是被帶著走？',
      choices:[
        {k:'A', text:'我會想先弄懂為什麼是七天、為什麼要這麼多步驟，知道原因我才放得下心'},
        {k:'B', text:'有，那段時間我很不安，覺得事情都不是我決定的，沒有人問過我'},
        {k:'C', text:'老實說我不太想想這個，今天先跳過，改天再說'},
        {k:'D', text:'我現在大概就是這樣，每天照著該做的事過，沒有特別的感覺'}
      ],
      responses:{
        A:'想弄懂原因，不是在挑剔，是要讓自己踏實。這一章對原因其實給得不多：經文只說「因為主叫你們七天承接聖職」，沒有解釋為什麼是七天，也沒有寫亞倫父子當時問過什麼。你想知道的比經文回答的多，這很正常。今天可以把你最想問的那一個問題寫下來，只寫一個，先放在那裡，不必急著有答案。',
        B:'不安是真的，被安排的時候沒有被問過，更是真的。這一章沒有寫亞倫他們的感受，所以我們不能替他們說他們安心還是不安。經文只說清楚一件事：這些步驟都是耶和華吩咐的，而且是在會眾面前，一件一件做給他們看。如果身邊有一個人知道你那段日子，今天可以傳一句給他：「那時候我其實很不安。」不用多寫。',
        C:'不想想，也可以。這一章也沒有要誰現在給出答案，經文從頭到尾只是在記下：這件事做了，那件事也做了，最後人留在門口。今天什麼都不用處理，你要跳過就跳過。如果想留一點什麼，只記下「七天」這兩個字就好。',
        D:'沒有特別的感覺，就是沒有，這不需要被說成不夠用心。經文這一章也寫得很平：每一段結尾都是「照耶和華所吩咐摩西的」，沒有渲染誰感動、誰激動。日子平平地過，也是日子。今天可以對自己說一句話：「現在這樣就是現在的樣子，我先照實過。」'
      },
      reflectionTitle:'門口七天',
      reflection:'利未記第八章是前面吩咐的事真的做出來了。摩西把亞倫和他兒子帶到會幕門口，在全會眾面前，用水洗他們，給他們穿上聖衣，用膏油膏他們，再依序獻上贖罪祭、燔祭和承接聖職之禮的祭。整章反覆出現同一句話：「都是照耶和華所吩咐摩西的」。最後，他們被吩咐七天晝夜住在會幕門口，等承接聖職的日子滿了。\n\n讀完這一章，如果只用一句話寫下來，你會寫什麼？可以是給亞倫父子的一句話，可以是你最記得的一個畫面，也可以是一個詞。一句就夠了。',
      baseItem:{emoji:'🪢', name:'繫在身上的帶子', desc:'「給亞倫穿上內袍，束上腰帶，穿上外袍，又加上以弗得，用其上巧工織的帶子把以弗得繫在他身上，」', slot:'body'},
      bonusItem:{emoji:'🫒', name:'倒在頭上的膏油', desc:'「又把膏油倒在亞倫的頭上膏他，使他成聖。」', slot:'hat'}
    },
  {
      // 一般章・視角（眾民之一）・路徑 A・合併日之二
      chapter:'LEV9', sceneEmoji:'👥', readTime:4,
      guide:{
        intro:'上一章亞倫父子受膏、穿上聖衣，七天守在會幕門口。這一章是第八天：摩西把亞倫、他的兒子和以色列的長老叫來，亞倫第一次為自己和百姓獻祭。整章前面是一項一項照吩咐做的獻祭，最後兩節才是重點：祭司為百姓祝福，耶和華的榮光向眾民顯現，眾民歡呼，俯伏在地。',
        outline:[
          {nodes:'1-7節', text:'第八天，摩西召集亞倫、他的兒子和長老，吩咐各人要預備的祭牲，說「今天耶和華要向你們顯現」；全會眾都近前來，站在耶和華面前。'},
          {nodes:'8-21節', text:'亞倫先為自己、再為百姓，一項一項獻上贖罪祭、燔祭、素祭、平安祭，經文反覆寫「照耶和華所吩咐」。'},
          {nodes:'22-23節', text:'亞倫向百姓舉手，為他們祝福，然後下來；摩西、亞倫進入會幕，又出來為百姓祝福，耶和華的榮光就向眾民顯現。 ✦'},
          {nodes:'24節', text:'有火從耶和華面前出來，燒盡壇上的燔祭和脂油；眾民一見，就都歡呼，俯伏在地。'}
        ],
        focus:'今天聚焦在 23-24 節的「眾民」——整章他們一直站在那裡看，榮光顯現時，他們歡呼、俯伏。',
        hard:[
          '8-21 節是獻祭的步驟，同樣的句型一遍又一遍，名稱陌生是正常的；不用記哪一種祭怎麼獻，只要看出亞倫照所吩咐的一項一項做，讀到 22 節祝福再放慢。',
          '這一章的百姓一直是站著的一群人，沒有人名、沒有台詞；經文只在最後記下他們做了什麼，讀的時候留意他們站在哪裡就夠了。'
        ]
      },
      verse:'「摩西、亞倫進入會幕，又出來為百姓祝福，耶和華的榮光就向眾民顯現。」',
      verseRef:'—— 利未記 9:23',
      scene:'我是以色列的百姓之一，今天是第八天。我們被叫到會幕前，全會眾都站著，看亞倫一樣一樣獻上去。沒有一件事輪到我動手，我只是站在那裡，站了很久。摩西和亞倫進了會幕，又走出來，為我們祝福。',
      q:'整章裡，百姓沒有做任何一件事，只是近前來，站在那裡。直到榮光顯現，經文才寫他們歡呼、俯伏。你有沒有過這樣的時刻：一群人一起看見了什麼，大家都有反應，你卻不確定自己該怎麼反應？',
      choices:[
        {k:'A', text:'有，那種時候我就跟著大家一起，自然就好，不太需要想'},
        {k:'B', text:'老實說我不太敢，那種場合我只想站遠一點，怕自己格格不入'},
        {k:'C', text:'我會想先弄懂這一刻在發生什麼，為什麼大家歡呼，才知道自己要不要跟'},
        {k:'D', text:'有，我曾經在那種時刻突然鼻酸，說不出為什麼，不知道該笑還是該哭'}
      ],
      responses:{
        A:'跟著大家一起，自然就好，這是一種很實在的自在，不需要被說成不夠投入。這一章對百姓也寫得很簡單：他們近前來，站在耶和華面前，後來榮光顯現，他們就歡呼、俯伏。經文沒有說他們這之前做了什麼功課，也沒有寫誰站得比較好。今天什麼都不用做，只要在心裡記一句：站著的時候，我其實也在場。',
        B:'站遠一點，也是一句實話。這一章沒有點名誰要站到前面，經文只說「全會眾都近前來」，沒有寫誰站第一排、誰站最後，也沒有說有人格格不入。你不用現在逼自己站進什麼場合。如果想走近一點，可以先問自己一個很小的問題：「如果我站在最後一排，可以嗎？」',
        C:'想先弄懂，是很自然的。這一章剛好留了一點線索：摩西先對百姓說「耶和華的榮光就要向你們顯現」，等到榮光真的顯現，眾民一見，就歡呼、俯伏。經文沒有寫是誰先喊的，也沒有寫他們事前有沒有約好。你想先看懂，不是冷淡，是要放得安心。今天讀完，可以問自己：「這一章我最想弄懂的一句話是哪一句？」',
        D:'鼻酸又說不出為什麼，這樣就夠了，不用硬找出一個理由。這一章也沒有解釋眾民為什麼歡呼，經文只記了他們一見就歡呼、俯伏，沒有寫他們心裡想什麼。你的那一刻，不需要用經文去對照，也不需要被整理好。如果身邊有個放心的人，可以對他說一句：「那一刻，我有點說不出話。」'
      },
      reflectionTitle:'站著的人',
      reflection:'利未記九章是亞倫第一次獻祭的那一天。摩西召來亞倫、他的兒子和長老，吩咐要預備的祭牲，全會眾都近前來，站在耶和華面前。亞倫先為自己、再為百姓獻上各樣的祭，每一項都是「照耶和華所吩咐」。接著他向百姓舉手祝福，摩西和亞倫進入會幕又出來，耶和華的榮光向眾民顯現，眾民一見，歡呼，俯伏在地。整章裡，百姓沒有一句台詞，也沒有一個名字。\n\n讀完這一章，如果只寫一句話，你會寫什麼？可以是你站在百姓裡看見的一個畫面，也可以是一個詞，或一句給當天那群站著的人的話。寫一句就夠了。',
      baseItem:{emoji:'🧑‍🤝‍🧑', name:'近前站著的會眾', desc:'「於是他們把摩西所吩咐的，帶到會幕前；全會眾都近前來，站在耶和華面前。」', slot:'bg'},
      bonusItem:{emoji:'👐', name:'向百姓舉起的手', desc:'「亞倫向百姓舉手，為他們祝福。他獻了贖罪祭、燔祭、平安祭就下來了。」', slot:'hand'}
    },
  {
      // LEV10 一般章・雷區（拿答、亞比戶；比照創 34：四格全給「今天不必替它找結論」的出口；一句式默想）
      chapter:'LEV10', sceneEmoji:'🌘', readTime:4,
      guide:{
        intro:'前一章才寫到火從耶和華面前出來，燒盡壇上的燔祭，眾民歡呼俯伏。這一章一開始，亞倫的兩個兒子拿答、亞比戶在耶和華面前獻上凡火，「是耶和華沒有吩咐他們的」，就有火從耶和華面前出來，把他們燒滅。經文沒有寫亞倫哭，也沒有寫他說了什麼，只記下「亞倫就默默不言」；後半章是給祭司的條例，最後停在亞倫對摩西說的一句實話。',
        outline:[
          {nodes:'1-2節', text:'拿答、亞比戶各拿自己的香爐，盛上火，加上香，在耶和華面前獻上凡火，是耶和華沒有吩咐他們的；就有火從耶和華面前出來，把他們燒滅，他們就死在耶和華面前。'},
          {nodes:'3節', text:'摩西對亞倫轉述耶和華的話：「我在親近我的人中要顯為聖；在眾民面前，我要得榮耀。」經文接著只寫了一句：亞倫就默默不言。 ✦'},
          {nodes:'4-7節', text:'摩西叫亞倫叔父烏薛的兒子米沙利、以利撒反，把他們穿著袍子抬到營外；又吩咐亞倫和以利亞撒、以他瑪不可蓬頭散髮、不可撕裂衣裳、不可出會幕的門，只要以色列全家為耶和華所發的火哀哭。'},
          {nodes:'8-15節', text:'耶和華曉諭亞倫：進會幕的時候不可喝清酒、濃酒，要將聖的、俗的，潔淨的、不潔淨的分別出來，並把律例教導以色列人；摩西又交代祭司在聖處吃素祭、在潔淨地方吃搖祭和舉祭的分。'},
          {nodes:'16-20節', text:'摩西尋找贖罪祭的公山羊，發現已經焚燒了，就向以利亞撒、以他瑪發怒；亞倫回答：「今天……我又遇見這樣的災，若今天吃了贖罪祭，耶和華豈能看為美呢？」摩西聽見這話，便以為美。 ✦'}
        ],
        focus:'今天聚焦在兩句話：第3節最後那一句「亞倫就默默不言」——經文記下一個父親說不出話，沒有要他說話；以及第19-20節，亞倫後來說出口的一句實話，摩西聽了便以為美。',
        hard:[
          '10:1 的「凡火」具體是什麼，經文沒有說明，歷來說法不一。讀的時候停在經文自己的那一句「是耶和華沒有吩咐他們的」就好，不必替他們補上別的罪名。',
          '6-7 節讀起來像連哭都不准：經文是對亞倫和兩個兒子說，此刻不可蓬頭散髮、不可撕裂衣裳、不可出會幕的門，「免得你們死亡」；同一節也寫了以色列全家要為耶和華所發的火哀哭。經文沒有解釋這條規定為什麼這樣定，照著讀過去就好。',
          '16-20 節贖罪祭該不該吃、為什麼已經燒了，細節不用弄懂，只要看出這段最後是亞倫說了一句實話，摩西聽了「便以為美」。'
        ]
      },
      verse:'「於是摩西對亞倫說：『這就是耶和華所說：「我在親近我的人中要顯為聖；在眾民面前，我要得榮耀。」』亞倫就默默不言。」',
      verseRef:'—— 利未記 10:3',
      scene:'會幕剛立好，祭司剛承接聖職，前一章才寫到火從耶和華面前出來燒盡壇上的祭、眾民歡呼。這一章開頭，亞倫的兩個兒子拿答、亞比戶獻上耶和華沒有吩咐的凡火，火從耶和華面前出來，他們就死在耶和華面前。摩西對亞倫轉述了耶和華的話，經文接著只記了一句：亞倫就默默不言。',
      q:'這一章最重的一句，是第3節最後那六個字：「亞倫就默默不言」。經文記下一個父親說不出話，沒有要他說話，也沒有替他把話說完。有沒有一件事，你到現在還說不出話來？',
      choices:[
        {k:'A', text:'有，可是我說不出來，也不想現在說是什麼'},
        {k:'B', text:'有，我到現在還在想，那件事到底為什麼會發生'},
        {k:'C', text:'這個問題我今天不想碰，想先讀過去就好'},
        {k:'D', text:'現在想不到這樣的事，讀這章也沒有特別的感覺'}
      ],
      responses:{
        A:'說不出來，就先不用說。第3節摩西把耶和華的話轉述給亞倫，經文接著只記「亞倫就默默不言」——沒有寫他想通了，也沒有寫誰要他回答。到了第19節，亞倫才對摩西說出一句「我又遇見這樣的災」，第20節摩西聽見這話「便以為美」。說不出話的那一刻，和後來照實說的那一句，經文兩樣都記下了，沒有說哪一樣比較對。今天不必替那件事找結論。如果想，只在心裡叫一下那件事的名字，不寫下來、也不告訴誰，就夠了。',
        B:'想知道為什麼，是很自然的。這一章對拿答、亞比戶只寫了一句：他們獻上的「是耶和華沒有吩咐他們的」；凡火具體是什麼、他們當時怎麼想，經文沒有說。亞倫那一邊，經文也沒有記他問過為什麼，只記他默默不言。你心裡那件事的「為什麼」，今天也不必有答案。可以把那個問題原樣寫成一句，放著，不寫答案。',
        C:'不想碰，就先不碰。這一章本來就重，經文也沒有給讀的人一個可以著陸的地方——前半章停在亞倫的沉默，後半章接著是給祭司的條例，日子好像照樣往下走。今天讀過去就是讀過去了，不必回頭交代什麼。合上之前，只要再看一眼第3節最後那六個字，然後就翻頁。',
        D:'想不到這樣的事，讀了也沒有特別的感覺，都是可以的，不必因此覺得自己冷淡。這一章沒有要讀的人先產生什麼情緒，也沒有要誰交出心得——它記下發生的事，記下亞倫默默不言，也記下他後來說的那句話，摩西聽了便以為美。今天可以對自己說一句：「如果有一天我也說不出話來，那也是可以的。」'
      },
      reflectionTitle:'默默不言',
      reflection:'利未記第十章緊接在榮光顯現之後。拿答、亞比戶各拿自己的香爐，在耶和華面前獻上凡火，「是耶和華沒有吩咐他們的」，火從耶和華面前出來，他們就死在耶和華面前。摩西轉述了耶和華的話，經文接著只寫「亞倫就默默不言」。米沙利、以利撒反把他們抬到營外，給祭司的條例一條一條照樣說下去。到了章末，亞倫對摩西說「我又遇見這樣的災」，摩西聽見這話，便以為美。這一章沒有寫亞倫哭，也沒有寫他想通了什麼。\n\n今天的默想只寫一句，也可以一句都不寫。如果要寫，不用寫那件說不出話的事是什麼，只寫一個詞，或寫「我還說不出來」也可以。如果今天一個字都不想寫，就停在這裡——經文記下亞倫默默不言，沒有要他說話。',
      baseItem:{emoji:'🔖', name:'分別與教導', desc:'「使你們可以將聖的、俗的，潔淨的、不潔淨的，分別出來；又使你們可以將耶和華藉摩西曉諭以色列人的一切律例教訓他們。」', slot:'hand'},
      bonusItem:{emoji:'🌥️', name:'照實說出的那一天', desc:'「亞倫對摩西說：『今天他們在耶和華面前獻上贖罪祭和燔祭，我又遇見這樣的災，若今天吃了贖罪祭，耶和華豈能看為美呢？』摩西聽見這話，便以為美。」', slot:'bg'}
  },
  {
      // 一般章｜路徑 C 處境提問｜四格：情緒／現況／理性／退縮｜現況格小步＝對人的動作
      chapter:'LEV11', sceneEmoji:'🦅', readTime:4,
      guide:{
        intro:'這一章是一份分類清單：哪些走獸、水中的活物、飛鳥和爬物可以吃，哪些不可以吃，還有摸了死掉的動物之後怎麼辦。這是給當時以色列人的條例。「不潔淨」在這裡是一種禮儀上的身分，意思是暫時不能靠近會幕，不是說這個人或這個動物有罪，也不是在評價誰的好壞。清單很長，直到章末才給了理由：耶和華是把他們從埃及地領出來的神，他們要聖潔，因為他是聖潔的。',
        outline:[
          {nodes:'1-8節', text:'耶和華對摩西、亞倫說話。走獸裡，蹄分兩瓣又倒嚼的可以吃；駱駝、沙番、兔子、豬因為只佔了其中一樣，不可吃。'},
          {nodes:'9-12節', text:'水中的活物，有翅有鱗的可以吃，沒有翅沒有鱗的，要以為可憎，不可吃。'},
          {nodes:'13-23節', text:'列出不可吃的雀鳥名單，從鵰、烏鴉一直到蝙蝠；有翅膀、用四足爬行的蟲，只有腿能蹦跳的蝗蟲、螞蚱、蟋蟀、蚱蜢這幾類可以吃。'},
          {nodes:'24-40節', text:'碰了、拿了這些死掉的動物，會不潔淨到晚上，有的還要洗衣服；掉到器皿上的處理方式，從放在水中，到瓦器要打破。泉源和聚水的池子仍是潔淨，水澆過的子粒和沒澆水的子粒，處理也不一樣。'},
          {nodes:'41-47節', text:'地上的爬物都不可吃。章末44-45節給了理由：我是耶和華你們的神，是把你們從埃及地領出來的，你們要聖潔，因為我是聖潔的。最後一節說，這一切是要把潔淨的和不潔淨的分別出來。 ✦'}
        ],
        focus:'今天聚焦在第45節——一長串清單最後才說出理由：「我是把你們從埃及地領出來的耶和華」，你們要聖潔，因為我是聖潔的。',
        hard:[
          '3-23 節的動物名稱很多，有些現在已經不容易對應到哪一種動物，名字不用記，也不用一個一個查，只要看出每一類都是「可以」和「不可以」兩邊分開列。',
          '24-40 節是「摸了、拿了之後怎麼辦」，讀起來像一串細則；不用逐條對照，看出主要的模式就夠了：不潔淨大多是「到晚上」，過了晚上就算結束。'
        ]
      },
      verse:'「我是把你們從埃及地領出來的耶和華，要作你們的神；所以你們要聖潔，因為我是聖潔的。」',
      verseRef:'—— 利未記 11:45',
      scene:'以色列人剛從埃及出來，帳幕已經立起，耶和華現在住在他們中間。這一章裡，耶和華把日常吃的東西一類一類分開，告訴他們哪些可以吃，哪些不可以。清單很長，到最後才有一句話解釋：這一切，是因為他是那位把他們領出埃及的神。',
      q:'這一章列了好長的「可以」和「不可以」，到章末才說了理由：「我是把你們從埃及地領出來的耶和華」。有沒有一件事，你一直照著做，卻是很久以後才聽到背後的理由？',
      choices:[
        {k:'A', text:'有，後來知道了理由，心裡其實有點不是滋味，覺得早該有人講'},
        {k:'B', text:'有，家裡或教會本來就這樣做，我一直照做，沒有特別覺得不舒服'},
        {k:'C', text:'我比較想先知道理由，理由不清楚的，我會先擱著不急著做'},
        {k:'D', text:'老實說，讀這種一長串清單我就想跳過，今天很難靜下來讀'}
      ],
      responses:{
        A:'有點不是滋味，是很自然的。照做了這麼久，才發現理由其實一直沒有人講，換成誰都會有點悶。這一章在這件事上很誠實：清單排了四十幾節，理由就只放在最後那一句，經文沒有替每一條都附上解釋。你不需要立刻把這口悶氣放下來。今天可以先對自己說一句：「我那時候其實很想知道為什麼。」',
        B:'一直照做、也沒有不舒服，這是真的，不需要被說成沒有想過。這一章的人也是這樣：清單一條一條讀下來，大概也是先做，理由到章末才出現。經文沒有寫他們當時問不問。你今天可以在身邊挑一個人，跟他分享一件你這樣一直在做的小事，問他：「你知道這件事為什麼要這樣做嗎？」不用有答案，問問看就好。',
        C:'想先知道理由，並不是在挑戰誰。這一章其實給了你一個答案：長長的清單裡沒有一條各自附上原因，章末只有一個理由，就是「我是把你們從埃及地領出來的耶和華」，所以你們要聖潔，因為我是聖潔的。經文沒有說這個理由能解釋每一條細節。你可以帶著這個問題繼續讀下去：「這一句話，跟前面的清單放在一起，我看見什麼？」',
        D:'讀不進去，也是一句實話。這一章全是名單與細則，對很多人來說都是難章，不是你的問題。經文沒有要你今天把每一條讀懂。你可以只讀開頭一節和最後第45節，兩節之間的清單不看也沒關係。今天什麼都不用做，只在心裡記一句：「這一章很長，但最後有一句我可以帶走。」'
      },
      reflectionTitle:'領出來的神',
      reflection:'利未記十一章是整本書裡關於「潔淨與不潔淨」的第一份清單：走獸、水中的活物、飛鳥、爬物，各分成可以吃和不可以吃兩邊，中間夾著摸了、拿了死掉的動物之後的處理方式。這是給當時以色列人的條例。「不潔淨」說的是能不能靠近會幕的禮儀身分，不是說這個人或這個動物有罪。直到章末，經文才給了理由：耶和華是把他們從埃及地領出來的神，他們要聖潔，因為他是聖潔的。\n\n讀完這一章，如果只帶走一句，你會帶走哪一句？是前面那條很長的分別，還是最後那句「我是把你們從埃及地領出來的耶和華」？有沒有一件你照做了很久的事，你現在想問一問它背後的理由？寫下一句話，或一個詞就夠了。',
      baseItem:{emoji:'🗂️', name:'分別出來的', desc:'「要把潔淨的和不潔淨的，可吃的與不可吃的活物，都分別出來。」', slot:'hat'},
      bonusItem:{emoji:'⛲', name:'仍是潔淨的泉源', desc:'「但是泉源或是聚水的池子仍是潔淨；惟挨了那死的，就不潔淨。」', slot:'body'}
  },
  {
      // LEV12 一般章＋經文互動（match）：James 2026-10-23 決定情境題那一格改用互動題，不寫 q／choices／responses。
      // 要讓玩家注意到的一件事：無論為男孩為女孩，帶到會幕門口的是同一樣；力量若不夠，條例已經寫好兩隻斑鳩的路，兩條路最後都是「祭司要為她贖罪」。互動只取 12:6-8。
      chapter:'LEV12', sceneEmoji:'🌱', readTime:3,
      guide:{
        intro:'上一章講可吃與不可吃的活物，這一章接著是潔淨條例的第二段，只有八節，講婦人生產之後的潔淨：生男孩、生女孩各有不潔淨與家居的日子，日子滿了，要帶燔祭和贖罪祭到會幕門口交給祭司。這裡的「不潔淨」是禮儀上的身分——暫時不能摸聖物、不能進聖所，經文沒有說母親或嬰孩有罪。',
        outline:[
          {nodes:'1-4節', text:'生男孩的，不潔淨七天；第八天給嬰孩行割禮；之後再家居三十三天。潔淨的日子未滿，不可摸聖物，也不可進入聖所。'},
          {nodes:'5節', text:'生女孩的，不潔淨兩個七天，家居六十六天，是生男孩的兩倍。經文沒有說明原因。'},
          {nodes:'6-7節', text:'日子滿了，無論是為男孩是為女孩，都把一歲的羊羔為燔祭、一隻雛鴿或一隻斑鳩為贖罪祭，帶到會幕門口交給祭司，祭司為她贖罪。 ✦'},
          {nodes:'8節', text:'她的力量若不夠獻一隻羊羔，就取兩隻斑鳩或兩隻雛鴿，一隻為燔祭，一隻為贖罪祭；祭司要為她贖罪，她就潔淨了。 ✦'}
        ],
        focus:'今天聚焦在 6-8 節——無論為男孩為女孩，帶來的是同一樣；力量不夠的，條例裡也寫好了另一條路。',
        hard:[
          '「不潔淨」在利未記是禮儀上的身分，意思是暫時不能摸聖物、不能進聖所；讀的時候不要把它讀成「有罪」，經文沒有這樣說，也不是在評價誰。',
          '第 5 節生女孩的日子是生男孩的兩倍，經文沒有給原因；照經文讀過去就好，不必替它找一個理由。',
          '燔祭在第 1 章、贖罪祭在第 4 章讀過，這裡不用再背細節，只要看出是兩樣祭一起獻、由祭司在會幕門口接過去。'
        ]
      },
      verse:'「她的力量若不夠獻一隻羊羔，她就要取兩隻斑鳩或是兩隻雛鴿，一隻為燔祭，一隻為贖罪祭。祭司要為她贖罪，她就潔淨了。」',
      verseRef:'—— 利未記 12:8',
      scene:'會幕門口，一位婦人帶著她的祭來了，交給祭司。條例沒有分她帶來的是為男孩還是為女孩，帶的是同一樣。手頭不寬、獻不起一隻羊羔的人，條例裡也已經寫好了另一條路。',
      interact:{
        kind:'match',
        prompt:'這一章最後三節，講她要帶什麼到會幕門口。左邊是情形，右邊是經文怎麼寫，連連看。',
        pairs:[
          {l:'無論為男孩為女孩', r:'帶來的是同一樣', ref:'12:6'},
          {l:'能獻一隻羊羔的', r:'羊羔，加一隻雛鴿或斑鳩', ref:'12:6'},
          {l:'力量獻不起羊羔的', r:'兩隻斑鳩或兩隻雛鴿', ref:'12:8'},
          {l:'祭司接過去之後', r:'為她贖罪', ref:'12:7-8'}
        ],
        hint:'有一條是為「力量若不夠」的人寫的；也有一句話，把男孩和女孩放在同一句裡說。',
        doneText:'連完再看一下，有兩件事很容易滑過去。第一件在第六節：「無論是為男孩是為女孩」，帶到會幕門口的是同一樣，經文在這裡沒有分兩種。第二件在第八節：力量若不夠獻一隻羊羔，就取兩隻斑鳩或兩隻雛鴿——經文沒有說她要等到夠了再來，是直接把另一條路寫在條例裡。而且羊羔那條和斑鳩那條，最後都落在同一件事：祭司「為她贖罪」。今天什麼都不用做，只在心裡記一句：寫這條例的神，早就想到了力量不夠的人。',
        skipText:'沒關係，今天先不連。這三節哪天想起來再看就好，會幕門口的那條路一直都在。'
      },
      reflectionTitle:'另一條路',
      reflection:'利未記十一到十五章是潔淨條例，這一章只有八節，講婦人生產之後的潔淨。「不潔淨」在這裡是禮儀上的身分：日子未滿，不能摸聖物、不能進聖所；日子滿了，她要把燔祭和贖罪祭帶到會幕門口交給祭司，祭司為她贖罪。經文特別寫了「無論是為男孩是為女孩」，帶來的是同一樣；又寫了第八節：力量若不夠獻一隻羊羔，取兩隻斑鳩或兩隻雛鴿也可以，祭司一樣為她贖罪。\n\n讀到第六節和第八節，你看見寫這些條例的神在乎什麼？用一句話寫下你注意到的就好。如果你心裡也有一件事，一直覺得要先「夠了」才能帶到神面前，也可以寫下它的名字——第八節沒有要人先夠了才來。',
      baseItem:{emoji:'💬', name:'對摩西說的話', desc:'「耶和華對摩西說：」', slot:'body'},
      bonusItem:{emoji:'🧺', name:'同一樣帶來的', desc:'「滿了潔淨的日子，無論是為男孩是為女孩，她要把一歲的羊羔為燔祭，一隻雛鴿或是一隻斑鳩為贖罪祭，帶到會幕門口交給祭司。」', slot:'bg'}
  },
  {
      // LEV13 一般章・雷區（大痲瘋）・路徑 A（角度：被人看、被人下定論；「營外」留給 LEV14）
      chapter:'LEV13', sceneEmoji:'👁️', readTime:6,
      guide:{
        intro:'利未記第十一到十五章是潔淨的條例，這一章講人皮肉上、頭上長出的災病，和衣服、皮子上發綠發紅的斑，經文都叫它「大痲瘋」。整章最常出現的一個動作是祭司「察看」：看毛色、看深淺、看有沒有發散，看不準就關鎖七天，第七天再看，然後宣告這人是潔淨還是不潔淨。章末寫到確定長了大痲瘋的人要喊叫「不潔淨了！不潔淨了！」，獨居營外，這是很重的一段，經文照實寫了下來。',
        outline:[
          {nodes:'1-8節', text:'耶和華曉諭摩西、亞倫：人的肉皮上若長了癤子、癬或火斑，要帶到祭司面前。祭司察看，看得出就定；看不準的，關鎖七天再看，第七天若災病發暗、沒有發散，「原來是癬」，那人洗了衣服，就得為潔淨。 ✦'},
          {nodes:'9-28節', text:'舊大痲瘋、瘡好了之後又起的斑、火毒留下的斑，各有分辨的方法；祭司照著現象，定潔淨或不潔淨，看不準的一樣關鎖七天再看。'},
          {nodes:'29-44節', text:'頭上和鬍鬚上的頭疥，也是察看、關鎖、再察看；40-41 節特別寫明，頭髮掉了、頂門禿了，「還是潔淨」。'},
          {nodes:'45-46節', text:'確定長了大痲瘋的人，要撕裂衣服、蓬頭散髮、蒙著上唇，喊叫「不潔淨了！不潔淨了！」；災病在他身上的日子，他要獨居營外。'},
          {nodes:'47-59節', text:'衣服、皮子上的斑也叫大痲瘋：一樣交給祭司察看、關鎖七天，洗過再看；斑還在就焚燒，斑離開了，再洗一次就潔淨了。'}
        ],
        focus:'今天聚焦在 1-8 節祭司的「察看」——看不準就等七天，再看一次；第一眼看起來像的，第七天「原來是癬」。',
        hard:[
          '毛有沒有變白、現象深不深於皮、有沒有發散，這些細節不用記，抓住「察看→看不準就等七天→再察看→宣告」這個來回就夠了。',
          '這章的「大痲瘋」不必對照今天醫學上的病名來讀：47-59 節衣服和皮子上的斑，經文也用同一個詞。',
          '「定他為潔淨／不潔淨」是祭司的宣告，講的是這人能不能進到敬拜、在營中生活的禮儀身分；經文沒有說長這病的人犯了什麼罪，祭司的工作是察看和宣告，不是審判這個人。'
        ]
      },
      verse:'「第七天，祭司要再察看他，若災病發暗，而且沒有在皮上發散，祭司要定他為潔淨，原來是癬；那人就要洗衣服，得為潔淨。」',
      verseRef:'—— 利未記 13:6',
      scene:'一個人的皮上長了斑，被帶到祭司面前。祭司看了毛色、看了深淺，看不準，就不急著說，先關鎖七天。第七天再看，還是看不準，再等七天。又到第七天，祭司再察看，說的是：「原來是癬」。那人洗了衣服，得為潔淨。',
      q:'這一章裡，祭司一直在「察看」：看不準，就等七天再看；第七天，有的人被定為潔淨，「原來是癬」。神給祭司的條例，把下定論這件事放得很慢。你有沒有被人看了一眼，就被下了定論的時候？',
      choices:[
        {k:'A', text:'我比較好奇的是，規定寫得這麼細，是不是就是怕祭司看錯'},
        {k:'B', text:'最近沒有這種事，別人怎麼看我，這陣子我沒特別在意'},
        {k:'C', text:'老實說有一個別人給我的結論，我到現在還不敢去碰，也不想多想'},
        {k:'D', text:'有，那次被人一句話就定了，我到現在想起來還是很委屈'}
      ],
      responses:{
        A:'好奇規定為什麼這麼細，這一章其實給了不少線索。祭司要看毛有沒有變白、現象深不深於皮、有沒有發散；看不準的不硬判，先關鎖七天，第七天再看，有時還要再等七天。經文沒有寫祭司要問那人做錯了什麼、信得夠不夠，它一再寫的只有「察看」。這麼多細節，讀起來像是為了不讓人被看錯。下次你心裡要對一個人下結論之前，可以先問自己一句：「我是只看了一次，還是看過第二次？」',
        B:'這陣子沒有，就是沒有，不用為了這一章去翻出一件來。這一章其實也有很平的段落：40-41 節寫頭髮掉了，「還是潔淨」，祭司看完，什麼結論都沒有加上去。不是每一次被看，都會有一個結論落下來。今天什麼都不用做，只在心裡記一句：這段日子，別人的眼光沒有壓著我。',
        C:'不敢碰，也是一種保護自己的方式，不用急著拆開。第 6 節寫，第七天祭司「再察看」，結果和第一天看起來的不一樣。可是經文沒有說每一個結論都一定會被重看，也沒有要被看的人自己去爭。你不用現在就回頭處理那個結論。今天可以對自己說一句：「那是別人的看法，我還沒準備好碰它，先放著。」',
        D:'委屈是真的。被一句話定下來，有時比被罵一頓還難受。這一章裡，祭司說出「潔淨」或「不潔淨」之前，要看、要等、要再看；看不準的時候，條例要他先等七天，不讓他先開口。神給祭司的規矩裡，下結論是慢的。你那一次，沒有得到這樣的慢。今天可以跟神說一句：「那一次，我沒有被好好看過，你是知道的。」'
      },
      reflectionTitle:'第七天再看',
      reflection:'利未記第十一到十五章是潔淨的條例。第十三章講人皮肉上、頭上長出的災病，也講衣服、皮子上的斑，經文都稱作「大痲瘋」。整章反覆出現同一組動作：帶到祭司面前、祭司察看、看不準就關鎖七天、第七天再察看，最後宣告潔淨或不潔淨。有的人第七天被定為潔淨，「原來是癬」；有的人頭髮掉了，「還是潔淨」；確定長了大痲瘋的人，要喊叫「不潔淨了！不潔淨了！」，獨居營外。潔淨與不潔淨，是當時以色列人能不能進到敬拜、在營中生活的禮儀身分；經文沒有說這病是誰犯了罪的結果，祭司的工作是察看和宣告。\n\n讀這一章，祭司的哪一個動作最讓你停下來？是察看、等七天、再看一次，還是說出結論的那一刻？有沒有一個人，曾經願意多看你一次，沒有急著替你下定論？寫下那個動作，或那個人、那件事就夠了。',
      baseItem:{emoji:'🫧', name:'再洗一次的衣服', desc:'「所洗的衣服，或是經，或是緯，或是皮子做的甚麼物件，若災病離開了，要再洗，就潔淨了。」', slot:'hand'},
      bonusItem:{emoji:'🗣️', name:'曉諭亞倫的話', desc:'「耶和華曉諭摩西、亞倫說：」', slot:'hat'}
    },
  {
      // 一般章・雷區（大痲瘋）・視角（在營外等的人）
      chapter:'LEV14', sceneEmoji:'🏕️', readTime:6,
      guide:{
        intro:'上一章講祭司怎麼察看大痲瘋，宣告一個人潔淨或不潔淨，不潔淨的人要住在營外。這一章接著寫回來的路：第一步不是那個人自己走回營門，而是祭司出到營外去看；接著是帳棚外的七天，第八天在會幕門口、耶和華面前行潔淨之禮。後半章講房屋牆上的災病，也是請祭司進去察看。',
        outline:[
          {nodes:'1-9節', text:'病好了的人要被帶去見祭司，祭司出到營外察看，用兩隻鳥、香柏木、朱紅色線和牛膝草行潔淨之禮。那人洗衣服、剃去毛髮、用水洗澡，就可以進營，只是先在自己的帳棚外住七天。 ✦'},
          {nodes:'10-20節', text:'第八天，祭司把他和他帶來的羊羔、細麵、油安置在會幕門口、耶和華面前，獻贖愆祭、贖罪祭、燔祭和素祭，把血和油抹在他的右耳垂、右手和右腳的大拇指上，「他就潔淨了」。'},
          {nodes:'21-32節', text:'若是貧窮、預備不夠數，可以「照他的力量」改取兩隻斑鳩或兩隻雛鴿，其餘每一步都一樣，一樣在第八天帶到會幕門口、耶和華面前。'},
          {nodes:'33-57節', text:'到了迦南地，房屋牆上若有發綠或發紅的斑紋，房主要去告訴祭司；祭司察看、封鎖七天、挖去石頭重新墁牆，再定房子潔淨或拆毀。最後一句總結這是大痲瘋的條例。'}
        ],
        focus:'今天聚焦在第3節——「祭司要出到營外察看」。是祭司走出去，不是在營外的人先自己走回來。',
        hard:[
          '這裡的「大痲瘋」範圍比今天的痲瘋病廣：54-57 節把頭疥、癤子、癬、火斑都列在一起，連衣服和房子的災病也用同一個詞，不必把它對成今天的哪一種病。',
          '10-31 節的羊羔、細麵、油的份量和抹在右耳垂、拇指上的步驟不用記，抓住兩件事就好：都在「會幕門口、耶和華面前」做，而且貧窮的人另有一條路。',
          '潔淨與不潔淨在這裡是能不能進營、能不能到會幕前的禮儀身分，不是在評這個人好不好；18-20 節的「為他贖罪」是這套潔淨禮的一部分，這一章沒有說他的病是從哪裡來的。'
        ]
      },
      verse:'「祭司要出到營外察看，若見他的大痲瘋痊癒了，」',
      verseRef:'—— 利未記 14:3',
      scene:'一個人在營外住了一段日子，帳棚離大家有一段距離。這一章寫，要帶他去見祭司，祭司要出到營外來察看——不是他自己先走回營門口，是祭司走出營來，往他那邊過去。',
      q:'這一章寫的是「祭司要出到營外察看」——是營裡的人走出去，不是在外面的人先自己走回來。你有沒有過一段時間，覺得自己被放在「營外」：大家都在裡面，只有你在外面？',
      choices:[
        {k:'A', text:'老實說，就算有人走出來，我大概也會先躲一下，不太想被看見'},
        {k:'B', text:'我比較好奇，為什麼經文要寫成祭司走出去，而不是那個人自己回來'},
        {k:'C', text:'有過，那段日子我一直在等有人走出來，等久了，也就不太敢等了'},
        {k:'D', text:'我現在在大家中間，沒有被放在外面，這章對我來說沒有特別刺'}
      ],
      responses:{
        A:'想先躲一下，是很真實的反應。在外面待久了，被人看本身就會讓人緊張。這一章也沒有要那個人先主動做什麼：第2節寫「要帶他去見祭司」，第3節接著寫「祭司要出到營外察看」，走那一段路的是祭司。經文沒有寫那個人當時是迎上去，還是站在帳棚旁邊等。你不用先準備好才可以被看。今天可以對自己說一句：「有人走出來的時候，我可以慢慢來，不用一下子站到門口。」',
        B:'這個問題問得很準。經文的順序是這樣：第3節，祭司出到營外察看；第8節，那人洗了衣服，才「可以進營」；第11節，祭司再把他「安置在會幕門口、耶和華面前」。從營外到會幕門口，開頭和最後一步都有祭司。經文沒有寫祭司走出去的時候心裡怎麼想，只寫了他要去。今天可以把第3節抄在手機裡，下次你覺得「一定要自己先回去才行」的時候，拿出來讀一次。',
        C:'等久了就不太敢再等，這種累是真的。這一章沒有寫那個人在營外住了多久，也沒有寫他等的時候心裡怎麼樣；經文直接從「祭司要出到營外察看」開始寫。它也沒有說他是做錯了什麼才在外面。你那一段等，不需要先替它找一個理由。如果你願意，今天可以跟神說一句：「我在外面等過，你看見了嗎？」不用等到有答案才說。',
        D:'在大家中間、這章沒有刺到你，就是你現在的位置，不需要為此覺得虧欠什麼。這一章有一段你也許會留意：第21-22節說，人若貧窮、預備不夠數，可以「照他的力量」改帶兩隻斑鳩或兩隻雛鴿，其餘每一步都一樣，最後一樣走到會幕門口、耶和華面前。經文替力量不夠的人另外寫了一段，沒有讓他卡在門外。如果今天你剛好想到一個好一陣子沒出現的人，可以傳一句「最近好嗎」給他，不用解釋，也不用約什麼。'
      },
      reflectionTitle:'出到營外',
      reflection:'利未記十三章講祭司怎麼察看大痲瘋，宣告一個人潔淨或不潔淨，不潔淨的人要住在營外。十四章接著寫回來的路：祭司出到營外察看，用兩隻鳥、香柏木、朱紅色線和牛膝草行潔淨之禮；那人洗衣服、剃去毛髮、洗澡，就可以進營，先在自己的帳棚外住七天；第八天，祭司把他安置在會幕門口、耶和華面前。預備不夠的，照他的力量另有一條路。後半章講房屋牆上的災病，也是請祭司進去察看。潔淨與不潔淨在這裡是能不能進營的禮儀身分，經文沒有說這個人的病是因為什麼。\n\n讀完這一章，你會記下哪一步？是祭司走出營外的那一段路，是帳棚外的七天，還是第八天站在會幕門口？在你的日子裡，有沒有誰曾經走出來，到你所在的地方看過你？寫下那個人的名字，或寫下你希望誰走出來。',
      baseItem:{emoji:'🕍', name:'會幕門口', desc:'「行潔淨之禮的祭司要將那求潔淨的人和這些東西安置在會幕門口、耶和華面前。」', slot:'bg'},
      bonusItem:{emoji:'⏳', name:'帳棚外的七天', desc:'「然後可以進營，只是要在自己的帳棚外居住七天。」', slot:'hat'}
  },
  {
      // LEV15：一般章＋經文互動（配對 match，取代情境題那一格；L3 雷區，James 10-23 定案改互動題，不寫 q／choices／responses）
      // 要讓玩家注意到的一件事：兩段回到潔淨的路（15:13-15、15:28-30）幾乎一字一句相同，一段寫「為他」、一段寫「為她」；用意在 15:31——神的帳幕在他們中間。
      chapter:'LEV15', sceneEmoji:'🚪', readTime:4,
      guide:{
        intro:'這一章是潔淨條例（十一到十五章）的最後一章，講的是幾種與身體有關、會讓人在禮儀上暫時不潔淨的情形，男女都有，以及每一種怎樣回到潔淨。這裡的不潔淨，是暫時不能近前到會幕的禮儀身分，不是說這個人有罪，也不是對身體的評價。章末第31節說明了這些條例的用意：神的帳幕就在百姓中間。',
        outline:[
          {nodes:'1-12節', text:'耶和華對摩西、亞倫說話。第一段講一種長期的情形：那人躺過、坐過、碰過的東西都算不潔淨，碰到的人多半是「不潔淨到晚上」，洗了衣服、用水洗過，到晚上就好了。'},
          {nodes:'13-15節', text:'這個人好了之後，回到潔淨的路：計算七天，第八天帶兩隻斑鳩或兩隻雛鴿到會幕門口、耶和華面前，交給祭司；祭司獻一隻為贖罪祭、一隻為燔祭，在耶和華面前為他贖罪。 ✦'},
          {nodes:'16-24節', text:'接著是幾種短暫的情形，男女都有，大多是「不潔淨到晚上」，用水洗過就潔淨了。'},
          {nodes:'25-30節', text:'另一種長期的情形，好了之後走的路與13-15節一樣：計算七天，第八天帶兩隻斑鳩或兩隻雛鴿到會幕門口給祭司，祭司在耶和華面前為她贖罪。 ✦'},
          {nodes:'31-33節', text:'條例的用意：使以色列人與污穢隔絕，免得玷污神的帳幕。最後兩節是全章的總結，並寫明「無論男女」。'}
        ],
        focus:'今天聚焦在13-15節與28-30節兩段回到潔淨的路，以及第31節說的用意。',
        hard:[
          '這一章的條文不用逐條記，看出兩種節奏就好：短暫的，到晚上就潔淨；長期的，好了以後等七天，第八天到會幕門口。',
          '這裡的不潔淨是禮儀上的身分，不是道德上的罪，也不是說身體不好。個別條文為什麼這樣定，經文沒有逐條說明，第31節只給了總的用意，讀到那裡停一下就好。',
          '讀到13-15節與28-30節的「贖罪」，不必想成那人做錯了什麼；這一章從頭到尾沒有提到誰犯了錯。'
        ]
      },
      verse:'「你們要這樣使以色列人與他們的污穢隔絕，免得他們玷污我的帳幕，就因自己的污穢死亡。」',
      verseRef:'—— 利未記 15:31',
      scene:'這一章是一連串很細的潔淨條例，寫的是日常生活裡，讓人暫時不能近前到會幕的幾種情形，男女都有。碰過什麼、要等到晚上、要等七天，一條一條寫得清清楚楚。但長的那幾段，最後都接著一條回來的路。章末一句說明了用意：神的帳幕就在他們中間。',
      interact:{
        kind:'match',
        prompt:'這一章有兩段在寫「回到潔淨」的路。左邊是前面那一段的話，右邊是後面那一段的話，把說的是同一步的連起來。',
        pairs:[
          {l:'「為潔淨自己計算七天」', r:'「計算七天，然後才為潔淨」', ref:'15:13'},
          {l:'「來到會幕門口、耶和華面前」', r:'「帶到會幕門口給祭司」', ref:'15:14'},
          {l:'「在耶和華面前為他贖罪」', r:'「在耶和華面前為她贖罪」', ref:'15:15'}
        ],
        hint:'左邊在第13-15節，右邊在第28-30節。找兩邊都有的那幾個詞：七天、會幕門口、耶和華面前。',
        doneText:'連完你大概發現了：左右的步驟是一樣的。第13-15節寫的是一個人，第28-30節寫的是另一個人，回到潔淨走的卻是同一條路——計算七天，第八天到會幕門口，祭司在耶和華面前贖罪；最後一步，一段寫「為他」，一段寫「為她」，章末還特別寫了「無論男女」（第33節）。經文沒有替誰另開一條比較難走的路。第31節說了這一切的用意：「免得他們玷污我的帳幕」。今天可以翻到第33節，找到「無論男女」那四個字，停一下就好。',
        skipText:'沒關係，今天先不連。這兩段路寫在第13-15節和第28-30節，哪天想看再翻回來就好。'
      },
      reflectionTitle:'回來的路',
      reflection:'利未記十五章是潔淨條例的最後一章。條文很細，寫的是會讓人暫時不能近前到會幕的幾種情形，男女都有；但長的那兩段，結尾都接著同一條回來的路：計算七天，第八天到會幕門口，祭司在耶和華面前贖罪。第31節說明了用意：「免得他們玷污我的帳幕」——神的帳幕就在百姓中間，這些條例護著的，是那個帳幕。\n\n讀到這一章，你看見神在乎的是什麼？是他的帳幕要保持潔淨，是他把回來的每一步都寫清楚，還是他寫的時候「無論男女」都是同一條路？寫下一個讓你停下來的詞，或一句想對神說的話就好。',
      baseItem:{emoji:'🌞', name:'第八天', desc:'「第八天，要取兩隻斑鳩或是兩隻雛鴿，帶到會幕門口給祭司。」', slot:'hat'},
      bonusItem:{emoji:'🤲', name:'來到耶和華面前', desc:'「第八天，要取兩隻斑鳩或是兩隻雛鴿，來到會幕門口、耶和華面前，把鳥交給祭司。」', slot:'hand'}
  },
  {
      // 節點章（node）＋一般四格；路徑 B
      chapter:'LEV16', sceneEmoji:'🫧', readTime:5,
      type:'node', node:{title:'一年一次的日子', text:'從耶和華在會幕中呼叫摩西開始，你讀過獻祭、祭司承接聖職、潔淨的條例，走到利未記第十六章——一年一次的贖罪日。這是全卷二十七章的中間，往後是聖潔的生活與節期。'},
      guide:{
        intro:'利未記前面講了獻祭、祭司和潔淨，這一章是一年裡只有一次的日子：七月初十日，贖罪日。這一天大祭司亞倫穿上細麻布的聖服，進到幔子內的施恩座前，為自己、為本家、也為全會眾贖罪；另有一隻公山羊被活著送到曠野，帶走他們一切的罪孽。今年稍早讀過的希伯來書第 9 章也提到這件事。',
        outline:[
          {nodes:'1-2節', text:'亞倫的兩個兒子死了之後，耶和華吩咐摩西告訴亞倫：不可隨時進聖所的幔子內，因為耶和華要從雲中顯現在施恩座上。'},
          {nodes:'3-19節', text:'亞倫用水洗身、穿上細麻布的聖服，先為自己和本家、再為百姓獻贖罪祭；他帶著香進到幔子內，使香的煙雲遮掩施恩座，又潔淨聖所、會幕和壇。這段時間會幕裡不可有人。'},
          {nodes:'20-28節', text:'代罪羊：亞倫兩手按在那隻活著的公山羊頭上，承認以色列人一切的罪孽過犯，由所派的人送到曠野無人之地；之後亞倫換下細麻布衣服、洗身，獻上燔祭。'},
          {nodes:'29-34節', text:'七月初十日定為永遠的定例：本地人和寄居的外人都不做工、要刻苦己心；這一日要為他們贖罪，使他們潔淨，一年一次。最後一句是亞倫照耶和華所吩咐的行了。 ✦'}
        ],
        focus:'今天聚焦在30節——「在這日要為你們贖罪，使你們潔淨」，這一天百姓什麼工都不做，潔淨是在這一天替他們做成的。',
        hard:[
          '3-28 節的步驟很多（公牛、兩隻公山羊、香爐、彈血七次、換衣洗身），不用記順序；抓住兩件事就好：亞倫先為自己和本家、再為百姓，聖所、會幕和壇都要潔淨。',
          '「阿撒瀉勒」是什麼，經文沒有解釋，歷來說法不一；讀的時候只要看見這隻羊是活著被送走的，經文說牠「擔當他們一切的罪孽，帶到無人之地」。',
          '第1節提到亞倫兩個兒子的死，就是第十章的事；這一章沒有再多說，照著讀過去就好。'
        ]
      },
      verse:'「因在這日要為你們贖罪，使你們潔淨。你們要在耶和華面前得以潔淨，脫盡一切的罪愆。」',
      verseRef:'—— 利未記 16:30',
      scene:'七月初十日，營裡沒有人做工，本地人和寄居的外人都一樣。大祭司亞倫用水洗身，穿上細麻布的聖服，一個人進到幔子內，那段時間會幕裡不可有人。他出來以後，兩手按在一隻活著的公山羊頭上，那隻羊被人帶往曠野，往無人之地去。',
      q:'七月初十日這一天，以色列人什麼工都不做，從幔子內到曠野，一步一步都是亞倫照吩咐去做；經文最後說：「在這日要為你們贖罪，使你們潔淨。」潔淨是在這一天替他們做成的。讀到這裡，你心裡比較接近哪一句？',
      choices:[
        {k:'A', text:'我本來就相信這不是靠自己做出來的，讀到這裡很踏實，這部分對我不難'},
        {k:'B', text:'讀到「脫盡一切的罪愆」那一句，鼻子有點酸'},
        {k:'C', text:'我會先卡在細節：為什麼要兩隻羊、阿撒瀉勒是什麼，想先弄懂再說'},
        {k:'D', text:'老實說，「一切的罪」我不太敢套在自己身上，總覺得有些事清不掉'}
      ],
      responses:{
        A:'不靠自己做什麼，對你來說已經是踏實的地方，這很好，不用為了讀這章再多想一層。這一章也是這樣寫的：那一天百姓「甚麼工都不可做」，從進幔子到送走那隻羊，每一步都是亞倫照吩咐去做，經文最後只說「要為你們贖罪，使你們潔淨」。你站的地方，經文本來就寫在那裡。今天可以對自己說一句：「這一份踏實，不是我掙來的，我記得。」',
        B:'鼻子酸，是那幾個字碰到你了。經文用的是「脫盡一切的罪愆」，不是大部分，也沒有附一張清單說哪些不算。這一句是耶和華曉諭摩西的話，放在一整章細細的步驟後面，像是把話說滿。你不用分析為什麼會酸，那一下本身就是讀進去了。今天可以把 30 節抄在一張紙上，放在明天早上會看到的地方。',
        C:'想先弄懂，是認真讀經的樣子。經文說清楚的有這些：兩隻公山羊用拈鬮分開，一隻獻為贖罪祭，另一隻「要活著安置在耶和華面前」，然後送到曠野；一年一次，是第34節自己寫的。經文沒說的是「阿撒瀉勒」到底是什麼，這一章沒有解釋，也沒有要讀的人先解開才能過這一天。這個問題你可以留著，下次查經時帶去問一句：「阿撒瀉勒，大家讀到的是什麼？」',
        D:'總覺得有些事清不掉，是很多人心裡的實話，不用急著把它推開。不過可以留意經文怎麼寫的：那一天承認罪孽的是亞倫，他「兩手按在羊頭上，承認以色列人諸般的罪孽過犯」；百姓被吩咐的是不做工、刻苦己心，經文沒有要他們當天一條一條把事情說出來。說要使他們潔淨的，是耶和華自己。今天不用把那件事拿出來，只要把 30 節慢慢讀一遍，讀到「一切」兩個字停一下就好。'
      },
      reflectionTitle:'潔淨的日子',
      reflection:'利未記第十六章記的是一年一次的贖罪日。開頭先回到第十章：亞倫的兩個兒子死了之後，耶和華吩咐亞倫不可隨時進幔子內。到了這一天，亞倫用水洗身、穿上細麻布的聖服，先為自己和本家、再為百姓贖罪，帶著香進到施恩座前，又潔淨聖所、會幕和壇。接著他兩手按在一隻活著的公山羊頭上，承認以色列人一切的罪孽過犯，由人把羊送到曠野無人之地。最後定下七月初十日為永遠的定例：本地人和寄居的都不做工，這一日要為他們贖罪，使他們潔淨。\n\n這一天以色列人被吩咐的，不是去把自己弄乾淨，而是什麼工都不做，然後聽見「你們要在耶和華面前得以潔淨」。讀到這一句，你看見神在乎的是什麼？如果你的日子裡也有一天是這樣——不用做工，只是被清乾淨——你希望那一天是什麼樣子？寫下一個畫面，或一句話就夠了。',
      baseItem:{emoji:'👚', name:'細麻布的聖服', desc:'「要穿上細麻布聖內袍，把細麻布褲子穿在身上，腰束細麻布帶子，頭戴細麻布冠冕；這都是聖服。他要用水洗身，然後穿戴。」', slot:'body'},
      bonusItem:{emoji:'🗓️', name:'七月初十日', desc:'「每逢七月初十日，你們要刻苦己心，無論是本地人，是寄居在你們中間的外人，甚麼工都不可做；這要作你們永遠的定例。」', slot:'bg'}
  },
  {
      // LEV17 一般章（路徑 B、一句式默想、hand／hat）
      chapter:'LEV17', sceneEmoji:'🛖', readTime:3,
      guide:{
        intro:'利未記前面講了獻祭、祭司和潔淨，從這一章開始，進入另一大段：以色列人在神面前日常要怎樣生活。這一章先定了兩件事：獻給耶和華的祭，要帶到會幕門口，不可在別處隨意宰殺；血不可吃。經文把後一條的理由寫出來了，就在第11節。這是給當時曠野裡的以色列人的條例，寄居在他們中間的外人也包括在內。',
        outline:[
          {nodes:'1-2節', text:'耶和華對摩西說話，要他轉告亞倫、亞倫的兒子和以色列眾人。'},
          {nodes:'3-7節', text:'凡宰牛、羊、山羊獻給耶和華的，不管宰在營內營外，都要牽到會幕門口，交給祭司。沒有這樣做的，經文寫「流血的罪必歸到那人身上」，要從民中剪除。最後一句說，他們不可再獻祭給鬼魔。'},
          {nodes:'8-9節', text:'同樣的規定也對寄居在以色列人中間的外人說：獻祭要帶到會幕門口。'},
          {nodes:'10-12節', text:'不可吃血。耶和華說，若有人吃血，他「必向那吃血的人變臉」。第11節把理由寫出來：「活物的生命是在血中」，這血是耶和華「賜給你們」的。 ✦'},
          {nodes:'13-16節', text:'打獵得了禽獸，要放出血來，用土掩蓋。吃自死的或被野獸撕裂的，是禮儀上的不潔淨，要洗衣服、洗身，到晚上才為潔淨。'}
        ],
        focus:'今天聚焦在第11節——經文在這一章的中間，說了一句「我把這血賜給你們」，是神先給的。',
        hard:[
          '3-9 節的重點只有一個：獻祭有固定的地方，就是會幕門口。營內營外、田野的細節不用記。',
          '10-14 節「血」出現很多次，重複是因為這裡在講同一個理由，抓住第 11 節那一句就夠。',
          '15-16 節的「不潔淨」是禮儀上的身分，不是在評價一個人好不好，讀過去就好。'
        ]
      },
      verse:'「因為活物的生命是在血中。我把這血賜給你們，可以在壇上為你們的生命贖罪；因血裡有生命，所以能贖罪。」',
      verseRef:'—— 利未記 17:11',
      scene:'曠野裡，會幕立在營中間。摩西把耶和華的話一條一條傳給亞倫、他的兒子和眾百姓，連寄居在他們中間的外人也一起聽。這一章有好幾條「要」和「不可」，在中間，耶和華說了一句理由。',
      q:'這一章有「剪除」、有「變臉」，字很重；可是在這些話中間，神說了一句他自己做的事：「我把這血賜給你們」。讀到這裡，你怎麼面對這一章？',
      choices:[
        {k:'A', text:'讀到「剪除」「變臉」這些字，心裡有點發緊，想先把書闔上'},
        {k:'B', text:'老實說這章我讀不進去，宰殺、血、條例，離我太遠，我不想假裝讀懂了'},
        {k:'C', text:'這章我沒有特別的感覺，讀完就讀完了，也沒有哪裡卡住'},
        {k:'D', text:'我想先弄清楚理由：為什麼神把「血」和「生命」連在一起說，這句我想看懂'}
      ],
      responses:{
        A:'發緊，是讀到這些字的真實反應，經文寫得不輕，這裡不用替「剪除」「變臉」找一個舒服的說法。不過你可以留意一件事：就在這些重話中間，第11節夾著一句「我把這血賜給你們」，做動作的是神。經文沒有寫這條規定的細節怎麼運作，也沒有說神的臉怎麼轉回來；這一章只留下這一句。如果今天身邊有人也讀這章，可以跟他說一句：「這章有幾個字，我讀得有點緊。」',
        B:'讀不進去，就不用假裝。宰殺、血、營內營外，這類條例離今天的生活很遠，讀不進去不是你有問題。經文也沒有要讀的人記住每個細節，它只在第11節停下來，把一個理由說了出來。今天不用把整章吞下去，只找一節你讀得懂的，把節數記在手機裡就好。',
        C:'沒有特別的感覺，也是一句誠實的話，不需要硬找一個感動出來。這一章倒是有一個地方，可以讀慢一點：第11節寫的是神「賜」了一樣東西給人，經文沒有寫人去換、去爭取。今天什麼都不用做，只在心裡記一句：這一章說，神把一樣東西賜給他們。',
        D:'想先看懂理由，剛好這一章難得把理由寫了出來：「活物的生命是在血中」，接著是「我把這血賜給你們」，所以能贖罪。你可以看到，經文把這件事放在神那一邊，動作是「賜給你們」。經文在這裡沒有再解釋為什麼是血、怎麼運作；這些問題歷來有不同說法，這一章沒有答，我們也不必替它答。帶一個問題讀下去：第11節裡，做動作的是誰？'
      },
      reflectionTitle:'賜給你們',
      reflection:'利未記十七章是一個轉折：前面十六章講獻祭、祭司、潔淨和贖罪日，從這一章起，進入以色列人日常怎樣活在神面前的條例。這一章先說，獻給耶和華的祭要帶到會幕門口；又說不可吃血，並且把理由寫在第11節：活物的生命在血中，神把這血賜給他們。寄居在他們中間的外人，也在這一章的對象裡面。\n\n今天的默想只寫一句：讀完這一章，你看見神「給了」什麼？用一個詞或一句話寫下來就好，不用解釋，也不用寫完整。',
      baseItem:{emoji:'🛤️', name:'從田野帶來', desc:'「這是為要使以色列人把他們在田野裡所獻的祭帶到會幕門口、耶和華面前，交給祭司，獻與耶和華為平安祭。」', slot:'bg'},
      bonusItem:{emoji:'🔔', name:'曉諭眾人', desc:'「你曉諭亞倫和他兒子並以色列眾人說，耶和華所吩咐的乃是這樣：」', slot:'hat'}
    },
  {
      // LEV18：一般章＋經文互動（match），取代情境題那一格（James 2026-10-23）；雷區章，互動／doneText／verse／裝備只取 18:1-5、18:24-30。
      chapter:'LEV18', sceneEmoji:'🧭', readTime:3,
      guide:{
        intro:'這一章是耶和華叫摩西轉告以色列人的一段話。開頭先說是誰在說話——「我是耶和華」，再說他們從前住的埃及地、將要去的迦南地，那裡人的行為都不可效法；中間是家族之間與其他性關係的禁令。最後一段說，那地曾因這些事被玷污，所以要守他的律例典章，結尾又回到同一句話。',
        outline:[
          {nodes:'1-5節', text:'耶和華叫摩西曉諭以色列人：他是他們的神；埃及地和迦南地那裡人的行為都不可效法，要遵他的典章、守他的律例，「人若遵行，就必因此活著」。 ✦'},
          {nodes:'6-23節', text:'一連串的禁令：家族之間與其他性關係的禁令，另有一條關於摩洛的禁令（21節）。這一段兩次以「我是耶和華」作結（6、21節）。'},
          {nodes:'24-30節', text:'在以色列人以先住在那地的列邦，在這些事上玷污了自己，連地也玷污了，地就吐出它的居民；所以要守他的律例典章，本地人和寄居在中間的外人都一樣。全章最後一句，又是「我是耶和華」。'}
        ],
        focus:'今天聚焦在這一章的頭尾——第1-5節和第24-30節：是誰在說話、他們站在哪裡，以及第5節說這些話要往哪裡去。',
        hard:[
          '6-23 節是一條接一條的禁令，照著讀過去就好，不用逐條記；這一段兩次以「我是耶和華」作結（6、21節）。',
          '「那地也吐出它的居民」說的是在以色列人以先住在迦南的列邦（25、28節），這是經文自己的說法，照著讀過去就好。'
        ]
      },
      verse:'「所以，你們要守我的律例典章；人若遵行，就必因此活著。我是耶和華。」',
      verseRef:'—— 利未記 18:5',
      scene:'以色列人還在西奈山下，會幕剛立好不久。他們身後是住過的埃及地，前面是神要領他們去的迦南地，路還走在兩地中間。耶和華叫摩西對他們說話，第一句先說是誰在說話：「我是耶和華」；接著說，那兩地人的行為，你們都不可效法。',
      interact:{
        kind:'match',
        prompt:'這一章的頭幾節，說了是誰在說話、他們站在哪裡、這些話要往哪裡去。左邊是線索，右邊是經文裡的話，連連看。',
        pairs:[
          {l:'說話的那一位', r:'「我是耶和華」', ref:'18:2'},
          {l:'他們離開的地方', r:'「你們從前住的埃及地」', ref:'18:3'},
          {l:'要領他們去的地方', r:'「我要領你們到的迦南地」', ref:'18:3'},
          {l:'這些話要往哪裡去', r:'「人若遵行，就必因此活著」', ref:'18:5'}
        ],
        hint:'右邊四句都在第2到第5節裡，讀前五節就找得到。',
        doneText:'連完會發現，這幾條線都落在這一章的頭上。條例還沒開始，第2節先說是誰在說話：「我是耶和華」，是「你們的神」；翻到全章最後一節（第30節），又是同一句話——整章是被這一句從頭到尾包著的。他們站的地方也寫得很清楚：身後是住過的埃及地，前面是要去的迦南地，這些話是說給走在兩地中間的人聽的。第5節把方向說出來：「人若遵行，就必因此活著」——這些話要的是人活著。今天可以把第2節那句「我是耶和華－你們的神」小聲讀一次，讀到「你們的」停一下。',
        skipText:'沒關係，今天先不連。這一章頭尾那句「我是耶和華」，哪天想起來再回去看就好。'
      },
      reflectionTitle:'因此活著',
      reflection:'利未記十八章是耶和華對以色列人說的一段話。條例開始之前，先說是誰在說話：「我是耶和華」，是「你們的神」；再說他們站在哪裡——身後是住過的埃及地，前面是要去的迦南地，那兩地人的行為都不可效法。中間是一連串禁令，最後一段又回到同一句話。第5節把這些話的方向說得很清楚：「人若遵行，就必因此活著。」\n\n讀完這一章，你最想先記住的是哪一句：「我是耶和華」，還是「就必因此活著」？挑一句寫下來，再寫一句你想對神說的話。不用寫原因，也不用寫你是怎麼讀這一章的，就這兩句。',
      baseItem:{emoji:'🛣️', name:'兩地之間的路', desc:'「你們從前住的埃及地，那裡人的行為，你們不可效法，我要領你們到的迦南地，那裡人的行為也不可效法，也不可照他們的惡俗行。」', slot:'bg'},
      bonusItem:{emoji:'🧳', name:'按此而行', desc:'「你們要遵我的典章，守我的律例，按此而行。我是耶和華－你們的神。」', slot:'body'}
  },
  {
      // LEV19 一般章（路徑 C，條例體，情境題主力）
      chapter:'LEV19', sceneEmoji:'🤲', readTime:5,
      guide:{
        intro:'這一章是利未記裡最像「生活」的一章。神對摩西說，要曉諭全會眾：「你們要聖潔」，因為神自己是聖潔的。接著不是講祭壇，而是一條接一條日常的事：田角留給窮人、不偷不騙、工錢不拖到隔天、不報仇、公道的秤。這是給當時以色列人的條例，章末又回到出埃及：神把他們從埃及領出來。',
        outline:[
          {nodes:'1-8節', text:'神說「你們要聖潔」，立刻接著說孝敬父母、守安息日、不鑄神像，再補一條平安祭要獻得可蒙悅納，剩到第三天的要用火焚燒。'},
          {nodes:'9-18節', text:'收割時田角和掉落的果子留給窮人和寄居的；不偷盜、不說謊、不欺壓雇工、不咒罵聾子、審判不偏袒窮人也不看重有勢力的、不搬弄是非、不心裡恨弟兄，最後是「卻要愛人如己」。 ✦'},
          {nodes:'19-31節', text:'一串背景比較陌生的條例：不同種類的牲畜和作物不混在一起、一條關於婢女的案例、新栽果樹頭三年的果子不能吃、不吃帶血的物、不用法術、不為死人用刀劃身、不可使女兒為娼妓、要守安息日、不求問交鬼的。'},
          {nodes:'32-37節', text:'在白髮的人面前站起來；對和你同居的外人「要愛他如己，因為你們在埃及地也作過寄居的」；尺、秤、升、斗都要公道，最後再提一次：神曾把他們從埃及地領出來。 ✦'}
        ],
        focus:'今天聚焦在兩處「如己」：第18節說愛人如己，第34節對外人說愛他如己，後面跟著的理由是「你們在埃及地也作過寄居的」。',
        hard:[
          '全章有三十七節，條例一條接一條，主題跳得很快，不用記每一條。看到「我是耶和華」反覆出現，就知道這一小段結束了。',
          '19-31 節有幾條背景陌生的條例（牲畜作物不混雜、婢女的案例、果樹頭三年、帶血的物、頭髮鬍鬚、法術），有幾條附了一句理由（如 20、25 節），多數沒有，讀過去就好，不需要一條條搞懂。'
        ]
      },
      verse:'「不可報仇，也不可埋怨你本國的子民，卻要愛人如己。我是耶和華。」',
      verseRef:'—— 利未記 19:18',
      scene:'摩西把神的話轉告全會眾，一條一條，都是日常會碰到的事：收割、工錢、說話、審案、量東西。念到後面，神兩次說了同一個「如己」：一次在第18節，一次對和他們同住的外人。對外人那次，神多加了一個理由：你們在埃及地也作過寄居的。',
      q:'第18節說「愛人如己」；第34節對外人說「要愛他如己」，理由是「你們在埃及地也作過寄居的」。經文用他們自己曾經站過的地方當理由。讀到這一句，你心裡最先浮出來的是什麼？',
      choices:[
        {k:'A', text:'我會先想，神為什麼用「你們在埃及地也作過寄居的」當理由，而不是直接下命令'},
        {k:'B', text:'我想到身邊就有新來的人，我平常就會跟他們說話，這對我不難'},
        {k:'C', text:'我想到自己剛到一個地方、沒人搭理的那段日子，現在想起來還是有點酸'},
        {k:'D', text:'老實說我做不到，自己的事就夠累了，沒有力氣照顧別人'}
      ],
      responses:{
        A:'這個問題問得準。這一節的結構是：先說「要愛他如己」，再說「因為你們在埃及地也作過寄居的」。經文把理由放在命令後面，用的是他們自己的經歷，不是一個抽象的原則。經文沒有寫「因為神說了算」，也沒有寫愛他就能換來什麼，它只提醒一件他們都記得的事。今天可以把第18節和第34節抄在同一張紙上，上下對齊，看看第34節多出來的是哪幾個字。',
        B:'你平常就在做，那就是在做，不需要把它說得更大或更小。這一節也是這樣說的：外人和你同居，你看他如本地人一樣，聽起來就是一件日常的事，沒有特別的儀式。今天遇到那位新來的人，可以多問他一句：「這週還習慣嗎？」只問一句就好，聽他怎麼回答，不用解決他什麼。',
        C:'酸是真的，那段日子不是你想太多。經文提到「寄居」兩個字的時候，沒有叫他們把那段經驗忘掉，反而叫他們記得，並且說這是他們對待外人的理由。經文沒有寫那段日子有多難受，但它沒有叫人假裝沒事。今天可以對自己說一句：「那時候我真的很孤單，那是真的。」說完就好，不用接著做什麼。',
        D:'做不到，也是實話。這一段經文是對全會眾說的，一條一條都是日常的事，裡面沒有寫「等你有餘力再做」，也沒有寫誰做不到會怎樣。它說的是神對外人的在乎，不是在問你夠不夠力氣。你已經夠累了，今天不用硬找一個外人來愛。今天什麼都不用做，只要在心裡記一句：這一章有一句話是「你們在埃及地也作過寄居的」，我先記著它。'
      },
      reflectionTitle:'如己的人',
      reflection:'利未記十九章是全卷最貼近日常的一章。神對摩西說，要曉諭以色列全會眾：你們要聖潔，因為我是聖潔的。接下來不是獻祭的細節，而是田角留給窮人、工錢當天給、審判不偏袒、不報仇、尺秤公道。整章許多條都以「我是耶和華」收尾，像是在每一條後面都簽上名字。第18節說愛人如己，第34節對寄居的外人說同一句話，並加上理由：你們在埃及地也作過寄居的。\n\n讀完這一章，如果只記一句，你會記哪一句？是「要愛人如己」，還是「你們在埃及地也作過寄居的」，還是別的？寫下那一句，或是一個讓你想起的人，一個地方。',
      baseItem:{emoji:'🧓', name:'為白髮站起來', desc:'「在白髮的人面前，你要站起來；也要尊敬老人，又要敬畏你的神。我是耶和華。」', slot:'hat'},
      bonusItem:{emoji:'🌻', name:'田角留下的', desc:'「在你們的地收割莊稼，不可割盡田角，也不可拾取所遺落的。」', slot:'hand'}
    },
  {
      // LEV20：互動章（配對題取代情境題那一格；James 2026-10-23）。雷區：死刑條例。互動／doneText／verse／裝備只取 20:7-8、20:22-26。
      // 要讓玩家注意到的一件事：「你們要」的旁邊，同一節裡都放了一句神自己要做的事——20:7「你們要自潔成聖」緊接 20:8「我是叫你們成聖的耶和華」，兩邊都在。
      chapter:'LEV20', sceneEmoji:'✨', readTime:3,
      guide:{
        intro:'第二十章把第十八章說過的許多禁令再說一次，這一次逐條寫明違犯的人要承受的後果，多半是治死，或從民中剪除。這是給當時以色列的條例。在這些條例的前後，各有幾句話不是在講後果，而是在講神要他們成為什麼樣的民。',
        outline:[
          {nodes:'1-6節', text:'把兒女獻給摩洛的、偏向交鬼的和行巫術的，神說要向那人變臉，把他從民中剪除；本地人若佯為不見，連這人和他的家也一樣。'},
          {nodes:'7-8節', text:'「所以你們要自潔成聖」，下一節緊接著說：「我是叫你們成聖的耶和華」。 ✦'},
          {nodes:'9-21節', text:'咒罵父母，以及家族之間與其他性關係的罪，經文逐條寫明後果，多半是治死。'},
          {nodes:'22-26節', text:'要謹守遵行神的律例典章，不可隨從被逐出的國民的風俗；神說要把那流奶與蜜之地賜給他們為業，叫他們與萬民有分別，作他的民。 ✦'},
          {nodes:'27節', text:'最後一節回到交鬼的和行巫術的人，寫明要治死。'}
        ],
        focus:'今天聚焦在第7-8節與第22-26節：「你們要自潔成聖」的下一句，就是「我是叫你們成聖的耶和華」。',
        hard:[
          '這一章的禁令大多和第十八章重疊，差別在這一章寫明了違犯的後果；不用逐條對照，看出十八章說的是不可、二十章說的是違犯了會怎樣，就夠了。',
          '「從民中剪除」「罪要歸到他們身上」這類句子一再重複，是當時以色列群體裡的條例用語；讀的時候看清楚這是給那時候的以色列的條例，不必在這裡替它找今天怎麼用。',
          '摩洛是當時外邦人拜的神，經文提到有人把兒女獻給它；知道是外邦的神，就可以往下讀。'
        ]
      },
      verse:'「你們要謹守遵行我的律例；我是叫你們成聖的耶和華。」',
      verseRef:'—— 利未記 20:8',
      scene:'這一章大半是條例，一條一條寫著違犯的後果。但在頭尾，有幾句話不一樣。神對正在往應許之地去的以色列人說「你們要自潔成聖」，下一句就說「我是叫你們成聖的耶和華」；說他們要承受那地，也說那地是他要賜給他們為業的。',
      // 2026-10-23 James 決定：本章情境題那一格改用經文互動題（規格 docs/spec-scripture-interaction-2026-10-11.md），不寫 q／choices／responses。
      interact:{
        kind:'match',
        prompt:'這一章有幾處，經文把「你們要」和神自己要做的事放在一起。左邊是對百姓說的，右邊是神說的，照經文把放在一起的兩句連起來。',
        pairs:[
          {l:'「你們要自潔成聖」', r:'「我是叫你們成聖的耶和華」', ref:'20:7-8'},
          {l:'「你們要承受他們的地」', r:'「我要賜給你們為業」', ref:'20:24'},
          {l:'「你們要歸我為聖」', r:'「使你們作我的民」', ref:'20:26'}
        ],
        hint:'找同一個詞：說「成聖」的配「成聖」，說「地」的配「為業」。',
        doneText:'連完對一下，三組有一個共同的樣子：每一句「你們要」旁邊，都站著一句神自己要做的事。第七節說「你們要自潔成聖」，第八節沒有換話題，接著就是「我是叫你們成聖的耶和華」；第二十四節說「你們要承受他們的地」，同一節裡也說那是「我要賜給你們為業」的。經文沒有拿掉「你們要」，也沒有讓它單獨站著——兩邊都在。今天不用決定自己是哪一邊比較多，只把第八節後半句抄在今天的待辦旁邊：「我是叫你們成聖的耶和華」。',
        skipText:'沒關係，今天先不連。第八節那一句「我是叫你們成聖的耶和華」，哪天想起來再回來看就好。'
      },
      reflectionTitle:'兩邊都在',
      reflection:'利未記二十章大半是條例，逐條寫明違犯的後果，這是給當時以色列的話。但在條例的前後，經文放了幾句話：第七節「所以你們要自潔成聖」，第八節「我是叫你們成聖的耶和華」；第二十六節「你們要歸我為聖」，同一節裡又說，是神「叫你們與萬民有分別，使你們作我的民」。「你們要」和「我是叫你們」，經文是並排寫的。\n\n讀這一章的時候，你比較容易聽見哪一邊——「你們要」，還是「我是叫你們成聖的」？如果今天只能從這幾節裡留下一句帶走，你會留哪一句？寫下那一句，也可以寫一句為什麼是它。',
      baseItem:{emoji:'🫂', name:'作我的民', desc:'「你們要歸我為聖，因為我－耶和華是聖的，並叫你們與萬民有分別，使你們作我的民。」', slot:'body'},
      bonusItem:{emoji:'🏞️', name:'流奶與蜜之地', desc:'「但我對你們說過，你們要承受他們的地，就是我要賜給你們為業、流奶與蜜之地。」', slot:'bg'}
  },
  { // LEV21 一般章｜雷區｜路徑 B｜合併日之一（12/09，與 LEV22 同日）
      chapter:'LEV21', sceneEmoji:'🍽️', readTime:3,
      guide:{
        intro:'這一章是給祭司的條例：祭司在喪事、儀容、婚姻上各有規定，大祭司的規定更嚴。中段耶和華吩咐亞倫，後裔中凡有殘疾的，不可近前到壇前獻神的食物，但經文接著寫，神的食物他都可以吃。第 15 節和第 23 節都收在同一句：「我是叫他成聖的耶和華」。',
        outline:[
          {nodes:'1-9節', text:'耶和華吩咐摩西告訴亞倫的子孫：祭司除了骨肉之親，不可為死人沾染自己；不可使頭光禿、剃除鬍鬚的周圍、用刀劃身；娶妻也有限制，因為祭司是歸神為聖的。第 9 節記下，祭司的女兒若行淫辱沒自己，要用火焚燒。'},
          {nodes:'10-15節', text:'大祭司的規定更嚴：不可蓬頭散髮、不可撕裂衣服，連父母去世也不可挨近死屍，不可出聖所，只可娶本民中的處女為妻，因為神膏油的冠冕在他頭上。'},
          {nodes:'16-23節', text:'耶和華吩咐亞倫：後裔中凡有殘疾的，不可近前來獻神的食物，經文列出一串情形。接著第 22 節說，神的食物，無論是聖的、至聖的，他都可以吃；第 23 節寫明他不可進到幔子前、就近壇前，理由是「因為他有殘疾，免得褻瀆我的聖所」，結尾是「我是叫他成聖的耶和華」。 ✦'},
          {nodes:'24節', text:'摩西把這些話曉諭亞倫和亞倫的子孫，並以色列眾人。'}
        ],
        focus:'今天聚焦在 21-23 節——一連幾次「不可近前來」中間，經文留了一句「他都可以吃」，結尾是「我是叫他成聖的耶和華」。',
        hard:[
          '1-4 節和 11 節的「沾染」，是碰到死人而成為禮儀上的不潔淨，不是做了壞事；祭司要在聖所供職，所以除了至親，要避開。',
          '18-20 節列出的一串情形，不用逐項弄懂，那是當時的分類；讀的時候抓住前後兩句就好：21 節「不可近前來」、22 節「他都可以吃」。',
          '23 節經文自己寫了理由：「因為他有殘疾，免得褻瀆我的聖所」，說的是不可進到幔子前、就近壇前，是聖所供職的禮儀條例；同一節結尾是「我是叫他成聖的耶和華」，兩半連著讀。'
        ]
      },
      verse:'「神的食物，無論是聖的，至聖的，他都可以吃。」',
      verseRef:'—— 利未記 21:22',
      scene:'摩西把耶和華的話傳給亞倫：你的後裔中，凡有殘疾的，不可近前來獻神的食物。經文一連說了好幾次「不可近前來」。然後停下來，寫了一句：神的食物，無論是聖的，至聖的，他都可以吃。',
      q:'這一段一連說了好幾次「不可近前來」，接著卻停下來寫了一句：「神的食物，無論是聖的，至聖的，他都可以吃。」下一節結尾又說：「我是叫他成聖的耶和華。」讀到這裡，你心裡最先停在哪裡？',
      choices:[
        {k:'A', text:'這章對我來說就是當時祭司的條例，我讀過去，沒有特別停下來'},
        {k:'B', text:'老實說這一段我讀得很不舒服，今天不想多想'},
        {k:'C', text:'讀到「他都可以吃」，心裡鬆了一點，至少他還在桌邊'},
        {k:'D', text:'我卡在第 23 節「因為他有殘疾」，想弄清楚這句到底在說什麼'}
      ],
      responses:{
        A:'照實讀過去，也是一種讀法。這一章本來就是寫給祭司的，第一節就說「你告訴亞倫子孫作祭司的說」。如果今天想多看一眼，可以看第 22 節：在幾句「不可近前來」中間，經文停下來寫了「他都可以吃」，還把「聖的，至聖的」分開寫出來。今天可以對自己說一句：「這章我讀完了，我記得第 22 節。」',
        B:'不舒服，就先讓它不舒服，不用今天把它想通。這一段讀起來確實重：17 到 21 節一連幾次「都不可近前來」，經文沒有把它寫輕。你也不需要替這段經文說好話，或找一個說法讓自己放心。今天什麼都不用做，把這章合上就好；哪天想再翻開，第 22 節那一句還在那裡。',
        C:'那一句會讓人鬆一口氣，是因為它出現的位置。前一節才說「他有殘疾，不可近前來獻神的食物」，下一節就是「神的食物，無論是聖的，至聖的，他都可以吃」——他吃的是祭司吃的食物，連「至聖的」也在內。第 23 節最後一句，也還是「我是叫他成聖的耶和華」。今天可以把第 22 節抄在紙上或手機備忘錄裡，放在你會再看到的地方。',
        D:'想弄清楚，是認真讀的人會有的反應。這一句的理由，經文自己寫了：「因為他有殘疾，免得褻瀆我的聖所」。它說的是聖所——不可進到幔子前、不可就近壇前，是誰在聖所裡供職的禮儀條例。同一節沒有停在這裡，緊接著是「我是叫他成聖的耶和華」；前一節是他可以吃至聖的食物。經文沒有把這句話連到他的為人。今天可以把你還想問的那個問題寫下來，只寫一個，先放著。'
      },
      reflectionTitle:'桌邊的一句',
      reflection:'利未記二十一章是給祭司的條例。祭司除了骨肉之親，不可為死人沾染自己；儀容、婚姻都有規定，大祭司更是連父母去世也不可挨近。中段，耶和華吩咐亞倫：後裔中凡有殘疾的，不可近前來獻神的食物，不可進到幔子前、就近壇前，經文寫明是「因為他有殘疾，免得褻瀆我的聖所」。可是在這些「不可」中間有一句：「神的食物，無論是聖的，至聖的，他都可以吃。」第 23 節的結尾是「我是叫他成聖的耶和華」。\n\n讀完這一章，你看見神在這段條例裡做了什麼、留了什麼？寫下讓你停下來的那一句經文，再寫一句你為什麼停在那裡。',
      baseItem:{emoji:'🫴', name:'以他為聖', desc:'「所以你要使他成聖，因為他奉獻你神的食物；你要以他為聖，因為我－使你們成聖的耶和華－是聖的。」', slot:'hand'},
      bonusItem:{emoji:'🏵️', name:'膏油的冠冕', desc:'「不可出聖所，也不可褻瀆神的聖所，因為神膏油的冠冕在他頭上。我是耶和華。」', slot:'hat'}
    },
  {
      // LEV22 一般章（12/09 合併日之二，路徑 C、一句式默想、bg／body）
      chapter:'LEV22', sceneEmoji:'🔆', readTime:4,
      guide:{
        intro:'這一章接著講祭司，重點換成「聖物」：以色列人分別出來歸給耶和華的東西，祭司家裡誰可以吃、什麼時候不可以吃；後半段轉向眾人，說明獻給耶和華的牛羊要怎樣才蒙悅納。整章每講完一段，就停下來說一句「我是耶和華」，其中三次說的是「我是叫他們成聖的耶和華」或「我是叫你們成聖的耶和華」。這是給當時以色列祭司和百姓的條例。',
        outline:[
          {nodes:'1-9節', text:'祭司若在禮儀上不潔淨（經文列了幾種情形），就不可親近、不可吃聖物，要用水洗身、等到日落才潔淨。這一段收在「我是叫他們成聖的耶和華」。'},
          {nodes:'10-16節', text:'祭司家裡誰可以吃聖物：外人、寄居的、雇工人不可吃；生在祭司家的可以吃；出嫁的女兒若成了寡婦或被休、沒有孩子又回到父家，也可以吃。誤吃了的，要照原數再加五分之一歸還。'},
          {nodes:'17-25節', text:'對眾人說：獻給耶和華的牛羊，要純全沒有殘疾的才蒙悅納，經文列出幾種不可獻的情形。'},
          {nodes:'26-30節', text:'才生的牛羊七天跟著母親，第八天以後才可以獻；不可同日宰母和子；感謝祭要當天吃完。'},
          {nodes:'31-33節', text:'整章的收尾：要謹守遵行神的誡命，不可褻瀆他的聖名；「我是叫你們成聖的耶和華，把你們從埃及地領出來，作你們的神。」 ✦'}
        ],
        focus:'今天聚焦在 31-33 節——經文說「你們要謹守遵行」，緊接著說「我是叫你們成聖的耶和華」，兩句並排放在一起。',
        hard:[
          '4-8 節列的不潔淨情形不用記，只要知道這是禮儀上的身分，不是在評價一個人好不好；經文也寫了：日落、洗過，就可以再吃。',
          '17-25 節講的是要獻上的牛羊，不是人；列出來的各種情形讀過去就好，抓住一再出現的「蒙悅納」這個詞。',
          '「我是耶和華」在這章出現很多次，看起來像重複，其實是段落的記號：讀到它，就是一段講完了。'
        ]
      },
      verse:'「你們不可褻瀆我的聖名；我在以色列人中，卻要被尊為聖。我是叫你們成聖的耶和華，把你們從埃及地領出來，作你們的神。我是耶和華。」',
      verseRef:'—— 利未記 22:32-33',
      scene:'會幕立好了，亞倫和他的兒子也承接了聖職。耶和華對摩西說話，要他轉告祭司怎樣對待以色列人獻上的聖物，又告訴眾人獻什麼才蒙悅納。條例一段一段講下來，每一段的最後，都有一句「我是耶和華」。',
      q:'這一章很多「不可」，也有很重的字，像「剪除」「擔罪而死」；可是經文三次說神是「叫他們成聖」「叫你們成聖」的耶和華（9、16、32節），把「成聖」寫成神做的動作。當你在一件很要緊、很怕做錯的事上（家裡、工作、任何你看重的事），你心裡最常響起的是哪一種聲音？',
      choices:[
        {k:'A', text:'多半是「你一定又會搞砸」，讀到「我是叫你們成聖的」反而有點鼻酸'},
        {k:'B', text:'我想先弄清楚：既然是神叫他們成聖，為什麼還要列這麼多「不可」？這兩件事怎麼放在一起'},
        {k:'C', text:'老實說我做不到不怕，這章越讀規矩越多，我只想先離它遠一點'},
        {k:'D', text:'我平常不太怕做錯，這章對我來說就是讀過一遍，沒有特別卡住'}
      ],
      responses:{
        A:'那個聲音很熟，也很累，不用假裝它不在。這一章的字確實不輕，「剪除」「擔罪而死」都寫在裡面，不必替它們變輕。可是同一章裡，經文三次停下來說「我是叫他們成聖的耶和華」「我是叫你們成聖的耶和華」——說話的是神，動詞放在他那一邊，沒有寫成獻的人自己做到。鼻酸，可能就是聽見了另一個聲音。今天可以對自己說一句：「小心是我會做的；這一章說，叫人成聖的是他。」',
        B:'這個問題經文自己就擺出來了：第31節說「你們要謹守遵行我的誡命」，第32節說「我是叫你們成聖的耶和華」，兩句緊挨著。經文沒有解釋這兩件事怎麼分工，也沒有說哪一句比較重要，它只是把兩句並排放著；歷來對這件事有不同的說法，這一章沒有替我們下結論。今天可以帶著這個問題讀下去：把 31 和 32 節抄在同一行，看看自己讀起來是什麼感覺。',
        C:'想離遠一點，是讀到一整章規矩很自然的反應，不用逼自己貼近。這一章本來就是給當時祭司和百姓的條例，細節很多，讀不進去不代表你有問題。如果還願意留一點點，只讀最後三節就好，那裡沒有新的規矩，只有神說他是誰、他把人從哪裡領出來。今天讀完那三節，就可以把書闔上。',
        D:'不太怕做錯，這對你不難，就是不難，不需要硬找一個卡住的地方。這一章倒是有一個小地方可以留意：條例每講完一段，經文都停下來說「我是耶和華」，像是一段一段畫線。今天什麼都不用做，只在心裡記一句：這一章最常出現的，不是一條規矩，是一個名字。'
      },
      reflectionTitle:'叫你們成聖',
      reflection:'利未記二十二章講的是「聖物」：以色列人分別為聖、歸給耶和華的東西。前半段說祭司在禮儀上不潔淨時不可吃聖物，又說明祭司家裡誰可以吃；後半段轉向眾人，說獻給耶和華的牛羊要怎樣才蒙悅納。整章一段一段講下來，每段都收在「我是耶和華」，其中三次是「我是叫他們成聖的耶和華」或「我是叫你們成聖的耶和華」。章末把這句話接上出埃及：「把你們從埃及地領出來，作你們的神。」\n\n今天的默想只寫一句：讀到「我是叫你們成聖的耶和華」，你想回他一句什麼？一句話就好，可以是禱告，也可以只是一個詞。',
      baseItem:{emoji:'💠', name:'不可褻瀆的聖名', desc:'「你吩咐亞倫和他子孫說：要遠離以色列人所分別為聖、歸給我的聖物，免得褻瀆我的聖名。我是耶和華。」', slot:'bg'},
      bonusItem:{emoji:'🧭', name:'謹守遵行的誡命', desc:'「你們要謹守遵行我的誡命。我是耶和華。」', slot:'body'}
    },
  {
      // LEV23 一般章｜路徑 B（神把時間分出來）｜hat／hand
      chapter:'LEV23', sceneEmoji:'📆', readTime:6,
      guide:{
        intro:'前面讀的是獻祭、祭司、潔淨。這一章換成「日子」：耶和華一個一個點名，一年裡哪幾天是他的節期。從每週的安息日開始，接著是逾越節、初熟莊稼、五旬、吹角、贖罪日、住棚節，全章最後一句是摩西把這些節期傳給以色列人。這是給當時以色列人的曆法與條例。',
        outline:[
          {nodes:'1-3節', text:'耶和華說：這些是我的節期，要宣告為聖會。先說每週一次的安息日：六日做工，第七日是聖安息日。'},
          {nodes:'4-8節', text:'正月十四日黃昏是逾越節，十五日起吃無酵餅七日，頭尾兩天都有聖會。 ✦'},
          {nodes:'9-22節', text:'進了應許之地、收割的時候，初熟的一捆要帶給祭司搖一搖；之後再算五十天，就是五旬節。第22節在節期中間留了一句：收割時不可割盡田角，要留給窮人和寄居的。'},
          {nodes:'23-32節', text:'七月初一吹角作紀念；七月初十是贖罪日，這一天要刻苦己心、不做工。'},
          {nodes:'33-44節', text:'七月十五日起是住棚節，要住在棚裡七日。經文說明了理由：好叫世世代代知道，我領以色列人出埃及地的時候，曾使他們住在棚裡。最後一節：摩西把耶和華的節期傳給以色列人。'}
        ],
        focus:'今天聚焦在日子本身——是誰把這些日子分出來，以及住棚節的理由是回頭記住「領出來」那件事（43節）。',
        hard:[
          '每個節期都有一串祭物和日期，數字多是正常的，不用記。先抓每段開頭的「正月、七月」和一句話的重點：逾越節記著出埃及，贖罪日要刻苦己心，住棚節要住棚。',
          '節期之間夾著田角留給窮人的第22節，看起來突然。經文沒有解釋為什麼放在這裡，讀過去、記得有這一句就夠了。',
          '中間有些小標題（如「逾越節和除酵節」「贖罪日」）是版本編的，不是經文本身，讀的時候可以略過標題。'
        ]
      },
      verse:'「好叫你們世世代代知道，我領以色列人出埃及地的時候曾使他們住在棚裡。我是耶和華－你們的神。」',
      verseRef:'—— 利未記 23:43',
      scene:'你站在以色列人的營中，聽摩西傳下一份日子表。正月十四日黃昏，是逾越節；七月初十是贖罪日；七月十五日起要住在棚裡七日。這份日子表的開頭和結尾都寫著：這些是「耶和華的節期」。',
      q:'整章不是在講要做什麼事，而是在講日子：耶和華把一年裡的幾天點名出來，說這些是他的節期，其中有一個，正是領他們出埃及那一夜。讀到「神把時間分出一些來」，你心裡比較像哪一種？',
      choices:[
        {k:'A', text:'老實說，我的日子都被工作和家裡切得很碎，再要我留一塊給神，我真的留不出來'},
        {k:'B', text:'我已經有固定留給神的時間，聚會、靈修或安靜的幾分鐘，這章讀起來沒有特別卡'},
        {k:'C', text:'我會先弄清楚這些節期在當時各自是什麼意思、跟逾越節怎麼接，弄清楚了才讀得下去'},
        {k:'D', text:'讀到「領出埃及」那一句，心裡被碰到，想起一些很久以前被帶出來的日子'}
      ],
      responses:{
        A:'留不出來，是一句實話，不需要被說成缺點。這一章也沒有叫你再擠一塊出來：經文寫的是「耶和華的節期」，日子是他點名的，沒有寫以色列人自己去找空檔。你今天什麼都不用調整，只要在心裡記一句：我的日子很滿，我還在這裡。',
        B:'已經有固定的時間，就照原樣留著，不需要硬找出一個卡住的地方。經文沒有替已經在做的人另外加條件，它先說的是：這些日子，是耶和華點名的。你的那段時間，今天原樣放著就好。如果想動一個小步：今天對一個平常會一起聚會或讀經的人，說一句「有你在，這段時間我覺得踏實」。',
        C:'想先弄清楚，是認真讀的樣子。這一章裡能弄清楚的有一條線：逾越節在正月十四日黃昏，也是出埃及記十二章那一夜的名字；到了住棚節，經文自己給了理由，是「好叫你們世世代代知道」。有一件事經文沒有寫：它沒有告訴你這些節期今天該怎麼對照。讀完可以問自己一個問題：這一章裡，是誰先開口把日子分出來的？',
        D:'被碰到，就讓它被碰到。第43節的重心是「我領以色列人出埃及地」，是神做的動作，後面接著「我是耶和華－你們的神」。經文沒有叫人一定要回想起什麼，只說要世世代代知道。你想起的那些日子，不需要被整理成一個結論。如果想說一句話，可以對神說：「那時候你帶我出來，我記得。」'
      },
      reflectionTitle:'被點名的日子',
      reflection:'利未記二十三章是一份曆法：從每週的安息日，到正月的逾越節、收割時的初熟莊稼、五旬節，再到七月的吹角、贖罪日、住棚節。每一段都先說「這是耶和華的節期」，然後是日期、祭物、不做工。中間夾著第22節，收割時田角要留給窮人和寄居的。最後的住棚節，經文給了理由：要住在棚裡七日，好叫世世代代知道，耶和華領以色列人出埃及地的時候，曾使他們住在棚裡。\n\n讀完這一章，你記下的是哪一個日子，或哪一句話？有沒有哪一天，你想起來會知道「那一天是被帶出來的」？寫下一個日子、一個畫面，或一句話就夠了。',
      baseItem:{emoji:'🌴', name:'歡樂七日的枝條', desc:'「第一日要拿美好樹上的果子和棕樹上的枝子，與茂密樹的枝條並河旁的柳枝，在耶和華－你們的神面前歡樂七日。」', slot:'hand'},
      bonusItem:{emoji:'🌇', name:'黃昏的逾越節', desc:'「正月十四日，黃昏的時候，是耶和華的逾越節。」', slot:'hat'}
  },
  {
      // LEV24 一般章・雷區（24:10-23 褻瀆者被治死；24:20 以眼還眼）・路徑 C
      chapter:'LEV24', sceneEmoji:'📏', readTime:4,
      guide:{
        intro:'這一章前後很不一樣。前半段是帳幕裡的日常：要把清橄欖油拿來，讓燈從晚上到早晨常常點著；要用細麵烤十二個餅，每安息日擺在耶和華面前。後半段是利未記少有的敘事：一個人在營裡和人爭鬥時褻瀆了聖名，被送到摩西那裡，神藉這件事頒下一段判例，最後那人被帶到營外，用石頭打死。',
        outline:[
          {nodes:'1-4節', text:'要以色列人把為點燈搗成的清橄欖油拿來，使燈常常點著；亞倫要在會幕中法櫃的幔子外，從晚上到早晨在耶和華面前經理這燈，這是世世代代永遠的定例。'},
          {nodes:'5-9節', text:'用細麵烤成十二個餅，擺列兩行，每行六個，放在耶和華面前精金的桌子上，每行餅上放淨乳香作為紀念。每安息日要常擺在耶和華面前，這餅給亞倫和他子孫在聖處吃。'},
          {nodes:'10-12節', text:'一個以色列婦人的兒子（他父親是埃及人，母親名叫示羅密，是但支派底伯利的女兒）在營裡和一個以色列人爭鬥，褻瀆了聖名，並且咒詛。有人把他送到摩西那裡，他們把他收在監裡，要得耶和華所指示的話。'},
          {nodes:'13-22節', text:'耶和華的指示：把那咒詛聖名的人帶到營外，聽見的人都放手在他頭上，全會眾用石頭打死他。接著是一串判例：咒詛神的必擔當他的罪；打死人的必被治死；打死牲畜的必賠上牲畜；使鄰舍身體有殘疾的，他怎樣行，也要照樣向他行，「以傷還傷，以眼還眼，以牙還牙」。最後一句是：不管是寄居的是本地人，同歸一例。 ✦'},
          {nodes:'23節', text:'摩西曉諭以色列人，他們就把那人帶到營外，用石頭打死，照耶和華所吩咐摩西的行了。'}
        ],
        focus:'今天聚焦在第22節——一段很重的判例，最後一句是「不管是寄居的是本地人，同歸一例」，同一條話用在所有人身上。',
        hard:[
          '10-23 節是利未記兩段敘事之一。經文沒有交代爭鬥為什麼起、他咒詛了什麼，也沒有說他父親是埃及人跟這件事有沒有關係。這些空白讀過去就好，不用替它補上答案。',
          '24:19-20「以傷還傷，以眼還眼，以牙還牙」在出埃及記 21 章讀過一次；在這裡，它夾在一串給全會眾的判例中間，前後都寫著「不管是寄居的是本地人」。讀的時候知道它是斷案時對所有人都一樣的尺度，不是寫給個人之間私下討回用的，就夠了。',
          '1-9 節的燈和餅，出埃及記 25、27 章已經讀過怎麼做；這裡講的是之後每天、每安息日要怎麼持續下去，抓住「常常」和「每安息日」這兩個詞就好。'
        ]
      },
      verse:'「不管是寄居的是本地人，同歸一例。我是耶和華－你們的神。」',
      verseRef:'—— 利未記 24:22',
      scene:'這一章前半段很安靜：清橄欖油、從晚上點到早晨的燈、每安息日擺上的十二個餅。後半段突然記下一件事：營裡有人爭鬥，一個人褻瀆了聖名，被送到摩西那裡。摩西沒有當場下判斷，先把他收在監裡，等耶和華的指示。指示下來，是一整段判例，最後一句是：不管是寄居的是本地人，同歸一例。',
      q:'這一章的判例結尾，神說「不管是寄居的是本地人，同歸一例」——外來的人和本地的人，用的是同一條。在你現在待的地方（家裡、教會、工作的地方），你覺得大家是被同一把尺量的嗎？',
      choices:[
        {k:'A', text:'我覺得完全一樣不一定公平，有些規矩本來就該看情形調整'},
        {k:'B', text:'我被當成「不是我們這邊的」過，被另一把尺量，現在想起來還是悶'},
        {k:'C', text:'我待的地方大致還算公平，這題對我不難'},
        {k:'D', text:'老實說我說不清楚，我不知道自己是被量的那個，還是量人的那個'}
      ],
      responses:{
        A:'這是認真想過的人才會說的話。這一章的判例其實也不是一句話寫完的：打死人的、打死牲畜的、使人身體有殘疾的，一種情形一種算法，牲畜要賠牲畜，傷要照傷來算。經文說的「同歸一例」，不是每個人得到一模一樣的結果，而是不管寄居的還是本地人，碰到同一種情形，就用同一條。你在意的「看情形調整」，和經文說的不看人是誰，也許是兩件事。下次遇到一條你覺得不太公平的規矩，可以先問一句：它是因為情形不同而不同，還是因為人不同而不同？',
        B:'那種悶，通常不只是因為一件事，而是因為發現自己一直被放在外面。這一章第22節把寄居的人和本地人寫在同一句話裡，經文沒有說外來的人要被量得比較緊，也沒有說本地人可以比較鬆。你被另一把尺量過，這件事本身就是不對的，不需要替它找理由，也不需要今天就放下。如果你身邊有一個同樣是從外面進來的人，今天可以跟他說一句：「剛來的時候，我也覺得自己不太算數。」',
        C:'大致公平，是一份值得記下來的平常。這一章前半段也很平常：清橄欖油、從晚上點到早晨的燈、每安息日換上的十二個餅，一件一件照著做，沒有出什麼事。經文把這些安靜的定例，和後面那件很重的事放在同一章裡，沒有說哪一段比較重要。你不用為了答這題，硬去找一個不公平的經驗。今天可以對自己說一句：「我現在待的地方，是有人在顧著那把尺的。」',
        D:'說不清楚，是很老實的位置。這一章有一個地方很少被注意：那個人被送到摩西那裡，摩西沒有當場說該怎麼辦，是先把人收在監裡，「要得耶和華所指示的話」（12節）。連摩西都先停下來等，你現在不用急著知道自己站在哪一邊。今天什麼都不用做，只在心裡記一句：這件事我還沒想清楚，先放著。'
      },
      reflectionTitle:'同一把尺',
      reflection:'利未記二十四章分成兩半。前半是帳幕裡的兩件事：清橄欖油點的燈，從晚上到早晨常常點著；細麵烤的十二個餅，每安息日擺在精金的桌子上。後半是全卷少數的敘事：一個以色列婦人的兒子，父親是埃及人，在營裡和人爭鬥時褻瀆了聖名，被收在監裡，等候耶和華的指示；接著是一段判例，最後那人被帶到營外，用石頭打死。經文沒有交代爭鬥的起因，也沒有記下他說了什麼；它記下的是摩西先等，以及判例最後那一句「不管是寄居的是本地人，同歸一例」。\n\n讀到「同歸一例」這四個字，你想到的是哪一個地方？是你曾經被另一把尺量過的地方，還是你覺得大家都被好好對待的地方？不用替它下結論，寫下那個地方，和你想到它時心裡的一個詞就夠了。',
      baseItem:{emoji:'🪔', name:'從晚上到早晨', desc:'「在會幕中法櫃的幔子外，亞倫從晚上到早晨必在耶和華面前經理這燈。這要作你們世世代代永遠的定例。」', slot:'bg'},
      bonusItem:{emoji:'📆', name:'每安息日的約', desc:'「每安息日要常擺在耶和華面前；這為以色列人作永遠的約。」', slot:'hat'}
  },
  {
      // 一般章・視角（禧年得回地業的人）・路徑 A
      chapter:'LEV25', sceneEmoji:'🎺', readTime:6,
      guide:{
        intro:'這一章在講「時間」和「地」。以色列人每七年有一個安息年，地也要休息；七個安息年之後，也就是第五十年，是禧年：角聲響遍全地，宣告自由，賣掉的地業要歸回，為了還債賣身的人也要回到本家。後半章是一條一條的條例：地怎麼贖、房屋怎麼算、同族人窮了怎麼幫、為奴的人怎麼出去。這些都是給當時以色列的條例。',
        outline:[
          {nodes:'1-7節', text:'神在西奈山吩咐：第七年地要守安息，不耕種、不修理葡萄園；地自己長出來的，給所有住在這裡的人和牲畜當食物。'},
          {nodes:'8-12節', text:'數七個安息年，共四十九年；第五十年七月初十日（贖罪日）大發角聲，在遍地宣告自由，各人歸自己的產業，各歸本家。這年也不耕種。 ✦'},
          {nodes:'13-22節', text:'買賣地業要按禧年以後的年數算價錢，彼此不可虧負；第七年吃什麼？神說第六年要賜福，地生三年的出產。'},
          {nodes:'23-34節', text:'「地不可永賣，因為地是我的」，人在神面前是客旅、是寄居的；地賣了，親屬可以贖回，到禧年也要歸還。城內的房屋和利未人的房屋另有算法。'},
          {nodes:'35-55節', text:'同族人窮了，要幫補他、不可向他取利；同族人賣身為僕，到禧年要帶著兒女出去。理由反覆出現：他們是神從埃及地領出來的。最後也提到住在以色列人中間的外人。'}
        ],
        focus:'今天聚焦在第10節——第五十年，角聲響起，賣掉的地業要歸回，各人回到自己的本家。',
        hard:[
          '8 節的七七年和 13-17 節按年數算價的算法，不用自己算；只要看出越接近禧年，地的價值越少，因為賣的其實是到禧年為止的收成。',
          '29-34 節城內房屋、村莊房屋、利未人房屋的差別，不用記；讀到 35 節換成「窮人」的主題再放慢。',
          '39-55 節講同族人賣身、被贖回的條例，親屬關係和年數很繁複，讀的時候留意 42、55 節重複的那個理由就好。'
        ]
      },
      verse:'「第五十年，你們要當作聖年，在遍地給一切的居民宣告自由。這年必為你們的禧年，各人要歸自己的產業，各歸本家。」',
      verseRef:'—— 利未記 25:10',
      scene:'很多年前，我們家窮了，把祖上留下的幾分地賣掉了。這些年，我天天從那塊地旁邊經過，不是我們的了。今天是第五十年，角聲在全地響起來，有人說，地業要歸回，各人回本家。',
      q:'經文只寫了這一天要發生的事：角聲響起，宣告自由，各人歸自己的產業。沒有寫得回地業的人那天心裡怎麼想。你有沒有過這樣的經驗：有一樣曾經離開你的東西，過了很久，又回到你手上？',
      choices:[
        {k:'A', text:'沒有特別的，我沒失去過什麼要等著回來的東西，這一章我沒什麼感覺'},
        {k:'B', text:'我會先想這個怎麼算，隔了這麼多年，每個人拿回來的東西到底公不公平'},
        {k:'C', text:'老實說我做不到想像，我一直覺得失去了就是失去了，不太敢期待它回來'},
        {k:'D', text:'有，回來那天不只是高興，還有一點酸，因為中間那些年已經過去了'}
      ],
      responses:{
        A:'沒有特別感覺，就是沒有，這不需要被補成一個心得。這一章也沒有說每個人都賣過地，經文講的是這個制度本身：七個七年之後，有一年所有的地業都歸回。你今天不用從裡面找出自己的位置。如果要記一句，就記這一句：這一章裡有一天，是叫做「歸回」的。',
        B:'想先算清楚，是很自然的。這一章剛好把算法寫得很細：要按禧年以後的年數買賣，年歲多就多算，年歲少就少算，經文自己也說，這是為了「彼此不可虧負」。它沒有寫每個人最後拿回的一樣多，只寫了不可虧負。今天讀完，可以問自己一個問題：「我最想弄清楚的，是哪一個數字？」',
        C:'不敢期待，也是一句實話。這一章沒有要誰先把期待練起來，經文只說到了那一年，各人要歸自己的產業，用的是「要歸」，沒有寫要先做到什麼才算數。你不用現在逼自己相信一定會回來。今天可以對自己說一句：「我現在不敢期待，這是真的。」',
        D:'高興裡有一點酸，兩樣都是真的。這一章只記了「歸」這一個字，沒有寫那一天人心裡是什麼味道，也沒有說該不該酸。中間過去的那些年，不需要被這一章補回來，也不需要被說成沒什麼。如果身邊有個放心的人，可以對他說一句：「它回來了，可是那幾年回不去了。」'
      },
      reflectionTitle:'歸回本家',
      reflection:'利未記二十五章講兩件和時間有關的事：第七年，地要守安息；七個七年之後，第五十年是禧年。禧年那天，要在遍地發出角聲，宣告自由，賣掉的地業歸回原來的家，為了還債賣身的人也帶著兒女回本家。接下來是一條一條的規矩：地不可永賣，因為地是神的，人在神面前是客旅、是寄居的；同族人窮了要幫補，不可向他取利。這些是給當時以色列的條例，整章反覆講的理由，是神把他們從埃及地領出來。\n\n讀完這一章，如果只寫下一個畫面，你會寫哪一個？是角聲響起的那一天，是人走回自己的地業，還是「你們在我面前是客旅」那一句？寫一個畫面，或一個詞就夠了。',
      baseItem:{emoji:'🧥', name:'在我面前的客旅', desc:'「地不可永賣，因為地是我的；你們在我面前是客旅，是寄居的。」', slot:'body'},
      bonusItem:{emoji:'📯', name:'遍地的角聲', desc:'「當年七月初十日，你要大發角聲；這日就是贖罪日，要在遍地發出角聲。」', slot:'hand'}
    },
  {
      // LEV26 一般章・雷區（路徑 B、一句式默想、hat／bg）
      chapter:'LEV26', sceneEmoji:'🚶', readTime:6,
      guide:{
        intro:'這一章是聖潔法典的收尾：神對以色列人說，若遵行他的律例，會有時雨、收成和平安；若不聽從，就有一層一層加重的災禍，一直到城邑荒涼、被散到列邦。最重的話說完之後，章末有一個轉折：「雖是這樣」，神說他仍不厭棄他們，仍要記念與他們先祖所立的約。這是神在西奈山向當時整個以色列民族說的約的話。',
        outline:[
          {nodes:'1-2節', text:'不可做虛無的神像、不可向偶像跪拜；要守安息日、敬聖所。兩節都以「我是耶和華」收尾。'},
          {nodes:'3-13節', text:'若遵行律例：時雨、土產、吃得飽足、在地上安然居住、仇敵倒在刀下。中間是全卷的主軸：「我要在你們中間立我的帳幕……我要在你們中間行走」，最後提到神把他們從埃及領出來、折斷他們所負的軛。 ✦'},
          {nodes:'14-39節', text:'若不聽從：驚惶與疾病、白白撒種、敗在仇敵面前；接著四次說「若還不聽從」，每一次都加重——天如鐵、地如銅，野獸、刀劍、瘟疫、饑荒，饑荒重到吃兒女的肉，城邑和聖所荒涼，人被散到列邦，剩下的人聽見葉子的響聲也要逃跑。'},
          {nodes:'40-46節', text:'他們若承認自己和祖宗的罪，神要記念與雅各、以撒、亞伯拉罕所立的約，也記念這地。44-45 節說：「雖是這樣」，他們在仇敵之地，神仍不厭棄他們、不背棄所立的約。最後一節說明，這些律例是在西奈山藉著摩西立的。 ✦'}
        ],
        focus:'今天聚焦在 11-12 節與 44-45 節——開頭神說要住在他們中間、在他們中間行走；最重的話說完以後，神說的是「我卻不厭棄他們」。',
        hard:[
          '14-39 節很長，「七倍」「行事與你們反對」反覆出現，是一層比一層重的結構；不用逐條記災禍，看出它在一路加重、最後停在 44 節的「雖是這樣」就夠了。',
          '讀到咒詛段，很容易拿自己最近的病、工作或家裡的事去對照。這一章是神對當時整個以色列民族說的約的話，經文沒有說哪一個人的困難是哪一條的結果；前半段的祝福也不是在說日子順利的人就比較順服。讀的時候不需要對號入座。',
          '34-35、43 節說地要「享受安息」，是接回前一章的安息年：人被擄走、地荒著，地反而歇息了。讀到這裡知道是同一條線就好。'
        ]
      },
      verse:'「我要在你們中間立我的帳幕；我的心也不厭惡你們。我要在你們中間行走；我要作你們的神，你們要作我的子民。」',
      verseRef:'—— 利未記 26:11-12',
      scene:'以色列人還在西奈山下的曠野裡，會幕已經立在營的中間。摩西把耶和華的話傳給他們：有應許，也有很長、很重的警告，一段比一段嚴厲。到了最後，神說就算他們被散到仇敵之地，「我卻不厭棄他們，也不厭惡他們」。',
      q:'這一章最長的是咒詛那一段，經文寫得很重，沒有放輕。可是神在前面說「我要在你們中間行走」，在最重的話說完之後，又說「雖是這樣……我卻不厭棄他們」。讀完整章，你怎麼面對它？',
      choices:[
        {k:'A', text:'讀咒詛那段，我會忍不住拿自己最近的不順去對照，心裡有點慌'},
        {k:'B', text:'我被「我要在你們中間行走」這句留住了，這句我讀得進去，也很喜歡'},
        {k:'C', text:'老實說這章太重了，我讀不太下去，只想直接跳到最後幾節'},
        {k:'D', text:'我想弄懂：都說了這麼重的話，為什麼最後又說不厭棄？前後怎麼接得起來'}
      ],
      responses:{
        A:'會慌，是因為這段話本來就寫得很重，經文沒有把它放輕，這裡也不用替它找一個舒服的說法。不過有一件事可以看清楚：這一章是神對當時整個以色列民族說的約的話，經文沒有說哪一個人的病、哪一次失業、哪一段難過，是哪一條換來的；前半段的時雨和收成，也沒有說日子順的人就比較好。你最近的不順，這一章沒有替它下判斷，你也不需要替它下。今天可以對自己說一句：「這一章沒有說我的事是這一條的結果。」',
        B:'讀得進去、也喜歡，就好好留著這一句。經文把它放在祝福那一段的中間：神說要立他的帳幕在他們中間，要在他們中間行走；下一節又說，他折斷了他們所負的軛，「叫你們挺身而走」。神走在人中間，人也能抬起頭走路，兩個「走」放在一起。今天可以和身邊一個人一起走一小段路，下樓、買東西、送他到車站都可以，不用談什麼，就是走在一起。',
        C:'讀不下去，就不用硬讀，這一段的分量本來就重，不是你有問題。你想跳到最後幾節，剛好最後幾節也是這一章要停下來的地方：「雖是這樣，他們在仇敵之地，我卻不厭棄他們，也不厭惡他們」。今天只讀 44-45 節就可以，把「我卻不厭棄他們」這幾個字抄在手機裡，記下來就夠了。',
        D:'這個問題問得很實在。經文沒有解釋前後怎麼接，它沒有說神的心為什麼轉、也沒有說重話是不是收回了；它只在最重的一段之後放了「雖是這樣」四個字，接著說神不背棄所立的約，又說要記念「從埃及地領出來的」先祖。40-42 節寫了他們要承認自己的罪，44-45 節的理由則放在神自己記得的約上；兩樣經文都寫了，怎麼接，經文沒有再多講，我們也不必替它講完。今天可以跟神說一句：「你說了重話，又說不厭棄，我想認識這樣的你。」'
      },
      reflectionTitle:'不厭棄',
      reflection:'利未記二十六章是聖潔法典的結尾。神先說，若遵行他的律例，會有時雨、收成、平安，並說「我要在你們中間立我的帳幕」「我要在你們中間行走」；接著是很長的不聽從的後果，四次「若還不聽從」，一次比一次重，一直到地荒涼、人被散到列邦。最後的轉折在 44-45 節：「雖是這樣」，神說他仍不厭棄他們，也不背棄與他們所立的約，因為他是耶和華他們的神。最後一節說明，這些律例是在西奈山藉著摩西立的。\n\n今天的默想只寫一句：從 11-12 節或 44-45 節裡，選一句你想留下的話抄下來，後面接一句你想對神說的話。不用解釋為什麼選它，也不用替這一章寫結論。就這一句。',
      baseItem:{emoji:'🔓', name:'挺身而走', desc:'「我是耶和華－你們的神，曾將你們從埃及地領出來，使你們不作埃及人的奴僕；我也折斷你們所負的軛，叫你們挺身而走。」', slot:'hat'},
      bonusItem:{emoji:'🌏', name:'記念的約', desc:'「我卻要為他們的緣故記念我與他們先祖所立的約。他們的先祖是我在列邦人眼前、從埃及地領出來的，為要作他們的神。我是耶和華。」', slot:'bg'}
  },
  {
      // LEV27 回顧章（全卷收尾）｜reviewOf LEV21-LEV26｜hand／body
      chapter:'LEV27', sceneEmoji:'⛰️', readTime:4,
      type:'review', reviewOf:['LEV21','LEV22','LEV23','LEV24','LEV25','LEV26'],
      guide:{
        intro:'利未記從神在會幕中呼叫摩西開始，到這一章收尾。最後一章講的是「許願」：有人在神面前許了願，把人、牲畜、房屋或田地分別為聖歸給耶和華，之後要怎麼估價、若要贖回又要加多少。章末一節把整卷收起來——這些都是耶和華在西奈山吩咐摩西的命令。',
        outline:[
          {nodes:'1-8節', text:'人許了特別的願，被許的人要按估定的價值歸給耶和華；經文依年齡、男女列出各自的舍客勒數。若許願的人貧窮，付不起估定的價，就帶到祭司面前，按許願人的力量估定。'},
          {nodes:'9-13節', text:'許的若是可獻的牲畜，就歸為聖，不可好的換壞的、壞的換好的；不潔淨的牲畜由祭司估價，要贖回就加上五分之一。'},
          {nodes:'14-25節', text:'房屋與田地分別為聖：田地按撒種多少、離禧年還有幾年來估價；要贖回都加上五分之一。買來的地到了禧年，要歸回那承受為業的原主。估價一律按聖所的平。'},
          {nodes:'26-34節', text:'頭生的牲畜本來就是耶和華的，不可再許；永獻的不可賣也不可贖；地上的種子、樹上的果子，十分之一歸耶和華為聖。最後一節：這就是耶和華在西奈山為以色列人所吩咐摩西的命令。 ✦'}
        ],
        focus:'今天聚焦在第34節——整卷條例收在「在西奈山……所吩咐摩西的命令」；情境題回頭看這一週的 21-26 章。',
        hard:[
          '3-7 節依年齡、男女列出不同的舍客勒數，是當時把人許給神之後要付的贖價。經文沒有說明數字怎麼定的，照數字讀過去就好，不必替它找理由，也不必拿來衡量自己。',
          '加五分之一、離禧年還剩幾年、撒一賀梅珥大麥估五十舍客勒——這些算法不用記，抓住一件事：許了願的東西就歸給耶和華，要贖回，就照估定的價再加五分之一。',
          '28-29 節的「永獻」是完全歸給耶和華、不能再收回；29 節說從人中當滅的不可贖。經文在這裡沒有展開是哪些情形，讀到就照它寫的讀過去，不必自己補上解釋。'
        ]
      },
      verse:'「這就是耶和華在西奈山為以色列人所吩咐摩西的命令。」',
      verseRef:'—— 利未記 27:34',
      scene:'這一週你讀完了利未記最後幾章：21 章祭司的規矩裡，經文在禁令中間留了一句「神的食物，無論是聖的，至聖的，他都可以吃」；22 章神說他是「把你們從埃及地領出來」的耶和華；23 章一年的節期，從安息日、逾越節一路走到住棚節；24 章的燈要從晚上點到早晨；25 章第五十年要在遍地宣告自由，各人歸自己的產業；26 章神說「我要在你們中間行走」。今天第 27 章講許願與贖回，最後一節把整卷收起來：這些都是耶和華在西奈山吩咐摩西的命令。',
      q:'從祭司的規矩走到「我要在你們中間行走」，這一週六章，利未記也讀完了。回頭看一眼，哪一幕最貼近你現在的處境？',
      choices:[
        {k:'A', ref:'LEV24', text:'燈常常點著那一幕——我每天固定做的那一點點事，一直沒斷，這對我不難'},
        {k:'B', ref:'LEV25', text:'宣告自由那一幕——我想弄清楚，「地是我的」這句話放在我身上是什麼意思'},
        {k:'C', ref:'LEV26', text:'「我要在你們中間行走」那一幕——讀到這句，我心裡熱了一下，好像他沒有走遠'},
        {k:'D', text:'哪一幕都不太像我——老實說這幾章離我很遠，我讀完了，但沒讀出什麼感覺'}
      ],
      responses:{
        A:'24 章一開頭，神要百姓拿清橄欖油來，「使燈常常點著」；亞倫從晚上到早晨在耶和華面前經理這燈。經文沒有寫那盞燈有多亮，也沒有寫誰看見了，只寫它要一直點著，有人一直收拾。你固定在做的那一點點事一直沒斷，對你不難，這是真的，不用把它說小。今天對自己說一句就好：這件小事，我一直有在顧著。',
        B:'25 章說第五十年要「在遍地給一切的居民宣告自由」，各人歸自己的產業；同一章又說「地是我的；你們在我面前是客旅，是寄居的」。經文把這兩句放在同一章：地會回到原主手上，因為真正的主人一開始就不是人。今天這一章 24 節又寫了一次——到了禧年，那地要歸那承受為業的原主。想弄清楚這句話放在你身上是什麼意思，是很實在的問題。今天可以把25章第23節抄下來，在「地是我的」的「我」字底下畫一條線。',
        C:'26 章那段「我要在你們中間行走」，前面接的是「你們若遵行」；後半段是很重的話，經文沒有把它說輕。可是這一章不是停在那裡——走到最後，神說的是「我卻不厭棄他們，也不厭惡他們」。經文讓這句話在最重的段落之後還站著。你讀到心裡熱了一下，不用急著分析它。今天把「我要在你們中間行走」抄下來，在旁邊寫一句回給他：你走在這裡，我有感覺到。',
        D:'這一週六章，大半是祭司的規矩、節期的日子、地怎麼贖回，離今天的生活確實遠，讀不出感覺是誠實的話。利未記最後一節也沒有替讀的人加上感動，只平平地寫「這就是耶和華在西奈山為以色列人所吩咐摩西的命令」——它就是一卷命令，你把它從頭讀到了尾。不用現在就找出一幕來對上自己。今天什麼都不用做，只記一句：利未記，我讀完了。'
      },
      reflectionTitle:'最後一節',
      reflection:'利未記最後一章講許願：有人在神面前許了願，把人、牲畜、房屋或田地分別為聖歸給耶和華，祭司就要估定價值；若要贖回，就照估定的價再加五分之一。若許願的人貧窮，付不起估定的價，就帶到祭司面前，按他的力量估定。買來的田地到了禧年，要歸回承受為業的原主；地上的出產，十分之一歸耶和華為聖。最後一節只有一句：這就是耶和華在西奈山為以色列人所吩咐摩西的命令。從第一章神從會幕中呼叫摩西，到第二十六章「我要在你們中間立我的帳幕」，這二十七章的條例，都圍著同一件事：神要住在他的百姓中間。\n\n回頭看這一週，最貼近你的是哪一幕？在那一幕裡，你看見神在乎的是什麼？如果要你用一句話跟利未記道別，你會寫下什麼？',
      baseItem:{emoji:'🍎', name:'十分之一的果子', desc:'「地上所有的，無論是地上的種子是樹上的果子，十分之一是耶和華的，是歸給耶和華為聖的。」', slot:'hand'},
      bonusItem:{emoji:'🗝️', name:'承受為業的原主', desc:'「到了禧年，那地要歸賣主，就是那承受為業的原主。」', slot:'body'}
  },
  {
      chapter:'NUM1', sceneEmoji:'🔢', readTime:5,
      guide:{
        intro:'民數記接在利未記後面：以色列人出埃及地後第二年二月初一，還在西奈的曠野。神吩咐摩西、亞倫數點百姓——從二十歲以外、能出去打仗的男丁，每支派有一位族長幫忙。這份名單在回答：誰被數算、誰被派去做什麼。',
        outline:[
          {nodes:'1-4節', text:'出埃及後第二年二月初一，耶和華在西奈的曠野、會幕中曉諭摩西：按家室、宗族、人名的數目，數點二十歲以外能出去打仗的男丁；每支派要有一人作族長，幫助摩西和亞倫。'},
          {nodes:'5-19節', text:'十二位族長的名字一一列出。二月初一那天，摩西、亞倫招聚全會眾，會眾從二十歲以外的，都述說自己的家譜。'},
          {nodes:'20-46節', text:'十二支派逐一報數，句子幾乎一字不換，只有支派名和人數在變；總數是六十萬零三千五百五十名。'},
          {nodes:'47-54節', text:'全章唯一的例外：利未人沒有按著支派數在其中。他們被派去管法櫃的帳幕，抬帳幕、拆卸、豎起，在帳幕的四圍安營。以色列人就照耶和華所吩咐的行了。 ✦'}
        ],
        focus:'今天聚焦在名單的形狀：20-46節一直重複的句子，和47節出現的那一個例外。',
        hard:[
          '十二位族長、十二支派的人數都不用記。20-46節每一段句型一樣，讀到每段最後的人數，就知道要換下一支派了。',
          '51節「近前來的外人必被治死」讀起來很重。53節接著說利未人要在帳幕四圍安營，「免得忿怒臨到以色列會眾」——他們守在那裡，是為了會眾。經文在這一章沒有多解釋，照著讀過去就好。'
        ]
      },
      verse:'「於是，摩西、亞倫帶著這些按名指定的人，當二月初一日招聚全會眾。會眾就照他們的家室、宗族、人名的數目，從二十歲以外的，都述說自己的家譜。」',
      verseRef:'—— 民數記 1:17-18',
      scene:'以色列人在西奈的曠野住了將近一年，會幕也立起來了。這天是二月初一，摩西、亞倫把全會眾招聚起來，一個支派一個支派地數：二十歲以外、能出去打仗的男丁。每個人都要說出自己屬哪一家、哪一支派。數完十二支派，經文停下來交代一件事：利未人不在這份名單上——他們有另一件差事。',
      q:'20-46節十二支派的報數，句子幾乎一字不換；到了47節，名單出現一個例外。讀完這一章，哪一處讓你停了一下？',
      choices:[
        {k:'A', text:'一直重複的「從二十歲以外，凡能出去打仗」——每一支派都一樣，被數的都是要上前線的人'},
        {k:'B', text:'利未人沒被數——別人在數兵，他們被派去抬帳幕、在帳幕四圍安營'},
        {k:'C', text:'第18節說會眾「都述說自己的家譜」——每個人都得說得出自己是從哪一家來的'},
        {k:'D', text:'老實說，一長串數字我就滑過去了，沒有停在哪裡'}
      ],
      responses:{
        A:'你停在那句重複的話上。十二段經文幾乎一字不換，換的只有支派的名字和人數；被數的條件從頭到尾只有一個：二十歲以外，能出去打仗。經文沒有寫誰比較勇敢、誰比較敬虔，被數到，就是被點了名，前面的路算他一份。今天想一想，你現在的生活裡，有哪一件事是算你一份的？寫下來就好，不用替它打分數。',
        B:'這是全章唯一的例外，也是經文自己停下來解釋的地方：47節說利未人沒有按著支派數在其中，49節是神親口說的「惟獨利未支派你不可數點」。他們不是被排除，是被派去做另一件事——管法櫃的帳幕，起行時拆卸、支搭時豎起，在帳幕的四圍安營。沒有在這份名單上，不等於沒有位置。今天可以留意一個不在任何名單上、卻一直顧著某件事的人，跟他說一聲謝謝。',
        C:'18節很容易讀過去：二月初一那天，會眾「都述說自己的家譜」。會眾照家室、宗族，從二十歲以外的，都述說自己的家譜。後面那些整齊的數字，都是從這樣說起的。今天問自己一句：如果要說出我是從哪裡來的、是誰把我帶到今天的，我第一個會說出誰的名字？',
        D:'一長串數字滑過去很正常，這一章本來就是一份點名紀錄。如果只看一處，就看47到54節：數完十二支派，經文特別交代利未人不在其中，他們被派去顧帳幕；最後一節寫「以色列人就這樣行」。今天把54節讀一遍就好，知道這份名單是怎麼收尾的。'
      },
      reflectionTitle:'被數算',
      reflection:'民數記一開頭就在數人。出埃及後第二年二月初一，以色列人還在西奈的曠野，神吩咐摩西和亞倫照家室、宗族、人名的數目，數點二十歲以外能出去打仗的男丁；每支派派一位族長幫忙，全會眾都述說自己的家譜。十二段報數幾乎一字不換，總數六十萬零三千五百五十名。只有利未人不在名單上——他們被派去管法櫃的帳幕，在帳幕的四圍安營。這份名單在回答：誰被數算，誰又被派去做什麼。被數到的人要出去打仗，沒被數到的人守在帳幕旁邊，兩邊都有差事。\n\n你現在比較像被數在名單裡、要往前走的那一群，還是守在某個地方、顧著一件事的那一個？兩種位置都在這一章裡。今天試著寫一句：我現在被派在哪裡？',
      baseItem:{emoji:'🤝', name:'幫助你們', desc:'「每支派中必有一人作本支派的族長，幫助你們。」', slot:'body'},
      bonusItem:{emoji:'🏕️', name:'帳幕的四圍', desc:'「他們要抬帳幕和其中的器具，並要辦理帳幕的事，在帳幕的四圍安營。」', slot:'bg'}
  },
  {
      chapter:'NUM2', sceneEmoji:'🚩', readTime:4,
      guide:{
        intro:'第一章數完了人，第二章排營地：十二支派分成東、南、西、北四營，每營三個支派，各有自己的纛和旗號；會幕和利未人在正中間。人數一個沒改，跟第一章一模一樣，只是這次每一族都有了位置。這份名單在回答：神住在中間的時候，每一族站在哪裡、照什麼次序往前走。',
        outline:[
          {nodes:'1-2節', text:'耶和華曉諭摩西、亞倫：以色列人要各歸自己的纛下，在本族的旗號那裡，對著會幕的四圍安營。'},
          {nodes:'3-16節', text:'東邊向日出之地是猶大營（猶大、以薩迦、西布倫），作第一隊往前行；南邊是呂便營（呂便、西緬、迦得），作第二隊。'},
          {nodes:'17節', text:'隨後會幕要往前行，利未營在諸營中間；怎樣安營就怎樣往前行，各按本位，各歸本纛。 ✦'},
          {nodes:'18-34節', text:'西邊是以法蓮營（以法蓮、瑪拿西、便雅憫），作第三隊；北邊是但營（但、亞設、拿弗他利），作末隊。總數仍是六十萬零三千五百五十名，惟獨利未人沒有數在其中；以色列人就照著吩咐安營起行。'}
        ],
        focus:'今天聚焦在第17節——四營圍著會幕，起行的時候，會幕也在正中間。',
        hard:[
          '方位、隊次、首領的名字不用記；抓住一張圖就夠了：東南西北各三個支派，會幕在中間。',
          '每一支派的人數跟第一章完全一樣，等於把同一份名單換一個排法再寫一次。'
        ]
      },
      verse:'「以色列人要各歸自己的纛下，在本族的旗號那裡，對著會幕的四圍安營。」',
      verseRef:'—— 民數記 2:2',
      scene:'昨天數完的六十萬人，今天要排營。經文像在畫一張俯視圖：正中間是會幕，利未人圍在旁邊；東邊猶大營、南邊呂便營、西邊以法蓮營、北邊但營，每一營三個支派，各有自己的纛。起行的時候也照這個次序：猶大營第一隊，會幕在中間，但營殿後。每個人都知道自己該站在哪一面旗子底下。',
      q:'這一章的人數跟第一章一個不差，經文又寫了一次；多出來的是每一族的位置。讀完之後，哪一處讓你停下來？',
      choices:[
        {k:'A', text:'每一營的人數跟第一章一模一樣——同一群人，換了一種排法再寫一次'},
        {k:'B', text:'會幕在正中間，四營都對著它；連起行的時候，會幕也走在中間'},
        {k:'C', text:'一直出現的「纛」——每一營都有自己的纛，每個人都知道自己該站在哪一面旗子底下'},
        {k:'D', text:'方位、隊次這些，我讀起來像在看座位表，沒什麼感覺'}
      ],
      responses:{
        A:'停在數字上，會發現每一個數字都跟第一章一樣。猶大七萬四千六百、以薩迦五萬四千四百……連總數也是六十萬零三千五百五十名。經文沒有增一個、減一個，只是把同樣的人放進了位置。被數到之後，下一步不是再被數一次，是知道自己站在哪裡。今天想一想，這一週裡有沒有一個你固定會在的地方——一張桌子、一段路、一個時段？記下來就好。',
        B:'2節說要「對著會幕的四圍安營」，17節說起行的時候「會幕要往前行，有利未營在諸營中間」。經文沒有說哪一營離會幕最近比較好，也沒有說排第一的比較尊貴；它只寫了一件事：不管停下來還是往前走，會幕都在正中間。今天如果有一個安靜的片刻，可以跟神說一句：我的一天裡，正中間放的是……把那個空格老實填上就好，不用改它。',
        C:'纛是一營的大旗，旗號是各族的記號。2節說「各歸自己的纛下，在本族的旗號那裡」，34節說各人「照他們的家室、宗族歸於本纛」。六十萬人的營地，每個人都知道自己屬於哪一面旗子。今天可以寫一句：我覺得自己屬於某個地方的時候，是什麼時候、在哪裡？',
        D:'像在看座位表——這個感覺其實很準，這一章就是一張座位表。只是這張表有一個特別的地方：正中間那一格不是給人坐的，是會幕。如果只讀兩節，就讀第2節和第17節：一節講停下來時怎麼排，一節講往前走時怎麼排。今天讀完這兩節就夠了，其他的方位不用記。'
      },
      reflectionTitle:'正中間',
      reflection:'民數記第二章把第一章數好的人排成營。十二支派分成四營，每營三個支派：東邊向日出之地是猶大營，南邊呂便營，西邊以法蓮營，北邊但營，各有自己的纛，各族有自己的旗號。人數一個沒改，經文又照樣寫了一次。整張圖的中心是會幕，利未營在諸營中間；起行的時候，猶大營作第一隊，會幕隨後在中間，但營作末隊。「他們怎樣安營就怎樣往前行，各按本位，各歸本纛。」停下來時這樣排，往前走時也這樣排。\n\n如果把你這一週畫成一張營地圖，正中間會是什麼？那個位置上放的，是你選的，還是自然而然就放在那裡的？今天不用急著調整，先把那張圖看清楚。',
      baseItem:{emoji:'🚩', name:'歸於本纛', desc:'「以色列人就這樣行，各人照他們的家室、宗族歸於本纛，安營起行，都是照耶和華所吩咐摩西的。」', slot:'hand'},
      bonusItem:{emoji:'🌅', name:'向日出之地', desc:'「在東邊，向日出之地，照著軍隊安營的是猶大營的纛。」', slot:'bg'}
  },
  {
      chapter:'NUM3', sceneEmoji:'🪙', readTime:5,
      guide:{
        intro:'第一章說利未人不數在打仗的名單裡，第三章就專門數他們。開頭先列亞倫的兒子——四個受膏的祭司，其中兩個已經死在耶和華面前。接著神說：利未人要代替以色列人一切頭生的，歸給他。於是數了兩次：一次數利未人，一次數以色列人頭生的男子，再把兩邊的數目拿來對。這份名單在回答：誰被分別出來歸神，又是誰替誰站在那裡。',
        outline:[
          {nodes:'1-4節', text:'亞倫的四個兒子都是受膏的祭司；拿答、亞比戶在西奈的曠野向耶和華獻凡火的時候死了，也沒有兒子。以利亞撒、以他瑪在父親面前供祭司的職分。'},
          {nodes:'5-13節', text:'利未支派要站在亞倫面前服事他、辦理帳幕的事。神說：我揀選利未人代替以色列人一切頭生的，因為凡頭生的是我的。 ✦'},
          {nodes:'14-39節', text:'利未人從一個月以外的男子都要數點：革順、哥轄、米拉利三族各有營位、首領和看守的物件；摩西、亞倫和亞倫的兒子在帳幕前東邊安營。'},
          {nodes:'40-51節', text:'再數以色列人頭生的男子，比利未人多二百七十三個；多出來的每人取贖銀五舍客勒，共一千三百六十五舍客勒，交給亞倫和他的兒子。'}
        ],
        focus:'今天聚焦在5-13節——神揀選利未人，代替以色列人一切頭生的。',
        hard:[
          '第4節拿答、亞比戶的死，利未記第10章記過；這裡只用一句帶過，接著就寫以利亞撒、以他瑪供職。經文沒有再解釋，照它寫的讀過去就好。',
          '14-39節三族的家室、人數、營位、看守的東西，格式都一樣，不用記；抓住一件事：每一族各自顧帳幕的一部分。',
          '40-51節的贖銀：頭生的比利未人多出來的，每人用五舍客勒贖出來。算法不用記，抓住「代替」這兩個字就夠了。'
        ]
      },
      verse:'「我從以色列人中揀選了利未人，代替以色列人一切頭生的；利未人要歸我。」',
      verseRef:'—— 民數記 3:12',
      scene:'第一章數兵的時候，利未人被跳過了；今天輪到專門數他們。不過這次的條件不一樣：不是二十歲以外能打仗的，是一個月以外的男子，連嬰孩都算。神說，在埃及地擊殺一切頭生的那日，以色列一切頭生的都分別為聖歸他；現在他揀選利未人，代替那些頭生的。兩邊一數，頭生的多出二百七十三個，就照人數一個一個用銀子贖出來。',
      q:'這一章數了兩次：先數利未人，再數以色列人頭生的，最後把兩個數目拿來對。讀的時候，哪一處讓你停下來？',
      choices:[
        {k:'A', text:'「我是耶和華」出現了三次（13、41、45節）——在數人頭的段落裡，神一直在說他是誰'},
        {k:'B', text:'這次是從一個月大就開始數，不像第一章要二十歲、能打仗——連嬰孩都算在裡面'},
        {k:'C', text:'頭生的比利未人多出二百七十三個，多出來的那些人，要一個一個用銀子贖出來'},
        {k:'D', text:'第4節拿答、亞比戶死了那句，我卡在那裡，後面就讀不太進去'}
      ],
      responses:{
        A:'這一章大半是名字和數字，可是在13、41、45節，神三次說「我是耶和華」，每一次都接在「利未人要歸我」這一類的話旁邊。名單在數人，這句話在說數人的是誰。經文沒有在這裡講大道理，只是讓這句話一再出現。今天可以把這句話放在一件你正在數算的事旁邊——帳單、行程、待辦清單——在旁邊寫一句：數這些的時候，記得他是耶和華。',
        B:'15節說「凡一個月以外的男子都要數點」——跟第一章完全不同。第一章數的是能出去打仗的，這一章連一個月大的嬰孩都算進去。因為這次數點不是為了打仗，是為了「代替」：利未人要代替以色列人頭生的，40節數頭生的，也是從一個月以外算起。被算進去，在這一章跟能做什麼無關。今天對自己說一句：我被算進去，不是從我能做什麼那天才開始的。',
        C:'46節說，頭生的男子比利未人多二百七十三個，「必當將他們贖出來」；47節定下每人五舍客勒，50節記下總數：一千三百六十五舍客勒。多出來的數目，經文照人數一個一個算清楚，沒有略過。今天寫一句：有沒有一件我一直沒算清楚、就讓它擱著的事？',
        D:'卡在第4節，是很誠實的反應。這一句很短：拿答、亞比戶向耶和華獻凡火的時候，就死在耶和華面前了，他們也沒有兒子。利未記第10章寫過這件事，這裡沒有再解釋，也沒有多一句評語，下一句就接著寫以利亞撒、以他瑪在父親亞倫面前供祭司的職分。經文讓這件事留在名單裡，沒有把它刪掉。今天不用把它想通，讀到哪裡卡住，就停在那裡，跟神說一句：這一節我還放不下。'
      },
      reflectionTitle:'代替',
      reflection:'民數記第三章先寫亞倫的兒子：四個受膏的祭司，拿答、亞比戶死在耶和華面前，剩下以利亞撒、以他瑪供職。接著神說，利未人要站在亞倫面前服事，辦理帳幕的事；又說「我從以色列人中揀選了利未人，代替以色列人一切頭生的」——因為在埃及地擊殺一切頭生的那日，以色列一切頭生的都分別為聖歸他。於是數了兩次：利未人從一個月以外的男子數起，以色列人頭生的也從一個月以外數起。頭生的多出二百七十三個，就照人數每人取五舍客勒贖出來，交給亞倫和他的兒子。這份名單在回答：誰被分別出來歸神，誰替誰站在那裡。\n\n在你的生命裡，有沒有一個人曾經替你站在某個位置上——替你扛下、替你守著？今天想起他的時候，可以跟神說一句：謝謝你讓他站在那裡。',
      baseItem:{emoji:'🛡️', name:'替以色列人守', desc:'「他們看守聖所，替以色列人守耶和華所吩咐的。」', slot:'body'},
      bonusItem:{emoji:'🪙', name:'贖出來的銀子', desc:'「從以色列人頭生的所取之銀，按聖所的平，有一千三百六十五舍客勒。」', slot:'hand'}
  },
  {
      chapter:'NUM4', sceneEmoji:'🪵', readTime:5,
      guide:{
        intro:'第三章數的是一個月以外的利未男子，第四章再數一次，這次只數三十歲到五十歲、能在會幕裡辦事的人，並且把每一族要抬什麼寫得清清楚楚：哥轄抬最聖的器具，革順抬幔子和簾子，米拉利抬板、柱子和座。這份名單在回答：誰服事、抬的是什麼、聽誰的吩咐。',
        outline:[
          {nodes:'1-20節', text:'哥轄子孫抬至聖之物。起營的時候，亞倫和他兒子先進去，用幔子、海狗皮和各色毯子把法櫃、桌子、燈臺、壇一件一件包好，哥轄人才來抬；不可摸聖物，也不可進去觀看，免得死亡。神特別吩咐：不可將哥轄人從利未人中剪除。 ✦'},
          {nodes:'21-28節', text:'革順子孫抬帳幕的幔子、會幕的蓋、門簾、院子的帷子和繩子，在以他瑪的手下。'},
          {nodes:'29-33節', text:'米拉利子孫抬帳幕的板、閂、柱子、帶卯的座，和院子四圍的橛子、繩子；所抬的器具要按名指定。'},
          {nodes:'34-49節', text:'三族從三十歲到五十歲被數的：哥轄二千七百五十、革順二千六百三十、米拉利三千二百，共八千五百八十名，都是照耶和華藉摩西所吩咐數點的。'}
        ],
        focus:'今天聚焦在18-19節——最聖的東西要抬，神同時吩咐要好好安排，好使抬的人活著。',
        hard:[
          '5-14節毯子的顏色、海狗皮、槓，一件一件寫怎麼包，不用記；抓住一件事：最聖的器具要先由祭司包好，哥轄人才來抬。',
          '15、20節「免得他們死亡」聽起來很重。經文在18-19節同時吩咐亞倫進去，派他們各人所當辦的、所當抬的，「這樣待他們，好使他們活著」。讀到這些重話時，記得旁邊有這一句。',
          '34-49節的人數不用記，句型都一樣，看到「從三十歲直到五十歲」就知道又換了一族。'
        ]
      },
      verse:'「他們挨近至聖物的時候，亞倫和他兒子要進去派他們各人所當辦的，所當抬的。這樣待他們，好使他們活著，不致死亡。」',
      verseRef:'—— 民數記 4:19',
      scene:'要起營了。亞倫和他兒子先進會幕，把遮掩櫃的幔子摘下來蓋住法櫃，再蓋海狗皮、蒙上純藍色的毯子；桌子、燈臺、金壇也一件一件包好。包完了，哥轄人才進來抬——他們抬的是最聖的東西，卻不能摸，也不能進去看。另外兩族抬幔子、簾子、板和柱子；米拉利人抬的，連每一件都要按名指定。',
      q:'這一章把每一族要抬什麼寫得很細，句子一再重複。讀完之後，哪一處讓你停下來？',
      choices:[
        {k:'A', text:'一直重複的「從三十歲直到五十歲」——三族都照同一個年紀範圍數點、派工'},
        {k:'B', text:'哥轄人抬的是最聖的東西，卻不能摸、不能看，都要祭司先包好才抬'},
        {k:'C', text:'18-19節神特別交代：不可讓哥轄人被剪除，要好好安排，「好使他們活著」'},
        {k:'D', text:'一直在講毯子的顏色、誰抬什麼，我讀不出這跟我有什麼關係'}
      ],
      responses:{
        A:'「從三十歲直到五十歲，凡前來任職、在會幕裡辦事的」，這句話在這一章出現了好多次，三族都一樣。經文只寫了這個年紀範圍裡的人要被數、要抬；這一章沒有寫五十歲以後的人怎麼樣，也沒有說誰比較有用。一件事有開始的時候，也有到此為止的時候。今天寫一句：我手上這件事，現在在＿＿（剛開始／中間／快交出去）。不用馬上做決定。',
        B:'15節說，亞倫和他兒子把聖所的器具「遮蓋完了，哥轄的子孫就要來抬，只是不可摸聖物」；20節又說他們「連片時不可進去觀看聖所」。抬的人看不到自己抬的東西是什麼樣子。經文沒有替哥轄人說他們心裡怎麼想，只寫了他們要這樣抬。今天如果你正扛著一件看不清全貌的事，對自己說一句：我不用全看懂，也可以先把這一段扛好。',
        C:'這兩節很容易被前後的「免得他們死亡」蓋過去。18節神說「你們不可將哥轄人的支派從利未人中剪除」，19節接著要亞倫進去，派他們各人所當辦的、所當抬的，「這樣待他們，好使他們活著，不致死亡」。規定很嚴，19節也寫明這樣安排是「好使他們活著」。今天把19節最後那一句抄下來就好。',
        D:'讀不出關係，是很實在的反應——這一章大半就是一張搬家分工表。只是這張表有一個細節：32節說「他們所抬的器具，你們要按名指定」。不是大家一起亂搬，是每一件都有指定的人，每個人都知道自己肩上是哪一件。今天寫一句：我肩上這一件，是＿＿。'
      },
      reflectionTitle:'按名指定',
      reflection:'民數記第四章數的是三十歲到五十歲、能在會幕裡辦事的利未人，並且一族一族寫清楚要抬什麼。起營的時候，亞倫和他兒子先進去，用幔子、海狗皮和藍色、朱紅色、紫色的毯子，把法櫃、桌子、燈臺、壇一件一件包好；哥轄人才來抬，不可摸，也不可進去看。革順人抬幔子和簾子，米拉利人抬板、柱子和座，所抬的器具還要按名指定。規定很嚴，「免得他們死亡」說了兩次；可是神也說，要這樣待他們，「好使他們活著」。這份名單在回答：誰服事、抬什麼、聽誰的吩咐。\n\n你現在肩上扛著的，是哪一件？它是有人指定給你的，還是你自己撿起來的？今天可以跟神說一句：這一件我扛著，請你告訴我怎麼扛，才扛得長久。',
      baseItem:{emoji:'🪢', name:'按名指定', desc:'「他們所抬的器具，你們要按名指定。」', slot:'hand'},
      bonusItem:{emoji:'🫒', name:'看守的膏油', desc:'「祭司亞倫的兒子以利亞撒所要看守的是點燈的油與香料，並當獻的素祭和膏油，也要看守全帳幕與其中所有的，並聖所和聖所的器具。」', slot:'hat'}
  },
  {
      // 雷區章：5:11-31 疑妻條例（身體＋性別，5:31 不對等）；比照利 12/15/18/20 用互動題，只取 5:5-8
      chapter:'NUM5', sceneEmoji:'⚖️', readTime:4,
      guide:{
        intro:'第五章從排營轉到營裡面的生活，有三段條例：不潔淨的人要出到營外；虧負了人要承認、賠還；丈夫疑心妻子不貞、又沒有見證的時候，要把她帶到祭司那裡，在耶和華面前喝苦水。第3節說了第一段的理由：「這營是我所住的」。',
        outline:[
          {nodes:'1-4節', text:'耶和華吩咐：長大痲瘋的、患漏症的、因死屍不潔淨的，無論男女都要出到營外，免得污穢他們的營；以色列人就這樣行了。'},
          {nodes:'5-10節', text:'無論男女，若犯了人所常犯的罪，以致干犯耶和華，要承認所犯的罪，將所虧負人的如數賠還，另外加上五分之一，歸與所虧負的人；那人若沒有親屬可受，就歸與祭司。 ✦'},
          {nodes:'11-28節', text:'丈夫生了疑恨的心——無論妻子是否真的被玷污——又沒有作見證的人，就要把妻子送到祭司那裡，帶上疑恨的素祭。祭司使她站在耶和華面前，叫她起誓，喝下致咒詛的苦水；她若被玷污，就要在民中被人咒詛；若沒有被玷污，就免受這災，且要懷孕。'},
          {nodes:'29-31節', text:'這就是疑恨的條例。最後一節寫：「男人就為無罪，婦人必擔當自己的罪孽。」'}
        ],
        focus:'今天聚焦在5-8節——虧負了人，要承認、賠還，賠還的要歸與所虧負的人。',
        hard:[
          '1-4節出到營外的，是長大痲瘋的、患漏症的、因死屍不潔淨的。前兩種在利未記十三到十五章讀過；這三種都是禮儀上的不潔淨，不是說這個人有罪。',
          '11-31節是全章最長、也最難讀的一段。第14節把兩種情形都寫進去：她被玷污了，或是她並沒有被玷污，丈夫卻生了疑恨的心。這是給當時以色列的條例；不必替它辯護，也不必拿來套在今天的婚姻。如果你正在經歷類似的事，可以找教會的輔導同工談談。',
          '第31節「男人就為無罪，婦人必擔當自己的罪孽」，讀起來很不對等。為什麼這樣定，經文沒有說明；讀到這裡卡住，可以先讓它卡著。'
        ]
      },
      verse:'「他要承認所犯的罪，將所虧負人的，如數賠還，另外加上五分之一，也歸與所虧負的人。」',
      verseRef:'—— 民數記 5:7',
      scene:'營排好了，會幕在正中間。這一章轉到營裡面：有人不潔淨了，要出到營外；有人虧負了別人，要承認、賠還；丈夫起了疑心卻沒有證據，要把妻子帶到祭司那裡，在耶和華面前處理。第一段條例裡，第3節有一句：這營是我所住的。',
      interact:{
        kind:'order',
        prompt:'第6-8節寫的是：一個人虧負了別人，接下來要怎麼做。照經文的先後，把這幾步排排看。',
        items:[
          {id:'a', text:'犯了人所常犯的罪，以致干犯耶和華', ref:'5:6'},
          {id:'b', text:'承認所犯的罪', ref:'5:7'},
          {id:'c', text:'將所虧負人的，如數賠還', ref:'5:7'},
          {id:'d', text:'另外加上五分之一', ref:'5:7'},
          {id:'e', text:'沒有親屬可受，就歸與祭司', ref:'5:8'}
        ],
        hint:'這幾步都在第6-8節，照句子讀下來的順序排就好。',
        doneText:'排完你大概看見了：第6節說，人犯了這樣的罪，是「干犯耶和華」；第7節的賠還，卻要如數賠還，再加五分之一，「也歸與所虧負的人」。只有那人連親屬都沒有，第8節才說歸與祭司。對神的虧欠和對人的虧欠，寫在相連的兩節裡。今天把第7節抄下來就好；如果有一件虧負了人、或被人虧負的事浮上來，不必急著處理，先讓這一句放在你那裡。',
        skipText:'沒關係，今天先不排。這幾步寫在第6-8節，哪天想看再翻回來就好。'
      },
      reflectionTitle:'營裡的事',
      reflection:'民數記第五章是營裡的三段條例。第一段，長大痲瘋的、患漏症的、因死屍不潔淨的，無論男女都要出到營外，理由寫在第3節：「這營是我所住的」。第二段，人若虧負了人，要承認所犯的罪，如數賠還，另外加上五分之一，歸與所虧負的人。第三段最長：丈夫起了疑心、又沒有作見證的人，要把妻子帶到祭司那裡，讓她站在耶和華面前起誓、喝苦水。這是給當時以色列的條例。\n\n第3節說：「這營是我所住的」。讀完這一章，你看見神在乎的是什麼？如果有一句讓你讀不下去，也可以把那一句抄下來，照實跟神說你讀到它時的感覺——不必替它找結論。',
      baseItem:{emoji:'⛺', name:'我所住的營', desc:'「這營是我所住的。」', slot:'bg'},
      bonusItem:{emoji:'🫴', name:'所奉的舉祭', desc:'「以色列人一切的聖物中，所奉給祭司的舉祭都要歸與祭司。」', slot:'hand'}
  },
  {
      chapter:'NUM6', sceneEmoji:'🌄', readTime:4,
      guide:{
        intro:'第六章有兩段。前面是拿細耳人的條例：無論男女，許了特別的願，就在一段日子裡離俗歸耶和華——不喝酒、不吃葡萄做的東西、不剃頭、不挨近死屍；日子滿了，在會幕門口獻祭、剃頭。後面是神教亞倫和他兒子為以色列人祝福的話：「願耶和華賜福給你，保護你。」',
        outline:[
          {nodes:'1-8節', text:'無論男女許了拿細耳人的願，要離俗歸耶和華：遠離清酒濃酒和一切葡萄樹上結的，不用剃頭刀剃頭，不挨近死屍，連父母、弟兄姊妹死了，也不可因他們使自己不潔淨。'},
          {nodes:'9-12節', text:'若在他旁邊忽然有人死了，沾染了他離俗的頭，他要剃頭、獻祭，另選離俗歸耶和華的日子；先前的日子要歸徒然。'},
          {nodes:'13-21節', text:'離俗的日子滿了，在會幕門口獻燔祭、贖罪祭、平安祭，剃下離俗的頭髮，放在平安祭下的火上；然後可以喝酒。'},
          {nodes:'22-27節', text:'耶和華教亞倫和他兒子這樣為以色列人祝福：賜福、保護、臉光照、賜恩、仰臉、賜平安；「我也要賜福給他們」。 ✦'}
        ],
        focus:'今天聚焦在22-27節的祝福——三句都從「願耶和華」開始，最後一句是神自己說「我也要賜福給他們」。',
        hard:[
          '3-8節葡萄做的東西、頭髮、喪事一條一條列，不用記；第8節收在一句：「在他一切離俗的日子是歸耶和華為聖」。',
          '9-12節讀起來很嚴：第9節說是「忽然有人死了」在他旁邊，第12節卻說「先前的日子要歸徒然，因為他在離俗之間被玷污了」。接著寫的是怎麼重新開始：剃頭、獻祭、另選離俗的日子。'
        ]
      },
      verse:'「願耶和華賜福給你，保護你。願耶和華使他的臉光照你，賜恩給你。願耶和華向你仰臉，賜你平安。」',
      verseRef:'—— 民數記 6:24-26',
      scene:'營排好了，人也數好了。這一章先寫一種特別的人：有人自己許了願，在一段日子裡不喝酒、不剃頭、不挨近死屍，頭髮一天一天長，日子滿了才在會幕門口剃下來。章末，神把一段祝福交給亞倫和他的兒子，要他們對以色列人說出口。',
      q:'這一章前面是一個人自己許的願，後面是神交給祭司說出口的祝福。讀完之後，哪一處讓你停下來？',
      choices:[
        {k:'A', text:'「願耶和華賜福給你，保護你」——這段話我聽過很多次，今天才讀到它原來寫在這裡'},
        {k:'B', text:'第2節「無論男女」都可以許拿細耳人的願——是自己選的，在一段日子裡離俗歸耶和華'},
        {k:'C', text:'第12節「先前的日子要歸徒然」——旁邊忽然有人死了，日子就得重來，讀了有點難受'},
        {k:'D', text:'老實說，一條一條的規定讀下來，到最後那段祝福，我也沒什麼感覺'}
      ],
      responses:{
        A:'這段祝福就寫在民數記第六章的最後。23節是神對摩西說「你告訴亞倫和他兒子」，27節收尾：「他們要如此奉我的名為以色列人祝福；我也要賜福給他們。」說出口的是祭司，三句話的主詞卻都是耶和華，最後一句也是神自己說「我也要賜福」。今天可以把24節裡的「你」換成一個人的名字，替他讀一遍：願耶和華賜福給＿＿，保護他。',
        B:'第2節寫的是「無論男女許了特別的願」。這是一個人自己許的願；許了，就在那段日子裡遠離清酒濃酒、不剃頭、不挨近死屍。第7節說「那離俗歸神的憑據是在他頭上」，第21節收尾是「他怎樣許願就當照離俗的條例行」。今天如果有一件你自己選了、要留給神的小事——早上的十分鐘、飯前的一句禱告都算——就照你原本定的做一次；想不到也沒關係。',
        C:'第9節說，是「忽然有人死了」在他旁邊；第12節寫得很直：他要另選離俗的日子，「先前的日子要歸徒然」。接著就寫下一步：第七日剃頭，第八日帶兩隻斑鳩或兩隻雛鴿到會幕門口，另選日子再開始。今天如果你手上也有一件被打斷、得重來的事，寫一句就好：它被打斷在哪裡。',
        D:'一條一條的規定讀下來沒感覺，很正常——前面二十一節幾乎都是條例。如果只讀一處，就讀24-26節：三句，每一句都從「願耶和華」開始。今天只把這三句慢慢讀一次，讀到哪一個詞想停，就停在那裡。'
      },
      reflectionTitle:'願耶和華',
      reflection:'民數記第六章前面是拿細耳人的條例：無論男女，許了特別的願，就在一段日子裡離俗歸耶和華——遠離清酒濃酒和葡萄做的一切，不用剃頭刀剃頭，不挨近死屍；若有人忽然死在旁邊，就要剃頭、獻祭，另選日子重新開始；日子滿了，在會幕門口獻祭，把離俗的頭髮放在平安祭下的火上。章末是神教亞倫和他兒子為以色列人祝福的話：「願耶和華賜福給你，保護你。願耶和華使他的臉光照你，賜恩給你。願耶和華向你仰臉，賜你平安。」最後神說：「我也要賜福給他們。」\n\n如果今天有人照著這三句為你祝福，你最想聽到的是哪一句——被保護、被光照，還是被賜平安？那一句底下，是你現在的哪一件事？寫下來就好。',
      baseItem:{emoji:'✨', name:'我也要賜福', desc:'「他們要如此奉我的名為以色列人祝福；我也要賜福給他們。」', slot:'bg'},
      bonusItem:{emoji:'🧺', name:'一筐無酵餅', desc:'「並一筐子無酵調油的細麵餅，與抹油的無酵薄餅，並同獻的素祭和奠祭。」', slot:'hand'}
  },
  {
      chapter:'NUM7', sceneEmoji:'🐂', readTime:7,
      guide:{
        intro:'第七章把時間拉回摩西立完帳幕、用膏抹了的那一天。各支派的首領先送來六輛篷子車、十二隻公牛，交給利未人搬運；接著行奉獻壇的禮，一天一位首領，十二天獻上的供物一模一樣。全章最後一節，摩西進會幕，聽見耶和華與他說話。這份名單在回答：獻壇的十二天裡，每一支派帶來什麼——一族一天，同樣的一份，誰也沒有比誰多。',
        outline:[
          {nodes:'1-9節', text:'摩西立完帳幕，用膏抹了使它成聖。眾首領送來六輛篷子車、十二隻公牛，每兩個首領一輛車，每首領一隻牛。摩西照所辦的事交給利未人：革順子孫兩輛車、四隻牛，米拉利子孫四輛車、八隻牛；哥轄子孫沒有，因為他們在肩頭上抬聖物。'},
          {nodes:'10-11節', text:'用膏抹壇的日子，耶和華對摩西說：眾首領要每天一個首領來獻供物。'},
          {nodes:'12-83節', text:'十二日、十二位首領，次序跟第二章安營的次序一樣，從猶大到拿弗他利。每一份都是一個銀盤子、一個銀碗、一個金盂，加上燔祭、贖罪祭、平安祭的牲畜，十二次一樣不差。'},
          {nodes:'84-88節', text:'十二份全部加起來再寫一次：銀盤子十二個、銀碗十二個、金盂十二個，和所有獻上的牲畜。'},
          {nodes:'89節', text:'摩西進會幕要與耶和華說話的時候，聽見法櫃的施恩座以上、二基路伯中間有與他說話的聲音。 ✦'}
        ],
        focus:'今天聚焦在名單的形狀：寫了十二次的同一份供物、第9節的例外，和第89節的那個聲音。',
        hard:[
          '12-83節一共十二段，每段六節，句子幾乎一樣。第一段（12-17節）完整讀一次，後面每段讀第一節就好——那一節告訴你第幾日、哪一支派、哪一位首領；舍客勒和牲畜的數目都不用記。',
          '84-88節是總數，把十二份加起來重列一次，不用自己算。',
          '第1節的「摩西立完了帳幕」，是出埃及記第40章的事；這一章的時間回到那個時候，不用跟前幾章排先後。'
        ]
      },
      verse:'「摩西進會幕要與耶和華說話的時候，聽見法櫃的施恩座以上、二基路伯中間有與他說話的聲音，就是耶和華與他說話。」',
      verseRef:'—— 民數記 7:89',
      scene:'帳幕剛立好，用膏抹過了。十二支派的首領一起送來六輛篷子車、十二隻公牛，讓利未人搬帳幕的東西用。接下來是十二天：每天一位首領來到壇前，帶來的都是同一份——銀盤子、銀碗、盛滿了香的金盂，還有燔祭、贖罪祭、平安祭的牲畜。第十二天過去，摩西走進會幕，聽見一個聲音在跟他說話。',
      q:'這一章把同一份供物寫了十二次，每一次都一樣；中間和最後，也有幾處跟前後不一樣的地方。讀完之後，哪一處讓你停下來？',
      choices:[
        {k:'A', text:'第9節的例外——車和牛分給了革順和米拉利，哥轄子孫一輛也沒有，因為他們「在肩頭上抬聖物」'},
        {k:'B', text:'最後一節——十二天的供物獻完，摩西進會幕，聽見「有與他說話的聲音」'},
        {k:'C', text:'「一個銀盤子，重一百三十舍客勒，一個銀碗，重七十舍客勒」——這句出現了十二次，每一族都一字不差'},
        {k:'D', text:'老實說，同一段讀到第三遍我就開始跳著看，沒有停在哪裡'}
      ],
      responses:{
        A:'第9節寫：「但車與牛都沒有交給哥轄子孫；因為他們辦的是聖所的事，在肩頭上抬聖物。」第7、8節的分法也是同一個原則：革順得兩輛車、四隻牛，米拉利得四輛車、八隻牛，都是照他們所辦的事交給他們。經文沒有說哥轄少拿了什麼，只寫了分法跟著要辦的事走。這一章的每一份東西，都是照著用處交出去的。今天寫一句：我現在手上辦的是哪一件事。寫下就好，不用比較誰分到得多。',
        B:'第89節是全章最後一句：摩西進會幕要與耶和華說話的時候，聽見施恩座以上、二基路伯中間「有與他說話的聲音，就是耶和華與他說話」。前面十二天，是首領一位一位帶著供物來；這一章收尾的不是再一份清單，是一個聲音。經文沒有寫那一次說了什麼，只寫了聲音從哪裡來。今天找兩分鐘，什麼都不帶，安靜坐著，跟神說一句：我在這裡聽。',
        C:'這句話從第13節開始，每隔六節出現一次，到第79節正好十二次；後面的金盂、公牛、公綿羊、公山羊也一樣，換的只有第幾日和首領的名字。第11節神說「要每天一個首領來獻供物」，於是猶大在頭一日，拿弗他利在第十二日，次序跟第二章安營的次序一樣。排在第十二日的那一族，經文寫下的是同樣的一份。今天不用做什麼，記一句就好：頭一日和第十二日，寫的是同樣的一份。',
        D:'這一章把同一份供物寫了十二遍，12到83節佔了全章大半。如果只讀兩處，就讀12-17節頭一日那一份，再跳到第89節；中間每一天換的，只有日子、支派和首領的名字。今天讀這兩處就夠了。讀完想說的話，可以跟身邊一個人說一句第89節讀到了什麼；不想說也沒關係。'
      },
      reflectionTitle:'同樣的一份',
      reflection:'民數記第七章在前六章數人、排營、立條例、祝福之後，把時間拉回帳幕剛立好、用膏抹了的日子。眾首領先送來六輛篷子車、十二隻公牛，照各族所辦的事交給利未人；只有哥轄子孫沒有分到，因為他們在肩頭上抬聖物。接著是十二天的奉獻壇之禮：神吩咐每天一個首領來獻，從猶大到拿弗他利，十二份供物一樣不差，最後再把總數寫一次。這份名單在回答：每一支派帶來什麼——一族一天，同樣的一份。十二天之後，摩西進會幕，聽見耶和華從施恩座以上、二基路伯中間與他說話。\n\n十二位首領各有自己的一天，帶來的卻是同樣的一份。在你現在的生活裡，有沒有一件事，你常常覺得自己排在比較後面、輪到得比別人晚？今天把它寫下來，再讀一次第89節，就讓它們放在一起。',
      baseItem:{emoji:'🥈', name:'同樣重的銀盤', desc:'「每盤子重一百三十舍客勒，每碗重七十舍客勒。」', slot:'hand'},
      bonusItem:{emoji:'🛞', name:'六輛篷子車', desc:'「他們把自己的供物送到耶和華面前，就是六輛篷子車和十二隻公牛。」', slot:'bg'}
},
  {
      chapter:'NUM8', sceneEmoji:'🕯️', readTime:4,
      guide:{
        intro:'第七章的奉獻告一段落，第八章回到會幕裡的兩件事：先是亞倫點燈，七盞燈都向燈臺前面發光；接著神吩咐摩西，把利未人從以色列人中選出來、潔淨，奉到耶和華面前，歸他辦會幕的事。章末交代利未人幾歲上任、幾歲退任，還有退任以後做什麼。',
        outline:[
          {nodes:'1-4節', text:'耶和華吩咐亞倫點燈，七盞燈都向燈臺前面發光；亞倫便這樣行。燈臺是用金子錘出來的，照耶和華所指示的樣式。 ✦'},
          {nodes:'5-22節', text:'利未人要被潔淨：用除罪水彈在身上、洗衣服，獻上公牛犢，再奉到會幕前，以色列人要按手在他們頭上。神說利未人從以色列人中全然給他，代替以色列人中一切頭生的。摩西、亞倫和全會眾照著吩咐行了，利未人就進去在會幕中辦事。'},
          {nodes:'23-26節', text:'利未人從二十五歲以外前來任職；到了五十歲要停工退任，只要在會幕裡，和弟兄一同伺候，謹守所吩咐的。'}
        ],
        focus:'今天聚焦在兩處：2節點燈的吩咐，和25-26節五十歲退任以後的那一句。',
        hard:[
          '5-22節的潔淨和奉獻步驟一件接一件（除罪水、剃頭刀、公牛犢、按手），不用記細節；抓住一件事：利未人被選出來、帶到耶和華面前，歸他辦會幕的事。「搖祭」是這裡的說法，意思是奉到耶和華面前，獻給他。',
          '25節「到了五十歲要停工退任」，讀起來可能像是時間到了就沒有位置。接著的26節寫的是：他們仍在會幕裡，和弟兄一同伺候，謹守所吩咐的。兩節要一起讀。'
        ]
      },
      verse:'「你告訴亞倫說：點燈的時候，七盞燈都要向燈臺前面發光。」',
      verseRef:'—— 民數記 8:2',
      scene:'會幕立好了，十二位首領的奉獻也都獻完。這天神交代摩西兩件事：頭一件很小，就是點燈的時候，七盞燈要向燈臺前面發光，亞倫就照著做了。第二件比較大，要把利未人一個一個潔淨、帶到會幕前，歸神辦事。到了章末，神還交代了他們從幾歲開始、幾歲退任。',
      q:'這一章裡有三種位置：天天點燈的亞倫、被選出來辦會幕事的利未人、到了五十歲退任卻仍留在會幕裡的人。你現在的日子，比較靠近哪一種？',
      choices:[
        {k:'A', text:'像點燈的亞倫：每天照著做同一件小事，沒什麼人看見，我還是做'},
        {k:'B', text:'老實說，三種都不太像我，這章離我有點遠'},
        {k:'C', text:'像剛被選出來的：最近有件事落到我身上，讀到16節「全然給我」，心裡動了一下'},
        {k:'D', text:'像退任的那一段：手上的事交出去了，或快要交出去，我還在找自己留下來的位置'}
      ],
      responses:{
        A:'3節把整件事交代完了：亞倫點燈臺上的燈，使燈向前發光，「是照耶和華所吩咐摩西的」。吩咐在2節，行的事在3節，中間沒有別的話。經文沒有說他當時心裡怎麼想，只記下他照著做了。今天對自己說一句：有一件小事，我答應過了，我今天做。',
        B:'三種都不像，也是實話。如果只看一處，就看第2節：點燈的時候，七盞燈都要向燈臺前面發光。讀完這一節就夠了，今天什麼都不用做，記住一句：燈是向前發光的。',
        C:'這句話在16節：「他們是從以色列人中全然給我的，我揀選他們歸我，是代替以色列人中一切頭生的。」「全然給我」這幾個字，後面接的是「我揀選他們」。經文在這一節把兩件事放在同一句，沒有只寫一邊。今天可以跟神說一句：我有哪一個部分，還沒有放在歸你的這一邊，我先告訴你。',
        D:'這兩節要一起讀：25節說五十歲要停工退任，不再辦事；26節接著說他們「只要在會幕裡，和他們的弟兄一同伺候，謹守所吩咐的」。經文在這裡寫的是：不再做原來那一份差事，和仍然留在會幕裡，一同伺候，兩件事都有。它沒有寫他們離開，也沒有寫他們被換掉。今天寫一句：交出去以後，我還留在這裡做的是什麼。如果在這一段的是你身邊的人，就問他一句：這些年你最記得的是哪一件事？聽他說就好。'
      },
      reflectionTitle:'向前發光',
      reflection:'民數記第八章接在十二位首領的奉獻之後，先回到會幕裡最小的一件事：耶和華吩咐亞倫點燈，七盞燈都要向燈臺前面發光，亞倫便這樣行，是照耶和華所吩咐摩西的。接著神把利未人從以色列人中選出來，用除罪水、洗衣服潔淨他們，奉到耶和華面前，說他們是從以色列人中全然給他的，代替以色列人中一切頭生的。章末交代利未人二十五歲以外前來任職，五十歲停工退任，只要在會幕裡和弟兄一同伺候。\n\n這一章裡有點燈這種每天都要做的事，也有被選出來、站到前面的事，還有退下來以後仍留在原處的事。你現在比較像哪一個位置？今天寫一句：我現在在哪一個位置上，那裡有什麼是我可以照著吩咐做的小事。',
      baseItem:{emoji:'🧥', name:'選出來的人', desc:'「你從以色列人中選出利未人來，潔淨他們。」', slot:'body'},
      bonusItem:{emoji:'🏷️', name:'分別出來', desc:'「這樣，你從以色列人中將利未人分別出來，利未人便要歸我。」', slot:'hat'}
  },
  {
      // NUM9 一般章（一句式默想；錨 9:18；slot bg／hat）
      chapter:'NUM9', sceneEmoji:'☁️', readTime:3,
      guide:{
        intro:'帳幕立起來，百姓也數點、排營完畢，這一章講的是：接下來，他們怎麼知道什麼時候走、什麼時候停。前半先補一個節日：出埃及後第二年正月，以色列人在西奈守逾越節，有幾個人因為禮儀上不潔淨趕不上，耶和華給了他們第二次的日子。後半寫雲彩：雲彩遮蓋帳幕，收上去就起行，停住就安營。',
        outline:[
          {nodes:'1-5節', text:'第二年正月，耶和華吩咐以色列人在所定的日期守逾越節；他們就在西奈的曠野，正月十四日黃昏的時候守了。'},
          {nodes:'6-14節', text:'有幾個人因為禮儀上不潔淨，不能在那天守節，到摩西、亞倫面前問為什麼被阻止。耶和華的回答是：他們和後代，還要在二月十四日黃昏守逾越節；潔淨又不在路上卻推辭不守的人，要從民中剪除；寄居的外人願意守，同歸一例。'},
          {nodes:'15-16節', text:'立起帳幕的那日，雲彩遮蓋帳幕，夜間形狀如火；常是這樣。'},
          {nodes:'17-23節', text:'雲彩從帳幕收上去，以色列人就起行；雲彩在哪裡停住，就在那裡安營。停一天、停一個月、停一年，都由雲彩決定；他們遵耶和華的吩咐起行，也遵耶和華的吩咐安營。 ✦'}
        ],
        focus:'今天聚焦在18節——起行也是遵耶和華的吩咐，安營也是；停住多久，由雲彩定。',
        hard:[
          '1-14節的日期（正月十四、二月十四）不用記，抓住一件事：有人那天趕不上，耶和華就給了第二次的日子。',
          '6節的「不潔淨」是禮儀上的身分，是在說那幾個人那天不能守節，不是在評價他們這個人。',
          '17-23節同一個意思換著說了好幾遍：雲彩停就停，雲彩收上去就走，停多久不一定。讀到重複的地方，不用逐句比對，抓住這一個畫面就夠。'
        ]
      },
      verse:'「以色列人遵耶和華的吩咐起行，也遵耶和華的吩咐安營。雲彩在帳幕上停住幾時，他們就住營幾時。」',
      verseRef:'—— 民數記 9:18',
      scene:'帳幕立在西奈的曠野，上面有雲彩遮蓋，夜裡看起來像火。這天雲彩沒有動，以色列人也沒有動；哪一天雲彩從帳幕上收上去，營裡就開始拆帳棚、收行李往前走。也有的時候雲彩只停一個晚上，有的時候停了好幾個月。全營的人，每天一抬頭，看的是同一個地方。',
      q:'這一章的雲彩，停多久、什麼時候走，百姓事先都不知道，只能抬頭看。讀完之後，你現在的生活比較像哪一個畫面？',
      choices:[
        {k:'A', text:'我比較像那幾個趕不上的人：有件事我錯過了，讀到還有第二次的日子，停了一下'},
        {k:'B', text:'我現在一直在趕路，要我停下來等，反而覺得不自在'},
        {k:'C', text:'這章我沒有特別的感覺，雲彩跟我的生活好像有點遠'},
        {k:'D', text:'我正停在某個地方，在等一個還沒來的消息或決定，已經停了好一陣子'}
      ],
      responses:{
        A:'6-7節記下了這件事：有幾個人那天不能守逾越節，他們到摩西、亞倫面前問：「為何被阻止、不得同以色列人在所定的日期獻耶和華的供物呢？」8節摩西說：「你們暫且等候，我可以去聽耶和華指著你們是怎樣吩咐的。」10-11節的回答是：「或在遠方行路，還要向耶和華守逾越節」，日期改在二月十四日黃昏。經文只寫了這個安排，沒有再多說別的。今天把10-11節抄下來，旁邊寫一句：如果我也有一個第二次的日子，我想把它放在＿＿。',
        B:'一直趕路，停下來就不自在，這個感覺是真的。這一章對「停」寫得很直接，22節說：「無論是兩天，是一月，是一年，以色列人就住營不起行」；18節把起行和安營放在同一句，兩件都是遵耶和華的吩咐。經文沒有寫他們停著的時候心裡怎麼想。今天找一個你信得過的人，跟他說一句：我最近一直在趕，有點停不下來。',
        C:'沒有特別的感覺，這樣說就可以了，不用硬找一個感動出來。這一章倒有一處，可以只看一眼：18節寫「遵耶和華的吩咐起行，也遵耶和華的吩咐安營」，23節又寫了一次，順序換過來，是「安營，也遵耶和華的吩咐起行」。同一句話，經文寫了兩次。今天什麼都不用做，只把18和23這兩個節號記在手機裡。',
        D:'停在原地等，是很磨人的日子。這一章也寫到這種日子：19節說「雲彩在帳幕上停留許多日子，以色列人就守耶和華所吩咐的不起行」；22節說有時兩天，有時一月，有時一年。經文只寫了停多久由雲彩定，沒有寫那些日子裡，他們每天都在做什麼。今天可以跟神說一句：這一站我還不知道要停多久，我先在這裡。'
      },
      reflectionTitle:'停與走',
      reflection:'民數記第九章接在數點、排營之後，回答一個問題：這一大群人要怎麼知道什麼時候走、什麼時候停？前半先補了一個節日：第二年正月在西奈守逾越節，有幾個人那天不能守，耶和華給了他們二月十四日這第二次的日子。後半是雲彩：立起帳幕的那日，雲彩遮蓋帳幕，夜間形狀如火；雲彩收上去，以色列人就起行，雲彩停住，他們就安營，停一天、一個月、一年，都照耶和華的吩咐。\n\n今天的默想只寫一句：你現在是在停著還是走著？用一個詞或一句話寫下來就好，不用解釋。',
      baseItem:{emoji:'🌫️', name:'雲彩停住的地方', desc:'「雲彩幾時從帳幕收上去，以色列人就幾時起行；雲彩在哪裡停住，以色列人就在那裡安營。」', slot:'bg'},
      bonusItem:{emoji:'👒', name:'同歸一例', desc:'「若有外人寄居在你們中間，願意向耶和華守逾越節，他要照逾越節的律例典章行，不管是寄居的是本地人，同歸一例。」', slot:'hat'}
    },
  {
  chapter:'NUM10', sceneEmoji:'🚶', readTime:4,
  type:'node', node:{title:'離開西奈', text:'從出埃及記十九章以色列人來到西奈山下，領受律法、立約、造好帳幕，再到民數記前九章數點百姓、分派職事、守逾越節，他們在這座山下住了將近一年。這一章第二年二月二十日，雲彩從帳幕收上去，他們第一次離開西奈。'},
  guide:{
    intro:'你已經跟著以色列人在西奈走過一大段：從出埃及記十九章到達山下，到民數記前九章數點百姓、分派職事。這一章是轉折：先吩咐做兩枝銀號，用來招聚會眾、叫營起行；然後第二年二月二十日，雲彩從帳幕收上去，他們離開西奈，按次序第一次往前行。',
    outline:[
      {nodes:'1-10節', text:'耶和華吩咐摩西用銀子錘出兩枝號，用來招聚會眾、叫眾營起行；怎麼吹、誰來吹、什麼時候吹，一一交代。'},
      {nodes:'11-13節', text:'第二年二月二十日，雲彩從法櫃的帳幕收上去；以色列人按站往前行，離開西奈的曠野，雲彩停在巴蘭的曠野。這是他們照耶和華藉摩西所吩咐的，初次往前行。'},
      {nodes:'14-28節', text:'行軍次序：猶大營的纛在最前面，接著抬帳幕的革順、米拉利子孫，然後是呂便營、抬聖物的哥轄人、以法蓮營，最後是但營。'},
      {nodes:'29-32節', text:'摩西請岳父的兒子何巴同去，何巴說不去，要回本地本族；摩西再請他不要離開。這段到這裡就結束了。'},
      {nodes:'33-36節', text:'離開耶和華的山，約櫃在前頭行了三天的路程，為他們尋找安歇的地方；約櫃往前行、停住的時候，摩西各說一句話。 ✦'}
    ],
    focus:'今天聚焦在第33節——約櫃走在最前面，是為他們尋找安歇的地方。',
    hard:[
      '14-28節是十二支派的統領名單，名字不用記；抓住四面旗就好：猶大營、呂便營、以法蓮營、但營，每營三個支派，各自按次序上路。',
      '29-32節何巴說「我不去」，本章沒有再交代他後來怎麼做，照著讀過去就好，不用替他或摩西下判斷。',
      '2-10節的號聲細節（單吹、大聲、二次）不用記，只要知道號聲是用來叫會眾聚集、叫營起行。'
    ]
  },
  verse:'「以色列人離開耶和華的山，往前行了三天的路程；耶和華的約櫃在前頭行了三天的路程，為他們尋找安歇的地方。」',
  verseRef:'—— 民數記 10:33',
  scene:'營裡已經住了將近一年，帳棚、器具、每個支派的位置，大家都熟了。第二年二月二十日，雲彩從帳幕收上去，這是出發的記號。號聲響起，猶大營的纛先動，抬帳幕的人跟上，一個營接一個營離開西奈的曠野。他們離開的是耶和華的山，約櫃走在最前頭，走了三天才停。',
  q:'營裡住了將近一年，雲彩一收，大家就拔營上路。經文說，約櫃在前頭走了三天，為他們尋找安歇的地方。讀到這裡，你心裡比較接近哪一句？',
  choices:[
    {k:'A', text:'讀到約櫃走在前頭，心裡鬆了一口氣'},
    {k:'B', text:'往前走對我現在不難，這章也沒有特別的感覺'},
    {k:'C', text:'老實說，我比較想留在熟悉的地方，不太想動'},
    {k:'D', text:'我會想先知道下一站在哪裡，路看得清楚才走得安心'}
  ],
  responses:{
    A:'鬆一口氣，是那句話碰到你了。33節寫的是約櫃「在前頭行了三天的路程，為他們尋找安歇的地方」，找地方的是走在前面的約櫃，後面的人只管跟著走。你不用現在就想清楚這句話代表什麼，那一下輕鬆本身就是讀進去了。今天可以對神說一句：前頭有你先走，我跟著。',
    B:'沒有特別感覺，也是很正常的讀法，這一章有一大半是行軍次序。14到28節，猶大營、呂便營、以法蓮營、但營的纛依序上路，中間夾著兩次抬帳幕、抬聖物的人（17節、21節）。照著這個次序讀過去，就是這一章的樣子。今天出門或換場合的時候，對自己說一句：一站一站走，這一站先走完。',
    C:'想留在熟悉的地方，是很多人的實話，不用急著推開。經文的次序是：雲彩先從帳幕收上去（11節），以色列人才按站往前行（12節），雲彩在哪裡停，他們就在哪裡停。離開西奈這件事，是從雲彩動了開始的。今天對自己說一句就好：我現在最想留住的是什麼？只寫名字，不用決定要不要離開。',
    D:'想先看清路，是認真過日子的人會有的念頭。這一章給的是：摩西邀何巴同去時說，「我們要行路，往耶和華所應許之地去」（29節）；起行以後，約櫃先走了三天，找到地方才停下來。經文沒有寫他們出發前就知道下一站在哪。今天可以問一個人：你上一次往前走、還不知道下一站在哪的時候，是什麼讓你走得下去？'
  },
  reflectionTitle:'往前行',
  reflection:'民數記第十章是整個西奈篇的收尾。出埃及記十九章起，以色列人在西奈山下領受律法、立約、造帳幕；民數記前九章又數點百姓、分派職事。這一章先做兩枝銀號，用來招聚會眾、叫營起行，然後第二年二月二十日，雲彩從帳幕收上去，他們按次序離開西奈，約櫃在前頭走了三天，為他們尋找安歇的地方。摩西在約櫃起行、停住的時候各說了一句話（35-36節）。\n\n你現在的日子，有沒有一個像雲彩收上去的時刻，不管是搬家、換工作、換教會，或只是某個習慣要改了？想一個你正在走、或剛走過的轉換，寫下一句：在這一段路上，你希望前頭有什麼先走在你前面？',
  baseItem:{emoji:'🎺', name:'銀號', desc:'「你要用銀子做兩枝號，都要錘出來的，用以招聚會眾，並叫眾營起行。」', slot:'hand'},
  bonusItem:{emoji:'🏘️', name:'回到千萬人中', desc:'「約櫃停住的時候，他就說：『耶和華啊，求你回到以色列的千萬人中！』」', slot:'bg'}
},
  {
      chapter:'NUM11', sceneEmoji:'🫂', readTime:4,
      guide:{
        intro:'以色列人離開西奈不久，營裡就起了怨言：先是火燒到營的邊界；接著閒雜人大起貪慾，百姓在帳棚門口哭著要肉。摩西對耶和華說這擔子太重，他獨自擔當不起，甚至求神立時殺了他；神的回應是叫他招聚七十個長老，把靈分賜他們，和他同當重任。章末神颳風帶來鵪鶉，肉還在百姓牙齒之間，災殃就臨到了他們。',
        outline:[
          {nodes:'1-3節', text:'百姓發怨言，耶和華的火在他們中間焚燒，直燒到營的邊界；百姓向摩西哀求，摩西祈求耶和華，火就熄了。那地方叫做他備拉。'},
          {nodes:'4-15節', text:'閒雜人大起貪慾，以色列人哭號要肉，想起在埃及吃的魚、黃瓜、西瓜。摩西對耶和華說：「管理這百姓的責任太重了，我獨自擔當不起。」接著求神立時將他殺了。'},
          {nodes:'16-30節', text:'耶和華叫摩西招聚七十個長老到會幕前，把降於他身上的靈分賜他們，「免得你獨自擔當」。伊利達、米達在營裡說預言，約書亞要摩西禁止，摩西說：「惟願耶和華的百姓都受感說話！」 ✦'},
          {nodes:'31-35節', text:'有風從耶和華那裡颳起，把鵪鶉颳到營的四圍，百姓終日終夜捕取。肉還沒嚼爛，耶和華用最重的災殃擊殺了他們；那地方叫做基博羅‧哈他瓦。'}
        ],
        focus:'今天聚焦在14-17節：摩西說他獨自擔當不起，神的回應是讓七十個人和他同當。',
        hard:[
          '7-9節是插進來的說明，講嗎哪的樣子和做法；讀完接回第10節，摩西聽見百姓在帳棚門口哭號，故事就接上了。',
          '第15節摩西說：「求你立時將我殺了，不叫我見自己的苦情。」經文照實記下這句話，接著16-17節，神叫他招聚七十個長老，「免得你獨自擔當」。如果你正撐不住，可以找教會的輔導同工談談。',
          '第33節的災殃讀起來很重。經文自己給的理由寫在第20節：「因為你們厭棄住在你們中間的耶和華」。讀到這裡，抓住這一句就好。'
        ]
      },
      verse:'「我要在那裡降臨，與你說話，也要把降於你身上的靈分賜他們，他們就和你同當這管百姓的重任，免得你獨自擔當。」',
      verseRef:'—— 民數記 11:17',
      scene:'以色列人離開西奈才不久，營裡就開始抱怨。有人想念埃及的魚和黃瓜，家家戶戶在帳棚門口哭著要肉。摩西聽著這些哭聲，對神說出很重的話：這擔子太重，他一個人擔不起。神的回答是：招聚七十個長老，到會幕前和他一同站立。',
      q:'摩西在14節說：「管理這百姓的責任太重了，我獨自擔當不起。」神的回應，是讓七十個人和他同當。你現在手上，有沒有一份擔子，讓你也想說這句話？',
      choices:[
        {k:'A', text:'有。這陣子有一件事一直壓著我，常常覺得只有我一個人在撐'},
        {k:'B', text:'我停在神的回應：擔子沒有拿走，是多了七十個人一起扛。我在想我的擔子能不能分'},
        {k:'C', text:'我現在還好，手上的事有人跟我一起分，沒有到擔不起'},
        {k:'D', text:'老實說有，但我不習慣講出來，也不知道能跟誰說'}
      ],
      responses:{
        A:'14節摩西說的就是這句：「管理這百姓的責任太重了，我獨自擔當不起。」15節接著還有一句，經文也照樣記下來。神接下去回答的是16-17節：招聚七十個長老，把靈分賜他們，「免得你獨自擔當」——擔子沒有拿走，是有人一起擔。今天可以學摩西照實說一次：用你自己的話，把這件事跟神說，不必修飾。如果它已經壓到你喘不過氣，也找一個信得過的人說，教會的輔導同工也可以。',
        B:'17節神說的是「他們就和你同當這管百姓的重任」——同當，不是換人來當。25節寫靈分賜那七十個長老；26節連沒有到會幕去的伊利達、米達，靈也停在他們身上。今天想一個名字就好：你手上那件事，有沒有哪一小塊，是可以請這個人一起扛的？',
        C:'16節神叫摩西招聚的七十個人，是「你所知道作百姓的長老和官長的」——摩西本來就認得的人。今天傳一句話給那個人：「這陣子有你一起扛，謝謝你。」',
        D:'摩西在11-15節一口氣說了很多，從「你為何苦待僕人」一直說到最重的那一句，經文把這些話都記下來了。今天不必講給任何人聽。如果願意，只問自己一句：要是真的說出口，我的第一句會是什麼？知道就好，不用說。'
      },
      reflectionTitle:'同當重任',
      reflection:'民數記第十一章，以色列人才離開西奈不久，營裡就起了怨言：先是火燒到營的邊界，後來閒雜人大起貪慾，百姓在帳棚門口哭著要肉，想念埃及的魚和黃瓜。摩西對耶和華說：「管理這百姓的責任太重了，我獨自擔當不起。」甚至求神立時將他殺了。神的回應是叫他招聚七十個長老，把降於他身上的靈分賜他們，「他們就和你同當這管百姓的重任，免得你獨自擔當」。後來伊利達、米達在營裡說預言，約書亞要摩西禁止，摩西卻說：「惟願耶和華的百姓都受感說話！」章末的鵪鶉和災殃，經文給的理由寫在第20節：百姓厭棄住在他們中間的耶和華。\n\n你現在扛著的事裡，哪一件最像摩西說的「我獨自擔當不起」？如果有幾個人能和你一同站在那件事旁邊，你希望是誰？寫下來就好。',
      baseItem:{emoji:'🧑‍🤝‍🧑', name:'和你一同站立', desc:'「你從以色列的長老中招聚七十個人，就是你所知道作百姓的長老和官長的，到我這裡來，領他們到會幕前，使他們和你一同站立。」', slot:'bg'},
      bonusItem:{emoji:'🗣️', name:'都受感說話', desc:'「惟願耶和華的百姓都受感說話！願耶和華把他的靈降在他們身上！」', slot:'body'}
},
  {
      chapter:'NUM12', sceneEmoji:'⏳', readTime:3,
      guide:{
        intro:'摩西娶了古實女子，米利暗和亞倫就毀謗他，說：「難道耶和華單與摩西說話，不也與我們說話嗎？」（2 節）耶和華在會幕門口責問他們，然後「向他們二人發怒而去」（9 節）。雲彩一挪開，米利暗長了大痲瘋。摩西哀求神醫治她，神說要把她在營外關鎖七天。讀到第10節若想起自己或家人的病：這一節記的是米利暗那一次，不是用來解釋其他人為什麼生病。',
        outline:[
          {nodes:'1-3節', text:'摩西娶了古實女子，米利暗和亞倫就毀謗他，質疑耶和華是不是只與摩西說話。這話耶和華聽見了。第3節插了一句：摩西為人極其謙和。'},
          {nodes:'4-9節', text:'耶和華在雲柱中降臨，站在會幕門口，召亞倫和米利暗：對別的先知，他在異象、在夢中說話；對摩西，卻是「面對面說話」。「你們毀謗我的僕人摩西，為何不懼怕呢？」（8 節）「耶和華就向他們二人發怒而去。」（9 節）'},
          {nodes:'10-14節', text:'雲彩從會幕上挪開，米利暗長了大痲瘋。亞倫求摩西，摩西哀求耶和華：「神啊，求你醫治她！」神說要把她在營外關鎖七天，「然後才可以領她進來」。'},
          {nodes:'15-16節', text:'米利暗在營外關了七天，全營等她被領進來，才從哈洗錄起行，在巴蘭的曠野安營。 ✦'}
        ],
        focus:'今天聚焦在第15節：米利暗在營外七天，整個營也停了七天。',
        hard:[
          '長大痲瘋的只有米利暗，亞倫沒有，第9節卻寫耶和華「向他們二人發怒」——讀起來不對等。經文沒有說為什麼，這裡也不替它找理由。',
          '第1節的「古實女子」是誰，這章沒有多寫；往下的重點在第2節那句話，不在她是誰。',
          '第10節的大痲瘋，記的是這一次、米利暗身上的事，不能搬到自己或身邊人的病上，當成生病的原因。第14節「吐唾沫在她臉上」是神拿來說「蒙羞七天」的比方，讀到會刺；同一節神接著說的，是七天之後「才可以領她進來」。'
        ]
      },
      verse:'「於是米利暗關鎖在營外七天。百姓沒有行路，直等到把米利暗領進來。」',
      verseRef:'—— 民數記 12:15',
      scene:'哈洗錄的營地。米利暗在營外，你在營裡的人群中。',
      q:'全營停下來等一個人。讀到這裡，你心裡最接近哪一種？',
      choices:[
        {k:'A', text:'我比較停在第13節：被毀謗的是摩西，他卻先替米利暗求'},
        {k:'B', text:'換成是我，七天等不下去，會想先往前走'},
        {k:'C', text:'我想起有一次，也有人停下來等過我'},
        {k:'D', text:'等就等吧，一起走的人，本來就是等齊了再走'}
      ],
      responses:{
        A:'第13節只有一句：「神啊，求你醫治她！」被毀謗的是摩西，他開口說的卻是替她求，而且就這麼短。',
        B:'第15節寫的是「百姓沒有行路」，沒有記誰等得不耐煩、誰等得甘心。想先往前走的人，那七天也還在營裡。神啊，七天對我來說很長。',
        C:'第14節神說的是七天，「然後才可以領她進來」。你想起的那一次，等你的是誰？他等了多久？有人會為等過自己的那個人，向神說一聲謝謝。',
        D:'第15節寫「直等到把米利暗領進來」。等齊了才起行的那群人裡，也有她。'
      },
      reflectionTitle:'等齊再走',
      reflection:'米利暗被領進來以後，百姓才起行（16 節）。\n\n有沒有一段路，是你停下來等過別人，或別人停下來等過你？寫下那個人的名字，或那一段日子就夠了。',
      baseItem:{emoji:'🤲', name:'摩西的哀求', desc:'「於是摩西哀求耶和華說：『神啊，求你醫治她！』」', slot:'hat'},
      bonusItem:{emoji:'🧭', name:'從哈洗錄起行', desc:'「以後百姓從哈洗錄起行，在巴蘭的曠野安營。」', slot:'bg'}
  },
  {
      chapter:'NUM13', sceneEmoji:'🔭', readTime:4,
      guide:{
        intro:'神吩咐摩西，從每個支派打發一位族長去窺探迦南地。十二個人走了四十天，帶回一掛要兩個人用槓抬的葡萄。他們在加低斯向摩西、亞倫和全會眾回報：那地「果然是流奶與蜜之地」，然而民強壯、城邑堅固。迦勒說要立刻上去，同去的人說不能上去，有探子還報惡信。',
        outline:[
          {nodes:'1-16節', text:'耶和華吩咐打發人窺探迦南地，每個支派一位族長，十二個名字一一列出。迦勒屬猶大支派（6節）；何希阿屬以法蓮支派，摩西稱他為約書亞（16節）。'},
          {nodes:'17-24節', text:'摩西吩咐他們看那地好壞、民強弱，並放開膽量帶些果子回來。他們到了希伯崙和以實各谷，砍下一掛兩個人用槓抬的葡萄。'},
          {nodes:'25-29節', text:'過了四十天，他們回到加低斯回報：那地「果然是流奶與蜜之地」；然而住那地的民強壯，城邑堅固寬大，還看見亞衲族的人。第29節點了五個民族的名字。'},
          {nodes:'30-33節', text:'迦勒說：「我們足能得勝。」同去的人說不能上去；探子中有人向以色列人報惡信，說他們看自己「就如蚱蜢一樣」。 ✦'}
        ],
        focus:'今天聚焦在30–31節：同一趟路回來，迦勒和同去的人說的不一樣。',
        hard:[
          '4-15節是十二個支派的名單。後面開口說話的迦勒在第6節；第8節的何希阿，第16節說摩西稱他為約書亞。',
          '27-33節不是一個人在說話：27-29節是回報，30節是迦勒，31節是同去的人，32-33節是探子中有人說的。'
        ]
      },
      verse:'「迦勒在摩西面前安撫百姓，說：『我們立刻上去得那地吧！我們足能得勝。』」',
      verseRef:'—— 民數記 13:30',
      scene:'加低斯的營裡，十二個人站在摩西、亞倫和全會眾面前，果子就在大家眼前。你不是被打發去的人，你在人群裡聽。',
      q:'聽他們一個接一個說話，哪一句最先進到你耳朵裡？',
      choices:[
        {k:'A', text:'第30節迦勒說「我們立刻上去得那地吧」——他在摩西面前開口了'},
        {k:'B', text:'老實說，我聽到一半就分心了，沒有哪一句特別停在我耳朵裡'},
        {k:'C', text:'第27節「果然是流奶與蜜之地」——而且果子就擺在眼前'},
        {k:'D', text:'第28節的「然而」——城邑堅固寬大，還有亞衲族的人'}
      ],
      responses:{
        A:'第30節寫迦勒「在摩西面前安撫百姓」，然後才說那兩句話。他和其他十一人一樣，是被打發去的族長，走了同一趟四十天的路。',
        B:'27-33節是好幾個人輪流開口，七節裡的話一句接著一句，滑過去並不奇怪。',
        C:'第27節回報的第一句，就說那地「果然是流奶與蜜之地」，接著說：「這就是那地的果子。」',
        D:'這個「然而」，和前面的「果然是流奶與蜜之地」，出自同一份回報、同一群人的口。聽到「然而」的那一刻，你心裡先浮上來的是什麼？'
      },
      reflectionTitle:'同一趟路',
      reflection:'如果你是那天站在營裡聽的人，最想問他們其中哪一個人一個問題？有沒有哪一個問題，你想直接拿去問神？',
      baseItem:{emoji:'🍇', name:'一掛葡萄', desc:'「他們到了以實各谷，從那裡砍了葡萄樹的一枝，上頭有一掛葡萄，兩個人用槓抬著，又帶了些石榴和無花果來。」', slot:'hand'},
      bonusItem:{emoji:'🦺', name:'放開膽量', desc:'「你們要放開膽量，把那地的果子帶些來。」', slot:'body'}
  },
  {
      chapter:'NUM14', sceneEmoji:'🌒', readTime:4,
      guide:{
        intro:'探子回來那一夜，全會眾哭號，說要另立首領回埃及。摩西替他們求，神赦免了他們；但這一代二十歲以外、向神發怨言的人不得進那地：「你們的屍首必倒在這曠野」（29節），「你們的兒女必在曠野飄流四十年，擔當你們淫行的罪」（33節）。報惡信的探子遭瘟疫死了。這一代只有迦勒和約書亞能進去。後來百姓認了罪要上山，摩西說「不要上去」（42節），他們還是上去，被殺退。讀到40-45節若想起自己錯過的事：這段寫的是那天那一群人上山，不是給你的定論。',
        outline:[
          {nodes:'1-10節', text:'全會眾哭了一夜，向摩西、亞倫發怨言，要立一個首領回埃及。約書亞和迦勒撕裂衣服，說那地極美，「有耶和華與我們同在，不要怕他們！」（9節）會眾說要拿石頭打死他們二人，耶和華的榮光就在會幕中顯現。'},
          {nodes:'11-25節', text:'耶和華說要用瘟疫擊殺這百姓，叫摩西的後裔成為大國。摩西為神的名、照神自己說過的話，求神赦免這百姓；耶和華說「我照著你的話赦免了他們」（20節），但藐視他的人一個也不得看見那地，惟獨迦勒「另有一個心志」（24節），要被領進去。 ✦'},
          {nodes:'26-38節', text:'「你們的屍首必倒在這曠野」（29節），二十歲以外向神發怨言的不得進那地；他們說要被擄掠的婦人孩子，神必領進去。按窺探的四十日，一年頂一日，要擔當罪孽四十年。報惡信的探子遭瘟疫，死在耶和華面前；探子中只有約書亞和迦勒存活。'},
          {nodes:'39-45節', text:'百姓很悲哀，清早說「我們有罪了」（40節），要上山去。摩西說不要上去，「耶和華不在你們中間」（42節）；他們還是上了山頂，約櫃和摩西沒有出營，結果被亞瑪力人和迦南人殺退，直到何珥瑪。'}
        ],
        focus:'今天聚焦在13-20節：神說要擊殺這百姓，摩西開口替他們求。',
        hard:[
          '這章讀起來很重：29-35節說這一代的屍首要倒在曠野、兒女要在曠野飄流四十年，37節報惡信的探子遭瘟疫。經文照實寫，不必替它找輕一點的說法；同一段的30-31節也寫了誰會被領進去。',
          '18節「自父及子，直到三、四代」是摩西求赦免時引神自己說過的話（17節「照你所說過的話說」），同一句前面是「耶和華不輕易發怒，並有豐盛的慈愛」。33節也說兒女要「擔當你們淫行的罪」，而31節說到這一代的婦人孩子，神「必把他們領進去」。這裡不展開這兩處的神學，也不拿它們去解釋任何一家的事。',
          '40-45節百姓說「我們有罪了」，上山卻被殺退，容易讀成認錯也沒用。41-43節摩西給的理由是這次違背了命令，「耶和華不在你們中間」（42節）。這段記的是那一天違背命令上山的那一群人，不是一條錯過一次就永遠進不去的規則。'
        ]
      },
      verse:'「耶和華說：『我照著你的話赦免了他們。』」',
      verseRef:'—— 民數記 14:20',
      scene:'全會眾喊著要拿石頭打死約書亞和迦勒。忽然，耶和華的榮光在會幕中向眾人顯現。',
      q:'全會眾鬧了一整夜，摩西在13-19節開口求，20節神只回了一句：「我照著你的話赦免了他們。」一句話被聽見了。讀到這一段，哪一句最接近你？',
      choices:[
        {k:'A', text:'我有一句話跟神說了很久，到現在都不確定他有沒有聽見'},
        {k:'B', text:'我記得有一次，很清楚知道自己說的話被神聽見了'},
        {k:'C', text:'老實說，這章後面很重，讀完我想不到要替誰開口'},
        {k:'D', text:'我停在12節：神說要叫摩西的後裔成為大國，摩西卻沒接這句話，一開口就在講這百姓'}
      ],
      responses:{
        A:'摩西開口的時候，也不是拿自己的把握當根據。17節他說「照你所說過的話說」，18節引的是神自己說過的話，19節求的是「好像你從埃及到如今常赦免他們一樣」。今天不用先證明那句話有沒有被聽見，可以照18節前半再說一次：「耶和華不輕易發怒，並有豐盛的慈愛」，後面接上你說了很久的那句話，說一次就好。',
        B:'20節神回答得很短：「我照著你的話赦免了他們。」接著21-23節，經文也照實寫了後面的事，這一章沒有把被聽見寫成什麼事都不會再發生。你記得的那一次，今天寫下來：那天你說了什麼、怎麼知道被聽見了，兩句就好，留給自己看。',
        C:'29-38節是這一章最重的部分，經文照實寫，沒有放輕。在那之前，20節先寫了一句：「我照著你的話赦免了他們。」今天什麼都不必想出來，只把20節讀一遍；如果想說什麼，跟神說一句：這章我讀得很重，也可以。',
        D:'12節神說「叫你的後裔成為大國，比他們強勝」，13節摩西一開口卻是「埃及人必聽見這事」。從13到19節，他講的是神的名、神說過的話、這百姓；對12節那個提議，經文沒有記他回應。今天問自己一句：有沒有一群人，是我其實可以不管、卻還是會替他們說話的？寫下他們是誰就好，不用急著做什麼。'
      },
      reflectionTitle:'領進去',
      reflection:'民數記第十四章是曠野路上很重的一夜。探子回來，全會眾哭號，說「我們的妻子和孩子必被擄掠」，要另立首領回埃及，還要拿石頭打死說那地極美的約書亞和迦勒。摩西替百姓求，耶和華說「我照著你的話赦免了他們」；但這一代從二十歲以外發怨言的人不得進那地，要在曠野四十年，只有迦勒和約書亞能進去。他們那一夜最怕的事，神在31節回答：「我必把他們領進去」。\n\n如果把你現在最怕的一件事寫下來，它會是什麼？今天只寫下它的名字就好，不用急著替它找答案。',
      baseItem:{emoji:'🧣', name:'常赦免的大慈愛', desc:'「求你照你的大慈愛赦免這百姓的罪孽，好像你從埃及到如今常赦免他們一樣。」', slot:'body'},
      bonusItem:{emoji:'🛡️', name:'有耶和華同在', desc:'「有耶和華與我們同在，不要怕他們！」', slot:'hat'}
},
  {
  chapter:'NUM15', sceneEmoji:'⛺', readTime:4,
  guide:{
    intro:'探子事件之後，以色列人還在曠野，神卻先說「你們到了我所賜給你們居住的地」（2節）以後怎麼獻祭，本地人和同居的外人「都歸一例」（15節）。接著是誤犯和擅敢的條例：誤犯的，祭司贖罪，「他就必蒙赦免」（28節）；擅敢行事的，「必從民中剪除」（30節）。這兩種條例這裡只照著讀，不拿來判斷自己是哪一種。有人在安息日撿柴，耶和華吩咐「全會眾要在營外用石頭把他打死」（35節），會眾就照著辦了。最後是衣服邊上的繸子。',
    outline:[
      {nodes:'1-21節', text:'獻祭的條例，開頭都是「你們到了我所賜給你們居住的地」之後要做的事：素祭、奠祭的分量，本地人和同居的外人「都歸一例」，以及用初熟的麥子磨麵獻舉祭。'},
      {nodes:'22-31節', text:'全會眾誤行、一個人誤犯，祭司要贖罪，「必蒙赦免」；30-31節是擅敢行事、藐視耶和華言語的人，「必從民中剪除」。'},
      {nodes:'32-36節', text:'以色列人在曠野的時候，有一個人在安息日撿柴，被帶到摩西、亞倫並全會眾那裡，先收在監內，因為「當怎樣辦他，還沒有指明」。耶和華吩咐之後，全會眾將他帶到營外，用石頭打死他。'},
      {nodes:'37-41節', text:'耶和華吩咐摩西：叫以色列人在衣服邊上做繸子，在底邊的繸子上釘一根藍細帶子，好叫他們看見就記念。最後一節說「我是耶和華－你們的神，曾把你們從埃及地領出來」。 ✦'}
    ],
    focus:'今天聚焦在37-41節：神給人一個看得見的記號。',
    hard:[
      '32-36節讀起來很重。經文只寫了發生什麼、耶和華怎麼吩咐、會眾怎麼辦，沒有多一句解釋。這一章沒有告訴我們今天的安息日該怎麼守，讀的時候不必急著往今天套。',
      '22-31節是條例本身：全會眾誤行、一個人誤犯，祭司贖罪就「必蒙赦免」；30-31節說的是擅敢行事、藐視耶和華言語的人。照它寫的讀就好，不拿來檢查自己屬於哪一種。',
      '1-21節細麵、油、酒的分量不用記；抓住一件事：本地人和同居的外人，用的是同一個條例。'
    ]
  },
  verse:'「你們佩帶這繸子，好叫你們看見就記念遵行耶和華一切的命令，不隨從自己的心意、眼目行邪淫，像你們素常一樣；」',
  verseRef:'—— 民數記 15:39',
  scene:'曠野的營裡，耶和華吩咐摩西告訴以色列人：世世代代要在衣服邊上做繸子，底邊的繸子上再釘一根藍細帶子。',
  q:'讀完這一章，哪一處讓你停了一下？',
  choices:[
    {k:'A', text:'32-36節那一段我讀了好幾遍，卡在那裡，後面沒讀進去'},
    {k:'B', text:'「看見就記念」這件事我已經在做了——我有自己的記號，看到就會想起來'},
    {k:'C', text:'41節「我是耶和華－你們的神」連說兩次——前面講了那麼多規定，最後停在這句'},
    {k:'D', text:'要「看見就記念」，可是我的問題常常是看見了，也滑過去了'}
  ],
  responses:{
    A:'32-36節記的是經過：那人先收在監內，因為「當怎樣辦他，還沒有指明」；耶和華吩咐了，會眾才照著辦。經文沒有多寫一句解釋。讀了好幾遍還卡著，就讓它先卡著。',
    B:'38節的記號不是收起來的東西，是做在衣服邊上、穿在身上帶著走的。你的那個記號長什麼樣子、放在哪裡，只有你知道。',
    C:'41節頭尾都是「我是耶和華－你們的神」，中間是「曾把你們從埃及地領出來，要作你們的神」。前面許多條例，最後停在他是誰、他做過什麼。耶和華啊，叫我記得你是誰。',
    D:'39節的順序是：佩帶、看見、就記念。記念，是從一個看得見的東西開始的。有人會把這件事直接告訴神：我常常看見了，也滑過去。'
  },
  reflectionTitle:'記號',
  reflection:'有沒有一樣東西，是你每天都會看到、能把你帶回到神是誰這件事上的？可以是一個字、一個物件，或一段固定走的路。先想想你現在最常看到的是什麼，它提醒你什麼。',
  baseItem:{emoji:'🧵', name:'衣邊的繸子', desc:'「你吩咐以色列人，叫他們世世代代在衣服邊上做繸子，又在底邊的繸子上釘一根藍細帶子。」', slot:'body'},
  bonusItem:{emoji:'🌄', name:'從埃及出來的路', desc:'「我是耶和華－你們的神，曾把你們從埃及地領出來，要作你們的神。」', slot:'hand'}
},
  {
      chapter:'NUM16', sceneEmoji:'♨️', readTime:5,
      guide:{
        intro:'利未人可拉，和呂便人大坍、亞比蘭，帶著二百五十個首領聚集攻擊摩西、亞倫：「你們擅自專權！」（3節）摩西俯伏在地，叫他們明天拿香爐到耶和華面前。大坍、亞比蘭「帶著妻子、兒女、小孩子」站在帳棚門口（27節），地就開了口，把他們連同家眷吞下去。經文沒有說那些孩子做了什麼，讀的時候不必替他們補上罪名。又有「火從耶和華那裡出來」，燒滅了獻香的二百五十人（35節）。第二天，全會眾向摩西、亞倫發怨言，瘟疫發作，死了一萬四千七百人（49節）。',
        outline:[
          {nodes:'1-11節', text:'可拉一黨和二百五十個首領聚集攻擊摩西、亞倫，說：「你們擅自專權！」（3節）摩西聽見就俯伏在地，說到了早晨，耶和華必指示「誰是屬他的」（5節）；叫他們明天拿香爐來，在耶和華面前盛火加香。'},
          {nodes:'12-15節', text:'摩西打發人去召大坍、亞比蘭，他們說：「我們不上去！」（12節）「摩西就甚發怒」（15節），對耶和華說：「求你不要享受他們的供物。」'},
          {nodes:'16-35節', text:'眾人各拿香爐站在會幕門前，耶和華對摩西、亞倫說，要他們離開這會眾，好「在轉眼之間把他們滅絕」（21節）。摩西、亞倫俯伏在地：「一人犯罪，你就要向全會眾發怒嗎？」（22節）會眾離開那幾座帳棚的四圍；地開了口，把大坍、亞比蘭和他們的家眷，連同屬可拉的人丁、財物都吞下去，他們「活活地墜落陰間」（33節）。又有火燒滅了獻香的二百五十人。'},
          {nodes:'36-40節', text:'以利亞撒把那些銅香爐撿起來，錘成片子包壇，給以色列人作紀念。'},
          {nodes:'41-50節', text:'第二天全會眾發怨言：「你們殺了耶和華的百姓了。」（41節）瘟疫發作。摩西叫亞倫拿香爐快快到會眾那裡；亞倫跑到會中，為百姓贖罪，「站在活人死人中間」（48節），瘟疫就止住了。遭瘟疫死的共有一萬四千七百人。 ✦'}
        ],
        focus:'今天聚焦在第46-48節：摩西叫亞倫拿著香爐，快快到會眾那裡去。',
        hard:[
          '這章讀起來很重。第27節寫大坍、亞比蘭「帶著妻子、兒女、小孩子」站在帳棚門口，第32節地吞下的是「他們和他們的家眷」；第35節火燒滅二百五十人，第49節遭瘟疫死的有一萬四千七百人。經文沒有說那些孩子做了什麼，讀的時候不必替他們補上罪名，也不必急著替這件事找一個解釋。',
          '可拉一家後來的事，民數記第26章第11節另外記了一句：「然而可拉的眾子沒有死亡。」這裡只提出處，不把兩章對起來讀。',
          '人名多，其實是兩群人：1-11節主要是摩西對可拉一黨說話；12-15節是大坍、亞比蘭，他們不肯上來，後來站在自己的帳棚門口（25-27節）。第1節的安，在這章只出現這一次。第3節可拉說的那句話怎麼看，這裡不替你下判斷，也不拿這一章去評斷今天教會裡的任何人。'
        ]
      },
      verse:'「他站在活人死人中間，瘟疫就止住了。」',
      verseRef:'—— 民數記 16:48',
      scene:'第二天，雲彩蓋住會幕，耶和華的榮光又顯現了。摩西和亞倫來到會幕前，伏在地上。',
      q:'亞倫「跑到會中」，為百姓加上香（47節）。他是替別人跑進去的。現在你心裡，有沒有一個人，是你想替他向神開口的？',
      choices:[
        {k:'A', text:'有，可是我不太確定，替別人開口到底有沒有用'},
        {k:'B', text:'有，其實我已經替一個人禱告一陣子了，只是沒跟誰說'},
        {k:'C', text:'老實說，我現在連替自己開口都很難，更不用說替別人'},
        {k:'D', text:'我想到的是一個讓我受過傷的人，我不確定要不要替他開口'}
      ],
      responses:{
        A:'第47節亞倫跑到會中的時候，「瘟疫在百姓中已經發作了」，他還是加上香。這幾節記的是他去了、站在那裡，沒有記他出發前想通了什麼。',
        B:'第22節摩西、亞倫俯伏在地，替全會眾問了一句；到了章末，他們又俯伏一次，亞倫還跑進會中。替同一群人開口、奔走，這章裡不只一回。',
        C:'亞倫跑進會中時，手上拿的是一個香爐（47節）。開不了口，不用勉強替誰開口。神啊，我現在很難開口。',
        D:'第15節，大坍、亞比蘭不肯上來，「摩西就甚發怒」，對耶和華說：「求你不要享受他們的供物。」這句話經文照樣留著。你不必替讓你受傷的人開口，要不要，也不必現在決定。'
      },
      reflectionTitle:'站在中間',
      reflection:'亞倫跑進去時，瘟疫已經發作了。有一個人或一個地方，是你想帶著一點什麼站進去的嗎？寫下名字就好，寫不出來也可以。想對神說，可以從這句開始：我把心裡掛著的，帶到你面前。',
      baseItem:{emoji:'🏃', name:'跑到會中', desc:'「亞倫照著摩西所說的拿來，跑到會中，不料，瘟疫在百姓中已經發作了。」', slot:'bg'},
      bonusItem:{emoji:'🌌', name:'萬人之靈的神', desc:'「摩西、亞倫就俯伏在地，說：『神，萬人之靈的神啊，一人犯罪，你就要向全會眾發怒嗎？』」', slot:'hat'}
  },
  {
  chapter:'NUM17', sceneEmoji:'🌰', readTime:3,
  guide:{
    intro:'百姓的怨言還沒止息。耶和華吩咐摩西，十二支派各取一根杖，名字寫在杖上，亞倫的名字寫在利未的杖上，存在法櫃前。第二天，只有亞倫的杖發了芽、開了花、結了熟杏；耶和華說把它留在法櫃前，「給這些背叛之子留作記號」，好使怨言止息、免得他們死亡。章末，百姓說：「我們死啦！我們滅亡啦！都滅亡啦！」那是他們的害怕，這章就停在那裡。',
    outline:[
      {nodes:'1-5節', text:'耶和華吩咐：每支派取一根杖，共十二根，各人的名字寫在各人的杖上，亞倫的名字寫在利未的杖上；杖存在會幕內法櫃前。'},
      {nodes:'6-7節', text:'首領們各把杖交給摩西，亞倫的杖也在其中，摩西把杖存在法櫃的帳幕內，在耶和華面前。'},
      {nodes:'8-11節', text:'第二天，亞倫的杖發芽、生花苞、開花、結熟杏；摩西把杖拿出來給眾人看，各首領拿回自己的杖，亞倫的杖還放在法櫃前，「給這些背叛之子留作記號」，好使怨言止息、免得他們死亡。 ✦'},
      {nodes:'12-13節', text:'以色列人對摩西說：「我們死啦！我們滅亡啦！」並說凡挨近耶和華帳幕的是必死的。這章就停在他們的話上。'}
    ],
    focus:'今天聚焦在第8節：同一根杖，一夜之間發芽、生花苞、開花、結熟杏。',
    hard:[
      '第2-3節的十二根杖：每支派一根，利未那根寫的是亞倫的名字。誰的杖是哪一根不用記，只要看第8節那一根。',
      '第12-13節百姓的話很急，也是這章最後的聲音。讀到這裡停一下就好，不用急著替這段話找結論。',
      '杖發芽是耶和華對那一次怨言所給的記號（5、10節）。'
    ]
  },
  verse:'「第二天，摩西進法櫃的帳幕去。誰知利未族亞倫的杖已經發了芽，生了花苞，開了花，結了熟杏。」',
  verseRef:'—— 民數記 17:8',
  scene:'十二根杖放進帳幕，擺在法櫃前，過了一夜。',
  q:'讀完這一章，哪一處讓你停下來？',
  choices:[
    {k:'A', text:'第8節四樣東西——芽、花苞、花、熟杏——一夜之間都在同一根杖上'},
    {k:'B', text:'老實說，十二根杖、發芽開花，這章讀完我沒什麼特別的感覺'},
    {k:'C', text:'我手上有一件事，看起來早就乾了、沒什麼指望，讀到這根杖，我多看了它一眼'},
    {k:'D', text:'第12-13節「我們死啦！我們滅亡啦！」——百姓那種害怕，我讀得出來'}
  ],
  responses:{
    A:'第8節把四樣東西放在同一句裡：發了芽，生了花苞，開了花，結了熟杏。通常這四樣是一季一季慢慢來的，經文寫的卻是「第二天」。',
    B:'沒什麼特別的感覺，也可以。這章前面大多是安排杖的指示，要走到第8節才有動靜。如果只留一處，就留這一句：「亞倫的杖已經發了芽」。',
    C:'第8節沒有寫那根杖用了什麼辦法，只寫摩西第二天進去，「誰知」杖已經發了芽。你手上那件事，不用急著處理，也不用替它找指望。',
    D:'第13節百姓又說：「凡挨近耶和華帳幕的是必死的。」章就停在他們的問句上，經文沒有寫摩西怎麼回答。如果你也怕靠近神，可以向神說一句：我有點怕。'
  },
  reflectionTitle:'一夜開花',
  reflection:'發芽、生花苞、開花、結熟杏，哪一個詞最像你現在的一件事？不用寫理由，一句就好。',
  baseItem:{emoji:'🪴', name:'存在面前的杖', desc:'「摩西就把杖存在法櫃的帳幕內，在耶和華面前。」', slot:'hand'},
  bonusItem:{emoji:'🎪', name:'相會之處', desc:'「你要把這些杖存在會幕內法櫃前，就是我與你們相會之處。」', slot:'hat'}
},
  {
      chapter:'NUM18', sceneEmoji:'🌾', readTime:4,
      guide:{
        intro:'上一章亞倫的杖發了芽，這一章神直接對亞倫說話：祭司和利未人各看守會幕的哪一部分，外人不可挨近，7節說「凡挨近的外人必被治死」；以色列人獻上的供物，哪些歸亞倫和他的子孫。接著神說，亞倫在以色列人境內「不可有產業」，「我就是你的分」（20節）。後半章交代利未人領十分之一、再交出一份，是當時以色列的分法，今天怎麼應用，這裡不談。',
        outline:[
          {nodes:'1-7節', text:'耶和華對亞倫說：他和兒子要一同擔當聖所與祭司職任的責任，利未人與他們聯合，在帳幕前供職、看守會幕；外人不可挨近。利未人是從以色列人中揀選出來歸耶和華、給祭司作賞賜的，為要辦理會幕的事。'},
          {nodes:'8-19節', text:'以色列人獻給耶和華的舉祭、至聖的供物、初熟之物、頭生的，都歸給亞倫和他的子孫當作永得的分；頭生的人和不潔淨的牲畜，要贖出來。最後一句說這是「永遠的鹽約」。'},
          {nodes:'20-24節', text:'耶和華對亞倫說：你在以色列人的境內不可有產業，在他們中間也不可有分，我就是你的分、是你的產業。接著說，以色列人出產的十分之一，賜給利未的子孫為業，酬他們辦會幕事的勞。 ✦'},
          {nodes:'25-32節', text:'耶和華吩咐摩西對利未人說：你們從以色列人所取的十分之一，要再從中取十分之一作舉祭獻給耶和華，歸給祭司亞倫；其餘的你們和家屬隨處可以吃，是酬你們在會幕裡辦事的勞。'}
        ],
        focus:'今天聚焦在20節：亞倫沒有地，神說：「我就是你的分」。',
        hard:[
          '8-19節是一長串供物清單。讀到每一句最後都是「歸給你」「歸與你」，知道這些是給亞倫和他的子孫的，記這一點就好。',
          '3節、22節也說到挨近的後果：「免得他們和你們都死亡」「免得他們擔罪而死」；5節說看守會幕是為了「免得忿怒再臨到以色列人」。讀起來很重；經文給的理由就是這幾個「免得」，不必再往外推。',
          '21-32節的十分之一有兩層：以色列人給利未人，利未人再從中取十分之一給祭司。這一章交代的是當時以色列怎麼分、怎麼交，今天怎麼應用這裡不談，也不用算數字。'
        ]
      },
      verse:'「你在以色列人的境內不可有產業，在他們中間也不可有分。我就是你的分，是你的產業。」',
      verseRef:'—— 民數記 18:20',
      scene:'會幕立在營地中間。這一次，神開口的對象是亞倫。',
      q:'讀完這一章，哪一處讓你停了一下？',
      choices:[
        {k:'A', text:'我現在的日子算穩，20節這句話讀起來比較像別人的事，沒有特別貼著我'},
        {k:'B', text:'1、8、20節都是神直接對亞倫說話——從職責、供物，到沒有產業，都是他親口交代的'},
        {k:'C', text:'老實說，後面一層又一層的分配我讀到一半就跟不上了，沒有停在哪裡'},
        {k:'D', text:'「我就是你的分」這句我停下來了——有時候我覺得自己沒有一塊可以站穩的地方'}
      ],
      responses:{
        A:'20節是神對亞倫說的，而且是在他沒有產業的處境裡說的。日子穩的時候讀來離得遠，這很常見；經文也沒有要人先失去什麼，才讀得懂這一句。',
        B:'到25節才換成對摩西說話；在那之前，職責、供物、沒有產業，都是神對亞倫開口交代的。這一章沒有寫亞倫說了什麼，只寫神說了什麼。',
        C:'後半章在交代誰領什麼、再交給誰，一層疊一層，讀到一半停住並不少見。在這些一層一層分出去之前，20節先說了：「我就是你的分，是你的產業。」',
        D:'20節先說亞倫「不可有產業」，也「不可有分」；接著才是「我就是你的分，是你的產業」。如果你停下來的是站不穩的感覺，可以先讓它放在這句旁邊，不用急著解決。'
      },
      reflectionTitle:'我的分',
      reflection:'如果有人問你：現在你靠什麼站著？\n\n神啊，我現在靠著站的，是……\n\n第一個想到的答案，不用說得漂亮。它是你選的，還是自然就在那裡？',
      baseItem:{emoji:'🏜️', name:'沒有劃給的地', desc:'「所以我對他們說：『在以色列人中不可有產業。』」', slot:'bg'},
      bonusItem:{emoji:'🧂', name:'永遠的鹽約', desc:'「這是給你和你的後裔、在耶和華面前作為永遠的鹽約。」', slot:'hand'}
  },
  {
      // NUM19：一般章＋經文互動（排序 order，取代情境題那一格；L3 雷區，James 2026-11-21 定案，不寫 q／choices／responses）
      // 要讓玩家注意到的一件事：回到潔淨的路有起點也有走完的那一天，灑水的是「潔淨的人」，第19節說「第七天就使他成為潔淨」。
      chapter:'NUM19', sceneEmoji:'💦', readTime:3,
      guide:{
        intro:'第19章是一條潔淨條例。前半寫一隻純紅的母牛在營外焚燒，灰收起來，調做「除污穢的水」（9節）；後半寫摸了人死屍、或帳棚裡有人過世，人要七天不潔淨，再用這水回到潔淨。沒有用這水潔淨自己的，經文說「必從以色列中剪除」（13節）。這裡的不潔淨是暫時的禮儀身分：不是說陪伴死者的人有罪，也不是對死者的評價。',
        outline:[
          {nodes:'1-10節', text:'耶和華曉諭摩西、亞倫：把一隻純紅的母牛交給祭司以利亞撒，牽到營外焚燒，把香柏木、牛膝草、朱紅色線丟在火中；一個潔淨的人收起灰，存在營外潔淨的地方，為會眾調做除污穢的水。經手的人都要洗衣服，到晚上才潔淨。'},
          {nodes:'11-13節', text:'摸了人死屍的，七天不潔淨；第三天用這水潔淨自己，第七天就潔淨了。不潔淨自己的，就玷污了耶和華的帳幕。'},
          {nodes:'14-16節', text:'有人在帳棚裡過世，進那帳棚的、在帳棚裡的，連沒有紮上蓋的器皿，都七天不潔淨；在田野裡碰到的也一樣。'},
          {nodes:'17-19節', text:'回到潔淨的步驟：把除罪灰放在器皿裡、倒上活水，一個潔淨的人拿牛膝草蘸水來灑；第三天和第七天各灑一次，第七天就使他成為潔淨。 ✦'},
          {nodes:'20-22節', text:'再說一次不潔淨自己的會怎樣；連那灑水的人也要洗衣服。這要作為永遠的定例。'}
        ],
        focus:'今天聚焦在17-19節回到潔淨的步驟，停在19節「第七天就使他成為潔淨」。',
        hard:[
          '第2節「沒有殘疾」說的是那隻母牛，是對這頭牲畜的要求，不是在說人。1-10節焚燒的細節可以讀過去，抓住第9節：這灰是為了調做「除污穢的水」。',
          '11-16節最近身：如果你剛送走家人、陪過臨終的人，或工作常在醫院、喪禮，讀起來可能很近。這裡的不潔淨是禮儀上的身分，不是說你做錯了什麼，也不是對過世的人的評價；經文接著就寫第三天、第七天怎麼回來。',
          '第13節、第20節的「剪除」，經文說的是「不潔淨自己的」，不是說碰過了就被剪除。'
        ]
      },
      verse:'「第三天和第七天，潔淨的人要灑水在不潔淨的人身上，第七天就使他成為潔淨。那人要洗衣服，用水洗澡，到晚上就潔淨了。」',
      verseRef:'—— 民數記 19:19',
      scene:'第三天，一個潔淨的人拿牛膝草蘸在器皿的水中，把水灑在帳棚上，也灑在帳棚裡的人身上。到第七天，還要再灑一次。',
      interact:{
        kind:'order',
        prompt:'第17-19節寫的是：一個不潔淨的人，怎樣一步一步回到潔淨。照經文的先後，把這幾步排排看。',
        items:[
          {id:'a', text:'拿些燒成的除罪灰放在器皿裡', ref:'19:17'},
          {id:'b', text:'倒上活水', ref:'19:17'},
          {id:'c', text:'潔淨的人拿牛膝草蘸在這水中', ref:'19:18'},
          {id:'d', text:'第三天和第七天，潔淨的人要灑水', ref:'19:19'},
          {id:'e', text:'第七天就使他成為潔淨', ref:'19:19'},
          {id:'f', text:'洗衣服，用水洗澡，到晚上就潔淨了', ref:'19:19'}
        ],
        hint:'這幾步都在第17-19節。先預備水，再蘸水、灑水，最後看第19節的兩個日子，和那一天的晚上。',
        doneText:'排完你大概看見了：這條路從頭到尾寫得很清楚，有起點，也有走完的那一天。灑水的那一位，第18節、第19節都寫明是「潔淨的人」——回來的那一步，是有人帶著水，灑在他身上。第19節的說法也值得停一下：「第七天就使他成為潔淨」；到了晚上，經文再寫一次「就潔淨了」。今天把「第七天就使他成為潔淨」抄下來就好；如果你正在一段還沒走完的日子裡，不必急，先讓這一句放在你那裡。',
        skipText:'沒關係，今天先不排。這幾步寫在第17-19節，哪天想看再翻回來就好。'
      },
      reflectionTitle:'第七天',
      reflection:'第17-19節這條回來的路，你先想到哪一個：有人帶著水走向你，你曾帶著水走向別人，還是一段還在等的日子？寫一句就好。\n\n不管想到的是哪一個，都可以放在神面前。',
      baseItem:{emoji:'🫙', name:'倒上活水', desc:'「要為這不潔淨的人拿些燒成的除罪灰放在器皿裡，倒上活水。」', slot:'hand'},
      bonusItem:{emoji:'👕', name:'灑水人的衣服', desc:'「並且那灑除污穢水的人要洗衣服。」', slot:'body'}
},
  // ── 民數記 20–36（2027/1/1–1/15；2026-12-11 產批，第一批套用欄位分工）──
  // 要讓玩家注意到的一件事：摩西做錯的那一刻（20:10-11），水還是流出來了，會眾和牲畜都喝到。
  {
        chapter:'NUM20', sceneEmoji:'🪨', readTime:4,
        guide:{
          intro:'米利暗死在加低斯（1節）。會眾沒有水喝，聚集攻擊摩西、亞倫。耶和華吩咐摩西拿著杖，在會眾眼前吩咐磐石出水；摩西對眾人說「你們這些背叛的人聽我說」（10節），用杖打了磐石兩下。耶和華隨後說：「因為你們不信我，不在以色列人眼前尊我為聖」，他們必不得領這會眾進那地（12節）。這句是對摩西、亞倫說的，不必當成錯一次就被收回、套在自己身上的規則。以東王不肯讓路；到了何珥山，亞倫死在山頂，全會眾為他哀哭了三十天。',
          outline:[
            {nodes:'1-13節', text:'米利暗死在加低斯。會眾沒有水喝，聚集攻擊摩西、亞倫；兩人到會幕門口俯伏，耶和華的榮光向他們顯現（6節）。耶和華吩咐摩西拿杖，在會眾眼前吩咐磐石出水。摩西說：「你們這些背叛的人聽我說：我為你們使水從這磐石中流出來嗎？」（10節）他擊打磐石兩下，水流出來，會眾和牲畜都喝了；耶和華對摩西、亞倫說，他們必不得領這會眾進那地。這水名叫米利巴水（13節）。 ✦'},
            {nodes:'14-21節', text:'摩西差遣使者求以東王讓路，答應只走大道、喝水付價；以東王不肯，率眾出來攔阻，以色列人就轉去。'},
            {nodes:'22-29節', text:'到了何珥山，耶和華說亞倫要歸到他列祖那裡，「因為在米利巴水，你們違背了我的命」（24節）。摩西照吩咐把亞倫的聖衣給以利亞撒穿上，亞倫死在山頂；全會眾為亞倫哀哭了三十天。'}
          ],
          focus:'今天聚焦在第11節：在第12節那句重話之前，水已經流出來了。',
          hard:[
            '摩西、亞倫錯在哪裡，經文自己的說法是第12節：「因為你們不信我，不在以色列人眼前尊我為聖」。是擊打了兩下、是說話的口氣，還是那句「我為你們使水從這磐石中流出來嗎」，歷來有不同的理解，這裡不替你裁定。',
            '這章讀起來很重：米利暗死、亞倫死，摩西也聽見自己進不去。這是經文記下摩西、亞倫一生的結局，讀的時候不必把它當成做錯一次就被收回的規則，套到自己身上。',
            '14-21節的以東，是以掃的後代，所以摩西的使者稱「你的弟兄以色列人」。'
          ]
        },
        verse:'「摩西舉手，用杖擊打磐石兩下，就有許多水流出來，會眾和他們的牲畜都喝了。」',
        verseRef:'—— 民數記 20:11',
        scene:'全會眾被招聚到磐石前。摩西手裡拿著從耶和華面前取來的杖，站在眾人面前。',
        q:'第11節，杖打了兩下，水還是流出來，連牲畜都喝到了。你自己做錯一件事之後，最常停在哪一個念頭上？',
        choices:[
          {k:'A', text:'我會想弄清楚到底錯在哪一步，下次才不會再踩到'},
          {k:'B', text:'道歉、處理，然後就過去了，這對我不算太難'},
          {k:'C', text:'我會一直回放那個畫面，覺得事情都被我搞壞了'},
          {k:'D', text:'老實說，讀到摩西進不去那裡，我就讀不下去了'}
        ],
        responses:{
          A:'想弄清楚，很自然。摩西這一次，經文沒有拆成是哪一個動作；第24節在何珥山再提，也只說「在米利巴水，你們違背了我的命」。',
          B:'能處理完、往前走，那就讓它過去。道歉、處理，是做錯之後很實在的兩步，不必因為讀到這一章，再把它翻出來重算一次。',
          C:'第11節沒有寫水停住、等摩西先把話說對；杖打下去，水照樣流出來，會眾和牲畜都喝了。那個畫面裡，不是只有做錯的那一下。',
          D:'停在第12節，就先停在那裡，不用急著往下讀。那句重話的下一節寫：這水名叫米利巴水，「耶和華就在他們面前顯為聖」。'
        },
        reflectionTitle:'水還流著',
        reflection:'摩西做錯的那一刻，水還是給了。\n\n有沒有一件你還在怪自己的事？在那件事裡，有什麼是後來仍然被給了、沒有被收回的？\n\n帶著它到神面前，你最想問他哪一句？',
        baseItem:{emoji:'💭', name:'被聽見的哀求', desc:'「我們哀求耶和華的時候，他聽了我們的聲音，差遣使者把我們從埃及領出來。」', slot:'hat'},
        bonusItem:{emoji:'⛅', name:'會幕門口的榮光', desc:'「摩西、亞倫離開會眾，到會幕門口，俯伏在地；耶和華的榮光向他們顯現。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：被蛇咬的人，活路是「一望」（21:8-9），不是先把傷治好、先把自己修好。
  {
        chapter:'NUM21', sceneEmoji:'👀', readTime:4,
        guide:{
          intro:'亞拉得王來攻擊，擄了幾個人。以色列人向耶和華發願，耶和華應允了，他們就把迦南人和他們的城邑「盡行毀滅」（3節）。之後繞道以東，路難行，百姓怨讟神和摩西；「耶和華使火蛇進入百姓中間」，「以色列人中死了許多」（6節）。百姓認罪，摩西禱告，神吩咐他做一條蛇掛在杆子上。火蛇是那一段路上的事，經文沒有說人受的每一樣苦都是因為抱怨。後來亞摩利王西宏、巴珊王噩出來攻擊，以色列人殺了他們，連噩的眾子和眾民也「沒有留下一個」（35節）。',
          outline:[
            {nodes:'1-3節', text:'亞拉得王攻擊以色列人，擄了幾個人；以色列人向耶和華發願，耶和華應允了，他們就把迦南人和他們的城邑盡行毀滅，那地方叫何珥瑪。'},
            {nodes:'4-9節', text:'繞過以東的路難行，百姓怨讟神和摩西；耶和華使火蛇進入百姓中間，死了許多。百姓說「我們怨讟耶和華和你，有罪了」（7節），摩西為百姓禱告；神吩咐製造一條蛇掛在杆子上，被咬的人一望這銅蛇就活了。 ✦'},
            {nodes:'10-20節', text:'一站一站往前走；到了比珥，神給他們水喝，以色列人向那井唱歌。'},
            {nodes:'21-35節', text:'亞摩利王西宏不容以色列人經過，出來爭戰；以色列人用刀殺了他，得了他的地。巴珊王噩也出來交戰，耶和華對摩西說「不要怕他！」（34節）；他們殺了噩和他的眾子、眾民，「沒有留下一個」（35節），得了他的地。'}
          ],
          focus:'今天聚焦在第8-9節：神給被咬的人的方法，只有「望」這一個動作。',
          hard:[
            '第3節何珥瑪「盡行毀滅」，第6節「以色列人中死了許多」，第24、35節是爭戰和殺戮，經文照實記下。讀的時候不必替這些死亡下結論。第4-9節記的是那一段路上的那一群人，經文沒有把它說成每個人受苦的原因，也沒有要人拿自己的難處去對號。',
            '掛在杆子上的銅蛇，約翰福音3:14也提到這件事。',
            '14-15節、27-30節是引來的詩句（「耶和華的戰記」「作詩歌的」），斷句跟前後不同。10-20節的地名一個接一個，先抓住第16節比珥的井：神說「我好給他們水喝」，以色列人就向這井唱歌。'
          ]
        },
        verse:'「摩西便製造一條銅蛇，掛在杆子上；凡被蛇咬的，一望這銅蛇就活了。」',
        verseRef:'—— 民數記 21:9',
        scene:'營中間立起一根杆子，上面掛著一條銅蛇。四周地上有人按著被咬的地方，有人費力地把頭抬起來。',
        q:'第8節，神沒有叫被咬的人先把傷治好、先證明自己改了，只說「一望」。你在很糟的時候，比較常做的是哪一個？',
        choices:[
          {k:'A', text:'先躲起來，等自己像樣一點再出現'},
          {k:'B', text:'先想清楚問題出在哪，自己修好，比較安心'},
          {k:'C', text:'抬頭找幫助對我不難，該開口我就開口'},
          {k:'D', text:'老實說，要我抬頭找人幫忙，我做不到'}
        ],
        responses:{
          A:'等自己像樣一點再出現，是很多人的本能。第8節的「凡被咬的」，說的就是傷還在身上的人。',
          B:'想清楚、修好，是負責的做法。第8節神給的方法裡，沒有先修好這一步，只說「一望」。還沒修好的那件事，先帶到神面前望一眼。',
          C:'抬頭找幫助對你不難。第7節百姓來到摩西那裡，說「求你禱告耶和華」，摩西就為百姓禱告。你身邊，有沒有人也在等自己像樣一點才開口？',
          D:'做不到，也不用逼自己。第9節寫的是「凡被蛇咬的」，沒有分抬得快、抬得慢；同一節的後半句，也能就這樣讀給神聽：「一望這銅蛇就活了。」'
        },
        reflectionTitle:'抬頭一望',
        reflection:'被咬的人是帶著傷去望的。\n\n有沒有一件事，你在等自己好一點才肯抬頭？把它寫下來，寫的時候不必先把它修好。',
        baseItem:{emoji:'🥁', name:'井邊的歌', desc:'「當時，以色列人唱歌說：井啊，湧上水來！你們要向這井歌唱。」', slot:'hand'},
        bonusItem:{emoji:'🧎', name:'為百姓禱告', desc:'「於是摩西為百姓禱告。」', slot:'body'}
  },
  // 要讓玩家注意到的一件事：驢三次看見了路上的東西，巴蘭到第31節才被神點亮眼目——被擋住的時候，擋在前面的不一定看得見。
  {
        chapter:'NUM22', sceneEmoji:'🐴', readTime:4,
        guide:{
          intro:'摩押王巴勒怕以色列人，帶著卦金請巴蘭來咒詛。神對巴蘭說：「你不可同他們去，也不可咒詛那民，因為那民是蒙福的。」（12節）巴蘭回絕了使臣。巴勒再差人來，神說：「你就起來同他們去，你只要遵行我對你所說的話。」（20節）巴蘭去了，「神因他去就發了怒」，耶和華的使者手裡有拔出來的刀，站在路上敵擋（22-23節）。',
          outline:[
            {nodes:'1-14節', text:'巴勒怕以色列民，差使者帶卦金請巴蘭來咒詛。神臨到巴蘭，說不可同去，也不可咒詛那民，因為那民是蒙福的；巴蘭早晨起來，請使者回去。'},
            {nodes:'15-21節', text:'巴勒又差又多又尊貴的使臣來，許他極大的尊榮。巴蘭說不得越過耶和華的命；當夜神說，這些人若來召你，你就同他們去，只要遵行我對你所說的話。巴蘭早晨起來，備上驢去了。'},
            {nodes:'22-30節', text:'神因他去就發了怒，使者站在路上敵擋。驢三次看見使者：跨進田間、貼靠牆擠傷了巴蘭的腳、臥在巴蘭底下；巴蘭三次打驢。耶和華叫驢開口，驢問他為什麼打了三次。'},
            {nodes:'31-41節', text:'耶和華使巴蘭的眼目明亮，他看見使者站在路上，手裡有拔出來的刀，低頭俯伏在地。使者說：「驢若沒有偏過去，我早把你殺了，留牠存活。」（33節）巴蘭說：「我有罪了。」（34節）使者吩咐他「你只要說我對你說的話」（35節）；巴勒到邊界迎接，次日領巴蘭到巴力的高處，看以色列營的邊界。 ✦'}
          ],
          focus:'今天聚焦在22-31節：巴蘭的眼目，到第31節才被神點亮。',
          hard:[
            '20節神說可以同去，22節又寫「神因他去就發了怒」；32節使者只說「因你所行的，在我面前偏僻」，沒有說偏在哪裡。這中間的轉折歷來理解不一，照著經文的順序讀過去。',
            '巴蘭是什麼樣的人，歷來有不同的看法。經文在這一天寫的是：巴蘭先說「耶和華不容我和你們同去」（13節），又說「不得越過耶和華－我神的命」（18節），也三次打了驢（23、25、27節）。'
          ]
        },
        verse:'「當時，耶和華使巴蘭的眼目明亮，他就看見耶和華的使者站在路上，手裡有拔出來的刀，巴蘭便低頭俯伏在地。」',
        verseRef:'—— 民數記 22:31',
        scene:'葡萄園中間的一條窄路，這邊有牆，那邊也有牆。騎驢的人走到這裡，驢停了下來，不肯再往前。',
        q:'驢三次看見路上有東西，騎驢的人一次也沒看見。你有沒有過一段路，一直覺得被什麼擋住，卻說不出擋在前面的是什麼？',
        choices:[
          {k:'A', text:'有，我現在就卡著一件事，越卡越火大，連旁邊的人都被我碰到'},
          {k:'B', text:'有，不過是回頭才看懂的，當時被擋住的路，後來看反而是好事'},
          {k:'C', text:'我習慣卡住的時候先停一下，問自己是不是有什麼沒看到'},
          {k:'D', text:'老實說，我連自己被什麼擋住都不想看，只想先繞過去'}
        ],
        responses:{
          A:'26節說那是「左右都沒有轉折的地方」。路窄到一步也轉不開，火氣常落在離得最近的人身上；被碰到的，多半也不是擋住你的那一個。',
          B:'回頭才看懂的事，不少人都有。31節寫巴蘭的眼目，是耶和華使他明亮的，不是他自己想通的；看見的那一刻，使者早已站在路上。',
          C:'先停一下，是讓自己有機會看見的習慣。這一章裡，先看見的是驢：33節使者說，驢「三次從我面前偏過去」。',
          D:'不想看，可以先不看，先繞過去也行。看見的那一刻什麼時候來，在這一章裡，也不是巴蘭自己定的。'
        },
        reflectionTitle:'眼目明亮',
        reflection:'有哪一件事，是你回頭才看懂它當時在擋什麼？\n\n求你使我的眼目明亮，看見我現在還看不見的。\n\n寫下那件事，再寫一句：當時我只看得到什麼？',
        baseItem:{emoji:'🗨️', name:'只說所領受的', desc:'「你只要說我對你說的話。」', slot:'body'},
        bonusItem:{emoji:'🐾', name:'一路上的同行', desc:'「我不是你從小時直到今日所騎的驢嗎？我素常向你這樣行過嗎？」', slot:'hat'}
  },
  // NUM23：一般四選一（B／C，錨 23:19）。要讓玩家注意到的一件事：巴勒換了山頭想換一個答案，神說的話沒有跟著換。
  {
        chapter:'NUM23', sceneEmoji:'⛰️', readTime:3,
        guide:{
          intro:'摩押王巴勒請巴蘭來咒詛以色列。巴蘭要他築七座壇、獻牲，自己上高處等神說話，回來開口，說的卻是祝福：「神沒有咒詛的，我焉能咒詛？」（8節）巴勒不滿意，領他換到毗斯迦山頂，又換到毗珥山頂。',
          outline:[
            {nodes:'1-12節', text:'巴蘭要巴勒築七座壇，預備七隻公牛、七隻公羊，自己上一淨光的高處，等耶和華來迎見他。耶和華把話傳給他，他回到巴勒那裡，題起詩歌：「神沒有咒詛的，我焉能咒詛？」（8節）巴勒說：「你竟為他們祝福。」（11節）巴蘭說：「耶和華傳給我的話，我能不謹慎傳說嗎？」（12節）'},
            {nodes:'13-26節', text:'巴勒領巴蘭到毗斯迦山頂，在那裡只能看見以色列邊界上的人。同樣築壇獻牲，耶和華又把話傳給巴蘭。第二首詩歌說神不說謊、不後悔，說話必照著行（19節）；又說這民像母獅，「決不躺臥」（24節）。巴勒說：「你一點不要咒詛他們，也不要為他們祝福。」（25節） ✦'},
            {nodes:'27-30節', text:'巴勒再領巴蘭到下望曠野的毗珥山頂，說：「或者神喜歡你在那裡為我咒詛他們。」（27節）巴蘭照舊要七座壇、七隻公牛、七隻公羊，巴勒照著行。'}
          ],
          focus:'今天聚焦在第19-20節：神已經賜福，巴蘭說「此事我不能翻轉」。',
          hard:[
            '壇、公牛、公羊每次都是同一套，數字不用記。要看的是築完壇以後，巴蘭回來開口說了什麼。',
            '8-10節、18-24節是詩歌，常把同一件事用兩句話說兩遍（例如第8節、第19節）。每兩句合成一句來讀，會順一些。'
          ]
        },
        verse:'「神非人，必不致說謊，也非人子，必不致後悔。他說話豈不照著行呢？他發言豈不要成就呢？」',
        verseRef:'—— 民數記 23:19',
        scene:'你站在毗斯迦山頂，巴勒和摩押的使臣站在燔祭旁邊，等巴蘭回來（17節）。遠處是以色列營地的邊界（13節）。',
        q:'巴勒換了山頭，想聽另一個答案。第19節問：「他說話豈不照著行呢？」讀到這裡，哪一句最接近你？',
        choices:[
          {k:'A', text:'我停在巴勒一直換地方：第14節、第27節，他想換一個山頭，換一個答案'},
          {k:'B', text:'這句我早就信了，神說話算話，讀到這裡沒有特別的感覺'},
          {k:'C', text:'有一件事，我覺得神好像說過，我等了很久，還沒看到'},
          {k:'D', text:'老實說，這句我讀不下去，「說話算話」對我現在太遠了'}
        ],
        responses:{
          A:'巴勒換了山頭，巴蘭再開口，說的還是祝福：「我奉命祝福」（20節）。換的是地方，不是那句話。',
          B:'第19節後半是兩個問句，問的都是他說了的會不會成就。你說過的，我早就信；只是現在讀到，沒什麼感覺。',
          C:'第20節說的，是神對以色列的祝福。它沒有寫日期，也沒有點名是哪一件事。我還在等，你知道是哪一件。',
          D:'說話算話離你現在太遠，就先讓它遠著。經文沒有要你現在就讀懂它、相信它；這一節放在這裡，不是對你的考試。'
        },
        reflectionTitle:'說了就算',
        reflection:'第19節接連問了兩次。如果有一句話，你很想聽人對你說它不會變，那是哪一句？寫下它，也寫下你想聽誰說。',
        baseItem:{emoji:'🎆', name:'營中的歡呼', desc:'「耶和華－他的神和他同在；有歡呼王的聲音在他們中間。」', slot:'bg'},
        bonusItem:{emoji:'📨', name:'傳給我的話', desc:'「耶和華傳給我的話，我能不謹慎傳說嗎？」', slot:'hand'}
  },
  // NUM24：經文互動（配對 match，取 24:6 四個比方；不寫 q／choices／responses）。要讓玩家注意到的一件事：形容帳棚的，是山谷、園子、沉香樹、香柏木，第7節接著寫水。
  {
        chapter:'NUM24', sceneEmoji:'🌵', readTime:4,
        guide:{
          intro:'第24章是巴蘭的第三、第四首詩歌。這一次他沒有去求法術，神的靈臨到他，他看見以色列人照著支派居住，就說出帳棚、水和祝福的話。巴勒生氣，說他三次竟為以色列祝福；巴蘭說，耶和華說什麼，他就說什麼。詩歌後半對周圍的列國說了重話，兩人最後各自回去。',
          outline:[
            {nodes:'1-4節', text:'巴蘭見耶和華喜歡賜福給以色列，面向曠野；舉目看見以色列人照著支派居住，神的靈臨到他，他題起詩歌。'},
            {nodes:'5-9節', text:'「雅各啊，你的帳棚何等華美！」第6節用山谷、園子、沉香樹、香柏木來比；第7節說水要從桶裡流出；第9節說他蹲如公獅，「凡給你祝福的，願他蒙福」。 ✦'},
            {nodes:'10-14節', text:'巴勒生氣拍手，說三次竟為他們祝福，要巴蘭回本地去；巴蘭說，就是把滿屋金銀給他，他也不能越過耶和華的命。'},
            {nodes:'15-25節', text:'末次詩歌：「有星要出於雅各，有杖要興於以色列」（第17節）；接著說到以東、亞瑪力、基尼、亞述。巴蘭起來回本地，巴勒也回去了。'}
          ],
          focus:'今天聚焦在5-6節：帳棚，和形容它的四個比方。',
          hard:[
            '8-9節、17-24節有不少話是對敵國說的，口氣很重，例如第8節「他要吞吃敵國，折斷他們的骨頭」。今天的互動停在5-6節的帳棚。',
            '第17節「有星要出於雅各」，後來許多讀者讀到這裡會想到耶穌。'
          ]
        },
        verse:'「雅各啊，你的帳棚何等華美！以色列啊，你的帳幕何其華麗！」',
        verseRef:'—— 民數記 24:5',
        scene:'毗珥山頂，七座壇上的祭已經獻過。巴蘭面向曠野往下看：一頂頂帳棚，照著支派一排一排立著。他還沒開口。',
        interact:{
          kind:'match',
          prompt:'第6節用四個「如……」來說這些帳棚。把每個「如」的前半句，和它後面接的那一個配起來。',
          pairs:[
            {l:'如接連的', r:'山谷', ref:'24:6'},
            {l:'如河旁的', r:'園子', ref:'24:6'},
            {l:'如耶和華所栽的', r:'沉香樹', ref:'24:6'},
            {l:'如水邊的', r:'香柏木', ref:'24:6'}
          ],
          hint:'四個比方都在第6節，一句接一句。先配你最有把握的那一個。',
          doneText:'配完你可能注意到：第5節說的是帳棚、帳幕，第6節用來形容的，卻是山谷、園子、沉香樹、香柏木；第7節接著寫水。住在曠野帳棚裡的人，在這首詩歌裡被說成一片有水的地方。今天想一個正過著「暫時」日子的人——剛搬家、在等結果、在醫院陪人——傳一句給他：「想到你，你那邊還好嗎？」',
          skipText:'沒關係，今天先不配。這四個比方都在第6節，哪天想看再翻回來就好。'
        },
        reflectionTitle:'帳棚與園子',
        reflection:'你最近住在哪一段簡單又暫時的日子裡？給它選第6節的一個比方，寫下它，和一句為什麼。\n\n寫完，讓這段日子在神面前安靜地擺一會兒。',
        baseItem:{emoji:'🌲', name:'水邊的香柏木', desc:'「如接連的山谷，如河旁的園子，如耶和華所栽的沉香樹，如水邊的香柏木。」', slot:'hat'},
        bonusItem:{emoji:'💧', name:'多水之處', desc:'「水要從他的桶裡流出；種子要撒在多水之處。」', slot:'bg'}
  },
  // NUM25：雷區章（全卷最重之一）＋經文互動 order，取代情境題那一格；只取 25:2-3 四步，互動與 doneText 不出現性、刺殺、懸掛字樣；非尼哈不立卡、裝備不取槍。
  // 要讓玩家注意到的一件事：第3節的「連合」不是第一步——第2節先寫了一同獻祭、吃祭物、跪拜，人是一步一步走過去的。
  {
        chapter:'NUM25', sceneEmoji:'🏕️', readTime:3,
        guide:{
          intro:'以色列人住在什亭，百姓與摩押女子行起淫亂，「與巴力‧毗珥連合」（3節），耶和華的怒氣就發作。神吩咐把族長「對著日頭懸掛」（4節），摩西吩咐審判官殺那些連合的人。全會眾在會幕門前哭泣時，一個以色列人帶著米甸女人到他弟兄那裡去；非尼哈拿著槍跟進亭子，把兩人刺透，瘟疫就止息了。遭瘟疫死的有二萬四千人（9節）。神說非尼哈「以我的忌邪為心」，把「平安的約」賜給他（11-12節），又吩咐擊殺米甸人。這是記下那一次發生的事，不是要讀的人照著去做。',
          outline:[
            {nodes:'1-3節', text:'百姓在什亭與摩押女子行起淫亂，一同給她們的神獻祭、吃祭物、跪拜，與巴力‧毗珥連合；耶和華的怒氣向以色列人發作。 ✦'},
            {nodes:'4-5節', text:'耶和華吩咐把族長對著日頭懸掛；摩西吩咐審判官，把與巴力‧毗珥連合的人殺了。'},
            {nodes:'6-9節', text:'全會眾在會幕門前哭泣時，一個以色列人帶著米甸女人到他弟兄那裡去；非尼哈拿著槍跟進亭子，把兩人刺透，瘟疫止息。遭瘟疫死的有二萬四千人。'},
            {nodes:'10-13節', text:'耶和華說非尼哈「以我的忌邪為心」，使他的怒消了，要把平安的約賜給他和他的後裔，作永遠當祭司職任的約。'},
            {nodes:'14-18節', text:'記下被殺的兩人：西緬一個宗族的首領心利、米甸一個宗族首領的女兒哥斯比；耶和華吩咐摩西擾害、擊殺米甸人。'}
          ],
          focus:'今天聚焦在第2-3節：人是怎麼一步一步走到「與巴力‧毗珥連合」的。',
          hard:[
            '第4-9節很重：族長被懸掛、審判官受命殺人、非尼哈拿槍把兩個人「由腹中刺透」、二萬四千人死於瘟疫。導讀照經文寫，沒有替它找解釋。讀到這裡想停下來，就停下來。',
            '第11-13節神稱許非尼哈，經文給的理由是他「以我的忌邪為心」，使神的怒消了，並把「平安的約」賜給他。這句話歷來有不同的理解。經文記下的是那一次發生的事，不是給讀的人拿來當作為神出手的理由。',
            '第14-15節寫下被殺兩人的名字：心利是西緬一個宗族的首領，哥斯比是米甸一個宗族首領的女兒。第18節說的「詭計」，主詞是米甸人。如果這一章碰到你正在經歷的事，或你正撐不住，可以找牧者或信任的屬靈同伴談談。'
          ]
        },
        verse:'「以色列人與巴力‧毗珥連合，耶和華的怒氣就向以色列人發作。」',
        verseRef:'—— 民數記 25:3',
        scene:'什亭的營外，有人擺上祭物，要獻給摩押女子的神。你站在帳棚門口，看見有人朝那邊走去。',
        interact:{
          kind:'order',
          prompt:'第2-3節記下，百姓是一步一步走過去的。照經文的先後，把這幾步排排看。',
          items:[
            {id:'a', text:'一同給她們的神獻祭', ref:'25:2'},
            {id:'b', text:'吃她們的祭物', ref:'25:2'},
            {id:'c', text:'跪拜她們的神', ref:'25:2'},
            {id:'d', text:'與巴力‧毗珥連合', ref:'25:3'}
          ],
          hint:'四步都在第2-3節：第2節照順序寫了前三步，第3節是最後一步。',
          doneText:'排完會看見，第3節的「連合」不是第一步，前面還有三步：一同獻祭、吃祭物、跪拜。經文把它分成幾步寫，不是一句話帶過。走到這一步的時候，第6節記下，摩西和全會眾在會幕門前哭泣。今天如果這一章讓你心裡發沉，傳一句給一個信得過的人：「今天讀到一段很重的經文，想跟你說一聲。」',
          skipText:'沒關係，今天先不排。這四步都寫在第2-3節，哪天想看再翻回來就好。'
        },
        reflectionTitle:'一步一步',
        reflection:'第2-3節那四步，我讀過了。我把自己走過的路也攤在你面前：有沒有哪一件事，一開始只答應了一點，後來走得比我想的遠？若是還在走的，我想回頭，求你……',
        baseItem:{emoji:'🥀', name:'會幕門前的哭泣', desc:'「摩西和以色列全會眾正在會幕門前哭泣的時候」', slot:'bg'},
        bonusItem:{emoji:'☁️', name:'神又對摩西說話', desc:'「耶和華曉諭摩西說：」', slot:'hat'}
  },
  // 要讓玩家注意到的一件事：名單一路重複同一句，26:11 只有一句話的例外——可拉的眾子沒有死亡；名單回答的是「誰被數算、誰承接土地」。
  {
        chapter:'NUM26', sceneEmoji:'📋', readTime:5,
        guide:{
          intro:'瘟疫之後，以色列人還在摩押平原，約旦河對岸就是耶利哥。耶和華吩咐摩西和祭司以利亞撒，把二十歲以外、能出去打仗的人再數一次（2節）。上一代的人，耶和華早說過：「他們必要死在曠野。」（65節）這次被數的是新的一代，數完之後，要照人名把地分給他們（53節）。這份名單在回答：誰被數算、誰承接土地。',
          outline:[
            {nodes:'1-4節', text:'瘟疫之後，耶和華吩咐摩西和以利亞撒，在摩押平原、約旦河邊，數點二十歲以外能出去打仗的人。'},
            {nodes:'5-50節', text:'十二支派逐一報數，句型幾乎一樣：「屬哈諾的，有哈諾族」（5節），每段收在這一支派的人數。中間有幾處停下來多說一句：9-11節大坍、亞比蘭曾與可拉一黨向耶和華爭鬧，地吞了他們，火燒滅了二百五十個人，「然而可拉的眾子沒有死亡」（11節）；33節西羅非哈沒有兒子，只有女兒；46節亞設的女兒西拉。 ✦'},
            {nodes:'51-56節', text:'總數是六十萬零一千七百三十名。耶和華說：要按著人名的數目分地，人多的多分，人少的少分，還要拈鬮。'},
            {nodes:'57-62節', text:'利未人另外數：一個月以外的男丁共二萬三千，他們沒有分到產業。'},
            {nodes:'63-65節', text:'這一次被數的人裡，沒有一個是從前在西奈曠野被數的；除了迦勒和約書亞，連一個人也沒有存留。'}
          ],
          focus:'今天聚焦在名單的形狀：一直重複的句子，和幾處停下來多說一句的地方。',
          hard:[
            '十二支派的人名、人數都不用記。每一段句型一樣，讀到每段最後的人數，就知道換下一支派了。',
            '9-10節提到可拉一黨的事，是前面民數記 16 章發生過的；這裡只用一小段交代，不用回頭查也讀得下去。',
            '57-62節利未人另外數，數字不接在總數裡，讀到「沒有分給他們產業」這句就可以了。'
          ]
        },
        verse:'「然而可拉的眾子沒有死亡。」',
        verseRef:'—— 民數記 26:11',
        scene:'摩押平原，約旦河邊。摩西和祭司以利亞撒站在前面，一支派一支派地數。',
        q:'這一章的句子很像，一直重複：屬某某的，有某某族。偶爾有幾處停下來多說一句。讀完之後，哪一處讓你停了一下？',
        choices:[
          {k:'A', text:'26:33 一個家只寫了「沒兒子，只有女兒」，然後把五個女兒的名字都寫出來'},
          {k:'B', text:'「屬某某的，有某某族」一直重複——每一族都用同一句話，一個一個念過去'},
          {k:'C', text:'26:11 的那一句：「然而可拉的眾子沒有死亡」，前一段才寫了他們的父親'},
          {k:'D', text:'老實說，一串人名我就滑過去了，沒有停在哪裡'}
        ],
        responses:{
          A:'33節用一句交代這個家：西羅非哈沒兒子，只有女兒；接著把五個女兒的名字，一個一個寫了出來。經文沒有多說，只是照樣記下。',
          B:'每個支派都是同一種寫法：「屬哈諾的，有哈諾族」（5節），一族一族排下去，每個支派最後收在一個人數。重複的是句子，換的是名字。',
          C:'前面幾句寫了可拉一黨的結局，11節只有一句：「然而可拉的眾子沒有死亡。」經文就停在那裡，沒有再補一句解釋。\n\n我為下一代的人求你：看顧他們。',
          D:'一串人名，讀到後來就滑過去了。53節說，數人是為了「按著人名的數目」分地。讀的時候冒出來的疑問，也能帶到神面前問。'
        },
        reflectionTitle:'名下',
        reflection:'名單一路重複同一個句型，到26:11插進一句：「然而可拉的眾子沒有死亡。」讀到這一句，你心裡浮出的是什麼？寫一個詞，寫不出來也可以。',
        baseItem:{emoji:'🗒️', name:'按人名的數目', desc:'「你要按著人名的數目將地分給這些人為業。」', slot:'body'},
        bonusItem:{emoji:'📇', name:'祖宗支派的名字', desc:'「他們要按著祖宗各支派的名字承受為業。」', slot:'hat'}
  },
  // 要讓玩家注意到的一件事：摩西聽到自己不能進去，開口第一句求的是「願會眾有人帶」——他求的不是自己的事。
  {
        chapter:'NUM27', sceneEmoji:'🐑', readTime:4,
        guide:{
          intro:'西羅非哈沒有兒子，只有五個女兒。她們站在會幕門口，求在父親的弟兄中分給她們產業（1-4節）。耶和華說她們說得有理，並立下承受產業的次序（7-11節）。接著神叫摩西上亞巴琳山，觀看他不能進去的那塊地（12-13節）。摩西不得進去的原因，經文只給了14節那一句：他在尋的曠野違背了命。摩西聽了，開口求神立一個人治理會眾，神指定約書亞（15-23節）。',
          outline:[
            {nodes:'1-7節', text:'西羅非哈的五個女兒來到會幕門口，說父親死在曠野、沒有兒子，求分給她們產業。摩西把案件呈到耶和華面前，耶和華說：她們說得有理。'},
            {nodes:'8-11節', text:'神吩咐摩西對以色列人說：人若死了沒有兒子，產業就歸給女兒；沒有女兒，歸弟兄；沒有弟兄，歸父親的弟兄；再沒有，歸族中最近的親屬。'},
            {nodes:'12-14節', text:'耶和華叫摩西上亞巴琳山，觀看所賜給以色列人的地，並說他要歸到列祖那裡，像亞倫一樣，因為在尋的曠野，他違背了神的命。'},
            {nodes:'15-17節', text:'摩西對耶和華說：願神立一個人治理會眾，可以在他們面前出入、引導他們，免得會眾如同沒有牧人的羊群。 ✦'},
            {nodes:'18-23節', text:'耶和華指定嫩的兒子約書亞；摩西領他站在以利亞撒和全會眾面前，按手在他頭上，囑咐他。'}
          ],
          focus:'今天聚焦在 15-17 節：摩西聽到自己不能進去之後，第一句話求的是什麼。',
          hard:[
            '8-11節的承產次序：兒子、女兒、弟兄、父親的弟兄、最近的親屬，一層一層往外推，是一份順位的條例。五個女兒的案子，照經文讀成當時分地的條例，不往現在的性別議題接。',
            '12-14節讀起來很重：摩西帶領會眾走了這一路，卻被告知不能進去。經文給的原因只有14節那一句，不必替它多找理由，也不必替摩西補上他當下的心情。'
          ]
        },
        verse:'「願耶和華萬人之靈的神，立一個人治理會眾，可以在他們面前出入，也可以引導他們，免得耶和華的會眾如同沒有牧人的羊群一般。」',
        verseRef:'—— 民數記 27:16-17',
        scene:'亞巴琳山上，摩西望著神所賜給以色列人的那塊地。神的話剛說完，他開口了。',
        q:'摩西開口第一句，求的是會眾有人帶（27:16-17）。如果一件你扛了很久的事，不會由你來完成，你的第一個反應比較像哪一個？',
        choices:[
          {k:'A', text:'先難過一陣子。扛了這麼久，我需要時間消化，才有力氣想後面的事'},
          {k:'B', text:'其實我習慣把手上的事交出去，聽到這種話，不太會被打到'},
          {k:'C', text:'先想清楚事情要怎麼接下去，誰適合、怎麼交，把這些安排好才安心'},
          {k:'D', text:'老實說，光想到這個我就想躲起來，我開不了口'}
        ],
        responses:{
          A:'12-13節說，摩西可以看那地，卻要歸到列祖那裡，像亞倫一樣。經文沒有寫他當下怎麼想，也沒有說他該多快往前走。\n\n萬人之靈的神，這件事裡我最放不下的，求你顧念。',
          B:'習慣把事交出去，是長期練出來的。摩西開口求的，也不是由他自己帶，而是會眾有人帶（16-17節）。',
          C:'先把事接好，也是摩西開口求的事：要有一個人，可以「在他們面前出入，也可以引導他們」（17節）。\n\n萬人之靈的神，這件事以後交給誰，求你立一個人。',
          D:'光想到就想躲起來，這一段本來就重。開不了口，就先不開口；15節摩西接著開口，不是讀的人也得馬上接話的意思。'
        },
        reflectionTitle:'有人帶',
        reflection:'你現在手上，有沒有一件事，是你希望以後有人接著走的？它是什麼？你希望接的人怎麼帶它？寫下一兩句，不必寫完整。',
        baseItem:{emoji:'⛰️', name:'亞巴琳山上看的地', desc:'「你上這亞巴琳山，觀看我所賜給以色列人的地。」', slot:'bg'},
        bonusItem:{emoji:'✍️', name:'說得有理', desc:'「西羅非哈的女兒說得有理。」', slot:'hand'}
  },
  // 要讓玩家注意到的一件事：每一天的頭和尾（早晨一隻、黃昏一隻）是神先留好的時刻，不是玩家要交的功課。
  {
    chapter:'NUM28', sceneEmoji:'🌅', readTime:5,
    guide:{
      intro:'神吩咐摩西，要以色列人把供物「按日期」獻給他（2節）。從每天的常獻開始，再依序排進安息日、每月初一、正月的逾越節與除酵節，和七七收穫節。後面每一種日子的供物，都是加在每日常獻之外（10、15、23、24、31節）。',
      outline:[
        {nodes:'1-8節', text:'神說：獻給我的供物，你們要按日期獻給我。每日兩隻一歲的公羊羔，早晨一隻、黃昏一隻，各配細麵、油和酒，作為常獻的燔祭，是西奈山所命定的。'},
        {nodes:'9-10節', text:'安息日：除了每日常獻，另外再獻兩隻公羊羔和細麵、奠祭。'},
        {nodes:'11-15節', text:'每月初一：公牛犢兩隻、公綿羊一隻、公羊羔七隻，另有一隻公山羊作贖罪祭，一年之中月月如此。'},
        {nodes:'16-25節', text:'正月十四日是逾越節，十五日起吃無酵餅七日；第一日和第七日都有聖會，不可做勞碌的工；七天每天的供物一樣。'},
        {nodes:'26-31節', text:'七七收穫節，莊稼初熟，獻新素祭的日子，有聖會，不做勞碌的工；供物與除酵節相同，都在常獻的燔祭以外。 ✦'}
      ],
      focus:'今天聚焦在3-4節：每日兩隻，早晨一隻、黃昏一隻。',
      hard:[
        '這一章是清單：細麵、油、酒的份量（伊法、欣）和牲畜的數目，都不必記。抓住一個結構就夠：先是每天，再是每週（安息日）、每月（月初）、每年（逾越節、七七節）。',
        '10、15、23、24、31節一直說在常獻的燔祭以外，意思是每日早晚那一份照舊，節期的另外加上去。',
        '獻祭的步驟讀起來陌生，不必弄懂每一種祭。看出每一天的早晚、每個星期、每個月，神都先把日子定好了，就是這一章的主線。'
      ]
    },
    verse:'「你們要獻給耶和華的火祭，就是沒有殘疾、一歲的公羊羔，每日兩隻，作為常獻的燔祭。」',
    verseRef:'—— 民數記 28:3',
    scene:'天剛亮，帳幕前已經有人在預備早晨的那一隻羊羔；到了黃昏，還有一隻。',
    q:'這一章把一天分成早晨和黃昏兩個固定的時刻，再把安息日、月初、節期排進去。哪一句最接近你現在的一天？',
    choices:[
      {k:'A', text:'我停在第2節：供物要「按日期」獻。連日子都是神先排好的，我想知道為什麼'},
      {k:'B', text:'我的一天本來就有固定的早晚，起床後或睡前，都有我自己的時刻，這章讀起來不陌生'},
      {k:'C', text:'我的一天沒有頭尾，每天都是被事情推著走。讀到早晨和黃昏被分出來，有點羨慕'},
      {k:'D', text:'老實說，公牛公羊的數字一路排下來，我讀到一半就讀不下去'}
    ],
    responses:{
      A:'第2節說：「你們要按日期獻給我」。日子是神定的；經文在這裡交代時間怎麼排，沒有寫為什麼這樣定。想知道為什麼，這個疑問可以帶著往下讀。',
      B:'第4節：「早晨要獻一隻，黃昏的時候要獻一隻」。一天的頭和尾，在這裡各有一份。你已經有的那個早晚，和這個形狀對得上。',
      C:'第4節把一天的頭和尾各標了出來：「早晨要獻一隻，黃昏的時候要獻一隻」。這兩個時刻，是神先說定的，不是百姓自己排出來的。',
      D:'數字一路排下來，是這一章的樣子。第3-4節是整章的根：每日兩隻，早晨一隻、黃昏一隻；其餘的日子，都加在這之外。'
    },
    reflectionTitle:'早晚',
    reflection:'早晨和黃昏，是神先說定的。向他說的這一句，不分早晚：這一天的頭和尾，我交給你。\n\n你的一天裡，有沒有一個時刻，是你想留給神的？是哪一個，為什麼是它？',
    baseItem:{emoji:'🌕', name:'逾越節的日子', desc:'「正月十四日是耶和華的逾越節。」', slot:'hat'},
    bonusItem:{emoji:'📅', name:'節期的七日', desc:'「這月十五日是節期，要吃無酵餅七日。」', slot:'body'}
  },
  // 要讓玩家注意到的一件事：同一份供物寫了七天，只有數目在變（公牛一日少一隻），到第八日換成另一種聚會；沒有對錯，四種讀法都有效。
  {
    chapter:'NUM29', sceneEmoji:'⛺', readTime:6,
    guide:{
      intro:'住棚節從七月十五日起守七天，公牛從十三隻起，一天少一隻，到第七日是七隻；第八日另有嚴肅會。章首先排了七月初一日吹角的日子（1節），和初十日要「刻苦己心」的聚會（7節）。這份名單在回答：七月的每個節期，各要獻什麼。',
      outline:[
        {nodes:'1-6節', text:'七月初一日有聖會，是吹角的日子；供物是公牛犢一隻、公綿羊一隻、公羊羔七隻，加一隻公山羊作贖罪祭，都在月朔和常獻的燔祭以外。'},
        {nodes:'7-11節', text:'七月初十日有聖會，要刻苦己心，什麼工都不可做；供物與初一日相同。'},
        {nodes:'12-16節', text:'七月十五日起守節七日。頭一日獻公牛十三隻、公綿羊兩隻、公羊羔十四隻，加一隻公山羊。'},
        {nodes:'17-34節', text:'第二日到第七日，每一日都用同樣的話交代：公羊兩隻、公羊羔十四隻、一隻公山羊，只有公牛的數目從十二隻起，逐日少一隻，到第七日是七隻。'},
        {nodes:'35-40節', text:'第八日有嚴肅會，勞碌的工都不可做；供物是公牛一隻、公羊一隻、公羊羔七隻。這些祭是在許願和甘心獻的以外；摩西照耶和華所吩咐的，告訴以色列人。 ✦'}
      ],
      focus:'今天聚焦：重複的句子、公牛的遞減、第八日的例外。',
      hard:[
        '12-34節是住棚節七天，每一天的句子幾乎一樣。頭一日（12-16節）讀完整，後面每一日先看第一節，它交代第幾日、公牛幾隻；其餘是同樣的句子再出現一次。',
        '素祭的細麵（十分之三、十分之二、十分之一）和各樣的數目，每一日都重複；題目也不會要你算。',
        '第7節的「刻苦己心」，屬於七月初十日這一天的規定，沒有在評價讀的人。'
      ]
    },
    verse:'「七月十五日，你們當有聖會；甚麼勞碌的工都不可做，要向耶和華守節七日。」',
    verseRef:'—— 民數記 29:12',
    scene:'七月十五日，節期開始。你站在營裡，聽摩西一天一天念：頭一日，公牛十三隻。',
    q:'住棚節七天的供物寫了七遍，數目逐日變，最後一天不同。讀完之後，哪一處讓你停下來？',
    choices:[
      {k:'A', text:'第八日——第35、36節換成「嚴肅會」，公牛只剩一隻，跟前七天不一樣'},
      {k:'B', text:'公牛的數目——第13節十三隻，之後每一日少一隻，到第32節是七隻'},
      {k:'C', text:'從第二日起，每一日最後都是同一句：「又要獻一隻公山羊為贖罪祭。這是在常獻的燔祭和同獻的素祭並同獻的奠祭以外。」讀到第三遍，我反而覺得穩'},
      {k:'D', text:'老實說，同樣的一段一路排下來，我讀到第三天就開始跳著看，沒有停在哪裡'}
    ],
    responses:{
      A:'第35節：「第八日你們當有嚴肅會」。頭一日寫的是「聖會」，公牛也只剩一隻。經文只寫了這一天的樣子。',
      B:'公牛從十三隻一天少一隻，到第七日是七隻（32節）；公羊、羊羔、公山羊每天一樣。經文只寫了數目，沒有寫為什麼這樣少。',
      C:'從第二日起，這一句每天都在，第八日也有，一共七次：「又要獻一隻公山羊為贖罪祭。」換的是日子和公牛的數目，這一句沒換。',
      D:'12-34節佔了大半章，一日接一日用同樣的句子排下去。讀到第三天就開始跳著看，是照這一章的形狀在讀。'
    },
    reflectionTitle:'一天少一隻',
    reflection:'你的日子裡有沒有一件事，天天差不多，只有一處在悄悄變？想到的那一件，不用替它找話，讓它就這樣在神眼前。',
    baseItem:{emoji:'🔊', name:'吹角的日子', desc:'「七月初一日，你們當有聖會；甚麼勞碌的工都不可做，是你們當守為吹角的日子。」', slot:'hand'},
    bonusItem:{emoji:'⛺', name:'照著告訴大家', desc:'「於是，摩西照耶和華所吩咐他的一切話告訴以色列人。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：第2節——說出口的話要算數；30:5「耶和華也必赦免她」是這章後半讀起來很不對等時，仍然留下的那一句。
  {
    chapter:'NUM30', sceneEmoji:'🗣️', readTime:3,
    guide:{
      intro:'第2節是總則：人向耶和華許願或起誓，「就不可食言」。接著分情況說女子的願：在父家的女兒，父親聽見的日子若不應承，願就不得為定；出嫁的婦人，丈夫也可以廢去；這樣被廢去的願，經文三次寫：「耶和華也必赦免她。」（5、8、12節）寡婦或被休的婦人，願都要為定。讀起來很不對等：能廢去願的，只有父親或丈夫。',
      outline:[
        {nodes:'1-2節', text:'摩西把各支派的首領叫來，說這是耶和華的吩咐。總則：人許願或起誓，要約束自己，不可食言。 ✦'},
        {nodes:'3-8節', text:'女子年幼、在父家許願，父親聽見後默默不言，願就算定；父親不應承，願就不得為定，耶和華也必赦免她。出嫁後的情況，丈夫聽見的日子也是同樣兩種。'},
        {nodes:'9-15節', text:'寡婦或被休的婦人所許的願都要為定。在丈夫家許的願，丈夫聽見後可以堅定，也可以廢去；若他先默默不言、後來才廢，就要擔當婦人的罪孽。'},
        {nodes:'16節', text:'收尾：這是丈夫待妻子、父親待女兒，耶和華吩咐摩西的律例。'}
      ],
      focus:'今天聚焦在第2節：口中說出來的話。',
      hard:[
        '3-15節一段一段分情況，不用記完。每一段讀到結尾，只看一件事：那個願算不算數。',
        '反過來，這一章沒有寫女子可以廢去父親或丈夫的願。經文照實寫，讀的人不必替它辯護，也不必拿來套在今天的家裡。',
        '如果這一段讓你想到自己正在經歷的事，可以找牧者或信任的屬靈同伴談談。'
      ]
    },
    verse:'「人若向耶和華許願或起誓，要約束自己，就不可食言，必要按口中所出的一切話行。」',
    verseRef:'—— 民數記 30:2',
    scene:'摩西對各支派的首領說話。你站在首領們後面，聽見的第一條，是關於人口中說出的話。',
    q:'第2節說，口中說出來的話要算數。下面哪一個最像你現在的樣子？',
    choices:[
      {k:'A', text:'我比較想弄懂：這一章為什麼把說出口的話分得這麼細'},
      {k:'B', text:'有一句話，我說出口就後悔了，到現在想到還會心裡一緊'},
      {k:'C', text:'我說過要做的事，現在正在做，沒有特別覺得難'},
      {k:'D', text:'老實說，這章讀到後面我就讀不下去了，沒有什麼停在心上'}
    ],
    responses:{
      A:'其中一處細在時間：要看家裡的男子是不是在「聽見的日子」就回應（5節）。經文寫的是怎麼算，沒有寫為什麼這樣分。',
      B:'說出口就後悔的話，經文沒有略過：第6節的條例，也寫到一時說出口、約束自己的話。\n\n那一句到現在還壓在我心上，求你幫我看清，接下來該怎麼說。',
      C:'第2節在許願、起誓後面，接的是「按口中所出的一切話行」。\n\n正在做的這件事，我求你在還沒做完的日子裡，扶著我做下去。',
      D:'後半一段接一段分情況，讀到一半就斷了，也沒有什麼停在心上。第16節替整段收了尾：這是「耶和華所吩咐摩西的律例」。'
    },
    reflectionTitle:'口中的話',
    reflection:'有沒有一句說出口的話，是你到現在還想讓它算數的？說給誰的都可以。把那句話寫下來。',
    baseItem:{emoji:'🧥', name:'赦免的長衣', desc:'「耶和華也必赦免她。」', slot:'body'},
    bonusItem:{emoji:'☑️', name:'按話而行', desc:'「人若向耶和華許願或起誓，要約束自己，就不可食言，必要按口中所出的一切話行。」', slot:'hat'}
  },
  // 要讓玩家注意到的一件事：今天不必替這一章找結論——題目不問這場仗，只問讀完之後你怎麼帶著它離開；四格都是出口。
  {
        chapter:'NUM31', sceneEmoji:'🌫️', readTime:5,
        guide:{
          intro:'耶和華吩咐摩西「在米甸人身上報以色列人的仇」（2節）。每支派出一千人，殺了米甸所有的男丁和五王，又用刀殺了巴蘭（8節），擄了婦女孩子，焚燒城邑。摩西出到營外，向軍長發怒：「你們要存留這一切婦女的活命嗎？」（15節）他說這些婦女因巴蘭的計謀，叫以色列人得罪耶和華（16節），吩咐「把一切的男孩和所有已嫁的女子都殺了」（17節），女孩子中凡沒有出嫁的，可以存留活命。後半章是營外的潔淨和擄物的分配，最後軍長獻上的金子帶進會幕。讀到哪一處撐不住，都可以先停下，也可以找牧者或信任的屬靈同伴談談。',
          outline:[
            {nodes:'1-12節', text:'耶和華吩咐摩西在米甸人身上報以色列人的仇，說這事以後，摩西要歸到列祖那裡。每支派一千人，共一萬二千人，祭司以利亞撒的兒子非尼哈拿著聖所的器皿和號筒同去；他們殺了所有的男丁、米甸五王，又用刀殺了比珥的兒子巴蘭，擄了婦女孩子，焚燒城邑營寨，把人和牲畜財物帶到摩押平原的營盤。'},
            {nodes:'13節', text:'摩西和祭司以利亞撒，並會眾一切的首領，都出到營外迎接他們。'},
            {nodes:'14-18節', text:'摩西向千夫長、百夫長發怒：「你們要存留這一切婦女的活命嗎？」他說這些婦女因巴蘭的計謀，叫以色列人在毗珥的事上得罪耶和華，以致會眾遭遇瘟疫；吩咐把一切的男孩和所有已嫁的女子都殺了，女孩子中凡沒有出嫁的，可以存留她的活命。'},
            {nodes:'19-24節', text:'凡殺了人的、摸了被殺的，和擄來的人口，都要在營外駐紮七日，第三日、第七日潔淨自己；金銀銅鐵錫鉛凡能見火的要經火，也要用除污穢的水潔淨；第七日洗衣服，然後可以進營。 ✦'},
            {nodes:'25-54節', text:'擄來的人口和牲畜分作兩半，一半歸打仗的人、一半歸會眾，各按比例取出歸耶和華和利未人。軍長來報「並不短少一人」，把所得的金器獻給耶和華；摩西和以利亞撒把金子帶進會幕，作為以色列人的紀念。'}
          ],
          focus:'第19節：凡殺了人的、摸了被殺的，都要在營外駐紮七日，第三日、第七日潔淨自己。',
          hard:[
            '第15-18節是全本聖經最難讀的段落之一。經文照記摩西的話，也在第16節記下他自己說的理由（毗珥的事在第二十五章）。讀的時候照經文的字讀過去，不必替它辯護，也不必急著下判斷。',
            '第8節、第16節是巴蘭在民數記最後出現的兩處。第二十三、二十四章他為以色列祝福了三次；這兩處之間發生了什麼，經文沒有交代，讀的時候不用自己補上。',
            '第25-54節是數目和分配：擄來的人口和牲畜分作兩半，再各按比例取出歸耶和華、歸利未人。數字不必一個一個對；讀到第54節金子帶進會幕，這一章就結束了。',
            '如果你經歷過戰爭或暴力、性暴力，讀這章勾起了什麼、正撐不住，可以找牧者或信任的屬靈同伴談談。'
          ]
        },
        verse:'「第七日，你們要洗衣服，就為潔淨，然後可以進營。」',
        verseRef:'—— 民數記 31:24',
        scene:'摩押平原，約旦河邊的營盤。營外駐紮著打仗回來的人，你站在營的邊上，看得見他們。',
        q:'這是很重的一章。今天不問這場仗本身，只問讀完之後的你：你打算怎麼帶著這一章離開？',
        choices:[
          {k:'A', text:'心裡有一個問題，想先把它留著，不急著找答案'},
          {k:'B', text:'老實說讀起來像一份戰報加清單，我沒有特別停下來'},
          {k:'C', text:'心裡很不舒服，到現在還沒散掉'},
          {k:'D', text:'老實說讀不下去，今天想先跳過這一章'}
        ],
        responses:{
          A:'問題可以先留著，不必替它補上答案，也不必急著替這一章下結論。第16節記下的，是摩西自己說的理由。',
          B:'沒有停下來，不必因此覺得自己冷淡，也不必急著替它找結論。這一章從第25節以後，大半記的就是擄物的數目和分配，讀起來像清單。',
          C:'這份不舒服可以先留著，不必急著讓它散掉，也不必找一個結論把它蓋過去。它不用先整理好、說得清楚，原樣在那裡也可以。',
          D:'讀不下去，就先停在這裡。不必讀到有心得，也不必替這一章找結論。想跳過，就先跳過；哪天想翻回來，第三十一章還在原處。'
        },
        reflectionTitle:'先放著',
        reflection:'有些經文讀完，留下的是一個問題，不是一句話。這一章有沒有哪一節，是你讀不下去的？不用先讀懂，也不用等到有答案，把那一節原樣放在神面前，不附說明也可以。',
        baseItem:{emoji:'🌗', name:'營外', desc:'「摩西和祭司以利亞撒，並會眾一切的首領，都出到營外迎接他們。」', slot:'bg'},
        bonusItem:{emoji:'🔈', name:'耶和華吩咐摩西', desc:'「耶和華吩咐摩西說：」', slot:'hat'}
  },
  // 要讓玩家注意到的一件事：第6節摩西一開口是問句，不是命令；16-27節雙方談成。32:23 只放在原本的條件句裡。
  {
    chapter:'NUM32', sceneEmoji:'🏞️', readTime:4,
    guide:{
      intro:'呂便和迦得的牲畜極多，看中約旦河東的地，求摩西把那地給他們，不要領他們過河（1-5節）。摩西問：「難道你們的弟兄去打仗，你們竟坐在這裡嗎？」又提起先祖在以實各谷使以色列人灰心喪膽（6-15節）。兩支派說要帶兵器走在前頭，直等到以色列人各承受產業。摩西說，照樣行才向耶和華為無罪，倘若不這樣行，就得罪耶和華（20-23節）。條件只講這兩支派這一次的約定。',
      outline:[
        {nodes:'1-5節', text:'呂便和迦得子孫看見雅謝地、基列地可牧放牲畜，來見摩西、祭司以利亞撒和會眾首領，求把那地給他們為業，不要領他們過約旦河。'},
        {nodes:'6-15節', text:'摩西問他們的弟兄去打仗，他們竟坐在這裡嗎？提起先祖在以實各谷使以色列人灰心喪膽，說他們若退後不跟從，就是使這眾民滅亡。 ✦'},
        {nodes:'16-27節', text:'兩支派挨近摩西，說自己要為牲畜壘圈、為婦人孩子造城，帶兵器走在前頭，直等到以色列人各承受產業。摩西說，帶著兵器在耶和華面前出去打仗，才向耶和華和以色列為無罪；倘若不這樣行，就得罪耶和華。他們回答「僕人要照我主所吩咐的去行」。'},
        {nodes:'28-42節', text:'摩西囑咐以利亞撒、約書亞和族長，把基列地給他們；迦得、呂便、瑪拿西子孫各建城邑、佔地方。'}
      ],
      focus:'今天聚焦在第6節：摩西開口的第一句，是一個問句。',
      hard:[
        '第3節是一串地名，不用記。抓住一件事：這些是河東的地，兩支派要的是牧放牲畜。34-42節是建城、改名的名單，同樣不用記。',
        '6-15節摩西的話很重。23節「你們的罪必追上你們」是條件句的後半，前面是「倘若你們不這樣行」，說的是兩支派答應要做的那件事；16-27節兩邊把話說清楚，談成了。'
      ]
    },
    verse:'「摩西對迦得子孫和呂便子孫說：『難道你們的弟兄去打仗，你們竟坐在這裡嗎？』」',
    verseRef:'—— 民數記 32:6',
    scene:'呂便和迦得的人站在摩西和會眾首領面前，身後是一大群牲畜，眼前是約旦河。你站在旁邊，聽見摩西開口的第一句。',
    q:'有人正在扛一件事，你在他旁邊。下面哪一個最像你？',
    choices:[
      {k:'A', text:'我身邊有人正在一起扛，我們互相接著做，這對我不難'},
      {k:'B', text:'我會先想清楚：他到底在扛什麼、我手上能給的是什麼'},
      {k:'C', text:'看到別人在扛，我心裡不好受，卻不知道怎麼開口'},
      {k:'D', text:'老實說，我自己都撐不住了，沒有力氣顧別人'}
    ],
    responses:{
      A:'互相接著做，就沒有誰被留下獨自扛。第6節摩西那句問話，問的正是這件事。\n\n和我一起扛的那些人，求你扶持他們。',
      B:'兩支派把打算一條一條說清楚（17-19節）：誰帶兵器、誰留在城裡、等到什麼時候才回家。摩西聽完，才回他們。',
      C:'看見別人在扛，自己卻說不出口，這兩樣可以同時在。\n\n我還不知道怎麼對他開口；他在扛的，求你與他同在。',
      D:'兩支派要上前線的時候，婦人孩子先安頓在堅固的城裡（17節）。有人往前扛，有人被安頓著。自己撐不住的時候，不必急著扛別人。'
    },
    reflectionTitle:'一起扛',
    reflection:'這陣子，有什麼是你正在自己扛的？有沒有一個人，是你願意讓他知道的？',
    baseItem:{emoji:'🌾', name:'等到各得產業', desc:'「我們不回家，直等到以色列人各承受自己的產業。」', slot:'hat'},
    bonusItem:{emoji:'🙋', name:'就怎樣行', desc:'「耶和華怎樣吩咐僕人，僕人就怎樣行。」', slot:'body'}
  },
  // 要讓玩家注意到的一件事：摩西把這一路的每一站都記下來了，連「沒有水喝」的那一站也在名單上（33:2、33:14）。
  {
        chapter:'NUM33', sceneEmoji:'🥾', readTime:5,
        guide:{
          intro:'這份名單在回答：以色列人出了埃及以後，這一路走過哪裡。摩西遵著耶和華的吩咐，把從蘭塞到摩押平原的每一站記下來（2節），中間有紅海、西奈、加低斯，亞倫也死在何珥山（38-39節）。名單後面，耶和華在約旦河邊吩咐：過河以後，要趕出那地的居民，毀滅他們的石像、偶像和邱壇（50-52節）。',
          outline:[
            {nodes:'1-4節', text:'路程是摩西遵著耶和華的吩咐記載的。正月十五日、逾越節的次日，以色列人從蘭塞起行，在埃及人眼前昂然無懼地出去；那時埃及人正葬埋他們的長子，就是耶和華擊殺的。 ✦'},
            {nodes:'5-15節', text:'疏割、以倘、密奪、瑪拉、以琳、紅海邊、汛的曠野……一站接一站。到了利非訂，那裡百姓沒有水喝；然後是西奈的曠野。'},
            {nodes:'16-36節', text:'從基博羅‧哈他瓦到加低斯，二十一個地名，句型全一樣：從這裡起行，安營在那裡。'},
            {nodes:'37-49節', text:'到了何珥山，祭司亞倫遵著耶和華的吩咐上山，死在那裡，年一百二十三歲；住在南地的迦南人亞拉得王聽說以色列人來了。再往前，安營在以耶‧亞巴琳，最後是摩押平原，沿約旦河邊，從伯‧耶施末直到亞伯‧什亭。'},
            {nodes:'50-56節', text:'耶和華在約旦河邊曉諭摩西：過河進迦南地的時候，要趕出那地的居民，毀滅他們的石像、偶像和邱壇，奪那地居住，按家室拈鬮承受；若不趕出，所容留的就作眼中的刺、肋下的荊棘。'}
          ],
          focus:'今天聚焦在第2節：摩西記下的是路程，連走過的每一站都有名字。',
          hard:[
            '四十多個地名不用記，也不用在地圖上找。5-48節每一段句型一樣：從哪裡起行，安營在哪裡。哪一站多出一句話，那一站就是有事的地方。',
            '50-56節是神在約旦河邊對摩西說的吩咐，照原文讀；文字寫的是那一刻、那一塊地，不拿來對照今天的任何一群人。'
          ]
        },
        verse:'「摩西遵著耶和華的吩咐記載他們所行的路程，其路程乃是這樣：」',
        verseRef:'—— 民數記 33:2',
        scene:'一行一站：從這裡起行，安營在那裡。念到最後一行，約旦河就在眼前，對面是耶利哥。',
        q:'5-49節幾乎每一站都是同一個句型。讀完這份路程，哪一處讓你停了一下？',
        choices:[
          {k:'A', text:'第3節的出發：正月十五日，逾越節的次日，「在一切埃及人眼前昂然無懼地出去」'},
          {k:'B', text:'一直重複的「從……起行，安營在……」——一站接一站，句子幾乎一字不換'},
          {k:'C', text:'名單中途多出來的話：第14節「在那裡，百姓沒有水喝」、第38節亞倫死在何珥山'},
          {k:'D', text:'老實說，一長串地名我讀不下去，沒有停在哪裡'}
        ],
        responses:{
          A:'第3節記下名單的第一個動作：正月十五日，逾越節的次日，以色列人從蘭塞起行，「在一切埃及人眼前昂然無懼地出去」。',
          B:'從第5節起，每一站的句型都是：從這裡起行，安營在那裡。整份名單就是這樣一行接一行。',
          C:'第14節在「安營在利非訂」後面多接一句：「在那裡，百姓沒有水喝。」亞倫死在何珥山，年一百二十三歲。名單沒有跳過這些站。',
          D:'一長串地名讀不下去，不必硬記。第2節已經交代這份名單是什麼：「摩西遵著耶和華的吩咐記載他們所行的路程」。'
        },
        reflectionTitle:'一站一站',
        reflection:'你吩咐摩西把每一站都記下來，連沒有水喝的那一站也在名單上。我這幾年走過的路，也想一站一站說給你聽。第一站是……',
        baseItem:{emoji:'👡', name:'起行', desc:'「以色列人從蘭塞起行，安營在疏割。」', slot:'hand'},
        bonusItem:{emoji:'💦', name:'十二股水泉', desc:'「從瑪拉起行，來到以琳（以琳有十二股水泉，七十棵棕樹），就在那裡安營。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：地還在河的另一邊，邊界和分地的人名已經先說好了（34:29）。
  {
        chapter:'NUM34', sceneEmoji:'📍', readTime:4,
        guide:{
          intro:'地還沒到，邊界已經先劃好了。以色列人還在摩押平原，約旦河對面就是迦南。耶和華對摩西說：「你們到了迦南地」（2節），接著把四面的邊界一一說出（3-12節）。分地的人也先點了名：祭司以利亞撒、嫩的兒子約書亞，加上每支派一位首領（17-18節），十個名字從猶大的迦勒到拿弗他利的比大黑。',
          outline:[
            {nodes:'1-12節', text:'耶和華吩咐摩西：迦南四境之地。南邊從尋的曠野、鹽海起，西邊以大海為界，北邊從大海劃到何珥山、哈馬口，東邊劃到示番、基尼烈湖，下到約旦河，通到鹽海為止。'},
            {nodes:'13-15節', text:'摩西把這話吩咐以色列人：這地是拈鬮給九個半支派承受的；呂便、迦得和瑪拿西半個支派，已在約旦河東受了產業。'},
            {nodes:'16-29節', text:'要給百姓分地的人，是祭司以利亞撒和嫩的兒子約書亞，還要從每支派選一個首領。十個名字從猶大支派的迦勒，到拿弗他利支派的比大黑。最後一節收在：這些人，就是耶和華所吩咐、在迦南地把產業分給以色列人的。 ✦'}
          ],
          focus:'今天聚焦在第29節：這些名字，是耶和華所吩咐的。',
          hard:[
            '尋的曠野、哈薩‧亞達、示番這些地名不用認，也不用對著地圖找。抓住四個方位就夠：南、西（大海）、北、東。',
            '19-28節十個名字不用記。句型都是某支派有某人，讀到第一個迦勒，再讀到最後一個比大黑，就知道名單走完了。'
          ]
        },
        verse:'「這些人就是耶和華所吩咐、在迦南地把產業分給以色列人的。」',
        verseRef:'—— 民數記 34:29',
        scene:'四面的邊界說完了，接著是名字：猶大支派，耶孚尼的兒子迦勒。你站在人群裡，腳下還是河東的地。',
        q:'地還在河的另一邊，邊界和分地的人名卻已經先說好了。聽完這一章，你最接近哪一個？',
        choices:[
          {k:'A', text:'心裡有一點「還沒到」的悶——有些事方向已經知道了，我卻還在河這一邊'},
          {k:'B', text:'第19到28節一個支派一個名字——地還沒分，分地的人已經有名字了'},
          {k:'C', text:'我平常就習慣先把一件事的範圍和負責的人寫下來再動手，這一章對我不陌生'},
          {k:'D', text:'老實說，我手上的事連方向都還沒有，很難想像「還沒進去就先分好」'}
        ],
        responses:{
          A:'第2節那句「你們到了迦南地」，是在還沒到的時候說的，經文照樣把四面的邊界一一說完。\n\n向神開口，不必等到過了河：我還在河這一邊，這件事放在你面前。',
          B:'第17節說：「要給你們分地為業之人的名字」。名字是在地還沒分的時候就先給的，十個名字，每一個都只有一句：某支派，某人的兒子。',
          C:'第12節收在「這四圍的邊界以內，要作你們的地」。範圍先說清楚了，地卻還要過了河才拿得到。\n\n劃好範圍之後，向神的這一句接在後面：我劃得出範圍，結果在你手裡。',
          D:'方向還沒有，不用因為這一章就勉強說出一個。第29節記的，是耶和華所吩咐的那些人，經文沒有寫他們先找到了方向。'
        },
        reflectionTitle:'還沒到的地',
        reflection:'有哪一件事，你還在河這一邊，卻已經知道它的一道邊界，或一個名字？把它的樣子在心裡想完整，想到哪裡算哪裡。',
        baseItem:{emoji:'🧔', name:'一個首領', desc:'「又要從每支派中選一個首領幫助他們。」', slot:'body'},
        bonusItem:{emoji:'🔲', name:'四圍的邊界', desc:'「這四圍的邊界以內，要作你們的地。」', slot:'hat'}
  },
  // 要讓玩家注意到的一件事：神在人還沒需要之前，就先指定了六座城，而且連外人、寄居的也有份（35:11、15）。
  {
    chapter:'NUM35', sceneEmoji:'🏃', readTime:4,
    guide:{
      intro:'耶和華在摩押平原吩咐：各支派要從地業中給利未人四十八座城，其中六座是逃城，河東、迦南地各三座，外人和寄居的也可以逃去。故意打死人的，「故殺人的必被治死」（16節），不可收贖價；無意打死人的，會眾審判後要救他脫離報血仇的，歸入逃城，住到大祭司死了才回家。條例分的是兩種案子，讀的人不用把自己或身邊的人放進哪一種。',
      outline:[
        {nodes:'1-8節', text:'耶和華吩咐從以色列人的地業中給利未人四十八座城連郊野，其中六座是逃城；「人多的就多給，人少的就少給」（8節）。'},
        {nodes:'9-15節', text:'過了約旦河，要分出六座逃城，河東三座、迦南地三座，讓誤殺人的逃到那裡，不至於死，等他站在會眾面前聽審判；外人和寄居的也可以。 ✦'},
        {nodes:'16-28節', text:'用鐵器、石頭、木器打死人，或因怨恨、埋伏致死的，是故殺人的，必被治死，「報血仇的一遇見就殺他」（21節）；沒有仇恨、無意致死的，會眾照典章審判，使他歸入逃城，住到大祭司死了。'},
        {nodes:'29-34節', text:'這是世世代代的律例；要憑幾個見證人，不可憑一個見證；不收贖價，「因為血是污穢地的」（33節）；不可玷污所住之地，因為耶和華住在以色列人中間。'}
      ],
      focus:'今天聚焦在9-15節：逃城是為了「使誤殺人的不至於死」。',
      hard:[
        '16-21節和30-31節寫故殺人的「必被治死」，字句很直接，經文照實寫，不必替它找輕一點的說法。16-28節在分故意和無意兩種案子，是交給會眾審判用的條例；讀的人不用在心裡把自己或任何人歸進哪一種。如果這一章碰到你或家人經歷過的意外，可以找牧者或信任的屬靈同伴談談。',
        '「報血仇的」是替死者家討回血債的人（19節）。第27節說，誤殺人的若出了逃城的境外被他遇見殺了，「報血仇的就沒有流血之罪」。',
        '誤殺人的要住在逃城，「直等到受聖膏的大祭司死了」（25節），才可以回到自己的地業（28節）。經文沒有說明為什麼以大祭司的死為期。'
      ]
    },
    verse:'「你們所分出來的城，要作六座逃城。」',
    verseRef:'—— 民數記 35:13',
    scene:'還在約旦河東。摩西傳下耶和華的話：過了河，要分出逃城；腳下這一岸，也要有三座。',
    q:'以色列人還沒過約旦河，神就吩咐要分出六座城。哪一點最先停在你心上？',
    choices:[
      {k:'A', text:'第11節「可以逃到那裡」——知道有一個地方可去，我心裡就鬆了一口氣'},
      {k:'B', text:'我已經有這樣的地方，一個可以去的人，或教會的一角，這點我不陌生'},
      {k:'C', text:'第13-14節，河東三座、迦南三座，分在兩邊——我想知道為什麼這樣分'},
      {k:'D', text:'老實說，這章的條例我讀不太下去，沒有哪一點停下來'}
    ],
    responses:{
      A:'「可以逃到那裡」，這章寫了三次（6、11、15節）。說這話時，以色列人還沒過約旦河，可去的地方已經先說出來了。',
      B:'這六座城不是一個人拿出來的。第8節，各支派按所得的地分城給利未人，「人多的就多給，人少的就少給」。',
      C:'經文沒有說為什麼這樣分，只寫兩岸各三座；接著說，這些城也給「外人，並寄居的」（15節）。',
      D:'這章大半是條例：郊野的肘數、故意和無意、見證人。條例收在第34節：「我－耶和華住在以色列人中間。」前面讀不下去的，可以先放著。'
    },
    reflectionTitle:'可以去的地方',
    reflection:'你這陣子最想有一個什麼樣的地方？想著它的樣子，不急著形容，把這份想要擺在神面前。想不出來，空著也一樣擺在那裡。',
    baseItem:{emoji:'🏘️', name:'我住在其中之地', desc:'「你們不可玷污所住之地，就是我住在其中之地，因為我－耶和華住在以色列人中間。」', slot:'bg'},
    bonusItem:{emoji:'📍', name:'給外人和寄居的', desc:'「這六座城要給以色列人和他們中間的外人，並寄居的，作為逃城，使誤殺人的都可以逃到那裡。」', slot:'hand'}
  },
  // 要讓玩家注意到的一件事：民數記第六章的祝福在曠野路之前就說了；書停在約旦河這邊，路還沒走完，祝福一路跟著
  {
      chapter:'NUM36', sceneEmoji:'🏕️', readTime:3,
      type:'review', reviewOf:['NUM6','NUM9','NUM14','NUM20','NUM21','NUM27'],
      guide:{
        intro:'民數記最後一章。27章西羅非哈的五個女兒要到了父親的產業；這一章，同宗的族長來問摩西：她們若嫁到別的支派，這份地就跟著歸過去（3節）。摩西照耶和華的話回答：「她們可以隨意嫁人，只是要嫁同宗支派的人。」（6節）她們照著行，產業仍留在本支派（10-12節）。經文沒有寫她們心裡怎麼想，不必替她們補上委屈或甘心。',
        outline:[
          {nodes:'1-4節', text:'瑪拿西子孫基列的族長來到摩西和眾首領面前：西羅非哈的女兒若嫁別支派的人，祖宗的產業就要加到她們丈夫的支派，到了禧年也收不回來，本支派的地就減少了。'},
          {nodes:'5-9節', text:'摩西照耶和華的話說約瑟支派的人說得有理；西羅非哈的眾女兒可以隨意嫁人，只是要嫁同宗支派的人，好叫各支派各守各的產業。'},
          {nodes:'10-12節', text:'西羅非哈的眾女兒照耶和華吩咐摩西的行了：瑪拉、得撒、曷拉、密迦、挪阿都嫁了伯叔的兒子，產業仍留在同宗支派中。'},
          {nodes:'13節', text:'這是耶和華在摩押平原、約旦河邊、耶利哥對面，藉著摩西吩咐以色列人的命令典章——民數記到此結束。 ✦'}
        ],
        focus:'今天聚焦在最後一節：整卷收在約旦河邊；情境題回頭看這一路曠野。',
        hard:[
          '36:6 讀起來像在限制她們：27章要到的產業，這裡多了一條只能嫁同宗的規定。同一節前半是「她們可以隨意嫁人」，36:10 記下「耶和華怎樣吩咐摩西，西羅非哈的眾女兒就怎樣行。」經文沒有寫她們心裡怎麼想，讀的時候不必替她們補上委屈或甘心。',
          '拈鬮、禧年、「從這支派歸到那支派」這些說法不用細算，抓住一件事：每一支派分到的地，要留在那一支派。',
          '36:13 是全卷最後一句。民數記從西奈的曠野開始，收在摩押平原、約旦河邊——那地還沒有進去，書停在河的這一邊。'
        ]
      },
      verse:'「這是耶和華在摩押平原－約旦河邊、耶利哥對面－藉著摩西所吩咐以色列人的命令典章。」',
      verseRef:'—— 民數記 36:13',
      scene:'摩押平原，約旦河邊，河對面是耶利哥。你站在營邊，身後是從西奈走來的路，前面是還沒過的河。',
      q:'民數記第六章，曠野路還沒開始，祭司就先為百姓說了「願耶和華賜福給你，保護你」（6:24）。回頭看整卷曠野路，哪一幕最貼近你現在？',
      choices:[
        {k:'A', ref:'NUM27', text:'五個女兒站出來問的那一幕——我心裡有一件覺得不公平的事，想弄清楚可不可以開口'},
        {k:'B', ref:'NUM9', text:'雲彩停就住、起就走那一幕——我現在的日子大致就是跟著走，不太難'},
        {k:'C', ref:'NUM21', text:'一望銅蛇就活了那一幕——最近我不是把自己修好才抬頭，是撐不住了才抬頭'},
        {k:'D', text:'哪一幕都不太像我——老實說三十六章走下來，很多章我是硬讀過去的'}
      ],
      responses:{
        A:'想弄清楚能不能開口，是認真對待那件事。27章那五個姊妹，就是站在會幕門口，當著摩西和全會眾把話問出來的（27:2）。',
        B:'雲彩停留是兩天、一個月、一年，百姓都是停了就住營，收上去就起行（9:22）。一路跟著走的日子，也是這卷書走過的路。',
        C:'21章經文記的是一個動作：「凡被蛇咬的，一望這銅蛇就活了」（21:9）。望的人，都是已經被咬的人。',
        D:'名單、條例、數字，一章接著一章。三十六章走到這裡，硬讀過去的那幾章，也在這條路上。河的這一邊，你已經站到了。'
      },
      reflectionTitle:'河的這一邊',
      reflection:'第六章的祝福，一路跟到了約旦河邊。哪一段路，是你現在才看出自己被保護過的？\n\n在神面前，為你想到的一個人說這一句：「願耶和華賜福給你，保護你」（6:24）。',
      baseItem:{emoji:'🌳', name:'留在本族的產業', desc:'「她們的產業仍留在同宗支派中。」', slot:'hat'},
      bonusItem:{emoji:'👭', name:'照著行的眾女兒', desc:'「耶和華怎樣吩咐摩西，西羅非哈的眾女兒就怎樣行。」', slot:'body'}
  },
  // 要讓玩家注意到的一件事：百姓害怕、不肯上去的時候，摩西對他們說起的是一個畫面——神撫養他們，像人撫養兒子（1:31）。
  // 1:31 是摩西引自己當年在加低斯說過的話，「這地方」是加低斯，不是摩押；別寫成「四十年的撫養」。
  {
    chapter:'DEU1', sceneEmoji:'👂', readTime:5,
    guide:{
      intro:'出埃及第四十年，摩西在約旦河東的摩押地，對以色列眾人說話。他從走過的路講起：離開何烈山，到了加低斯，百姓不肯上去得那地；神起誓，那一代不得看見美地，迦勒、約書亞和孩子們要進去。百姓又說情願上去爭戰，神說「不要上去，也不要爭戰；因我不在你們中間」，他們不聽，擅自上山地去，被亞摩利人殺退。那一次他們回來哭號，耶和華沒有聽。',
      outline:[
        {nodes:'1-8節', text:'十一月初一日，摩西開始講律法。他先說，神在何烈山吩咐百姓：在這山上住的日子夠了，要起行，去得神向亞伯拉罕、以撒、雅各起誓應許的地。'},
        {nodes:'9-18節', text:'百姓多起來，摩西說這重任他獨自擔當不起，就立各支派的首領作官長；又囑咐審判官按公義判斷，不看人的外貌，不分貴賤。'},
        {nodes:'19-33節', text:'到了加低斯，十二個人去窺探，帶著果子回來說那是美地。百姓卻不肯上去，在帳棚裡發怨言，說耶和華恨他們。摩西對他們說不要怕，神曾撫養他們，如同人撫養兒子一般；他們在這事上仍不信。 ✦'},
        {nodes:'34-40節', text:'耶和華發怒起誓：那一代不得看見美地，惟有迦勒必得看見。摩西也不得進去；約書亞要使以色列人承受那地，婦人孩子也必進入。其餘的人要轉回曠野。'},
        {nodes:'41-46節', text:'百姓說得罪了耶和華，情願上去爭戰。神說不要上去，因為神不在他們中間；他們不聽從，擅自上去，被亞摩利人追趕殺退。他們回來哭號，摩西說：「耶和華卻不聽你們的聲音，也不向你們側耳。」百姓在加低斯住了許多日子。'}
      ],
      focus:'今天聚焦在第31節：百姓不肯往前的時候，摩西對他們說起的一個畫面。',
      hard:[
        '1節和7節有一串地名，不用記。抓住兩個就好：說話的地方在約旦河東，回顧的故事大半發生在加低斯。',
        '摩西一直說「你們」，講的卻多半是上一代在加低斯做的事。他的話裡又引了別人的話，讀到引號先看是誰說的：27節是百姓的怨言，31節是摩西的回答，35節起是耶和華起誓的話。',
        '37節摩西說「耶和華為你的緣故也向我發怒」，和民數記 20 章記這件事的寫法不同。兩處各自照著讀就好，這裡不用替它們對齊。'
      ]
    },
    verse:'「你們在曠野所行的路上，也曾見耶和華－你們的神撫養你們，如同人撫養兒子一般，直等你們來到這地方。」',
    verseRef:'—— 申命記 1:31',
    scene:'約旦河東，摩押地。你坐在人群裡，聽摩西講幾十年前的加低斯。他把當年對百姓說過的話，又說了一遍。',
    q:'百姓不肯上去的時候，摩西對他們說起一個畫面：神撫養你們，如同人撫養兒子一般，一路到這裡。聽到這句，你最接近哪一個？',
    choices:[
      {k:'A', text:'心裡軟了一下，我好像很久沒有被人顧著走一段路了'},
      {k:'B', text:'百姓在帳棚裡說神恨他們，摩西說神撫養他們，我想弄懂怎麼會差這麼多'},
      {k:'C', text:'我現在就是那個顧人的人，家裡的、身邊的，這個畫面我很熟'},
      {k:'D', text:'老實說，這個比喻我接不太住，心裡沒什麼感覺'}
    ],
    responses:{
      A:'這一節寫神顧以色列人，不是顧某一天，是一路顧到「這地方」。很久沒有，就先照實說很久沒有。今天挑一件小事讓別人替你做，一杯水、一頓飯都好，收下來，說聲謝謝。',
      B:'摩西這句話，是回百姓在第27節說的怨言，經文把兩邊的話都留了下來。今天寫下一個你想問摩西的問題：那個時候，你為什麼跟他們說這個？寫完先放著，不用找答案。',
      C:'那你大概知道，撫養人是一天一天的事；這一節說的，也是整段「在曠野所行的路上」。今天忙完以後，坐下來五分鐘，對自己說一句：這一段，我也在走。',
      D:'接不住，今天就先不接。這一節說的是神在曠野怎樣待他們，沒有問聽的人心裡有什麼感覺。今天把它讀一遍，讀到「直等你們來到這地方」就停，其他的先放著。'
    },
    reflectionTitle:'那一句話',
    reflection:'你不敢往前的時候，有誰對你說過一句話，你到現在還記得？寫下那一句。想不到的話，就寫你那時候最想聽見的一句。',
    baseItem:{emoji:'🗺️', name:'十一天的路程', desc:'「從何烈山經過西珥山到加低斯‧巴尼亞有十一天的路程。」', slot:'bg'},
    bonusItem:{emoji:'🧑‍⚖️', name:'不分貴賤', desc:'「審判的時候，不可看人的外貌；聽訟不可分貴賤，不可懼怕人，因為審判是屬乎神的。」', slot:'hand'}
  },
  // 要讓玩家注意到的一件事：說「交在你手中」之前，神先說了三次「不給」，每次都寫明那地已經給了誰（2:5、2:9、2:19）。
  // James 2026-12-20 定案（tone-guide 第十四節 Q1）：不出四選一、改排序，不碰 2:26 以後那場仗；導讀照原句寫 2:34；難處加求助句。
  {
    chapter:'DEU2', sceneEmoji:'🐫', readTime:5,
    guide:{
      intro:'百姓轉回曠野，在西珥山繞行了許多日子，才往北走。神說以掃、摩押、亞捫三處的地都不給他們，不可與那裡的人爭戰。從加低斯走到過撒烈溪，共三十八年，上一代的兵丁都死盡了。後半章，神說已把希實本王西宏和他的地交在他們手中，要與他爭戰；摩西差人求借路，西宏不容。他們擊殺了西宏、他的兒子和眾民，奪了各城，「連女人帶孩子，盡都毀滅，沒有留下一個」。',
      outline:[
        {nodes:'1-8節', text:'耶和華說繞行這山的日子夠了，要轉向北去。要經過以掃子孫的境界，那地已賜給以掃，不可爭戰，糧和水都要用錢買。神吩咐摩西對百姓說：「你走這大曠野，他都知道了。」同一節也說，這四十年神與他們同在，他們一無所缺。 ✦'},
        {nodes:'9-12節', text:'不可擾害摩押人，那地已經賜給羅得的子孫。括號裡補記從前住過的民族，也記下何利人被以掃的子孫除滅；名字不用記。'},
        {nodes:'13-16節', text:'百姓過了撒烈溪。從離開加低斯算起，共三十八年，那世代的兵丁都從營中滅盡；經文說是耶和華的手攻擊他們，正如他所起的誓。'},
        {nodes:'17-23節', text:'走近亞捫人的地，也不可擾害他們，那地同樣賜給了羅得的子孫。括號裡再補記從前的民族怎樣被除滅：住過亞捫人那地的利乏音人，經文說是「耶和華從亞捫人面前除滅他們」；亞衛人是被迦斐託人除滅。'},
        {nodes:'24-31節', text:'神吩咐他們過亞嫩谷，與西宏爭戰，得他的地。摩西差使者用和睦的話求借路，只走大道，糧和水都買；西宏不容他們經過。經文說，耶和華「使他心中剛硬，性情頑梗，為要將他交在你手中」。'},
        {nodes:'32-37節', text:'兩邊在雅雜交戰，摩西說神將西宏交給他們，以色列人擊殺了西宏、他的兒子和眾民，有人煙的各城盡都毀滅，牲畜和財物取為掠物。亞捫人的地和神所禁止的地方，他們沒有挨近。'}
      ],
      focus:'今天聚焦在1-24節這段路：神在哪裡說「不給」，又在哪裡說「交在你手中」。',
      hard:[
        '4-8節和民數記 20 章都寫到以東（以掃的子孫）：那裡記他們不肯讓路，這裡記神吩咐百姓怎樣經過。兩處寫法不同，各自照著讀就好。',
        '30節說耶和華「使他心中剛硬，性情頑梗，為要將他交在你手中」。出埃及記寫法老時也有剛硬的說法。這裡照原話讀，不作裁定；說的是西宏這個人的事。',
        '33-35節讀起來很重。經文照實記下來，不必替它辯護，也不必急著下判斷。如果這一段勾起了什麼，讀起來很難受，可以找牧者或信任的屬靈同伴談談。'
      ]
    },
    verse:'「你走這大曠野，他都知道了。」',
    verseRef:'—— 申命記 2:7',
    scene:'隊伍轉向北走，前面是以掃子孫住的西珥。你走在隊伍中間，前頭有話傳下來：這是弟兄的地，糧和水都要用錢買。',
    interact:{
      kind:'order',
      prompt:'第1-24節寫百姓往北走的一段路，和神在路上說的話。照經文的先後，把這幾件事排排看。',
      items:[
        {id:'a', text:'在西珥山繞行許多日子', ref:'2:1'},
        {id:'b', text:'以掃子孫的地，神說「我都不給你們」', ref:'2:5'},
        {id:'c', text:'摩押人的地，神說「我不賜給你為業」', ref:'2:9'},
        {id:'d', text:'起來，過了撒烈溪', ref:'2:13'},
        {id:'e', text:'亞捫人的地，神說「我不賜給你們為業」', ref:'2:19'},
        {id:'f', text:'西宏的地，神說「交在你手中」', ref:'2:24'}
      ],
      hint:'線索在第1、5、9、13、19、24節。溪在中間：過溪以前說了兩次不給，過溪以後還有一次。',
      doneText:'排完會看見，說「交在你手中」之前，神先說了三次不給，每一次都寫明那地已經給了誰：西珥山給了以掃，另外兩處給了羅得的子孫。第一次說不給的同一段話裡，還有第7節那句「你走這大曠野，他都知道了」。今天可以把第7節那句唸一次，唸完就好。',
      skipText:'沒關係，今天先不排。這段路寫在第1-24節，哪天想看再翻回來就好。'
    },
    reflectionTitle:'走了很久',
    reflection:'第7節的「他都知道了」，說的是以色列人走過的這大曠野。你有沒有一段走了很久的路，很少人知道它有多長？寫下來，寫到你想停的地方就好。',
    baseItem:{emoji:'🥾', name:'過了撒烈溪', desc:'「現在，起來過撒烈溪！於是我們過了撒烈溪。」', slot:'body'},
    bonusItem:{emoji:'🚧', name:'沒有挨近的地方', desc:'「惟有亞捫人之地，凡靠近雅博河的地，並山地的城邑，與耶和華－我們神所禁止我們去的地方，都沒有挨近。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：自己不能過去的摩西，被吩咐去做的是勉勵接下去的那個人（3:28）。
  {
    chapter:'DEU3', sceneEmoji:'💬', readTime:4,
    guide:{
      intro:'以色列人轉向巴珊，巴珊王噩出來交戰，耶和華將他和他的眾民交在以色列人手中。摩西說：「我們殺了他們，沒有留下一個」，又「把有人煙的各城，連女人帶孩子，盡都毀滅」。奪來的河東之地，他分給呂便、迦得和瑪拿西半支派，他們的勇士仍要在弟兄前面過去。摩西懇求過約旦河，耶和華不應允，要他上山頂觀看那地，並囑咐、勉勵將要帶百姓過去的約書亞。',
      outline:[
        {nodes:'1-7節', text:'噩和他的眾民在以得來交戰。耶和華叫摩西不要怕他，說已將他和他的眾民、他的地都交在摩西手中，要待他像從前待西宏一樣。以色列人殺了他們，奪了六十座有高牆的城和許多鄉村，盡都毀滅；牲畜和財物取為自己的掠物。'},
        {nodes:'8-11節', text:'從亞嫩谷直到黑門山，約旦河東兩個亞摩利王的地都奪了過來。括號裡補記黑門山的別名，又記利乏音人所剩下的只有噩，他的床是鐵的，長九肘，寬四肘。'},
        {nodes:'12-17節', text:'摩西分地：基列山地的一半，連同亞嫩谷和約旦河一帶的地，給呂便人和迦得人；其餘的基列和巴珊全地，給瑪拿西半支派。瑪拿西的子孫睚珥佔了亞珥歌伯全境，按自己的名字給那地取名；基列給了瑪吉。'},
        {nodes:'18-22節', text:'摩西吩咐得了地的人：勇士要帶著兵器，在弟兄前面過去；妻子、孩子、牲畜可以住在城裡，等弟兄也得了地、得享平安，才可以回來。他又對約書亞說，神怎樣向這二王行，也必向他要去的各國照樣行；不要怕他們，為他爭戰的是耶和華他的神。'},
        {nodes:'23-27節', text:'摩西懇求耶和華，先說神已將大力大能顯給他看，再求神容他過去，看約旦河那邊的美地。耶和華向他發怒，不應允他，說：「罷了！你不要向我再提這事。」又叫他上毗斯迦山頂，向東、西、南、北觀望，因為他必不能過這約旦河。'},
        {nodes:'28-29節', text:'耶和華要摩西囑咐約書亞，勉勵他，使他膽壯，因為他必在百姓前面過去，使他們承受那地。那時，他們住在伯‧毗珥對面的谷中。 ✦'}
      ],
      focus:'今天聚焦在第28節：神交代摩西，去對約書亞做的事。',
      hard:[
        '1-7節讀起來很重，第6節明寫了女人和孩子。經文怎麼寫，就照著讀，不必替它找理由。如果這一段讓你很難受，可以找牧者或信任的屬靈同伴談談。',
        '8-17節地名很多，不用記，知道約旦河東的地分給了呂便、迦得和瑪拿西半支派，就可以往下讀。11節寫了鐵床的尺寸，沒有寫噩的身高，不必往下猜。',
        '26節記的是摩西那一次的懇求。他說耶和華「因你們的緣故」向他發怒，和民數記 20 章的寫法不同；兩種寫法都留著，不必選一邊。'
      ]
    },
    verse:'「你卻要囑咐約書亞，勉勵他，使他膽壯；因為他必在這百姓前面過去，使他們承受你所要觀看之地。」',
    verseRef:'—— 申命記 3:28',
    scene:'營地在谷中，約旦河還沒有過。摩西把神吩咐他的話說給眾人聽，話裡有一個名字：約書亞。你認得這個名字，將來走在前面的就是他。',
    q:'一件事你還沒做完，要交到別人手上，還要你去勉勵他。你心裡比較接近哪一句？',
    choices:[
      {k:'A', text:'這對我不難，我會把知道的都教他，再跟他說放心去做'},
      {k:'B', text:'我會祝福他，只是心裡有點酸，那本來是我想做完的'},
      {k:'C', text:'我想先弄清楚他缺什麼、怕什麼，再想該說哪一句'},
      {k:'D', text:'老實說我做不到，我寧可把東西交一交，安靜走開'}
    ],
    responses:{
      A:'第28節寫了三件事：囑咐他、勉勵他、使他膽壯。做法也許一次就教得完，膽量常常要多說幾次才長得出來。上一個聽你這樣說話的人，現在走到哪裡了？',
      B:'第28節要摩西勉勵約書亞，沒有寫他開口時心裡是什麼滋味。心裡有點酸，祝福的話也不會因此變成假的。兩句可以都是真的：我很想自己做完；我也希望你做得成。',
      C:'約書亞要走在百姓前面。走在前面的人怕什麼，後面的人不一定看得出來。\n\n主啊，接手的這個人，他沒說出口的害怕，我看不見，求你使他膽壯。',
      D:'有一句不用當著他的面說：主啊，我給不了他的那幾句話，求你讓他從別人那裡聽見。東西一樣一樣交清楚，再安靜走開，那也是交給了他。'
    },
    reflectionTitle:'勉勵他',
    reflection:'有沒有一件你做過、或做到一半的事，現在正要交給誰？你最想告訴他的是哪一句？又有哪一句，到現在還說不出口？',
    baseItem:{emoji:'🏞️', name:'住在谷中', desc:'「於是我們住在伯‧毗珥對面的谷中。」', slot:'bg'},
    bonusItem:{emoji:'🤲', name:'顯給僕人看', desc:'「主耶和華啊，你已將你的大力大能顯給僕人看。」', slot:'hand'}
  },
  // 要讓玩家注意到的一件事：何烈山那天，百姓只聽見聲音、沒有看見形像（4:12）；摩西接著說「所以」要分外謹慎（4:15）。
  {
    chapter:'DEU4', sceneEmoji:'⛰️', readTime:5,
    guide:{
      intro:'摩西在摩押平原，對下一代回頭講何烈山那一天：百姓站在山下，山上有火焰、密雲、幽暗，耶和華從火焰中對他們說話，「你們只聽見聲音，卻沒有看見形像」（12節）。所以摩西說，要分外謹慎，不可雕刻偶像。他也說自己不能過約旦河；又說百姓過去住久了，就雕刻偶像，必在那地「速速滅盡」（26節），分散在萬民中；他接著也說，他們在那裡必尋求耶和華，耶和華不忘記與他們列祖所立的約（29-31節）。',
      outline:[
        {nodes:'1-8節', text:'摩西叫以色列人聽從遵行律例典章，好存活、進入所賜的地；不可加添，也不可刪減。巴力‧毗珥的事，耶和華把隨從的人從他們中間除滅了，專靠耶和華的人今日全都存活。遵行是他們在萬民眼前的智慧；萬民聽見會說：這大國的人真是有智慧、有聰明。摩西問：哪一大國的人有神與他們相近，像耶和華在以色列人求告的時候與以色列人相近呢？又有哪一大國有這樣公義的律例典章呢？'},
        {nodes:'9-14節', text:'摩西說要謹慎，殷勤保守心靈，免得忘記親眼所看見的事，要傳給子孫。他提起在何烈山站在耶和華面前的那日：百姓近前來站在山下，山上有火焰沖天，並有昏黑、密雲、幽暗；耶和華從火焰中對他們說話，只聽見聲音，沒有看見形像。耶和華指示他們十條誡，寫在兩塊石版上，又吩咐摩西教訓律例典章。 ✦'},
        {nodes:'15-24節', text:'因為那日沒有看見形像，摩西說要分外謹慎，不可雕刻男像女像、走獸飛鳥、爬物魚類的偶像，也不可被日月星勾引敬拜。耶和華把他們從埃及領出來，脫離鐵爐。摩西說耶和華因他們的緣故向他發怒，起誓不容他過約旦河，他要死在這地，他們卻必過去得那美地。他們要謹慎，不可忘記所立的約；因為耶和華是烈火，是忌邪的神。'},
        {nodes:'25-31節', text:'摩西說，他們在那地住久了，生子生孫，就雕刻偶像，行耶和華眼中看為惡的事；他呼天喚地作見證：必在那地「速速滅盡」，必盡行除滅；耶和華必使他們分散在萬民中，剩下的人數稀少，在那裡事奉人手所造的神。接著說，他們在那裡必尋求耶和華，盡心盡性尋求的時候就必尋見；日後遭遇患難必歸回；耶和華是有憐憫的神，不撇下、不滅絕，也不忘記起誓所立的約。這幾節是摩西對那些將被分散的人說的話。'},
        {nodes:'32-40節', text:'摩西請他們考察以前的世代：何曾有民聽見神在火中說話，還能存活？何曾有神從別國中領出一國人民，像耶和華在埃及為他們所行的？這是顯給他們看，要他們知道惟有耶和華是神。他從天上使他們聽見聲音，在地上使他們看見烈火；因愛他們的列祖，用大能領他們出埃及，將比他們強大的國民趕出去，把地賜給他們。他們要記在心上，遵守律例誡命。'},
        {nodes:'41-49節', text:'摩西在約旦河東分定三座城，讓無心殺了人、向來沒有仇恨的，可以逃到其中一座存活：比悉、拉末、哥蘭。後面幾節記下摩西所陳明的律法，是在伯‧毗珥對面的谷中；那裡原是亞摩利王西宏的地。以色列人得了他的地，又得了巴珊王噩的地，從亞嫩谷邊的亞羅珥，直到黑門山。'}
      ],
      focus:'今天聚焦在第12節：何烈山那天，百姓聽見的和沒有看見的。',
      hard:[
        '25-28節很重：「速速滅盡」「分散」，都是摩西對摩押平原上那一代人說的話，說的是他們日後在那地雕刻偶像的事。讀的時候先看是對誰說的；29-31節接著說的，也是對將被分散的那些人。',
        '21-22節摩西又說到耶和華「因你們的緣故向我發怒」，前面 3 章 26 節也說過一次。和民數記 20 章的寫法不同，原樣讀過去就好。',
        '摩西的話裡又有別人的話：6節「這大國的人真是有智慧，有聰明」是萬民聽見以後說的；10節「你為我招聚百姓」是耶和華在何烈山對摩西說的。32、33節在和合本裡合成一節。'
      ]
    },
    verse:'「耶和華從火焰中對你們說話，你們只聽見聲音，卻沒有看見形像。」',
    verseRef:'—— 申命記 4:12',
    scene:'四十年前的何烈山，山上是火焰、密雲、幽暗，山下的人只聽見聲音。那天的事，你是坐在摩押平原上，聽摩西一句一句講出來的。',
    q:'摩西說，那天站在山下的人，只聽見聲音，卻沒有看見形像。你會怎麼接這句話？',
    choices:[
      {k:'A', text:'這我不陌生，我一路走過來，靠的多半是聽見的話，不是看得見的東西'},
      {k:'B', text:'只聽見、看不見，我心裡會有點慌，想抓住一點看得見的'},
      {k:'C', text:'我想弄懂，為什麼那天只讓人聽見，不讓人看見'},
      {k:'D', text:'老實說，看不見的東西，我很難一直放在心上，過幾天就淡了'}
    ],
    responses:{
      A:'山下的人那天也沒有看見形像，只有聲音（12節）。你說一路靠的是聽見的話，那些話裡，最常在你耳邊的是誰說的？',
      B:'山下的人面前是火焰、昏黑、密雲（11節），沒有一樣是握得住的。慌的時候，手總想抓住點什麼。',
      C:'摩西後來說到為什麼讓他們聽見：「為要教訓你」（36節）。說到沒有看見，他接的是一句提醒：不可雕刻偶像。你想追下去的，是聽見的那一半，還是沒看見的那一半？',
      D:'連親眼看見過的人，摩西都怕他們忘了，才說「免得忘記你親眼所看見的事」（9節）。看見過的都會淡，何況是看不見的。淡了，也還可以再聽人說一次。'
    },
    reflectionTitle:'只有聲音',
    reflection:'「只聽見聲音，卻沒有看見形像。」這陣子，有沒有一件事，你也還看不見，只能先聽著？借這幾個字，寫幾行給神。',
    baseItem:{emoji:'👀', name:'親眼所看見的事', desc:'「你只要謹慎，殷勤保守你的心靈，免得忘記你親眼所看見的事，又免得你一生、這事離開你的心；總要傳給你的子子孫孫。」', slot:'hat'},
    bonusItem:{emoji:'🪔', name:'從火中所說的話', desc:'「他從天上使你聽見他的聲音，為要教訓你，又在地上使你看見他的烈火，並且聽見他從火中所說的話。」', slot:'body'}
  },
// 要讓玩家注意到的一件事：百姓怕得不敢聽，請摩西替他們去聽，耶和華說他聽見了。
  {
    chapter:'DEU5', sceneEmoji:'🔥', readTime:4,
    guide:{
      intro:'摩西把以色列眾人召來，講起何烈山那一天：耶和華從火中，面對面與他們說話，把十條吩咐說給全會眾。那時百姓懼怕那火，沒有上山，摩西站在耶和華和他們中間傳話。火焰燒山的時候，百姓的首領和長老來見摩西，說他們不敢再聽，請摩西替他們去聽。耶和華聽見了，把回答告訴摩西。',
      outline:[
        {nodes:'1-5節', text:'摩西叫眾人要聽、要學習、要謹守遵行。他說耶和華在何烈山立的約，不是與列祖立的，乃是與今日在這裡存活的這一代人立的。耶和華在山上從火中面對面與他們說話；那時百姓懼怕那火，沒有上山，摩西站在中間傳話。'},
        {nodes:'6-15節', text:'耶和華先說：「我是耶和華－你的神，曾將你從埃及地為奴之家領出來。」接著是：不可有別的神；不可雕刻偶像，不可跪拜事奉，因為他是忌邪的神。他說：「恨我的，我必追討他的罪，自父及子，直到三、四代」；「愛我、守我誡命的，我必向他們發慈愛，直到千代」。再來是不可妄稱他的名，因為妄稱的，耶和華必不以他為無罪；以及守安息日：六日做工，第七日連僕婢、牲畜、寄居的客旅都不做工，要記念在埃及作過奴僕。'},
        {nodes:'16-21節', text:'接著是孝敬父母，不可殺人、不可姦淫、不可偷盜、不可作假見證陷害人，不可貪戀人的妻子，也不可貪圖人的房屋、田地、僕婢、牛、驢和一切所有。'},
        {nodes:'22-27節', text:'摩西說，這些話是耶和華在山上從火中、雲中、幽暗中大聲曉諭全會眾的，此外沒有添別的話。火焰燒山，百姓聽見從黑暗中出來的聲音，首領和長老來就近摩西，說：「今日我們得見神與人說話，人還存活。」又說：「現在這大火將要燒滅我們，我們何必冒死呢？」「若再聽見耶和華－我們神的聲音就必死亡。」最後他們請求：「求你近前去，聽耶和華－我們神所要說的一切話，將他對你說的話都傳給我們，我們就聽從遵行。」'},
        {nodes:'28-31節', text:'摩西說，耶和華聽見了他們對他說的話，對他說：「這百姓的話，我聽見了；他們所說的都是。」耶和華又說，惟願他們存這樣的心敬畏他，常遵守他的一切誡命，使他們和子孫永遠得福；這是對那一代人說的。他吩咐百姓回帳棚去，要摩西站在他那裡，聽一切誡命、律例、典章，再去教訓他們。 ✦'},
        {nodes:'32-33節', text:'摩西對眾人說：「所以，你們要照耶和華－你們神所吩咐的謹守遵行，不可偏離左右。」又說，這樣行，是要他們在所要承受的地上存活得福，日子得以長久。'}
      ],
      focus:'今天聚焦在第28節：百姓說完他們的害怕，耶和華回的那兩句話。「都是」的意思是都說得對。',
      hard:[
        '這章引號裡常常又有別人的話，讀到引號先看是誰在說：6-21節是耶和華說的，由摩西轉述；24-27節是首領和長老說的；28-31節是耶和華對摩西說的。6-21節的十條，和出埃及記 20 章是同一批，一條一條讀，不用背。',
        '9節和10節要連著讀：9節說到追討恨他的人，10節說到向愛他的人發慈愛。這裡照原句讀，不用拿它去對照任何人家裡的事。',
        '12-15節的安息日，經文在這裡只講吩咐和理由，沒有談今天該怎麼守，照著讀就好。15節給的理由是記念在埃及作過奴僕，和出埃及記 20 章寫的理由不同，兩處各自照著讀。'
      ]
    },
    verse:'「你們對我說的話，耶和華都聽見了。耶和華對我說：這百姓的話，我聽見了；他們所說的都是。」',
    verseRef:'—— 申命記 5:28',
    scene:'何烈山腳下，山上的火還在燒。你站在人群後面，看著首領和長老一個一個走到摩西面前。',
    q:'百姓怕得不敢再聽，請摩西替他們去聽，耶和華說：這百姓的話，我聽見了。輪到你自己對神開口，下面哪一個最像你？',
    choices:[
      {k:'A', text:'我不怕，平常想到什麼就直接跟神說'},
      {k:'B', text:'我常覺得自己不配直接開口，會想有人先替我說'},
      {k:'C', text:'我想知道，他說「他們所說的都是」，到底是指哪幾句'},
      {k:'D', text:'老實說，我現在對神什麼都不想說，也說不出口'}
    ],
    responses:{
      A:'那天山腳下的人，怕得沒有上山。你不怕，是什麼時候開始的？是哪個人、哪件事，讓你到今天能直接開口？',
      B:'那天山腳下的人也沒有自己上去，是請摩西近前去聽，再傳給他們。耶和華對摩西說：「這百姓的話，我聽見了」。你想請人先替你說的，是哪一件？',
      C:'百姓前面說了三樣：他們怕，請摩西去聽，聽了就遵行。「都是」是都說得對的意思，沒有挑掉哪一句。不敢再聽的那一句，也在裡面。',
      D:'什麼都不想說，就先不說。這一節記的是那天山腳下的事，沒有哪一句在催你。真要開口的那天，頭一句說我其實不想說，也沒關係。'
    },
    reflectionTitle:'當面說',
    reflection:'這陣子，有什麼話你一直沒有當面對神說？寫一段，整段都直接說給他聽，照你平常說話的口氣，寫完就放在那裡。',
    baseItem:{emoji:'🧭', name:'近前去聽', desc:'「求你近前去，聽耶和華－我們神所要說的一切話，將他對你說的話都傳給我們，我們就聽從遵行。」', slot:'hand'},
    bonusItem:{emoji:'🏕️', name:'回帳棚去', desc:'「你去對他們說：你們回帳棚去吧！」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：兒子問「這些吩咐是什麼意思」，父母的回答不是從吩咐開始，是從人在埃及作奴僕、耶和華把他們領出來開始；吩咐在第24節才出現。
  {
    chapter:'DEU6', sceneEmoji:'🧒', readTime:5,
    guide:{
      intro:'摩西對進迦南前的以色列人說：「以色列啊，你要聽」，耶和華是獨一的主，要盡心、盡性、盡力愛他，又警告他們進了美地、吃飽以後不可忘記他。後面說到日後兒子問起這些吩咐是什麼意思，父母怎樣回答。',
      outline:[
        {nodes:'1-3節', text:'摩西說，這是耶和華所吩咐教訓的誡命、律例、典章，要在所要過去得為業的地上遵行，使他們敬畏耶和華，日子得以長久。他叫以色列人要聽，要謹守遵行，使他們「得以享福，人數極其增多」。'},
        {nodes:'4-9節', text:'「耶和華－我們神是獨一的主」，要「盡心、盡性、盡力愛耶和華－你的神」（馬可福音 12 章也提到這兩節）。摩西又說，今日所吩咐的話都要記在心上，殷勤教訓兒女，坐在家裡、行在路上、躺下、起來，都要談論；也要繫在手上為記號，戴在額上為經文，寫在房屋的門框上和城門上。'},
        {nodes:'10-12節', text:'耶和華要領他們進入向亞伯拉罕、以撒、雅各起誓應許的地：有「又大又美」的城邑，有房屋、水井、葡萄園、橄欖園，經文說都是「非你所建造的」、「非你所裝滿的」、「非你所鑿成的」、「非你所栽種的」，「你吃了而且飽足」。摩西說，那時要謹慎，免得忘記將他們從埃及地、為奴之家領出來的耶和華。'},
        {nodes:'13-19節', text:'要敬畏、事奉耶和華，指著他的名起誓；不可隨從四圍國民的別神。摩西說，「在你們中間的耶和華－你神是忌邪的神，惟恐耶和華－你神的怒氣向你發作，就把你從地上除滅」。不可像在瑪撒那樣試探耶和華；要留意遵守他的誡命、法度、律例，他眼中看為正、看為善的都要遵行。第19節：照耶和華所說的，要從他們面前攆出一切仇敵。'},
        {nodes:'20-25節', text:'日後兒子問這些法度、律例、典章是什麼意思，摩西交代父母怎樣回答。回答的最後一句是：「我們若照耶和華－我們神所吩咐的一切誡命謹守遵行，這就是我們的義了」。 ✦'}
      ],
      focus:'第5節吩咐要愛；第20-24節，孩子問這些吩咐的意思，聽聽父母從哪裡講起。',
      hard:[
        '第10-11節和第19節讀起來很重：城邑、房屋是「非你所建造的」，仇敵要被攆出。經文照實記，不必替它辯護，也不必急著下判斷。',
        '第15節說「就把你從地上除滅」，是摩西對當時的以色列說的警告。讀的時候，這個「你」指的是摩押平原上的那些人。',
        '第25節說「這就是我們的義了」，和新約說的因信稱義，放在一起讀會覺得不一樣。兩邊各照原話讀，不急著合成一個答案。'
      ]
    },
    verse:'「你要盡心、盡性、盡力愛耶和華－你的神。」',
    verseRef:'—— 申命記 6:5',
    scene:'摩押平原的營地裡，摩西說到日後的事：有一天，孩子會問大人，神吩咐的這些是什麼意思。你旁邊就坐著一個孩子。',
    interact:{
      kind:'order',
      prompt:'孩子問起這些法度、律例、典章，摩西交代父母這樣回答（第21-24節）。照經文的先後，把回答裡的五件事排排看。',
      items:[
        {id:'a', text:'「我們在埃及作過法老的奴僕」', ref:'6:21'},
        {id:'b', text:'「耶和華用大能的手」把我們領出來', ref:'6:21'},
        {id:'c', text:'「重大可怕的神蹟奇事」施行在埃及', ref:'6:22'},
        {id:'d', text:'「要領我們進入他向我們列祖起誓應許之地」', ref:'6:23'},
        {id:'e', text:'「耶和華又吩咐我們遵行這一切律例」', ref:'6:24'}
      ],
      hint:'線索在第21、22、23、24節。第21節裡有兩件事：先說人在哪裡，再說耶和華做了什麼。',
      doneText:'排完看順序：回答從「我們在埃及作過法老的奴僕」開始，神做的事講了三節，吩咐到第24節才出現。孩子問的是吩咐的意思，父母先講的是一段經過。第5節要他們愛的，就是這段經過裡領他們出來的耶和華。',
      skipText:'不排也行。第20-24節在經文裡好好放著，想看的時候再來。'
    },
    reflectionTitle:'從哪裡說起',
    reflection:'父母回答的時候，先說的是神做過的事。如果有人問你為什麼來讀聖經，你會先說哪一件事？想不到也可以，寫現在想到的第一句。\n\n主，這件事我還記得。',
    baseItem:{emoji:'🧒', name:'孩子問起的時候', desc:'「日後，你的兒子問你說：耶和華－我們神吩咐你們的這些法度、律例、典章是甚麼意思呢？」', slot:'body'},
    bonusItem:{emoji:'☝️', name:'獨一的主', desc:'「以色列啊，你要聽！耶和華－我們神是獨一的主。」', slot:'hat'}
  },
  // 要讓玩家注意到的一件事：摩西說到神為什麼揀選以色列人，先排除了人數多這個理由，給的理由是愛和起過的誓（7:7-8）。
  // 7:7-8 是摩西在摩押平原對以色列人說的話；7:2、7:16、7:24 照原句留在導讀，不進題目、金句、裝備。
  {
    chapter:'DEU7', sceneEmoji:'👥', readTime:4,
    guide:{
      intro:'以色列人要進去的地方住著七國的民，都比他們強大。摩西吩咐，神將這些人交給他們擊殺的時候，「你要把他們滅絕淨盡，不可與他們立約，也不可憐恤他們」（2節）。接著他說到神為什麼揀選以色列人：不是因為人數多，「只因耶和華愛你們」，又因要守向他們列祖所起的誓（7-8節）。後半章他要百姓聽從典章，又說那些國的民雖然更多，也不要懼怕，要記念神在埃及所行的事。',
      outline:[
        {nodes:'1-5節', text:'赫人、迦南人等七國的民要被趕出、滅絕。不可與他們結親，摩西給的理由是兒子會轉離不跟從主，去事奉別神，神的怒氣就向以色列人發作，「就速速地將你們滅絕」。要拆毀祭壇，打碎柱像，砍下木偶，焚燒偶像。'},
        {nodes:'6-8節', text:'以色列歸神為聖潔的民，神從萬民中揀選他們作自己的子民。揀選不是因為人數多於別民；是因為神愛他們，又要守向列祖所起的誓，就用大能的手領他們脫離埃及王法老的手。 ✦'},
        {nodes:'9-11節', text:'摩西說耶和華是信實的神，向愛他、守他誡命的人守約，施慈愛，直到千代；「向恨他的人當面報應他們，將他們滅絕」，決不遲延。所以要謹守遵行摩西今日所吩咐的誡命、律例、典章。'},
        {nodes:'12-16節', text:'百姓果然聽從，神就照所起的誓守約，施慈愛，使他們人數增多，土地和牛羊都有出產；經文說男女、牲畜沒有不能生養的，一切的病症都離開，埃及的惡疾只加在恨他們的人身上。神所交給他們的一切人民要除滅，「你眼不可顧惜他們」；也不可事奉他們的神，因為這必成為網羅。'},
        {nodes:'17-24節', text:'若心裡說那些國的民更多，怎能趕出他們，摩西說不要懼怕，要牢牢記念神向法老和埃及全地所行的事。神必打發黃蜂，直到剩下而藏躲的人也滅亡；又要將他們漸漸趕出，不可速速滅盡，恐怕野地的獸多起來。他們的君王也要交在以色列人手中，名從天下消滅，沒有一人站立得住，「直到你將他們滅絕了」。'},
        {nodes:'25-26節', text:'雕刻的神像要用火焚燒，上面的金銀不可貪圖，也不可收取。可憎的物不可帶進家去，「不然，你就成了當毀滅的，與那物一樣」；要十分厭惡，十分憎嫌。'}
      ],
      focus:'今天聚焦在7-8節：為什麼是以色列人，摩西給的理由。',
      hard:[
        '這章讀起來很重。2節、16節、24節都是滅絕的吩咐，是摩西對當時的以色列人說的，經文照實寫下，不必替它找輕一點的說法。讀到這裡心裡沉，就帶著那份沉往下讀。',
        '3-5節不可結親、拆毀祭壇，對象是1節點名的那七國。讀的時候停在那裡，不往今天的婚姻或別人的信仰上接。',
        '12-15節說到生養和病症，是摩西對當時整個以色列說的。讀的時候，不拿這幾節去解釋哪一個人為什麼生病、為什麼沒有孩子，也不拿來推論誰聽從了就不會生病。'
      ]
    },
    verse:'「耶和華專愛你們，揀選你們，並非因你們的人數多於別民，原來你們的人數在萬民中是最少的。」',
    verseRef:'—— 申命記 7:7',
    scene:'七個國名一個一個念完，每一國都比以色列人強大。你站在聽的人中間，再往後，摩西說到以色列人自己的人數。',
    q:'摩西說揀選的理由，不說人數，說的是愛。聽到這樣的理由，你心裡最先冒出哪一句？',
    choices:[
      {k:'A', text:'有點羨慕。不用先贏過別人就被選上，這種事我很少遇到'},
      {k:'B', text:'愛算是理由嗎？我想知道為什麼偏偏是他們'},
      {k:'C', text:'這個我懂。有人就是這樣愛我的，不是因為我做了什麼'},
      {k:'D', text:'老實說，我做不到不去比。別人多少、我多少，我一定先看這個'}
    ],
    responses:{
      A:'這兩節說到揀選，沒有提以色列人贏過誰。羨慕這樣的事，不用不好意思。\n\n主，我也想這樣被愛。',
      B:'第8節給了兩個緣故：愛，和向列祖起過的誓。再追問下去，為什麼愛，經文就停在那裡了。要是真的找得到一個理由，你會希望它是什麼？',
      C:'那你讀到第8節，大概不覺得陌生。真的去問那個人為什麼，對方多半也講不出一套道理，頂多回你一句：問這個幹嘛，就是你啊。',
      D:'比了這麼久，不會讀完一節就停。第7節照實說以色列人「在萬民中是最少的」，第8節的理由還是愛。\n\n我又在比了，主，我自己停不下來。'
    },
    reflectionTitle:'說不出理由',
    reflection:'有沒有一次，你被誰選中、被誰留下，卻說不出自己憑什麼？那時候心裡是什麼滋味？要是一時想不到，就寫寫你希望那個人是誰。',
    baseItem:{emoji:'📣', name:'今日吩咐的話', desc:'「所以，你要謹守遵行我今日所吩咐你的誡命、律例、典章。」', slot:'hand'},
    bonusItem:{emoji:'🌠', name:'向列祖起過的誓', desc:'「只因耶和華愛你們，又因要守他向你們列祖所起的誓，就用大能的手領你們出來，從為奴之家救贖你們脫離埃及王法老的手。」', slot:'hat'}
  },
  // 要讓玩家注意到的一件事：摩西講四十年這麼長的路，也講到了身上的衣服和腳（8:4）。
  // 8:2-5 是摩西替那四十年說的話，不套到玩家現在的難處；8:18 不寫成發財的保證（tone-guide 第十四節申 8）。
  {
    chapter:'DEU8', sceneEmoji:'👣', readTime:4,
    guide:{
      intro:'摩西要以色列人記念曠野的四十年。他這樣說那四十年：神苦煉他們，試驗他們，任他們飢餓，又賜嗎哪給他們吃；衣服沒有穿破，腳也沒有腫。前面是有河有泉的美地。摩西叮囑他們，等到吃得飽足、房屋蓋好、金銀增添的時候，要謹慎，免得忘記神；若忘記神，隨從別神，「你們必定滅亡」。',
      outline:[
        {nodes:'1節', text:'摩西說，他今日所吩咐的一切誡命要謹守遵行，好叫以色列人存活，人數增多，進去得神向他們列祖起誓應許的那地。'},
        {nodes:'2-6節', text:'摩西說，神在曠野引導他們這四十年，「是要苦煉你，試驗你，要知道你心內如何，肯守他的誡命不肯」。神任他們飢餓，又賜嗎哪，使他們知道「人活著不是單靠食物，乃是靠耶和華口裡所出的一切話」（馬太福音4章也引了這句）。這四十年，他們的衣服沒有穿破，腳也沒有腫。摩西又說，神管教他們，好像人管教兒子一樣；要遵行神的道，敬畏他。 ✦'},
        {nodes:'7-10節', text:'神領他們進入美地，那裡有河、有泉，有麥子、果樹和蜜，不缺食物，石頭是鐵，山內可以挖銅。摩西說，吃得飽足，就要稱頌神。'},
        {nodes:'11-18節', text:'摩西要他們謹慎，免得忘記神。恐怕他們吃飽了，有了房屋、牛羊、金銀，就心高氣傲，忘記神曾領他們出埃及，經過有火蛇、蠍子的曠野，使水從磐石中流出來，又賜嗎哪，「是要苦煉你，試驗你，叫你終久享福」。恐怕他們心裡說：「這貨財是我力量、我能力得來的。」摩西說，得貨財的力量是神給的，為要堅定他向列祖起誓所立的約。'},
        {nodes:'19-20節', text:'摩西警戒他們：若忘記神，隨從別神，事奉敬拜，「你們必定滅亡」。神在他們面前怎樣使列國的民滅亡，他們也必照樣滅亡，因為不聽從神的話。'}
      ],
      focus:'今天聚焦在第4節：講四十年的路，摩西也講到了衣服和腳。',
      hard:[
        '2-5節有「苦煉」「試驗」「任你飢餓」「管教」，讀起來很重。這是摩西對走過曠野的以色列人，說他們那四十年。讀的時候留在那四十年裡，不用拿來解釋自己或別人正在受的苦。',
        '17節引號裡的話，是摩西擔心以色列人日後會在心裡說的。18節說得貨財的力量是神給的，同一句接著說「為要堅定他向你列祖起誓所立的約」。這句說的是神和以色列列祖的約，不是在講怎樣會有錢。',
        '19-20節的警戒很直接，是摩西對快要進那地的以色列人說的，條件寫在前半句：忘記神，隨從別神，事奉敬拜。照原句讀，不用拿來給自己或身邊的人下結論。'
      ]
    },
    verse:'「這四十年，你的衣服沒有穿破，你的腳也沒有腫。」',
    verseRef:'—— 申命記 8:4',
    scene:'摩西的聲音從前面傳過來，正說到這四十年。旁邊的人低頭看了看自己的衣角，你也跟著看了一眼腳上的灰。',
    q:'衣服和腳，平常很少有人特地提起。換成你回頭看自己走過的一段日子，哪一句比較像你？',
    choices:[
      {k:'A', text:'這種小事我記得住，一頓熱飯、一雙好走的鞋，我常會想起來'},
      {k:'B', text:'四十年有那麼多大事，我想知道摩西為什麼要提衣服和腳'},
      {k:'C', text:'有些東西一直都在，我從來沒留意過，想到有點不好意思'},
      {k:'D', text:'老實說，我那段日子有東西真的破了，這句話我說不出口'}
    ],
    responses:{
      A:'熱飯吃完就沒了，鞋子穿久了也會換，記得的人才知道它們來過。你最常想起的那一件，有沒有跟誰說過？',
      B:'摩西把衣服和腳，跟飢餓、嗎哪放在同一段話裡講。大事當天就看得出來；一件衣服沒有破，要走很久以後回頭，才看得出來。',
      C:'沒有壞的東西不會出聲，所以容易漏掉。衣服沒破、腳沒腫，是摩西回頭講四十年的時候說的。隔了很久才看見，也是看見了。',
      D:'第4節講的是以色列人的那四十年，你的那一段，由你照實講。破了就是破了，不用為了這一節，把它說成沒有破。'
    },
    reflectionTitle:'衣服和腳',
    reflection:'你身邊有沒有一樣用了很久的東西，到現在還在？寫下它是什麼、磨到哪裡了。不用想該對神說什麼，就當作拿給他看。如果先想到的是已經壞掉的那一樣，也可以拿給他看。',
    baseItem:{emoji:'🍽️', name:'吃飽以後的稱頌', desc:'「你吃得飽足，就要稱頌耶和華－你的神，因他將那美地賜給你了。」', slot:'body'},
    bonusItem:{emoji:'🫒', name:'有橄欖樹和蜜的地', desc:'「那地有小麥、大麥、葡萄樹、無花果樹、石榴樹、橄欖樹，和蜜。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：摩西替百姓求，沒有說一句百姓的好話，說的是「他們是你的百姓」（9:26-29）。
  {
    chapter:'DEU9', sceneEmoji:'🙇', readTime:5,
    guide:{
      intro:'過約旦河以前，摩西吩咐百姓，心裡不可說「耶和華將我領進來得這地是因我的義」。他要他們記念在曠野怎樣惹神發怒：在何烈山，百姓鑄成牛犢，神對摩西說「我要滅絕他們，將他們的名從天下塗抹」。摩西下山，把兩塊約版摔碎，又俯伏在神面前四十晝夜。章末四節，是他替百姓祈禱的話。',
      outline:[
        {nodes:'1-3節', text:'摩西說，百姓要過約旦河，進去趕出比他們強大的國民。那裡的城邑「廣大堅固、高得頂天」，那民是又大又高的亞衲族人。耶和華在百姓前面過去，「如同烈火，要滅絕他們，將他們制伏在你面前」；百姓要照耶和華所說的趕出他們，「使他們速速滅亡」。'},
        {nodes:'4-6節', text:'得這地，不是因百姓的義，也不是因他們心裡正直。摩西給的理由有兩個：「乃是因這些國民的惡」，又因耶和華要堅定他向亞伯拉罕、以撒、雅各起誓所應許的話。他接著對百姓說：「你本是硬著頸項的百姓。」'},
        {nodes:'7-14節', text:'摩西說，從出埃及地那日直到如今，「你們時常悖逆耶和華」；在何烈山，耶和華惱怒他們，要滅絕他們。那時摩西在山上四十晝夜，沒有吃喝，領受神用指頭寫的兩塊石版。耶和華叫他趕快下去，因為百姓已經偏離了道，鑄成了偶像；又說這百姓硬著頸項，「你且由著我，我要滅絕他們，將他們的名從天下塗抹」，要使摩西的後裔成為更大更強的國。'},
        {nodes:'15-21節', text:'摩西下山，看見牛犢，就把兩塊版扔下去，在百姓眼前摔碎。他像從前一樣俯伏四十晝夜，沒有吃喝。耶和華大發烈怒，要滅絕百姓，摩西甚害怕；他說，那次耶和華又應允了他。耶和華也向亞倫發怒，要滅絕他，摩西又為亞倫祈禱。牛犢用火焚燒，磨得細如灰塵，撒在從山上流下來的溪水中。'},
        {nodes:'22-24節', text:'在他備拉、瑪撒、基博羅‧哈他瓦，百姓又惹耶和華發怒。耶和華打發他們離開加低斯‧巴尼亞，叫他們上去得地，他們違背命令，「不信服他，不聽從他的話」。摩西說：「自從我認識你們以來，你們常常悖逆耶和華。」'},
        {nodes:'25-29節', text:'因耶和華說要滅絕百姓，摩西照舊俯伏四十晝夜。他求神不要滅絕他們，求神記念亞伯拉罕、以撒、雅各，「不要想念這百姓的頑梗、邪惡、罪過」，免得埃及地的人說，耶和華不能領他們進應許之地，又因恨他們，要在曠野殺他們。最後他說，他們是神的百姓，神的產業，是神領出來的。 ✦'}
      ],
      focus:'今天聚焦在26-29節：摩西替百姓祈禱，說了哪些話。',
      hard:[
        '「滅絕」在這章反覆出現，說的不是同一群人：3節是約旦河那邊的國民，20節是亞倫，8、14、19、25、26節是以色列百姓。每次讀到，先看清楚在說誰，再照原句讀過去。',
        '6節「硬著頸項」、24節「常常悖逆」，是摩西對要過河的以色列人說的，講的是他們從出埃及到河邊這一路。「你」和「你們」指的是那些人，讀的時候不必換成自己的名字。',
        '「四十晝夜」在9、11、18、25節各出現一次：前兩次說的是上山領受石版，後兩次說的是俯伏在耶和華面前。出埃及記32章也記了牛犢這件事，先後和這裡不完全一樣，各照各的次序讀。'
      ]
    },
    verse:'「其實他們是你的百姓，你的產業，是你用大能和伸出來的膀臂領出來的。」',
    verseRef:'—— 申命記 9:29',
    scene:'摩押平原上，摩西一件一件講百姓做過的事，連亞倫也講到了。講到他為這些人祈禱，你抬起頭，想聽他能替他們說什麼好話。',
    q:'摩西祈禱的時候，沒有說一句百姓的好話，他說的是「他們是你的百姓」。有沒有一個人，你一時也說不出他什麼好話？如果要替他向神開口，你開得了口嗎？',
    choices:[
      {k:'A', text:'我捨不得他，可是每次要開口，都先嘆一口氣'},
      {k:'B', text:'他傷過我。要我替他求，我現在不願意'},
      {k:'C', text:'開得了口，有幾個這樣的人，我平常就會跟神提起'},
      {k:'D', text:'我會先想，好話一句都沒有，摩西是憑什麼求的'}
    ],
    responses:{
      A:'捨不得和嘆氣，可以一起帶著開口。摩西連百姓的「頑梗、邪惡、罪過」都照實說了，還是替他們求。\n\n主，他那個樣子，你也看見了。求你不要放下他。',
      B:'被他傷過，不願意就是不願意，誰也不該催你站到他那一邊去。\n\n主，我這裡還在痛。他的名字，我今天不想提。',
      C:'提久了，有時候只剩一個名字，前後都不知道還能加什麼。那就只說名字，說完停在那裡，也是替他開過口了。',
      D:'摩西求的時候說了三件事：他們是神領出來的產業；求神記念亞伯拉罕、以撒、雅各；還有，那地的人會怎麼說（26-28節）。沒有一件是在誇百姓。這三件，哪一件是你沒想到的？'
    },
    reflectionTitle:'他是誰',
    reflection:'想一個人，你說不出他什麼好話。先不寫他好不好，只寫他是誰、怎麼走到今天的，你會怎麼寫？不想寫名字，用一個字代替也行。傷過你的人，不用選他。',
    baseItem:{emoji:'🙏', name:'為百姓祈禱', desc:'「他們是你的產業，是你用大力救贖的，用大能從埃及領出來的。」', slot:'hand'},
    bonusItem:{emoji:'🌄', name:'沒有吃喝的四十晝夜', desc:'「那時我在山上住了四十晝夜，沒有吃飯，也沒有喝水。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：10:18 先寫神怎樣待孤兒寡婦和寄居的，10:19 才說「所以你們要憐愛寄居的」；神先做，才有那個「所以」，後面接的理由是他們在埃及地也作過寄居的。
  {
    chapter:'DEU10', sceneEmoji:'🤝', readTime:4,
    guide:{
      intro:'摩西在摩押平原繼續對以色列人說話。他先說第二對石版：先前摔碎的那一對，神吩咐他重新鑿兩塊，字再寫上去。後面他說神向以色列要的是什麼，又說這位神是萬神之神、萬主之主，也為孤兒寡婦伸冤、憐愛寄居的。',
      outline:[
        {nodes:'1-5節', text:'耶和華吩咐摩西鑿出兩塊石版，和先前的一樣，上山來，又做一個木櫃。先前摔碎的那版上的字，神要寫在新版上。摩西用皂莢木做櫃，鑿出石版上山；神把大會之日從火中所傳的十條誡，照先前所寫的，寫在版上。摩西下山，把版放在櫃中。'},
        {nodes:'6-9節', text:'以色列人從比羅比尼‧亞干起行，到了摩西拉；亞倫死在那裡，葬在那裡，他兒子以利亞撒接續他供祭司的職分。他們又起行，到了谷歌大和約巴他。那時神把利未支派分別出來，抬約櫃、侍立事奉、奉他的名祝福；所以利未人在弟兄中無分無業，耶和華是他的產業。'},
        {nodes:'10-11節', text:'摩西說，他又像從前在山上住了四十晝夜，那一次耶和華也應允他，不忍將百姓滅絕。耶和華吩咐他起來引導這百姓，進去得神向列祖起誓應許所賜之地。'},
        {nodes:'12-16節', text:'摩西問，耶和華向以色列所要的是什麼：敬畏他，遵行他的道，愛他，盡心盡性事奉他，遵守他的誡命律例，為要叫他們得福。天和天上的天、地和地上所有的，都屬耶和華；他只喜悅列祖，愛他們，揀選他們的後裔。摩西說：「你們要將心裡的污穢除掉，不可再硬著頸項。」'},
        {nodes:'17-19節', text:'耶和華是萬神之神、萬主之主，至大的神，大有能力，大而可畏，不以貌取人，也不受賄賂。他為孤兒寡婦伸冤，又憐愛寄居的，賜給他衣食。接著摩西說：「所以你們要憐愛寄居的，因為你們在埃及地也作過寄居的。」 ✦'},
        {nodes:'20-22節', text:'摩西說，要敬畏耶和華，事奉他，專靠他，指著他的名起誓。他是以色列所讚美的神，做了那大而可畏的事，是他們親眼所看見的。列祖七十人下埃及，現在耶和華使他們如同天上的星那樣多。'}
      ],
      focus:'今天聚焦在第18-19節：「憐愛寄居的」這幾個字，連著出現了兩次。',
      hard:[
        '第6節說亞倫死在摩西拉，民數記記的地點是何珥山。兩處地名不同，經文都照記；讀的時候不用急著對齊。',
        '第12-13節一連串敬畏、遵行、愛、事奉、遵守，是摩西對進迦南前的以色列人說的。一個動詞一個動詞讀過去，不用拿來逐項核對自己。',
        '第16節的「心裡的污穢」和「硬著頸項」，是摩西對當時百姓說的話。讀的時候留在他說話的那一刻，不用拿來判斷自己。'
      ]
    },
    verse:'「他為孤兒寡婦伸冤，又憐愛寄居的，賜給他衣食。」',
    verseRef:'—— 申命記 10:18',
    scene:'摩西講到寄居的，坐在邊上的一個人抬起了頭。他不是以色列人，一路跟著隊伍走到這裡。你正好坐在他旁邊。',
    interact:{
      kind:'match',
      prompt:'第18、19節連著回答了三個問題。左邊是問題，右邊是經文的句子，連連看。',
      pairs:[
        {l:'神怎樣待寄居的？', r:'「憐愛寄居的，賜給他衣食」', ref:'10:18'},
        {l:'百姓要怎樣待寄居的？', r:'「所以你們要憐愛寄居的」', ref:'10:19'},
        {l:'為什麼要百姓這樣做？', r:'「因為你們在埃及地也作過寄居的」', ref:'10:19'}
      ],
      hint:'右邊有一句帶「所以」，有一句帶「因為」，先找出這兩句。',
      doneText:'看右邊那兩句，都有「憐愛寄居的」。第18節先說神這樣待他們，第19節才用一個「所以」，接到百姓身上。最後那個「因為」，說的是百姓自己也作過寄居的。',
      skipText:'不連也可以，第18、19節讀過就往下走。\n\n主，你先憐愛了寄居的。這一句我留著。'
    },
    reflectionTitle:'先做的那一位',
    reflection:'你有沒有哪一次是新來的、不熟的那一個？那時候有誰先對你好，不用大事，一句話、一個位子都算。寫下他，或那一次。那時候要是沒有人過來，也照實寫沒有。\n\n主，那時候的事，我想跟你說說。',
    baseItem:{emoji:'👕', name:'埃及地的日子', desc:'「所以你們要憐愛寄居的，因為你們在埃及地也作過寄居的。」', slot:'body'},
    bonusItem:{emoji:'👑', name:'不看外貌的主', desc:'「因為耶和華－你們的神－他是萬神之神，萬主之主，至大的神，大有能力，大而可畏，不以貌取人，也不受賄賂。」', slot:'hat'}
  },
  // 要讓玩家注意到的一件事：摩西拿兩塊地對比，埃及地要自己用腳澆灌，要進去的地靠雨水；接著說的是耶和華時常看顧那地（11:10-12）。
  // 11:4、11:6、11:16-17、11:28 照原句留在導讀；金句、題目、裝備只取 11:10-12 與 11:31。11:18-21 與申 6 相近，不當重點。
  {
    chapter:'DEU11', sceneEmoji:'🪣', readTime:4,
    guide:{
      intro:'摩西對快要進迦南的以色列人說，要愛耶和華，常守他的吩咐。他提醒他們：埃及、紅海、曠野的事，是他們親眼看見的，他們的兒女沒有看見。接著他拿兩塊地來比：出來的埃及地，撒了種要用腳澆灌；要進去的地有山有谷，靠雨水滋潤，是耶和華所眷顧的。後面說到聽從了會怎樣，偏離了又會怎樣，最後是祝福與咒詛。',
      outline:[
        {nodes:'1-7節', text:'摩西說，要愛耶和華，常守他的吩咐。他說，兒女不知道也沒有看見耶和華的管教和大能的手：他在埃及向法老所行的神蹟奇事，耶和華怎樣使紅海的水淹沒追趕他們的埃及軍兵、車馬，「將他們滅絕」，他在曠野怎樣待以色列人，還有大坍、亞比蘭，「地怎樣在以色列人中間開口，吞了他們和他們的家眷，並帳棚與跟他們的一切活物」。摩西說，這些大事是聽的人親眼看見的。'},
        {nodes:'8-9節', text:'所以要守今日所吩咐的一切誡命，使他們膽壯，能進去得那地，日子在耶和華向列祖起誓應許的地上得以長久；那是流奶與蜜之地。'},
        {nodes:'10-12節', text:'要進去的那地，本不像出來的埃及地：在埃及撒種，「用腳澆灌，像澆灌菜園一樣」。要過去的那地是有山有谷、雨水滋潤之地，是耶和華所眷顧的；從歲首到年終，耶和華的眼目時常看顧那地。 ✦'},
        {nodes:'13-17節', text:'摩西說，「你們若留意聽從我今日所吩咐的誡命」，愛耶和華，盡心盡性事奉他，他必按時降秋雨春雨，使他們可以收藏五穀、新酒和油，也使田野長草。接著警告：要謹慎，免得心中受迷惑，就偏離正路，去事奉敬拜別神；「耶和華的怒氣向你們發作，就使天閉塞不下雨，地也不出產，使你們在耶和華所賜給你們的美地上速速滅亡」。'},
        {nodes:'18-25節', text:'摩西說，這些話要存在心內，繫在手上，戴在額上，教訓兒女，寫在門框上和城門上，使日子得以增多。他說，「你們若留意謹守遵行我所吩咐這一切的誡命」，愛耶和華，行他的道，專靠他，耶和華必從他們面前趕出這一切國民，就是比他們更大更強的國民，他們腳掌所踏之地都必歸他們，從曠野和黎巴嫩，並幼發拉底大河，直到西海，都要作他們的境界；必無一人能在他們面前站立得住，耶和華必照他所說的，使懼怕驚恐臨到他們所踏之地的居民。'},
        {nodes:'26-32節', text:'摩西把祝福與咒詛的話陳明在他們面前：聽從耶和華的誡命，就蒙福；不聽從，偏離摩西所吩咐的道，去事奉素來不認識的別神，就受禍。進了那地，要把祝福的話陳明在基利心山，咒詛的話陳明在以巴路山，兩座山在約旦河那邊。摩西要他們謹守遵行他今日所陳明的一切律例典章。'}
      ],
      focus:'今天聚焦在第10-12節：兩塊地怎麼得水，和誰在看顧那地。',
      hard:[
        '第4節和第6節是摩西回頭說這一代人親眼看過的事，連「滅絕」「吞了他們和他們的家眷」都照實記著。照原句讀，不用替哪一方補上理由。',
        '第13-17節說下雨和不下雨，第26-28節說蒙福和受禍，前面都先說了聽從或偏離。這是摩西對站在摩押平原的以色列人說的，不用拿來解釋自己或身邊的人日子為什麼好、為什麼難，也不用拿來推算以後。',
        '第18-21節和申命記第6章的話幾乎一樣，讀到熟悉的可以順著讀過去。第29-30節的基利心山、以巴路山、摩利橡樹是地名，看過去就好。'
      ]
    },
    verse:'「從歲首到年終，耶和華－你神的眼目時常看顧那地。」',
    verseRef:'—— 申命記 11:12',
    scene:'摩西說起埃及：撒了種，水要自己用腳去澆，像澆菜園一樣。說到河那邊有山有谷的地，他說的是雨。你抬頭看，天上一片雲也沒有。',
    q:'有些事，自己提水就澆得到；有些事，只能等天下雨。你這陣子過的日子，比較接近哪一句？',
    choices:[
      {k:'A', text:'我手邊的事大多自己澆得到，每天做就有回音'},
      {k:'B', text:'我常常分不太出來，哪些該自己去提水，哪些其實只能等'},
      {k:'C', text:'要我站著等雨，手又沒事做，我會一直想動'},
      {k:'D', text:'我現在就是在等，桶子放下了，連抬頭看天的力氣都沒有'}
    ],
    responses:{
      A:'每天都得去澆，人會累，也會踏實。第10節說的菜園也是這樣，一塊一塊，都要有人親自去澆。忙完回頭看，哪裡是濕的，自己看得見。',
      B:'摩西說的兩塊地分得很清楚：一塊用腳澆灌，一塊靠雨水滋潤（10-11節）。手上的事常常沒這麼清楚，同一件，一半要做，一半要等。最讓你分不清的，是哪一件？',
      C:'手一閒下來就發慌，這種等很磨人。第11節說那是「雨水滋潤之地」，雨什麼時候來，手再勤快也催不動。坐不住就起來走兩步，走著等也是等。',
      D:'桶子放下了，連看天的力氣都沒有，這種日子照實說就行。身邊有沒有人知道你現在在等？'
    },
    reflectionTitle:'手邊的水',
    reflection:'這一陣子，有哪一件事是你自己每天在澆的？有哪一件，只能等雨？寫一件也可以，兩件也可以。\n\n主，這一件我放在你眼前。',
    baseItem:{emoji:'👒', name:'用腳澆灌的地', desc:'「你要進去得為業的那地，本不像你出來的埃及地。你在那裡撒種，用腳澆灌，像澆灌菜園一樣。」', slot:'hat'},
    bonusItem:{emoji:'🧳', name:'過河以後', desc:'「你們要過約旦河，進去得耶和華－你們神所賜你們為業之地，在那地居住。」', slot:'hand'}
  },
  // 要讓玩家注意到的一件事：一起歡樂的名單裡，連僕婢和沒有地的利未人都被點了名。
  {
    chapter:'DEU12', sceneEmoji:'🏡', readTime:5,
    guide:{
      intro:'摩西在摩押平原，對快要過約旦河的以色列人說：進了那地，這些律例典章要謹守遵行。他先說到原有國民事奉他們的神的各處要毀壞，又說神要從各支派中選擇一處立他名的居所，祭物都奉到那裡，一家人在神面前吃，一起歡樂。後半章說到在城裡宰牲吃肉和不可吃血，最後警告他們不可隨從那些國民的惡俗。',
      outline:[
        {nodes:'1-4節', text:'摩西說，在神賜為業的地上，以色列人要謹守遵行這些律例典章。所趕出的國民事奉他們的神的各地方，無論高山、小山、青翠樹下，都要毀壞；要「拆毀他們的祭壇，打碎他們的柱像，用火焚燒他們的木偶，砍下他們雕刻的神像，並將其名從那地方除滅」。又說：「你們不可照他們那樣事奉耶和華－你們的神。」'},
        {nodes:'5-7節', text:'神要從各支派中選擇一處，立他名的居所，百姓就當往那裡去。燔祭、平安祭、十分取一之物、舉祭、還願祭、甘心祭，和牛群羊群中頭生的，都奉到那裡。摩西說，在那裡，在神面前，「你們和你們的家屬都可以吃」，又因手所辦的一切事蒙神賜福，「就都歡樂」。'},
        {nodes:'8-11節', text:'摩西說，「我們今日在這裡所行的是各人行自己眼中看為正的事，你們將來不可這樣行」，因為他們還沒有到神所賜的安息地。過了約旦河，神使他們太平、安然居住的時候，所吩咐的祭物都要奉到神所選擇要立為他名的居所。'},
        {nodes:'12-14節', text:'「你們和兒女、僕婢，並住在你們城裡無分無業的利未人，都要在耶和華－你們的神面前歡樂。」摩西又說，不可在自己看中的各處獻燔祭，只可在神從那一支派中所選擇的地方獻。 ✦'},
        {nodes:'15-28節', text:'在各城裡，照神所賜的福分，可以隨心所欲宰牲吃肉，潔淨人不潔淨人都可以吃，像吃羚羊與鹿一般；只是不可吃血，要倒在地上，如同倒水。五穀、新酒、油的十分之一、頭生的、許願的都要在神所選擇的地方，和兒女、僕婢、城裡的利未人一起吃，一起歡樂；摩西說，「你要謹慎，在你所住的地方永不可丟棄利未人」。離那地方太遠的時候，可以在城裡宰牲吃肉；不可吃血，因為「血是生命」。燔祭連肉帶血獻在壇上，平安祭的肉自己可以吃。摩西說，要謹守聽從他所吩咐的一切話，行神眼中看為善、看為正的事，這樣，他們和子孫就可以永遠享福。'},
        {nodes:'29-32節', text:'摩西說，等神把要趕出的國民從他們面前剪除、他們得地居住以後，要謹慎，不可隨從那些國民的惡俗，陷入網羅，也不可訪問他們的神，說要照樣行。「你不可向耶和華－你的神這樣行，因為他們向他們的神行了耶和華所憎嫌所恨惡的一切事，甚至將自己的兒女用火焚燒，獻與他們的神。」最後一節：「凡我所吩咐的，你們都要謹守遵行，不可加添，也不可刪減。」'}
      ],
      focus:'今天聚焦在第12節：一起歡樂的名單，摩西念了哪些人。',
      hard:[
        '第2-3節和第31節讀起來很重，說的是那地原有的國民。第31節的「因為」，回答的是為什麼不可照他們的樣子事奉神。照原句讀，讀的時候停在那裡，不往今天別人的信仰上接。',
        '耶和華所選擇的地方這幾句，說的是以色列進地之後，神要立他名的居所。照經文讀，不用對到今天的某一棟建築。',
        '第16節和23-25節一再說不可吃血，理由寫在23節：「血是生命」。利未記 17 章也寫到不可吃血，同樣說生命在血中。讀到重複的句子，順著讀過去。'
      ]
    },
    verse:'「你們和兒女、僕婢，並住在你們城裡無分無業的利未人，都要在耶和華－你們的神面前歡樂。」',
    verseRef:'—— 申命記 12:12',
    scene:'營火邊，摩西說到日後進了那地，一家人在神面前吃飯、一起歡樂的事。有人聽得笑了出來，你聽著他一個一個往下念。',
    q:'摩西念的名單裡，連僕婢和沒有地的利未人都有。想想你吃過的一頓熱鬧的飯，哪一句比較像你？',
    choices:[
      {k:'A', text:'我會先看桌上有哪些人，想弄清楚誰跟誰會坐在一起'},
      {k:'B', text:'我常常人在場，有沒有笑，也沒有人留意'},
      {k:'C', text:'最近連走進一桌熱鬧的力氣都沒有，更別說歡樂'},
      {k:'D', text:'聚餐的時候，誰沒夾到菜、誰插不上話，我通常第一個看到'}
    ],
    responses:{
      A:'第12節是一句話，名單全放在裡面，最後說「都要在耶和華－你們的神面前歡樂」。兒女、僕婢、利未人，念在同一句裡。這張名單，你的眼睛先停在哪一個？',
      B:'人在場，不等於有人看見。第12節把僕婢和沒有地的利未人也念進名單。你希望桌上的誰，會留意到你有沒有笑？',
      C:'沒有力氣的時候，光是聽見裡面的笑聲，就想轉身回家。那天不進去，也不用編一個理由給誰聽。\n\n主，我今天坐在門外。',
      D:'看得見誰沒夾到菜的人，自己常常吃得最慢。名單上有兒女、僕婢，還有沒有地的利未人，哪一種是你平常比較少看到的？\n\n主，這一桌還有誰，請你指給我看。'
    },
    reflectionTitle:'一起歡樂的名單',
    reflection:'回想一場你熟悉的聚餐，桌上有誰，少了誰？也可以寫你自己坐在哪個位置。',
    baseItem:{emoji:'🏡', name:'一家都在神面前', desc:'「在那裡，耶和華－你們神的面前，你們和你們的家屬都可以吃，並且因你手所辦的一切事蒙耶和華－你的神賜福，就都歡樂。」', slot:'bg'},
    bonusItem:{emoji:'🧣', name:'住在城裡的利未人', desc:'「你要謹慎，在你所住的地方永不可丟棄利未人。」', slot:'body'}
  },
  // 要讓玩家注意到的一件事：神蹟奇事「雖有應驗」，經文接下去仍說「不可聽」；不可聽的是那人的話，要聽從的是神的話（13:2-4）。
  // 照 tone-guide 第十四節申 13：不出四選一；13:3 的試驗與 13:5-16 照原句只留在導讀，不進互動、金句、裝備、默想。
  // 金句取 13:4 整節；兩件裝備各取 13:4 的前半與後半，避免同一句出現三次。James 2026-12-27 同意，只限申 13 這一章，不是通用規則。
  // 基本裝備名稱寫「神」不寫「他」：這一章前面才說不可聽那先知的話，「他」單獨看會讀錯人。
  {
    chapter:'DEU13', sceneEmoji:'🗣️', readTime:4,
    guide:{
      intro:'這一章有三個「若」：若有先知或做夢的起來；若有同胞弟兄、兒女、妻子、朋友暗中引誘；若聽說有匪類勾引一座城的居民。三處說的，都是去事奉素來所不認識的別神。摩西吩咐以色列人：那先知所顯的神蹟奇事「雖有應驗」，也不可聽他的話，要專靠耶和華他們的神；那先知，「你便要將他治死」（5節）。暗中引誘的人，「總要殺他；你先下手」（9節）。那座城，查究以後果然是真，「你必要用刀殺那城裡的居民」（15節）。',
      outline:[
        {nodes:'1-4節', text:'若有先知或做夢的起來，顯個神蹟奇事，又說要去隨從素來所不認識的別神；他所顯的「雖有應驗」，也不可聽他的話。摩西接著說：「因為這是耶和華－你們的神試驗你們，要知道你們是盡心盡性愛耶和華－你們的神不是。」第4節說，要順從耶和華，敬畏他，謹守他的誡命，聽從他的話，事奉他，專靠他。 ✦'},
        {nodes:'5節', text:'那先知或做夢的，「既用言語叛逆那領你們出埃及地、救贖你脫離為奴之家的耶和華－你們的神」，要勾引人離開神所吩咐的道，「你便要將他治死。這樣，就把那惡從你們中間除掉」。'},
        {nodes:'6-11節', text:'暗中引誘的人，經文列出「你的同胞弟兄，或是你的兒女，或是你懷中的妻，或是如同你性命的朋友」。無論他說的別神離得近、離得遠，都不可依從他，也不可聽從他，「眼不可顧惜他。你不可憐恤他，也不可遮庇他，總要殺他；你先下手，然後眾民也下手，將他治死」。「要用石頭打死他，因為他想要勾引你離開那領你出埃及地為奴之家的耶和華－你的神。」以色列眾人都要聽見害怕，不敢再行這樣的惡。'},
        {nodes:'12-16節', text:'在耶和華所賜居住的各城中，若聽人說，有匪類從一座城出來，勾引本城的居民去事奉別神，就要「探聽，查究，細細地訪問」。果然是真，準有這可憎惡的事，「你必要用刀殺那城裡的居民，把城裡所有的，連牲畜，都用刀殺盡」。所奪的財物堆積在街市上，連城一起，用火在耶和華面前燒盡；「那城就永為荒堆，不可再建造」。'},
        {nodes:'17-18節', text:'「那當毀滅的物連一點都不可粘你的手。」摩西又說，要聽從耶和華的話，遵守今日所吩咐的一切誡命，行他眼中看為正的事，「耶和華就必轉意，不發烈怒」，恩待、憐恤以色列人，照他向列祖所起的誓，使他們人數增多。'}
      ],
      focus:'今天聚焦在第1-4節：神蹟奇事應驗了，經文接下去怎麼說。',
      hard:[
        '第3節說「這是耶和華－你們的神試驗你們」，講的是有先知顯了神蹟、又叫人去隨從別神的那一種情形。讀到「試驗」，就停在那個情形裡，不往自己的遭遇上接。',
        '5-16節讀起來很重：要治死的有先知，有親人和朋友，還有一整座城的居民。這條是給當時以色列的條例，不必拿來套在今天的刑罰。照原句讀完，不必替它找理由。',
        '如果這一章讓你想起和家人之間因信仰起的衝突，讀起來很難受，可以找牧者或信任的屬靈同伴談談。'
      ]
    },
    verse:'「你們要順從耶和華－你們的神，敬畏他，謹守他的誡命，聽從他的話，事奉他，專靠他。」',
    verseRef:'—— 申命記 13:4',
    excerptOk:{base:'James 2026-12-27 同意（只限申 13）。申命記 13:4 節錄：後半，到節末句號。本章除13:4外沒有合用的完整句（13:3、13:5-16 不取；13:1、13:2 停在逗號；13:17-18 是刑罰的收尾加保證句），金句已用整節，裝備分前後半，避免同一句出現三次', bonus:'James 2026-12-27 同意（只限申 13）。申命記 13:4 節錄：前半，停在「謹守他的誡命」；理由同 base'},
    scene:'把第一個「若」想成一個畫面：城門口圍了一群人，有人喊著，應驗了，真的應驗了。你站在外圍，想起顯神蹟的那個人先前說過的話。',
    interact:{
      kind:'order',
      prompt:'第1-4節講先知的事，一句接著一句。哪一句在先，哪一句在後？照經文擺擺看。',
      items:[
        {id:'a', text:'有先知或做夢的起來，顯個神蹟奇事', ref:'13:1'},
        {id:'b', text:'他說，去隨從「素來所不認識的別神」', ref:'13:2'},
        {id:'c', text:'他所顯的神蹟奇事「雖有應驗」', ref:'13:2'},
        {id:'d', text:'「你也不可聽」那人的話', ref:'13:3'},
        {id:'e', text:'要聽從神的話，「專靠他」', ref:'13:4'}
      ],
      hint:'第2節裡有兩件事：那人開口說的話在前，神蹟奇事應驗在後。',
      doneText:'「雖有應驗」的後面，緊接著就是「你也不可聽」。不可聽的，是那人叫人去隨從別神的話；到了第4節，換成要聽的：「聽從他的話」，這個「他」是耶和華。神蹟應驗了，要聽的還是他的話。',
      skipText:'那就先放著。第4節最後三個字是「專靠他」，讀過這三個字，再往下走。'
    },
    reflectionTitle:'看起來很順',
    reflection:'有沒有一次，事情看起來很順，別人也都說好，你心裡卻覺得不對，沒有跟著走？寫下那一次，是什麼讓你停下來的。也可以寫一件現在還拿不定主意的事。\n\n主，這種時候該聽誰的，我想先問你。',
    baseItem:{emoji:'👂', name:'聽從神的話', desc:'「聽從他的話，事奉他，專靠他。」', slot:'hat'},
    bonusItem:{emoji:'🪢', name:'謹守他的誡命', desc:'「你們要順從耶和華－你們的神，敬畏他，謹守他的誡命」', slot:'body'}
  },
  // 要讓玩家注意到的一件事：十分之一裡有一份積存在城裡，是留給無分無業的利未人、寄居的和孤兒寡婦「都可以來，吃得飽足」的（14:28-29）。
  // 14:1 刀劃身、14:21 只放導讀；題目站在「來吃的那一邊」，不問奉獻、不碰飲食與身體。
  {
    chapter:'DEU14', sceneEmoji:'🍲', readTime:4,
    guide:{
      intro:'摩西對進迦南前的以色列人說話。這一章先講哪些可以吃、哪些不可吃，再講田地出產的十分之一怎麼用。最後說到每逢三年的末一年，這十分之一要積存在城裡，城裡的利未人、寄居的和孤兒寡婦都可以來吃。',
      outline:[
        {nodes:'1-2節', text:'摩西說：「你們是耶和華－你們神的兒女。不可為死人用刀劃身，也不可將額上剃光」。接著說，以色列歸耶和華為聖潔的民，耶和華從地上的萬民中揀選他們特作自己的子民。'},
        {nodes:'3-8節', text:'「凡可憎的物都不可吃」。走獸裡，牛、綿羊、山羊、鹿等可以吃；凡分蹄成為兩瓣又倒嚼的都可以吃。駱駝、兔子、沙番、豬不可吃，「死的也不可摸」。'},
        {nodes:'9-21節', text:'水中凡有翅有鱗的可以吃，無翅無鱗的不可吃。潔淨的鳥可以吃，不可吃的有鵰、鴕鳥、貓頭鷹、蝙蝠等一串名單；有翅膀爬行的物也不可吃。第21節說，自死的不可吃，可以給城裡寄居的吃，或賣與外人吃，接著是「不可用山羊羔母的奶煮山羊羔」。'},
        {nodes:'22-27節', text:'田地每年所出的、五穀新酒和油的十分之一，並牛羊中頭生的，要在神面前吃，就是在他所選擇要立為他名的居所。路太遠帶不去，可以換成銀子拿去，在那裡「隨心所欲」地買，和家屬在神面前吃喝快樂。住在城裡的利未人，因為在以色列人中間無分無業，不可丟棄他。'},
        {nodes:'28-29節', text:'每逢三年的末一年，要把本年土產的十分之一都取出來，積存在城裡。城裡無分無業的利未人、寄居的，並孤兒寡婦，「都可以來，吃得飽足」。最後一句是摩西對當時以色列人說的：這樣，耶和華必在他們手裡所辦的一切事上賜福。 ✦'}
      ],
      focus:'今天聚焦在第29節：積存在城裡的那一份，是留給哪些人來吃的。',
      hard:[
        '3-20節動物和鳥的名字很多，不用一個個記。抓三個分類就夠：走獸看蹄和倒嚼，水裡的看翅和鱗，鳥有一串不可吃的名單。',
        '22-29節是摩西對當時以色列人說的條例。平常的十分之一，帶到神所選擇的地方去吃，路遠就換成銀子；每逢三年的末一年那一份，積存在自己城裡。讀的時候留在那片地上，不往今天的奉獻上接。',
        '第21節說自死的不可吃，卻可以給寄居的吃，或賣給外人；同一節又說「不可用山羊羔母的奶煮山羊羔」。兩件事各照原句讀，不用急著找理由。'
      ]
    },
    verse:'「在你城裡無分無業的利未人，和你城裡寄居的，並孤兒寡婦，都可以來，吃得飽足。」',
    verseRef:'—— 申命記 14:29',
    scene:'摩西說到日後的一座城：三年的末一年，土產一袋一袋存進來。你聽著，好像看見有人空著手走過來，坐下就吃。',
    q:'摩西說，城裡的利未人、寄居的和孤兒寡婦，「都可以來，吃得飽足」。換成你自己的日子，有人預備好一頓飯，請你坐下來吃，你心裡最像哪一句？',
    choices:[
      {k:'A', text:'我坐不下來。別人準備的，我吃了就像欠了一筆'},
      {k:'B', text:'這個我可以。有人請我就去，坐下來吃，說聲謝謝'},
      {k:'C', text:'我會先問，這頓飯是誰預備的，還有誰會來'},
      {k:'D', text:'心裡會暖一下。有人先替我想到了，這種感覺我很需要'}
    ],
    responses:{
      A:'被請的人有時候比請客的還累，一直在算自己欠了多少。第29節點名的是利未人、寄居的和孤兒寡婦，後面接的是「都可以來」。你最怕欠的是什麼？',
      B:'能坐下來就吃，不拖不推，也是一種本事。第28節存在城裡的那一份，等的就是有人來，吃得飽足。',
      C:'摩西先說存（28節），再說誰來吃：利未人、寄居的、孤兒寡婦（29節）。存的人和來吃的人，就住在同一座城裡。你最想先知道的，是會遇到誰？',
      D:'讓人暖起來的常常不是菜，是有人在算人數的時候，先把你算進去了。第29節那幾種人，也是人還沒到，就先被念到了。'
    },
    reflectionTitle:'坐下來吃',
    reflection:'主，我想跟你說一頓飯，別人預備好了，我只要坐下來吃的那一頓。是誰預備的，桌上有什麼，我坐下的時候在想什麼，我慢慢說給你聽。',
    baseItem:{emoji:'🥣', name:'飯桌上的學習', desc:'「這樣，你可以學習時常敬畏耶和華－你的神。」', slot:'hand'},
    bonusItem:{emoji:'🌆', name:'存在城裡的一份', desc:'「每逢三年的末一年，你要將本年的土產十分之一都取出來，積存在你的城中。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：滿了年限的人走的時候，摩西吩咐主人不可讓他空手，給多少是照主人自己怎樣蒙福（15:13-14）。
  {
    chapter:'DEU15', sceneEmoji:'🎒', readTime:4,
    guide:{
      intro:'摩西繼續在摩押平原吩咐以色列人。這一章先講七年末一年要豁免債務，對窮乏的弟兄要鬆手；再講被賣來服事的希伯來男女，到第七年要任他自由出去，而且「不可使他空手而去」。最後是頭生牛羊的條例。',
      outline:[
        {nodes:'1-6節', text:'每逢七年末一年要施行豁免：債主把借給鄰舍的豁免了，不可向鄰舍和弟兄追討；借給外邦人的可以追討。摩西說，「你若留意聽從耶和華－你神的話」，謹守遵行這一切命令，「就必在你們中間沒有窮人了」；神必照所應許的賜福，以色列必借給許多國民，卻不致向他們借貸，必管轄許多國民，他們卻不能管轄以色列。'},
        {nodes:'7-11節', text:'弟兄中若有一個窮人，「你不可忍著心、揝著手不幫補你窮乏的弟兄」，要向他鬆開手，照他所缺乏的借給他。不可因為豁免年快到了就惡眼看他、什麼都不給，「以致他因你求告耶和華，罪便歸於你了」。給他的時候心裡不可愁煩。摩西又說：「原來那地上的窮人永不斷絕」。'},
        {nodes:'12-15節', text:'希伯來男人或女人被賣來，服事六年，到第七年要任他自由出去。不可讓他空手走，要從羊群、禾場、酒醡之中多多地給他。摩西要他們記念自己在埃及地作過奴僕，蒙神救贖。 ✦'},
        {nodes:'16-18節', text:'他若說「我不願意離開你」，是因他愛主人和主人的家，在那裡很好，「你就要拿錐子將他的耳朵在門上刺透，他便永為你的奴僕了」，對婢女也是這樣。任他自由的時候不可以為難事，因為他服事六年，比雇工的工價多加一倍；神必在主人所做的一切事上賜福。'},
        {nodes:'19-23節', text:'牛群羊群中頭生的公畜要分別為聖歸神，牛不可用來耕地，羊不可剪毛，每年一家人在神所選擇的地方吃。瘸腿、瞎眼或有惡殘疾的不可獻給神，可以在城裡吃；只是不可吃血，要倒在地上。'}
      ],
      focus:'今天聚焦在第13-14節：人要走的時候，手裡帶著什麼走。',
      hard:[
        '第4-5節說「沒有窮人了」，前面連著「你若留意聽從」；第11節又說窮人「永不斷絕」。兩句都照原話讀，不用急著合成一個答案。',
        '第12-17節講人被賣、服事、刺耳朵，讀起來很不對等。經文照實記著，讀的時候不必替它找理由。',
        '豁免和服事的條例，是摩西對當時以色列人說的。讀的時候先分清楚每一條在說誰：1-3節是鄰舍、弟兄和外邦人，12-18節是服事六年的希伯來男女。'
      ]
    },
    verse:'「你任他自由的時候，不可使他空手而去，要從你羊群、禾場、酒醡之中多多地給他；耶和華－你的神怎樣賜福與你，你也要照樣給他。」',
    verseRef:'—— 申命記 15:13-14',
    scene:'清早，門邊放著一個捆好的小包袱。在這家做了六年的人站著等，主人轉身往羊圈走去。你在院子裡看著，聽見羊叫。',
    q:'摩西吩咐，人服事滿了要走，不可讓他空手。想一個你送走過的人：離職的同事、搬走的室友、調去別處的夥伴。他走的時候，你手裡給了什麼？',
    choices:[
      {k:'A', text:'挑了個東西，約了一頓飯，這種事我做得來'},
      {k:'B', text:'光想到他要走就悶，最後什麼也沒準備'},
      {k:'C', text:'那次分開很僵，我什麼都沒給，現在也給不出來'},
      {k:'D', text:'我會想，該看他缺什麼，還是看我有什麼'}
    ],
    responses:{
      A:'挑東西的時候，總要先想他用不用得到。第18節，摩西也替要走的人記著一筆：「服事你六年」。你替他記得的是哪一件？',
      B:'人要走了，手上該做的事反而一件也動不了。東西沒備到，話也卡在喉嚨裡，等到想補，他已經在別的地方了。',
      C:'僵著分開的時候，誰也沒有心思準備東西。到現在想起來，還是硬的。給不出來，就先不給，這裡沒有人催你。',
      D:'第14節說從主人的羊群、禾場、酒醡拿，給多少，看主人自己怎樣蒙神賜福。你有的裡面，哪一樣是那個人帶得走的？'
    },
    reflectionTitle:'臨走那天',
    reflection:'想一個已經離開、或快要離開你身邊的人。一起的那段日子，你從他那裡得過什麼？如果臨走能放一樣東西在他手上，你會放什麼？想不到也可以，寫他走那天你記得的一個畫面。\n\n主，這個人，我把他交在你手裡。',
    baseItem:{emoji:'👚', name:'六年的辛勞', desc:'「你任他自由的時候，不可以為難事，因他服事你六年，較比雇工的工價多加一倍了。」', slot:'body'},
    bonusItem:{emoji:'🫴', name:'鬆開的手', desc:'「總要向他鬆開手，照他所缺乏的借給他，補他的不足。」', slot:'hand'}
  },
  // 要讓玩家注意到的一件事：這一章的節期從出埃及時的困苦餅說起，說到收藏以後名單上的人一起歡樂（16:3、16:14）。
  {
    chapter:'DEU16', sceneEmoji:'🫓', readTime:4,
    guide:{
      intro:'摩西對進迦南前的以色列人講三個節期：亞筆月守逾越節、吃無酵餅；開鐮收割以後數算日子，守七七節；禾場、酒醡收藏以後守住棚節。後半章吩咐設立審判官，又禁止木偶和柱像。',
      outline:[
        {nodes:'1-8節', text:'要在亞筆月向神守逾越節，因為神在亞筆月夜間領他們出埃及。祭牲只可在神選擇立為他名的居所獻，晚上日落的時候獻，次早回帳棚。七日吃無酵餅，「就是困苦餅」，因為當年是急忙出了埃及；第七日守嚴肅會，不可做工。'},
        {nodes:'9-12節', text:'從開鐮收割禾稼時算起，共計七七日，守七七節，照神所賜的福手拿甘心祭。兒女、僕婢、利未人、寄居的與孤兒寡婦，都要在神面前歡樂。也要記念在埃及作過奴僕，謹守遵行這些律例。'},
        {nodes:'13-15節', text:'禾場的穀、酒醡的酒收藏以後，守住棚節七日。同樣一群人都要歡樂。摩西說，神在土產上和手裡所辦的事上要賜福，「你就非常地歡樂」。 ✦'},
        {nodes:'16-17節', text:'一切男丁一年三次，在除酵節、七七節、住棚節，到神所選擇的地方朝見他，「卻不可空手朝見」；各人按自己的力量，照神所賜的福分奉獻。'},
        {nodes:'18-20節', text:'各城要按支派設立審判官和官長，按公義判斷百姓。不可屈枉正直，不可看人的外貌，不可受賄賂。「你要追求至公至義」，好叫你存活，承受神所賜的地。'},
        {nodes:'21-22節', text:'為神築壇，壇旁不可栽樹木作為木偶；也不可為自己設立柱像，「這是耶和華－你神所恨惡的」。'}
      ],
      focus:'今天聚焦在第1-14節的先後：從哪一種餅開始，走到什麼樣的場面。',
      hard:[
        '節期名字多，抓住三段就好：亞筆月守逾越節、吃七日無酵餅；開鐮以後數算七七日，守七七節；收藏以後，守住棚節。第16節說的除酵節，就是吃無酵餅的那七日。',
        '第16節朝見只提男丁，第11、14節歡樂的人裡卻有兒女、僕婢和寡婦。兩處各照原句讀。',
        '第21-22節的木偶和柱像，是摩西對要進迦南的以色列人說的，和他們為神築的壇放在一起講。'
      ]
    },
    verse:'「守節的時候，你和你兒女、僕婢，並住在你城裡的利未人，以及寄居的與孤兒寡婦，都要歡樂。」',
    verseRef:'—— 申命記 16:14',
    scene:'河還沒過。摩西在摩押平原說起往後收割的日子，旁邊有人扳著指頭，一段一段跟著數。',
    interact:{
      kind:'order',
      prompt:'摩西把節期的事一段一段說下去。照經文的先後，把這五件排排看。',
      items:[
        {id:'a', text:'神「在亞筆月夜間領你出埃及」', ref:'16:1'},
        {id:'b', text:'吃無酵餅，「就是困苦餅」', ref:'16:3'},
        {id:'c', text:'「從你開鐮收割禾稼時算起」', ref:'16:9'},
        {id:'d', text:'「禾場的穀、酒醡的酒收藏以後」', ref:'16:13'},
        {id:'e', text:'守棚節的時候，「寄居的與孤兒寡婦，都要歡樂」', ref:'16:14'}
      ],
      hint:'先有出埃及那一夜，才有記念它的餅；田裡的事，開鐮在前，收藏在後；都收好了，才守棚節。',
      doneText:'看兩頭：前面是急忙出埃及時的「困苦餅」，後面是收藏好了，連寄居的和孤兒寡婦「都要歡樂」。有了歡樂的日子，困苦餅每年還是要吃，第3節說是「要叫你一生一世記念你從埃及地出來的日子」。',
      skipText:'不排也可以，讀讀第3節和第14節，一頭是苦，一頭是樂。\n\n主，苦的和樂的日子，我都想讓你知道。'
    },
    reflectionTitle:'中間那一段',
    reflection:'有沒有一段日子，開頭很趕、很苦，後來有一刻你真的笑得出來？中間是怎麼走過來的？還沒走到，就寫你現在在哪一段。\n\n主，那段很趕、很苦的日子，我還記得。',
    baseItem:{emoji:'🧮', name:'數著的七七日', desc:'「你要計算七七日：從你開鐮收割禾稼時算起，共計七七日。」', slot:'hand'},
    bonusItem:{emoji:'🌕', name:'亞筆月那一晚', desc:'「你要注意亞筆月，向耶和華－你的神守逾越節，因為耶和華－你的神在亞筆月夜間領你出埃及。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：連王也要自己抄一本律法書、存在身邊，經文接著說「免得他向弟兄心高氣傲」（17:18-20）。
  {
    chapter:'DEU17', sceneEmoji:'🖋️', readTime:4,
    guide:{
      intro:'摩西繼續對以色列人說話。獻給神的牛羊不可有殘疾；有人去事奉別神，查實了就要處死；難斷的案件，要到神所選擇的地方求問祭司和審判官。章末說到王：百姓日後若要立王，必須立神所揀選的弟兄。王不可為自己多添馬匹、多立妃嬪、多積金銀，還要抄一本律法書。',
      outline:[
        {nodes:'1節', text:'凡有殘疾或有惡病的牛羊，都不可獻給耶和華，「因為這是耶和華－你神所憎惡的」。'},
        {nodes:'2-7節', text:'城裡若有男人或女人違背神的約，去事奉敬拜別神，或拜日頭、月亮、天象，要細細探聽。果然是真，就要拉到城門外，「用石頭將他打死」。要憑兩三個人的口作見證，不可憑一個人的口；「見證人要先下手」，然後眾民也下手。'},
        {nodes:'8-13節', text:'城中有難斷的案件，要到神所選擇的地方，求問祭司利未人和當時的審判官，照他們指示的判語去行，不可偏離左右。擅敢不聽從祭司或審判官的，「那人就必治死」；眾百姓聽見就害怕，不再擅敢行事。'},
        {nodes:'14-17節', text:'進了地，百姓若說要立王，像四圍的國一樣，總要立神所揀選的人，從弟兄中立一人，不可立弟兄以外的人。王不可為自己加添馬匹，也不可為此使百姓回埃及去；也不可多立妃嬪，恐怕心偏邪；不可多積金銀。'},
        {nodes:'18-20節', text:'王登了國位，要將祭司利未人面前的律法書為自己抄錄一本，存在他那裡，平生誦讀，學習敬畏耶和華，免得他向弟兄心高氣傲，偏左偏右，離了誡命；這樣，他和子孫便可在國位上年長日久。 ✦'}
      ],
      focus:'今天聚焦在18-20節：王親手抄的那一本書。',
      hard:[
        '2-7節和12節讀起來很重，都寫到處死。這條是給當時以色列的條例，不必拿來套在今天的刑罰。',
        '8-13節說的是難斷的案件，和當時侍立在神面前的祭司、審判官。讀到「不可偏離左右」，留在那件案子上，不必換成今天某一位帶領的人。'
      ]
    },
    verse:'「他登了國位，就要將祭司利未人面前的這律法書，為自己抄錄一本，存在他那裡，要平生誦讀，好學習敬畏耶和華－他的神，謹守遵行這律法書上的一切言語和這些律例，」',
    verseRef:'—— 申命記 17:18-19',
    excerptOk:{verse:'申命記 17:18-19 兩個整節，節尾是逗號；17:20 開頭的「免得」是附加的目的，取到這裡語意已完整，連 20 節取會超過 110 字', base:'申命記 17:18 整節，節尾是逗號；王抄錄一本，語意已完整'},
    scene:'剛登國位的王坐在燈下，一邊攤著祭司利未人面前的那卷書，一邊是他抄到一半的這一本。你站在門邊，看他寫錯一個字，停下來，回頭重新對。',
    q:'王要「為自己抄錄一本」。想到親手抄一句話、留在身邊，你第一個反應是什麼？',
    choices:[
      {k:'A', text:'我想知道，為什麼要他自己抄，不是找個人抄好給他'},
      {k:'B', text:'這我做過。有一句話，我貼在看得到的地方很久了'},
      {k:'C', text:'抄是抄得下來，過幾天我就當它不存在了'},
      {k:'D', text:'想起一張別人寫給我的紙條，到現在捨不得丟'}
    ],
    responses:{
      A:'18節說「為自己抄錄」，19節說「存在他那裡」，抄的、收的、讀的是同一個人。20節接著說「免得他向弟兄心高氣傲」。位子高了的人，你想誰還提醒得動他？',
      B:'一句話能陪人很久，久到背得出來，有時反而不太細看了。\n\n主，這一句我留在身邊很久了，我想再慢慢讀一次給你聽。',
      C:'紙條貼久了，就變成牆的一部分。哪天眼睛又停在上面，順口念一遍，才想起當初為什麼要抄它。',
      D:'捨不得丟的那張，字跡你大概一眼就認得。手寫的東西，連寫的人也一起留下來了。\n\n主，寫那張紙的人，我想跟你提一提他。'
    },
    reflectionTitle:'抄一句',
    reflection:'如果只抄一句話放在身邊，你會抄哪一句？誰說的都可以。再想一想：哪一天你走偏了，你願意讓誰指著這一句提醒你？',
    baseItem:{emoji:'📓', name:'王親手抄的那一本', desc:'「他登了國位，就要將祭司利未人面前的這律法書，為自己抄錄一本，」', slot:'hand'},
    bonusItem:{emoji:'🐎', name:'王不可加添的馬匹', desc:'「只是王不可為自己加添馬匹，也不可使百姓回埃及去，為要加添他的馬匹，因耶和華曾吩咐你們說：不可再回那條路去。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：百姓怕直接聽神的聲音，神說「他們所說的是」，要從他們弟兄中間興起一位傳話的人（18:15-18）。
  {
    chapter:'DEU18', sceneEmoji:'👂', readTime:4,
    guide:{
      intro:'摩西先說祭司利未人沒有產業，耶和華是他們的產業。接著吩咐百姓：進了那地，不可學那些國民占卜、行法術。然後他說起何烈山：百姓求不要再聽見神的聲音，神應允了，說要從他們弟兄中間興起一位先知。',
      outline:[
        {nodes:'1-5節', text:'祭司利未人和利未全支派無分無業，所吃用的是獻給耶和華的火祭和捐項；耶和華是他們的產業。祭司從百姓得祭肉的一分，和初收的五穀、新酒、油、初剪的羊毛，因為神揀選他事奉。'},
        {nodes:'6-8節', text:'利未人無論住在哪座城，一心願意到神所選擇的地方，就可以奉耶和華的名事奉，像眾弟兄利未人一樣，也得一分祭物同吃。'},
        {nodes:'9-14節', text:'不可學那些國民所行可憎惡的事：不可使兒女經火，不可有占卜、觀兆、法術、邪術、迷術、交鬼、巫術、過陰的。「凡行這些事的都為耶和華所憎惡」，神因此將那些國民趕出。摩西又說：「你要在耶和華－你的神面前作完全人。」那些國民聽信觀兆的和占卜的，至於以色列人，神「從來不許你這樣行」。'},
        {nodes:'15-19節', text:'神要從他們弟兄中間興起一位先知，像摩西。這正是百姓在何烈山所求的：不再叫他們聽見神的聲音、看見大火，免得死亡。耶和華說「他們所說的是」，要把當說的話傳給那先知。誰不聽他奉神名所說的話，「我必討誰的罪」。 ✦'},
        {nodes:'20-22節', text:'先知若擅敢託神的名說神沒有吩咐的話，或奉別神的名說話，「那先知就必治死」。怎麼知道呢？託耶和華名所說的若不成就、無效驗，就是他擅自說的，不要怕他。'}
      ],
      focus:'今天聚焦在15-18節：百姓怕聽那聲音以後，神怎麼回答。',
      hard:[
        '10-11節一串名稱不用一個個分辨，抓住9節那句「你不可學著行」就讀得過去。',
        '20節寫到處死。這條是給當時以色列的條例，不必拿來套在今天的刑罰。',
        '15節這句話，使徒行傳第 3 章也引到；讀申命記時，先照摩西對百姓說的那一刻讀。'
      ]
    },
    verse:'「耶和華－你的神要從你們弟兄中間給你興起一位先知，像我，你們要聽從他。」',
    verseRef:'—— 申命記 18:15',
    scene:'你站在何烈山腳的人群裡，火光照得臉發燙，聲音震得胸口發麻。旁邊的人抓住你的袖子，低聲說：再聽下去，我怕我會死。',
    q:'百姓怕聽那聲音，神答應興起一位先知，把話傳給他們。先知的事先放在何烈山，說說平常：身邊有人跟你講起神，你通常是什麼樣子？',
    choices:[
      {k:'A', text:'有一句，說的人大概早忘了，我想起來還是鼻酸'},
      {k:'B', text:'太熟的人講這些，我很難聽得進去'},
      {k:'C', text:'我會好奇，他怎麼挑這時候跟我講這個'},
      {k:'D', text:'聽得進。有個人一開口講這些，我會停下手上的事'}
    ],
    responses:{
      A:'隔了那麼久還會鼻酸，這句話在你身上留得很深。他講的時候，多半就是很平常的口氣。那幾個字，你現在還說得出來嗎？',
      B:'連他早上什麼脾氣都知道，話就很難只當話聽。聽不進去不用硬裝，有些話要隔一陣子，才發現自己還記著。',
      C:'有時候他只是剛好想到，有時候那句話他放了好幾天才敢說。是哪一種，聽起來就不一樣。你會想直接問他嗎？',
      D:'身邊有一個讓你停下手的人，是很實在的事。他講他的，也許完全不知道，你每一次都有在聽。'
    },
    reflectionTitle:'熟人的聲音',
    reflection:'有沒有一句話，是你從某個熟人口裡聽見、到現在還記得的？誰說的，那時你們在做什麼？想不起來，就寫你現在最不敢聽的是哪一類話。\n\n主，我也有怕聽的時候。你要我聽見的，我還是想聽。',
    baseItem:{emoji:'🥼', name:'沒有田產的素衣', desc:'「他們在弟兄中必沒有產業；耶和華是他們的產業，正如耶和華所應許他們的。」', slot:'body'},
    bonusItem:{emoji:'🌋', name:'神要傳下的話', desc:'「我要將當說的話傳給他；他要將我一切所吩咐的都傳給他們。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：只憑一個人的口不能定案，要憑兩三個人的口（19:15）。
  {
    chapter:'DEU19', sceneEmoji:'⚖️', readTime:4,
    guide:{
      intro:'摩西說到進了那地以後的幾件事。要分定逃城、預備道路，讓沒有仇恨、無心殺了人的可以逃去存活；懷恨埋伏殺人的，逃進城也要帶出來。不可挪移鄰舍的地界。最後說到作見證：一個人的話不能定案，作假見證的，就照他想要待弟兄的待他。',
      outline:[
        {nodes:'1-3節', text:'神剪除列國之民，將他們的地賜給以色列；住下以後，要分定三座城，把地分為三段，又要預備道路，使誤殺人的可以逃到那裡去。'},
        {nodes:'4-7節', text:'素無仇恨、無心殺了人的，例如同鄰舍入林砍樹，斧頭脫了把打死鄰舍，可以逃到城裡存活，免得報血仇的心中火熱追上他；「其實他不該死」。'},
        {nodes:'8-10節', text:'神若照起誓擴張境界，百姓又謹守誡命、愛神、遵行他的道，就要再添三座城，免得無辜之人的血流在那地上。'},
        {nodes:'11-13節', text:'恨鄰舍、埋伏起來將他擊殺的，逃進城也要由本城長老帶出來，交在報血仇的手中，「將他治死。」「你眼不可顧惜他」，要除掉流無辜血的罪。'},
        {nodes:'14節', text:'不可挪移鄰舍的地界，那是先人所定的。'},
        {nodes:'15-21節', text:'不可憑一個人的口作見證，總要憑兩三個人的口才可定案。有凶惡的見證人起來，兩邊要站在神、祭司和審判官面前，審判官細細查究。果然是假的，就照他想要待弟兄的待他，別人聽見都要害怕。「你眼不可顧惜，要以命償命，以眼還眼，以牙還牙，以手還手，以腳還腳。」 ✦'}
      ],
      focus:'今天聚焦在15-18節：定案以前，要聽幾個人。',
      hard:[
        '11-13節和19-21節讀起來很重。這條是給當時以色列的條例，不必拿來套在今天的刑罰。',
        '21節「以眼還眼」和假見證是同一段：前面先說要照他想要待弟兄的待他，別人聽見都要害怕。'
      ]
    },
    verse:'「人無論犯甚麼罪，作甚麼惡，不可憑一個人的口作見證，總要憑兩三個人的口作見證才可定案。」',
    verseRef:'—— 申命記 19:15',
    scene:'兩個人爭到審判官面前。先說的那一個聲音很大，圍著的人一直點頭，你也快要跟著點了。坐著的審判官沒有點頭，他轉過臉問：還有誰看見？',
    q:'經文說定案「不可憑一個人的口作見證」。朋友氣沖沖跟你講他和同事吵架的事，你只聽得到他這一邊。聽的時候，你通常停在哪裡？',
    choices:[
      {k:'A', text:'我先聽完，心裡替另一邊留個空位，不急著表態'},
      {k:'B', text:'看他氣成那樣，我很快就跟著火大'},
      {k:'C', text:'我會想分清楚，哪些是對方真的說了，哪些是他猜的'},
      {k:'D', text:'停不住。聽完就信了，過後才想起還沒聽另一個人'}
    ],
    responses:{
      A:'陪著聽，結論先放著，兩件事一起做並不容易。那個不在場的人不會知道，他在你這裡還沒有被定案。',
      B:'他氣成那樣，要你冷冷地聽也難。心疼可以全給他，另一個人的事，目前只聽到一半。\n\n主，他這麼氣，我也氣。這件事的另一半，你是知道的。',
      C:'18節的審判官要「細細地查究」，才看得出見證是真是假。你那一問，也可能讓朋友自己想清楚。怎麼開口，他才不覺得你在懷疑他？',
      D:'他一路講下來，中間很難插得進一句話。想起還有另一邊的時候，那個結論仍然可以重新打開。\n\n主，我又只聽了一半。還沒聽到的那些，求你讓我記得去聽。'
    },
    reflectionTitle:'另一邊',
    reflection:'有沒有一件別人的事，你到現在只聽過一邊？不用寫名字。如果另一個人也坐在這裡，你想問他哪一句？',
    baseItem:{emoji:'⛏️', name:'預備道路的十字鎬', desc:'「要將耶和華－你神使你承受為業的地分為三段；又要預備道路，使誤殺人的，都可以逃到那裡去。」', slot:'hand'},
    bonusItem:{emoji:'🧱', name:'先人定下的地界', desc:'「在耶和華－你神所賜你承受為業之地，不可挪移你鄰舍的地界，那是先人所定的。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：上陣之前，官長先讓平常日子還沒過完的人回家，懼怕的人也可以；「他可以回家去」連著說了四次（20:5-8）。
  {
    chapter:'DEU20', sceneEmoji:'🍇', readTime:4,
    guide:{
      intro:'以色列人出去爭戰，上陣以前，祭司宣告不要懼怕，官長宣告哪些人可以回家去。後半章講攻城：離得甚遠的城，若不肯和好，反要打仗，就圍困它；耶和華把城交付以後，「你就要用刀殺盡這城的男丁」（13節）。耶和華賜給以色列為業的那些國民的城，「其中凡有氣息的，一個不可存留」（16節）。',
      outline:[
        {nodes:'1-4節', text:'出去爭戰，看見馬匹、車輛，和比自己多的人民，「不要怕他們，因為領你出埃及地的耶和華－你神與你同在」。將要上陣的時候，祭司要到百姓面前宣告，叫他們不要膽怯，不要懼怕戰兢，也不要因仇敵驚恐，因為耶和華與他們同去，「要為你們與仇敵爭戰，拯救你們」。'},
        {nodes:'5-9節', text:'官長也要宣告，三種人可以回家去：建造房屋尚未奉獻的，種葡萄園尚未用所結果子的，聘定了妻尚未迎娶的。每一種後面都接著「恐怕他陣亡」，由別人去奉獻，別人去用，別人去娶。官長又要宣告：「誰懼怕膽怯，他可以回家去，恐怕他弟兄的心消化，和他一樣。」宣告完了，就派軍長率領百姓。 ✦'},
        {nodes:'10-15節', text:'臨近一座城、要攻打的時候，「先要對城裡的民宣告和睦的話」。他們若以和睦的話回答，開了城，城裡所有的人「都要給你效勞，服事你」。若不肯和好，反要打仗，就要圍困那城。「耶和華－你的神把城交付你手，你就要用刀殺盡這城的男丁。惟有婦女、孩子、牲畜，和城內一切的財物，你可以取為自己的掠物。」耶和華把仇敵的財物賜給他們，他們可以吃用。離得甚遠的各城，都要這樣待他。'},
        {nodes:'16-18節', text:'「但這些國民的城，耶和華－你神既賜你為業，其中凡有氣息的，一個不可存留；只要照耶和華－你神所吩咐的將這赫人、亞摩利人、迦南人、比利洗人、希未人、耶布斯人都滅絕淨盡，免得他們教導你們學習一切可憎惡的事，就是他們向自己神所行的，以致你們得罪耶和華－你們的神。」'},
        {nodes:'19-20節', text:'若許久圍困、攻打一座城，不可舉斧子砍壞樹木，因為可以吃那樹上的果子。「田間的樹木豈是人，叫你糟蹋嗎？」惟獨知道不是結果子的樹木，可以毀壞、砍伐，「用以修築營壘，攻擊那與你打仗的城，直到攻塌了」。'}
      ],
      focus:'今天聚焦在第5-8節：上陣以前，官長念了哪些人。',
      hard:[
        '10-15節和16-18節講的是兩種城：前一段是離得甚遠的城，後一段是耶和華賜給以色列為業的城。讀到城字，先看清楚是哪一種，兩段各照原句讀。',
        '13-17節讀起來很重：離得甚遠的城，男丁要用刀殺盡，婦女、孩子列在掠物裡；賜給他們為業的城，凡有氣息的，一個不可存留。這條是給當時以色列的條例，不必拿來套在今天的戰爭。讀到難受，可以停一停。',
        '如果戰爭、失去家人，或婦女和孩子受害的事，是你或身邊的人經歷過的，讀起來很難受，可以找牧者或信任的屬靈同伴談談。'
      ]
    },
    verse:'「誰種葡萄園，尚未用所結的果子，他可以回家去，恐怕他陣亡，別人去用。」',
    verseRef:'—— 申命記 20:6',
    scene:'隊伍站好了，官長開始宣告。你旁邊那個人，衣角還沾著園子裡的土。聽到「葡萄園」，他轉頭往家的方向看。',
    interact:{
      kind:'match',
      prompt:'官長先念了三種人，每個人家裡都有一件事還沒完。把人和那件事連起來。',
      pairs:[
        {l:'「誰建造房屋」', r:'新屋蓋了，還沒奉獻', ref:'20:5'},
        {l:'「誰種葡萄園」', r:'結了果子，自己還沒用', ref:'20:6'},
        {l:'「誰聘定了妻」', r:'親事定了，還沒迎娶', ref:'20:7'}
      ],
      hint:'先看右邊的第一個詞：新屋、果子、親事，各是哪一個人家裡的？',
      doneText:'三件事都開了頭，還沒走到下一步。念完這三種人，官長又添了一種：「誰懼怕膽怯，他可以回家去」。前三種人家裡有事等著，第四種人是心裡害怕。「他可以回家去」，四次說的一字不差。',
      skipText:'直接往下走也行。第5到8節，「他可以回家去」說了四次。\n\n主，我手邊也有還沒完的事，我就這樣來見你。'
    },
    reflectionTitle:'家裡等著的事',
    reflection:'要是現在有人對你說，可以回去了，你最想回到哪一件還沒完的事？心裡正在怕什麼，也可以寫。\n\n主，這件事還沒完，我心裡一直掛著。',
    baseItem:{emoji:'🧥', name:'回家路上的外衣', desc:'「官長又要對百姓宣告說：誰懼怕膽怯，他可以回家去，恐怕他弟兄的心消化，和他一樣。」', slot:'body'},
    bonusItem:{emoji:'🚪', name:'新屋的門', desc:'「官長也要對百姓宣告說：誰建造房屋，尚未奉獻，他可以回家去，恐怕他陣亡，別人去奉獻。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：沒有人知道是誰做的，離得最近那城的長老仍然開口，求神赦免的是全以色列民（21:8）。
  {
    chapter:'DEU21', sceneEmoji:'🏞️', readTime:4,
    guide:{
      intro:'有人在田野被殺，不知道是誰殺的。離得最近那城的長老要到山谷裡，打折一隻母牛犢的頸項，洗手，禱告，求神赦免以色列民。這是本章第一條條例；後面還有四條，講爭戰時擄來的女子、二妻所生的長子、頑梗悖逆的兒子，和被治死後掛在木頭上的人。講到那個兒子，經文說：「本城的眾人就要用石頭將他打死。」（21節）',
      outline:[
        {nodes:'1-4節', text:'在耶和華所賜為業的地上，若遇見被殺的人倒在田野，不知道是誰殺的，長老和審判官要去量，看四圍的城邑哪一座離被殺的人最近。離得最近那城的長老，要從牛群中取一隻未曾耕地、未曾負軛的母牛犢，牽到流水、未曾耕種的山谷去，「在谷中打折母牛犢的頸項」。'},
        {nodes:'5-9節', text:'利未子孫中的祭司也要近前來，所有爭訟毆打的事都要憑他們判斷。那城的眾長老在母牛犢以上洗手，禱告說：「我們的手未曾流這人的血；我們的眼也未曾看見這事。」他們接著求耶和華赦免他所救贖的以色列民，「不要使流無辜血的罪歸在你的百姓以色列中間」。經文說：「這樣，流血的罪必得赦免。」行耶和華眼中看為正的事，就可以從他們中間除掉流無辜血的罪。 ✦'},
        {nodes:'10-14節', text:'與仇敵爭戰的時候，「耶和華－你的神將他們交在你手中，你就擄了他們去」。若在被擄的人中「見有美貌的女子，戀慕她，要娶她為妻」，就可以領她到家裡去。她便要剃頭髮，修指甲，脫去被擄時所穿的衣服，「住在你家裡哀哭父母一個整月，然後可以與她同房」。「後來你若不喜悅她，就要由她隨意出去，決不可為錢賣她，也不可當婢女待她，因為你玷污了她。」'},
        {nodes:'15-17節', text:'一個人若有兩個妻子，「一為所愛，一為所惡」，兩個都給他生了兒子，長子卻是所惡之妻生的。分產業的時候，不可將所愛之妻生的兒子立為長子，在那長子以上；要認所惡之妻生的兒子為長子，將產業多加一分給他，「因這兒子是他力量強壯的時候生的，長子的名分本當歸他」。'},
        {nodes:'18-21節', text:'「人若有頑梗悖逆的兒子，不聽從父母的話，他們雖懲治他，他仍不聽從」，父母就要抓住他，將他帶到本地的城門、本城的長老那裡，對長老說：「我們這兒子頑梗悖逆，不聽從我們的話，是貪食好酒的人。」接著，「本城的眾人就要用石頭將他打死。這樣，就把那惡從你們中間除掉，以色列眾人都要聽見害怕」。'},
        {nodes:'22-23節', text:'若有人因該死的罪被治死，又掛在木頭上，屍首不可留到第二天，「必要當日將他葬埋」，免得玷污了耶和華所賜為業之地，「因為被掛的人是在神面前受咒詛的」。'}
      ],
      focus:'今天聚焦在第8節：查不出是誰做的，那城的長老開口向神求。',
      hard:[
        '10-14節讀起來很不對等。這幾節的「你」是擄了人的那一方，「她」是被擄來的女子；讀的時候，兩邊各發生什麼事，都照原句看清楚。這條是給當時以色列的條例，不必拿來套在今天的婚姻。',
        '18-21節，父母把兒子帶到城門，本城的眾人用石頭將他打死。這條是給當時以色列的條例，不必拿來套在今天的刑罰。「頑梗悖逆」說的是條例裡的那個兒子。',
        '如果戰爭或性的傷害、和父母或兒女之間的決裂，是你或身邊的人經歷過的，讀起來很難受，可以找牧者或信任的屬靈同伴談談。'
      ]
    },
    verse:'「耶和華啊，求你赦免你所救贖的以色列民，不要使流無辜血的罪歸在你的百姓以色列中間。」',
    verseRef:'—— 申命記 21:8',
    scene:'山谷裡，水一直流。那城的長老洗了手，站在一起，開口向神求。你站在他們後面，一句一句聽。',
    q:'那件事不知道是誰做的，離得最近的那城，長老還是開口向神求。換成你身邊一件一直沒弄清楚的事，請你替大家求一句，你會怎麼回？',
    choices:[
      {k:'A', text:'沒有人出來認，我心裡過不去，現在求不出來'},
      {k:'B', text:'我會先想，這件事我算不算當中的人，輪得到我來求嗎'},
      {k:'C', text:'好，我來。大家都不講話的時候，我常常已經在心裡求了'},
      {k:'D', text:'先湧上來的是委屈，又不是我做的，怎麼是我站出來'}
    ],
    responses:{
      A:'沒有人出來認，話就卡在喉嚨裡，不用硬擠。第7節，長老也只說得出「我們的眼也未曾看見這事」。你卡住的那一句，是想問的，還是想罵的？',
      B:'站在山谷裡的只是一座城的長老，不知道是誰做的，也開口了。他們求的不只自己那城，是「你的百姓以色列」。換成你來求，你會把哪些人算進去？',
      C:'大家都安靜的時候，你已經在心裡替他們說了，旁邊的人多半不知道。沒有人聽見的那幾句，也是為大家求的。',
      D:'不是自己做的，卻要站到前面，難怪委屈。長老向神求以前，也先照實說了：不是他們做的，他們也沒有看見（7節）。替大家求，不等於把事情認下來。'
    },
    reflectionTitle:'還是來求',
    reflection:'主，有一件事，到現在沒有人承認，也查不出來，大家慢慢就不提了。我想替還放不下這件事的人求你，一個一個說給你聽；叫不出名字的，我就說我知道的。要是今天想不到哪一件，我就替我住的這個地方求。',
    baseItem:{emoji:'🧢', name:'看為正的事', desc:'「你行耶和華眼中看為正的事，就可以從你們中間除掉流無辜血的罪。」', slot:'hat'},
    bonusItem:{emoji:'🕊️', name:'禱告後面的一句', desc:'「這樣，流血的罪必得赦免。」', slot:'hand'}
  },
  // 要讓玩家注意到的一件事：看見弟兄失迷、失落、跌倒的，「不可佯為不見」連著說了三次（22:1、3、4）。
  {
    chapter:'DEU22', sceneEmoji:'🐑', readTime:4,
    guide:{
      intro:'摩西繼續講條例。前半章是日常會遇見的事：弟兄失迷的牛羊、路上的鳥窩、新房子的房頂，還有耕種和衣服。13節以後是婚姻與性的條例，寫到女子遭人強迫，也有幾條寫明要把人治死。',
      outline:[
        {nodes:'1-4節', text:'看見弟兄的牛或羊失迷了路，「不可佯為不見」，總要牽回來交給他。弟兄離得遠，或是不認識他，就牽到自己家去留著，等他來尋找就還給他。無論失落什麼，或是驢，或是衣服，都要這樣行。弟兄的牛或驢跌倒在路上，總要幫助他拉起來。 ✦'},
        {nodes:'5節', text:'「婦女不可穿戴男子所穿戴的，男子也不可穿婦女的衣服，因為這樣行都是耶和華－你神所憎惡的。」'},
        {nodes:'6-8節', text:'路上遇見鳥窩，裡頭有雛或有蛋，母鳥伏在上面，「不可連母帶雛一併取去」；總要放母，只可取雛，「這樣你就可以享福，日子得以長久」。建造房屋，要在房上的四圍安欄杆，「免得有人從房上掉下來，流血的罪就歸於你家」。'},
        {nodes:'9-12節', text:'不可把兩樣種子種在葡萄園裡，免得撒種所結的和葡萄園的果子都要充公；不可並用牛、驢耕地；不可穿羊毛、細麻兩樣攙雜料做的衣服；要在所披的外衣上四圍做繸子。'},
        {nodes:'13-19節', text:'人娶了妻，同房之後恨惡她，信口說她沒有貞潔的憑據。女子的父母就要把憑據拿出來，帶到本城門長老那裡，把那布鋪在長老面前。長老要拿住那人，懲治他，並要罰他一百舍客勒銀子，給女子的父親，「因為他將醜名加在以色列的一個處女身上。女子仍作他的妻，終身不可休她」。'},
        {nodes:'20-21節', text:'「但這事若是真的，女子沒有貞潔的憑據，就要將女子帶到她父家的門口，本城的人要用石頭將她打死；因為她在父家行了淫亂，在以色列中做了醜事。」'},
        {nodes:'22-24節', text:'遇見人與有丈夫的婦人行淫，「就要將姦夫淫婦一併治死」。若有處女已經許配丈夫，有人在城裡遇見她，與她行淫，就要把這二人帶到本城門，用石頭打死：「女子是因為雖在城裡卻沒有喊叫；男子是因為玷污別人的妻」。'},
        {nodes:'25-27節', text:'「若有男子在田野遇見已經許配人的女子，強與她行淫，只要將那男子治死。但不可辦女子；她本沒有該死的罪，這事就類乎人起來攻擊鄰舍，將他殺了一樣。」男子是在田野遇見她的，「女子喊叫，並無人救她」。'},
        {nodes:'28-30節', text:'「若有男子遇見沒有許配人的處女，抓住她，與她行淫，被人看見，這男子就要拿五十舍客勒銀子給女子的父親；因他玷污了這女子，就要娶她為妻，終身不可休她。」最後一條：「人不可娶繼母為妻；不可掀開他父親的衣襟。」'}
      ],
      focus:'今天聚焦在第1-4節和6-8節：遇見了，接下來要做哪一步。',
      hard:[
        '13-29節讀起來很不對等。像28-29節，被抓住的是女子，銀子給的是她父親，她還要作那男子的妻。這條是給當時以色列的條例，不必拿來套在今天的婚姻。',
        '23-24節說的是城裡，25-27節說的是田野，兩條要分開讀。在田野被強迫的女子，經文說「她本沒有該死的罪」。「沒有喊叫」是城裡那一條的話，別拿它去問受過傷害的人。20-27節幾處寫到處死，這條是給當時以色列的條例，不必拿來套在今天的刑罰。',
        '如果性方面的傷害是你或身邊的人經歷過的，可以先停在第12節，什麼時候再往下讀由你決定，也可以找牧者或信任的屬靈同伴談談。'
      ]
    },
    verse:'「你若看見弟兄的牛或驢跌倒在路上，不可佯為不見，總要幫助他拉起來。」',
    verseRef:'—— 申命記 22:4',
    scene:'天快黑了，一隻羊站在路中間，後面沒有人跟著。你的家就在前面，羊朝你叫了一聲。',
    interact:{
      kind:'match',
      prompt:'路上和家裡的這三樣，各有一步要做。把東西和那一步連起來。',
      pairs:[
        {l:'弟兄失迷的牛或羊', r:'牽回來，交給他', ref:'22:1'},
        {l:'母鳥伏著的鳥窩', r:'放母，只可取雛', lRef:'22:6', rRef:'22:7', ref:'22:6-7'},
        {l:'新建造的房屋', r:'房上四圍安欄杆', ref:'22:8'}
      ],
      hint:'先看右邊的動作：牽、放、安，各用在哪一樣上面？',
      doneText:'三樣各有一步要做。說到弟兄失迷的、失落的、跌倒的，摩西每次都加上「不可佯為不見」，一共三次。第1節和第4節，這句話後面緊接著「總要」：眼睛不躲開，手就有事做了。',
      skipText:'不連也可以。讀第1到4節，「不可佯為不見」說了三次。\n\n主，求你讓我今天走慢一點，看得見路上有什麼。'
    },
    reflectionTitle:'羊在路中間',
    reflection:'有沒有一次，你本來可以走過去，後來還是停下來了？或是看見了，卻裝作沒看見？寫當時眼前的樣子。今天不想寫這些，就寫一樣你在路上看見的東西。\n\n主，我看見的，我沒說出來的，都想讓你知道。',
    baseItem:{emoji:'👘', name:'披衣的四邊', desc:'「你要在所披的外衣上四圍做繸子。」', slot:'body'},
    bonusItem:{emoji:'🧤', name:'弟兄失落的東西', desc:'「你的弟兄無論失落甚麼，或是驢，或是衣服，你若遇見，都要這樣行，不可佯為不見。」', slot:'hand'}
  },
  // 要讓玩家注意到的一件事：巴蘭是被雇來咒詛的，神不肯聽從他，「卻使那咒詛的言語變為祝福的話」（23:5）。
  {
    chapter:'DEU23', sceneEmoji:'🗯️', readTime:4,
    guide:{
      intro:'這一章先講哪些人不可入耶和華的會，再講營裡的潔淨、逃來的奴僕、借貸、許願，和走進鄰舍的葡萄園。說到亞捫人和摩押人，摩西對以色列人提起一件舊事：他們雇了巴蘭來咒詛以色列，耶和華不肯聽從巴蘭，使咒詛的言語變為祝福的話，因為他愛以色列。',
      outline:[
        {nodes:'1-3節', text:'「凡外腎受傷的，或被閹割的，不可入耶和華的會。」私生子和他的子孫，「直到十代，也不可入耶和華的會」。亞捫人或是摩押人也不可，他們的子孫，「雖過十代，也永不可入耶和華的會」。'},
        {nodes:'4-6節', text:'以色列人出埃及的時候，他們沒有拿食物和水在路上迎接，又雇了比珥的兒子巴蘭來咒詛。耶和華不肯聽從巴蘭，「卻使那咒詛的言語變為祝福的話，因為耶和華－你的神愛你」，這個「你」是以色列。摩西接著說：「你一生一世永不可求他們的平安和他們的利益。」 ✦'},
        {nodes:'7-8節', text:'「不可憎惡以東人，因為他是你的弟兄。不可憎惡埃及人，因為你在他的地上作過寄居的。」他們第三代子孫可以入耶和華的會。'},
        {nodes:'9-14節', text:'出兵攻打仇敵，就要遠避諸惡。有人夜間偶然夢遺，不潔淨，就要出到營外，到傍晚用水洗澡，日落了才可以入營。營外要定出一個地方作為便所，便溺以後用鍬鏟土掩蓋。因為耶和華常在營中行走，要救護他們，將仇敵交給他們，所以營理當聖潔，「免得他見你那裡有污穢，就離開你」。'},
        {nodes:'15-16節', text:'奴僕脫了主人的手逃來，不可將他交付他的主人。他要在城邑中同住，由他選擇一個所喜悅的地方，不可欺負他。'},
        {nodes:'17-18節', text:'「以色列的女子中不可有妓女；以色列的男子中不可有孌童。」娼妓所得的錢，或孌童所得的價，不可帶入神的殿還願，「因為這兩樣都是耶和華－你神所憎惡的」。'},
        {nodes:'19-23節', text:'借給弟兄的錢財或糧食，都不可取利；「借給外邦人可以取利，只是借給你弟兄不可取利」，這樣神必在他們所去得為業的地上和手裡所辦的一切事上賜福。向神許願，償還不可遲延，「因為耶和華－你的神必定向你追討，你不償還就有罪。你若不許願，倒無罪」。嘴裡所出的，要照所許的願謹守遵行。'},
        {nodes:'24-25節', text:'進了鄰舍的葡萄園，可以隨意吃飽，只是不可裝在器皿中；進了鄰舍站著的禾稼，可以用手摘穗子，只是不可用鐮刀割取。'}
      ],
      focus:'今天聚焦在第5節：雇人來說的咒詛，後來變成什麼。',
      hard:[
        '1-3節列出不可入會的人，讀起來很重。這是當時以色列會眾的條例，不連到今天任何人的出身或身體。',
        '3-8節說到四種人：亞捫人、摩押人是一種說法，以東人、埃及人是另一種。第6節和第7節緊挨著，兩面都照原句讀。',
        '巴蘭的事在民數記22到24章。忘了細節也讀得下去，抓住一件事：他是被雇來咒詛以色列的。'
      ]
    },
    verse:'「然而耶和華－你的神不肯聽從巴蘭，卻使那咒詛的言語變為祝福的話，因為耶和華－你的神愛你。」',
    verseRef:'—— 申命記 23:5',
    scene:'摩西說到巴蘭這個名字，前面有人抬起頭。你也在聽，心裡忽然冒出另一句話，跟巴蘭無關，是有人說你的。',
    q:'巴蘭是被雇來說咒詛的話的。要是也有人說過一句關於你的難聽話，現在想起來，它在你身上是什麼樣子？',
    choices:[
      {k:'A', text:'一想起來臉還是會熱，連他那時的語氣都在'},
      {k:'B', text:'我會拆開來看，哪幾個字是事實，哪幾個字是氣話'},
      {k:'C', text:'早就不痛了，有時候我還拿它來開玩笑'},
      {k:'D', text:'還卡著。要我說它已經過去了，我說不出口'}
    ],
    responses:{
      A:'話只說了一次，語氣卻留了這麼久，臉比腦子先想起來。當時那一下有多重，旁邊的人未必看得出來。那天聽完，你是怎麼走開的？',
      B:'氣話和事實混在同一句裡，聽的人要自己動手拆，很費力。第5節也把兩樣分開寫：神不肯聽從的是巴蘭，變了的是那些言語。拆到現在，有哪幾個字你想留下來？',
      C:'從前刺人的一句，現在由你講出來，大家都笑了。他們聽見的是好笑的那一半，前面那一半是怎麼過來的，你自己知道。',
      D:'那就不說它過去了。也許有人勸過你別放在心上，可是卡著的東西，勸一勸不會鬆。今天它還在，就讓它照實在那裡。'
    },
    reflectionTitle:'留在身上的字',
    reflection:'那句話現在像什麼？一根刺、一塊疤，還是一張舊紙條？不用寫是誰說的，也不用把原話寫出來。沒有這樣一句，就寫一句別人說過、你很喜歡的。\n\n主，有一句關於我的話，我很少跟人提。今天我想讓你聽聽看。',
    baseItem:{emoji:'🍇', name:'隨意吃飽的葡萄', desc:'「你進了鄰舍的葡萄園，可以隨意吃飽了葡萄，只是不可裝在器皿中。」', slot:'hand'},
    bonusItem:{emoji:'🏠', name:'由他選擇的住處', desc:'「他必在你那裡與你同住，在你的城邑中，要由他選擇一個所喜悅的地方居住；你不可欺負他。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：莊稼、橄欖、葡萄，三樣都是收過一遍，就不可再回頭收第二遍（24:19-21）。
  {
    chapter:'DEU24', sceneEmoji:'🌾', readTime:4,
    guide:{
      intro:'這一章一條接一條，多半是家裡和田裡的事：休妻與再嫁、新婚的人、借東西時拿的當頭（抵押品）、雇工的工價。中間也有一條寫到，拐帶弟兄、當奴才待他或是賣了他的，必治死。最後說到收成：田間忘下一捆，不可回去再取；橄欖和葡萄，剩下的也不可再打、再摘，都要留給寄居的與孤兒寡婦。',
      outline:[
        {nodes:'1-4節', text:'人娶妻以後，「見她有甚麼不合理的事，不喜悅她，就可以寫休書交在她手中，打發她離開夫家」，她可以去嫁別人。後夫若恨惡她，也寫休書打發她，或是後夫死了，前夫「不可在婦人玷污之後再娶她為妻，因為這是耶和華所憎惡的」，不可使神所賜為業之地被玷污了。'},
        {nodes:'5-6節', text:'新娶妻的人不可從軍出征，也不可託他辦理什麼公事，可以在家清閒一年，「使他所娶的妻快活」。不可拿人的全盤磨石或是上磨石作當頭，「因為這是拿人的命作當頭」。'},
        {nodes:'7-9節', text:'若遇見人拐帶以色列中的一個弟兄，當奴才待他，或是賣了他，「那拐帶人的就必治死」。在大痲瘋的災病上，要照祭司利未人所指教的留意遵行；當記念出埃及後，在路上，神向米利暗所行的事。'},
        {nodes:'10-13節', text:'借給鄰舍，不可進他家拿當頭，要站在外面，等他拿出來。他若是窮人，不可留他的當頭過夜；日落的時候總要還他，使他用那件衣服蓋著睡覺，「他就為你祝福；這在耶和華－你神面前就是你的義了」。'},
        {nodes:'14-15節', text:'困苦窮乏的雇工，無論是弟兄或是寄居的，不可欺負他。要當日給他工價，不可等到日落，因為他窮苦，把心放在工價上，「恐怕他因你求告耶和華，罪便歸你了」。'},
        {nodes:'16-18節', text:'「不可因子殺父，也不可因父殺子；凡被殺的都為本身的罪。」不可向寄居的和孤兒屈枉正直，也不可拿寡婦的衣裳作當頭。摩西要他們記念在埃及作過奴僕，神從那裡將他們救贖。'},
        {nodes:'19-22節', text:'收割莊稼，若忘下一捆，不可回去再取，「這樣，耶和華－你神必在你手裡所辦的一切事上賜福與你」。打橄欖樹，枝上剩下的不可再打；摘葡萄，所剩下的不可再摘。三樣都要留給寄居的與孤兒寡婦。末了又說，要記念在埃及地作過奴僕。 ✦'}
      ],
      focus:'今天聚焦在第19-21節：收過一遍，就不再回頭。',
      hard:[
        '1-4節讀起來很不對等：寫休書的是丈夫，被打發離開的是妻子。這條是給當時以色列的條例，不必拿來套在今天的婚姻。',
        '第7節寫到處死。這條是給當時以色列的條例，不必拿來套在今天的刑罰。',
        '第16節說「凡被殺的都為本身的罪」，和第5章9節放在一起，讀起來有出入。兩處都照原話留著。'
      ]
    },
    verse:'「你在田間收割莊稼，若忘下一捆，不可回去再取，要留給寄居的與孤兒寡婦。」',
    verseRef:'—— 申命記 24:19',
    scene:'收割完了，你直起腰往回看。剛才走過的地方，還躺著一捆。天色還亮，走回去用不了多久。',
    q:'田間忘下的那一捆，摩西說「不可回去再取」，要留給別人。說說你自己：事情做完了，才發現漏了一點、還剩一點，你通常會怎樣？',
    choices:[
      {k:'A', text:'漏了就漏了，說收工就收工，我不太會再去想'},
      {k:'B', text:'要我不回頭，我做不到，躺下了也會爬起來弄完'},
      {k:'C', text:'先氣自己，怎麼又漏了，前面做好的好像都不算了'},
      {k:'D', text:'我會先算，回去補要多久，放著會不會出事'}
    ],
    responses:{
      A:'能說收工就收工，旁邊的人看了大概有點羨慕。田間那一捆，後面接著寫的是要留給誰。你放下的那一點，後來有誰接過去了嗎？',
      B:'人躺下了，腦子還在田裡走來走去。弄完這一點，又看見下一點，夜就越來越短。\n\n主，我又想爬起來了。還剩的那一點，我先說給你聽。',
      C:'漏掉的是一捆，收好的也在那裡，眼睛卻只看得見漏的。氣的時候，連自己忙了一整天都忘了。\n\n主，我又在氣自己。今天做成的那幾樣，求你陪我數一數。',
      D:'有些事放著真的會出事，先算一算很實在。19到21節攔的是再取、再打、再摘，頭一遍照樣可以收。你手上這件，現在是第幾遍了？'
    },
    reflectionTitle:'還剩一點',
    reflection:'最近有哪一件事，大致做完了，你還一直想回去再弄一下？寫下剩的那一點是什麼。要是它就停在那裡，你最放不下的是哪個部分？',
    baseItem:{emoji:'🥻', name:'日落時還他的衣服', desc:'「日落的時候，總要把當頭還他，使他用那件衣服蓋著睡覺，他就為你祝福；這在耶和華－你神面前就是你的義了。」', slot:'body'},
    bonusItem:{emoji:'🌳', name:'不再打的橄欖樹', desc:'「你打橄欖樹，枝上剩下的，不可再打；要留給寄居的與孤兒寡婦。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：牛還在踹穀，嘴就不可籠住；做工和吃，是同一個時候的事（25:4）。
  {
    chapter:'DEU25', sceneEmoji:'🐂', readTime:4,
    guide:{
      intro:'惡人若該受責打，「只可打他四十下，不可過數」；牛踹穀的時候，不可籠住牠的嘴。這些都是摩西對以色列人說的條例。接著講到弟兄死了、留下妻子的家，兩人爭鬥時出手的婦人，還有法碼和升斗。章末，摩西要他們記念亞瑪力人在路上怎樣待他們。',
      outline:[
        {nodes:'1-3節', text:'人若有爭訟，來聽審判，審判官就要定義人有理，定惡人有罪。惡人若該受責打，審判官要叫他當面伏在地上，按著他的罪照數責打。「只可打他四十下，不可過數；若過數，便是輕賤你的弟兄了。」'},
        {nodes:'4節', text:'「牛在場上踹穀的時候，不可籠住牠的嘴。」哥林多前書第 9 章也引到這一句。 ✦'},
        {nodes:'5-10節', text:'弟兄同居，若死了一個，沒有兒子，「死人的妻不可出嫁外人，她丈夫的兄弟當盡弟兄的本分，娶她為妻，與她同房」。她生的長子必歸死兄的名下，免得他的名在以色列中塗抹了。那人若不願意，她要到城門長老那裡說明；長老召他來問，他若執意說「我不願意娶她」，她就要當著長老到他跟前，「脫了他的鞋，吐唾沫在他臉上」，說：「凡不為哥哥建立家室的都要這樣待他。」在以色列中，他的名必稱為脫鞋之家。'},
        {nodes:'11-12節', text:'「若有二人爭鬥，這人的妻近前來，要救她丈夫脫離那打她丈夫之人的手，抓住那人的下體，就要砍斷婦人的手，眼不可顧惜她。」'},
        {nodes:'13-16節', text:'囊中不可有一大一小兩樣的法碼，家裡不可有一大一小兩樣的升斗，當用對準公平的法碼、公平的升斗。「這樣，在耶和華－你神所賜你的地上，你的日子就可以長久。」行非義之事的人，「都是耶和華－你神所憎惡的」。'},
        {nodes:'17-19節', text:'摩西要以色列人記念，出埃及的時候亞瑪力人在路上遇見他們，「趁你疲乏困倦擊殺你儘後邊軟弱的人，並不敬畏神」。耶和華使他們不被四圍一切的仇敵擾亂，在賜他們為業的地上得享平安，那時，「你要將亞瑪力的名號從天下塗抹了，不可忘記」。'}
      ],
      focus:'今天聚焦在第4節：牛正在踹穀，嘴沒有被籠住。',
      hard:[
        '第5-10節人物多，先認三個人：死了的那一個、他的妻、還活著的兄弟。這條是給當時以色列的條例，不必拿來套在今天的婚姻。',
        '第11-12節讀起來很重：婦人要救丈夫，後面接著砍斷她的手。這條是給當時以色列的條例，不必拿來套在今天的刑罰。',
        '第17-19節的亞瑪力，是出埃及路上擊殺軟弱人的那一族。讀到「塗抹」，留在摩西和以色列人說的這件事上，不連到今天任何一個民族。'
      ]
    },
    verse:'「牛在場上踹穀的時候，不可籠住牠的嘴。」',
    verseRef:'—— 申命記 25:4',
    scene:'日頭正大，牛在禾場上一圈一圈地走，蹄子底下沙沙地響。牠低頭捲了一口，邊走邊嚼。你站在場邊，手裡的活還剩一半，肚子叫了一聲。',
    q:'牛踹著穀，嘴沒有被籠住。你自己忙到一半，事情還沒完，肚子已經餓了，你會停下來吃一口嗎？',
    choices:[
      {k:'A', text:'我會先算，現在停下來，等一下接不接得回去'},
      {k:'B', text:'看別人慢慢吃，我還在趕，心裡會有點火'},
      {k:'C', text:'停不了。等我想到要吃，飯早就涼了'},
      {k:'D', text:'會啊，我還會順手幫旁邊的人帶一份'}
    ],
    responses:{
      A:'手上的事，有些真的斷不得，有些是做順了捨不得斷，要算過才分得出來。第4節把兩件事放在同一個時候：牛還在踹穀，嘴沒有籠住。',
      B:'同樣是吃飯時間，他有湯有菜，你面前只有還沒做完的事，難怪冒火。這把火是衝著他吃得慢，還是衝著一直沒有人來跟你換手？',
      C:'涼掉的飯扒兩口又放下，回頭連剛才吃了什麼都說不上來。那碗飯一直在旁邊，你也看見了，就是空不出手。',
      D:'那一份放到他手邊，他可能頭也沒抬，只說了聲先放著。過了一陣子你再看，盒子空了，他還在忙，嘴角沾著一粒飯。'
    },
    reflectionTitle:'忙到一半',
    reflection:'最近哪一餐，你吃得最急，或者根本沒吃？那時候手上在忙什麼，旁邊還有誰也沒吃？\n\n主，這幾件事還在我手上，我先停一下，跟你坐一會兒。',
    baseItem:{emoji:'⚖️', name:'對準了的法碼', desc:'「當用對準公平的法碼，公平的升斗。」', slot:'hand'},
    bonusItem:{emoji:'🪣', name:'家裡的那一個升斗', desc:'「你家裡不可有一大一小兩樣的升斗。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：把一筐土產奉上以前，先從祖先開始，把來歷說一遍（26:5-10）。
  {
    chapter:'DEU26', sceneEmoji:'🧺', readTime:4,
    guide:{
      intro:'進了神所賜的地、住下來以後，初熟的土產要取些來，盛在筐子裡，帶到神所選擇的居所去。那時候要在神面前說什麼，摩西一句一句教給以色列人。後半章講到每逢三年的十分之一；章末說，以色列認耶和華為神，耶和華也認以色列為他的子民。',
      outline:[
        {nodes:'1-4節', text:'得了神所賜為業之地居住，就要將各種初熟的土產取些來，盛在筐子裡，往神所選擇要立為他名的居所去，見當時作祭司的，對他說：「我今日向耶和華－你神明認，我已來到耶和華向我們列祖起誓應許賜給我們的地。」祭司就從他手裡取過筐子來，放在神的壇前。'},
        {nodes:'5-10節', text:'獻的人要在神面前說：「我祖原是一個將亡的亞蘭人」，下到埃及寄居，人口稀少，在那裡卻成了人數很多的國民。埃及人惡待他們，將苦工加在他們身上。那一次他們哀求，耶和華聽見他們的聲音，看見他們所受的困苦、勞碌、欺壓，就領他們出了埃及，領進這流奶與蜜之地。然後才說，把初熟的土產奉了來。隨後要把筐子放在神面前，向神下拜。 ✦'},
        {nodes:'11節', text:'以色列人和利未人，並在他們中間寄居的，要因神所賜的一切福分歡樂。'},
        {nodes:'12-15節', text:'每逢三年，就是十分取一之年，取完了土產的十分之一，要分給利未人和寄居的，與孤兒寡婦，使他們在城中可以吃得飽足。分的人又要在神面前說，已將聖物從家裡拿出來，給了這些人，「你的命令我都沒有違背，也沒有忘記」；守喪的時候沒有吃這聖物，不潔淨的時候沒有拿出來，又沒有為死人送去。最後求神從天上垂看，賜福給百姓以色列和所賜的地。'},
        {nodes:'16-19節', text:'摩西對以色列說，神今日吩咐他們行這些律例典章，「所以你要盡心盡性謹守遵行」。以色列今日認耶和華為神，應許遵行他的道、聽從他的話；耶和華今日也認以色列為他的子民，使他們謹守他的一切誡命，又使他們「得稱讚、美名、尊榮，超乎他所造的萬民之上」，歸耶和華為聖潔的民。'}
      ],
      focus:'今天聚焦在第5-10節：奉上土產以前，先說了哪些事。',
      hard:[
        '第5節「將亡的亞蘭人」，說的是以色列人的祖先。先不用查他是誰，跟著他往下走，到埃及，受苦，被領出來，整段話就連起來了。',
        '第13-14節「我都沒有違背」，是那時以色列人每逢三年、取完分完十分之一以後說的話，前後都在講那筆聖物：給了誰，什麼時候沒有吃、沒有拿。照那件事的範圍讀。',
        '第17-19節的「你」是以色列。第17節是以色列這一邊，第18-19節是耶和華那一邊，分成兩邊讀會清楚些。'
      ]
    },
    verse:'「耶和華啊，現在我把你所賜給我地上初熟的土產奉了來。」',
    verseRef:'—— 申命記 26:10',
    scene:'筐子提了一路，手心勒出一道紅印，裡面的土產還沾著泥。前面那個人正一句一句說著，說完就輪到你了。',
    interact:{
      kind:'order',
      prompt:'獻上初熟土產的人，要在神面前說一段話。照經文的先後，把這五句排排看。',
      items:[
        {id:'a', text:'「我祖原是一個將亡的亞蘭人」', ref:'26:5'},
        {id:'b', text:'「下到埃及寄居」', ref:'26:5'},
        {id:'c', text:'「埃及人惡待我們，苦害我們」', ref:'26:6'},
        {id:'d', text:'「於是我們哀求耶和華」', ref:'26:7'},
        {id:'e', text:'「領我們出了埃及」', ref:'26:8'}
      ],
      hint:'從祖先一個人說起；到了埃及，才有埃及人的苦害；哀求在前，領出來在後。',
      doneText:'五句都排好了，筐裡的土產還沒有提到。先說的是來歷：起頭講「我祖」，講到被苦害，就換成了「我們」。一路說到神領他們進了這地，才接上那一句，把土產「奉了來」。',
      skipText:'不排也沒關係。這段話在第5到9節，從「一個將亡的亞蘭人」說到「流奶與蜜之地」。\n\n主，我是怎麼走到這裡的，也想找個時候從頭說給你聽。'
    },
    reflectionTitle:'一筐來歷',
    reflection:'你現在手上有的，哪一樣說起來歷最長？一份工作、一個住處、一段交情都可以。第一句會從誰說起？中間哪一段，你平常會跳過不講？\n\n主，這一樣是怎麼來的，有些我記得，有些我說不清楚。',
    baseItem:{emoji:'🧺', name:'交到祭司手裡的筐子', desc:'「祭司就從你手裡取過筐子來，放在耶和華－你神的壇前。」', slot:'hand'},
    bonusItem:{emoji:'🌤️', name:'求神垂看的那片地', desc:'「求你從天上、你的聖所垂看，賜福給你的百姓以色列與你所賜給我們的地，就是你向我們列祖起誓賜我們流奶與蜜之地。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：為神築壇的石頭不可動鐵器，要用沒有鑿過的（27:5-6）。
  {
    chapter:'DEU27', sceneEmoji:'🪨', readTime:4,
    guide:{
      intro:'過了約旦河，以色列人要在以巴路山上立起幾塊大石頭，墁上石灰，把律法的一切話寫在上面，又要在那裡用沒有鑿過的石頭為神築壇。後半章，六個支派要站在基利心山上為百姓祝福，六個支派要站在以巴路山上宣布咒詛；利未人要高聲說十二句「必受咒詛」，每一句百姓都要說「阿們」。',
      outline:[
        {nodes:'1-4節', text:'摩西和以色列的眾長老吩咐百姓，要遵守今日所吩咐的一切誡命。過約旦河，到了神所賜的地，當天要立起幾塊大石頭，墁上石灰，把這律法的一切話寫在石頭上。這些石頭要立在以巴路山上。'},
        {nodes:'5-8節', text:'在那裡要為神築一座石壇，「在石頭上不可動鐵器」，要用沒有鑿過的石頭。在壇上要獻燔祭，又要獻平安祭，且在那裡吃，在神面前歡樂。律法的一切話，要「明明地寫在石頭上」。 ✦'},
        {nodes:'9-10節', text:'摩西和祭司利未人曉諭以色列眾人：「以色列啊，要默默靜聽。你今日成為耶和華－你神的百姓了。」所以要聽從神的話，遵行他的誡命律例。'},
        {nodes:'11-14節', text:'當日，摩西囑咐百姓：過了約旦河，西緬、利未、猶大、以薩迦、約瑟、便雅憫六個支派要站在基利心山上為百姓祝福；呂便、迦得、亞設、西布倫、但、拿弗他利六個支派要站在以巴路山上宣布咒詛。利未人要向以色列眾人高聲說話。'},
        {nodes:'15-19節', text:'製造耶和華所憎惡的偶像、在暗中設立的，「那人必受咒詛」。輕慢父母的，挪移鄰舍地界的，使瞎子走差路的，向寄居的和孤兒寡婦屈枉正直的，也各有一句「必受咒詛」。每一句，百姓都要說「阿們」。'},
        {nodes:'20-26節', text:'第20-23節說的是亂倫和與獸淫合的人，第24-25節是暗中殺人的、受賄賂害死無辜之人的，都「必受咒詛」。最後一句是：「不堅守遵行這律法言語的，必受咒詛！」百姓都要說：「阿們！」'}
      ],
      focus:'今天聚焦在第5-6節：築壇的石頭，不可動鐵器。',
      hard:[
        '第15-26節十二句，讀起來很重。高聲說的是利未人，答應的是當時的以色列百姓；讀的時候在一旁聽他們說完，不用跟著應聲。',
        '兩座山容易混：祝福的六個支派站在基利心山，宣布咒詛的六個支派站在以巴路山；寫上律法的石頭和石壇，也在以巴路山。',
        '第26節這一句，加拉太書第 3 章也引到。讀申命記時，先把它當作十二句的最後一句來讀。'
      ]
    },
    verse:'「在那裡要為耶和華－你的神築一座石壇；在石頭上不可動鐵器。」',
    verseRef:'—— 申命記 27:5',
    scene:'幾個人合力抬來一塊石頭，邊角凸著，底下還黏著土。放上去，晃了一下；他們把石頭轉個方向，再放一次。你蹲在旁邊，看哪一面靠得住。',
    q:'築壇的石頭「不可動鐵器」。有件事你想告訴神，可是話還很亂，也不好聽。你會就這樣說出來，還是先修一修？',
    choices:[
      {k:'A', text:'亂成那樣我開不了口，通常就先不說了'},
      {k:'B', text:'想到什麼說什麼，前後接不上也照說'},
      {k:'C', text:'我會先排好重點，不然怕自己講不清楚'},
      {k:'D', text:'修到一半就覺得丟臉，這種事怎麼好意思講'}
    ],
    responses:{
      A:'亂的時候，光找第一句就很累，找著找著就收起來了。收著的話也沒有不見，夜裡安靜下來，它還會自己冒出一兩句。',
      B:'說到一半岔出去，繞一圈又回來，中間那幾句才是剛剛想到的。\n\n主，今天又是東一句西一句，我還沒說完，你聽我說。',
      C:'排過一遍，自己也聽得比較明白。第6節築壇，用的是「沒有鑿過的石頭」。你排重點的時候，最先被拿掉的，通常是哪一種句子？',
      D:'修著修著，又碰到最不想給人看的那一塊，手就停住了。\n\n主，這件事我說起來會臉紅，我先說前面那一半。'
    },
    reflectionTitle:'第一個版本',
    reflection:'有沒有一段話，你在心裡改了很多遍，到現在還沒說出口？它最早的那一版是怎麼說的？後來你改掉了哪裡？想不起整段，寫還記得的幾個字也行。',
    baseItem:{emoji:'🪨', name:'寫滿字的大石頭', desc:'「你要將這律法的一切話明明地寫在石頭上。」', slot:'bg'},
    bonusItem:{emoji:'🧕', name:'默默靜聽的頭巾', desc:'「以色列啊，要默默靜聽。」', slot:'hat'}
  },
  // 要讓玩家注意到的一件事：第2節和第15節走同一個句型，從「你若」起頭，最後都落在「必追隨你，臨到你身上」。
  {
    chapter:'DEU28', sceneEmoji:'📜', readTime:6,
    guide:{
      intro:'摩西對以色列人說祝福與咒詛。前十四節說聽從神的話，有哪些福臨到；從第15節起，說「你若不聽從耶和華－你神的話」，有哪些咒詛臨到：疾病、戰敗、失去兒女、被圍困，直到分散在萬民中。咒詛的篇幅長得多。',
      outline:[
        {nodes:'1-14節', text:'「你若留意聽從耶和華－你神的話，謹守遵行他的一切誡命」，神必使以色列超乎天下萬民之上。在城裡、在田間，身所生的、地所產的、牲畜所下的，筐子和摶麵盆，出和入，都必蒙福。耶和華必使來攻擊的仇敵被他們殺敗，在他們手所辦的一切事上賜福，照所起的誓立他們作自己的聖民，按時降雨；他們必借給許多國民，卻不致向人借貸。「你若聽從耶和華－你神的誡命」，不偏左右，也不隨從事奉別神，耶和華就必使他們作首不作尾。'},
        {nodes:'15-26節', text:'「你若不聽從耶和華－你神的話，不謹守遵行他的一切誡命律例」，「這以下的咒詛都必追隨你，臨到你身上」。城裡、田間，筐子和摶麵盆，身所生的、地所產的，出和入，都必受咒詛。「耶和華因你行惡離棄他」，必使咒詛、擾亂、責罰臨到；必使瘟疫貼在他們身上，用癆病、熱病、刀劍、旱風等攻擊他們，「直到你滅亡」。頭上的天變為銅，腳下的地變為鐵，雨變為塵沙。耶和華必使他們敗在仇敵面前，在天下萬國中拋來拋去，屍首給飛鳥和走獸作食物。 ✦'},
        {nodes:'27-37節', text:'耶和華必用瘡、痔瘡、牛皮癬與疥攻擊他們，「使你不能醫治」；又「必用癲狂、眼瞎、心驚攻擊你」。他們必在午間摸索，時常遭遇欺壓、搶奪，無人搭救。聘定的妻，別人必與她同房；蓋了房屋不得住，栽了葡萄園不得用果子，牛在眼前被宰，驢被搶奪，羊歸了仇敵。「你的兒女必歸與別國的民」，手中無力拯救。土產被不認識的國民吃盡，因眼中所看見的，必致瘋狂；從腳掌到頭頂長毒瘡，無法醫治。耶和華必將他們和所立的王領到素不認識的國去，在那裡必事奉木頭石頭的神，令人驚駭、笑談、譏誚。'},
        {nodes:'38-48節', text:'種子撒得多，收得少，被蝗蟲吃了；葡萄被蟲子吃了，橄欖不熟自落。生兒養女，「卻不算是你的，因為必被擄去」。寄居的漸漸上升，他們漸漸下降。這一切咒詛必追隨他們，趕上他們，「直到你滅亡；因為你不聽從耶和華－你神的話」，在他們和後裔身上成為異蹟奇事，「直到永遠」。「因為你富有的時候，不歡心樂意地事奉耶和華－你的神」，所以必在飢餓、乾渴、赤露、缺乏之中，事奉耶和華所打發來的仇敵。「他必把鐵軛加在你的頸項上，直到將你滅絕。」'},
        {nodes:'49-57節', text:'耶和華要從遠方帶一國的民來攻擊，言語聽不懂，面貌凶惡，「不顧恤年老的，也不恩待年少的」。他們必吃盡牲畜所下的和地土所產的，把以色列人困在各城裡，直到高大堅固的城牆都被攻塌。53-57節說，在圍困窘迫之中，人必吃自己兒女的肉：柔弱嬌嫩的男人不肯分一點給親人，柔弱嬌嫩的婦人因缺乏一切，暗暗地吃了自己的孩子。'},
        {nodes:'58-68節', text:'金句那句話後面，緊接著：「你若不謹守遵行，耶和華就必將奇災，就是至大至長的災，至重至久的病，加在你和你後裔的身上」，連沒有寫在這書上的疾病、災殃也降下，直到滅亡。因不聽從耶和華的話，所剩的人數就稀少了；耶和華先前怎樣喜悅善待他們，「也要照樣喜悅毀滅你們，使你們滅亡」。耶和華必使他們分散在萬民中，在那裡必事奉木頭石頭的神，不得安逸，耶和華使他們「心中跳動，眼目失明，精神消耗」，晝夜恐懼；早晨巴不得到晚上，晚上巴不得到早晨。耶和華必使他們坐船回埃及去，在那裡賣己身作奴婢，「卻無人買」。'}
      ],
      focus:'今天聚焦在第2節和第15節的句型。金句是第58節的前半，後面緊接著「你若不謹守遵行，耶和華就必將奇災」加在他們身上。',
      hard:[
        '這是摩西對當時以色列人說的祝福與咒詛。讀到疾病、心驚、晝夜恐懼、缺乏、失去兒女，那是他對那群人說的話，不用拿來解釋自己或身邊的人遇到的事。前十四節的福，也是對他們說的。',
        '第15節以後很長，一路說到第68節，可以分幾次讀。第 30 章，摩西接著說到歸回。',
        '如果疾病、精神上的苦，或失去孩子，是你或身邊的人正在經歷的，讀起來很難受，可以找牧者或信任的屬靈同伴談談。'
      ]
    },
    verse:'「這書上所寫律法的一切話是叫你敬畏耶和華－你神可榮可畏的名。」',
    verseRef:'—— 申命記 28:58-59（節錄）',
    excerptOk:{
      verse:'James 2026-12-20 J2 同意。申命記 28:58-59 合併節的第一句，到句號為止；整節後半轉為警告與奇災，不適合單獨上卡。後半已寫進導讀焦點與大綱',
      base:'與金句同一句（28:58-59 合併節的第一句，到句號為止）。28:1-14 是對以色列說的福、28:15-68 是咒詛，都不取作裝備，本章只有這一句可用；這件記寫在書上的話',
      bonus:'與金句、基本裝備同一句，理由同 base；這件記那個名'
    },
    scene:'日影移了一大段，摩西還在說。前面的人忽然回過頭，小聲問你：這一句，剛才是不是聽過？',
    interact:{
      kind:'match',
      prompt:'左邊是第2節的三段，右邊是第15節的三段。把句子裡同一個位置的連起來。',
      pairs:[
        {l:'「你若聽從」', r:'「你若不聽從」', ref:'28:2／28:15', lRef:'28:2', rRef:'28:15'},
        {l:'「這以下的福」', r:'「這以下的咒詛」', ref:'28:2／28:15', lRef:'28:2', rRef:'28:15'},
        {l:'「必追隨你，臨到你身上」', r:'「必追隨你，臨到你身上」', ref:'28:2／28:15', lRef:'28:2', rRef:'28:15'}
      ],
      hint:'先找句子的開頭，再找結尾；有一組，兩邊的字完全相同。',
      doneText:'兩句都從「你若」起頭，最後幾個字一模一樣。再往下看一節，第3節和第16節，也都從「你在城裡」說起。摩西把這兩句，說給同一群人聽。',
      skipText:'先放著也行。這兩句隔得遠，讀過就往下走。\n\n主，這一章很長，我讀到哪裡，就從哪裡跟你說話。'
    },
    reflectionTitle:'很長的一章',
    reflection:'讀完以後，你現在想安靜一下，還是想找人說說話？寫一句就夠，不寫也沒關係。\n\n主，這些話很重。我現在的心情，想讓你知道。',
    baseItem:{emoji:'📖', name:'寫在書上的話', desc:'「這書上所寫律法的一切話是叫你敬畏耶和華－你神可榮可畏的名。」', slot:'hand'},
    bonusItem:{emoji:'🌌', name:'可榮可畏的名', desc:'「這書上所寫律法的一切話是叫你敬畏耶和華－你神可榮可畏的名。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：同一節裡，隱祕的事和明顯的事各有歸屬，一個屬耶和華，一個屬「我們和我們子孫」（29:29）。
  {
    chapter:'DEU29', sceneEmoji:'🪵', readTime:4,
    guide:{
      intro:'在摩押地，摩西召了以色列眾人來立約。他先說起埃及和曠野四十年，再說到今日站在神面前的人，從首領到劈柴挑水的都在。接著他警告，惟恐有人心裡偏離，去事奉別神，還自誇平安：這樣的人，「耶和華必不饒恕他」，那地也要遭災。末了一句，說到隱祕的事和明顯的事。',
      outline:[
        {nodes:'1-9節', text:'這是耶和華在摩押地吩咐摩西與以色列人立約的話，在何烈山所立的約之外。耶和華在埃及所行的大試驗、神蹟和大奇事，他們都看見了；「但耶和華到今日沒有使你們心能明白，眼能看見，耳能聽見」。曠野四十年，衣服沒有穿破，鞋沒有穿壞，沒有吃餅，也沒有喝清酒濃酒，這要使他們知道耶和華是他們的神。希實本王西宏、巴珊王噩出來交戰，「我們就擊殺了他們」，地給了呂便、迦得和瑪拿西半支派為業。所以要謹守遵行這約的話，「好叫你們在一切所行的事上亨通」。'},
        {nodes:'10-15節', text:'首領、族長、長老、官長、男丁、妻子兒女、營中寄居的，以及劈柴挑水的人，都站在神面前，為要順從神今日與他們所立的約、所起的誓。神要照應許他們的話，和向亞伯拉罕、以撒、雅各所起的誓，立他們作他的子民，他作他們的神。摩西說，這約也與「今日不在我們這裡的人」立。'},
        {nodes:'16-21節', text:'他們住過埃及地，也從列國經過，看見木、石、金、銀的偶像。「惟恐你們中間，或男或女，或族長或支派長，今日心裡偏離耶和華－我們的神，去事奉那些國的神」；又怕有惡根生出苦菜和茵蔯來，聽見這咒詛的話，心裡仍自誇說：「我雖然行事心裡頑梗，連累眾人，卻還是平安。」「耶和華必不饒恕他」，怒氣與憤恨要向他發作，將這書上所寫的一切咒詛都加在他身上；「耶和華又要從天下塗抹他的名」，將他從以色列眾支派中分別出來，使他受禍。'},
        {nodes:'22-28節', text:'後代子孫和遠方來的外人，必看見這地的災殃和耶和華所降的疾病，遍地有硫磺、鹽鹵、火跡，連草都不生長，好像耶和華所傾覆的所多瑪、蛾摩拉、押瑪、洗扁一樣。萬國人必問：「耶和華為何向此地這樣行呢？」人必回答，是因他們離棄了耶和華與他們所立的約，去事奉敬拜別神，所以一切咒詛都降在這地上；又說：「耶和華在怒氣、忿怒、大惱恨中將他們從本地拔出來，扔在別的地上，像今日一樣。」'},
        {nodes:'29節', text:'隱祕的事屬耶和華；明顯的事，永遠屬「我們和我們子孫」，好叫他們遵行這律法上的一切話。 ✦'}
      ],
      focus:'今天聚焦在第29節：兩種事，各屬於誰。',
      hard:[
        '第4節是摩西對這群以色列人說的。前面兩節說他們「都看見了」，後面兩節說曠野四十年；把這幾節連著讀，不用拿這一句來量自己明不明白。',
        '18-28節讀起來很重。第19節自誇平安的話，出自摩西所說的那種人；跟著摩西的話往下讀，不用拿來判斷自己或別人是不是那人。'
      ]
    },
    verse:'「隱祕的事是屬耶和華－我們神的；惟有明顯的事是永遠屬我們和我們子孫的，好叫我們遵行這律法上的一切話。」',
    verseRef:'—— 申命記 29:29',
    excerptOk:{base:'申命記 29:10-11 合併節整節，節尾是逗號；「都站在耶和華－你們的神面前」語意已完整，29:12 是附加的目的'},
    scene:'挑水的人把水桶擱在腳邊，桶裡的水還在晃。隔幾步就是首領和長老。你和他們站在同一片地上，聽摩西說到最後一句。',
    q:'摩西最後說到「隱祕的事」和「明顯的事」。一件你一直想不通的，一件你其實很清楚的，現在你手上拿的是哪一件？',
    choices:[
      {k:'A', text:'想不通的那件。一碰到它，胸口就悶悶的'},
      {k:'B', text:'清楚的那件。該怎麼做我都知道，就是動不了'},
      {k:'C', text:'清楚的那件，天天在做。想不通的先擱在一邊'},
      {k:'D', text:'我想先分清楚，哪些算隱祕，哪些算明顯'}
    ],
    responses:{
      A:'一碰就悶，這件事大概跟著你一段時間了。它算隱祕的還是明顯的，今天不必先分好。悶著的時候，也不用裝作想通了。',
      B:'心裡清楚，手腳卻跟不上，這樣卡著也很累。擱得越久，越不好意思重新拿起來。現在擋在最前面的是哪一步：開口、出門，還是先讓一個人知道？',
      C:'手上的事照做，旁邊還擱著一個問號，兩件你都沒有丟。看你每天這樣過的人，也許不知道你還有一件沒想通。哪天想說了，它還在那裡。',
      D:'第29節先說各屬於誰，又說明顯的事是「好叫我們遵行這律法上的一切話」。從這裡分，明顯的那一邊，是可以照著去做的。你心裡那件事，有沒有一小塊是這樣的？'
    },
    reflectionTitle:'想不通的那件',
    reflection:'寫下一件你想不通的事，旁邊再寫一件你很清楚的事，各一句。兩句擺在一起，你想先說哪一件？\n\n主，想不通的，我還在想。清楚的那件我走到哪裡，也想跟你說。',
    baseItem:{emoji:'🎽', name:'挑水人的短褂', desc:'「今日，你們的首領、族長、長老、官長、以色列的男丁，你們的妻子兒女，和營中寄居的，以及為你們劈柴挑水的人，都站在耶和華－你們的神面前，」', slot:'body'},
    bonusItem:{emoji:'🏜️', name:'從列國經過的路', desc:'「我們曾住過埃及地，也從列國經過；這是你們知道的。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：摩西先說不在天上、不在海外，最後才說這話在哪裡：「就在你口中，在你心裡」（30:12-14）。
  {
    chapter:'DEU30', sceneEmoji:'🕯️', readTime:4,
    guide:{
      intro:'摩西對以色列人說到以後：咒詛都臨到、被趕散到萬國以後，他們若盡心盡性歸向神，神必憐恤他們，將他們招聚回來。他又說，今日所吩咐的誡命不難行，也不遠。末了，他呼天喚地向他們作見證，要他們愛神，專靠他。',
      outline:[
        {nodes:'1-5節', text:'摩西對以色列人說，他所陳明的一切咒詛都臨到了，他們在神追趕他們到的萬國中，「必心裡追念祝福的話」。他們和子孫「若盡心盡性歸向耶和華－你的神」，聽從他的話，那時神必憐恤他們，救回這被擄的子民，從萬民中將他們招聚回來，就是在天涯的也必招聚。神必領他們進入列祖所得的地，使他們的人數比列祖眾多。'},
        {nodes:'6-10節', text:'神必將他們和後裔心裡的污穢除掉，好叫他們盡心盡性愛神，可以存活；又必將這一切咒詛加在仇敵和恨惡、逼迫他們的人身上。他們必歸回，聽從耶和華的話。「你若聽從耶和華－你神的話」，謹守誡命律例，又盡心盡性歸向他，他必使他們手裡所辦的事，和身所生的、牲畜所下的、地土所產的，都綽綽有餘；因為耶和華必再喜悅他們，像從前喜悅他們列祖一樣。'},
        {nodes:'11-14節', text:'今日所吩咐的誡命「不是你難行的，也不是離你遠的」。不在天上，不用問誰上天取下來；也不在海外，不用問誰過海取了來。這話離他們甚近，在口中，在心裡，使他們可以遵行。 ✦'},
        {nodes:'15-18節', text:'「看哪，我今日將生與福，死與禍，陳明在你面前。」摩西吩咐他們愛神，遵行他的道，謹守誡命、律例、典章，使他們可以存活，人數增多，神就必在那地上賜福。「倘若你心裡偏離，不肯聽從，卻被勾引去敬拜事奉別神」，摩西明明告訴他們，「你們必要滅亡」，在過約旦河得為業的地上，「你的日子必不長久」。'},
        {nodes:'19-20節', text:'摩西呼天喚地向他們作見證：「我將生死禍福陳明在你面前，所以你要揀選生命，使你和你的後裔都得存活」。他要他們愛神，聽從他的話，專靠他，「因為他是你的生命，你的日子長久也在乎他」；這樣，就可以在神向列祖起誓應許所賜的地上居住。'}
      ],
      focus:'今天聚焦在第11-14節：這話不在哪裡，又在哪裡。',
      hard:[
        '1-10節的「你」是以色列人：被趕散到萬國，又被招聚回列祖所得的地。跟著他們這一路讀，不用把每一句換成自己會得到的結果。',
        '11-14節先說兩個不在的地方，天上和海外，再說這話在哪裡。抓住第14節的「甚近」，前面兩問就讀得順。羅馬書第 10 章也引到這一段。',
        '15-20節讀起來很重。這是過約旦河以前，摩西對眼前的以色列人說的話；讀到覺得沉，可以先回到第14節，改天再往下讀。'
      ]
    },
    verse:'「這話卻離你甚近，就在你口中，在你心裡，使你可以遵行。」',
    verseRef:'—— 申命記 30:14',
    excerptOk:{bonus:'申命記 30:12 整節，前一節以分號結尾；本節從「不是在天上」到問句收尾，語意完整'},
    scene:'天黑了，外頭的人聲散了，帳棚裡只點一盞燈。有人躺下了還在小聲念白天聽來的話，念錯一個字，又從頭來。你閉著眼，嘴唇也跟著動。',
    q:'摩西說，這話「就在你口中」。想一句你早就會背、或常掛在嘴邊的話，今天把它說出來，是什麼感覺？',
    choices:[
      {k:'A', text:'很順。洗碗、等車的時候，它自己就跑出來'},
      {k:'B', text:'太熟了，反而想停下來看它到底在說什麼'},
      {k:'C', text:'嘴巴念得出來，今天聽著卻像別人的話'},
      {k:'D', text:'說到一半會哽住，它陪過我一段很難的日子'}
    ],
    responses:{
      A:'不用特地去想，手在洗碗，嘴裡就有了。水關了，車來了，它還沒念完。這句話陪你過的，多半是這種平常的日子。',
      B:'熟到不用想的句子，常有一個字是從來沒停過的。第14節也有個小地方可以停：先說「在你口中」，才說「在你心裡」。你那一句，會先停在哪個字？',
      C:'一樣的字，今天念起來就是隔著一層。這時候硬要擠出感覺，也很累。\n\n主，這句話我今天念得很陌生，還是想再念一遍。',
      D:'會哽住，是因為說的時候，那段日子也一起回來了。同一句話，別人聽來平常，你聽見的比字多。\n\n主，那時候我說過的這一句，今天再說一次給你聽。'
    },
    reflectionTitle:'到了嘴邊',
    reflection:'把那一句寫下來，照你平常念的樣子，記不全也沒關係。它最早是怎麼到你嘴邊的？一時想不到，就寫這幾天你最常說出口的一句話。',
    baseItem:{emoji:'⛵', name:'不用過海的船', desc:'「也不是在海外，使你說：誰替我們過海取了來，使我們聽見可以遵行呢？」', slot:'bg'},
    bonusItem:{emoji:'🪜', name:'不用上天的梯子', desc:'「不是在天上，使你說：誰替我們上天取下來，使我們聽見可以遵行呢？」', slot:'hand'}
  },
  // 要讓玩家注意到的一件事：摩西把事情交給約書亞，是在以色列眾人眼前當面說的（31:7）。
  {
    chapter:'DEU31', sceneEmoji:'🤝', readTime:5,
    guide:{
      intro:'「我現在一百二十歲了，不能照常出入」，摩西這樣告訴以色列眾人。他在眾人眼前召約書亞來，要他和百姓一同進入應許之地；又把律法寫出來，交給祭司和眾長老。耶和華說，這百姓將來要離棄他、違背所立的約，吩咐摩西寫一篇歌，教導以色列人。',
      outline:[
        {nodes:'1-6節', text:'摩西說自己一百二十歲了，耶和華也曾對他說：「你必不得過這約旦河。」耶和華必引導百姓過去，將這些國民在他們面前滅絕，如同從前待亞摩利二王西宏與噩；約書亞也必引導他們過去。耶和華必將那些國民交給以色列人，以色列人要照摩西所吩咐的一切命令待他們。摩西對百姓說：「你們當剛強壯膽，不要害怕」，因為神和他們同去，必不撇下，也不丟棄。'},
        {nodes:'7-8節', text:'摩西召了約書亞來，在以色列眾人眼前對他說：「你當剛強壯膽！」約書亞要和這百姓一同進入耶和華起誓應許之地，也要使他們承受那地為業。第8節是摩西接著對約書亞說的話。 ✦'},
        {nodes:'9-13節', text:'摩西將律法寫出來，交給抬約櫃的祭司和眾長老。每逢七年的末一年，在住棚節的時候，要在以色列眾人面前念。男、女、孩子，並城裡寄居的，都要招聚來聽，學習敬畏神；未曾曉得這律法的兒女，也得以聽見。'},
        {nodes:'14-18節', text:'耶和華對摩西說：「你的死期臨近了」，要他和約書亞站在會幕裡，雲柱停在會幕門以上。耶和華說，這百姓要起來隨從外邦神行邪淫，離棄他，違背所立的約。「那時，我的怒氣必向他們發作；我也必離棄他們，掩面不顧他們，以致他們被吞滅」，並有許多禍患災難臨到。那日他們必說：「這些禍患臨到我們，豈不是因我們的神不在我們中間嗎？」耶和華又說，因他們偏向別神所行的一切惡，「我必定掩面不顧他們」。'},
        {nodes:'19-23節', text:'耶和華吩咐摩西寫一篇歌，教導以色列人，「使這歌見證他們的不是」：他們在流奶與蜜之地吃得飽足，就必偏向別神，背棄神的約。這歌，他們後裔的口中必念誦不忘；他們所懷的意念，耶和華都知道了。當日摩西就寫了。耶和華又囑咐約書亞：「你當剛強壯膽」，說「我必與你同在」。'},
        {nodes:'24-30節', text:'律法的話寫完了，摩西吩咐抬約櫃的利未人，把律法書放在約櫃旁，見證以色列人的不是。他說：「我知道你們是悖逆的，是硬著頸項的。」他要招聚眾長老和官長，又說：「我知道我死後，你們必全然敗壞，偏離我所吩咐你們的道，行耶和華眼中看為惡的事」，日後必有禍患臨到。摩西將這一篇歌的話，都說給以色列全會眾聽。'}
      ],
      focus:'今天聚焦在第7-8節：眾人眼前，一件大事交到約書亞手上。',
      hard:[
        '第17-18節的「掩面不顧」，說的是那時的以色列人離棄神、偏向別神以後的事。從第16節順著讀下來，前後就接得上。',
        '第27-29節的話很重，是摩西對當時的以色列人說的。讀的時候留意兩個時間：「今日還活著」，和「我死後」。',
        '第6節和第8節很像，對象卻不同：前一句對以色列眾人說，後一句對約書亞說。希伯來書第 13 章也有相近的話。'
      ]
    },
    verse:'「耶和華必在你前面行；他必與你同在，必不撇下你，也不丟棄你。不要懼怕，也不要驚惶。」',
    verseRef:'—— 申命記 31:8',
    scene:'摩西叫了一個名字，約書亞走上前去，四周的目光都跟著他。你離得近，看得見他垂在身側的那雙手。',
    q:'摩西當著眾人，把事情交給約書亞。想一件別人交到你手上的事：一份工作、家裡的一個擔子、一把鑰匙。輪到你的那一刻，你是怎麼接的？',
    choices:[
      {k:'A', text:'我沒接，找了個理由推掉，到現在還有點心虛'},
      {k:'B', text:'嘴上說好，回家的路上手心都是汗'},
      {k:'C', text:'接了就做，這種時候我不太會慌'},
      {k:'D', text:'我先問清楚：要做到什麼程度，有事找誰'}
    ],
    responses:{
      A:'推掉的時候，話通常講得很快。說出口的理由，和心裡真正的那一個，有時候不是同一個。真正的那一個只有你知道，要不要說，也由你。',
      B:'好字先出了口，害怕在回家的路上才追上來。那天你最怕的，是事情做不好，還是讓交給你的那個人失望？',
      C:'有人接了就做，旁邊的人會跟著鬆一口氣。只是接得穩的人，手上的東西也容易越來越多，哪一件其實很重，別人未必看得出來。',
      D:'問清楚再接，兩邊都少一點誤會。第7節，摩西也交代了兩件事：和這百姓一同進去，使他們承受那地為業。你接的那一件，有哪一句是當時漏問的？'
    },
    reflectionTitle:'接過來',
    reflection:'現在你手上，有哪一件事是別人交給你的？那天交的人說了什麼，還是什麼都沒說？做到現在，你最拿不準的是哪一處？\n\n主，這件事在我手上了，我拿來給你看。',
    baseItem:{emoji:'🪶', name:'寫歌那天的羽飾', desc:'「當日摩西就寫了一篇歌，教導以色列人。」', slot:'hat'},
    bonusItem:{emoji:'☁️', name:'會幕門以上的雲柱', desc:'「耶和華在會幕裡雲柱中顯現，雲柱停在會幕門以上。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：從前的事，歌裡叫人開口去問長者，「他必告訴你」（32:7）。
  {
    chapter:'DEU32', sceneEmoji:'🎶', readTime:6,
    guide:{
      intro:'這一章大半是一篇歌，摩西和約書亞把它說給百姓聽。歌裡先說神是磐石，要百姓追想上古之日；再說神怎樣在曠野看顧他們，他們怎樣離棄造他們的神，神怎樣發怒，又說他必為他們伸冤。歌說完了，耶和華吩咐摩西上尼波山。',
      outline:[
        {nodes:'1-6節', text:'摩西呼喚天地聽他說話，要宣告耶和華的名：他是磐石，作為完全，又公義，又正直。接著說：「這乖僻彎曲的世代向他行事邪僻；有這弊病就不是他的兒女。」他問這愚昧無知的民：「你們這樣報答耶和華嗎？」耶和華是他們的父，將他們買來，製造他們、建立他們。'},
        {nodes:'7-9節', text:'當追想上古之日，思念歷代之年，去問父親，去問長者。至高者將地業賜給列邦，立定萬民的疆界；耶和華的分本是他的百姓，他的產業本是雅各。 ✦'},
        {nodes:'10-18節', text:'耶和華在曠野、荒涼野獸吼叫之地遇見他，環繞他，看顧他，保護他；又如鷹在雛鷹以上兩翅搧展，接取雛鷹，背在兩翼之上。耶和華獨自引導他，使他得吃田間的土產，有蜜有油，有奶、羊羔和上好的麥子，也喝葡萄汁釀的酒。「但耶書崙漸漸肥胖，粗壯，光潤，踢跳，奔跑，便離棄造他的神，輕看救他的磐石」，敬拜別神，惹了神的怒氣。所祭祀的鬼魔並非真神。歌裡對他們說：「你輕忽生你的磐石，忘記產你的神。」'},
        {nodes:'19-27節', text:'「耶和華看見他的兒女惹動他，就厭惡他們」，說要向他們掩面。他怒中有火燒起，「直燒到極深的陰間」；要將禍患堆在他們身上，把箭向他們射盡。飢餓、炎熱、野獸、毒氣，外頭有刀劍，內室有驚恐，「使少男、童女、吃奶的、白髮的，盡都滅絕」。他說必將他們分散遠方，「使他們的名號從人間除滅」，只怕敵人錯看，說那是自己手的能力，並非耶和華所行的。'},
        {nodes:'28-43節', text:'以色列民毫無計謀，心中沒有聰明；惟願他們有智慧，肯思念自己的結局。若不是耶和華交出他們，一人焉能追趕他們千人？仇敵自己也斷定，他們的磐石不如「我們的磐石」。歌裡又說：「他們的葡萄是毒葡萄，全掛都是苦的」。「他們失腳的時候，伸冤報應在我；因他們遭災的日子近了」。耶和華見他百姓毫無能力，就必為他們伸冤，為他的僕人後悔；他必說，他們的神、他們所投靠的磐石在哪裡呢。「我，惟有我是神；在我以外並無別神。我使人死，我使人活；我損傷，我也醫治，並無人能從我手中救出來。」他起誓說，若磨刀、掌審判之權，就必報復敵人，「我要使我的箭飲血飲醉」，刀要吃肉。末了說：「你們外邦人當與主的百姓一同歡呼」，因他要伸他僕人流血的冤，報應他的敵人，潔淨他的地，救贖他的百姓。'},
        {nodes:'44-52節', text:'歌說完了，摩西要眾人把這些話放在心上，吩咐子孫謹守遵行，因為這「乃是你們的生命」。當日，耶和華吩咐摩西上尼波山觀看迦南地，說「你必死在你所登的山上」，像亞倫死在何珥山上一樣；因為他們在米利巴水「沒有尊我為聖，得罪了我」。那地，摩西可以遠遠地觀看，卻不得進去。'}
      ],
      focus:'今天聚焦在第7節：從前的事，去問誰。',
      hard:[
        '第5節「不是他的兒女」，同一節開頭點明說的是「這乖僻彎曲的世代」。讀的時候先認清這句在說誰，不拿它來量自己。',
        '第19-27節讀起來很重。「耶書崙」在這裡指以色列；第20-27節的「我」是耶和華，說的是前面15-18節離棄他的以色列。連著讀，比較跟得上。',
        '第51節說的是米利巴水那件事，本卷第1章37節的寫法不同。兩處都照原話讀，不用急著合成一個答案。'
      ]
    },
    verse:'「你當追想上古之日，思念歷代之年；問你的父親，他必指示你；問你的長者，他必告訴你。」',
    verseRef:'—— 申命記 32:7',
    scene:'歌說完了，人慢慢散開。一個孩子還記得那句「問你的長者」，挨著一個老人坐下。老人把柺杖擱在膝上，等他開口。你就坐在旁邊。',
    q:'歌裡叫人去問長者，說「他必告訴你」。有沒有一件從前的事，你想找一位長輩問，一直還沒問？家裡的、教會的、教過你的，都算。',
    choices:[
      {k:'A', text:'我會先猜，那件事他不提，是忘了還是不想講'},
      {k:'B', text:'我常問。有位長輩講起從前，我可以坐一下午'},
      {k:'C', text:'錯過了。等我想到要問，已經沒辦法問他了'},
      {k:'D', text:'問不出口，我們平常連話都很少講'}
    ],
    responses:{
      A:'忘了的事，提個頭也許會想起來；不想講的，要看他願意停在哪裡。你已經注意到有一段被跳過了。真要開口，你會從哪一句問起？',
      B:'同一件事聽了幾遍，有時會多出一個人名，有時少了一條路。他講過的那些小地方，現在也有一份放在你這裡了。',
      C:'還能問的時候，總覺得下次再說。後來想起來，有些事只有他知道。\n\n主，我想問他的那一句，現在只能說給你聽。',
      D:'平常話就少，忽然問起從前，兩個人都會不自在。光是第一句要怎麼叫他，就得想一想。\n\n主，我和他之間很安靜，我不知道從哪裡開口。'
    },
    reflectionTitle:'一直沒問',
    reflection:'如果那位長輩現在就坐在你對面，不管他還在不在，你最想問他哪一件事？為什麼是這一件？想不到人，就寫一件你希望以後有人來問你的事。',
    baseItem:{emoji:'🌦️', name:'降在嫩草上的細雨', desc:'「我的教訓要淋漓如雨；我的言語要滴落如露，如細雨降在嫩草上，如甘霖降在菜蔬中。」', slot:'bg'},
    bonusItem:{emoji:'🧣', name:'曠野裡的環繞看顧', desc:'「耶和華遇見他在曠野－荒涼野獸吼叫之地，就環繞他，看顧他，保護他，如同保護眼中的瞳人。」', slot:'body'}
  },
  // 要讓玩家注意到的一件事：祝福快到末尾，摩西說神的膀臂「在你以下」，是在底下的位置（33:27）。
  {
    chapter:'DEU33', sceneEmoji:'🌇', readTime:5,
    guide:{
      intro:'未死之先，摩西為以色列人祝福。他從耶和華自西奈而來說起，接著論到呂便、猶大、利未和別的支派，有的長，有的只有一句。末了他對以色列說，神「永久的膀臂在你以下」；同一節緊接著是：「他在你前面攆出仇敵，說：毀滅吧。」',
      outline:[
        {nodes:'1-5節', text:'神人摩西為以色列人祝福。耶和華從西奈而來，從西珥顯現，從巴蘭山發出光輝，為百姓傳出律法；「他疼愛百姓」。摩西將律法傳給他們；各支派一同聚會的時候，耶和華在耶書崙中為王。'},
        {nodes:'6-7節', text:'願呂便存活，不致死亡，人數不致稀少。求耶和華俯聽猶大的聲音，引導他歸於本族，幫助他攻擊敵人。'},
        {nodes:'8-11節', text:'論利未，說到土明和烏陵，也說到瑪撒和米利巴水。「他論自己的父母說：我未曾看見；他也不承認弟兄，也不認識自己的兒女。這是因利未人遵行你的話，謹守你的約。」他們要把律法教訓以色列，焚香，獻燔祭。摩西求耶和華降福給他，也求他對付攻擊利未的人：「願你刺透他們的腰，使他們不得再起來。」'},
        {nodes:'12-17節', text:'論便雅憫，說耶和華所親愛的必同耶和華安然居住。論約瑟，願他的地蒙福，得天上的寶物、甘露、泉水和美果，得上古之山的至寶；他的角是野牛的角，「用以牴觸萬邦，直到地極」。'},
        {nodes:'18-25節', text:'西布倫出外可以歡喜，以薩迦在帳棚裡可以快樂，他們要將列邦召到山上獻公義的祭。迦得住如母獅，「他撕裂膀臂，連頭頂也撕裂」，為自己選擇頭一段地，施行耶和華的公義。但為小獅子，從巴珊跳出來。拿弗他利滿得耶和華的福。願亞設享受多子的福樂，「你的日子如何，你的力量也必如何」。'},
        {nodes:'26-29節', text:'沒有能比神的，他為幫助以色列，乘在天空。神是以色列的居所，膀臂在以下；他又在前面攆出仇敵，說：毀滅吧。以色列安然居住，是蒙耶和華所拯救的百姓，「你的仇敵必投降你；你必踏在他們的高處」。 ✦'}
      ],
      focus:'今天聚焦在第27節前半：膀臂在什麼位置。',
      hard:[
        '支派名字一個接一個。看到「論」某某「說」，多半就是換人了；有長有短，不用比較誰得的多。',
        '第9節說到父母、弟兄和兒女，聽起來很硬。這一段論的是利未支派，同一節後半接著說他們遵行神的話、謹守神的約，兩半連著讀。',
        '第27節的「你」是以色列。前半說居所和膀臂，後半說攆出仇敵，是同一節裡的話。'
      ]
    },
    excerptOk:{verse:'James 2026-12-20 同意（J2）。申命記 33:27 節錄：取前半，到句號為止。整節後半是「他在你前面攆出仇敵，說：毀滅吧」，屬征服段，不作金句；導讀的 intro、大綱和難處都寫出後半，並標明是摩西給以色列的祝福'},
    verse:'「永生的神是你的居所；他永久的膀臂在你以下。」',
    verseRef:'—— 申命記 33:27（節錄）',
    scene:'你走了一天，行李還沒解開，就先在帳棚邊坐下來，背靠著柱子，兩條腿伸直。摩西的聲音遠遠傳過來，說到膀臂，說到「在你以下」。',
    q:'摩西說，神的膀臂「在你以下」。換到你的平常日子：很累、快撐不住的時候，你靠什麼撐著？',
    choices:[
      {k:'A', text:'靠忍。忍到只剩我一個人，才敢掉眼淚'},
      {k:'B', text:'睡一覺、出去走一走，我大概知道怎麼讓自己緩過來'},
      {k:'C', text:'要看是身體累還是心裡累，兩種撐法不一樣'},
      {k:'D', text:'沒有什麼可以靠，我現在就快撐不住了'}
    ],
    responses:{
      A:'在人前忍住，花的力氣有時比那件事本身還多。等門關上了，才輪到自己。上一次掉眼淚，你是為了哪一件事？',
      B:'知道自己怎樣會緩過來，多半是累過好幾次才摸出來的。走那一段路的時候，事情還在原地，是你先離開了它一下。',
      C:'身體累，躺下來會知道；心裡累，有時睡了一整天還在。兩種攪在一起的日子也有，要過一陣子才分得開。你今天的累，比較靠近哪一種？',
      D:'快撐不住的時候，光是說出這一句就很費力。能停的事先停一件。今天就找牧者，或一個你信得過的人，讓他知道你現在是這個樣子。'
    },
    reflectionTitle:'撐到現在',
    reflection:'主，我累的時候，常常先說沒事。這次我想照實說：現在最重的是哪一件，我從什麼時候開始撐，又是靠什麼撐到今天。哪幾處已經沒有力氣了，我也一處一處告訴你。要是我今天還好，我就提一個正在硬撐的人給你聽。',
    baseItem:{emoji:'📜', name:'摩西傳下的律法卷', desc:'「摩西將律法傳給我們，作為雅各會眾的產業。」', slot:'hand'},
    bonusItem:{emoji:'⛺', name:'出外的路與帳棚', desc:'「論西布倫說：西布倫哪，你出外可以歡喜。以薩迦啊，在你帳棚裡可以快樂。」', slot:'bg'}
  },
  // 要讓玩家注意到的一件事：摩西死後，經文記下他是「耶和華面對面所認識的」（34:10）。
  {
    chapter:'DEU34', sceneEmoji:'🌄', readTime:3,
    guide:{
      intro:'摩西登上尼波山，耶和華把應許之地指給他看，又說他不得過到那裡去。摩西死在摩押地，耶和華將他埋葬，以色列人為他哀哭了三十日。約書亞被智慧的靈充滿，以色列人便聽從他。末了，經文回頭說起摩西：「他是耶和華面對面所認識的。」申命記寫到這裡結束。',
      outline:[
        {nodes:'1-4節', text:'摩西從摩押平原登尼波山，上了毗斯迦山頂。耶和華把基列全地直到但，拿弗他利、以法蓮、瑪拿西和猶大的地直到西海，還有南地和耶利哥的平原，直到瑣珥，都指給他看。這就是耶和華向亞伯拉罕、以撒、雅各起誓應許之地。耶和華對他說：「現在我使你眼睛看見了，你卻不得過到那裡去。」'},
        {nodes:'5-8節', text:'「耶和華的僕人摩西死在摩押地，正如耶和華所說的。」耶和華將他埋葬在伯‧毗珥對面的谷中，「只是到今日沒有人知道他的墳墓」。他死的時候一百二十歲，眼目沒有昏花，精神沒有衰敗。以色列人在摩押平原為他哀哭了三十日，居喪哀哭的日子就滿了。'},
        {nodes:'9節', text:'摩西曾按手在約書亞頭上，約書亞就被智慧的靈充滿。以色列人便聽從他，照著耶和華吩咐摩西的行了。'},
        {nodes:'10-12節', text:'以後以色列中再沒有興起先知像摩西的，他是耶和華面對面所認識的。耶和華打發他在埃及地，向法老和他的臣僕並他的全地行各樣神蹟奇事；他又在以色列眾人眼前顯大能的手，行一切大而可畏的事。 ✦'}
      ],
      focus:'今天聚焦在第10節：摩西死後，經文說他是誰所認識的。',
      hard:[
        '第1-3節一連串地名，是耶和華在山頂指給摩西看的地方。不用一個個找，抓住「都指給他看」就跟得上。',
        '第4節「你卻不得過到那裡去」，第3章和第32章也說過同樣的事。照原話讀下去，不用替它補一個結局。',
        '第8節的三十日，記的是以色列人為摩西居喪的日子。如果你也正在想念一個人，這個數字不是給你的期限。'
      ]
    },
    verse:'「以後以色列中再沒有興起先知像摩西的。他是耶和華面對面所認識的。」',
    verseRef:'—— 申命記 34:10',
    scene:'毗斯迦山頂，對面就是耶利哥。風很大，衣角被吹得一直響。耶和華把那地一處一處指給摩西看。你站在後面幾步，只看得見他的背影。',
    q:'經文說，摩西是「耶和華面對面所認識的」。回到你身邊，家人、朋友、同事都算：說到真的認識你的人，你先想到什麼？',
    choices:[
      {k:'A', text:'有一個。我還沒開口，他看臉就知道了'},
      {k:'B', text:'最認識我的那個人，已經不在了'},
      {k:'C', text:'沒有。我給人看的，都是整理過的那一面'},
      {k:'D', text:'要知道多少，才算真的認識一個人？'}
    ],
    responses:{
      A:'看臉就知道，是一次一次看出來的。你哪天不對勁，他可能比你還早發現。\n\n主，有人這樣認識我，我想在你面前說出他的名字。',
      B:'少了他，有些話要從頭解釋，有些笑話講出來沒有人接。他認識的那個你，旁人不一定見過。想起他怎麼叫你的時候，不用急著收住。',
      C:'整理過的那一面也是你，後面還有一些沒拿出來。要拿給誰看，你可以慢慢決定。\n\n主，沒整理的那一面，我想先讓你看一點。',
      D:'第10節用的是「面對面」，而且從耶和華那一邊說起：他認識摩西。把方向反過來問，有誰會說，你是真的認識他的？'
    },
    reflectionTitle:'認識我的人',
    reflection:'有一個人認識你，也許是現在，也許是從前。他知道你的哪一件事，是別人不太知道的？他是怎麼知道的？想不到人，就寫一件你希望有人知道的事。',
    baseItem:{emoji:'🏔️', name:'登上毗斯迦山頂', desc:'「摩西從摩押平原登尼波山，上了那與耶利哥相對的毗斯迦山頂。」', slot:'bg'},
    bonusItem:{emoji:'👁️', name:'沒有昏花的眼目', desc:'「眼目沒有昏花，精神沒有衰敗。」', slot:'hat'}
  }
];

// ══ 內容一致性自檢（issue #2）════════════════════════════════════
// 五張表（SCHEDULE〔在 schedule.js〕/ BIBLE_LINKS / BOOK_INTRO / CHAPTERS / BOOKS）以前靠人腦
// 保持一致，對不上時是玩家先發現。這支自檢在 content.js 載入完立刻跑：
//   結構性錯誤（章節缺內容、章節不屬於任何書卷）→ console.error
//   內容待補（缺書卷導讀、totalChapters 過期）    → console.warn
// 只印在 console、不影響玩家畫面；結果掛在 window.CONTENT_VALIDATION，
// 新增章節存檔後開 dev preview 的 console 看一眼，就等於過了一次驗收。
function validateContent() {
  const errors = [];
  const warns = [];
  const chapterSet = new Set(CHAPTERS.map(c => String(c.chapter)));

  // 1) 同一章不能出現在兩本書。
  //    「entries 有但 CHAPTERS 無」不在此報：依 design-principles.md v1.2
  //    「一書卷分批上線時，entries 一律預填全書卷章數」通則（2026-07-27 拍板），
  //    預填章節在尚未排程前不是缺漏；「已排程卻無內容」的玩家可見破損
  //    由檢查 3) 單一負責（error），避免同一章被報兩次（排多日時更多次）。
  //    （PM 2026-08-17 裁定：採單一職責分工、檢查 3) 維持 error 不降級。）
  const entrySet = new Set();
  BOOKS.forEach(b => b.entries.forEach(e => {
    const k = String(e);
    if (entrySet.has(k)) errors.push(`BOOKS：章節 ${k} 重複出現（${b.key}）`);
    entrySet.add(k);
  }));

  // 2) CHAPTERS 的每一章都要屬於某本書（孤兒章節玩家永遠點不到書卷詳情）
  chapterSet.forEach(k => {
    if (!entrySet.has(k)) errors.push(`CHAPTERS：章節 ${k} 不屬於任何 BOOKS 書卷`);
  });

  // 3) SCHEDULE 排了的章節都要有內容
  //    SCHEDULE 在 schedule.js（2026-11-21 期 2 抽檔）；沒先載入就報結構錯誤，不讓自檢整支丟例外。
  const schedule = (typeof SCHEDULE !== 'undefined' && SCHEDULE) ? SCHEDULE : null;
  if (!schedule) errors.push('SCHEDULE：未載入（schedule.js 要在 content.js 之前載入）');
  else Object.keys(schedule).forEach(d => schedule[d].forEach(ch => {
    if (!chapterSet.has(String(ch))) errors.push(`SCHEDULE：${d} 排的 ${ch} 在 CHAPTERS 找不到內容`);
  }));

  // 4) 每一章都要有經文連結——判定「非空且去除空白後仍有內容」，
  //    不只看 key 存在（與 5) 同病：純空白/空字串不該被當成「有」，PM 2026-08-21）
  chapterSet.forEach(k => {
    if (!String(BIBLE_LINKS[k] || '').trim()) errors.push(`BIBLE_LINKS：章節 ${k} 缺經文連結`);
  });

  // 5) 每本書的導讀 5 欄都要有內容。
  //    判定是「欄位非空」不是「有沒有這筆」：2026-08-21 前只驗 key 存在，
  //    13 本「有筆但 5 欄全空」被當成「有」，報出 4 本的錯誤數字並流入決策
  //    （實際 18 本）。空殼＝沒有，一律報出來。空欄時詳情頁整區不顯示（見主程式導讀區）。
  const INTRO_FIELDS = ['author', 'time', 'place', 'theme', 'audience'];
  BOOKS.forEach(b => {
    const intro = BOOK_INTRO[b.key];
    const missing = INTRO_FIELDS.filter(f => !intro || !String(intro[f] || '').trim());
    if (missing.length === INTRO_FIELDS.length) {
      warns.push(`BOOK_INTRO：${b.name}（${b.key}）缺書卷導讀（${intro ? '5 欄全空' : '無此筆'}）`);
    } else if (missing.length) {
      warns.push(`BOOK_INTRO：${b.name}（${b.key}）導讀缺 ${missing.length} 欄：${missing.join('、')}`);
    }
  });

  // 6) totalChapters 與 entries 數量對不上（分母一律走 entries；
  //    totalChapters 只是過期標籤，但留著會誤導下一個維護的人）
  BOOKS.forEach(b => {
    if (b.totalChapters !== b.entries.length) {
      warns.push(`BOOKS：${b.name} totalChapters=${b.totalChapters} 但 entries 有 ${b.entries.length} 章`);
    }
  });

  // 7) 已退役（2026-09-01 D8）：BOOK_DETAIL_ENABLED flag 移除，全書卷詳情頁恆開，無需檢查。

  // 8) 單章物件形狀（2026-08-31 D5）：情境題四選項、responses A-D 齊、核心欄位非空、裝備 slot 合法。
  //    這是內容產線每週交付物的 shape 契約，先前只活在 CLAUDE.md 文件裡。
  //    2026-10-11 經文互動：有 interact 的章，q／choices／responses 可省略（有寫就照常驗）；互動題本身的形狀在檢查 11。
  const SLOTS = ['hat', 'body', 'hand', 'bg'];
  CHAPTERS.forEach(c => {
    const k = String(c.chapter);
    const hasInteract = c.interact !== undefined;
    ['verse', 'verseRef', 'scene', 'reflectionTitle', 'reflection'].forEach(f => {
      if (!String(c[f] || '').trim()) errors.push(`CHAPTERS：${k} 缺 ${f}`);
    });
    if (!hasInteract && !String(c.q || '').trim()) errors.push(`CHAPTERS：${k} 缺 q`);
    if ((!hasInteract || c.choices !== undefined)
        && (!Array.isArray(c.choices) || c.choices.length !== 4
        || c.choices.some(o => !o || !String(o.k || '').trim() || !String(o.text || '').trim()))) {
      errors.push(`CHAPTERS：${k} choices 不是 4 格完整選項`);
    }
    if (!hasInteract || c.responses !== undefined) ['A', 'B', 'C', 'D'].forEach(kk => {
      if (!String((c.responses || {})[kk] || '').trim()) errors.push(`CHAPTERS：${k} responses 缺 ${kk}`);
    });
    [['baseItem', c.baseItem], ['bonusItem', c.bonusItem]].forEach(([nm, it]) => {
      if (!it || typeof it !== 'object') { errors.push(`CHAPTERS：${k} 缺 ${nm}`); return; }
      const variants = it.default ? Object.values(it).filter(v => v && typeof v === 'object') : [it];
      variants.forEach(v => {
        if (!String(v.emoji || '').trim() || !String(v.name || '').trim()) errors.push(`CHAPTERS：${k} ${nm} 缺 emoji/name`);
        if (!SLOTS.includes(v.slot || it.slot)) errors.push(`CHAPTERS：${k} ${nm} slot 不合法`);
      });
    });
  });

  // 9) 人物冊（2026-09-05）：每個時期的 book 要是 BOOKS 的 key、unlock 要是該書卷 entries 內的章節 key，
  //    否則人物卡永遠「未解鎖」、玩家看不出為什麼。desc 內若出現「//」代表出處註解被寫進字串、會原樣顯示給玩家（warn）。
  const chars = (typeof CHARACTERS !== 'undefined' && CHARACTERS) ? CHARACTERS : {};
  const bookKeys = new Set(BOOKS.map(b => b.key));
  Object.keys(chars).forEach(cid => {
    const periods = (chars[cid] && chars[cid].periods) || {};
    Object.keys(periods).forEach(pid => {
      const p = periods[pid] || {};
      const tag = `CHARACTERS：${cid}.${pid}`;
      if (!bookKeys.has(p.book)) errors.push(`${tag} book「${p.book}」不是 BOOKS 的 key`);
      if (!entrySet.has(String(p.unlock))) errors.push(`${tag} unlock「${p.unlock}」不在任何書卷 entries 內`);
      if (String(p.desc || '').includes('//')) warns.push(`${tag} desc 含「//」出處註解，會顯示給玩家；請移到字串外`);
    });
  });

  // 10) 章節類型（2026-09-11 內容輪換）：type 只能是 'node'／'review'；
  //     節點章要有 node.title＋node.text（領獎畫面顯示）；回顧章 reviewOf 至少 2 章且每章都在 CHAPTERS；
  //     選項的 ref（指回某章）也要查得到，否則玩家看到的是空 emoji。
  const CHAPTER_TYPES = ['node', 'review'];
  CHAPTERS.forEach(c => {
    const k = String(c.chapter);
    if (c.type === undefined) return;
    if (!CHAPTER_TYPES.includes(c.type)) { errors.push(`CHAPTERS：${k} type「${c.type}」不合法（只能 node／review）`); return; }
    if (c.type === 'node') {
      if (!c.node || !String(c.node.title || '').trim() || !String(c.node.text || '').trim()) errors.push(`CHAPTERS：${k} 節點章缺 node.title／node.text`);
    }
    if (c.type === 'review') {
      const list = Array.isArray(c.reviewOf) ? c.reviewOf : [];
      if (list.length < 2) errors.push(`CHAPTERS：${k} 回顧章 reviewOf 至少要列 2 章`);
      list.forEach(r => { if (!chapterSet.has(String(r))) errors.push(`CHAPTERS：${k} reviewOf 的 ${r} 在 CHAPTERS 找不到`); });
    }
    (c.choices || []).forEach(o => {
      if (o && o.ref !== undefined && !chapterSet.has(String(o.ref))) errors.push(`CHAPTERS：${k} 選項 ${o.k} 的 ref「${o.ref}」在 CHAPTERS 找不到`);
    });
  });

  // 11) 經文互動（2026-10-11 試驗，規格 docs/spec-scripture-interaction-2026-10-11.md）：
  //     kind 只能 order／match；排序 4-6 幕且 id 不重複、配對 2-4 組且左右文字各不重複；
  //     每項 ref 必填且落在本章（章數＝chapter key 結尾的數字）；prompt／hint／doneText／skipText 必填；不與回顧章並存。
  CHAPTERS.forEach(c => {
    if (c.interact === undefined) return;
    const k = String(c.chapter);
    const it = c.interact || {};
    const tag = `CHAPTERS：${k} interact`;
    if (!['order', 'match'].includes(it.kind)) { errors.push(`${tag} kind「${it.kind}」不合法（只能 order／match）`); return; }
    if (c.type === 'review') errors.push(`${tag} 不能與回顧章（type review）並存`);
    ['prompt', 'hint', 'doneText', 'skipText'].forEach(f => { if (!String(it[f] || '').trim()) errors.push(`${tag} 缺 ${f}`); });
    const chNum = (k.match(/(\d+)$/) || [])[1];
    const refOk = r => !!chNum && new RegExp(`^${chNum}:\\d+(-\\d+)?$`).test(String(r || ''));
    const refMsg = (what, r) => `${tag} ${what} ref「${r}」要是本章節數（如 ${chNum}:3 或 ${chNum}:3-5）`;
    if (it.kind === 'order') {
      const items = Array.isArray(it.items) ? it.items : [];
      if (items.length < 4 || items.length > 6) errors.push(`${tag} 排序要 4-6 幕（現有 ${items.length}）`);
      const ids = items.map(x => String((x && x.id) || '').trim());
      if (ids.some(id => !id) || new Set(ids).size !== ids.length) errors.push(`${tag} 幕的 id 缺或重複`);
      items.forEach((x, i) => {
        if (!x || !String(x.text || '').trim()) errors.push(`${tag} 第 ${i + 1} 幕缺 text`);
        if (!x || !refOk(x.ref)) errors.push(refMsg(`第 ${i + 1} 幕`, x && x.ref));
      });
    } else {
      const pairs = Array.isArray(it.pairs) ? it.pairs : [];
      if (pairs.length < 2 || pairs.length > 4) errors.push(`${tag} 配對要 2-4 組（現有 ${pairs.length}）`);
      const ls = pairs.map(p => String((p && p.l) || '').trim()), rs = pairs.map(p => String((p && p.r) || '').trim());
      if (ls.some(t => !t) || new Set(ls).size !== ls.length) errors.push(`${tag} 左欄文字缺或重複`);
      if (rs.some(t => !t) || new Set(rs).size !== rs.length) errors.push(`${tag} 右欄文字缺或重複`);
      const sides = r => String(r || '').split('／');   // 左右出處不同時可寫「28:2／28:15」
      pairs.forEach((p, i) => { if (!p || sides(p.ref).length > 2 || !sides(p.ref).every(refOk)) errors.push(refMsg(`第 ${i + 1} 組`, p && p.ref)); });
    }
  });

  if (errors.length) {
    console.error(`🚨 內容自檢：${errors.length} 條結構錯誤（新章節上線前必修）`);
    errors.forEach(m => console.error('  ✗ ' + m));
  }
  if (warns.length) {
    console.warn(`📋 內容自檢：${warns.length} 條待補（不擋上線，找內容窗補）`);
    warns.forEach(m => console.warn('  · ' + m));
  }
  if (!errors.length && !warns.length) console.log('✅ 內容自檢通過：五張表一致');
  return { errors, warns };
}
// dev 環境（localhost／Firebase preview channel「--」網域）結構錯誤要「看得見」：
// console 容易被略過，開發者開預覽站時在畫面頂端掛一條紅色橫幅，錯誤修掉才消失。
// 正式站（GitHub Pages）與固定測試站只印 console，玩家永遠看不到橫幅。
// Node 端同一支驗證：npm run validate:content（scripts/validate-content.js，錯誤即 exit 1）。
function isDevHost(host) {
  host = String(host || '');
  return host === 'localhost' || host === '127.0.0.1' || host === '' || host.includes('--');
}
function showContentErrorBanner(result) {
  if (!result || !result.errors.length) return;
  if (typeof document === 'undefined' || !isDevHost(location.hostname)) return;
  try {
    const el = document.createElement('div');
    el.id = 'content-validation-banner';
    el.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#b91c1c;color:#fff;font:700 13px/1.5 sans-serif;padding:8px 12px;white-space:pre-wrap;';
    el.textContent = `🚨 內容自檢 ${result.errors.length} 條結構錯誤（只在 dev 顯示）\n`
      + result.errors.slice(0, 5).join('\n') + (result.errors.length > 5 ? '\n…其餘見 console' : '');
    if (document.body) document.body.prepend(el);
    else document.addEventListener('DOMContentLoaded', () => document.body.prepend(el));
  } catch (e) { /* 橫幅只是輔助，失敗不影響遊戲 */ }
}
if (typeof window !== 'undefined') {
  window.CONTENT_VALIDATION = validateContent();
  showContentErrorBanner(window.CONTENT_VALIDATION);
} else {
  validateContent(); // node 環境（scripts/validate-content.js 用 vm 載入）直接跑
}
