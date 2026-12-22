// 新版畫面的相容層原型（第七階段，2026-12-23）。正式站沒有載入這支檔案。
// 作用：把正式存檔（state）翻成新畫面要的樣子。只讀不寫；要改東西一律回傳「意圖」，由正式 app.js 執行。
// 依據：docs/integration/phase6-data-contract.md 第 2–8 節。計算一律呼叫 core.js，不另寫一套。
'use strict';
const core = require('../../core.js');

// 正式存檔的部位欄位：手持存在 state.item；沒穿時的值不能用刪除代替
const SLOTS = {
  hat: { field: 'hat', empty: '' }, body: { field: 'body', empty: '🧑' }, hand: { field: 'item', empty: '' },
  bg: { field: 'bg', empty: '🌿' }, title: { field: 'title', empty: '' },
};
const FACE = { m: '🧔', f: '👩', n: '🧑' };   // 衣服欄位也可能存臉孔（建角色時依性別寫入），不是裝備
const list = v => (Array.isArray(v) ? v.filter(i => i && typeof i === 'object') : []);
const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d);
const wornKey = i => (i.slot === 'title' ? i.name : i.emoji);
// 章號統一成存檔鍵：26／'26'／'ACT26' → 'ACT26'。內容檔沒有的章照原樣留著，不能因為查不到就當成不存在
function keyOf(ch) {
  if (ch == null || ch === 'starter' || ch === 'title') return null;
  const c = core.getChapter(ch);
  return c ? core.chapterKey(c.chapter) : /^\d+$/.test(String(ch)) ? `ACT${ch}` : String(ch);
}

// 一件裝備：經文只給現行內容查得到的，查不到回空字串，由畫面改放「回到這一章」
function itemView(i) {
  const title = i.slot === 'title', t = title && core.TITLE_LADDER.find(x => x.name === i.name);
  return { id: core.itemIdentity(i), slot: i.slot, emoji: i.emoji || '', name: i.name || '', art: wornKey(i) ? `${i.slot}|${wornKey(i)}` : null,
    chapter: title ? null : keyOf(i.chapter), origin: i.chapter === 'starter' ? 'starter' : title ? 'title' : 'chapter',
    verse: core.currentItemVerse(i), verseRef: t ? t.ref : '', wearable: !!wornKey(i) && !!SLOTS[i.slot] };
}
// 身上穿的：正式版只存圖示，同圖可能對到好幾件 → 全部列出（James 2026-12-22 做法乙），不猜是哪一件。
// 臉孔和裝備也可能同圖（民 34「一個首領」就是 🧔）：先查背包；圖示又剛好是這個性別的臉孔時，標 maybeFace
function outfit(state) {
  const items = list(state.items), out = {};
  for (const [slot, { field, empty }] of Object.entries(SLOTS)) {
    const value = state[field] == null ? empty : state[field];
    if (value === empty) { out[slot] = { status: 'empty', value, sources: [] }; continue; }
    const sources = items.filter(i => i.slot === slot && wornKey(i) === value).map(itemView);
    const isFace = slot === 'body' && Object.values(FACE).includes(value);
    if (!sources.length && isFace) { out[slot] = { status: 'empty', value, sources }; continue; }
    out[slot] = { status: sources.length === 1 ? 'one' : sources.length ? 'many' : 'unknown', value, art: `${slot}|${value}`, sources };
    if (isFace && value === FACE[state.gender || 'n']) out[slot].maybeFace = true;
  }
  return out;
}
// 旅程順序：完成日 → 同一天照排程。不能靠物件的鍵順序（跨裝置合併後會亂）。日期壞掉的排最前面，不丟掉
let ORDER = null, orderOf = null;
function journey(completed) {
  if (orderOf !== globalThis.SCHEDULE) {
    ORDER = {}; let n = 0; orderOf = globalThis.SCHEDULE;
    Object.keys(orderOf).sort().forEach(d => orderOf[d].forEach(c => { ORDER[core.chapterKey(c)] = n++; }));
  }
  const c = completed || {}, at = k => ORDER[k] ?? 1e9, day = k => (isDate(c[k]) ? c[k] : '');
  return Object.keys(c).filter(k => c[k]).sort((a, b) => day(a).localeCompare(day(b)) || at(a) - at(b) || a.localeCompare(b));
}
// 成就：退役的不再發，但已得的一定看得到；給解鎖日期
function achievements(defs, unlockedAt) {
  const got = unlockedAt || {};
  return defs.filter(a => got[a.key] || !a.retired).map(a => ({ key: a.key, name: a.name, emoji: a.emoji, retired: !!a.retired, verse: a.verse, verseRef: a.verseRef, unlockedAt: got[a.key] || null }));
}
// 整個首頁要的資料。env：{ today, isGuest, unlockedAt, achievements }
// 掛載前正式程式要先跑過 renderAvatar()：漏發的稱號由 ensureTitleItems() 補，這裡只讀、不補。
function buildHomeView(state, env) {
  const completed = state.completed || {}, days = core.totalDevotionDays(completed), walked = journey(completed), dated = walked.filter(k => isDate(completed[k]));
  const day = core.getScheduleChapters(env.today), ready = day.filter(c => core.getChapter(c)), pick = core.todayChapterFor(env.today, completed);
  return Object.freeze({
    // isToday=false＝當天沒排程、或排程有但內容還沒做：正式版會回落到別天的章，畫面不能寫成「今日」
    chapter: pick == null ? null : core.chapterKey(pick), isToday: ready.length > 0,
    todayChapters: ready.map(core.chapterKey).map(key => ({ key, done: !!completed[key] })),
    lit: Object.values(completed).includes(env.today), days, chaptersDone: walked.length,
    level: Number(state.level) || 1, xp: Number(state.xp) || 0, name: state.name || '旅途中的信徒', gender: state.gender || 'n',
    outfit: outfit(state), items: list(state.items).map(itemView),
    wardrobe: { homeEntry: Math.max(days, Number(state.streak) || 0) >= 3, tryOnFromReward: true },
    journey: walked, lastDone: dated.length ? completed[dated[dated.length - 1]] : null,
    achievements: achievements(env.achievements || [], env.unlockedAt), isGuest: !!env.isGuest,
  });
}
// 某一章的回顧：沒有章節紀錄是正常狀況（訪客轉登入、早期玩家），只少顯示，不寫成遺失
function chapterMemory(state, chapter, record) {
  const key = keyOf(chapter), data = core.getChapter(key), date = (state.completed || {})[key];
  return { key, contentReady: !!data, doneDate: isDate(date) ? date : null, verse: data ? data.verse : '', verseRef: data ? data.verseRef : '',
    items: list(state.items).filter(i => keyOf(i.chapter) === key).map(itemView),
    note: record && record.reflectionText ? 'available' : record && record.hasReflection ? 'written-not-kept' : 'none' };   // 只給狀態，文字要玩家點開才讀（K23）
}
// 換裝意圖：玩家真的點了才呼叫。回傳正式存檔要改的欄位與值；卸下＝寫回沒穿時的值；和現在一樣就回 null（不能送出，會蓋掉別支手機剛換的）
function wearIntent(state, slot, id) {
  const s = SLOTS[slot];
  if (!s) throw new Error('沒有這個部位：' + slot);
  let value = s.empty;
  if (id !== null) {
    const i = list(state.items).find(x => x.slot === slot && core.itemIdentity(x) === id);
    if (!i || !wornKey(i)) throw new Error('背包裡沒有這一件，或這件資料不完整：' + id);
    value = wornKey(i);
  }
  return (state[s.field] == null ? s.empty : state[s.field]) === value ? null : { field: s.field, value };
}
module.exports = { SLOTS, FACE, keyOf, itemView, outfit, journey, achievements, buildHomeView, chapterMemory, wearIntent };
