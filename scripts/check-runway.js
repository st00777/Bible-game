#!/usr/bin/env node
// 內容存量檢查：從今天起，每天都排了進度而且有內容，能撐到哪一天。
// 排程用完時遊戲不會報錯，只會停在最後一章（2027-01-16 沒排申 1 就會停在民 36），所以要在用完之前提醒。
// 用法：npm run check:runway            少於 7 天結束碼 1（玩家要有一週緩衝）
//       node scripts/check-runway.js 2027-01-08   用指定日期試算
const path = require('path');
const { loadContent } = require('./validate-content.js');
const MIN_DAYS = 7;

const next = d => new Date(Date.parse(d + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
// 回傳 { last: 連續有內容的最後一天（今天就沒有則 null）, days: 今天之後還有幾天 }
function runway(schedule, hasChapter, today) {
  let last = null, days = -1;
  for (let d = today; (schedule[d] || []).length && schedule[d].every(hasChapter); d = next(d)) { last = d; days++; }
  return { last, days };
}

function stopReason(schedule, hasChapter, today) {
  const { last } = runway(schedule, hasChapter, today);
  return reasonAt(schedule, hasChapter, last ? next(last) : today);
}

function reasonAt(schedule, hasChapter, date) {
  const missing = (schedule[date] || []).filter((ch, i, chapters) => !hasChapter(ch, i, chapters));
  return { date, missing };
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

if (require.main === module) {
  const arg = process.argv[2];
  if (arg !== undefined && !validDate(arg)) {
    console.error(`✖ 日期不對：${arg}，請用 YYYY-MM-DD 格式輸入存在的日期`);
    process.exitCode = 2;
    return;
  }
  const now = new Date();
  const today = arg ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const c = loadContent(path.join(__dirname, '..', 'content.js'));
  const keys = new Set(c.CHAPTERS.map(x => String(x.chapter)));
  const hasChapter = ch => keys.has(String(ch));
  const r = runway(c.SCHEDULE, hasChapter, today);
  const { date, missing } = reasonAt(c.SCHEDULE, hasChapter, r.last ? next(r.last) : today);
  if (!r.last) console.error(`✖ ${today} 沒有排程或沒有內容，玩家會停在舊的一章`);
  else console.log(`${r.days < MIN_DAYS ? '✖' : '✔'} 從 ${today} 起，內容連續到 ${r.last}（之後還有 ${r.days} 天）；${date} 起沒有內容`);
  const print = r.last ? console.log : console.error;
  print(missing.length ? `${date} 缺：${missing.join('、')}` : `${date} 進度表沒有排`);
  process.exitCode = r.days < MIN_DAYS ? 1 : 0;
}
module.exports = { runway, stopReason, MIN_DAYS };
