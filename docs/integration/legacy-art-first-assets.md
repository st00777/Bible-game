# 美術先行 B 案的風景來源

2026-12-25 · AF05。只評估首頁的旅途裝飾，不對應章節。文字、頭像、衣櫃與裝備均沿用遊戲原有內容。

## 交付檔案

尚未放入風景檔。以下候選紀錄不代表正式站已獲准使用。James 的逐檔確認欄留空。上線前須補齊來源、使用依據和確認，否則不能以這張圖交件。

| 檔名 | 位元組 | SHA-256 | 來源 | James 確認 |
|---|---:|---|---|---|

## H1　營地黃昏候選

- 生成者為叩叩（Codex），2026-12-22 第六階段旅人工作。Codex 內建圖像生成記錄類型為 imageGeneration，記錄未列模型識別或版本。可查到的提示詞為下方修訂稿。文字明確提到既有六格參考圖，該次紀錄未列附件路徑。參考原圖的來源與第三方成分仍須核實。
- 生成結果為 1254 × 1254 PNG，3,577,423 B，SHA-256 為 `81c3583580db94218720f4e82178e3102c522156e5f851703098ff29408207e1`。原圖留在本機，不隨 PR 公開。
- [實驗站產線](https://github.com/st00777/bible-game-lab/blob/f788c69/v/2026-12-22-traveler/production/export.cjs) 的 more 組左上格，從 (3,3) 取 621 × 412，以 sharp 轉 WebP，品質 83、effort 5、alphaQuality 86、不放大。核對 [匯出清單](https://github.com/st00777/bible-game-lab/blob/f788c69/v/2026-12-22-traveler/checks/export-more.json) 並從原始 PNG 記憶體重跑，與 [hero.webp](https://github.com/st00777/bible-game-lab/blob/f788c69/v/2026-12-22-traveler/atelier/hero.webp) 逐位元組相同。實驗檔 72,488 B，SHA-256 為 `a002a224bc0dfb40c0598fba5e40306d9f83bcacf1c8e4436469637f36f946d2`，超過 60,000 B 目標。
- [實驗站聲明第 33 行](https://github.com/st00777/bible-game-lab/blob/f788c69/THIRD_PARTY.md#L33) 只載明研究試玩評估。這項資訊無法確認正式站的公開使用範圍。無額外字型、紙張紋理或外部圖庫。

### 生成紀錄的修訂提示詞

> Game background restoration. The image is a square contact sheet with exactly two columns and three rows of edge-to-edge panoramic paintings. Keep ALL SIX equal sized panels in these exact positions, aspect and composition, no lettering or gutters. Carefully remove JUST the close foreground traveler with braided hair and red scarf including their staff, backpack, lantern from the first FIVE panels; retain all other people and objects. Restore the missing landscape behind the traveler: upper left a stone ledge retaining the open book. Upper right camp path. Center left path towards offerings. Center right among the crowd leave some space in lower right for the traveler's replacement. Lower left the path in the vineyard, preserve BOTH men carrying large purple grapes together. Lower right keep jar and night landscape unchanged. No new traveler. Maintain the oil painted brushstrokes and gorgeous light, details of every other object.
