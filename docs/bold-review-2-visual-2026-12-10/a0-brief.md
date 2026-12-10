# A0 視覺最小版本 brief（民數記）2026-12-11

> **12/11 更正（James 拍板）**：「不畫正臉／人物只遠景背影」作廢，人物可畫臉；不必向量化；示意章改民 6；實際用的風格段與提示詞以 `art/a0/README.md` 為準，本檔第 2 節提示詞已不採用。

> 角色：art-director。純意圖＋規格引用，不含 CSS／程式。James 只做「打勾／打叉」，所以每項直接定案，不給選項。
> 判定：James 看完能說出「陽春感少了一半」。沒說出來＝A0 不過，不做完整 A。
> 分類：①②＝純視覺；③＝純視覺（只改預設展開狀態，內容不刪）；示意頁＝純視覺、不接資料庫、獨立網址。
> 備註：content.js 目前只建到 NUM19（12/31），**NUM20 尚未有章物件、tone-guide 第十二節也還沒有民 20 列**。示意頁用的導讀／金句／情境題是「示意用文字」，須另走內容產線才能上線；示意頁頁尾標「示意文字，非定稿」。`BOOK_INTRO.NUM.cover` 掛鉤已存在（app.js:886，圖片路徑或 emoji，沒值整塊不輸出），目前無值。

---

## 1. 卷主色：民數記（曠野赭土＋營帳暮藍＋沙金）

| 角色 | 名稱 | hex | 用在哪 |
|---|---|---|---|
| 主色 | 曠野赭土 | `#9A5A2B` | 卷頭帶底色／標題字、書卷 chip、章圖的主調 |
| 輔色 1 | 營帳暮藍 | `#4F6D7A` | 卷頭帶漸層另一端、夜空與陰影、次要標籤 |
| 輔色 2 | 沙金 | `#E3B766` | 只當裝飾（細線、星點、光暈），**不放文字** |

**為什麼**：民數記＝一整卷在曠野安營、拔營、再安營。赭土是乾地與磐石（民 20 的主角），暮藍是營火夜與雲柱的夜，沙金是營火光與曠野沙。三色合起來仍在專案「暖光、療癒、冒險」的暖色家族，不會跳出現有天空藍底＋暖米黃卡。業界對照：Duolingo 每個單元一個主色、Monument Valley 每章一組色盤——玩家靠顏色就知道「我現在在哪一卷」。

**對比檢查（對 `--card #FFFDF8` 米黃卡底，WCAG 相對亮度粗估）**：
- `#9A5A2B` 約 5.3:1，過 AA（正文 4.5）→ 可當卷名文字、chip 字。
- `#4F6D7A` 約 5.4:1，過 AA → 可當次標。
- `#E3B766` 約 1.8:1，**不過** → 只准當裝飾，字一律不用。
- 卷主色**不取代** design-system 3.3 語意：綠＝完成、紫＝品牌／靈修、橘＝提醒、沙黃＝經文；「開始靈修」「領取」等按鈕仍用既有語意色，卷主色只出現在卷頭帶、書卷 chip、章圖邊框這三處，避免和紫色品牌打架。
- 正文字色維持 `--text #3D2B1F`，不因卷變色。

## 2. 生圖提示詞（ChatGPT 生圖；兩張同一對話連續生）

**共同風格錨**（兩張都貼，中文說明：暖光水粉繪本，柔和、療癒、有冒險感，沿用專案定位；2026-09-16 舊錨圖已刪，提示詞文字可參考 `.claude/skills/bible-art-assets/references/lessons-p0-p4.md`，**生第一張後，把驗收過的那張當第二張的風格錨圖一起上傳**，避免漂移）：

> Warm gouache storybook illustration, soft painterly brushwork, gentle paper grain, golden-hour light, warm earthy palette of ochre #9A5A2B, dusk blue #4F6D7A and sand gold #E3B766, calm and healing mood with a quiet sense of adventure. No text, no letters, no numbers, no watermark, no border. No close-up faces; any people are small, far away, or seen from behind.

### 2a. 民數記卷首圖
- **比例**：**3:2 橫幅**（生 1536×1024，再裁）。理由：同一張要用在書卷詳情頁頂（整寬）與首屏卷頭帶（裁成約 400×120 的寬帶）；3:2 橫圖往下裁成寬帶時，只要把地平線與營帳放在畫面中段偏下、天空留白在上，兩種用途都能裁；直式圖裁寬帶會砍掉主體。
- **畫什麼**：黃昏曠野中的安營——遠方一圈小小的帳棚環繞中央會幕（營次，民 2 的意象），一道細細的雲柱在夜將至的天空，近景是乾地與幾塊石頭，遠處沙丘與山影。**畫地方與氛圍，人只有遠處極小的剪影或沒有。**

> Prompt: [風格錨] Wide landscape 3:2. A vast desert wilderness at dusk: in the middle distance a large circle of small simple tents arranged around one central larger tent, tiny campfire glows between them, a thin pillar of cloud rising and fading into the evening sky. Foreground: cracked ochre earth and a few smooth rocks. Distant sand dunes and soft blue mountains. Sky has generous empty space in the upper third. Horizon sits in the lower-middle so the image can be cropped into a wide banner. Tiny far-away figures at most, no faces.

**驗收清單（生完逐條打勾）**
1. 無任何文字、數字、浮水印。
2. 色調落在赭土／暮藍／沙金三色內，沒有突兀的高飽和綠或紫。
3. 帳棚為「圍成一圈、中央一座較大」，不是散亂一片（對應民 2 營次，不寫死十二支派數）。
4. 沒有正臉特寫、沒有大尺寸人物；沒有宗教符號誤用（不畫十字架、光環）。
5. 把圖裁成 400×120 寬帶（取中段偏下）仍有主體、不是只剩天空。
6. 天空上三分之一有留白，可疊卷名而不糊。
7. 與風格錨圖筆觸一致（水粉紙紋、描邊風格不變）。

### 2b. 民 20 章圖（選定瞬間：**米利暗死、無水之後，摩西在磐石前**）
- **選這一刻的理由**：民 20 同時有米利暗死、無水、擊磐、以東不借道、亞倫死，頭尾太多；畫「地點與物件」最穩的是 **20:7-11 的磐石**——一塊大磐石、石縫中湧出的水、乾裂的地、聚集的會眾遠景。全卷最有記憶點，也是玩家讀完後最容易「記得那張圖」。米利暗死、亞倫死、以東不留給文字與後續章圖，不硬塞同一張。
- **經文要對的細節**（20:8-11）：摩西拿著杖；**會眾聚集在磐石前**（20:8,10）；**擊打兩次**（20:11「用杖擊打磐石兩下」）；水**大量湧出**，會眾和牲畜都喝（20:11）。地點：加低斯曠野（20:1），景物乾旱無水無草。

> Prompt: [風格錨 ＋ 已驗收的卷首圖作風格錨圖] Wide landscape 3:2. A dry, cracked wilderness near Kadesh with no plants. In the center, one huge weathered rock face with two fresh strike marks on its surface, and a strong stream of clear water gushing out of the rock and pooling on the dry ground. A lone figure seen from behind and far away holds a wooden staff raised toward the rock, small in the frame. A large crowd of people and animals stands gathered far behind him in the distance, shown as soft small shapes, no faces. Warm low golden light, long shadows. Water is the brightest, most colorful element in the picture; everything else is dry ochre. No text.

**驗收清單**
1. 無文字、數字、浮水印。
2. 磐石是畫面主體，**水從石頭中湧出**（不是從地上或杖上）；水量明顯，是全圖最亮的色塊。
3. 人物只一位且為遠景背影、持杖；沒有正臉，沒有第二個大人物。
4. 會眾「在場」：遠方有一群人與牲畜，不是空無一人。
5. 磐石上看得出**兩道**擊打痕（20:11 兩下）；不是一道，也不是三道。
6. 地面乾裂、無草無樹，符合「沒有水」（20:5）；不要綠洲或棕櫚。
7. 與卷首圖同畫風同色盤；縮成 400px 寬仍認得出「石頭＋水」。
8. 檔案另存 webp ≤ 60KB（章圖）／卷首圖 ≤ 90KB，供 LINE 內建瀏覽器；標示「AI 繪製」。

## 3. 新首屏版面（手機 400px 寬、單欄；iOS safe-area 保留；深夜時段更輕）

**目標**：首屏可見文字 30–60 字，James 一眼只看到「卷頭帶、今天這章、金句、情境題」。現況首屏（shots 04–06）約 900–1,000 字，導讀全文與兩個摺疊清單把金句和情境題擠到第二、三屏。

**由上到下**
1. 頂部列（章 chip、登入、⋯、🔥）——不動。
2. 分頁（今日靈修／書卷與成就）——不動。
3. **卷頭帶（新）**：高約 110–120px，整寬圓角 `--radius-card` 同級，放民數記卷首圖裁帶＋卷名「民數記」＋章名「第 N 章」。有圖才顯示（沿用 `cover` 掛鉤規則），沒圖退回現狀。卷主色只在這裡出現，約 6–10 字。
4. **今日卡（縮）**：現有今天卡併進卷頭帶下緣，只留「開始靈修」按鈕一個動作，不再另佔一整塊（約 70px）。
5. **金句（主角）**：照現況沙黃經文卡，但只露金句與出處，約 30–50 字，高約 140px。
6. **情境題**：緊接金句，題幹＋四選項（沿用現有點兩下確認機制，不動）。**情境題這一屏不放裝飾圖**。
7. 以下**收合入口**（內容全留，只改預設狀態），統一成一行「＋」列，高約 44px（觸控目標），文字走字級三段制的最小段：
   - 「先看本章導讀」（原導讀全文＋「今天看這章」）
   - 「本章段落大綱」
   - 「讀的時候可能卡住的地方」
   - 「這章讀起來吃力？先認識《民數記》」（原紫色大按鈕降為這一列內連結）
8. **往下移／縮小，功能不刪**：Lv 卡改為單行（頭像＋Lv＋進度條，約 56px）、移到情境題之後或頁尾；衣櫃解鎖卡縮成一行 chip（「衣櫃：再 3 天解鎖」）；補讀日曆縮成一行「補讀或看其他日期」，預設收合。順序改變不改任何流程。
9. **章圖位置**：章圖（民 20 那張）只在兩處出現——**章名場景卡（章開始時）**與**完成後的領獎畫面**；金句卡與情境題頁都不放。A0 示意頁只示範「場景卡」一處。
10. **「展開全部」**：頁中固定一個文字入口，一鍵恢復現況全展開，保留老玩家舊習慣；展開狀態不記憶也不強制。
11. 深夜時段：卷頭帶圖降亮度、不播任何進場動畫（design-principles 紅線 5）。

## 4. 示意頁並排呈現（建議：**上下切換，預設新版，頂部一個「舊／新」兩段開關**）

- 理由：手機 400px 左右並排兩欄每欄只剩約 180px，字會縮到不能讀，James 反而看不出差別；上下切換時兩邊同寬、同一位置，切換瞬間「眼睛看見變化」才是 A0 要的判定。業界對照：設計評審常用 before/after 滑桿或 A/B 切換，而不是左右縮小並排。
- 示意頁內容：同一章民 20，開關兩段各顯示「首屏」與「場景卡」兩張靜態畫面（不接資料庫、不需登入）。電腦上才加並排輔助檢視，手機以切換為準。
- 頁頂一行「示意頁・示意文字」，不放評分選項；James 只回「過／不過」。

## 5. 風險與對策

1. **畫風漂移**（9/16 教訓：跨批不一致）→ 兩張同一對話；卷首圖驗收後當錨圖附在民 20 提示詞；之後每章圖都附同一張錨圖。
2. **經文細節錯誤**（擊磐一次或兩次、會眾不在場、有綠洲）→ 圖驗收清單第 2–6 條對照 20:1-13 逐條打勾；人物／宗教物件標「AI 繪製」，不畫正臉。
3. **LINE 內建瀏覽器載入大圖慢、斷點**（LINE 完成率 49% vs Google 69% 尚未查清）→ webp 壓到上述 KB 上限、章圖延遲載入、首屏只載卷頭帶一張；LINE 排查排在卡片化之前，A0 只動預設收合，不增加點擊步驟的必經流程。
4. **示意文字未過內容審**（NUM20 尚無 tone-guide 列、無章物件）→ 示意頁標明非定稿；上線版須先走 tone-guide 第十二節與 content-editor 審查，圖也須與文字同流程審稿。

## 驗收（James 一人、≤10 分鐘）
手機開示意頁：①切到舊再切到新，能否說出「陽春感少了一半」；②卷頭帶顏色有沒有「這是民數記」的感覺；③民 20 圖打勾／打叉。三項只回過或不過。

---
三原則檢核：出席驅動 ✅（圖只綁章與卷，與默想無關）｜雙層節奏 ❌→A0 只做「卷層」大視覺，每日微變化（章圖顯影、每天一張新圖）留待完整 A，不在 A0 判定內｜累計不歸零 ✅（卷頭與章圖是靜態內容，不因 streak 變動）。
