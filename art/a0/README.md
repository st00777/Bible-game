# A0 美術素材 2026-12-11

示意頁：https://claude.ai/artifact/VqCZDUAYjB1GWvF1hH6fJn （mockup.html）。待 James 判「陽春感少了一半」。

- 生圖：ChatGPT 對話「創作亞倫角色圖像」，依序 亞倫定裝 → 民 6 章圖 → 民數記卷首圖（同一對話，靠前圖鎖畫風與人物）。
- 取圖：不下載。把原圖（1536×1024）以 JS 放大成全視窗，再用 Chrome zoom＋save_to_disk 截 1000×666（羊圈守夜同法）。
- webp：卷首 800×533 45KB、卷頭帶 800×240（從 1000×666 裁 y=290 起 300 高）31KB、民 6 800×533 60KB，皆 q80。
- 畫風決定經過：James 12/11 拍板人物可畫臉、不必向量；美術評審＋小居一致選「成人敘事水粉」，比例採小居的自然成人比例。
- 已知偏差：成品比提示詞更細緻寫實（偏主日學插畫），交 James 判。

## 風格段（每張開頭，一字不改）

```
STYLE (same every image): Adult narrative gouache illustration for a Bible devotional adventure used by adults and seniors. 2D, flat matte opaque color shapes, restrained hand-painted brush texture, light paper grain, thin warm-brown contour lines, large clear light and shadow groups. Warm limited palette: wilderness ochre-brown, dusk blue, sand gold, cream. Natural adult body proportions; faces simplified but with readable expressions; warm, dignified, alive. Quiet sense of adventure. Avoid: big-head child proportions, huge eyes, toy-like look, 3D clay, 3D render, photorealism, thick oil painting, dramatic cinematic glow, dense ornament. Must stay clear when shrunk to 400px wide on a phone. No text, letters, numbers, fake writing, watermark, or halo anywhere.
```

## 亞倫定裝照（接在風格段後）

```
CHARACTER SHEET, one character only: AARON the high priest, second year after the Exodus, about 83 years old, ancient Israelite man. Broader face, olive-brown skin, dark brown eyes, rounded nose tip, short thick white beard, steady stance, calm and kind expression. Wearing a fine white linen tunic, an all-blue robe, over it a woven ephod and sash of gold thread, blue, purple, scarlet and white linen; a square breastpiece on the chest with twelve gemstones in four rows of three, one set stone on each shoulder strap. The hem of the blue robe has alternating small golden bells and pomegranate ornaments. A fine white linen turban, with a plain gold plate on the forehead tied with a blue cord; the plate is completely blank, no engraving and no writing. The clothes are woven fabric, not metal armor; the turban is not a crown. Layout: landscape 3:2. Left 60%: full-body front view. Upper right: full-body side view. Lower right: three-quarter face close-up. Same person, same clothes, same calm expression in all three views. Plain warm-grey background, soft neutral light, feet fully visible, arms relaxed, no props covering the clothes, no scenery, no labels.
```

## 12/11 晚：民 6 方圖＋直圖（小居 Codex image_gen）
- 半屏章首示意 https://claude.ai/artifact/EMgD6sGCuTtx1zHcgycaHP （mockup-c.html）：40% 用 num6-scene（3:2）、55% 用 num6-sq（1:1）、點圖放大用 num6-tall（2:3）。James 要求各比例重畫、不裁同一張。
- 生法：`codex exec -s workspace-write --skip-git-repo-check --ephemeral -i aaron-sheet.png,num6-scene.png - < prompt.txt`（隔離暫存資料夾、提示詞走 stdin），兩張並行約 1 分鐘，第一輪即可用。提示詞＝prompt-num6-sq.txt／prompt-num6-tall.txt。
- 原圖 PNG 不進 repo（照羊圈 10/27 做法），放 `~/glc-work/bible-game-art-src/a0/`；webp 800px q80：sq 89KB、tall 118KB。

## 12/11 晚 James 拍板
- 首屏採 **C：章首圖占 55%**（方圖 1:1），金句接在下面、「進入情境題」按鈕帶往下。
- 開場動畫留完整版（翻書＋飛入）；滿版只在首次進新書卷，平常點章首圖可放大滿版。
- 母圖比例：直式 2:3 當滿版圖；首屏 55% 用 1:1。**點開放大的圖必須跟點的那張看起來是同一張畫**（James：示意頁放大後出現另一個構圖，像舊版，之後要避免）→ 做法：先定 1:1 主圖，2:3 以 1:1 為參考圖「上下延伸、人物位置與姿勢不變」生成，或直接放大同一張。
- 不做「第一次打開選字級」；沿用現有小／中／大設定，入口放到閱讀頁看得到的位置。
