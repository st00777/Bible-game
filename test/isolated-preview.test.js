// 隔離預覽檢查（docs/integration/reader-num-spec.md §10.5 I1、I2；§10.6 寫入記錄器）
//
// 檢查對象：
//   - 預設：測試自己用 scripts/build-isolated-preview.js 把 public、test 兩種產物建到系統暫存資料夾再檢查，
//     所以永遠驗的是「目前原始碼建出來的產物」，不會因為沒建置就略過。
//   - 部署前：ISO_CHECK_DIR=~/bible-work/.reader-iso-build node --test test/isolated-preview.test.js
//     改成檢查那個資料夾裡「實際要部署」的產物；資料夾或產物不存在就失敗，並提示先跑 build-isolated-preview.sh。
// I3–I5（瀏覽器實測網路請求、手機視窗、曠野呼聲）不在這裡，由整合測玩另做。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const CSP = "default-src 'self'; connect-src 'self'; img-src 'self' data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'";
// I1 禁字（§10.5 I1 原列 12 項＋正式 API 金鑰前綴、Google 字型）
const FORBIDDEN = ['bible-game-bcb84', 'AIzaSy', 'firestore.googleapis.com', 'identitytoolkit', 'securetoken', 'a.run.app',
  'cloudfunctions.net', 'googletagmanager', 'google-analytics', 'G-HZ3EGYB8BB', 'gstatic.com/firebasejs', 'access.line.me', 'fonts.googleapis.com'];
// 正式 API 金鑰全文（從正本 app.js 取，避免寫死在測試裡又多一份）
const PROD_KEY = (fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8').match(/apiKey:\s*"([^"]+)"/) || [])[1];
// public 產物不得含假登入程式（程式特徵，不是註解字樣）
const FAKE_LOGIN_CODE = [/get\(\s*'fakeuser'\s*\)/, /function makeUser\(/, /testAuth\s*=\s*\(function/, /'iso-fake-'\s*\+/, /ISO-TEST-ONLY START/];

let BASE;
if (process.env.ISO_CHECK_DIR) {
  BASE = path.resolve(process.env.ISO_CHECK_DIR.replace(/^~(?=\/)/, os.homedir()));
} else {
  BASE = fs.mkdtempSync(path.join(os.tmpdir(), 'reader-iso-'));
  const cleanEnv = { ...process.env }; delete cleanEnv.ISO_SRC_ROOT;   // 預設建置一定用這個版本庫當來源，不吃外面設的環境變數
  const versesFile = path.join(BASE, 'verses-for-test.js');   // 真的經文小檔不在版本庫裡，測試用佔位檔
  fs.writeFileSync(versesFile, require('./helpers-reader-verses').versesSource());
  process.env.READER_VERSES_FILE = cleanEnv.READER_VERSES_FILE = versesFile;
  for (const m of ['public', 'test']) execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-isolated-preview.js'), m, path.join(BASE, m)], { stdio: 'pipe', env: cleanEnv });
  test.after(() => fs.rmSync(BASE, { recursive: true, force: true }));   // 只刪本測試自己建的暫存資料夾
}
const need = p => {
  assert.ok(fs.existsSync(p), `找不到 ${p}——請先執行 bash scripts/build-isolated-preview.sh both（或不設 ISO_CHECK_DIR，讓測試自己建到暫存資料夾）`);
  return p;
};
function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? listFiles(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

for (const mode of ['public', 'test']) {
  test(`I1（${mode}）：產物全部檔案 0 處正式後端／分析／登入網域字樣`, () => {
    const dir = need(path.join(BASE, mode));
    const files = listFiles(dir);
    assert.ok(files.some(f => f.endsWith('bible-game-v2.html')) && files.some(f => f.endsWith('firebase-shim.js')), '產物不完整');
    assert.ok(PROD_KEY, '從 app.js 取不到正式 apiKey，請更新測試');
    const hits = [];
    for (const f of files) {
      const s = fs.readFileSync(f, 'latin1') + '\n' + fs.readFileSync(f, 'utf8');
      for (const w of [...FORBIDDEN, PROD_KEY]) if (s.includes(w)) hits.push(path.relative(dir, f) + '：' + w);
    }
    assert.deepEqual(hits, []);
    // 產物裡不得有 ui/reader/dev、public/ 白名單外的開發檔
    assert.ok(!files.some(f => /ui[\\/]reader[\\/]dev/.test(f)), '產物含 ui/reader/dev');
  });

  test(`I1（${mode}）：AI／LINE 不發請求、SDK 換成 shim、track 不送分析`, () => {
    const dir = need(path.join(BASE, mode));
    const app = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
    const html = fs.readFileSync(path.join(dir, 'bible-game-v2.html'), 'utf8');
    assert.equal(fs.readFileSync(path.join(dir, 'app.web.js'), 'utf8'), require('../scripts/web-app.js').webApp(app), '頁面實際載的那份要從隔離後的程式產生');
    assert.match(app, /const firebaseConfig = \{\};/);
    assert.match(app, /const AI_FUNCTION_URL = '';/);
    assert.match(app, /const LINE_FUNCTION_URL = '';/);
    assert.match(app, /if \(!AI_FUNCTION_URL\) throw new Error\('iso-preview'\);[^\n]*\n\s*const res = await fetch\(AI_FUNCTION_URL/);
    assert.match(app, /if \(!LINE_FUNCTION_URL\) throw new Error\('iso-preview'\);[^\n]*\n\s*const \{[^}]*\} = await _withTimeout\(fetch\(LINE_FUNCTION_URL/);
    assert.match(app, /const fallback = '（預覽版：默想不會送出，這是固定範例回覆）' \+ AI_FALLBACK_TEXT;/);
    assert.equal((app.match(/\bfetch\(/g) || []).length, 2, 'app.js 多了新的 fetch，請確認隔離建置有處理');
    assert.match(html, /<script defer src="isolated\/firebase-shim\.js"><\/script>/);
    assert.doesNotMatch(html, /<script[^>]+src="https?:|<link[^>]+href="https?:|\bgtag\(/);
    assert.match(html, /function track\(name, params\) \{\n\s*if \(window\.__isoTrack\)/);
    assert.match(html, /<div class="iso-banner" role="status">預覽測試版：不能登入、不會存到雲端、默想回覆是固定範例。<\/div>/);
    assert.match(html, /預覽版不會真的送出/);
    const shim = fs.readFileSync(path.join(dir, 'isolated/firebase-shim.js'), 'utf8');
    assert.doesNotMatch(shim, /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|importScripts|https?:\/\//);
    assert.match(shim, new RegExp(`var MODE = '${mode}' === 'test'`));
  });

  // A4 起頁面要載入器：清單漏了它，預覽版會整個打不開，其他檢查卻全部照過
  test(`I1（${mode}）：頁面引用的每一支本站腳本都在產物裡`, () => {
    const dir = need(path.join(BASE, mode));
    const html = fs.readFileSync(path.join(dir, 'bible-game-v2.html'), 'utf8');
    const own = [...html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="(?!https?:|data:|#)([^"?]+\.js)/g)].map(m => m[1]);
    assert.ok(own.includes('content.js') && own.includes('app.web.js'));
    assert.deepEqual(own.filter(f => !fs.existsSync(path.join(dir, f))), []);
  });

  test(`I2（${mode}）：CSP meta 存在且與 §10.5 第 5 項逐字相同`, () => {
    const dir = need(path.join(BASE, mode));
    for (const f of ['bible-game-v2.html', 'index.html']) {
      const s = fs.readFileSync(path.join(dir, f), 'utf8');
      const metas = [...s.matchAll(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/g)];
      assert.equal(metas.length, 1, f);
      assert.equal(metas[0][1], CSP, f);
      // 要在 <head> 前段（任何 script 之前）
      assert.ok(s.indexOf(metas[0][0]) < s.indexOf('<script'), f + ' CSP 要在第一個 script 之前');
    }
  });
}

test('public 產物不含假登入程式；test 產物才有', () => {
  // 不只看固定位置那一份：公開產物裡任何檔案都不得有假登入程式，也不得夾帶另一份產物
  const pubFiles = listFiles(need(path.join(BASE, 'public')));
  assert.equal(pubFiles.filter(f => path.basename(f) === 'firebase-shim.js').length, 1, '公開產物裡的 shim 應該剛好一份');
  assert.equal(pubFiles.filter(f => path.relative(path.join(BASE, 'public'), f).split(path.sep).some(seg => seg === 'test' || seg === 'public')).length, 0, '公開產物裡夾帶了另一份產物');
  for (const f of pubFiles) { const body = fs.readFileSync(f, 'utf8'); for (const re of FAKE_LOGIN_CODE) assert.doesNotMatch(body, re, '公開產物含假登入程式：' + path.relative(BASE, f)); }
  const pub = fs.readFileSync(need(path.join(BASE, 'public/isolated/firebase-shim.js')), 'utf8');
  const tst = fs.readFileSync(need(path.join(BASE, 'test/isolated/firebase-shim.js')), 'utf8');
  for (const re of FAKE_LOGIN_CODE) {
    assert.doesNotMatch(pub, re, 'public 產物含假登入程式：' + re);
    assert.match(tst, re, 'test 產物缺假登入程式：' + re);
  }
});

test('I2：firebase.iso.json 只有 hosting、public 指向 public 產物、沒有 rewrites、標頭含同一條 CSP 與 no-cache', () => {
  const cfg = JSON.parse(fs.readFileSync(need(path.join(BASE, 'firebase.iso.json')), 'utf8'));
  assert.deepEqual(Object.keys(cfg), ['hosting']);
  assert.equal(Array.isArray(cfg.hosting), false);
  assert.equal(cfg.hosting.public, 'public');
  for (const k of ['rewrites', 'redirects', 'target', 'site', 'appAssociation', 'i18n']) assert.ok(!(k in cfg.hosting), '不得有 ' + k);
  const hdr = cfg.hosting.headers.find(h => h.source === '**');
  assert.ok(hdr, '缺 ** 標頭');
  assert.deepEqual(hdr.headers, [{ key: 'Content-Security-Policy', value: CSP }, { key: 'Cache-Control', value: 'no-cache' }]);
  assert.doesNotMatch(JSON.stringify(cfg), /bible-game-bcb84|functions|firestore|run\.app/);
});

// ── shim 行為（vm 裡跑；沒有 fetch／XHR，任何網路呼叫都會直接丟錯） ──
function runShim(mode, search, session) {
  const src = fs.readFileSync(need(path.join(BASE, mode, 'isolated/firebase-shim.js')), 'utf8');
  const mkStore = (m = new Map()) => ({ getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), key: i => [...m.keys()][i] ?? null, get length() { return m.size; }, _m: m });
  const toasts = [];
  const win = { sessionStorage: session || mkStore(), localStorage: mkStore(new Map([['bible_state', '{}']])), showToast: t => toasts.push(t) };
  const ctx = { window: win, location: { search }, URLSearchParams, setTimeout, crypto: globalThis.crypto, console, Uint8Array, JSON, Date, Math, Promise, Object, Array, String, Error };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { win, fb: win.firebase, toasts };
}
const tick = () => new Promise(r => setTimeout(r, 5));
const plain = x => JSON.parse(JSON.stringify(x));   // vm 內外的陣列／物件原型不同，比對前先轉成純資料

test('shim（public）：網址帶 ?fakeuser=a 也不能登入；點登入只顯示「預覽版不能登入」', async () => {
  const { fb, toasts } = runShim('public', '?fakeuser=a');
  const auth = fb.auth();
  assert.equal(auth.currentUser, null);
  let seen = 'unset';
  auth.onAuthStateChanged(u => { seen = u; });
  let settled = false;
  auth.signInWithPopup(new fb.auth.GoogleAuthProvider()).then(() => { settled = true; }, () => { settled = true; });
  await tick();
  assert.equal(seen, null);
  assert.equal(settled, false, '不能觸發正式程式的登入成功或登入失敗');
  assert.deepEqual(toasts, ['預覽版不能登入']);
  await assert.rejects(auth.signInWithCustomToken('x'));
});

test('shim（test）：假登入＋Firestore 記憶體版讀寫、寫入記錄器、重新整理後資料還在', async () => {
  const { win, fb } = runShim('test', '?fakeuser=a');
  const auth = fb.auth(), db = fb.firestore(), FV = fb.firestore.FieldValue;
  const u = auth.currentUser;
  assert.equal(u.uid, 'iso-fake-a');
  assert.equal(u.providerData[0].providerId, 'google.com');
  assert.ok(u.displayName);
  fb.initializeApp({});
  const user = db.collection('users').doc(u.uid);

  // set（取代）／set merge（深合併＋FieldValue）／update 點路徑
  await user.set({ xp: 10, nested: { a: 1, b: 2 }, gone: 1, updatedAt: FV.serverTimestamp() }, { merge: true });
  await user.set({ nested: { b: 3 }, xp: FV.increment(5), tags: FV.arrayUnion('x', 'y'), gone: FV.delete() }, { merge: true });
  await user.update({ 'nested.c': 9, tags: FV.arrayRemove('x') });
  let snap = await user.get();
  assert.equal(snap.exists, true);
  const d = snap.data();
  assert.equal(d.xp, 15);
  assert.deepEqual(JSON.parse(JSON.stringify(d.nested)), { a: 1, b: 3, c: 9 });
  assert.deepEqual(plain(d.tags), ['y']);
  assert.ok(!('gone' in d));
  assert.equal(typeof d.updatedAt.toDate, 'function');
  assert.equal(snap.get('nested.c'), 9);
  await assert.rejects(db.collection('users').doc('nobody').update({ a: 1 }), /No document/);

  // 交易（tx.get 後 set）＋batch＋add＋自動 id
  const ch = user.collection('chapters').doc('NUM9');
  await db.runTransaction(async tx => {
    const s = await tx.get(ch);
    assert.equal(s.exists, false);
    tx.set(ch, { choice: 'A', completedAt: FV.serverTimestamp() });
    tx.set(user.collection('stats').doc('data'), { total: FV.increment(1) }, { merge: true });
  });
  const b = db.batch();
  b.set(user.collection('chapters').doc('NUM10'), { choice: 'B', completedAt: fb.firestore.Timestamp.fromMillis(Date.now() + 1000) });
  b.update(user, { xp: FV.increment(1) });
  await b.commit();
  const ref = await db.collection('feedback').add({ uid: u.uid, createdAt: FV.serverTimestamp(), message: '不應進記錄器的文字' });
  assert.match(ref.id, /^[A-Za-z0-9]{20}$/);
  const msg = ref.collection('messages').doc();
  assert.match(msg.id, /^[A-Za-z0-9]{20}$/);

  // 查詢：直屬子集合、where、orderBy desc、limit；排序欄位缺的文件不回傳
  await user.collection('chapters').doc('OLD').set({ choice: 'C' });
  const q = await user.collection('chapters').orderBy('completedAt', 'desc').get();
  assert.deepEqual(plain(q.docs.map(x => x.id)), ['NUM10', 'NUM9']);
  const keys = [];
  q.forEach(x => keys.push(x.id));
  assert.equal(q.size, 2);
  const fq = await db.collection('feedback').where('uid', '==', u.uid).orderBy('createdAt', 'desc').limit(1).get();
  assert.equal(fq.empty, false);
  assert.equal((await db.collection('feedback').where('uid', '==', 'x').get()).empty, true);

  // 寫入記錄器：op、路徑形狀、merge、型別摘要（不記值）
  const log = win.__writeLog;
  assert.deepEqual(plain(log.map(e => e.op)), ['set', 'set', 'update', 'tx:set', 'tx:set', 'batch:set', 'batch:update', 'add:set', 'set']);
  assert.equal(log[0].shape, 'users/{id}');
  assert.equal(log[0].merge, true);
  assert.equal(log[0].data.updatedAt, 'FieldValue.serverTimestamp');
  assert.equal(log[1].data.xp, 'FieldValue.increment');
  assert.equal(log[7].shape, 'feedback/{id}');
  assert.equal(log[7].data.message, 'string');
  const exported = JSON.parse(win.__exportLogs());
  assert.equal(exported.mode, 'test');
  assert.equal(exported.uid, 'iso-fake-a');
  assert.doesNotMatch(JSON.stringify(exported.writeLog), /不應進記錄器的文字/);
  assert.ok(exported.localStorageKeys.includes('bible_state'));

  // track 記到事件紀錄
  win.__isoTrack('read_chapter', { chapter: 'NUM9', source: 'bible_com' });
  assert.deepEqual(JSON.parse(JSON.stringify(win.__eventLog.at(-1))).params, { chapter: 'NUM9', source: 'bible_com' });

  // 登出／再登入會通知 onAuthStateChanged
  const seen = [];
  auth.onAuthStateChanged(x => seen.push(x && x.uid));
  await auth.signOut();
  await auth.signInWithPopup(new fb.auth.GoogleAuthProvider());
  await tick();
  assert.deepEqual(seen, ['iso-fake-a', null, 'iso-fake-a']);   // 註冊當下一次＋登出＋再登入

  // 重新整理（同一個 sessionStorage 再跑一次 shim）：資料與紀錄還在；鍵都在 iso: 前綴下
  const again = runShim('test', '', win.sessionStorage);
  assert.equal((await again.fb.firestore().collection('users').doc('iso-fake-a').get()).data().xp, 16);
  assert.equal(again.win.__writeLog.length, log.length);
  assert.ok([...win.sessionStorage._m.keys()].every(k => k.startsWith('iso:')));
  again.win.__isoReset();
  assert.equal([...win.sessionStorage._m.keys()].length, 0);
});

test('shim 和真的 Firebase 一樣嚴格：任何一層 undefined 整筆拒絕；空物件合併＝整個蓋掉', async () => {
  const { fb } = runShim('test', '?fakeuser=a');
  const db = fb.firestore(), ref = db.collection('users').doc('iso-fake-a');
  await ref.set({ xp: 1, completed: { GEN1: '2026-12-01' } });
  assert.throws(() => ref.set({ title: undefined }, { merge: true }), /undefined/);
  assert.throws(() => ref.update({ a: { b: [1, undefined] } }), /undefined/);
  for (const v of [Array(1), fb.firestore.FieldValue.arrayUnion({ b: undefined }), fb.firestore.FieldValue.arrayRemove(undefined)]) assert.throws(() => ref.set({ a: v }, { merge: true }), /undefined/);
  assert.throws(() => db.collection('feedback').add({ mood: undefined }), /undefined/);
  await assert.rejects(db.runTransaction(async tx => { await tx.get(ref); tx.set(ref, { xp: 2, title: undefined }, { merge: true }); }), /undefined/);
  assert.equal((await ref.get()).data().xp, 1, '被拒的寫入一個欄位都不能進去');
  await ref.set({ completed: {} }, { merge: true });
  assert.deepEqual(plain((await ref.get()).data().completed), {});
});

// ── 共用化（2026-12-25，phase8-handoff 8.1 準備②）──
const BUILD = path.join(ROOT, 'scripts/build-isolated-preview.js');
const READER = ['ui/reader/reader.js', 'ui/reader/reader.css', 'ui/reader/cloud.css', 'ui/reader/scenes.js', 'ui/reader/verses.js'];
const SRC_FILES = ['index.html', 'bible-game-v2.html', 'app.js', 'schedule.js', 'content.js', 'content-loader.js', 'core.js', 'shared/feedback-schema.js', 'isolated/firebase-shim.js'];

// 造一份「假的來源根目錄」：複製建置會讀的檔案，再交給 mutate 改。回傳 { src, out, build() }
function fixture(mutate) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'iso-src-'));
  const src = path.join(tmp, 'src'), out = path.join(tmp, 'out');
  for (const f of SRC_FILES) { fs.mkdirSync(path.dirname(path.join(src, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(src, f)); }
  fs.mkdirSync(path.join(src, 'img/legacy-art'), { recursive: true });
  fs.writeFileSync(path.join(src, 'img/legacy-art/camp.00000000.webp'), 'x');
  fs.writeFileSync(path.join(src, '.iso-test-fixture'), '測試用的假來源\n');   // 建置工具只收有這個記號檔的覆寫來源
  // 頁面先還原成「沒有美術記號、沒有美術樣式區塊」，各案例再自己加，這樣在美術分支上跑也一樣
  const hp = path.join(src, 'bible-game-v2.html');
  fs.writeFileSync(hp, fs.readFileSync(hp, 'utf8').replace(/<html\b[^>]*>/i, '<html lang="zh-TW">').replace(/\n?<style id="af1-style">[\s\S]*?<\/style>/, ''));
  if (mutate) mutate(src);
  const build = mode => {
    try { return { ok: true, log: execFileSync(process.execPath, [BUILD, mode, path.join(out, mode)], { stdio: 'pipe', env: { ...process.env, ISO_SRC_ROOT: src } }).toString() }; }
    catch (e) { return { ok: false, log: String(e.stdout || '') + String(e.stderr || '') }; }
  };
  return { src, out, build, done: () => fs.rmSync(tmp, { recursive: true, force: true }) };
}
const addReader = (src, files) => { for (const f of files) { fs.mkdirSync(path.dirname(path.join(src, f)), { recursive: true }); fs.writeFileSync(path.join(src, f), '/* fixture */'); } };
const dropReader = src => fs.rmSync(path.join(src, 'ui/reader'), { recursive: true, force: true });

test('模組檔案：一個都沒有就略過、只有一部分就拒絕建置、五個都在才整組複製', () => {
  const none = fixture(dropReader);
  const one = fixture(src => { dropReader(src); addReader(src, READER.slice(0, 1)); });
  const four = fixture(src => { dropReader(src); addReader(src, READER.slice(1)); });
  const all = fixture(src => { dropReader(src); addReader(src, READER); });
  try {
    const r0 = none.build('public');
    assert.equal(r0.ok, true, r0.log);
    assert.ok(!fs.existsSync(path.join(none.out, 'public/ui')), '沒有模組時產物不得有 ui/');
    for (const [fx, missing] of [[one, READER[1]], [four, READER[0]]]) {
      const r = fx.build('public');
      assert.equal(r.ok, false, '檔案不齊卻建置成功');
      assert.match(r.log, /模組 reader 檔案不齊/);
      assert.ok(r.log.includes(missing), '錯誤訊息要列出缺的檔：' + missing);
      assert.ok(!fs.existsSync(path.join(fx.out, 'public/bible-game-v2.html')), '拒絕建置時不得留下半套產物');
    }
    const r5 = all.build('public');
    assert.equal(r5.ok, true, r5.log);
    for (const f of READER) assert.ok(fs.existsSync(path.join(all.out, 'public', f)), '缺 ' + f);
    assert.ok(fs.existsSync(path.join(all.out, 'public/img/legacy-art/camp.00000000.webp')), 'img/ 底下的新資料夾要一起帶到產物');
  } finally { for (const f of [none, one, four, all]) f.done(); }
});

test('頁面有第二個樣式區塊（美術先行）也建得起來：隔離樣式自成一個區塊，不依賴 </style> 只有一個', () => {
  const art = fixture(src => {
    const p = path.join(src, 'bible-game-v2.html');
    let h = fs.readFileSync(p, 'utf8');
    assert.equal(h.split('<html lang="zh-TW">').length, 2);
    h = h.replace('<html lang="zh-TW">', '<html lang="zh-TW" class="af1">');
    const end = h.indexOf('</style>');
    h = h.slice(0, end + 8) + '\n<style id="af1-style">\n.af1 .avatar-card{background:#0E3040 url(img/legacy-art/camp.00000000.webp) center/cover;}\n</style>' + h.slice(end + 8);
    fs.writeFileSync(p, h);
  });
  try {
    for (const mode of ['public', 'test']) {
      const r = art.build(mode);
      assert.equal(r.ok, true, r.log);
      const built = fs.readFileSync(path.join(art.out, mode, 'bible-game-v2.html'), 'utf8');
      assert.equal((built.match(/<style id="af1-style">/g) || []).length, 1, '美術樣式區塊要原樣保留');
      assert.equal((built.match(/<style id="iso-style">/g) || []).length, 1);
      assert.equal((built.match(/class="iso-art-toggle"/g) || []).length, 1, '有 af1 記號就要有切換鈕');
      assert.ok(built.indexOf('id="af1-style"') < built.indexOf('id="iso-style"'), '隔離樣式要排在美術樣式之後');
      assert.ok(built.indexOf('id="iso-art-style"') < built.indexOf('</head>'));
      // 隔離守門照舊：沒有任何外部資源、CSP 只有一條
      assert.doesNotMatch(built, /<script[^>]+src="https?:|<link[^>]+href="https?:|\bgtag\(/);
      assert.equal((built.match(/http-equiv="Content-Security-Policy"/g) || []).length, 1);
    }
    // 沒有 af1 記號的同一份頁面：不得出現切換鈕
    const plain = fixture();
    try {
      assert.equal(plain.build('public').ok, true);
      const built = fs.readFileSync(path.join(plain.out, 'public/bible-game-v2.html'), 'utf8');
      assert.equal(/iso-art/.test(built), false, '沒有記號卻出現切換鈕或它的樣式');
      assert.equal((built.match(/<style id="iso-style">/g) || []).length, 1);
    } finally { plain.done(); }
  } finally { art.done(); }
});

test('美術先行切換鈕：只認 <html> 上完整的 af1；按一下只增減 class，不碰儲存空間與網路', () => {
  const { addArtToggle, hasArtFirst, LABEL_ON, LABEL_OFF } = require('../scripts/iso-art-toggle.js');
  const page = attrs => `<html lang="zh-TW"${attrs}>\n<head><style>\nbody{}\n</style>\n<style id="af1-style">\n.af1 .x{}\n</style></head>\n<body>\n<div class="iso-banner" role="status">預覽測試版：不能登入、不會存到雲端、默想回覆是固定範例。</div>\n</body></html>`;
  for (const no of ['', ' class="af1-old"', ' class="xaf1"', ' class="af10"', ' data-class="af1"', ' class="fs-md" data-x="af1"', " data-x=' class=&quot;af1&quot;'", " data-x=' class=\"af1\"'", " title='x class=\"af1\" y' class=\"fs-md\""]) {
    assert.equal(hasArtFirst(page(no)), false, '誤判為有記號：' + no);
    assert.equal(addArtToggle(page(no)), page(no), '沒有記號時必須原樣回傳：' + no);
  }
  assert.equal(hasArtFirst('<html><body class="af1"></body></html>'), false, '記號要在 <html> 上，不是別的標籤');
  for (const yes of [' class="af1"', ' class="fs-md af1"', ' class="af1 x"', " class='af1'", ' class="a\taf1"']) {
    assert.equal(hasArtFirst(page(yes)), true, yes);
    const out = addArtToggle(page(yes));
    assert.equal((out.match(/class="iso-art-toggle"/g) || []).length, 1, yes);
    assert.match(out, /<div class="iso-banner" role="status">[^<]*<\/div>\n<div class="iso-art"><button type="button" class="iso-art-toggle"/, '切換鈕要緊跟在橫幅後面');
    assert.match(out, /<style id="iso-art-style">\n[\s\S]*\.iso-art-toggle \{[^}]*min-height: 44px[\s\S]*<\/style>\n<\/head>/);
    assert.ok(out.includes('<style id="af1-style">\n.af1 .x{}\n</style>'), '不得改到既有樣式區塊');
    const onclick = out.match(/onclick="([^"]*)"/)[1];
    assert.doesNotMatch(onclick, /localStorage|sessionStorage|cookie|fetch|location|firebase/, '切換鈕不得碰儲存空間或網路');
    // 真的執行一次：按一下拿掉 af1、再按一下加回來
    const classes = new Set(['fs-md', 'af1']);
    const btn = { textContent: LABEL_ON, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } };
    const doc = { documentElement: { classList: { toggle: c => (classes.has(c) ? (classes.delete(c), false) : (classes.add(c), true)) } } };
    const run = () => new Function('document', onclick).call(btn, doc);
    run(); assert.deepEqual([...classes], ['fs-md']); assert.equal(btn.textContent, LABEL_OFF); assert.equal(btn.attrs['aria-pressed'], false);
    run(); assert.ok(classes.has('af1') && classes.has('fs-md')); assert.equal(btn.textContent, LABEL_ON); assert.equal(btn.attrs['aria-pressed'], true);
  }
  assert.throws(() => addArtToggle('<html class="af1"><head></head><body></body></html>'), /橫幅/);
});

test('建置入口：輸出位置依分支分開，沒有分支時帶版本號；只有 integration/reader 用閱讀頁的資料夾', () => {
  const sh = fs.readFileSync(path.join(ROOT, 'scripts/build-isolated-preview.sh'), 'utf8');
  assert.match(sh, /if \[ "\$BRANCH" = "integration\/reader" \]; then\n\s*DEFAULT_BASE="\$HOME\/bible-work\/\.reader-iso-build"/);
  assert.match(sh, /elif \[ "\$BRANCH" = "HEAD" \]; then\n\s*DEFAULT_BASE="\$HOME\/bible-work\/\.iso-build\/detached-\$\(git rev-parse --short HEAD/);
  assert.doesNotMatch(sh, /integration\/reader\*|codex\/reader-\*/, '不得用萬用字元把別的分支併進閱讀頁的資料夾');
});

test('deploy.sh sync：只同步、不呼叫 firebase', () => {
  const sh = fs.readFileSync(path.join(ROOT, 'deploy.sh'), 'utf8');
  const m = sh.match(/\n  sync\)\n([\s\S]*?)\n    ;;\n/);
  assert.ok(m, '找不到 sync 子指令');
  const body = m[1].replace(/^\s*#.*$/gm, '');
  assert.match(body, /^\s*sync_public\s*$/m);
  assert.doesNotMatch(body, /firebase|deploy|channel/);
});

test('輸出保護（只做判斷、不執行建置）：版本庫裡、換大小寫、上層、不是自己建的資料夾，一律不可以', () => {
  const G = require('../scripts/iso-out-guard.js');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'iso-guard-'));
  try {
    const none = path.join(tmp, 'new-out');
    assert.equal(G.outputProblem(none, [ROOT]), null, '全新的位置應該可以');
    // 在版本庫裡（資料夾存在或不存在都算）
    for (const inRepo of [ROOT, path.join(ROOT, 'public'), path.join(ROOT, 'not-there', 'deeper')]) assert.match(G.outputProblem(inRepo, [ROOT]) || '', /不能在 repo 或來源裡/, inRepo);
    // 大小寫不同的同一個版本庫（macOS 預設不分大小寫）：檔案系統認得才測
    const flipped = path.join(path.dirname(ROOT), path.basename(ROOT).replace(/[a-zA-Z]/, c => c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()));
    if (flipped !== ROOT && G.sameDir(flipped, ROOT)) assert.match(G.outputProblem(path.join(flipped, 'public'), [ROOT]) || '', /不能在 repo 或來源裡/, '換大小寫就繞過了');
    // 走連結進版本庫
    const link = path.join(tmp, 'link-to-repo'); fs.symlinkSync(ROOT, link);
    assert.match(G.outputProblem(path.join(link, 'public'), [ROOT]) || '', /不能在 repo 或來源裡/);
    // 上層
    for (const up of [path.dirname(ROOT), path.dirname(path.dirname(ROOT)), path.parse(ROOT).root]) assert.match(G.outputProblem(up, [ROOT]) || '', /不能是 repo 或來源的上層/, up);
    // 已經有東西、不是自己建的
    const stray = path.join(tmp, 'stray'); fs.mkdirSync(stray); fs.writeFileSync(path.join(stray, 'keep.txt'), 'x');
    assert.match(G.outputProblem(stray, [ROOT]) || '', /不是這支工具建的/);
    fs.writeFileSync(path.join(stray, G.MARK), ''); assert.equal(G.outputProblem(stray, [ROOT]), null, '有記號檔＝自己建的，可以重建');
    const empty = path.join(tmp, 'empty'); fs.mkdirSync(empty); assert.equal(G.outputProblem(empty, [ROOT]), null);
    // 不是資料夾、或是指向別處的連結
    const file = path.join(tmp, 'a-file'); fs.writeFileSync(file, 'x');
    assert.match(G.outputProblem(file, [ROOT]) || '', /不是資料夾/);
    const dirLink = path.join(tmp, 'link-to-stray'); fs.symlinkSync(stray, dirLink);
    assert.match(G.outputProblem(dirLink, [ROOT]) || '', /不是資料夾/);
    // 中途有一段是連到版本庫裡的連結（字面上在暫存資料夾，實際在版本庫裡）
    const mid = path.join(tmp, 'link-to-repo-public'); fs.symlinkSync(path.join(ROOT, 'public'), mid);
    assert.match(G.outputProblem(path.join(mid, 'public'), [ROOT]) || '', /不能在 repo 或來源裡/, '中途的連結繞過了保護');
    assert.match(G.outputProblem(path.join(mid, 'a', 'b'), [ROOT]) || '', /不能在 repo 或來源裡/);
    // 路徑上有壞掉的連結
    const dangling = path.join(tmp, 'dangling'); fs.symlinkSync(path.join(tmp, 'nowhere'), dangling);
    assert.match(G.outputProblem(path.join(dangling, 'public'), [ROOT]) || '', /壞掉的連結/);
    // 記號必須是一般檔案：同名的資料夾或連結不算
    const fakeDir = path.join(tmp, 'fake-mark-dir'); fs.mkdirSync(path.join(fakeDir, G.MARK), { recursive: true }); fs.writeFileSync(path.join(fakeDir, 'keep.txt'), 'x');
    assert.match(G.outputProblem(fakeDir, [ROOT]) || '', /不是這支工具建的/, '同名資料夾被當成記號');
    const fakeLink = path.join(tmp, 'fake-mark-link'); fs.mkdirSync(fakeLink); fs.writeFileSync(path.join(fakeLink, 'keep.txt'), 'x'); fs.symlinkSync(path.join(fakeLink, 'keep.txt'), path.join(fakeLink, G.MARK));
    assert.match(G.outputProblem(fakeLink, [ROOT]) || '', /不是這支工具建的/, '連結被當成記號');
    // 上一層的部署設定檔位置是連結：不覆寫
    const cfgBase = path.join(tmp, 'cfg-base'); fs.mkdirSync(cfgBase); fs.writeFileSync(path.join(tmp, 'precious.json'), '{}'); fs.symlinkSync(path.join(tmp, 'precious.json'), path.join(cfgBase, 'firebase.iso.json'));
    assert.match(G.outputProblem(path.join(cfgBase, 'public'), [ROOT]) || '', /部署設定檔的位置/);
    // 設定檔位置是硬連結（和別的檔案共用內容）、資料夾、壞掉的連結：都不覆寫
    for (const make of [p => fs.linkSync(path.join(tmp, 'precious.json'), p), p => fs.mkdirSync(p), p => fs.symlinkSync(path.join(tmp, 'nowhere'), p)]) {
      const base = fs.mkdtempSync(path.join(tmp, 'cfg-')); make(path.join(base, 'firebase.iso.json'));
      assert.match(G.outputProblem(path.join(base, 'public'), [ROOT]) || '', /部署設定檔的位置/);
      const st = fs.lstatSync(path.join(base, 'firebase.iso.json')); if (st.isSymbolicLink() || st.isFile()) fs.unlinkSync(path.join(base, 'firebase.iso.json'));
    }
    assert.equal(fs.readFileSync(path.join(tmp, 'precious.json'), 'utf8'), '{}');
    fs.unlinkSync(path.join(cfgBase, 'firebase.iso.json')); fs.writeFileSync(path.join(cfgBase, 'firebase.iso.json'), '{}');
    assert.equal(G.outputProblem(path.join(cfgBase, 'public'), [ROOT]), null, '設定檔是一般檔案時可以覆寫');
    // 來源覆寫：暫存資料夾裡的連結指到外面，不收
    const srcLink = path.join(tmp, 'src-link'); fs.symlinkSync(ROOT, srcLink);
    assert.match(G.sourceProblem(srcLink, ROOT, os.tmpdir()) || '', /只給測試用|不能在這個版本庫裡/);
    // 不得建在另一份產物裡面（上層有記號檔）：直接一層、隔好幾層都算
    const built = path.join(tmp, 'built-public'); fs.mkdirSync(built); fs.writeFileSync(path.join(built, G.MARK), '');
    for (const nested of [path.join(built, 'test'), path.join(built, 'a', 'b', 'public')]) assert.match(G.outputProblem(nested, [ROOT]) || '', /不能巢狀建置/, nested);
    assert.equal(G.outputProblem(built, [ROOT]), null, '產物本身可以重建');
    // 舊版工具建的產物沒有記號檔：一樣不能在裡面巢狀建置
    const legacy = path.join(tmp, 'legacy-public'); fs.mkdirSync(path.join(legacy, 'isolated'), { recursive: true }); fs.writeFileSync(path.join(legacy, 'isolated', 'firebase-shim.js'), ''); fs.writeFileSync(path.join(legacy, 'bible-game-v2.html'), '');
    for (const nested of [path.join(legacy, 'test'), path.join(legacy, 'public')]) assert.match(G.outputProblem(nested, [ROOT]) || '', /不能巢狀建置/, nested);
    // 任何版本庫或工作樹裡都不行（不只自己這一個）
    const other = path.join(tmp, 'other-worktree'); fs.mkdirSync(other); fs.writeFileSync(path.join(other, '.git'), 'gitdir: x');
    assert.match(G.outputProblem(path.join(other, 'public'), [ROOT]) || '', /版本庫或工作樹裡/);
    // 資料夾名字要和模式相同：test 產物不會落在叫 public 的資料夾
    const named = path.join(tmp, 'named');
    assert.equal(G.outputProblem(path.join(named, 'public'), [ROOT], 'public'), null);
    assert.equal(G.outputProblem(path.join(named, 'test'), [ROOT], 'test'), null);
    assert.match(G.outputProblem(path.join(named, 'public'), [ROOT], 'test') || '', /名字必須是「test」/);
    assert.match(G.outputProblem(path.join(named, 'test'), [ROOT], 'public') || '', /名字必須是「public」/);
    assert.match(G.outputProblem(path.join(named, 'whatever'), [ROOT], 'public') || '', /名字必須是「public」/);
    // 上一層已有同名設定檔：只覆寫這支工具自己產生的那一種
    const cfgOurs = path.join(tmp, 'cfg-ours'); fs.mkdirSync(cfgOurs);
    const mine = G.configFor("default-src 'self'");
    fs.writeFileSync(path.join(cfgOurs, 'firebase.iso.json'), JSON.stringify(mine, null, 2) + '\n');
    assert.equal(G.outputProblem(path.join(cfgOurs, 'public'), [ROOT], 'public'), null, '這支工具產生的設定（CSP 內容不同也算）可以覆寫');
    const withRewrites = JSON.parse(JSON.stringify(mine)); withRewrites.hosting.rewrites = [{ source: '**', destination: '/index.html' }];
    const withHeader = JSON.parse(JSON.stringify(mine)); withHeader.hosting.headers[0].headers.push({ key: 'X-Mine', value: '1' });
    const noIgnore = JSON.parse(JSON.stringify(mine)); noIgnore.hosting.ignore = ['firebase.iso.json'];
    for (const foreign of ['{}', 'not json', JSON.stringify({ hosting: { public: 'dist' } }), JSON.stringify({ hosting: { public: 'public', ignore: ['firebase.iso.json', '**/.*'] } }), JSON.stringify(withRewrites), JSON.stringify(withHeader), JSON.stringify(noIgnore), JSON.stringify({ ...mine, functions: {} })]) {
      fs.writeFileSync(path.join(cfgOurs, 'firebase.iso.json'), foreign);
      assert.match(G.outputProblem(path.join(cfgOurs, 'public'), [ROOT], 'public') || '', /不是這支工具產生的/, foreign);
      assert.equal(G.outputProblem(path.join(cfgOurs, 'test'), [ROOT], 'test'), null, '建 test 不寫設定檔，不必管它');
    }
    // 來源檔案：一般檔案才收；連結、路徑上有連結、資料夾、不存在都不收
    const sroot = path.join(tmp, 'sroot'); fs.mkdirSync(path.join(sroot, 'img', 'real'), { recursive: true }); fs.writeFileSync(path.join(sroot, 'img', 'real', 'a.webp'), 'x'); fs.writeFileSync(path.join(tmp, 'outside.webp'), 'secret');
    fs.symlinkSync(path.join(tmp, 'outside.webp'), path.join(sroot, 'img', 'leak.webp')); fs.symlinkSync(path.join(sroot, 'img', 'real'), path.join(sroot, 'img', 'alias'));
    assert.equal(G.sourceFileProblem(sroot, 'img/real/a.webp'), null);
    assert.match(G.sourceFileProblem(sroot, 'img/leak.webp') || '', /不是一般檔案/);
    assert.match(G.sourceFileProblem(sroot, 'img/alias/a.webp') || '', /路徑上有連結/);
    assert.match(G.sourceFileProblem(sroot, 'img/real') || '', /不是一般檔案/);
    assert.match(G.sourceFileProblem(sroot, 'img/none.webp') || '', /不存在/);
    // 來源覆寫：版本庫本身、沒有記號檔的暫存資料夾、暫存資料夾以外，都不收；測試的假來源才收
    assert.match(G.sourceProblem(ROOT, ROOT, os.tmpdir()) || '', /只給測試用/);
    assert.match(G.sourceProblem(stray, ROOT, os.tmpdir()) || '', /只給測試用/);
    fs.writeFileSync(path.join(stray, G.FIXTURE_MARK), '');
    assert.equal(G.sourceProblem(stray, ROOT, os.tmpdir()), null);
    assert.match(G.sourceProblem(ROOT, ROOT, path.dirname(ROOT)) || '', /只給測試用|不能在這個版本庫裡/, '就算暫存資料夾被設成版本庫的上層，也不得拿版本庫當來源');
  } finally {
    for (const l of ['link-to-repo', 'link-to-stray', 'link-to-repo-public', 'dangling', 'src-link', 'fake-mark-link/.iso-build-marker', 'cfg-base/firebase.iso.json', 'sroot/img/leak.webp', 'sroot/img/alias']) { try { fs.unlinkSync(path.join(tmp, l)); } catch (e) {} }   // 連結先拆掉再清暫存資料夾
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('輸出保護（實際建置，只用暫存資料夾）：別人的資料夾不清；自己建過的可以重建', () => {
  const fx = fixture();
  const stray = path.join(path.dirname(fx.out), 'stray');   // 假來源旁邊、同一個暫存資料夾裡
  const run = out => { try { execFileSync(process.execPath, [BUILD, 'public', out], { stdio: 'pipe', env: { ...process.env, ISO_SRC_ROOT: fx.src } }); return ''; } catch (e) { return String(e.stderr || 'failed'); } };
  try {
    fs.mkdirSync(stray); fs.writeFileSync(path.join(stray, 'keep.txt'), '別人的檔案');
    assert.match(run(stray), /不是這支工具建的/);
    assert.equal(fs.readFileSync(path.join(stray, 'keep.txt'), 'utf8'), '別人的檔案');
    assert.match(run(path.join(fx.src, 'out-inside-source')), /不能在 repo 或來源裡/);
    assert.match(run(path.dirname(fx.src)), /不能是 repo 或來源的上層/);
    assert.ok(fs.existsSync(path.join(fx.src, 'app.js')), '假來源被清掉了');
    const own = path.join(fx.out, 'own', 'public');
    assert.equal(run(own), '');
    assert.ok(fs.existsSync(path.join(own, '.iso-build-marker')));
    fs.writeFileSync(path.join(own, 'old.txt'), 'x');
    assert.equal(run(own), '');
    assert.equal(fs.existsSync(path.join(own, 'old.txt')), false, '重建時舊檔要清掉');
    // 把輸出誤設到既有產物裡面：拒絕，而且那份產物裡不會多出東西
    assert.match(run(path.join(own, 'test')), /不能巢狀建置/);
    assert.equal(fs.existsSync(path.join(own, 'test')), false);
    // 名字和模式不同：拒絕，原本的公開產物原封不動
    const runMode = (m, out) => { try { execFileSync(process.execPath, [BUILD, m, out], { stdio: 'pipe', env: { ...process.env, ISO_SRC_ROOT: fx.src } }); return ''; } catch (e) { return String(e.stderr || 'failed'); } };
    const before = fs.readFileSync(path.join(own, 'isolated/firebase-shim.js'), 'utf8');
    assert.match(runMode('test', own), /名字必須是「test」/);
    assert.equal(fs.readFileSync(path.join(own, 'isolated/firebase-shim.js'), 'utf8'), before, '公開產物被換成 test 版了');
    // 單建 test：不產生部署設定
    const solo = path.join(fx.out, 'solo', 'test');
    assert.equal(runMode('test', solo), '');
    assert.equal(fs.existsSync(path.join(fx.out, 'solo', 'firebase.iso.json')), false, '單建 test 不該寫部署設定');
    // 來源圖片裡有連結：拒絕，而且既有產物不會被清空
    fs.writeFileSync(path.join(path.dirname(fx.src), 'outside.webp'), 'secret');
    fs.symlinkSync(path.join(path.dirname(fx.src), 'outside.webp'), path.join(fx.src, 'img/legacy-art/leak.webp'));
    assert.match(run(own), /來源裡有連結/);
    assert.ok(fs.existsSync(path.join(own, 'bible-game-v2.html')), '拒絕建置時不該先清空既有產物');
    fs.unlinkSync(path.join(fx.src, 'img/legacy-art/leak.webp'));
  } finally { fx.done(); }
});

test('建置入口不吃外面設的來源覆寫', () => {
  assert.match(fs.readFileSync(path.join(ROOT, 'scripts/build-isolated-preview.sh'), 'utf8'), /^unset ISO_SRC_ROOT\b/m);
});
