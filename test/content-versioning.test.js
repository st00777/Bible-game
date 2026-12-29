// 內容版本管理・隔離測試（2026-12-20；設計 docs/content-versioning-design.md）
// ─────────────────────────────────────────────────────────────
// 驗的是「提案、未啟用」的設計：tools/content-versioning/versioning.js 不被遊戲載入，
// 這裡只用假資料，不碰 Firestore、不碰 content.js、不改 app.js 行為。
// 五個情境：離線補送、新舊客戶端混用、舊日記、提前完成、封存遺失。
// 一條總原則貫穿全部：拿不到「當時那一版」時，寧可只顯示字母，也絕不把新文字當成玩家當年選的。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const V = require('../tools/content-versioning/versioning.js');
const core = require('../core.js');

const ROOT = path.join(__dirname, '..');

// ── 假內容：同一章兩版 ─────────────────────────────────────────
// rev0 → rev1：B 選項換了立場、B 回應改寫、默想引導換了問法；A、C、D 與默想標題沒變。
const REV0 = {
  chapter: 'GEN36',
  choices: [{ k: 'A', text: '我會先安靜聽' }, { k: 'B', text: '我覺得以掃活該' }, { k: 'C', text: '我會替他難過' }, { k: 'D', text: '我想問神為什麼' }],
  responses: { A: '回A', B: '回B（舊）', C: '回C', D: '回D' },
  reflectionTitle: '被寫下來的人', reflection: '舊引導：你覺得自己是配角嗎？',
};
const REV1 = Object.assign({}, REV0, {
  rev: 1,
  choices: [REV0.choices[0], { k: 'B', text: '我想知道經文怎麼寫以掃的後代' }, REV0.choices[2], REV0.choices[3]],
  responses: Object.assign({}, REV0.responses, { B: '回B（新）' }),
  reflection: '新引導：被寫下來，跟站不站在主線上，有什麼不同？',
});
// 正式封存表的形狀（提案檔 content-archive.json）
const archiveOf = (entries) => ({ schema: 1, algorithm: V.ALGORITHM, chapters: entries });
const entry = (view, retiredOn, extra) => Object.assign({ fp: V.fingerprint(view), retiredOn, meaningChanged: true, view }, extra || {});
const ARCHIVE = archiveOf({ GEN36: { revs: { 0: entry(REV0, '2027-01-10') } } });
const KEY = 'GEN36';

// 總原則檢查：只要顯示了文字，那段文字一定屬於「當時可能看到的版本」；新版獨有的文字絕不出現。
function assertNoNewTextAsHistory(view, letter) {
  const oldText = REV0.choices.find(c => c.k === letter).text, newText = REV1.choices.find(c => c.k === letter).text;
  if (newText !== oldText && view.choice.text !== undefined) assert.notEqual(view.choice.text, newText, '把新版選項當成玩家當年的選擇');
  if (REV1.responses[letter] !== REV0.responses[letter] && view.choice.response !== undefined) assert.notEqual(view.choice.response, REV1.responses[letter], '把新版回應當成當時的回應');
  if (view.reflection.show === 'full') assert.notEqual(view.reflection.prompt, REV1.reflection, '把新版默想引導當成玩家當時回應的題目');
}

// ═══ 情境一：離線補送（用舊版作答、內容更新後才送出）═══════════════════
test('情境一-a 新版程式：離線時用第 0 版作答，更新到第 1 版後才補送 → 日記仍顯示第 0 版', () => {
  // 作答當下：玩家眼前是 REV0；建立 entry 時就蓋章（不是補送時）
  const e = V.stampEntry({ key: KEY, date: '2027-01-09', choiceSelected: 'B', hasReflection: true }, REV0);
  assert.equal(e.contentRev, 0);
  // 1/11 才連上網，此時手機已載入 REV1；補送用同一筆 entry，交易內只照 entry 寫
  const fields = V.planVersionFields(null, e);
  assert.deepEqual(fields, { contentRev: 0 });
  const record = Object.assign({ date: e.date, choiceSelected: 'B', hasReflection: true }, fields);
  const v = V.decideDiaryView({ key: KEY, current: REV1, record, archive: ARCHIVE });
  assert.equal(v.rev.how, 'recorded');
  assert.deepEqual([v.choice.show, v.choice.text, v.choice.response], ['full', '我覺得以掃活該', '回B（舊）']);
  assert.equal(v.reflection.prompt, REV0.reflection);
  assertNoNewTextAsHistory(v, 'B');
});

test('情境一-b 舊版程式排進佇列、新版程式補送 → 不補蓋章，顯示時用完成日期推斷', () => {
  const oldEntry = { key: KEY, opId: 'x', date: '2027-01-08', choiceSelected: 'B', hasReflection: false, statsInc: { totalDays: 1 } };
  assert.deepEqual(V.planVersionFields(null, oldEntry), {}, '補送時不得拿「現在的版本」補蓋章');
  const v = V.decideDiaryView({ key: KEY, current: REV1, record: { date: oldEntry.date, choiceSelected: 'B' }, archive: ARCHIVE });
  assert.equal(v.rev.how, 'inferred');
  assert.equal(v.choice.text, '我覺得以掃活該');
  assertNoNewTextAsHistory(v, 'B');
});

test('情境一-c 舊程式在新版上線「當天或前一天」完成（時差寬限一天）→ 兩版都可能：改過的 B 只給字母，沒改過的 A 照常', () => {
  const vB = V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2027-01-10', choiceSelected: 'B' }, archive: ARCHIVE });
  assert.equal(vB.rev.how, 'ambiguous');
  assert.deepEqual(vB.rev.candidates, [0, 1]);
  assert.equal(vB.choice.show, 'letterOnly');
  assert.equal(vB.choice.letter, 'B');
  assert.equal(vB.choice.text, undefined);
  assert.equal(vB.reflection.show, 'hidden', '默想引導兩版不同，不能挑一版當成他回應的題目');
  const vA = V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2027-01-10', choiceSelected: 'A' }, archive: ARCHIVE });
  assert.deepEqual([vA.choice.show, vA.choice.text, vA.choice.response], ['full', '我會先安靜聽', '回A']);
});

test('情境一-d 兩支手機：A 機用第 1 版先完成（沒默想），B 機的第 0 版離線紀錄（有默想）後補 → 選擇看第 1 版、默想題目看第 0 版', () => {
  const existing = { date: '2027-01-11', choiceSelected: 'C', hasReflection: false, contentRev: 1 };
  const bEntry = V.stampEntry({ key: KEY, date: '2027-01-09', choiceSelected: 'B', hasReflection: true }, REV0);
  // 現行 core.planChapterWrite 決定 upgrade（只補默想欄位、不動 choiceSelected）
  const plan = core.planChapterWrite(existing, Object.assign({}, bEntry, { statsInc: { totalDays: 1, reflectionCount: 1 } }));
  assert.equal(plan.op, 'upgrade');
  const extra = V.planVersionFields(existing, bEntry);
  assert.deepEqual(extra, { reflectionContentRev: 0 });
  const record = Object.assign({}, existing, plan.chapterData, extra);
  const v = V.decideDiaryView({ key: KEY, current: REV1, record, archive: ARCHIVE });
  assert.equal(v.choice.text, '我會替他難過');           // C 兩版相同
  assert.equal(v.reflection.prompt, REV0.reflection);   // 他回應的是第 0 版的引導
});

test('情境一-e 本機佇列同一章合併時，保留第一次作答的 contentRev（現行 upsertChapterPending 已如此）', () => {
  const first = { key: KEY, opId: '1', date: '2027-01-09', choiceSelected: 'B', hasReflection: false, statsInc: { totalDays: 1 }, contentRev: 0 };
  const later = { key: KEY, opId: '2', date: '2027-01-11', choiceSelected: 'B', hasReflection: true, statsInc: { totalDays: 1 }, contentRev: 1 };
  const merged = core.upsertChapterPending([first], later);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].contentRev, 0);
  assert.equal(merged[0].opId, '2');   // 2026-12-27：補上默想就換新的識別碼（只用來清佇列），答案與 contentRev 仍是第一次的
});

// ═══ 情境二：新舊客戶端混用 ══════════════════════════════════════
test('情境二-a 舊版程式寫入：現行 planChapterWrite 會丟掉不認得的 contentRev（證明舊程式不寫此欄）', () => {
  const plan = core.planChapterWrite(null, { date: '2027-01-12', choiceSelected: 'B', hasReflection: false, hasRead: false, statsInc: { totalDays: 1 }, contentRev: 1 });
  assert.equal(plan.op, 'create');
  assert.equal('contentRev' in plan.chapterData, false, 'P1 必須把 contentRev 加進 RECORD_FIELDS，否則新程式也寫不進去');
});

test('情境二-b 舊版程式在新版上線後才完成（可能是舊快取程式＋新內容）→ 推斷不確定，改過的選項只給字母', () => {
  const v = V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2027-01-15', choiceSelected: 'B' }, archive: ARCHIVE });
  assert.equal(v.rev.how, 'ambiguous');
  assert.equal(v.choice.show, 'letterOnly');
  assertNoNewTextAsHistory(v, 'B');
});

test('情境二-c 兩支手機一新一舊：A 機（第 1 版）寫 contentRev=1，B 機 content.js 還是舊快取（第 0 版）→ B 機不拿第 0 版頂替', () => {
  const record = { date: '2027-01-12', choiceSelected: 'B', contentRev: 1 };
  const v = V.decideDiaryView({ key: KEY, current: REV0, record, archive: null });
  assert.equal(v.rev.how, 'future');
  assert.equal(v.choice.show, 'letterOnly');
  assert.equal(v.choice.notice, V.NOTICE.future);
  assert.notEqual(v.choice.text, '我覺得以掃活該');
  assert.equal(v.reflection.show, 'hidden');
});

test('情境二-d B 機 content.js 舊、封存表新：紀錄沒寫版本 → 候選含第 1 版，B 機拿不到第 1 版 → 只給字母', () => {
  const v = V.decideDiaryView({ key: KEY, current: REV0, record: { date: '2027-01-15', choiceSelected: 'B' }, archive: ARCHIVE });
  assert.deepEqual(v.rev.candidates, [0, 1]);
  assert.equal(v.choice.show, 'letterOnly');
});

test('情境二-e 舊版程式補默想（upgrade）不會蓋掉既有的 contentRev', () => {
  const existing = { date: '2027-01-12', choiceSelected: 'B', hasReflection: false, contentRev: 1 };
  const plan = core.planChapterWrite(existing, { hasReflection: true, reflectionText: '…', statsInc: {} });
  assert.equal(plan.op, 'upgrade');
  assert.equal('contentRev' in plan.chapterData, false);  // merge 寫入，不含此鍵 → 雲端原值保留
  const after = Object.assign({}, existing, plan.chapterData);
  assert.equal(after.contentRev, 1);
});

test('情境二-f contentRev 壞值（字串、負數、小數）→ 當作不知道版本，只顯示所有版本都一致的部分', () => {
  ['1', -1, 0.5].forEach(bad => {
    const v = V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2027-01-12', choiceSelected: 'B', contentRev: bad }, archive: ARCHIVE });
    assert.equal(v.rev.how, 'invalid');
    assert.equal(v.choice.show, 'letterOnly');
    const vA = V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2027-01-12', choiceSelected: 'A', contentRev: bad }, archive: ARCHIVE });
    assert.equal(vA.choice.show, 'full');
  });
});

test('情境二-g 時差寬限：上線前一天的無版本紀錄也算不確定；前兩天才確定是舊版', () => {
  assert.equal(V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2027-01-09', choiceSelected: 'B' }, archive: ARCHIVE }).rev.how, 'ambiguous');
  assert.equal(V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2027-01-08', choiceSelected: 'B' }, archive: ARCHIVE }).rev.how, 'inferred');
});

// ═══ 情境三：舊日記（版本管理上線前的紀錄）══════════════════════════
test('情境三-a 從沒改版的章：舊紀錄＝第 0 版，日記跟今天一模一樣（不需要封存表）', () => {
  const v = V.decideDiaryView({ key: KEY, current: REV0, record: { date: '2026-09-02', choiceSelected: 'D' }, archive: null });
  assert.equal(v.rev.how, 'baseline');
  assert.deepEqual([v.choice.show, v.choice.text, v.choice.response], ['full', '我想問神為什麼', '回D']);
  assert.equal(v.reflection.title, '被寫下來的人');
});

test('情境三-b 舊紀錄（2026 年完成）、這章 2027 才改版 → 從封存表顯示第 0 版', () => {
  const v = V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2026-09-02', choiceSelected: 'B', hasReflection: true }, archive: ARCHIVE });
  assert.equal(v.rev.how, 'inferred');
  assert.deepEqual([v.choice.text, v.choice.response, v.reflection.prompt], ['我覺得以掃活該', '回B（舊）', REV0.reflection]);
});

test('情境三-c 舊紀錄缺日期或日期格式壞 → 不確定，改過的部分只給字母', () => {
  [undefined, '', '2026/9/2', 20260902].forEach(d => {
    const v = V.decideDiaryView({ key: KEY, current: REV1, record: { date: d, choiceSelected: 'B' }, archive: ARCHIVE });
    assert.equal(v.choice.show, 'letterOnly', `日期 ${d}`);
  });
});

test('情境三-d 互動章的舊紀錄沒有 interact 欄位 → 這區不顯示（沿用現行退路，不猜成完成或跳過）', () => {
  const IA = { chapter: 'EXO14', choices: [], responses: {}, reflectionTitle: 't', reflection: 'r', interact: { kind: 'order', doneText: 'D', skipText: 'S', items: [{ id: 'a', text: '一', ref: '14:2' }] } };
  const v = V.decideDiaryView({ key: 'EXO14', current: IA, record: { date: '2026-10-26', choiceSelected: '' }, archive: null });
  assert.equal(v.interact.show, 'none');
  assert.equal(v.choice.show, 'none');
});

// ═══ 情境四：提前完成（排程日前就完成，之後內容又改）══════════════════
test('情境四-a P1 之後提前完成（有 contentRev=0），排程日前內容改成第 1 版 → 顯示第 0 版', () => {
  // 排程 2027-01-20；玩家 01-05 提前做；01-10 第 1 版上線（還沒到排程日）
  const e = V.stampEntry({ key: KEY, date: '2027-01-05', choiceSelected: 'B' }, REV0);
  const v = V.decideDiaryView({ key: KEY, current: REV1, record: Object.assign({ date: e.date, choiceSelected: 'B' }, V.planVersionFields(null, e)), archive: ARCHIVE });
  assert.equal(v.choice.text, '我覺得以掃活該');
});

test('情境四-b 版本管理前提前完成（沒 contentRev）→ 依「完成日期」而非「排程日期」推斷成第 0 版', () => {
  const v = V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2026-12-21', choiceSelected: 'B' }, archive: ARCHIVE });
  assert.equal(v.rev.how, 'inferred');
  assert.equal(v.choice.text, '我覺得以掃活該');
});

test('情境四-c 護欄不因「還沒到排程日」放行：快照內每一章都受保護', () => {
  const future = Object.assign({}, REV0, { chapter: 'NUM36' });
  const snap = { chapters: { NUM36: Object.assign({ rev: 0 }, V.frozenParts(future)) }, items: {} };
  const edited = Object.assign({}, future, { responses: Object.assign({}, future.responses, { A: '回A（改）' }) });
  assert.deepEqual(V.compareToSnapshot([edited], snap).changed, [{ key: 'NUM36', parts: ['choice'] }]);
});

// ═══ 情境五：封存遺失（封存檔載入失敗或少一版）═════════════════════
test('情境五-a 封存表載入失敗：目前版本的紀錄照常；舊版本紀錄只給字母、默想題目不顯示', () => {
  const cur = V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2027-01-12', choiceSelected: 'B', contentRev: 1 }, archive: null });
  assert.deepEqual([cur.choice.show, cur.choice.text], ['full', '我想知道經文怎麼寫以掃的後代']);
  const old = V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2027-01-05', choiceSelected: 'B', contentRev: 0 }, archive: null });
  assert.equal(old.choice.show, 'letterOnly');
  assert.equal(old.reflection.show, 'hidden');
  assertNoNewTextAsHistory(old, 'B');
  // A 選項兩版相同，但拿不到舊版就無從比對 → 也只給字母（保守）
  const oldA = V.decideDiaryView({ key: KEY, current: REV1, record: { date: '2027-01-05', choiceSelected: 'A', contentRev: 0 }, archive: null });
  assert.equal(oldA.choice.show, 'letterOnly');
});

test('情境五-b 封存表少一版（有第 1 版、缺第 0 版，目前第 2 版）→ 缺的那版只給字母，其他版照常', () => {
  const REV2 = Object.assign({}, REV1, { rev: 2, reflectionTitle: '第三版標題' });
  const partial = archiveOf({ GEN36: { revs: { 1: entry(REV1, '2027-02-01') } } });
  const v0 = V.decideDiaryView({ key: KEY, current: REV2, record: { choiceSelected: 'B', contentRev: 0 }, archive: partial });
  assert.equal(v0.choice.show, 'letterOnly');
  const v1 = V.decideDiaryView({ key: KEY, current: REV2, record: { choiceSelected: 'B', contentRev: 1 }, archive: partial });
  assert.equal(v1.choice.text, '我想知道經文怎麼寫以掃的後代');
  assert.equal(v1.reflection.title, '被寫下來的人');
});

test('情境五-c 封存內容被改壞（指紋對不上）→ 當作遺失，不顯示被改過的文字', () => {
  const tampered = archiveOf({ GEN36: { revs: { 0: Object.assign(entry(REV0, '2027-01-10'), { view: Object.assign({}, REV0, { responses: Object.assign({}, REV0.responses, { B: '被改壞' }) }) }) } } });
  const v = V.decideDiaryView({ key: KEY, current: REV1, record: { choiceSelected: 'B', contentRev: 0 }, archive: tampered });
  assert.equal(v.choice.show, 'letterOnly');
  assert.notEqual(v.choice.response, '被改壞');
});

test('情境五-d 互動章封存遺失：經文對照與「當時的回饋」都不用目前版本頂替', () => {
  const IA0 = { chapter: 'LEV15', choices: [], responses: {}, reflectionTitle: 't', reflection: 'r', interact: { kind: 'match', doneText: '舊完成語', skipText: '舊跳過語', pairs: [{ l: '左一', r: '右一', ref: '15:13' }] } };
  const IA1 = Object.assign({}, IA0, { rev: 1, interact: Object.assign({}, IA0.interact, { doneText: '新完成語', pairs: [{ l: '左一', r: '右一（改）', ref: '15:13; 15:28' }] }) });
  const lost = V.decideDiaryView({ key: 'LEV15', current: IA1, record: { choiceSelected: '', interact: { kind: 'match', result: 'done', hintUsed: false }, contentRev: 0 }, archive: null });
  assert.equal(lost.interact.show, 'hidden');
  assert.equal(lost.interact.resultText, undefined);
  const ok = V.decideDiaryView({ key: 'LEV15', current: IA1, record: { choiceSelected: '', interact: { kind: 'match', result: 'done' }, contentRev: 0 }, archive: archiveOf({ LEV15: { revs: { 0: entry(IA0, '2027-03-01') } } }) });
  assert.deepEqual([ok.interact.show, ok.interact.resultText, ok.interact.lines[0].r], ['full', '舊完成語', '右一']);
  // 只更正節號（意思不變）的兩版：配對內容視為一致，顯示最新節號
  const IA1ref = Object.assign({}, IA0, { rev: 1, interact: Object.assign({}, IA0.interact, { pairs: [{ l: '左一', r: '右一', ref: '15:13; 15:28' }] }) });
  const amb = V.decideDiaryView({ key: 'LEV15', current: IA1ref, record: { date: '2027-03-01', interact: { kind: 'match', result: 'skip' } }, archive: archiveOf({ LEV15: { revs: { 0: entry(IA0, '2027-03-01') } } }) });
  assert.equal(amb.rev.how, 'ambiguous');
  assert.deepEqual([amb.interact.show, amb.interact.lines[0].ref, amb.interact.resultText], ['full', '15:13; 15:28', '舊跳過語']);
});

test('情境五-e 建置期檢查：缺版、指紋不符、缺 retiredOn、日期倒退、白升版都抓得到', () => {
  const REV2 = Object.assign({}, REV1, { rev: 2 });
  const ok = archiveOf({ GEN36: { revs: { 0: entry(REV0, '2027-01-10'), 1: entry(Object.assign({}, REV1, { reflectionTitle: 'x' }), '2027-02-01') } } });
  assert.deepEqual(V.checkArchive([Object.assign({}, REV2, { reflectionTitle: 'y' })], ok), []);
  const probs = V.checkArchive([REV2], archiveOf({ GEN36: { revs: {
    0: Object.assign(entry(REV0, '2027-03-01'), { fp: '0000000000000000' }),
    1: entry(REV1, '2027-02-01'),
  } } }));
  assert.ok(probs.some(p => p.includes('第 0 版封存指紋不符')));
  assert.ok(probs.some(p => p.includes('retiredOn 早於前一版')));
  assert.ok(probs.some(p => p.includes('不需要升版')), 'REV2 與封存的 REV1 凍結欄位相同');
  assert.ok(V.checkArchive([REV2], archiveOf({})).some(p => p.includes('缺第 0 版封存')));
  assert.ok(V.checkArchive([REV1], archiveOf({ GEN36: { revs: { 0: entry(REV0, undefined) } } })).some(p => p.includes('缺 retiredOn')));
});

// ═══ 指紋本身 ══════════════════════════════════════════════════
test('指紋：與物件鍵順序無關、抹掉看不見的空白差異、NFC 等價字同指紋；看得見的差異一定不同', () => {
  const a = { reflectionTitle: '標題', reflection: '引導', choices: [{ k: 'A', text: '甲' }], responses: { A: '回' } };
  const b = { responses: { A: '回 ' }, choices: [{ text: '甲', k: 'A' }], reflection: '引導\r\n'.trim(), reflectionTitle: ' 標題' };
  assert.equal(V.fingerprint(a), V.fingerprint(b));
  assert.equal(V.fingerprint({ reflectionTitle: 'e\u0301' }), V.fingerprint({ reflectionTitle: '\u00e9' }));
  assert.notEqual(V.fingerprint(a), V.fingerprint(Object.assign({}, a, { reflectionTitle: '標題。' })));
  assert.match(V.fnv1a64('靈修'), /^[0-9a-f]{16}$/);
  assert.equal(V.fnv1a64(''), 'cbf29ce484222325');   // FNV-1a 64 空字串標準值
});

// ═══ 隔離：遊戲不載入這個模組，版本管理未啟用 ═══════════════════════
test('隔離：遊戲頁面、主程式、部署腳本都不引用 tools/content-versioning；開關維持未啟用', () => {
  for (const f of ['bible-game-v2.html', 'index.html', 'app.js', 'core.js', 'content.js', 'schedule.js', 'deploy.sh']) {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.equal(src.includes('content-versioning'), false, `${f} 引用了隔離模組`);
    assert.equal(src.includes('contentRev'), false, `${f} 已出現 contentRev（正式玩家資料格式變更須 James 另行同意）`);
  }
  assert.equal(fs.existsSync(path.join(ROOT, 'public', 'tools')), false);
  assert.equal(V.VERSIONING_ENABLED, false);
});
