// ══ 靈修冒險 core.js — 零 DOM 依賴的純邏輯（issue #6 漸進模組化）═══════════
//
// 這裡放的是「本來就純」的函式：只看參數（和 content.js 的五張內容表）算結果，
// 不碰 document、不碰 state、不碰 Firebase。好處：
//   · Node 能 require 進來測（test/core.test.js），遊戲規則終於有東西可被 import
//   · bible-game-v2.html 的 onclick 仍呼叫同名全域函式，玩家零感知
// 規則：需要 state 的邏輯請把 state 的那一塊（例如 state.completed）當參數傳進來，
//       HTML 端留一行薄包裝（例 getBookProgress(book) → bookProgress(book, state.completed)）。
// 內容表 BOOKS / CHAPTERS 是 content.js、SCHEDULE 是 schedule.js 宣告的全域（defer 載入），
// 這裡只在函式被呼叫時才讀，不在載入當下讀；Node 測試前先把表掛到 globalThis 即可。
//
// 部署：正本在 repo 根目錄（GitHub Pages 正式站直接讀根目錄），deploy.sh sync_public 會複製到 public/。
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;   // Node（測試）
  else Object.assign(root, api);                                             // 瀏覽器：掛成全域，名字與舊寫法相同
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ── 章節 key ─────────────────────────────────────────────
  // 存檔 key：數字＝使徒行傳（ACT10），字串 key（ROM3 / COR1_2 / GAL5 …）原樣回傳
  function chapterKey(ch) {
    if (typeof ch === 'string') return ch;
    return `ACT${ch}`;
  }

  // 章節查表唯一入口（issue #3）：接受三種形態 10（數字）、'10'（字串化數字）、'ACT10' / 'ROM3'（存檔 key）。
  // 目錄永遠不能當作整章。整包備援的 const CHAPTERS 優先於分卷。
  let fullIndex = null, infoIndex = null, whole = null;
  function addRows(index, rows) {
    for (const row of rows) {
      index.set(String(row.chapter), row);
      index.set(chapterKey(row.chapter), row);
    }
    return index;
  }
  function allChapterInfo() {
    if (whole) return whole;
    if (typeof CHAPTERS !== 'undefined') return CHAPTERS;
    return typeof CHAPTER_INDEX !== 'undefined' ? CHAPTER_INDEX : [];
  }
  function getChapterInfo(ch) {
    if (whole || typeof CHAPTERS !== 'undefined') return getChapter(ch);
    if (!infoIndex) infoIndex = addRows(new Map(), allChapterInfo());
    return infoIndex.get(String(ch)) || null;
  }
  function registerChapters(list) {
    if (whole || typeof CHAPTERS !== 'undefined') return;
    fullIndex = addRows(fullIndex || new Map(), list);
  }
  function getChapter(ch) {
    if (!fullIndex && typeof CHAPTERS !== 'undefined') fullIndex = addRows(new Map(), CHAPTERS);
    return fullIndex?.get(String(ch)) || null;
  }
  function resetChapterIndex() {
    // 整包是稍後注入的全域詞法宣告，回退時直接重建，避免沿用載入前的查詢結果。
    whole = typeof CHAPTERS !== 'undefined' ? CHAPTERS : null;
    fullIndex = whole ? addRows(new Map(), whole) : null;
    infoIndex = null;
  }

  // ── 日期與日曆 ────────────────────────────────────────────
  function dateStr(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function calDateStr(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  function calWeekOfMonth(y, m, d) {
    return Math.floor((d + new Date(y, m, 1).getDay() - 1) / 7);
  }
  function calWeeksInMonth(y, m) {
    const days = new Date(y, m + 1, 0).getDate();
    const first = new Date(y, m, 1).getDay();
    return Math.ceil((days + first) / 7);
  }
  // 時段：morning 05–11、afternoon 12–17、evening 18–21、night 22–04
  function timeOfDay(h) {
    if (h >= 5 && h < 12) return 'morning';
    if (h >= 12 && h < 18) return 'afternoon';
    if (h >= 18 && h < 22) return 'evening';
    return 'night';
  }
  function formatThreadTime(d) {
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  // 版本公告是否應彈（lastSeen 為 null＝新裝置也彈；suppress 版永不彈、且呼叫端不得標記已讀）
  function shouldShowVersionNotice(lastSeen, version, suppress) {
    return !suppress && lastSeen !== version;
  }

  // 統計時段旗標（CLAUDE.md 口徑：清晨 05:00–08:59、深夜 22:00–04:59）；saveChapterRecord 訪客/雲端共用
  function statHourFlags(h) {
    return { morning: h >= 5 && h < 9, night: h >= 22 || h < 5 };
  }

  // ── 章節顯示名（讀 BOOKS 的 prefix / shortName / name）──────
  // 章節短標籤（日曆方格／列表用）— 例如「徒10」、「林前1」、「羅3」；加新書卷只要 BOOKS 有 prefix + shortName
  // 內部：字串 key 依 BOOKS prefix 拆成（書, 章號）；找不到回 null（D20：兩個格式化函式共用）
  function splitByPrefix(ch) {
    if (typeof ch !== 'string') return null;
    for (const book of BOOKS) {
      if (book.prefix && ch.startsWith(book.prefix)) {
        return { book, num: ch.slice(book.prefix.length) };
      }
    }
    return null;
  }
  function chapterLabel(ch) {
    if (typeof ch === 'number') return `徒${ch}`;
    const m = splitByPrefix(ch);
    return m ? `${m.book.shortName}${m.num}` : ch;  // 找不到對應書卷時原樣回傳避免崩潰
  }
  // 章節完整中文（標題用）— 例如「使徒行傳 第10章」
  function chapterFull(ch) {
    if (typeof ch === 'number') return `使徒行傳 第${ch}章`;
    const m = splitByPrefix(ch);
    return m ? `${m.book.name} 第${m.num}章` : ch;
  }

  // 章節所屬書卷（BOOKS 反查）；數字／純數字字串＝使徒行傳；找不到回 null
  function bookOfChapter(ch) {
    const key = /^\d+$/.test(String(ch)) ? `ACT${ch}` : chapterKey(ch);
    return BOOKS.find(b => b.entries.some(en => chapterKey(en) === key)) || null;
  }

  // ── 排程（讀 SCHEDULE）─────────────────────────────────────
  function getScheduleChapters(date) {
    return SCHEDULE[date] || [];
  }
  // 反查章節所在的 SCHEDULE 日期；找不到回 null（譬如未排程的補讀章節）
  function findScheduleDate(ch) {
    return Object.keys(SCHEDULE).find(d => getScheduleChapters(d).some(c => c === ch)) || null;
  }
  // 是否補讀：章節排定日期 < today（'YYYY-MM-DD'）
  function isMakeupChapterOn(ch, today) {
    const key = chapterKey(ch);
    const scheduledDate = Object.keys(SCHEDULE).find(d =>
      (SCHEDULE[d] || []).some(c => chapterKey(c) === key)
    );
    return scheduledDate ? scheduledDate < today : false;
  }

  // ── 進度（completed ＝ state.completed，{ [chapterKey]: 'YYYY-MM-DD' }）──
  function isChapterDoneIn(ch, completed) {
    return !!(completed || {})[chapterKey(ch)];
  }
  function bookProgress(book, completed) {
    completed = completed || {};
    // 分母一律走 entries（mergedActive 過渡機制 2026-09-01 D8 退役：24 卷 entries 早已補滿、merged 倍數廢除；
    // BOOKS 殘留的 merged/mergedActive 欄位即使存在也被忽略）
    const doneEntries = book.entries.filter(ch => completed[chapterKey(ch)]).length;
    return { done: doneEntries, total: book.entries.length, complete: doneEntries >= book.entries.length };
  }
  // 預設章節挑選：合併日優先挑「第一個未完成」，全完成則回第一個（重讀模式）
  function pickDefaultChapterFrom(chapters, completed) {
    if (!chapters || chapters.length === 0) return null;
    // v2.12 hotfix: 同 selectChapter 的型別寬鬆化處理
    const undone = chapters.find(c => !isChapterDoneIn(c, completed) && getChapterInfo(c));
    if (undone) return undone;
    const firstAvail = chapters.find(c => getChapterInfo(c));
    return firstAvail || null;
  }
  // 選的那一天「有可以讀的章」，但畫面下方載入的不是其中任何一章 → 日期卡和下面的內容不相符。
  // 用途只有一個：決定要不要先把下面的內容收起來（2026-12-25，盲測兩輪都指出選了日期後下面仍是上一章）。
  // 只算有內容的章（availChapters）；那一天沒有可以讀的章（休息日、內容還沒建）不算不相符，維持原樣。
  function dayContentMismatch(availChapters, loadedChapter) {
    if (loadedChapter == null || loadedChapter === '') return false;
    // 使徒行傳的章代碼是數字，有時會被字串化（'10'），先統一成存檔用的代碼再比
    const norm = c => (/^\d+$/.test(String(c)) ? `ACT${c}` : chapterKey(c));
    const keys = (availChapters || []).map(norm);
    if (!keys.length) return false;
    return !keys.includes(norm(loadedChapter));
  }
  // 今日章節：今天排程有內容就挑；沒有就退回最近一個有內容的過去日期；再沒有就第一章
  function todayChapterFor(today, completed) {
    const todays = getScheduleChapters(today).filter(c => getChapterInfo(c));
    const pick = pickDefaultChapterFrom(todays, completed);
    if (pick) return pick;
    const availableDates = Object.keys(SCHEDULE)
      .filter(d => d <= today && getScheduleChapters(d).some(c => getChapterInfo(c)))
      .sort();
    if (availableDates.length > 0) {
      const lastChapters = getScheduleChapters(availableDates[availableDates.length - 1])
        .filter(c => getChapterInfo(c));
      return pickDefaultChapterFrom(lastChapters, completed) || allChapterInfo()[0]?.chapter;
    }
    return allChapterInfo()[0]?.chapter;
  }

  // ── 初始裝備（建角色時依性別入袋；2026-12-22 自 app.js 搬來，經文照 CUNP1 重引）──────
  //    ref 只給經文驗證用，starterItems() 發放時拿掉——不多存欄位進玩家背包。
  //    背包裡已經有的舊文字不改（那是玩家資料）；要用經文時從這裡查現在的文字（見 verifiedItemVerse）。
  const STARTER_ITEMS = {
    m: [
      { emoji: '🧥', name: '先知的斗篷', desc: '「他拾起以利亞身上掉下來的外衣，回去站在約旦河邊。」', ref: '王下 2:13', slot: 'body' },
      { emoji: '⚔️', name: '屬靈的寶劍', desc: '「聖靈的寶劍，就是神的道」', ref: '弗 6:17', slot: 'hand' },
    ],
    f: [
      { emoji: '👘', name: '服事的外袍', desc: '「才德的婦人誰能得著呢？她的價值遠勝過珍珠。」', ref: '箴 31:10', slot: 'body' },
      { emoji: '🕯️', name: '代禱的燈台', desc: '「或是一個婦人有十塊錢，若失落一塊，豈不點上燈，打掃屋子，細細地找，直到找著嗎？」', ref: '路 15:8', slot: 'hand' },
    ],
    n: [
      { emoji: '🌿', name: '旅人的外衣', desc: '「卻從遠處望見，且歡喜迎接，又承認自己在世上是客旅，是寄居的。」', ref: '來 11:13', slot: 'body' },
    ],
  };
  // 要放進背包的初始裝備（欄位與舊版相同：emoji／name／desc／slot／chapter）
  function starterItems(gender) {
    return (STARTER_ITEMS[gender] || STARTER_ITEMS.n)
      .map(({ emoji, name, desc, slot }) => ({ emoji, name, desc, slot, chapter: 'starter' }));
  }

  // ── 稱號（PR ③b 2026-08-29）：綁「完走卷數」的絕對累計里程碑，不綁比例（內容會一直加）、不綁等級。
  //    稱號是第五個裝備部位（slot:'title'），解鎖後入袋、衣櫃可換；desc 經文皆過 CUNP1 逐字核對。
  //    終點 66 卷＝整本聖經（教會一年約 24 卷，約 2.5–3 年）。
  const TITLE_LADDER = [
    { books: 1,  emoji: '🥾', name: '啟程者',   desc: '「你要離開本地、本族、父家，往我所要指示你的地去。」', ref: '創 12:1' },
    { books: 3,  emoji: '🏕️', name: '客旅',     desc: '「承認自己在世上是客旅，是寄居的。」', ref: '來 11:13' },
    { books: 6,  emoji: '🤝', name: '同行者',   desc: '「耶穌親自就近他們，和他們同行」', ref: '路 24:15' },
    { books: 10, emoji: '📖', name: '門徒',     desc: '「你們若常常遵守我的道，就真是我的門徒」', ref: '約 8:31' },
    { books: 15, emoji: '🕊️', name: '見證人',   desc: '「直到地極，作我的見證。」', ref: '徒 1:8' },
    { books: 20, emoji: '✉️', name: '使者',     desc: '「所以，我們作基督的使者」', ref: '林後 5:20' },
    { books: 30, emoji: '🏰', name: '守望者',   desc: '「人子啊，我立你作以色列家守望的人」', ref: '結 3:17' },
    { books: 45, emoji: '🐑', name: '牧者',     desc: '「務要牧養在你們中間神的群羊」', ref: '彼前 5:2' },
    { books: 66, emoji: '📜', name: '走遍全書的人', desc: '「聖經都是神所默示的」', ref: '提後 3:16' },
  ];
  // 完走 n 卷應持有的稱號清單（累計、不歸零）
  function titlesForBooks(n) {
    return TITLE_LADDER.filter(t => t.books <= n).map(t => ({ ...t, slot: 'title', chapter: 'title' }));
  }
  // 從 prev 卷到 now 卷之間新解鎖的稱號（領獎畫面用）
  function titlesUnlockedBetween(prev, now) {
    return TITLE_LADDER.filter(t => t.books > prev && t.books <= now).map(t => ({ ...t, slot: 'title', chapter: 'title' }));
  }
  // 下一個里程碑（書卷頁「再 M 卷成為 X」）；已到頂回 null
  function nextTitle(n) {
    return TITLE_LADDER.find(t => t.books > n) || null;
  }

  // ── 完成一章的純計算（裝備／xp／升級／streak／合併日判定）────
  function resolveItem(itemData, gender) {
    if (!itemData) return null;
    if (itemData.default) return itemData[gender] || itemData.default;
    return itemData;
  }
  // XP 加點＋升級（封頂 100 即升級並回到 10）——completeDevotional 與 markAsRead 共用的單一正本
  function applyXp(xp, level, delta) {
    let nextXp = Math.min(xp + delta, 100);
    let nextLevel = level;
    if (nextXp >= 100) { nextLevel++; nextXp = 10; }
    return { xp: nextXp, level: nextLevel };
  }
  // 完成這一章加多少 XP：寫了默想 35、沒寫 20。領獎畫面只拿來顯示，和計分同一個數字
  function completionXp(hasBonus) { return hasBonus ? 35 : 20; }
  function computeCompletion({ data, chapter, hasBonus, gender, xp, level, completed, dayChapters, today }) {
    const newItem = { ...resolveItem(data.baseItem, gender), chapter };
    const bonusItem = hasBonus ? { ...resolveItem(data.bonusItem, gender), chapter } : null;
    const { xp: nextXp, level: nextLevel } = applyXp(xp, level, completionXp(hasBonus));
    // streak：合併日同日內若已完成另一章，第二章不重複 +streak（今日仍算一次靈修）
    const sameDayOtherChapters = dayChapters.filter(c => c !== chapter);
    const sameDayAlreadyDoneToday = sameDayOtherChapters.some(c => completed[chapterKey(c)] === today);
    // 合併日完成第二章判定：本章 + 同日其他章全完成 + 該日章數 >= 2
    const completedAfter = { ...completed, [chapterKey(chapter)]: today };
    const isMergedDayAllDone = dayChapters.length >= 2
      && dayChapters.every(c => completedAfter[chapterKey(c)]);
    return {
      newItem, bonusItem,
      xp: nextXp, level: nextLevel,
      streakInc: sameDayAlreadyDoneToday ? 0 : 1,
      completedKey: chapterKey(chapter),
      isMergedDayAllDone,
    };
  }

  // ── 累積靈修天數（2026-08-27 PR ①：🔥「連續」→「累積」）──────
  // 口徑：completed 各章記錄的完成日期去重後的天數；合併日兩章同日只算 1 天。
  // 不因 streak 中斷歸零（ADR 0001 視覺成長三原則：累計成就不歸零）。
  // 歷史最佳連續天數：completed 完成日期去重排序後的最長連續 run（終點儀式個人段用）
  function bestStreak(completed) {
    const dates = [...new Set(Object.values(completed || {}).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
    let run = 0, best = 0, prev = null;
    dates.forEach(d => {
      run = (prev && (new Date(d) - new Date(prev) === 86400000)) ? run + 1 : 1;
      if (run > best) best = run;
      prev = d;
    });
    return best;
  }
  function totalDevotionDays(completed) {
    const seen = new Set();
    Object.values(completed || {}).forEach(d => { if (/^\d{4}-\d{2}-\d{2}$/.test(d)) seen.add(d); });
    return seen.size;
  }

  // ── 身上裝備的經文（AI 看裝備，2026-08-27 PR ①；2026-12-22 改為只給現行、有出處的經文）────
  // 背包裡的 desc 是領取當時的副本：之後勘誤不會更新，改過名的舊裝備也還留著。
  // 直接把背包的字送出去，AI 會把已勘誤的舊文字當成經文引用。所以這裡只認「來源」，文字一律從現行內容取：
  //   章節裝備 → content.js 該章的基本／默想裝備；初始裝備 → STARTER_ITEMS；稱號 → TITLE_LADDER
  // 部位、名稱、圖示都對得上才算同一件；查不到來源就回空字串（不送），絕不退回背包裡的舊字。
  // 只讀不寫：不會改玩家背包。
  // 現行內容裡已知和 CUNP1 有出入、還沒修的裝備經文（多為着／著、標點；＝舊章基線 scripture-baseline.json 的 FAIL 項）。
  // 畫面照常顯示，但不當成「已核實」送給 AI。修好一件就從這裡刪；test/ai-equipment.test.js 會核對兩邊一致。
  const UNVERIFIED_ITEMS = new Set([
    '11|bonus', '16|base', '23|base', 'COL1|base', 'COL3|base', 'COL4|base', 'COR1_13|bonus', 'COR1_15|bonus',
    'COR1_2|base', 'COR1_2|bonus', 'COR1_3|bonus', 'COR1_5|bonus', 'COR1_9|bonus', 'COR2_13|base', 'COR2_3|base', 'COR2_3|bonus',
    'COR2_5|bonus', 'COR2_7|base', 'COR2_7|bonus', 'GAL2|base', 'GAL4|base', 'PHP2|bonus', 'PHP4|base', 'ROM13|bonus',
    'ROM15|base', 'ROM16|base', 'ROM1|base', 'ROM7|bonus', 'TH1_3|base', 'TH1_3|bonus', 'TH2_1|base', 'TH2_1|bonus',
    'TIM1_4|base', 'TIM1_4|bonus', 'TIM1_6|bonus',
  ]);
  function findCurrentItem(item) {
    if (!item || typeof item !== 'object') return null;
    const same = i => i && i.slot === item.slot && i.name === item.name && i.emoji === item.emoji;
    if (item.slot === 'title') {
      const t = item.chapter === 'title' && TITLE_LADDER.find(x => x.name === item.name);
      return t ? { desc: t.desc, id: '' } : null;
    }
    if (item.chapter === 'starter') {
      const s = [].concat(...Object.values(STARTER_ITEMS)).find(same);
      return s ? { desc: s.desc, id: '' } : null;
    }
    const c = item.chapter == null ? null : getChapterInfo(item.chapter);
    if (!c) return null;
    for (const [field, data] of [['base', c.baseItem], ['bonus', c.bonusItem]]) {
      // 依性別給不同裝備的格式（resolveItem）目前沒有章節使用，仍一併查
      const hit = data && (data.default ? Object.values(data) : [data]).find(same);
      if (hit) return { desc: hit.desc, id: `${c.chapter}|${field}` };
    }
    return null;
  }
  const textOf = f => f && f.desc ? String(f.desc).trim() : '';
  // 這件裝備在現行內容裡是哪一章的哪一件：'NUM9|base'；查不到回空字串。查出處用
  function currentItemId(item) { const f = item && item.slot !== 'title' && findCurrentItem(item); return f ? f.id : ''; }
  // 畫面顯示用：這件裝備現在的經文；查不到來源回空字串
  function currentItemVerse(item) { return textOf(findCurrentItem(item)); }
  // 送 AI 用：再排除已知有出入的
  function verifiedItemVerse(item) {
    const f = findCurrentItem(item);
    return f && UNVERIFIED_ITEMS.has(f.id) ? '' : textOf(f);
  }
  // 回傳目前穿戴裝備的經文字串（去重、去空、最多 4 句），只給經文不給名稱／emoji。
  // 穿戴狀態存的是 emoji（hat/body/item/bg），從背包 items 反查同 slot 同 emoji 的物件；同圖多件時每件的經文都算。
  function equippedVerses({ hat, body, item, bg, title, items }) {
    const worn = { hat, body, hand: item, bg, title };
    const out = [];
    (items || []).forEach(it => {
      if (!it) return;
      const wornVal = it.slot === 'title' ? it.name : it.emoji;   // 稱號以名稱比對（emoji 可能重複）
      if (!wornVal || worn[it.slot] !== wornVal) return;
      const d = verifiedItemVerse(it);
      if (d && !out.includes(d)) out.push(d);
    });
    return out.slice(0, 4);
  }

  // ── 字串 ────────────────────────────────────────────────
  function escapeHtmlMyMsg(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // ── 章節類型（2026-09-11 內容輪換：docs/research-content-variety.md 建議 2、3）──
  // type 欄位選填：'node'＝節點章（領獎畫面多一個里程標記）、'review'＝回顧章（情境題改成「本週哪一幕最貼近你」）。
  // 缺欄或不認得的值一律當一般章，舊內容零感知。
  const CHAPTER_TYPES = ['node', 'review'];
  function chapterType(data) {
    const t = data && data.type;
    return CHAPTER_TYPES.includes(t) ? t : 'normal';
  }
  // 回顧章列出的那幾章：reviewOf 是章節 key 陣列，這裡查表換成 { key, emoji, label }；查不到的 key 略過。
  // completed 傳進來只為了標「已完成」，不改任何 state。
  function reviewChapters(data, completed) {
    const keys = data && Array.isArray(data.reviewOf) ? data.reviewOf : [];
    return keys.map(k => {
      const ch = getChapterInfo(k);
      if (!ch) return null;
      return { key: ch.chapter, emoji: ch.sceneEmoji || '📖', label: chapterLabel(ch.chapter), done: isChapterDoneIn(ch.chapter, completed || {}) };
    }).filter(Boolean);
  }
  // 選項若帶 ref（指回某一章），回該章的場景 emoji，讓回顧章的四格看得出各指哪一幕；沒有 ref 回空字串。
  function choiceEmoji(choice) {
    const ch = choice && choice.ref ? getChapterInfo(choice.ref) : null;
    return ch && ch.sceneEmoji ? ch.sceneEmoji : '';
  }

  // ── 經文互動（2026-10-11 試驗；規格 docs/spec-scripture-interaction-2026-10-11.md）──
  // interact 是獨立欄位、不佔 type：'order'＝把幾幕按經文順序排、'match'＝線索配對。只取代情境題那一格，默想／獎勵不動。
  // 缺欄或不認得的 kind 一律 'none'，舊內容零感知。
  const INTERACT_KINDS = ['order', 'match'];
  function interactKind(data) {
    const k = data && data.interact && data.interact.kind;
    return INTERACT_KINDS.includes(k) ? k : 'none';
  }
  // 固定亂序：同一章所有玩家看到同一個順序（章節 key 當種子），測玩時才對得上話。
  // FNV-1a 把字串變成種子 → mulberry32 出亂數 → Fisher-Yates 洗牌；
  // 洗完若跟原序一模一樣（排序題一開場就排好了）就整列旋轉一格。不改傳入的陣列。
  function seededShuffle(list, key) {
    const str = String(key);
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    const rand = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    if (out.length > 1 && out.every((v, i) => v === list[i])) out.push(out.shift());
    return out;
  }
  // 畫面要的版面：排序題回亂序後的幕；配對題左右兩欄各自亂序（種子加後綴，兩欄不會是同一個排列）。
  // pairs 沒有 id，這裡用索引補 p0、p1…，畫面點選與對照都靠它。
  function interactLayout(data) {
    const kind = interactKind(data);
    if (kind === 'none') return null;
    const it = data.interact;
    if (kind === 'order') return { kind, items: seededShuffle(it.items || [], data.chapter) };
    const pairs = (it.pairs || []).map((p, i) => ({ id: 'p' + i, l: p.l, r: p.r, ref: p.ref }));
    const left = seededShuffle(pairs.map(p => ({ id: p.id, text: p.l })), String(data.chapter) + ':L');
    const shuffled = seededShuffle(pairs.map(p => ({ id: p.id, text: p.r })), String(data.chapter) + ':R');
    // 左右同一橫排剛好是一組＝直接看到答案（2026-10-21 code review 第 8 項；EXO16 原本 4 排有 2 排對上）。
    // 右欄試每一種旋轉、取對上排數最少的：一定找得到 ≤1 排的（通常 0 排），仍是固定亂序。
    const aligned = list => list.filter((x, i) => x.id === left[i].id).length;
    let right = shuffled;
    for (let k = 1; k < shuffled.length && aligned(right) > 0; k++) {
      const rot = shuffled.slice(k).concat(shuffled.slice(0, k));
      if (aligned(rot) < aligned(right)) right = rot;
    }
    // 轉一圈仍有對上（三組時某些亂序轉到哪都剩 1 排，2026-10-23 LEV20 碰到）→ 右欄倒過來再轉一圈。
    // 只在上面找不到 0 排時才走，已是 0 排的章（EXO16 等）排法不變。
    const reversed = shuffled.slice().reverse();
    for (let k = 0; k < reversed.length && aligned(right) > 0; k++) {
      const rot = reversed.slice(k).concat(reversed.slice(0, k));
      if (aligned(rot) < aligned(right)) right = rot;
    }
    return { kind, pairs, left, right };
  }
  // 經文對照：玩家按下「這樣排／這樣連」後、已完成章重看、日記都用這一份。
  // 依經文正確順序列出、每行附節數；只給事實，不打勾不打叉、不算幾個對。沒有 interact 回 null。
  function interactSummary(data) {
    const kind = interactKind(data);
    if (kind === 'none') return null;
    const it = data.interact;
    if (kind === 'order') return { title: '📜 經文裡的一幕', lines: (it.items || []).map(x => ({ text: x.text, ref: x.ref })) };
    return { title: '🔗 經文裡的線索', lines: (it.pairs || []).map(p => ({ text: `${p.l}　—　${p.r}`, ref: p.ref })) };
  }

  // ── 默想暫存佇列（封版藍圖期 1，2026-11-08）────────────────────
  // 默想寫 Firestore 前先存一份在本機，寫成功才刪；失敗或逾時就留著，之後用「同一個 doc id」重送。
  // 這裡只管佇列本身（純資料），讀寫 localStorage 與重送在 app.js。
  //   · 依帳號分開存（key 帶 uid），換帳號不會互相看到、不會送錯人
  //   · 一筆＝{ key: 章節存檔 key, id: reflections 的 doc id, text, ts }；key+id 相同視為同一篇（重送不會變兩筆）
  //   · 默想是悄悄話：佇列只拿來重送，畫面上不顯示
  const REFL_PENDING_MAX = 50;   // 手機最多放幾篇（正常情況幾乎都是 0～1 筆）。滿了由 app.js 當成「手機存不進」，不默默丟掉最舊的（2026-12-27）
  function reflPendingKey(uid) { return `refl_pending_v1:${uid}`; }
  function parseReflPending(raw) {
    let a;
    try { a = JSON.parse(raw || '[]'); } catch (e) { return []; }
    if (!Array.isArray(a)) return [];
    return a.filter(p => p && typeof p.key === 'string' && typeof p.id === 'string' && typeof p.text === 'string' && p.text);
  }
  function addReflPending(list, item) {
    const rest = list.filter(p => !(p.key === item.key && p.id === item.id));
    return rest.concat([item]);
  }
  function removeReflPending(list, key, id) {
    return list.filter(p => !(p.key === key && p.id === id));
  }

  // ── 可靠性修復 R1–R4（2026-12-18）────────────────────────────
  // 四件事各自獨立、不混為一談：
  //   默想保存＝refl_pending（上面）；章節完成紀錄＋統計＝chapter_pending（下面）；
  //   裝備發放＝本機 state.items＋主文件（合併規則 mergeSyncState）；AI 回應＝失敗就用預設文字，不影響前三者。

  // 章節完成紀錄待補送佇列：一章一筆（key 相同就合併），依帳號分開存。
  //   一筆＝{ key, opId, date, timeOfDay, choiceSelected, hasReflection, hasRead,
  //           reflectionText?, mood?, interact?, aiResponse?, aiIsFallback?, statsInc:{欄位:1}, ts, tries }
  //   補送時用交易先查「這章在雲端有沒有紀錄」→ 沒有才建立並加統計（planChapterWrite），所以重送幾次都只算一次。
  const CHAPTER_PENDING_MAX = 200;   // 手機最多放幾筆；多出來的由 app.js 留在這一頁的記憶體，不丟掉舊的（2026-12-27）
  function chapterPendingKey(uid) { return `chapter_pending_v1:${uid}`; }
  function parseChapterPending(raw) {
    let a;
    try { a = JSON.parse(raw || '[]'); } catch (e) { return []; }
    if (!Array.isArray(a)) return [];
    return a.filter(p => p && typeof p.key === 'string' && p.key && typeof p.opId === 'string'
      && typeof p.date === 'string' && p.statsInc && typeof p.statsInc === 'object');
  }
  // 同一章再進佇列（例：本機先無默想完成、之後不可能再完成，但防萬一）→ 保留最早那筆，默想資訊取有的那一份
  function upsertChapterPending(list, entry) {
    const old = list.find(p => p.key === entry.key);
    if (!old) return list.concat([entry]);
    const merged = Object.assign({}, old);
    if (entry.hasReflection && !old.hasReflection) {
      ['hasReflection', 'reflId', 'reflectionText', 'aiResponse', 'aiIsFallback'].forEach(k => { if (entry[k] !== undefined) merged[k] = entry[k]; });
      merged.statsInc = Object.assign({}, old.statsInc, { reflectionCount: 1 });
      merged.opId = entry.opId;   // 換成新的識別碼：舊的那次還在路上，它送達後只能清掉它自己，不能把剛補上默想的這筆一起清掉（2026-12-27）
    }
    return list.map(p => p.key === entry.key ? merged : p);
  }
  function removeChapterPending(list, key, opId) {
    return list.filter(p => !(p.key === key && p.opId === opId));
  }
  // 交易內的決定（R4 防重複）：existing＝雲端 chapters/{key} 目前的資料（沒有就 null）
  //   create  ＝雲端還沒有這章 → 建立紀錄＋統計照 statsInc 加＋profile.totalDays +1
  //   upgrade ＝雲端已有、但當時沒默想，這次有 → 只補默想欄位＋reflectionCount +1
  //   noop    ＝雲端已有（別的裝置、別的分頁或上次補送其實已成功）→ 什麼都不加
  //   wait    ＝知道是哪一篇默想、但還拿不到那篇的文字 → 先不寫、留在待送（2026-12-27）。
  //             先寫的話會變成「有默想但沒有字」，之後又被當成 noop，日記就永遠看不到那一篇
  function planChapterWrite(existing, entry) {
    if (entry.hasReflection && entry.reflId && !entry.reflectionText && !(existing && existing.hasReflection)) return { op: 'wait', chapterData: null, statsInc: {}, profileInc: 0 };
    const RECORD_FIELDS = ['date', 'timeOfDay', 'choiceSelected', 'hasReflection', 'hasRead',
      'reflectionText', 'mood', 'interact', 'aiResponse', 'aiIsFallback'];
    if (!existing) {
      const chapterData = {};
      RECORD_FIELDS.forEach(k => { if (entry[k] !== undefined && entry[k] !== null) chapterData[k] = entry[k]; });
      chapterData.hasReflection = !!entry.hasReflection;
      chapterData.hasRead = !!entry.hasRead;
      return { op: 'create', chapterData, statsInc: Object.assign({}, entry.statsInc), profileInc: 1 };
    }
    if (entry.hasReflection && !existing.hasReflection) {
      const chapterData = { hasReflection: true };
      ['reflectionText', 'aiResponse', 'aiIsFallback'].forEach(k => { if (entry[k] !== undefined && entry[k] !== null) chapterData[k] = entry[k]; });
      return { op: 'upgrade', chapterData, statsInc: { reflectionCount: 1 }, profileInc: 0 };
    }
    return { op: 'noop', chapterData: null, statsInc: {}, profileInc: 0 };
  }

  // 主文件合併（R1/R2/多裝置）：載入雲端時不再整份蓋掉本機，「只會增加」的欄位取聯集。
  //   ★ 只能在「本機資料確定屬於同一個帳號」時呼叫（歸屬判斷在 app.js），否則就是 R3 的跨帳號污染。
  //   completed：聯集，同章兩邊日期不同取較早；rewardClaimed：聯集；items：雲端＋本機多出的（同章同部位同名視為同一件）
  //   xp／level：成對取較高的那一組；streak 取大（多裝置同時各完成一章時可能少算一次，但不會多算）
  //   其他欄位（暱稱、穿戴、稱號…）：雲端為準（同舊行為）
  function itemIdentity(i) {
    if (!i || typeof i !== 'object') return String(i);
    return [i.chapter == null ? '' : String(i.chapter), i.slot || '', i.name || '', i.emoji || ''].join('|');
  }
  function mergeSyncState(local, cloud, fields) {
    const out = Object.assign({}, local);
    fields.forEach(f => { if (cloud[f] !== undefined) out[f] = cloud[f]; });
    let changed = false;
    const lc = local.completed || {}, cc = cloud.completed || {};
    const completed = Object.assign({}, cc);
    Object.keys(lc).forEach(k => {
      if (!(k in completed)) { completed[k] = lc[k]; changed = true; }
      else if (lc[k] && completed[k] && lc[k] < completed[k]) { completed[k] = lc[k]; changed = true; }
    });
    out.completed = completed;
    const rc = Object.assign({}, cloud.rewardClaimed || {});
    Object.keys(local.rewardClaimed || {}).forEach(k => { if (local.rewardClaimed[k] && !rc[k]) { rc[k] = true; changed = true; } });
    out.rewardClaimed = rc;
    const items = Array.isArray(cloud.items) ? cloud.items.slice() : [];
    const seen = new Set(items.map(itemIdentity));
    (Array.isArray(local.items) ? local.items : []).forEach(i => {
      const id = itemIdentity(i);
      if (!seen.has(id)) { items.push(i); seen.add(id); changed = true; }
    });
    out.items = items;
    // 等級與經驗值要成對比：升級後經驗值會回到 10，分開取大會憑空變多（2026-12-22）
    const num = v => Number(v) || 0;
    if (cloud.level === undefined && cloud.xp === undefined) { out.level = local.level; out.xp = local.xp; }
    else if (num(local.level) > num(cloud.level) || (num(local.level) === num(cloud.level) && num(local.xp) > num(cloud.xp))) {
      out.level = local.level; out.xp = local.xp; changed = true;
    }
    if (cloud.streak === undefined) out.streak = local.streak;
    else { out.streak = Math.max(num(local.streak), num(cloud.streak)); if (num(local.streak) > num(cloud.streak)) changed = true; }
    if (local.setup && !cloud.setup) { out.setup = true; changed = true; }
    if (local.rewardClaimedMigrated && !cloud.rewardClaimedMigrated) { out.rewardClaimedMigrated = true; changed = true; }
    return { state: out, changed };
  }

  // 本機進度歸屬（R3）：bible_state 屬於誰。'guest'＝訪客；uid＝該帳號；'legacy'＝改版前留下、不知道是誰
  //   same     ＝本機就是這個帳號的 → 合併雲端
  //   switch   ＝本機是「別的帳號」的 → 先收起來（stash），換成這個帳號自己的那份，絕不帶過去
  //   fromGuest＝本機是訪客的 → 雲端已有進度就用雲端（舊行為），雲端沒有才把訪客進度轉給這個新帳號（舊行為）
  //   fromLegacy＝改版前留下、不知道是誰的 → 同 fromGuest（雲端有進度就以雲端為準＝舊行為，不做聯集合併；
  //              雲端沒有才轉給這個帳號）。這樣升版當天在共用手機登入別的帳號，不會把前一人的進度併進去。
  function ownerAction(owner, uid) {
    if (!uid) return 'signedOut';
    if (owner === uid) return 'same';
    if (owner === 'legacy' || owner == null) return 'fromLegacy';
    if (owner === 'guest') return 'fromGuest';
    return 'switch';
  }

  return {
    chapterKey, getChapter, resetChapterIndex, getChapterInfo, allChapterInfo, registerChapters,
    dateStr, calDateStr, calWeekOfMonth, calWeeksInMonth, timeOfDay, formatThreadTime,
    shouldShowVersionNotice, statHourFlags,
    chapterLabel, chapterFull, bookOfChapter,
    getScheduleChapters, findScheduleDate, isMakeupChapterOn,
    isChapterDoneIn, bookProgress, pickDefaultChapterFrom, dayContentMismatch, todayChapterFor,
    STARTER_ITEMS, starterItems, TITLE_LADDER, titlesForBooks, titlesUnlockedBetween, nextTitle, resolveItem, applyXp, completionXp, computeCompletion, escapeHtmlMyMsg,
    totalDevotionDays, bestStreak, UNVERIFIED_ITEMS, currentItemId, currentItemVerse, verifiedItemVerse, equippedVerses,
    chapterType, reviewChapters, choiceEmoji,
    interactKind, seededShuffle, interactLayout, interactSummary,
    REFL_PENDING_MAX, reflPendingKey, parseReflPending, addReflPending, removeReflPending,
    CHAPTER_PENDING_MAX, chapterPendingKey, parseChapterPending, upsertChapterPending, removeChapterPending, planChapterWrite,
    itemIdentity, mergeSyncState, ownerAction,
  };
});
