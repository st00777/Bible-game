'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { gzipSync } = require('node:zlib');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const app = read('app.js'), html = read('bible-game-v2.html');
const js = read('ui/home/home.js'), css = read('ui/home/home.css'), model = read('ui/home/view-model.js');
const adapter = app.match(/\/\/ ==== HOME ADAPTER START ====[\s\S]*?\/\/ ==== HOME ADAPTER END ====/)[0];

test('① 預設開啟（James 2026-12-31），空掛載點在舊主區前，僅靠兩道開關切換', () => {
  assert.match(adapter, /const HOME_STAGE = 'on';/);
  assert.match(html, /id="main-app"[\s\S]*<div id="home-root" hidden><\/div>\s*<div class="container">/);
  assert.match(html, /body\.home-new:not\(\.focus-mode\) \.container \{ display: none; \}/);
  assert.match(html, /body\.home-new\.focus-mode #home-root \{ display: none; \}/);
  // C2a：閱讀期間新首頁露出、舊畫面藏住；要接在上面兩條後面才蓋得過 focus-mode
  assert.match(html, /body\.home-new\.focus-mode #home-root \{ display: none; \}\nbody\.home-new\.home-reading \.container \{ display: none; \}\nbody\.home-new\.home-reading #home-root:not\(\[hidden\]\) \{ display: block; \}/);
  // 只有提早下載那一段可以提到，它有自己的開關與測試（home-preload.test.js）；其他地方一律不准
  assert.doesNotMatch(html.replace(/<script>\s*\/\/ 新首頁提早下載[\s\S]*?<\/script>/, ''), /(?:ui|img)\/home\//);
  assert.doesNotMatch(adapter, /ui\/reader|track\(|saveState\(|selectChapter\(|openMood|history\./);
  assert.match(app, /function initApp\(\)[\s\S]*?\n  homeSync\(\);\n\}/);
  assert.match(app, /function switchToOwner\(owner\) \{\s*readerUnmount\(\);[^\n]*\n  homeUnmount\('owner'\);/);
  assert.match(app, /auth\.onAuthStateChanged\(async user => \{\s*readerUnmount\(\);[^\n]*\n  homeUnmount\('owner'\);/);
  assert.match(app, /readerUnmount\(\); homeUnmount\('owner'\); if \(_driftHeld/);
  for (const event of ['focus_enter', 'chapter_select', 'question_view']) assert.ok(app.includes("track('" + event + "'"));
});

test('換章與登入擋板都會通知新首頁收掉閱讀畫面', () => {
  assert.match(app, /\n  selectedChapter = ch;\n  restoreReflDraft\(\);\n  syncDayMismatch\(\);[^\n]*\n  if \(typeof homeReadingCheck === 'function'\) homeReadingCheck\(\);\n/);
  assert.match(app, /_lockBehindBusy\(true\);\n  if \(typeof homeReadingCheck === 'function'\) homeReadingCheck\(\);/);
});

test('日期列對齊章節：跨月補讀會換月換週，合併日與同一天不動，沒排程不動', () => {
  const src = app.match(/function calShowChapter\(ch\) \{[\s\S]*?\n\}/)[0];
  const seen = [], w = vm.createContext({
    SCHEDULE: { '2026-12-30': ['NUM17'], '2027-01-01': ['NUM20', 'NUM21'], '2026-08-01': [10] }, _dayBarDate: '2027-01-01',
    getScheduleChapters: d => w.SCHEDULE[d] || [], chapterKey: c => typeof c === 'number' ? 'ACT' + c : c,
    calWeekOfMonth: (y, m, d) => [y, m, d].join('/'), renderCalendar: () => seen.push('cal'),
    updateDayInfoBar(ds, d) { w._dayBarDate = ds; seen.push(ds + '#' + d); },
  });
  vm.runInContext('var calYear, calMonth, calWeek, calSelectedDate;' + src, w);
  w.calShowChapter('NUM21'); w.calShowChapter('DEU9');
  assert.deepEqual(seen, []);
  w.calShowChapter('NUM17');
  assert.deepEqual([w.calYear, w.calMonth, w.calWeek, w.calSelectedDate], [2026, 11, '2026/11/30', '2026-12-30']);
  w.calShowChapter('ACT10'); w.calShowChapter('NUM20');
  assert.deepEqual(seen, ['cal', '2026-12-30#30', 'cal', '2026-08-01#1', 'cal', '2027-01-01#1']);
});

test('模組不接網路、儲存、登入、存檔或原生視窗，不寫經文、不拼 HTML', () => {
  // 此處唯一的 URI 是建立 SVG 節點的命名空間，不發請求。
  const source = js.replace("document.createElementNS('http://www.w3.org/2000/svg', tag)", 'svgNode(tag)');
  assert.doesNotMatch((source + model).replace(/\/\/[^\n]*/g, ''), /fetch\b|XMLHttpRequest|WebSocket|EventSource|sendBeacon|https?:|localStorage|sessionStorage|indexedDB|cookie|firebase|firestore|showModal|innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|\.onclick|\btrack\b|[「」『』]|\d+:\d+/i);
  assert.doesNotMatch(js, /\bstate\b|\b(?:verse|verseRef|reflectionText|aiResponse|currentUser|uid|history\.)\b|試玩|換旅人|七日選章|再\s*\d+\s*天|連續|斷簽/);
  // 唯讀翻譯層可傳入現行文字。封面只有三句經審稿清單列管的引言。
  const copy = [...js.matchAll(/'([^'\n]*[\u3400-\u9fff][^'\n]*)'/g)].map(m => m[1]).filter(t => t.length > 9);
  assert.deepEqual(copy, ['等待和出發，都從抬頭開始。', '在兩次告別之間，會眾和牲畜都喝了水。', '讀到一長串人名，先把手指留在第 53 節。']);
  assert.doesNotMatch(css, /@import|url\(|@font-face/);
});

// C2a-2 的五個檔：和上面同樣嚴。中文一律要在卡片第 5.5 節或章畫文字表裡找得到（EXTRA 是逐句核准的例外）
const FLOW = ['gear-refs.js', 'wear.js', 'flow.js', 'flow.css'];   // C2b：回應、默想、領獎、衣櫃
const PAGES = ['flow-data.js', 'settings.js', 'guide.js', 'pages-data.js', 'pages.js', 'calendar.js', 'pages.css'];   // C2c：月曆、回顧、旅人、日記
const NEW = ['leaves.js', 'art.js', 'read-text.js', 'resume.js', 'entry.css', 'sheets.css'];
const manifest = require('../docs/integration/art-list-v9.json');
const artRows = require('../tools/phase7/art-manifest').active(manifest);
const approved = artRows.filter(r => r.用途 === '章畫')
  .flatMap(r => r.文字.flatMap(t => [t.標題,t.替代文字,t.看畫提示]));
approved.push(manifest.通用圖.替代文字,
  artRows.find(r => r.編號 === 'C3').備註.match(/畫面標「([^」]+)」/)[1],
  artRows.find(r => r.檔名.endsWith('/num9-cloud-pillar.webp')).備註.match(/章畫替代文字改「([^」]+)」/)[1]);
const EXTRA = ['旅人，', '輕裝', '、', '拖動翻頁，放手暫停', '正在翻開…', '已完成', '回顧', '（今天聚焦在這段）'];
test('閱讀用的模組：不接網路、儲存、登入、存檔，不拼 HTML，不夾帶經文與未定稿的字', () => {
  const corpus = read('docs/integration/cards-v9/C2a.md') + approved.join('\n') + EXTRA.join('\n');
  for (const f of NEW) {
    const s = read('ui/home/' + f), code = s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '')
      .replaceAll('http://www.w3.org/2000/svg', '');
    assert.doesNotMatch(code, /fetch\b|XMLHttpRequest|WebSocket|EventSource|sendBeacon|https?:|localStorage|sessionStorage|indexedDB|cookie|firebase|firestore|showModal|innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|\btrack\b|setInterval/i, f);
    assert.doesNotMatch(code, /\bCHAPTERS\b|\bgetChapter\(|\bcurrentUser\b|\buid\b|\bhistory\.|\bstate\.(?:completed|items|name)\b/, f);
    for (const [, , t] of code.matchAll(/(['"`])((?:\\.|(?!\1)[\s\S])*?[\u3400-\u9fff](?:\\.|(?!\1)[\s\S])*?)\1/g))
      for (const part of t.split(/\$\{[^}]*\}/).map(x => x.trim()).filter(x => /[\u3400-\u9fff]/.test(x)))
        assert.ok(corpus.includes(part), f + ' 沒有定稿的字：' + part);
  }
});
test('閱讀用的樣式：限定範圍、不用 !important、減少動態有出口', () => {
  const s = read('ui/home/leaves.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(s, /!important|:root|@import|@font-face|url\(|--(?!jh-|fs-)[a-z]/i);
  const flat = s.replace(/@keyframes\s+jh-[\w-]+\s*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '').replace(/@(?:media|container|supports)[^{]*\{/g, '');
  assert.doesNotMatch(flat, /@keyframes/);
  let n = 0;
  for (const [, group] of flat.matchAll(/([^{}]+)\{/g)) for (const sel of group.split(/,(?![^(]*\))/)) { assert.match(sel.trim(), /^\.jh-root\b/); n++; }
  assert.ok(n > 20);
  if (/animation|transition/.test(s)) assert.match(s, /prefers-reduced-motion/);
});

test('模組私有作用域，瀏覽器載入兩次仍只公開兩個介面', () => {
  const w = vm.createContext({ openFeedback: 1, show: 2, home: 3, days: 4 });
  w.window = w;
  for (let i = 0; i < 2; i++) {
    vm.runInContext(model, w);
    vm.runInContext(js, w);
  }
  assert.deepEqual(Object.keys(w).sort(), ['JourneyHome', 'JourneyHomeModel', 'days', 'home', 'openFeedback', 'show', 'window']);
  assert.deepEqual([w.openFeedback, w.show, w.home, w.days], [1, 2, 3, 4]);
  assert.equal(w.JourneyHome.version, '1');
  assert.ok(Object.isFrozen(w.JourneyHomeModel));
});

test('樣式、變數、動畫隔離，按鈕至少 44px、鍵盤焦點、大小螢幕與字級都有規則', () => {
  assert.doesNotMatch(css, /!important|\*|:root|\b(?:body|html)\b|--(?!jh-)|@keyframes|animation|transition/i);
  const selectors = css.replace(/@(?:media|container)[^{]*\{/g, '').matchAll(/([^{}]+)\{/g);
  let n = 0;
  for (const [, group] of selectors) for (const selector of group.split(',')) {
    assert.match(selector.trim(), /^\.jh-root\b/);
    n++;
  }
  assert.ok(n > 30);
  assert.match(css, /\.jh-root button \{[^}]*min-height: 44px;[^}]*min-width: 44px;/);
  assert.match(css, /button:focus-visible/);
  assert.match(css, /\.jh-root \.jh-bar \{[^}]*position: sticky;[^}]*top: 0;/);
  assert.match(js, /button\('help', '求助'\)/);
  assert.match(css, /orientation: landscape/);
  assert.match(css, /max-width: 350px/);
  assert.match(css, /var\(--jh-size/);
  assert.match(adapter, /setProperty\('--jh-size', 'var\(--fs-body\)'\)/);
});

test('下載預算按位元組計，兩個檔各自 gzip 後相加，封面只准五張，另有改版卡', () => {
  assert.ok(Buffer.byteLength(adapter) <= 13700);   // C2a-2 多接閱讀、心情、接續（卡片第 6 節）；C2c 多接月曆等三頁的開關；C4 多接帶路的收掉與暫停
  assert.ok(gzipSync(read('ui/home/pages-data.js')).length <= 7400);   // C3 多接設定與更新公告；C4 多接教學
  assert.deepEqual(fs.readdirSync(path.join(__dirname, '../ui/home')).filter(f => !FLOW.includes(f) && !PAGES.includes(f)).sort(), ['home.css', 'home.js', 'leaves.css', 'view-model.js', ...NEW].sort());
  const flow = app.match(/const _flowFiles = \{([^}]*)\}/)[1].match(/[\w-]+\.(?:js|css)/g);
  assert.deepEqual(flow.sort(), [...FLOW].sort());   // C2b：讀完往下才載，另外算
  const pages = app.match(/const _pageFiles = \{([^}]*)\}/)[1].match(/[\w-]+\.(?:js|css)/g);
  assert.deepEqual(pages.sort(), [...PAGES.filter(f => f !== 'guide.js'), 'gear-refs.js', 'wear.js', 'art.js', 'leaves.css', 'flow.css'].sort());   // C2c：按了入口才載
  assert.ok(gzipSync(js).length + gzipSync(css).length + ['leaves.css', 'view-model.js', ...NEW].reduce((n, f) => n + gzipSync(read('ui/home/' + f)).length, 0) <= 40000);
  const files = ['avatar', 'arrival', 'dawn', 'icon-census', 'icon-cloud', 'wordmark'].map(f => f + '.webp');
  const dir = path.join(__dirname, '../img/home');
  assert.deepEqual(fs.readdirSync(dir).filter(f => !f.startsWith('.')).sort(), [...files, 'leaf'].sort());
  for (const f of files) {
    const bytes = fs.statSync(path.join(dir, f)).size;
    if (f === 'dawn.webp') assert.equal(bytes, 471092);
    else assert.ok(bytes > 0 && bytes <= 250000, f);
  }
});

test('章畫圖逐張對清單：檔名、大小、指紋都要和素材認定一致，不多不少', () => {
  const list = Object.fromEntries(artRows.filter(r => r.檔名.startsWith('img/home/leaf/'))
    .map(r => [path.basename(r.檔名), [r.大小,r.指紋]])), dir = path.join(__dirname, '../img/home/leaf');
  const clearance = read('docs/integration/art-clearance-2026-12-27.md');
  assert.deepEqual(fs.readdirSync(dir).filter(f => !f.startsWith('.')).sort(), Object.keys(list).sort());
  for (const [f, [size, hash]] of Object.entries(list)) {
    const bytes = fs.readFileSync(path.join(dir, f));
    assert.equal(bytes.length, size, f);
    const pub = path.join(__dirname, '../public/img/home/leaf', f);
    if (fs.existsSync(path.join(__dirname, '../public'))) assert.ok(fs.readFileSync(pub).equals(bytes), 'public/ 的圖和正本不同：' + f);
    assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex').slice(0, 12), hash, f);
    if (f === 'stand0.webp') assert.equal(size,43692);
    else assert.ok(size <= (/^(?:sit|stand)\d/.test(f) ? 40960 : 250000), f);
    const row = clearance.split('\n').find(l => l.includes('/' + f + '`') && l.includes('`' + hash + '`'));
    assert.match(row || '', /\| 是 \|.*James 同意/, f + ' 沒有公開使用認定');
  }
});

test('300 天合成玩家，亂序合併、跨日、裝備、稱號、退役成就照正式資料', () => {
  const w = vm.createContext({ SCHEDULE: {}, CHAPTER_INDEX: [], BOOKS: [] });
  vm.runInContext(read('core.js'), w);
  vm.runInContext(model, w);
  const pairs = [], items = [];
  for (let i = 0; i < 300; i++) {
    const day = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10);
    const chapters = w.SCHEDULE[day] = ['NUM' + (i + 1)];
    if (i === 299) chapters.push('NUM301');
    for (const chapter of chapters) {
      pairs.push([chapter, day]);
      const item = { name: chapter, emoji: 'x', slot: 'hand', desc: '合成文字' };
      items.push({ chapter, ...item });
      w.CHAPTER_INDEX.push({ chapter, baseItem: item });
    }
  }
  w.BOOKS.push({ name: '合成', prefix: 'NUM', key: 'NUM', entries: pairs.map(p => p[0]) });
  const titles = w.titlesForBooks(1);
  items.push(...titles);
  const p = { completed: Object.fromEntries([...pairs].reverse()), items, item: 'x', title: titles[0].name, level: 32, xp: 40 };
  const env = { today: pairs.at(-1)[1], achievements: [{ key: 'old', retired: true }, { key: 'new' }, { key: 'gone', retired: true }], unlockedAt: { old: '2026-03-01' } };
  const v = w.JourneyHomeModel.buildHomeView(p, env);
  assert.equal(v.days, w.totalDevotionDays(p.completed));
  assert.deepEqual([v.days, v.chaptersDone, v.level, v.xp, v.lit], [300, 301, 32, 40, true]);
  assert.equal(v.chapter, w.todayChapterFor(env.today, p.completed));
  assert.deepEqual(Array.from(v.journey), pairs.map(p => p[0]));
  assert.deepEqual(Array.from(v.items, i => i.id), items.map(w.itemIdentity));
  assert.equal(v.outfit.hand.sources.length, 301);
  assert.equal(v.outfit.title.sources[0].name, titles[0].name);
  assert.deepEqual(Array.from(v.achievements, a => [a.key, a.unlockedAt]), [['old', '2026-03-01'], ['new', null]]);
});

test('20px 小油燈共用燈身，未亮沒有火，暖金火焰和微光只在已亮時出現', () => {
  assert.match(css, /\.jh-root \.jh-lamp \{[^}]*width: 20px;[^}]*height: 20px;[^}]*color: #b1a58f;/);
  assert.match(css, /\.jh-root \.jh-flame \{ display: none; \}/);
  assert.match(css, /\.jh-root \.jh-lit \.jh-flame \{[^}]*display: inline;[^}]*filter: drop-shadow\(/);
  assert.doesNotMatch(css, /\.jh-root \.jh-lamp \{[^}]*(?:gradient|shadow)/);
});

test('主鈕依內寬與字級整組換行，小於 16em 隱藏點，書本與文字一起置中', () => {
  assert.match(css, /\.jh-root \.jh-merged \.jh-start \{[^}]*container-type: inline-size;/);
  assert.match(css, /\.jh-root \.jh-start \{[^}]*justify-content: center;/);
  assert.match(css, /\.jh-root \.jh-chapter-action \{[^}]*display: inline-flex;[^}]*align-items: center;/);
  assert.match(css, /\.jh-root \.jh-chapter-action span \{ white-space: nowrap; \}/);
  assert.match(css, /\.jh-root \.jh-separator \{ display: none; \}/);
  assert.match(css, /@container \(min-width: 16em\) \{\s*\.jh-root \.jh-chapter-action \{ flex-wrap: nowrap; \}\s*\.jh-root \.jh-separator \{ display: inline; \}/);
  assert.match(css, /@container \(width < 16em\) \{\s*\.jh-root \.jh-chapter-action \{ flex-direction: column; \}/);
  // 用正式字級和 320px 直向至按鈕寬度上限核對切換點，不模擬瀏覽器字型。
  const main = css.match(/\.jh-root \.jh-merged \.jh-start \{([^}]+)\}/)[1];
  const scale = Number(main.match(/font-size: max\(15px, ([\d.]+)em\)/)[1]);
  const padding = Number(main.match(/padding-inline: (\d+)px/)[1]);
  for (const width of [320, 360, 390, 430, 844]) {
    const inner = Math.min(width - 24, 320) - 2 * (padding + 1);
    assert.ok(inner >= 16 * 16 * scale && inner < 16 * 19 * scale, String(width));
  }
});

test('合併日金邊計入原本 44px 觸控高度，主鈕只調橫向空間與字級', () => {
  const other = css.match(/\.jh-root \.jh-other \{([^}]+)\}/)[1];
  assert.match(other, /border: 1px solid #d2af71;/);
  assert.match(other, /box-sizing: border-box;/);
  assert.match(other, /min-height: 44px;/);
  assert.match(other, /margin-top: 8px;/);
  assert.doesNotMatch(other, /(?:padding|padding-block|margin-bottom):/);
  const main = css.match(/\.jh-root \.jh-merged \.jh-start \{([^}]+)\}/)[1];
  assert.match(main, /width: min\(100%, 320px\)/);
  assert.doesNotMatch(main, /(?:height|margin|padding-block|padding|line-height):/);
  assert.match(css, /\.jh-root \.jh-trail \{[^}]*grid-template-columns: repeat\(3,/);
});
