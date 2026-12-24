# 介面卡：新閱讀頁體驗改善（CC → 叩叩，2026-12-24）

> 依據：James 2026-12-24 同意新閱讀頁這條線提前（ADR 0007 第二十輪）。施工規則以 [`team-and-handoff.md`](../agents/team-and-handoff.md) 為準；規格＝`reader-num-spec.md`；契約＝[`codex-integration-contract.md`](codex-integration-contract.md)。
> 問題來源：Claude Duet 盲測（[`phase8-duet-blind-test-2026-12-24.md`](phase8-duet-blind-test-2026-12-24.md)）與 CC 核對（PR #279，[`phase8-preflight-review-2026-12-24.md`](phase8-preflight-review-2026-12-24.md) 第 7 節）。
> **施工由 James 在 Codex 開啟。** 這張卡不是部署授權，也不提前啟動 A–D。

## 1. 起點

| 項目 | 內容 |
|---|---|
| 底 | `integration/reader` 最新版（至少要含 `1824f51`＝準備③，PR #283）。PR 說明寫下實際的起點版本 |
| 分支 | `codex/reader-ui-2026-12-24` → 目標 `integration/reader`。**不是 `dev`、不是 `main`** |
| 工作樹 | `~/bible-work/kk-reader-ui`（只有叩叩用） |
| 範圍 | 民數記 9、20、26 三章的閱讀頁介面。不新增章節、不改凍結內容、不啟用 3.0、不加新圖 |
| 登記 | 開工先開草稿 PR，寫會動到的檔案與函式 |

## 2. 可以改什麼

行號以底版為準；動工時若行號不同，以函式名為準。

| 檔案 | 可以動的函式或區段 | 用來做 |
|---|---|---|
| `ui/reader/reader.js` | `mount()` 裡的 `toggle()`、觀察點的組裝（`scene.spots.forEach` 那段）、`list` 與 `figure` 的排列 | U1、U4 |
| `ui/reader/reader.js` | `mountCloud()` 裡的 `paint()`、`select()`、`mode()`（只限標籤時機與切換鈕） | U2、U3 |
| `ui/reader/reader.css` | `.jr-figure`、`.jr-banner`、`.jr-marker`、`.jr-spots`、`.jr-entry`、`.jr-observation`；`.jr-help`、`.jr-ask-help` 只能改外觀 | U1、U4 |
| `ui/reader/cloud.css` | `.jr-callout`、`.jr-swap`、`.jr-moving` 的轉場 | U2、U3 |
| `ui/reader/dev/**` | 全部 | 本機測試頁 |
| `docs/integration/reader-ui-check-*.json` | 新增 | 機器驗收結果（交接規則第 6 節） |
| `test/reader-contract.test.js`、新的 `test/reader-ui.test.js` | **只能加，不能刪或放寬** | 守門 |

**這張卡沒有黃區。** `app.js`、`core.js`、`bible-game-v2.html`、`package.json` 一行都不用動。覺得非動不可，在 PR 說明寫「建議修改」，由 CC 做。

## 3. 不可以改（碰到就退件）

- 紅區全部（`team-and-handoff.md` 第 3 節），包括 `content.js`、`schedule.js`、`firestore.rules`、`functions/**`、`deploy.sh`、`public/**`。
- `app.js` 的 READER ADAPTER 區塊與所有 `reader*` 掛點。轉接器只剩 25 位元組可用（6,119／6,144），上限不放寬。
- `ui/reader/verses.js`、`scripts/build-reader-verses.js`（經文小檔由 CC 產生）。
- `ui/reader/scenes.js`：這一輪凍結。覺得文字要改，寫成建議清單，交主編。
- `isolated/**`、隔離建置腳本、`test/isolated-preview.test.js`、`test/reader-adapter.test.js`。
- 介面不變：`JourneyReader.mount(host, ctx, actions)` → `{ unmount, update }`、`version: '1'`、`ctx` 欄位、七個 `actions`、五個 `reader_*` 事件的名稱、參數與觸發時機。`update()` 只准換「+15」與「已完成」兩行字，不准重畫、搶焦點、動位置（規格 5.1）。
- 模組不准連網、存手機、碰 Firebase、讀正式全域變數、寫 `innerHTML`。
- 畫面上的經文只能來自 `ctx.verse` 與 `ctx.verses`，不手打。

## 4. 要做的事與驗收

共同驗收尺寸：390×844、360×740、320×568、橫向 844×390；標準字與最大字。

### U1（必做）點圖上的點，圖要還看得到｜Duet 3

- **現況（CC 12/24 量測）**：民 20、民 26 每一個點，三種直式尺寸、兩種字級，點完後**圖都是 0% 留在畫面上**，說明 100%。原因是 `toggle()` 把下方清單捲到畫面中央。
- **玩家要看到**：點了圖上的點，說明就在圖旁邊或圖的正下方，兩個同時看得到。
- **驗收**：點任一點後 0.5 秒內，返回列以下看得到圖的 **50% 以上**、被點的那個點、說明的第一行。390 與 360 寬兩種字級都要過；320×568 與橫向至少看得到被點的點和說明第一行。說明不被求助鈕蓋住，或捲一下就能避開。
- 從下方清單點開時，畫面不要跳走。
- 鍵盤與讀屏：點了之後焦點或朗讀要到說明；`aria-expanded`、`aria-controls` 照舊正確；「已看」不只靠顏色。
- 民 26 第一屏規則不變（規格 6.5）：用途先行卡在插畫之前，兩種寬度、三種字級完整落在第一屏。

### U2（必做）民 9 切換時，標籤和畫面要同時換｜Duet 8

- **現況（CC 量測，390 寬、動畫開）**：標籤在 0 毫秒就換成「火柱」，火光到約 400 毫秒才過半。中間有約 0.4 秒，標籤「火柱」掛在白天的雲柱上。
- **驗收**：每 50 毫秒取樣，標籤看得清楚（不透明度 ≥0.5）時，畫面上必須已經是同一景。三景互切、連續快點、切到一半再切，都要成立。
  - 「雲柱」：火光不透明度 ≤0.5，雲柱的位移離原位不超過全程的一半。
  - 「火柱」：火光不透明度 ≥0.5。
  - 「雲彩收上去」：雲柱上升的位移 ≥ 全程的一半（和雲柱共用同一張白雲圖，不能看透明度）。
  - 新標籤最晚在 0.9 秒內完全出現，不可以一直沒有標籤。
- 減少動態時立即切換，不加動畫。只動 `transform` 與 `opacity`；離開時動畫要全部取消。

### U3（必做，文字要審）「靜態並讀／逐景切換」看不懂｜Duet 7

- **驗收**：沒看過的人只看按鈕，就知道按下去會怎樣。叩叩提兩個以內的候選寫法，PR 說明標「待主編」；**主編同意前先不換字**。
- CC 的建議起點：「三景一起看」／「一次看一景」。

### U4（必做）窄螢幕的圖與點要對得上

- **現況**：民 20 圖框原本會把 390 以下的手機撐寬。CC 已在準備③加 `max-width: 100%` 止住；代價是窄螢幕左右會多裁掉一些。
- **驗收**：320、360、375、390 寬，兩個點仍落在觀察點所說的東西上（水流、遠山）；圖框不超出閱讀頁左右邊界；打開閱讀頁前後，頁面寬度不變（320 寬、標準字時，正式版本來就多 6 像素，不算在這裡，也不用修）。附四張截圖。

### U5（只提建議，不動手）

- 新舊版文字大量重複（Duet 2b），民 26 第 57–65 節說明出現三次：寫出想怎麼收合或合併，交 CC 與主編。難處說明不可藏掉（K20），「今天看這裡」只出現一次。
- 圖中提燈的旅人沒有說明是誰（Duet 9）：提一句替代文字或圖說建議，不改圖。
- 「沒有整章經文」（Duet 2a）是規格，不處理；經文授權也還沒明確。

## 5. CC 已經修好、不要重做

日曆換日期後開出上一章、舊頁面配新程式讓開章中斷、在別處讀完後 +15 沒更新（現在只換字、不重畫）、求助表單開著按 Esc 會收掉底下的頁、求助常駐在畫面底部、補讀後入口被捲走、返回列蓋住「今日情境」、改字級後展開的說明被收起。證據在 `integration/reader` 的 `docs/integration/reader-prep3-acceptance-2026-12-24.md`。

叩叩改完後，求助仍要過契約 6.3：四種尺寸、最大字、頁首頁中頁尾，都看得到、點得到、≥44×44，頁尾不蓋「往下」。

## 6. 會被哪些測試擋下

| 測試 | 寫死了什麼 | 可以怎麼換 |
|---|---|---|
| `reader-adapter.test.js`「背景清理」（CC 的檔，叩叩不改） | `reader.js` 只能有 2 個 `setTimeout`、2 個 `.animate(`、1 個 `document.addEventListener`；每個監聽都帶 `options`；不准用 `requestAnimationFrame` 與各種 Observer | **不換。** 用 CSS 轉場、`transition-delay` 或既有的 `motions` 做得到。真的做不到，先停下來在 PR 問 |
| `reader-contract.test.js`「民 26 用途先於…」 | 民 26 區塊的先後 | 不換 |
| `reader-contract.test.js` 檔案大小 | 模組壓縮後 ≤40,000 位元組（目前約 15.5 KB）、圖每張 ≤250,000 | 不換 |
| `reader-adapter.test.js`「求助」 | 只有一顆求助、字樣、貼底的寫法、圖框 `max-width: 100%` | 外觀可改；要換結構先問 |

新增的守門至少要有：U1「點圖上的點不再把清單捲到中央」、U2「標籤與畫面同一時機」。各附一次「故意改壞，測試有抓到」。

## 7. 效能與失敗備援

- 效能照契約 4.10，一條都不放寬：按入口前 0 請求；按入口後 1 秒內看到金句；4 倍降速沒有超過 50 毫秒的長任務。
- 失敗備援要維持：五個模組檔任一載不到 → 入口寫「暫時打不開」，原本的經文卡照常，再按可重試；圖載不到或超過 4 秒 → 退回文字，不擋閱讀；來源指紋不合 → 文字版。
- **回退**：模組不寫資料，還原這個 PR 的合併即可。

## 8. 交件

- `team-and-handoff.md` 第 6 節與契約 4.11 兩份都要。沒有「失敗備援」「回退」「可重現的證據」任一項就退回。
- 本機可以跑：`npm test`、`ui/reader/dev/harness.html`、`bash scripts/build-isolated-preview.sh both`（只建檔，不部署）。**不執行 `deploy.sh` 與任何 `firebase` 指令。**
- 提交時標明身分：`git -c user.name="Codex (Kouko)" commit …`

## 9. CC 接手後做什麼

審差異、在自己的工作樹重跑全部證據、派沒參與的審查員、U3 送主編、畫面送美術審 → 合併 → 更新隔離預覽並跑 I1–I5 → 請 Claude Duet 用新對話盲測（不給這張卡）→ James 真機。

**仍然擋著的事**：經文授權沒有明確前，不對外招募試讀（PR #226）；正式站另外問 James。
