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

if (require.main === module) {
  const now = new Date();
  const today = process.argv[2] || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const c = loadContent(path.join(__dirname, '..', 'content.js'));
  const keys = new Set(c.CHAPTERS.map(x => String(x.chapter)));
  const r = runway(c.SCHEDULE, ch => keys.has(String(ch)), today);
  if (!r.last) console.error(`✖ ${today} 沒有排程或沒有內容，玩家會停在舊的一章`);
  else console.log(`${r.days < MIN_DAYS ? '✖' : '✔'} 從 ${today} 起，內容連續到 ${r.last}（之後還有 ${r.days} 天）；${next(r.last)} 起沒有內容`);
  process.exitCode = r.days < MIN_DAYS ? 1 : 0;
}
module.exports = { runway, MIN_DAYS };
