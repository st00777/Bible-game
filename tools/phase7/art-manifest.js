#!/usr/bin/env node
// 美術清單原型（第七階段，2026-12-23）：新增一章的畫只加資料與圖檔，不改程式。
// 用法：node tools/phase7/art-manifest.js --from-lab <實驗站版本資料夾> <輸出.json>   從叩叩寫死在程式裡的表轉出來
//       node tools/phase7/art-manifest.js --check <清單.json> [圖檔資料夾]              檢查（給發布前用）
// 清單只管「長什麼樣子」：不放經文、不放玩家資料，也不是裝備編號。缺圖＝用通用圖或圖示，不擋發布。
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const POSES = ['sit', 'stand'], MAX_PLATE = 250 * 1024, MAX_PART = 40 * 1024;
function game() {
  const w = { console: { log() {}, warn() {}, error() {} } }; w.globalThis = w; w.self = w; vm.createContext(w);
  ['schedule.js', 'content.js', 'core.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8') + (f === 'content.js' ? ';Object.assign(globalThis,{CHAPTERS,BOOKS});' : ''), w));
  return w;
}
const gearOf = w => w.CHAPTERS.flatMap(c => [c.baseItem, c.bonusItem].map(d => ({ ...w.resolveItem(d, 'n'), chapter: c.chapter }))).concat(...['m', 'f', 'n'].map(g => w.starterItems(g)));

function fromLab(dir) {
  const c = vm.createContext({ location: { search: '?day=30' }, URLSearchParams, console });
  ['catalog', 'rules', 'achievements', 'model', 'world'].forEach(f => vm.runInContext(fs.readFileSync(path.join(dir, f + '.js'), 'utf8'), c));
  const t = JSON.parse(vm.runInContext('JSON.stringify({plates,studies,scenes,locales,stylesByName,files:Object.fromEntries(Object.keys(plates).map(k=>[k,fileOf(k)]))})', c));
  const m = { v: 1, plates: {}, chapters: {}, gear: {} }, note = { 同圖不同造型: [], 內容檔查無: [] };
  for (const [id, [pose, x, y, h, focus, light, edge]] of Object.entries(t.plates)) m.plates[id] = { file: t.files[id], pose, foot: [x, y], height: h, focus, light, edge };
  const add = (k, plate, title, alt, look) => { if (k !== 'PSA23' && !m.chapters[k]) m.chapters[k] = { plate, title, alt, look }; };
  for (const [k, [, plate, title, alt, , look]] of Object.entries(t.studies)) add(k, plate, title, alt, look);
  for (const [k, [plate, title, alt, look]] of Object.entries(t.scenes)) add(k, plate, title, alt, look);
  for (const [k, [plate, title]] of Object.entries(t.locales)) add(k, t.plates[plate] ? plate : 'hero', title, '', '');   // 只有圖與標題，替代文字待補
  // 裝備造型：正式存檔只存圖示，所以鍵是「部位|圖示」。同圖不同名、造型不同 → 不能用名稱分，列出來由美術決定共用哪一張
  const w = game(), seen = {};
  for (const i of gearOf(w)) { const s = (t.stylesByName[i.slot] || {})[i.name]; if (s) (seen[`${i.slot}|${i.emoji}`] ??= new Set()).add(s); }
  for (const [k, set] of Object.entries(seen)) { m.gear[k] = [...set][0]; if (set.size > 1) note.同圖不同造型.push(`${k}：${[...set].join('、')}`); }
  const names = new Set(gearOf(w).map(i => `${i.slot}|${i.name}`));
  for (const [slot, o] of Object.entries(t.stylesByName)) for (const n of Object.keys(o)) if (!names.has(`${slot}|${n}`)) note.內容檔查無.push(`${slot}|${n}`);
  return { m, note };
}
function check(m, imgDir) {
  const w = game(), err = [], warn = [], gear = gearOf(w), combos = new Set(gear.map(i => `${i.slot}|${i.emoji}`));
  if (m.v !== 1) err.push('v 必須是 1');
  for (const [id, p] of Object.entries(m.plates)) {
    if (!POSES.includes(p.pose)) err.push(`${id}：姿勢 ${p.pose} 沒有定裝圖`);
    if (!Array.isArray(p.foot) || p.foot.some(n => typeof n !== 'number' || n < 0 || n > 130) || !(p.height > 0 && p.height <= 100)) err.push(`${id}：站位數字不合理`);
    if (imgDir) { const f = path.join(imgDir, p.file); if (!fs.existsSync(f)) warn.push(`${id}：缺圖檔 ${p.file}（會退回通用圖）`); else if (fs.statSync(f).size > MAX_PLATE) err.push(`${id}：圖超過 250 KB`); }
  }
  for (const [k, c] of Object.entries(m.chapters)) {
    if (!w.getChapter(k) || w.chapterKey(w.getChapter(k).chapter) !== k) err.push(`章 ${k}：內容檔沒有這一章`);
    if (!m.plates[c.plate]) err.push(`章 ${k}：找不到圖 ${c.plate}`);
    if (!String(c.title || '').trim()) err.push(`章 ${k}：缺標題`);
    if (!String(c.alt || '').trim()) warn.push(`章 ${k}：缺替代文字，讀屏聽不到畫面內容（發布前要補）`);
    if (!String(c.look || '').trim()) warn.push(`章 ${k}：缺看畫提示`);
    if (/[「」]/.test(`${c.title}${c.alt}${c.look || ''}`)) err.push(`章 ${k}：有引號，疑似經文引語（沒加引號的經文機器抓不到，由主編審）`);
  }
  for (const k of Object.keys(m.gear)) if (!combos.has(k)) warn.push(`裝備 ${k}：現行內容沒有這個圖示`);
  const slots = s => [...combos].filter(k => k.startsWith(s + '|')), has = s => slots(s).filter(k => m.gear[k]).length;
  const pieces = gear.filter(i => i.chapter !== 'starter');
  return { err, warn, 統計: { 章數: w.CHAPTERS.length, 有章畫設定: Object.keys(m.chapters).length, 標題與替代文字與提示齊全: Object.values(m.chapters).filter(c => [c.title, c.alt, c.look].every(x => String(x || '').trim())).length, 這些章用到的底圖: new Set(Object.values(m.chapters).map(c => c.plate)).size, 圖示組合: combos.size,
    有造型的組合: Object.fromEntries(['hat', 'body', 'hand', 'bg'].map(s => [s, `${has(s)}/${slots(s).length}`])), 章節裝備有造型: `${pieces.filter(i => m.gear[`${i.slot}|${i.emoji}`]).length}/${pieces.length}` } };
}
module.exports = { fromLab, check, game, gearOf };
if (require.main === module) {
  const [mode, a, b] = process.argv.slice(2);
  if (mode === '--from-lab') { const { m, note } = fromLab(path.resolve(a)); fs.writeFileSync(b, JSON.stringify(m, null, 1) + '\n'); console.log('已寫入', b, JSON.stringify(note)); }
  else if (mode === '--check') { const r = check(JSON.parse(fs.readFileSync(a, 'utf8')), b && path.resolve(b)); r.err.forEach(x => console.log('✖', x)); r.warn.forEach(x => console.log('⚠', x)); console.log(JSON.stringify(r.統計)); process.exit(r.err.length ? 1 : 0); }
  else { console.log('用法見檔頭'); process.exit(2); }
}
