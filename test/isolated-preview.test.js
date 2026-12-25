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
  for (const m of ['public', 'test']) execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-isolated-preview.js'), m, path.join(BASE, m)], { stdio: 'pipe' });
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
test('模組檔案：整組存在才進產物；這個分支沒有的模組不留半套', () => {
  const READER = ['ui/reader/reader.js', 'ui/reader/reader.css', 'ui/reader/cloud.css', 'ui/reader/scenes.js', 'ui/reader/verses.js'];
  const inRepo = READER.filter(f => fs.existsSync(path.join(ROOT, f)));
  assert.ok(inRepo.length === 0 || inRepo.length === READER.length, '閱讀頁模組在版本庫裡只有一部分：' + inRepo.join('、'));
  for (const mode of ['public', 'test']) {
    const dir = need(path.join(BASE, mode));
    const got = READER.filter(f => fs.existsSync(path.join(dir, f)));
    assert.deepEqual(got, inRepo, mode + ' 產物的閱讀頁檔案要和版本庫一致');
  }
});

test('美術先行切換鈕：頁面沒有 af1 記號就不加；有記號才加，而且只動 <html> 的 class', () => {
  const { addArtToggle, hasArtFirst, LABEL_ON, LABEL_OFF } = require('../scripts/iso-art-toggle.js');
  const page = cls => `<html lang="zh-TW"${cls}>\n<head><style>\nbody{}\n</style></head>\n<body>\n<div class="iso-banner" role="status">預覽測試版：不能登入、不會存到雲端、默想回覆是固定範例。</div>\n</body></html>`;
  const plainPage = page('');
  assert.equal(hasArtFirst(plainPage), false);
  assert.equal(addArtToggle(plainPage), plainPage, '沒有記號時必須原樣回傳');
  for (const cls of [' class="af1"', ' class="fs-md af1"', ' class="af1 x"']) {
    const out = addArtToggle(page(cls));
    assert.equal((out.match(/class="iso-art-toggle"/g) || []).length, 1, cls);
    assert.match(out, /<div class="iso-banner" role="status">[^<]*<\/div>\n<div class="iso-art"><button type="button" class="iso-art-toggle"/, '切換鈕要緊跟在橫幅後面');
    assert.match(out, /\.iso-art-toggle \{[^}]*min-height: 44px/);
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
  assert.equal(hasArtFirst('<html lang="zh-TW" class="af10">'), false, '只認完整的 af1');
  assert.throws(() => addArtToggle('<html class="af1"><style></style><body></body></html>'), /橫幅/);
  // 目前這個分支建出來的產物：有記號才有鈕
  for (const mode of ['public', 'test']) {
    const built = fs.readFileSync(need(path.join(BASE, mode, 'bible-game-v2.html')), 'utf8');
    assert.equal(/class="iso-art-toggle"/.test(built), hasArtFirst(fs.readFileSync(path.join(ROOT, 'bible-game-v2.html'), 'utf8')), mode);
  }
});
