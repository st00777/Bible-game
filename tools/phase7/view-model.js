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
const FACES = ['🧑', '🧔', '👩'];   // 衣服欄位也可能存臉孔（建角色時寫入），不是裝備
const wornKey = i => (i.slot === 'title' ? i.name : i.emoji);
const sourceKey = i => { const c = i.chapter == null ? null : core.getChapter(i.chapter); return c ? core.chapterKey(c.chapter) : null; };

// 一件裝備：經文只給現行內容查得到的，查不到回空字串，由畫面改放「回到這一章」
function itemView(i) {
  return { id: core.itemIdentity(i), slot: i.slot, emoji: i.emoji, name: i.name, art: `${i.slot}|${wornKey(i)}`,
    chapter: sourceKey(i), origin: i.chapter === 'starter' ? 'starter' : i.slot === 'title' ? 'title' : sourceKey(i) ? 'chapter' : 'unknown',
    verse: core.currentItemVerse(i) };
}
// 身上穿的：正式版只存圖示，同圖可能對到好幾件 → 全部列出（James 2026-12-22 做法乙），不猜是哪一件
function outfit(state) {
  const items = (state.items || []).filter(Boolean), out = {};
  for (const [slot, { field, empty }] of Object.entries(SLOTS)) {
    const value = state[field] === undefined ? empty : state[field];
    if (value === empty || (slot === 'body' && FACES.includes(value))) { out[slot] = { status: 'empty', value, sources: [] }; continue; }
    const hit = items.filter(i => i.slot === slot && wornKey(i) === value).map(itemView);
    out[slot] = { status: hit.length === 1 ? 'one' : hit.length ? 'many' : 'unknown', value, art: `${slot}|${value}`, sources: hit };
  }
  return out;
}
// 旅程順序：完成日 → 同一天照排程。不能靠物件的鍵順序（跨裝置合併後會亂）
let ORDER = null, orderOf = null;
function journey(completed) {
  if (orderOf !== globalThis.SCHEDULE) {
    ORDER = {}; let n = 0; orderOf = globalThis.SCHEDULE;
    Object.keys(orderOf).sort().forEach(d => orderOf[d].forEach(c => { ORDER[core.chapterKey(c)] = n++; }));
  }
  const at = k => ORDER[k] ?? 1e9;
  return Object.keys(completed || {}).sort((a, b) => String(completed[a]).localeCompare(String(completed[b])) || at(a) - at(b) || a.localeCompare(b));
}
// 成就：退役的不再發，但已得的一定看得到；給解鎖日期
function achievements(list, unlockedAt) {
  const got = unlockedAt || {};
  return list.filter(a => got[a.key] || !a.retired).map(a => ({ key: a.key, name: a.name, emoji: a.emoji, retired: !!a.retired, unlockedAt: got[a.key] || null }));
}
// 整個首頁要的資料。env：{ today, isGuest, unlockedAt, achievements }
function buildHomeView(state, env) {
  const completed = state.completed || {}, days = core.totalDevotionDays(completed), walked = journey(completed);
  const chapters = core.getScheduleChapters(env.today).map(core.chapterKey), today = core.todayChapterFor(env.today, completed);
  return Object.freeze({
    today: today == null ? null : core.chapterKey(today), scheduled: chapters.length > 0,   // scheduled=false＝當天沒有排程，畫面不能寫成「今日」
    todayChapters: chapters.map(key => ({ key, done: !!completed[key] })),
    lit: Object.values(completed).includes(env.today), days, chaptersDone: Object.keys(completed).length,
    level: state.level, xp: state.xp, name: state.name, gender: state.gender || 'n',
    outfit: outfit(state), items: (state.items || []).filter(Boolean).map(itemView),
    wardrobe: { homeEntry: Math.max(days, Number(state.streak) || 0) >= 3, tryOnFromReward: true },
    journey: walked, lastDone: walked.length ? completed[walked[walked.length - 1]] : null,
    achievements: achievements(env.achievements || [], env.unlockedAt), isGuest: !!env.isGuest,
  });
}
// 某一章的回顧：沒有章節紀錄是正常狀況（訪客轉登入、早期玩家），只少顯示，不寫成遺失
function chapterMemory(state, key, record) {
  const data = core.getChapter(key);
  return { key, doneDate: (state.completed || {})[key] || null, verse: data ? data.verse : '', verseRef: data ? data.verseRef : '',
    items: (state.items || []).filter(i => i && sourceKey(i) === key).map(itemView),
    note: record && record.reflectionText ? 'available' : record && record.hasReflection ? 'written-not-kept' : 'none' };   // 只給狀態，文字要玩家點開才讀（K23）
}
// 換裝意圖：回傳正式存檔要改的欄位與值。卸下＝寫回沒穿時的值
function wearIntent(state, slot, id) {
  const s = SLOTS[slot];
  if (!s) throw new Error('沒有這個部位：' + slot);
  if (id === null) return { field: s.field, value: s.empty };
  const i = (state.items || []).find(x => x && x.slot === slot && core.itemIdentity(x) === id);
  if (!i) throw new Error('背包裡沒有這一件：' + id);
  return { field: s.field, value: wornKey(i) };
}
module.exports = { SLOTS, FACES, itemView, outfit, journey, achievements, buildHomeView, chapterMemory, wearIntent };
