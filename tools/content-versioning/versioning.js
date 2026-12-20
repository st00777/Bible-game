// 內容版本管理・純邏輯（隔離模組，2026-12-20）
// ─────────────────────────────────────────────────────────────
// ★ 這支檔案「不被遊戲載入」：bible-game-v2.html／index.html／app.js 都不引用它，deploy.sh 也不複製它。
//   它只給兩種人用：
//     1. 護欄測試 test/content-freeze.test.js 與快照腳本 scripts/content-freeze.js（現在就生效）
//     2. 隔離測試 test/content-versioning.test.js（驗證設計，正式玩家資料完全不碰）
//   設計全文：docs/content-versioning-design.md。
//
// 白話：日記只存玩家選的「字母」，畫面再拿字母去「現在的」content.js 查文字。
//   所以題目一改，舊日記的意思就跟著被改掉。這裡的函式負責三件事：
//     ① 算「凍結欄位指紋」（看得出哪章的日記用字被改了）
//     ② 推斷一筆舊紀錄當時看到的是第幾版（contentRev；沒寫就靠完成日期推）
//     ③ 決定日記該顯示哪一版；拿不到當時那版時，寧可只顯示字母，也不把新文字當成玩家當年選的
//
// 不依賴 DOM、fs、Firestore；Node 與瀏覽器都能跑（TextEncoder＋BigInt）。
'use strict';

// 版本管理還沒上線（P1 須 James 另行同意）。這個開關只給護欄看：沒上線前，章節不准帶 rev。
const VERSIONING_ENABLED = false;

// 指紋演算法名稱；改演算法＝整份快照要重產，所以名稱寫進快照檔，對不上時測試會直接講。
const ALGORITHM = 'fnv1a64/canonical-json/v1';

// ── 凍結欄位（以 app.js 實際讀取為準；行號見設計文件第二節）───────────────
// 日記與「已完成章重看」會把這些欄位跟玩家紀錄（字母、互動結果）配在一起顯示，
// 所以它們的「文字」就是玩家歷史的一部分。
//   choice   ＝ choices[].k＋text、responses[字母]           （日記詳情「你的選擇」「情境回應」）
//   refl     ＝ reflectionTitle、reflection                    （日記列表標題、搜尋、日記詳情「默想主題」）
//   interact ＝ interact.kind、items[].text、pairs[].l／r、doneText、skipText
//               （日記詳情「經文裡的一幕／線索」、已完成互動章重看的「當時的回饋」）
// 刻意「不」凍結：verse／verseRef（金句）、baseItem／bonusItem 的 desc（背包存的是領取當時的副本）、
//   guide、scene、sceneEmoji、q、interact.prompt／hint、node、type、readTime、choices[].ref（回顧章 emoji 來源），
//   以及 interact 各項的 ref（節號是出處標註，更正節號不改意思；利 15 配對題的節號更正不能被擋）。
const FROZEN_PARTS = ['choice', 'refl', 'interact'];

// ── 正規化與雜湊 ──────────────────────────────────────────────
// 只抹掉「畫面上看不出差別」的差異：Unicode NFC、換行統一、頭尾空白、連續半形空白／Tab 併一格。
// 全形空白（U+3000）、標點、全半形都「不」抹：那些玩家看得到。
function normalizeText(s) {
  if (s === undefined || s === null) return '';
  return String(s).normalize('NFC').replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
}

// 鍵排序後的 JSON：同樣的內容不管物件鍵順序如何，字串都一樣。
function canonicalJSON(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
  if (Array.isArray(v)) return '[' + v.map(canonicalJSON).join(',') + ']';
  return '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + canonicalJSON(v[k])).join(',') + '}';
}

// FNV-1a 64 位元（UTF-8 位元組）。不是密碼學雜湊：用途是「抓意外改動」，不是防惡意偽造。
const FNV_OFFSET = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;
const MASK64 = 0xffffffffffffffffn;
function fnv1a64(str) {
  const bytes = new TextEncoder().encode(String(str));
  let h = FNV_OFFSET;
  for (const b of bytes) { h ^= BigInt(b); h = (h * FNV_PRIME) & MASK64; }
  return h.toString(16).padStart(16, '0');
}

// ── 凍結檢視 ─────────────────────────────────────────────────
// withRefs=false：算指紋用（不含節號）；withRefs=true：封存與顯示用（保留節號）。
// 封存表的每一版也存成「章節物件的子集合」形狀，所以同一個函式可以吃章節，也可以吃封存版。
function frozenView(ch, withRefs) {
  const c = ch || {};
  const choices = {};
  (Array.isArray(c.choices) ? c.choices : []).forEach(x => { if (x && x.k) choices[String(x.k)] = normalizeText(x.text); });
  const responses = {};
  Object.keys(c.responses || {}).forEach(k => { responses[k] = normalizeText(c.responses[k]); });
  let interact = null;
  const it = c.interact;
  if (it && it.kind) {
    interact = { kind: String(it.kind), doneText: normalizeText(it.doneText), skipText: normalizeText(it.skipText) };
    if (Array.isArray(it.items)) interact.items = it.items.map(x => withRefs ? { text: normalizeText(x && x.text), ref: normalizeText(x && x.ref) } : { text: normalizeText(x && x.text) });
    if (Array.isArray(it.pairs)) interact.pairs = it.pairs.map(p => withRefs ? { l: normalizeText(p && p.l), r: normalizeText(p && p.r), ref: normalizeText(p && p.ref) } : { l: normalizeText(p && p.l), r: normalizeText(p && p.r) });
  }
  return {
    choice: { choices, responses },
    refl: { reflectionTitle: normalizeText(c.reflectionTitle), reflection: normalizeText(c.reflection) },
    interact,
  };
}

// 每一部分各一個指紋（測試失敗時才講得出「改到的是選項還是默想」）＋整章一個指紋（封存表驗證用）。
function frozenParts(ch) {
  const v = frozenView(ch, false);
  return { choice: fnv1a64(canonicalJSON(v.choice)), refl: fnv1a64(canonicalJSON(v.refl)), interact: v.interact ? fnv1a64(canonicalJSON(v.interact)) : '-' };
}
function fingerprint(ch) { return fnv1a64(canonicalJSON(frozenView(ch, false))); }

// 裝備識別（不變量 V11：背包、合併、穿戴都靠 章｜部位｜名稱｜emoji）。desc 不算：經文勘誤要能改。
function itemIdentityFingerprint(ch) {
  const c = ch || {};
  const pick = i => (i && typeof i === 'object') ? { emoji: String(i.emoji || ''), name: String(i.name || ''), slot: String(i.slot || '') } : null;
  const bonus = {};
  Object.keys(c.bonusItem || {}).forEach(k => {
    const v = c.bonusItem[k];
    // bonusItem 有兩種形狀：單件 { emoji,name,desc,slot } 或分性別 { default:{…}, m:{…} }
    if (v && typeof v === 'object') bonus[k] = pick(v);
  });
  const single = c.bonusItem && typeof c.bonusItem.emoji === 'string' ? pick(c.bonusItem) : null;
  return fnv1a64(canonicalJSON({ base: pick(c.baseItem), bonus: single || bonus }));
}

function chapterRev(ch) { return ch && Number.isInteger(ch.rev) && ch.rev >= 0 ? ch.rev : 0; }

// ── 護欄：拿 content 跟快照比（純函式；讀檔在測試與腳本）────────────────
// snapshot.chapters[key] = { rev, choice, refl, interact }；snapshot.items[key] = 裝備識別指紋
function compareToSnapshot(chapters, snapshot, keyOf) {
  const key = keyOf || (c => String(c.chapter));
  const snapCh = (snapshot && snapshot.chapters) || {};
  const snapItems = (snapshot && snapshot.items) || {};
  const out = { changed: [], added: [], removed: [], revProblems: [], itemChanged: [] };
  const seen = new Set();
  (chapters || []).forEach(ch => {
    const k = key(ch);
    seen.add(k);
    const rev = ch && ch.rev;
    if (!VERSIONING_ENABLED && rev !== undefined && rev !== 0) out.revProblems.push({ key: k, rev });
    const s = snapCh[k];
    if (!s) { out.added.push(k); return; }
    const now = frozenParts(ch);
    const parts = FROZEN_PARTS.filter(p => now[p] !== s[p]);
    if (parts.length) out.changed.push({ key: k, parts });
    if (snapItems[k] !== undefined && snapItems[k] !== itemIdentityFingerprint(ch)) out.itemChanged.push(k);
  });
  Object.keys(snapCh).forEach(k => { if (!seen.has(k)) out.removed.push(k); });
  return out;
}

// ═════════ 以下是「提案、未啟用」的日記顯示邏輯（P1 才會接進 app.js）═════════

// 封存表（提案檔名 content-archive.json，日記要用到舊版時才載入）：
//   { schema: 1, algorithm, chapters: { GEN36: { revs: { "0": { fp, retiredOn: 'YYYY-MM-DD', meaningChanged: true, view: {…章節子集合…} } } } } }
//   retiredOn ＝ 下一版在「正式站」上線的日期（台灣日期）＝這一版停止供應的日子。
function archivedRev(archive, key, rev) {
  const e = archive && archive.chapters && archive.chapters[key] && archive.chapters[key].revs;
  return e ? (e[rev] || e[String(rev)] || null) : null;
}

// 取得某章第 rev 版的「顯示用凍結檢視」；拿不到就回 view:null 與原因，絕不拿目前內容頂替。
function resolveRevView(key, rev, current, archive) {
  if (current && rev === chapterRev(current)) return { view: frozenView(current, true), source: 'current' };
  if (!archive) return { view: null, reason: 'archive-unavailable' };
  const e = archivedRev(archive, key, rev);
  if (!e || !e.view) return { view: null, reason: 'missing-rev' };
  if (e.fp !== fingerprint(e.view)) return { view: null, reason: 'corrupt' };
  return { view: frozenView(e.view, true), source: 'archive' };
}

// 第 k 版在正式站開始供應的日期（第 0 版＝基準，視為一直都在）。不知道就回 null。
function liveFrom(archive, key, k) {
  if (k === 0) return '';
  const prev = archivedRev(archive, key, k - 1);
  return prev && typeof prev.retiredOn === 'string' ? prev.retiredOn : null;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// 推斷一筆紀錄當時是第幾版。
//   recorded  ＝紀錄有 contentRev（新版程式在「建立完成紀錄那一刻」寫的，補送時不會改）
//   baseline  ＝紀錄沒 contentRev、這章從沒改版過 → 就是第 0 版
//   inferred  ＝紀錄沒 contentRev（舊版程式或版本管理前），靠完成日期只剩一個可能
//   ambiguous ＝同上但有好幾個可能（例：舊程式＋新內容混載、或封存表拿不到日期）
//   future    ＝紀錄的版本比這支手機的內容還新（這支手機的 content.js 是舊快取）
//   invalid   ＝contentRev 不是非負整數（壞資料）
// ★ 推斷只在「顯示」時做，永遠不寫回玩家資料。
function inferRev(key, record, current, archive) {
  const r = record || {};
  const cur = current ? chapterRev(current) : null;
  // 這支手機的 content.js 可能是舊快取、封存表卻是新的 → 取兩者看得到的最大版本，寧可多列候選（多列只會讓顯示更保守）
  const maxRev = Math.max(cur !== null ? cur : 0, maxArchivedRev(archive, key) + 1);
  const all = []; for (let k = 0; k <= Math.max(0, maxRev); k++) all.push(k);
  if (r.contentRev !== undefined && r.contentRev !== null) {
    if (!Number.isInteger(r.contentRev) || r.contentRev < 0) return { how: 'invalid', candidates: all };
    if (cur !== null && r.contentRev > cur) return { how: 'future', candidates: [r.contentRev] };
    return { how: 'recorded', candidates: [r.contentRev] };
  }
  if (cur === 0 && maxArchivedRev(archive, key) < 0) return { how: 'baseline', candidates: [0] };
  // 沒寫 contentRev ＝ 舊版程式寫的；舊程式可能還開著任何一個「當天以前上線過」的版本。
  if (!archive || typeof r.date !== 'string' || !DATE_RE.test(r.date)) return { how: 'ambiguous', candidates: all };
  // 寬限一天：紀錄日期是玩家手機的當地日期、上線日是台灣日期；海外時差或上線當天早上都可能落在交界，
  // 所以新版上線日 ≤ 完成日＋1 天，就把新版也算進候選（多列只會讓顯示更保守）。
  const edge = addDays(r.date, 1);
  const cands = [];
  for (const k of all) {
    const from = liveFrom(archive, key, k);
    if (from === null) { return { how: 'ambiguous', candidates: all }; }
    if (from <= edge) cands.push(k);
  }
  return { how: cands.length === 1 ? 'inferred' : 'ambiguous', candidates: cands.length ? cands : all };
}
function addDays(ymd, n) {
  const d = new Date(ymd + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function maxArchivedRev(archive, key) {
  const e = archive && archive.chapters && archive.chapters[key] && archive.chapters[key].revs;
  if (!e) return -1;
  return Object.keys(e).map(Number).filter(Number.isInteger).reduce((m, v) => Math.max(m, v), -1);
}

// 所有候選版本在某個值上都一致才算「確定」；任何一版拿不到就不確定。
function agree(views, pick) {
  if (!views.length || views.some(v => !v)) return { ok: false };
  const vals = views.map(pick);
  if (vals.some(v => v === undefined || v === null || v === '')) return { ok: false };
  const first = canonicalJSON(vals[0]);
  return vals.every(v => canonicalJSON(v) === first) ? { ok: true, value: vals[vals.length - 1] } : { ok: false };
}
// 比較用（不含節號）：節號是出處，只有節號不同不算意思不同；顯示時用最新那一版的節號。
function stripRefs(lines) { return (lines || []).map(l => ({ text: l.text })); }

const NOTICE = {
  choice: '這題後來改過。以下是你當時選的字母；當時的選項文字這裡暫時拿不到，所以不顯示，以免把新的文字當成你的選擇。',
  response: '這題的回應後來改過，當時的回應這裡暫時拿不到。',
  refl: '這章的默想題目後來改過；下面是你當時寫的默想。',
  interact: '這章的經文活動後來改過，當時的內容這裡暫時拿不到。',
  future: '這篇紀錄用的是較新的內容，重新整理頁面後就能看到。',
};

// 日記（與已完成互動章重看）要顯示什麼。玩家自己寫的默想、AI 回應、心情、日期永遠照紀錄顯示，不在這裡決定。
//   回傳每一區：show ＝ 'full'（照當時文字）｜'letterOnly'（只給字母）｜'partial'｜'hidden'｜'none'（這筆沒有這一區）
function decideDiaryView({ key, current, record, archive }) {
  const rec = record || {};
  const revInfo = inferRev(key, rec, current, archive);
  const reflRec = (rec.reflectionContentRev !== undefined && rec.reflectionContentRev !== null)
    ? Object.assign({}, rec, { contentRev: rec.reflectionContentRev }) : rec;
  const reflRevInfo = reflRec === rec ? revInfo : inferRev(key, reflRec, current, archive);
  const viewsFor = info => info.candidates.map(k => resolveRevView(key, k, current, archive).view);
  const views = viewsFor(revInfo);
  const reflViews = reflRec === rec ? views : viewsFor(reflRevInfo);
  const futureNote = revInfo.how === 'future' ? NOTICE.future : null;

  // 選擇＋回應
  let choice;
  const letter = typeof rec.choiceSelected === 'string' ? rec.choiceSelected : '';
  if (!letter) choice = { show: 'none' };
  else {
    const t = agree(views, v => v.choice.choices[letter]);
    if (!t.ok) choice = { show: 'letterOnly', letter, notice: futureNote || NOTICE.choice };
    else {
      const rsp = agree(views, v => v.choice.responses[letter]);
      choice = rsp.ok ? { show: 'full', letter, text: t.value, response: rsp.value }
        : { show: 'partial', letter, text: t.value, notice: futureNote || NOTICE.response };
    }
  }

  // 默想題目（只影響「題目」與列表標題；玩家寫的字照常顯示）
  const title = agree(reflViews, v => v.refl.reflectionTitle);
  const prompt = agree(reflViews, v => v.refl.reflection);
  const reflection = (title.ok && prompt.ok) ? { show: 'full', title: title.value, prompt: prompt.value }
    : { show: 'hidden', notice: (reflRevInfo.how === 'future' ? NOTICE.future : NOTICE.refl) };

  // 經文活動（排序／配對）
  let interact;
  const ia = rec.interact;
  if (!ia || typeof ia !== 'object') interact = { show: 'none' };
  else {
    const kindOk = agree(views, v => v.interact && (ia.kind ? (v.interact.kind === ia.kind ? v.interact.kind : null) : v.interact.kind));
    if (!kindOk.ok) interact = { show: 'hidden', notice: futureNote || NOTICE.interact };
    else {
      const linesKey = kindOk.value === 'order' ? 'items' : 'pairs';
      const lines = agree(views, v => stripRefs(v.interact[linesKey]));
      const latestLines = views[views.length - 1].interact[linesKey];
      const resKey = ia.result === 'skip' ? 'skipText' : ia.result === 'done' ? 'doneText' : null;
      const res = resKey ? agree(views, v => v.interact[resKey]) : { ok: false };
      if (!lines.ok) interact = { show: 'hidden', notice: futureNote || NOTICE.interact };
      else interact = { show: (res.ok || !resKey) ? 'full' : 'partial', kind: kindOk.value, lines: latestLines, resultText: res.ok ? res.value : null };
    }
  }
  return { rev: revInfo, reflectionRev: reflRevInfo, choice, reflection, interact };
}

// ── P1 寫入規則（提案）：建立紀錄時蓋版本章；補送時一個字都不改 ───────────
// 建立完成紀錄（saveChapterRecord 建 entry 的那一刻）呼叫：拿「玩家眼前那份內容」的 rev。
function stampEntry(entry, chapterShown) {
  return Object.assign({}, entry, { contentRev: chapterRev(chapterShown) });
}
// 交易內 planChapterWrite 之外多寫的版本欄位（existing＝雲端現有紀錄或 null）。
//   create  ：entry 有 contentRev 才寫（舊佇列補送的 entry 沒有 → 不寫、不猜）
//   upgrade ：補默想時，若這次默想所見的版本跟原紀錄不同，另記 reflectionContentRev；選擇的版本不動
//   noop    ：什麼都不寫
function planVersionFields(existing, entry) {
  const has = Number.isInteger(entry && entry.contentRev);
  if (!existing) return has ? { contentRev: entry.contentRev } : {};
  if (entry && entry.hasReflection && !existing.hasReflection) {
    return (has && entry.contentRev !== existing.contentRev) ? { reflectionContentRev: entry.contentRev } : {};
  }
  return {};
}

// ── 封存表建置期檢查（P2 起由測試呼叫）──────────────────────────
// 目前 rev = n 的章，封存表必須有 0…n-1 每一版、指紋要對、retiredOn 要是日期且遞增。
function checkArchive(chapters, archive, keyOf) {
  const key = keyOf || (c => String(c.chapter));
  const problems = [];
  (chapters || []).forEach(ch => {
    const k = key(ch); const n = chapterRev(ch);
    let prevDate = '';
    for (let r = 0; r < n; r++) {
      const e = archivedRev(archive, k, r);
      if (!e) { problems.push(`${k}：缺第 ${r} 版封存`); continue; }
      if (!e.view || e.fp !== fingerprint(e.view)) problems.push(`${k}：第 ${r} 版封存指紋不符（封存內容被改過或抄錯）`);
      if (typeof e.retiredOn !== 'string' || !DATE_RE.test(e.retiredOn)) problems.push(`${k}：第 ${r} 版缺 retiredOn 日期`);
      else if (e.retiredOn < prevDate) problems.push(`${k}：第 ${r} 版 retiredOn 早於前一版`);
      else prevDate = e.retiredOn;
    }
    if (n > 0 && archivedRev(archive, k, n - 1) && fingerprint(archivedRev(archive, k, n - 1).view) === fingerprint(ch)) {
      problems.push(`${k}：升了 rev 但凍結欄位跟上一版一樣（不需要升版）`);
    }
  });
  return problems;
}

module.exports = {
  VERSIONING_ENABLED, ALGORITHM, FROZEN_PARTS, NOTICE,
  normalizeText, canonicalJSON, fnv1a64, frozenView, frozenParts, fingerprint, itemIdentityFingerprint, chapterRev,
  compareToSnapshot, resolveRevView, inferRev, decideDiaryView, stampEntry, planVersionFields, checkArchive,
};
