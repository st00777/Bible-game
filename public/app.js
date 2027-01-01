// ══ 靈修冒險 app.js — 遊戲主邏輯（2026-09-01 D2 自 bible-game-v2.html 抽出）═══════
// 舊頁面同時帶舊 core.js 與整包，直接沿用它的查詢，不啟動分卷下載。
globalThis.SPLIT_APP = true;
if (typeof CHAPTERS !== 'undefined' && typeof getChapterInfo !== 'function') {
  globalThis.getChapterInfo = getChapter;
  globalThis.allChapterInfo = () => CHAPTERS;
}
// core.js 與 shared/feedback-schema.js 為小型同步 script，先於所有 defer 檔執行。
// 抽出目的：SDK 不再阻塞 HTML parser——冷載入時畫面可先完整渲染，不再「看得到點不動」。
// 正本在 repo 根目錄；deploy.sh sync_public 會同步到 public/。改完跑 npm test（含 app.js 語法守門）。
// ══ FIREBASE ═══════════════════════════════════════════════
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

// 新首頁設定裡的閱讀顯示（C3）：只在這次開啟有效，不存手機、不上雲端
var _show = { night: false, calm: false, plain: false };
const _nightHour = () => { const h = new Date().getHours(); return h > 21 || h < 5; }, _isNight = () => _show.night || _nightHour();   // 前者管「夜深了，少一點字」，後者只管紙色
const _sysCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function _showReset() { _show = { night: false, calm: false, plain: false }; document.body.classList.remove('home-calm'); }   // 換人、換回舊首頁
// ==== READER ADAPTER START ====
// 新閱讀頁轉接器（reader-num-spec §4/§5.1/§7.5）：模組只拿凍結 ctx、只經 actions
var READER_CHAPTERS = ['NUM9', 'NUM20', 'NUM26'];   // 空陣列＝回退
var _rdF = ['reader.css', 'cloud.css', 'reader.js', 'scenes.js', 'verses.js'], _rd = { t: 0, L: {} }, _rdE = i => document.getElementById(i), _rdJ = o => JSON.parse(JSON.stringify(o));
function _rdZ(o) { if (o && typeof o == 'object') Object.values(Object.freeze(o)).forEach(_rdZ); return o; }
const _rdLd = f => _rd.L[f] || (_rd.L[f] = new Promise((y, n) => {
  const c = f.endsWith('.css'), e = document.createElement(c ? 'link' : 'script');
  if (c) e.rel = 'stylesheet';
  e[c ? 'href' : 'src'] = 'ui/reader/' + f; e.onload = y;
  e.onerror = () => { e.remove(); delete _rd.L[f]; n(); }; document.head.append(e);
}));
const _rdH = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 4).map(x => (x + 256).toString(16).slice(1)).join('');
const _rdY = () => new Promise(r => setTimeout(r));   // 讓
const _rdCalm = () => _show.calm || _sysCalm();
function _rdTo(i) {   // 捲到定位，讓開 sticky 焦點列
  const e = _rdE(i);
  e.style.scrollMarginTop = _rdE('focus-bar').offsetHeight + 16 + 'px'; e.scrollIntoView({ block: 'start', behavior: _rdCalm() ? 'auto' : 'smooth' });
}
async function _rdCtx(ch) {
  const d = getChapter(ch), k = chapterKey(ch), b = bookOfChapter(ch), g = d.guide, sd = findScheduleDate(ch), day = sd ? getScheduleChapters(sd).map(chapterKey) : [], r = [], u = {};
  let sc = null;
  if (!_show.plain) try {   // 指紋或經文任一不合＝文字版（scene:null, verses:{}）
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
function _rdMount(c, H) {   // H＝新首頁外框
  const go = i => { readerUnmount(); _rdTo(i); },
    W = { reader_spot: 'idx', reader_proceed: '', reader_close: 'dwellSec', reader_art_fail: 'reason' };
  try {
    const m = JourneyReader.mount(H ? H.host : _rdE('reader-host'), c, Object.freeze({
      markRead: s => (s == 'bible_com' || s == 'already') && markAsRead(s), proceed: () => go('scenario-lbl'), close: () => go('reader-entry'),
      openFeedback: () => openFeedback(), openBookIntro: () => openBookDetail(c.bookKey), openFontSize: () => openFontSizePicker(),
      track: (n, p) => {   // 只放行 §5.2 事件；參數只留數字或列舉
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
const _rdNo = () => _ownerDrifted() || _rdE('login-busy');   // 帳號未定不開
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
// 選章、離開焦點模式、換帳號都先收掉
function readerUnmount() {
  const k = _rd.k, en = _rdE('reader-entry');
  _rd.t++; _rd.k = _rd.u = null;
  try { k && k(); } catch (e) {}
  _rdE('reader-host')?.replaceChildren();
  document.body.classList.remove('reader-open');
  if (en) en.hidden = !_rd.c || _rd.o;
}
function readerRefresh() {   // 進度變了：只換 +15 與已完成兩行字，不重畫、不搶焦點
  if (_rd.u && !_rdNo()) try {
    const d = state.completed[chapterKey(selectedChapter)];
    _rd.u({ xpReady: readXpAvailable(selectedChapter), done: !!d, doneDate: d });
  } catch (e) {}
}
const _rdOff = () => !!(_rd.c && _rd.d) && !getScheduleChapters(_rd.d).map(chapterKey).includes(chapterKey(selectedChapter));
function readerSync(ch) {   // 舊頁面沒容器
  _rd.c = _rdE('reader-entry') && _rdE('reader-host') && READER_CHAPTERS.includes(chapterKey(ch)); _rd.o = _rdOff();
  readerUnmount(); if (_rd.c) _rdBtn(0);
}
function readerDay(ds) {   // 日期列沒有這章：收掉；選回再出現
  _rd.d = ds;
  if (_rdOff() != !!_rd.o) { _rd.o = !_rd.o; _rd.h || readerUnmount(); }
}
// ==== READER ADAPTER END ====
// ==== READER IN HOME START ====
// 新首頁借用閱讀模組（介面卡 C2a 第 4 節）：掛在 #home-root 裡的節點，返回、字級、求助由外框給。舊畫面不走這一段。
// 整章的凍結副本；還沒載到回 null。
function chapterContent(ch) {
  const d = getChapter(ch);
  return d ? _rdZ(_rdJ(d)) : null;
}
// 下一步按鈕的字：圖文閱讀與文字閱讀共用。只看目前開著的這一章。
function readerNextText() {
  const d = getChapter(selectedChapter);
  if (!d) return '';
  if (isChapterDone(selectedChapter)) return '往下：這一章的題目與默想 ↓';
  if (choiceConfirmed) return '往下：回到剛才那一題 ↓';
  if (interactKind(d) !== 'none') return '往下：經文互動 ↓';
  return chapterType(d) === 'review' ? '往下：本週回顧 ↓' : '往下：今日情境 ↓';
}
// frame＝{ host, proceed, close, openNotes?, leave?, gone? }。
// 回 'opened'；'text'＝這章沒有圖文或載不到，外框改用文字閱讀；'stale'＝等待中換了章、換了人或被收掉。
// 只有 'opened' 之後被收掉才會叫 gone（含外框自己收）。還沒開成就被取消只會回 'stale'：外框要自己看還是不是這一次、要不要改用文字。
// leave：每次點外連、記已讀之前（記位置用）。
const RD_WAIT_MS = 10000;
async function _rdFiles() {   // 逾時只放棄等待，不重載（載兩次會重複宣告）；晚到的下次直接用
  let timer;
  const late = new Promise((_, no) => { timer = setTimeout(no, RD_WAIT_MS); });
  try { await Promise.race([Promise.all(_rdF.map(_rdLd)), late]); } finally { clearTimeout(timer); }
}
async function readerOpenIn(frame) {
  if (_rdNo()) return 'stale';
  if (!_rd.c) return 'text';
  const was = _rd.t;
  readerUnmount();
  if (_rd.t !== was + 1) return 'stale';   // 收掉上一頁時，對方已經另外開了一次：以那一次為準
  const t = _rd.t, ch = selectedChapter, live = () => t === _rd.t && !_rdNo() && frame.host.isConnected;
  let c;
  try { await _rdFiles(); await _rdY(); c = await _rdCtx(ch); } catch (e) { return live() ? 'text' : 'stale'; }
  if (!live()) return 'stale';
  const acts = {
    markRead(source) {
      if (source !== 'bible_com' && source !== 'already') return;
      if (source === 'bible_com') try { frame.leave?.(); } catch (e) {}   // 記位置失敗不擋已讀
      markAsRead(source);
    },
    proceed: () => frame.proceed(), close: () => frame.close(),
  };
  if (frame.openNotes) acts.openNotes = () => frame.openNotes();
  if (_rdMount(_rdZ({ ...c, shell: true, nextText: readerNextText() }), { host: frame.host, acts }) !== 1) return 'text';
  const drop = _rd.k, update = _rd.u;
  _rd.h = true;   // 日期列改到別天不收
  _rd.k = () => { _rd.h = false; try { drop(); } finally { frame.gone?.(); } };
  _rd.u = next => update({ ...next, nextText: readerNextText() });
  track('reader_open', { chapter: c.key, mode: 'read', illustrated: !!c.scene });
  return 'opened';
}
// ==== READER IN HOME END ====

// ══ B1 事件流 timeline（W22, users/{uid}/events 雙寫 GA4+Firestore）═══
// 設計方案 2026-04-28 通過、CLAUDE.md「事件流設計方案」章節。
// fire-and-forget；訪客（未登入）不寫；sessionId 用 crypto.randomUUID，
// 頁面 hidden 超過 30 分鐘再回來換新 sessionId。
let _sessionId = null;
let _lastHiddenAt = null;
function _newSessionId() { return crypto.randomUUID(); }
// B1 停留時長：chapter_select 起算的秒數，question_view / choice_confirm / submit_reflection / complete_devotional 各帶一份
let _chapterSelectAt = null;
function _elapsed(params) {
  if (_chapterSelectAt != null) params.elapsedSec = Math.round((Date.now() - _chapterSelectAt) / 1000);
  return params;
}
function writeEventToFirestore(name, params) {
  if (!currentUser) return; // 訪客不記
  if (!_sessionId) _sessionId = _newSessionId();
  const p = params || {};
  const doc = {
    type: name,
    ts: firebase.firestore.FieldValue.serverTimestamp(),
    sessionId: _sessionId,
  };
  if (p.chapter != null) doc.chapter = String(p.chapter);
  // metadata：除 chapter 外其餘欄位整包進去
  const meta = {};
  for (const k in p) { if (k !== 'chapter') meta[k] = p[k]; }
  if (Object.keys(meta).length) doc.metadata = meta;
  // doc id：${Date.now()}-${random4}，避免同毫秒衝突
  const docId = `${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
  db.collection('users').doc(currentUser.uid).collection('events').doc(docId)
    .set(doc)
    .catch(e => console.warn('Event write error:', name, e));
}
// B1（2026-08-30）：離開時停在哪一步（中途離開點）。home＝沒在章內；其餘依本章旗標推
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
// visibilitychange：hidden 記時間；resume 時若 > 30 min 換新 sessionId
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    _lastHiddenAt = Date.now();
    // B1: app_leave（頁面切到背景／鎖屏／切 tab 都算離開）
    track('app_leave', { sessionId: _sessionId, lastStep: _currentStep() });
  } else if (document.visibilityState === 'visible' && _lastHiddenAt) {
    if (Date.now() - _lastHiddenAt > 30 * 60 * 1000) _sessionId = _newSessionId();
    _lastHiddenAt = null;
  }
});

// Fields to sync with Firestore
const SYNC_FIELDS = ['setup','name','gender','level','xp','streak','hat','body','item','bg','title','items','completed','rewardClaimed','rewardClaimedMigrated'];

let firestoreSaveTimer = null;

// ── 本機進度歸屬（R3，2026-12-18）──────────────────────────────
// bible_state 一定標明屬於誰：'guest'（訪客）、某個 uid、或 'legacy'（改版前留下的、不知道是誰）。
// 規則：本機資料只會寫進「它所屬的那個帳號」的雲端。換帳號時把舊的收起來（stash），各帳號各自一份。
// 跨帳號隔離是系統的責任，不靠玩家登出時自己選要不要清。
const OWNER_KEY = 'bible_state_owner';
const STASH_KEY = 'bible_state_stash_v1';   // { [owner]: { state, ach } }：其他帳號／訪客收起來的進度
const NO_MERGE_KEY = 'bible_state_nomerge'; // 舊版「只重置靈修進度」留下的記號（2026-12-22 起登入玩家不能重置，不再新增；同步時清掉）
function getStateOwner() {
  if (_ownerVolatile) return _memOwner;
  const o = localStorage.getItem(OWNER_KEY);
  if (o) return o;
  return localStorage.getItem('bible_state') ? 'legacy' : 'guest';
}
function setStateOwner(o) {
  _memOwner = o;
  // 手機空間滿、寫不進去 → 改以記憶體為準，否則會被誤判成「別的分頁換了帳號」而一直重新整理
  try { localStorage.setItem(OWNER_KEY, o); _ownerVolatile = false; } catch (e) { _ownerVolatile = true; }
}
// 記憶體裡的 state 是誰的。別的分頁換了帳號時，手機儲存的歸屬會先變、這個分頁的 state 還是上一個人的 → 兩者不同就不准存、不准送
let _ownerVolatile = false;
let _memOwner = getStateOwner();
if (_memOwner === 'guest') setStateOwner('guest');   // 全新的手機：先標成訪客，之後存檔才不會變成「不知道是誰的」
function _ownerDrifted() { return getStateOwner() !== _memOwner; }
function _readStash() { try { return JSON.parse(localStorage.getItem(STASH_KEY) || '{}') || {}; } catch (e) { return {}; } }
function _writeStash(s) { try { localStorage.setItem(STASH_KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
// 有沒有值得收的東西：還沒建角色、也沒有進度的空殼不收（收了會讓下次登入誤以為這支手機有他的進度）
function _worthKeeping(st) { return !!st && (!!st.setup || Object.keys(st.completed || {}).length > 0); }
// 把目前這份（state＋成就）收到 stash[owner]。空間不夠時先騰出 bible_state 再試（內容已經在記憶體裡）
function stashCurrentState(owner) {
  if (!_worthKeeping(state)) return true;
  _growWithStored();   // 另一個分頁剛存下、這個分頁還不知道的進度也要一起收
  const s = _readStash();
  s[owner] = { state: JSON.parse(JSON.stringify(state)), ach: localStorage.getItem('ach_unlocked') };
  if (_writeStash(s)) return true;
  localStorage.removeItem('bible_state');
  if (_writeStash(s)) return true;
  s[owner].ach = null;   // 成就雲端有，先捨成就保進度
  if (_writeStash(s)) return true;
  try { localStorage.setItem('bible_state', JSON.stringify(state)); } catch (e) {}
  return false;
}
// 收不進去就不能換人（換了，還沒上雲端的進度就沒了）
function _storageFull() { showToast('⚠️ 手機儲存空間不足，請先清出一些空間'); }
// 換成 owner 自己的那份（stash 裡有就拿出來，沒有就是全新），並標上歸屬
function switchToOwner(owner) {
  readerUnmount();   // 新閱讀頁：換本機進度歸屬先收掉（READER ADAPTER）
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
  _wornDirty.clear();   // 上一個人換過的穿戴不算這個人的
  _lastSynced = '';
  setStateOwner(owner);
}
// 本機這份是不是屬於目前登入的帳號（寫雲端前一律先問）
function stateBelongsToCurrentUser() {
  if (!currentUser) return false;
  return getStateOwner() === currentUser.uid && _memOwner === currentUser.uid;   // legacy 也不算：要等登入流程判定歸屬後才寫
}
// 帳號切換是否已處理完（處理完之前，任何寫雲端的動作都等）
let _ownerSettled = Promise.resolve();
let _authSeq = 0;           // 每次登入／登出 +1：較早那次的讀取晚回來時，不准再動畫面或資料

// 資料變了，請畫面重畫（homeChanged 由 B1 提供；還沒有就什麼都不做）。畫面出錯不能影響存檔
function _tellHome(reason) {
  try { if (typeof homeChanged === 'function') homeChanged(reason); } catch (e) { console.error('[home]', e); }
}

// 帳號判定完、擋板收掉以後，讓新首頁掛回來（homeSync 由 C1 提供；該不該掛由它自己判斷，還沒有就什麼都不做）
function _homeBack() {
  if (getStateOwner() !== (currentUser ? currentUser.uid : 'guest')) return;   // 登入通知還沒到、或換人換到一半出錯：手上還是上一個人的進度，不掛
  if (typeof _tutHold === 'function' && _tutHold()) return;
  try { if (typeof homeSync === 'function') homeSync(); } catch (e) { console.error('[home]', e); }
}

// ── 雲端主文件同步（2026-12-22 改為交易）──────────────────────────
// 不變式：進度只會增加。每次都用交易「讀雲端最新版 → 和手機取聯集 → 寫回」，從不把手機這份直接蓋上去。
// 所以舊分頁、舊手機、逾時後才送達的寫入，都清不掉雲端已有的進度。交易一定讀伺服器，不會把手機快取當成雲端。
// 斷網時交易不會成功、也不排隊：進度留在手機（_mainDirty），15 秒後、恢復連線、回到前景、下次存檔或下次開啟時再同步。
const MAIN_DOC_TIMEOUT_MS = 10000;
let _mainDirty = false;            // 上一次同步沒成功
let _lastSynced = '';              // 上次和雲端一致時的進度；沒變就不必再讀寫一次
let _retryN = 0;                   // 連續第幾次自動再試（決定下次等多久；成功或玩家又存檔就歸零）
let _mainSaved = { uid: null, keys: new Set() };   // 這一頁親眼確認過、雲端主進度裡已有的完成章
let _localKept = true;             // 最近一次把進度寫進手機有沒有成功
const _wornDirty = new Set();      // 玩家在這支手機換過、還沒上雲端的穿戴欄位；其餘穿戴以雲端為準
let _syncJob = null;               // 進行中的同步（一個帳號同時只跑一個）
const SYNC_RETRY_MS = 15000;
let _retryTimer = null;
// 沒存好就一直試到存好或這一頁關掉（2026-12-27，James 12/24 核准的甲案；原本只試 3 次，雲端壞超過 1 分鐘就不再補）。越試越久，最長一分鐘一次
const _retryDelay = n => SYNC_RETRY_MS * (n < 4 ? 1 : n < 8 ? 2 : 4);
// core.js 的聯集規則＋等級與經驗值成對取高（快取期間可能配到舊 core.js，那一版分開取大，升級後會多算）
function _mergeProgress(local, cloud, fields) {
  const m = mergeSyncState(local, cloud, fields), n = v => Number(v) || 0;
  if (cloud && cloud.level !== undefined && fields.includes('xp')) {
    const mine = n(local.level) > n(cloud.level) || (n(local.level) === n(cloud.level) && n(local.xp) > n(cloud.xp));
    m.state.level = (mine ? local : cloud).level; m.state.xp = (mine ? local : cloud).xp;
  }
  return m;
}
const _withTimeout = (p, ms) => Promise.race([p, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);
// 比對用：物件的鍵順序不算差異
function _canon(v) {
  if (Array.isArray(v)) return v.map(_canon);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map(k => [k, _canon(v[k])]));
  return v;
}
const _sameValue = (a, b) => JSON.stringify(_canon(a)) === JSON.stringify(_canon(b));
// cloud＝雲端目前的資料（沒有主文件是 null）→ 合併後的進度、要寫的欄位、需不需要寫
function _planMainDoc(cloud) {
  const m = cloud ? _mergeProgress(state, cloud, SYNC_FIELDS) : { state: Object.assign({}, state), changed: true };
  _wornDirty.forEach(f => { if (state[f] !== undefined) m.state[f] = state[f]; });
  const doc = {};
  // 缺的欄位略過、不送 undefined：Firestore 遇到 undefined 會拒絕整筆寫入，早期訪客因此一直存不上雲端
  SYNC_FIELDS.forEach(f => { if (m.state[f] !== undefined) doc[f] = m.state[f]; });
  const write = _worthKeeping(m.state) && (!cloud || Object.keys(doc).some(f => !_sameValue(doc[f], cloud[f])));
  return { state: m.state, doc, write, localAhead: !!cloud && m.changed };
}
const _syncShot = () => JSON.stringify(_canon(SYNC_FIELDS.map(f => state[f] === undefined ? null : state[f])));
async function _syncOnce(uid) {
  const alive = () => currentUser?.uid === uid && stateBelongsToCurrentUser();   // R3：換了帳號，或手機資料不是這個帳號的 → 停
  const ref = db.collection('users').doc(uid);
  let cloud, plan = null;   // cloud 維持 undefined＝沒讀到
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
  // 收下雲端的進度（就算寫入被拒也收）。同步途中手機可能又有新進度，所以拿「現在的」手機資料再取一次聯集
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
// 同一個帳號同時只跑一個；進行中又有人要存 → 跑完再跑一次
function _syncMainDoc(uid) {
  if (_syncJob && _syncJob.uid === uid) { _syncJob.again = true; return _syncJob.promise; }
  const job = { uid, again: false };
  job.promise = (async () => {
    let r;
    // 每一輪之後通知新閱讀頁（雲端進度可能合併進來了）。另接一條，畫面出錯不影響存檔（READER ADAPTER）
    do { job.again = false; r = await _syncOnce(uid); _tellHome('sync'); Promise.resolve().then(readerRefresh).catch(() => {}); } while (job.again);   // 途中又有人要存就再跑一次；失敗也要：可能正是「恢復連線」那一次，不必等下一輪重試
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
// 立刻同步（完成靈修這類關鍵節點用）。回傳有沒有真的存上雲端；呼叫端不必等它，沒存上的留在手機。
async function flushToFirestore() {
  if (!currentUser || !stateBelongsToCurrentUser() || !_worthKeeping(state)) return false;   // 還沒建角色也沒進度 → 不先寫一份空的
  clearTimeout(firestoreSaveTimer);
  if (!_syncJob && _lastSynced && _lastSynced === _syncShot()) return true;   // 和上次同步時一樣，沒有東西要送
  return (await _syncMainDoc(currentUser.uid)).ok;
}

// 載入雲端主文件（只在本機確定屬於 uid 時呼叫）：同步一次，再更新畫面。回傳 'loaded'／'empty'／'error'
async function loadFromFirestore(uid, opts) {
  const seq = _authSeq;
  _retryN = 0;
  const r = await _syncMainDoc(uid);
  if (seq !== _authSeq || currentUser?.uid !== uid) return 'error';   // 讀的途中換了帳號，不動畫面
  if (r.status === 'error') return 'error';
  if (state.setup) migrateRewardClaimed();   // 領裝備漏領補救：以背包為基準一次性遷移（載入後、render 前）
  if (r.status === 'empty') return 'empty';
  // Sync font size from cloud (cloud wins)
  if (r.cloud.fontSize) {
    try { localStorage.setItem('fontSize', r.cloud.fontSize); } catch (e) {}   // 空間滿：字級照樣套用
    applyFontSize(r.cloud.fontSize);
  }
  homeChanged('cloud');
  if (!(opts && opts.quiet) || r.pushedLocal) showToast(r.pushedLocal ? '☁️ 已同步進度（這支手機上次沒存上的也補上了）' : '☁️ 已從雲端載入進度');
  return 'loaded';
}

// ==== HOME PAGES START ====
// 新首頁的月曆、旅程回顧、我的旅人、日記：開關、藏起來、收掉（CC，2026-12-30；介面卡 C2c 第 4 節）。
// 資料出口與動作在 ui/home/pages-data.js，按了入口才載，首頁不變重。這裡不寫任何進度。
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
    document.addEventListener('keydown', p.key, true);   // 先聽：讀經時這裡藏著、不理；不然同一次 Esc 收完閱讀又會把這頁也收掉
    _pagesShow(r, true);
  }).catch(() => { if (r.pages !== p) return; p.quiet = true; _pagesClose(r, true); showToast('這一頁暫時打不開，請再試一次'); }).finally(() => clearTimeout(slow));
}
// 讀某一章時整頁藏著、不拆掉：返回時還在同一天、同一個捲動位置（按下去時就記，開章會先捲到頂）
function _pagesShow(r, on) {
  const p = r.pages;
  if (!p || p.on === on) return;
  if (!p.ui) return _pagesClose(r);   // 還沒載好就開了別章：作廢
  p.on = on; p.box.hidden = !on;
  if (!on) return;
  r.module.cover(true);
  p.ui.update();
  window.scrollTo({ top: p.y });
  p.ui.show();   // 第一次把標題當焦點；回來時還給剛才按的那一顆
}
function _pagesClose(r, home) {   // home＝回封面，焦點還給原來那個入口
  const p = r.pages;
  if (!p) return;
  r.pages = p.ask = p.diary = null;
  document.removeEventListener('keydown', p.key, true);
  try { p.ui?.unmount(); } catch (e) {}
  p.box?.remove();
  if (!home || r !== _homeRun) return;
  if (p.page === 'welcome' && p.on && !p.quiet) _guideDone(r, p.opened);   // 自己離開改版卡（略過、返回、Esc）＝看過了
  ++_openSeq; chapterNotice();   // 按了開章、還在下載就回封面：那一次作廢
  r.module.cover(false);
  window.scrollTo({ top: p.from });
  (r.host.querySelector(`[data-act="${p.page === 'welcome' ? 'start' : p.page}"]`) || r.host.querySelector('[data-act="settings"]'))?.focus({ preventScroll: true });   // 公告從版本彈窗直接開：封面沒有它的鈕，焦點給設定
}
function _pagesUpdate(r) { const p = r.pages; if (p?.on) try { p.ui.update(); } catch (e) { p.quiet = true; _pagesClose(r, true); showToast('這一頁暫時打不開，請再試一次'); } }
// 開著跨過午夜：到點、或回到前景時日期變了，整頁重畫一次
function _pagesClock(r) {
  const now = new Date(), check = () => { if (r === _homeRun && r.view && r.view.today !== todayStr()) _homeDraw(r, 'day'); };
  const wake = () => { if (document.visibilityState !== 'hidden') check(); };
  let timer = setTimeout(function tick() { check(); timer = setTimeout(tick, 3600000); }, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now + 500);
  document.addEventListener('visibilitychange', wake);
  return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', wake); };
}
// ==== HOME PAGES END ====

// ==== HOME GUIDE START ====
// 改版教學：什麼時候出現、看過沒有、帶路的開關（CC，2026-12-30；介面卡 C4 第 4 節）。畫面在 ui/home/guide.js。只讀進度，一個字都不寫。
// 看過了只記在這支手機、每個人各一筆（jr1:guide:{帳號}，訪客 guest），值只有教學版本。不確定是誰就不讀不寫；手機存不進去就只記這次。
const GUIDE_VERSION = '1', _guideFile = { 'guide.js': ['Guide', 'tour'] };   // 分開載：教學壞了，月曆、旅人、設定照樣打得開
const _guideMem = new Set();
let _bootPrompts = false;   // 開機那幾個彈窗（儀式、公告）還沒輪完
function guideSeen() {
  if (!_homeReady() || _guideMem.has(_whoNow())) return true;
  try { return localStorage.getItem('jr1:guide:' + _whoNow()) === GUIDE_VERSION; } catch (e) { return false; }
}
function _guideDone(r, opened) {   // 自己看完或略過才算；被收掉（換人、擋板）不記、不送事件
  if (r !== _homeRun || r.seq !== _authSeq || !_homeReady()) return;
  const first = !guideSeen();
  _guideMem.add(_whoNow());
  try { localStorage.setItem('jr1:guide:' + _whoNow(), GUIDE_VERSION); } catch (e) {}
  if (!first) return;
  const source = Object.keys(state.completed || {}).length ? 'upgrade' : 'first';
  track('tutorial_open', { source });
  track('tutorial_close', { source, noRepeat: true, dwellSec: Math.round((Date.now() - opened) / 1000) });
}
// 第一次用新首頁時問一次。排在公告後面；已經開始讀經、開了別頁，這次就不問。先在背後載好，載入中按什麼都不會被擋
function _guideOffer() {
  const r = _homeRun, idle = () => r === _homeRun && r.seq === _authSeq && !r.offered && !!r.module && !r.tour && !_bootPrompts && !guideSeen();
  if (!r || !idle() || r.host.inert) return;
  const busy = () => _tutShown || r.started || r.page || r.pages || _hBody.contains('focus-mode');   // 這次開啟已經看過舊說明：不接著再教一套，下次再說
  if (busy()) { r.offered = true; return; }
  Promise.all([...Object.keys(_pageFiles), 'guide.js'].map(_homeFile)).then(() => {
    if (!idle() || r.host.inert) return;   // 被視窗蓋住：關掉後會再叫一次
    r.offered = true;
    if (!busy()) { _guideShown = true; r.actions.openPage('welcome'); }
  }).catch(() => {});
}
// 帶路：先回封面，再一處一處指。auto＝從改版卡進來的，走完、略過、或自己去開別的地方都算看過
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
// own＝玩家自己去開別的地方或開始讀；其餘（換人、擋板、出錯）不算看過
function _tourClose(r, own) {
  const t = r.tour;
  if (!t) return;
  r.tour = null;
  try { t.ui?.close(); } catch (e) {}
  if (own && t.auto) _guideDone(r, t.opened);
}
function _welcomeClose(r) { if (r.pages?.page === 'welcome') { _pagesClose(r); r.module?.cover(false); } }   // 不是玩家自己關的：不記
// ==== HOME GUIDE END ====

// 新首頁開不成、退回舊首頁時的舊說明（2026-12-31）
let _homeBroke = false, _tutShown = false, _guideShown = false;   // 新首頁沒開成；這次開啟已經看過舊說明／新教學
const _tutByHome = () => _homeEnabled() && (!_homeBroke || !!_homeRun);   // 教學由新首頁負責；它開不成就還給舊說明，新玩家不能兩套都看不到（2026-12-31）
function _homeBroken(on) { _homeBroke = on; if (on) setTimeout(_tutAfterBreak, 500); }   // 新首頁開成了沒：由 HOME ADAPTER 回報
// 開機那一輪或建角色時，舊說明已經讓給新首頁：現在補開一次。等畫面上沒有別的視窗、也不在靈修中
function _tutAfterBreak(n = 0) {
  if (!_homeBroke || _tutShown || _guideShown || _bootPrompts || !state.setup || localStorage.getItem('tut_done')) return;
  const reading = _hBody.contains('focus-mode');
  if (_homeRun || reading || document.querySelector('.overlay.show, .month-picker-overlay.show, #login-busy')) { if (n < 240) setTimeout(_tutAfterBreak, 500, reading ? n : n + 1); return; }   // 正在重試新首頁、讀經中、有視窗：先等
  openTutorial('first');
}
const _tutHold = () => _homeBroke && !_homeRun && document.getElementById('tut-overlay')?.classList.contains('show');   // 正在看舊說明：不在底下換成新首頁

// 做到一半的那一章（已回答、還沒完成）：首頁主鈕寫「繼續靈修」，按了直接回到剛才那一步。只在這一次開著時有
const _resumeCh = () => (choiceConfirmed || sessionInteract) && !isChapterDone(selectedChapter) && _reflDraftOwner === _draftOwnerNow() ? chapterKey(selectedChapter) : null;
// HOME_STAGE：off＝全部關（出事時的總開關）；param＝網址帶 ?home=new；choice＝玩家自己選；on＝預設就是新首頁，可在設定換回舊首頁（James 2026-12-31）
// jr1:home：'1' 新、'0' 換回舊的；沒記號時 on 算新、choice 算舊。每個分頁打開時讀一次：別的分頁切換，不會打斷這一頁正在寫的默想
// 退回 off 要一起改 bible-game-v2.html 開頭的 stage（測試會對）
// ==== HOME ADAPTER START ====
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
    else if (pages.on) { r.module.cover(true); window.scrollTo({top:pages.y}); }   // 閱讀還沒載好就取消或失敗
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
    _rewardPresenter = null; _dropCeremony();   // 上一個人的領獎與成就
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
      if (r.pages||r.tour) reason = 'pages';   // 不搶焦點、不捲回頂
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
// ==== HOME ADAPTER END ====
// 帳號的小事變了（新回覆、小組名）：只重畫首頁與設定，讀經中不動
function _homeNote() { const r = _homeRun; if (r?.module && !r.page) _homeDraw(r, 'note'); }
// 求助入口（歡迎頁、建角色頁、表單裡的我的留言）與「換成新首頁」：新首頁開放前都不出現，舊畫面不變
// 登入頁、建角色頁跟著換新樣式（2026-12-31）：只換外觀；載不到就維持舊樣式，照樣能登入
function _entryLook() {
  _entryHelp();
  if (!_homeEnabled()) _hBody.remove('entry-new'); else _homeFile('entry.css').then(() => _hBody.toggle('entry-new', _homeEnabled())).catch(() => {});
}
// 書卷介紹、曠野呼聲、我的留言跟著換新樣式（2027-01-01）：只換外觀；載不到就維持舊樣式，照樣能用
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
// 版本彈窗的「查看完整更新公告」：新首頁開著就開它的公告頁，不然照舊
async function openFullChangelog() {
  const old = !_homeRun;
  if (old) switchPage('changelog');
  closeVersionNotice();
  if (old) return;
  await 0;
  // 等登入確認完、檔案下載完（10 秒）；後面排著的說明視窗先開了，就等它關掉（1 分鐘）
  for (let i = 0; _homeRun && (_homeRun.module ? i < 240 && _homeRun.host.inert : i < 40); i++) await new Promise(y => setTimeout(y, 250));
  const r = _homeRun;
  if (!r?.module) return switchPage('changelog');   // 新首頁沒開成：退回舊的公告頁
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
      // LINE user logged in — show LINE button as active, hide Google button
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
      // Google user logged in — show Google button as active, hide LINE button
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

// 登出前先確認有沒有只在這一頁記憶體裡的進度：有就先補送一次，還是存不進就講清楚，由玩家決定（2026-12-27）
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

// ── LINE Login ────────────────────────────────────────────
const LINE_CLIENT_ID = '2009801861';
const LINE_REDIRECT_URI = location.origin + location.pathname;
const LINE_FUNCTION_URL = 'https://linelogin-kvjdptgk7q-uc.a.run.app';
const AI_FUNCTION_URL = 'https://aireflection-kvjdptgk7q-uc.a.run.app';

function handleLineLoginClick() {
  if (currentUser && currentUser.uid.startsWith('line:')) {
    _askLogout(`登出 ${currentUser.displayName || 'LINE 使用者'}？\n（你的進度會留在這個帳號，下次登入就回來）`);
    return;
  }
  // LINE 登入會離開這一頁：上一個帳號若還有只在記憶體裡的進度，先講清楚
  _memToPhone();
  if (_onlyInMemory() && !confirm('上一個帳號剛完成的進度或默想還沒存好。\n用 LINE 登入會離開這一頁，沒存好的可能會不見。\n還是要繼續嗎？')) return;
  const stateArr = new Uint8Array(16);
  crypto.getRandomValues(stateArr);
  const state = Array.from(stateArr).map(b => b.toString(16).padStart(2, '0')).join('');
  // 用 localStorage（不是 sessionStorage）：LINE 內建瀏覽器可能在新分頁開回呼頁，sessionStorage 會遺失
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

let _lineLoginPending = false;   // 從 LINE 回來、還在換登入憑證：這段時間擋住畫面，不讓人先建角色或完成章節
function _endLineLogin() {
  _lineLoginPending = false; _loginBusy(null); _homeBack();
  if (!currentUser && !state.setup) _backToWelcome();
}
// 還沒有角色的人登入沒成功 → 回到有登入按鈕的歡迎畫面，不能停在建立角色頁（那裡沒有登入入口）
function _backToWelcome() { localStorage.removeItem('login_choice_made'); showWelcomeScreen(); }
async function handleLineCallback() {
  const params = new URLSearchParams(location.search);
  const code = params.get('code');
  const state = params.get('state');
  if (!code) return;

  // Clear URL params before doing anything
  history.replaceState({}, '', location.pathname);

  let savedState = null;
  try {
    const raw = JSON.parse(localStorage.getItem('line_state') || 'null');
    if (raw && raw.v && Date.now() - raw.t < 10 * 60 * 1000) savedState = raw.v;
  } catch (e) {}
  localStorage.removeItem('line_state');
  // state 必驗（2026-08-31 安全審查）：沒有本機發出的 state 就一律拒絕，防止別人把自己的 code 連結丟給玩家（login CSRF）
  if (!savedState || state !== savedState) {
    showToast('LINE 登入驗證失敗，請再試一次');
    _endLineLogin();
    return;
  }

  showToast('🔄 LINE 登入中...');
  try {
    // 逾時要包到「內容下載完」為止：只等到有回應、內容卡住的話，畫面會一直擋著
    const { customToken, displayName, pictureUrl } = await _withTimeout(fetch(LINE_FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, redirect_uri: LINE_REDIRECT_URI }),
    }).then(async res => {
      if (!res.ok) throw new Error(`Cloud Function ${res.status}: ${await res.text().catch(() => '')}`);
      return res.json();
    }), 25000);

    // 這一步取消不了：逾時就放開畫面的話，遲到的登入會切走玩家後來登入的帳號。所以太久時仍擋著，但給「重新整理」（會真的中斷這次登入）
    const slow = setTimeout(() => { if (_lineLoginPending) _loginBusy('slow'); }, 25000);   // 期間已有別的登入接手畫面，就不要打斷它
    try { await auth.signInWithCustomToken(customToken); } finally { clearTimeout(slow); }

    // Set display name and photo on the Firebase user
    const user = auth.currentUser, lineUid = user && user.uid;
    const still = () => !!lineUid && currentUser?.uid === lineUid;   // 途中登出或換了別的帳號 → LINE 的名字和照片不能寫到別人那裡
    if (user && (displayName || pictureUrl)) {
      await user.updateProfile({ displayName: displayName || '', photoURL: pictureUrl || '' });
    }

    // updateProfile doesn't re-fire onAuthStateChanged, so refresh the UI manually
    // so the header button shows the LINE name/photo instead of the fallback.
    updateAuthUI();

    // Save LINE profile info to Firestore
    for (let i = 0; i < 30 && !still() && auth.currentUser?.uid === lineUid; i++) await new Promise(x => setTimeout(x, 100));   // 等登入通知送到
    await _ownerSettled;
    if (still()) await updateLineProfile(displayName, pictureUrl);

    if (!still()) return;   // 讀不到雲端、玩家選了先不登入，或已換成別的帳號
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
  await _ownerSettled;   // R3：等帳號歸屬處理完，totalDays 才不會算到別人的進度
  if (currentUser?.uid !== uid) return;
  const ref = db.collection('users').doc(currentUser.uid)
    .collection('profile').doc('data');
  try {
    const now = firebase.firestore.FieldValue.serverTimestamp();
    const doc = await ref.get();
    if (!mine()) return;   // 讀的途中換了帳號，不能放進別人的快取
    // D13：同 updateProfile——讀到的 doc 直接餵快取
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

// ── 時段判斷 ──────────────────────────────────────────────
// 時段判定在 core.js timeOfDay；這裡只負責「現在幾點」
function getTimeOfDay() { return timeOfDay(new Date().getHours()); }

// ── 判斷是否補讀（章節排定日期 < 今天）：規則在 core.js isMakeupChapterOn ──
function isMakeupChapter(ch) { return isMakeupChapterOn(ch, todayStr()); }

// ── 玩家 profile（firstLoginAt 只寫一次）────────────────────
async function updateProfile() {
  if (!currentUser) return;
  const uid = currentUser.uid;
  const ref = db.collection('users').doc(currentUser.uid)
    .collection('profile').doc('data');
  try {
    const now = firebase.firestore.FieldValue.serverTimestamp();
    const doc = await ref.get();
    if (currentUser?.uid !== uid) return;   // 同上
    // D13：這次讀到的就是 profile/data，直接餵快取（原本 onAuthStateChanged 還會再讀一次）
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

// ── E1：玩家分眾資料 (profile segmentation) ──────────────────
// 5 欄位：ageGroup / churchKey / district / groupName / devotionHabit
// district、groupName 為 W23 人工求助轉介會直接讀取的欄位，存乾淨字串、不做轉換
let profileCache = null;       // 主登入時讀進來，本機快取
let pendingProfileNudge = false; // completeDevotional 觸發、closeReward 後執行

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
    // 只接受 5 個允許的分眾欄位、字串 trim、不轉換大小寫（保留玩家原樣輸入）
    const ALLOWED = ['ageGroup','churchKey','district','groupName','devotionHabit'];
    for (const k of ALLOWED) {
      if (k in fields) clean[k] = String(fields[k] || '').trim();
    }
    if (Object.keys(clean).length === 0) return false;
    clean.profileUpdatedAt = firebase.firestore.FieldValue.serverTimestamp();
    await db.collection('users').doc(uid)
      .collection('profile').doc('data')
      .set(clean, { merge: true });
    if (currentUser?.uid !== uid) return null;   // 途中換了人：已存進原本那個人，不能放進下一個人的畫面，也不必提示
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
  if (!profileCache) await loadProfileData();   // 還沒讀到就開表單，會用空白蓋掉原本填的
  if (currentUser?.uid !== uid) return;   // 讀的途中換了帳號，不能在別人的畫面上跳出來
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
  if (ok === null) return;   // 途中換了人，畫面已經是下一個人的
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

// ── E1：Nudge（throttled 領獎後輕量提示） ───────────────────────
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
  if (!profileCache) return; // 還沒載入完
  if ((state.streak || 0) < 3) return; // 連續 3 天起才開始問
  // cool-down：跳過 3 次後休息 7 天
  const skipCount = parseInt(localStorage.getItem('profile_nudge_skip_count') || '0', 10);
  const lastSkip = localStorage.getItem('profile_nudge_last_skip') || '';
  if (skipCount >= 3 && lastSkip) {
    const daysSince = Math.floor((Date.now() - new Date(lastSkip).getTime()) / 86400000);
    if (daysSince < 7) return;
    localStorage.setItem('profile_nudge_skip_count', '0'); // 7 天到了重置
  }
  // 同一天只問一次
  const lastShown = localStorage.getItem('profile_nudge_last_shown') || '';
  const today = todayStr();
  if (lastShown === today) return;
  const field = pickNextNudgeField();
  if (!field) return; // 都填完了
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
    localStorage.setItem('profile_nudge_skip_count', '0'); // 願意填、重置跳過計數
    showToast('已儲存 ✨');
  }
}

function skipProfileNudge() {
  const skipCount = parseInt(localStorage.getItem('profile_nudge_skip_count') || '0', 10);
  localStorage.setItem('profile_nudge_skip_count', String(skipCount + 1));
  localStorage.setItem('profile_nudge_last_skip', new Date().toISOString());
  closeOverlay('profile-nudge-overlay');
}

// ── 儲存單章完整記錄 + 更新統計 ──────────────────────────────
async function saveChapterRecord(ch, choiceSelected, hasReflection, hasRead, reflectionText) {
  const h = new Date().getHours();
  if (!currentUser) {
    // issue #32：訪客只累計本機統計供成就判定（欄位與雲端 stats/data 同名）
    const f = { totalDays: 1 };
    if (hasReflection) f.reflectionCount = 1;
    if (hasRead)       f.readCount       = 1;
    const _fl = statHourFlags(h);   // D14：時段口徑單一正本（core.js）
    if (_fl.morning) f.morningCount = 1;
    if (_fl.night)   f.nightCount   = 1;
    if (isMakeupChapter(ch)) f.makeupCount  = 1;
    try { bumpLocalStats(f); } catch(e) { console.warn('Local stats error:', e); }   // 手機空間滿：完成流程照走，畫面另外會說沒存好
    return;
  }
  if (!stateBelongsToCurrentUser()) return;   // R3：本機不是這個帳號的進度，不替它記（登入讀取期間畫面擋住，不會走到這裡）
  // R1/R2/R4（2026-12-18）：先存手機（chapter_pending），再用交易送雲端；
  // 交易內先查這章雲端有沒有紀錄，沒有才建立並加統計 → 重送、多分頁、多裝置都只算一次。
  const uid = currentUser.uid;
  const statsInc = { totalDays: 1 };
  if (hasReflection) statsInc.reflectionCount = 1;
  if (hasRead)       statsInc.readCount       = 1;
  const _fl2 = statHourFlags(h);   // D14：與訪客分支同一正本，口徑不再兩處各寫
  if (_fl2.morning) statsInc.morningCount = 1;
  if (_fl2.night)   statsInc.nightCount   = 1;
  if (isMakeupChapter(ch)) statsInc.makeupCount = 1;
  const entry = {
    key: chapterKey(ch), opId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: todayStr(), timeOfDay: getTimeOfDay(),
    choiceSelected: choiceSelected || '', hasReflection: !!hasReflection, hasRead: !!hasRead,
    statsInc, ts: Date.now(), tries: 0,
  };
  // 默想正文只保存一份（默想佇列 refl_pending／雲端 reflections 子集合）：完成紀錄佇列只記「是哪一篇」，
  // 補送時才從那兩處取正文寫進 chapters/{key}（日記讀這裡）。這樣手機上不會多一份默想原文。
  if (hasReflection && lastReflId && lastReflKey === chapterKey(ch)) entry.reflId = lastReflId;
  if (sessionMood) entry.mood = sessionMood;  // 情緒2.0：當天起點心情，玩家本人回顧用；null（先不說）不寫此欄（紅線7）
  if (sessionInteract) entry.interact = sessionInteract;  // 經文互動：只存 kind／result／hintUsed
  if (hasReflection && lastAiResponse) { entry.aiResponse = lastAiResponse; entry.aiIsFallback = lastAiIsFallback; }
  // 手機存不進（無痕、空間滿）也不丟：留在這一頁的記憶體裡一直補送，畫面持續顯示「還沒存好」（2026-12-27 甲案）
  _writeChapterPending(uid, upsertChapterPending(_readChapterPending(uid), entry));
  const ok = await flushChapterPending({ quiet: true });
  if (!ok && currentUser?.uid === uid && _chapterInPhone(uid, entry.key)) {
    showToast('📱 今天的完成紀錄先存在這支手機，連上網會自動補上');
  }
}

// ── 章節完成紀錄暫存與補送（R1/R2/R4，2026-12-18）──────────────
const CHAPTER_SAVE_TIMEOUT_MS = 10000;
// 手機寫得進就放手機；寫不進的那幾筆放 _chMem（只在這一頁有效，依帳號分開，換人不會送錯）。
// _chGone：已送達、但手機那份刪不掉的，這一頁當作沒有（重開後會再送一次，雲端查到已有就不重複加）。
const _chMem = {}, _chGone = {};
// 雲端就是不收這一筆（不是斷網或太慢）→ 跳過它、試下一筆，不讓一筆壞的擋住全部；連續三筆都不收才停
const _refusedOne = e => ['permission-denied', 'invalid-argument'].includes(e && e.code);
function _phoneChapters(uid) {
  try { return parseChapterPending(localStorage.getItem(chapterPendingKey(uid))); } catch(e) { return []; }
}
function _readChapterPending(uid) {
  const mem = _chMem[uid] || [], gone = _chGone[uid] || [];
  return _phoneChapters(uid).filter(p => !gone.includes(p.opId) && !mem.some(m => m.key === p.key)).concat(mem);
}
function _writeChapterPending(uid, list) {
  // 手機最多放 CHAPTER_PENDING_MAX 筆，多的留在記憶體，不丟掉舊的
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
// 這一章的待送紀錄是不是真的在手機裡（只在記憶體的不算）
function _chapterInPhone(uid, key) {
  const p = _readChapterPending(uid).find(x => x.key === key);
  return !!p && _phoneChapters(uid).some(q => q.key === key && q.opId === p.opId);
}
// 一章一次交易：讀 chapters/{key} → planChapterWrite 決定 create／upgrade／noop → 照做。
// 逾時算失敗（離線時交易不會結束）；就算逾時後其實寫進去了，下次重送會看到「已有紀錄」而 noop，不會重複加。
function _writeChapterRecordTxn(uid, entry0) {
  const userRef = db.collection('users').doc(uid);
  const chRef = userRef.collection('chapters').doc(entry0.key);
  const inc = firebase.firestore.FieldValue.increment;
  // 默想正文：先看手機上的默想佇列還在不在（還沒送上雲端），不在就到雲端那篇默想文件讀（已送上去）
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
// 補送：完成當下、登入完成、網路恢復、回到前景時各試一次；一筆失敗就停，等下次機會。回傳是否全部送完。
let _chapterFlushing = null;
function flushChapterPending(opts) {
  if (_chapterFlushing) return _chapterFlushing.then(() => flushChapterPending(opts));   // 同一分頁不並行
  _chapterFlushing = (async () => {
    const user = currentUser;
    if (!user) return false;
    await _ownerSettled;
    if (currentUser?.uid !== user.uid) return false;
    let sent = 0, allDone = true, refused = 0;
    for (const p of _readChapterPending(user.uid)) {
      if (currentUser?.uid !== user.uid) { allDone = false; break; }   // 中途換帳號就停，不送錯人
      let op;
      try { op = await _writeChapterRecordTxn(user.uid, p); }
      catch(e) {
        console.warn('Chapter record resend error:', e);
        const list = _readChapterPending(user.uid).map(x => x.key === p.key && x.opId === p.opId ? Object.assign({}, x, { tries: (x.tries || 0) + 1 }) : x);
        _writeChapterPending(user.uid, list);
        allDone = false; if (_refusedOne(e) && ++refused < 3) continue; break;
      }
      if (op === 'wait') { allDone = false; continue; }   // 默想的文字還沒到：這筆留著，不擋後面的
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
// R2：斷網期間的主文件寫入可能隨頁面關閉消失 → 網路回來時跟雲端合併一次（本機多的推上去、雲端多的拿下來）
window.addEventListener('online', () => {
  if (currentUser && _worthKeeping(state) && stateBelongsToCurrentUser()) loadFromFirestore(currentUser.uid, { quiet: true });
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  flushChapterPending();
  if (_mainDirty) flushToFirestore();   // 逾時但手機沒真的離線時，online 事件不會來，靠回到前景重試
});

// ── 成就文件初始化（空結構，供日後使用）────────────────────────
async function initAchievements() {
  if (!currentUser) return;
  await _readAch();
  // Check for any newly achievable badges
  checkAchievements();
}
let _achRead = null;   // 這次登入，雲端的成就已經讀到、手機多的也排進待送的帳號；還沒讀到就不知道有沒有漏送
async function _readAch() {
  const uid = currentUser.uid, seq = _authSeq;
  try {
    const ref = db.collection('users').doc(uid)
      .collection('achievements').doc('data');
    const doc = await ref.get();
    if (currentUser?.uid !== uid) return;   // 讀的途中換了人，不能把上一個人的成就併進來
    if (doc.exists && doc.data().unlockedAt) {
      // Merge cloud → local (cloud wins for timestamps)
      const cloud = doc.data().unlockedAt;
      Object.keys(cloud).forEach(k => { if (cloud[k]) unlockedAchievements[k] = cloud[k]; });
      _keepUnlocked();
      // 手機有、雲端沒有的（上次沒送成功就關掉了）→ 補上去
      const lack = Object.keys(unlockedAchievements).filter(k => unlockedAchievements[k] && !cloud[k]);
      if (lack.length) saveUnlocked(lack);
    } else {
      if (stateBelongsToCurrentUser()) await ref.set({ unlockedAt: unlockedAchievements, progress: {} }, { merge: true });
    }
    if (seq === _authSeq && stateBelongsToCurrentUser() && !doc.metadata?.fromCache) _achRead = uid;
  } catch(e) { console.warn('Achievements init error:', e); }
}

// ── 成就系統 ──────────────────────────────────────────────────

// 書卷表 BOOKS 已搬到 content.js（issue #2：內容資料集中管理＋自檢），
// 加新書卷請改 content.js，這裡不再放內容資料。

// 書卷進度算法在 core.js bookProgress（分母一律 entries）；這裡只把 state.completed 餵進去
function getBookProgress(book) { return bookProgress(book, state.completed); }
function booksCompleted() {
  return BOOKS.filter(b => getBookProgress(b).complete).length;
}
function itemCount() { return (state.items || []).length; }
function completedCount() { return Object.keys(state.completed || {}).length; }

// Stats cache (filled from Firestore for logged-in users)
let cachedStats = {};
// issue #32：訪客沒有 Firestore stats 路徑 → 讀經／默想／清晨／補讀類成就永遠解不開。
// 訪客改用 localStorage 累計同一組欄位（只在本機、不進雲端）；登入後以 Firestore 為準。
const LOCAL_STATS_KEY = 'local_stats';

// 本 app 擁有的 localStorage key 單一登錄表（D17）：新增 key 時加在這裡，
// doReset('all') 讀這張表整清——別再回去 doReset 裡手加（issue #75 A4 的教訓）。
// 'avatar_state' 已無讀取端（遷移碼 2026-09-02 D16 移除），仍留在表內是為了清掉老玩家瀏覽器裡的殘留。
const LS_KEYS = ['bible_state','avatar_state','tut_done','ach_unlocked','local_stats',
  'has_submitted_feedback','last_seen_version','line_state','login_choice_made',
  'nt_finale_seen','profile_nudge_last_shown','profile_nudge_last_skip',
  'profile_nudge_skip_count','commit_ask_enabled','commit_slot','fontSize',
  'bible_state_owner','bible_state_nomerge','jr1:home'];
// ★ 刻意不在表內（全部重置也不清）：refl_pending_v1:*、chapter_pending_v1:*（還沒送上雲端的默想與完成紀錄）、
//   bible_state_stash_v1（這支手機上其他帳號／訪客收起來的進度——全部重置是目前這個人按的，不能清掉別人的）。
function loadLocalStats() { try { return JSON.parse(localStorage.getItem(LOCAL_STATS_KEY) || '{}'); } catch(e) { return {}; } }
function bumpLocalStats(fields) {
  const st = loadLocalStats();
  Object.keys(fields).forEach(k => { st[k] = (st[k] || 0) + fields[k]; });
  localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(st));
  cachedStats = st;
}
let _statsOf = null;   // cachedStats 是哪個帳號的
async function loadStats() {
  if (!currentUser) { _statsOf = null; cachedStats = loadLocalStats(); return; }
  const uid = currentUser.uid;
  if (_statsOf !== uid) { cachedStats = {}; _statsOf = uid; }   // 換了人：上一個人的統計不能拿來判定這個人的成就
  try {
    const doc = await db.collection('users').doc(uid).collection('stats').doc('data').get();
    if (doc.exists && currentUser?.uid === uid) cachedStats = doc.data();
  } catch(e) {}
}

// 累積靈修天數薄包裝（純邏輯在 core.js totalDevotionDays）
function devotionDays() { return totalDevotionDays(state.completed); }

// verse／verseRef 是經文：改字後跑 npm run verify:scripture -- --hardcoded --write-hardcoded（npm test 會擋沒驗過的字）
const ACHIEVEMENTS = [
  // ── 恆心 ──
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
  // ── 深度 ──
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
  // ── 時段 ──
  {key:'early_bird',name:'晨間靈修',desc:'累計5次清晨靈修',emoji:'🌅',tier:'silver',verse:'「我趁天未亮呼求；我仰望了你的言語。」',verseRef:'—— 詩篇 119:147',
   check:()=>(cachedStats.morningCount||0)>=5,progress:()=>`${Math.min(cachedStats.morningCount||0,5)}/5`},
  {key:'night_owl',name:'夜間守望',desc:'累計5次深夜靈修',emoji:'🌙',tier:'silver',verse:'「我想起我夜間的歌曲，捫心自問；我心裡也仔細省察。」',verseRef:'—— 詩篇 77:6',
   check:()=>(cachedStats.nightCount||0)>=5,progress:()=>`${Math.min(cachedStats.nightCount||0,5)}/5`},
  // ── 收集 ──
  {key:'full_outfit',name:'全副武裝',desc:'同時裝備帽衣手背4部位',emoji:'🛡️',tier:'bronze',verse:'「所以要站穩了，用真理當作帶子束腰，用公義當作護心鏡遮胸，又用平安的福音當作預備走路的鞋穿在腳上。」',verseRef:'—— 以弗所書 6:14-15',
   check:()=>!!(state.hat&&state.body&&state.item&&state.bg)},
  {key:'wardrobe_20',name:'裝備收集家',desc:'收集20件裝備',emoji:'🎒',tier:'silver',verse:'「他心裡所願的，你已經賜給他；他嘴唇所求的，你未嘗不應允。」',verseRef:'—— 詩篇 21:2',
   check:()=>itemCount()>=20,progress:()=>`${Math.min(itemCount(),20)}/20`},
  {key:'wardrobe_50',name:'聖經博物館',desc:'收集50件裝備',emoji:'🏛️',tier:'gold',verse:'「深哉，神豐富的智慧和知識！他的判斷何其難測！他的蹤跡何其難尋！」',verseRef:'—— 羅馬書 11:33',
   check:()=>itemCount()>=50,progress:()=>`${Math.min(itemCount(),50)}/50`},
  {key:'wardrobe_80',name:'全裝甲勇士',desc:'收集80件裝備',emoji:'⚔️',tier:'gold',verse:'「要穿戴神所賜的全副軍裝，就能抵擋魔鬼的詭計。」',verseRef:'—— 以弗所書 6:11',
   check:()=>itemCount()>=80,progress:()=>`${Math.min(itemCount(),80)}/80`},
  // ── 社群 ──
  // 2026-08-27 PR ①：分享類成就下架（retired）——不再新發、已得者保留紀錄與展示
  {key:'first_share',retired:true,name:'分享祝福',desc:'第1次分享給小組',emoji:'📤',tier:'bronze',verse:'「你們的光也當這樣照在人前，叫他們看見你們的好行為，便將榮耀歸給你們在天上的父。」',verseRef:'—— 馬太福音 5:16'},   // retired：check 閉包已移除（renderBadges 對未解鎖 retired 一律過濾）
  {key:'share_10',retired:true,name:'福音使者',desc:'累計分享10次',emoji:'📢',tier:'silver',verse:'「報福音、傳喜信的人，他們的腳蹤何等佳美！」',verseRef:'—— 羅馬書 10:15'},   // retired：check/progress 閉包已移除（同上）
  {key:'first_feedback',name:'曠野之聲',desc:'第1次填寫回饋',emoji:'🏜️',tier:'bronze',verse:'「在曠野有人聲喊著說：預備主的道，修直他的路。」',verseRef:'—— 馬可福音 1:3',
   check:()=>!!localStorage.getItem('has_submitted_feedback')},
  // ── 書架 ──
  {key:'library_1',name:'書架初亮',desc:'完走第1本書卷',emoji:'📕',tier:'silver',verse:'「要謹慎做這些物件，都要照著在山上指示你的樣式。」',verseRef:'—— 出埃及記 25:40',
   check:()=>booksCompleted()>=1,progress:()=>`${Math.min(booksCompleted(),1)}/1`},
  {key:'library_3',name:'三卷行者',desc:'完走3本書卷',emoji:'📚',tier:'gold',verse:'「少年人哪，我曾寫信給你們；因為你們剛強，神的道常存在你們心裡；你們也勝了那惡者。」',verseRef:'—— 約翰一書 2:14',
   check:()=>booksCompleted()>=3,progress:()=>`${Math.min(booksCompleted(),3)}/3`},
];

// Local unlocked state (merged with Firestore on login)
let unlockedAchievements = JSON.parse(localStorage.getItem('ach_unlocked') || '{}');

// 新成就：手機寫不進也照樣送雲端、照樣有儀式（以前手機空間滿會整段中斷）；雲端沒收到就留著一直補送（2026-12-27 甲案）
let _achKept = true;          // 最近一次把成就寫進手機有沒有成功
const _achPending = {};       // 依帳號：還沒確認上雲端的成就 { 代碼: 時間 }
function _keepUnlocked() {
  try { localStorage.setItem('ach_unlocked', JSON.stringify(unlockedAchievements)); _achKept = true; } catch(e) { _achKept = false; }
}
function saveUnlocked(keys) {
  _keepUnlocked();
  if (!currentUser || !stateBelongsToCurrentUser()) return;   // R3：本機成就不是這個帳號的就不寫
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

// ── 完成之後「存好了沒」（甲案，James 2026-12-24 核准、12-27 施工）──────────────
// 逐項判定、取最差的一項：雲端確認有＝saved；沒有、但真的在手機裡＝phone；兩邊都沒確認＝unsaved（只在記憶體也算這種）。
// 只看「這一頁打開後完成的章」，提示跟著帳號走，換人看不到。只管顯示與補送，不碰計分、裝備、完成流程。
let _saveWatch = null;   // { who, chapters: { 章: 默想識別碼或 null }, saved: Set(章紀錄已上雲端的章), noText: Set(雲端舊紀錄沒有文字的章), checking: 還沒判定完成就的次數 }
const _whoNow = () => currentUser ? currentUser.uid : 'guest';
function watchChapterSave(key, reflId) {
  const who = _whoNow();
  if (!_saveWatch || _saveWatch.who !== who) _saveWatch = { who, chapters: {}, saved: new Set(), noText: new Set(), checking: 0 };
  _saveWatch.chapters[key] = reflId || null;
}
// op＝'noop-notext'：雲端早有這一章、標著有默想卻沒有文字（以前留下的，不回補）→ 不能說日記也存好了
function _markSaved(uid, key, op) { if (_saveWatch && _saveWatch.who === uid) (op === 'noop-notext' ? _saveWatch.noText : _saveWatch.saved).add(key); }
const _reflCloud = new Set();   // 這一頁確認過已在雲端的默想：'帳號|章|識別碼'
const _reflOnCloud = (key, id) => _reflCloud.has(`${_whoNow()}|${key}|${id}`);
const _reflMemState = uid => (_reflMem[uid] || []).length ? 'unsaved' : _reflWas.size && _readReflPending(uid).some(p => _reflWas.has(p.id)) ? 'phone' : null;
function saveStateNow() {
  const w = _saveWatch;
  const mem = _reflMemState(_whoNow());   // 送出過、曾經兩邊都沒存成的默想，不管哪一章
  if (!w || w.who !== _whoNow()) return mem;
  const phone = _localKept && !_ownerVolatile;   // 進度寫進了、但「是誰的」沒寫進去，不算存在手機
  if (!currentUser) return phone ? 'guest' : 'unsaved';
  const uid = w.who, got = new Set(), chQ = _readChapterPending(uid), rQ = _readReflPending(uid);
  for (const key of Object.keys(w.chapters)) {
    const id = w.chapters[key];
    got.add(_mainSaved.uid === uid && _mainSaved.keys.has(key) ? 'saved' : phone ? 'phone' : 'unsaved');
    // 先看待送：舊的那次送達了、但後來補上默想的那筆還在待送，不能算存好
    got.add(chQ.some(p => p.key === key) ? (_chapterInPhone(uid, key) ? 'phone' : 'unsaved') : w.saved.has(key) ? 'saved' : w.noText.has(key) ? 'partial' : 'checking');
    if (id) got.add(rQ.some(p => p.key === key && p.id === id) ? 'phone' : _reflOnCloud(key, id) ? 'saved' : 'checking');
  }
  if (mem) got.add(mem);
  if (Object.keys(_achPending[uid] || {}).length) got.add(_achKept ? 'phone' : 'unsaved');
  if (w.checking) got.add('checking');   // 這次有沒有新成就還沒判定完，不能先說存好了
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
function saveTextNow(s = saveStateNow()) {   // 新舊領獎畫面同一句
  return (s ? SAVE_TEXT[s] : '') + (s === 'guest' && Object.values(_saveWatch.chapters).some(Boolean) ? '訪客寫的默想不會保存。' : '');
}
function renderSaveState() {
  const s = saveStateNow(), line = document.getElementById('save-state'), bar = document.getElementById('save-bar'), text = saveTextNow(s);
  if (line && (line.textContent !== text || line.dataset.s !== (s || ''))) { line.textContent = text; line.dataset.s = s || ''; line.hidden = !s; }
  if (s !== _saveTold) { _saveTold = s; if (typeof _tellHome === 'function') _tellHome('save'); }
  if (!bar) return;
  // 領獎畫面關掉後，「還沒存好」在哪一頁都要看得到；存好了換成「已存好」，幾秒後收起來
  if (s === 'unsaved') { clearTimeout(_barTimer); _barTimer = null; bar.textContent = text; bar.dataset.s = s; bar.hidden = false; _barWasOn = true; }
  else if (_barWasOn && (s === 'saved' || s === 'partial' || s === 'phone' || s === 'guest')) {
    _barWasOn = false; bar.textContent = text; bar.dataset.s = s;
    _barTimer = setTimeout(() => { bar.hidden = true; }, 6000);
  } else if (!s) { bar.hidden = true; _barWasOn = false; }
}
// 另一個分頁可能已經把待送的送掉並刪除，這一頁不知道 → 直接問雲端有沒有這一筆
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
// 默想、章紀錄、成就的定時補送：沒送完就一直試到送完或這一頁關掉。主進度有自己的（_retryTimer）
let _resendTimer = null, _resendN = 0;
function _needResend() {
  const uid = currentUser?.uid;
  if (_driftHeld) return true;   // 擋著的時候一直試：手機一有空間就搬進去、放行
  if (!uid) return false;
  if (_allReflPending(uid).length || _readChapterPending(uid).length || Object.keys(_achPending[uid] || {}).length) return true;
  return saveStateNow() === 'checking' && !_saveWatch.checking;
}
function scheduleResend() {
  if (!_needResend()) { clearTimeout(_resendTimer); _resendTimer = null; _resendN = 0; return; }
  if (_resendTimer) return;   // 已經排好下一次
  _resendTimer = setTimeout(async () => {
    try { await flushReflPending(); await flushChapterPending(); await flushAchPending(); await _confirmWatched(); }
    finally { _resendTimer = null; scheduleResend(); renderSaveState(); _checkDrift(); }
  }, _retryDelay(_resendN++));
}
// 現在就全部再存一次（登出前用）；最多等 8 秒
function resendNow() {
  const all = async () => { await flushReflPending(); await flushChapterPending({ quiet: true }); await flushAchPending(); await flushToFirestore(); };
  return _withTimeout(all(), 8000).catch(() => {});
}
// 別的分頁換了帳號、這一頁要重新整理：先看這一頁有沒有只在記憶體裡的東西，有就擋下來講清楚，不能直接丟掉
function _onlyInMemory() {
  if (Object.values(_chMem).some(l => l.length) || Object.values(_reflMem).some(l => l.length)) return true;
  if (!_achKept && Object.values(_achPending).some(b => Object.keys(b).length)) return true;
  const w = _saveWatch;   // 進度寫不進手機，而且雲端也還沒確認收到
  return !_localKept && (_mainDirty || !!w && w.who !== 'guest' && Object.keys(w.chapters).some(k => !(_mainSaved.uid === w.who && _mainSaved.keys.has(k))));
}
let _driftHeld = false;   // 正因為「別的分頁換了帳號、這一頁還沒存好」而擋著
function _memToPhone() {   // 說不定已經有空間了
  Object.keys(_chMem).forEach(uid => { if (_chMem[uid].length) _writeChapterPending(uid, _readChapterPending(uid)); });
  Object.keys(_reflMem).forEach(_reflMemToPhone);
}
function reloadForOwner() {
  _memToPhone();
  if (_onlyInMemory()) { _driftHeld = true; _loginBusy('drift'); scheduleResend(); return; }
  location.reload();
}
// 擋著的時候：歸屬變回自己 → 收擋板、重跑一次登入處理；已經都存好了 → 照原本的做法重新整理
function _checkDrift() {
  if (!_driftHeld) return;
  if (_ownerDrifted()) { _memToPhone(); if (!_onlyInMemory()) location.reload(); return; }
  if (_whoNow() !== _memOwner) return;   // 歸屬先變回來、這一頁的登入通知還沒到：拿錯人重跑會把對方登出，繼續擋著，等通知來收
  _driftHeld = false; _loginBusy(null);
  if (!currentUser && !state.setup) showWelcomeScreen();   // 訪客那份在別的分頁全部重置了
  if (currentUser) _runSettle(currentUser, ++_authSeq).then(() => { flushReflPending(); flushChapterPending(); flushAchPending(); });
  else _homeBack();
}

let achievementQueue = [];
let showingAchievement = false;
// 新的領獎畫面開著時，成就照常判定、照常存，只把儀式排在後面（B-CC，2026-12-28）
let _achHeld = false;
let _afterAch = false;           // 成就都播完之後，要不要問個人資料
let _achConfettiDue = false;     // 成就卡被領獎畫面蓋住：彩帶等看得到卡片時才放
function holdAchievements() { _achHeld = true; }
function releaseAchievements() {
  _achHeld = false;
  if (!showingAchievement) showNextAchievement();
}
// 還在判定（完成後 1.5 秒才開始）、還在排隊、還在播，都算沒播完
function _pumpAfterAch() {
  if (!_afterAch || _achHeld || showingAchievement || achievementQueue.length || (_saveWatch && _saveWatch.checking)) return;
  _afterAch = false; _nudgeSoon();
}
// 等的這段時間換了人就不問：是替剛完成的那個人排的
function _nudgeSoon() { const who = _whoNow(); setTimeout(() => { if (who === _whoNow()) maybeShowProfileNudge(); }, 600); }

async function checkAchievements() {
  const who = _whoNow();
  await loadStats();   // 訪客走 localStorage、登入走 Firestore（issue #32）
  if (who !== _whoNow()) return;   // 讀的途中換了人：不拿上一個人的統計判定這個人
  const newlyUnlocked = [];
  for (const a of ACHIEVEMENTS) {
    if (unlockedAchievements[a.key]) continue;
    if (a.retired) continue;   // 下架成就不再新發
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

// 同時解鎖好幾個就排在同一張卡上（2027-01-01，原本會一張關掉又跳一張）；每個成就的經文都留著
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
  // 步驟 1（上面 innerHTML）：把卡片內容寫進 modal — 此時 DOM 已改但瀏覽器還沒算 layout
  // 步驟 2：讀 offsetHeight 強制瀏覽器立刻同步算 layout，讓 modal 在新內容高度下被 align-items:center 重新置中
  // 沒這一步的話，下一步 .show 觸發的 transform 動畫會在「modal 還是舊高度的舊置中位置」起跑，動畫途中又被重新置中 → 看起來像跳動 / 閃爍 / 看到底下圖層
  const overlay = document.getElementById('ach-unlock-overlay');
  const modal = overlay.querySelector('.modal');
  void modal.offsetHeight;
  modal.scrollTop = 0;   // 上一張捲到底了，這一張要從頭看
  // 保留上面的強制排版，再由共用入口顯示並依實際層級移交焦點。
  openOverlay('ach-unlock-overlay');
}

function showNextAchievement() {
  if (_achHeld || achievementQueue.length === 0) { showingAchievement = false; _pumpAfterAch(); return; }
  showingAchievement = true;
  const batch = achievementQueue.splice(0);
  renderAchievementCard(batch, false);
  for (const a of batch) track('achievement_unlocked', { key: a.key, tier: a.tier });
  // 領獎畫面開著時，成就卡在它下面，現在放彩帶玩家只看得到彩帶、看不到卡片
  if (document.getElementById('reward-overlay').classList.contains('show')) _achConfettiDue = true;
  else launchConfetti();
  // When this overlay closes, show next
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
  // 追蹤：玩家主動回顧已解鎖徽章 — 用來驗證「儀式感」是否被使用
  track('achievement_review', { key: a.key, tier: a.tier });
  renderAchievementCard(a, true);
}

// ── Achievement page rendering ──

// PR ③a：成就 overlay 退役，唯一入口＝主頁「📚 書卷與成就」分頁（switchPage('books')）；
// 舊別名 openAchievements() 已無任何呼叫點，2026-08-31 D16 移除。
// 書卷頁頂：稱號從哪來、下一站在哪（唯一讓玩家看到「卷數→稱號」對應的位置）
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
      // Gold: show if any gold is unlocked OR all silver done; otherwise hide individual golds only if none unlocked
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
  // Summary
  const total = ACHIEVEMENTS.filter(a => !a.retired || unlockedAchievements[a.key]).length;
  const done = ACHIEVEMENTS.filter(a => unlockedAchievements[a.key]).length;
  html = `<div style="text-align:center;font-size:calc(13px * var(--fs-k));color:var(--text-soft);margin-bottom:6px;">已解鎖 ${done} / ${total}</div>` + html;
  el.innerHTML = html;
}

function renderLibraryPage() {
  const el = document.getElementById('ach-library-page');
  let html = '<div class="bookshelf">';
  // 每排 6 卷、自動分組（未來 BOOKS 增減無需改邏輯）
  const PER_ROW = 6;
  for (let i = 0; i < BOOKS.length; i += PER_ROW) {
    const rowBooks = BOOKS.slice(i, i + PER_ROW);
    html += '<div class="shelf-row">';
    for (const book of rowBooks) {
      const prog = getBookProgress(book);
      const pct = Math.round(prog.done / prog.total * 100);
      const cls = prog.complete ? 'lit' : (prog.done > 0 ? 'progress' : 'locked');
      // 全書卷詳情頁恆開（BOOK_DETAIL_ENABLED 已退役，2026-09-01 D8）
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

// ── A1 書卷詳情頁（純新增 view；只讀 state.completed，不寫狀態、不碰主流程）──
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
  const esc = escapeHtmlMyMsg;   // 2026-08-31 加固（issue #76 B4）：移除 identity fallback——core.js 沒載入時寧可 fail-loud，不能退成不轉義
  let html = '';

  // ① 導讀區（讀 BOOK_INTRO[key]）
  //    設計意圖（PM 2026-08-21 拍板）：欄位沒內容就「不存在」——空欄不輸出該列、
  //    5 欄全空不輸出整個區塊。不是把佔位字樣藏起來，也不要為了讓它顯示而填假值：
  //    作者/時間/地點等欄位部分書卷在神學上本無定論（HEB、JAS、PE2…），
  //    聖經沒下結論的地方我們不替它下結論；空著比給玩家一個「本該有東西」的空位好。
  //    下方 ③ 人物冊採同一條原則，兩處註解請一起維護。
  const intro = (typeof BOOK_INTRO !== 'undefined' && BOOK_INTRO[bookKey]) || null;
  // ⓪ 封面（BOOK_INTRO[key].cover 選填：圖片路徑或 emoji）——「有圖才顯示」，沒值整塊不輸出。
  //    與下方 ①③ 的「無內容即無區塊」同一條原則；人物頭像（period.image）亦同，三處註解一起維護。
  const isImgPath = v => /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(String(v).trim());
  const cover = intro && intro.cover && String(intro.cover).trim();
  if (cover) {
    html += isImgPath(cover)
      ? `<img class="bd-cover" src="${esc(cover)}" alt="${esc(book.name)} 封面">`
      : `<div class="bd-cover-emoji">${esc(cover)}</div>`;
  }
  //    2026-08-29 加三個「幫讀者的欄位」：summary（這卷在講什麼）／structure（怎麼分段，陣列）／tips（會卡的地方，陣列）。
  //    作者／時間／地點若經文沒說，寫明「經文沒有明確記載」（James 2026-08-29：留空不好，沒定義就說沒定義）。
  const fillArr = v => Array.isArray(v) ? v.filter(x => x && String(x).trim()) : [];
  const fillStr = v => (v && String(v).trim()) ? String(v) : '';
  const summary = intro ? fillStr(intro.summary) : '';
  const listRows = intro ? [['怎麼分段', fillArr(intro.structure)], ['讀的時候會卡的地方', fillArr(intro.tips)]].filter(([, a]) => a.length) : [];
  const metaRows = intro ? [['作者', intro.author], ['時間', intro.time], ['地點', intro.place], ['主題', intro.theme], ['給誰', intro.audience]].filter(([, v]) => fillStr(v)) : [];
  if (summary || listRows.length || metaRows.length) {
    html += '<div class="bd-section"><div class="bd-section-title"><span class="sh-e">📜 </span>書卷導讀</div>';
    // 美術審查（2026-08-29）：敘事段落（summary／清單）與速查表（作者…給誰）分層，中間一條分節線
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

  // ② 章節清單 + 進度（getBookProgress + state.completed 逐章標完成；不揭露默想內容）
  const prog = getBookProgress(book);
  html += '<div class="bd-section"><div class="bd-section-title"><span class="sh-e">📑 </span>章節進度</div>';
  html += `<div class="bd-progress-text">已完成 ${prog.done} / ${prog.total} 章</div>`;
  html += '<div class="bd-chapter-grid">';
  book.entries.forEach((ch, i) => {
    const done = !!state.completed[chapterKey(ch)];
    html += `<div class="bd-chapter ${done ? 'done' : ''}">${done ? '✓' : (i + 1)}</div>`;
  });
  html += '</div></div>';

  // ②-b 這卷的裝備（PR ③a 2026-08-29）：逐章列 baseItem／bonusItem，已入袋顯示、未入袋灰色剪影。
  //    只讀 state.items，不寫狀態；測試假 DOM 沒有 getChapterInfo／CHAPTERS 時整段不輸出（無內容即無區塊）。
  if (typeof getChapterInfo === 'function' && Array.isArray(state.items)) {
    const owned = new Set(state.items.map(i => i.emoji + '|' + (i.name || '')));  // emoji 會撞（🌿 初始外衣 vs 橄欖葉子），連名稱一起比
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

  // ③ 人物冊（遍歷 CHARACTERS，逐 period 判斷 book===key 與解鎖；只介紹、不含默想輸入）
  //    設計意圖（PM 2026-08-21 拍板，與上方 ① 導讀區同一條原則）：無內容即無區塊——
  //    人物沒名字→整個人物卡不輸出；時期沒標題→該時期列不輸出；介紹為空→介紹那行不輸出；
  //    篩完沒有任何時期→人物卡不輸出；沒有任何人物→整個人物冊區塊不輸出。
  //    不是把佔位字樣藏起來，也不要為了讓它顯示而填假值。兩處註解請一起維護，勿各自漂移。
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
        // period.image 選填（人物立繪／頭像）：有圖才輸出圓形小頭像，沒圖就沒有圖位（同上「有圖才顯示」）
        const avatar = (p.image && String(p.image).trim()) ? `<img class="bd-char-avatar" src="${esc(p.image)}" alt="${esc(c.name)}">` : '';
        html += `<div class="bd-period ${unlocked ? '' : 'locked'}">${avatar}<span class="bd-period-title">${esc(p.title)}</span>${tag}`;
        if (unlocked) {
          if (filled(p.desc)) html += `<div>${esc(p.desc)}</div>`;
          if (filled(p.ref)) html += `<div class="bd-period-ref">${esc(p.ref)}</div>`;  // 出處小字（2026-09-05）：只在解鎖後隨敘述一起顯示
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
    // 每次重畫都換掉等待節點，舊請求完成時不可蓋過另一本書或已關閉的畫面。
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

// ── 分享次數（已停寫）──────────────────────────────────────
// stats.shareCount 已於 2026-12-10 停寫：讀它的成就 first_share／share_10 早已退役，
// 沒有任何功能再用。舊值留在 Firestore 不刪；分享使用量改看 events 的 share 事件。

let _appOpenFired = false;
auth.onAuthStateChanged(async user => {
  readerUnmount();   // 新閱讀頁：帳號變動先收掉（READER ADAPTER）
  homeUnmount('owner');
  const prevUser = currentUser;
  currentUser = user;
  updateAuthUI();
  if (typeof state === 'undefined') return;
  if (user) _lineLoginPending = false;   // 已經登入成功，接下來由歸屬判定接手畫面
  const seq = ++_authSeq;
  if (_ownerDrifted()) { reloadForOwner(); return; }   // 別的分頁已經換了帳號，這個分頁還拿著上一個人的進度 → 重新整理
  _wornDirty.clear(); _mainDirty = false; _lastSynced = ''; _driftHeld = false; _loginBusy(null);
  _dropCeremony();
  profileCache = null; renderGroupChip(); renderSaveState();   // 「存好了沒」的提示跟著帳號走：換人就看不到上一個人的
  _dropDiary(); _dropMessages(prevUser); _achRead = null;
  if (document.getElementById('profile-overlay')?.classList.contains('show')) closeOverlay('profile-overlay');   // 牧區、小組等個人資料是上一個人的，不能留給下一個人
  if (!user) {
    // R3：登出（或本來就是訪客）。本機若是某個帳號的進度 → 收起來，換回訪客自己那份，回到歡迎畫面。
    const owner = getStateOwner();
    if (owner !== 'guest' && owner !== 'legacy') {
      if (!stashCurrentState(owner)) { _storageFull(); showWelcomeScreen(); return; }
      switchToOwner('guest');
      // 真的登出、或開啟時就已是登出狀態（例：別的分頁登出）：都換成訪客那份的畫面，不留上一個人的畫面
      if (state.setup) { showMainAppScreen(); } else { showWelcomeScreen(); }
    } else if (owner === 'legacy') {
      setStateOwner('guest');   // 改版前就以訪客身分在玩的裝置
    }
    _homeBack();
    return;
  }
  await _runSettle(user, seq);
  if (seq !== _authSeq) return;
  flushReflPending();      // 默想暫存：上次沒送出的默想，登入後補送（不 await，不擋載入）
  flushChapterPending();   // 章節完成紀錄暫存（R1/R2）：同上
  // B1: app_open — 登入用戶首次解算後 fire 一次（訪客 user=null 已被上一行 return 擋掉）
  if (!_appOpenFired) {
    _appOpenFired = true;
    track('app_open', {});
  }
  // Only call updateProfile for Google users; LINE profile is handled by updateLineProfile
  // D13：updateProfile 內會順手餵 profileCache（省一次讀）；LINE 返站（無 callback）才走 loadProfileData
  if (!user.uid.startsWith('line:')) updateProfile();
  else loadProfileData();   // E1：分眾資料快取（LINE 首登由 updateLineProfile 餵）
  initAchievements();
  // Phase 2D：登入後檢查曠野呼聲新回覆，有就亮紅點 + 同 session 彈一次 Toast
  checkUnreadFeedback({ toast: true });
});

function _runSettle(user, seq) {
  let stuck = false;   // 連畫面都打不開（例：網路差，內容檔沒載到）→ 不能停在沒有按鈕的「讀取中」，要給重新整理
  const settle = () => _settleOwnerForUser(user, seq).catch(e => {
    console.warn('Settle error:', e);
    if (seq !== _authSeq || !currentUser) return;
    try { if (state.setup) showMainAppScreen(); else showSetupScreen(); }   // 出什麼錯都不能留下空白畫面
    catch (e2) { stuck = true; console.warn('Screen error:', e2); }
  });
  // 內容目錄還沒就緒（只有目錄檔沒載到、正在改載整包時才會）：先等，再判定歸屬、決定畫面；等不到就停在「登入比平常久」。
  // 沒判定歸屬之前，本機進度不會寫上雲端（stateBelongsToCurrentUser），重新整理後從頭來，不會掉資料。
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
// 登入時先擋住畫面，直到讀到這個帳號的雲端進度（2026-12-22）。
// 還不知道進度是誰的時候讓玩家繼續玩，那段進度就可能丟掉或跑到別的帳號，所以這段時間不開放操作。
// mode：'loading' 讀取中、'slow' 換 LINE 憑證太久（可重新整理）、'failed' 讀不到（兩個選擇）、null 關掉。failed 時回傳玩家的選擇：true＝再試一次
let _busyAnswer = null, _busyFrom = null;   // _busyFrom：擋板出現前焦點在哪，關掉後還回去
// 擋板只蓋住畫面，鍵盤和讀屏仍選得到底下的按鈕（2026-12-23 實測）→ 擋板在的時候，底下整頁設成不可操作
function _lockBehindBusy(on) { [...(document.body.children || [])].forEach(c => { if (c.id !== 'login-busy') c.inert = on; }); }
function _loginBusy(mode) {
  let el = document.getElementById('login-busy');
  if (_busyAnswer) { _busyAnswer(false); _busyAnswer = null; }   // 等玩家選的時候被中斷（例如別的分頁登出）→ 結束等待，不能一直卡著
  if (!mode && _lineLoginPending) return Promise.resolve(false);   // LINE 登入還在進行，先不放行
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
  setTimeout(() => { if (el.isConnected && !el.contains(document.activeElement)) el.focus(); }, 0);   // 等文字放好再移焦點，讀屏才唸得到；換文字後焦點也不會掉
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
// 讀不到雲端時讓玩家選；選「先不登入」就登出，回到訪客。回傳要不要再試
async function _askLoginRetry(live) {
  const again = await _loginBusy('failed');
  if (!live()) return false;
  if (again) { _loginBusy('loading'); return true; }
  await auth.signOut();
  if (!state.setup) _backToWelcome();
  return false;
}
// 雲端主文件裡有沒有進度（只存過字級之類的不算）
function _hasProgress(d) {
  return !!d && (!!d.setup || Object.keys(d.completed || {}).length > 0 || (d.items || []).length > 0);
}
// R3：登入時決定本機進度歸屬（core.js ownerAction），處理完才允許寫雲端。
async function _settleOwnerForUser(user, seq) {
  const live = () => seq === _authSeq;
  if (_ownerDrifted()) { reloadForOwner(); return; }   // 別的分頁已經換了帳號，這個分頁還拿著上一個人的進度 → 重新整理
  const owner = getStateOwner();
  let action = ownerAction(owner, user.uid);
  // 手機上收著這個帳號自己的進度（可能有還沒上雲端的）→ 拿回來合併，不能拿訪客那份蓋過去
  if ((action === 'fromGuest' || action === 'fromLegacy') && _worthKeeping((_readStash()[user.uid] || {}).state)) action = 'switch';
  if (action === 'same' && state.setup) {   // 已在主畫面，原地同步（舊行為），斷網也照常能玩
    _homeBack();   // 同一個人回訪：不等雲端讀完，免得先看到舊首頁
    await loadFromFirestore(user.uid);
    return;
  }
  if (action === 'switch') {
    // 本機是別的帳號的 → 收起來，換成這個帳號自己的（有收過就拿回來，沒有就全新）
    if (!stashCurrentState(owner)) { _storageFull(); await auth.signOut(); return; }
    switchToOwner(user.uid);
    // 上一個帳號的畫面不能留給這個人看：先收起來，等載入結果再決定顯示哪個畫面
    document.getElementById('main-app').style.display = 'none';
  }
  _loginBusy('loading');
  if (action === 'same' || action === 'switch') {
    let r;
    // 手機上有他自己的進度 → 讀不到雲端也能先玩，之後會合併；什麼都沒有 → 一定要讀到，才知道要不要建立角色
    do { r = await loadFromFirestore(user.uid); if (!live()) return; }
    while (r === 'error' && !state.setup && await _askLoginRetry(live));
    if (!live() || (r === 'error' && !state.setup)) return;
    if (state.setup) showMainAppScreen(); else showSetupScreen();
    return;
  }
  // fromGuest／fromLegacy：訪客（或改版前不知道是誰）的進度 vs 這個帳號的雲端
  const fromLabel = action === 'fromLegacy' ? 'legacy' : 'guest';
  let doc = null;
  while (!doc) {
    // 一定問伺服器：斷網時預設的 get() 會回手機快取裡殘缺的資料，不能當成雲端
    try { doc = await _withTimeout(db.collection('users').doc(user.uid).get({ source: 'server' }), MAIN_DOC_TIMEOUT_MS); }
    catch(e) {
      console.warn('Post-auth Firestore load error:', e);
      if (!live() || !(await _askLoginRetry(live))) return;   // 訪客那份原封不動，也不寫雲端
    }
  }
  if (!live()) return;
  if (_ownerDrifted()) { reloadForOwner(); return; }
  if (doc.exists && _hasProgress(doc.data())) {
    // 這個帳號已有雲端進度 → 用雲端（舊行為）；本機那份收起來（訪客的登出後還在；legacy 的只保留不再使用）
    if (!stashCurrentState(fromLabel)) { _storageFull(); await auth.signOut(); return; }
    switchToOwner(user.uid);
    const m = _mergeProgress(state, doc.data(), SYNC_FIELDS);   // 剛讀到的先用，畫面立刻有東西；接著的同步再核對一次
    SYNC_FIELDS.forEach(f => { if (m.state[f] !== undefined) state[f] = m.state[f]; });
    _persistLocal();
    await loadFromFirestore(user.uid);
    if (!live()) return;
    if (state.setup) showMainAppScreen(); else showSetupScreen();
  } else {
    // 新帳號、雲端沒進度 → 本機進度轉給這個帳號（舊行為）
    const given = [..._readXpGiven].filter(k => k.startsWith('guest|')).map(k => k.slice(6));
    setStateOwner(user.uid);
    given.forEach(ch => { _readXpGiven.delete(`guest|${ch}`); _readXpGiven.add(`${user.uid}|${ch}`); });   // 訪客時領過的閱讀勳章，轉成帳號後不再給一次
    if (state.setup) { migrateRewardClaimed(); showMainAppScreen(); flushToFirestore(); }
    else showSetupScreen();
  }
}

// Handle LINE OAuth callback on page load
if (new URLSearchParams(location.search).get('code') && localStorage.getItem('line_state')) { _lineLoginPending = true; _loginBusy('loading'); }
// 實際呼叫在檔尾、開機流程之後（2026-12-28）：不等圖片，一張圖很慢也不會拖住登入

// ══ STATE ══════════════════════════════════════════════════

function loadState() {
  const s = _loadStateRaw();
  if (s.title === undefined) s.title = '';   // PR ③b 補欄位：舊存檔沒有 title，undefined 送 Firestore set 會丟錯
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
    title: '',       // 稱號（第五個裝備部位，PR ③b）：目前掛的稱號名稱，'' = 不掛
    items: [],
    completed: {},   // { "ACT10": "YYYY-MM-DD", ... }
    rewardClaimed: {},           // 領裝備漏領補救：哪些章已放過領取動畫 { "ROM10": true }
    rewardClaimedMigrated: false // 一次性遷移旗標
  }));
}

// 只會增加的欄位：同一支手機兩個分頁各玩各的，存檔時也取聯集，不互相蓋掉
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
// 存到手機。空間不足時不丟例外：進度還在記憶體，也照樣送雲端
let _persistWarned = false;
function _persistLocal(opts) {
  if (_ownerDrifted()) return false;
  if (!(opts && opts.replace)) _growWithStored();
  try {
    localStorage.setItem('bible_state', JSON.stringify(state));
    if (_ownerVolatile) setStateOwner(_memOwner);   // 之前空間不足沒寫進去的歸屬，有空間就補上
    _localKept = true;
    return true;
  } catch (e) {
    _localKept = false;
    if (!_persistWarned) { _persistWarned = true; _storageFull(); }
    return false;
  }
}
function saveState(opts) {
  if (_ownerDrifted()) { reloadForOwner(); return; }   // 別的分頁換了帳號，這份是上一個人的 → 不能存
  _persistLocal(opts);
  saveToFirestore();
}

// 領裝備漏領補救：以背包為基準的一次性遷移。
// 既有玩家的 completed 章節若背包已有該章裝備 → 視為歷史已領（rewardClaimed=true）；
// 背包查無 → 留空，讓補發鈕之後出現。★ 只初始化 rewardClaimed + 旗標，絕不改 completed 的值。
function migrateRewardClaimed() {
  if (state.rewardClaimedMigrated) return;   // 只跑一次
  if (!state.rewardClaimed) state.rewardClaimed = {};
  Object.keys(state.completed || {}).forEach(key => {
    const owned = (state.items || []).some(i => chapterKey(i.chapter) === key);
    if (owned) state.rewardClaimed[key] = true;
  });
  state.rewardClaimedMigrated = true;
  saveState();
}

let state = loadState();
if (!state.rewardClaimed) state.rewardClaimed = {};  // 既有 localStorage 無此欄時補上，確保讀取安全

// 多分頁（R1–R4，2026-12-18）：別的分頁改了本機進度 → 這個分頁跟著換成最新那份，
// 避免舊分頁拿舊資料蓋掉雲端主文件。換了帳號歸屬 → 重新整理，交給登入流程處理。
window.addEventListener('storage', e => {
  if (e.storageArea && e.storageArea !== localStorage) return;   // sessionStorage 的事件不理
  if (e.key === 'bible_state_owner') { readerUnmount(); homeUnmount('owner'); if (_driftHeld && !_ownerDrifted()) _checkDrift(); else reloadForOwner(); return; }
  // 訪客的進度由另一個分頁說了算（可能剛重置）：不能把這一頁的舊進度合併回去
  const guest = ['guest', 'legacy'].includes(_memOwner);
  if (e.key === 'bible_state' && !e.newValue && guest && !_ownerDrifted()) { state = loadState(); state.rewardClaimed = state.rewardClaimed || {}; unlockedAchievements = {}; _reflDrafts.clear(); _reflDraftOwner = null; _chapterSession++; _finalizing = null; return; }   // 全部重置（寫到一半的也不留）：畫面由接著來的歸屬通知處理
  if (e.key !== 'bible_state' || !e.newValue || _ownerDrifted()) return;   // 手機上已經是別人的進度：不能拿來換掉這一頁還沒存好的
  try {
    const mine = state;
    state = loadState();
    if (!state.rewardClaimed) state.rewardClaimed = {};
    // 登入的帳號：這個分頁有、那個分頁沒有的進度要留著（例如剛被拒絕寫入的那章）。訪客照那個分頁的（可能是重置）
    // 擋著等登入回來時也一樣：登入通知可能還沒到，但手機上記的已經是同一個人
    if (_driftHeld ? !guest : currentUser && stateBelongsToCurrentUser()) _growWith(mine);
    if (typeof renderAvatar === 'function' && document.getElementById('main-app')?.style.display !== 'none') {
      homeChanged('tab');
    }
    readerRefresh();   // 新閱讀頁：別的分頁讀完了這章（READER ADAPTER）
  } catch (err) { console.warn('storage sync error:', err); }
});

// ══ UTILS ══════════════════════════════════════════════════

function todayStr() { return dateStr(new Date()); }   // 格式化在 core.js dateStr

// chapterKey / getChapter（章節查表唯一入口，issue #3）已搬到 core.js，這裡直接用全域。

function isChapterDone(ch) { return isChapterDoneIn(ch, state.completed); }

// ══ GENDER ITEMS ════════════════════════════════════════
// 初始裝備的正本在 core.js STARTER_ITEMS（經文驗證與 AI 默想查經文都讀那裡）
function giveGenderItems(gender) {
  // 快取混搭（新 app.js 配到舊 core.js）時先不發，下次載入自動補；不能讓主畫面打不開
  const items = typeof starterItems === 'function' ? starterItems(gender) : [];
  // 平常照圖示判重（舊行為）。但背包裡一件初始裝備都沒有時（上面那種混搭期間建的角色），
  // 不能被章節裝備的同圖擋掉，否則永遠補不回來
  const hasStarter = state.items.some(i => i && i.chapter === 'starter');
  const seen = new Set(hasStarter ? state.items.map(i=>i.emoji) : []);
  items.forEach(item => {
    if (!seen.has(item.emoji)) {
      state.items.push(item);
      seen.add(item.emoji);
    }
  });
}

// 送給 AI 的裝備經文。舊 core.js 的 equippedVerses 會送背包裡的舊字，配到舊版就整段不送
function aiEquipment() {
  return typeof verifiedItemVerse === 'function' ? equippedVerses(state) : [];
}

// ══ SETUP ══════════════════════════════════════════════════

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
  // Give gender-specific starter items
  giveGenderItems(selectedGender);
  saveState();
  // 剛建好角色的人沒看過舊版：下次打開不用跳「遊戲已更新」（2027-01-01 盲測）。在別支手機登入的老玩家不走這裡，照樣看得到
  try { localStorage.setItem('last_seen_version', GAME_VERSION); } catch (e) {}
  document.getElementById('setup-screen').style.display = 'none';
  document.getElementById('main-app').style.display = 'block';
  initApp();
  if (!localStorage.getItem('tut_done') && !_tutByHome()) openTutorial('setup');   // 新首頁有自己的教學；舊說明寫的是舊位置
}

// ── Screen routing ────────────────────────────────────────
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

// ── Welcome screen button handlers ────────────────────────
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
  // 空間不足、上一個帳號的進度還沒能收好 → 不能在它上面開始訪客
  if (!currentUser && !['guest', 'legacy'].includes(getStateOwner())) { _storageFull(); return; }
  localStorage.setItem('login_choice_made', '1');
  track('login', { method: 'guest', trigger: 'welcome' });
  showSetupScreen();
}

// ══ SCHEDULE (loaded from schedule.js) ══════════════════

// SCHEDULE 統一陣列：合併日 length>=2、單章日 length==1
// helper：拿某日的章節陣列，找不到回空陣列（避免 null/undefined check）
// getScheduleChapters / findScheduleDate 已搬到 core.js（讀 SCHEDULE 的純查詢）。
// 預設章節挑選與今日章節的規則也在 core.js（pickDefaultChapterFrom / todayChapterFor），
// 這裡只把「今天」和 state.completed 餵進去。
function pickDefaultChapter(chapters) { return pickDefaultChapterFrom(chapters, state.completed); }
function getTodayChapter() { return todayChapterFor(todayStr(), state.completed); }

// ══ INIT ══════════════════════════════════════════════════

let selectedChapter = null;
let pendingChoice = null;
let choiceConfirmed = false;
let reflSubmitted = false;
let _reflEditStart = null;  // 默想編輯起點 timestamp（refl-text 首次 focus/input 記；換章節重置；submit 取整數秒 editDuration）
let reflTimer = null;
let sessionChoice = null;    // 本章玩家選的選項（A/B/C/D）
let sessionMood = null;          // 情緒2.0：本次靈修起點心情（先不說=null，不留痕）；selectChapter 重置區清空
let _pendingChapterPick = null;  // 心情選擇器待載入章節（攔 confirmDaySelection/selectMergedDayChapter）
let _pendingMood = null;         // 心情選擇器暫存值；proceedToChapter 在 selectChapter 後才寫入 sessionMood
let sessionHasRead = false;  // 本章是否點閱讀完整章節
let interactState = null;    // 經文互動（2026-10-11 試驗）：本章進行中的狀態 { kind, layout, picked:[id], pairs:[{l,r}], pendingLeft, hintUsed, locked }
let sessionInteract = null;  // 互動結果 { kind, result:'done'|'skip', hintUsed }，saveChapterRecord 寫進章紀錄；一般章維持 null

function initApp() {
  const page = document.getElementById('page-devotion');
  const newOwner = selectedChapter == null || _reflDraftOwner !== _draftOwnerNow();
  page.classList.toggle('chapter-empty', newOwner);
  const seq = ++_openSeq;
  const owner = _draftOwnerNow();
  // 登入流程也會在擋板撤下前呼叫 initApp。只延後初始化，既有章節操作不排隊。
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
  // Init calendar to today
  calYear  = calToday.getFullYear();
  calMonth = calToday.getMonth();
  calWeek  = calWeekOfMonth(calYear, calMonth, calToday.getDate());
  const ds = calDateStr(calYear, calMonth, calToday.getDate());
  calSelectedDate = ds;
  renderCalendar();
  updateDayInfoBar(ds, calToday.getDate());
  renderCalEntry();
  renderAttendance();
  // Auto-load today's chapter content below
  const todayCh = getTodayChapter();
  if (todayCh) {
    const opening = openChapter(todayCh);
    const initial = _openSeq;
    // 首次登入通知可能晚於首頁，訪客的 legacy 也會在這時換成 guest。
    opening.then(status => {
      if (status !== 'stale' || !newOwner) return;
      const sameHome = () => initial === _openSeq && owner === _draftOwnerNow() && !_ownerDrifted() &&
        _finalizing == null && !document.getElementById('login-busy') &&
        document.getElementById('main-app').style.display !== 'none';
      if (!sameHome()) return;
      // 只重用已載好的內容。發生故障時不能因登入通知再多發一輪請求。
      if (getChapter(todayCh)) openChapter(todayCh);
      else chapterNotice('這章還沒載入，請再試一次', () => {
        if (sameHome()) openChapter(todayCh);
      });
    });
  }
  homeSync();
}

// ── PR ② 焦點模式／日曆收合／出席燈／完成短畫面（2026-08-29）──
let _calOpen = false;
function toggleCalendar(force) {
  _calOpen = force !== undefined ? !!force : !_calOpen;
  document.getElementById('cal-card').classList.toggle('collapsed', !_calOpen);
  document.body.classList.toggle('cal-open', _calOpen);
  renderCalEntry();
  // 2026-09-19：等瀏覽器把展開後的日曆排好版（兩個 rAF）再捲，取代原本猜的 60ms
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
// 焦點模式：玩家按「開始靈修」載入章節後進入；隱藏 avatar／XP／日曆／頁籤，只留經文→情境→默想
// B1（2026-08-30）：焦點模式進出；exit 帶停留秒數與是否在本次焦點內完成（showReward 會把 _focusRewarded 設 true）
let _focusEnterAt = null, _focusRewarded = false;
function enterFocusMode(ch) {
  _focusEnterAt = Date.now(); _focusRewarded = false;
  track('focus_enter', { chapter: ch });
  document.body.classList.add('focus-mode');
  document.getElementById('focus-bar-ch').textContent = `📖 ${chapterFull(ch)}`;
  window.scrollTo({ top: 0 });
}
function exitFocusMode(opts) {
  readerUnmount();   // 新閱讀頁：離開焦點模式先收掉（READER ADAPTER）
  if (!document.body.classList.contains('focus-mode')) return;
  track('focus_exit', { chapter: selectedChapter, dwellSec: _focusEnterAt ? Math.round((Date.now() - _focusEnterAt) / 1000) : 0, completed: _focusRewarded });
  _focusEnterAt = null;
  const noScroll = !!(opts && opts.noScroll);   // 合併日：closeReward 自己會捲到 day-info-bar，避免兩段捲動疊加
  document.body.classList.remove('focus-mode');
  refreshHome();
  if (!noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
}
// 主畫面整頁刷新（avatar／日曆／今日卡／日曆入口／出席燈）。
// issue #31：今日章在 initApp 就自動載入首頁下方，玩家不按「開始靈修」也能做完 → 不在焦點模式，
// 刷新不能只綁在 exitFocusMode 裡，closeReward 要無條件呼叫這支。
function refreshHome() {
  readerRefresh();   // 新閱讀頁：首頁直接做完這章時也要換提示（READER ADAPTER）
  homeChanged('refresh');
}

const _homeListeners = new Set();
let _drawingHome = false, _nextHomeReason = null;

function onHomeChanged(fn) {
  _homeListeners.add(fn);
  return () => _homeListeners.delete(fn);
}

function homeChanged(reason) {
  // 補稱號可能同步觸發存檔通知。合併重入，只補畫一次。
  for (let pass = 0; pass < 2; pass++) {
    const main = document.getElementById('main-app');
    if (!main || main.style.display === 'none' || document.getElementById('login-busy') || _ownerDrifted()) return;
    if (_drawingHome) { _nextHomeReason = reason; return; }
    _drawingHome = true;
    try {
      if (reason !== 'reset') _syncRefl();   // 這一頁自己重置的，doReset 會另外打開第一章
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

// 🔥 出席燈：今天完成任一章才亮；只管亮暗、不帶催促文案（ADR 0001 出席驅動）
function renderAttendance() {
  const pill = document.getElementById('streak-pill');
  if (!pill) return;
  const today = todayStr();
  const lit = Object.values(state.completed || {}).some(d => d === today);
  pill.classList.toggle('lit', lit);
  pill.title = lit ? '今天完成靈修了・累積靈修天數' : '累積靈修天數';
}
// 出席燈＋書卷收集併入領獎畫面（James 2026-08-29：兩個動畫合一，不再有短畫面）。進度條開啟後從上一格滑到新格。
function renderRewardAttendance() {
  document.getElementById('rw-fire-sub').textContent = `累積靈修 ${devotionDays()} 天`;
  const book = bookOfChapter(selectedChapter);   // 2026-08-31 D4：統一走 core.js 反查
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
  // bg shown as subtle background in avatar wrap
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
  ensureTitleItems();   // 稱號補發（幂等）：已完走卷數對應的稱號若不在背包就補入袋
  const nameEl = document.getElementById('av-name');
  nameEl.textContent = state.name;
  if (state.title) { const chip = document.createElement('span'); chip.className = 'av-title'; chip.textContent = state.title; nameEl.appendChild(chip); }
  document.getElementById('av-level').textContent = `Lv.${state.level}`;   // PR ③b：等級只留數字，稱號改綁完走卷數、掛在名字旁
  document.getElementById('streak-num').textContent = devotionDays();   // 2026-08-27：🔥 改顯示累積靈修天數（中斷不歸零）
  const pct = Math.min((state.xp/100)*100,100);
  document.getElementById('xp-fill').style.transform = `translateX(-${100 - pct}%)`; // 進度條動 transform 不動 width（GPU 友善）
  document.getElementById('xp-lbl').textContent = `${state.xp} / 100 XP`;

  // Wardrobe unlock
  const days = Math.max(devotionDays(), state.streak || 0);   // 累積 3 天解鎖；舊 streak 已達者不倒退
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

// 稱號梯（TITLE_LADDER／titlesForBooks／titlesUnlockedBetween／nextTitle）在 core.js。
// 補發：依目前完走卷數把應得稱號補進背包（以 slot+name 判重）；背包原本沒稱號且 state.title 空 → 自動掛最高那個。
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

// ══ CHAPTER GRID ══════════════════════════════════════════

// ══ READING GUIDE ═════════════════════════════════════════

let guideStepOpen = false;
let readStepOpen = false;
let chapterReadDone = false;

function toggleGuideStep() {
  guideStepOpen = !guideStepOpen;
  // B1（2026-08-30）：導讀展開率；hasHard＝這章有無「難處」區塊（8/29 起的 guide.hard）
  if (guideStepOpen) { const g = getChapter(selectedChapter); track('guide_expand', { chapter: selectedChapter, hasHard: !!(g && Array.isArray(g.guide?.hard) && g.guide.hard.length) }); }
  document.getElementById('guide-content').classList.toggle('open', guideStepOpen);
  document.getElementById('step1-arrow').classList.toggle('open', guideStepOpen);
}

function toggleReadStep() {
  readStepOpen = !readStepOpen;
  document.getElementById('read-content').classList.toggle('open', readStepOpen);
  document.getElementById('step2-arrow').classList.toggle('open', readStepOpen);
}

// 閱讀勳章的 +15（2026-12-22 甲＋乙，James 同意）：已完成的章不給；同一次開啟期間，同一章只給一次。
// 只記在記憶體，不加玩家欄位。已知限制：完成前重新整理仍可再領；先完成、之後才回頭讀的人領不到這 15 點（沒有欄位，分不出來）。
const _readXpGiven = new Set();   // `${歸屬}|${章}`：帶歸屬，換帳號不會互相影響
function _readXpKey(ch) { const o = getStateOwner(); return `${o === 'legacy' ? 'guest' : o}|${chapterKey(ch)}`; }
function readXpAvailable(ch) { return !isChapterDone(ch) && !_readXpGiven.has(_readXpKey(ch)); }

// source：'bible_com'（點外連）／'already'（已在別處讀過，不驗證）。統計口徑＝「閱讀勳章領取率」（2026-08-27）。
function markAsRead(source) {
  if (chapterReadDone) return;
  sessionHasRead = true;   // 不管有沒有加分，都算這次有讀（完成時記進閱讀次數）
  track('read_chapter', { chapter: selectedChapter, source: source || 'bible_com' });
  const gain = readXpAvailable(selectedChapter);
  if (gain) {
    // Give bonus XP（2026-08-31 D3：改走 core.applyXp，升級公式單一正本）
    _readXpGiven.add(_readXpKey(selectedChapter));
    const _xpUp = applyXp(state.xp, state.level, 15);
    state.xp = _xpUp.xp; state.level = _xpUp.level;
    saveState();
    homeChanged('read');
  }
  _paintRead(gain);
}
// 已讀之後的畫面（回到讀過的章也用這一段，不重送事件、不再加分）
function _paintRead(gain, back) {
  chapterReadDone = true;
  document.getElementById('step2-badge').classList.add('done');
  document.getElementById('step2-sub').textContent = gain ? '已完成閱讀 · 閱讀勳章獲得！' : '已記下這次閱讀';
  document.getElementById('step2-done').style.display = 'flex';
  const doneTitle = document.querySelector('.read-done-title'), doneSub = document.querySelector('.read-done-sub');
  if (doneTitle) doneTitle.textContent = gain ? '閱讀勳章已獲得！' : '已記下這次閱讀';
  if (doneSub) doneSub.textContent = gain ? '感謝你今天認真讀經 · +15 XP'
    : isChapterDone(selectedChapter) ? '這章已經完成，不再加 XP' : '這章的 +15 XP 已經領過了';
  // 2026-08-31 修（issue #75 A1）：原本查不存在的 id 'read-full-btn'（實際 id 是 bible-link），按鈕從未被隱藏
  const _fullBtn = document.querySelector('.read-full-btn');
  if (_fullBtn && !back) _fullBtn.style.display = 'none';   // 換章再回來：連結留著，還能再去讀
  const alreadyBtn = document.getElementById('read-already-btn'); if (alreadyBtn) alreadyBtn.style.display = 'none';
  document.getElementById('read-done-row').style.display = 'flex';
}

function renderGuide(data) {
  // Reset state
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
    // No guide yet — show simple link only
    steps.innerHTML = `<div class="step-divider-line"></div>
      <a id="bible-link" href="${BIBLE_LINKS[data.chapter]||'#'}" target="_blank" class="read-full-btn" style="margin-top:4px;">
        📖 閱讀完整章節
        <span class="read-time-tag">${data.readTime ? `約${data.readTime}分鐘 →` : '前往閱讀 →'}</span>
      </a>`;
    return;
  }

  // Update read time
  document.getElementById('read-time-tag').textContent = `約${data.readTime || 5}分鐘 →`;
  document.getElementById('step2-sub').textContent = `前往 Bible.com 閱讀 · 約${data.readTime || 5}分鐘`;
  document.getElementById('step1-sub').textContent = `章節大綱，幫助理解脈絡 · 約2分鐘`;

  // 難章幫助（2026-08-29 James 拍板）：guide.hard 選填＝這章讀者具體會卡的 1-3 點；沒填就沒有區塊。
  // 不預設「這章很難」的立場，只給幫助；同一原則的另一半是下方導向書卷背景的入口。
  const hardList = Array.isArray(data.guide.hard) ? data.guide.hard.filter(h => h && String(h).trim()) : [];
  // 美術審查（2026-08-29）：hard 併進 focus 同一個紫框容器，不另開白盒（避免白—紫—白三明治）
  // 導讀分層（2026-09-21 James 拍板）：hard 改為收合列，預設不展開；focus 升到大綱之前當唯一重點框
  const hardHtml = hardList.length
    ? `<details class="guide-fold"><summary>讀的時候可能卡住的地方<span class="guide-fold-n">${hardList.length}</span></summary><div class="guide-fold-body">${hardList.map(h => `<div class="guide-hard-row">${h}</div>`).join('')}</div></details>`
    : '';
  // 書卷背景入口（全卷恆開，BOOK_DETAIL_ENABLED 已退役）
  const guideBook = bookOfChapter(data.chapter);   // 2026-08-31 D4：統一走 core.js 反查
  const bookLinkHtml = guideBook
    ? `<div class="guide-book-link" onclick="openBookDetail('${guideBook.key}')">📚 這章讀起來吃力？先認識《${guideBook.name}》 →</div>`
    : '';

  // Build guide inner
  // 段落大綱收合，預設不展開；含 ✦ 的段落（今日聚焦段）淡橘底標出
  const outline = data.guide.outline.map(o =>
    `<div class="guide-ol-row${String(o.text).includes('✦') ? ' guide-ol-hi' : ''}"><span class="guide-ol-nodes">${o.nodes}</span><span>${o.text}</span></div>`
  ).join('');

  document.getElementById('guide-inner').innerHTML = `
    <div class="guide-intro-text">${data.guide.intro}</div>
    <div class="guide-focus-box"><div class="guide-focus-lbl">今天看這裡</div>${data.guide.focus}</div>
    <details class="guide-fold"><summary>本章段落大綱<span class="guide-fold-n">${data.guide.outline.length}</span></summary><div class="guide-fold-body">${outline}</div></details>
    ${hardHtml}
    ${bookLinkHtml}`;

  // Auto open step 1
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

// calDateStr / calWeekOfMonth / calWeeksInMonth（日曆算術）與 chapterLabel / chapterFull（章節顯示名）
// 已搬到 core.js；calIsToday 依賴頁面的 calToday，留在這裡。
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
      // 合併日格右上角徽章：未完成 N/M、完成則隱藏（既有 cal-done 已表達完成）
      if (availChapters.length >= 2 && !allDone) {
        inner += `<div class="cal-partial-badge">${doneCount}/${availChapters.length}</div>`;
      }
      inner += `<div class="cal-day-num">${d}</div>`;
      if (chapters.length > 0 && hasContent) {
        // 合併日統一顯示「合併日」三字（取代「林後 5+1」避免擠壓截斷）；單章日顯示完整縮寫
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

// 單章模式：恢復 day-info-bar 既有單章 DOM 結構
const SINGLE_DAY_BAR_HTML = `
  <div class="day-info-icon" id="day-info-icon">📖</div>
  <div style="flex:1;">
    <div class="day-info-date" id="day-info-date"></div>
    <div class="day-info-chapter" id="day-info-chapter"></div>
    <div class="day-info-status" id="day-info-status"></div>
  </div>
  <button class="day-info-btn" id="day-info-btn" onclick="confirmDaySelection()">開始靈修</button>
`;

// 日期卡現在顯示的是哪一天（換月時 calSelectedDate 會清成 null，但日期卡還留著，所以另外記）
let _dayBarDate = null;
function updateDayInfoBar(ds, d) {
  readerDay(ds);   // 新閱讀頁：日期列換了，入口要跟著對（READER ADAPTER）
  _dayBarDate = ds;
  renderDayInfoBar(ds, d);
  syncDayMismatch();
}
// 選的日期和下面載入的章不相符時，先把下面的內容收起來（2026-12-25；James 同意的最小修正）。
// 只切換顯示：不換章、不重置、不清默想草稿、不碰計分與存檔、不送埋點。
// 按日期卡上的按鈕（或合併日的章節卡）照原本流程換章後，selectChapter 會再呼叫這裡把內容放回來；
// 點回原本那一天也會放回來，草稿還在。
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

  // ── 合併日模式：兩章可玩家自選 ──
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

  // ── 單章模式：恢復原始 DOM 結構（若 bar 之前是合併模式則重建）──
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
    // 無讀經進度的日子（例如週日休息）
    document.getElementById('day-info-icon').textContent = '—';
    document.getElementById('day-info-chapter').textContent = '本日無讀經進度';
    statusEl.textContent = '';
    statusEl.className = 'day-info-status';
    btn.textContent = '開始靈修';
    btn.disabled = true;
  } else if (!hasContent) {
    // 有讀經進度但遊戲內容尚未更新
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

// 合併日：玩家從雙卡選一章 → 載入該章 + 滾動到 verse-card
function selectMergedDayChapter(ch) {
  // 情緒2.0：合併日點雙卡也是玩家主動動作 → 先彈心情選擇器
  _pendingChapterPick = ch;
  openOverlay('mood-overlay');
}

// 情緒2.0：心情選擇器回呼 —— 選心情 / 先不說 → 載入章節
function proceedToChapter() {
  const pick = _pendingChapterPick;
  _pendingChapterPick = null;
  if (!pick) return;
  const mood = _pendingMood;
  _pendingMood = null;
  return openChapter(pick, () => {
    sessionMood = mood; // selectChapter 重置後才放回這一次的心情
    enterFocusMode(pick);
    const session = _chapterSession, trial = _rd.c;   // 記住「這次開的」是不是試讀章，0.2 秒內又換章也不會認錯
    setTimeout(() => {
      if (session !== _chapterSession || !document.body.classList.contains('focus-mode')) return;   // 已經返回或換章：不捲
      if (trial) return _rdTo('reader-entry');   // 新閱讀頁試讀章：停在入口，別捲過頭（READER ADAPTER）
      document.querySelector('.verse-card').scrollIntoView({behavior:'smooth', block:'start'});
    }, 200);
  });
}
function pickMood(mood) {
  _pendingMood = mood;
  closeOverlay('mood-overlay');
  proceedToChapter();
}
function skipMood() {            // 先不說：不存 mood、不留痕（紅線7）
  _pendingMood = null;
  closeOverlay('mood-overlay');
  proceedToChapter();
}

function confirmDaySelection() {
  if (!calSelectedDate) return;
  const chapters = getScheduleChapters(calSelectedDate);
  const availChapters = chapters.filter(c => getChapterInfo(c));
  if (availChapters.length === 0) return;
  // 單章日：直接載入；合併日：載入預設章（第一個未完成 / 第一可用）
  // 合併日玩家通常從雙卡點，這條 fallback 給「日曆框被點 → confirmDaySelection 間接觸發」場景
  const pick = pickDefaultChapter(availChapters);
  if (!pick) return;
  // 情緒2.0：玩家主動「開始靈修」→ 先彈心情選擇器，選了或先不說才載入章節（紅線2 只在主動動作觸發）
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

// 日期列對齊到某一章的日期（新首頁開章前用）：現在選的那天已經有這章、或這章沒有排程，就不動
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
  openOverlay('month-picker-overlay');   // 2026-09-01 D10：走 helper 取得 body 捲動鎖（原直接 classList 無鎖）
}

function calSelectMonth(m) {
  calMonth = m; calWeek = 0; calSelectedDate = null;
  closeMonthPicker();
  renderCalendar();
}

function closeMonthPicker() {
  closeOverlay('month-picker-overlay');   // 2026-09-01 D10：對稱走 helper
}

// ══ CHAPTER GRID (kept for wardrobe/reset refresh) ═══════
function renderChapterGrid() { renderCalendar(); }

// 換章節時要歸零的「本章 session 狀態」集中在這一處（issue #6）：
// 以前散在 selectChapter 開頭逐個手動清，漏一個就跨章節污染（sessionMood 踩過）。
// 新增 session 變數時請在這裡加一行，不要回去 selectChapter 裡塞。
// 寫到一半的默想：換章或重新打開同一章時先記著，回來再放回輸入欄（2026-12-27；James 手機驗收發現切日期再回來文字不見）。
// 只放在記憶體、一章一份；重新整理或關掉頁面就沒有了，不寫進手機也不寫雲端（James 12/27：第一版不做未完成默想的持久保存）。
// 只屬於打開那一章時的那個人：換了帳號就整份丟掉，不能讓下一個人看到。
const _reflDrafts = new Map();
const _reflLate = new Map();  // 寫到一半、這一章卻在別處完成了：最後這一版留著給他看（登入的人另外存進默想歷史，見 _saveLate）。章 → { raw 文字, bad 還沒存成, hide 自己清空了、不再放回輸入欄 }
let _openUndone = false;      // 這一章打開時還沒完成，而且不是在這一頁完成的
let _reflDraftOwner = null;   // 目前這一章是誰打開的；null＝不要保留（還沒開章、剛重置進度）
// 換到別章再回來：已確認的選擇、互動結果、心情、已讀也放回，不重送事件（B-CC，2026-12-28）。範圍與默想草稿相同：
// 只在記憶體、按人＋章，換人整份丟掉；沒確認的不留；那一章完成後不留。
const _sessKept = new Map();
function _keepSession() {
  const key = chapterKey(selectedChapter);
  if (isChapterDone(selectedChapter) || !(sessionChoice || sessionInteract || sessionMood || sessionHasRead || _reflWrote)) { _sessKept.delete(key); return; }
  _sessKept.set(key, { choice: sessionChoice, interact: sessionInteract, ia: sessionInteract ? interactState : null, mood: sessionMood, read: sessionHasRead, wrote: _reflWrote });
}
const _draftOwnerNow = () => { const o = getStateOwner(); return o === 'legacy' ? 'guest' : o; };   // legacy 開站後會改名成 guest，是同一個人
function keepReflDraft() {
  if (_reflDraftOwner !== _draftOwnerNow()) { _reflDrafts.clear(); _reflVersions.clear(); _sessKept.clear(); _reflLate.clear(); return; }
  _keepSession();
  if (typeof _saveLate === 'function') _saveLate();
  const key = chapterKey(selectedChapter), text = document.getElementById('refl-text').value;
  if (!text.trim() && _reflLate.has(key)) _reflLate.get(key).hide = true;   // 自己清空了：舊的不再跑出來；但還沒存成的那一版不能丟，照樣會再試
  if (text.trim() && !isChapterDone(selectedChapter)) _reflDrafts.set(key, text);
  else _reflDrafts.delete(key);   // 已完成、或自己清空了：不留
}
function restoreReflDraft() {
  _reflDraftOwner = _draftOwnerNow();
  const key = chapterKey(selectedChapter), done = isChapterDone(selectedChapter), draft = _reflDrafts.get(key), late = _reflLate.get(key);
  document.getElementById('refl-text').value = draft || (done && late && !late.hide ? late.raw : '');
  _openUndone = !done;
  // 寫到一半就去看別章，這一章卻在別處完成了（或上次沒存成）：打開時馬上存
  if (done && (draft || (late && late.bad)) && typeof _saveLate === 'function') {
    _openUndone = true; _saveLate(); _openUndone = false;
  }
  _lockRefl();
}
// 已完成的章沒有地方存新寫的默想：輸入欄改成唯讀（空的就收起來）並說明，不讓人寫了又不見（2026-12-30）。
// 寫到一半才知道別處完成了（_openUndone）：不鎖，還能接著寫，按完成、換章或離開這一頁時會存。只有還沒動筆的空欄才跟著鎖。
function _lockRefl() {
  const ta = document.getElementById('refl-text'), card = document.getElementById('refl-card'), note = document.getElementById('refl-locked-note');
  const has = !!ta.value.trim(), idle = !has && !_reflWrote && !reflSubmitted && _reflEditStart == null && document.activeElement !== ta && !document.body.classList.contains('home-new');   // 新首頁看不到這裡的說明，也不知道那邊點進去了沒：不鎖，寫了照樣存
  const on = isChapterDone(selectedChapter) && (!_openUndone || idle);
  ta.readOnly = on;
  if (!card || !note) return;   // 舊頁面沒有這兩個：至少已經不能打字
  card.classList.toggle('refl-locked', on);
  card.classList.toggle('refl-empty', on && !has);
  note.hidden = !on;
  note.textContent = !on ? '' : !has ? '這章已完成，默想不能再補寫。'
    : '這章已完成，這裡的字不能再改。' + (currentUser ? '' : '訪客寫的默想不會保存，想留著請在離開這頁前複製。');
}
// 進度變了（雲端同步、別的分頁）：重新判斷要不要鎖。別的分頁重置進度、這章變回沒完成 → 重新打開才寫得了、按得了完成；重置前的字不留
function _syncRefl() {
  if (selectedChapter == null || _finalizing != null || _reflDraftOwner === null || _reflDraftOwner !== _draftOwnerNow()) return;
  if (isChapterDone(selectedChapter) || !document.getElementById('refl-text').readOnly) return _lockRefl();
  _reflDraftOwner = null;
  selectChapter(selectedChapter);
  if (_homeRun?.page) _homeRun.actions.leaveReading('back');   // 新首頁停在這章的完成頁：答案已清掉，回到來的那一頁（封面或月曆等）重新開始
}
let _chapterSession = 0;   // 每次開章 +1；等 AI 或等存檔的途中換了章，舊的那次就不能再動新的一章
function resetSessionState() {
  _chapterSession++;
  pendingChoice = null;
  choiceConfirmed = false;
  reflSubmitted = false; _reflWrote = false; _reflShown = false; _reflSentText = null; _claimEls.forEach(e => e.remove()); _claimEls = [];   // 沒按的領取鈕不能留到下一章
  lastReflId = null; lastReflKey = null;
  lastAiResponse = ''; lastAiIsFallback = false;   // 上一章（或上一個帳號）的 AI 回覆不能帶進下一筆完成紀錄
  sessionChoice = null;
  sessionHasRead = false;
  sessionMood = null;  // 情緒2.0：跨章不留痕——任何 selectChapter 呼叫都清掉；mood-picked 路徑在 proceedToChapter 於此之後重設
  _reflEditStart = null;  // 換章節清掉上一章的編輯起點，避免帶舊時間
  interactState = null; sessionInteract = null;   // 經文互動：跨章不留痕
  const _ia = document.getElementById('interact-container'); if (_ia) { _ia.hidden = true; _ia.innerHTML = ''; }
  document.getElementById('refl-text').value = ''; document.getElementById('refl-text').readOnly = false;
  document.getElementById('ai-resp').classList.remove('show');
  document.getElementById('choice-feedback').style.display = 'none';
}

// 載入期間不變更選章或草稿。日期、登入世代、歸屬與完成狀態在提交畫面前再次確認。
let _openSeq = 0, _openingDate = null;
function chapterNotice(message = '', retry) {
  const note = document.getElementById('chapter-load');
  if (!note) return; // 舊頁面直接讀整包，沒有等待區。
  note.hidden = !message;
  note.querySelector('span').textContent = message;
  const button = note.querySelector('button');
  button.hidden = !retry;
  button.onclick = retry || null;
}

async function openChapter(ch, after) {
  if (_finalizing != null || document.getElementById('login-busy')) return 'stale';
  // 別的分頁換了人、這一頁還沒跟上：換章會拿別人的「已完成」決定草稿去留，先不換（通常馬上就會重新整理）
  if (_ownerDrifted()) { _ownerToast(); return 'stale'; }
  const request = ++_openSeq, authSeq = _authSeq, owner = getStateOwner();
  const date = _dayBarDate, session = _chapterSession;
  const live = () => {
    if (request !== _openSeq || date !== _dayBarDate || session !== _chapterSession ||
      authSeq !== _authSeq || _finalizing != null || document.getElementById('login-busy')) return false;   // 已經被別的操作取代：安靜放棄
    if (_ownerDrifted()) { _ownerToast(); return false; }   // 等載入時別的分頁換了人：要說一聲，不然像按了沒反應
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
  // v2.12 hotfix: 寬鬆比對容忍數字/字串 chapter key 混用（使徒行傳用數字、其他書卷用字串）。長期規格統一後可移除。
  const data = getChapter(ch);
  if (!data) return;   // 沒有這一章就什麼都不動（2026-12-27 移到重置之前：打不開的章不該清掉正在寫的默想）
  keepReflDraft();     // 一定要在重置（清空輸入欄）之前
  resetSessionState();
  // v2.12 hotfix 策略 A: 用 data.chapter 而非外部傳入的 ch，從源頭正規化型別。
  // 解決使徒行傳合併日 onclick HTML 屬性字串化導致下游 19 處 selectedChapter 污染、
  // 以及 selectChapter 函式體內 chapterFull(ch) 等用區域參數 ch 的位置污染。
  ch = data.chapter;
  selectedChapter = ch;
  restoreReflDraft();
  syncDayMismatch();   // 載入的章換了：和日期卡相符就把收起來的內容放回來
  if (typeof homeReadingCheck === 'function') homeReadingCheck();
  _rewardGone();       // 打開了別章：新的領獎畫面一定已經不在，排隊中的成就要放行
  // B1: chapter_select（同時記起點，後續階段帶 elapsedSec 算各段停留）
  _chapterSelectAt = Date.now();
  // B1（2026-08-30）：合併日帶 merged／order（order＝今天該日已完成幾章＋1，看玩家先讀哪章）
  const _sdSel = findScheduleDate(ch); const _dayChs = _sdSel ? getScheduleChapters(_sdSel) : [];
  const _selP = { chapter: ch };
  if (_dayChs.length >= 2) { _selP.merged = true; _selP.order = _dayChs.filter(c => isChapterDone(c)).length + 1; }   // 2026-08-31 修：改走 chapterKey 正規化（原 String(c) 對使徒行傳數字 key 永遠 miss，order 恆為 1）
  track('chapter_select', _selP);

  // Update badge
  document.getElementById('book-badge').textContent = `📖 ${chapterFull(ch)}`;
  const barCh = document.getElementById('focus-bar-ch');
  if (barCh) barCh.textContent = `📖 ${chapterFull(ch)}`;   // 靈修中登出或換人會改選章，返回列的章名要跟著換

  // Verse
  document.getElementById('verse-lbl-text').textContent = `✨ 今日經文`;
  document.getElementById('verse-text').textContent = data.verse;
  document.getElementById('verse-ref').textContent = data.verseRef;

  // Render reading guide (sets bible-link href inside)
  renderGuide(data);
  // Update bible-link href (may be re-created by renderGuide for no-guide case)
  const bibleLink = document.getElementById('bible-link');
  if (bibleLink) bibleLink.href = BIBLE_LINKS[ch] || `https://www.bible.com/zh-TW/bible/46/ACT.${ch}.CUNP`;

  // Scene & question
  document.getElementById('scene-emoji').textContent = data.sceneEmoji;
  document.getElementById('scene-text').textContent = data.scene;
  document.getElementById('scenario-q').textContent = data.q || '';
  // 2026-09-11 章節類型：回顧章把標題換成「本週回顧」，並在場景上方列出這週走過的幾章（✅＝已完成）
  const ctype = chapterType(data);
  document.getElementById('scenario-lbl').textContent = ctype === 'review' ? '🔁 本週回顧' : '🎭 今日情境';
  const strip = document.getElementById('review-strip');
  const reviewList = ctype === 'review' ? reviewChapters(data, state.completed) : [];
  strip.hidden = !reviewList.length;
  strip.innerHTML = reviewList.map(r =>
    `<span class="review-chip ${r.done ? 'done' : ''}" title="${r.label}"><span class="review-chip-emoji">${r.emoji}</span>${r.label}${r.done ? ' ✅' : ''}</span>`
  ).join('');
  // B1: question_view — 玩家看到情境題（selectChapter 一次性 render，等同 chapter_select 後立即看到題）
  track('question_view', _elapsed({ chapter: ch }));

  // 2026-10-11 經文互動：有 interact 的章，情境題那一格換成排序／配對；默想、獎勵、streak 全部不動。
  // 先分支再渲染：互動章不碰 choices（內容可省略四格），一般章照舊走 renderChoices。
  document.getElementById('choices-container').innerHTML = '';
  if (interactKind(data) !== 'none') {
    document.getElementById('interact-container').hidden = false;   // 清空與隱藏在 resetSessionState
    document.getElementById('scenario-lbl').textContent = interactSummary(data).title;
    document.getElementById('scenario-q').textContent = data.interact.prompt;
    // 只在未完成時記 interact_view（2026-10-16）：重看已完成章不記，否則 funnel 2b 的「看到」會被回看灌水、跳過比例失真
    if (!isChapterDone(ch) && !_sessKept.get(chapterKey(ch))?.interact) track('interact_view', _elapsed({ chapter: ch, kind: interactKind(data) }));
    renderInteract(data, isChapterDone(ch));
  } else {
    renderChoices(data);
  }

  // Reflection
  document.getElementById('refl-title').textContent = data.reflectionTitle;
  document.getElementById('refl-q').innerHTML = data.reflection.replace(/\n/g,'<br>');

  // Done state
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
  renderRewardRecovery(ch);   // 領裝備漏領補救：已完成但未領 → 補發鈕 + 安撫文案
  _restoreSession(data);
  readerSync(ch);   // 新閱讀頁：先收掉舊的，試讀章才顯示入口（READER ADAPTER）
}
function _restoreSession(data) {
  const k = _sessKept.get(chapterKey(selectedChapter));
  if (!k || isChapterDone(selectedChapter)) return;
  _reflWrote = k.wrote;
  sessionMood = k.mood;   // 從心情選擇器進來的，接著會換成這一次選的
  if (k.read) { sessionHasRead = true; _paintRead(false, true); }   // 回來看：寫「已經領過了」，不再說剛拿到
  if (k.interact && k.ia && interactKind(data) === k.interact.kind) {
    choiceConfirmed = true; sessionInteract = k.interact; interactState = k.ia;
    renderInteractResult(data, k.interact.result, true, true);
  } else if (k.choice && interactKind(data) === 'none' && (data.choices || []).some(c => c.k === k.choice)) {
    choiceConfirmed = true; sessionChoice = k.choice;
    document.getElementById('complete-btn').disabled = false;
    _paintChoice(data, k.choice);
  }
}

// 一般章四格渲染（自 selectChapter 抽出，互動章重看回退到舊紀錄時也用）
function renderChoices(data) {
  const container = document.getElementById('choices-container');
  const choices = Array.isArray(data.choices) ? data.choices : [];
  container.innerHTML = choices.map(c =>
    `<button class="choice-btn" id="choice-${c.k}" onclick="selectChoice(this,'${c.k}')">
      <span class="ch-letter">${c.k}</span><span>${choiceEmoji(c) ? `<span class="ch-ref-emoji">${choiceEmoji(c)}</span>` : ''}${c.text}</span>
    </button>`
  ).join('');
  // 護欄：既沒四格也沒認得的互動題（內容與程式版本錯開的極端情況）→ 直接可完成，不白屏、不卡住
  if (!choices.length) {
    choiceConfirmed = true;
    if (_openUndone) document.getElementById('complete-btn').disabled = false;   // 途中在別處完成的也要能按：按了會存好字、換成已完成
  }
}

// ══ 經文互動（2026-10-11 試驗；規格 docs/spec-scripture-interaction-2026-10-11.md）═══════
// 只取代情境題那一格：排序＝依序點卡片放進「我的順序」、配對＝點左再點右；全程只用「點」不拖曳（iOS 捲動鎖）。
// 不計時不計分不記對錯；「先跳過」永遠可按；完成或跳過都把 choiceConfirmed 設 true，後面的步驟判斷與一般章完全相同。
function renderInteract(data, done) {
  const layout = interactLayout(data);
  if (!layout) return;
  interactState = { kind: layout.kind, layout, picked: [], pairs: [], pendingLeft: null, hintUsed: false, locked: false };
  const ia = document.getElementById('interact-container');
  if (done && currentUser) {
    // 已完成章重看：有 interact 紀錄 → 直接顯示經文對照＋當時的回饋；
    // 舊紀錄沒 interact 欄位（改章前完成的人）→ 照舊顯示四格，絕不猜成「先跳過」；完全沒紀錄 → 當未操作呈現。
    ia.innerHTML = '<div class="ia-sub">載入中…</div>';
    const myCh = selectedChapter, st = interactState, uid = currentUser.uid;
    const same = () => selectedChapter === myCh && interactState === st && currentUser?.uid === uid && !_ownerDrifted();   // 同一個人、同一次開章才算數
    // 讀取逾時（2026-10-21 code review 第 4 項）：網路卡住時 8 秒後當未操作呈現，不讓畫面停在「載入中…」；
    // 之後資料才回來就不理它（settled），免得畫面中途換掉。
    let settled = false;
    const fallback = () => { if (settled) return; settled = true; if (same()) renderInteractUI(); };
    const timer = setTimeout(fallback, 8000);
    db.collection('users').doc(currentUser.uid).collection('chapters').doc(chapterKey(myCh)).get().then(doc => {
      if (settled) return;
      settled = true; clearTimeout(timer);
      if (!same()) return;   // 玩家已換章、重開，或換了人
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
        // 有紀錄但沒 interact 欄位、章本身又沒四格可退（2026-10-16 code review）：只列經文對照、不配回饋、
        // 不猜成完成或跳過；以前這裡會落到空四格，畫面看起來像壞掉。
        interactState.locked = true;
        renderInteractResult(data, null, false);
      } else {
        renderInteractUI();
      }
    }, () => { clearTimeout(timer); fallback(); })
      // 只有「讀取失敗」才退回可操作；顯示過程自己出錯要留在 console 看得到（第 7 項：以前被同一個 catch 吞掉）
      .then(() => { if (typeof _homeRun === 'object' && _homeRun?.page) _tellHome('save'); })   // 新首頁也要換成剛讀到的
      .catch(e => console.error('[interact] 重看顯示失敗', e));
    return;
  }
  renderInteractUI();   // 訪客或未完成：從頭操作（訪客不存章紀錄，重看時一律當未操作）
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
    // 操作說明放在卡片上方、整段都看得到（James 2026-10-11 試玩：一開始需要適應一下）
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
  // 提示文字有才給按鈕（2026-10-16）：自檢雖要求 hint 必填，這裡仍守一道，免得出現「💡 undefined」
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

// 卡片點擊走事件委派（2026-10-16 code review）：id 放 data 屬性、不再塞進 onclick 字串，
// 內容 id 含撇號或反斜線也不會把 handler 弄斷。「這樣排／看提示／先跳過」三顆按鈕沒有參數，維持 onclick。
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
  if (paired >= 0) { st.pairs.splice(paired, 1); st.pendingLeft = null; }      // 點已連好的 → 拆開
  else if (side === 'L') { st.pendingLeft = st.pendingLeft === id ? null : id; } // 左：選起來（再點取消）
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
  choiceConfirmed = true;   // _currentStep／完成鈕都靠這個旗標，與一般章二次確認後完全相同
  sessionInteract = { kind: st.kind, result, hintUsed: st.hintUsed };
  // 已完成章重看（沒紀錄時會回到可操作狀態）不記事件（2026-10-16）：done／skip 只算第一次走到這章的人
  if (!isChapterDone(selectedChapter)) track(result === 'done' ? 'interact_done' : 'interact_skip', _elapsed({ chapter: selectedChapter, kind: st.kind, hintUsed: st.hintUsed }));
  renderInteractResult(getChapter(selectedChapter), result, true);
}

// 經文對照＋回饋。live＝玩家剛按下（顯示他自己的排法／連法、解鎖完成鈕、捲到回饋）；重看時只有經文對照＋當時的回饋。
// 紀錄不存玩家排的順序（規格第六節），所以重看沒有「你排的順序」那一段。
// back＝換章後回來重放：畫面和剛按下時一樣，但不重播動畫、不捲動。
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
  if (!result) return;   // 紀錄缺 result 的重看：只列經文對照，不配回饋（不知道他當時是完成還是跳過）
  const fb = document.getElementById('choice-feedback');
  fb.textContent = result === 'skip' ? data.interact.skipText : data.interact.doneText;
  fb.style.display = 'block';
  if (!live) return;
  if (_openUndone) document.getElementById('complete-btn').disabled = false;   // 途中在別處完成的也要能按：按了會存好字、換成已完成
  if (back) { fb.style.animation = 'none'; return; }
  fb.style.animation = 'popIn .4s ease';
  afterAnimation(fb, () => fb.scrollIntoView({ behavior: 'smooth', block: 'start' }), 800);
}

// ══ CHOICE SELECTION ══════════════════════════════════════

function selectChoice(btn, choice) {
  if (choiceConfirmed) return;
  // v2.12 hotfix: 同 selectChapter 的型別寬鬆化處理
  const data = getChapter(selectedChapter);
  if (!data) return;

  if (pendingChoice !== choice) {
    // First tap: preview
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

  // Second tap: confirm
  if (!confirmChoice(choice)) return;
  _paintChoice(data, choice);
  const fb = document.getElementById('choice-feedback');
  fb.style.animation = 'popIn .4s ease';

  // 2026-09-05：捲動目標改為回饋文字本身（原本捲默想卡會把剛出現的回饋推出畫面上緣）。
  // 回饋靠近視窗上緣、默想卡露出下方一角當「還有下一步」的暗示；上方安全間距由 CSS scroll-margin-top 提供。
  // 2026-09-19：改等 popIn 動畫結束（animationend）再捲，不再猜 600ms；動畫被關掉時 800ms 兜底
  afterAnimation(fb, () => fb.scrollIntoView({behavior:'smooth',block:'start'}), 800);
}

// 確認四選一（新舊畫面共用，B-CC）：記下選擇、送 choice_confirm、解鎖完成鈕。已確認、互動章、沒有這個選項 → false
function confirmChoice(k) {
  const data = getChapter(selectedChapter);
  if (choiceConfirmed || interactState || !data || !(data.choices || []).some(c => c.k === k)) return false;
  choiceConfirmed = true;
  sessionChoice = k;
  pendingChoice = null;
  // B1: choice_confirm
  track('choice_confirm', _elapsed({ chapter: selectedChapter, choice: k }));
  if (_openUndone) document.getElementById('complete-btn').disabled = false;   // 途中在別處完成的也要能按：按了會存好字、換成已完成
  return true;
}
// 舊畫面：四格鎖定、標出選的那格、顯示回饋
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
// 心情：只收既有五項；null＝先不說，不留痕（紅線7）
const MOODS = ['今天還不錯', '想要一點力量', '想被陪一下', '想被看見', '想安靜一下'];
function setSessionMood(v) { if (v === null || MOODS.includes(v)) sessionMood = v; }

// ══ REFLECTION ══════════════════════════════════════════
// AI response only triggers on complete, not auto-submit while typing

let lastAiResponse = '';
let lastAiIsFallback = false;
var lastReflId = null, lastReflKey = null;   // 這一章送出的默想是哪一篇（完成紀錄只記這個，不再存一份正文）

// ── 默想暫存（封版藍圖期 1，2026-11-08）──────────────────────
// 佇列規則（依帳號分開、同篇不重複）在 core.js；這裡負責讀寫 localStorage 和重送。
// 本機那份只拿來重送，畫面上不顯示（默想是悄悄話）。localStorage 跟羊圈守夜共用，只動自己的 key。
const REFL_SAVE_TIMEOUT_MS = 8000;
// 斷網時 Firebase 的寫入不會失敗、只會排隊。同一筆上次還沒有結果就不再送一次，免得越排越多，恢復時一口氣全送出去
const _sending = new Map();
function _sendOnce(name, send) {
  if (!_sending.has(name)) { const p = send(), done = () => _sending.delete(name); _sending.set(name, p); p.then(done, done); }
  return _sending.get(name);
}
function _readReflPending(uid) {
  try { return parseReflPending(localStorage.getItem(reflPendingKey(uid))); } catch(e) { return []; }
}
function _writeReflPending(uid, list) {
  if (typeof REFL_PENDING_MAX === 'number' && list.length > REFL_PENDING_MAX && list.length > _readReflPending(uid).length) return false;   // 要新增、而且滿了＝手機存不進，直接靠雲端；不默默丟掉舊的
  try {
    if (list.length) localStorage.setItem(reflPendingKey(uid), JSON.stringify(list));
    else localStorage.removeItem(reflPendingKey(uid));
    return true;
  } catch(e) { return false; }
}
// 寫一篇到 reflections 子集合。doc id 在送出那一刻就定好、重送沿用 → 同一篇只會有一筆。
// 逾時算失敗：Firestore 離線時 set() 不會報錯、只會一直等（以前按鈕會卡在「正在整理」）。
function _writeReflDoc(uid, p) {
  const write = _sendOnce(`refl|${uid}|${p.key}|${p.id}`, () => db.collection('users').doc(uid)
    .collection('chapters').doc(p.key)
    .collection('reflections').doc(p.id)
    .set({
      reflectionText: p.text,
      submittedAt: firebase.firestore.FieldValue.serverTimestamp(),
    }).then(() => { _reflCloud.add(`${uid}|${p.key}|${p.id}`); renderSaveState(); }));   // 逾時之後才送達的也算數
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), REFL_SAVE_TIMEOUT_MS));
  return Promise.race([write, timeout]);
}
// 補送：登入完成、網路恢復、回到前景時各試一次；一筆失敗就停，等下次機會。
let _reflFlushing = null;
function flushReflPending() {
  Object.keys(_reflMem).forEach(_reflMemToPhone);   // 每個帳號各搬進自己的待送；送出仍只送目前這個人的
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
    if (currentUser?.uid !== user.uid) break;   // 中途換帳號就停，不送錯人
    try { await _writeReflDoc(user.uid, p); }
    catch(e) { console.warn('Reflection resend error:', e); if (_refusedOne(e) && ++refused < 3) continue; break; }
    _writeReflPending(user.uid, removeReflPending(_readReflPending(user.uid), p.key, p.id)); _reflWas.delete(p.id); _forgetReflMem(user.uid, p);
    _reflStored(user.uid, p); refused = 0; sent++;
  }
  if (sent) { renderSaveState(); showToast('☁️ 之前沒送出的默想已補存'); }
}
window.addEventListener('online', flushReflPending);
document.addEventListener('visibilitychange', () => { if (!document.hidden) flushReflPending(); else _leaving(); });   // 別處已完成、這裡還有沒存的字：切走、關掉、重新整理前先存
window.addEventListener('pagehide', () => _leaving());
function _leaving() { _saveLate(); _memToPhone(); }   // 只在記憶體的，離開前再試一次搬進手機（說不定已經有空間）

// ── 寫默想、問 AI、完成，三件事分開（B-CC，2026-12-28）──────────────
// 正本仍是舊畫面的 #refl-text 與這一組 session 變數；新畫面只呼叫下面四支，不另存一份。舊畫面也走同一套。
// AI 最多等 10 秒（依據：docs/integration/ai-latency-2026-12-28.md）；從送出請求起算，要連內容都收完
const AI_TIMEOUT_MS = 10000;
let _reflTrackedIn = null;   // submit_reflection 已經替哪一次開章送過（每次開章只送一次）
let _aiRun = null;           // 正在等的那一次 AI
let _reflWrote = false;      // 這一章寫過或送出過默想：之後清空再完成，要先問一次（切到別章再回來也記得）
let _reflShown = false;      // 舊畫面已經在 #ai-resp 顯示（或正在等）這一次的回應
// 登入的人、這份進度、打開這一章的人，不是同一個（正在換帳號、別的分頁換了人）：默想不能存、不能問、不能完成
const _otherOwner = () => _reflDraftOwner !== null && _reflDraftOwner !== _draftOwnerNow();   // 換了人，畫面還是上一個人打開的
function _notMine() { return _otherOwner() || _ownerDrifted() || (currentUser ? !stateBelongsToCurrentUser() : !['guest', 'legacy'].includes(getStateOwner())); }
// 記下現在是哪一次開章、哪一次登入；之後呼叫它，true＝途中換了章、換了帳號，或這份進度已經不是他的
function _movedSince() { const sess = _chapterSession, seq = _authSeq; return () => sess !== _chapterSession || seq !== _authSeq || _notMine(); }
function _ownerToast() { showToast('⚠️ 登入狀態剛剛變了，請再按一次；還是不行就重新整理'); }
// 這一章在別的分頁或別支手機完成了，輸入欄卻還有沒存的字：存進默想歷史，不能憑空消失。存過的那一版不會重存
// 留下來的那一版放 _reflLate；之後（登入通知到了、上次沒存成）補存的也是那一版，不是重讀已完成的章時另外打的字
// 完成了沒，一律以「打開這一章的人」為準：換了人、畫面還沒重開時，下一個人完成了沒跟這個畫面無關
// 三個都要對得上：打開的人、手機上記的人、這一頁記憶體裡的進度（別的分頁換了人、這一頁還沒跟上時，後兩個會不同）
function _doneHere() { return !_otherOwner() && !_ownerDrifted() && isChapterDone(selectedChapter); }
function _saveLate() {
  if (!_doneHere()) return;
  const key = chapterKey(selectedChapter), raw = document.getElementById('refl-text').value;
  if (_openUndone && raw.trim() && (_reflLate.get(key) || {}).raw !== raw) _reflLate.set(key, { raw, bad: true });
  const late = _reflLate.get(key), uid = currentUser && currentUser.uid, name = chapterFull(selectedChapter);
  if (!late || !late.bad || !uid || _notMine()) return;   // 訪客只留著看；歸屬還對不上就先留著，離開或下次打開再試；換了人，下次開章整份丟掉
  late.bad = false;
  saveReflVersion(late.raw.trim()).then(ok => {
    if (ok) return _tellHome('save');
    late.bad = true; late.hide = false;
    if (currentUser?.uid !== uid || _notMine() || _reflLate.get(key) !== late) return;   // 已經換人
    const ta = document.getElementById('refl-text');
    if (chapterKey(selectedChapter) === key && !ta.value.trim()) { ta.value = late.raw; _lockRefl(); }   // 還開著、輸入欄是空的：放回來，才看得到、複製得到
    showToast(`⚠️ ${name}先前寫的默想沒存成功，請重新打開那一章`);
    _tellHome('save');
  });
}
// 換成「已完成」的樣子；selectChapter 會先把還沒存的字存好，再放回輸入欄。回傳有沒有換成；登入還沒確認完就先不換（false），呼叫的人要讓按鈕還能再按
function _showDoneElsewhere() { if (_notMine()) return false; selectChapter(selectedChapter); return true; }

function setReflDraft(text) {
  const ta = document.getElementById('refl-text');
  if (_finalizing === _chapterSession || (isChapterDone(selectedChapter) && !_openUndone)) return;   // 正在完成（存的、給裝備的、章紀錄寫的要是同一版）、或已完成沒地方存
  ta.value = text == null ? '' : String(text);
  if (ta.value.trim()) _reflWrote = true;
  if (ta.readOnly) _lockRefl();   // 空欄跟著同步鎖上之後，才在新畫面動筆：解開，照樣存得到
  if (_reflEditStart == null) _reflEditStart = Date.now();
  renderEditNote();
}
function _trackReflSubmit() {
  if (_reflTrackedIn === _chapterSession) return;
  _reflTrackedIn = _chapterSession;
  // 默想編輯時長（整數秒）：有抓到起點才帶 editDuration，沒抓到乾淨省略（不送 0/NaN）。
  // 🔴 design-principles 紅線1：只記秒數、永遠不記默想內容、不做情感分析。
  const p = { chapter: selectedChapter };
  if (_reflEditStart != null) p.editDuration = Math.round((Date.now() - _reflEditStart) / 1000);
  track('submit_reflection', _elapsed(p));
  _reflEditStart = null;  // 送出後即重置，不僅依賴 reflSubmitted／換章節，避免起點殘留
}
// 存現在寫的這一版。where：cloud／phone＝存在哪裡；guest＝訪客，不存，畫面不得說已保存；none＝沒存（沒寫、兩邊都失敗、或途中換章換人）
// ★不寫 chapter doc（留給 finalize）→ 沒領就離開時：默想已保命，但不會誤進日記／誤判完成。
// ★不變式（2026-11-08 起）：「章 completed ⟹ 非空默想已落在雲端，或落在本機等補送」。
//   本機待補送那篇，玩家若在補送前清網站資料或換手機會遺失——刻意取捨：比卡住不給領好。
async function saveReflection() {
  const text = document.getElementById('refl-text').value.trim(), moved = _movedSince();
  if (!text || _notMine() || (isChapterDone(selectedChapter) && !_openUndone)) return { ok: false, where: 'none' };   // 在這一頁完成後就不再存，免得同一版多一篇
  _reflWrote = true;   // 存到一半就清空也算寫過
  _trackReflSubmit();
  // 默想暫存（封版藍圖期 1，2026-11-08）：先存手機再送雲端，寫成功才刪本機那份；雲端失敗／逾時 → 之後自動補送（flushReflPending）
  const where = currentUser ? await saveReflVersion(text) : 'guest';
  if (moved() || !where) return { ok: false, where: 'none' };
  reflSubmitted = true;
  return { ok: true, where };
}
function cancelCompanion() { const run = _aiRun; _aiRun = null; if (run) { run.off = true; run.stop(); } }
// 先把默想存好，再問 AI。status：ok／fallback（失敗或逾時，備用文字）／save-failed（沒寫或沒存成，沒有問）／
// stale（換章、換人、已完成、選了直接完成、又問了一次）：什麼都不留，不寫 lastAiResponse、不送事件。
// onSaved(where)：默想存好、開始等 AI 的那一刻（畫面用來換成等待中）
async function askCompanion(onSaved) {
  cancelCompanion();
  const moved = _movedSince(), run = _aiRun = { off: false, stop() {} };
  const stale = () => run.off || moved() || isChapterDone(selectedChapter);
  const over = () => { if (_aiRun === run) _aiRun = null; };   // 只收自己這一次
  const quit = () => { over(); _saveLate(); return { status: 'stale', text: '' }; };
  const text = document.getElementById('refl-text').value.trim();
  if (stale() || _finalizing === _chapterSession) return quit();
  const saved = await saveReflection();
  if (stale()) return quit();   // 默想已存好；AI 回應與後續完成都不能再用到新的那一章／那個帳號
  if (!saved.ok) { over(); return { status: 'save-failed', text: '' }; }
  if (onSaved) onSaved(saved.where);
  if (stale()) return quit();   // onSaved 裡就選了完成或離開：不必再送出

  // v2.12 hotfix: 同 selectChapter 的型別寬鬆化處理
  const data = getChapter(selectedChapter);
  // fallback 文案單一正本在 content.js（AI_FALLBACK_TEXT），這裡不再放字串（issue #7）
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
        mood: sessionMood || null,  // 情緒2.0：當次起點心情餵 AI（冷框架承接）；先不說=null，後端走無 mood 邏輯
        equipment: aiEquipment(),  // AI 看裝備（2026-08-27 PR ①）：只送身上四件的 desc 經文，不送名稱／emoji；後端「至多引一句、不合則不提」
      }),
      signal: ctl.signal,
    });
    return res.json();
  };
  try {
    const d = await Promise.race([ask(), halt]);
    if (d.aiResponse) { reply = d.aiResponse; isFallback = d.isFallback === true; }
  } catch(e) { /* 網路失敗、逾時、被取消：都走備用文字；要不要留，由下面 stale 決定 */ }
  finally { clearTimeout(timer); }
  if (stale()) return quit();
  _aiRun = null;
  _reflSentText = text;   // 目前這一則回應是針對這一版；之後又改了字，照改過的那一版存
  lastAiResponse = reply || fallback;
  lastAiIsFallback = isFallback;
  // B1: ai_response_received（網路失敗也算 received、以 fallback 文案呈現；逾時多帶 timedOut）
  track('ai_response_received', { chapter: selectedChapter, isFallback, withEquipment: aiEquipment().length > 0, ...(timedOut ? { timedOut: true } : {}) });
  return { status: isFallback ? 'fallback' : 'ok', text: lastAiResponse };
}
// 完成這一章：不問 AI；還在等的 AI 直接取消，晚回的不算。reason：''｜done（早就完成）｜choice（情境題還沒確認或跳過）｜
// busy（正在完成）｜cancelled（玩家說要回去寫）｜save-failed（默想兩邊都沒存成）｜moved（途中換章換人）
async function completeChapter() {
  if (_notMine()) return { ok: false, reason: 'moved' };   // 要最先看：換人途中，別人完成了沒不能算到打開這一章的人頭上
  if (isChapterDone(selectedChapter)) { cancelCompanion(); _saveLate(); _openUndone = false; _lockRefl(); return { ok: false, reason: 'done' }; }   // 結果已定：不再等 AI，之後改的字也不再多存一篇
  if (!choiceConfirmed) return { ok: false, reason: 'choice' };
  if (_finalizing === _chapterSession) return { ok: false, reason: 'busy' };
  cancelCompanion();
  if (document.getElementById('refl-text').value.trim()) _trackReflSubmit();
  const r = await _tryFinalize();
  return { ok: r === true, reason: r === true ? '' : r };
}

// 舊畫面的「完成」：存默想＋問 AI，結果放進 #ai-resp。false＝不進入可完成路徑
async function submitReflection() {
  const text = document.getElementById('refl-text').value.trim(), sess = _chapterSession;
  if (!text || _reflShown) return;
  const box = document.getElementById('ai-resp'), aiText = document.getElementById('ai-resp-text');
  _reflShown = true;
  if (lastAiResponse && _reflSentText === text) { box.classList.add('show'); aiText.textContent = lastAiResponse; return true; }   // 新畫面問過同一版、退回舊畫面：直接拿出來，不再問一次
  const r = await askCompanion(where => {
    if (where === 'phone') showToast('📱 默想先存在這支手機，連上網會自動補存');
    box.classList.add('show');
    aiText.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
  });
  if (r.status !== 'ok' && r.status !== 'fallback') {
    if (sess !== _chapterSession) return false;
    _reflShown = false; box.classList.remove('show');   // 還在同一章：要能再按一次
    if (_notMine()) _ownerToast();
    // 只有「本機也存不進去」（無痕模式、空間滿）才會到這裡：報錯、不給綠鈕、讓玩家重送
    else if (r.status === 'save-failed') { showToast('⚠️ 默想沒存成功，請再按一次「完成」重送'); reflSubmitted = false; }
    return false;
  }
  aiText.textContent = r.text;
  return true;   // 默想已落地（或訪客無需雲端存）→ 允許進入可完成路徑
}
// ── 默想的每一版（2026-12-27，James 核准：領取時存最後一版）──────────────
// 同一章寫過的每一種文字各有一個識別碼：同樣的字再送一次（重按、換章回來、改了又改回去）沿用同一個，雲端不會多一筆；
// 改過字就是新的一篇，先前那篇保留。只在記憶體；換帳號整份丟掉、那一章完成後就清掉。
const _reflVersions = new Map();   // '帳號|章' → Map(文字 → { id, ok: 'cloud'｜'phone'｜'' })
let _reflSentText = null;          // 這一次送出（給 AI 看）的是哪一版文字
let _lastReflMs = 0;
// 識別碼維持時間字串（歷史照它排序）；同一支手機同一毫秒存兩版也不會撞號
function _newReflId() { _lastReflMs = Math.max(Date.now(), _lastReflMs + 1); return String(_lastReflMs); }
// 手機、雲端都沒存成的那幾版：放這一頁的記憶體、依帳號分開（和 _chMem 同一個道理），換人不會送錯，也不會被清掉（2026-12-31）。
// 手機一有空間就搬進手機，或雲端一通就直接送；同一篇沿用同一個識別碼，不會多一份。
const _reflMem = {};
const _reflWas = new Set();   // 這次開啟曾經只在記憶體的：之後就算搬進手機，也要照實說「在手機」，不能說都存好了
function _forgetReflMem(uid, p) {
  const old = _reflMem[uid] || [], now = _reflMem[uid] = old.filter(q => !(q.key === p.key && q.id === p.id));
  if (now.length !== old.length) renderSaveState();
}
function _reflMemToPhone(uid) { (_reflMem[uid] || []).forEach(p => { if (_writeReflPending(uid, addReflPending(_readReflPending(uid), p))) _forgetReflMem(uid, p); }); }
const _allReflPending = uid => _readReflPending(uid).concat(_reflMem[uid] || []);
// 補送成功：同樣的字不必再存；畫面上「上次沒存成」的那一版也算存好了
function _reflStored(uid, p) {
  (_reflVersions.get(`${uid}|${p.key}`) || new Map()).forEach(v => { if (v.id === p.id) v.ok = 'cloud'; });
  const late = _reflDraftOwner === uid && _reflLate.get(p.key);
  if (late && late.bad && late.raw.trim() === p.text) { late.bad = false; _tellHome('save'); }
}
// 存一版默想：先手機、再雲端。回傳 'cloud'／'phone'；兩邊都失敗回 false（同樣的字再按一次會沿用同一個識別碼）
async function saveReflVersion(text) {
  const uid = currentUser.uid, key = chapterKey(selectedChapter), slot = `${uid}|${key}`;
  if (!_reflVersions.has(slot)) _reflVersions.set(slot, new Map());
  const vers = _reflVersions.get(slot);
  if (!vers.has(text)) vers.set(text, { id: _allReflPending(uid).find(p => p.key === key && p.text === text)?.id || _newReflId(), ok: '' });   // 同一段字還在待送就沿用，不會多一篇
  const v = vers.get(text);
  lastReflId = v.id; lastReflKey = key;   // 要在寫章紀錄之前換好，日記才會是這一版
  if (v.ok) return v.ok;
  const item = { key, id: v.id, text, ts: Date.now() };
  const kept = _writeReflPending(uid, addReflPending(_readReflPending(uid), item));
  if (kept) _forgetReflMem(uid, item);
  else if (!(_reflMem[uid] ||= []).some(q => q.key === key && q.id === v.id)) { _reflMem[uid].push(item); _reflWas.add(v.id); }   // 手機存不進：雲端確認收到之前，這一頁不能放掉它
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

// ══ COMPLETE ══════════════════════════════════════════════

// resolveItem（依性別解析裝備）已搬到 core.js。

async function completeDevotional() {
  if (_doneHere()) { if (_openUndone && !_showDoneElsewhere()) _ownerToast(); return; }   // 按之前就在別處完成了

  const sess = _chapterSession;
  const rawText = document.getElementById('refl-text').value, reflText = rawText.trim();

  if (!reflText && !_reflWrote) {   // 寫過又清空的，由 finalizeCompletion 問「默想已經清空」，不重複問
    const goBack = await showConfirm('⭐','要先填寫默想嗎？','填寫默想可以獲得默想裝備 ⭐\n要回去填，還是直接完成？','回去填默想','直接完成');
    if (goBack || sess !== _chapterSession) return;
  }

  const btn = document.getElementById('complete-btn');
  btn.disabled = true;
  btn.textContent = '✨ 正在整理今日收穫…';

  if (reflText && !_reflShown) {
    const ok = await submitReflection();
    if (sess !== _chapterSession) return;   // 等 AI 時換到別章：不能把新的那章當成已完成
    if (_doneHere()) {   // 等 AI 時別的分頁或別支手機已經完成這一章
      if (document.getElementById('refl-text').value !== rawText) {   // 等的時候還在改字（只按了換行也算）：先存這一版，不打斷，寫好再按一次
        _saveLate(); btn.disabled = false; btn.textContent = '✨ 完成今日靈修，領取裝備！';
        showToast('這章剛在別處完成了。你可以接著寫，寫好再按一次完成'); return;
      }
      if (_showDoneElsewhere()) return;
    }
    if (ok === false) {
      // 存檔失敗 → 不進入可完成路徑（不生綠鈕），讓玩家重送
      btn.disabled = false;
      btn.textContent = '✨ 完成今日靈修，領取裝備！';
      return;
    }
  }

  // 治本：完成（入袋/標completed/動畫）延後到「領取那一刻」才發生。
  if (_reflShown) {
    // 有默想 → 玩家先讀 AI，點下方綠鈕才 finalizeCompletion（= 完成 + 領取同時發生，不再有中間狀態）
    btn.textContent = '';
    const aiDiv = document.getElementById('ai-resp');
    // 領取引導提示：插在綠鈕「正上方」（AI回應 → 提示 → 綠鈕），輕量文字、無底色邊框
    const claimHint = document.createElement('p');
    claimHint.className = 'refl-claim-hint';
    claimHint.textContent = '願這段話與你同行，記得往下領取裝備 ↓';
    aiDiv.appendChild(claimHint);
    const editNote = document.createElement('p');   // 送出後又改了字才出現（renderEditNote）
    editNote.className = 'refl-claim-hint'; editNote.id = 'refl-edit-note'; editNote.hidden = true;
    aiDiv.appendChild(editNote);
    const claimBtn = document.createElement('button');
    claimBtn.className = 'green-btn';
    claimBtn.style.marginTop = '12px';
    claimBtn.textContent = '✅ 完成靈修，領取裝備';
    _claimEls = [claimHint, editNote, claimBtn];
    // 按鈕等真的完成了才拿掉：取消、或默想存不進去時還要能再按（2026-12-27）
    claimBtn.onclick = async () => {
      if (claimBtn.disabled) return;
      claimBtn.disabled = true;
      if (_doneHere() && _showDoneElsewhere()) return;   // 回應出來後才在別處完成
      if (await finalizeCompletion()) { [claimHint, editNote, claimBtn].forEach(e => e.remove()); }
      else claimBtn.disabled = false;
    };
    aiDiv.appendChild(claimBtn);
    renderEditNote();
  } else {
    // 沒默想 → 當下完成 + 動畫（行為等同現況）
    if (await finalizeCompletion() || sess !== _chapterSession) return;
    if (_doneHere() && _showDoneElsewhere()) return;   // 問要不要寫默想的時候，別處完成了
    btn.disabled = false; btn.textContent = '✨ 完成今日靈修，領取裝備！';   // 取消或沒存成：還要能再按
  }
}
let _claimEls = [];   // 目前這一章的領取提示與按鈕
// 登入的人送出後又改了字：講清楚會存哪一版、上面的回應是針對哪一版。訪客不存默想，不能讓他以為有存
function renderEditNote() {
  const note = _claimEls[1];
  if (!note) return;
  const now = document.getElementById('refl-text').value.trim();
  note.hidden = !(currentUser && now && _reflSentText !== null && now !== _reflSentText);
  note.textContent = note.hidden ? '' : '會存下你現在寫的這一版，先前那一版也會保留。上面的回應是看著先前那一版寫的。';
}

// 完成計分的純函式 computeCompletion（issue #4 抽出、issue #6 搬到 core.js）：只讀參數、不碰 DOM / Firestore / 全域狀態。
// 回傳「要套用的變更」，由下面 finalizeCompletion 負責套用與 I/O；調 xp 公式、改 streak 規則直接對 test/core.test.js 寫測試。

// 領裝備治本：完成那塊統一在此。由「綠鈕（有默想）」或「completeDevotional 當下（沒默想）」呼叫。
// 完成 = 領取那一刻；沒領 = 沒完成、下次可重做（不會留下「入袋了但沒領」的中間狀態）。
// 回傳有沒有真的完成；false＝玩家取消、默想存不進去、或途中換了章／換了人（按鈕要留著）。
let _finalizing = null;   // 正在完成的是哪一次開章（_chapterSession）。中間會等存檔或等玩家回答，光靠「已完成」擋不住連點
async function finalizeCompletion() { return (await _tryFinalize()) === true; }
// true＝真的完成；否則是原因：done（早已完成，或途中在別處完成）、busy、cancelled、save-failed、moved
async function _tryFinalize() {
  if (isChapterDone(selectedChapter)) { if (!_notMine()) return 'done'; _ownerToast(); return 'moved'; }
  if (_finalizing === _chapterSession) return 'busy';   // 🔴 護欄1：防綠鈕連點 / 重入 → 重複入袋 + 重複 streak++
  const sess = _finalizing = _chapterSession, ta = document.getElementById('refl-text');
  ta.readOnly = true;   // 等待期間不能再改字，存的、給裝備的、章紀錄寫的才會是同一版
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
    const saved = await saveReflVersion(reflText);   // 沒改過的那一版已經存好，會直接回來
    if (!saved && !moved() && !isChapterDone(selectedChapter)) { showToast('⚠️ 默想沒存成功，請再按一次。你寫的字還在'); return 'save-failed'; }
  }
  if (moved()) return gone();   // 🔴 計分前最後一關，不管有沒有寫默想都要過：這份進度、登入的人、打開這一章的人要是同一個
  if (isChapterDone(selectedChapter)) { _showDoneElsewhere(); return 'done'; }   // 等待途中，別的分頁或別支手機已經完成這一章

  const hasBonus = reflText.length > 0;
  const data = getChapter(selectedChapter);

  // 計分交給純函式 computeCompletion，這裡只負責套用結果與 I/O（issue #4）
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

  // 套用：入袋（PR ③b 砍自動換裝——新裝備只入背包，領獎畫面可「試穿」）→ xp/等級 → streak → completed → 稱號
  const booksBefore = booksCompleted();
  state.items.push(r.newItem);
  if (r.bonusItem) state.items.push(r.bonusItem);
  state.xp = r.xp;
  state.level = r.level;
  state.streak += r.streakInc;
  state.completed[r.completedKey] = today;
  // 稱號（第五部位）：完走卷數跨過里程碑就入袋，並自動掛上最新那個
  const newTitles = titlesUnlockedBetween(booksBefore, booksCompleted())
    .filter(t => !state.items.some(i => i && i.slot === 'title' && i.name === t.name));
  newTitles.forEach(t => state.items.push(t));
  if (newTitles.length) { state.title = newTitles[newTitles.length - 1].name; if (currentUser) _wornDirty.add('title'); }
  const newItem = r.newItem, bonusItem = r.bonusItem, isMergedDayAllDone = r.isMergedDayAllDone;
  // f469a3d：完成即記已領（completed 必伴隨 rewardClaimed）。2026-08-31 D1：提前到 flush 前，
  // 與 completed 同一次寫入落地，省掉原本尾端第二次 saveState 的整份 user-doc debounce 寫入。
  if (!state.rewardClaimed) state.rewardClaimed = {};
  state.rewardClaimed[chapterKey(selectedChapter)] = true;
  _openUndone = false; _reflLate.delete(chapterKey(selectedChapter));   // 在這一頁完成的：存好的就是這一版，沒有待補的（_reflVersions 等下會清掉，留著會變成另一篇）
  watchChapterSave(chapterKey(selectedChapter), hasBonus ? (currentUser ? lastReflId : 'guest') : null);   // 從這裡開始盯「存好了沒」
  _saveWatch.checking++;
  saveState();
  // 完成節點即時寫雲端：完成後 1.5s 內關 app 也不掉（其他 saveState 仍走 debounce）。
  // R2（2026-12-18）：不再 await——離線時這個寫入不會結束，領獎畫面不能等它；沒寫進去由下次載入的合併補回。
  flushToFirestore();
  saveChapterRecord(selectedChapter, sessionChoice, hasBonus, sessionHasRead, reflText);
  if (currentUser) _reflVersions.delete(`${currentUser.uid}|${chapterKey(selectedChapter)}`);

  homeChanged('complete');
  track('complete_devotional', _elapsed({ chapter: selectedChapter }));

  // 合併日完成第二章 toast：在 reward overlay open 後 1.8s 觸發，等 confetti 收尾再出現
  const afterReward = () => {
    if (isMergedDayAllDone) {
      setTimeout(() => showToast('兩章都讀完了，今天教會的進度走完了 ✨'), 1800);
    }
  };
  pendingProfileNudge = true;   // E1：玩家關掉領獎後才問；要先立好，領獎畫面一出來就可能被收掉
  showReward(newItem, bonusItem, hasBonus, newTitles);   // 出席燈＋書卷收集＋稱號在 showReward 內一併呈現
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

// ══ REWARD ══════════════════════════════════════════════

// 領裝備漏領補救（B 核心 + C 文案）：在已完成章節的 Done 區塊，依「已領/未領 × 背包有無」決定顯示。
// ★ 此函式只控制「補發入口的顯示」與「安撫文案」，不發放任何裝備、不動完成判定。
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
  if (!isChapterDone(ch)) { box.style.display = 'none'; return; }   // 未完成章不顯示
  box.style.display = 'block';
  const claimed = !!(state.rewardClaimed && state.rewardClaimed[key]);
  const owned = (state.items || []).some(i => chapterKey(i.chapter) === key);
  if (claimed) {
    // C：已領 → 安撫文案（背包有才宣稱已收入背包）
    box.innerHTML = owned
      ? '<div style="font-size:calc(12px * var(--fs-k));color:var(--green-ink);font-weight:700;">本章裝備已收入背包 ✅</div>'
      : '<div style="font-size:calc(12px * var(--fs-k));color:var(--text-soft);">本章已完成</div>';
    return;
  }
  // 未領 → B：補發鈕（純展示動畫）+ C：依背包有無給文案
  const note = owned ? '裝備已在背包，可補看領取動畫' : '可補看領取動畫';
  box.innerHTML = `<button class="green-btn" onclick="replayReward()">✅ 領取裝備</button>
    <div style="font-size:calc(12px * var(--fs-k));color:var(--text-soft);margin-top:6px;">${note}</div>`;
}

// 領裝備漏領補救（B 核心）：補放領取動畫。★ 純展示——不 push 裝備、不加 xp、不動 completed/streak。
// 用全域 selectedChapter（與 completeDevotional 一致），避免 ACT 數字 key 經 inline 字串化後型別走樣。
function replayReward() {
  const ch = selectedChapter;
  const key = chapterKey(ch);
  if (!isChapterDone(ch)) return;                                  // 安全：只對已完成章
  if (state.rewardClaimed && state.rewardClaimed[key]) return;     // 已領就不再放
  const data = getChapter(ch);
  if (!data) return;
  const gender = state.gender || 'n';
  // hasBonus 由背包件數推：該章在 state.items 的件數（2=有稀有 / 1=無 / 0=資料已不在 → 僅基本展示）
  const ownedForCh = (state.items || []).filter(i => chapterKey(i.chapter) === key).length;
  const hasBonus = ownedForCh >= 2;
  const baseI = {...resolveItem(data.baseItem, gender), chapter: ch};
  const bonusI = hasBonus ? {...resolveItem(data.bonusItem, gender), chapter: ch} : null;
  _rewardReplay = true;
  try { showReward(baseI, bonusI, hasBonus); } finally { _rewardReplay = false; }   // 純展示動畫
  if (!state.rewardClaimed) state.rewardClaimed = {};
  state.rewardClaimed[key] = true;
  saveState();
  renderRewardRecovery(ch);                                        // 刷新：補發鈕 → 「已收入背包 ✅」
}

let lastRewardItems = [];   // 領獎畫面「試穿」用：本次新入袋的裝備
let _rewardOpenAt = null;
// 領獎交接（B-CC）：新首頁登記自己的領獎畫面；沒登記、或它出錯，就走下面原本的領獎視窗
let _rewardPresenter = null, _rewardN = 0, _rewardReplay = false, _rewardView = false;   // _rewardView＝新的領獎畫面正開著
function setRewardPresenter(fn) { _rewardPresenter = typeof fn === 'function' ? fn : null; if (!_rewardPresenter) _rewardGone(); }   // 畫面拆掉時若還開著，成就要放行
function _presentReward(item, bonus, newTitles, shareText) {
  if (!_rewardPresenter) return false;
  const n = ++_rewardN; _rewardView = true; holdAchievements();   // 先擋住再交出去：畫面一出來，成就就不能插隊
  try {
    const r = _rewardPresenter({ item: { ...item }, bonus: bonus ? { ...bonus } : null, newTitles: newTitles.map(t => ({ ...t })), chapter: selectedChapter, shareText, replay: _rewardReplay });
    if (r && typeof r.catch === 'function') r.catch(e => { console.error('[reward] 新領獎畫面出錯', e); if (n === _rewardN) _rewardGone(); });   // 約定是同步畫好；誤寫成非同步又出錯，至少成就不會卡住
    return true;
  } catch (e) { console.error('[reward] 新領獎畫面出錯，改用原本的', e); _rewardView = false; releaseAchievements(); return false; }
}
// 新的領獎畫面沒經過 leaveReward 就不見了（換章、被拆掉）：放行成就，播完照樣問個人資料
function _rewardGone() {
  if (!_rewardView) return;
  _rewardView = false; _rewardOpenAt = null;
  if (pendingProfileNudge) { pendingProfileNudge = false; _afterAch = true; }
  releaseAchievements();
}
// 換了人：領獎、排隊中和正在播的成就、還沒問的提問，都是上一個人的，全部收掉（成就本身早已存好）
function _dropCeremony() {
  achievementQueue = []; _afterAch = false; pendingProfileNudge = false; _achConfettiDue = false; _achHeld = false;
  _rewardView = false; _rewardOpenAt = null;
  if (showingAchievement) closeOverlay('ach-unlock-overlay');
  currentNudgeFieldKey = null;   // 開著的提問是問上一個人的，按儲存會寫進下一個人的資料
  if (document.getElementById('profile-nudge-overlay')?.classList.contains('show')) closeOverlay('profile-nudge-overlay');
}
function showReward(item, bonus, hasBonus, newTitles) {
  newTitles = newTitles || [];
  // B1（2026-08-30）：完成短畫面曝光；稱號解鎖各記一筆（PR ③b）
  _rewardOpenAt = Date.now(); _focusRewarded = true;
  const _rwData = getChapter(selectedChapter); const _rwType = chapterType(_rwData);
  track('reward_view', { chapter: selectedChapter, hasBonus: !!bonus, newTitles: newTitles.length, ...(_rwType !== 'normal' ? { ctype: _rwType } : {}) });
  // 2026-09-11 節點章：領獎畫面多一個里程標記（純資訊回饋，不加獎勵、不加數值；design-principles 獎勵一條）
  const nodeEl = document.getElementById('r-node');
  const nodeInfo = _rwType === 'node' && _rwData.node ? _rwData.node : null;
  nodeEl.style.display = nodeInfo ? '' : 'none';
  nodeEl.innerHTML = nodeInfo ? `<div class="r-node-lbl">📍 ${nodeInfo.title || '走到這裡了'}</div><div class="r-node-text">${nodeInfo.text || ''}</div>` : '';
  newTitles.forEach(t => track('title_unlocked', { chapter: selectedChapter, title: t.name, booksDone: t.books != null ? t.books : undefined }));
  // 預覽：不再自動換裝（PR ③b），小人先照目前裝扮畫，再把新裝備疊上去當「試穿預覽」
  const prev = { hat: state.hat, body: state.body, hand: state.item, bg: state.bg };
  lastRewardItems = [item, bonus].filter(Boolean);
  const shareText = `📖 ${chapterFull(selectedChapter)} 完成\n今日裝備：${item.emoji} ${item.name}${bonus ? `\n默想裝備：${bonus.emoji} ${bonus.name}` : ''}`;   // 2026-08-27：去天數行，只留章節＋當日裝備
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

  renderCommitBox();   // 自我約定（可關閉；只存 localStorage）
  renderRewardAttendance();
  launchConfetti();
  setTimeout(() => openOverlay('reward-overlay'), 300);
}

function closeReward() {
  _endReward(() => closeOverlay('reward-overlay'), _nudgeSoon);
  if (_achConfettiDue) { _achConfettiDue = false; launchConfetti(); }   // 成就卡這時才露出來
}
// 新的領獎畫面用：做 closeReward 做的事，再放行成就；成就播完才問個人資料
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
    exitFocusMode({ noScroll: !!(_sd && getScheduleChapters(_sd).length >= 2) });   // PR ②：領完裝備回主畫面並刷新
  } else {
    refreshHome();   // issue #31：非焦點模式（首頁自動載入的今日章直接做完）也要刷新今日卡／日曆
  }
  // E1：領獎收尾後觸發輕量分眾提示（throttled，內部會自動跳過不該問的場景）
  if (pendingProfileNudge) {
    pendingProfileNudge = false;
    nudge();
  }
  // 合併日完成單章後：刷新日曆 + day-info-bar（讓剛完成的卡片變綠 ✅），並滾回 day-info-bar
  const myScheduleDate = findScheduleDate(selectedChapter);
  if (!myScheduleDate) return;
  const sameDayChapters = getScheduleChapters(myScheduleDate);
  if (sameDayChapters.length < 2) return;
  // 完成合併日任一章後刷新雙卡狀態：第一章完成時引導玩家看第二章；最後一章完成時讓兩卡都顯示已完成
  // v2.12 hotfix: 移除 allDone early return，讓最後一章完成後雙卡也即時刷新（之前完成第二章後雙卡停在「未完成」舊 DOM，需重整才正確）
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

// ══ 自我約定「明天大概什麼時候？」（2026-08-27 PR ①）═══════════════
// 定位＝推播的前置實驗：只存 localStorage、不推播、不寫雲端、可在 ⋯ 選單關閉；預設會問。
// 第一次：完成頁問一次（五個時段＋不設定＋以後不用問我）；之後：「明天還是『睡前』嗎？」一鍵確認。
const COMMIT_SLOTS = [
  { k:'breakfast', label:'☕ 早餐後' }, { k:'commute', label:'🚌 通勤' }, { k:'lunch', label:'🍱 午休' },
  { k:'bed', label:'🌙 睡前' }, { k:'none', label:'🤷 不設定' },
];
const COMMIT_LS_ENABLED = 'commit_ask_enabled';   // '0' = 關閉；其餘（含未設）= 開
const COMMIT_LS_SLOT = 'commit_slot';             // 上次選的時段 key（'none' 也存，代表問過）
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

// ══ COPY SHARE ══════════════════════════════════════════

function copyShare() {
  const btn = document.querySelector('#reward-overlay .green-btn');
  copyText(document.getElementById('share-text').innerText).then(ok => {
    btn.textContent = ok ? '✅ 已複製！貼到Line群組吧' : '⚠️ 請長按文字手動複製';
    setTimeout(() => btn.textContent = '📋 複製分享給小組', 2500);
  });
}
// 複製分享文字（新舊畫面共用）：送 share 事件，回有沒有複製成功；失敗由畫面請玩家長按
async function copyText(text) {
  track('share', { chapter: selectedChapter });
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* 改用下面的舊方法 */ }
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

// ══ WARDROBE ══════════════════════════════════════════

let wardSel = { hat:'', body:'🧑', hand:'', bg:'🌿', title:'' };
let wardOpened = null;   // 打開衣櫃當下的穿戴，用來分辨玩家真的換了哪幾件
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
// 領獎畫面「試穿」：關領獎、開衣櫃，把本次新裝備預先套上（要不要留下由玩家按儲存決定）
function tryOnReward() {
  const preset = {};
  lastRewardItems.forEach(i => { preset[i.slot] = i.emoji; });
  // 領獎畫面不關：衣櫃疊在上面開（z-index 拉高），關衣櫃就回到領獎畫面，分享／複製都還在（James 2026-08-29 真機回報）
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
  // Fix 1: none option uses empty string, not ✖️
  const noneVal  = slot==='body'?'🧑':slot==='bg'?'🌿':'';
  const noneName = slot==='body'?'素白旅人':slot==='bg'?'清晨草地':slot==='hat'?'不戴帽子':slot==='title'?'不掛稱號':'空手';
  const seen = new Set();
  // Fix 2: always show none + all collected items for this slot
  const items = [{id:'none', emoji:noneVal, name:noneName, slot}];
  // 稱號以名稱判重／比對（emoji 可能重複），其他部位以 emoji
  const keyOf = i => slot==='title' ? i.name : i.emoji;
  collected.forEach(i=>{ if(!seen.has(keyOf(i))){seen.add(keyOf(i));items.push(i);} });

  // Show "no items" only if truly no collected items (none option always shows)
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
  // 只套用打開衣櫃之後真的換過的；開著的時候雲端可能剛同步進來，沒動的部位不能寫回舊的
  const changes = {};
  [['hat', 'hat'], ['body', 'body'], ['item', 'hand'], ['bg', 'bg'], ['title', 'title']].forEach(([f, k]) => {
    if (wardOpened && wardSel[k] === wardOpened[k]) return;
    changes[f] = wardSel[k];
  });
  applyWear(changes);
  track('equipment_change', { hat: state.hat || '', body: state.body || '', hand: state.item || '', bg: state.bg || '', title: state.title || '' });
  closeOverlay('ward-overlay');
  showToast('✅ 裝扮已儲存！');
  // 從領獎畫面試穿而來：領獎畫面還開著，小人同步成剛儲存的裝扮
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

// ══ DEV MODE ════════════════════════════════════════════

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
  // Custom password modal instead of prompt() which is blocked on mobile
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
  // All gender items
  if (typeof starterItems === 'function') ['m','f','n'].forEach(x => allItems.push(...starterItems(x)));

  const seen = new Set(state.items.map(i=>i.emoji));
  allItems.forEach(i => { if (!seen.has(i.emoji)) { seen.add(i.emoji); state.items.push(i); } });

  if (state.streak < 3) state.streak = 3;
  saveState();
  homeChanged('unlock');
  showToast('🛠️ 開發者模式：所有裝備已解鎖');
}

// ══ RESET ══════════════════════════════════════════════

// 登入玩家不能「只重置靈修進度」（2026-12-22，James 同意）：進度存在雲端，真的重置會清空雲端、救不回來；
// 以前按了其實沒有清到雲端，還會弄丟之後完成的章。訪客的進度只在這支手機，照舊可以重置。
function canResetProgress() {
  return !currentUser && ['guest', 'legacy'].includes(getStateOwner());
}
let _resetting = false;   // 正在等存檔，再按不重複
async function doReset(type) {
  closeOverlay('reset-overlay');
  if (type === 'progress' && !canResetProgress()) {
    const ask = await showConfirm('☁️', '登入帳號不能只重置進度', '你的進度存在雲端，清掉就救不回來，所以目前不開放。\n你的進度沒有改變。如果需要協助，可以到曠野呼聲告訴我們。', '打開曠野呼聲', '知道了', false);
    if (ask) openFeedback();
    return;
  }
  if (type==='all') {
    if (_resetting) return;
    const who = _whoNow(), seq = _authSeq, same = () => _whoNow() === who && _authSeq === seq && !_ownerDrifted();   // 等的時候換了人（含別的分頁）：不清別人的
    if (!same()) return;
    try {   // 別的分頁拿到、還沒上雲端的成就：先收進來，重新和雲端核對一次
      const kept = JSON.parse(localStorage.getItem('ach_unlocked') || '{}'), more = Object.keys(kept).filter(k => kept[k] && !unlockedAchievements[k]);
      if (currentUser && more.length) { more.forEach(k => { unlockedAchievements[k] = kept[k]; }); _achRead = null; }
    } catch (e) {}
    const ach = () => currentUser && _achRead !== currentUser.uid || Object.values(_achPending).some(b => Object.keys(b).length);   // 還沒上雲端的成就：重置會一起清掉
    const late = () => currentUser && (_lastSynced !== _syncShot() || ach());   // 主進度或成就還沒確認上雲端
    if (late()) { _resetting = true; showToast('☁️ 先把進度存好…'); try { if (currentUser && _achRead !== currentUser.uid) await _withTimeout(_readAch(), 8000).catch(() => {}); if (same()) await resendNow(); } finally { _resetting = false; } if (!same()) return; }
    _memToPhone();
    if ((late() || ach() || Object.values(_chMem).concat(Object.values(_reflMem)).some(l => l.length)) && !confirm('剛完成的進度或默想還沒存好，現在重置可能會不見。\n建議先連上網，等畫面寫「已存好」再重置。\n還是要重置嗎？')) return;
    if (!same()) return;
    // issue #75 A4：全清 app 擁有的 key（單一登錄表 LS_KEYS，D17）
    LS_KEYS.forEach(k => localStorage.removeItem(k));
    _memToPhone();   // 待送的默想與章紀錄本來就保留，只在記憶體的也一樣
    localStorage.removeItem('jr1:guide:' + _whoNow());   // 只清自己看過帶路的記號，別人的留著
    try { sessionStorage.removeItem(_resumeKey); } catch (e) {}   // 重來之後不要又跳回剛才讀的那一章
    location.reload();
  } else {
    // Keep name & gender, reset progress
    const name = state.name, gender = state.gender, body = state.body;
    state = JSON.parse(JSON.stringify({
      setup:true, name, gender, body,
      level:1, xp:10, streak:0,
      hat:'', item:'', bg:'🌿', title:'',
      items:[], completed:{},
      rewardClaimed:{}, rewardClaimedMigrated:false   // 少了這兩欄，之後登入會寫不上雲端
    }));
    saveState({ replace: true });
    homeChanged('reset');
    _reflDraftOwner = null;   // 重置進度：寫到一半的默想也不留
    _chapterSession++; _finalizing = null;   // 還在等的「完成」一律作廢，不能算進重置後的進度
    document.getElementById('page-devotion').classList.add('chapter-empty');   // 第一章那一卷可能還沒載到：先收起舊的那一章，開好了由 openChapter 放回
    const first = allChapterInfo()[0];
    if (first) openChapter(first.chapter);
    showToast('✅ 進度已重置');
  }
}

// ══ OVERLAY HELPERS ══════════════════════════════════════

// 2026-09-19：body 捲動鎖改用 position:fixed（iOS Safari 不理會 body overflow:hidden，彈窗開著時手指仍能推動底下主畫面）。
// 鎖時記下捲到哪、用 top:-Y 讓畫面停在原位；解鎖後 scrollTo 回原位，玩家看不出頁面動過。
let _scrollLockY = null;
function lockBodyScroll() {
  if (_scrollLockY !== null) return;                        // 疊開多個彈窗只鎖一次，以第一次的位置為準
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
// 等元素的 CSS 動畫真的跑完再做事（取代猜秒數的 setTimeout）；動畫沒觸發時由 fallbackMs 兜底，兩者只執行一次
function afterAnimation(el, fn, fallbackMs) {
  let done = false;
  const run = () => { if (done) return; done = true; el.removeEventListener('animationend', run); fn(); };
  el.addEventListener('animationend', run, { once: true });
  setTimeout(run, fallbackMs);
}

// 只管理這 20 個視窗。新 HTML 配舊程式時也要能開，所以 inert 在開機時才設。
const _dialogs = '.overlay, #month-picker-overlay';
let _activeDialog = null;
const _dialogBack = new WeakMap();
// 點擊日記卡或在某些觸控瀏覽器按鈕不會取得焦點。只採用正在分派的點擊。
let _dialogClick = null;
document.addEventListener('click', e => {
  _dialogClick = e;
  setTimeout(() => { if (_dialogClick === e) _dialogClick = null; }, 0);
}, true);

function _topDialog() {
  let top = null, level = -Infinity;
  // querySelectorAll 依文件順序；同層後面的蓋住前面的。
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
    const main = entry.find(el => el.style.display === 'flex') || box;   // 還沒進主畫面時，底下是歡迎頁或建角色頁
    const top = _topDialog();
    const prev = _activeDialog;
    const trigger = _dialogClick?.eventPhase && _dialogClick.target.closest?.('button, [onclick]');
    const hit = trigger || document.activeElement;
    // 「⋯」選單點完就收起來，焦點回不去選單裡的項目，改記「⋯」按鈕（CC 複審補）。
    const from = hit?.closest?.('#more-menu') ? document.getElementById('more-menu-btn') || hit : hit;
    // 記在被蓋住的那一層，成就卡從領獎下面露出時，仍能回到最初的按鈕。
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
    // 日記卡與主區原本不能取得焦點，用 -1 讓它們可接回焦點，不增加 Tab 停靠點。
    const target = back?.isConnected && layer.contains(back) && !back.disabled ? back : layer;
    if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) target.tabIndex = -1;
    // 自動聚焦整個遮罩時避免瀏覽器在螢幕邊緣畫框。按鈕與輸入欄保留原生鍵盤提示。
    target.focus(target === top ? { preventScroll: true, focusVisible: false } : { preventScroll: true });
    if (document.activeElement !== target && target !== layer) {
      layer.tabIndex = -1;
      layer.focus({ preventScroll: true, focusVisible: false });
    }
  } catch (e) { console.warn('[dialog]', e); }
}

// 每次按鍵重查，讓後來載入、隱藏或停用的控制項也能正確循環。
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
  // month-picker 用自己的 CSS class（非 .overlay），解鎖檢查一併涵蓋（D10）
  if (!document.querySelector('.overlay.show, .month-picker-overlay.show')) {
    unlockBodyScroll();
  }
  _syncDialogs();
}

// B1（2026-08-30）：說明頁曝光／關閉；source：first（首次自動）／version（公告後）／setup（建角色後）／menu（手動）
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
  startupPromptDone('tutorial');   // D22：僅隊列開出的教學會推進；menu 手動開關因 id 不符為 no-op（審查 ⑤）
}

// ── Font size ─────────────────────────────────────────────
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

// Apply saved font size on load
(function() {
  const saved = localStorage.getItem('fontSize');
  if (saved) applyFontSize(saved);
})();

// ── Topbar ⋯ menu ─────────────────────────────────────────
function toggleMoreMenu(e) {
  e.stopPropagation();
  const menu = document.getElementById('more-menu');
  if (menu.classList.contains('show')) {
    menu.classList.remove('show');
    return;
  }
  // 「我的留言」只給已登入玩家看（含只送過匿名的，因為他們有 uid）
  renderCommitMenuLabel(); _entryHelp();
  const myMsgsBtn = document.getElementById('more-menu-my-msgs');
  if (myMsgsBtn) myMsgsBtn.style.display = currentUser ? 'block' : 'none';
  // Anchor the menu's top-right to just below the button's bottom-right,
  // so it tracks the centered game layout on desktop instead of pinning to
  // the viewport edge.
  const rect = document.getElementById('more-menu-btn').getBoundingClientRect();
  menu.style.top = (rect.bottom + 6) + 'px';
  menu.style.right = (window.innerWidth - rect.right) + 'px';
  menu.style.left = 'auto';
  menu.classList.add('show');
  if (typeof _backPut === 'function' && BACK_ON) { _backPut(); _backSettle(); }   // 這顆鈕的點按不往外傳，自己墊一格
}
function closeMoreMenu() {
  document.getElementById('more-menu').classList.remove('show');
  // 選完就把焦點還給「⋯」：等資料載入才開的視窗（個人資料）關閉後才回得來。視窗已經開了就不搶。
  if (!_activeDialog) try { document.getElementById('more-menu-btn').focus({ preventScroll: true }); } catch (e) { console.warn('[dialog]', e); }
}
document.addEventListener('click', () => {
  const m = document.getElementById('more-menu');
  if (m) m.classList.remove('show');
});

// ── Feedback (曠野呼聲) ───────────────────────────────────
// v2 wantReply：玩家是否希望團隊回覆；匿名身份時 UI 鎖成「不用回覆」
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

let _fbSeq = 0;   // 每次清空表單 +1
function resetFeedbackForm() {
  _fbSeq++;
  feedbackState = { mood: null, identity: null, category: null, wantReply: null };
  document.querySelectorAll('#feedback-overlay .fb-opt.sel').forEach(el => el.classList.remove('sel'));
  // 清掉 wantReply 區塊的鎖定狀態與提示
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
  // 切換身份時連動 wantReply 鎖定狀態（匿名 → 鎖；具名 → 解鎖，保留之前的選擇）
  if (field === 'identity') {
    applyAnonLockOnWantReply(btn.dataset.val === 'anon');
  }
}

// 匿名時：把 wantReply 兩顆按鈕灰掉、自動選「不用回覆」、顯示提示
// 具名時：解鎖兩顆按鈕、隱藏提示（不清掉 feedbackState.wantReply，讓玩家切回具名仍記得之前的選擇）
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

  // Guest wanting named comment → prompt to login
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
    // v2 多輪對話：玩家是否希望團隊回覆（匿名強制 false）
    // 對話追蹤欄位（status / lastMessageAt / unreadByPlayer / unreadByAdmin / messageCount）
    // 採 lazy-init：admin 後台回覆或玩家追訊息時才寫；讀取時用 ?? 預設值容錯
    wantReply: feedbackState.wantReply === 'yes',
  };

  const same = _sameUser(), form = _fbSeq;
  try {
    await db.collection('feedback').add(doc);
    track('submit_feedback', { mood: feedbackState.mood, category: feedbackState.category });
    localStorage.setItem('has_submitted_feedback', '1');
    if (same() && form === _fbSeq) showFeedbackThanks();   // 送出途中換了人、或重開了表單：現在寫的那份不動
    setTimeout(() => { if (same() && state.setup) checkAchievements(); }, 1000);   // 還沒建角色（歡迎頁送的）：成就等之後再判定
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

// 有沒有寫了還沒完成的默想（正開著的，或換章時暫留的）：換人就會整份清掉
function _draftAtRisk() {
  if (_otherOwner()) return false;
  const key = chapterKey(selectedChapter), here = !!document.getElementById('refl-text').value.trim() && (!_doneHere() || _openUndone);   // 途中在別處完成的，字還沒存，也算
  return here || [..._reflDrafts.keys()].some(k => k !== key) || [..._reflLate.values()].some(l => l.bad);   // 別章的暫留都還沒存（在這一頁完成的，離開時已刪掉）；上次沒存成的也算
}
const _keepWriting = login => login ? showConfirm('📝', '還沒完成的默想不會帶過去', '登入後要重新寫。可以先完成這一章，再去登入。', '先不登入', '現在登入')
  : showConfirm('📝', '還沒完成的默想會清掉', '登出後要重新寫。可以先完成這一章，再登出。', '先不登出', '現在登出');
// 新首頁寫到一半去登入：先說一聲（訪客的草稿不會帶過去）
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
  // 同步鎖 wantReply 區塊（與直接點「匿名」走一樣的路徑）
  applyAnonLockOnWantReply(true);
  closeOverlay('feedback-login-prompt');
}

// ── Diary (靈修日記) ──────────────────────────────────────

let diaryData = [], _diaryAsk = null;   // _diaryAsk：最近一次打開；換人或重開後，晚到的舊結果不畫

// 只存在默想歷史、章紀錄上沒有的默想（2027-01-01；只讀，不補寫、不改統計）：
//   ① 送出默想後沒有完成那一章：還沒有章紀錄，從自己的「送出默想」事件找是哪幾章
//   ② 這一章在別處先完成了，這支手機最後寫的只進了默想歷史
// 每章給最後存下的那一版。完成紀錄還在手機等補送的章不列，補上後就是正常的一篇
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
  } catch (e) { console.warn('Diary events error:', e); }   // 這裡讀不到，②還是照找
  await Promise.all([...keys].map(async key => {
    const all = [];
    try { (await me.collection('chapters').doc(key).collection('reflections').get()).forEach(d => { const t = d.data().reflectionText; if (t) all.push([Number(d.id) || 0, t]); }); } catch (e) { return; }
    const last = all.sort((a, b) => a[0] - b[0]).pop();
    if (!last) return;
    const [wroteAt, reflectionText] = last, done = bare.get(key);
    got.push(done ? { key, ...done, reflectionText, hasReflection: true, date: (done.date || '') + '・完成紀錄沒有附上這段' } : { key, reflectionText, hasReflection: true, wroteAt, date: (wroteAt ? dateStr(new Date(wroteAt)) : '') + (state.completed?.[key] ? '' : '・這章還沒完成') });
  }));
}

// 讀日記：舊日記視窗與新畫面共用。讀的途中換了人、登出：回 stale，內容不交出去。每次都重新讀，不留快取
async function readDiary() {
  if (!currentUser) return { status: 'guest', entries: [] };
  const uid = currentUser.uid, seq = _authSeq, mine = () => currentUser?.uid === uid && seq === _authSeq && !_ownerDrifted() && stateBelongsToCurrentUser();
  if (!mine()) return { status: 'stale', entries: [] };
  try {
    const snapshot = await _withTimeout(db.collection('users').doc(uid).collection('chapters').orderBy('completedAt', 'desc').get(), MAIN_DOC_TIMEOUT_MS);
    if (!mine()) return { status: 'stale', entries: [] };
    const entries = [], bare = new Map();   // bare：完成了、但章紀錄上沒有默想
    snapshot.forEach(doc => { const d = doc.data(); if (d.reflectionText || d.hasReflection) entries.push({ key: doc.id, ...d }); else bare.set(doc.id, d); });
    const got = [];
    await _withTimeout(readLooseNotes(uid, entries, bare, got), 5000).catch(() => {});   // 太慢、讀不到：給已經讀到的，原本的日記不受影響
    const loose = got.slice();   // 逾時之後才到的不算，下次打開再給
    if (!mine()) return { status: 'stale', entries: [] };
    if (loose.length) {
      const at = e => e.wroteAt || (e.completedAt?.toMillis ? e.completedAt.toMillis() : (e.completedAt?.seconds || 0) * 1000);
      entries.push(...loose); entries.sort((x, y) => at(y) - at(x));
    }
    return { status: 'ok', entries };
  } catch (e) { console.warn('Diary load error:', e); return { status: mine() ? 'failed' : 'stale', entries: [] }; }
}
// 換了人：舊日記視窗裡的文字也不能留給下一個人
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
  // 追蹤：玩家主動打開日記 — 跟 achievement_review 同樣是儀式感類動作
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

  // Group by book
  const groups = {};
  entries.forEach(e => {
    // 2026-08-31 修（issue #75 A2）：改用 BOOKS 反查（core.js bookOfChapter），
    // 原寫死前綴鏈只到加拉太書，弗以後的日記全被歸「其他」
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
      const preview = e.reflectionText ? escapeHtmlMyMsg(e.reflectionText.slice(0, 60)) + (e.reflectionText.length > 60 ? '...' : '') : '（有填寫默想，但文字未保存）';   // 2026-08-31 加固（issue #76 B6）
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
  // 追蹤：玩家點某筆日記看詳情（含當天 AI 回應）— 比 diary_open 更深一層的回顧行為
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
    // 經文互動（2026-10-11 試驗）：有 interact 紀錄的章改列經文對照；跳過與否只在當下成立、不留長期提醒（規格第五節）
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

// ── My Messages (曠野呼聲 v2 多輪對話) ────────────────────
// 狀態機、容錯讀取（normalizeFeedbackStatus / normalizeUnread / normalizeMessageCount / normalizeLastMessageAt）
// 與寫入物件產生器（playerReplyUpdate / playerMarkReadUpdate）都在 shared/feedback-schema.js（issue #5），
// 由頁面載入 shared/feedback-schema.js 掛成全域；這裡不再放複本。

// 曠野呼聲 mood/category → emoji 對照（單一正本，2026-09-01 D21；原「我的留言」列表與 thread 各養一份）
// key 集合＝firestore.rules moods()/categories()（test/rules-ui.test.js 守 enum 對齊）
const moodEmoji = { '平靜':'😇','有動力':'🔥','有點累':'😴','經文太難':'🤔','其他':'✏️' };
const catEmoji = { '靈性感受':'🙏','遊戲體驗':'🎮','我的異象':'💡','其他':'✏️' };

let myMessagesData = [];

// 換了人、登出：上一個人的留言與寫到一半的求助都收掉、清空。訪客登入時求助表單留著：那是同一個人正在填的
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
// 讀留言的途中換了人：晚到的不能畫給下一個人看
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
    // Firestore 對 where + orderBy 複合查詢需要先建索引；缺索引會帶建立連結到 e.message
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
    // createdAt 可能是 Firestore Timestamp（已 round-trip）也可能還是 serverTimestamp sentinel（剛 add 還沒 sync）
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
  // 玩家友善文案：內部狀態 → 顯示文字 + 顏色（療癒紙張感主調）
  if (status === 'awaiting_admin' || status === 'new') {
    return '<span class="my-msg-badge my-msg-badge-wait">🕊️ 等待回覆</span>';
  }
  if (status === 'awaiting_player') {
    return '<span class="my-msg-badge my-msg-badge-replied">💬 已回覆</span>';
  }
  return '<span class="my-msg-badge my-msg-badge-closed">✓ 已結束</span>';
}

// 玩家留言內容預覽用，避免 < & 之類字元打壞 HTML
// escapeHtmlMyMsg 已搬到 core.js。

// ── My Message Thread (Phase 2C 多輪對話 thread view) ────
// rules Path B（commit b2abc6a）允許玩家寫一筆 messages doc + 同步 update parent 4 欄位
// 用 batch write 確保原子性。closed 對話 client 端 UI readonly（rules 寬鬆 client 嚴格）
let currentThreadDocId = null;
let currentThreadData = null;     // parent feedback doc 快照
let currentThreadMessages = [];   // messages 子集合按 createdAt 升序
let isThreadSending = false;

let _threadSeq = 0;   // 每次打開一串 +1：離開又點回同一串，前一次的結果也不能動畫面
async function openMyMessageThread(docId) {
  if (!currentUser) {
    showToast('登入後可查看對話');
    return;
  }
  currentThreadDocId = docId; _threadSeq++;
  isThreadSending = false;

  // 先開 overlay 顯示載入中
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

    // Fire-and-forget 標記已讀（容錯後 unreadByPlayer=true 才寫，避免無謂 update）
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

  // Badge
  document.getElementById('thread-badge').innerHTML = renderMyMsgBadge(status);


  const ts = d.createdAt && typeof d.createdAt.toDate === 'function' ? d.createdAt.toDate() : null;
  const dateStr = ts ? formatThreadTime(ts) : '—';
  const mood = d.mood ? `${moodEmoji[d.mood] || ''} ${d.mood}` : '';
  const cat = d.category ? `${catEmoji[d.category] || ''} ${d.category}` : '';

  // 原始留言（特殊樣式，非泡泡）
  let html = `<div class="thread-origin">
    <div class="thread-origin-meta"><span>${mood}</span><span>${cat}</span><span class="thread-time">${dateStr}</span></div>
    <div class="thread-origin-text">${d.message ? escapeHtmlMyMsg(d.message) : '<span class="thread-origin-text-empty">（沒有文字內容）</span>'}</div>
  </div>`;

  // messages 子集合泡泡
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

  // 自動滾到底（最新訊息在底部）
  const body = document.getElementById('thread-body');
  body.scrollTop = body.scrollHeight;

  // 設定輸入區狀態（closed → readonly + 提示）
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
  // closed 永遠 disabled，不被 textarea 內容影響
  const status = currentThreadData ? normalizeFeedbackStatus(currentThreadData) : null;
  if (status !== 'closed') {
    document.getElementById('thread-send-btn').disabled = v.trim().length === 0 || isThreadSending;
  }
}

// formatThreadTime 已搬到 core.js。

async function sendThreadMessage() {
  if (isThreadSending) return;
  if (!currentUser || !currentThreadDocId) return;

  const ta = document.getElementById('thread-text');
  const text = ta.value.trim();
  if (text.length === 0) return;

  // closed safety check（雙重防護，雖然 button 已 disabled）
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
    // Batch write：messages 子集合 add + parent 4 欄位 update（原子性，符合 rules Path B）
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
    // 欄位組合來自 shared/feedback-schema.js（與 firestore.rules 路徑 B hasOnly 對齊）
    batch.update(feedbackRef, playerReplyUpdate({
      serverTimestamp: ts,
      increment: firebase.firestore.FieldValue.increment,
    }));
    await batch.commit();
    if (!here()) return;   // 送出了，但人換了或已離開這串：現在畫面上的不是它，不動

    // 2026-09-01 D12：本地 append 取代整串重讀（原本每送一則要 1+N 個 doc 讀，隨 thread 變長線性成長）。
    // admin/detail.html appendAdminBubble 已用同模式。createdAt 先用用戶端 Timestamp.now() 呈現
    //（renderThreadView 有 toDate 防呆；下次開 thread 自然拿到 server 真值），parent 欄位照 schema 轉移。
    // lastMessageAt 刻意不在本地轉移（無 UI 讀它；下次全量讀取自然補回真值）——若之後要拿它排序，先改這裡。
    currentThreadData.status = 'awaiting_admin';
    currentThreadData.unreadByAdmin = true;
    currentThreadData.messageCount = (currentThreadData.messageCount || 0) + 1;
    currentThreadMessages.push({
      id: msgRef.id, role: 'player', text,
      createdAt: firebase.firestore.Timestamp.now(),
      authorUid: currentUser.uid, authorType: 'human',
    });

    // 清空 textarea + 重新渲染（自動滾到底）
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
    // 保留 textarea 內容（玩家文字不丟失），button disabled 依文字內容
    document.getElementById('thread-send-btn').disabled = ta.value.trim().length === 0;
  }
}

function closeMyMsgThread() {
  closeOverlay('my-msg-thread-overlay');
  currentThreadDocId = null;
  currentThreadData = null;
  currentThreadMessages = [];
  // 返回 list 時 refresh：剛才追訊息過的卡片狀態（badge / 預覽 / 紅點）會更新
  if (currentUser) {
    refreshMyMessagesList();
    // 同步 refresh 頂層紅點（剛才開啟 thread 時已 unreadByPlayer=false，這時應移除）
    checkUnreadFeedback({ toast: false });
  }
}

async function refreshMyMessagesList() {
  const same = _sameUser();
  // 跟 openMyMessages 同 query，但不開 overlay 不顯示載入動畫（避免閃爍）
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

// ── Phase 2D 玩家端紅點 + Toast（曠野呼聲 v2 新回覆通知）─────
// 共用一個 limit(1) query 驅動三處紅點（⋯ 按鈕 / menu item / 列表卡片）+ Toast
// 列表卡片紅點走 renderMyMessagesList，這裡只負責頂層兩處 + Toast 邏輯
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

    // Toast 同 session 只彈一次（sessionStorage tab 關掉自動清）
    if (toast && hasUnread && !sessionStorage.getItem(UNREAD_TOAST_SESSION_KEY)) {
      showToast('💌 你有新的回覆，到「我的留言」看看');
      sessionStorage.setItem(UNREAD_TOAST_SESSION_KEY, '1');
    }
  } catch (e) {
    console.warn('checkUnreadFeedback error:', e);
    // 首次跑可能缺索引（uid + unreadByPlayer 複合 query），錯誤訊息會帶 console 建立連結
    if (String(e.message || '').includes('requires an index')) {
      console.error('Firestore index needed (uid + unreadByPlayer):', e.message);
    }
  }
}

// 包一層：關閉「我的留言」列表 overlay 後 refresh 頂層紅點
function closeMyMessagesList() {
  closeOverlay('my-msgs-overlay');
  if (currentUser) {
    checkUnreadFeedback({ toast: false });
  }
}

// backIs：按手機上一頁等於選哪一顆（true＝第一顆）。一定要是「留下、什麼都不做」的那顆；多數視窗的第二顆是「就這樣完成」「現在登出」，不能當成取消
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

// ══ TOAST ════════════════════════════════════════════════

function showToast(msg) {
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText='position:fixed;bottom:30px;left:16px;right:16px;margin:0 auto;width:fit-content;background:var(--green-ink);color:white;padding:10px 22px;border-radius:20px;font-size:calc(14px * var(--fs-k));font-weight:700;z-index:999;box-shadow:0 4px 14px rgba(76,175,80,.4);animation:popIn .3s var(--ease-out);transition:opacity .2s ease,transform .2s ease;text-align:center;';
  document.body.appendChild(t);
  // 退場淡出 200ms 再移除，避免瞬間消失
  setTimeout(()=>{t.style.opacity='0';t.style.transform='translateY(8px)';},1800);
  setTimeout(()=>t.remove(),2000);
}

// ══ CONFETTI ════════════════════════════════════════════

function launchConfetti() {
  const colors=['#7BC67E','#FFD54F','#FF8A65','#9C7BB5','#64B5F6'];
  for(let i=0;i<28;i++) setTimeout(()=>{
    const el=document.createElement('div');
    el.style.cssText=`position:fixed;width:10px;height:10px;border-radius:2px;left:${Math.random()*100}vw;top:-10px;background:${colors[Math.floor(Math.random()*colors.length)]};transform:rotate(${Math.random()*360}deg);animation:confetti-fall ${2+Math.random()}s ease-in forwards;pointer-events:none;z-index:200;`;
    document.body.appendChild(el);
    setTimeout(()=>el.remove(),3500);
  }, i*60);
}

// ══ PAGE SWITCH ═════════════════════════════════════════

let _currentPage = 'devotion';
function switchPage(name) {
  if (name !== _currentPage) track('page_switch', { page: name, from: _currentPage });
  _currentPage = name;
  // books／devotion 有分頁鈕；changelog 沒有（入口：更多選單／版本彈窗），切到它時兩顆分頁都不亮
  if (name === 'books') { renderTitleBar(); renderLibraryPage(); renderBadgesPage(); }
  ['devotion','books','changelog'].forEach(p=>{
    document.getElementById('page-'+p).classList.toggle('show',p===name);
    const tab = document.getElementById('tab-'+p);
    if (tab) tab.classList.toggle('active',p===name);
  });
  window.scrollTo(0,0);
}

// ==== BACK START ====
// 手機的上一頁（返回鍵、左右滑）一次只退一層，不直接離開遊戲（2027-01-01，Duet 第三輪盲測）。
// 做法：每次點按先在瀏覽紀錄墊一格；按上一頁會吃掉一格，這裡就代按畫面上的「返回」或視窗的「關閉」。
// 回到首頁時把多墊的格子收掉，所以在首頁按上一頁照樣離開。只動瀏覽紀錄，不碰存檔；網址不變。
// 為什麼跟著點按墊：瀏覽器會跳過「沒有人點過就自己墊上去」的格子，等按了上一頁才補就來不及。
// 出事時把 BACK_ON 改成 false，就回到原來的樣子。
const BACK_ON = true, _BACK_MAX = 10;
let _backSeen = 0, _backDrain = false, _backTimer = null, _backGone = false;
const _backAt = () => Number(history.state?.jrBack) || 0;
const _backPut = () => {
  if (_backAt() >= _BACK_MAX) return;
  try {
    history.scrollRestoration = 'manual';   // 退一格時捲動位置由畫面自己還原，不讓瀏覽器插手
    history.pushState({ jrBack: _backAt() + 1 }, '');
    _backSeen = _backAt();
  } catch (e) {}   // 短時間墊太多次，有的瀏覽器會拒絕：這一次就照舊
};
// 現在最上面的一層怎麼退；已經在最外層回 null
function _backStep() {
  const top = _topDialog();
  if (top) {
    if (top.id === 'mood-overlay') return () => { _pendingChapterPick = _pendingMood = null; closeOverlay(top.id); };   // 「先不說」會開章，退一步不該開
    if (top.id === 'feedback-login-prompt') return () => closeOverlay(top.id);   // 三顆鈕都會往別處走
    const btn = top.id === 'confirm-overlay' ? document.getElementById(_confirmBack) : [...top.querySelectorAll('[onclick]')].find(b => /^(close|skipProfileNudge)/.test(b.getAttribute('onclick')));
    return () => btn ? btn.click() : closeOverlay(top.id);
  }
  const r = _homeRun;
  if (r?.module) {
    if (r.tour) return () => _tourClose(r, true);
    if (r.page || r.pages) return () => {
      const bar = [...r.host.querySelectorAll('.jh-reader-bar button')].filter(b => b.textContent === '返回' && b.getClientRects().length).pop();
      if (bar) bar.click();
      else if (r.page) r.actions.leaveReading();   // 還沒畫好就按：取消這次打開
      else _pagesClose(r, true);
    };
  }
  if (document.getElementById('more-menu')?.classList.contains('show')) return closeMoreMenu;
  if (_hBody.contains('focus-mode')) return () => exitFocusMode();
  if (!r && _currentPage !== 'devotion') return () => switchPage('devotion');
  return null;
}
const _backInGame = () => !!state.setup && document.getElementById('main-app')?.style.display !== 'none' && !document.getElementById('login-busy');
// 畫面定下來之後：在首頁就把墊的收掉；還在裡面卻一格都沒有（例如自己跳出來的視窗）就補一格
function _backSettle(wait = 700, left = 20) {
  clearTimeout(_backTimer);
  _backTimer = setTimeout(() => {
    if (!_backInGame() || _backDrain || _backGone) return;
    if (document.querySelector('#home-root [aria-busy="true"]')) return left && _backSettle(700, left - 1);   // 章節還在下載
    const n = _backAt();
    if (_backStep()) { if (!n) _backPut(); }
    else if (n) { _backDrain = true; history.go(-n); setTimeout(() => { _backDrain = false; }, 1500); }   // 萬一瀏覽器沒有回報，也不會一直卡著
  }, wait);
}
if (BACK_ON) {
  _backSeen = _backAt();   // 重新整理後接著數；人在首頁的話，晚一點把剩下的收掉
  if (_backSeen) _backSettle(3000);
  window.addEventListener('beforeunload', () => { _backGone = true; setTimeout(() => { _backGone = false; }, 5000); });   // 正在離開或重新載入：別收格子；沒走成就恢復
  window.addEventListener('pageshow', () => { _backGone = false; });
  window.addEventListener('click', e => {
    const btn = e.isTrusted && _backInGame() && e.target.closest?.('button, [onclick], [role="button"], summary');
    if (!btn) return;
    if (/(登入|重新整理|再試一次|重試)$/.test(btn.textContent.trim())) return clearTimeout(_backTimer);   // 可能正要跳去登入或重新載入：這時動瀏覽紀錄，會把跳轉取消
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
// ==== BACK END ====

// ══ BOOT ════════════════════════════════════════════════
// 包進 DOMContentLoaded：content.js 帶 defer（首畫面不被阻塞），
// 但 inline script 是同步立即執行；BOOT 走 state.setup=true 路徑會經 initApp →
// renderCalGrid 用 SCHEDULE，cold load 時 SCHEDULE 還沒 ready 就會 race。
// DOMContentLoaded 在所有 defer scripts 執行完才 fire，保證 SCHEDULE 已定義。


document.addEventListener('DOMContentLoaded', () => {
  // 默想編輯計時：refl-text 首次 focus 或 input 記起點（取第一個、起點 null 才記）。
  // 純後台分析、玩家畫面零變化（design-principles 紅線4：不回灌任何「你想了 X 分鐘」顯示）。
  const _reflEl = document.getElementById('refl-text');
  if (_reflEl) {
    const _markReflStart = () => { if (_reflEditStart == null) _reflEditStart = Date.now(); };
    _reflEl.addEventListener('focus', _markReflStart);
    _reflEl.addEventListener('input', _markReflStart);
    _reflEl.addEventListener('input', renderEditNote);
  }
  if (state.setup) {
    showMainAppScreen();
    // D22（2026-09-01）：開機一次性彈窗改隊列制——儀式→公告→教學。
    // 公告規則不變：suppress 版不彈、也「不」動 lastSeen（issue #75 A5；lastSeen 只在 closeVersionNotice 更新）。
    const _suppress = typeof SUPPRESS_VERSION_POPUP !== 'undefined' && SUPPRESS_VERSION_POPUP;
    _startupQueue = [
      { id: 'finale', when: () => !!new URLSearchParams(location.search).get('nt') || ntFinalePending(),
        show: () => maybeShowNtFinale(), delay: 0 },   // 期間／預覽／已看過／等其他 overlay 的判定都在 maybeShowNtFinale 內
      { id: 'version', when: () => shouldShowVersionNotice(localStorage.getItem('last_seen_version'), GAME_VERSION, _suppress),
        show: () => { _versionNoticeShown = true; showVersionNotice(); }, delay: 600 },
      { id: 'tutorial', when: () => !localStorage.getItem('tut_done') && !_tutByHome(),
        show: () => _tutByHome() ? startupPromptNext() : openTutorial(_versionNoticeShown ? 'version' : 'first'), delay: 500 },   // 等的時候換成新首頁：讓給新教學
    ];
    _bootPrompts = true;
    startupPromptNext();
  } else if (localStorage.getItem('login_choice_made') === '1' || new URLSearchParams(location.search).get('code')) {
    // Returning from LINE redirect OR previously chose login/guest — show setup
    // (post-auth onAuthStateChanged may still advance to main app if cloud has setup)
    showSetupScreen();
  } else {
    showWelcomeScreen();
  }
});
// LINE 登入回來：一定要排在上面那段之後，它會先清掉網址的 code，開機那段還要讀 code 決定顯示哪個畫面。
// 另外掛一次而不是接在裡面：開機那段萬一出錯，登入照樣走得完，不會一直停在擋板。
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
  startupPromptDone('version', 300);   // D22：隊列開出的公告關閉→教學接手（source='version'，口徑同舊行為）
}

// ══ 新約之旅・終點（2026-08-28 一次性儀式）════════════════
// 只讀既有資料（state.completed / state.streak / cachedStats），不新增欄位、不多打 API。
// 預覽：?nt=preview（群體版）、?nt=preview2（含個人段；未達門檻時用示意數字），預覽不寫已看記錄。
const NT_FINALE_START = '2026-08-28';
const NT_FINALE_END = '2026-09-06';
const NT_FINALE_THRESHOLD = 21; // 完成 21 章以上才顯示個人段（依 2026-08-24 分布：約 16 人）

function ntFinalePersonal() {
  const completed = state.completed || {};
  const n = Object.keys(completed).length;
  const dates = [...new Set(Object.values(completed).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
  const best = Math.max(bestStreak(completed), state.streak || 0);   // 2026-08-31 D3：run 計算移入 core.js（可測）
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
  // B1：儀式曝光（預覽模式不記）；personal 帶章數、mock 不記
  if (!new URLSearchParams(location.search).get('nt')) {
    _finaleOpenAt = Date.now();
    track('finale_view', { hasPersonal: !!(personal && !personal.mock), chapters: personal && !personal.mock ? personal.n : 0 });
  }
}

let _finaleOpenAt = null;
// ── 開機一次性彈窗隊列（2026-09-01 D22）──────────────────────
// 固定順序：終點儀式 → 版本公告 → 說明頁教學；一次只彈一個，各 prompt 的 close handler
// 呼叫 startupPromptNext() 讓下一個接手。新增一次性彈窗＝在 boot 的 _startupQueue 加一項，
// 不要再加 flag 手動接力（原 _versionNoticePending 機制已退役）。
let _startupQueue = [];
let _versionNoticeShown = false;   // 教學埋點 source 判定：跟在公告後='version'、否則='first'（口徑不變）
let _activeStartupPrompt = null;   // 目前由隊列開出、顯示中的 prompt id；防手動開關（如 menu 開教學）誤推隊列（審查 ⑤）
function startupPromptNext(delayMs) {
  _activeStartupPrompt = null;
  const p = _startupQueue.shift();
  if (!p) { _bootPrompts = false; _guideOffer(); return; }
  if (p.when()) {
    setTimeout(() => { _activeStartupPrompt = p.id; p.show(); }, delayMs != null ? delayMs : p.delay);
  } else {
    startupPromptNext(delayMs);   // 條件不成立就同步跳下一個
  }
}
// close handler 專用：帶自己的 id——不是隊列開出的那次（例如玩家從 menu 手動開教學）就 no-op
function startupPromptDone(id, delayMs) {
  if (_activeStartupPrompt !== id) return;
  startupPromptNext(delayMs);
}
// 儀式是否會在本次開啟時彈出（未看過、在期間內、非預覽）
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
  startupPromptDone('finale', 400);   // D22：隊列開出的儀式關閉→下一個（公告→教學）接手；手動路徑 no-op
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
      if (++tries < 40) { setTimeout(wait, 1500); } else { startupPromptDone('finale'); }   // 60 秒等不到就放棄儀式、讓公告/教學接手（審查 ⑥）
      return;
    }
    const personal = ntFinalePersonal();
    showNtFinale(personal.n >= NT_FINALE_THRESHOLD ? personal : null);
  };
  setTimeout(wait, 700);
}

// ── iOS keyboard: scroll input into view ──────────────────
document.querySelectorAll('textarea, input[type="text"], input[type="password"]').forEach(el => {
  el.addEventListener('focus', () => {
    setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
  });
});
