# 04 AI 應用＋靈修深度／行為心理研究（2026-12-10）

標記：【已確認】＝我實際抓到來源頁面且內容吻合；【推論】＝有證據支持的推理；【未驗證】＝只見二手摘要、或查不到原文。
本研究只做搜尋與抓頁，未註冊、未付費、未改 repo。與 12/09 舊報告重複處（同行者記憶、營火夜多輪 AI、Father Justin、Hallow FAQ、Gemini 單價）只補新證據，不重講。

---
## 1. AI 在信仰／靈修產品的現況與爭議

### 1.1 產品面
| 產品 | 做法 | 邊界聲明 | 證據等級 |
|---|---|---|---|
| Hallow AI | 回答附來源（聖經、教會文件、聖人著作）；標 AI 圖示；選用 | FAQ 明說「不適合作屬靈或道德指引」「個人與牧養問題請找神父」；自承 beta、可能誤述；使用即同意資料用於個人化推薦 | 【已確認】https://help.hallow.com/en/articles/13601993-hallow-ai-faq ；https://hallow.com/blog/hallow-ai/ |
| Catholic Answers「Father Justin」 | 扮神父 | 上線隔日即被批：自稱神父、說可聽告解／赦罪；翌日改成無聖職的「Justin」、換便服 | 【已確認】https://www.americamagazine.org/faith/2024/04/25/ai-priest-catholic-answers-laicized-father-justin-247799 |
| Text With Jesus | 與耶穌／使徒角色對話 | 開發者說不是假扮耶穌、不取代信仰群體；但被批褻瀆、答案討好使用者 | 【二手】Crosswalk https://www.crosswalk.com/headlines/contributors/michael-foust/text-with-jesus-app-gains-popularity-as-critics-call-it-blasphemous.html ；Fox https://www.foxla.com/news/text-jesus-ai-chatbot-app-grows-rapidly-despite-criticism 。學術：Verhoef（North-West University）分析五個 AI「耶穌」平台，結論是答案聽來有說服力卻可能錯——【未驗證】只見新聞轉述，未抓原論文 |
| Bible Chat 類、YouVersion、Magisterium AI、Gloo | 本次搜尋未取得可引用的一手頁面 | — | 【未驗證】（Bible Chat 只在 CSMonitor／TechCrunch 報導標題層級出現：https://www.csmonitor.com/Science/2025/0802/ai-faith-prayer-religion ；https://techcrunch.com/2025/09/14/users-turn-to-chatbots-for-spiritual-guidance。我沒讀內文）。YouVersion、Magisterium AI 本輪查不到，坦白不寫 |

### 1.2 調查數據（Barna × Gloo）【已確認，抓到原頁】https://www.barna.com/research/christians-trust-ai-flourishing-spiritual-authority/
- 樣本：美國成人 n=1,514（2025/11）、新教牧者 n=442（2025/12），線上、配額代表。
- 30% 成人同意「AI 的屬靈建議和牧者一樣可信」；實踐型基督徒 34% 同意、60% 不同意；Gen Z 39%、千禧 44%。
- 擔憂：「誤解經文」成人 74%／實踐型基督徒 83%／牧者 94%；「取代牧者或屬靈領袖」實踐型 72%、牧者 63%；「取代神」實踐型 65%、牧者 79%。
- 實踐型基督徒願意把「屬靈成長」交給 AI 的占 48%；牧者只有 12%。
- 利益關係提醒：Gloo 本身是 AI 公司（【二手】同上搜尋結果）；數據為美國，不能直接套台灣。
- 另有 Barna 報告指牧者最不信任 AI 詮釋「有爭議經文」（https://www.barna.com/research/ai-scripture-interpretation/ ，【未驗證】只見標題與轉述）。

### 1.3 整理：被接受 vs 被批評（【推論】，依上列來源歸納）
被接受／相對安全：
- 工具定位：查資料、整理、備課、導覽（牧者 41% 用 AI 備課，Barna，二手）。
- 答案附出處、標示是 AI、明說不做屬靈指導（Hallow 模式）。
- 選用、不強迫、導向真人牧者。
被批評：
- 擬人化成神職／耶穌（Father Justin、Text With Jesus）。
- 討好使用者、對爭議題給「中聽」答案（Text With Jesus 評論）。
- 情感依賴、取代群體與牧者（NCR 報導 https://www.ncronline.org/news/people-turn-ai-spiritual-guidance-experts-warn-emotional-dependency ，【二手】只讀搜尋摘要）；神學界論點：屬靈指導需要具身在場（Wiseman, https://journal.iscast.org/wp-content/uploads/2025/04/CPOSAT-Vol3-Wiseman.pdf ，【未驗證】只見摘要）。
- 資料：個人化 = 用你的屬靈資料（Hallow 條款）。
與本遊戲的對照：現行「默想後一段 AI 回應」比 Hallow 的聊天窄很多，屬於被接受區；風險點在「加記憶」與「加多輪」，會逼近被批評區。

---
## 2. AI 六種角色評估
成本估算假設（【推論】）：每次約 1,500 token 輸入、300 token 輸出。Gemini 2.5 Flash 若 US$0.30／$2.50 每百萬 token（沿用 12/09 報告，來自彙整站、未核官方）→ 約 US$0.0012／次。Claude Haiku 級單價本輪沒重查，【未驗證】；量級相同（約 0.2–0.5 美分／次）。6–15 人每月 < US$1，成本不是限制，限制是人審與風險。

關鍵區分：
- 即時生成給玩家看：你無法事前審；錯一次就是玩家看到；要靠系統層防線（§3）。風險高。
- 離線生成＋人審（現行內容產線）：錯誤在上線前被 James／審查擋下；風險低、可重用、可驗經文。【推論】Father Justin 的失敗來自沒測就即時對外（America 報導：未預想「求赦罪」情境）。

| 角色 | 價值 | 神學風險 | 隱私 | 成本 | 即時／離線 | 建議 |
|---|---|---|---|---|---|---|
| 1 個人化導讀難度（初信／成熟） | 中高：回應「內容同質」 | 低（導讀不是詮釋教義）；難度分層誰判斷？不可由 AI 判斷成熟度（紅線＋出席驅動） | 若玩家自選層級→無額外資料 | 離線 ≈ 一次性；即時才有每次費用 | 離線產兩版（選讀深度），玩家自選 | 做，離線人審 |
| 2 經文背景解說（歷史地理） | 中：補理解 | 中：考古／年代有爭議；容易夾帶單一神學立場 | 無（不涉玩家資料） | 離線近 0 | 離線＋人審＋標出處；不即時 | 做，限事實性資料，爭議處標「學者說法不同」 |
| 3 互動故事（經文分支敘事） | 高新鮮度，但「編造經文沒寫的情節」風險大 | 高：把虛構對白放進聖經人物口中（類似 Text With Jesus 爭議） | 低 | 離線可；即時不建議 | 只做離線＋人審；情節標「想像」；不扮耶穌／聖經人物（與 12/09 一致） | 小範圍試，先從無名人物視角 |
| 4 默想回饋（現有） | 已有 | 低到中：短、經文為本；尚缺自動檢核 | 默想全文送 Gemini＝最敏感一環（§6） | ≈US$0.001／次 | 即時 | 保留，補 §3 防線＋§6 條款確認 |
| 5 長期陪伴記憶 | 中：回應「進度失去意義」 | 中：把「你上月寫的」回灌可能給出屬靈判斷／標籤 | 高：與「悄悄話」「不累積成可查歷史」衝突，12/09 已標為風險④ | 摘要層另增 token | 即時＋累積 | 不建議做成伺服器端記憶；若做，只存本機、玩家按鈕觸發、AI 只原文引用不評論 |
| 6 內容生成產線（離線） | 最高：解 James 審稿以外的產能 | 低（經逐句 CUNP1 驗＋人審） | 無 | 低 | 離線 | 已在做；可再加 LLM judge 作預審（§3） |

---
## 3. 防止 AI 過度詮釋的技術手段（可落地）
1. **Grounding 到指定經文**：系統提示只放「本章全文＋金句」，指示只能引用該段；不給它自由背別章經文。【推論】
2. **引用檢核（程式，不靠模型）**：要求輸出結構化 JSON：`{回應, quotes:[{ref,text}]}`；Cloud Function 把每個 quote 對本地 CUNP1 資料做字串精確比對，不符則丟棄該回應改用 fallback（現有 fallback 機制可沿用）。這與專案「URL 只證明打對指令、識別區塊才證明版本」同一精神——用機械檢查而非信任模型。
3. **拒答／導向範圍**：系統提示列明不做：屬靈指導、赦罪／代禱的宣告、診斷、預言、替神說話、對爭議教義（預定論、末世、性別議題等）表態。命中時回固定句「這個問題適合跟牧者或信任的弟兄姊妹聊」。Hallow 的 FAQ 就是同一模式【已確認】。
4. **角色紅線**：不扮神職、耶穌、聖經人物（Father Justin 教訓）；每則標示為 AI；語氣照 design-principles 冷框架。
5. **自動評測**：離線建 30–50 句測試集（含：自傷字眼、求赦罪、問爭議教義、要求預言、惡意要它扮耶穌、空白／亂碼默想），每次改提示或換模型就跑。LLM-as-judge 可作預篩：Zheng et al. 報告強模型與人類偏好一致率 >80%【已確認】https://arxiv.org/abs/2306.05685 ；但後續研究顯示一致性可能較低（Krippendorff α 約 0.4，【二手】https://arxiv.org/pdf/2510.27106，只見摘要）。→ 結論：judge 只負責找「可疑」，**James 每月人工抽樣 ≥20 則**，且法官須用不同於被測模型的家族以減少自我偏好（Zheng 論文列出的偏誤之一，同來源）。
6. **回應不落地儲存給管理者**：維持現況（悄悄話）；評測用「測試集」不用真實玩家默想。
未驗證：沒找到專門評估「宗教文本 grounded 聊天機器人」的標準基準；以上為通用 LLM 工程做法套用。

---
## 4. 習慣養成與行為心理
- **Fogg Tiny Habits**【二手，產品說明卡／訪談】：錨點（既有例行）＋微小行為＋慶祝（用情緒「黏住」）。https://www.oprah.com/spirit/The-Fastest-Way-to-Make-Change-How-to-Change-Your-Life/3 ；https://www.ted.com/ideas/how-you-can-use-the-power-of-celebration-to-make-new-habits-stick/ 。→ 本遊戲「一章只一節金句、默想選做」已是微行為；缺的是**錨點**（建議讓玩家自選「我通常在__之後玩」，純自選、不推播，守紅線 2）。
- **Wendy Wood**：約 43% 日常行為在同一情境重複、常邊想別的事做（Wood, Quinn & Kashy 2002）；習慣靠穩定情境，不靠動機。【已確認二手】https://www.apa.org/monitor/2026/01-02/wendy-wood-habits-behavior-change ；https://dornsife.usc.edu/wendy-wood/good-habits-bad-habits/ 。→ 出席下滑的對策不是更多獎勵，而是更穩定的情境線索（固定時段、固定入口）。
- **Lally 等（UCL）**：平均 66 天達自動化，範圍 18–254 天；錯過一次機會沒有顯著影響，但很不規律的人沒養成。【已確認】https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit （我抓該頁被 403，內容取自搜尋摘要，標【二手】）；樣本 96 名大學生、只三種簡單行為，外推有限。→ 單日斷線不該被懲罰；重點是「回來」。
- **自我決定論 SDT**：自主、勝任、關係三需求；滿足→內在動機。【已確認】Ryan & Deci 2000 https://pubmed.ncbi.nlm.nih.gov/11392867/ 。
- **過度辯證／獎勵削弱內在動機**：Deci, Koestner & Ryan (1999) 對 128 項研究後結論，有形外在獎勵（尤其「做了就給」型）削弱內在動機。【已確認摘要】https://journals.sagepub.com/doi/10.3102/00346543071001001 。爭議：Cameron & Pierce 認為影響有限；學界仍有辯論（Chicago Booth 摘要 https://www.chicagobooth.edu/review/short-term-rewards-dont-sap-long-term-motivation ，二手）。【注意】重點細節：非預期獎勵、與表現品質掛鉤的資訊性回饋影響較小——這是該研究的常見結論，我本輪沒在原文逐字核對，標【未驗證】。
- **Streak 與 Duolingo**：Duolingo 官方自述利用 loss aversion（https://blog.duolingo.com/how-duolingo-streak-builds-habit ，公司自述）。「streak 使用者達標率 5 倍」等為內部、因果不明【未驗證】。Mobbin 分析 859 個 streak 設計並主張「錯過一天幾乎不影響習慣」是意見文（https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs）。「what-the-hell effect」我查不到 streak 場景的直接研究，【未驗證】。結論：streak 提高出席有實務證據（公司端）但無獨立研究證明對內在動機中性；對信仰場景風險是「為保連勝而讀」＝外在動機。

### 落到本遊戲的設計（【推論】）
1. **連續天數**：不當主指標、不設「斷了歸零」的失去感；專案已「累計成就不因 streak 中斷歸零」，維持。可顯示累計天數／本週幾天，而非「連續N天」大字。對照 Power of 4 的「每週≥4天」概念（見 §5）：以「本週出席」代替「連勝」，天然寬容。
2. **裝備／收集**：作為「完成後的意外紀念」而非明碼標價的交易（預告「讀完就拿 X」是最典型 contingent reward）。維持「出席驅動、不評品質字數」（避免與表現掛鉤）；稀有度／收集目標不要公開倒數。ADR 0006「紀念物＋累計出席解鎖」方向與此一致。
3. **SDT 對應**：自主＝默想選做、深度自選、隨時退出；勝任＝情境題不當考試、給資訊性回饋而非分數；關係＝留給真人（小組／牧區），不由 AI 假裝；不預設分享（紅線 9）。
4. 慶祝（Fogg）用「小而冷」的完成儀式（符合 James 儀式感偏好與冷框架），不要用煙火＋連勝數字施壓。

---
## 5. 靈修深度與理解
- **Center for Bible Engagement「Power of 4」**：每週接觸聖經 ≥4 天，行為與信仰指標明顯改善，1–2 天效果微弱。【已確認有此主張，但屬二手＋相關性】https://www.backtothebible.org/post/power-of-four-bible-reading-a-simple-habit-with-big-results ；https://www.baptistpress.com/resource-library/bptoolbox/regular-biblical-intake-makes-a-big-difference-in-our-lives/print/ 。侷限：自陳問卷、相關非因果、機構自行發表、樣本數各文不一致（3,000 vs 40,000 人，我未釐清）。→ 可作「每週 4 天」軟目標，不是保證。
- **American Bible Society State of the Bible 2025**：41% 成人為聖經使用者、「經文投入」(scripture engagement) 由 18% 升到 20%，仍低於 2019 的 25%；後續發布顯示增長 2025 年底回落（17%）。【二手】https://scripture-engagement.org/content/state-of-the-bible-usa-2025/ ；https://www.christianitytoday.com/2025/11/bible-reading-is-up-among-gen-z-millennials/ 。美國數據，不可直套台灣。
- **歸納式查經（觀察→詮釋→應用）、Lectio Divina、SOAP**：本輪**找不到對照實驗證實其效果**；皆為實務方法，Lectio 僅有小型研究（青少年焦慮）且來源是商業冥想 App 頁面，不可靠。【未驗證】效果。https://www.logos.com/how-to/inductive-bible-study ；https://www.crosswalk.com/faith/bible-study/what-is-the-soap-bible-study-method.html 。
- 因此誠實結論：「哪些做法有證據提升理解與應用」——**嚴謹證據很少**；有的是（a）出席頻率與結果相關（Power of 4，相關性），（b）一般學習科學（提取、自己說出來）可作合理推論【推論，無本輪來源】。
- **分層（初信／成熟）**【推論】：玩家自選「這章我想走淺／深」；淺＝觀察＋一個情境題；深＝加一則背景解說（§2 角色 2，離線人審）與一條對照經文。不由系統判定成熟度。與現有「默想選做」「平均 17 字」相容：不要求更長。
- Lectio 結構（讀→想→回應→安靜）與現行「金句→情境→默想」已近似；可在默想前加「再讀一次這節」的 5 秒微儀式，成本極低【推論，未驗證效果】。

---
## 6. 隱私與法規
- **台灣個資法**：第 6 條特種個資＝病歷、醫療、基因、性生活、健康檢查、犯罪前科；**宗教不在列舉**。【已確認】抓全國法規資料庫第 6 條頁 https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050021&flno=6 。但：①宗教信仰仍屬一般個資、須符合蒐集目的與告知義務（第 8、9 條）；②默想內容可能自述病痛、家庭暴力、性議題等，**會落入特種個資**——玩家自己寫入的內容無法事前過濾。【推論】③ 2025–26 個資保護委員會籌備處已運作（搜尋結果出現其 115 年函釋，未細讀）【未驗證】。→ 建議：玩家頁的隱私說明明寫「默想會傳給 AI 服務處理」，並提供「本次不送 AI」選項（默想已選做，加一個不用 AI 回應的出口，成本低）。非法律意見，要定案請諮詢律師。
- **Gemini API 條款**（生效 2026-03-23）【已確認，抓到頁面】https://aistudio.google.com/docs/terms（ai.google.dev/gemini-api/terms 會轉址至此）：
  - **Unpaid 服務**：內容與回應會用於改進與開發產品；人工審查員可能讀取（先與帳號、API key、專案脫鉤）；並寫明「不要把敏感、機密或個人資訊送進 Unpaid Services」。
  - **Paid 服務**：不用於改進產品；提示與回應只短期記錄，用於偵測違反使用政策與法律揭露（期限未明）。
  - 帳單帳號啟用後，全部使用視為 Paid（來自 2025/10 版條款搜尋摘要，【二手】）。
  - → **行動項**：確認專案 `bible-game-bcb84` 的 Gemini 呼叫走 Paid（已啟用 Cloud Billing 的 Vertex／Gemini API 金鑰）；否則玩家默想可能被人工審查並用於訓練，與「悄悄話」承諾衝突。這點我無法從 repo 外驗證，需 James 或 CC 查金鑰所屬專案與 Billing 狀態。【未驗證：現況】
  - 記錄（log）：若 Cloud Function 把默想全文寫進 Cloud Logging，也是隱私面，需另查 functions/index.js。【未驗證】
- 12/09 提過的「同行者記憶」若要上傳摘要，應再跑 bible-firestore-safety，並以同意開關預設關。

---
## 給 James 的最重要幾點（摘要）
1. AI 不要做「對話夥伴」，做「經文為本的短回應＋離線人審內容」；加記憶／多輪是風險最高的兩項。
2. 先查 Gemini 呼叫是否走 Paid 條款——這是本輪唯一可能「現在就有問題」的發現（未驗證現況）。
3. 獎勵設計：以「本週出席」取代「連續天數」，裝備作紀念而非預告式報酬。
4. 靈修方法效果的嚴謹證據稀少，不要在文宣宣稱「科學證明」；Power of 4 只能說「研究相關」。
