// 寫死在程式檔裡的經文守門（2026-12-22）：成就卡、初始裝備、稱號、謝辭、終點儀式。
// 離線就能擋三種事：改了字沒重新驗、新增經文沒登記、來源表搬家讓工具抽不到。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const H = require('../scripts/scripture-hardcoded.js');
const S = require('../scripts/scripture-strict.js');

const ROOT = path.join(__dirname, '..');
const entries = H.collect(ROOT);
const record = JSON.parse(fs.readFileSync(H.RECORD, 'utf8'));
const HOWTO = '→ 跑 npm run verify:scripture -- --hardcoded --write-hardcoded';

test('五個來源都抽得到，key 不重複、每句都有解析得了的出處', () => {
  const count = p => entries.filter(e => e.key.startsWith(p)).length;
  assert.equal(count('ACHIEVEMENT:'), 26);
  assert.equal(count('FEEDBACK:'), 4);
  assert.equal(count('TITLE:'), 9);
  assert.equal(count('STARTER:'), 5);
  assert.equal(count('HTML:'), 1);
  assert.equal(new Set(entries.map(e => e.key)).size, entries.length);
  entries.forEach(e => assert.ok(S.parseRef(e.ref), `${e.key} 出處無法解析：${e.ref}`));
});

test('程式裡的字＝上次照 CUNP1 驗過的字', () => {
  assert.deepEqual(H.diffRecord(entries, record.entries), [], HOWTO);
});

test('指紋紀錄只有雜湊與出處，沒有經文', () => {
  for (const v of Object.values(record.entries)) { assert.deepEqual(Object.keys(v).sort(), ['fp', 'ref']); assert.match(v.fp, /^[0-9a-f]{16}$/); }
});

test('程式檔裡沒有沒登記的經文（長引號字、帶出處的字）', () => {
  assert.deepEqual(H.scanQuotes(ROOT, entries), [], '是經文就登記；不是經文就加進 NOT_SCRIPTURE 並寫原因');
});

// ---------- 確認守門真的會咬人 ----------
function fakeRepo(files) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'hard-'));
  for (const [f, t] of Object.entries(files)) fs.writeFileSync(path.join(d, f), t);
  return d;
}
test('改一個字、改出處、多一句、少一句，指紋都抓得到', () => {
  const clone = () => entries.map(e => ({ ...e }));
  const a = clone(); a[0].quote = a[0].quote.replace('行道', '行路'); assert.equal(H.diffRecord(a, record.entries).length, 1);
  const b = clone(); b[0].ref = '雅各書 1:23'; assert.equal(H.diffRecord(b, record.entries).length, 1);
  assert.equal(H.diffRecord([...clone(), { key: 'NEW', quote: '「x」', ref: '創 1:1' }], record.entries).length, 1);
  assert.equal(H.diffRecord(clone().slice(1), record.entries).length, 1);
});

test('掃描：沒登記的長引號字與出處會報；註解、更新公告、短按鈕名、帶變數的樣板不報', () => {
  const dir = fakeRepo({ 'app.js': [
    "const a = '「起初沒有登記過的一句很長的話」';",
    "const b = '合成句 —— 創世記 1:1';",
    "// 註解裡的「這是一句很長很長的註解引號字」 創世記 2:2",
    "const c = '按「完成今日」';",
    "const d = `「${x}很長很長很長很長的樣板字」`;",
    "const u = 'https://example.com/「網址後面這一句也要查得到才行」';",
  ].join('\n'), 'bible-game-v2.html': '<div class="log-item">新增「更新公告裡引用的很長的按鈕名稱」</div>\n<!-- 「註解裡很長很長很長的引號字」 -->' });
  const r = H.scanQuotes(dir, []);
  assert.deepEqual(r.map(x => `${x.file}:${x.line}`), ['app.js:1', 'app.js:2', 'app.js:6']);
});

test('掃描：分行相加、HTML 跨行、英文書卷代碼、經文配錯出處都抓得到；配對正確的不報', () => {
  const reg = [{ key: 'a', quote: '「甲乙丙丁戊己庚辛壬癸。」', ref: '詩篇 119:105' }, { key: 'b', quote: '「子丑寅卯辰巳午未申酉。」', ref: '雅各書 1:22' }];
  const dir = fakeRepo({ 'app.js': [
    "const a = '「地支天干混在一起，' +", "  '分成兩行寫的一句話。」';",
    "const b = '「短句，」—— 1TH 5:16';",
    "const c = '「甲乙丙丁戊己庚辛壬癸。」—— 雅各書 1:22';",
    "const d = { v: '「甲乙丙丁戊己庚辛壬癸。」', r: '—— 詩 119:105' };",
    "const e = { v: '「子丑寅卯辰巳午未申酉。」', r: '—— 雅各書 1:22' };",
  ].join('\n'), 'bible-game-v2.html': '<p>\n「這一句在網頁裡\n跨了兩行寫的字」</p>' });
  assert.deepEqual(H.scanQuotes(dir, reg).map(x => `${x.file}:${x.line} ${x.why}`),
    ['app.js:1 長引號字沒有登記', 'app.js:3 有經文出處但沒有登記', 'app.js:4 經文和出處配錯', 'bible-game-v2.html:2 長引號字沒有登記']);
  const two = fakeRepo({ 'app.js': "const a = '合成章頁的' +\n  '一句沒有引號' +\n  '也沒有出處';" });
  assert.ok(H.scanCorpus(two, [], ['合成章頁的一句沒有引號也沒有出處']).length >= 1);
});

test('與章頁比對：沒加引號、沒寫出處的連續 10 字也抓得到；已登記的不報', () => {
  const text = '這是一段合成的章頁正文，用來確認比對真的有作用。';
  const dir = fakeRepo({ 'app.js': "const a = '這是一段合成的章頁正文用來確認';\nconst b = '完全無關的介面文字放在這裡而已';" });
  assert.deepEqual(H.scanCorpus(dir, [], [text]).map(x => x.line), [1]);
  assert.deepEqual(H.scanCorpus(dir, [{ quote: text }], [text]), []);
});

test('判定比章節嚴：半句沒寫原因就擋，錯字、缺出處一定擋', () => {
  const page = { idOk: true, units: [{ nums: [1], text: '甲乙丙丁，戊己庚辛。' }, { nums: [2], text: '子丑寅卯。' }] };
  const run = (quote, ref, key = 'T') => H.check([{ key, quote, ref }], () => ({ ...page }))[0];
  assert.equal(run('「甲乙丙丁，戊己庚辛。」', '創 1:1').cls, 'pass');
  assert.equal(run('「戊己庚辛。」', '創 1:1').cls, 'block');
  assert.equal(run('「戊己庚辛。」', '創 1:1', 'TITLE:客旅').cls, 'note');
  assert.equal(run('「甲乙丙丁。」', '創 1:1', 'TITLE:客旅').cls, 'block');   // 尾端標點不同，有原因也不放行
  assert.equal(run('「戊己庚辛？」', '創 1:1', 'TITLE:客旅').cls, 'block');   // 起點在句中＋尾端標點錯：原因只管半句
  assert.equal(run('「子丑寅卯。」', '創 1:1').verdict, 'FAIL_REF');
  assert.equal(run('「子丑寅夕。」', '創 1:2').cls, 'block');
  assert.equal(run('「子丑寅卯。」', '').verdict, 'ERR_REF');
});
