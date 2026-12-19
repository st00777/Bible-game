# 外部產品、遊戲機制與視覺呈現研究（2026-12-10）

方法與限制：只用 WebSearch／WebFetch，看不到截圖與動畫。標記說明：【事實】來源明載；【推論】依證據推出；【未驗證】只有二手或搜尋摘要、或查不到。不重複 docs/research-visual-refs-2026-12-10.md 已有內容（聖經記憶之旅、小羊與勇士、聖經經節拼圖、Glorify 生命樹、Bible App for Kids、Florence/Reigns 簡述）。

---
## 1. 「少字但有深度」的敘事／閱讀遊戲手法

| 遊戲 | 怎麼用畫面／互動／節奏取代文字 | 搬到「每天讀一章」 |
|---|---|---|
| Unpacking | 無對白、無角色、無 NPC，故事全靠「物件與擺放順序」；團隊先寫角色傳記與每階段處境，再決定放什麼物件；刻意線性、不分支。【事實】 | **每章一個「物件」代替導讀文字**：例如該章的裝備／物件圖本身就是敘事線索；導讀少一句，換一個可點開的物件。來源：https://www.gamedeveloper.com/gdc2022/gdc-2022-unpacking-a-narrative-through-1-000-household-items 、https://www.gamedeveloper.com/design/telling-story-someones-belongings-unpacking |
| Florence | 幾乎無字，手繪＋輕動畫＋音樂；用「互動形式本身」表達情緒（對話被改成拼圖）。【事實，評論文字】Ken Wong GDC 2019 postmortem 存在。 | 同一個四選一，可改成「動作」而非「文字選項」。來源：https://www.gameinformer.com/games/florence/b/ios/archive/2018/02/20/florence-game-informer-review 、https://gdcvault.com/play/1025694/Letting-Go-A-Florence |
| Spiritfarer | 「擁抱」是最簡單也最被稱讚的機制；整體以「照顧」為軸；擁抱時角色心情不好會拒絕（尊重界線）。缺點：被批評雜務太多蓋過情感。【事實，訪談與評論】 | 「一個固定的小動作＝儀式」比大量內容有力；注意別讓雜務稀釋。來源：https://gamedeveloper.com/design/inside-the-thoughtful-design-of-thunder-lotus-i-spiritfarer-i- 、https://www.nme.com/reviews/spiritfarer-review-a-beautiful-management-game-about-dying-too-mired-in-frustrating-busywork-2732038 |
| Gris | 每關一個主色，色彩對應悲傷階段；無對白、無戰鬥、不會死；每找回一個顏色解鎖新區域。【事實，分析文章】PC Gamer 認為視覺好看反而干擾了主題探索（反例）。 | **每卷書（或每週）一個主色調**＝不用字就告訴玩家「我們走到哪一段」。來源：https://medium.com/theuglymonster/how-gris-paints-a-profound-psychological-experience-through-colours-64e783772058 、https://www.pcgamer.com/gris-review/ |
| Journey | 全無文字；用單一「鳴叫」同時是溝通與機制；刻意移除干擾讓玩家彼此欣賞；不靠經驗值獎勵合作。【事實，Jenova Chen 訪談】 | 「只留一個互動、拿掉其他」的減法；不靠數值獎勵。來源：https://www.mcvuk.com/jenova-chen-reveals-secrets-of-journey-design/ |
| Before Your Eyes | 用眨眼推進故事，場景是「寫給會眨眼的玩家」；缺點：偵測不準、會不小心錯過細節。【事實】 | 「讀到的速度」本身可以是互動（如長按停留才展開下一句）；但**不可讓玩家因操作失誤錯過內容**。來源：https://www.gameinformer.com/review/before-your-eyes/an-emotional-eye-opening-experience |
| Wanderstop | 核心是泡茶儀式；開發者說難題是「在無時間壓力下製造摩擦」，要玩家活在當下而非最佳化；無失敗。評論分歧：有人覺得泡茶重複到膩。Ivy Road 已宣布 2026-03-31 關閉（資金不足）。【事實】 | 「每天同一個小儀式」是優點也是風險——正是本專案「97% 同流程」的處境；**儀式要有微小變化**。來源：https://escapistmagazine.com/how-wanderstop-devs-ivy-road-create-friction-in-a-mundanity-simulator 、https://www.avclub.com/wanderstop-review |
| Kind Words | 匿名短信、嚴格匿名與人工審核；續作拿掉會讓人懷疑「我做得對不對」的回饋。【事實，訪談摘錄】 | **默想完成後不給評分／不比較**，與本專案紅線一致；可考慮「收到一句別人（匿名、預寫）的短祝福」而非互動社群（社群類屬冰箱）。來源：https://gamesradar.com/kind-words-2-is-a-different-kind-of-social-media-its-a-social-space-where-you-can-share-your-troubles-with-no-followers-or-likes 、https://kotaku.com/kind-words-is-a-game-where-you-send-confessional-letter-1838098578 |

查不到／未涵蓋：A Short Hike 的設計資料（搜尋無結果，【未驗證】）；Behind the Frame 不是無字（有對話框），且開發商是 Silver Lining Studio，一小時可通關，借鏡有限，來源 https://www.pcgamer.com/behind-the-frame/ ；Duolingo Adventures 專屬設計資料查不到，只確認路徑把 Stories 嵌入學習路徑、角色在每題「說」句子，來源 https://blog.duolingo.com/new-duolingo-home-screen-design 。

**最可搬的三招**：(a) Unpacking「物件敘事」；(b) Gris「一個區段一個主色」；(c) Spiritfarer「一個簡單固定動作當儀式」。

---
## 2. 靈修／聖經 App 的視覺與每日體驗（只有商店頁與評論，看不到截圖）

- YouVersion：Today 畫面依用途分組而非單一書庫；Verse Images 把任一節做成可分享的圖；首頁有今日經文 widget。【事實，商店頁與 ScreensDesign】https://screensdesign.com/articles/bible-app-design/ 、https://apps.apple.com/au/app/bible/id282935706
- Hallow：入門用「插圖選項」問 2 個以上禱告關注；載入畫面紫底白光環、註冊畫面彩繪玻璃插畫；評論稱乾淨、極簡。【事實，ScreensDesign；「極簡」為評論】https://screensdesign.com/showcase/hallow-prayer-meditation
- Glorify：視覺進度、習慣工具；已在前份文件列生命樹。https://screensdesign.com/showcase/glorify-devotional-prayer
- Lectio 365：晚間「省察」夜禱；評論稱易用。【事實】https://apps.apple.com/app/lectio-365/id1483974820
- Pray As You Go：每天 10–13 分鐘音樂＋經文＋反思問題，完全免費；使用者抱怨介面與閱讀對比。【事實】https://apps.apple.com/us/app/pray-as-you-go-daily-prayer/id865934048 。**它的優勢在音訊，不在視覺**。
- BibleProject：以短動畫影片說明聖經一貫性、有閱讀計畫，免費。【事實，商店頁】https://apps.apple.com/us/app/bibleproject/id1523687027?l=en 。動畫風格細節未查到。
- Dwell、Abide：商店頁只有音訊／冥想內容與價格（Dwell 月 US$7.99、年 $39.99；Abide 年 $39.99），視覺查不到。【未驗證視覺】
- 「每日新鮮感」：這些 App 主要靠**內容輪換（不同主持人、不同冥想主題、音樂）與分享圖／widget**，不靠複雜動畫。【推論】

**可搬的**：(a) 入門用插圖選項而非表單（Hallow）；(b) 每日經文 widget／可分享圖（YouVersion）；(c) 音訊／配樂是最便宜的「每日新鮮感」（Pray As You Go），但授權與靜音習慣要評估。

---
## 3. 收集／地圖／世界觀；Finch 專項

- Duolingo 路徑：一個圓圈＝一個關卡，Stories 嵌入路徑並對齊難度；有評論建議可縮放地圖。【事實】https://blog.duolingo.com/new-duolingo-home-screen-design
- Finch（寵物自我照顧）：
  - 估計 D1/D7 留存 54%/37%（Sensor Tower，經 Deconstructor of Fun 轉述，非官方、屬估計）；月活約 1000 萬。【未驗證，二手】 https://www.deconstructoroffun.com/blog/x0hd2ssr80y5n7gv0w967pg7hwd7tl
  - 「不催促」機制：主畫面 widget 只顯示狀態（今日目標進度條、寵物在冒險或睡覺）；寵物離線時仍有自己的生活（白天冒險、夜晚睡覺，冒險約 6 小時計時）；不靠推播轟炸。【事實，該文章描述；「無罪惡感」是作者詮釋，非 Finch 自述】
  - **查不到任何同儕審查的 Finch 留存或「無罪惡」研究**。【事實：搜尋結果明確沒有】
  - 批評：Pratt 學生評論認為設定過多、違反漸進揭露，且付費才能完整照顧，等於健康取決於付費能力 https://ixd.prattsi.org/2025/09/design-critique-finch-ios-app-2/ ；Slate 評論指出它本質是獎勵迴圈（任務做越多寵物越開心），也不聲稱改善心理健康 https://slate.com/technology/2026/09/finch-app-self-care-wellness-review.html
  - **對本專案的含意【推論】**：Finch 仍有 streak 與「完成任務→寵物更開心」，不等於零壓力；要借的是「離線時旅伴有自己的生活」與「被動式 widget」，不要借「任務→寵物心情」的連動（會變成隱性罪惡感）。
- Pokémon GO 圖鑑、Animal Crossing 博物館、Forest、Tamagotchi：本輪沒有查到可引用的來源，【未驗證】，不列結論。

**可搬的**：(a) 旅伴「離線也有自己的生活」，回來時顯示「你不在時它去了哪裡」（純敘述、不扣分）；(b) Duolingo 式路徑／地圖＝把「已讀章節」排成可回看的場景（累計、不因中斷歸零）；(c) Finch 反面：避免寵物心情綁完成度。

---
## 4. 圖文對理解與記憶的研究

- Seductive details（裝飾性／引人但不相關的內容）：Sundararajan & Adesope（2020）後設分析 58 項研究、7,500+ 學生，加入者在學習成效上較差；與資訊相關的圖並列時、或恆常出現的靜態圖，傷害更大；紙本比數位更嚴重。作者名為 Kripa Sundararajan（不是 "Sundar"）。精確效果量我沒取到（文章 DOI 10.1007/s10648-020-09522-4）。【事實】https://news.wsu.edu/2020/03/19/seductive-details-inhibit-learning/ 另有 2026-03 的後設分析（50 項、三層模型）報告顯著但「小」的負面效果。【事實，摘要層級】
- Mayer：一致性原則（去掉無關資訊）在其自己整理的後設分析中屬效果量最大的幾項（去除誘人細節、聽覺通道、個人化、多媒體原則等）。【事實，二手摘要】https://par.nsf.gov/biblio/10637927
- 圖有益：Guo 等（2020, AERA Open）39 項實驗的後設分析，圖像對閱讀理解有中等正效果 g = 0.39，不分年級。【事實】https://doaj.org/article/8457f0a9de7249caa9c14447eef80df1
- 成人與漫畫：40 位熟練成人的眼動研究顯示漫畫版與純文字版理解**無差異**，但漫畫讀得更快；氣泡內的字也讀得較快。【事實，單一研究】https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12254718/
- 圖像優勢效應（圖比字好記）本身為經典效應，我只取得 Wikipedia 摘要層級來源，未取得原始論文。【未驗證，弱來源】

**對「每章配圖」的具體含意【推論】**
1. 配圖要「與該章內容相關、承載資訊」（地點、人物、象徵物），不要純氛圍裝飾，否則落入 seductive details。
2. 圖放在導讀**旁邊／之前**，不要放在需要精讀的經文或情境題「中間」；情境題畫面保持乾淨。
3. 每天同一張固定位置、尺寸的靜態圖，風險比「偶爾出現的圖」大（恆常靜態＝更傷害）——可讓圖有資訊差異（章首大圖＋完成後換一張）。
4. 對成人，圖的價值主要是「更快進入、更少累」，而非理解分數大幅提升；不要承諾「讀得更懂」。
5. 注意 seductive details 研究多為短篇科學教材與學生，與靈修情境（情感、默想）有落差，**證據外推有限**。

---
## 5. 低成本做出豐富畫面（2025–2026 實務）

- 一致性：Midjourney 以 Style Reference 定畫風，V7 以 Omni Reference 定角色，可組合；實務回報單一參考約 3–5 張穩定、之後漂移；參考過強會壓過身分。價格「Basic 約 US$10/月」只有第三方說法。【事實＋未驗證價格】https://docs.midjourney.com/docs/style-reference 、https://www.media.io/image-tips/consistent-characters-in-midjourney.html 。Flux Kontext／LoRA 的做法與價格本輪沒查到，【未驗證】。James 已說小居（ChatGPT／Codex）產圖已穩定，可作現有路徑。
- 圖像 API 價格（第三方彙整，需到官網核對）：Gemini 2.5 Flash Image 約 US$0.039/張（1024）、批次約一半；Nano Banana 2 約 $0.067（1K）；GPT-Image 1.5 約 $0.034、mini 約 $0.011；舊模型有停用日期。https://invideo.io/blog/ai-image-model-pricing/ 【未驗證，聚合站】
- 圖生影片：Kling 約 $0.03–0.16/秒（來源差距大）、MiniMax Hailuo 官方新型號約 $0.13/秒（2K）、第三方低解析度約 $0.01–0.05/秒；重試次數常是成本主因；找不到「循環」專用定價。https://invideo.io/blog/ai-video-model-pricing 、https://magichour.ai/blog/ai-video-pricing-index 【未驗證】
- Lottie／CSS：CSS 檔案極小適合簡單 UI；dotLottie 可把 1.3 MB 的檔縮到 58 KB（單一案例，廠商文章）；手機上 1–3 個動畫影響可忽略、4–8 個耗電明顯、10 個以上掉幀（單一作者部落格）。https://dev.to/fazalshah/lottie-animation-performance-the-complete-optimization-guide-2025-3e6h 【未驗證】。PixiJS／CSS 視差本輪搜尋沒結果，【未驗證】。

**1189 章每章一張圖量級【推論，數字為我的估算】**
- 金錢：1189 × 每張 $0.04–0.07 × 平均 3–5 次重生 ≈ US$140–420（API 價）；若用既有訂閱手動／半自動產則邊際成本近零但人力高。
- 時間：每章含選圖、檢查文字亂碼／人物手腳、去浮水印、轉 webp，保守 3–6 分鐘 → 約 60–120 小時；用腳本批次化可砍一半，但「驗圖」不能省（現有 repo 規則：生圖後先驗）。
- 加動畫：若每章再做 5 秒循環影片，以 $0.1/秒×3 次重試 ≈ $1.5/章 ≈ US$1,800，加上手機載入與耗電成本，**不建議全本做，只做少數里程碑**。
- 對照：《聖經經節拼圖》（個人開發者）宣稱全本 1189 幅插圖，證明個人規模可行（該開發者的做法與成本不明）。

**法律／平台【事實為主，需另行確認】**
- 美國：版權局 2025-01 Part 2 報告：僅靠 prompt 不足以取得著作權；人類選擇與編排、把 AI 素材放入人類創作的整體作品中可受保護。https://www.copyright.gov/newsnet/2025/1060.html
- 台灣：智慧財產局長期見解是 AI 單獨產出不受保護、僅人類創作部分可保護；訓練資料適用合理使用有不確定性；無直接判例。來源為律所彙整，未取得 TIPO 原函。https://chambers.com/articles/generative-ai-under-taiwan-law-copyright-fair-use-and-the-ai-fundamental-act 【部分未驗證】。**含意：這些圖大概不能主張專屬版權，別當「資產護城河」，但不影響教會內自用。**
- Apple：2026 版審查指引明文處理 AI 生成的不當私密影像；是否有「AI 生成內容須標示」，只有聚合站說法，未見 Apple 原文。https://developer.apple.com/news/?id=vvzx6cul 【未驗證】。本專案是網頁、不上架，影響低。
- 宗教人物描繪：我搜尋「耶穌臉部」「Bible App for Kids 怎麼畫耶穌」沒有找到可引用的來源，【未驗證】。我自己的建議（【推論】）：沿用「背影、剪影、手部、光」或不畫耶穌，避免 AI 生成臉；前一份調查已提到教會語境對未揭露的 AI 反感（NPR 2025-09 對 Pray.com，已在前份文件）。

---
## 給大膽法報告的底線
1. 外部證據支持「圖有幫助但要相關」；沒有證據支持「裝飾圖＝更多留存」。
2. Finch 的留存數字全是二手估計；它的溫和來自「不催促、離線有生活」，但仍有連續天數與獎勵迴圈。
3. 找不到的：Pokémon GO／Animal Crossing／Forest／Tamagotchi 分析、A Short Hike、Flux／LoRA 價格、PixiJS 視差、耶穌描繪規範、YouVersion／Dwell／Abide 實際截圖。
