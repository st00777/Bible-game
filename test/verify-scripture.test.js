// 經文嚴格驗證（scripts/scripture-strict.js＋scripts/verify-scripture.js）測試
// 離線可跑：用 test/fixtures/scripture/TST/ 的合成假頁（非真實經文）。
// cases.json 裡需要真實 CUNP1 章頁的案例：快取（CUNP1_CACHE 或 .cache/cunp1-html/）不存在就 skip。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const S = require('../scripts/scripture-strict.js');

const ROOT = path.join(__dirname, '..');
const FIX = path.join(__dirname, 'fixtures', 'scripture');
const CLI = path.join(ROOT, 'scripts', 'verify-scripture.js');
const REAL_CACHE = process.env.CUNP1_CACHE || path.join(ROOT, '.cache', 'cunp1-html');

function pagesFrom(dir) {
  const memo = {};
  return (code, ch) => {
    const k = `${code}/${ch}`; if (k in memo) return memo[k];
    const f = path.join(dir, code, `${ch}.html`);
    return (memo[k] = fs.existsSync(f) ? S.parseChapter(fs.readFileSync(f, 'utf8')) : null);
  };
}
const fx = pagesFrom(FIX);
const html = n => fs.readFileSync(path.join(FIX, 'TST', `${n}.html`), 'utf8');

// ---------- 解析 ----------
test('parseChapter：版本識別只認字面區塊（和修版陷阱頁 title 與選單都有 CUNP1 字樣仍拒）', () => {
  const p1 = S.parseChapter(html(1));
  assert.equal(p1.idOk, false);
  assert.ok(html(1).includes('CUNP1') && html(1).includes('新標點和合本'), '假頁確實含兩個關鍵詞（舊工具會放行）');
  assert.equal(S.judge(fx, 'TST', 1, '這是合成的測試句子。', '1:1').verdict, 'ERR_ID');
  assert.equal(S.parseChapter(html(2)).idOk, true);
});

test('parseChapter：去小標題、接詩行續段、認合併節', () => {
  const { units } = S.parseChapter(html(2));
  assert.deepEqual(units.map(u => u.nums), [[1], [2], [3, 4]]);
  assert.equal(S.W(units[0].text), '甲說：這是第一節的頭一句。這是第一節的續行。');
  assert.ok(!units.some(u => u.text.includes('小標題')));
  const u3 = S.parseChapter(html(3)).units;
  assert.deepEqual(u3.find(u => u.nums[0] === 8).text, '戊就回答，說了第八節的話。');
});

test('bodyHash 只看正文 textarea（側欄每日經文變動不影響）', () => {
  const h = html(2);
  const withSidebar = h.replace('</body>', '<div class="sidebar">主題經文：今天換一節</div></body>');
  assert.equal(S.bodyHash(h), S.bodyHash(withSidebar));
  assert.notEqual(S.bodyHash(h), S.bodyHash(h.replace('第二節', '第貳節')));
});

test('parseRef：書卷全名／簡稱／缺書卷、多段、跨章、壞格式', () => {
  assert.deepEqual(S.parseRef('—— 民數記 6:24-26'), { code: 'NUM', segs: [{ ch: 6, from: 24, to: 26 }] });
  assert.deepEqual(S.parseRef('徒 10:9-16、10:34'), { code: 'ACT', segs: [{ ch: 10, from: 9, to: 16 }, { ch: 10, from: 34, to: 34 }] });
  assert.deepEqual(S.parseRef('14:2', 'EXO'), { code: 'EXO', segs: [{ ch: 14, from: 2, to: 2 }] });
  assert.deepEqual(S.parseRef('彼前 1:1、5:1').segs.map(g => g.ch), [1, 5]);
  assert.deepEqual(S.parseRef('創 2:7、15'), { code: 'GEN', segs: [{ ch: 2, from: 7, to: 7 }, { ch: 2, from: 15, to: 15 }] });
  assert.equal(S.parseRef('不存在書 1:1'), null);
  assert.equal(S.parseRef('3:9-2', 'GEN'), null);
  assert.equal(S.parseRef('第三節', 'GEN'), null);
});

test('parseKey：數字＝使徒行傳、底線型、新書卷代碼不必補表', () => {
  assert.deepEqual(S.parseKey('10'), { code: 'ACT', ch: 10 });
  assert.deepEqual(S.parseKey('COR1_13'), { code: '1CO', ch: 13 });
  assert.deepEqual(S.parseKey('NUM30'), { code: 'NUM', ch: 30 });
  assert.deepEqual(S.parseKey('DEU1'), { code: 'DEU', ch: 1 });
});

// ---------- 白名單 ----------
test('白名單只有 W1 空白、W2 裏→裡、W3 引號', () => {
  assert.equal(S.W(' 在家裏\n「說」『話』　'), '在家裡說話');
  // 刻意不收（James 尚未裁定）：着／著、什麼／甚麼、臺／台、他／祂
  assert.notEqual(S.W('着'), S.W('著'));
  assert.notEqual(S.W('什麼'), S.W('甚麼'));
  assert.notEqual(S.W('臺'), S.W('台'));
  assert.notEqual(S.W('他'), S.W('祂'));
  assert.equal(S.judge(fx, 'TST', 2, '「第二節在家裡，第三四節合併成一段。」', '2:2-4').verdict, 'PASS_WHOLE', '裏→裡');
  assert.equal(S.judge(fx, 'TST', 3, '「括號後的一節也是句首着。」', null).verdict, 'FAIL_TEXT', '着不在白名單');
});

// ---------- 案例（合成頁＋真實快取） ----------
const cases = JSON.parse(fs.readFileSync(path.join(FIX, 'cases.json'), 'utf8')).cases;
const realOk = fs.existsSync(path.join(REAL_CACHE, 'NUM', '27.html'));
const real = pagesFrom(REAL_CACHE);

test('cases.json：合成頁案例全部符合期望（8 級判定、句首、合併節、小標題、續段、和修版陷阱）', () => {
  const fixtureCases = cases.filter(c => c.fixture);
  assert.ok(fixtureCases.length >= 20);
  const verdicts = new Set();
  for (const c of fixtureCases) {
    const r = S.judge(fx, c.code, c.ch, c.quote, c.ref || null, { exactRange: c.field === 'verse' });
    verdicts.add(r.verdict);
    assert.equal(r.verdict, c.expect, `${c.id}：${r.detail}`);
  }
  for (const v of ['PASS_WHOLE', 'PASS_SENTENCE', 'WARN_VERSE_FRAGMENT', 'WARN_CLAUSE', 'WARN_PUNCT_EDGE', 'FAIL_PUNCT', 'FAIL_REF', 'FAIL_SPLICE', 'FAIL_TEXT', 'ERR_ID'])
    assert.ok(verdicts.has(v), `合成案例要涵蓋 ${v}`);
});

test('cases.json：真實章頁案例（需要 CUNP1 快取）', { skip: realOk ? false : `沒有 CUNP1 快取（${REAL_CACHE}），略過` }, () => {
  const realCases = cases.filter(c => !c.fixture);
  const bad = [];
  for (const c of realCases) {
    const r = S.judge(real, c.code, c.ch, c.quote, c.ref || null, { exactRange: c.field === 'verse' });
    if (r.verdict !== c.expect) bad.push(`${c.id} 期望 ${c.expect} 實得 ${r.verdict}：${r.detail}`);
  }
  assert.deepEqual(bad, []);
});

// ---------- 一章檢查＋處置分級 ----------
const ch3 = over => ({
  chapter: 'TST3', sceneEmoji: '🧪', readTime: 3, guide: { intro: 'x', outline: [{ text: 'x' }], focus: 'x' },
  verse: '「冒號後的整節可以單獨成句。」', verseRef: '3:7', scene: 'x', q: 'x',
  choices: [{}, {}, {}, {}], responses: { A: 'a', B: 'b', C: 'c', D: 'd' }, reflectionTitle: 'x', reflection: 'x',
  baseItem: { desc: '「合併的兩節自成一句。」' }, bonusItem: { desc: '「括號後的一節也是句首。」' }, ...over,
});
const LOC = { code: 'TST', ch: 3 };

test('checkChapter：全過時沒有任何擋', () => {
  const rows = S.checkChapter(ch3(), fx, LOC);
  assert.deepEqual(rows.map(r => r.verdict), ['PASS_WHOLE', 'PASS_WHOLE', 'PASS_WHOLE']);
});

test('checkChapter：缺欄位、金句缺出處、兩件裝備同節', () => {
  const rows = S.checkChapter(ch3({ scene: undefined, verseRef: '', bonusItem: { desc: '「合併的兩節自成一句。」' } }), fx, LOC);
  assert.ok(rows.some(r => r.verdict === 'FAIL_STRUCT' && /scene/.test(r.detail)));
  assert.ok(rows.some(r => r.field === 'verse' && r.verdict === 'ERR_REF'));
  assert.ok(rows.some(r => r.verdict === 'WARN_SAME_VERSE'));
});

test('checkChapter：出處標（節錄）要記原因，整節不可標', () => {
  const one = over => S.checkChapter(ch3(over), fx, LOC).find(r => r.field === 'verse');
  const cut = { verse: '「這是完整的第一節。」', verseRef: '3:1（節錄）' };
  assert.equal(one({ ...cut, excerptOk: { verse: '測試原因' } }).verdict, 'PASS_SENTENCE');
  assert.match(one(cut).detail, /要記原因/);
  assert.equal(one(cut).verdict, 'FAIL_REF');
  assert.match(one({ verseRef: '3:7（節錄）', excerptOk: { verse: '測試原因' } }).detail, /引的是整節/);
  assert.equal(one({ ...cut, verse: '「這是改過字的第一節。」', excerptOk: { verse: '測試原因' } }).verdict, 'FAIL_TEXT');
});

test('checkChapter：互動題引語要落在自己的 ref；配對題可分 lRef／rRef 或「左／右」', () => {
  const interact = {
    kind: 'pair', pairs: [
      { l: '說「這一節的句子還沒完」', r: '又說「冒號後的整節」', ref: '3:2-7' },                 // 一個 ref 涵蓋兩側 → 通過
      { l: '說「這一節的句子還沒完」', r: '又說「冒號後的整節」', lRef: '3:2', rRef: '3:7' },     // 分兩側 → 通過
      { l: '說「這一節的句子還沒完」', r: '又說「冒號後的整節」', ref: '3:2／3:7' },               // 「左／右」→ 通過
      { l: '說「冒號後的整節」', r: 'x', ref: '3:2' },                                            // 不在 ref → 擋
      { l: 'x', r: 'y', ref: '4:1' },                                                             // ref 不在本章 → 擋
      { l: 'x', r: 'y', ref: '3:99' },                                                            // 節不存在 → 擋
    ],
  };
  const rows = S.checkChapter(ch3({ interact, q: undefined, choices: undefined, responses: undefined }), fx, LOC).filter(r => r.field === 'interact');
  const cls = rows.map(r => S.classify(r, null));
  assert.equal(rows.filter(r => r.verdict === 'FAIL_REF').length, 3);
  assert.equal(cls.filter(c => c === 'pass').length, rows.length - 3, '片語（WARN_CLAUSE）在互動題算通過');
});

test('classify：整節半句（待裁定）暫列提醒、政策改 block 才擋；互動與人物冊算通過', () => {
  const frag = { key: 'TST3', field: 'base', verdict: 'WARN_VERSE_FRAGMENT', quote: 'x' };
  assert.equal(S.VERSE_FRAGMENT_POLICY, 'note', 'James 2026-12-20 裁定：維持提醒');
  assert.equal(S.classify(frag, ch3()), 'note');
  assert.equal(S.classify({ ...frag, field: 'interact' }, null), 'pass');
  assert.equal(S.classify(frag, ch3(), { verseFragment: 'block' }), 'block');
  assert.equal(S.classify(frag, ch3({ excerptOk: { base: 'James' } }), { verseFragment: 'block' }), 'note', '改擋後一樣可豁免');
});

test('基線：整節半句也收進基線；只提醒時不報已解決，政策改擋後基線內只提醒、新的擋', () => {
  const chapterOf = () => ch3();
  const frag = { key: 'TST3', field: 'base', verdict: 'WARN_VERSE_FRAGMENT', quote: '「舊半句」' };
  const entries = S.makeBaseline([frag], chapterOf);
  assert.equal(entries.length, 1);
  let r = S.applyBaseline([frag], entries, chapterOf, new Set(['TST3']));
  assert.equal(r.note.length, 1); assert.equal(r.resolved.length, 0); assert.equal(r.noteKnown.length, 1);
  r = S.applyBaseline([frag, { ...frag, key: 'TST3', field: 'bonus' }], entries, chapterOf, new Set(['TST3']), { verseFragment: 'block' });
  assert.equal(r.known.length, 1); assert.equal(r.block.length, 1);
});

test('classify：金句／裝備節內半句擋，excerptOk 明文豁免改提醒；尾標點與同節只提醒', () => {
  const half = { key: 'TST3', field: 'base', verdict: 'WARN_CLAUSE', quote: 'x' };
  assert.equal(S.classify(half, ch3()), 'block');
  assert.equal(S.classify(half, ch3({ excerptOk: { base: 'James 2026-12-xx' } })), 'note');
  assert.equal(S.classify({ ...half, field: 'verse' }, ch3({ verseExcerptOk: 'James 2026-12-xx' })), 'note');
  assert.equal(S.classify({ ...half, field: 'character' }, null), 'pass');
  assert.equal(S.classify({ ...half, verdict: 'WARN_PUNCT_EDGE' }, null), 'note');
  assert.equal(S.classify({ ...half, verdict: 'FAIL_TEXT' }, ch3({ excerptOk: { base: 'x' } })), 'block', '豁免只管半句');
});

test('checkCharacters：引語落在 ref 章節；沒有 ref 擋；跨章出處取最好的', () => {
  // 人物冊 ref 要寫真書卷名；這裡把「創」對到合成頁 TST，只為測邏輯
  const asGen = (code, ch) => (code === 'GEN' ? fx('TST', ch) : null);
  const chars = {
    a: { periods: { p: { desc: '他說「冒號後的整節可以單獨成句」', ref: '創 3:7' } } },
    b: { periods: { p: { desc: '他說「冒號後的整節可以單獨成句」', ref: '創 2:1、3:7' } } },
    c: { periods: { p: { desc: '他說「冒號後的整節可以單獨成句」' } } },
    d: { periods: { p: { desc: '他說「冒號後的整節可以單獨成句」', ref: '創 3:1' } } },
    e: { periods: { p: { desc: '沒有引語', ref: '創 3:1' } } },
  };
  const byKey = Object.fromEntries(S.checkCharacters(chars, asGen).map(r => [r.key, r.verdict]));
  assert.ok(/^PASS/.test(byKey['CHAR:a.p']));
  assert.ok(/^PASS/.test(byKey['CHAR:b.p']));
  assert.equal(byKey['CHAR:c.p'], 'FAIL_REF');
  assert.equal(byKey['CHAR:d.p'], 'FAIL_REF');
  assert.equal(byKey['CHAR:e.p'], undefined);
});

test('基線：基線內只提醒、基線外擋、改好的報已解決；環境錯誤不能進基線', () => {
  const old = { key: 'TST3', field: 'base', verdict: 'FAIL_TEXT', quote: '「舊錯字」' };
  const chapterOf = () => ch3();
  const entries = S.makeBaseline([old, { key: 'TST3', field: 'verse', verdict: 'ERR_NOPAGE', quote: 'x' }], chapterOf);
  assert.equal(entries.length, 1, 'ERR_NOPAGE 不進基線');
  // 同一筆仍錯 → known
  let r = S.applyBaseline([old], entries, chapterOf, new Set(['TST3']));
  assert.equal(r.known.length, 1); assert.equal(r.block.length, 0); assert.equal(r.resolved.length, 0);
  // 引號、空白差異不影響指紋（白名單正規化後才雜湊）
  r = S.applyBaseline([{ ...old, quote: '舊錯字 ' }], entries, chapterOf, new Set(['TST3']));
  assert.equal(r.known.length, 1);
  // 改了字但仍錯 → 新問題擋下，舊項報已解決
  r = S.applyBaseline([{ ...old, quote: '「新錯字」' }], entries, chapterOf, new Set(['TST3']));
  assert.equal(r.block.length, 1); assert.equal(r.resolved.length, 1);
  // 改好了 → 已解決
  r = S.applyBaseline([{ ...old, verdict: 'PASS_WHOLE' }], entries, chapterOf, new Set(['TST3']));
  assert.equal(r.block.length, 0); assert.equal(r.resolved.length, 1);
  // 這次沒檢查到那章 → 不報已解決
  r = S.applyBaseline([], entries, chapterOf, new Set(['TST2']));
  assert.equal(r.resolved.length, 0);
  // 同欄位別章的同字不算
  r = S.applyBaseline([{ ...old, key: 'TST2' }], entries, chapterOf, new Set(['TST2', 'TST3']));
  assert.equal(r.block.length, 1);
});

test('正式基線檔格式正確，且每筆都是可進基線的判定', () => {
  const b = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'scripture-baseline.json'), 'utf8'));
  assert.ok(Array.isArray(b.entries) && b.entries.length > 0);
  for (const e of b.entries) {
    assert.match(e.fp, /^[0-9a-f]{16}$/);
    assert.ok(e.key && e.field && e.verdict);
    assert.ok(!['ERR_ID', 'ERR_NOPAGE'].includes(e.verdict));
    assert.equal(S.fingerprint(e), e.fp, `${e.key} ${e.field} 指紋與引文不符`);
  }
});

test('指紋清單只存雜湊、不存經文', () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'cunp1-sha256.json'), 'utf8'));
  for (const [k, h] of Object.entries(m.pages)) { assert.match(k, /^[0-9A-Z]{3}\/\d+$/); assert.match(h, /^[0-9a-f]{64}$/); }
});

// ---------- 命令列（合成內容＋合成章頁，離線） ----------
function fakeContent(chapters, characters = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-scripture-'));
  fs.writeFileSync(path.join(dir, 'schedule.js'), 'const SCHEDULE = {};\n');
  fs.writeFileSync(path.join(dir, 'content.js'),
    `const CHAPTERS = ${JSON.stringify(chapters)};\nconst BIBLE_LINKS = { TST3: 'https://www.bible.com/bible/46/TST.3.CUNP' };\nconst CHARACTERS = ${JSON.stringify(characters)};\n`);
  return dir;
}
const run = (args, env = {}) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
const common = dir => ['--content', dir, '--cache', FIX, '--offline', '--no-manifest'];

test('命令列：一般模式通過 exit 0、新問題 exit 1、基線內只提醒、改好報已解決', () => {
  const good = fakeContent([ch3()]);
  const emptyBase = path.join(good, 'base.json');
  fs.writeFileSync(emptyBase, JSON.stringify({ entries: [] }));
  let r = run(['TST3', ...common(good), '--baseline', emptyBase]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /全部通過/);

  // 整節半句（James 2026-12-20 裁定維持提醒）：新章也只提醒，結束碼 0
  const frag = fakeContent([ch3({ baseItem: { desc: '「這一節從句子中間開始。」' } })]);
  r = run(['TST3', ...common(frag), '--baseline', emptyBase]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /WARN_VERSE_FRAGMENT/);
  assert.match(r.stdout, /未記原因/, '新章整節半句沒記原因要標出來');
  const fragOk = fakeContent([ch3({ baseItem: { desc: '「這一節從句子中間開始。」' }, excerptOk: { base: '完整句跨三節太長' } })]);
  r = run(['TST3', ...common(fragOk), '--baseline', emptyBase]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /已記原因/);

  // 節內半句：新章照擋
  const bad = fakeContent([ch3({ baseItem: { desc: '「說了第八節的話。」' } })]);
  r = run(['TST3', ...common(bad), '--baseline', emptyBase]);
  assert.equal(r.status, 1, '節內半句，新章要擋');
  assert.match(r.stdout + r.stderr, /WARN_CLAUSE/);

  // 全量模式產基線 → 再跑就只提醒
  const base = path.join(bad, 'base.json');
  r = run(['--all', ...common(bad), '--baseline', base, '--write-baseline']);
  assert.equal(JSON.parse(fs.readFileSync(base, 'utf8')).entries.length, 1);
  r = run(['--all', ...common(bad), '--baseline', base]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /基線內/);

  // 修好了 → 報已解決
  r = run(['--all', ...common(good), '--baseline', base]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /已解決 1 筆/);

  // --no-baseline 最嚴
  r = run(['--all', ...common(bad), '--baseline', base, '--no-baseline']);
  assert.equal(r.status, 1);
});

test('命令列：缺章頁（離線）擋下；--dump 只輸出正文', () => {
  const dir = fakeContent([ch3()]);
  let r = run(['TST3', '--content', dir, '--cache', path.join(dir, 'empty-cache'), '--offline', '--no-manifest']);
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /ERR_NOPAGE/);
  r = run(['--dump', 'TST', '2', '--cache', FIX, '--offline']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^2:3-4 第三四節合併成一段。」$/m);
  assert.doesNotMatch(r.stdout, /小標題/);
  r = run(['--dump', 'TST', '1', '--cache', FIX, '--offline']);
  assert.equal(r.status, 1, '缺識別區塊的頁不採用');
});

test('命令列：不認得的參數 exit 2', () => {
  assert.equal(run(['--bogus']).status, 2);
  assert.equal(run([]).status, 2);
});

test('verify-cuv.js 已退役：印提示並以非零結束', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'verify-cuv.js'), 'GEN', '1'], { encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /已退役/);
  assert.match(r.stderr, /verify:scripture/);
});
