/* ══ 隔離預覽用的假 firebase（docs/integration/reader-num-spec.md §10.5、§10.6）═══════════════
 * 取代三支 Firebase SDK。只由 scripts/build-isolated-preview.sh 複製進隔離產物，不進 public/、不上正式站。
 *
 * - 不發任何網路請求：檔內沒有任何連網 API 呼叫，也沒有任何遠端網址。
 * - Firestore：所有讀寫都在記憶體；同一頁面生命週期內讀得回寫入的資料，另存 sessionStorage（鍵前綴 iso:），
 *   重新整理後還在、關掉分頁就清掉。
 * - 寫入記錄器：每次 set／update／add／delete（含 batch、transaction）記到 window.__writeLog
 *   （{seq, op, path, shape, merge, data}；data 只記欄位型別摘要，不記值）。
 * - track() 由產物 HTML 改成呼叫 window.__isoTrack，記到 window.__eventLog。
 * - window.__exportLogs() 回傳 JSON 字串（寫入、事件、本機儲存全部鍵、假資料庫內容）；window.__isoReset() 清空。
 * - 登入：public 模式（給手機試讀）一律不能登入，點了只顯示「預覽版不能登入」。
 *   test 模式（本機整合測試）才有本機假登入：網址加 ?fakeuser=a 就以假 uid「iso-fake-a」登入。
 *   假登入程式夾在 ISO-TEST-ONLY 兩行之間，public 產物建置時整段刪除（test/isolated-preview.test.js 守門）。
 *
 * 實作的 API（依 app.js 實際用到的清單）：
 *   firebase.initializeApp／apps；firebase.auth()：currentUser、onAuthStateChanged、signInWithPopup、
 *   signInWithCustomToken、signOut、setPersistence；firebase.auth.GoogleAuthProvider；user.updateProfile／getIdToken
 *   firebase.firestore()：collection、doc、batch、runTransaction、enablePersistence、settings
 *   CollectionReference／Query：doc（含自動 id）、add、where（== != < <= > >= in array-contains）、orderBy、limit、get、onSnapshot
 *   DocumentReference：id、path、parent、collection、set（含 merge）、update（含 a.b 點路徑）、delete、get、onSnapshot
 *   DocumentSnapshot：exists、id、ref、data()、get(欄位)；QuerySnapshot：docs、size、empty、forEach
 *   FieldValue：serverTimestamp、increment、arrayUnion、arrayRemove、delete；Timestamp：now、fromDate、fromMillis、
 *   toDate、toMillis、seconds、nanoseconds、isEqual
 */
(function () {
  'use strict';
  var MODE = '%%ISO_MODE%%' === 'test' ? 'test' : 'public';   // 建置時替換；沒建置過一律當 public（最嚴）
  var PFX = 'iso:';
  var ss = (function () { try { return window.sessionStorage; } catch (e) { return null; } })();

  // ── Timestamp 與 FieldValue ───────────────────────────────
  function Timestamp(seconds, nanoseconds) { this.seconds = seconds; this.nanoseconds = nanoseconds; }
  Timestamp.fromMillis = function (ms) { return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1e6); };
  Timestamp.fromDate = function (d) { return Timestamp.fromMillis(d.getTime()); };
  Timestamp.now = function () { return Timestamp.fromMillis(Date.now()); };
  Timestamp.prototype.toMillis = function () { return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6); };
  Timestamp.prototype.toDate = function () { return new Date(this.toMillis()); };
  Timestamp.prototype.isEqual = function (o) { return o instanceof Timestamp && o.toMillis() === this.toMillis(); };
  Timestamp.prototype.valueOf = function () { return this.toMillis(); };

  function Sentinel(kind, arg) { this.kind = kind; this.arg = arg; }
  var FieldValue = {
    serverTimestamp: function () { return new Sentinel('serverTimestamp'); },
    increment: function (n) { return new Sentinel('increment', n); },
    arrayUnion: function () { return new Sentinel('arrayUnion', [].slice.call(arguments)); },
    arrayRemove: function () { return new Sentinel('arrayRemove', [].slice.call(arguments)); },
    delete: function () { return new Sentinel('delete'); },
  };
  var DELETE = {};

  // ── 儲存（記憶體＋sessionStorage）───────────────────────────
  function enc(v) { return JSON.stringify(v, function (k, x) { return this[k] instanceof Timestamp ? { __iso_ts: this[k].toMillis() } : x; }); }
  function dec(s) { return JSON.parse(s, function (k, x) { return x && typeof x === 'object' && typeof x.__iso_ts === 'number' ? Timestamp.fromMillis(x.__iso_ts) : x; }); }
  function load(key, dflt) { try { var s = ss && ss.getItem(PFX + key); return s ? dec(s) : dflt; } catch (e) { return dflt; } }
  function save(key, v) { try { if (ss) ss.setItem(PFX + key, enc(v)); } catch (e) { /* 存不進 sessionStorage 也沒關係，記憶體還在 */ } }

  var store = load('store', {});            // { 'users/uid/chapters/NUM9': {...} }
  var writeLog = load('writeLog', []);
  var eventLog = load('eventLog', []);
  var seq = writeLog.length + eventLog.length;
  function persist() { save('store', store); save('writeLog', writeLog); save('eventLog', eventLog); }

  function clone(v) { return v == null ? v : dec(enc(v)); }
  function isPlain(v) { return v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Timestamp) && !(v instanceof Sentinel) && !(v instanceof Date); }
  function deepEq(a, b) { return enc(a) === enc(b); }

  // 型別摘要：只記欄位結構與型別，不記值（默想正文等文字不會進記錄器）
  function summarize(v) {
    if (v === null) return 'null';
    if (v instanceof Timestamp || v instanceof Date) return 'timestamp';
    if (v instanceof Sentinel) return 'FieldValue.' + v.kind;
    if (Array.isArray(v)) return 'array';
    if (typeof v === 'object') { var o = {}; Object.keys(v).sort().forEach(function (k) { o[k] = summarize(v[k]); }); return o; }
    return typeof v;
  }
  // 路徑形狀：把自動 id、「毫秒-亂碼」事件 id 換成 {id}，方便兩份紀錄逐筆比對
  var autoIds = load('autoIds', {});
  function shape(path) {
    return path.split('/').map(function (seg, i) {
      return i % 2 === 1 && (autoIds[seg] || /^\d{13}-[a-z0-9]{1,6}$/.test(seg) || /^iso-fake-/.test(seg)) ? '{id}' : seg;
    }).join('/');
  }

  function resolve(v, old) {
    if (v instanceof Sentinel) {
      switch (v.kind) {
        case 'serverTimestamp': return Timestamp.now();
        case 'increment': return (typeof old === 'number' ? old : 0) + v.arg;
        case 'arrayUnion': var a = Array.isArray(old) ? old.slice() : []; v.arg.forEach(function (x) { if (!a.some(function (y) { return deepEq(x, y); })) a.push(clone(x)); }); return a;
        case 'arrayRemove': return (Array.isArray(old) ? old : []).filter(function (y) { return !v.arg.some(function (x) { return deepEq(x, y); }); });
        case 'delete': return DELETE;
      }
    }
    if (v instanceof Date) return Timestamp.fromDate(v);
    if (v instanceof Timestamp) return new Timestamp(v.seconds, v.nanoseconds);
    if (Array.isArray(v)) return v.map(function (x) { return resolve(x); });
    if (isPlain(v)) { var o = {}; Object.keys(v).forEach(function (k) { var r = resolve(v[k], isPlain(old) ? old[k] : undefined); if (r !== DELETE) o[k] = r; }); return o; }
    return v;
  }
  // 和真的 Firebase 一樣：任何一層有 undefined 就整筆拒絕（同步丟錯）。以前這裡默默改成 null，
  // 早期訪客存不上雲端那種錯（2026-12-23 修）在隔離預覽就測不出來。
  function noUndefined(v, at) {
    if (v === undefined) { var e = new Error('Unsupported field value: undefined (found in field ' + at + ')'); e.code = 'invalid-argument'; throw e; }
    if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) noUndefined(v[i], at + '[' + i + ']'); }   // 用索引走，空洞陣列也擋得到
    else if (v instanceof Sentinel && /^array/.test(v.kind)) noUndefined(v.arg, at);
    else if (isPlain(v)) Object.keys(v).forEach(function (k) { noUndefined(v[k], at ? at + '.' + k : k); });
    return v;
  }
  function mergeInto(target, data) {
    Object.keys(data).forEach(function (k) {
      var v = data[k];
      if (isPlain(v) && Object.keys(v).length && isPlain(target[k])) mergeInto(target[k], v);   // 空物件＝整個蓋掉，同真的 Firebase
      else { var r = resolve(v, target[k]); if (r === DELETE) delete target[k]; else target[k] = r; }
    });
    return target;
  }
  function setPath(target, dotted, v) {
    var keys = dotted.split('.'), o = target;
    for (var i = 0; i < keys.length - 1; i++) { if (!isPlain(o[keys[i]])) o[keys[i]] = {}; o = o[keys[i]]; }
    var last = keys[keys.length - 1], r = resolve(v, o[last]);
    if (r === DELETE) delete o[last]; else o[last] = r;
  }

  function log(op, path, data, merge) {
    var e = { seq: ++seq, op: op, path: path, shape: shape(path), merge: !!merge };
    if (data !== undefined) e.data = summarize(data);
    writeLog.push(e);
  }
  // 真正套用一筆寫入（set／update／delete）；回傳 null 或錯誤
  function apply(w) {
    var cur = store[w.path];
    if (w.kind === 'set') store[w.path] = w.merge ? mergeInto(cur ? clone(cur) : {}, w.data) : resolve(w.data);
    else if (w.kind === 'update') {
      if (!cur) { var err = new Error('No document to update: ' + w.path); err.code = 'not-found'; return err; }
      var next = clone(cur);
      Object.keys(w.data).forEach(function (k) { setPath(next, k, w.data[k]); });
      store[w.path] = next;
    } else if (w.kind === 'delete') delete store[w.path];
    log(w.prefix + w.kind, w.path, w.data, w.merge);
    notify();
    return null;
  }
  function commit(list) {
    for (var i = 0; i < list.length; i++) { var e = apply(list[i]); if (e) { persist(); return Promise.reject(e); } }
    persist();
    return Promise.resolve();
  }

  // ── 快照 ───────────────────────────────────────────────
  function getField(data, f) { return String(f).split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, data); }
  function DocSnap(ref) {
    var d = store[ref.path];
    this.ref = ref; this.id = ref.id; this.exists = !!d;
    this._d = d ? clone(d) : undefined;
  }
  DocSnap.prototype.data = function () { return this._d === undefined ? undefined : clone(this._d); };
  DocSnap.prototype.get = function (f) { return clone(getField(this._d, f)); };
  function QuerySnap(docs) { this.docs = docs; this.size = docs.length; this.empty = !docs.length; }
  QuerySnap.prototype.forEach = function (cb, thisArg) { this.docs.forEach(cb, thisArg); };

  var listeners = [];
  function notify() { listeners.forEach(function (l) { try { l(); } catch (e) { console.warn('[iso] onSnapshot listener error', e); } }); }
  function watch(fire) {
    var l = function () { fire(); };
    listeners.push(l);
    setTimeout(fire, 0);
    return function () { listeners = listeners.filter(function (x) { return x !== l; }); };
  }

  // ── 參照 ───────────────────────────────────────────────
  function newId() {
    var c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', s = '';
    var r = new Uint8Array(20); crypto.getRandomValues(r);
    for (var i = 0; i < 20; i++) s += c[r[i] % c.length];
    autoIds[s] = 1; save('autoIds', autoIds);
    return s;
  }
  function DocRef(path) { this.path = path; this.id = path.split('/').pop(); }
  Object.defineProperty(DocRef.prototype, 'parent', { get: function () { return new Query(this.path.split('/').slice(0, -1).join('/')); } });
  DocRef.prototype.collection = function (name) { return new Query(this.path + '/' + name); };
  DocRef.prototype.set = function (data, opt) { noUndefined(data, ''); return commit([{ kind: 'set', path: this.path, data: data, merge: !!(opt && opt.merge), prefix: '' }]); };
  DocRef.prototype.update = function (data) { noUndefined(data, ''); return commit([{ kind: 'update', path: this.path, data: data, prefix: '' }]); };
  DocRef.prototype.delete = function () { return commit([{ kind: 'delete', path: this.path, prefix: '' }]); };
  DocRef.prototype.get = function () { return Promise.resolve(new DocSnap(this)); };
  DocRef.prototype.onSnapshot = function (next) { var self = this; return watch(function () { next(new DocSnap(self)); }); };
  DocRef.prototype.isEqual = function (o) { return o instanceof DocRef && o.path === this.path; };

  function cmp(a, b) {
    if (a instanceof Timestamp) a = a.toMillis();
    if (b instanceof Timestamp) b = b.toMillis();
    return a < b ? -1 : a > b ? 1 : 0;
  }
  var OPS = {
    '==': function (a, b) { return deepEq(a, b); }, '!=': function (a, b) { return a !== undefined && !deepEq(a, b); },
    '<': function (a, b) { return a !== undefined && cmp(a, b) < 0; }, '<=': function (a, b) { return a !== undefined && cmp(a, b) <= 0; },
    '>': function (a, b) { return a !== undefined && cmp(a, b) > 0; }, '>=': function (a, b) { return a !== undefined && cmp(a, b) >= 0; },
    'in': function (a, b) { return b.some(function (x) { return deepEq(a, x); }); },
    'array-contains': function (a, b) { return Array.isArray(a) && a.some(function (x) { return deepEq(x, b); }); },
  };
  function Query(path, q) { this.path = path; this.id = path.split('/').pop(); this._q = q || { where: [], order: [], limit: null }; }
  function withQ(self, patch) { var q = self._q; return new Query(self.path, { where: q.where.concat(patch.where || []), order: q.order.concat(patch.order || []), limit: patch.limit != null ? patch.limit : q.limit }); }
  Query.prototype.doc = function (id) { return new DocRef(this.path + '/' + (id == null ? newId() : id)); };
  Query.prototype.add = function (data) { noUndefined(data, ''); var ref = this.doc(); return commit([{ kind: 'set', path: ref.path, data: data, merge: false, prefix: 'add:' }]).then(function () { return ref; }); };
  Query.prototype.where = function (f, op, v) { if (!OPS[op]) throw new Error('[iso] 不支援的查詢運算子 ' + op); return withQ(this, { where: [[f, op, v]] }); };
  Query.prototype.orderBy = function (f, dir) { return withQ(this, { order: [[f, dir === 'desc' ? -1 : 1]] }); };
  Query.prototype.limit = function (n) { return withQ(this, { limit: n }); };
  Query.prototype._run = function () {
    var self = this, q = this._q, depth = this.path.split('/').length + 1;
    var paths = Object.keys(store).filter(function (p) { return p.indexOf(self.path + '/') === 0 && p.split('/').length === depth; });
    var rows = paths.map(function (p) { return { p: p, d: store[p] }; }).filter(function (r) {
      return q.where.every(function (w) { return OPS[w[1]](getField(r.d, w[0]), w[2]); }) &&
        q.order.every(function (o) { return getField(r.d, o[0]) !== undefined; });   // Firestore：排序欄位不存在的文件不回傳
    });
    rows.sort(function (a, b) {
      for (var i = 0; i < q.order.length; i++) { var c = cmp(getField(a.d, q.order[i][0]), getField(b.d, q.order[i][0])) * q.order[i][1]; if (c) return c; }
      return a.p < b.p ? -1 : 1;
    });
    if (q.limit != null) rows = rows.slice(0, q.limit);
    return new QuerySnap(rows.map(function (r) { return new DocSnap(new DocRef(r.p)); }));
  };
  Query.prototype.get = function () { return Promise.resolve(this._run()); };
  Query.prototype.onSnapshot = function (next) { var self = this; return watch(function () { next(self._run()); }); };

  function queue(prefix) {
    var ops = [];
    return {
      ops: ops,
      set: function (ref, data, opt) { noUndefined(data, ''); ops.push({ kind: 'set', path: ref.path, data: data, merge: !!(opt && opt.merge), prefix: prefix }); return this; },
      update: function (ref, data) { noUndefined(data, ''); ops.push({ kind: 'update', path: ref.path, data: data, prefix: prefix }); return this; },
      delete: function (ref) { ops.push({ kind: 'delete', path: ref.path, prefix: prefix }); return this; },
    };
  }
  var db = {
    collection: function (p) { return new Query(p); },
    doc: function (p) { return new DocRef(p); },
    batch: function () { var b = queue('batch:'); b.commit = function () { return commit(b.ops); }; return b; },
    runTransaction: function (fn) {
      var t = queue('tx:');
      t.get = function (ref) { return Promise.resolve(new DocSnap(ref)); };
      return Promise.resolve().then(function () { return fn(t); }).then(function (r) { return commit(t.ops).then(function () { return r; }); });
    },
    enablePersistence: function () { return Promise.resolve(); },
    settings: function () {},
  };

  // ── 登入 ───────────────────────────────────────────────
  var authListeners = [];
  var user = null;
  var testAuth = null;   // 只有 test 產物會被下面 ISO-TEST-ONLY 區塊填入；public 產物整段刪除＝永遠不能登入
  function setUser(u) {
    user = u;
    authListeners.forEach(function (cb) { setTimeout(function () { cb(u); }, 0); });   // 每次變動各通知一次（帶當下的值）
  }
  function noLogin() {
    if (typeof window.showToast === 'function') window.showToast('預覽版不能登入');
    return new Promise(function () {});   // 永遠不結束：不觸發正式程式的「登入失敗」提示
  }
  // ISO-TEST-ONLY START
  testAuth = (function () {
    function makeUser(id) {
      var u = {
        uid: 'iso-fake-' + id, displayName: '測試帳號' + id.toUpperCase(), email: 'fake-' + id + '@iso.invalid', photoURL: null,
        isAnonymous: false, emailVerified: true,
        providerData: [{ providerId: 'google.com', uid: 'fake-' + id, displayName: '測試帳號' + id.toUpperCase(), email: 'fake-' + id + '@iso.invalid', photoURL: null }],
        updateProfile: function (p) { if (p) { if ('displayName' in p) u.displayName = p.displayName; if ('photoURL' in p) u.photoURL = p.photoURL; } save('user', u.uid.slice(9)); return Promise.resolve(); },
        getIdToken: function () { return Promise.resolve('iso-fake-token'); },
      };
      return u;
    }
    var param = null;
    try { param = new URLSearchParams(location.search).get('fakeuser'); } catch (e) {}
    var id = param && /^[a-z0-9]{1,12}$/i.test(param) ? param.toLowerCase() : load('user', null);
    return {
      initial: id ? makeUser(id) : null,
      signIn: function () { var u = makeUser(param && /^[a-z0-9]{1,12}$/i.test(param) ? param.toLowerCase() : 'a'); save('user', u.uid.slice(9)); setUser(u); return Promise.resolve({ user: u }); },
      signOut: function () { save('user', null); setUser(null); return Promise.resolve(); },
    };
  })();
  // ISO-TEST-ONLY END
  if (testAuth && testAuth.initial) user = testAuth.initial;

  var auth = {
    get currentUser() { return user; },
    onAuthStateChanged: function (cb) {
      authListeners.push(cb);
      setTimeout(function () { cb(user); }, 0);
      return function () { authListeners = authListeners.filter(function (x) { return x !== cb; }); };
    },
    signInWithPopup: function () { return testAuth ? testAuth.signIn() : noLogin(); },
    signInWithRedirect: function () { return testAuth ? testAuth.signIn() : noLogin(); },
    signInWithCustomToken: function () { return Promise.reject(new Error('預覽版不能登入')); },
    signOut: function () { return testAuth ? testAuth.signOut() : (setUser(null), Promise.resolve()); },
    setPersistence: function () { return Promise.resolve(); },
  };
  function GoogleAuthProvider() {}
  GoogleAuthProvider.prototype.addScope = function () { return this; };
  GoogleAuthProvider.prototype.setCustomParameters = function () { return this; };

  var firestoreFn = function () { return db; };
  firestoreFn.FieldValue = FieldValue;
  firestoreFn.Timestamp = Timestamp;
  var authFn = function () { return auth; };
  authFn.GoogleAuthProvider = GoogleAuthProvider;
  authFn.Auth = { Persistence: { LOCAL: 'local', SESSION: 'session', NONE: 'none' } };

  window.firebase = {
    apps: [],
    initializeApp: function () { var app = { name: '[DEFAULT]', options: {} }; this.apps.push(app); return app; },
    firestore: firestoreFn,
    auth: authFn,
  };

  // ── 事件記錄與匯出 ──────────────────────────────────────
  window.__writeLog = writeLog;
  window.__eventLog = eventLog;
  window.__isoTrack = function (name, params) {
    eventLog.push({ seq: ++seq, name: String(name), params: params ? clone(params) : {} });
    persist();
  };
  (window.__isoEarly || []).forEach(function (a) { window.__isoTrack(a[0], a[1]); });
  window.__isoEarly = null;
  function keys(s) { try { var k = []; for (var i = 0; i < s.length; i++) k.push(s.key(i)); return k.sort(); } catch (e) { return []; } }
  window.__exportLogs = function () {
    return JSON.stringify({
      mode: MODE, uid: user ? user.uid : null, writeLog: writeLog, eventLog: eventLog,
      localStorageKeys: keys(window.localStorage), sessionStorageKeys: keys(ss),
      store: JSON.parse(enc(store)),
    }, null, 2);
  };
  window.__isoReset = function () {
    keys(ss).forEach(function (k) { if (k.indexOf(PFX) === 0) ss.removeItem(k); });   // 只清 iso: 前綴
    store = {}; writeLog.length = 0; eventLog.length = 0; seq = 0;
  };
  window.__isoMode = MODE;
})();
