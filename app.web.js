// 自動產生，請改 app.js

globalThis.SPLIT_APP = true;
if (typeof CHAPTERS !== 'undefined' && typeof getChapterInfo !== 'function') {
  globalThis.getChapterInfo = getChapter;
  globalThis.allChapterInfo = () => CHAPTERS;
}




const firebaseConfig = {
  apiKey: "AIzaSyC2uJBxG8MvG1_zRF7_R35a1vMFgmnvonQ",
  authDomain: "bible-game-bcb84.firebaseapp.com",
  projectId: "bible-game-bcb84",
  storageBucket: "bible-game-bcb84.firebasestorage.app",
  messagingSenderId: "998309781226",
  appId: "1:998309781226:web:3393ab62963940ef720193"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();
let currentUser = null;


var _show = { night: false, calm: false, plain: false };
const _nightHour = () => { const h = new Date().getHours(); return h > 21 || h < 5; }, _isNight = () => _show.night || _nightHour();
const _sysCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function _showReset() { _show = { night: false, calm: false, plain: false }; document.body.classList.remove('home-calm'); }


var READER_CHAPTERS = ['NUM9', 'NUM20', 'NUM26'];
var _rdF = ['reader.css', 'cloud.css', 'reader.js', 'scenes.js', 'verses.js'], _rd = { t: 0, L: {} }, _rdE = i => document.getElementById(i), _rdJ = o => JSON.parse(JSON.stringify(o));
function _rdZ(o) { if (o && typeof o == 'object') Object.values(Object.freeze(o)).forEach(_rdZ); return o; }
const _rdLd = f => _rd.L[f] || (_rd.L[f] = new Promise((y, n) => {
  const c = f.endsWith('.css'), e = document.createElement(c ? 'link' : 'script');
  if (c) e.rel = 'stylesheet';
  e[c ? 'href' : 'src'] = 'ui/reader/' + f; e.onload = y;
  e.onerror = () => { e.remove(); delete _rd.L[f]; n(); }; document.head.append(e);
}));
const _rdH = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 4).map(x => (x + 256).toString(16).slice(1)).join('');
const _rdY = () => new Promise(r => setTimeout(r));
const _rdCalm = () => _show.calm || _sysCalm();
function _rdTo(i) {
  const e = _rdE(i);
  e.style.scrollMarginTop = _rdE('focus-bar').offsetHeight + 16 + 'px'; e.scrollIntoView({ block: 'start', behavior: _rdCalm() ? 'auto' : 'smooth' });
}
async function _rdCtx(ch) {
  const d = getChapter(ch), k = chapterKey(ch), b = bookOfChapter(ch), g = d.guide, sd = findScheduleDate(ch), day = sd ? getScheduleChapters(sd).map(chapterKey) : [], r = [], u = {};
  let sc = null;
  if (!_show.plain) try {
    const V = READER_VERSES, S = READER_SCENES[k], R = S.relation;
    JSON.stringify(READER_SCENES, (n, v) => (n == 'ref' && r.push(v), v));
    if (V.v === 1 && V.src == await _rdH(r.sort().join('')) && S.src == await _rdH([d.verse, d.verseRef, g.intro, g.focus, g.hard].join('\u0001'))) {
      for (const x of [...(R ? [R.lead, ...R.rules] : []), ...S.spots.flatMap(p => p.cite || [])]) { const n = x.ref.split(' ')[1], t = V.verses[k][n]; if (!t.trim()) throw 0; u[n] = t; }
      sc = _rdJ(S);
    }
  } catch (e) {}
  await _rdY();
  return _rdZ({ key: k, label: chapterLabel(ch), full: chapterFull(ch), bookKey: b.key, bookName: b.name, verse: d.verse, verseRef: d.verseRef, readTime: d.readTime,
    guide: _rdJ({ intro: g.intro, focus: g.focus, outline: g.outline, hard: g.hard }), bookIntro: BOOK_INTRO[b.key] ? {} : null,
    bibleLink: BIBLE_LINKS[ch], readDone: chapterReadDone, xpReady: readXpAvailable(ch), done: isChapterDone(ch), doneDate: state.completed[k] || null,
    merged: day.length > 1 ? { siblings: day.filter(c => c != k) } : null, scene: sc, verses: sc ? u : {},
    reducedMotion: _rdCalm(), isGuest: !currentUser, isNight: _isNight(), late: _nightHour() });
}
function _rdMount(c, H) {
  const go = i => { readerUnmount(); _rdTo(i); },
    W = { reader_spot: 'idx', reader_proceed: '', reader_close: 'dwellSec', reader_art_fail: 'reason' };
  try {
    const m = JourneyReader.mount(H ? H.host : _rdE('reader-host'), c, Object.freeze({
      markRead: s => (s == 'bible_com' || s == 'already') && markAsRead(s), proceed: () => go('scenario-lbl'), close: () => go('reader-entry'),
      openFeedback: () => openFeedback(), openBookIntro: () => openBookDetail(c.bookKey), openFontSize: () => openFontSizePicker(),
      track: (n, p) => {
        const f = W[n], v = (p || {})[f], o = { chapter: c.key };
        if (f == null) return;
        if (f == 'reason' ? v == 'load' || v == 'timeout' : Number.isFinite(v)) o[f] = v;
        track(n, o);
      }, ...H?.acts }));
    _rd.k = m.unmount; _rd.u = m.update;
  } catch (e) { readerUnmount(); H?.host.replaceChildren(); return H || _rdBtn(1); }
  if (H) return 1;
  _rdE('reader-entry').hidden = true;
  return document.body.classList.add('reader-open') || 1;
}
const _rdNo = () => _ownerDrifted() || _rdE('login-busy');
async function _rdOpen() {
  const w = _rd.t + 1;
  if (_rdNo()) return;
  readerUnmount();
  if (_rd.t != w || _rd.c === false || _rd.o) return;
  const t = w, ch = selectedChapter;
  let c;
  try { await Promise.all(_rdF.map(_rdLd)); await _rdY(); c = await _rdCtx(ch); } catch (e) { return t == _rd.t && _rdBtn(1); }
  if (t != _rd.t || _rdNo() || !_rdMount(c)) return;
  _rdBtn(0);
  track('reader_open', { chapter: c.key, mode: 'read', illustrated: !!c.scene });
  await _rdY(); t == _rd.t && _rdTo('reader-host');
}
function _rdBtn(x) {
  _rdE('reader-entry').innerHTML = '<button type="button" class="read-already-btn" onclick="_rdOpen()">' + (x ? '新閱讀頁暫時打不開，照原本方式讀（再試一次）' : '📖 用新閱讀頁讀（試用）<small>讀完會回到今日情境，其他都一樣</small>') + '</button>';
}

function readerUnmount() {
  const k = _rd.k, en = _rdE('reader-entry');
  _rd.t++; _rd.k = _rd.u = null;
  try { k && k(); } catch (e) {}
  _rdE('reader-host')?.replaceChildren();
  document.body.classList.remove('reader-open');
  if (en) en.hidden = !_rd.c || _rd.o;
}
function readerRefresh() {
  if (_rd.u && !_rdNo()) try {
    const d = state.completed[chapterKey(selectedChapter)];
    _rd.u({ xpReady: readXpAvailable(selectedChapter), done: !!d, doneDate: d });
  } catch (e) {}
}
const _rdOff = () => !!(_rd.c && _rd.d) && !getScheduleChapters(_rd.d).map(chapterKey).includes(chapterKey(selectedChapter));
function readerSync(ch) {
  _rd.c = _rdE('reader-entry') && _rdE('reader-host') && READER_CHAPTERS.includes(chapterKey(ch)); _rd.o = _rdOff();
  readerUnmount(); if (_rd.c) _rdBtn(0);
}
function readerDay(ds) {
  _rd.d = ds;
  if (_rdOff() != !!_rd.o) { _rd.o = !_rd.o; _rd.h || readerUnmount(); }
}




function chapterContent(ch) {
  const d = getChapter(ch);
  return d ? _rdZ(_rdJ(d)) : null;
}

function readerNextText() {
  const d = getChapter(selectedChapter);
  if (!d) return '';
  if (isChapterDone(selectedChapter)) return '往下：這一章的題目與默想 ↓';
  if (choiceConfirmed) return '往下：回到剛才那一題 ↓';
  if (interactKind(d) !== 'none') return '往下：經文互動 ↓';
  return chapterType(d) === 'review' ? '往下：本週回顧 ↓' : '往下：今日情境 ↓';
}




const RD_WAIT_MS = 10000;
async function _rdFiles() {
  let timer;
  const late = new Promise((_, no) => { timer = setTimeout(no, RD_WAIT_MS); });
  try { await Promise.race([Promise.all(_rdF.map(_rdLd)), late]); } finally { clearTimeout(timer); }
}
async function readerOpenIn(frame) {
  if (_rdNo()) return 'stale';
  if (!_rd.c) return 'text';
  const was = _rd.t;
  readerUnmount();
  if (_rd.t !== was + 1) return 'stale';
  const t = _rd.t, ch = selectedChapter, live = () => t === _rd.t && !_rdNo() && frame.host.isConnected;
  let c;
  try { await _rdFiles(); await _rdY(); c = await _rdCtx(ch); } catch (e) { return live() ? 'text' : 'stale'; }
  if (!live()) return 'stale';
  const acts = {
    markRead(source) {
      if (source !== 'bible_com' && source !== 'already') return;
      if (source === 'bible_com') try { frame.leave?.(); } catch (e) {}
      markAsRead(source);
    },
    proceed: () => frame.proceed(), close: () => frame.close(),
  };
  if (frame.openNotes) acts.openNotes = () => frame.openNotes();
  if (_rdMount(_rdZ({ ...c, shell: true, nextText: readerNextText() }), { host: frame.host, acts }) !== 1) return 'text';
  const drop = _rd.k, update = _rd.u;
  _rd.h = true;
  _rd.k = () => { _rd.h = false; try { drop(); } finally { frame.gone?.(); } };
  _rd.u = next => update({ ...next, nextText: readerNextText() });
  track('reader_open', { chapter: c.key, mode: 'read', illustrated: !!c.scene });
  return 'opened';
}






let _sessionId = null;
let _lastHiddenAt = null;
function _newSessionId() { return crypto.randomUUID(); }

let _chapterSelectAt = null;
function _elapsed(params) {
  if (_chapterSelectAt != null) params.elapsedSec = Math.round((Date.now() - _chapterSelectAt) / 1000);
  return params;
}
function writeEventToFirestore(name, params) {
  if (!currentUser) return;
  if (!_sessionId) _sessionId = _newSessionId();
  const p = params || {};
  const doc = {
    type: name,
    ts: firebase.firestore.FieldValue.serverTimestamp(),
    sessionId: _sessionId,
  };
  if (p.chapter != null) doc.chapter = String(p.chapter);

  const meta = {};
  for (const k in p) { if (k !== 'chapter') meta[k] = p[k]; }
  if (Object.keys(meta).length) doc.metadata = meta;

  const docId = `${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
  db.collection('users').doc(currentUser.uid).collection('events').doc(docId)
    .set(doc)
    .catch(e => console.warn('Event write error:', name, e));
}

function _currentStep() {
  try {
    if (typeof selectedChapter === 'undefined' || selectedChapter == null) return 'home';
    if (_rewardView || document.getElementById('reward-overlay')?.classList.contains('show')) return 'reward';
    if (reflSubmitted) return 'reflection_done';
    if (choiceConfirmed) return 'reflection';
    if (sessionHasRead) return 'question';
    return 'read';
  } catch (e) { return 'unknown'; }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    _lastHiddenAt = Date.now();

    track('app_leave', { sessionId: _sessionId, lastStep: _currentStep() });
  } else if (document.visibilityState === 'visible' && _lastHiddenAt) {
    if (Date.now() - _lastHiddenAt > 30 * 60 * 1000) _sessionId = _newSessionId();
    _lastHiddenAt = null;
  }
});


const SYNC_FIELDS = ['setup','name','gender','level','xp','streak','hat','body','item','bg','title','items','completed','rewardClaimed','rewardClaimedMigrated'];

let firestoreSaveTimer = null;





const OWNER_KEY = 'bible_state_owner';
const STASH_KEY = 'bible_state_stash_v1';
const NO_MERGE_KEY = 'bible_state_nomerge';
function getStateOwner() {
  if (_ownerVolatile) return _memOwner;
  const o = localStorage.getItem(OWNER_KEY);
  if (o) return o;
  return localStorage.getItem('bible_state') ? 'legacy' : 'guest';
}
function setStateOwner(o) {
  _memOwner = o;

  try { localStorage.setItem(OWNER_KEY, o); _ownerVolatile = false; } catch (e) { _ownerVolatile = true; }
}

let _ownerVolatile = false;
let _memOwner = getStateOwner();
if (_memOwner === 'guest') setStateOwner('guest');
function _ownerDrifted() { return getStateOwner() !== _memOwner; }
function _readStash() { try { return JSON.parse(localStorage.getItem(STASH_KEY) || '{}') || {}; } catch (e) { return {}; } }
function _writeStash(s) { try { localStorage.setItem(STASH_KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }

function _worthKeeping(st) { return !!st && (!!st.setup || Object.keys(st.completed || {}).length > 0); }

function stashCurrentState(owner) {
  if (!_worthKeeping(state)) return true;
  _growWithStored();
  const s = _readStash();
  s[owner] = { state: JSON.parse(JSON.stringify(state)), ach: localStorage.getItem('ach_unlocked') };
  if (_writeStash(s)) return true;
  localStorage.removeItem('bible_state');
  if (_writeStash(s)) return true;
  s[owner].ach = null;
  if (_writeStash(s)) return true;
  try { localStorage.setItem('bible_state', JSON.stringify(state)); } catch (e) {}
  return false;
}

function _storageFull() { showToast('⚠️ 手機儲存空間不足，請先清出一些空間'); }

function switchToOwner(owner) {
  readerUnmount();
  homeUnmount('owner');
  const s = _readStash();
  const saved = s[owner];
  delete s[owner];
  _writeStash(s);
  localStorage.removeItem('bible_state');
  if (saved && saved.state) localStorage.setItem('bible_state', JSON.stringify(saved.state));
  if (saved && saved.ach) localStorage.setItem('ach_unlocked', saved.ach); else localStorage.removeItem('ach_unlocked');
  state = loadState();
  if (!state.rewardClaimed) state.rewardClaimed = {};
  try { unlockedAchievements = JSON.parse(localStorage.getItem('ach_unlocked') || '{}'); } catch (e) { unlockedAchievements = {}; }
  _wornDirty.clear();
  _lastSynced = '';
  setStateOwner(owner);
}

function stateBelongsToCurrentUser() {
  if (!currentUser) return false;
  return getStateOwner() === currentUser.uid && _memOwner === currentUser.uid;
}

let _ownerSettled = Promise.resolve();
let _authSeq = 0;


function _tellHome(reason) {
  try { if (typeof homeChanged === 'function') homeChanged(reason); } catch (e) { console.error('[home]', e); }
}


function _homeBack() {
  if (getStateOwner() !== (currentUser ? currentUser.uid : 'guest')) return;
  if (typeof _tutHold === 'function' && _tutHold()) return;
  try { if (typeof homeSync === 'function') homeSync(); } catch (e) { console.error('[home]', e); }
}





const MAIN_DOC_TIMEOUT_MS = 10000;
let _mainDirty = false;
let _lastSynced = '';
let _retryN = 0;
let _mainSaved = { uid: null, keys: new Set() };
let _localKept = true;
const _wornDirty = new Set();
let _syncJob = null;
const SYNC_RETRY_MS = 15000;
let _retryTimer = null;

const _retryDelay = n => SYNC_RETRY_MS * (n < 4 ? 1 : n < 8 ? 2 : 4);

function _mergeProgress(local, cloud, fields) {
  const m = mergeSyncState(local, cloud, fields), n = v => Number(v) || 0;
  if (cloud && cloud.level !== undefined && fields.includes('xp')) {
    const mine = n(local.level) > n(cloud.level) || (n(local.level) === n(cloud.level) && n(local.xp) > n(cloud.xp));
    m.state.level = (mine ? local : cloud).level; m.state.xp = (mine ? local : cloud).xp;
  }
  return m;
}
const _withTimeout = (p, ms) => Promise.race([p, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

function _canon(v) {
  if (Array.isArray(v)) return v.map(_canon);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map(k => [k, _canon(v[k])]));
  return v;
}
const _sameValue = (a, b) => JSON.stringify(_canon(a)) === JSON.stringify(_canon(b));

function _planMainDoc(cloud) {
  const m = cloud ? _mergeProgress(state, cloud, SYNC_FIELDS) : { state: Object.assign({}, state), changed: true };
  _wornDirty.forEach(f => { if (state[f] !== undefined) m.state[f] = state[f]; });
  const doc = {};

  SYNC_FIELDS.forEach(f => { if (m.state[f] !== undefined) doc[f] = m.state[f]; });
  const write = _worthKeeping(m.state) && (!cloud || Object.keys(doc).some(f => !_sameValue(doc[f], cloud[f])));
  return { state: m.state, doc, write, localAhead: !!cloud && m.changed };
}
const _syncShot = () => JSON.stringify(_canon(SYNC_FIELDS.map(f => state[f] === undefined ? null : state[f])));
async function _syncOnce(uid) {
  const alive = () => currentUser?.uid === uid && stateBelongsToCurrentUser();
  const ref = db.collection('users').doc(uid);
  let cloud, plan = null;
  let ok = false;
  try {
    const txn = db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      if (!alive()) throw new Error('owner-changed');
      cloud = snap.exists ? snap.data() : null;
      plan = _planMainDoc(cloud);
      if (plan.write) tx.set(ref, Object.assign({}, plan.doc, { updatedAt: firebase.firestore.FieldValue.serverTimestamp() }), { merge: true });
    });
    await _withTimeout(txn, MAIN_DOC_TIMEOUT_MS);
    ok = true;
  } catch(e) { console.warn('Firestore sync error:', e); }
  if (ok) _mainSaved = { uid, keys: new Set(Object.keys(plan.state.completed || {})) };
  if (!alive()) return { ok: false, status: 'error' };
  if (cloud === undefined) { _mainDirty = true; return { ok: false, status: 'error' }; }

  const worn = [..._wornDirty].map(f => [f, state[f]]);
  const m = _mergeProgress(state, plan.state, SYNC_FIELDS);
  SYNC_FIELDS.forEach(f => { if (m.state[f] !== undefined) state[f] = m.state[f]; });
  worn.forEach(([f, v]) => { state[f] = v; if (ok && _sameValue(v, plan.state[f])) _wornDirty.delete(f); });
  if (localStorage.getItem(NO_MERGE_KEY) === uid) localStorage.removeItem(NO_MERGE_KEY);
  _persistLocal();
  _mainDirty = !ok;
  _lastSynced = ok && _wornDirty.size === 0 && !m.changed ? _syncShot() : '';
  return { ok, status: cloud ? 'loaded' : 'empty', cloud, pushedLocal: ok && plan.localAhead };
}

function _syncMainDoc(uid) {
  if (_syncJob && _syncJob.uid === uid) { _syncJob.again = true; return _syncJob.promise; }
  const job = { uid, again: false };
  job.promise = (async () => {
    let r;

    do { job.again = false; r = await _syncOnce(uid); _tellHome('sync'); Promise.resolve().then(readerRefresh).catch(() => {}); } while (job.again);
    return r;
  })().finally(() => {
    if (_syncJob === job) _syncJob = null;
    if (!_mainDirty) _retryN = 0;
    else if (currentUser?.uid === uid) { clearTimeout(_retryTimer); _retryTimer = setTimeout(() => { if (_mainDirty) flushToFirestore(); }, _retryDelay(_retryN++)); }
    renderSaveState();
  });
  _syncJob = job;
  return job.promise;
}
function saveToFirestore() {
  if (!currentUser) return;
  _retryN = 0;
  clearTimeout(firestoreSaveTimer);
  firestoreSaveTimer = setTimeout(() => { flushToFirestore(); }, 1500);
}

async function flushToFirestore() {
  if (!currentUser || !stateBelongsToCurrentUser() || !_worthKeeping(state)) return false;
  clearTimeout(firestoreSaveTimer);
  if (!_syncJob && _lastSynced && _lastSynced === _syncShot()) return true;
  return (await _syncMainDoc(currentUser.uid)).ok;
}


async function loadFromFirestore(uid, opts) {
  const seq = _authSeq;
  _retryN = 0;
  const r = await _syncMainDoc(uid);
  if (seq !== _authSeq || currentUser?.uid !== uid) return 'error';
  if (r.status === 'error') return 'error';
  if (state.setup) migrateRewardClaimed();
  if (r.status === 'empty') return 'empty';

  if (r.cloud.fontSize) {
    try { localStorage.setItem('fontSize', r.cloud.fontSize); } catch (e) {}
    applyFontSize(r.cloud.fontSize);
  }
  homeChanged('cloud');
  if (!(opts && opts.quiet) || r.pushedLocal) showToast(r.pushedLocal ? '☁️ 已同步進度（這支手機上次沒存上的也補上了）' : '☁️ 已從雲端載入進度');
  return 'loaded';
}




const _pageFiles = { 'flow-data.js': ['FlowData', 'loaded'], 'pages-data.js': ['PagesData', 'actions'], 'gear-refs.js': ['GearRefs', 'refs'], 'art.js': ['Art', 'paint'], 'wear.js': ['Wear', 'mount'], 'calendar.js': ['Calendar', 'mount'], 'settings.js': ['Settings', 'draw'], 'pages.js': ['Pages', 'mount'], 'leaves.css': [], 'flow.css': [], 'pages.css': [] };
function _pagesOpen(r, page, live) {
  if (r.pages || r.page) return r.pages?.wait;
  _tourClose(r, true);
  const p = r.pages = { page, on: false, y: 0, opened: Date.now(), from: window.scrollY }, slow = setTimeout(() => { if (r.pages === p) showToast('正在翻開…'); }, 400);
  return p.wait = Promise.all([...Object.keys(_pageFiles), ...(page === 'welcome' ? ['guide.js'] : [])].map(_homeFile)).then(() => {
    if (r.pages !== p) return;
    if (r !== _homeRun || r.seq !== _authSeq || !_homeReady()) return _pagesClose(r);
    p.box = document.createElement('div');
    r.host.append(p.box);
    p.ui = window.JourneyPages.mount(p.box, window.JourneyPagesData.actions(r, p, live), page);
    p.key = e => { if (e.key === 'Escape' && !e.defaultPrevented && p.on && !r.page && live()) { e.preventDefault(); if (!p.ui.back()) _pagesClose(r, true); } };
    document.addEventListener('keydown', p.key, true);
    _pagesShow(r, true);
  }).catch(() => { if (r.pages !== p) return; p.quiet = true; _pagesClose(r, true); showToast('這一頁暫時打不開，請再試一次'); }).finally(() => clearTimeout(slow));
}

function _pagesShow(r, on) {
  const p = r.pages;
  if (!p || p.on === on) return;
  if (!p.ui) return _pagesClose(r);
  p.on = on; p.box.hidden = !on;
  if (!on) return;
  r.module.cover(true);
  p.ui.update();
  window.scrollTo({ top: p.y });
  p.ui.show();
}
function _pagesClose(r, home) {
  const p = r.pages;
  if (!p) return;
  r.pages = p.ask = p.diary = null;
  document.removeEventListener('keydown', p.key, true);
  try { p.ui?.unmount(); } catch (e) {}
  p.box?.remove();
  if (!home || r !== _homeRun) return;
  if (p.page === 'welcome' && p.on && !p.quiet) _guideDone(r, p.opened);
  ++_openSeq; chapterNotice();
  r.module.cover(false);
  window.scrollTo({ top: p.from });
  (r.host.querySelector(`[data-act="${p.page === 'welcome' ? 'start' : p.page}"]`) || r.host.querySelector('[data-act="settings"]'))?.focus({ preventScroll: true });
}
function _pagesUpdate(r) { const p = r.pages; if (p?.on) try { p.ui.update(); } catch (e) { p.quiet = true; _pagesClose(r, true); showToast('這一頁暫時打不開，請再試一次'); } }

function _pagesClock(r) {
  const now = new Date(), check = () => { if (r === _homeRun && r.view && r.view.today !== todayStr()) _homeDraw(r, 'day'); };
  const wake = () => { if (document.visibilityState !== 'hidden') check(); };
  let timer = setTimeout(function tick() { check(); timer = setTimeout(tick, 3600000); }, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now + 500);
  document.addEventListener('visibilitychange', wake);
  return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', wake); };
}





const GUIDE_VERSION = '1', _guideFile = { 'guide.js': ['Guide', 'tour'] };
const _guideMem = new Set();
let _bootPrompts = false;
function guideSeen() {
  if (!_homeReady() || _guideMem.has(_whoNow())) return true;
  try { return localStorage.getItem('jr1:guide:' + _whoNow()) === GUIDE_VERSION; } catch (e) { return false; }
}
function _guideDone(r, opened) {
  if (r !== _homeRun || r.seq !== _authSeq || !_homeReady()) return;
  const first = !guideSeen();
  _guideMem.add(_whoNow());
  try { localStorage.setItem('jr1:guide:' + _whoNow(), GUIDE_VERSION); } catch (e) {}
  if (!first) return;
  const source = Object.keys(state.completed || {}).length ? 'upgrade' : 'first';
  track('tutorial_open', { source });
  track('tutorial_close', { source, noRepeat: true, dwellSec: Math.round((Date.now() - opened) / 1000) });
}

function _guideOffer() {
  const r = _homeRun, idle = () => r === _homeRun && r.seq === _authSeq && !r.offered && !!r.module && !r.tour && !_bootPrompts && !guideSeen();
  if (!r || !idle() || r.host.inert) return;
  const busy = () => _tutShown || r.started || r.page || r.pages || _hBody.contains('focus-mode');
  if (busy()) { r.offered = true; return; }
  Promise.all([...Object.keys(_pageFiles), 'guide.js'].map(_homeFile)).then(() => {
    if (!idle() || r.host.inert) return;
    r.offered = true;
    if (!busy()) { _guideShown = true; r.actions.openPage('welcome'); }
  }).catch(() => {});
}

function _tourOpen(r, p) {
  const auto = p.page === 'welcome', opened = p.opened;
  p.quiet = true;
  _pagesClose(r, true);
  if (r !== _homeRun || r.tour) return;
  window.scrollTo({ top: 0 });
  const t = r.tour = { auto, opened };
  const leave = seen => () => { if (r.tour !== t) return; r.tour = null; if (seen && auto) _guideDone(r, opened); r.host.querySelector('[data-act="start"]')?.focus({ preventScroll: true }); };
  try { t.ui = window.JourneyGuide.tour(r.host, Object.freeze({ isGuest: !currentUser, look: () => ({ night: _isNight(), calm: _rdCalm() }), end: leave(true), cancel: leave(false) })); }
  catch (e) { if (r.tour === t) r.tour = null; }
}

function _tourClose(r, own) {
  const t = r.tour;
  if (!t) return;
  r.tour = null;
  try { t.ui?.close(); } catch (e) {}
  if (own && t.auto) _guideDone(r, t.opened);
}
function _welcomeClose(r) { if (r.pages?.page === 'welcome') { _pagesClose(r); r.module?.cover(false); } }



let _homeBroke = false, _tutShown = false, _guideShown = false;
const _tutByHome = () => _homeEnabled() && (!_homeBroke || !!_homeRun);
function _homeBroken(on) { _homeBroke = on; if (on) setTimeout(_tutAfterBreak, 500); }

function _tutAfterBreak(n = 0) {
  if (!_homeBroke || _tutShown || _guideShown || _bootPrompts || !state.setup || localStorage.getItem('tut_done')) return;
  const reading = _hBody.contains('focus-mode');
  if (_homeRun || reading || document.querySelector('.overlay.show, .month-picker-overlay.show, #login-busy')) { if (n < 240) setTimeout(_tutAfterBreak, 500, reading ? n : n + 1); return; }
  openTutorial('first');
}
const _tutHold = () => _homeBroke && !_homeRun && document.getElementById('tut-overlay')?.classList.contains('show');


const _resumeCh = () => (choiceConfirmed || sessionInteract) && !isChapterDone(selectedChapter) && _reflDraftOwner === _draftOwnerNow() ? chapterKey(selectedChapter) : null;




const HOME_STAGE = 'on';
const _homePick = /^(choice|on)$/.test(HOME_STAGE);
let _homeRun, _homeFiles, _homePicked = false, _homeEntered = false;

try { _homePicked = (localStorage.getItem('jr1:home')??(HOME_STAGE==='on' ? '1' : '0'))==='1'; } catch {}
function setHomeChoice(on) {
  try {
    localStorage.setItem('jr1:home', on ? '1' : '0');
    _homePicked = on;
  } catch { _homePicked = false; showToast('手機沒記住這次的選擇，重開要再選'); }
  if (!on) _showReset();
  homeSync();
  return _homePicked;
}
function _homeEnabled() {
  return _homePick ? _homePicked :
    HOME_STAGE==='param'&&new URLSearchParams(location.search).get('home')==='new';
}
function _homeVisible() {
  const main = document.getElementById('main-app');
  return main&&!main.hidden&&main.style.display!=='none'&&state.setup &&
    !document.getElementById('login-busy')&&!main.classList.contains('index-pending');
}
function _homeReady() {
  try {
    return _homeEnabled()&&_homeVisible()&&_authSeq!==0&&!_ownerDrifted()&&getStateOwner()===_whoNow();
  } catch { return false; }
}
const _hBody = document.body.classList;
const _homeAssets = new Map();
function _homeFile(file) {
  if (_homeAssets.has(file)) return _homeAssets.get(file).promise;
  const css = file.endsWith('.css'), el = document.createElement(css ? 'link' : 'script');
  if (css) el.rel = 'stylesheet';
  const promise = new Promise((resolve, reject)=>{
    function finish(ok) {
      clearTimeout(timer); el.onload = el.onerror = null;
      if (ok) return resolve();
      el.remove();
      _homeAssets.delete(file);
      reject(new Error(file));
    }
    el.onerror = ()=>finish(false);
    const api = _homeExtra[file]||_flowFiles[file]||_pageFiles[file]||_guideFile[file];
    const timer = api&&setTimeout(el.onerror,10000);
    el.onload = ()=>{
      const [name,method] = api||(file==='home.js' ? ['Home','mount'] : ['HomeModel','buildHomeView']);
      const m = window['Journey'+name];
      finish(css||m?.[method]&&(name==='HomeModel'||m.version==='1'));
    };
    el[css ? 'href' : 'src'] = 'ui/home/' + file;
    document.head.append(el);
  });
  _homeAssets.set(file, { promise, el });
  return promise;
}
const _flowFiles = { 'gear-refs.js': ['GearRefs', 'refs'], 'wear.js': ['Wear', 'mount'], 'flow.js': ['Flow', 'mount'], 'flow.css': [] };
const _homeExtra = {
  'flow-data.js':['FlowData','loaded'], 'art.js':['Art','paint'], 'read-text.js':['ReadText','mount'], 'leaves.js':['Reading','mount'],
  'resume.js':['Resume','check'], 'leaves.css':[]
};
function _homeLoad() {
  if (_homeFiles) return _homeFiles;
  _homeFiles = Promise.all(['home.css', 'home.js', 'view-model.js'].map(_homeFile))
    .catch(e=>{ _homeFiles = null; throw e; });
  return _homeFiles;
}
const _homeWarm = _homeEnabled()&&document.getElementById('home-root') ? _homeLoad() : null;
_homeWarm?.catch(()=>{});

const _resumeKey = 'jr1:resume';
function _forget(r) {
  r.away = r.record = null;
  try { sessionStorage.removeItem(_resumeKey); } catch {}
}
function _save(r,p) {
  if (!p || p.key !== chapterKey(selectedChapter) || !_homeReady()) return;
  try {
    r.away = false;
    r.record = {owner:getStateOwner(), key:p.key, readerOpen:p === r.page, scrollY:Math.max(0,window.scrollY), at:Date.now()};
    sessionStorage.setItem(_resumeKey, JSON.stringify(r.record));
  } catch { _forget(r); }
}
function _restore(r,p,y) {
  p.cancel = window.JourneyResume.restore(r.host, y, r.page === p, () => showToast('已回到剛才讀到的地方。'));
}
function _close(r,how) {
  const p = r.page;
  r.page = null;
  _hBody.remove('home-reading');
  if (!p) return;
  p.cancel?.();
  _forget(r);
  try { p.ui?.unmount(); } catch {}
  try { readerUnmount(); } catch {}
  p.box?.remove();
  const pages = how === 'back' && r.pages;
  if (!pages) { _pagesClose(r); r.module.cover(false); }
  if (how === 'next') {
    r.old = {key:p.key};
    _rdTo('scenario-lbl');
  }
  if (how === 'back') {
    exitFocusMode({noScroll:true});
    if (r!==_homeRun) return;
    if (!pages) r.module?.cover(false,p.key);
    else if (pages.on) { r.module.cover(true); window.scrollTo({top:pages.y}); }
    else _pagesShow(r,true);
  } else document.querySelector('#focus-bar button')?.focus({preventScroll:true});
}
function homeReadingCheck() {
  const r = _homeRun, p = r?.page || r?.old;
  if (r && (!_homeReady() || r.seq !== _authSeq)) { _tourClose(r); _welcomeClose(r); }
  if (!p || p.key === chapterKey(selectedChapter) && _homeReady() && r.seq === _authSeq) return;
  if (r.page) return _close(r);
  p.cancel?.();
  r.old = null;
  _forget(r);
}
function _events(r) {
  function visible(e) {
    const a = r.record;
    if (!a) return;
    if (e.type === 'pagehide' || document.visibilityState === 'hidden') r.away = true;
    else if (r.away) {
      _forget(r);
      if ((a.readerOpen ? r.page : r.old)?.key === a.key && _homeReady() && a.key === chapterKey(selectedChapter))
        window.scrollTo({top:a.scrollY});
    }
  }
  const events = [
    [window,'pageshow',visible],[window,'pagehide',visible],[document,'visibilitychange',visible],
    [document,'click',e => { if (r.old && e.target.closest?.('#bible-link')) _save(r,r.old); }],
  ];
  r.detach = r.module.listen(events);
  try {
    const raw = sessionStorage.getItem(_resumeKey);
    if (raw == null) return;
    sessionStorage.removeItem(_resumeKey);
    _homeFile('resume.js').then(() => {
      if (r !== _homeRun || r.started) return;
      const a = window.JourneyResume.check(raw,{owner:getStateOwner(), now:Date.now(), completed:state.completed, isReady:getChapterInfo});
      if (a) return r.actions.startChapter(a.key,a);
    }).catch(() => {});
  } catch {}
}
function homeUnmount(why) {
  const r = _homeRun;
  if (why==='owner') _showReset();
  if (why==='owner'&&(r||_homeEntered)) {
    _homeEntered = false;
    _rewardPresenter = null; _dropCeremony();
    _hBody.remove('focus-mode');
    _focusEnterAt = null;
  }
  if (!r) return;
  _homeRun = null;
  r.detach?.();
  r.old?.cancel?.();
  if (r.old) _forget(r);
  _tourClose(r);
  _close(r);
  _pagesClose(r);
  r.clock?.();
  clearTimeout(r.wait);
  r.off?.();
  r.observer?.disconnect();
  if (r.remember) {
    r.host.removeEventListener('focusin', r.remember);
    r.host.removeEventListener('click', r.remember, true);
  }
  r.from = null;
  try { r.module?.unmount(); } catch {}
  r.host.replaceChildren();
  r.host.hidden = true;
  r.host.inert = false;
  r.host.style.removeProperty('--jh-size');
  _hBody.remove('home-new');
}
function _homeActions(r) {
  const live = ()=>r===_homeRun&&r.seq===_authSeq&&_homeReady()&&!r.host.inert;
  return Object.freeze({
    read(id) {
      const ch = getChapterInfo(id).chapter, content = chapterContent(ch);
      const {gender,outfit,items,journey,days} = r.view;
      return _rdZ({key:chapterKey(ch),label:chapterFull(ch),verseRef:content.verseRef,readTime:content.readTime,content,
        bibleLink:BIBLE_LINKS[ch],readDone:chapterReadDone,xpReady:readXpAvailable(ch),done:isChapterDone(ch),
        isGuest:!currentUser,isNight:_isNight(),late:_nightHour(),plain:_show.plain,reducedMotion:_rdCalm(),nextText:readerNextText(),
        mood:{value:sessionMood,options:[...MOODS]},worn:{gender,outfit,items,journey,days}});
    },
    openReader(frame) {
      const p = r.page;
      return readerOpenIn({...frame,leave:() => { if (p === r.page) _save(r,p); }});
    },
    markRead(source) {
      if (!live() || !r.page) return;
      if (source === 'bible_com') _save(r,r.page);
      markAsRead(source);
    },
    setMood:v => live() && r.page && setSessionMood(v),
    nextStep:() => live() && _flowOpen(r,live),
    leaveReading:why => r === _homeRun && (window.JourneyFlowData ? _flowLeave : _close)(r,why || 'back'),
    startChapter(id,a) {
      if (!live()) return;
      if (r.page?.key === id) return r.page.opening;
      const key = getChapterInfo(id)?.chapter;
      if (key == null) return;
      r.started = true;
      _tourClose(r, !a);
      _welcomeClose(r);
      _close(r);
      r.old?.cancel?.();
      r.old = null;
      _forget(r);
      calShowChapter(key);
      if (a&&!getScheduleChapters(_dayBarDate).map(chapterKey).includes(a.key)) return;
      let opening;
      const enter = ()=>{
        if (!live()) return;
        if (_currentPage!=='devotion') switchPage('devotion');
        _homeEntered = true;
        enterFocusMode(key);
        const p = {key:chapterKey(key)};
        if (a&&!a.readerOpen) {
          r.old = p;
          return _restore(r,p,a.scrollY);
        }
        r.page = p;
        _hBody.add('home-reading');
        opening = p.opening = Promise.all(Object.keys(_homeExtra).map(_homeFile)).then(()=>{
          if (r.page!==p) return;
          homeReadingCheck();
          if (r.page!==p) return;
          r.module.cover(true);
          _pagesShow(r,false);
          p.box = document.createElement('div');
          if (a) p.box.dataset.resume = '1';
          r.host.append(p.box);
          p.ui = window.JourneyReading.mount(p.box,r.actions.read(p.key),r.actions);
          if (a) {
            p.ui.restore();
            _restore(r,p,a.scrollY);
          }
        }).catch(()=>{
          if (r.page!==p) return;
          if (!r.pages) return _close(r);
          _close(r,'back'); showToast('這章還沒載入，請再試一次');
        });
      };
      if ((!_hBody.contains('focus-mode')||getChapter(key))&&chapterKey(selectedChapter)===chapterKey(key)&&!isChapterDone(key) &&
          _reflDraftOwner===_draftOwnerNow()) {
        ++_openSeq;
        chapterNotice();
        enter(); return opening;
      }
      return openChapter(key, enter).then(result=>{
        if (!a&&result==='failed'&&live()) showToast('這章還沒載入，請再試一次');
        return opening;
      });
    },
    leaveChapter: ()=>live()&&(r.page ? _close(r,'back') : exitFocusMode({noScroll:true})),
    openFeedback: ()=>live()&&openFeedback(),
    openFontSize: ()=>live()&&openFontSizePicker(),
    openBookIntro: key=>live()&&openBookDetail(key),
    openPage: name=>live()&&_pagesOpen(r,name,live),
  });
}
function _homeFail(r) {
  if (_homeRun!==r) return;
  homeUnmount();
  _homeBroken(true);
  showToast('新首頁暫時打不開，請先用原本的首頁');
}
function _homeDraw(r, reason) {
  if (r!==_homeRun) return;
  if (!_homeReady()||r.seq!==_authSeq) return homeUnmount();
  try {
    const view = r.view = Object.freeze({ ...window.JourneyHomeModel.buildHomeView(state, {
      today: todayStr(), isGuest: !currentUser, achievements: ACHIEVEMENTS, unlockedAt: unlockedAchievements,
    }), unread: _unread, group: groupName(), resume: _resumeCh() });
    if (r.module) {
      if (r.page) {
        if (!r.page.ui) return;
        r.page.ui.update(r.actions.read(r.page.key));
        readerRefresh();
        return;
      }
      if (r.old&&!_hBody.contains('focus-mode')) {
        r.old.cancel?.();
        r.old = null;
        _forget(r);
      }
      if (r.pages||r.tour) reason = 'pages';
      r.module.update(view, reason);
      try { r.tour?.ui?.update(); } catch { _tourClose(r); }
      if (r.pages) return _pagesUpdate(r);
      if (reason==='refresh'&&!_hBody.contains('focus-mode')) window.scrollTo({ top: 0 });
      return;
    }
    clearTimeout(r.wait);
    const host = r.host, legacy = document.querySelector('.container');
    host.style.setProperty('--jh-size', 'var(--fs-body)');
    r.module = window.JourneyHome.mount(host, view, r.actions = _homeActions(r));
    const sync = ()=>{
      if (r!==_homeRun) return;
      const was = host.inert;
      host.inert = legacy.inert;
      if (was&&!host.inert&&(r.page||!_hBody.contains('focus-mode')) &&
          !document.getElementById('login-busy')) r.from?.focus({ preventScroll: true });
      if (was!==host.inert) try { r.tour?.ui?.pause(host.inert); } catch { _tourClose(r); }
      if (was&&!host.inert) _guideOffer();
    };
    r.remember = e=>{ r.from = e.target.closest('button'); };
    host.addEventListener('focusin', r.remember);
    host.addEventListener('click', r.remember, true);
    r.observer = new MutationObserver(sync);
    r.observer.observe(legacy, { attributes: true, attributeFilter: ['inert'] });
    sync();
    host.hidden = false;
    _homeBroken(false);
    _events(r);
    r.clock = _pagesClock(r);
    r.off = onHomeChanged(reason=>_homeDraw(r, reason));
    _guideOffer();
  } catch { _homeFail(r); }
}
window.homeSync = function homeSync() {
  if (!_homeEnabled()||!_homeVisible()) return homeUnmount();
  const host = document.getElementById('home-root');
  if (!host) return homeUnmount();
  if (_homeRun&&_homeRun.seq!==_authSeq) homeUnmount();
  if (!_authSeq) {
    if (!_homeRun) {
      _hBody.add('home-new');
      _homeRun = { host, seq: 0, wait: setTimeout(homeUnmount, 3000) };
    }
    return;
  }
  if (!_homeReady()) return homeUnmount();
  if (_homeRun) return _homeRun.module ? _homeDraw(_homeRun, 'sync') : _homeRun.loading;
  _hBody.add('home-new');
  const r = _homeRun = { host, seq: _authSeq };
  r.wait = setTimeout(()=>{
    if (r!==_homeRun) return;
    for (const { el } of _homeAssets.values()) el.onerror?.();
    _homeFail(r);
  }, 10000);
  const files = _homeLoad();
  const ready = files===_homeWarm ? files.catch(()=>{
    if (r!==_homeRun) return;
    if (r.seq!==_authSeq||!_homeReady()) return homeUnmount();
    return _homeLoad();
  }) : files;
  return r.loading = ready.then(()=>_homeDraw(r, 'mount'), ()=>_homeFail(r));
};


function _homeNote() { const r = _homeRun; if (r?.module && !r.page) _homeDraw(r, 'note'); }


function _entryLook() {
  _entryHelp();
  if (!_homeEnabled()) _hBody.remove('entry-new'); else _homeFile('entry.css').then(() => _hBody.toggle('entry-new', _homeEnabled())).catch(() => {});
}

function _sheetLook() {
  _hBody.toggle('sheet-night', _isNight());
  if (!_homeEnabled()) _hBody.remove('sheet-new'); else _homeFile('sheets.css').then(() => _hBody.toggle('sheet-new', _homeEnabled())).catch(() => {});
}
function _entryHelp() {
  _sheetLook();
  const on = _homePick || _homeEnabled(), menu = document.getElementById('more-menu-home'), mine = document.getElementById('fb-my-msgs');
  document.querySelectorAll('.entry-help').forEach(b => { b.hidden = !on; });
  if (menu) menu.hidden = !_homePick;
  if (mine) mine.hidden = !on || !currentUser;
}

async function openFullChangelog() {
  const old = !_homeRun;
  if (old) switchPage('changelog');
  closeVersionNotice();
  if (old) return;
  await 0;

  for (let i = 0; _homeRun && (_homeRun.module ? i < 240 && _homeRun.host.inert : i < 40); i++) await new Promise(y => setTimeout(y, 250));
  const r = _homeRun;
  if (!r?.module) return switchPage('changelog');
  if (r.host.inert) return;
  if (r.page) r.actions.leaveReading();
  _pagesClose(r);
  const opening = r.actions.openPage('changelog');
  if (opening) track('page_switch', { page: 'changelog', from: 'home' });
  return opening;
}

function safeAvatarImg(url, fallbackEmoji) {
  if (url && /^https:\/\//.test(url)) {
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    return img;
  }
  return document.createTextNode(fallbackEmoji);
}

function updateAuthUI() {
  const btn = document.getElementById('auth-btn');
  const lineBtn = document.getElementById('line-btn');
  if (!btn) return;
  if (currentUser) {
    const isLine = currentUser.uid.startsWith('line:');
    if (isLine) {

      const name = (currentUser.displayName || '').split(' ')[0] || 'LINE用戶';
      const photo = currentUser.photoURL;
      btn.innerHTML = '🔑 登入';
      btn.classList.remove('logged-in');
      btn.title = 'Google 登入，同步靈修進度';
      btn.style.display = 'none';
      if (lineBtn) {
        lineBtn.textContent = '';
        lineBtn.appendChild(safeAvatarImg(photo, '💬'));
        const sp = document.createElement('span'); sp.className = 'auth-btn-name'; sp.textContent = name;
        lineBtn.appendChild(sp);
        lineBtn.classList.add('logged-in');
        lineBtn.title = `LINE 已登入：${currentUser.displayName || 'LINE用戶'}\n點擊登出`;
        lineBtn.style.display = '';
      }
    } else {

      const name = (currentUser.displayName || '').split(' ')[0] || '玩家';
      const photo = currentUser.photoURL;
      btn.textContent = '';
      btn.appendChild(safeAvatarImg(photo, '👤'));
      const sp2 = document.createElement('span'); sp2.className = 'auth-btn-name'; sp2.textContent = name;
      btn.appendChild(sp2);
      btn.classList.add('logged-in');
      btn.title = `已登入：${currentUser.displayName || currentUser.email}\n點擊登出`;
      btn.style.display = '';
      if (lineBtn) lineBtn.style.display = 'none';
    }
  } else {
    btn.innerHTML = '🔑 登入';
    btn.classList.remove('logged-in');
    btn.title = 'Google 登入，同步靈修進度';
    btn.style.display = '';
    if (lineBtn) {
      lineBtn.innerHTML = 'LINE 登入';
      lineBtn.classList.remove('logged-in');
      lineBtn.style.display = '';
    }
  }
}


async function _askLogout(normal) {
  if (_onlyInMemory()) { showToast('☁️ 還有進度沒存好，先再存一次…'); await resendNow(); }
  if (!currentUser) return;
  if (confirm(_onlyInMemory() ? '剛完成的進度或默想還沒存好，現在登出可能會不見。\n建議先留在這一頁，等畫面寫「已存好」再登出。\n還是要登出嗎？' : normal)) auth.signOut();
}
function handleAuthClick() {
  if (currentUser) {
    _askLogout(`登出 ${currentUser.displayName || currentUser.email}？\n（你的進度會留在這個帳號，下次登入就回來）`);
  } else {
    auth.signInWithPopup(googleProvider).then(() => {
      track('login', { method: 'google', trigger: 'header' });
    }).catch(e => {
      console.warn('Login error:', e);
      showToast('登入失敗，請再試一次');
    });
  }
}


const LINE_CLIENT_ID = '2009801861';
const LINE_REDIRECT_URI = location.origin + location.pathname;
const LINE_FUNCTION_URL = 'https://linelogin-kvjdptgk7q-uc.a.run.app';
const AI_FUNCTION_URL = 'https://aireflection-kvjdptgk7q-uc.a.run.app';

function handleLineLoginClick() {
  if (currentUser && currentUser.uid.startsWith('line:')) {
    _askLogout(`登出 ${currentUser.displayName || 'LINE 使用者'}？\n（你的進度會留在這個帳號，下次登入就回來）`);
    return;
  }

  _memToPhone();
  if (_onlyInMemory() && !confirm('上一個帳號剛完成的進度或默想還沒存好。\n用 LINE 登入會離開這一頁，沒存好的可能會不見。\n還是要繼續嗎？')) return;
  const stateArr = new Uint8Array(16);
  crypto.getRandomValues(stateArr);
  const state = Array.from(stateArr).map(b => b.toString(16).padStart(2, '0')).join('');

  localStorage.setItem('line_state', JSON.stringify({ v: state, t: Date.now() }));
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: LINE_CLIENT_ID,
    redirect_uri: LINE_REDIRECT_URI,
    state,
    scope: 'profile',
  });
  location.href = `https://access.line.me/oauth2/v2.1/authorize?${params}`;
}

let _lineLoginPending = false;
function _endLineLogin() {
  _lineLoginPending = false; _loginBusy(null); _homeBack();
  if (!currentUser && !state.setup) _backToWelcome();
}

function _backToWelcome() { localStorage.removeItem('login_choice_made'); showWelcomeScreen(); }
async function handleLineCallback() {
  const params = new URLSearchParams(location.search);
  const code = params.get('code');
  const state = params.get('state');
  if (!code) return;


  history.replaceState({}, '', location.pathname);

  let savedState = null;
  try {
    const raw = JSON.parse(localStorage.getItem('line_state') || 'null');
    if (raw && raw.v && Date.now() - raw.t < 10 * 60 * 1000) savedState = raw.v;
  } catch (e) {}
  localStorage.removeItem('line_state');

  if (!savedState || state !== savedState) {
    showToast('LINE 登入驗證失敗，請再試一次');
    _endLineLogin();
    return;
  }

  showToast('🔄 LINE 登入中...');
  try {

    const { customToken, displayName, pictureUrl } = await _withTimeout(fetch(LINE_FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, redirect_uri: LINE_REDIRECT_URI }),
    }).then(async res => {
      if (!res.ok) throw new Error(`Cloud Function ${res.status}: ${await res.text().catch(() => '')}`);
      return res.json();
    }), 25000);


    const slow = setTimeout(() => { if (_lineLoginPending) _loginBusy('slow'); }, 25000);
    try { await auth.signInWithCustomToken(customToken); } finally { clearTimeout(slow); }


    const user = auth.currentUser, lineUid = user && user.uid;
    const still = () => !!lineUid && currentUser?.uid === lineUid;
    if (user && (displayName || pictureUrl)) {
      await user.updateProfile({ displayName: displayName || '', photoURL: pictureUrl || '' });
    }



    updateAuthUI();


    for (let i = 0; i < 30 && !still() && auth.currentUser?.uid === lineUid; i++) await new Promise(x => setTimeout(x, 100));
    await _ownerSettled;
    if (still()) await updateLineProfile(displayName, pictureUrl);

    if (!still()) return;
    showToast('✅ LINE 登入成功');
    track('login', { method: 'line', trigger: 'welcome' });
  } catch (e) {
    console.error('LINE login error:', e);
    showToast('LINE 登入失敗，請再試一次');
    if (!currentUser) _endLineLogin();
  }
}

async function updateLineProfile(lineDisplayName, linePictureUrl) {
  if (!currentUser) return;
  const uid = currentUser.uid, mine = () => currentUser?.uid === uid;
  await _ownerSettled;
  if (currentUser?.uid !== uid) return;
  const ref = db.collection('users').doc(currentUser.uid)
    .collection('profile').doc('data');
  try {
    const now = firebase.firestore.FieldValue.serverTimestamp();
    const doc = await ref.get();
    if (!mine()) return;

    profileCache = doc.exists ? doc.data() : {};
    renderGroupChip();
    if (!doc.exists || !doc.data().firstLoginAt) {
      await ref.set({
        firstLoginAt: now,
        lastLoginAt: now,
        loginMethod: 'line',
        lineDisplayName: lineDisplayName || '',
        linePictureUrl: linePictureUrl || '',
        totalDays: stateBelongsToCurrentUser() ? Object.keys(state.completed || {}).length : 0
      }, { merge: true });
    } else {
      await ref.update({
        lastLoginAt: now,
        loginMethod: 'line',
        lineDisplayName: lineDisplayName || '',
        linePictureUrl: linePictureUrl || '',
      });
    }
  } catch(e) { console.warn('LINE profile update error:', e); }
}



function getTimeOfDay() { return timeOfDay(new Date().getHours()); }


function isMakeupChapter(ch) { return isMakeupChapterOn(ch, todayStr()); }


async function updateProfile() {
  if (!currentUser) return;
  const uid = currentUser.uid;
  const ref = db.collection('users').doc(currentUser.uid)
    .collection('profile').doc('data');
  try {
    const now = firebase.firestore.FieldValue.serverTimestamp();
    const doc = await ref.get();
    if (currentUser?.uid !== uid) return;

    profileCache = doc.exists ? doc.data() : {};
    renderGroupChip();
    if (!doc.exists || !doc.data().firstLoginAt) {
      await ref.set({
        firstLoginAt: now,
        lastLoginAt: now,
        loginMethod: 'google',
        totalDays: stateBelongsToCurrentUser() ? Object.keys(state.completed || {}).length : 0
      }, { merge: true });
    } else {
      await ref.update({ lastLoginAt: now });
    }
  } catch(e) { console.warn('Profile update error:', e); }
}




let profileCache = null;
let pendingProfileNudge = false;

async function loadProfileData() {
  if (!currentUser) { profileCache = null; renderGroupChip(); return; }
  const uid = currentUser.uid;
  try {
    const doc = await db.collection('users').doc(uid)
      .collection('profile').doc('data').get();
    if (currentUser?.uid !== uid) return;
    profileCache = doc.exists ? doc.data() : {};
    renderGroupChip();
  } catch(e) { console.warn('loadProfileData error:', e); }
}

async function saveProfileSegmentation(fields) {
  if (!currentUser) return false;
  const uid = currentUser.uid;
  try {
    const clean = {};

    const ALLOWED = ['ageGroup','churchKey','district','groupName','devotionHabit'];
    for (const k of ALLOWED) {
      if (k in fields) clean[k] = String(fields[k] || '').trim();
    }
    if (Object.keys(clean).length === 0) return false;
    clean.profileUpdatedAt = firebase.firestore.FieldValue.serverTimestamp();
    await db.collection('users').doc(uid)
      .collection('profile').doc('data')
      .set(clean, { merge: true });
    if (currentUser?.uid !== uid) return null;
    profileCache = Object.assign({}, profileCache || {}, clean);
    renderGroupChip();
    return true;
  } catch(e) { console.warn('saveProfileSegmentation error:', e); return currentUser?.uid === uid ? false : null; }
}

async function openProfileSheet() {
  if (!currentUser) {
    showToast('請先登入才能儲存個人資料');
    return;
  }
  const uid = currentUser.uid;
  if (!profileCache) await loadProfileData();
  if (currentUser?.uid !== uid) return;
  if (!profileCache) { showToast('暫時讀不到個人資料，請稍後再試'); return; }
  const p = profileCache;
  document.getElementById('profile-age').value = p.ageGroup || '';
  document.getElementById('profile-church').value = p.churchKey || '';
  document.getElementById('profile-district').value = p.district || '';
  document.getElementById('profile-group').value = p.groupName || '';
  document.getElementById('profile-habit').value = p.devotionHabit || '';
  openOverlay('profile-overlay');
}

async function saveProfileFromSheet() {
  const fields = {
    ageGroup: document.getElementById('profile-age').value,
    churchKey: document.getElementById('profile-church').value,
    district: document.getElementById('profile-district').value,
    groupName: document.getElementById('profile-group').value,
    devotionHabit: document.getElementById('profile-habit').value,
  };
  const ok = await saveProfileSegmentation(fields);
  if (ok === null) return;
  closeOverlay('profile-overlay');
  if (ok) showToast('已儲存 ✨');
}

const groupName = () => String(profileCache?.groupName || '').trim();
function renderGroupChip() {
  if (_homeRun && _homeRun.view?.group !== groupName()) _homeNote();
  const chip = document.getElementById('av-group-chip');
  if (!chip) return;
  const name = groupName();
  if (name) {
    chip.textContent = '⛪ ' + name;
    chip.style.display = '';
  } else {
    chip.style.display = 'none';
  }
}


const PROFILE_NUDGE_FIELDS = [
  { key: 'ageGroup', icon: '🎂', title: '想分享你的年齡層嗎？', desc: '只問一題、可以跳過。',
    type: 'select',
    options: [['under_jh','國中以下'],['high_school','高中職'],['college','大專 / 大學'],['young_25_35','社青（25-35）'],['middle_35_50','中年（35-50）'],['senior_50_65','熟齡（50-65）'],['elder_65_plus','樂齡（65 以上）']] },
  { key: 'churchKey', icon: '⛪', title: '想分享你屬於哪間教會嗎？', desc: '只問一題、可以跳過。',
    type: 'select',
    options: [['daguang','大光教會'],['other','其他教會'],['none','尚未屬會']] },
  { key: 'district', icon: '🤝', title: '你的牧區是？', desc: '只問一題、可以跳過。日後若想找牧者聊聊，團隊會用這個欄位人工牽線。',
    type: 'text', placeholder: '例如：成人查經牧區' },
  { key: 'groupName', icon: '👥', title: '你的小組叫什麼？', desc: '只問一題、可以跳過。填了主畫面會顯示你的小組標籤。',
    type: 'text', placeholder: '例如：週四查經班' },
  { key: 'devotionHabit', icon: '🌱', title: '想分享你的靈修習慣嗎？', desc: '只問一題、可以跳過。',
    type: 'select',
    options: [['stable','穩定每天'],['intermittent','斷續'],['beginner','新手摸索'],['starting','想開始']] },
];
let currentNudgeFieldKey = null;

function pickNextNudgeField() {
  if (!profileCache) return null;
  for (const f of PROFILE_NUDGE_FIELDS) {
    if (!profileCache[f.key]) return f;
  }
  return null;
}

function maybeShowProfileNudge() {
  if (!currentUser) return;
  if (!profileCache) return;
  if ((state.streak || 0) < 3) return;

  const skipCount = parseInt(localStorage.getItem('profile_nudge_skip_count') || '0', 10);
  const lastSkip = localStorage.getItem('profile_nudge_last_skip') || '';
  if (skipCount >= 3 && lastSkip) {
    const daysSince = Math.floor((Date.now() - new Date(lastSkip).getTime()) / 86400000);
    if (daysSince < 7) return;
    localStorage.setItem('profile_nudge_skip_count', '0');
  }

  const lastShown = localStorage.getItem('profile_nudge_last_shown') || '';
  const today = todayStr();
  if (lastShown === today) return;
  const field = pickNextNudgeField();
  if (!field) return;
  currentNudgeFieldKey = field.key;
  document.getElementById('profile-nudge-icon').textContent = field.icon;
  document.getElementById('profile-nudge-title').textContent = field.title;
  document.getElementById('profile-nudge-desc').textContent = field.desc;
  const body = document.getElementById('profile-nudge-body');
  body.innerHTML = '';
  if (field.type === 'select') {
    const sel = document.createElement('select');
    sel.className = 'profile-select';
    sel.id = 'profile-nudge-input';
    const blank = document.createElement('option');
    blank.value = ''; blank.textContent = '— 請選擇 —';
    sel.appendChild(blank);
    for (const [v, lbl] of field.options) {
      const o = document.createElement('option');
      o.value = v; o.textContent = lbl;
      sel.appendChild(o);
    }
    body.appendChild(sel);
  } else {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'profile-input';
    inp.id = 'profile-nudge-input';
    inp.maxLength = 30;
    inp.placeholder = field.placeholder || '';
    body.appendChild(inp);
  }
  localStorage.setItem('profile_nudge_last_shown', today);
  openOverlay('profile-nudge-overlay');
}

async function submitProfileNudge() {
  const inp = document.getElementById('profile-nudge-input');
  const val = inp ? inp.value.trim() : '';
  closeOverlay('profile-nudge-overlay');
  if (!val || !currentNudgeFieldKey) return;
  const ok = await saveProfileSegmentation({ [currentNudgeFieldKey]: val });
  if (ok) {
    localStorage.setItem('profile_nudge_skip_count', '0');
    showToast('已儲存 ✨');
  }
}

function skipProfileNudge() {
  const skipCount = parseInt(localStorage.getItem('profile_nudge_skip_count') || '0', 10);
  localStorage.setItem('profile_nudge_skip_count', String(skipCount + 1));
  localStorage.setItem('profile_nudge_last_skip', new Date().toISOString());
  closeOverlay('profile-nudge-overlay');
}


async function saveChapterRecord(ch, choiceSelected, hasReflection, hasRead, reflectionText) {
  const h = new Date().getHours();
  if (!currentUser) {

    const f = { totalDays: 1 };
    if (hasReflection) f.reflectionCount = 1;
    if (hasRead)       f.readCount       = 1;
    const _fl = statHourFlags(h);
    if (_fl.morning) f.morningCount = 1;
    if (_fl.night)   f.nightCount   = 1;
    if (isMakeupChapter(ch)) f.makeupCount  = 1;
    try { bumpLocalStats(f); } catch(e) { console.warn('Local stats error:', e); }
    return;
  }
  if (!stateBelongsToCurrentUser()) return;


  const uid = currentUser.uid;
  const statsInc = { totalDays: 1 };
  if (hasReflection) statsInc.reflectionCount = 1;
  if (hasRead)       statsInc.readCount       = 1;
  const _fl2 = statHourFlags(h);
  if (_fl2.morning) statsInc.morningCount = 1;
  if (_fl2.night)   statsInc.nightCount   = 1;
  if (isMakeupChapter(ch)) statsInc.makeupCount = 1;
  const entry = {
    key: chapterKey(ch), opId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: todayStr(), timeOfDay: getTimeOfDay(),
    choiceSelected: choiceSelected || '', hasReflection: !!hasReflection, hasRead: !!hasRead,
    statsInc, ts: Date.now(), tries: 0,
  };


  if (hasReflection && lastReflId && lastReflKey === chapterKey(ch)) entry.reflId = lastReflId;
  if (sessionMood) entry.mood = sessionMood;
  if (sessionInteract) entry.interact = sessionInteract;
  if (hasReflection && lastAiResponse) { entry.aiResponse = lastAiResponse; entry.aiIsFallback = lastAiIsFallback; }

  _writeChapterPending(uid, upsertChapterPending(_readChapterPending(uid), entry));
  const ok = await flushChapterPending({ quiet: true });
  if (!ok && currentUser?.uid === uid && _chapterInPhone(uid, entry.key)) {
    showToast('📱 今天的完成紀錄先存在這支手機，連上網會自動補上');
  }
}


const CHAPTER_SAVE_TIMEOUT_MS = 10000;


const _chMem = {}, _chGone = {};

const _refusedOne = e => ['permission-denied', 'invalid-argument'].includes(e && e.code);
function _phoneChapters(uid) {
  try { return parseChapterPending(localStorage.getItem(chapterPendingKey(uid))); } catch(e) { return []; }
}
function _readChapterPending(uid) {
  const mem = _chMem[uid] || [], gone = _chGone[uid] || [];
  return _phoneChapters(uid).filter(p => !gone.includes(p.opId) && !mem.some(m => m.key === p.key)).concat(mem);
}
function _writeChapterPending(uid, list) {

  const max = typeof CHAPTER_PENDING_MAX === 'number' ? CHAPTER_PENDING_MAX : 200, keep = list.slice(0, max), over = list.slice(max);
  try {
    if (keep.length) localStorage.setItem(chapterPendingKey(uid), JSON.stringify(keep));
    else localStorage.removeItem(chapterPendingKey(uid));
    _chMem[uid] = over; delete _chGone[uid];
    return !over.length;
  } catch(e) {
    const old = _phoneChapters(uid);
    _chMem[uid] = list.filter(p => !old.some(q => JSON.stringify(q) === JSON.stringify(p)));
    _chGone[uid] = old.filter(q => !list.some(p => p.opId === q.opId)).map(q => q.opId);
    return false;
  }
}

function _chapterInPhone(uid, key) {
  const p = _readChapterPending(uid).find(x => x.key === key);
  return !!p && _phoneChapters(uid).some(q => q.key === key && q.opId === p.opId);
}


function _writeChapterRecordTxn(uid, entry0) {
  const userRef = db.collection('users').doc(uid);
  const chRef = userRef.collection('chapters').doc(entry0.key);
  const inc = firebase.firestore.FieldValue.increment;

  let localText;
  if (entry0.reflId && entry0.reflectionText === undefined) {
    const lp = _readReflPending(uid).find(p => p.key === entry0.key && p.id === entry0.reflId);
    if (lp) localText = lp.text;
  }
  const txn = db.runTransaction(async tx => {
    const snap = await tx.get(chRef);
    let entry = entry0;
    if (localText !== undefined) entry = Object.assign({}, entry0, { reflectionText: localText });
    else if (entry0.reflId && entry0.reflectionText === undefined) {
      const rs = await tx.get(chRef.collection('reflections').doc(entry0.reflId));
      if (rs.exists && rs.data().reflectionText) entry = Object.assign({}, entry0, { reflectionText: rs.data().reflectionText });
    }
    const plan = planChapterWrite(snap.exists ? snap.data() : null, entry);
    if (plan.op === 'noop' && entry.hasReflection && !snap.data().reflectionText) return 'noop-notext';
    if (plan.op === 'noop' || plan.op === 'wait') return plan.op;
    if (plan.op === 'create') {
      tx.set(chRef, Object.assign({}, plan.chapterData, { completedAt: firebase.firestore.FieldValue.serverTimestamp() }));
    } else {
      tx.set(chRef, plan.chapterData, { merge: true });
    }
    const statsUpdates = {};
    Object.keys(plan.statsInc).forEach(k => { statsUpdates[k] = inc(plan.statsInc[k]); });
    if (Object.keys(statsUpdates).length) tx.set(userRef.collection('stats').doc('data'), statsUpdates, { merge: true });
    if (plan.profileInc) tx.set(userRef.collection('profile').doc('data'), { totalDays: inc(plan.profileInc) }, { merge: true });
    return plan.op;
  });
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), CHAPTER_SAVE_TIMEOUT_MS));
  return Promise.race([txn, timeout]);
}

let _chapterFlushing = null;
function flushChapterPending(opts) {
  if (_chapterFlushing) return _chapterFlushing.then(() => flushChapterPending(opts));
  _chapterFlushing = (async () => {
    const user = currentUser;
    if (!user) return false;
    await _ownerSettled;
    if (currentUser?.uid !== user.uid) return false;
    let sent = 0, allDone = true, refused = 0;
    for (const p of _readChapterPending(user.uid)) {
      if (currentUser?.uid !== user.uid) { allDone = false; break; }
      let op;
      try { op = await _writeChapterRecordTxn(user.uid, p); }
      catch(e) {
        console.warn('Chapter record resend error:', e);
        const list = _readChapterPending(user.uid).map(x => x.key === p.key && x.opId === p.opId ? Object.assign({}, x, { tries: (x.tries || 0) + 1 }) : x);
        _writeChapterPending(user.uid, list);
        allDone = false; if (_refusedOne(e) && ++refused < 3) continue; break;
      }
      if (op === 'wait') { allDone = false; continue; }
      refused = 0; _markSaved(user.uid, p.key, op);
      _writeChapterPending(user.uid, removeChapterPending(_readChapterPending(user.uid), p.key, p.opId));
      sent++;
    }
    if (sent && !(opts && opts.quiet)) showToast('☁️ 之前沒存上的完成紀錄已補上');
    return allDone;
  })().finally(() => { _chapterFlushing = null; scheduleResend(); renderSaveState(); });
  return _chapterFlushing;
}
window.addEventListener('online', () => flushChapterPending());

window.addEventListener('online', () => {
  if (currentUser && _worthKeeping(state) && stateBelongsToCurrentUser()) loadFromFirestore(currentUser.uid, { quiet: true });
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  flushChapterPending();
  if (_mainDirty) flushToFirestore();
});


async function initAchievements() {
  if (!currentUser) return;
  await _readAch();

  checkAchievements();
}
let _achRead = null;
async function _readAch() {
  const uid = currentUser.uid, seq = _authSeq;
  try {
    const ref = db.collection('users').doc(uid)
      .collection('achievements').doc('data');
    const doc = await ref.get();
    if (currentUser?.uid !== uid) return;
    if (doc.exists && doc.data().unlockedAt) {

      const cloud = doc.data().unlockedAt;
      Object.keys(cloud).forEach(k => { if (cloud[k]) unlockedAchievements[k] = cloud[k]; });
      _keepUnlocked();

      const lack = Object.keys(unlockedAchievements).filter(k => unlockedAchievements[k] && !cloud[k]);
      if (lack.length) saveUnlocked(lack);
    } else {
      if (stateBelongsToCurrentUser()) await ref.set({ unlockedAt: unlockedAchievements, progress: {} }, { merge: true });
    }
    if (seq === _authSeq && stateBelongsToCurrentUser() && !doc.metadata?.fromCache) _achRead = uid;
  } catch(e) { console.warn('Achievements init error:', e); }
}







function getBookProgress(book) { return bookProgress(book, state.completed); }
function booksCompleted() {
  return BOOKS.filter(b => getBookProgress(b).complete).length;
}
function itemCount() { return (state.items || []).length; }
function completedCount() { return Object.keys(state.completed || {}).length; }


let cachedStats = {};


const LOCAL_STATS_KEY = 'local_stats';




const LS_KEYS = ['bible_state','avatar_state','tut_done','ach_unlocked','local_stats',
  'has_submitted_feedback','last_seen_version','line_state','login_choice_made',
  'nt_finale_seen','profile_nudge_last_shown','profile_nudge_last_skip',
  'profile_nudge_skip_count','commit_ask_enabled','commit_slot','fontSize',
  'bible_state_owner','bible_state_nomerge','jr1:home'];


function loadLocalStats() { try { return JSON.parse(localStorage.getItem(LOCAL_STATS_KEY) || '{}'); } catch(e) { return {}; } }
function bumpLocalStats(fields) {
  const st = loadLocalStats();
  Object.keys(fields).forEach(k => { st[k] = (st[k] || 0) + fields[k]; });
  localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(st));
  cachedStats = st;
}
let _statsOf = null;
async function loadStats() {
  if (!currentUser) { _statsOf = null; cachedStats = loadLocalStats(); return; }
  const uid = currentUser.uid;
  if (_statsOf !== uid) { cachedStats = {}; _statsOf = uid; }
  try {
    const doc = await db.collection('users').doc(uid).collection('stats').doc('data').get();
    if (doc.exists && currentUser?.uid === uid) cachedStats = doc.data();
  } catch(e) {}
}


function devotionDays() { return totalDevotionDays(state.completed); }


const ACHIEVEMENTS = [

  {key:'first_step',name:'踏上旅程',desc:'完成第1次靈修',emoji:'👣',tier:'bronze',verse:'「只是你們要行道，不要單單聽道，自己欺哄自己。」',verseRef:'—— 雅各書 1:22',
   check:()=>completedCount()>=1,progress:()=>`${Math.min(completedCount(),1)}/1`},
  {key:'streak_3',name:'三日起步',desc:'累積靈修3天',emoji:'🔥',tier:'bronze',verse:'「因為，他的怒氣不過是轉眼之間；他的恩典乃是一生之久。」',verseRef:'—— 詩篇 30:5',
   check:()=>devotionDays()>=3,progress:()=>`${Math.min(devotionDays(),3)}/3`},
  {key:'total_10',name:'十日旅人',desc:'累計完成10天靈修',emoji:'🗺️',tier:'bronze',verse:'「你的話是我腳前的燈，是我路上的光。」',verseRef:'—— 詩篇 119:105',
   check:()=>completedCount()>=10,progress:()=>`${Math.min(completedCount(),10)}/10`},
  {key:'streak_7',name:'一週堅持',desc:'累積靈修7天',emoji:'🌟',tier:'silver',verse:'「只要你們在所信的道上恆心，根基穩固，堅定不移，不致被引動失去福音的盼望。」',verseRef:'—— 歌羅西書 1:23',
   check:()=>devotionDays()>=7,progress:()=>`${Math.min(devotionDays(),7)}/7`},
  {key:'streak_14',name:'兩週同行',desc:'累積靈修14天',emoji:'🌈',tier:'silver',verse:'「我們行善，不可喪志；若不灰心，到了時候就要收成。」',verseRef:'—— 加拉太書 6:9',
   check:()=>devotionDays()>=14,progress:()=>`${Math.min(devotionDays(),14)}/14`},
  {key:'total_30',name:'月行者',desc:'累計完成30天靈修',emoji:'⛰️',tier:'silver',verse:'「耶和華是我的牧者，我必不致缺乏。」',verseRef:'—— 詩篇 23:1',
   check:()=>completedCount()>=30,progress:()=>`${Math.min(completedCount(),30)}/30`},
  {key:'streak_30',name:'三十日挑戰',desc:'累積靈修30天',emoji:'💎',tier:'gold',verse:'「但忍耐也當成功，使你們成全、完備，毫無缺欠。」',verseRef:'—— 雅各書 1:4',
   check:()=>devotionDays()>=30,progress:()=>`${Math.min(devotionDays(),30)}/30`},
  {key:'total_100',name:'百日門徒',desc:'累計完成100天靈修',emoji:'👑',tier:'gold',verse:'「那美好的仗我已經打過了，當跑的路我已經跑盡了，所信的道我已經守住了。」',verseRef:'—— 提摩太後書 4:7',
   check:()=>completedCount()>=100,progress:()=>`${Math.min(completedCount(),100)}/100`},
  {key:'comeback',name:'重回羊圈',desc:'第1次補讀',emoji:'🐑',tier:'bronze',verse:'「你們中間誰有一百隻羊失去一隻，不把這九十九隻撇在曠野、去找那失去的羊，直到找著呢？」',verseRef:'—— 路加福音 15:4',
   check:()=>(cachedStats.makeupCount||0)>=1},

  {key:'first_read',name:'認真讀經',desc:'第1次讀完整章',emoji:'📖',tier:'bronze',verse:'「你們查考聖經，因你們以為內中有永生；給我作見證的就是這經。」',verseRef:'—— 約翰福音 5:39',
   check:()=>(cachedStats.readCount||0)>=1},
  {key:'first_reflection',name:'初次默想',desc:'第1次填寫默想',emoji:'💭',tier:'bronze',verse:'「惟喜愛耶和華的律法，晝夜思想，這人便為有福！」',verseRef:'—— 詩篇 1:2',
   check:()=>(cachedStats.reflectionCount||0)>=1},
  {key:'read_10',name:'讀經達人',desc:'累計讀完整章10次',emoji:'📚',tier:'silver',verse:'「聖經都是神所默示的，於教訓、督責、使人歸正、教導人學義都是有益的，叫屬神的人得以完全，預備行各樣的善事。」',verseRef:'—— 提摩太後書 3:16-17',
   check:()=>(cachedStats.readCount||0)>=10,progress:()=>`${Math.min(cachedStats.readCount||0,10)}/10`},
  {key:'reflect_10',name:'默想成習',desc:'累計填寫默想10次',emoji:'🙏',tier:'silver',verse:'「這些事你要殷勤去做，並要在此專心，使眾人看出你的長進來。」',verseRef:'—— 提摩太前書 4:15',
   check:()=>(cachedStats.reflectionCount||0)>=10,progress:()=>`${Math.min(cachedStats.reflectionCount||0,10)}/10`},
  {key:'read_30',name:'聖經行者',desc:'累計讀完整章30次',emoji:'🏅',tier:'gold',verse:'「少年人用甚麼潔淨他的行為呢？是要遵行你的話！」',verseRef:'—— 詩篇 119:9',
   check:()=>(cachedStats.readCount||0)>=30,progress:()=>`${Math.min(cachedStats.readCount||0,30)}/30`},
  {key:'reflect_30',name:'默想深耕',desc:'累計填寫默想30次',emoji:'🌾',tier:'gold',verse:'「耶和華啊，我仰望你！主－我的神啊，你必應允我！」',verseRef:'—— 詩篇 38:15',
   check:()=>(cachedStats.reflectionCount||0)>=30,progress:()=>`${Math.min(cachedStats.reflectionCount||0,30)}/30`},

  {key:'early_bird',name:'晨間靈修',desc:'累計5次清晨靈修',emoji:'🌅',tier:'silver',verse:'「我趁天未亮呼求；我仰望了你的言語。」',verseRef:'—— 詩篇 119:147',
   check:()=>(cachedStats.morningCount||0)>=5,progress:()=>`${Math.min(cachedStats.morningCount||0,5)}/5`},
  {key:'night_owl',name:'夜間守望',desc:'累計5次深夜靈修',emoji:'🌙',tier:'silver',verse:'「我想起我夜間的歌曲，捫心自問；我心裡也仔細省察。」',verseRef:'—— 詩篇 77:6',
   check:()=>(cachedStats.nightCount||0)>=5,progress:()=>`${Math.min(cachedStats.nightCount||0,5)}/5`},

  {key:'full_outfit',name:'全副武裝',desc:'同時裝備帽衣手背4部位',emoji:'🛡️',tier:'bronze',verse:'「所以要站穩了，用真理當作帶子束腰，用公義當作護心鏡遮胸，又用平安的福音當作預備走路的鞋穿在腳上。」',verseRef:'—— 以弗所書 6:14-15',
   check:()=>!!(state.hat&&state.body&&state.item&&state.bg)},
  {key:'wardrobe_20',name:'裝備收集家',desc:'收集20件裝備',emoji:'🎒',tier:'silver',verse:'「他心裡所願的，你已經賜給他；他嘴唇所求的，你未嘗不應允。」',verseRef:'—— 詩篇 21:2',
   check:()=>itemCount()>=20,progress:()=>`${Math.min(itemCount(),20)}/20`},
  {key:'wardrobe_50',name:'聖經博物館',desc:'收集50件裝備',emoji:'🏛️',tier:'gold',verse:'「深哉，神豐富的智慧和知識！他的判斷何其難測！他的蹤跡何其難尋！」',verseRef:'—— 羅馬書 11:33',
   check:()=>itemCount()>=50,progress:()=>`${Math.min(itemCount(),50)}/50`},
  {key:'wardrobe_80',name:'全裝甲勇士',desc:'收集80件裝備',emoji:'⚔️',tier:'gold',verse:'「要穿戴神所賜的全副軍裝，就能抵擋魔鬼的詭計。」',verseRef:'—— 以弗所書 6:11',
   check:()=>itemCount()>=80,progress:()=>`${Math.min(itemCount(),80)}/80`},


  {key:'first_share',retired:true,name:'分享祝福',desc:'第1次分享給小組',emoji:'📤',tier:'bronze',verse:'「你們的光也當這樣照在人前，叫他們看見你們的好行為，便將榮耀歸給你們在天上的父。」',verseRef:'—— 馬太福音 5:16'},
  {key:'share_10',retired:true,name:'福音使者',desc:'累計分享10次',emoji:'📢',tier:'silver',verse:'「報福音、傳喜信的人，他們的腳蹤何等佳美！」',verseRef:'—— 羅馬書 10:15'},
  {key:'first_feedback',name:'曠野之聲',desc:'第1次填寫回饋',emoji:'🏜️',tier:'bronze',verse:'「在曠野有人聲喊著說：預備主的道，修直他的路。」',verseRef:'—— 馬可福音 1:3',
   check:()=>!!localStorage.getItem('has_submitted_feedback')},

  {key:'library_1',name:'書架初亮',desc:'完走第1本書卷',emoji:'📕',tier:'silver',verse:'「要謹慎做這些物件，都要照著在山上指示你的樣式。」',verseRef:'—— 出埃及記 25:40',
   check:()=>booksCompleted()>=1,progress:()=>`${Math.min(booksCompleted(),1)}/1`},
  {key:'library_3',name:'三卷行者',desc:'完走3本書卷',emoji:'📚',tier:'gold',verse:'「少年人哪，我曾寫信給你們；因為你們剛強，神的道常存在你們心裡；你們也勝了那惡者。」',verseRef:'—— 約翰一書 2:14',
   check:()=>booksCompleted()>=3,progress:()=>`${Math.min(booksCompleted(),3)}/3`},
];


let unlockedAchievements = JSON.parse(localStorage.getItem('ach_unlocked') || '{}');


let _achKept = true;
const _achPending = {};
function _keepUnlocked() {
  try { localStorage.setItem('ach_unlocked', JSON.stringify(unlockedAchievements)); _achKept = true; } catch(e) { _achKept = false; }
}
function saveUnlocked(keys) {
  _keepUnlocked();
  if (!currentUser || !stateBelongsToCurrentUser()) return;
  const box = _achPending[currentUser.uid] = _achPending[currentUser.uid] || {};
  (keys || Object.keys(unlockedAchievements)).forEach(k => { box[k] = unlockedAchievements[k]; });
  flushAchPending();
}
async function flushAchPending() {
  const uid = currentUser?.uid, box = uid && _achPending[uid];
  if (!box || !Object.keys(box).length) return;
  const sent = Object.assign({}, box);
  try {
    await _withTimeout(_sendOnce(`ach|${uid}|${JSON.stringify(sent)}`, () => db.collection('users').doc(uid).collection('achievements').doc('data').set({ unlockedAt: sent }, { merge: true })), CHAPTER_SAVE_TIMEOUT_MS);
    Object.keys(sent).forEach(k => { if (box[k] === sent[k]) delete box[k]; });
  } catch(e) { console.warn('Achievements save error:', e); }
  scheduleResend(); renderSaveState();
}




let _saveWatch = null;
const _whoNow = () => currentUser ? currentUser.uid : 'guest';
function watchChapterSave(key, reflId) {
  const who = _whoNow();
  if (!_saveWatch || _saveWatch.who !== who) _saveWatch = { who, chapters: {}, saved: new Set(), noText: new Set(), checking: 0 };
  _saveWatch.chapters[key] = reflId || null;
}

function _markSaved(uid, key, op) { if (_saveWatch && _saveWatch.who === uid) (op === 'noop-notext' ? _saveWatch.noText : _saveWatch.saved).add(key); }
const _reflCloud = new Set();
const _reflOnCloud = (key, id) => _reflCloud.has(`${_whoNow()}|${key}|${id}`);
const _reflMemState = uid => (_reflMem[uid] || []).length ? 'unsaved' : _reflWas.size && _readReflPending(uid).some(p => _reflWas.has(p.id)) ? 'phone' : null;
function saveStateNow() {
  const w = _saveWatch;
  const mem = _reflMemState(_whoNow());
  if (!w || w.who !== _whoNow()) return mem;
  const phone = _localKept && !_ownerVolatile;
  if (!currentUser) return phone ? 'guest' : 'unsaved';
  const uid = w.who, got = new Set(), chQ = _readChapterPending(uid), rQ = _readReflPending(uid);
  for (const key of Object.keys(w.chapters)) {
    const id = w.chapters[key];
    got.add(_mainSaved.uid === uid && _mainSaved.keys.has(key) ? 'saved' : phone ? 'phone' : 'unsaved');

    got.add(chQ.some(p => p.key === key) ? (_chapterInPhone(uid, key) ? 'phone' : 'unsaved') : w.saved.has(key) ? 'saved' : w.noText.has(key) ? 'partial' : 'checking');
    if (id) got.add(rQ.some(p => p.key === key && p.id === id) ? 'phone' : _reflOnCloud(key, id) ? 'saved' : 'checking');
  }
  if (mem) got.add(mem);
  if (Object.keys(_achPending[uid] || {}).length) got.add(_achKept ? 'phone' : 'unsaved');
  if (w.checking) got.add('checking');
  return ['unsaved', 'phone', 'checking', 'partial', 'saved'].find(s => got.has(s)) || null;
}
const SAVE_TEXT = {
  unsaved: '⚠️ 還沒存好，先別關掉這一頁；現在關掉可能會不見。',
  phone: '📱 已存在這支手機，連上網會自動補上。',
  checking: '☁️ 正在存…',
  partial: '☁️ 進度和默想都存好了。有一章以前留下一筆沒有文字的紀錄，日記列表會先顯示那一筆。',
  saved: '☁️ 已存好',
  guest: '📱 靈修進度已存在這支手機。',
};
let _barWasOn = false, _barTimer = null, _saveTold = null;
function saveTextNow(s = saveStateNow()) {
  return (s ? SAVE_TEXT[s] : '') + (s === 'guest' && Object.values(_saveWatch.chapters).some(Boolean) ? '訪客寫的默想不會保存。' : '');
}
function renderSaveState() {
  const s = saveStateNow(), line = document.getElementById('save-state'), bar = document.getElementById('save-bar'), text = saveTextNow(s);
  if (line && (line.textContent !== text || line.dataset.s !== (s || ''))) { line.textContent = text; line.dataset.s = s || ''; line.hidden = !s; }
  if (s !== _saveTold) { _saveTold = s; if (typeof _tellHome === 'function') _tellHome('save'); }
  if (!bar) return;

  if (s === 'unsaved') { clearTimeout(_barTimer); _barTimer = null; bar.textContent = text; bar.dataset.s = s; bar.hidden = false; _barWasOn = true; }
  else if (_barWasOn && (s === 'saved' || s === 'partial' || s === 'phone' || s === 'guest')) {
    _barWasOn = false; bar.textContent = text; bar.dataset.s = s;
    _barTimer = setTimeout(() => { bar.hidden = true; }, 6000);
  } else if (!s) { bar.hidden = true; _barWasOn = false; }
}

async function _confirmWatched() {
  const w = _saveWatch, uid = currentUser?.uid;
  if (!w || w.who !== uid) return;
  const ch = db.collection('users').doc(uid).collection('chapters');
  for (const key of Object.keys(w.chapters)) {
    const id = w.chapters[key];
    try {
      if (!w.saved.has(key) && !w.noText.has(key) && !_readChapterPending(uid).some(p => p.key === key)) {
        const d = await _withTimeout(ch.doc(key).get({ source: 'server' }), CHAPTER_SAVE_TIMEOUT_MS);
        if (d.exists) _markSaved(uid, key, id && !d.data().reflectionText ? 'noop-notext' : '');
      }
      if (id && !_reflOnCloud(key, id) && !_readReflPending(uid).some(p => p.key === key && p.id === id)) {
        const d = await _withTimeout(ch.doc(key).collection('reflections').doc(id).get({ source: 'server' }), CHAPTER_SAVE_TIMEOUT_MS);
        if (d.exists) _reflCloud.add(`${uid}|${key}|${id}`);
      }
    } catch(e) { return; }
  }
}

let _resendTimer = null, _resendN = 0;
function _needResend() {
  const uid = currentUser?.uid;
  if (_driftHeld) return true;
  if (!uid) return false;
  if (_allReflPending(uid).length || _readChapterPending(uid).length || Object.keys(_achPending[uid] || {}).length) return true;
  return saveStateNow() === 'checking' && !_saveWatch.checking;
}
function scheduleResend() {
  if (!_needResend()) { clearTimeout(_resendTimer); _resendTimer = null; _resendN = 0; return; }
  if (_resendTimer) return;
  _resendTimer = setTimeout(async () => {
    try { await flushReflPending(); await flushChapterPending(); await flushAchPending(); await _confirmWatched(); }
    finally { _resendTimer = null; scheduleResend(); renderSaveState(); _checkDrift(); }
  }, _retryDelay(_resendN++));
}

function resendNow() {
  const all = async () => { await flushReflPending(); await flushChapterPending({ quiet: true }); await flushAchPending(); await flushToFirestore(); };
  return _withTimeout(all(), 8000).catch(() => {});
}

function _onlyInMemory() {
  if (Object.values(_chMem).some(l => l.length) || Object.values(_reflMem).some(l => l.length)) return true;
  if (!_achKept && Object.values(_achPending).some(b => Object.keys(b).length)) return true;
  const w = _saveWatch;
  return !_localKept && (_mainDirty || !!w && w.who !== 'guest' && Object.keys(w.chapters).some(k => !(_mainSaved.uid === w.who && _mainSaved.keys.has(k))));
}
let _driftHeld = false;
function _memToPhone() {
  Object.keys(_chMem).forEach(uid => { if (_chMem[uid].length) _writeChapterPending(uid, _readChapterPending(uid)); });
  Object.keys(_reflMem).forEach(_reflMemToPhone);
}
function reloadForOwner() {
  _memToPhone();
  if (_onlyInMemory()) { _driftHeld = true; _loginBusy('drift'); scheduleResend(); return; }
  location.reload();
}

function _checkDrift() {
  if (!_driftHeld) return;
  if (_ownerDrifted()) { _memToPhone(); if (!_onlyInMemory()) location.reload(); return; }
  if (_whoNow() !== _memOwner) return;
  _driftHeld = false; _loginBusy(null);
  if (!currentUser && !state.setup) showWelcomeScreen();
  if (currentUser) _runSettle(currentUser, ++_authSeq).then(() => { flushReflPending(); flushChapterPending(); flushAchPending(); });
  else _homeBack();
}

let achievementQueue = [];
let showingAchievement = false;

let _achHeld = false;
let _afterAch = false;
let _achConfettiDue = false;
function holdAchievements() { _achHeld = true; }
function releaseAchievements() {
  _achHeld = false;
  if (!showingAchievement) showNextAchievement();
}

function _pumpAfterAch() {
  if (!_afterAch || _achHeld || showingAchievement || achievementQueue.length || (_saveWatch && _saveWatch.checking)) return;
  _afterAch = false; _nudgeSoon();
}

function _nudgeSoon() { const who = _whoNow(); setTimeout(() => { if (who === _whoNow()) maybeShowProfileNudge(); }, 600); }

async function checkAchievements() {
  const who = _whoNow();
  await loadStats();
  if (who !== _whoNow()) return;
  const newlyUnlocked = [];
  for (const a of ACHIEVEMENTS) {
    if (unlockedAchievements[a.key]) continue;
    if (a.retired) continue;
    try {
      if (a.check()) {
        unlockedAchievements[a.key] = new Date().toISOString();
        newlyUnlocked.push(a);
      }
    } catch(e) {}
  }
  if (newlyUnlocked.length > 0) {
    saveUnlocked(newlyUnlocked.map(a => a.key));
    achievementQueue.push(...newlyUnlocked);
    if (!showingAchievement) showNextAchievement();
  }
}


function renderAchievementCard(got, isReview) {
  const list = [].concat(got), many = list.length > 1;
  const tierName = { bronze:'🥉 銅級', silver:'🥈 銀級', gold:'🥇 金級' };
  const reviewTag = isReview ? '<div style="font-size:calc(11px * var(--fs-k));color:var(--text-soft);margin-bottom:8px;letter-spacing:0.1em;">✨ 回顧解鎖時刻</div>' : '';
  document.getElementById('ach-unlock-content').innerHTML = `
    ${reviewTag}${many ? `<div class="ach-unlock-count">得到 ${list.length} 個成就</div>` : ''}
    ${list.map(a => `<div class="${many ? 'ach-unlock-many' : ''}">
    <div class="ach-unlock-emoji">${a.emoji}</div>
    <div class="ach-unlock-tier">${tierName[a.tier]}</div>
    <div class="ach-unlock-name">${a.name}</div>
    <div class="ach-unlock-desc">${a.desc}</div>
    <div class="ach-unlock-verse">${a.verse}<div class="ach-unlock-verse-ref">${a.verseRef}</div></div></div>`).join('')}
  `;



  const overlay = document.getElementById('ach-unlock-overlay');
  const modal = overlay.querySelector('.modal');
  void modal.offsetHeight;
  modal.scrollTop = 0;

  openOverlay('ach-unlock-overlay');
}

function showNextAchievement() {
  if (_achHeld || achievementQueue.length === 0) { showingAchievement = false; _pumpAfterAch(); return; }
  showingAchievement = true;
  const batch = achievementQueue.splice(0);
  renderAchievementCard(batch, false);
  for (const a of batch) track('achievement_unlocked', { key: a.key, tier: a.tier });

  if (document.getElementById('reward-overlay').classList.contains('show')) _achConfettiDue = true;
  else launchConfetti();

  const observer = new MutationObserver(() => {
    if (!document.getElementById('ach-unlock-overlay').classList.contains('show')) {
      observer.disconnect();
      setTimeout(showNextAchievement, 400);
    }
  });
  observer.observe(document.getElementById('ach-unlock-overlay'), { attributes: true, attributeFilter: ['class'] });
}

function reviewAchievement(key) {
  const a = ACHIEVEMENTS.find(x => x.key === key);
  if (!a || !unlockedAchievements[key]) return;

  track('achievement_review', { key: a.key, tier: a.tier });
  renderAchievementCard(a, true);
}






function renderTitleBar() {
  const el = document.getElementById('title-bar');
  const n = booksCompleted();
  const next = nextTitle(n);
  const cur = state.title ? `🏷️ ${state.title}` : '🏷️ 還沒有稱號';
  const tail = next ? `再 ${next.books - n} 卷成為「${next.name}」` : '已走遍全書 📜';
  el.innerHTML = `<span class="tb-cur">${cur}</span><span class="tb-sub">已完走 ${n} 卷 · ${tail}</span>`;
}

function renderBadgesPage() {
  const el = document.getElementById('ach-badges-page');
  const tiers = ['bronze','silver','gold'];
  const tierNames = { bronze:'🥉 銅級成就', silver:'🥈 銀級成就', gold:'🥇 金級成就' };
  let html = '';
  for (const tier of tiers) {
    const items = ACHIEVEMENTS.filter(a => a.tier === tier && (!a.retired || unlockedAchievements[a.key]));
    html += `<div style="font-size:calc(13px * var(--fs-k));font-weight:700;color:var(--text-soft);margin:12px 0 8px;">${tierNames[tier]}</div>`;
    html += '<div class="ach-grid">';
    for (const a of items) {
      const unlocked = !!unlockedAchievements[a.key];

      const showHidden = tier === 'gold' && !unlocked;
      const cls = `${a.tier} ${unlocked ? 'unlocked' : (showHidden ? 'hidden' : '')}`.trim();
      const date = unlocked ? new Date(unlockedAchievements[a.key]) : null;
      const dateStr = date ? `${date.getMonth()+1}/${date.getDate()}` : '';
      let progressHtml = '';
      if (!unlocked && !showHidden && a.progress) {
        try { progressHtml = `<div class="ach-progress">${a.progress()}</div>`; } catch(e) {}
      }
      const clickAttr = unlocked ? ` onclick="reviewAchievement('${a.key}')" style="cursor:pointer;"` : '';
      html += `<div class="ach-card ${cls}" title="${a.desc}"${clickAttr}>
        <div class="ach-emoji">${showHidden ? '❓' : a.emoji}</div>
        <div class="ach-name">${showHidden ? '???' : a.name}</div>
        ${showHidden ? '' : `<div class="ach-desc">${a.desc}</div>`}
        ${unlocked ? `<div class="ach-date">${dateStr} ✅</div>` : progressHtml}
      </div>`;
    }
    html += '</div>';
  }

  const total = ACHIEVEMENTS.filter(a => !a.retired || unlockedAchievements[a.key]).length;
  const done = ACHIEVEMENTS.filter(a => unlockedAchievements[a.key]).length;
  html = `<div style="text-align:center;font-size:calc(13px * var(--fs-k));color:var(--text-soft);margin-bottom:6px;">已解鎖 ${done} / ${total}</div>` + html;
  el.innerHTML = html;
}

function renderLibraryPage() {
  const el = document.getElementById('ach-library-page');
  let html = '<div class="bookshelf">';

  const PER_ROW = 6;
  for (let i = 0; i < BOOKS.length; i += PER_ROW) {
    const rowBooks = BOOKS.slice(i, i + PER_ROW);
    html += '<div class="shelf-row">';
    for (const book of rowBooks) {
      const prog = getBookProgress(book);
      const pct = Math.round(prog.done / prog.total * 100);
      const cls = prog.complete ? 'lit' : (prog.done > 0 ? 'progress' : 'locked');

      html += `<div class="book-spine ${cls}" onclick="openBookDetail('${book.key}')">
        ${prog.complete ? '<div class="spine-badge">🏅</div>' : ''}
        <div class="book-spine-emoji">${book.emoji}</div>
        <div class="book-spine-name">${book.name}</div>
        <div class="book-spine-pct">${prog.complete ? '完走' : (prog.done > 0 ? `${prog.done}/${prog.total}（${pct}%）` : '🔒')}</div>
        ${!prog.complete ? `<div class="book-spine-bar"><div class="book-spine-bar-fill" style="transform:translateX(-${100 - pct}%)"></div></div>` : ''}
      </div>`;
    }
    html += '</div>';
  }
  const done = BOOKS.filter(b => getBookProgress(b).complete).length;
  html += `<div class="shelf-summary">📖 已完走 ${done} / ${BOOKS.length} 卷</div>`;
  html += '</div>';
  el.innerHTML = html;
}


function openBookDetail(bookKey) {
  track('book_detail_open', { book: bookKey }); _sheetLook();
  renderBookDetail(bookKey);
  openOverlay('book-detail-overlay');
}
function renderBookDetail(bookKey) {
  const book = BOOKS.find(b => b.key === bookKey);
  if (!book) return;
  const titleEl = document.getElementById('bd-title');
  if (titleEl) titleEl.innerHTML = `<span class="sh-e">${escapeHtmlMyMsg(book.emoji)} </span>${escapeHtmlMyMsg(book.name)}`;
  const esc = escapeHtmlMyMsg;
  let html = '';







  const intro = (typeof BOOK_INTRO !== 'undefined' && BOOK_INTRO[bookKey]) || null;


  const isImgPath = v => /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(String(v).trim());
  const cover = intro && intro.cover && String(intro.cover).trim();
  if (cover) {
    html += isImgPath(cover)
      ? `<img class="bd-cover" src="${esc(cover)}" alt="${esc(book.name)} 封面">`
      : `<div class="bd-cover-emoji">${esc(cover)}</div>`;
  }


  const fillArr = v => Array.isArray(v) ? v.filter(x => x && String(x).trim()) : [];
  const fillStr = v => (v && String(v).trim()) ? String(v) : '';
  const summary = intro ? fillStr(intro.summary) : '';
  const listRows = intro ? [['怎麼分段', fillArr(intro.structure)], ['讀的時候會卡的地方', fillArr(intro.tips)]].filter(([, a]) => a.length) : [];
  const metaRows = intro ? [['作者', intro.author], ['時間', intro.time], ['地點', intro.place], ['主題', intro.theme], ['給誰', intro.audience]].filter(([, v]) => fillStr(v)) : [];
  if (summary || listRows.length || metaRows.length) {
    html += '<div class="bd-section"><div class="bd-section-title"><span class="sh-e">📜 </span>書卷導讀</div>';

    if (summary) html += `<div class="bd-intro-summary">${esc(summary)}</div>`;
    for (const [label, arr] of listRows) {
      html += `<div class="bd-intro-lbl">${label}</div>${arr.map(v => `<div class="bd-intro-item">${esc(v)}</div>`).join('')}`;
    }
    if (metaRows.length) {
      html += '<div class="bd-intro-meta">';
      for (const [label, val] of metaRows) html += `<div class="bd-intro-row"><span class="bd-label">${label}</span>${esc(val)}</div>`;
      html += '</div>';
    }
    html += '</div>';
  }


  const prog = getBookProgress(book);
  html += '<div class="bd-section"><div class="bd-section-title"><span class="sh-e">📑 </span>章節進度</div>';
  html += `<div class="bd-progress-text">已完成 ${prog.done} / ${prog.total} 章</div>`;
  html += '<div class="bd-chapter-grid">';
  book.entries.forEach((ch, i) => {
    const done = !!state.completed[chapterKey(ch)];
    html += `<div class="bd-chapter ${done ? 'done' : ''}">${done ? '✓' : (i + 1)}</div>`;
  });
  html += '</div></div>';



  if (typeof getChapterInfo === 'function' && Array.isArray(state.items)) {
    const owned = new Set(state.items.map(i => i.emoji + '|' + (i.name || '')));
    const gender = state.gender || 'n';
    const cells = [];
    book.entries.forEach(ch => {
      const data = getChapterInfo(ch);
      if (!data) return;
      for (const raw of [data.baseItem, data.bonusItem]) {
        const it = resolveItem(raw, gender);
        if (!it || !it.emoji) continue;
        const has = owned.has(it.emoji + '|' + (it.name || ''));
        cells.push(`<div class="bd-item ${has ? 'owned' : 'silhouette'}" title="${has ? esc(it.name) : '？'}"><span class="bd-item-emoji">${it.emoji}</span><span class="bd-item-name">${has ? esc(it.name) : '？？？'}</span></div>`);
      }
    });
    if (cells.length) {
      const got = cells.filter(c => c.includes('owned')).length;
      html += `<div class="bd-section"><div class="bd-section-title"><span class="sh-e">🎒 </span>這卷的裝備</div><div class="bd-progress-text">已收集 ${got} / ${cells.length} 件</div><div class="bd-item-grid">${cells.join('')}</div></div>`;
    }
  }






  const filled = v => !!(v && String(v).trim());
  const chars = (typeof CHARACTERS !== 'undefined') ? CHARACTERS : {};
  const entries = [];
  for (const cid in chars) {
    const c = chars[cid];
    if (!c || !c.periods || !filled(c.name)) continue;
    const ps = [];
    for (const pid in c.periods) {
      const p = c.periods[pid];
      if (p && p.book === bookKey && filled(p.title)) ps.push(p);
    }
    if (ps.length) entries.push({ c, ps });
  }
  if (entries.length) {
    html += '<div class="bd-section"><div class="bd-section-title"><span class="sh-e">👥 </span>人物冊</div>';
    for (const { c, ps } of entries) {
      html += `<div class="bd-char"><div class="bd-char-name">${esc(c.name)}</div>`;
      for (const p of ps) {
        const unlocked = !!(p.unlock && state.completed[chapterKey(p.unlock)]);
        const tag = unlocked ? '<span class="bd-lock-tag on">已解鎖</span>' : '<span class="bd-lock-tag off">未解鎖</span>';

        const avatar = (p.image && String(p.image).trim()) ? `<img class="bd-char-avatar" src="${esc(p.image)}" alt="${esc(c.name)}">` : '';
        html += `<div class="bd-period ${unlocked ? '' : 'locked'}">${avatar}<span class="bd-period-title">${esc(p.title)}</span>${tag}`;
        if (unlocked) {
          if (filled(p.desc)) html += `<div>${esc(p.desc)}</div>`;
          if (filled(p.ref)) html += `<div class="bd-period-ref">${esc(p.ref)}</div>`;
        } else {
          html += '<div>走到這卷的進度即可解鎖這段認識。</div>';
        }
        html += '</div>';
      }
      html += '</div>';
    }
    html += '</div>';
  }

  const body = document.getElementById('book-detail-body');
  body.innerHTML = html;
  if (typeof ContentStore !== 'undefined' && ContentStore.loadExtra && !ContentStore.extraReady()) {

    const note = document.createElement('div');
    note.setAttribute('role', 'status');
    note.textContent = '正在載入書卷導讀與人物冊…';
    body.prepend(note);
    ContentStore.loadExtra().then(result => {
      if (note.parentNode !== body || !document.getElementById('book-detail-overlay').classList.contains('show')) return;
      if (result.ok || ContentStore.extraReady()) {
        renderBookDetail(bookKey);
        return;
      }
      const retry = document.createElement('button');
      retry.className = 'sky-btn';
      retry.textContent = '暫時無法載入，再試一次';
      retry.onclick = () => renderBookDetail(bookKey);
      note.textContent = '';
      note.appendChild(retry);
    });
  }
}





let _appOpenFired = false;
auth.onAuthStateChanged(async user => {
  readerUnmount();
  homeUnmount('owner');
  const prevUser = currentUser;
  currentUser = user;
  updateAuthUI();
  if (typeof state === 'undefined') return;
  if (user) _lineLoginPending = false;
  const seq = ++_authSeq;
  if (_ownerDrifted()) { reloadForOwner(); return; }
  _wornDirty.clear(); _mainDirty = false; _lastSynced = ''; _driftHeld = false; _loginBusy(null);
  _dropCeremony();
  profileCache = null; renderGroupChip(); renderSaveState();
  _dropDiary(); _dropMessages(prevUser); _achRead = null;
  if (document.getElementById('profile-overlay')?.classList.contains('show')) closeOverlay('profile-overlay');
  if (!user) {

    const owner = getStateOwner();
    if (owner !== 'guest' && owner !== 'legacy') {
      if (!stashCurrentState(owner)) { _storageFull(); showWelcomeScreen(); return; }
      switchToOwner('guest');

      if (state.setup) { showMainAppScreen(); } else { showWelcomeScreen(); }
    } else if (owner === 'legacy') {
      setStateOwner('guest');
    }
    _homeBack();
    return;
  }
  await _runSettle(user, seq);
  if (seq !== _authSeq) return;
  flushReflPending();
  flushChapterPending();

  if (!_appOpenFired) {
    _appOpenFired = true;
    track('app_open', {});
  }


  if (!user.uid.startsWith('line:')) updateProfile();
  else loadProfileData();
  initAchievements();

  checkUnreadFeedback({ toast: true });
});

function _runSettle(user, seq) {
  let stuck = false;
  const settle = () => _settleOwnerForUser(user, seq).catch(e => {
    console.warn('Settle error:', e);
    if (seq !== _authSeq || !currentUser) return;
    try { if (state.setup) showMainAppScreen(); else showSetupScreen(); }
    catch (e2) { stuck = true; console.warn('Screen error:', e2); }
  });


  const waiting = typeof ContentStore !== 'undefined' && !ContentStore.available();
  if (waiting) _loginBusy('loading');
  const work = !waiting ? settle() : ContentStore.ready.then(r => {
    if (seq !== _authSeq) return;
    if (r.ok) return settle();
    stuck = true;
  });
  const p = work.then(() => { if (seq === _authSeq) { _loginBusy(stuck ? 'slow' : null); _homeBack(); } });
  _ownerSettled = p;
  return p;
}



let _busyAnswer = null, _busyFrom = null;

function _lockBehindBusy(on) { [...(document.body.children || [])].forEach(c => { if (c.id !== 'login-busy') c.inert = on; }); }
function _loginBusy(mode) {
  let el = document.getElementById('login-busy');
  if (_busyAnswer) { _busyAnswer(false); _busyAnswer = null; }
  if (!mode && _lineLoginPending) return Promise.resolve(false);
  if (!mode) { if (el) el.remove(); _lockBehindBusy(false); if (typeof _syncDialogs === 'function') _syncDialogs(); if (el && _busyFrom && _busyFrom.isConnected) _busyFrom.focus(); _busyFrom = null; return Promise.resolve(false); }
  if (!el) {
    el = document.createElement('div');
    el.id = 'login-busy';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.style.cssText = 'position:fixed;inset:0;z-index:600;background:#FFFDF8;display:flex;align-items:center;justify-content:center;padding:28px;text-align:center;outline:none;';
    el.tabIndex = -1;
    _busyFrom = document.activeElement === document.body ? null : document.activeElement;
    document.body.appendChild(el);
  }
  _lockBehindBusy(true);
  if (typeof homeReadingCheck === 'function') homeReadingCheck();
  setTimeout(() => { if (el.isConnected && !el.contains(document.activeElement)) el.focus(); }, 0);
  const txt = 'font-size:calc(15px * var(--fs-k));line-height:1.8;color:var(--text);';
  if (mode === 'loading') { el.innerHTML = `<div style="${txt}"><div style="font-size:calc(34px * var(--fs-k));">☁️</div>正在讀取你的進度…</div>`; return Promise.resolve(false); }
  if (mode === 'drift') {
    el.innerHTML = `<div style="${txt}max-width:320px;"><div style="font-size:calc(34px * var(--fs-k));">⚠️</div><b>另一個分頁換了帳號</b><br>這一頁還有上一個帳號剛完成、沒存好的進度或默想。<br>先在另一個分頁登入回原本的帳號，這一頁會接著存。<br>現在重新整理，沒存好的可能會不見。
      <button class="sky-btn" id="login-busy-reload" style="margin-top:16px;">不等了，重新整理</button></div>`;
    document.getElementById('login-busy-reload').onclick = () => { _memToPhone(); location.reload(); };
    return Promise.resolve(false);
  }
  if (mode === 'slow') {
    el.innerHTML = `<div style="${txt}max-width:320px;"><div style="font-size:calc(34px * var(--fs-k));">📶</div><b>登入比平常久</b><br>可以再等一下，或重新整理後再登入一次。<br>這支手機上的進度都還在。
      <button class="green-btn" id="login-busy-reload" style="margin-top:16px;">重新整理</button></div>`;
    document.getElementById('login-busy-reload').onclick = () => { if (!state.setup) localStorage.removeItem('login_choice_made'); location.reload(); };
    return Promise.resolve(false);
  }
  el.innerHTML = `<div style="${txt}max-width:320px;"><div style="font-size:calc(34px * var(--fs-k));">📶</div><b>暫時連不上雲端</b><br>要先讀到你的進度，才能完成登入。<br>這支手機上的進度都還在。
    <button class="green-btn" id="login-busy-retry" style="margin-top:16px;">再試一次</button><button class="sky-btn" id="login-busy-skip" style="margin-top:8px;">先不登入</button></div>`;
  return new Promise(resolve => {
    const answer = v => { _busyAnswer = null; resolve(v); };
    _busyAnswer = resolve;
    document.getElementById('login-busy-retry').onclick = () => answer(true);
    document.getElementById('login-busy-skip').onclick = () => answer(false);
  });
}

async function _askLoginRetry(live) {
  const again = await _loginBusy('failed');
  if (!live()) return false;
  if (again) { _loginBusy('loading'); return true; }
  await auth.signOut();
  if (!state.setup) _backToWelcome();
  return false;
}

function _hasProgress(d) {
  return !!d && (!!d.setup || Object.keys(d.completed || {}).length > 0 || (d.items || []).length > 0);
}

async function _settleOwnerForUser(user, seq) {
  const live = () => seq === _authSeq;
  if (_ownerDrifted()) { reloadForOwner(); return; }
  const owner = getStateOwner();
  let action = ownerAction(owner, user.uid);

  if ((action === 'fromGuest' || action === 'fromLegacy') && _worthKeeping((_readStash()[user.uid] || {}).state)) action = 'switch';
  if (action === 'same' && state.setup) {
    _homeBack();
    await loadFromFirestore(user.uid);
    return;
  }
  if (action === 'switch') {

    if (!stashCurrentState(owner)) { _storageFull(); await auth.signOut(); return; }
    switchToOwner(user.uid);

    document.getElementById('main-app').style.display = 'none';
  }
  _loginBusy('loading');
  if (action === 'same' || action === 'switch') {
    let r;

    do { r = await loadFromFirestore(user.uid); if (!live()) return; }
    while (r === 'error' && !state.setup && await _askLoginRetry(live));
    if (!live() || (r === 'error' && !state.setup)) return;
    if (state.setup) showMainAppScreen(); else showSetupScreen();
    return;
  }

  const fromLabel = action === 'fromLegacy' ? 'legacy' : 'guest';
  let doc = null;
  while (!doc) {

    try { doc = await _withTimeout(db.collection('users').doc(user.uid).get({ source: 'server' }), MAIN_DOC_TIMEOUT_MS); }
    catch(e) {
      console.warn('Post-auth Firestore load error:', e);
      if (!live() || !(await _askLoginRetry(live))) return;
    }
  }
  if (!live()) return;
  if (_ownerDrifted()) { reloadForOwner(); return; }
  if (doc.exists && _hasProgress(doc.data())) {

    if (!stashCurrentState(fromLabel)) { _storageFull(); await auth.signOut(); return; }
    switchToOwner(user.uid);
    const m = _mergeProgress(state, doc.data(), SYNC_FIELDS);
    SYNC_FIELDS.forEach(f => { if (m.state[f] !== undefined) state[f] = m.state[f]; });
    _persistLocal();
    await loadFromFirestore(user.uid);
    if (!live()) return;
    if (state.setup) showMainAppScreen(); else showSetupScreen();
  } else {

    const given = [..._readXpGiven].filter(k => k.startsWith('guest|')).map(k => k.slice(6));
    setStateOwner(user.uid);
    given.forEach(ch => { _readXpGiven.delete(`guest|${ch}`); _readXpGiven.add(`${user.uid}|${ch}`); });
    if (state.setup) { migrateRewardClaimed(); showMainAppScreen(); flushToFirestore(); }
    else showSetupScreen();
  }
}


if (new URLSearchParams(location.search).get('code') && localStorage.getItem('line_state')) { _lineLoginPending = true; _loginBusy('loading'); }




function loadState() {
  const s = _loadStateRaw();
  if (s.title === undefined) s.title = '';
  return s;
}
function _loadStateRaw() {
  return JSON.parse(localStorage.getItem('bible_state') || JSON.stringify({
    setup: false,
    name: '旅途中的信徒',
    gender: 'n',
    level: 1,
    xp: 10,
    streak: 0,
    hat: '',
    body: '🧑',
    item: '',
    bg: '🌿',
    title: '',
    items: [],
    completed: {},
    rewardClaimed: {},
    rewardClaimedMigrated: false
  }));
}


const GROW_FIELDS = ['completed','items','rewardClaimed','level','xp','streak'];
function _growWith(other) {
  if (!other) return;
  const m = _mergeProgress(state, Object.fromEntries(GROW_FIELDS.map(f => [f, other[f]])), GROW_FIELDS).state;
  GROW_FIELDS.forEach(f => { if (m[f] !== undefined) state[f] = m[f]; });
}
function _growWithStored() {
  if (_ownerDrifted()) return;
  try { _growWith(JSON.parse(localStorage.getItem('bible_state') || 'null')); } catch (e) {}
}

let _persistWarned = false;
function _persistLocal(opts) {
  if (_ownerDrifted()) return false;
  if (!(opts && opts.replace)) _growWithStored();
  try {
    localStorage.setItem('bible_state', JSON.stringify(state));
    if (_ownerVolatile) setStateOwner(_memOwner);
    _localKept = true;
    return true;
  } catch (e) {
    _localKept = false;
    if (!_persistWarned) { _persistWarned = true; _storageFull(); }
    return false;
  }
}
function saveState(opts) {
  if (_ownerDrifted()) { reloadForOwner(); return; }
  _persistLocal(opts);
  saveToFirestore();
}




function migrateRewardClaimed() {
  if (state.rewardClaimedMigrated) return;
  if (!state.rewardClaimed) state.rewardClaimed = {};
  Object.keys(state.completed || {}).forEach(key => {
    const owned = (state.items || []).some(i => chapterKey(i.chapter) === key);
    if (owned) state.rewardClaimed[key] = true;
  });
  state.rewardClaimedMigrated = true;
  saveState();
}

let state = loadState();
if (!state.rewardClaimed) state.rewardClaimed = {};



window.addEventListener('storage', e => {
  if (e.storageArea && e.storageArea !== localStorage) return;
  if (e.key === 'bible_state_owner') { readerUnmount(); homeUnmount('owner'); if (_driftHeld && !_ownerDrifted()) _checkDrift(); else reloadForOwner(); return; }

  const guest = ['guest', 'legacy'].includes(_memOwner);
  if (e.key === 'bible_state' && !e.newValue && guest && !_ownerDrifted()) { state = loadState(); state.rewardClaimed = state.rewardClaimed || {}; unlockedAchievements = {}; _reflDrafts.clear(); _reflDraftOwner = null; _chapterSession++; _finalizing = null; return; }
  if (e.key !== 'bible_state' || !e.newValue || _ownerDrifted()) return;
  try {
    const mine = state;
    state = loadState();
    if (!state.rewardClaimed) state.rewardClaimed = {};


    if (_driftHeld ? !guest : currentUser && stateBelongsToCurrentUser()) _growWith(mine);
    if (typeof renderAvatar === 'function' && document.getElementById('main-app')?.style.display !== 'none') {
      homeChanged('tab');
    }
    readerRefresh();
  } catch (err) { console.warn('storage sync error:', err); }
});



function todayStr() { return dateStr(new Date()); }



function isChapterDone(ch) { return isChapterDoneIn(ch, state.completed); }



function giveGenderItems(gender) {

  const items = typeof starterItems === 'function' ? starterItems(gender) : [];


  const hasStarter = state.items.some(i => i && i.chapter === 'starter');
  const seen = new Set(hasStarter ? state.items.map(i=>i.emoji) : []);
  items.forEach(item => {
    if (!seen.has(item.emoji)) {
      state.items.push(item);
      seen.add(item.emoji);
    }
  });
}


function aiEquipment() {
  return typeof verifiedItemVerse === 'function' ? equippedVerses(state) : [];
}



let selectedGender = 'n';

function selectGender(g) {
  selectedGender = g;
  ['m','f','n'].forEach(x => document.getElementById('gender-'+x).classList.toggle('sel', x===g));
}

function finishSetup() {
  const name = document.getElementById('setup-name').value.trim();
  if (!name) { document.getElementById('setup-name').focus(); return; }
  state.name = name;
  state.gender = selectedGender;
  state.body = selectedGender === 'f' ? '👩' : selectedGender === 'm' ? '🧔' : '🧑';
  state.setup = true;

  giveGenderItems(selectedGender);
  saveState();

  try { localStorage.setItem('last_seen_version', GAME_VERSION); } catch (e) {}
  document.getElementById('setup-screen').style.display = 'none';
  document.getElementById('main-app').style.display = 'block';
  initApp();
  if (!localStorage.getItem('tut_done') && !_tutByHome()) openTutorial('setup');
}


function showWelcomeScreen() {
  _entryLook();
  document.getElementById('welcome-screen').style.display = 'flex';
  document.getElementById('setup-screen').style.display = 'none';
  document.getElementById('main-app').style.display = 'none';
}
function showSetupScreen() {
  document.getElementById('welcome-screen').style.display = 'none';
  _entryLook();
  document.getElementById('setup-screen').style.display = 'flex';
  document.getElementById('main-app').style.display = 'none';
  selectGender('n');
}
function showMainAppScreen() {
  document.getElementById('welcome-screen').style.display = 'none';
  document.getElementById('setup-screen').style.display = 'none';
  document.getElementById('main-app').style.display = 'block';
  giveGenderItems(state.gender || 'n');
  saveState();
  initApp();
}


function chooseLineLogin() {
  localStorage.setItem('login_choice_made', '1');
  handleLineLoginClick();
}
function chooseGoogleLogin() {
  localStorage.setItem('login_choice_made', '1');
  auth.signInWithPopup(googleProvider).then(() => {
    track('login', { method: 'google', trigger: 'welcome' });
  }).catch(e => {
    console.warn('Google login error:', e);
    showToast('登入失敗，請再試一次');
    localStorage.removeItem('login_choice_made');
  });
}
function chooseGuestMode() {

  if (!currentUser && !['guest', 'legacy'].includes(getStateOwner())) { _storageFull(); return; }
  localStorage.setItem('login_choice_made', '1');
  track('login', { method: 'guest', trigger: 'welcome' });
  showSetupScreen();
}








function pickDefaultChapter(chapters) { return pickDefaultChapterFrom(chapters, state.completed); }
function getTodayChapter() { return todayChapterFor(todayStr(), state.completed); }



let selectedChapter = null;
let pendingChoice = null;
let choiceConfirmed = false;
let reflSubmitted = false;
let _reflEditStart = null;
let reflTimer = null;
let sessionChoice = null;
let sessionMood = null;
let _pendingChapterPick = null;
let _pendingMood = null;
let sessionHasRead = false;
let interactState = null;
let sessionInteract = null;

function initApp() {
  const page = document.getElementById('page-devotion');
  const newOwner = selectedChapter == null || _reflDraftOwner !== _draftOwnerNow();
  page.classList.toggle('chapter-empty', newOwner);
  const seq = ++_openSeq;
  const owner = _draftOwnerNow();

  if (document.getElementById('login-busy')) {
    const observer = new MutationObserver(() => {
      if (document.getElementById('login-busy')) return;
      observer.disconnect();
      if (seq === _openSeq && owner === _draftOwnerNow()) initApp();
    });
    observer.observe(document.body, { childList: true });
    return;
  }
  const waiting = typeof ContentStore !== 'undefined' && !ContentStore.available();
  document.getElementById('main-app').classList.toggle('index-pending', waiting);
  page.classList.toggle('index-pending', waiting);
  if (waiting) {
    chapterNotice('正在翻開這一章…');
    ContentStore.ready.then(result => {
      if (seq !== _openSeq || owner !== _draftOwnerNow()) return;
      if (result.ok) initApp();
      else chapterNotice('這章還沒載入，請再試一次', () => location.reload());
    });
    return;
  }
  chapterNotice();
  renderAvatar();

  calYear  = calToday.getFullYear();
  calMonth = calToday.getMonth();
  calWeek  = calWeekOfMonth(calYear, calMonth, calToday.getDate());
  const ds = calDateStr(calYear, calMonth, calToday.getDate());
  calSelectedDate = ds;
  renderCalendar();
  updateDayInfoBar(ds, calToday.getDate());
  renderCalEntry();
  renderAttendance();

  const todayCh = getTodayChapter();
  if (todayCh) {
    const opening = openChapter(todayCh);
    const initial = _openSeq;

    opening.then(status => {
      if (status !== 'stale' || !newOwner) return;
      const sameHome = () => initial === _openSeq && owner === _draftOwnerNow() && !_ownerDrifted() &&
        _finalizing == null && !document.getElementById('login-busy') &&
        document.getElementById('main-app').style.display !== 'none';
      if (!sameHome()) return;

      if (getChapter(todayCh)) openChapter(todayCh);
      else chapterNotice('這章還沒載入，請再試一次', () => {
        if (sameHome()) openChapter(todayCh);
      });
    });
  }
  homeSync();
}


let _calOpen = false;
function toggleCalendar(force) {
  _calOpen = force !== undefined ? !!force : !_calOpen;
  document.getElementById('cal-card').classList.toggle('collapsed', !_calOpen);
  document.body.classList.toggle('cal-open', _calOpen);
  renderCalEntry();

  if (_calOpen) requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('cal-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' })));
}
function renderCalEntry() {
  const main = document.getElementById('cal-entry-main'), sub = document.getElementById('cal-entry-sub');
  if (!main) return;
  if (_calOpen) { main.textContent = '收起日曆'; sub.textContent = ''; return; }
  const todayCh = getTodayChapter();
  const done = todayCh && isChapterDone(todayCh);
  main.textContent = done ? '今天完成了・補讀或看其他日期' : '補讀或看其他日期';
  sub.textContent = `${calToday.getMonth() + 1}/${calToday.getDate()} 今日：${todayCh ? chapterFull(todayCh) : '—'}`;
}


let _focusEnterAt = null, _focusRewarded = false;
function enterFocusMode(ch) {
  _focusEnterAt = Date.now(); _focusRewarded = false;
  track('focus_enter', { chapter: ch });
  document.body.classList.add('focus-mode');
  document.getElementById('focus-bar-ch').textContent = `📖 ${chapterFull(ch)}`;
  window.scrollTo({ top: 0 });
}
function exitFocusMode(opts) {
  readerUnmount();
  if (!document.body.classList.contains('focus-mode')) return;
  track('focus_exit', { chapter: selectedChapter, dwellSec: _focusEnterAt ? Math.round((Date.now() - _focusEnterAt) / 1000) : 0, completed: _focusRewarded });
  _focusEnterAt = null;
  const noScroll = !!(opts && opts.noScroll);
  document.body.classList.remove('focus-mode');
  refreshHome();
  if (!noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
}



function refreshHome() {
  readerRefresh();
  homeChanged('refresh');
}

const _homeListeners = new Set();
let _drawingHome = false, _nextHomeReason = null;

function onHomeChanged(fn) {
  _homeListeners.add(fn);
  return () => _homeListeners.delete(fn);
}

function homeChanged(reason) {

  for (let pass = 0; pass < 2; pass++) {
    const main = document.getElementById('main-app');
    if (!main || main.style.display === 'none' || document.getElementById('login-busy') || _ownerDrifted()) return;
    if (_drawingHome) { _nextHomeReason = reason; return; }
    _drawingHome = true;
    try {
      if (reason !== 'reset') _syncRefl();
      renderAvatar();
      renderCalendar();
      if (reason === 'refresh') {
        if (calSelectedDate) updateDayInfoBar(calSelectedDate, parseInt(calSelectedDate.split('-')[2], 10));
        renderCalEntry();
        renderAttendance();
      }
      for (const fn of [..._homeListeners]) {
        try { fn(reason); } catch (e) { console.error('[home]', e); }
      }
    } finally {
      _drawingHome = false;
      reason = _nextHomeReason;
      _nextHomeReason = null;
    }
    if (reason === null) return;
  }
}


function renderAttendance() {
  const pill = document.getElementById('streak-pill');
  if (!pill) return;
  const today = todayStr();
  const lit = Object.values(state.completed || {}).some(d => d === today);
  pill.classList.toggle('lit', lit);
  pill.title = lit ? '今天完成靈修了・累積靈修天數' : '累積靈修天數';
}

function renderRewardAttendance() {
  document.getElementById('rw-fire-sub').textContent = `累積靈修 ${devotionDays()} 天`;
  const book = bookOfChapter(selectedChapter);
  const p = book ? getBookProgress(book) : null;
  const el = document.getElementById('rw-book');
  if (!p) { el.style.display = 'none'; return; }
  el.style.display = '';
  el.innerHTML = `📖 ${book.name} 收集 ${p.done}/${p.total}<div class="rw-bar"><i id="rw-bar-fill" style="transform:translateX(-${100 - Math.round(Math.max(0, p.done - 1) / p.total * 100)}%)"></i></div>`;
  setTimeout(() => { const f = document.getElementById('rw-bar-fill'); if (f) f.style.transform = `translateX(-${100 - Math.round(p.done / p.total * 100)}%)`; }, 900);
  renderAttendance();
}

function renderAvatar() {
  document.getElementById('av-hat').textContent  = state.hat;
  document.getElementById('av-body').textContent = state.body;
  document.getElementById('av-item').textContent = state.item;

  const wrap = document.getElementById('av-wrap');
  if (state.bg && state.bg !== '🌿') {
    wrap.style.background = `linear-gradient(135deg, var(--sky), var(--sky-deep))`;
    let bgEl = document.getElementById('av-bg');
    if (!bgEl) {
      bgEl = document.createElement('span');
      bgEl.id = 'av-bg';
      bgEl.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:48px;opacity:0.18;border-radius:17px;overflow:hidden;pointer-events:none;';
      wrap.appendChild(bgEl);
    }
    bgEl.textContent = state.bg;
  } else {
    const bgEl = document.getElementById('av-bg');
    if (bgEl) bgEl.textContent = '';
  }
  ensureTitleItems();
  const nameEl = document.getElementById('av-name');
  nameEl.textContent = state.name;
  if (state.title) { const chip = document.createElement('span'); chip.className = 'av-title'; chip.textContent = state.title; nameEl.appendChild(chip); }
  document.getElementById('av-level').textContent = `Lv.${state.level}`;
  document.getElementById('streak-num').textContent = devotionDays();
  const pct = Math.min((state.xp/100)*100,100);
  document.getElementById('xp-fill').style.transform = `translateX(-${100 - pct}%)`;
  document.getElementById('xp-lbl').textContent = `${state.xp} / 100 XP`;


  const days = Math.max(devotionDays(), state.streak || 0);
  const unlocked = days >= 3;
  document.getElementById('wardrobe-btn').classList.toggle('show', unlocked);
  const hint = document.getElementById('unlock-hint');
  if (unlocked) { hint.classList.add('hidden'); }
  else {
    hint.classList.remove('hidden');
    const dots = document.getElementById('unlock-dots');
    dots.innerHTML = '';
    for (let i=0;i<3;i++) {
      const d = document.createElement('div');
      d.className = 'ul-dot'+(i<days?' on':'');
      dots.appendChild(d);
    }
  }
}



function ensureTitleItems() {
  if (!Array.isArray(state.items)) return;
  const should = titlesForBooks(booksCompleted());
  const has = new Set(state.items.filter(i => i && i.slot === 'title').map(i => i.name));
  const missing = should.filter(t => !has.has(t.name));
  if (!missing.length) return;
  missing.forEach(t => state.items.push(t));
  if (!state.title) { state.title = should[should.length - 1].name; if (currentUser) _wornDirty.add('title'); }
  saveState();
}





let guideStepOpen = false;
let readStepOpen = false;
let chapterReadDone = false;

function toggleGuideStep() {
  guideStepOpen = !guideStepOpen;

  if (guideStepOpen) { const g = getChapter(selectedChapter); track('guide_expand', { chapter: selectedChapter, hasHard: !!(g && Array.isArray(g.guide?.hard) && g.guide.hard.length) }); }
  document.getElementById('guide-content').classList.toggle('open', guideStepOpen);
  document.getElementById('step1-arrow').classList.toggle('open', guideStepOpen);
}

function toggleReadStep() {
  readStepOpen = !readStepOpen;
  document.getElementById('read-content').classList.toggle('open', readStepOpen);
  document.getElementById('step2-arrow').classList.toggle('open', readStepOpen);
}



const _readXpGiven = new Set();
function _readXpKey(ch) { const o = getStateOwner(); return `${o === 'legacy' ? 'guest' : o}|${chapterKey(ch)}`; }
function readXpAvailable(ch) { return !isChapterDone(ch) && !_readXpGiven.has(_readXpKey(ch)); }


function markAsRead(source) {
  if (chapterReadDone) return;
  sessionHasRead = true;
  track('read_chapter', { chapter: selectedChapter, source: source || 'bible_com' });
  const gain = readXpAvailable(selectedChapter);
  if (gain) {

    _readXpGiven.add(_readXpKey(selectedChapter));
    const _xpUp = applyXp(state.xp, state.level, 15);
    state.xp = _xpUp.xp; state.level = _xpUp.level;
    saveState();
    homeChanged('read');
  }
  _paintRead(gain);
}

function _paintRead(gain, back) {
  chapterReadDone = true;
  document.getElementById('step2-badge').classList.add('done');
  document.getElementById('step2-sub').textContent = gain ? '已完成閱讀 · 閱讀勳章獲得！' : '已記下這次閱讀';
  document.getElementById('step2-done').style.display = 'flex';
  const doneTitle = document.querySelector('.read-done-title'), doneSub = document.querySelector('.read-done-sub');
  if (doneTitle) doneTitle.textContent = gain ? '閱讀勳章已獲得！' : '已記下這次閱讀';
  if (doneSub) doneSub.textContent = gain ? '感謝你今天認真讀經 · +15 XP'
    : isChapterDone(selectedChapter) ? '這章已經完成，不再加 XP' : '這章的 +15 XP 已經領過了';

  const _fullBtn = document.querySelector('.read-full-btn');
  if (_fullBtn && !back) _fullBtn.style.display = 'none';
  const alreadyBtn = document.getElementById('read-already-btn'); if (alreadyBtn) alreadyBtn.style.display = 'none';
  document.getElementById('read-done-row').style.display = 'flex';
}

function renderGuide(data) {

  guideStepOpen = false;
  readStepOpen = false;
  chapterReadDone = false;
  document.getElementById('guide-content').classList.remove('open');
  document.getElementById('read-content').classList.remove('open');
  document.getElementById('step1-arrow').classList.remove('open');
  document.getElementById('step2-arrow').classList.remove('open');
  document.getElementById('step2-badge').classList.remove('done');
  document.getElementById('step2-done').style.display = 'none';
  document.getElementById('read-done-row').style.display = 'none';
  const readFullBtn = document.querySelector('.read-full-btn');
  if (readFullBtn) readFullBtn.style.display = 'flex';
  const alreadyNote = document.querySelector('#read-already-btn small');
  if (alreadyNote) alreadyNote.textContent = readXpAvailable(data.chapter) ? '若已透過其他方式讀完這章，可點此領取獎勵（+15 XP）'
    : isChapterDone(data.chapter) ? '這章已經完成，按了只做記號，不再加 XP' : '這章的 +15 XP 已經領過了，按了只做記號';
  const alreadyBtn0 = document.getElementById('read-already-btn');
  if (alreadyBtn0) alreadyBtn0.style.display = '';

  const steps = document.getElementById('reading-steps');

  if (!data.guide) {

    steps.innerHTML = `<div class="step-divider-line"></div>
      <a id="bible-link" href="${BIBLE_LINKS[data.chapter]||'#'}" target="_blank" class="read-full-btn" style="margin-top:4px;">
        📖 閱讀完整章節
        <span class="read-time-tag">${data.readTime ? `約${data.readTime}分鐘 →` : '前往閱讀 →'}</span>
      </a>`;
    return;
  }


  document.getElementById('read-time-tag').textContent = `約${data.readTime || 5}分鐘 →`;
  document.getElementById('step2-sub').textContent = `前往 Bible.com 閱讀 · 約${data.readTime || 5}分鐘`;
  document.getElementById('step1-sub').textContent = `章節大綱，幫助理解脈絡 · 約2分鐘`;



  const hardList = Array.isArray(data.guide.hard) ? data.guide.hard.filter(h => h && String(h).trim()) : [];


  const hardHtml = hardList.length
    ? `<details class="guide-fold"><summary>讀的時候可能卡住的地方<span class="guide-fold-n">${hardList.length}</span></summary><div class="guide-fold-body">${hardList.map(h => `<div class="guide-hard-row">${h}</div>`).join('')}</div></details>`
    : '';

  const guideBook = bookOfChapter(data.chapter);
  const bookLinkHtml = guideBook
    ? `<div class="guide-book-link" onclick="openBookDetail('${guideBook.key}')">📚 這章讀起來吃力？先認識《${guideBook.name}》 →</div>`
    : '';



  const outline = data.guide.outline.map(o =>
    `<div class="guide-ol-row${String(o.text).includes('✦') ? ' guide-ol-hi' : ''}"><span class="guide-ol-nodes">${o.nodes}</span><span>${o.text}</span></div>`
  ).join('');

  document.getElementById('guide-inner').innerHTML = `
    <div class="guide-intro-text">${data.guide.intro}</div>
    <div class="guide-focus-box"><div class="guide-focus-lbl">今天看這裡</div>${data.guide.focus}</div>
    <details class="guide-fold"><summary>本章段落大綱<span class="guide-fold-n">${data.guide.outline.length}</span></summary><div class="guide-fold-body">${outline}</div></details>
    ${hardHtml}
    ${bookLinkHtml}`;


  setTimeout(() => {
    guideStepOpen = true;
    document.getElementById('guide-content').classList.add('open');
    document.getElementById('step1-arrow').classList.add('open');
  }, 300);
}

const calToday = new Date();
let calYear  = calToday.getFullYear();
let calMonth = calToday.getMonth();
let calWeek  = 0;
let calSelectedDate = null;



function calIsToday(y, m, d) {
  return y===calToday.getFullYear() && m===calToday.getMonth() && d===calToday.getDate();
}

function renderCalendar() {
  renderCalHeader();
  renderCalWeekTabs();
  renderCalGrid();
}

function renderCalHeader() {
  document.getElementById('cal-month-title').textContent = `${calYear}年 ${calMonth+1}月 ▾`;
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth+1, 0).getDate();
  const ws = calWeek * 7 - firstDay + 1;
  const we = ws + 6;
  const cs = Math.max(1, ws), ce = Math.min(daysInMonth, we);
  document.getElementById('cal-week-sub').textContent = `第${calWeek+1}週 · ${calMonth+1}/${cs} - ${calMonth+1}/${ce}`;
}

function renderCalWeekTabs() {
  const tabs = document.getElementById('cal-week-tabs');
  const total = calWeeksInMonth(calYear, calMonth);
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth+1, 0).getDate();
  tabs.innerHTML = '';
  for (let w = 0; w < total; w++) {
    const ws = w*7 - firstDay + 1;
    const we = ws + 6;
    const cs = Math.max(1,ws), ce = Math.min(daysInMonth,we);
    const btn = document.createElement('button');
    btn.className = 'week-tab' + (w===calWeek?' active':'');
    btn.textContent = `${calMonth+1}/${cs}-${ce}`;
    btn.onclick = () => { calWeek = w; renderCalendar(); };
    tabs.appendChild(btn);
  }
}

function renderCalGrid() {
  const grid = document.getElementById('cal-grid');
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth+1, 0).getDate();
  const weekStart = calWeek * 7;
  grid.innerHTML = '';
  for (let pos = weekStart; pos <= weekStart+6; pos++) {
    const d = pos - firstDay + 1;
    const cell = document.createElement('div');
    if (d < 1 || d > daysInMonth) {
      cell.className = 'cal-day empty';
    } else {
      const ds = calDateStr(calYear, calMonth, d);
      const chapters = getScheduleChapters(ds);
      const availChapters = chapters.filter(c => getChapterInfo(c));
      const hasContent = availChapters.length > 0;
      const doneCount = availChapters.filter(c => isChapterDone(c)).length;
      const allDone = hasContent && doneCount === availChapters.length;
      const partialDone = hasContent && doneCount > 0 && doneCount < availChapters.length;
      const todayFlag = calIsToday(calYear, calMonth, d);
      const sel = calSelectedDate === ds;
      let cls = 'cal-day';
      if (sel) cls += ' cal-selected';
      else if (allDone) cls += ' cal-done';
      else if (partialDone) cls += ' cal-partial';
      else if (todayFlag) cls += ' cal-today';
      cell.className = cls;
      cell.onclick = () => calSelectDay(ds, d);
      let inner = todayFlag && !sel ? '<div class="today-tag">今日</div>' : '';

      if (availChapters.length >= 2 && !allDone) {
        inner += `<div class="cal-partial-badge">${doneCount}/${availChapters.length}</div>`;
      }
      inner += `<div class="cal-day-num">${d}</div>`;
      if (chapters.length > 0 && hasContent) {

        const lbl = availChapters.length >= 2 ? '合併日' : chapterLabel(availChapters[0]);
        inner += `<div class="cal-day-ch${lbl.length > 3 ? ' long' : ''}">${lbl}</div>`;
      } else if (chapters.length > 0 && !hasContent) {
        inner += `<div class="cal-day-ch" style="color:var(--text-soft);opacity:.5;">🔜</div>`;
      }
      inner += '<div class="cal-dot"></div>';
      cell.innerHTML = inner;
    }
    grid.appendChild(cell);
  }
}

function calSelectDay(ds, d) {
  calSelectedDate = ds;
  renderCalGrid();
  updateDayInfoBar(ds, d);
}


const SINGLE_DAY_BAR_HTML = `
  <div class="day-info-icon" id="day-info-icon">📖</div>
  <div style="flex:1;">
    <div class="day-info-date" id="day-info-date"></div>
    <div class="day-info-chapter" id="day-info-chapter"></div>
    <div class="day-info-status" id="day-info-status"></div>
  </div>
  <button class="day-info-btn" id="day-info-btn" onclick="confirmDaySelection()">開始靈修</button>
`;


let _dayBarDate = null;
function updateDayInfoBar(ds, d) {
  readerDay(ds);
  _dayBarDate = ds;
  renderDayInfoBar(ds, d);
  syncDayMismatch();
}




function syncDayMismatch() {
  const page = document.getElementById('page-devotion');
  const note = document.getElementById('day-mismatch-note');
  if (!page || !note) return;
  const avail = _dayBarDate ? getScheduleChapters(_dayBarDate).filter(c => getChapterInfo(c)) : [];
  const on = dayContentMismatch(avail, selectedChapter);
  page.classList.toggle('day-mismatch', on);
  if (!on) { note.textContent = ''; return; }
  const btn = document.getElementById('day-info-btn');
  const how = avail.length >= 2 || !btn
    ? '點上面其中一章，就會打開。'
    : `按上面的「${btn.textContent.trim()}」，就會打開${chapterFull(avail[0])}。`;
  const backDate = findScheduleDate(selectedChapter);
  const back = backDate ? `想回到${chapterFull(selectedChapter)}，點回日曆上的 ${parseInt(backDate.split('-')[1], 10)}月${parseInt(backDate.split('-')[2], 10)}日。` : '';
  note.textContent = `下面的內容先收起來了：它是${chapterFull(selectedChapter)}，不是這一天的。${how}${back}`;
}
function renderDayInfoBar(ds, d) {
  if (_openingDate !== ds) { ++_openSeq; _openingDate = ds; chapterNotice(); }
  const bar = document.getElementById('day-info-bar');
  const chapters = getScheduleChapters(ds);
  const availChapters = chapters.filter(c => getChapterInfo(c));
  const todayFlag = calIsToday(calYear, calMonth, d);
  const isFuture = new Date(calYear, calMonth, d) > new Date(calToday.getFullYear(), calToday.getMonth(), calToday.getDate());
  const weekdays = ['日','一','二','三','四','五','六'];
  const wd = new Date(calYear, calMonth, d).getDay();
  const dateLabel = todayFlag ? `今天 · ${calMonth+1}月${d}日（${weekdays[wd]}）` : `${calMonth+1}月${d}日（${weekdays[wd]}）`;


  if (availChapters.length >= 2) {
    bar.classList.add('merged');
    const cardsHtml = availChapters.map(c => {
      const data = getChapterInfo(c);
      const done = isChapterDone(c);
      return `
        <div class="merged-day-card ${done ? 'done' : ''}" onclick="selectMergedDayChapter('${c}')">
          <div class="merged-day-card-emoji">${data.sceneEmoji}</div>
          <div class="merged-day-card-name">${chapterFull(c)}</div>
          <div class="merged-day-card-status">${done ? '✅ 已完成' : (isFuture ? '📖 提前' : '未完成')}</div>
        </div>`;
    }).join('');
    bar.innerHTML = `
      <div class="merged-day-header">
        <div class="day-info-date">${dateLabel}</div>
        <div class="merged-day-hint">📖 合併日 · 任一章開始都可以</div>
      </div>
      <div class="merged-day-cards">${cardsHtml}</div>
    `;
    return;
  }


  if (bar.classList.contains('merged')) {
    bar.classList.remove('merged');
    bar.innerHTML = SINGLE_DAY_BAR_HTML;
  }
  const ch = availChapters[0] || chapters[0];
  const chapterData = ch ? getChapterInfo(ch) : null;
  const hasContent = !!chapterData;
  const done = hasContent ? isChapterDone(ch) : false;

  document.getElementById('day-info-date').textContent = dateLabel;
  const btn = document.getElementById('day-info-btn');
  const statusEl = document.getElementById('day-info-status');

  if (chapters.length === 0) {

    document.getElementById('day-info-icon').textContent = '—';
    document.getElementById('day-info-chapter').textContent = '本日無讀經進度';
    statusEl.textContent = '';
    statusEl.className = 'day-info-status';
    btn.textContent = '開始靈修';
    btn.disabled = true;
  } else if (!hasContent) {

    document.getElementById('day-info-icon').textContent = '🔜';
    document.getElementById('day-info-chapter').textContent = chapterFull(ch);
    statusEl.textContent = '⏳ 遊戲內容準備中，敬請期待';
    statusEl.className = 'day-info-status';
    statusEl.style.color = 'var(--text-soft)';
    btn.textContent = '內容更新中';
    btn.disabled = true;
  } else if (done) {
    document.getElementById('day-info-icon').textContent = '📖';
    document.getElementById('day-info-chapter').textContent = chapterFull(ch);
    statusEl.textContent = '✅ 已完成靈修';
    statusEl.className = 'day-info-status done';
    statusEl.style.color = '';
    btn.textContent = '重新閱讀';
    btn.disabled = false;
  } else if (isFuture) {
    document.getElementById('day-info-icon').textContent = '📖';
    document.getElementById('day-info-chapter').textContent = chapterFull(ch);
    statusEl.textContent = '📖 提前靈修';
    statusEl.className = 'day-info-status preview';
    statusEl.style.color = '';
    btn.textContent = '提前靈修';
    btn.disabled = false;
  } else if (todayFlag) {
    document.getElementById('day-info-icon').textContent = '📖';
    document.getElementById('day-info-chapter').textContent = chapterFull(ch);
    statusEl.textContent = '今日讀經・尚未完成';
    statusEl.className = 'day-info-status todo';
    statusEl.style.color = '';
    btn.textContent = '開始靈修';
    btn.disabled = false;
  } else {
    document.getElementById('day-info-icon').textContent = '📖';
    document.getElementById('day-info-chapter').textContent = chapterFull(ch);
    statusEl.textContent = '📚 補讀・尚未完成';
    statusEl.className = 'day-info-status todo';
    statusEl.style.color = '';
    btn.textContent = '補讀';
    btn.disabled = false;
  }
}


function selectMergedDayChapter(ch) {

  _pendingChapterPick = ch;
  openOverlay('mood-overlay');
}


function proceedToChapter() {
  const pick = _pendingChapterPick;
  _pendingChapterPick = null;
  if (!pick) return;
  const mood = _pendingMood;
  _pendingMood = null;
  return openChapter(pick, () => {
    sessionMood = mood;
    enterFocusMode(pick);
    const session = _chapterSession, trial = _rd.c;
    setTimeout(() => {
      if (session !== _chapterSession || !document.body.classList.contains('focus-mode')) return;
      if (trial) return _rdTo('reader-entry');
      document.querySelector('.verse-card').scrollIntoView({behavior:'smooth', block:'start'});
    }, 200);
  });
}
function pickMood(mood) {
  _pendingMood = mood;
  closeOverlay('mood-overlay');
  proceedToChapter();
}
function skipMood() {
  _pendingMood = null;
  closeOverlay('mood-overlay');
  proceedToChapter();
}

function confirmDaySelection() {
  if (!calSelectedDate) return;
  const chapters = getScheduleChapters(calSelectedDate);
  const availChapters = chapters.filter(c => getChapterInfo(c));
  if (availChapters.length === 0) return;


  const pick = pickDefaultChapter(availChapters);
  if (!pick) return;

  _pendingChapterPick = pick;
  openOverlay('mood-overlay');
}

function calChangeMonth(dir) {
  calMonth += dir;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  if (calMonth > 11) { calMonth = 0; calYear++; }
  calWeek = 0;
  calSelectedDate = null;
  renderCalendar();
}


function calShowChapter(ch) {
  const has = d => !!d && getScheduleChapters(d).some(c => chapterKey(c) === chapterKey(ch));
  const ds = has(_dayBarDate) ? null : Object.keys(SCHEDULE).find(has);
  if (!ds) return;
  const [y, m, d] = ds.split('-').map(Number);
  calYear = y; calMonth = m - 1; calWeek = calWeekOfMonth(y, m - 1, d);
  calSelectedDate = ds;
  renderCalendar();
  updateDayInfoBar(ds, d);
}

function calGoToday() {
  calYear = calToday.getFullYear();
  calMonth = calToday.getMonth();
  calWeek = calWeekOfMonth(calYear, calMonth, calToday.getDate());
  const ds = calDateStr(calYear, calMonth, calToday.getDate());
  calSelectedDate = ds;
  renderCalendar();
  updateDayInfoBar(ds, calToday.getDate());
}

function openMonthPicker() {
  document.getElementById('picker-year-title').textContent = `${calYear}年`;
  const months = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
  document.getElementById('month-grid-picker').innerHTML = months.map((m,i) =>
    `<div class="month-item${i===calMonth?' active':''}" onclick="calSelectMonth(${i})">${m}</div>`
  ).join('');
  openOverlay('month-picker-overlay');
}

function calSelectMonth(m) {
  calMonth = m; calWeek = 0; calSelectedDate = null;
  closeMonthPicker();
  renderCalendar();
}

function closeMonthPicker() {
  closeOverlay('month-picker-overlay');
}


function renderChapterGrid() { renderCalendar(); }







const _reflDrafts = new Map();
const _reflLate = new Map();
let _openUndone = false;
let _reflDraftOwner = null;


const _sessKept = new Map();
function _keepSession() {
  const key = chapterKey(selectedChapter);
  if (isChapterDone(selectedChapter) || !(sessionChoice || sessionInteract || sessionMood || sessionHasRead || _reflWrote)) { _sessKept.delete(key); return; }
  _sessKept.set(key, { choice: sessionChoice, interact: sessionInteract, ia: sessionInteract ? interactState : null, mood: sessionMood, read: sessionHasRead, wrote: _reflWrote });
}
const _draftOwnerNow = () => { const o = getStateOwner(); return o === 'legacy' ? 'guest' : o; };
function keepReflDraft() {
  if (_reflDraftOwner !== _draftOwnerNow()) { _reflDrafts.clear(); _reflVersions.clear(); _sessKept.clear(); _reflLate.clear(); return; }
  _keepSession();
  if (typeof _saveLate === 'function') _saveLate();
  const key = chapterKey(selectedChapter), text = document.getElementById('refl-text').value;
  if (!text.trim() && _reflLate.has(key)) _reflLate.get(key).hide = true;
  if (text.trim() && !isChapterDone(selectedChapter)) _reflDrafts.set(key, text);
  else _reflDrafts.delete(key);
}
function restoreReflDraft() {
  _reflDraftOwner = _draftOwnerNow();
  const key = chapterKey(selectedChapter), done = isChapterDone(selectedChapter), draft = _reflDrafts.get(key), late = _reflLate.get(key);
  document.getElementById('refl-text').value = draft || (done && late && !late.hide ? late.raw : '');
  _openUndone = !done;

  if (done && (draft || (late && late.bad)) && typeof _saveLate === 'function') {
    _openUndone = true; _saveLate(); _openUndone = false;
  }
  _lockRefl();
}


function _lockRefl() {
  const ta = document.getElementById('refl-text'), card = document.getElementById('refl-card'), note = document.getElementById('refl-locked-note');
  const has = !!ta.value.trim(), idle = !has && !_reflWrote && !reflSubmitted && _reflEditStart == null && document.activeElement !== ta && !document.body.classList.contains('home-new');
  const on = isChapterDone(selectedChapter) && (!_openUndone || idle);
  ta.readOnly = on;
  if (!card || !note) return;
  card.classList.toggle('refl-locked', on);
  card.classList.toggle('refl-empty', on && !has);
  note.hidden = !on;
  note.textContent = !on ? '' : !has ? '這章已完成，默想不能再補寫。'
    : '這章已完成，這裡的字不能再改。' + (currentUser ? '' : '訪客寫的默想不會保存，想留著請在離開這頁前複製。');
}

function _syncRefl() {
  if (selectedChapter == null || _finalizing != null || _reflDraftOwner === null || _reflDraftOwner !== _draftOwnerNow()) return;
  if (isChapterDone(selectedChapter) || !document.getElementById('refl-text').readOnly) return _lockRefl();
  _reflDraftOwner = null;
  selectChapter(selectedChapter);
  if (_homeRun?.page) _homeRun.actions.leaveReading('back');
}
let _chapterSession = 0;
function resetSessionState() {
  _chapterSession++;
  pendingChoice = null;
  choiceConfirmed = false;
  reflSubmitted = false; _reflWrote = false; _reflShown = false; _reflSentText = null; _claimEls.forEach(e => e.remove()); _claimEls = [];
  lastReflId = null; lastReflKey = null;
  lastAiResponse = ''; lastAiIsFallback = false;
  sessionChoice = null;
  sessionHasRead = false;
  sessionMood = null;
  _reflEditStart = null;
  interactState = null; sessionInteract = null;
  const _ia = document.getElementById('interact-container'); if (_ia) { _ia.hidden = true; _ia.innerHTML = ''; }
  document.getElementById('refl-text').value = ''; document.getElementById('refl-text').readOnly = false;
  document.getElementById('ai-resp').classList.remove('show');
  document.getElementById('choice-feedback').style.display = 'none';
}


let _openSeq = 0, _openingDate = null;
function chapterNotice(message = '', retry) {
  const note = document.getElementById('chapter-load');
  if (!note) return;
  note.hidden = !message;
  note.querySelector('span').textContent = message;
  const button = note.querySelector('button');
  button.hidden = !retry;
  button.onclick = retry || null;
}

async function openChapter(ch, after) {
  if (_finalizing != null || document.getElementById('login-busy')) return 'stale';

  if (_ownerDrifted()) { _ownerToast(); return 'stale'; }
  const request = ++_openSeq, authSeq = _authSeq, owner = getStateOwner();
  const date = _dayBarDate, session = _chapterSession;
  const live = () => {
    if (request !== _openSeq || date !== _dayBarDate || session !== _chapterSession ||
      authSeq !== _authSeq || _finalizing != null || document.getElementById('login-busy')) return false;
    if (_ownerDrifted()) { _ownerToast(); return false; }
    return owner === getStateOwner();
  };
  chapterNotice();
  if (!getChapterInfo(ch)) return 'none';
  if (!getChapter(ch)) {
    chapterNotice('正在翻開這一章…');
    const result = await ContentStore.load(ch);
    if (!live()) {
      if (request === _openSeq) chapterNotice();
      return 'stale';
    }
    if (!result.ok || !getChapter(ch)) {
      chapterNotice('這章還沒載入，請再試一次', () => {
        if (live()) openChapter(ch, after);
      });
      return 'failed';
    }
  }
  chapterNotice();
  selectChapter(ch);
  document.getElementById('page-devotion').classList.remove('chapter-empty');
  if (after) after();
  if (typeof ContentStore !== 'undefined') ContentStore.deferExtra?.();
  return 'opened';
}

function selectChapter(ch) {

  const data = getChapter(ch);
  if (!data) return;
  keepReflDraft();
  resetSessionState();



  ch = data.chapter;
  selectedChapter = ch;
  restoreReflDraft();
  syncDayMismatch();
  if (typeof homeReadingCheck === 'function') homeReadingCheck();
  _rewardGone();

  _chapterSelectAt = Date.now();

  const _sdSel = findScheduleDate(ch); const _dayChs = _sdSel ? getScheduleChapters(_sdSel) : [];
  const _selP = { chapter: ch };
  if (_dayChs.length >= 2) { _selP.merged = true; _selP.order = _dayChs.filter(c => isChapterDone(c)).length + 1; }
  track('chapter_select', _selP);


  document.getElementById('book-badge').textContent = `📖 ${chapterFull(ch)}`;
  const barCh = document.getElementById('focus-bar-ch');
  if (barCh) barCh.textContent = `📖 ${chapterFull(ch)}`;


  document.getElementById('verse-lbl-text').textContent = `✨ 今日經文`;
  document.getElementById('verse-text').textContent = data.verse;
  document.getElementById('verse-ref').textContent = data.verseRef;


  renderGuide(data);

  const bibleLink = document.getElementById('bible-link');
  if (bibleLink) bibleLink.href = BIBLE_LINKS[ch] || `https://www.bible.com/zh-TW/bible/46/ACT.${ch}.CUNP`;


  document.getElementById('scene-emoji').textContent = data.sceneEmoji;
  document.getElementById('scene-text').textContent = data.scene;
  document.getElementById('scenario-q').textContent = data.q || '';

  const ctype = chapterType(data);
  document.getElementById('scenario-lbl').textContent = ctype === 'review' ? '🔁 本週回顧' : '🎭 今日情境';
  const strip = document.getElementById('review-strip');
  const reviewList = ctype === 'review' ? reviewChapters(data, state.completed) : [];
  strip.hidden = !reviewList.length;
  strip.innerHTML = reviewList.map(r =>
    `<span class="review-chip ${r.done ? 'done' : ''}" title="${r.label}"><span class="review-chip-emoji">${r.emoji}</span>${r.label}${r.done ? ' ✅' : ''}</span>`
  ).join('');

  track('question_view', _elapsed({ chapter: ch }));



  document.getElementById('choices-container').innerHTML = '';
  if (interactKind(data) !== 'none') {
    document.getElementById('interact-container').hidden = false;
    document.getElementById('scenario-lbl').textContent = interactSummary(data).title;
    document.getElementById('scenario-q').textContent = data.interact.prompt;

    if (!isChapterDone(ch) && !_sessKept.get(chapterKey(ch))?.interact) track('interact_view', _elapsed({ chapter: ch, kind: interactKind(data) }));
    renderInteract(data, isChapterDone(ch));
  } else {
    renderChoices(data);
  }


  document.getElementById('refl-title').textContent = data.reflectionTitle;
  document.getElementById('refl-q').innerHTML = data.reflection.replace(/\n/g,'<br>');


  const done = isChapterDone(ch);
  const doneBanner = document.getElementById('done-banner');
  const completeBtn = document.getElementById('complete-btn');
  if (done) {
    doneBanner.classList.add('show');
    document.getElementById('done-banner-sub').textContent = `已於 ${state.completed[chapterKey(ch)]} 完成，可重新閱讀內容。`;
    completeBtn.textContent = '✅ 已完成此章靈修';
    completeBtn.disabled = true;
    completeBtn.classList.add('done');
  } else {
    doneBanner.classList.remove('show');
    completeBtn.textContent = '✨ 完成今日靈修，領取裝備！';
    completeBtn.disabled = true;
    completeBtn.classList.remove('done');
  }
  renderRewardRecovery(ch);
  _restoreSession(data);
  readerSync(ch);
}
function _restoreSession(data) {
  const k = _sessKept.get(chapterKey(selectedChapter));
  if (!k || isChapterDone(selectedChapter)) return;
  _reflWrote = k.wrote;
  sessionMood = k.mood;
  if (k.read) { sessionHasRead = true; _paintRead(false, true); }
  if (k.interact && k.ia && interactKind(data) === k.interact.kind) {
    choiceConfirmed = true; sessionInteract = k.interact; interactState = k.ia;
    renderInteractResult(data, k.interact.result, true, true);
  } else if (k.choice && interactKind(data) === 'none' && (data.choices || []).some(c => c.k === k.choice)) {
    choiceConfirmed = true; sessionChoice = k.choice;
    document.getElementById('complete-btn').disabled = false;
    _paintChoice(data, k.choice);
  }
}


function renderChoices(data) {
  const container = document.getElementById('choices-container');
  const choices = Array.isArray(data.choices) ? data.choices : [];
  container.innerHTML = choices.map(c =>
    `<button class="choice-btn" id="choice-${c.k}" onclick="selectChoice(this,'${c.k}')">
      <span class="ch-letter">${c.k}</span><span>${choiceEmoji(c) ? `<span class="ch-ref-emoji">${choiceEmoji(c)}</span>` : ''}${c.text}</span>
    </button>`
  ).join('');

  if (!choices.length) {
    choiceConfirmed = true;
    if (_openUndone) document.getElementById('complete-btn').disabled = false;
  }
}




function renderInteract(data, done) {
  const layout = interactLayout(data);
  if (!layout) return;
  interactState = { kind: layout.kind, layout, picked: [], pairs: [], pendingLeft: null, hintUsed: false, locked: false };
  const ia = document.getElementById('interact-container');
  if (done && currentUser) {


    ia.innerHTML = '<div class="ia-sub">載入中…</div>';
    const myCh = selectedChapter, st = interactState, uid = currentUser.uid;
    const same = () => selectedChapter === myCh && interactState === st && currentUser?.uid === uid && !_ownerDrifted();


    let settled = false;
    const fallback = () => { if (settled) return; settled = true; if (same()) renderInteractUI(); };
    const timer = setTimeout(fallback, 8000);
    db.collection('users').doc(currentUser.uid).collection('chapters').doc(chapterKey(myCh)).get().then(doc => {
      if (settled) return;
      settled = true; clearTimeout(timer);
      if (!same()) return;
      const rec = doc.exists ? doc.data() : null;
      if (rec && rec.interact && rec.interact.result) {
        interactState.locked = true;
        renderInteractResult(data, rec.interact.result, false);
      } else if (rec && Array.isArray(data.choices) && data.choices.length) {
        interactState = null;
        ia.hidden = true; ia.innerHTML = '';
        document.getElementById('scenario-lbl').textContent = chapterType(data) === 'review' ? '🔁 本週回顧' : '🎭 今日情境';
        document.getElementById('scenario-q').textContent = data.q || '';
        renderChoices(data);
      } else if (rec) {


        interactState.locked = true;
        renderInteractResult(data, null, false);
      } else {
        renderInteractUI();
      }
    }, () => { clearTimeout(timer); fallback(); })

      .then(() => { if (typeof _homeRun === 'object' && _homeRun?.page) _tellHome('save'); })
      .catch(e => console.error('[interact] 重看顯示失敗', e));
    return;
  }
  renderInteractUI();
}

function renderInteractUI() {
  const st = interactState;
  if (!st) return;
  const ia = document.getElementById('interact-container');
  const esc = escapeHtmlMyMsg;
  const dis = st.locked ? 'disabled' : '';
  let html = '';
  let allPlaced = false;
  if (st.kind === 'order') {
    const pool = st.layout.items.filter(x => !st.picked.includes(x.id));
    allPlaced = pool.length === 0;

    html += `<div class="ia-sub"><span class="ia-note">點一張卡片，它會照先後排進下面「我的順序」；放錯了再點一下就放回來</span></div>`;
    html += `<div class="ia-pool">${pool.map(x =>
      `<button class="choice-btn ia-card" data-ia="pick" data-id="${esc(x.id)}" ${dis}><span class="ch-letter">·</span><span>${esc(x.text)}</span></button>`).join('')}</div>`;
    html += `<div class="ia-sub">我的順序</div>`;
    html += `<div class="ia-picked">${st.picked.map((id, i) => {
      const x = st.layout.items.find(y => y.id === id);
      return `<button class="choice-btn ia-card selected" data-ia="unpick" data-id="${esc(id)}" ${dis}><span class="ch-letter">${i + 1}</span><span>${esc(x ? x.text : '')}</span></button>`;
    }).join('')}</div>`;
  } else {
    const numOf = {};
    st.pairs.forEach((p, i) => { numOf['L' + p.l] = i + 1; numOf['R' + p.r] = i + 1; });
    allPlaced = st.pairs.length === st.layout.pairs.length;
    const col = (side, list) => list.map(x => {
      const n = numOf[side + x.id];
      const cls = n ? 'selected' : (side === 'L' && st.pendingLeft === x.id ? 'previewing' : '');
      return `<button class="choice-btn ia-card ${cls}" data-ia="match" data-side="${side}" data-id="${esc(x.id)}" ${dis}><span class="ch-letter">${n || '·'}</span><span>${esc(x.text)}</span></button>`;
    }).join('');
    html += `<div class="ia-sub"><span class="ia-note">先點左邊一條，再點右邊一條，就連成一組；點已連好的可以拆開</span></div>`;
    html += `<div class="ia-cols"><div>${col('L', st.layout.left)}</div><div>${col('R', st.layout.right)}</div></div>`;
  }

  const hintText = interactHintText();
  if (st.hintUsed && hintText) html += `<div class="ia-hint">💡 ${esc(hintText)}</div>`;
  if (!st.locked) {
    html += `<div class="ia-actions">
      ${allPlaced ? `<button class="green-btn ia-go" onclick="interactDone()">${st.kind === 'order' ? '這樣排 ✓' : '這樣連 ✓'}</button>` : ''}
      ${(st.hintUsed || !hintText) ? '' : `<button class="ia-text-btn" onclick="interactHint()">💡 看提示</button>`}
      <button class="ia-text-btn" onclick="interactSkip()">先跳過 →</button>
    </div>`;
  }
  ia.innerHTML = html;
}
function interactHintText() {
  const d = getChapter(selectedChapter);
  return String((d && d.interact && d.interact.hint) || '').trim();
}



(function bindInteractCards() {
  const ia = document.getElementById('interact-container');
  if (!ia) return;
  ia.addEventListener('click', e => {
    const btn = e.target.closest('button[data-ia]');
    if (!btn || btn.disabled) return;
    const id = btn.dataset.id;
    if (btn.dataset.ia === 'pick') interactPick(id);
    else if (btn.dataset.ia === 'unpick') interactUnpick(id);
    else if (btn.dataset.ia === 'match') interactMatchTap(btn.dataset.side, id);
  });
})();

function interactPick(id) {
  const st = interactState;
  if (!st || st.locked || st.kind !== 'order' || st.picked.includes(id)) return;
  st.picked.push(id);
  renderInteractUI();
}
function interactUnpick(id) {
  const st = interactState;
  if (!st || st.locked || st.kind !== 'order') return;
  st.picked = st.picked.filter(x => x !== id);
  renderInteractUI();
}
function interactMatchTap(side, id) {
  const st = interactState;
  if (!st || st.locked || st.kind !== 'match') return;
  const paired = st.pairs.findIndex(p => (side === 'L' ? p.l : p.r) === id);
  if (paired >= 0) { st.pairs.splice(paired, 1); st.pendingLeft = null; }
  else if (side === 'L') { st.pendingLeft = st.pendingLeft === id ? null : id; }
  else if (st.pendingLeft) { st.pairs.push({ l: st.pendingLeft, r: id }); st.pendingLeft = null; }
  else { showToast('先點左邊一條，再點右邊'); return; }
  renderInteractUI();
}
function interactHint() {
  const st = interactState;
  if (!st || st.locked || st.hintUsed || !interactHintText()) return;
  st.hintUsed = true;
  if (!isChapterDone(selectedChapter)) track('interact_hint', _elapsed({ chapter: selectedChapter, kind: st.kind }));
  renderInteractUI();
}
function interactDone() { _interactFinish('done'); }
function interactSkip() { _interactFinish('skip'); }
function _interactFinish(result) {
  const st = interactState;
  if (!st || st.locked || choiceConfirmed) return;
  st.locked = true;
  choiceConfirmed = true;
  sessionInteract = { kind: st.kind, result, hintUsed: st.hintUsed };

  if (!isChapterDone(selectedChapter)) track(result === 'done' ? 'interact_done' : 'interact_skip', _elapsed({ chapter: selectedChapter, kind: st.kind, hintUsed: st.hintUsed }));
  renderInteractResult(getChapter(selectedChapter), result, true);
}




function renderInteractResult(data, result, live, back) {
  const st = interactState;
  const ia = document.getElementById('interact-container');
  const sum = interactSummary(data);
  const esc = escapeHtmlMyMsg;
  const isOrder = interactKind(data) === 'order';
  let html = '';
  if (live && result === 'done' && st) {
    if (isOrder) {
      html += `<div class="ia-sub">你排的順序</div><ol class="ia-list mine">${st.picked.map(id => `<li>${esc((st.layout.items.find(x => x.id === id) || {}).text || '')}</li>`).join('')}</ol>`;
    } else {
      const lt = id => (st.layout.left.find(x => x.id === id) || {}).text || '';
      const rt = id => (st.layout.right.find(x => x.id === id) || {}).text || '';
      html += `<div class="ia-sub">你連的線</div><ul class="ia-list mine">${st.pairs.map(p => `<li>${esc(lt(p.l))}　—　${esc(rt(p.r))}</li>`).join('')}</ul>`;
    }
  }
  html += `<div class="ia-sub">${isOrder ? '經文裡的順序' : '經文裡的對照'}</div><ol class="ia-list">${sum.lines.map(l => `<li>${esc(l.text)}<span class="ia-ref">${esc(l.ref)}</span></li>`).join('')}</ol>`;
  ia.innerHTML = `<div class="ia-result">${html}</div>`;
  if (!result) return;
  const fb = document.getElementById('choice-feedback');
  fb.textContent = result === 'skip' ? data.interact.skipText : data.interact.doneText;
  fb.style.display = 'block';
  if (!live) return;
  if (_openUndone) document.getElementById('complete-btn').disabled = false;
  if (back) { fb.style.animation = 'none'; return; }
  fb.style.animation = 'popIn .4s ease';
  afterAnimation(fb, () => fb.scrollIntoView({ behavior: 'smooth', block: 'start' }), 800);
}



function selectChoice(btn, choice) {
  if (choiceConfirmed) return;

  const data = getChapter(selectedChapter);
  if (!data) return;

  if (pendingChoice !== choice) {

    document.querySelectorAll('.choice-btn').forEach(b => {
      b.classList.remove('selected','previewing');
      const hint = b.querySelector('.confirm-hint');
      if (hint) hint.remove();
    });
    pendingChoice = choice;
    btn.classList.add('previewing');
    const hint = document.createElement('div');
    hint.className = 'confirm-hint';
    hint.textContent = '👆 再點一次確認';
    hint.style.cssText = 'font-size:calc(12px * var(--fs-k));color:var(--green-ink);font-weight:700;margin-top:6px;padding:4px 8px;background:rgba(76,175,80,.1);border-radius:8px;display:inline-block;';
    btn.appendChild(hint);
    return;
  }


  if (!confirmChoice(choice)) return;
  _paintChoice(data, choice);
  const fb = document.getElementById('choice-feedback');
  fb.style.animation = 'popIn .4s ease';




  afterAnimation(fb, () => fb.scrollIntoView({behavior:'smooth',block:'start'}), 800);
}


function confirmChoice(k) {
  const data = getChapter(selectedChapter);
  if (choiceConfirmed || interactState || !data || !(data.choices || []).some(c => c.k === k)) return false;
  choiceConfirmed = true;
  sessionChoice = k;
  pendingChoice = null;

  track('choice_confirm', _elapsed({ chapter: selectedChapter, choice: k }));
  if (_openUndone) document.getElementById('complete-btn').disabled = false;
  return true;
}

function _paintChoice(data, k) {
  document.querySelectorAll('.choice-btn').forEach(b => {
    b.disabled = true;
    b.classList.remove('previewing');
    const hint = b.querySelector('.confirm-hint');
    if (hint) hint.remove();
    b.style.opacity = b.id === `choice-${k}` ? '1' : '0.45';
  });
  document.getElementById(`choice-${k}`)?.classList.add('selected');
  const fb = document.getElementById('choice-feedback');
  fb.textContent = data.responses[k];
  fb.style.display = 'block';
  fb.style.animation = 'none';
}

const MOODS = ['今天還不錯', '想要一點力量', '想被陪一下', '想被看見', '想安靜一下'];
function setSessionMood(v) { if (v === null || MOODS.includes(v)) sessionMood = v; }




let lastAiResponse = '';
let lastAiIsFallback = false;
var lastReflId = null, lastReflKey = null;




const REFL_SAVE_TIMEOUT_MS = 8000;

const _sending = new Map();
function _sendOnce(name, send) {
  if (!_sending.has(name)) { const p = send(), done = () => _sending.delete(name); _sending.set(name, p); p.then(done, done); }
  return _sending.get(name);
}
function _readReflPending(uid) {
  try { return parseReflPending(localStorage.getItem(reflPendingKey(uid))); } catch(e) { return []; }
}
function _writeReflPending(uid, list) {
  if (typeof REFL_PENDING_MAX === 'number' && list.length > REFL_PENDING_MAX && list.length > _readReflPending(uid).length) return false;
  try {
    if (list.length) localStorage.setItem(reflPendingKey(uid), JSON.stringify(list));
    else localStorage.removeItem(reflPendingKey(uid));
    return true;
  } catch(e) { return false; }
}


function _writeReflDoc(uid, p) {
  const write = _sendOnce(`refl|${uid}|${p.key}|${p.id}`, () => db.collection('users').doc(uid)
    .collection('chapters').doc(p.key)
    .collection('reflections').doc(p.id)
    .set({
      reflectionText: p.text,
      submittedAt: firebase.firestore.FieldValue.serverTimestamp(),
    }).then(() => { _reflCloud.add(`${uid}|${p.key}|${p.id}`); renderSaveState(); }));
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), REFL_SAVE_TIMEOUT_MS));
  return Promise.race([write, timeout]);
}

let _reflFlushing = null;
function flushReflPending() {
  Object.keys(_reflMem).forEach(_reflMemToPhone);
  if (_reflFlushing) return _reflFlushing;
  if (!currentUser) return Promise.resolve();
  if (!_allReflPending(currentUser.uid).length) return Promise.resolve();
  _reflFlushing = _flushReflOnce().finally(() => { _reflFlushing = null; scheduleResend(); });
  return _reflFlushing;
}
async function _flushReflOnce() {
  const user = currentUser;
  let sent = 0, refused = 0;
  for (const p of _allReflPending(user.uid)) {
    if (currentUser?.uid !== user.uid) break;
    try { await _writeReflDoc(user.uid, p); }
    catch(e) { console.warn('Reflection resend error:', e); if (_refusedOne(e) && ++refused < 3) continue; break; }
    _writeReflPending(user.uid, removeReflPending(_readReflPending(user.uid), p.key, p.id)); _reflWas.delete(p.id); _forgetReflMem(user.uid, p);
    _reflStored(user.uid, p); refused = 0; sent++;
  }
  if (sent) { renderSaveState(); showToast('☁️ 之前沒送出的默想已補存'); }
}
window.addEventListener('online', flushReflPending);
document.addEventListener('visibilitychange', () => { if (!document.hidden) flushReflPending(); else _leaving(); });
window.addEventListener('pagehide', () => _leaving());
function _leaving() { _saveLate(); _memToPhone(); }




const AI_TIMEOUT_MS = 10000;
let _reflTrackedIn = null;
let _aiRun = null;
let _reflWrote = false;
let _reflShown = false;

const _otherOwner = () => _reflDraftOwner !== null && _reflDraftOwner !== _draftOwnerNow();
function _notMine() { return _otherOwner() || _ownerDrifted() || (currentUser ? !stateBelongsToCurrentUser() : !['guest', 'legacy'].includes(getStateOwner())); }

function _movedSince() { const sess = _chapterSession, seq = _authSeq; return () => sess !== _chapterSession || seq !== _authSeq || _notMine(); }
function _ownerToast() { showToast('⚠️ 登入狀態剛剛變了，請再按一次；還是不行就重新整理'); }




function _doneHere() { return !_otherOwner() && !_ownerDrifted() && isChapterDone(selectedChapter); }
function _saveLate() {
  if (!_doneHere()) return;
  const key = chapterKey(selectedChapter), raw = document.getElementById('refl-text').value;
  if (_openUndone && raw.trim() && (_reflLate.get(key) || {}).raw !== raw) _reflLate.set(key, { raw, bad: true });
  const late = _reflLate.get(key), uid = currentUser && currentUser.uid, name = chapterFull(selectedChapter);
  if (!late || !late.bad || !uid || _notMine()) return;
  late.bad = false;
  saveReflVersion(late.raw.trim()).then(ok => {
    if (ok) return _tellHome('save');
    late.bad = true; late.hide = false;
    if (currentUser?.uid !== uid || _notMine() || _reflLate.get(key) !== late) return;
    const ta = document.getElementById('refl-text');
    if (chapterKey(selectedChapter) === key && !ta.value.trim()) { ta.value = late.raw; _lockRefl(); }
    showToast(`⚠️ ${name}先前寫的默想沒存成功，請重新打開那一章`);
    _tellHome('save');
  });
}

function _showDoneElsewhere() { if (_notMine()) return false; selectChapter(selectedChapter); return true; }

function setReflDraft(text) {
  const ta = document.getElementById('refl-text');
  if (_finalizing === _chapterSession || (isChapterDone(selectedChapter) && !_openUndone)) return;
  ta.value = text == null ? '' : String(text);
  if (ta.value.trim()) _reflWrote = true;
  if (ta.readOnly) _lockRefl();
  if (_reflEditStart == null) _reflEditStart = Date.now();
  renderEditNote();
}
function _trackReflSubmit() {
  if (_reflTrackedIn === _chapterSession) return;
  _reflTrackedIn = _chapterSession;


  const p = { chapter: selectedChapter };
  if (_reflEditStart != null) p.editDuration = Math.round((Date.now() - _reflEditStart) / 1000);
  track('submit_reflection', _elapsed(p));
  _reflEditStart = null;
}




async function saveReflection() {
  const text = document.getElementById('refl-text').value.trim(), moved = _movedSince();
  if (!text || _notMine() || (isChapterDone(selectedChapter) && !_openUndone)) return { ok: false, where: 'none' };
  _reflWrote = true;
  _trackReflSubmit();

  const where = currentUser ? await saveReflVersion(text) : 'guest';
  if (moved() || !where) return { ok: false, where: 'none' };
  reflSubmitted = true;
  return { ok: true, where };
}
function cancelCompanion() { const run = _aiRun; _aiRun = null; if (run) { run.off = true; run.stop(); } }



async function askCompanion(onSaved) {
  cancelCompanion();
  const moved = _movedSince(), run = _aiRun = { off: false, stop() {} };
  const stale = () => run.off || moved() || isChapterDone(selectedChapter);
  const over = () => { if (_aiRun === run) _aiRun = null; };
  const quit = () => { over(); _saveLate(); return { status: 'stale', text: '' }; };
  const text = document.getElementById('refl-text').value.trim();
  if (stale() || _finalizing === _chapterSession) return quit();
  const saved = await saveReflection();
  if (stale()) return quit();
  if (!saved.ok) { over(); return { status: 'save-failed', text: '' }; }
  if (onSaved) onSaved(saved.where);
  if (stale()) return quit();


  const data = getChapter(selectedChapter);

  const fallback = AI_FALLBACK_TEXT;
  const ctl = new AbortController();
  let timedOut = false, reply = '', isFallback = true;
  const halt = new Promise((_, reject) => { run.stop = () => { ctl.abort(); reject(new Error('stopped')); }; });
  const timer = setTimeout(() => { timedOut = true; run.stop(); }, AI_TIMEOUT_MS);
  const ask = async () => {
    const res = await fetch(AI_FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chapter: chapterFull(selectedChapter),
        reflectionTitle: data?.reflectionTitle || '',
        playerText: text,
        uid: currentUser?.uid || null,
        mood: sessionMood || null,
        equipment: aiEquipment(),
      }),
      signal: ctl.signal,
    });
    return res.json();
  };
  try {
    const d = await Promise.race([ask(), halt]);
    if (d.aiResponse) { reply = d.aiResponse; isFallback = d.isFallback === true; }
  } catch(e) {   }
  finally { clearTimeout(timer); }
  if (stale()) return quit();
  _aiRun = null;
  _reflSentText = text;
  lastAiResponse = reply || fallback;
  lastAiIsFallback = isFallback;

  track('ai_response_received', { chapter: selectedChapter, isFallback, withEquipment: aiEquipment().length > 0, ...(timedOut ? { timedOut: true } : {}) });
  return { status: isFallback ? 'fallback' : 'ok', text: lastAiResponse };
}


async function completeChapter() {
  if (_notMine()) return { ok: false, reason: 'moved' };
  if (isChapterDone(selectedChapter)) { cancelCompanion(); _saveLate(); _openUndone = false; _lockRefl(); return { ok: false, reason: 'done' }; }
  if (!choiceConfirmed) return { ok: false, reason: 'choice' };
  if (_finalizing === _chapterSession) return { ok: false, reason: 'busy' };
  cancelCompanion();
  if (document.getElementById('refl-text').value.trim()) _trackReflSubmit();
  const r = await _tryFinalize();
  return { ok: r === true, reason: r === true ? '' : r };
}


async function submitReflection() {
  const text = document.getElementById('refl-text').value.trim(), sess = _chapterSession;
  if (!text || _reflShown) return;
  const box = document.getElementById('ai-resp'), aiText = document.getElementById('ai-resp-text');
  _reflShown = true;
  if (lastAiResponse && _reflSentText === text) { box.classList.add('show'); aiText.textContent = lastAiResponse; return true; }
  const r = await askCompanion(where => {
    if (where === 'phone') showToast('📱 默想先存在這支手機，連上網會自動補存');
    box.classList.add('show');
    aiText.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
  });
  if (r.status !== 'ok' && r.status !== 'fallback') {
    if (sess !== _chapterSession) return false;
    _reflShown = false; box.classList.remove('show');
    if (_notMine()) _ownerToast();

    else if (r.status === 'save-failed') { showToast('⚠️ 默想沒存成功，請再按一次「完成」重送'); reflSubmitted = false; }
    return false;
  }
  aiText.textContent = r.text;
  return true;
}



const _reflVersions = new Map();
let _reflSentText = null;
let _lastReflMs = 0;

function _newReflId() { _lastReflMs = Math.max(Date.now(), _lastReflMs + 1); return String(_lastReflMs); }


const _reflMem = {};
const _reflWas = new Set();
function _forgetReflMem(uid, p) {
  const old = _reflMem[uid] || [], now = _reflMem[uid] = old.filter(q => !(q.key === p.key && q.id === p.id));
  if (now.length !== old.length) renderSaveState();
}
function _reflMemToPhone(uid) { (_reflMem[uid] || []).forEach(p => { if (_writeReflPending(uid, addReflPending(_readReflPending(uid), p))) _forgetReflMem(uid, p); }); }
const _allReflPending = uid => _readReflPending(uid).concat(_reflMem[uid] || []);

function _reflStored(uid, p) {
  (_reflVersions.get(`${uid}|${p.key}`) || new Map()).forEach(v => { if (v.id === p.id) v.ok = 'cloud'; });
  const late = _reflDraftOwner === uid && _reflLate.get(p.key);
  if (late && late.bad && late.raw.trim() === p.text) { late.bad = false; _tellHome('save'); }
}

async function saveReflVersion(text) {
  const uid = currentUser.uid, key = chapterKey(selectedChapter), slot = `${uid}|${key}`;
  if (!_reflVersions.has(slot)) _reflVersions.set(slot, new Map());
  const vers = _reflVersions.get(slot);
  if (!vers.has(text)) vers.set(text, { id: _allReflPending(uid).find(p => p.key === key && p.text === text)?.id || _newReflId(), ok: '' });
  const v = vers.get(text);
  lastReflId = v.id; lastReflKey = key;
  if (v.ok) return v.ok;
  const item = { key, id: v.id, text, ts: Date.now() };
  const kept = _writeReflPending(uid, addReflPending(_readReflPending(uid), item));
  if (kept) _forgetReflMem(uid, item);
  else if (!(_reflMem[uid] ||= []).some(q => q.key === key && q.id === v.id)) { _reflMem[uid].push(item); _reflWas.add(v.id); }
  try {
    await _writeReflDoc(uid, item);
    v.ok = 'cloud';
    _writeReflPending(uid, removeReflPending(_readReflPending(uid), key, v.id)); _reflWas.delete(v.id); _forgetReflMem(uid, item); renderSaveState();
  } catch(e) {
    console.warn('Reflection save error:', e);
    if (!kept) { scheduleResend(); renderSaveState(); return false; }
    v.ok = 'phone'; scheduleResend();
  }
  return v.ok;
}





async function completeDevotional() {
  if (_doneHere()) { if (_openUndone && !_showDoneElsewhere()) _ownerToast(); return; }

  const sess = _chapterSession;
  const rawText = document.getElementById('refl-text').value, reflText = rawText.trim();

  if (!reflText && !_reflWrote) {
    const goBack = await showConfirm('⭐','要先填寫默想嗎？','填寫默想可以獲得默想裝備 ⭐\n要回去填，還是直接完成？','回去填默想','直接完成');
    if (goBack || sess !== _chapterSession) return;
  }

  const btn = document.getElementById('complete-btn');
  btn.disabled = true;
  btn.textContent = '✨ 正在整理今日收穫…';

  if (reflText && !_reflShown) {
    const ok = await submitReflection();
    if (sess !== _chapterSession) return;
    if (_doneHere()) {
      if (document.getElementById('refl-text').value !== rawText) {
        _saveLate(); btn.disabled = false; btn.textContent = '✨ 完成今日靈修，領取裝備！';
        showToast('這章剛在別處完成了。你可以接著寫，寫好再按一次完成'); return;
      }
      if (_showDoneElsewhere()) return;
    }
    if (ok === false) {

      btn.disabled = false;
      btn.textContent = '✨ 完成今日靈修，領取裝備！';
      return;
    }
  }


  if (_reflShown) {

    btn.textContent = '';
    const aiDiv = document.getElementById('ai-resp');

    const claimHint = document.createElement('p');
    claimHint.className = 'refl-claim-hint';
    claimHint.textContent = '願這段話與你同行，記得往下領取裝備 ↓';
    aiDiv.appendChild(claimHint);
    const editNote = document.createElement('p');
    editNote.className = 'refl-claim-hint'; editNote.id = 'refl-edit-note'; editNote.hidden = true;
    aiDiv.appendChild(editNote);
    const claimBtn = document.createElement('button');
    claimBtn.className = 'green-btn';
    claimBtn.style.marginTop = '12px';
    claimBtn.textContent = '✅ 完成靈修，領取裝備';
    _claimEls = [claimHint, editNote, claimBtn];

    claimBtn.onclick = async () => {
      if (claimBtn.disabled) return;
      claimBtn.disabled = true;
      if (_doneHere() && _showDoneElsewhere()) return;
      if (await finalizeCompletion()) { [claimHint, editNote, claimBtn].forEach(e => e.remove()); }
      else claimBtn.disabled = false;
    };
    aiDiv.appendChild(claimBtn);
    renderEditNote();
  } else {

    if (await finalizeCompletion() || sess !== _chapterSession) return;
    if (_doneHere() && _showDoneElsewhere()) return;
    btn.disabled = false; btn.textContent = '✨ 完成今日靈修，領取裝備！';
  }
}
let _claimEls = [];

function renderEditNote() {
  const note = _claimEls[1];
  if (!note) return;
  const now = document.getElementById('refl-text').value.trim();
  note.hidden = !(currentUser && now && _reflSentText !== null && now !== _reflSentText);
  note.textContent = note.hidden ? '' : '會存下你現在寫的這一版，先前那一版也會保留。上面的回應是看著先前那一版寫的。';
}







let _finalizing = null;
async function finalizeCompletion() { return (await _tryFinalize()) === true; }

async function _tryFinalize() {
  if (isChapterDone(selectedChapter)) { if (!_notMine()) return 'done'; _ownerToast(); return 'moved'; }
  if (_finalizing === _chapterSession) return 'busy';
  const sess = _finalizing = _chapterSession, ta = document.getElementById('refl-text');
  ta.readOnly = true;
  try { return await _finalizeOnce(ta.value.trim()); }
  finally { if (_finalizing === sess) _finalizing = null; if (sess === _chapterSession) _lockRefl(); }
}
async function _finalizeOnce(reflText) {
  const sess = _chapterSession, moved = _movedSince(), gone = () => { if (sess === _chapterSession) _ownerToast(); return 'moved'; };
  if (!reflText && (_reflWrote || reflSubmitted)) {
    const sent = currentUser && [...(_reflVersions.get(`${currentUser.uid}|${chapterKey(selectedChapter)}`) || new Map()).values()].some(v => v.ok);
    const back = await showConfirm('📝', '默想已經清空', '這次會當作沒有寫，也不會拿到默想裝備。' + (sent ? '\n先前送出的那一版不會刪除，存上雲端後會列在你的日記裡。' : '') + '\n要這樣完成嗎？', '回去寫', '就這樣完成');
    if (back && !moved() && !isChapterDone(selectedChapter)) return 'cancelled';
  }
  if (reflText && currentUser) {
    if (moved()) return gone();
    const saved = await saveReflVersion(reflText);
    if (!saved && !moved() && !isChapterDone(selectedChapter)) { showToast('⚠️ 默想沒存成功，請再按一次。你寫的字還在'); return 'save-failed'; }
  }
  if (moved()) return gone();
  if (isChapterDone(selectedChapter)) { _showDoneElsewhere(); return 'done'; }

  const hasBonus = reflText.length > 0;
  const data = getChapter(selectedChapter);


  const myScheduleDate = findScheduleDate(selectedChapter);
  const today = todayStr();
  const r = computeCompletion({
    data, chapter: selectedChapter, hasBonus,
    gender: state.gender || 'n',
    xp: state.xp, level: state.level,
    completed: state.completed,
    dayChapters: myScheduleDate ? getScheduleChapters(myScheduleDate) : [],
    today,
  });


  const booksBefore = booksCompleted();
  state.items.push(r.newItem);
  if (r.bonusItem) state.items.push(r.bonusItem);
  state.xp = r.xp;
  state.level = r.level;
  state.streak += r.streakInc;
  state.completed[r.completedKey] = today;

  const newTitles = titlesUnlockedBetween(booksBefore, booksCompleted())
    .filter(t => !state.items.some(i => i && i.slot === 'title' && i.name === t.name));
  newTitles.forEach(t => state.items.push(t));
  if (newTitles.length) { state.title = newTitles[newTitles.length - 1].name; if (currentUser) _wornDirty.add('title'); }
  const newItem = r.newItem, bonusItem = r.bonusItem, isMergedDayAllDone = r.isMergedDayAllDone;


  if (!state.rewardClaimed) state.rewardClaimed = {};
  state.rewardClaimed[chapterKey(selectedChapter)] = true;
  _openUndone = false; _reflLate.delete(chapterKey(selectedChapter));
  watchChapterSave(chapterKey(selectedChapter), hasBonus ? (currentUser ? lastReflId : 'guest') : null);
  _saveWatch.checking++;
  saveState();


  flushToFirestore();
  saveChapterRecord(selectedChapter, sessionChoice, hasBonus, sessionHasRead, reflText);
  if (currentUser) _reflVersions.delete(`${currentUser.uid}|${chapterKey(selectedChapter)}`);

  homeChanged('complete');
  track('complete_devotional', _elapsed({ chapter: selectedChapter }));


  const afterReward = () => {
    if (isMergedDayAllDone) {
      setTimeout(() => showToast('兩章都讀完了，今天教會的進度走完了 ✨'), 1800);
    }
  };
  pendingProfileNudge = true;
  showReward(newItem, bonusItem, hasBonus, newTitles);
  afterReward();
  const watch = _saveWatch;
  setTimeout(() => checkAchievements().catch(() => {}).then(() => { watch.checking--; scheduleResend(); renderSaveState(); _pumpAfterAch(); }), 1500);
  renderSaveState();

  const btn = document.getElementById('complete-btn');
  btn.textContent = '✅ 已完成此章靈修';
  btn.classList.add('done');
  document.getElementById('done-banner').classList.add('show');
  document.getElementById('done-banner-sub').textContent = `已於 ${todayStr()} 完成，可重新閱讀內容。`;
  return true;
}





function renderRewardRecovery(ch) {
  const key = chapterKey(ch);
  const completeBtn = document.getElementById('complete-btn');
  let box = document.getElementById('reward-recovery');
  if (!box) {
    box = document.createElement('div');
    box.id = 'reward-recovery';
    box.style.cssText = 'margin:10px 0 0;text-align:center;';
    completeBtn.parentNode.insertBefore(box, completeBtn);
  }
  box.innerHTML = '';
  if (!isChapterDone(ch)) { box.style.display = 'none'; return; }
  box.style.display = 'block';
  const claimed = !!(state.rewardClaimed && state.rewardClaimed[key]);
  const owned = (state.items || []).some(i => chapterKey(i.chapter) === key);
  if (claimed) {

    box.innerHTML = owned
      ? '<div style="font-size:calc(12px * var(--fs-k));color:var(--green-ink);font-weight:700;">本章裝備已收入背包 ✅</div>'
      : '<div style="font-size:calc(12px * var(--fs-k));color:var(--text-soft);">本章已完成</div>';
    return;
  }

  const note = owned ? '裝備已在背包，可補看領取動畫' : '可補看領取動畫';
  box.innerHTML = `<button class="green-btn" onclick="replayReward()">✅ 領取裝備</button>
    <div style="font-size:calc(12px * var(--fs-k));color:var(--text-soft);margin-top:6px;">${note}</div>`;
}



function replayReward() {
  const ch = selectedChapter;
  const key = chapterKey(ch);
  if (!isChapterDone(ch)) return;
  if (state.rewardClaimed && state.rewardClaimed[key]) return;
  const data = getChapter(ch);
  if (!data) return;
  const gender = state.gender || 'n';

  const ownedForCh = (state.items || []).filter(i => chapterKey(i.chapter) === key).length;
  const hasBonus = ownedForCh >= 2;
  const baseI = {...resolveItem(data.baseItem, gender), chapter: ch};
  const bonusI = hasBonus ? {...resolveItem(data.bonusItem, gender), chapter: ch} : null;
  _rewardReplay = true;
  try { showReward(baseI, bonusI, hasBonus); } finally { _rewardReplay = false; }
  if (!state.rewardClaimed) state.rewardClaimed = {};
  state.rewardClaimed[key] = true;
  saveState();
  renderRewardRecovery(ch);
}

let lastRewardItems = [];
let _rewardOpenAt = null;

let _rewardPresenter = null, _rewardN = 0, _rewardReplay = false, _rewardView = false;
function setRewardPresenter(fn) { _rewardPresenter = typeof fn === 'function' ? fn : null; if (!_rewardPresenter) _rewardGone(); }
function _presentReward(item, bonus, newTitles, shareText) {
  if (!_rewardPresenter) return false;
  const n = ++_rewardN; _rewardView = true; holdAchievements();
  try {
    const r = _rewardPresenter({ item: { ...item }, bonus: bonus ? { ...bonus } : null, newTitles: newTitles.map(t => ({ ...t })), chapter: selectedChapter, shareText, replay: _rewardReplay });
    if (r && typeof r.catch === 'function') r.catch(e => { console.error('[reward] 新領獎畫面出錯', e); if (n === _rewardN) _rewardGone(); });
    return true;
  } catch (e) { console.error('[reward] 新領獎畫面出錯，改用原本的', e); _rewardView = false; releaseAchievements(); return false; }
}

function _rewardGone() {
  if (!_rewardView) return;
  _rewardView = false; _rewardOpenAt = null;
  if (pendingProfileNudge) { pendingProfileNudge = false; _afterAch = true; }
  releaseAchievements();
}

function _dropCeremony() {
  achievementQueue = []; _afterAch = false; pendingProfileNudge = false; _achConfettiDue = false; _achHeld = false;
  _rewardView = false; _rewardOpenAt = null;
  if (showingAchievement) closeOverlay('ach-unlock-overlay');
  currentNudgeFieldKey = null;
  if (document.getElementById('profile-nudge-overlay')?.classList.contains('show')) closeOverlay('profile-nudge-overlay');
}
function showReward(item, bonus, hasBonus, newTitles) {
  newTitles = newTitles || [];

  _rewardOpenAt = Date.now(); _focusRewarded = true;
  const _rwData = getChapter(selectedChapter); const _rwType = chapterType(_rwData);
  track('reward_view', { chapter: selectedChapter, hasBonus: !!bonus, newTitles: newTitles.length, ...(_rwType !== 'normal' ? { ctype: _rwType } : {}) });

  const nodeEl = document.getElementById('r-node');
  const nodeInfo = _rwType === 'node' && _rwData.node ? _rwData.node : null;
  nodeEl.style.display = nodeInfo ? '' : 'none';
  nodeEl.innerHTML = nodeInfo ? `<div class="r-node-lbl">📍 ${nodeInfo.title || '走到這裡了'}</div><div class="r-node-text">${nodeInfo.text || ''}</div>` : '';
  newTitles.forEach(t => track('title_unlocked', { chapter: selectedChapter, title: t.name, booksDone: t.books != null ? t.books : undefined }));

  const prev = { hat: state.hat, body: state.body, hand: state.item, bg: state.bg };
  lastRewardItems = [item, bonus].filter(Boolean);
  const shareText = `📖 ${chapterFull(selectedChapter)} 完成\n今日裝備：${item.emoji} ${item.name}${bonus ? `\n默想裝備：${bonus.emoji} ${bonus.name}` : ''}`;
  document.getElementById('share-text').innerHTML = shareText.replace(/\n/g, '<br>');
  if (_presentReward(item, bonus, newTitles, shareText)) return;
  lastRewardItems.forEach(i => { if (i.slot in prev) prev[i.slot] = i.emoji; });
  document.getElementById('r-hat').textContent = prev.hat;
  document.getElementById('r-body').textContent = prev.body;
  document.getElementById('r-item').textContent = prev.hand;
  const titleEl = document.getElementById('r-title');
  titleEl.style.display = newTitles.length ? '' : 'none';
  if (newTitles.length) {
    const t = newTitles[newTitles.length - 1];
    titleEl.innerHTML = `<div class="r-title-lbl">🏷️ 獲得稱號</div><div class="r-title-name">${t.emoji} ${t.name}</div><div class="r-title-desc">${t.desc}</div><div class="r-title-sub">已掛在名字旁，衣櫃可換</div>`;
  }

  const reveal = document.getElementById('item-reveal');
  if (bonus) {
    reveal.innerHTML = `<div class="item-row">
      <div class="item-box base"><div class="item-box-lbl">✨ 基本裝備</div><span class="item-box-emoji">${item.emoji}</span><div class="item-box-name">${item.name}</div></div>
      <div class="item-box bonus"><div class="item-box-lbl">⭐ 默想裝備</div><span class="item-box-emoji" style="animation:bounce .6s ease infinite alternate;">${bonus.emoji}</span><div class="item-box-name">${bonus.name}</div></div>
    </div><div style="font-size:calc(11px * var(--fs-k));color:var(--text-soft);text-align:center;font-style:italic;">${bonus.desc}</div>`;
  } else {
    reveal.innerHTML = `<div style="text-align:center;padding:14px 0;">
      <div style="font-size:calc(10px * var(--fs-k));font-weight:700;color:var(--green-ink);letter-spacing:.1em;margin-bottom:8px;">✨ 今日裝備</div>
      <div style="font-size:36px;margin-bottom:6px;">${item.emoji}</div>
      <div style="font-size:calc(13px * var(--fs-k));font-weight:700;">${item.name}</div>
      <div style="font-size:calc(11px * var(--fs-k));color:var(--text-soft);margin-top:4px;">${item.desc}</div>
      <div style="margin-top:10px;padding:8px 12px;background:rgba(156,123,181,.1);border-radius:8px;font-size:calc(12px * var(--fs-k));color:var(--purple-ink);">💡 填寫默想可獲得默想裝備 ⭐</div>
    </div>`;
  }
  reveal.innerHTML += '<button type="button" class="sky-btn r-tryon" onclick="tryOnReward()">👗 試穿新裝備</button><div class="r-tryon-sub">新裝備已收進背包，沒換裝也留著</div>';

  renderCommitBox();
  renderRewardAttendance();
  launchConfetti();
  setTimeout(() => openOverlay('reward-overlay'), 300);
}

function closeReward() {
  _endReward(() => closeOverlay('reward-overlay'), _nudgeSoon);
  if (_achConfettiDue) { _achConfettiDue = false; launchConfetti(); }
}

function leaveReward() {
  if (!_rewardView) return;
  _endReward(() => { _rewardView = false; }, () => { _afterAch = true; });
  releaseAchievements();
}
function _endReward(hide, nudge) {
  track('reward_close', { chapter: selectedChapter, dwellSec: _rewardOpenAt ? Math.round((Date.now() - _rewardOpenAt) / 1000) : 0 });
  _rewardOpenAt = null;
  hide();
  const _sd = findScheduleDate(selectedChapter);
  if (document.body.classList.contains('focus-mode')) {
    exitFocusMode({ noScroll: !!(_sd && getScheduleChapters(_sd).length >= 2) });
  } else {
    refreshHome();
  }

  if (pendingProfileNudge) {
    pendingProfileNudge = false;
    nudge();
  }

  const myScheduleDate = findScheduleDate(selectedChapter);
  if (!myScheduleDate) return;
  const sameDayChapters = getScheduleChapters(myScheduleDate);
  if (sameDayChapters.length < 2) return;


  if (calSelectedDate === myScheduleDate) {
    const d = parseInt(myScheduleDate.split('-')[2], 10);
    renderCalGrid();
    updateDayInfoBar(myScheduleDate, d);
    setTimeout(() => {
      const bar = document.getElementById('day-info-bar');
      if (bar) bar.scrollIntoView({behavior:'smooth', block:'start'});
    }, 250);
  }
}




const COMMIT_SLOTS = [
  { k:'breakfast', label:'☕ 早餐後' }, { k:'commute', label:'🚌 通勤' }, { k:'lunch', label:'🍱 午休' },
  { k:'bed', label:'🌙 睡前' }, { k:'none', label:'🤷 不設定' },
];
const COMMIT_LS_ENABLED = 'commit_ask_enabled';
const COMMIT_LS_SLOT = 'commit_slot';
function commitAskEnabled() { try { return localStorage.getItem(COMMIT_LS_ENABLED) !== '0'; } catch(e) { return true; } }
function setCommitAskEnabled(on) { try { localStorage.setItem(COMMIT_LS_ENABLED, on ? '1' : '0'); } catch(e) {} renderCommitMenuLabel(); }
function commitSlotLabel(k) { const s = COMMIT_SLOTS.find(x => x.k === k); return s ? s.label.replace(/^\S+\s/, '') : ''; }
function renderCommitMenuLabel() {
  const b = document.getElementById('more-menu-commit');
  if (b) b.textContent = commitAskEnabled() ? '⏰ 明天約定：問我' : '⏰ 明天約定：不問';
}
function toggleCommitAsk() {
  const next = !commitAskEnabled();
  setCommitAskEnabled(next);
  track('commit_toggle', { enabled: next });
  showToast(next ? '⏰ 完成靈修後會問你明天大概什麼時候' : '⏰ 好，不再問明天的約定');
}
function renderCommitBox() {
  const box = document.getElementById('commit-box');
  if (!box) return;
  if (!commitAskEnabled()) { box.style.display = 'none'; box.innerHTML = ''; return; }
  let prev = ''; try { prev = localStorage.getItem(COMMIT_LS_SLOT) || ''; } catch(e) {}
  box.style.display = '';
  if (prev && prev !== 'none') {
    box.innerHTML = `<div class="commit-q">明天還是「${commitSlotLabel(prev)}」嗎？</div>
      <div class="commit-opts">
        <button type="button" class="commit-opt on" onclick="pickCommit('${prev}', 'confirm')">👍 是</button>
        <button type="button" class="commit-opt" onclick="renderCommitOptions()">換一個</button>
      </div>`;
  } else {
    renderCommitOptions();
  }
}
function renderCommitOptions() {
  const box = document.getElementById('commit-box');
  box.innerHTML = `<div class="commit-q">明天大概什麼時候？<small>只是跟自己約一下，不會提醒你</small></div>
    <div class="commit-opts">${COMMIT_SLOTS.map(s => `<button type="button" class="commit-opt" onclick="pickCommit('${s.k}', 'pick')">${s.label}</button>`).join('')}
      <button type="button" class="commit-opt mute" onclick="pickCommit('off', 'off')">以後不用問我</button>
    </div>`;
}
function pickCommit(k, mode) {
  const box = document.getElementById('commit-box');
  if (k === 'off') {
    setCommitAskEnabled(false);
    track('commit_time', { slot: 'off', mode });
    box.innerHTML = `<div class="commit-q">好，不再問了。想改回來在 ⋯ 選單「明天約定」。</div>`;
    return;
  }
  try { localStorage.setItem(COMMIT_LS_SLOT, k); } catch(e) {}
  track('commit_time', { slot: k, mode });
  box.innerHTML = `<div class="commit-q">${k === 'none' ? '好，明天見 🙂' : `好，明天「${commitSlotLabel(k)}」見 🙂`}</div>`;
}



function copyShare() {
  const btn = document.querySelector('#reward-overlay .green-btn');
  copyText(document.getElementById('share-text').innerText).then(ok => {
    btn.textContent = ok ? '✅ 已複製！貼到Line群組吧' : '⚠️ 請長按文字手動複製';
    setTimeout(() => btn.textContent = '📋 複製分享給小組', 2500);
  });
}

async function copyText(text) {
  track('share', { chapter: selectedChapter });
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {   }
  }
  const ta = document.createElement('textarea'), back = document.activeElement;
  ta.value = text;
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
  document.body.appendChild(ta);
  ta.focus(); ta.select();
  try { return document.execCommand('copy'); }
  catch (e) { return false; }
  finally { document.body.removeChild(ta); back?.focus?.({ preventScroll: true }); }
}



let wardSel = { hat:'', body:'🧑', hand:'', bg:'🌿', title:'' };
let wardOpened = null;
let wardSlot = 'hat';


function openWardrobe(preset) {
  wardSel = { hat:state.hat||'', body:state.body||'🧑', hand:state.item||'', bg:state.bg||'🌿', title:state.title||'' };
  wardOpened = Object.assign({}, wardSel);
  if (preset) Object.assign(wardSel, preset);
  updateWardPreview();
  const first = (preset && Object.keys(preset)[0]) || 'hat';
  wardSlot = first;
  document.querySelectorAll('.slot-tab').forEach(t=>t.classList.toggle('active', t.dataset.slot === first));
  renderEquipGrid(first);
  openOverlay('ward-overlay');
}

function tryOnReward() {
  const preset = {};
  lastRewardItems.forEach(i => { preset[i.slot] = i.emoji; });

  document.getElementById('ward-overlay').classList.add('stack-top');
  openWardrobe(preset);
}

function switchSlot(slot, el) {
  wardSlot = slot;
  document.querySelectorAll('.slot-tab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  renderEquipGrid(slot);
}

function renderEquipGrid(slot) {
  const grid = document.getElementById('equip-grid');
  const collected = (state.items||[]).filter(i=>i&&i.slot===slot);

  const noneVal  = slot==='body'?'🧑':slot==='bg'?'🌿':'';
  const noneName = slot==='body'?'素白旅人':slot==='bg'?'清晨草地':slot==='hat'?'不戴帽子':slot==='title'?'不掛稱號':'空手';
  const seen = new Set();

  const items = [{id:'none', emoji:noneVal, name:noneName, slot}];

  const keyOf = i => slot==='title' ? i.name : i.emoji;
  collected.forEach(i=>{ if(!seen.has(keyOf(i))){seen.add(keyOf(i));items.push(i);} });


  const curVal = slot==='hand' ? wardSel.hand : wardSel[slot];
  grid.innerHTML = items.map(item=>{
    const e = item.id==='none' ? noneVal : keyOf(item);
    const isEq = curVal === e;
    const displayEmoji = item.id==='none' ? (noneVal || '✕') : item.emoji;
    return `<div class="equip-item${isEq?' equipped':''}" onclick="equipItem('${slot}','${e.replace(/'/g, "\\'")}')">
      <div class="equip-emoji">${displayEmoji}</div>
      <div class="equip-name">${item.name}</div>
      ${isEq?'<div class="equip-check">✓</div>':''}
    </div>`;
  }).join('');

  if (collected.length === 0) {
    grid.innerHTML += `<div style="grid-column:2/-1;display:flex;align-items:center;padding:8px 4px;font-size:calc(12px * var(--fs-k));color:var(--text-soft);">${slot==='title' ? '走完一卷書就有第一個稱號 🔒' : '完成靈修來收集裝備 🔒'}</div>`;
  }
}

function equipItem(slot, emoji) {
  if (slot==='hand') wardSel.hand = emoji;
  else wardSel[slot] = emoji;
  updateWardPreview();
  renderEquipGrid(slot);
}

function updateWardPreview() {
  document.getElementById('wp-hat').textContent  = wardSel.hat;
  document.getElementById('wp-body').textContent = wardSel.body;
  document.getElementById('wp-item').textContent = wardSel.hand;
  document.getElementById('wp-bg').textContent   = wardSel.bg;
  const wt = document.getElementById('wp-title');
  wt.textContent = wardSel.title ? `${state.name} · ${wardSel.title}` : state.name;
}

function saveWardrobe() {

  const changes = {};
  [['hat', 'hat'], ['body', 'body'], ['item', 'hand'], ['bg', 'bg'], ['title', 'title']].forEach(([f, k]) => {
    if (wardOpened && wardSel[k] === wardOpened[k]) return;
    changes[f] = wardSel[k];
  });
  applyWear(changes);
  track('equipment_change', { hat: state.hat || '', body: state.body || '', hand: state.item || '', bg: state.bg || '', title: state.title || '' });
  closeOverlay('ward-overlay');
  showToast('✅ 裝扮已儲存！');

  if (document.getElementById('reward-overlay').classList.contains('show')) {
    document.getElementById('r-hat').textContent = state.hat;
    document.getElementById('r-body').textContent = state.body;
    document.getElementById('r-item').textContent = state.item;
  }
}

function applyWear(changes) {
  const changed = [];
  if (!changes || typeof changes !== 'object') return { changed };
  for (const [field, value] of Object.entries(changes)) {
    if (!['hat', 'body', 'item', 'bg', 'title'].includes(field)) continue;
    if (typeof value !== 'string' || state[field] === value) continue;
    state[field] = value;
    if (currentUser) _wornDirty.add(field);
    changed.push(field);
  }
  if (changed.length) {
    saveState();
    homeChanged('wear');
  }
  return { changed };
}



let devClickCount = 0;
let devClickTimer = null;

function devModeClick() {
  devClickCount++;
  clearTimeout(devClickTimer);
  devClickTimer = setTimeout(() => { devClickCount = 0; }, 2000);
  if (devClickCount >= 3) {
    devClickCount = 0;
    openDevMode();
  }
}

function openDevMode() {

  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(61,43,31,.8);z-index:500;display:flex;align-items:center;justify-content:center;padding:24px;backdrop-filter:blur(4px);';
  overlay.innerHTML = `
    <div style="background:#FFFDF8;border-radius:20px;padding:28px 22px;max-width:320px;width:100%;text-align:center;box-shadow:0 20px 60px rgba(61,43,31,.3);">
      <div style="font-size:32px;margin-bottom:10px;">🛠️</div>
      <div style="font-size:calc(18px * var(--fs-k));font-weight:900;color:#3D2B1F;margin-bottom:6px;">開發者模式</div>
      <div style="font-size:calc(13px * var(--fs-k));color:#7A6050;margin-bottom:18px;">請輸入密碼以解鎖所有裝備</div>
      <input id="dev-pwd-input" type="password" placeholder="輸入密碼"
        style="width:100%;background:#E8F4FD;border:2px solid #B8D9F0;border-radius:11px;padding:12px 14px;font-size:calc(15px * var(--fs-k));font-family:'Noto Sans TC',sans-serif;color:#3D2B1F;margin-bottom:14px;outline:none;text-align:center;letter-spacing:2px;">
      <button id="dev-pwd-ok"
        style="width:100%;background:var(--green-btn);border:none;border-radius:13px;padding:13px;color:white;font-family:'Noto Sans TC',sans-serif;font-size:calc(15px * var(--fs-k));font-weight:700;cursor:pointer;margin-bottom:8px;">確認</button>
      <button id="dev-pwd-cancel"
        style="width:100%;background:#E8F4FD;border:2px solid #B8D9F0;border-radius:13px;padding:11px;color:#7A6050;font-family:'Noto Sans TC',sans-serif;font-size:calc(14px * var(--fs-k));cursor:pointer;">取消</button>
    </div>`;
  document.body.appendChild(overlay);
  const input = overlay.querySelector('#dev-pwd-input');
  setTimeout(() => input.focus(), 100);

  const confirm = () => {
    if (input.value === 'acts2026dev') {
      overlay.remove();
      unlockAllItems();
    } else {
      input.style.borderColor = '#FF8A65';
      input.value = '';
      input.placeholder = '密碼錯誤，請再試';
      setTimeout(() => input.style.borderColor = '#B8D9F0', 1500);
    }
  };

  overlay.querySelector('#dev-pwd-ok').onclick = confirm;
  overlay.querySelector('#dev-pwd-cancel').onclick = () => overlay.remove();
  input.addEventListener('keydown', e => { if (e.key==='Enter') confirm(); });
}

function unlockAllItems() {
  const allItems = [];
  const g = state.gender || 'n';
  allChapterInfo().forEach(ch => {
    allItems.push({...resolveItem(ch.baseItem, g), chapter: ch.chapter});
    allItems.push({...resolveItem(ch.bonusItem, g), chapter: ch.chapter});
  });
  allItems.push({emoji:'🩱', name:'腓立比的囚衣', desc:'（開發者模式專用，不是經文）', slot:'body', chapter:16});

  if (typeof starterItems === 'function') ['m','f','n'].forEach(x => allItems.push(...starterItems(x)));

  const seen = new Set(state.items.map(i=>i.emoji));
  allItems.forEach(i => { if (!seen.has(i.emoji)) { seen.add(i.emoji); state.items.push(i); } });

  if (state.streak < 3) state.streak = 3;
  saveState();
  homeChanged('unlock');
  showToast('🛠️ 開發者模式：所有裝備已解鎖');
}





function canResetProgress() {
  return !currentUser && ['guest', 'legacy'].includes(getStateOwner());
}
let _resetting = false;
async function doReset(type) {
  closeOverlay('reset-overlay');
  if (type === 'progress' && !canResetProgress()) {
    const ask = await showConfirm('☁️', '登入帳號不能只重置進度', '你的進度存在雲端，清掉就救不回來，所以目前不開放。\n你的進度沒有改變。如果需要協助，可以到曠野呼聲告訴我們。', '打開曠野呼聲', '知道了', false);
    if (ask) openFeedback();
    return;
  }
  if (type==='all') {
    if (_resetting) return;
    const who = _whoNow(), seq = _authSeq, same = () => _whoNow() === who && _authSeq === seq && !_ownerDrifted();
    if (!same()) return;
    try {
      const kept = JSON.parse(localStorage.getItem('ach_unlocked') || '{}'), more = Object.keys(kept).filter(k => kept[k] && !unlockedAchievements[k]);
      if (currentUser && more.length) { more.forEach(k => { unlockedAchievements[k] = kept[k]; }); _achRead = null; }
    } catch (e) {}
    const ach = () => currentUser && _achRead !== currentUser.uid || Object.values(_achPending).some(b => Object.keys(b).length);
    const late = () => currentUser && (_lastSynced !== _syncShot() || ach());
    if (late()) { _resetting = true; showToast('☁️ 先把進度存好…'); try { if (currentUser && _achRead !== currentUser.uid) await _withTimeout(_readAch(), 8000).catch(() => {}); if (same()) await resendNow(); } finally { _resetting = false; } if (!same()) return; }
    _memToPhone();
    if ((late() || ach() || Object.values(_chMem).concat(Object.values(_reflMem)).some(l => l.length)) && !confirm('剛完成的進度或默想還沒存好，現在重置可能會不見。\n建議先連上網，等畫面寫「已存好」再重置。\n還是要重置嗎？')) return;
    if (!same()) return;

    LS_KEYS.forEach(k => localStorage.removeItem(k));
    _memToPhone();
    localStorage.removeItem('jr1:guide:' + _whoNow());
    try { sessionStorage.removeItem(_resumeKey); } catch (e) {}
    location.reload();
  } else {

    const name = state.name, gender = state.gender, body = state.body;
    state = JSON.parse(JSON.stringify({
      setup:true, name, gender, body,
      level:1, xp:10, streak:0,
      hat:'', item:'', bg:'🌿', title:'',
      items:[], completed:{},
      rewardClaimed:{}, rewardClaimedMigrated:false
    }));
    saveState({ replace: true });
    homeChanged('reset');
    _reflDraftOwner = null;
    _chapterSession++; _finalizing = null;
    document.getElementById('page-devotion').classList.add('chapter-empty');
    const first = allChapterInfo()[0];
    if (first) openChapter(first.chapter);
    showToast('✅ 進度已重置');
  }
}





let _scrollLockY = null;
function lockBodyScroll() {
  if (_scrollLockY !== null) return;
  _scrollLockY = window.scrollY;
  document.body.style.top = `-${_scrollLockY}px`;
  document.body.classList.add('scroll-locked');
}
function unlockBodyScroll() {
  if (_scrollLockY === null) return;
  const y = _scrollLockY; _scrollLockY = null;
  document.body.classList.remove('scroll-locked');
  document.body.style.top = '';
  window.scrollTo({ top: y, behavior: 'instant' });
}

function afterAnimation(el, fn, fallbackMs) {
  let done = false;
  const run = () => { if (done) return; done = true; el.removeEventListener('animationend', run); fn(); };
  el.addEventListener('animationend', run, { once: true });
  setTimeout(run, fallbackMs);
}


const _dialogs = '.overlay, #month-picker-overlay';
let _activeDialog = null;
const _dialogBack = new WeakMap();

let _dialogClick = null;
document.addEventListener('click', e => {
  _dialogClick = e;
  setTimeout(() => { if (_dialogClick === e) _dialogClick = null; }, 0);
}, true);

function _topDialog() {
  let top = null, level = -Infinity;

  for (const el of document.querySelectorAll(_dialogs)) {
    if (!el.classList.contains('show')) continue;
    const z = Number(getComputedStyle(el).zIndex) || 0;
    if (z >= level) { level = z; top = el; }
  }
  return top;
}

function _syncDialogs() {
  try {
    if (document.getElementById('login-busy')) return;
    const box = document.querySelector('.container'), entry = ['welcome-screen', 'setup-screen'].map(id => document.getElementById(id)).filter(Boolean);
    const main = entry.find(el => el.style.display === 'flex') || box;
    const top = _topDialog();
    const prev = _activeDialog;
    const trigger = _dialogClick?.eventPhase && _dialogClick.target.closest?.('button, [onclick]');
    const hit = trigger || document.activeElement;

    const from = hit?.closest?.('#more-menu') ? document.getElementById('more-menu-btn') || hit : hit;

    if (prev !== top) {
      if (!prev || prev.classList.contains('show')) _dialogBack.set(prev || main, from);
      _activeDialog = top;
    }
    for (const el of document.querySelectorAll(_dialogs)) {
      el.inert = el !== top;
      if (!el.classList.contains('show')) _dialogBack.delete(el);
    }
    for (const el of [box, ...entry]) el.inert = !!top;
    if (prev === top && (!top || top.contains(from))) return;

    const layer = top || main;
    const back = _dialogBack.get(layer);
    _dialogBack.delete(layer);

    const target = back?.isConnected && layer.contains(back) && !back.disabled ? back : layer;
    if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) target.tabIndex = -1;

    target.focus(target === top ? { preventScroll: true, focusVisible: false } : { preventScroll: true });
    if (document.activeElement !== target && target !== layer) {
      layer.tabIndex = -1;
      layer.focus({ preventScroll: true, focusVisible: false });
    }
  } catch (e) { console.warn('[dialog]', e); }
}


document.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !_activeDialog || document.getElementById('login-busy')) return;
  try {
    const top = _activeDialog;
    const controls = [...top.querySelectorAll('button, input, textarea, select, a[href], [tabindex]')]
      .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert]') &&
        el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
    const i = controls.indexOf(document.activeElement);
    if (i < 0 || (e.shiftKey ? i === 0 : i === controls.length - 1)) {
      e.preventDefault();
      const target = e.shiftKey ? controls[controls.length - 1] : controls[0];
      (target || top).focus();
    }
  } catch (err) { console.warn('[dialog]', err); }
});
_syncDialogs();

function openOverlay(id) {
  document.getElementById(id).classList.add('show');
  lockBodyScroll();
  _syncDialogs();
}
function closeOverlay(id) {
  const el = document.getElementById(id);
  el.classList.remove('show');
  el.classList.remove('stack-top');

  if (!document.querySelector('.overlay.show, .month-picker-overlay.show')) {
    unlockBodyScroll();
  }
  _syncDialogs();
}


let _tutOpenAt = null;
function openTutorial(source) {
  _tutOpenAt = Date.now(); _tutShown = true;
  track('tutorial_open', { source: source || 'unknown' });
  openOverlay('tut-overlay');
}
function closeTut() {
  const noRepeat = document.getElementById('tut-no-repeat').checked;
  track('tutorial_close', { noRepeat, dwellSec: _tutOpenAt ? Math.round((Date.now() - _tutOpenAt) / 1000) : 0 });
  _tutOpenAt = null;
  if (noRepeat) localStorage.setItem('tut_done','1');
  closeOverlay('tut-overlay');
  startupPromptDone('tutorial');
}


function applyFontSize(size) {
  document.documentElement.classList.remove('fs-sm', 'fs-md', 'fs-lg');
  document.documentElement.classList.add('fs-' + size);
  document.querySelectorAll('.fs-pick-btn').forEach(btn => {
    btn.classList.toggle('sel', btn.classList.contains('fs-pick-' + size));
  });
}

function setFontSize(size) {
  applyFontSize(size);
  track('change_font_size', { size });
  localStorage.setItem('fontSize', size);
  if (currentUser) {
    db.collection('users').doc(currentUser.uid).set({ fontSize: size }, { merge: true }).catch(() => {});
  }
}

function openFontSizePicker() {
  const current = localStorage.getItem('fontSize') || 'md';
  applyFontSize(current);
  openOverlay('fontsize-overlay');
}


(function() {
  const saved = localStorage.getItem('fontSize');
  if (saved) applyFontSize(saved);
})();


function toggleMoreMenu(e) {
  e.stopPropagation();
  const menu = document.getElementById('more-menu');
  if (menu.classList.contains('show')) {
    menu.classList.remove('show');
    return;
  }

  renderCommitMenuLabel(); _entryHelp();
  const myMsgsBtn = document.getElementById('more-menu-my-msgs');
  if (myMsgsBtn) myMsgsBtn.style.display = currentUser ? 'block' : 'none';



  const rect = document.getElementById('more-menu-btn').getBoundingClientRect();
  menu.style.top = (rect.bottom + 6) + 'px';
  menu.style.right = (window.innerWidth - rect.right) + 'px';
  menu.style.left = 'auto';
  menu.classList.add('show');
  if (typeof _backPut === 'function' && BACK_ON) { _backPut(); _backSettle(); }
}
function closeMoreMenu() {
  document.getElementById('more-menu').classList.remove('show');

  if (!_activeDialog) try { document.getElementById('more-menu-btn').focus({ preventScroll: true }); } catch (e) { console.warn('[dialog]', e); }
}
document.addEventListener('click', () => {
  const m = document.getElementById('more-menu');
  if (m) m.classList.remove('show');
});



let feedbackState = { mood: null, identity: null, category: null, wantReply: null };
const FEEDBACK_VERSES = [
  { t: '「你們要將一切的憂慮卸給神，因為他顧念你們。」', r: '—— 彼得前書 5:7' },
  { t: '「我靠著那加給我力量的，凡事都能做。」', r: '—— 腓立比書 4:13' },
  { t: '「你的話是我腳前的燈，是我路上的光。」', r: '—— 詩篇 119:105' },
  { t: '「我的恩典夠你用的，因為我的能力是在人的軟弱上顯得完全。」', r: '—— 哥林多後書 12:9' },
];

function openFeedback() {
  _entryHelp();
  resetFeedbackForm();
  openOverlay('feedback-overlay');
}

let _fbSeq = 0;
function resetFeedbackForm() {
  _fbSeq++;
  feedbackState = { mood: null, identity: null, category: null, wantReply: null };
  document.querySelectorAll('#feedback-overlay .fb-opt.sel').forEach(el => el.classList.remove('sel'));

  document.querySelectorAll('#fb-want-reply .fb-opt-locked').forEach(el => el.classList.remove('fb-opt-locked'));
  const wrHint = document.getElementById('fb-want-reply-hint');
  if (wrHint) wrHint.style.display = 'none';
  document.getElementById('fb-message').value = '';
  updateFbCount();
  document.getElementById('fb-form').style.display = 'block';
  document.getElementById('fb-thanks').style.display = 'none';
}

function selectFbOption(groupId, field, btn) {
  document.querySelectorAll('#' + groupId + ' .fb-opt').forEach(x => x.classList.remove('sel'));
  btn.classList.add('sel');
  feedbackState[field] = btn.dataset.val;

  if (field === 'identity') {
    applyAnonLockOnWantReply(btn.dataset.val === 'anon');
  }
}



function applyAnonLockOnWantReply(isAnon) {
  const wrEls = document.querySelectorAll('#fb-want-reply .fb-opt');
  const hint = document.getElementById('fb-want-reply-hint');
  if (isAnon) {
    feedbackState.wantReply = 'no';
    wrEls.forEach(el => {
      el.classList.add('fb-opt-locked');
      el.classList.toggle('sel', el.dataset.val === 'no');
    });
    if (hint) hint.style.display = 'block';
  } else {
    wrEls.forEach(el => el.classList.remove('fb-opt-locked'));
    if (hint) hint.style.display = 'none';
  }
}

function updateFbCount() {
  const v = document.getElementById('fb-message').value;
  document.getElementById('fb-count').textContent = `${v.length} / 300`;
}

async function submitFeedback() {
  if (!feedbackState.mood) { showToast('請先選今天的感覺'); return; }
  if (!feedbackState.identity) { showToast('請選擇身份'); return; }
  if (!feedbackState.wantReply) { showToast('請選是否希望收到回覆'); return; }
  if (!feedbackState.category) { showToast('請選擇分類'); return; }


  if (feedbackState.identity === 'named' && !currentUser) {
    openOverlay('feedback-login-prompt');
    return;
  }

  const isAnonymous = feedbackState.identity === 'anon';
  const doc = {
    mood: feedbackState.mood,
    category: feedbackState.category,
    message: document.getElementById('fb-message').value.trim(),
    isAnonymous,
    uid: (!isAnonymous && currentUser) ? currentUser.uid : null,
    displayName: (!isAnonymous && currentUser) ? (currentUser.displayName || null) : null,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    chapter: selectedChapter || null,



    wantReply: feedbackState.wantReply === 'yes',
  };

  const same = _sameUser(), form = _fbSeq;
  try {
    await db.collection('feedback').add(doc);
    track('submit_feedback', { mood: feedbackState.mood, category: feedbackState.category });
    localStorage.setItem('has_submitted_feedback', '1');
    if (same() && form === _fbSeq) showFeedbackThanks();
    setTimeout(() => { if (same() && state.setup) checkAchievements(); }, 1000);
  } catch (e) {
    console.error('Feedback submit error:', e);
    if (same()) showToast('送出失敗，請再試一次');
  }
}

function showFeedbackThanks() {
  document.getElementById('fb-form').style.display = 'none';
  document.getElementById('fb-thanks').style.display = 'block';
  const v = FEEDBACK_VERSES[Math.floor(Math.random() * FEEDBACK_VERSES.length)];
  document.getElementById('fb-verse').innerHTML =
    `<div>${v.t}</div><div style="font-size:calc(12px * var(--fs-k));color:var(--text-soft);margin-top:6px;text-align:right;font-family:'Noto Sans TC',sans-serif;">${v.r}</div>`;
}


function _draftAtRisk() {
  if (_otherOwner()) return false;
  const key = chapterKey(selectedChapter), here = !!document.getElementById('refl-text').value.trim() && (!_doneHere() || _openUndone);
  return here || [..._reflDrafts.keys()].some(k => k !== key) || [..._reflLate.values()].some(l => l.bad);
}
const _keepWriting = login => login ? showConfirm('📝', '還沒完成的默想不會帶過去', '登入後要重新寫。可以先完成這一章，再去登入。', '先不登入', '現在登入')
  : showConfirm('📝', '還沒完成的默想會清掉', '登出後要重新寫。可以先完成這一章，再登出。', '先不登出', '現在登出');

async function goToLoginFromFeedback() {
  if (_homeRun && _draftAtRisk() && await _keepWriting(true)) return;
  closeOverlay('feedback-login-prompt');
  closeOverlay('feedback-overlay');
  handleLineLoginClick();
}

function switchToAnonFeedback() {
  feedbackState.identity = 'anon';
  document.querySelectorAll('#fb-ident .fb-opt').forEach(el => {
    el.classList.toggle('sel', el.dataset.val === 'anon');
  });

  applyAnonLockOnWantReply(true);
  closeOverlay('feedback-login-prompt');
}



let diaryData = [], _diaryAsk = null;





async function readLooseNotes(uid, entries, bare, got) {
  const me = db.collection('users').doc(uid), have = new Set([...entries.map(e => e.key), ..._readChapterPending(uid).map(p => p.key)]);
  const keys = new Set([...bare.keys()].filter(k => !have.has(k)));
  try {
    (await me.collection('events').where('type', '==', 'submit_reflection').get()).forEach(d => {
      const c = d.data().chapter;
      if (c == null) return;
      const key = chapterKey(/^\d+$/.test(c) ? Number(c) : c);
      if (!have.has(key)) keys.add(key);
    });
  } catch (e) { console.warn('Diary events error:', e); }
  await Promise.all([...keys].map(async key => {
    const all = [];
    try { (await me.collection('chapters').doc(key).collection('reflections').get()).forEach(d => { const t = d.data().reflectionText; if (t) all.push([Number(d.id) || 0, t]); }); } catch (e) { return; }
    const last = all.sort((a, b) => a[0] - b[0]).pop();
    if (!last) return;
    const [wroteAt, reflectionText] = last, done = bare.get(key);
    got.push(done ? { key, ...done, reflectionText, hasReflection: true, date: (done.date || '') + '・完成紀錄沒有附上這段' } : { key, reflectionText, hasReflection: true, wroteAt, date: (wroteAt ? dateStr(new Date(wroteAt)) : '') + (state.completed?.[key] ? '' : '・這章還沒完成') });
  }));
}


async function readDiary() {
  if (!currentUser) return { status: 'guest', entries: [] };
  const uid = currentUser.uid, seq = _authSeq, mine = () => currentUser?.uid === uid && seq === _authSeq && !_ownerDrifted() && stateBelongsToCurrentUser();
  if (!mine()) return { status: 'stale', entries: [] };
  try {
    const snapshot = await _withTimeout(db.collection('users').doc(uid).collection('chapters').orderBy('completedAt', 'desc').get(), MAIN_DOC_TIMEOUT_MS);
    if (!mine()) return { status: 'stale', entries: [] };
    const entries = [], bare = new Map();
    snapshot.forEach(doc => { const d = doc.data(); if (d.reflectionText || d.hasReflection) entries.push({ key: doc.id, ...d }); else bare.set(doc.id, d); });
    const got = [];
    await _withTimeout(readLooseNotes(uid, entries, bare, got), 5000).catch(() => {});
    const loose = got.slice();
    if (!mine()) return { status: 'stale', entries: [] };
    if (loose.length) {
      const at = e => e.wroteAt || (e.completedAt?.toMillis ? e.completedAt.toMillis() : (e.completedAt?.seconds || 0) * 1000);
      entries.push(...loose); entries.sort((x, y) => at(y) - at(x));
    }
    return { status: 'ok', entries };
  } catch (e) { console.warn('Diary load error:', e); return { status: mine() ? 'failed' : 'stale', entries: [] }; }
}

function _dropDiary() {
  diaryData = []; _diaryAsk = null;
  for (const id of ['diary-detail', 'diary']) {
    const box = document.getElementById(id + (id === 'diary' ? '-list' : '-content'));
    if (box) box.innerHTML = '';
    if (document.getElementById(id + '-overlay')?.classList.contains('show')) closeOverlay(id + '-overlay');
  }
}

async function openDiary() {
  if (!currentUser) {
    showToast('登入後可保存和回顧靈修日記');
    return;
  }

  track('diary_open');
  document.getElementById('diary-search').value = '';
  document.getElementById('diary-list').innerHTML = '<div class="diary-empty"><span class="dot"></span><span class="dot"></span><span class="dot"></span> 載入中</div>';
  openOverlay('diary-overlay');
  const ask = _diaryAsk = {};
  diaryData = [];

  const { status, entries } = await readDiary();
  if (ask !== _diaryAsk) return;
  if (status !== 'ok') { document.getElementById('diary-list').innerHTML = '<div class="diary-empty">載入失敗，請重試</div>'; return; }
  diaryData = entries;
  renderDiaryList(diaryData);
}

function renderDiaryList(entries) {
  const el = document.getElementById('diary-list');
  if (entries.length === 0) {
    el.innerHTML = '<div class="diary-empty">📖 還沒有靈修日記<br><br>完成靈修並填寫默想後，<br>你的文字會保存在這裡。</div>';
    return;
  }


  const groups = {};
  entries.forEach(e => {


    const _bk = bookOfChapter(e.key);
    const bookName = _bk ? _bk.name : '其他';
    if (!groups[bookName]) groups[bookName] = [];
    groups[bookName].push(e);
  });

  let html = `<div style="font-size:calc(12px * var(--fs-k));color:var(--text-soft);margin-bottom:10px;">共 ${entries.length} 篇</div>`;
  for (const [book, items] of Object.entries(groups)) {
    html += `<div class="diary-book-group"><div class="diary-book-title">${book}</div>`;
    items.forEach(e => {
      const ch = getChapterInfo(e.key);
      const title = ch?.reflectionTitle || '';
      const chLabel = chapterFull(ch?.chapter || e.key);
      const preview = e.reflectionText ? escapeHtmlMyMsg(e.reflectionText.slice(0, 60)) + (e.reflectionText.length > 60 ? '...' : '') : '（有填寫默想，但文字未保存）';
      const date = e.date || '';
      html += `<div class="diary-card" onclick="showDiaryDetail('${escapeHtmlMyMsg(e.key)}')">
        <div class="diary-card-header"><span class="diary-card-chapter">${chLabel}</span><span class="diary-card-date">${date}</span></div>
        ${title ? `<div class="diary-card-title">💭 ${title}</div>` : ''}
        <div class="diary-card-preview">${preview}</div>
      </div>`;
    });
    html += '</div>';
  }
  el.innerHTML = html;
}

function filterDiary() {
  const q = document.getElementById('diary-search').value.trim().toLowerCase();
  if (!q) { renderDiaryList(diaryData); return; }
  const filtered = diaryData.filter(e => {
    const ch = getChapterInfo(e.key);
    const chLabel = chapterFull(ch?.chapter || e.key).toLowerCase();
    const text = (e.reflectionText || '').toLowerCase();
    const title = (ch?.reflectionTitle || '').toLowerCase();
    return chLabel.includes(q) || text.includes(q) || title.includes(q);
  });
  renderDiaryList(filtered);
}

function showDiaryDetail(key) {
  const entry = diaryData.find(e => e.key === key);
  if (!entry) return;

  track('diary_detail', { chapter: key });
  const info = getChapterInfo(key);
  const chLabel = chapterFull(info?.chapter || key);
  const title = info?.reflectionTitle || '';
  function details(ch) {
    let detail = '';
    const prompt = ch?.reflection || '';
    const choiceText = ch && entry.choiceSelected ? ch.choices?.find(c => c.k === entry.choiceSelected)?.text || '' : '';
    const responseText = ch && entry.choiceSelected ? ch.responses?.[entry.choiceSelected] || '' : '';
    if (choiceText) {
      detail += `<div class="diary-detail-section">
        <div class="diary-detail-label">🎭 你的選擇</div>
        <div class="diary-detail-choice">${entry.choiceSelected}. ${choiceText}</div>
      </div>`;
    }
    if (responseText) {
      detail += `<div class="diary-detail-section">
        <div class="diary-detail-label">💬 情境回應</div>
        <div class="diary-detail-ai">${responseText}</div>
      </div>`;
    }

    const iaSum = ch && entry.interact ? interactSummary(ch) : null;
    if (iaSum) {
      detail += `<div class="diary-detail-section">
        <div class="diary-detail-label">${iaSum.title}</div>
        <div class="diary-detail-ai">${iaSum.lines.map(l => `${escapeHtmlMyMsg(l.text)}（${escapeHtmlMyMsg(l.ref)}）`).join('<br>')}</div>
      </div>`;
    }
    if (title) {
      detail += `<div class="diary-detail-section">
        <div class="diary-detail-label">💭 默想主題：${title}</div>
        <div style="font-size:calc(12px * var(--fs-k));color:var(--text-soft);line-height:1.7;margin-bottom:8px;">${prompt.replace(/\\n/g, '<br>')}</div>
      </div>`;
    }
    return detail;
  }
  const timeLabel = { morning:'🌅 清晨', afternoon:'☀️ 下午', evening:'🌆 傍晚', night:'🌙 深夜' }[entry.timeOfDay] || '';

  let html = `<div style="text-align:center;margin-bottom:14px;">
    <div style="font-size:calc(18px * var(--fs-k));font-weight:900;">${chLabel}</div>
    <div style="font-size:calc(12px * var(--fs-k));color:var(--text-soft);margin-top:4px;">${entry.date || ''} ${timeLabel}</div>
  </div>`;

  const ch = getChapter(key);
  const waiting = !ch && info;
  html += waiting ? '<div role="status" class="diary-detail-section">正在翻開這一章…</div>' : details(ch);
  if (entry.reflectionText) {
    html += `<div class="diary-detail-section">
      <div class="diary-detail-label">✍️ 你的默想</div>
      <div class="diary-detail-text">${escapeHtmlMyMsg(entry.reflectionText).replace(/\n/g, '<br>')}</div>
    </div>`;
  }
  const aiText = entry.aiResponse || entry.aiResponseGemma || entry.aiResponseGemini || '';
  if (aiText) {
    html += `<div class="diary-detail-section">
      <div class="diary-detail-label">✨ 靈修回應</div>
      <div class="diary-detail-ai">${escapeHtmlMyMsg(aiText)}</div>
    </div>`;
  }

  document.getElementById('diary-detail-content').innerHTML = html;
  openOverlay('diary-detail-overlay');
  if (!waiting) return;
  const slot = document.querySelector('#diary-detail-content [role="status"]');
  if (_finalizing != null) { slot.textContent = '暫時無法載入'; return; }
  const seq = _authSeq, owner = getStateOwner();
  ContentStore.load(key).then(result => {
    if (seq !== _authSeq || owner !== getStateOwner() || !slot.isConnected ||
        !document.getElementById('diary-detail-overlay').classList.contains('show') ||
        document.getElementById('login-busy') || !diaryData.includes(entry)) return;
    if (result.ok) slot.outerHTML = details(getChapter(key));
    else slot.textContent = '暫時無法載入';
  });
}








const moodEmoji = { '平靜':'😇','有動力':'🔥','有點累':'😴','經文太難':'🤔','其他':'✏️' };
const catEmoji = { '靈性感受':'🙏','遊戲體驗':'🎮','我的異象':'💡','其他':'✏️' };

let myMessagesData = [];


function _dropMessages(prev) {
  setUnreadDots(false);
  isThreadSending = false;
  myMessagesData = []; currentThreadDocId = null; currentThreadData = null; currentThreadMessages = [];
  for (const id of ['my-msgs-list', 'thread-body', 'thread-badge']) { const box = document.getElementById(id); if (box) box.innerHTML = ''; }
  const text = document.getElementById('thread-text'); if (text) { text.value = ''; text.disabled = false; }
  const shut = ['my-msg-thread-overlay', 'my-msgs-overlay'];
  if (prev && prev.uid !== currentUser?.uid) { resetFeedbackForm(); shut.push('feedback-login-prompt', 'feedback-overlay'); }
  for (const id of shut) if (document.getElementById(id)?.classList.contains('show')) closeOverlay(id);
  _entryHelp();
}

function _sameUser() { const uid = currentUser?.uid, seq = _authSeq; return () => currentUser?.uid === uid && seq === _authSeq; }

async function openMyMessages() {
  if (!currentUser) {
    showToast('登入後可查看自己的留言');
    return;
  }
  _sheetLook();
  document.getElementById('my-msgs-list').innerHTML = '<div class="diary-empty"><span class="dot"></span><span class="dot"></span><span class="dot"></span> 載入中</div>';
  openOverlay('my-msgs-overlay');

  const same = _sameUser();
  try {
    const snapshot = await db.collection('feedback')
      .where('uid', '==', currentUser.uid)
      .orderBy('createdAt', 'desc')
      .get();
    if (!same()) return;
    myMessagesData = [];
    snapshot.forEach(doc => {
      myMessagesData.push({ id: doc.id, ...doc.data() });
    });
    renderMyMessagesList(myMessagesData);
  } catch (e) {
    if (!same()) return;
    console.warn('My messages load error:', e);

    if (String(e.message || '').includes('requires an index')) {
      document.getElementById('my-msgs-list').innerHTML = '<div class="diary-empty">⚠️ 需建立 Firestore 索引<br><br>請聯絡管理員（看 console 取得建立連結）</div>';
      console.error('Firestore index needed:', e.message);
    } else {
      document.getElementById('my-msgs-list').innerHTML = '<div class="diary-empty">載入失敗，請重試</div>';
    }
  }
}

function renderMyMessagesList(entries) {
  const el = document.getElementById('my-msgs-list');
  if (entries.length === 0) {
    el.innerHTML = '<div class="diary-empty">📭 還沒有留言<br><br>下次想跟團隊說點什麼，<br>記得在曠野呼聲選「具名」就會收進這裡。</div>';
    return;
  }


  let html = `<div style="font-size:calc(12px * var(--fs-k));color:var(--text-soft);margin-bottom:10px;">共 ${entries.length} 則</div>`;
  entries.forEach(d => {
    const status = normalizeFeedbackStatus(d);
    const badge = renderMyMsgBadge(status);
    const unread = normalizeUnread(d, 'player');
    const unreadDot = unread ? '<span class="unread-dot" style="margin-right:6px;vertical-align:middle;" title="新回覆"></span>' : '';

    const ts = d.createdAt && typeof d.createdAt.toDate === 'function' ? d.createdAt.toDate() : null;
    const date = ts ? `${ts.getFullYear()}/${String(ts.getMonth()+1).padStart(2,'0')}/${String(ts.getDate()).padStart(2,'0')}` : '—';
    const mood = d.mood ? `${moodEmoji[d.mood] || ''} ${d.mood}` : '';
    const cat = d.category ? `${catEmoji[d.category] || ''} ${d.category}` : '';
    const msg = (d.message || '').trim();
    const preview = msg
      ? `<div class="my-msg-preview">${escapeHtmlMyMsg(msg.slice(0, 40))}${msg.length > 40 ? '…' : ''}</div>`
      : '<div class="my-msg-preview-empty">（沒有文字內容）</div>';
    html += `<div class="my-msg-card" onclick="openMyMessageThread('${escapeHtmlMyMsg(d.id)}')">
      <div class="my-msg-row">
        <span class="my-msg-date">${date}</span>
        <span style="display:inline-flex;align-items:center;">${unreadDot}${badge}</span>
      </div>
      <div class="my-msg-meta"><span>${mood}</span><span>${cat}</span></div>
      ${preview}
    </div>`;
  });
  el.innerHTML = html;
}

function renderMyMsgBadge(status) {

  if (status === 'awaiting_admin' || status === 'new') {
    return '<span class="my-msg-badge my-msg-badge-wait">🕊️ 等待回覆</span>';
  }
  if (status === 'awaiting_player') {
    return '<span class="my-msg-badge my-msg-badge-replied">💬 已回覆</span>';
  }
  return '<span class="my-msg-badge my-msg-badge-closed">✓ 已結束</span>';
}







let currentThreadDocId = null;
let currentThreadData = null;
let currentThreadMessages = [];
let isThreadSending = false;

let _threadSeq = 0;
async function openMyMessageThread(docId) {
  if (!currentUser) {
    showToast('登入後可查看對話');
    return;
  }
  currentThreadDocId = docId; _threadSeq++;
  isThreadSending = false;


  document.getElementById('thread-body').innerHTML = '<div class="diary-empty"><span class="dot"></span><span class="dot"></span><span class="dot"></span> 載入中</div>';
  document.getElementById('thread-text').value = ''; document.getElementById('thread-text').disabled = false;
  document.getElementById('thread-count').textContent = '0 / 300';
  document.getElementById('thread-closed-hint').style.display = 'none';
  document.getElementById('thread-send-btn').disabled = true;
  openOverlay('my-msg-thread-overlay');

  const same = _sameUser(), open = _threadSeq, here = () => same() && currentThreadDocId === docId && open === _threadSeq;
  try {
    const feedbackRef = db.collection('feedback').doc(docId);
    const [parentSnap, messagesSnap] = await Promise.all([
      feedbackRef.get(),
      feedbackRef.collection('messages').orderBy('createdAt', 'asc').get(),
    ]);
    if (!here()) return;
    if (!parentSnap.exists) {
      document.getElementById('thread-body').innerHTML = '<div class="diary-empty">⚠️ 留言不存在或已被刪除</div>';
      return;
    }
    currentThreadData = { id: docId, ...parentSnap.data() };
    currentThreadMessages = [];
    messagesSnap.forEach(d => currentThreadMessages.push({ id: d.id, ...d.data() }));
    renderThreadView();


    if (normalizeUnread(currentThreadData, 'player')) {
      feedbackRef.update(playerMarkReadUpdate())
        .catch(e => console.warn('Mark as read failed:', e));
    }
  } catch (e) {
    if (!here()) return;
    console.warn('Thread load error:', e);
    if (String(e.message || '').includes('requires an index')) {
      document.getElementById('thread-body').innerHTML = '<div class="diary-empty">⚠️ 需建立 Firestore 索引<br><br>請聯絡管理員（看 console 取得建立連結）</div>';
      console.error('Firestore index needed:', e.message);
    } else {
      document.getElementById('thread-body').innerHTML = '<div class="diary-empty">載入失敗，請重試<br><br><button class="sky-btn" onclick="retryOpenThread()" style="width:auto;margin:10px 0 0;padding:6px 14px;font-size:calc(13px * var(--fs-k));">重試</button></div>';
    }
  }
}

function retryOpenThread() {
  if (currentThreadDocId) openMyMessageThread(currentThreadDocId);
}

function renderThreadView() {
  const d = currentThreadData;
  const status = normalizeFeedbackStatus(d);


  document.getElementById('thread-badge').innerHTML = renderMyMsgBadge(status);


  const ts = d.createdAt && typeof d.createdAt.toDate === 'function' ? d.createdAt.toDate() : null;
  const dateStr = ts ? formatThreadTime(ts) : '—';
  const mood = d.mood ? `${moodEmoji[d.mood] || ''} ${d.mood}` : '';
  const cat = d.category ? `${catEmoji[d.category] || ''} ${d.category}` : '';


  let html = `<div class="thread-origin">
    <div class="thread-origin-meta"><span>${mood}</span><span>${cat}</span><span class="thread-time">${dateStr}</span></div>
    <div class="thread-origin-text">${d.message ? escapeHtmlMyMsg(d.message) : '<span class="thread-origin-text-empty">（沒有文字內容）</span>'}</div>
  </div>`;


  currentThreadMessages.forEach(m => {
    const mTs = m.createdAt && typeof m.createdAt.toDate === 'function' ? m.createdAt.toDate() : null;
    const mTime = mTs ? formatThreadTime(mTs) : '—';
    const isPlayer = m.role === 'player';
    const isAi = m.authorType === 'ai';
    const bubbleClass = isPlayer ? 'thread-bubble-player' : 'thread-bubble-admin';
    const aiPrefix = (!isPlayer && isAi) ? '<span class="thread-ai-icon">🤖</span>' : '';
    html += `<div class="thread-msg ${isPlayer ? 'thread-msg-right' : 'thread-msg-left'}">
      <div class="thread-bubble ${bubbleClass}">${aiPrefix}${escapeHtmlMyMsg(m.text || '')}</div>
      <div class="thread-time">${mTime}</div>
    </div>`;
  });

  document.getElementById('thread-body').innerHTML = html;


  const body = document.getElementById('thread-body');
  body.scrollTop = body.scrollHeight;


  if (status === 'closed') {
    setThreadInputClosed(true, '這個對話已結束。如有新事項，請另外送一筆曠野呼聲。');
  } else {
    setThreadInputClosed(false, '');
  }
}

function setThreadInputClosed(closed, hint) {
  const ta = document.getElementById('thread-text');
  const btn = document.getElementById('thread-send-btn');
  const hintEl = document.getElementById('thread-closed-hint');
  if (closed) {
    ta.readOnly = true;
    ta.placeholder = '對話已結束';
    btn.disabled = true;
    hintEl.textContent = hint;
    hintEl.style.display = 'block';
  } else {
    ta.readOnly = false;
    ta.placeholder = '輸入訊息...';
    hintEl.style.display = 'none';
    btn.disabled = ta.value.trim().length === 0 || isThreadSending;
  }
}

function updateThreadCount() {
  const v = document.getElementById('thread-text').value;
  document.getElementById('thread-count').textContent = `${v.length} / 300`;

  const status = currentThreadData ? normalizeFeedbackStatus(currentThreadData) : null;
  if (status !== 'closed') {
    document.getElementById('thread-send-btn').disabled = v.trim().length === 0 || isThreadSending;
  }
}



async function sendThreadMessage() {
  if (isThreadSending) return;
  if (!currentUser || !currentThreadDocId) return;

  const ta = document.getElementById('thread-text');
  const text = ta.value.trim();
  if (text.length === 0) return;


  const status = currentThreadData ? normalizeFeedbackStatus(currentThreadData) : null;
  if (status === 'closed') {
    showToast('對話已結束，無法追訊息');
    return;
  }

  const same = _sameUser(), id = currentThreadDocId, open = _threadSeq, here = () => same() && currentThreadDocId === id && open === _threadSeq;
  isThreadSending = true;
  ta.disabled = true;
  document.getElementById('thread-send-btn').disabled = true;

  try {

    const feedbackRef = db.collection('feedback').doc(currentThreadDocId);
    const msgRef = feedbackRef.collection('messages').doc();
    const ts = firebase.firestore.FieldValue.serverTimestamp();

    const batch = db.batch();
    batch.set(msgRef, {
      role: 'player',
      text,
      createdAt: ts,
      authorUid: currentUser.uid,
      authorType: 'human',
    });

    batch.update(feedbackRef, playerReplyUpdate({
      serverTimestamp: ts,
      increment: firebase.firestore.FieldValue.increment,
    }));
    await batch.commit();
    if (!here()) return;





    currentThreadData.status = 'awaiting_admin';
    currentThreadData.unreadByAdmin = true;
    currentThreadData.messageCount = (currentThreadData.messageCount || 0) + 1;
    currentThreadMessages.push({
      id: msgRef.id, role: 'player', text,
      createdAt: firebase.firestore.Timestamp.now(),
      authorUid: currentUser.uid, authorType: 'human',
    });


    ta.value = '';
    document.getElementById('thread-count').textContent = '0 / 300';
    isThreadSending = false;
    ta.disabled = false;
    renderThreadView();
  } catch (e) {
    console.warn('Send message error:', e);
    if (same()) showToast('送出失敗，請稍後再試');
    if (!here()) return;
    isThreadSending = false;
    ta.disabled = false;

    document.getElementById('thread-send-btn').disabled = ta.value.trim().length === 0;
  }
}

function closeMyMsgThread() {
  closeOverlay('my-msg-thread-overlay');
  currentThreadDocId = null;
  currentThreadData = null;
  currentThreadMessages = [];

  if (currentUser) {
    refreshMyMessagesList();

    checkUnreadFeedback({ toast: false });
  }
}

async function refreshMyMessagesList() {
  const same = _sameUser();

  try {
    const snapshot = await db.collection('feedback')
      .where('uid', '==', currentUser.uid)
      .orderBy('createdAt', 'desc')
      .get();
    if (!same()) return;
    myMessagesData = [];
    snapshot.forEach(doc => myMessagesData.push({ id: doc.id, ...doc.data() }));
    renderMyMessagesList(myMessagesData);
  } catch (e) {
    console.warn('My messages refresh error:', e);
  }
}




const UNREAD_TOAST_SESSION_KEY = 'feedback_unread_toast_shown';

let _unread = false;
function setUnreadDots(visible) {
  const was = _unread; _unread = !!visible;
  const ids = ['more-btn-dot', 'my-msgs-menu-dot', 'fb-msgs-dot'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = visible ? 'inline-block' : 'none';
  });
  if (was !== _unread) _homeNote();
}

async function checkUnreadFeedback({ toast = false } = {}) {
  if (!currentUser) {
    setUnreadDots(false);
    return;
  }
  const same = _sameUser();
  try {
    const snap = await db.collection('feedback')
      .where('uid', '==', currentUser.uid)
      .where('unreadByPlayer', '==', true)
      .limit(1)
      .get();
    if (!same()) return;
    const hasUnread = !snap.empty;
    setUnreadDots(hasUnread);


    if (toast && hasUnread && !sessionStorage.getItem(UNREAD_TOAST_SESSION_KEY)) {
      showToast('💌 你有新的回覆，到「我的留言」看看');
      sessionStorage.setItem(UNREAD_TOAST_SESSION_KEY, '1');
    }
  } catch (e) {
    console.warn('checkUnreadFeedback error:', e);

    if (String(e.message || '').includes('requires an index')) {
      console.error('Firestore index needed (uid + unreadByPlayer):', e.message);
    }
  }
}


function closeMyMessagesList() {
  closeOverlay('my-msgs-overlay');
  if (currentUser) {
    checkUnreadFeedback({ toast: false });
  }
}


let _confirmBack = 'cp-ok';
function showConfirm(icon, title, msg, okLabel, cancelLabel, backIs = true) {
  _confirmBack = backIs ? 'cp-ok' : 'cp-cancel';
  return new Promise(resolve => {
    document.getElementById('cp-icon').textContent = icon;
    document.getElementById('cp-title').textContent = title;
    document.getElementById('cp-msg').textContent = msg;
    document.getElementById('cp-ok').textContent = okLabel;
    document.getElementById('cp-cancel').textContent = cancelLabel;
    document.getElementById('cp-ok').onclick = () => { closeOverlay('confirm-overlay'); resolve(true); };
    document.getElementById('cp-cancel').onclick = () => { closeOverlay('confirm-overlay'); resolve(false); };
    openOverlay('confirm-overlay');
  });
}



function showToast(msg) {
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText='position:fixed;bottom:30px;left:16px;right:16px;margin:0 auto;width:fit-content;background:var(--green-ink);color:white;padding:10px 22px;border-radius:20px;font-size:calc(14px * var(--fs-k));font-weight:700;z-index:999;box-shadow:0 4px 14px rgba(76,175,80,.4);animation:popIn .3s var(--ease-out);transition:opacity .2s ease,transform .2s ease;text-align:center;';
  document.body.appendChild(t);

  setTimeout(()=>{t.style.opacity='0';t.style.transform='translateY(8px)';},1800);
  setTimeout(()=>t.remove(),2000);
}



function launchConfetti() {
  const colors=['#7BC67E','#FFD54F','#FF8A65','#9C7BB5','#64B5F6'];
  for(let i=0;i<28;i++) setTimeout(()=>{
    const el=document.createElement('div');
    el.style.cssText=`position:fixed;width:10px;height:10px;border-radius:2px;left:${Math.random()*100}vw;top:-10px;background:${colors[Math.floor(Math.random()*colors.length)]};transform:rotate(${Math.random()*360}deg);animation:confetti-fall ${2+Math.random()}s ease-in forwards;pointer-events:none;z-index:200;`;
    document.body.appendChild(el);
    setTimeout(()=>el.remove(),3500);
  }, i*60);
}



let _currentPage = 'devotion';
function switchPage(name) {
  if (name !== _currentPage) track('page_switch', { page: name, from: _currentPage });
  _currentPage = name;

  if (name === 'books') { renderTitleBar(); renderLibraryPage(); renderBadgesPage(); }
  ['devotion','books','changelog'].forEach(p=>{
    document.getElementById('page-'+p).classList.toggle('show',p===name);
    const tab = document.getElementById('tab-'+p);
    if (tab) tab.classList.toggle('active',p===name);
  });
  window.scrollTo(0,0);
}







const BACK_ON = true, _BACK_MAX = 10;
let _backSeen = 0, _backDrain = false, _backTimer = null, _backGone = false;
const _backAt = () => Number(history.state?.jrBack) || 0;
const _backPut = () => {
  if (_backAt() >= _BACK_MAX) return;
  try {
    history.scrollRestoration = 'manual';
    history.pushState({ jrBack: _backAt() + 1 }, '');
    _backSeen = _backAt();
  } catch (e) {}
};

function _backStep() {
  const top = _topDialog();
  if (top) {
    if (top.id === 'mood-overlay') return () => { _pendingChapterPick = _pendingMood = null; closeOverlay(top.id); };
    if (top.id === 'feedback-login-prompt') return () => closeOverlay(top.id);
    const btn = top.id === 'confirm-overlay' ? document.getElementById(_confirmBack) : [...top.querySelectorAll('[onclick]')].find(b => /^(close|skipProfileNudge)/.test(b.getAttribute('onclick')));
    return () => btn ? btn.click() : closeOverlay(top.id);
  }
  const r = _homeRun;
  if (r?.module) {
    if (r.tour) return () => _tourClose(r, true);
    if (r.page || r.pages) return () => {
      const bar = [...r.host.querySelectorAll('.jh-reader-bar button')].filter(b => b.textContent === '返回' && b.getClientRects().length).pop();
      if (bar) bar.click();
      else if (r.page) r.actions.leaveReading();
      else _pagesClose(r, true);
    };
  }
  if (document.getElementById('more-menu')?.classList.contains('show')) return closeMoreMenu;
  if (_hBody.contains('focus-mode')) return () => exitFocusMode();
  if (!r && _currentPage !== 'devotion') return () => switchPage('devotion');
  return null;
}
const _backInGame = () => !!state.setup && document.getElementById('main-app')?.style.display !== 'none' && !document.getElementById('login-busy');

function _backSettle(wait = 700, left = 20) {
  clearTimeout(_backTimer);
  _backTimer = setTimeout(() => {
    if (!_backInGame() || _backDrain || _backGone) return;
    if (document.querySelector('#home-root [aria-busy="true"]')) return left && _backSettle(700, left - 1);
    const n = _backAt();
    if (_backStep()) { if (!n) _backPut(); }
    else if (n) { _backDrain = true; history.go(-n); setTimeout(() => { _backDrain = false; }, 1500); }
  }, wait);
}
if (BACK_ON) {
  _backSeen = _backAt();
  if (_backSeen) _backSettle(3000);
  window.addEventListener('beforeunload', () => { _backGone = true; setTimeout(() => { _backGone = false; }, 5000); });
  window.addEventListener('pageshow', () => { _backGone = false; });
  window.addEventListener('click', e => {
    const btn = e.isTrusted && _backInGame() && e.target.closest?.('button, [onclick], [role="button"], summary');
    if (!btn) return;
    if (/(登入|重新整理|再試一次|重試)$/.test(btn.textContent.trim())) return clearTimeout(_backTimer);
    _backPut();
    _backSettle();
  });
  window.addEventListener('popstate', () => {
    const n = _backAt(), back = n < _backSeen;
    _backSeen = n;
    if (_backDrain) { _backDrain = false; if (!n) try { history.scrollRestoration = 'auto'; } catch (e) {} return; }
    if (!back || !_backInGame()) return;
    try { _backStep()?.(); } catch (e) { console.warn('[back]', e); }
    _backSettle();
  });
}









document.addEventListener('DOMContentLoaded', () => {


  const _reflEl = document.getElementById('refl-text');
  if (_reflEl) {
    const _markReflStart = () => { if (_reflEditStart == null) _reflEditStart = Date.now(); };
    _reflEl.addEventListener('focus', _markReflStart);
    _reflEl.addEventListener('input', _markReflStart);
    _reflEl.addEventListener('input', renderEditNote);
  }
  if (state.setup) {
    showMainAppScreen();


    const _suppress = typeof SUPPRESS_VERSION_POPUP !== 'undefined' && SUPPRESS_VERSION_POPUP;
    _startupQueue = [
      { id: 'finale', when: () => !!new URLSearchParams(location.search).get('nt') || ntFinalePending(),
        show: () => maybeShowNtFinale(), delay: 0 },
      { id: 'version', when: () => shouldShowVersionNotice(localStorage.getItem('last_seen_version'), GAME_VERSION, _suppress),
        show: () => { _versionNoticeShown = true; showVersionNotice(); }, delay: 600 },
      { id: 'tutorial', when: () => !localStorage.getItem('tut_done') && !_tutByHome(),
        show: () => _tutByHome() ? startupPromptNext() : openTutorial(_versionNoticeShown ? 'version' : 'first'), delay: 500 },
    ];
    _bootPrompts = true;
    startupPromptNext();
  } else if (localStorage.getItem('login_choice_made') === '1' || new URLSearchParams(location.search).get('code')) {


    showSetupScreen();
  } else {
    showWelcomeScreen();
  }
});


document.addEventListener('DOMContentLoaded', () => { handleLineCallback(); });

function showVersionNotice() {
  document.getElementById('ver-num').textContent = `v${GAME_VERSION}`;
  const notesEl = document.getElementById('ver-notes');
  notesEl.innerHTML = (VERSION_NOTES || []).map(n =>
    `<div style="font-size:calc(13px * var(--fs-k));line-height:1.7;padding:4px 0;border-bottom:1px solid rgba(61,43,31,.07);display:flex;gap:8px;"><span>${n}</span></div>`
  ).join('');
  openOverlay('version-overlay');
}

function closeVersionNotice() {
  localStorage.setItem('last_seen_version', GAME_VERSION);
  closeOverlay('version-overlay');
  startupPromptDone('version', 300);
}




const NT_FINALE_START = '2026-08-28';
const NT_FINALE_END = '2026-09-06';
const NT_FINALE_THRESHOLD = 21;

function ntFinalePersonal() {
  const completed = state.completed || {};
  const n = Object.keys(completed).length;
  const dates = [...new Set(Object.values(completed).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
  const best = Math.max(bestStreak(completed), state.streak || 0);
  const first = dates[0] ? `${parseInt(dates[0].slice(5, 7))} 月 ${parseInt(dates[0].slice(8, 10))} 日` : null;
  return { n, best, first, refl: cachedStats.reflectionCount || 0 };
}

function showNtFinale(personal) {
  const el = document.getElementById('nt-finale-personal');
  if (personal) {
    el.style.display = '';
    el.innerHTML = `<div style="background:rgba(255,255,255,.78);border-radius:13px;padding:14px;margin-bottom:12px;border:1.5px solid var(--sand-dark);">
      <div style="font-size:calc(13px * var(--fs-k));font-weight:700;color:var(--warm-ink);margin-bottom:8px;">—— 你的足跡 ——</div>
      <div style="font-size:calc(15px * var(--fs-k));padding:3px 0;">你完成了 <b>${personal.n}</b> 章${personal.refl ? `・寫下 <b>${personal.refl}</b> 篇默想` : ''}</div>
      <div style="font-size:calc(15px * var(--fs-k));padding:3px 0;">最長連續 <b>${personal.best}</b> 天</div>
      ${personal.first ? `<div style="font-size:calc(15px * var(--fs-k));padding:3px 0;">你的旅程始於 ${personal.first}</div>` : ''}
      ${personal.mock ? '<div style="font-size:calc(11px * var(--fs-k));color:var(--text-soft);margin-top:4px;">（預覽示意數字）</div>' : ''}
    </div>`;
  } else {
    el.style.display = 'none';
  }
  openOverlay('nt-finale-overlay');

  if (!new URLSearchParams(location.search).get('nt')) {
    _finaleOpenAt = Date.now();
    track('finale_view', { hasPersonal: !!(personal && !personal.mock), chapters: personal && !personal.mock ? personal.n : 0 });
  }
}

let _finaleOpenAt = null;




let _startupQueue = [];
let _versionNoticeShown = false;
let _activeStartupPrompt = null;
function startupPromptNext(delayMs) {
  _activeStartupPrompt = null;
  const p = _startupQueue.shift();
  if (!p) { _bootPrompts = false; _guideOffer(); return; }
  if (p.when()) {
    setTimeout(() => { _activeStartupPrompt = p.id; p.show(); }, delayMs != null ? delayMs : p.delay);
  } else {
    startupPromptNext(delayMs);
  }
}

function startupPromptDone(id, delayMs) {
  if (_activeStartupPrompt !== id) return;
  startupPromptNext(delayMs);
}

function ntFinalePending() {
  if (new URLSearchParams(location.search).get('nt')) return false;
  if (localStorage.getItem('nt_finale_seen')) return false;
  const today = todayStr();
  return today >= NT_FINALE_START && today <= NT_FINALE_END;
}
function closeNtFinale() {
  const p = new URLSearchParams(location.search).get('nt');
  if (p !== 'preview' && p !== 'preview2') localStorage.setItem('nt_finale_seen', '1');
  if (_finaleOpenAt != null) {
    track('finale_close', { dwellSec: Math.round((Date.now() - _finaleOpenAt) / 1000) });
    _finaleOpenAt = null;
  }
  closeOverlay('nt-finale-overlay');
  startupPromptDone('finale', 400);
}

function maybeShowNtFinale() {
  const p = new URLSearchParams(location.search).get('nt');
  if (p === 'preview' || p === 'preview2') {
    let personal = null;
    if (p === 'preview2') {
      personal = ntFinalePersonal();
      if (personal.n < NT_FINALE_THRESHOLD) personal = { n: 108, best: 105, first: '3 月 14 日', refl: 96, mock: true };
    }
    setTimeout(() => showNtFinale(personal), 800);
    return;
  }
  if (localStorage.getItem('nt_finale_seen')) return;
  const today = todayStr();
  if (today < NT_FINALE_START || today > NT_FINALE_END) return;
  let tries = 0;
  const wait = () => {
    if (document.querySelector('.overlay.show')) {
      if (++tries < 40) { setTimeout(wait, 1500); } else { startupPromptDone('finale'); }
      return;
    }
    const personal = ntFinalePersonal();
    showNtFinale(personal.n >= NT_FINALE_THRESHOLD ? personal : null);
  };
  setTimeout(wait, 700);
}


document.querySelectorAll('textarea, input[type="text"], input[type="password"]').forEach(el => {
  el.addEventListener('focus', () => {
    setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
  });
});
