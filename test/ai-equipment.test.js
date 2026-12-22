// AI 默想請求帶出去的裝備經文（2026-12-22）：只准送「現在的內容檔查得到、且字是現行版本」的經文。
// 全程合成玩家＋假 AI：不連網、不讀任何真實玩家資料。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const Module = require('module');

const ROOT = path.join(__dirname, '..');
const { loadContent } = require('../scripts/validate-content.js');
const real = loadContent(path.join(ROOT, 'content.js'));
globalThis.CHAPTERS = real.CHAPTERS; globalThis.BOOKS = real.BOOKS; globalThis.SCHEDULE = real.SCHEDULE;
const core = require('../core.js');
core.resetChapterIndex();

const chapterItem = (ch, which) => ({ ...core.getChapter(ch)[which], chapter: core.getChapter(ch).chapter });
const wear = (...items) => {
  const s = { hat: '', body: '🧑', item: '', bg: '🌿', title: '', items };
  items.forEach(i => { if (i.slot === 'title') s.title = i.name; else s[i.slot === 'hand' ? 'item' : i.slot] = i.emoji; });
  return s;
};

test('現行裝備：每件都查得到自己；除了已知有出入的，送出去的字＝內容檔現在的字', () => {
  let n = 0, skipped = 0;
  for (const c of real.CHAPTERS) for (const w of ['baseItem', 'bonusItem']) {
    const it = { ...c[w], chapter: c.chapter }, now = c[w].desc.trim(); n++;
    assert.equal(core.currentItemVerse(it), now, `${c.chapter} ${w}`);
    const bad = core.UNVERIFIED_ITEMS.has(`${c.chapter}|${w.replace('Item', '')}`); if (bad) skipped++;
    assert.equal(core.verifiedItemVerse(it), bad ? '' : now, `${c.chapter} ${w}`);
  }
  assert.ok(n >= 630); assert.equal(skipped, core.UNVERIFIED_ITEMS.size);
});

test('已知有出入的清單＝經文基線裡的 FAIL 項（修好一件，兩邊一起刪）', () => {
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/scripture-baseline.json'), 'utf8')).entries;
  const want = [...new Set(base.filter(e => ['base', 'bonus'].includes(e.field) && /^FAIL/.test(e.verdict)).map(e => `${e.key}|${e.field}`))].sort();
  assert.deepEqual([...core.UNVERIFIED_ITEMS].sort(), want);
});

test('已勘誤：背包存著舊字，送出去的是現行的字；背包本身不變', () => {
  const now = chapterItem('ROM2', 'baseItem');
  const old = { ...now, desc: '「這是勘誤前的舊字」' };
  const state = wear(old); const before = JSON.stringify(state);
  assert.deepEqual(core.equippedVerses(state), [now.desc]);
  assert.equal(JSON.stringify(state), before);
});

test('使徒行傳：章號存成數字、字串或 ACT26 都查得到', () => {
  const it = chapterItem(26, 'baseItem');
  for (const chapter of [26, '26', 'ACT26']) assert.equal(core.verifiedItemVerse({ ...it, chapter }), it.desc.trim());
});

test('來源不明一律不送：改過名的舊裝備、沒有章號、章不存在、開發者模式裝備、壞資料', () => {
  const mirror = { emoji: '🪞', name: '誠實的鏡子', desc: '「舊裝備的字」', slot: 'hat', chapter: 'ROM2' };   // 8 件換過識別的舊裝備之一
  const cases = [mirror,
    { ...chapterItem('ROM2', 'baseItem'), chapter: undefined },
    { ...chapterItem('ROM2', 'baseItem'), chapter: 'ROM99' },
    { ...chapterItem('ROM2', 'baseItem'), slot: 'title' },
    { emoji: '🩱', name: '腓立比的囚衣', desc: '「不是經文」', slot: 'body', chapter: 16 },
    { emoji: '📖', name: '不存在的稱號', desc: '「不是經文」', slot: 'title', chapter: 'title' }];
  for (const c of cases) { assert.equal(core.verifiedItemVerse(c), '', JSON.stringify(c)); assert.deepEqual(core.equippedVerses(wear(c)), []); }
  for (const bad of [null, undefined, 'x', 3, {}]) assert.equal(core.verifiedItemVerse(bad), '');
  assert.deepEqual(core.equippedVerses({}), []);
  assert.deepEqual(core.equippedVerses({ items: [null, {}] }), []);
});

test('初始裝備與稱號：舊玩家背包是勘誤前的字，送出去的是現行的字', () => {
  const cloak = { emoji: '🧥', name: '先知的斗篷', desc: '「你受的膏油勝過同伴」——使命的外袍', slot: 'body', chapter: 'starter' };
  const title = { ...core.titlesForBooks(1)[0], desc: '「舊的稱號字」' };
  assert.deepEqual(core.equippedVerses(wear(cloak, title)), [core.STARTER_ITEMS.m[0].desc, core.TITLE_LADDER[0].desc]);
});

test('只送穿著的、去重、最多四句；同圖多件時每件都要各自有來源', () => {
  const crowns = real.CHAPTERS.flatMap(c => ['baseItem', 'bonusItem'].map(w => ({ ...c[w], chapter: c.chapter }))).filter(i => i.slot === 'hat' && i.emoji === '👑');
  assert.ok(crowns.length >= 5);
  const ghost = { emoji: '👑', name: '來路不明的冠冕', desc: '「不是經文」', slot: 'hat', chapter: 'ROM2' };
  const out = core.equippedVerses({ hat: '👑', body: '🧑', item: '', bg: '', items: [ghost, ...crowns, chapterItem('ROM2', 'baseItem')] });
  assert.equal(out.length, 4);
  assert.deepEqual(out, Array.from(crowns.slice(0, 4), i => i.desc));   // ghost 排第一也不會送出
  assert.deepEqual(core.equippedVerses({ hat: '', body: '🧑', item: '', bg: '', items: crowns }), []);
});

// ---------- app.js 端：新舊檔混搭（GitHub Pages 快取約 10 分鐘） ----------
const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const vm = require('vm');
const cut = name => { const a = app.indexOf(`function ${name}(`); return app.slice(a, app.indexOf('\n}\n', a) + 3); };

test('app.js：送給 AI 的 equipment 只來自 aiEquipment', () => {
  assert.equal((app.match(/^\s*equipment:/gm) || []).length, 1);
  assert.match(app, /^\s*equipment: aiEquipment\(\),/m);
});

test('新 app.js 配舊 core.js：裝備經文整段不送，也不會出錯', () => {
  const run = extra => vm.runInNewContext(`${cut('aiEquipment')}; aiEquipment()`, { state: {}, equippedVerses: () => ['「舊字」'], ...extra });
  assert.deepEqual([...run({})], []);
  assert.deepEqual([...run({ verifiedItemVerse() {} })], ['「舊字」']);
});

test('初始裝備補發：混搭期間沒拿到、後來有同圖章節裝備的人也補得到；已經有的人照舊不重發', () => {
  const give = (items, withCore = true) => { const state = { items }; vm.runInNewContext(`${cut('giveGenderItems')}; giveGenderItems('m')`, { state, ...(withCore ? { starterItems: core.starterItems } : {}) }); return state.items.filter(i => i.chapter === 'starter').map(i => i.emoji); };
  const same = { emoji: '🧥', name: '選出來的人', slot: 'body', chapter: 'NUM8' };
  assert.deepEqual(give([], false), []);
  assert.deepEqual(give([same]), ['🧥', '⚔️']);
  assert.deepEqual(give([...core.starterItems('m')]), ['🧥', '⚔️']);
  assert.deepEqual(give([core.starterItems('m')[1], same]), ['⚔️']);   // 舊行為：有初始裝備時照圖示判重
});

// ---------- 接到真的後端函式，AI 換成假的 ----------
// functions/index.js 的套件（firebase-admin 等）用空殼代替；fetch 攔下來看「AI 實際會讀到什麼」。
function loadAiReflection() {
  const file = path.join(ROOT, 'functions/index.js');
  const orig = Module._load;
  const secret = () => ({ value: () => 'FAKE' });
  Module._load = function (id, parent, isMain) {
    if (id === 'firebase-admin') return { initializeApp() {}, firestore: () => ({}), auth: () => ({}) };
    if (/^firebase-functions/.test(id)) return { onRequest: (o, h) => h, onSchedule: (o, h) => h, defineSecret: secret, setGlobalOptions() {} };
    return orig.call(this, id, parent, isMain);
  };
  try { delete require.cache[file]; return require(file).aiReflection; } finally { Module._load = orig; }
}

test('整條路：合成玩家 → 請求 → 後端組 prompt → 假 AI，prompt 裡沒有舊字與來源不明的字', async () => {
  const now = chapterItem('ROM2', 'baseItem');
  const state = wear({ ...now, desc: '「舊字甲」' },
    { emoji: '🧥', name: '先知的斗篷', desc: '「舊字乙」', slot: 'body', chapter: 'starter' },
    { emoji: '❓', name: '不明', desc: '「舊字丙」', slot: now.slot === 'bg' ? 'hand' : 'bg', chapter: 'XXX1' });
  const equipment = core.equippedVerses(state);
  const handler = loadAiReflection();
  const realFetch = globalThis.fetch, log = console.log; const sent = [];
  globalThis.fetch = async (url, init) => { sent.push({ url: String(url), body: init.body }); return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: '（假的 AI 回應）' }] } }] }) }; };
  console.log = () => {};
  let reply;
  try {
    const res = { status() { return this; }, json(x) { reply = x; } };
    await handler({ method: 'POST', body: { chapter: '羅馬書 第2章', reflectionTitle: '合成題目', playerText: '合成的默想', uid: 'synthetic-player', equipment } }, res);
    assert.equal(reply.aiResponse, '（假的 AI 回應）');
    assert.equal(sent.length, 1);
    assert.ok(sent[0].body.includes(now.desc) && sent[0].body.includes(core.STARTER_ITEMS.m[0].desc));
    assert.ok(!/舊字[甲乙丙]/.test(sent[0].body));
    // 全部來源不明 → 裝備那一段整個不出現
    await handler({ method: 'POST', body: { chapter: 'x', playerText: '合成的默想', equipment: core.equippedVerses(wear({ emoji: '❓', name: '不明', desc: '「舊字丙」', slot: 'bg', chapter: 'XXX1' })) } }, res);
    assert.ok(!sent[1].body.includes('隨身帶著幾句經文'));
  } finally { globalThis.fetch = realFetch; console.log = log; }
});
