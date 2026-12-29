// core.js 純邏輯測試（issue #6）
// core.js 讀的內容表（BOOKS / CHAPTERS / SCHEDULE）是 content.js 的全域，測試用小型假表掛到 globalThis。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

globalThis.BOOKS = [
  { key: 'ACT', name: '使徒行傳', shortName: '徒', entries: [1, 2, 3], totalChapters: 3 },
  { key: 'ROM', name: '羅馬書', shortName: '羅', prefix: 'ROM', entries: ['ROM1', 'ROM2'], totalChapters: 2 },
  { key: 'COR1', name: '哥林多前書', shortName: '林前', prefix: 'COR1_', entries: ['COR1_1', 'COR1_2'], totalChapters: 3, merged: { COR1_1: 2 } },
];
globalThis.CHAPTERS = [
  { chapter: 1, sceneEmoji: '✉️', verse: 'v1', baseItem: { emoji: '🧥', name: 'a', slot: 'body' }, bonusItem: { default: { emoji: '🌿', name: 'n' }, m: { emoji: '⚔️', name: 'm' } } },
  { chapter: 2, sceneEmoji: '🔥' },
  { chapter: 'ROM1' }, { chapter: 'ROM2' }, { chapter: 'COR1_1' },
];
globalThis.SCHEDULE = {
  '2026-01-01': [1],
  '2026-01-02': [2, 3],        // 3 沒內容
  '2026-01-05': ['ROM1', 'ROM2'],
  '2026-02-01': ['COR1_1'],
};

const core = require('../core.js');

test('chapterKey / getChapter 三種形態都查得到', () => {
  assert.equal(core.chapterKey(10), 'ACT10');
  assert.equal(core.chapterKey('ROM3'), 'ROM3');
  core.resetChapterIndex();
  assert.equal(core.getChapter(1).verse, 'v1');
  assert.equal(core.getChapter('1').verse, 'v1');
  assert.equal(core.getChapter('ACT1').verse, 'v1');
  assert.equal(core.getChapter('ROM2').chapter, 'ROM2');
  assert.equal(core.getChapter(99), null);
});

test('bookOfChapter：數字／數字字串／字串 key／未知 key', () => {
  assert.equal(core.bookOfChapter(2).key, 'ACT');
  assert.equal(core.bookOfChapter('2').key, 'ACT');     // 日記 legacy 數字字串 key
  assert.equal(core.bookOfChapter('ACT1').key, 'ACT');
  assert.equal(core.bookOfChapter('ROM2').key, 'ROM');
  assert.equal(core.bookOfChapter('EPH9'), null);       // 假表沒有的書卷
  assert.equal(core.bookOfChapter('migrated'), null);   // 魔法 key 不炸
});

test('applyXp：加點／封頂升級回 10', () => {
  assert.deepEqual(core.applyXp(10, 1, 15), { xp: 25, level: 1 });
  assert.deepEqual(core.applyXp(90, 1, 15), { xp: 10, level: 2 });   // 105→封頂 100→升級回 10
  assert.deepEqual(core.applyXp(65, 3, 35), { xp: 10, level: 4 });
  assert.deepEqual(core.applyXp(64, 3, 35), { xp: 99, level: 3 });
});

test('bestStreak：最長連續 run', () => {
  assert.equal(core.bestStreak({}), 0);
  assert.equal(core.bestStreak({ a: '2026-01-01' }), 1);
  assert.equal(core.bestStreak({ a: '2026-01-01', b: '2026-01-02', c: '2026-01-04' }), 2);
  assert.equal(core.bestStreak({ a: '2026-01-01', b: '2026-01-01', c: '2026-01-02' }), 2);  // 合併日同日去重
});

test('shouldShowVersionNotice / statHourFlags', () => {
  assert.equal(core.shouldShowVersionNotice(null, '2026.08.31', false), true);    // 新裝置
  assert.equal(core.shouldShowVersionNotice('2026.08.30', '2026.08.31', false), true);
  assert.equal(core.shouldShowVersionNotice('2026.08.30', '2026.08.31', true), false);  // suppress 不彈
  assert.equal(core.shouldShowVersionNotice('2026.08.31', '2026.08.31', false), false); // 已看過
  assert.deepEqual(core.statHourFlags(5),  { morning: true,  night: false });
  assert.deepEqual(core.statHourFlags(9),  { morning: false, night: false });
  assert.deepEqual(core.statHourFlags(22), { morning: false, night: true });
  assert.deepEqual(core.statHourFlags(4),  { morning: false, night: true });
});

test('日期／日曆算術', () => {
  assert.equal(core.dateStr(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(core.calDateStr(2026, 0, 5), '2026-01-05');
  // 2026-01-01 是週四：1 日在第 0 週、4 日（週日）第 1 週；一月跨 5 週
  assert.equal(core.calWeekOfMonth(2026, 0, 1), 0);
  assert.equal(core.calWeekOfMonth(2026, 0, 4), 1);
  assert.equal(core.calWeeksInMonth(2026, 0), 5);
  assert.equal(core.calWeeksInMonth(2026, 1), 4);   // 2026-02：28 天、1 日週日 → 4 週
  assert.equal(core.formatThreadTime(new Date(2026, 7, 23, 9, 5)), '2026/08/23 09:05');
});

test('timeOfDay 四段', () => {
  assert.equal(core.timeOfDay(5), 'morning');
  assert.equal(core.timeOfDay(11), 'morning');
  assert.equal(core.timeOfDay(12), 'afternoon');
  assert.equal(core.timeOfDay(18), 'evening');
  assert.equal(core.timeOfDay(22), 'night');
  assert.equal(core.timeOfDay(3), 'night');
});

test('chapterLabel / chapterFull', () => {
  assert.equal(core.chapterLabel(10), '徒10');
  assert.equal(core.chapterLabel('COR1_2'), '林前2');
  assert.equal(core.chapterLabel('ZZZ9'), 'ZZZ9');
  assert.equal(core.chapterFull(3), '使徒行傳 第3章');
  assert.equal(core.chapterFull('ROM1'), '羅馬書 第1章');
});

test('排程查詢與補讀判定', () => {
  assert.deepEqual(core.getScheduleChapters('2026-01-02'), [2, 3]);
  assert.deepEqual(core.getScheduleChapters('2030-01-01'), []);
  assert.equal(core.findScheduleDate('ROM2'), '2026-01-05');
  assert.equal(core.findScheduleDate('NOPE'), null);
  assert.equal(core.isMakeupChapterOn(1, '2026-01-02'), true);
  assert.equal(core.isMakeupChapterOn(1, '2026-01-01'), false);
  assert.equal(core.isMakeupChapterOn('UNSCHEDULED', '2026-12-31'), false);
});

test('bookProgress：一律 entries 當分母（mergedActive/merged 已退役，殘留欄位被忽略）', () => {
  const completed = { ACT1: '2026-01-01', COR1_1: '2026-02-01' };
  assert.deepEqual(core.bookProgress(globalThis.BOOKS[0], completed), { done: 1, total: 3, complete: false });
  assert.deepEqual(core.bookProgress(globalThis.BOOKS[1], completed), { done: 0, total: 2, complete: false });
  assert.deepEqual(core.bookProgress(globalThis.BOOKS[2], completed), { done: 1, total: 2, complete: false });  // merged 倍數殘留被忽略
});

test('dayContentMismatch：選的那天有可以讀的章、但下面載入的不是其中一章才算不相符', () => {
  assert.equal(core.dayContentMismatch(['ROM1'], 'ROM2'), true);            // 選了別天：不相符
  assert.equal(core.dayContentMismatch(['ROM1'], 'ROM1'), false);           // 同一章
  assert.equal(core.dayContentMismatch(['ROM1', 'ROM2'], 'ROM2'), false);   // 合併日：載入的是其中一章
  assert.equal(core.dayContentMismatch(['ROM1', 'ROM2'], 'COR1_1'), true);  // 合併日：兩章都不是
  assert.equal(core.dayContentMismatch([2], '2'), false);                   // 使徒行傳數字與字串混用，視為同一章
  assert.equal(core.dayContentMismatch(['2'], 2), false);
  assert.equal(core.dayContentMismatch([1], 2), true);
  assert.equal(core.dayContentMismatch([], 'ROM1'), false);                 // 那天沒有可以讀的章：維持原樣
  assert.equal(core.dayContentMismatch(null, 'ROM1'), false);
  assert.equal(core.dayContentMismatch(['ROM1'], null), false);             // 還沒載入任何章
  assert.equal(core.dayContentMismatch(['ROM1'], ''), false);
});

test('pickDefaultChapterFrom：先挑第一個未完成且有內容；全完成回第一個有內容；沒內容回 null', () => {
  assert.equal(core.pickDefaultChapterFrom([2, 3], {}), 2);
  assert.equal(core.pickDefaultChapterFrom([2, 3], { ACT2: 'x' }), 2);     // 3 沒內容 → 重讀模式回 2
  assert.equal(core.pickDefaultChapterFrom([3], {}), null);
  assert.equal(core.pickDefaultChapterFrom([], {}), null);
  assert.equal(core.pickDefaultChapterFrom(['ROM1', 'ROM2'], { ROM1: 'x' }), 'ROM2');
});

test('todayChapterFor：今天有就今天；沒有退回最近過去日；再沒有回第一章', () => {
  assert.equal(core.todayChapterFor('2026-01-05', {}), 'ROM1');
  assert.equal(core.todayChapterFor('2026-01-20', {}), 'ROM1');                 // 最近過去日 01-05
  assert.equal(core.todayChapterFor('2026-01-20', { ROM1: 'x' }), 'ROM2');
  assert.equal(core.todayChapterFor('2025-12-01', {}), 1);                      // 沒有任何過去日 → CHAPTERS[0]
});

test('稱號梯：titlesForBooks 累計、titlesUnlockedBetween 只回區間、nextTitle 到頂 null', () => {
  assert.deepEqual(core.titlesForBooks(0), []);
  assert.deepEqual(core.titlesForBooks(3).map(t => t.name), ['啟程者', '客旅']);
  assert.ok(core.titlesForBooks(1).every(t => t.slot === 'title' && t.chapter === 'title'));
  assert.deepEqual(core.titlesUnlockedBetween(2, 6).map(t => t.name), ['客旅', '同行者']);
  assert.deepEqual(core.titlesUnlockedBetween(3, 3), []);
  assert.equal(core.nextTitle(23).name, '守望者');
  assert.equal(core.nextTitle(66), null);
  assert.equal(core.TITLE_LADDER.length, 9);
  core.TITLE_LADDER.forEach(t => assert.match(t.desc, /^「.+」$/));
});

test('resolveItem 依性別、無 default 原樣回', () => {
  assert.equal(core.resolveItem(null, 'm'), null);
  assert.deepEqual(core.resolveItem({ emoji: '🧥' }, 'f'), { emoji: '🧥' });
  const it = { default: { emoji: 'd' }, m: { emoji: 'm' } };
  assert.deepEqual(core.resolveItem(it, 'm'), { emoji: 'm' });
  assert.deepEqual(core.resolveItem(it, 'f'), { emoji: 'd' });
});

test('computeCompletion：xp／升級／streak／合併日', () => {
  const data = globalThis.CHAPTERS[0];
  const base = { data, chapter: 1, gender: 'm', xp: 10, level: 1, completed: {}, dayChapters: [1], today: '2026-01-01' };
  let r = core.computeCompletion({ ...base, hasBonus: false });
  assert.equal(r.xp, 30); assert.equal(r.level, 1); assert.equal(r.streakInc, 1);
  assert.equal(r.completedKey, 'ACT1'); assert.equal(r.bonusItem, null); assert.equal(r.isMergedDayAllDone, false);
  assert.deepEqual(r.newItem, { emoji: '🧥', name: 'a', slot: 'body', chapter: 1 });
  // 有默想 +35，90+35 封頂 → 升級回 10
  r = core.computeCompletion({ ...base, hasBonus: true, xp: 90 });
  assert.equal(r.xp, 10); assert.equal(r.level, 2);
  assert.deepEqual(r.bonusItem, { emoji: '⚔️', name: 'm', chapter: 1 });
  // 合併日：同日另一章今天已完成 → streak 不加、合併日全完成
  r = core.computeCompletion({ ...base, hasBonus: false, dayChapters: [1, 2], completed: { ACT2: '2026-01-01' } });
  assert.equal(r.streakInc, 0); assert.equal(r.isMergedDayAllDone, true);
  // 同日另一章是「以前」完成的 → streak 照加
  r = core.computeCompletion({ ...base, hasBonus: false, dayChapters: [1, 2], completed: { ACT2: '2025-12-31' } });
  assert.equal(r.streakInc, 1); assert.equal(r.isMergedDayAllDone, true);
});

test('totalDevotionDays：日期去重、合併日同日算 1、忽略非日期值', () => {
  assert.equal(core.totalDevotionDays({}), 0);
  assert.equal(core.totalDevotionDays(undefined), 0);
  assert.equal(core.totalDevotionDays({ ACT1: '2026-01-01', ROM1: '2026-01-05', ROM2: '2026-01-05', migrated: true, X: 'bad' }), 2);
});

test('starterItems：發放的欄位與舊版相同（不把 ref 帶進玩家背包）；沒設定性別用 n', () => {
  for (const g of ['m', 'f', 'n']) core.starterItems(g).forEach(i => {
    assert.deepEqual(Object.keys(i).sort(), ['chapter', 'desc', 'emoji', 'name', 'slot']);
    assert.equal(i.chapter, 'starter');
  });
  assert.deepEqual(core.starterItems(undefined), core.starterItems('n'));
  // 背包識別（部位＋名稱＋圖示）不能改，否則舊玩家對不到自己的初始裝備
  assert.deepEqual(['m', 'f', 'n'].flatMap(g => core.starterItems(g)).map(core.itemIdentity),
    ['starter|body|先知的斗篷|🧥', 'starter|hand|屬靈的寶劍|⚔️', 'starter|body|服事的外袍|👘', 'starter|hand|代禱的燈台|🕯️', 'starter|body|旅人的外衣|🌿']);
});

test('escapeHtmlMyMsg', () => {
  assert.equal(core.escapeHtmlMyMsg(`<a href="x">&'</a>`), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
});

test('章節類型：chapterType 缺欄／怪值當一般章；reviewChapters 查表帶 done、略過查不到的；choiceEmoji 只在 ref 查得到時回 emoji', () => {
  assert.equal(core.chapterType({}), 'normal');
  assert.equal(core.chapterType({ type: 'bonus' }), 'normal');
  assert.equal(core.chapterType({ type: 'node' }), 'node');
  assert.equal(core.chapterType({ type: 'review' }), 'review');
  const list = core.reviewChapters({ type: 'review', reviewOf: [1, 2, 'NOPE'] }, { ACT1: true });
  assert.deepEqual(list.map(r => [r.key, r.emoji, r.label, r.done]), [[1, '✉️', '徒1', true], [2, '🔥', '徒2', false]]);
  assert.deepEqual(core.reviewChapters({}, {}), []);
  assert.equal(core.choiceEmoji({ k: 'A', text: 'a', ref: 2 }), '🔥');
  assert.equal(core.choiceEmoji({ k: 'A', text: 'a', ref: 'ROM1' }), '');   // 有章但沒 sceneEmoji
  assert.equal(core.choiceEmoji({ k: 'A', text: 'a' }), '');
});

test('app.js 不再自己定義已搬走的函式，HTML 仍載入 core.js（2026-09-01 D2：主邏輯移居 app.js）', () => {
  const html = fs.readFileSync(path.join(ROOT, 'bible-game-v2.html'), 'utf8');
  const appjs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const { siteFiles, source, generate } = require('../scripts/build-content.js');
  const built = siteFiles(generate(source())).get('bible-game-v2.html').toString();
  const hash = require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'core.js'))).digest('hex').slice(0, 10);
  for (const page of [html, built]) {
    assert.deepEqual(page.match(/<script [^>]*src="core\.js[^"]*"[^>]*>/g), ['<script src="core.js?v=' + hash + '">']);
  }
  assert.ok(html.indexOf('src="core.js?') < html.indexOf('src="content.js"'));
  assert.ok(built.indexOf('src="core.js?') < built.indexOf('src="content/index.js?'));
  for (const fn of Object.keys(core)) {
    if (fn === 'resetChapterIndex') continue;
    assert.ok(!new RegExp(`^function ${fn}\\s*\\(`, 'm').test(appjs), `app.js 仍定義 ${fn}`);
  }
  // 薄包裝還在（名字是 onclick／其他函式的公開介面，不能消失）
  for (const wrapper of ['todayStr', 'getTimeOfDay', 'isMakeupChapter', 'getBookProgress', 'isChapterDone', 'pickDefaultChapter', 'getTodayChapter', 'calIsToday', 'resetSessionState']) {
    assert.ok(new RegExp(`^function ${wrapper}\\s*\\(`, 'm').test(appjs), `app.js 缺薄包裝 ${wrapper}`);
  }
});

// ── 經文互動（2026-10-11 試驗）────────────────────────────────
const ORDER_CH = { chapter: 'EXO14', interact: { kind: 'order', prompt: 'p', hint: 'h', doneText: 'd', skipText: 's',
  items: [{ id: 'a', text: 'A', ref: '14:2' }, { id: 'b', text: 'B', ref: '14:7' }, { id: 'c', text: 'C', ref: '14:10' }, { id: 'd', text: 'D', ref: '14:13' }] } };
const MATCH_CH = { chapter: 'EXO15', interact: { kind: 'match', prompt: 'p', hint: 'h', doneText: 'd', skipText: 's',
  pairs: [{ l: 'L1', r: 'R1', ref: '15:1' }, { l: 'L2', r: 'R2', ref: '15:2' }, { l: 'L3', r: 'R3', ref: '15:3' }] } };

test('interactKind：缺欄／不認得的 kind 回 none，order／match 原樣', () => {
  assert.equal(core.interactKind(null), 'none');
  assert.equal(core.interactKind({ chapter: 1 }), 'none');
  assert.equal(core.interactKind({ interact: { kind: 'quiz' } }), 'none');
  assert.equal(core.interactKind(ORDER_CH), 'order');
  assert.equal(core.interactKind(MATCH_CH), 'match');
});

test('seededShuffle：同種子同結果、是原列表的排列、不等於原序、不改原陣列', () => {
  const src = ['a', 'b', 'c', 'd', 'e', 'f'];
  const x = core.seededShuffle(src, 'EXO14');
  const y = core.seededShuffle(src, 'EXO14');
  assert.deepEqual(x, y);
  assert.deepEqual([...x].sort(), src);
  assert.notDeepEqual(x, src);
  assert.deepEqual(src, ['a', 'b', 'c', 'd', 'e', 'f']);
  // 兩個元素也保證不等於原序（洗到原序時旋轉一格）
  for (const k of ['A', 'B', 'C', 'GEN1', 'EXO14', 'COR1_2']) assert.deepEqual(core.seededShuffle([1, 2], k), [2, 1]);
  assert.deepEqual(core.seededShuffle([], 'k'), []);
  assert.deepEqual(core.seededShuffle(['only'], 'k'), ['only']);
});

test('interactLayout：排序題亂序但 id 齊；配對題左右各自亂序、id 集合相同；一般章回 null', () => {
  assert.equal(core.interactLayout({ chapter: 1 }), null);
  const o = core.interactLayout(ORDER_CH);
  assert.equal(o.kind, 'order');
  assert.deepEqual(o.items.map(i => i.id).sort(), ['a', 'b', 'c', 'd']);
  assert.notDeepEqual(o.items.map(i => i.id), ['a', 'b', 'c', 'd']);
  const m = core.interactLayout(MATCH_CH);
  assert.equal(m.kind, 'match');
  assert.deepEqual(m.pairs.map(p => p.id), ['p0', 'p1', 'p2']);
  assert.deepEqual(m.left.map(p => p.id).sort(), ['p0', 'p1', 'p2']);
  assert.deepEqual(m.right.map(p => p.id).sort(), ['p0', 'p1', 'p2']);
  assert.equal(m.left.find(p => p.id === 'p1').text, 'L2');
  assert.equal(m.right.find(p => p.id === 'p1').text, 'R2');
});

test('interactLayout：配對題同一橫排左右剛好一組的最多 1 排（對上＝直接看到答案）', () => {
  const alignedRows = m => m.left.filter((x, i) => x.id === m.right[i].id).length;
  const pairsOf = n => Array.from({ length: n }, (_, i) => ({ l: 'L' + i, r: 'R' + i, ref: '1:' + i }));
  for (const n of [2, 3, 4, 5]) {
    for (const ch of ['EXO14', 'EXO16', 'EXO18', 'GEN1', 'LEV19', 'A', 'B', 'C']) {
      const m = core.interactLayout({ chapter: ch, interact: { kind: 'match', pairs: pairsOf(n) } });
      assert.ok(alignedRows(m) <= 1, `${ch} ${n} 組對上 ${alignedRows(m)} 排`);
      assert.deepEqual(m.right.map(p => p.id).sort(), m.left.map(p => p.id).sort());
    }
  }
  // 真內容裡每個配對章也守一次
  const { CHAPTERS: real } = require('../scripts/validate-content.js').loadContent(path.join(ROOT, 'content.js'));
  const matchChs = real.filter(ch => core.interactKind(ch) === 'match');
  assert.ok(matchChs.length > 0, '真內容至少有一個配對章');
  for (const ch of matchChs) {
    const m = core.interactLayout(ch);
    assert.equal(alignedRows(m), 0, String(ch.chapter));
  }
});

test('interactSummary：依經文順序列出、每行附 ref；一般章回 null', () => {
  assert.equal(core.interactSummary({ chapter: 1 }), null);
  const o = core.interactSummary(ORDER_CH);
  assert.equal(o.title, '📜 經文裡的一幕');
  assert.deepEqual(o.lines, [{ text: 'A', ref: '14:2' }, { text: 'B', ref: '14:7' }, { text: 'C', ref: '14:10' }, { text: 'D', ref: '14:13' }]);
  const m = core.interactSummary(MATCH_CH);
  assert.equal(m.title, '🔗 經文裡的線索');
  assert.equal(m.lines.length, 3);
  assert.equal(m.lines[0].ref, '15:1');
  assert.ok(m.lines[0].text.includes('L1') && m.lines[0].text.includes('R1'));
});

// 2026-10-16 code review：卡片 id 走 data 屬性＋事件委派，不再塞進 onclick 字串（id 含撇號會把 handler 弄斷）
test('app.js 互動卡片：不把 id 塞進 onclick，改 data-ia／data-id 委派', () => {
  const appjs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.ok(!/onclick="interact(Pick|Unpick|MatchTap)\(/.test(appjs), 'app.js 仍把卡片 id 塞進 onclick');
  for (const kind of ['pick', 'unpick', 'match']) assert.ok(appjs.includes(`data-ia="${kind}"`), `缺 data-ia="${kind}"`);
  assert.ok(appjs.includes(`button[data-ia]`), '缺委派監聽');
});

// 默想暫存佇列（封版藍圖期 1，2026-11-08）
test('默想暫存：依帳號分 key、壞資料讀成空陣列', () => {
  assert.notEqual(core.reflPendingKey('A'), core.reflPendingKey('B'));
  assert.deepEqual(core.parseReflPending(null), []);
  assert.deepEqual(core.parseReflPending('不是JSON'), []);
  assert.deepEqual(core.parseReflPending('{"a":1}'), []);
  assert.deepEqual(core.parseReflPending('[{"key":"NUM1","id":"1","text":""},{"key":"NUM1"}]'), []);
});

test('默想暫存：同章同 id 重存只留一筆、不同 id 各自保留、刪除只刪那一筆', () => {
  let q = [];
  q = core.addReflPending(q, { key: 'NUM1', id: '100', text: 'a', ts: 1 });
  q = core.addReflPending(q, { key: 'NUM1', id: '100', text: 'a', ts: 2 });
  assert.equal(q.length, 1);
  q = core.addReflPending(q, { key: 'NUM1', id: '200', text: 'b', ts: 3 });
  q = core.addReflPending(q, { key: 'NUM2', id: '100', text: 'c', ts: 4 });
  assert.equal(q.length, 3);
  q = core.removeReflPending(q, 'NUM1', '100');
  assert.deepEqual(q.map(p => p.text), ['b', 'c']);
  assert.deepEqual(core.parseReflPending(JSON.stringify(q)), q);
});

// ── 可靠性修復 R1–R4（2026-12-18）──────────────────────────────
const SF = ['setup','name','gender','level','xp','streak','hat','body','item','bg','title','items','completed','rewardClaimed','rewardClaimedMigrated'];
const it1 = { emoji: '🪔', name: '燈', slot: 'hand', chapter: 'NUM4' };
const it2 = { emoji: '📜', name: '卷', slot: 'body', chapter: 'NUM5' };

test('mergeSyncState：本機多完成的章（雲端寫入失敗）會保留，並標 changed', () => {
  const local = { setup: true, name: '甲', xp: 40, level: 1, streak: 2, items: [it1, it2], completed: { NUM4: '2026-12-17', NUM5: '2026-12-18' }, rewardClaimed: { NUM4: true, NUM5: true } };
  const cloud = { setup: true, name: '甲', xp: 25, level: 1, streak: 1, items: [it1], completed: { NUM4: '2026-12-17' }, rewardClaimed: { NUM4: true } };
  const m = core.mergeSyncState(local, cloud, SF);
  assert.equal(m.changed, true);
  assert.deepEqual(Object.keys(m.state.completed).sort(), ['NUM4', 'NUM5']);
  assert.equal(m.state.items.length, 2);
  assert.equal(m.state.xp, 40);
  assert.equal(m.state.streak, 2);
  assert.equal(m.state.rewardClaimed.NUM5, true);
});
test('mergeSyncState：等級與經驗值成對取較高的一組，不會憑空變多', () => {
  const F = ['level', 'xp', 'streak', 'completed', 'items'];
  const m = (l, c) => { const r = core.mergeSyncState({ ...l, completed: {}, items: [] }, { ...c, completed: {}, items: [] }, F); return [r.state.level, r.state.xp, r.changed]; };
  assert.deepEqual(m({ level: 2, xp: 10 }, { level: 1, xp: 85 }), [2, 10, true]);
  assert.deepEqual(m({ level: 1, xp: 85 }, { level: 2, xp: 10 }), [2, 10, false]);
  assert.deepEqual(m({ level: 1, xp: 45 }, { level: 1, xp: 30 }), [1, 45, true]);
  assert.deepEqual(m({ level: 1, xp: 30 }, {}), [1, 30, false]);
});

test('mergeSyncState：雲端較新（別台裝置）→ 取雲端，不標 changed；同件裝備不重複', () => {
  const local = { setup: true, xp: 25, level: 1, streak: 1, items: [it1], completed: { NUM4: '2026-12-17' }, rewardClaimed: { NUM4: true } };
  const cloud = { setup: true, xp: 40, level: 1, streak: 2, items: [Object.assign({}, it1), it2], completed: { NUM4: '2026-12-17', NUM5: '2026-12-18' }, rewardClaimed: { NUM4: true, NUM5: true } };
  const m = core.mergeSyncState(local, cloud, SF);
  assert.equal(m.changed, false);
  assert.equal(m.state.items.length, 2);
  assert.equal(m.state.xp, 40);
});
test('mergeSyncState：同章兩邊日期不同取較早；暱稱等其他欄位以雲端為準', () => {
  const m = core.mergeSyncState({ name: '本機', completed: { A: '2026-12-10' }, items: [] }, { name: '雲端', completed: { A: '2026-12-12' }, items: [] }, SF);
  assert.equal(m.state.completed.A, '2026-12-10');
  assert.equal(m.state.name, '雲端');
});

test('planChapterWrite：雲端沒有 → create，統計照加、profile +1', () => {
  const e = { key: 'NUM4', opId: 'x', date: '2026-12-18', hasReflection: true, hasRead: false, reflectionText: 't', statsInc: { totalDays: 1, reflectionCount: 1 } };
  const p = core.planChapterWrite(null, e);
  assert.equal(p.op, 'create');
  assert.deepEqual(p.statsInc, { totalDays: 1, reflectionCount: 1 });
  assert.equal(p.profileInc, 1);
  assert.equal(p.chapterData.reflectionText, 't');
  assert.equal('statsInc' in p.chapterData, false);
});
test('planChapterWrite：雲端已有（重送、別分頁、別裝置）→ noop，不重複加（R4）', () => {
  const e = { key: 'NUM4', opId: 'x', date: '2026-12-18', hasReflection: false, statsInc: { totalDays: 1 } };
  const p = core.planChapterWrite({ date: '2026-12-18', hasReflection: false }, e);
  assert.equal(p.op, 'noop');
  assert.deepEqual(p.statsInc, {});
  assert.equal(p.profileInc, 0);
});
test('planChapterWrite：雲端已有但沒默想、這次有 → upgrade，只加 reflectionCount', () => {
  const e = { key: 'NUM4', opId: 'x', date: '2026-12-18', hasReflection: true, reflectionText: 't', statsInc: { totalDays: 1, reflectionCount: 1 } };
  const p = core.planChapterWrite({ hasReflection: false }, e);
  assert.equal(p.op, 'upgrade');
  assert.deepEqual(p.statsInc, { reflectionCount: 1 });
  assert.equal(p.profileInc, 0);
});

test('planChapterWrite：知道是哪一篇默想但文字還沒到 → wait，不建立「有默想但沒有字」的紀錄', () => {
  const e = { key: 'NUM4', opId: 'x', date: 'd', hasReflection: true, reflId: 'r1', statsInc: { totalDays: 1, reflectionCount: 1 } };
  for (const existing of [null, { hasReflection: false }]) { const p = core.planChapterWrite(existing, e); assert.equal(p.op, 'wait'); assert.deepEqual([p.chapterData, p.statsInc, p.profileInc], [null, {}, 0]); }
  assert.equal(core.planChapterWrite(null, { ...e, reflectionText: '到了' }).op, 'create');
  assert.equal(core.planChapterWrite({ hasReflection: false }, { ...e, reflectionText: '到了' }).op, 'upgrade');
  assert.equal(core.planChapterWrite({ hasReflection: true, reflectionText: '先到的' }, e).op, 'noop', '別支手機那篇先到：不蓋、也不一直重試');
  assert.equal(core.planChapterWrite(null, { ...e, reflId: undefined }).op, 'create', '改版前留下、沒記是哪一篇的舊待送：照舊送出，不會卡住');
});
test('待送滿了：純規則不丟掉任何一筆（要不要放手機由 app.js 決定）', () => {
  let q = Array.from({ length: core.REFL_PENDING_MAX }, (_, i) => ({ key: 'NUM1', id: String(i), text: 't', ts: 1 }));
  assert.equal(core.addReflPending(q, { key: 'NUM2', id: 'x', text: 'n', ts: 2 }).length, core.REFL_PENDING_MAX + 1);
  assert.equal(core.addReflPending(q, { ...q[0], ts: 9 }).length, core.REFL_PENDING_MAX, '同一篇重存不算新增');
  let c = Array.from({ length: core.CHAPTER_PENDING_MAX }, (_, i) => ({ key: 'K' + i, opId: 'o' + i, date: 'd', statsInc: { totalDays: 1 } }));
  c = core.upsertChapterPending(c, { key: 'NEW', opId: 'n', date: 'd', statsInc: { totalDays: 1 } });
  assert.equal(c.length, core.CHAPTER_PENDING_MAX + 1); assert.equal(c[0].key, 'K0');
});

test('chapter_pending：同章只留一筆、依帳號分 key、可移除；壞資料讀成空', () => {
  assert.notEqual(core.chapterPendingKey('A'), core.chapterPendingKey('B'));
  const a = { key: 'NUM4', opId: '1', date: 'd', hasReflection: false, statsInc: { totalDays: 1 } };
  const b = { key: 'NUM4', opId: '2', date: 'd', hasReflection: true, reflId: 'r1', statsInc: { totalDays: 1, reflectionCount: 1 } };
  let l = core.upsertChapterPending([], a);
  l = core.upsertChapterPending(l, b);
  assert.equal(l.length, 1);
  assert.equal(l[0].reflId, 'r1');                 // 只記是哪一篇默想
  assert.equal(l[0].reflectionText, undefined);    // 不存正文（正文只在默想佇列／雲端）
  assert.equal(l[0].opId, '2');                    // 補上默想就換新的識別碼：舊的那次送達後清不到這一筆（2026-12-27）
  assert.equal(core.removeChapterPending(l, 'NUM4', '1').length, 1);
  assert.equal(l[0].hasReflection, true);
  assert.equal(l[0].statsInc.reflectionCount, 1);
  assert.equal(core.removeChapterPending(l, 'NUM4', '2').length, 0);
  assert.deepEqual(core.parseChapterPending('not json'), []);
  assert.deepEqual(core.parseChapterPending(JSON.stringify([{ key: 'x' }])), []);
});

test('ownerAction：同帳號＝same、舊資料＝fromLegacy、訪客＝fromGuest、別人＝switch、登出＝signedOut', () => {
  assert.equal(core.ownerAction('U1', 'U1'), 'same');
  assert.equal(core.ownerAction('legacy', 'U1'), 'fromLegacy');
  assert.equal(core.ownerAction('guest', 'U1'), 'fromGuest');
  assert.equal(core.ownerAction('U2', 'U1'), 'switch');
  assert.equal(core.ownerAction('U1', null), 'signedOut');
});
