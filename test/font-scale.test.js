// 字級守門（2026-12-20）：設定頁選「大」時，畫面上所有文字都要一起放大。
// 做法：bible-game-v2.html 的 :root 有放大係數 --fs-k（小／中＝1、大＝19/16），
// 固定 px 字級一律寫成 calc(Npx * var(--fs-k))；內文類用 var(--fs-body)。
// 這支測試掃 HTML（CSS＋inline style）與 app.js（動態樣式字串），
// 只要出現沒引用 --fs-k／--fs-body 的字級、又不在下方白名單，就失敗。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// 白名單：允許固定 px 的地方，每筆都要寫理由。match＝該行獨有的一段字。
// 理由分四類：
//   分身合成＝帽子／身體／手持在固定尺寸頭像框內絕對定位的 emoji，放大會錯位出框
//   圖示鈕＝固定寬高的圖示按鈕或小徽章，裡面只有符號、沒有文字
//   字級示範＝字級選擇器要顯示「各檔實際內文多大」，不能跟著係數變
//   裝飾 emoji＝純裝飾的大 emoji 或 emoji 圖示，不是要讀的文字（旁邊的文字都有放大）
//   不可見＝畫面外的暫存元素
const WHITELIST = {
  'bible-game-v2.html': [
    { match: '.av-hat{', why: '分身合成' },
    { match: '.av-body{', why: '分身合成' },
    { match: '.av-item{', why: '分身合成' },
    { match: '.reward-av{', why: '分身合成' },
    { match: '.reward-av .r-hat', why: '分身合成' },
    { match: '.reward-av .r-item', why: '分身合成' },
    { match: '.ward-prev{', why: '分身合成' },
    { match: '.ward-prev .wp-bg', why: '分身合成' },
    { match: '.ward-prev .wp-hat', why: '分身合成' },
    { match: '.ward-prev .wp-body', why: '分身合成' },
    { match: '.ward-prev .wp-item', why: '分身合成' },
    { match: '.icon-btn{', why: '圖示鈕（32×32 固定框）' },
    { match: '.cal-nav{', why: '圖示鈕（月曆左右箭頭 32×32）' },
    { match: '.tut-icon{', why: '圖示鈕（說明頁 40×40 圖示框）' },
    { match: '.equip-check{', why: '圖示鈕（13×13 勾勾徽章）' },
    { match: '.cal-partial-badge{', why: '月曆格角標（合併日 0/2）：格寬固定、絕對定位在日期數字上方，放大會蓋住日期；「中」原本就略有重疊，待另案調整位置' },
    { match: '.fs-pick-sm .fs-sample', why: '字級示範' },
    { match: '.fs-pick-md .fs-sample', why: '字級示範' },
    { match: '.fs-pick-lg .fs-sample', why: '字級示範' },
    { match: '.gender-btn{', why: '裝飾 emoji（角色選擇大圖示；下方文字 .gender-lbl 有放大）' },
    { match: '.fb-opt{', why: '裝飾 emoji（回饋選項圖示；選項文字 span 有放大）' },
    { match: '.fb-opt-row{', why: '裝飾 emoji（同上）' },
    { match: '.ach-emoji{', why: '裝飾 emoji' },
    { match: '.ach-card.hidden .ach-emoji', why: '裝飾 emoji' },
    { match: '.ach-tier{', why: '裝飾 emoji（成就卡角落獎牌）' },
    { match: '.ach-unlock-emoji{', why: '裝飾 emoji' },
    { match: '.bd-cover-emoji{', why: '裝飾 emoji' },
    { match: '.bd-item-emoji{', why: '裝飾 emoji' },
    { match: '.item-box-emoji{', why: '裝飾 emoji' },
    { match: '.equip-emoji{', why: '裝飾 emoji' },
    { match: '.book-spine-emoji{', why: '裝飾 emoji' },
    { match: '.spine-badge{', why: '裝飾 emoji' },
    { match: '.book-spine::after{', why: '裝飾 emoji' },
    { match: '.merged-day-card-emoji{', why: '裝飾 emoji' },
    { match: '.day-info-icon{', why: '裝飾 emoji' },
    { match: '.scene-emoji{', why: '裝飾 emoji' },
    { match: '.ul-icon{', why: '裝飾 emoji' },
    { match: '.review-chip-emoji{', why: '裝飾 emoji' },
    { match: '.thread-ai-icon{', why: '裝飾 emoji' },
    { match: '.profile-nudge-icon{', why: '裝飾 emoji' },
    { match: 'font-size:60px;margin-bottom:14px;" class="en-logo">✝️', why: '裝飾 emoji' },
    { match: 'font-size:48px;margin-bottom:12px;" class="en-e">✝️', why: '裝飾 emoji' },
    { match: 'font-size:36px;margin-bottom:10px;">🔄', why: '裝飾 emoji' },
    { match: 'font-size:56px;margin-bottom:10px;">🕊️', why: '裝飾 emoji' },
    { match: 'font-size:36px;margin-bottom:10px;">🆔', why: '裝飾 emoji' },
    { match: 'font-size:36px;margin-bottom:10px;">🔤', why: '裝飾 emoji' },
    { match: 'id="cp-icon"', why: '裝飾 emoji' },
    { match: 'font-size:40px;margin-bottom:6px;">✨', why: '裝飾 emoji' },
    { match: 'font-size:32px;margin-bottom:10px;">🎉', why: '裝飾 emoji' },
    { match: 'font-size:18px;flex-shrink:0;">💡', why: '裝飾 emoji' },
    { match: 'font-size:22px;">🏅', why: '裝飾 emoji' },
  ],
  'app.js': [
    { match: 'font-size:48px;opacity:0.18', why: '分身合成（衣櫃背景 emoji）' },
    { match: 'font-size:36px;margin-bottom:6px;">${item.emoji}', why: '裝飾 emoji（領獎彈窗裝備圖示）' },
    { match: 'font-size:32px;margin-bottom:10px;">🛠️', why: '裝飾 emoji' },
    { match: 'position:fixed;top:0;left:0;opacity:0;font-size:16px', why: '不可見（複製用暫存 textarea）' },
  ],
};

// 抓出所有字級宣告的值：CSS／inline 的 font-size:…；JS 的 .style.fontSize = '…'
function fontSizeValues(line) {
  const out = [];
  const css = /font-size\s*:\s*([^;"'`}]+)/g;
  const js = /fontSize\s*=\s*['"`]([^'"`]+)['"`]/g;
  let m;
  while ((m = css.exec(line))) out.push(m[1].trim());
  while ((m = js.exec(line))) out.push(m[1].trim());
  return out;
}

// 合格＝會跟著字級設定變：引用 --fs-k 或 --fs-body；或相對單位／繼承（跟著父層走）
function scales(v) {
  if (/var\(--fs-(k|body)\)/.test(v)) return true;
  if (/^(inherit|initial|unset|smaller|larger)$/.test(v)) return true;
  if (/^[\d.]+(em|%)$/.test(v)) return true;
  return false;
}

for (const [file, wl] of Object.entries(WHITELIST)) {
  const lines = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');

  test(`${file}：所有字級都會跟著字級設定放大（或在白名單內）`, () => {
    const bad = [];
    lines.forEach((line, i) => {
      const vals = fontSizeValues(line).filter(v => !scales(v));
      if (!vals.length) return;
      const hit = wl.find(w => line.includes(w.match));
      if (hit && vals.length === 1) return;
      bad.push(`${file}:${i + 1}  font-size:${vals.join(' / ')}  →  ${line.trim().slice(0, 90)}`);
    });
    assert.deepEqual(bad, [], '這些字級是固定 px、選「大」不會放大。請改成 calc(Npx * var(--fs-k))；若確定不該放大，加進 test/font-scale.test.js 白名單並寫理由：\n' + bad.join('\n'));
  });

  test(`${file}：白名單每一筆都還對得到（避免過期條目掩護新寫法）`, () => {
    const stale = wl.filter(w => !lines.some(l => l.includes(w.match) && fontSizeValues(l).some(v => !scales(v))));
    assert.deepEqual(stale.map(w => w.match), [], '這些白名單已對不到固定字級，請刪除');
  });
}

test('bible-game-v2.html：--fs-k 在 :root 預設 1、「大」為 19/16，「小」「中」不改係數', () => {
  const html = fs.readFileSync(path.join(ROOT, 'bible-game-v2.html'), 'utf8');
  const root = html.match(/:root\s*\{([\s\S]*?)\n\}/);
  assert.ok(root, '找不到 :root');
  assert.match(root[1], /--fs-k\s*:\s*1\s*;/);
  assert.match(html, /\.fs-lg\s*\{[^}]*--fs-k\s*:\s*1\.1875/);
  for (const c of ['fs-sm', 'fs-md']) {
    const rule = html.match(new RegExp(`\\.${c}\\s*\\{([^}]*)\\}`));
    assert.ok(rule, `找不到 .${c}`);
    assert.doesNotMatch(rule[1], /--fs-k/, `.${c} 不應改 --fs-k（中＝原外觀、小只縮內文）`);
  }
});
