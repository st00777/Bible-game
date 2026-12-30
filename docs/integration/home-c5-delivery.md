# C5 第二輪交件

本輪只改美術測試與本文件。沿用第一輪介面、圖檔與清單工具，未部署。
本機 `npm test` 共 321 項全過。`node tools/phase7/art-manifest.js --check` 通過 77 張、22 章。

## 5.1 清單守門

1. 做到。雙向核對兩個圖片目錄、大小與 SHA-256 前 12 碼，另核對公開副本中的首頁圖。
2. 做到。逐筆對認定表第 4 節、指紋及 James 同意紀錄，涵蓋現用封面與閱讀圖。
3. 做到。比對 art.js 的站位與章畫文字、scenes.js 的閱讀圖層與替代文字，禁止「待主編」。
4. 做到。依第 4 節分類檢查，含民 9 三層合計。僅 dawn.webp 471,092 與 stand0.webp 43,692 位元組例外。
5. 做到章碼格式、22 章畫對照、底圖存在及引號提醒（羅 12）。全量章號核對由 CC 補在 `test/art-chapters.test.js`。
6. 做到。排除 ui/reader/dev/，其餘照掃內嵌圖片及網址。CSS url() 只查樣式檔與字串。
   ui/home/art.js 兩行各有 .svg、.webp 一次，ui/home/home.js 一行有 .webp 一次，ui/reader/reader.js 有 .webp 兩次（CC 補），其他檔不准增加。
   假程式在 home.js 加上 `'img/home/leaf/' + 'x' + '.webp'`，測試確認因副檔名片段增加而失敗。

## 三種失敗證明

執行 `node --test test/home-art.test.js`。先確認 os.tmpdir() 下的副本通過，再逐一斷言以下錯誤。
- 多一張。複製到 img/home/leaf/extra.webp，報「清單外檔案」，隨後移除。
- 少一張。刪除 img/reader/num20-rock.webp，報「缺檔」。
- 改一個位元組。將同檔第一個位元組與 1 做 XOR 後寫回，大小相同，報「指紋」。

## 5.2 歌羅西書 3 章（瀏覽器數字由 CC 提供）

1. 做到。三格框寬高比 1.344，列高 1 比 2，完整顯示。
2. 做到。320×568、390×844、844×390 每格單側留白最多 1.4px（改版前 33–50px），回顧頁四種組合都過。
3. 做到控制鈕位置和改版前相同。CC 已拍三種尺寸前後截圖（留在本機證據夾，不進版本庫），滑桿與三顆鈕位置相同。
4. 做到保留台北 101 原圖與「現代情境改編」。CC 確認無裁切或放大；民數記一般章、民 9、羅 11 在三種尺寸的外框與每張圖的位置大小，和改版前逐一相同。

## 5.3 設定圖示與 5.4 美術說明

- 5.3 做到。旅人頁以 CSS 畫雙橫桿與圓鈕，未加圖。CC 以截圖複核灰階、320 大字、夜間，認得出來；觸控高都超過 44。
- 5.4 做到。設定頁尾逐字採用 James 定稿，說明 AI、程式繪製與台北 101。CC 驗過訪客與會員各四種組合。

## 四欄與未驗項目

在專案根目錄直接印出現用清單，不另存副本。

```sh
node -e 'const {active}=require("./tools/phase7/art-manifest"); console.log("檔案\t大小\t來源狀態\t認定日期"); for(const r of active(require("./docs/integration/art-list-v9.json"))) console.log([r.檔名,r.大小,r.來源狀態,r.認定日期].join("\t"))'
```

本機無瀏覽器，未重測畫面；5.5 擋圖流程由 CC 走過（見 C5.md 第 11 節）。副本沒有 public/img/reader，未比對閱讀圖公開副本。
對改版前核算：pages.css +101、settings.js +151 位元組，都在 300 內。
