// 民數記 → 申命記換書日回歸（2027-01-15 民 36 → 01-16 申 1；James 2026-12-22 要求）
// ① 進度檔 2027 起的每一天都和教會官方進度相同、日期不斷
// ② 申命記一排進來，1/16 就必須是申 1，而且書卷、內容、連結、導讀都齊（缺一樣就不過，擋住半套上線）
// ③ 用合成的申命記章節實際跑選章、標題、補讀、完走，確認換書當天的行為
// 正式的申命記內容寫好後不必改這支：③ 會自動改用真內容。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const OFFICIAL = JSON.parse(read('docs/reading-schedule-2027-keys.json'));
const OFFICIAL_ZH = JSON.parse(read('docs/reading-schedule-2027.json'));
const plain = v => JSON.parse(JSON.stringify(v));

function load() {
  const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
  for (const f of ['schedule.js', 'content.js', 'core.js']) vm.runInContext(read(f), ctx, { filename: f });
  ctx.run = src => vm.runInContext(src, ctx);
  return ctx;
}
// 補上還沒有正式內容的部分；已經有的不動
function loadWithDeu() {
  const ctx = load();
  ctx.run(`
    if (!BOOKS.some(b => b.key === 'DEU')) BOOKS.push({ key: 'DEU', name: '申命記', shortName: '申', prefix: 'DEU', emoji: '📜', totalChapters: 34, entries: Array.from({ length: 34 }, (_, i) => 'DEU' + (i + 1)) });
    for (const n of [1, 2]) {
      const key = 'DEU' + n;
      if (!CHAPTERS.some(c => c.chapter === key)) CHAPTERS.push({ ...CHAPTERS.find(c => c.chapter === 'NUM36'), chapter: key });
      if (!BIBLE_LINKS[key]) BIBLE_LINKS[key] = 'https://www.bible.com/zh-TW/bible/46/DEU.' + n + '.CUNP';
    }
    SCHEDULE['2027-01-16'] = SCHEDULE['2027-01-16'] || ['DEU1'];
    SCHEDULE['2027-01-17'] = SCHEDULE['2027-01-17'] || ['DEU2'];
    resetChapterIndex();`);
  return ctx;
}
// 申命記開始上線時必須齊備的東西（讀真的內容檔）
function assertDeuComplete(ctx) {
  const S = plain(ctx.run('SCHEDULE'));
  assert.deepEqual(S['2027-01-16'], ['DEU1']);
  assert.deepEqual(plain(ctx.run("(BOOKS.find(b => b.key === 'DEU') || { entries: [] }).entries")), Array.from({ length: 34 }, (_, i) => `DEU${i + 1}`), 'BOOKS 缺申命記或章號不完整');
  for (const [d, chs] of Object.entries(S)) for (const ch of chs) {
    if (!/^DEU\d+$/.test(ch)) continue;
    assert.deepEqual(chs, OFFICIAL[d], `${d} 和官方進度不同`);
    const c = plain(ctx.run(`getChapter('${ch}')`));
    assert.ok(c, `${ch} 排了但沒有內容`);
    assert.ok(c.guide && c.guide.intro && c.guide.focus && Array.isArray(c.guide.outline) && c.guide.outline.length, `${ch} 導讀不完整（畫面會打不開）`);
    // 結尾代號：內容檔現有 CUV 282 條、CUNP 33 條，兩種都連得到
    assert.match(ctx.run(`BIBLE_LINKS.${ch} || ''`), new RegExp(`^https://www\\.bible\\.com/zh-TW/bible/46/DEU\\.${ch.slice(3)}\\.(CUV|CUNP)$`), `${ch} 經文連結不對`);
  }
  for (const f of ['author', 'time', 'place', 'theme', 'audience']) assert.ok(String(ctx.run(`(BOOK_INTRO.DEU || {}).${f} || ''`)).trim(), `缺申命記書卷介紹 ${f}`);
}
const real = load();
const SCHEDULE = plain(real.run('SCHEDULE'));

test('官方進度：1/15 民 36、1/16 申 1、1/17 申 2；中文表與 key 表一致', () => {
  assert.deepEqual([OFFICIAL['2027-01-15'], OFFICIAL['2027-01-16'], OFFICIAL['2027-01-17']], [['NUM36'], ['DEU1'], ['DEU2']]);
  assert.deepEqual([OFFICIAL_ZH['2027-01-15'], OFFICIAL_ZH['2027-01-16'], OFFICIAL_ZH['2027-01-17']], [['民數記 36'], ['申命記 1'], ['申命記 2']]);
});

test('進度檔 2027 起每一天都等於官方進度，日期連續不跳', () => {
  const dates = Object.keys(SCHEDULE).filter(d => d >= '2027-01-01').sort();
  assert.equal(dates[0], '2027-01-01', '2027 年不是從 1/1 開始');
  assert.ok(dates.length >= 15);
  dates.forEach((d, i) => {
    assert.deepEqual(SCHEDULE[d], OFFICIAL[d], `${d} 和官方進度不同`);
    if (i) assert.equal((new Date(d) - new Date(dates[i - 1])) / 86400000, 1, `${dates[i - 1]} 到 ${d} 中間有缺`);
  });
});

test('申命記不能半套上線：排了 1/16 以後的日期，書卷、內容、連結、導讀都要齊', () => {
  const started = Object.keys(SCHEDULE).some(d => d >= '2027-01-16') || real.run("CHAPTERS.some(c => /^DEU/.test(c.chapter)) || BOOKS.some(b => b.key === 'DEU')");
  if (!started) return;   // 還沒開始排：下一支測試記錄目前的行為
  assert.deepEqual(SCHEDULE['2027-01-16'], ['DEU1']);
  assertDeuComplete(real);
});

test('半套上線的守門真的會咬人：導讀空、章號錯、連結錯、缺書卷介紹都擋', () => {
  const good = () => { const c = loadWithDeu(); c.run("BOOK_INTRO.DEU = BOOK_INTRO.DEU || { author: 'x', time: 'x', place: 'x', theme: 'x', audience: 'x' }"); return c; };
  assert.doesNotThrow(() => assertDeuComplete(good()));
  for (const bad of ["getChapter('DEU1').guide = {}", "BOOKS.find(b => b.key === 'DEU').entries[33] = 'DEU35'", "BIBLE_LINKS.DEU1 = 'https://www.bible.com/zh-TW/bible/46/DEU.1.X'", 'delete BOOK_INTRO.DEU', "SCHEDULE['2027-01-17'] = ['DEU3']"]) {
    const c = good(); c.run(bad); assert.throws(() => assertDeuComplete(c), undefined, `沒擋下：${bad}`);
  }
});

test('缺排程時的現況：1/16 會停在民 36，不論讀完沒有（已知行為；改了要同步 backlog 第 1 項）', () => {
  const ctx = load();
  ctx.run("Object.keys(SCHEDULE).filter(d => d >= '2027-01-16').forEach(d => delete SCHEDULE[d])");
  assert.equal(ctx.run("todayChapterFor('2027-01-16', {})"), 'NUM36');
  assert.equal(ctx.run("todayChapterFor('2027-01-16', { NUM36: '2027-01-15' })"), 'NUM36');
});

const deu = loadWithDeu();
test('換書日選章：1/15 是民 36、1/16 是申 1，民 36 讀完與否都一樣；隔天接申 2', () => {
  assert.equal(deu.run("todayChapterFor('2027-01-15', {})"), 'NUM36');
  for (const done of ['{}', "{ NUM36: '2027-01-15' }", "{ NUM36: '2027-01-15', DEU1: '2027-01-16' }"]) assert.equal(deu.run(`todayChapterFor('2027-01-16', ${done})`), 'DEU1');
  assert.equal(deu.run("todayChapterFor('2027-01-17', {})"), 'DEU2');
});

test('標題、書卷歸屬與排程反查：申命記不會被認成民數記', () => {
  assert.equal(deu.run("chapterLabel('DEU1')"), '申1');
  assert.equal(deu.run("chapterFull('DEU1')"), '申命記 第1章');
  assert.equal(deu.run("bookOfChapter('DEU1').key"), 'DEU');
  assert.equal(deu.run("bookOfChapter('NUM36').key"), 'NUM');
  assert.equal(deu.run("findScheduleDate('DEU1')"), '2027-01-16');
  assert.equal(deu.run("BOOKS.filter(b => b.prefix && 'DEU1'.startsWith(b.prefix)).length"), 1);
});

test('補讀：1/16 補民 36 算補讀、讀申 1 不算；提前讀申 1 不算補讀', () => {
  assert.equal(deu.run("isMakeupChapterOn('NUM36', '2027-01-16')"), true);
  assert.equal(deu.run("isMakeupChapterOn('DEU1', '2027-01-16')"), false);
  assert.equal(deu.run("isMakeupChapterOn('DEU1', '2027-01-15')"), false);
});

test('完走與完成：讀完民 36 民數記完走、申命記從 0 開始；申 1 完成不影響民數記', () => {
  deu.run("var numDone = Object.fromEntries(BOOKS.find(b => b.key === 'NUM').entries.map(k => [k, '2027-01-15']))");
  assert.equal(deu.run("bookProgress(BOOKS.find(b => b.key === 'NUM'), numDone).complete"), true);
  assert.deepEqual(plain(deu.run("bookProgress(BOOKS.find(b => b.key === 'DEU'), numDone)")), { done: 0, total: 34, complete: false });
  const r = plain(deu.run("computeCompletion({ data: getChapter('DEU1'), chapter: 'DEU1', hasBonus: false, gender: 'n', xp: 10, level: 1, completed: numDone, dayChapters: getScheduleChapters('2027-01-16'), today: '2027-01-16' })"));
  assert.equal(r.completedKey, 'DEU1'); assert.equal(r.streakInc, 1); assert.equal(r.isMergedDayAllDone, false); assert.equal(r.newItem.chapter, 'DEU1');
  deu.run("var after = Object.assign({}, numDone, { DEU1: '2027-01-16' })");
  assert.equal(deu.run("bookProgress(BOOKS.find(b => b.key === 'NUM'), after).complete"), true);
  assert.deepEqual(plain(deu.run("bookProgress(BOOKS.find(b => b.key === 'DEU'), after)")), { done: 1, total: 34, complete: false });
});

test('內容自檢：加入申命記後零結構錯誤；只排進度沒放內容會被擋', () => {
  assert.deepEqual(plain(deu.run('validateContent().errors')), []);
  const half = load();
  half.run("SCHEDULE['2027-01-16'] = ['DEU99']");
  assert.ok(plain(half.run('validateContent().errors')).some(m => m.includes('2027-01-16') && m.includes('DEU99')));
});

test('內容存量檢查：剩 7 天以上過、不到 7 天失敗、斷日與缺內容也算不到', () => {
  const { runway, MIN_DAYS } = require('../scripts/check-runway.js');
  assert.equal(MIN_DAYS, 7);
  // 真的跑命令列：以目前排到的最後一天往前推，剩 7 天過、剩 6 天不過
  const end = Date.parse(Object.keys(SCHEDULE).sort().pop() + 'T00:00:00Z');
  const cli = left => spawnSync(process.execPath, [path.join(ROOT, 'scripts/check-runway.js'), new Date(end - left * 86400000).toISOString().slice(0, 10)]).status;
  assert.deepEqual([cli(7), cli(6)], [0, 1]);
  const S = { '2027-01-14': ['A'], '2027-01-15': ['B'], '2027-01-17': ['D'] }; const has = c => c !== 'X';
  assert.deepEqual(runway(S, has, '2027-01-14'), { last: '2027-01-15', days: 1 });   // 1/16 沒排 → 只算到 1/15
  assert.deepEqual(runway(S, has, '2027-01-16'), { last: null, days: -1 });
  assert.deepEqual(runway({ '2027-01-14': ['A'], '2027-01-15': ['X'] }, has, '2027-01-14'), { last: '2027-01-14', days: 0 });
});
