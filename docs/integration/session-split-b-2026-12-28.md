# B-CC 施工紀錄：寫默想、問 AI、完成拆開（2026-12-28）

> 規格＝[B 介面卡](cards-v9/B.md) 第 4.3 節；AI 逾時依據＝[分析](ai-latency-2026-12-28.md)。施工 CC，覆核叩叩。
> 不改玩家資料格式、資料庫規則、雲端函式。

## 逐項

| # | 做法 | 位置 |
|---|---|---|
| 1–3 | `setReflDraft`、`confirmChoice`、`setSessionMood`；`selectChoice` 改呼叫 `confirmChoice` | `app.js` |
| 4–6 | `saveReflection`、`askCompanion`、`completeChapter`；舊的 `submitReflection` 變成包在外面的薄殼 | 同上 |
| 7、13 | `_tellHome('sync')`、`_tellHome('save')`；B1 還沒交件前什麼都不做，畫面出錯不影響存檔 | 同上 |
| 8、9 | `setRewardPresenter`、`leaveReward`、`holdAchievements`、`releaseAchievements` | 同上 |
| 10 | 切到別章再回來：選擇、互動結果、心情、已讀放回，和默想草稿同一套範圍（只在記憶體、按人＋章） | 同上 |
| 11 | LINE 登入回來改掛在開機流程之後，不等圖片 | 同上 |
| 12 | 成就彩帶改叫真的存在的 `launchConfetti` | 同上 |
| B2 預留 | 擋板收掉後呼叫 `_syncDialogs()`（有才叫） | 同上 |

`completeChapter` 的 `reason`：`done`、`choice`（情境題還沒確認或跳過）、`busy`、`cancelled`、`save-failed`、`moved`。

## 舊畫面看得到的差別（只有這四處）

1. AI 超過 10 秒：改顯示備用文字，可以領裝備。以前會一直等。
2. 新成就會有彩帶。成就卡被領獎畫面蓋著時先不放，關掉領獎、看得到卡片才放。
3. 切到別章再回來：確認過的選擇、互動結果、已讀還在，不必重做。以前只有默想文字還在。
4. 等 AI 時，這一章已在別的分頁或手機完成：直接顯示已完成。以前會留下按了沒反應的領取鈕。

## 設計取捨

- **逾時與晚回**：真的中斷請求，另外用序號擋；瀏覽器沒中斷成功也不會寫進紀錄。
- **手機切到背景超過 10 秒**：回來時可能看到備用文字。以前這種情況多半是連線被系統切掉，也是備用文字。
- **換人**：新領獎畫面還開著時換帳號，排隊中的成就儀式直接丟掉（成就本身已存），不播給下一個人看。

## 驗證

| 項目 | 結果 |
|---|---|
| `npm test` | 392／0 失敗／0 略過（新增 `test/session-split.test.js` 19 項） |
| 故意改壞 17 種 | 全部有測試抓到 |
| 真瀏覽器新舊對照 `tools/phase8/check-session-split.js` | 見 PR 說明 |
| 既有存檔情境 S1–S45 | 見 PR 說明 |

既有測試只動假環境：`main-doc-sync` 加 `AbortController`、`_finalizing`、`_rewardGone`，`submitReflection` 的切段起點往前移（介面卡第 6 節已列）。斷言一條都沒改。

## 沒驗到的

真手機、真的 LINE 登入、真的帳號。沒有動雲端函式：逾時後伺服器仍會把那次 AI 跑完。

## 回退

還原這一次合併。玩家資料格式沒變，退回後新舊紀錄都讀得到。
