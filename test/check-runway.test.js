const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
// 正式的進度和內容會一直往後長，所以複製腳本到暫存夾、配一組 2030 年的假進度來測（只有章節代號）
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const box = fs.mkdtempSync(path.join(os.tmpdir(), 'runway-'));
test.after(() => fs.rmSync(box, { recursive: true, force: true }));
fs.mkdirSync(path.join(box, 'scripts'));
for (const f of ['check-runway.js', 'validate-content.js']) fs.copyFileSync(path.join(__dirname, '../scripts', f), path.join(box, 'scripts', f));
fs.writeFileSync(path.join(box, 'schedule.js'), 'globalThis.SCHEDULE = ' + JSON.stringify({
  '2030-02-27': [10], '2030-02-28': ['AAA1'], '2030-03-01': ['AAA2', 'AAA3'], '2030-03-02': ['AAA4'], '2030-03-03': ['AAA5'],
  '2030-03-04': ['AAA6'], '2030-03-05': ['AAA7'], '2030-03-06': ['AAA8'], '2030-03-07': ['BBB2', 'AAA9', 'BBB1'], '2030-03-08': ['AAA10'],
  '2030-05-01': ['AAA1'], '2030-05-02': [],
}));
fs.writeFileSync(path.join(box, 'content.js'), `const BOOKS = [], BIBLE_LINKS = {}, BOOK_INTRO = {};
const CHAPTERS = [10, 'AAA1', 'AAA2', 'AAA3', 'AAA4', 'AAA5', 'AAA6', 'AAA7', 'AAA8', 'AAA9', 'AAA10'].map(chapter => ({ chapter }));
function validateContent() { return { errors: [], warns: [] }; }`);
const script = path.join(box, 'scripts/check-runway.js');
const { runway, stopReason, MIN_DAYS } = require(script);

function cli(date, TZ = 'Asia/Taipei') {
  const args = date === undefined ? [] : [date];
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], {
    encoding: 'utf8', timeout: 10000, env: { ...process.env, TZ },
  });
  return { status, stdout, stderr };
}

test('日期格式或日曆日期有誤時只在 stderr 回報原字和格式', () => {
  for (const date of ['2026-13-45', '2030-02-30', '2030-2-3', 'abc', '', ' 2030-02-27', '1900-02-29', '2030-04-31']) {
    const { status, stdout, stderr } = cli(date);
    assert.equal(status, 2);
    assert.equal(stdout, '');
    assert.ok(stderr.startsWith(`\u2716 日期不對：${date}`));
    assert.match(stderr, /^[^\n]*YYYY-MM-DD[^\n]*\n$/);
    assert.doesNotMatch(stderr, /沒有排程|沒有內容|進度表沒有排/);
  }
});

test('跨月的七天門檻與缺章順序在不同時區一致', () => {
  assert.equal(MIN_DAYS, 7);
  for (const zone of ['America/Los_Angeles', 'Pacific/Kiritimati']) {
    for (const [date, days, status, mark] of [['2030-02-27', 7, 0, '✔'], ['2030-02-28', 6, 1, '\u2716']]) {
      assert.deepEqual(cli(date, zone), {
        status, stderr: '',
        stdout: `${mark} 從 ${date} 起，內容連續到 2030-03-06（之後還有 ${days} 天）；2030-03-07 起沒有內容\n2030-03-07 缺：BBB2、BBB1\n`,
      });
    }
  }
});

test('第一天就缺章、未排或排空時兩行都在 stderr', () => {
  for (const [date, reason] of [['2030-03-07', '缺：BBB2、BBB1'], ['2030-05-02', '進度表沒有排'], ['2000-02-29', '進度表沒有排']]) {
    assert.deepEqual(cli(date), {
      status: 1, stdout: '',
      stderr: `\u2716 ${date} 沒有排程或沒有內容，玩家會停在舊的一章\n${date} ${reason}\n`,
    });
  }
});

test('今天有內容，明天未排或排空時兩行都在 stdout', () => {
  for (const [date, next] of [['2030-03-08', '2030-03-09'], ['2030-05-01', '2030-05-02']]) {
    assert.deepEqual(cli(date), {
      status: 1, stderr: '',
      stdout: `\u2716 從 ${date} 起，內容連續到 ${date}（之後還有 0 天）；${next} 起沒有內容\n${next} 進度表沒有排\n`,
    });
  }
});

test('未給參數時採用執行環境的當地日期', () => {
  for (const timeZone of ['Pacific/Honolulu', 'Pacific/Kiritimati']) {
    const localDate = () => new Intl.DateTimeFormat('sv-SE', { timeZone }).format(new Date());
    const before = localDate();
    const result = cli(undefined, timeZone);
    const after = localDate();
    const date = (result.stdout || result.stderr).match(/\d{4}-\d{2}-\d{2}/)?.[0];
    assert.ok(date === before || date === after);
    assert.deepEqual(result, cli(date, timeZone));
  }
});

test('跨年後第一天缺章，保留型別和順序且不改動輸入', () => {
  const schedule = Object.freeze({
    '2030-12-31': Object.freeze(['A']),
    '2031-01-01': Object.freeze([9, 'A', '2', 1]),
    '2031-01-02': Object.freeze(['A']),
  });
  const has = ch => ch === 'A';
  assert.deepEqual(runway(schedule, has, '2030-12-31'), { last: '2030-12-31', days: 0 });
  for (const date of ['2030-12-31', '2031-01-01']) {
    assert.deepEqual(stopReason(schedule, has, date), { date: '2031-01-01', missing: [9, '2', 1] });
  }
});

test('閏日後遇到空排程或沒有排程都回傳空陣列', () => {
  const schedule = { '2028-02-28': [1], '2028-02-29': [2], '2028-03-01': [] };
  assert.deepEqual(runway(schedule, Boolean, '2028-02-28'), { last: '2028-02-29', days: 1 });
  assert.deepEqual(stopReason(schedule, Boolean, '2028-02-28'), { date: '2028-03-01', missing: [] });
  assert.deepEqual(stopReason(schedule, Boolean, '2028-03-02'), { date: '2028-03-02', missing: [] });
});
