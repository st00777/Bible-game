# C1 首頁交件紀錄

2026-12-30，依 [C1 生效卡](cards-v9/C1.md)、[B 第 4 節](cards-v9/B.md)、[資料契約](phase6-data-contract.md) 與 [整合契約](codex-integration-contract.md) 施工。底為 `integration/home`（含 #370），工作樹由 CC 指定為 `codex/p8c1-shell`。沙盒不操作版本庫，底與送審 SHA、草稿 PR 由 CC 補。沒有合併、部署或接觸真實玩家資料。

**目前關閉**。正式流程沿用原首頁。隔離驗收時才切到 `param`，網址加 `?home=new`。LINE 登入回來會移除參數，James 需再帶一次。C2c 接通三頁前不得開啟正式站開關。

## 改動邊界

- 新增 `ui/home/home.js`、`home.css`、`view-model.js`。原 `tools/phase7/view-model.js` 轉引同一份檔案。
- 黃區 `app.js` 增加 HOME ADAPTER、`initApp()` 末行。提供 `homeSync()`、`homeUnmount()`、`homeChoice()`、`setHomeChoice(on)`。訂閱 `onHomeChanged`，沿用 `_homeBack` 的五個既有時機。沒有修改這兩個既有函式。
- 紅區只有 `switchToOwner`、`auth.onAuthStateChanged`、`storage` 的歸屬分支，各緊接 `readerUnmount()` 加 `homeUnmount()`。沒有改存檔、計分或帳號判定。
- 黃區 `bible-game-v2.html` 只加空掛載點和兩條顯示規則。`public/`、白名單、檔案指紋由 CC 處理。
- 新增 `test/home-adapter.test.js`、`test/home-contract.test.js`。既有 `test/phase7-view-model.test.js` 只追加兩組，`test/reader-adapter.test.js` 只加嚴 storage 次序。另新增本文件。未變更圖片，參考檔及暫存檔不交件。

## 畫面元素、資料來源與契約

| 畫面元素或行為 | 資料來源與動作 | 契約 |
|---|---|---|
| 品牌、系列字標、通用晨景 | 固定「靈修冒險」「曠野行記」，wordmark、dawn。晨景只作封面背景 | C1 §1、§5.4、§5.10，K35 |
| 旅人姓名、訪客 | 唯讀 name、isGuest。訪客顯示「訪客」。玩家文字透過 textContent | K13、K15、K23、K41–43 |
| 燈、累積天數、點開的章數 | lit 比對實際完成日與 todayStr()，days 由 totalDevotionDays 去重，chaptersDone 取旅程章數 | K03、K08、K09 |
| 日期、排程、章名 | todayStr、getScheduleChapters、getChapterInfo、todayChapterFor、chapterFull。isToday 為假時改用 fallbackChapter | K01–05 |
| 副題、專屬題名與引言 | 民 9、20、26 依第 9 版非經文文案映射，其他章只用正式章名。完成後省去引言 | C1 §5.4，K17–18 |
| 開始、回顧、合併日另一章 | todayChapters、done、chapterKey。startChapter 取目錄原章號。已選同章、未完成、草稿同人三者俱全才直接 enterFocusMode，其餘經 openChapter 成功後進入 | K01、K03、K05、K24、K32、K36、K44 |
| 返回首頁 | 舊焦點列、exitFocusMode、homeChanged('refresh')，回到頂端。leaveChapter 轉呼叫 exitFocusMode({noScroll:true}) | C1 §2、§4.4，K32、K41 |
| 書卷介紹、求助、字級 | bookOfChapter 取書卷鍵，分別呼叫 openBookDetail、openFeedback、openFontSizePicker。字級從正式 --fs-body 繼承 | K26、K33、K43 |
| 月曆補讀、旅程回顧、我的旅人 | openPage(calendar／history／traveler)，目前只呼叫正式 showToast | C1 §5.3，K36、K39 |
| 尚未在封面展開的進度、穿戴、裝備、稱號、成就 | level、xp、journey、outfit、items、wardrobe、ACHIEVEMENTS、unlockedAchievements。裝備經文取 currentItemVerse，回顧經文等 getChapter 有整章才給 | K06、K08、K19、K23、K30、K37–41、K45 |
| 裝置選用與切帳號 | 僅轉接器於 choice 讀寫 jr1:home，值為 1 或移除。登出、切換及跨分頁撤銷舊掛載 | K13、K16、K39–43，C1 §4.1 |

## 卡片逐條自檢

| 項目 | 施工與驗證 |
|---|---|
| §2、§3 | 已做。範圍見上表及改動邊界，進章、退出與三處清理已用 Node 模擬或檢查呼叫順序。 |
| §4.1 | 已做。off、param、choice、讀寫失敗、舊頁缺容器都已測。C3 才做設定鈕。 |
| §4.2 | 已做。首次通知前以原底色遮舊主區，三秒超時先露舊首頁。共用下載、換人作廢、完成後重查、重試、重掛、卸載與 back 已測。back 只收天數詳情，C1 尚未接系統返回鍵。 |
| §4.3 | 已做。瀏覽器、Node 共用白名單快照，遞迴凍結，排程排序表只存在單次計算內。無帳號識別、心情、選項、默想或 AI 回應。 |
| §4.4、§4.5 | 已做 C1 六個動作，沒有 track 或新增事件。三個既有事件的原呼叫仍在，實際送出次序、次數待 CC。換裝、默想、完成、登入等依卡留後包。 |
| §5.1 | 已做響應式封面。未驗截圖、實際字體與碰撞，沙盒沒有瀏覽器。 |
| §5.2–5 | 已做並通過假 DOM 測試。燈與天數可點、三入口、通用章、回落章、雙章分別開始與回顧。 |
| §5.6 | 已驗六位合成玩家及另造 300 天、301 章玩家。未使用真實存檔。 |
| §5.7 | 已驗假登入通知、跨分頁、訪客、LINE 失敗、慢雲端與擋板。真實瀏覽器時序仍待 CC。 |
| §5.8–10 | 已驗選擇器、變數、無動畫、私有作用域、兩次載入、全部缺圖。像素相同待 CC。 |
| §5.11 | 已驗圖檔大小、先掛文字與按鈕、後設低優先序圖源。未量弱網時間。 |
| §5.12 | 已做原生按鈕、44×44 下限、焦點框、吸頂求助、天數詳情 Esc 收起、無自訂動態。實際命中範圍、Tab、視窗焦點與減少動態待驗。 |
| §5.13 | 已驗轉接器 6,462 B（含兩側標記，不含末換行），上限 8,192 B。home.js 及 CSS 分別 gzip 合計 5,568 B，上限 40,000 B。 |
| §6 | 已做授權的測試調整。全套仍有 14 項環境失敗與 3 項待 CC 同步，見下。 |
| §7 | 已在假環境演練關閉、選用後切回，逐欄比對合成進度相同、沒有再開章。尚未做實際版本退回、像素與真機驗收。 |

整合契約 §4.2–4.10 對照如下。

| 節 | 結果 |
|---|---|
| 4.2、4.3 | 依 C1 的 JourneyHome v1、JourneyHomeModel、jh- 命名及本卡動作，事件委派、樣式限定根節點。 |
| 4.4、4.5 | 模組不碰儲存與後端。只有轉接器讀寫核准的裝置偏好，模組僅引用本機圖。 |
| 4.6 | 無新增經文、節選或經文備援。最長經文、難處、閱讀頁插畫與文字模式不適用。 |
| 4.7、4.8 | sm／md／lg 跟隨正式設定，字級下限 14px。色票見下，實際畫面、讀屏與鍵盤待驗。 |
| 4.9 | 腳本與樣式失敗退舊版，圖全缺保留文字。閱讀頁插畫 4 秒與事件不適用。 |
| 4.10 | C1 預算與關閉零請求已驗。實際網速、處理器降速、長任務待驗。 |

## 與第 9 版差異及待審文字

1. 拿掉隔離試玩橫幅、換旅人、試玩日期、七日選章、試玩下一天、七日回顧、試玩登入與設定。沒有搬入試作帳號、機制、3D 或連線設定。
2. 保留滿版晨景與字標。上列改為吸頂，山形用 CSS 簡化。加出席燈與可展開的天數／章數，書卷介紹與字級直接連正式入口。遊戲說明與完整設定待後包。
3. 三入口按原順序等寬排列。直式圖上字下，短橫式改圖文並排，小高度省略小標。旅人使用固定 avatar，沒有反映穿搭。移除七日選章後不下載 icon-rock。
4. 只有三個有專屬設計的民數記章顯示副題、章題與引言。短橫式隱藏引言，極短橫式省略副題。其餘以正式章名取代章題。合併日副按鈕直接進另一章。沒有試玩續讀判定，完成後進正式回顧。
5. 小標至少 14px，按鈕與排版容許換行、垂直捲動。字標缺圖改文字，圓圖缺圖顯示簡稱。沒有試作備援圖或額外字型。差異依來源與三張參考圖整理，未做渲染比對。

**送主編的封面用語**（含沿用試作、動態模板與無障礙文字）

- 品牌與導航「靈修冒險」「曠野行記」「曠野行記首頁」「水與曠野」「訪客」「書卷介紹」「求助」「字級」「營地」。
- 進度「累積 N 天」「累積靈修 N 天 · 完成 M 章」「今天完成靈修了」「已完成」。未填姓名沿用「旅途中的信徒」。
- 民 9「雲彩停住的地方」「等待和出發，都從抬頭開始。」
- 民 20「水還流著」「在兩次告別之間，會眾和牲畜都喝了水。」
- 民 26「名字與土地」「讀到一長串人名，先把手指留在第 53 節。」
- 「開始今日靈修」「開始靈修」「回顧這一章」。另一章顯示「章名 · 動作」，讀屏為「動作，章名」。日期格式 M月D日。
- 「月曆補讀」「旅程回顧」「我的旅人」「書卷與日記」「查看穿搭」，缺圖簡稱「補讀」「回顧」「旅人」。
- 提示「這一頁還在製作中」「新首頁暫時打不開，請先用原本的首頁」「這章還沒載入，請再試一次」。

## 公開與下載清單

沿用公開的 `app.js` 與 `bible-game-v2.html`。以下九檔供 CC 補同步與白名單，六張圖均為工作樹原圖。關著不下載下表任何檔案。開啟先並行下載前三檔，圖不阻擋操作。

| 路徑 | 原始 B | gzip B 或載入方式 |
|---|---:|---|
| ui/home/home.js | 7,855 | 2,880 |
| ui/home/home.css | 9,907 | 2,688 |
| ui/home/view-model.js | 7,606 | 3,630 |
| img/home/dawn.webp | 471,092 | 低優先，唯一核准超額 |
| img/home/wordmark.webp | 177,756 | 低優先 |
| img/home/icon-cloud.webp | 21,144 | 低優先 |
| img/home/icon-census.webp | 14,040 | 低優先 |
| img/home/avatar.webp | 17,144 | 低優先 |
| img/home/icon-rock.webp | 10,632 | 核准素材，C1 未引用、零下載 |

WebP 已壓縮，五張實載共 701,176 B。非公開的新增程式測試 `home-contract.test.js` 6,797／3,397 B、`home-adapter.test.js` 19,251／6,569 B。轉引檔 57／75 B。轉接器獨立 gzip 為 2,563 B。以上用 Node Buffer 與 zlib.gzipSync 量測，不含 HTTP 標頭。

## 色票對比

以 sRGB 相對亮度公式計算。透明色以純白底合成並向上取整。這些是色票計算，圖上漸層、字標圖、字緣及焦點框仍須用截圖逐處查驗。

| 用途 | 字色／背景 | 對比 |
|---|---|---:|
| 正文、入口 | #fff4da／#081725 | 16.56 |
| 金色章節列、次動作 | #ffdc94／#081725 | 13.73 |
| 開始鈕最深端 | #392412／#e3a859 | 6.98 |
| 圓圖缺圖文字 | #fff4da／#142430 | 14.50 |
| 頂列最淺端 | #fff4da／#455058 | 7.56 |
| 副題中央 | #ffdc94／#3a4651 | 7.32 |
| 直式遮色 72% 位置 | #ffdc94／#58626c | 4.71 |
| 缺圖字標底 | #fff4da／#46525c | 7.32 |
| 焦點框 | #ffffff／#162335 | 15.84 |

## 可重現證據

Node v24.18.0，離線沙盒。只使用合成資料與 Node VM 模擬 DOM、通知、計時與載入，沒有開瀏覽器。因本次只准新增這份交件文件，機器摘要內嵌於此。

```json
{"new":{"pass":21,"fail":0},"related":{"pass":60,"fail":0},"npm":{"tests":512,"pass":491,"fail":17,"skipped":4},"baseline":{"pass":473,"fail":14,"skipped":4},"mutationsCaught":5,"browser":null}
```

- `node --test --test-reporter=spec test/{home-contract,home-adapter,reader-adapter,phase7-view-model,phase7-save-contract}.test.js`。60 過，含新增 6＋13＋2 項。另以 `node --check app.js` 檢查語法。
- `npm test`。環境失敗 14 項為 content-build 6、content-freeze 3、content-split 1、full-scripture-guard 1、hosting-allowlist 2、isolated-preview 1。沙盒無版本庫與庫外暫存權限，未修改這些守門。
- 多出 3 項為 content-whole 第 14 行與 html-structure 第 50 行待 CC 更新指紋，hosting-allowlist 第 81 行待 CC 同步 public。這三項仍然失敗。
- 略過 4 項為經文小檔參照指紋缺 verses.js、經文小檔逐字核對缺 CUNP1 快取、民 26 逐節人數缺同一快取、cases.json 真實章頁案例缺同一快取。

| 故意改壞後已還原 | 確實變紅的斷言 |
|---|---|
| 拿掉遞迴凍結 | phase7-view-model 深層凍結 |
| 拿掉非同步回來的掛載識別比對 | home-adapter 共用下載及作廢 |
| 將預設關閉改成 param | home-adapter 關閉零請求。首次實驗等到未完成的假下載，改為同步查請求數後重跑確實變紅 |
| 把限定根節點的字標規則改為全域 h1 | home-contract 樣式與變數隔離 |
| 拿掉完成載入後的資格重查 | home-adapter 每項掛載條件 |

## 失敗備援與回退

| 失敗 | 玩家所見 | Node 證據 |
|---|---|---|
| 首次登入通知延遲、裝置偏好不能讀寫 | 最多等通知三秒後先露舊首頁，偏好失敗直接回舊首頁 | 首次登入、選用僅記手機 |
| 模組失敗、等待十秒逾時、掛載或重畫例外 | 回舊首頁並顯示說明，下次 homeSync 可重試，只重抓失敗檔案 | 載入失敗與重試 |
| 章節載入失敗 | 留在封面顯示再試提示，仍走正式開章 | 凍結的動作 |
| 圖全缺、慢圖 | 文字與底色仍能操作，晚到不換掉開始鈕 | 圖全缺 |
| 帳號或分頁更換 | 同步清空新畫面，舊動作與遲到的載入無效 | 甲登出、跨分頁、共用下載 |

回退只改 `app.js` 的 `const HOME_STAGE = 'off';`，保留原有進度與裝置偏好。Node 已驗 off 無額外請求、切回後合成進度逐欄不變、沒有重開章。切回前後逐像素比對與真實版本演練尚未完成。

## CC 驗收與待裁定

- CC 補版本、公開白名單、同步與指紋後重跑全套，記錄瀏覽器版本。隔離產物依 I1–I5，勿連正式 Firebase。檢查新舊 HTML／app.js 交叉配置。
- 同一批合成玩家比較基準、off、開過再切回、整版退回。逐像素比舊首頁、逐欄比進度，檢查關閉時首頁與閱讀頁新增請求皆零。
- 390×844、360×740、320×568、844×390，sm／md／lg、白天與 22 點後，查長名稱、合併、跨卷、缺圖、晚圖、對比與安全區。截圖放庫外證據目錄。
- 1.6 Mbps、CPU 慢四倍各跑五次，對照當時正式版可按開始時間。另驗斷線、慢雲端、跨頁歸屬、登入擋板、LINE 失敗後復原。
- 逐鍵實走 Tab、Shift+Tab、Enter、空白鍵、天數 Esc、視窗疊開與焦點復位。頂中底一步求助，觸控尺寸與間距、減少動態、兩章各自進出、保留選項及返回頂端。確認 focus_enter、chapter_select、question_view 無漏送或重送。
- James 真機待驗 LINE、iPhone Safari、Android、VoiceOver 與 TalkBack。主編審新文字，美術與 James 審三入口排列、字標和簡化山形。
- 待裁定為三等分入口、跨卷沿用 dawn 並省略副題，以及將來其他民數記章取得專屬畫面後的副題範圍。C1 先採三個指定章以外不加副題或引言。
