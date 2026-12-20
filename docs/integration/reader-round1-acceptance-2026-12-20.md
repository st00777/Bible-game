# 民數記新閱讀頁第一輪 · 整合階段驗收（2026-12-20）

範圍：只整合叩叩 PR #246（b749de7）。不接正式玩家資料、不合 dev／main、不部署正式站。
分支：`integration/reader`＝`integration/reader-work`＝92592c5（dev b0b2695、main 4698ed8 未動）。

## 已完成／已驗證
| 項目 | 結果 | 證據 |
|---|---|---|
| verses.js（CUNP1 快取、識別區塊必驗） | ✅ | src=6b68f616，只含 NUM26 26:53–56；帶快取 `npm test` 176/0/0 |
| 主編審 scenes.js | ✅ | 1 必改（民 26「仍在名冊上只有迦勒和約書亞」經文沒說）＋5 措辭，已改；未刪任何觀察點 |
| 正式轉接器 | ✅（⚠ 大小） | 功能照 §4、§5.1；5,449 bytes 超過規格 ≤3 KB（見偏差） |
| 紅線審查（code-reviewer） | ✅ | 無阻擋；補 metric-changelog reader_* 一列（已補） |
| NUM26 首屏 6 組（真實經文） | ✅ | 390×844／360×740 × sm/md/lg，5a 全在首屏；390 sm/md 第 54 節行在首屏 |
| 相容性 | ✅ | 情境題、默想＋AI 介面（預覽固定回覆）、勳章只 +15 一次、裝備 overlay 真按鈕關後立即標完成、日記（假登入）、合併日 NUM20＋21 兩種順序 streak 只 +1 |
| 讀整章外連 | ✅ | bible.com NUM.26.CUV 新分頁；返回同章、已讀 🏅、XP +15 不重複 |
| 資料一致性 | ✅ | 假登入：非事件寫入兩邊各 10 筆、路徑／欄位型別／merge 全同，差異只有 reader_open、reader_proceed；訪客：雲端 0 寫入、bible_state 結構與 XP 增量相同；兩份皆非空 |
| 失敗退路 | ✅ | reader.js 擋掉→失敗訊息＋再試一次；插畫擋掉→文字版 |
| I1 禁字／I2 CSP | ✅ | `ISO_CHECK_DIR` 實產物 10/10 |
| I3 本機 0 外部請求 | ✅ | 兩輪 17 步，外部 0、CSP 違規 0、例外 0 |
| 部署設定只有靜態託管 | ✅ | firebase.iso.json 只有 public＋headers，無 rewrites／functions；部署加 `--no-authorized-domains` 不動正式 Auth |
| I4 部署後 | ✅ | 預覽網址回應帶逐字 CSP；訪客走完 NUM26 新頁到領裝備：外部 0、CSP 0、雲端寫入 0；正式測試站 bible-game-bcb84.web.app 未變 |
| I5 曠野呼聲 | ✅ | 表單開得起，標「預覽版不會真的送出」 |

試讀網址（公開版、無登入，2027-01-19 到期）：https://bible-game-bcb84--reader-iso-nshurik7.web.app/bible-game-v2.html

## 偏差（需 James 知道）
- 轉接器 5.4 KB > 規格 3 KB：上限是 CC 自訂的工程目標；超出來自指紋驗證與 ctx 凍結（安全防線）。建議規格上限改 6 KB。

## 未驗
- scenes.js 指紋不符退路（CSP 擋 data: 腳本、無不改檔的替換法）；換章／登出殘留計時器（§11.4）。
- 真機（iPhone Safari、LINE 內建瀏覽器、Android）。

## 待決定（不在本輪動）
- 主編建議刪 NUM26「河對岸」觀察點（與關係區重複）。
- 主編指出 NUM9 插畫帳幕上方沒有雲柱（美術審）。
- 360 寬時名單每列「第 N 節」折行（名單變兩倍高，不影響首屏）。
- 首頁入口鈕跟著「上次進入的章」而非日曆所選日期（經文卡舊行為，入口鈕易誤會）。

## 真人試讀觀察項
- NUM26 完整名單是否增加閱讀負擔（只觀察，不改已定順序）。
