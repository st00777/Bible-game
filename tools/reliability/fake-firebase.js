// 隔離測試用：假的 Firebase。不連任何 Google 服務，資料只存在這台裝置瀏覽器的 localStorage（__fakedb）。
// 給「可靠性修復 R1–R4」驗證用，不是正式程式。
//   ?device=A  → 這個頁面模擬「裝置 A」：遊戲的 localStorage 加前綴分開存，但假雲端共用（同網址的多個 iframe＝多台裝置）
//   模式：ok（正常）、offline（寫入排隊、讀取失敗、重新整理就消失＝模擬沒開離線持久化的 SDK）、fail（雲端拒絕寫入，讀取正常）
//   手機真的開飛航模式時會自動切成 offline，網路回來自動切回 ok。
(function () {
  const realLS = window.localStorage;
  const params = new URLSearchParams(location.search);
  const device = params.get('device');

  // ── 裝置分身：遊戲看到的 localStorage 加前綴 ──
  let LS = realLS;
  let phoneFull = false;   // true＝這個頁面的手機儲存一律寫不進（比真的空間滿更嚴）
  if (device) {
    const pre = `dev:${device}:`;
    const keys = () => { const out = []; for (let i = 0; i < realLS.length; i++) { const k = realLS.key(i); if (k.startsWith(pre)) out.push(k.slice(pre.length)); } return out; };
    LS = {
      getItem: k => realLS.getItem(pre + k),
      setItem: (k, v) => { if (phoneFull && !k.startsWith('__')) throw Object.assign(new Error('QuotaExceededError (fake)'), { name: 'QuotaExceededError' }); realLS.setItem(pre + k, String(v)); },
      removeItem: k => realLS.removeItem(pre + k),
      key: i => keys()[i] ?? null,
      get length() { return keys().length; },
      clear: () => keys().forEach(k => realLS.removeItem(pre + k)),
    };
    Object.defineProperty(window, 'localStorage', { value: LS, configurable: true });
    // 同一台「裝置」的其他分頁改了資料 → 轉成去掉前綴的 storage 事件給遊戲
    window.addEventListener('storage', e => {
      if (e.storageArea !== realLS || !e.key || !e.key.startsWith(pre)) return;
      window.dispatchEvent(new StorageEvent('storage', { key: e.key.slice(pre.length), oldValue: e.oldValue, newValue: e.newValue, url: e.url }));
    });
  }

  // ── 假雲端（共用 realLS）──
  const DB = '__fakedb', VER = '__fakever';
  const readDB = () => { try { return JSON.parse(realLS.getItem(DB) || '{}'); } catch (e) { return {}; } };
  const readVer = () => { try { return JSON.parse(realLS.getItem(VER) || '{}'); } catch (e) { return {}; } };
  const INC = '__inc', TS = '__ts';
  const isSentinel = v => v && typeof v === 'object' && (INC in v || TS in v || '__tsval' in v);
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v) && !isSentinel(v);
  function resolveVal(oldV, v) {
    if (v && typeof v === 'object' && INC in v) return (typeof oldV === 'number' ? oldV : 0) + v[INC];
    if (v && typeof v === 'object' && TS in v) return { __tsval: Date.now() };
    return v;
  }
  function deepMerge(oldO, newO) {
    const out = Object.assign({}, oldO || {});
    for (const k of Object.keys(newO)) {
      const v = newO[k];
      if (isObj(v) && !Object.keys(v).length) out[k] = {};   // 空物件會整個蓋掉舊值，同真的 merge:true（2026-12-22 用模擬器確認）
      else if (isObj(v) && isObj(out[k])) out[k] = deepMerge(out[k], v);
      else if (isObj(v)) out[k] = deepMerge({}, v);
      else out[k] = resolveVal(out[k], v);
    }
    return out;
  }
  function toRead(v) {
    if (v && typeof v === 'object' && '__tsval' in v) { const ms = v.__tsval; return { toDate: () => new Date(ms), toMillis: () => ms, seconds: Math.floor(ms / 1000) }; }
    if (Array.isArray(v)) return v.map(toRead);
    if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = toRead(v[k]); return o; }
    return v;
  }
  // 原子套用：讀最新 → 檢查交易讀到的版本 → 套用 → 寫回（同一個事件迴圈內完成）
  function applyOps(ops, readVersions) {
    const store = readDB(), ver = readVer();
    if (readVersions) for (const p in readVersions) if ((ver[p] || 0) !== readVersions[p]) return false;
    for (const op of ops) {
      const cur = store[op.path];
      if (op.type === 'set') store[op.path] = op.merge ? deepMerge(cur, op.data) : deepMerge({}, op.data);
      else if (op.type === 'update') {
        if (!cur) throw Object.assign(new Error('not-found: ' + op.path), { code: 'not-found' });
        const o = JSON.parse(JSON.stringify(cur));
        for (const k of Object.keys(op.data)) {
          const parts = k.split('.'); let t = o;
          for (let i = 0; i < parts.length - 1; i++) { t[parts[i]] = t[parts[i]] || {}; t = t[parts[i]]; }
          const last = parts[parts.length - 1]; t[last] = resolveVal(t[last], op.data[k]);
        }
        store[op.path] = o;
      } else if (op.type === 'delete') delete store[op.path];
      ver[op.path] = (ver[op.path] || 0) + 1;
    }
    realLS.setItem(DB, JSON.stringify(store));
    realLS.setItem(VER, JSON.stringify(ver));
    return true;
  }

  const log = [];
  let mode = LS.getItem('__fakemode') || 'ok';
  let latency = 30;
  let queue = [];
  let failPath = null;     // 只拒絕路徑符合的寫入（模式維持 ok，不會觸發「恢復連線」事件）
  const rejectsPath = ops => failPath && ops.some(o => failPath.test(o.path));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const unavailable = msg => Object.assign(new Error(msg || 'Failed to get document because the client is offline.'), { code: 'unavailable' });
  const denied = () => Object.assign(new Error('Missing or insufficient permissions. (fake fail)'), { code: 'permission-denied' });
  // 真的 SDK 遇到 undefined 會當場丟錯、整筆不送（2026-12-22 補上；之前假資料庫默默吞掉，才沒測出早期訪客存不上雲端）
  function rejectUndefined(v, at) {
    if (v === undefined) throw Object.assign(new Error('Unsupported field value: undefined (found in field ' + at + ')'), { code: 'invalid-argument' });
    if (Array.isArray(v)) v.forEach((x, i) => rejectUndefined(x, at + '[' + i + ']'));
    else if (v && typeof v === 'object') Object.keys(v).forEach(k => rejectUndefined(v[k], at ? at + '.' + k : k));
  }
  // 讀雲端要多久（模擬慢網路）；sessionStorage 的 __slowread 讓「重開後第一次讀」就慢，用一次就清掉
  let readLatency = +(window.sessionStorage.getItem('__slowread') || 15); window.sessionStorage.removeItem('__slowread');
  if (readLatency > 15) setTimeout(() => { readLatency = 15; }, readLatency);
  function write(ops, label) {
    ops.forEach(o => { if (o.data) rejectUndefined(o.data, ''); });
    log.push({ t: Date.now(), mode, label, paths: ops.map(o => o.type + ' ' + o.path) });
    if (mode === 'fail' || rejectsPath(ops)) return Promise.reject(denied());
    if (mode === 'offline') return new Promise((res, rej) => queue.push({ ops, res, rej }));
    return sleep(latency).then(() => { applyOps(ops); });
  }
  async function readGate() {
    if (mode === 'offline') { await sleep(20); throw unavailable(); }
    await sleep(readLatency);
  }

  let autoId = 0;
  function DocRef(path) { this.path = path; this.id = path.split('/').pop(); }
  DocRef.prototype.collection = function (n) { return new ColRef(this.path + '/' + n); };
  DocRef.prototype.set = function (d, o) { return write([{ type: 'set', path: this.path, data: d, merge: !!(o && o.merge) }], 'set'); };
  DocRef.prototype.update = function (d) { return write([{ type: 'update', path: this.path, data: d }], 'update'); };
  DocRef.prototype.delete = function () { return write([{ type: 'delete', path: this.path }], 'delete'); };
  const snapOf = (ref, d) => ({ id: ref.id, ref, exists: !!d, data: () => d ? toRead(d) : undefined });
  DocRef.prototype.get = function () { return readGate().then(() => snapOf(this, readDB()[this.path])); };
  DocRef.prototype.onSnapshot = function (cb) { this.get().then(cb).catch(() => {}); return () => {}; };
  function ColRef(path, q) { this.path = path; this.q = q || { where: [], order: [], limit: 0 }; this.id = path.split('/').pop(); }
  ColRef.prototype.doc = function (id) { return new DocRef(this.path + '/' + (id || ('auto' + Date.now() + '_' + (autoId++)))); };
  ColRef.prototype.add = function (d) { const r = this.doc(); return r.set(d).then(() => r); };
  ColRef.prototype.where = function (f, op, v) { return new ColRef(this.path, Object.assign({}, this.q, { where: this.q.where.concat([[f, op, v]]) })); };
  ColRef.prototype.orderBy = function (f, dir) { return new ColRef(this.path, Object.assign({}, this.q, { order: this.q.order.concat([[f, dir || 'asc']]) })); };
  ColRef.prototype.limit = function (n) { return new ColRef(this.path, Object.assign({}, this.q, { limit: n })); };
  ColRef.prototype.get = function () {
    const base = this.path + '/', q = this.q;
    return readGate().then(() => {
      const store = readDB();
      const val = v => (v && v.__tsval) ? v.__tsval : v;
      let docs = Object.keys(store).filter(k => k.startsWith(base) && !k.slice(base.length).includes('/')).map(k => ({ k, d: store[k] }));
      docs = docs.filter(({ d }) => q.where.every(([f, op, v]) => {
        const x = val(d[f]);
        switch (op) { case '==': return x === v; case '!=': return x !== v; case '>': return x > v; case '>=': return x >= v; case '<': return x < v; case '<=': return x <= v;
          case 'in': return v.includes(x); case 'array-contains': return Array.isArray(x) && x.includes(v); default: return true; }
      }));
      q.order.forEach(([f, dir]) => docs.sort((a, b) => { const A = val(a.d[f]), B = val(b.d[f]); return (A > B ? 1 : A < B ? -1 : 0) * (dir === 'desc' ? -1 : 1); }));
      if (q.limit) docs = docs.slice(0, q.limit);
      const out = docs.map(({ k, d }) => snapOf(new DocRef(k), d));
      return { docs: out, empty: !out.length, size: out.length, forEach: f => out.forEach(f) };
    });
  };
  const db = {
    collection: n => new ColRef(n),
    batch() { const ops = []; return {
      set(r, d, o) { ops.push({ type: 'set', path: r.path, data: d, merge: !!(o && o.merge) }); return this; },
      update(r, d) { ops.push({ type: 'update', path: r.path, data: d }); return this; },
      delete(r) { ops.push({ type: 'delete', path: r.path }); return this; },
      commit() { return write(ops.slice(), 'batch'); } }; },
    // 交易：樂觀並行控制（讀到的版本在提交時若被別人改過 → 重跑，最多 5 次），同真的 Firestore
    async runTransaction(fn) {
      for (let attempt = 0; attempt < 5; attempt++) {
        if (mode === 'offline') { await sleep(50); throw unavailable('Transaction failed: client is offline.'); }
        const reads = {}, ops = [];
        const tx = {
          async get(ref) { await readGate(); const ver = readVer(); reads[ref.path] = ver[ref.path] || 0; return snapOf(ref, readDB()[ref.path]); },
          set(ref, d, o) { rejectUndefined(d, ''); ops.push({ type: 'set', path: ref.path, data: d, merge: !!(o && o.merge) }); return tx; },
          update(ref, d) { ops.push({ type: 'update', path: ref.path, data: d }); return tx; },
          delete(ref) { ops.push({ type: 'delete', path: ref.path }); return tx; },
        };
        const result = await fn(tx);
        await sleep(latency);
        log.push({ t: Date.now(), mode, label: 'txn#' + attempt, paths: ops.map(o => o.type + ' ' + o.path) });
        if (mode === 'fail' || rejectsPath(ops)) throw denied();
        if (mode === 'offline') throw unavailable('Transaction failed: client is offline.');
        if (!ops.length) return result;
        if (applyOps(ops, reads)) return result;
        log.push({ t: Date.now(), label: 'txn-conflict-retry' });
      }
      throw Object.assign(new Error('Transaction failed after retries'), { code: 'aborted' });
    },
  };

  // ── 假登入（每台裝置各自）──
  const USERS = { A: { uid: 'test-A', displayName: '測試甲' }, B: { uid: 'test-B', displayName: '測試乙' }, C: { uid: 'test-C', displayName: '測試丙' } };
  let user = JSON.parse(LS.getItem('__fakeuser') || 'null');
  let nextUser = USERS.A;
  const listeners = [];
  const mkUser = u => u && Object.assign({ email: u.uid + '@test.invalid', photoURL: '' }, u, { updateProfile: () => Promise.resolve(), getIdToken: () => Promise.resolve('fake') });
  const notify = () => listeners.forEach(cb => setTimeout(() => cb(mkUser(user)), 0));
  const auth = {
    get currentUser() { return mkUser(user); },
    onAuthStateChanged(cb) { listeners.push(cb); setTimeout(() => cb(mkUser(user)), 50); return () => {}; },
    signInWithPopup() { user = Object.assign({}, nextUser); LS.setItem('__fakeuser', JSON.stringify(user)); notify(); return Promise.resolve({ user: mkUser(user) }); },
    signInWithCustomToken() { return Promise.reject(new Error('LINE 登入在測試環境停用')); },
    signOut() { user = null; LS.removeItem('__fakeuser'); notify(); return Promise.resolve(); },
  };
  window.firebase = {
    initializeApp: () => ({}),
    firestore: Object.assign(() => db, { FieldValue: { increment: n => ({ [INC]: n }), serverTimestamp: () => ({ [TS]: true }) } }),
    auth: Object.assign(() => auth, { GoogleAuthProvider: function () {} }),
  };

  // 擋住對外函式呼叫（AI、LINE）
  const realFetch = window.fetch.bind(window);
  window.fetch = (url, opts) => {
    const u = String(url);
    if (u.includes('run.app') || u.includes('cloudfunctions')) {
      log.push({ t: Date.now(), label: 'fetch-blocked', url: u.slice(0, 40) });
      if (u.includes('aireflection')) {
        if (mode === 'offline') return Promise.reject(new TypeError('Failed to fetch'));
        return sleep(200).then(() => new Response(JSON.stringify({ aiResponse: '（測試環境的假 AI 回應）', isFallback: false }), { headers: { 'Content-Type': 'application/json' } }));
      }
      return Promise.reject(new Error('blocked in test env'));
    }
    return realFetch(url, opts);
  };

  function setMode(m) {
    mode = m; LS.setItem('__fakemode', m);
    if (m === 'ok') {
      const q = queue; queue = [];
      q.forEach(({ ops, res, rej }) => { try { applyOps(ops); res(); } catch (e) { rej(e); } });
      window.dispatchEvent(new Event('online'));
    }
    renderPanel();
    return m;
  }
  // 手機真的斷網／恢復 → 自動切換
  window.addEventListener('offline', () => { if (mode === 'ok') setMode('offline'); });
  window.addEventListener('online', () => { if (mode === 'offline' && navigator.onLine) setMode('ok'); });
  if (!navigator.onLine && mode === 'ok') mode = 'offline';

  function summary(uid) {
    const st = readDB();
    const u = uid || (user && user.uid);
    if (!u) return { uid: null };
    const p = `users/${u}`;
    const chapters = Object.keys(st).filter(k => k.startsWith(p + '/chapters/') && k.split('/').length === 4);
    const refl = Object.keys(st).filter(k => k.startsWith(p + '/chapters/') && k.includes('/reflections/'));
    const main = st[p] || {};
    const stats = st[p + '/stats/data'] || {};
    const prof = st[p + '/profile/data'] || {};
    const pend = k => { try { return JSON.parse(LS.getItem(k) || '[]').length; } catch (e) { return '?'; } };
    return {
      uid: u, mode,
      mainCompleted: Object.keys(main.completed || {}).length, mainItems: (main.items || []).length, mainName: main.name,
      chapterDocs: chapters.length, statsTotalDays: stats.totalDays || 0, statsReflection: stats.reflectionCount || 0,
      profileTotalDays: prof.totalDays || 0, reflectionDocs: refl.length,
      pendingChapters: pend('chapter_pending_v1:' + u), pendingReflections: pend('refl_pending_v1:' + u),
      localOwner: LS.getItem('bible_state_owner'),
      localCompleted: (() => { try { return Object.keys(JSON.parse(LS.getItem('bible_state') || '{}').completed || {}).length; } catch (e) { return '?'; } })(),
      queuedWrites: queue.length,
    };
  }

  window.__fake = {
    get mode() { return mode; }, setMode,
    set readLatency(v) { readLatency = v; },
    set latency(v) { latency = v; }, get latency() { return latency; },
    queued: () => queue.length,
    set failPath(r) { failPath = r; }, get failPath() { return failPath; },
    set phoneFull(v) { phoneFull = !!v; }, get phoneFull() { return phoneFull; },
    aiCalls: () => log.filter(l => l.label === 'fetch-blocked' && String(l.url).includes('aireflection')).length,
    setNextUser(k) { nextUser = USERS[k] || { uid: k, displayName: k }; return nextUser; },
    login(k) { this.setNextUser(k); return auth.signInWithPopup(); },
    logout() { return auth.signOut(); },
    dump(prefix) { const st = readDB(); const o = {}; Object.keys(st).sort().forEach(k => { if (!prefix || k.startsWith(prefix)) o[k] = st[k]; }); return o; },
    summary, log, device, realLS,
    // 清空本網域所有測試資料（不在正式網域使用；保留羊圈守夜存檔 key 以防萬一）
    resetAll() { const ks = []; for (let i = 0; i < realLS.length; i++) ks.push(realLS.key(i)); ks.forEach(k => { if (!['sheepfold-save', 'sheepfold-save-bak'].includes(k)) realLS.removeItem(k); }); },
  };

  // ── 手機用的測試面板（?panel=0 或 ?device= 時不顯示）──
  let panel = null;
  function renderPanel() {
    if (!panel) return;
    const s = summary();
    const btn = (label, act, on) => `<button data-act="${act}" style="margin:2px;padding:6px 8px;border-radius:8px;border:1px solid #888;background:${on ? '#2e7d32' : '#fff'};color:${on ? '#fff' : '#222'};font-size:13px">${label}</button>`;
    panel.querySelector('.body').innerHTML =
      `<div style="font-weight:700;margin-bottom:4px">雲端模式</div>` +
      btn('正常', 'mode:ok', mode === 'ok') + btn('斷網', 'mode:offline', mode === 'offline') + btn('雲端拒絕寫入', 'mode:fail', mode === 'fail') +
      `<div style="font-weight:700;margin:6px 0 4px">帳號（目前：${user ? user.displayName : '未登入'}）</div>` +
      btn('登入 測試甲', 'login:A') + btn('登入 測試乙', 'login:B') + btn('登出', 'logout') +
      `<div style="font-weight:700;margin:6px 0 4px">資料對帳</div>` +
      (s.uid ? `<table style="font-size:12px;border-collapse:collapse">
        <tr><td>主文件完成章數</td><td><b>${s.mainCompleted}</b></td></tr>
        <tr><td>章節紀錄筆數</td><td><b>${s.chapterDocs}</b></td></tr>
        <tr><td>統計天數</td><td><b>${s.statsTotalDays}</b></td></tr>
        <tr><td>profile 天數</td><td><b>${s.profileTotalDays}</b></td></tr>
        <tr><td>默想文件</td><td><b>${s.reflectionDocs}</b></td></tr>
        <tr><td>手機待補送：完成／默想</td><td><b>${s.pendingChapters}／${s.pendingReflections}</b></td></tr>
        <tr><td>本機完成章數（歸屬 ${s.localOwner || '-'}）</td><td><b>${s.localCompleted}</b></td></tr>
      </table>` : '<div style="font-size:12px">未登入</div>') +
      `<div style="margin-top:6px">` + btn('重新整理數字', 'refresh') + btn('清空全部測試資料', 'reset') + `</div>`;
  }
  function mountPanel() {
    if (params.get('panel') === '0' || device) return;
    const bar = document.createElement('div');
    bar.textContent = '🧪 測試環境・假資料庫・不連正式資料';
    bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99998;background:#ffeb3b;color:#333;font:12px sans-serif;text-align:center;padding:2px;pointer-events:none';
    document.body.appendChild(bar);
    const fab = document.createElement('button');
    fab.textContent = '🧪';
    fab.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;width:44px;height:44px;border-radius:22px;border:1px solid #888;background:#ffeb3b;font-size:20px';
    panel = document.createElement('div');
    panel.style.cssText = 'display:none;position:fixed;left:8px;right:8px;bottom:60px;z-index:99999;background:#fff;border:2px solid #333;border-radius:12px;padding:10px;font:14px sans-serif;max-height:70vh;overflow:auto;box-shadow:0 4px 16px rgba(0,0,0,.3)';
    panel.innerHTML = '<div class="body"></div>';
    fab.onclick = () => { panel.style.display = panel.style.display === 'none' ? 'block' : 'none'; renderPanel(); };
    panel.addEventListener('click', e => {
      const a = e.target.getAttribute && e.target.getAttribute('data-act'); if (!a) return;
      if (a.startsWith('mode:')) setMode(a.slice(5));
      else if (a.startsWith('login:')) window.__fake.login(a.slice(6)).then(() => setTimeout(renderPanel, 800));
      else if (a === 'logout') window.__fake.logout().then(() => setTimeout(renderPanel, 500));
      else if (a === 'refresh') renderPanel();
      else if (a === 'reset') { window.__fake.resetAll(); location.reload(); }
    });
    document.body.appendChild(fab); document.body.appendChild(panel);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountPanel); else mountPanel();

  // ── 測試環境專用：用區網網址（http://192.168.x.x）開時不是「安全連線」，瀏覽器不提供 crypto.randomUUID；
  //    正式站是 https，有這個函式。這裡只在測試副本補一個，避免 track() 出錯把畫面打斷。
  if (window.crypto && typeof window.crypto.randomUUID !== 'function') {
    window.crypto.randomUUID = function () {
      const b = new Uint8Array(16); window.crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
      const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
    };
  }

  // ── 測試環境專用：錯誤回報（Safari 等沒有開發者工具的裝置用）──
  // 錯誤訊息以網址帶回測試伺服器的記錄檔（/__err?...，伺服器回 404 但會記下），畫面左上也顯示紅字。只在測試副本裡有。
  function reportErr(kind, msg, where) {
    const text = `${kind}: ${msg} @ ${where || ''}`.slice(0, 600);
    try { new Image().src = '/__err?' + encodeURIComponent(text) + '&ua=' + encodeURIComponent(navigator.userAgent.slice(0, 120)) + '&t=' + Date.now(); } catch (e) {}
    try {
      let box = document.getElementById('__errbox');
      if (!box) { box = document.createElement('div'); box.id = '__errbox'; box.style.cssText = 'position:fixed;left:4px;right:4px;top:22px;z-index:99999;background:#c62828;color:#fff;font:11px monospace;padding:4px;max-height:30vh;overflow:auto;border-radius:6px'; (document.body || document.documentElement).appendChild(box); }
      box.textContent += text + '\n';
    } catch (e) {}
  }
  window.addEventListener('error', e => reportErr('error', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno + ':' + e.colno));
  window.addEventListener('unhandledrejection', e => reportErr('promise', (e.reason && (e.reason.stack || e.reason.message)) || String(e.reason), ''));
})();
