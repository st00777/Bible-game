#!/usr/bin/env node
// 裝備出處對照表產生器（介面卡 C2b 4.2；正式接口是 app.js 的 itemSource）
//
// 做什麼：逐件找出 content.js 每章兩件裝備的經文在哪一節、是不是只引了那一節的一部分，寫成 ui/home/gear-refs.js。
//   只寫節號，不寫經文；沒有把出處加進裝備物件（完成時整個物件會複製進玩家背包，多一欄就等於改玩家資料）。
// 判定沿用 verify:scripture 的同一套（scripts/scripture-strict.js），只認 CUNP1 快取頁。
// 內容改了要重跑；test/gear-refs.test.js 會擋「內容有、表裡沒有」和「經文改了、表沒重產」。
//
// 用法：CUNP1_CACHE=~/bible-work/.cunp1-cache node scripts/build-gear-refs.js [--check]
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const S = require('./scripture-strict');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'ui/home/gear-refs.js');
const han = t => String(t || '').replace(/裏/g, '裡').replace(/[^\u3400-\u9fff]/g, '');

function content() {
  const core = require('../core.js');
  const w = vm.createContext({ ...core, console: { log() {}, warn() {}, error() {} } });
  w.globalThis = w;
  for (const f of ['schedule.js', 'content.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), w);
  return { core, chapters: vm.runInContext('CHAPTERS', w), links: vm.runInContext('BIBLE_LINKS', w), books: vm.runInContext('BOOKS', w) };
}
// 依性別給不同裝備的格式目前沒有章節用；真的出現就停下來，不猜
function descOf(c, field) {
  const i = c[field];
  if (!i || i.default || typeof i.desc !== 'string') throw Error(`${c.chapter} 的 ${field} 不是單一裝備，出處表要改格式`);
  return i.desc;
}
// 表的指紋：內容裡全部裝備經文。經文改一個字就要重產
function fingerprint(chapters) {
  const all = chapters.map(c => [String(c.chapter), descOf(c, 'baseItem'), descOf(c, 'bonusItem')].join('|')).sort();
  return createHash('sha256').update(all.join('\n')).digest('hex').slice(0, 12);
}
function build(cache) {
  const { core, chapters, links } = content(), pages = new Map(), refs = {}, twice = [];
  const page = (code, ch) => {
    const id = code + '/' + ch;
    if (!pages.has(id)) {
      const p = S.parseChapter(fs.readFileSync(path.join(cache, code, ch + '.html'), 'utf8'));
      pages.set(id, p);
    }
    return pages.get(id);
  };
  for (const c of chapters) {
    const at = S.locate(c.chapter, links);
    if (!at || !at.code) throw Error(c.chapter + ' 找不到書卷代碼');
    const units = page(at.code, at.ch).units;
    refs[core.chapterKey(c.chapter)] = ['baseItem', 'bonusItem'].map(field => {
      const quote = descOf(c, field), r = S.judge(page, at.code, at.ch, quote, null);
      const nums = r.found && r.found.nums;
      if (!nums || !nums.length || nums.some((n, i) => i && n !== nums[i - 1] + 1)) throw Error(`${c.chapter} ${field} 對不到連續的節：${r.verdict}`);
      const whole = han(units.filter(u => u.nums.some(n => nums.includes(n))).map(u => u.text).join(''));
      if (units.filter(u => han(u.text).includes(han(quote))).length > 1) twice.push(`${c.chapter} ${field}`);   // 同樣的字出現在兩節：要人看
      if (!whole) throw Error(`${c.chapter} ${field} 讀不到第 ${nums} 節`);
      const part = Math.abs(whole.length - han(quote).length) > 2;   // 舊章有一兩個字的已知出入，不算節錄
      return nums[0] + (nums.length > 1 ? '-' + nums[nums.length - 1] : '') + (part ? '*' : '');
    }).join(',');
  }
  return { refs, twice, src: fingerprint(chapters) };
}
const render = ({ refs, src }) => `// 裝備出處：章 → '基本,默想' 的節號；* ＝只引了那一節的一部分（畫面標「節錄」）。
// 由 scripts/build-gear-refs.js 產生，不要手改；只有節號，沒有經文。
(() => {
  'use strict';
  if (window.JourneyGearRefs) return;
  window.JourneyGearRefs = Object.freeze({ version: '1', src: '${src}', refs: Object.freeze(${JSON.stringify(refs).replace(/"([A-Z][A-Z0-9_]*)":/g, '$1:').replace(/"/g, "'")}) });
})();
`;
module.exports = { content, fingerprint, build, render, descOf };

if (require.main === module) {
  if (!process.env.CUNP1_CACHE) { console.error('✖ 要給 CUNP1_CACHE（章頁快取資料夾）'); process.exit(2); }
  const made = build(process.env.CUNP1_CACHE), text = render(made);
  if (made.twice.length) console.log('同樣的字在同一章出現兩次，取第一處，請人看過：', made.twice.join('、'));
  if (process.argv.includes('--check')) {
    const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === text;
    console.log(same ? '✓ 出處表和內容一致' : '✖ 出處表要重產');
    process.exit(same ? 0 : 1);
  }
  fs.writeFileSync(OUT, text);
  console.log('✓ 已寫入', path.relative(ROOT, OUT), Buffer.byteLength(text), '位元組');
}
