// 月曆、旅程回顧、我的旅人、日記的資料出口與動作（CC；介面卡 C2c 第 4 節）。用 app.js、core.js 的正式函式，按了入口才載。
// 畫面只拿這裡給的凍結副本、只叫這裡的動作；開章、穿戴、成就儀式、書卷介紹都走原來的函式，這裡不寫任何進度。
// 日記的默想文字只放在 p.diary：離開日記、收掉畫面、換人就清，不寫進手機。
(() => {
'use strict';
if (window.JourneyPagesData) return;
const _pageDone = k => { const c = state.completed || {}; return c[k] || (/^ACT\d+$/.test(k) ? c[k.slice(3)] : undefined); };   // 徒的舊鍵可能只有數字；只讀，不改寫
const _pageDay = k => { const d = _pageDone(k); return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null; };
function _pageChapter(ch) {   // 目錄裡沒有的舊章也給得出名字
  const info = getChapterInfo(ch), key = window.JourneyHomeModel.keyOf(ch), act = !info && /^ACT(\d+)$/.exec(key), id = info ? info.chapter : act ? +act[1] : ch;
  return { key, label: chapterLabel(id), full: chapterFull(id), ready: !!info, done: !!_pageDone(key), date: _pageDay(key) };
}
// 一個月。沒給月份＝今天那個月。月份從排程第一個月連到最後一個月，今天在外面就一起包進來，所以今天一定選得到。「今天」每次重算，開著跨過午夜也會變
function calendarView(month) {
  const today = todayStr(), known = [...Object.keys(SCHEDULE), today].map(d => d.slice(0, 7)).sort(), end = known[known.length - 1], months = [known[0]], want = month || today.slice(0, 7);
  for (let c; (c = months[months.length - 1]) < end;) months.push(calDateStr(+c.slice(0, 4) + (c.slice(5) === '12' ? 1 : 0), +c.slice(5) % 12, 1).slice(0, 7));
  const m = months.includes(want) ? want : want < months[0] ? months[0] : months[months.length - 1], y = +m.slice(0, 4), n = +m.slice(5) - 1;
  const days = Array.from({ length: new Date(y, n + 1, 0).getDate() }, (_, i) => {
    const date = calDateStr(y, n, i + 1), chapters = getScheduleChapters(date).map(_pageChapter), open = chapters.filter(c => c.ready), done = open.filter(c => c.done).length;
    return { date, day: i + 1, week: new Date(y, n, i + 1).getDay(), when: date < today ? 'past' : date > today ? 'future' : 'today', chapters, done, total: open.length,
      state: !chapters.length ? 'none' : !open.length ? 'soon' : done === open.length ? 'done' : done ? 'part' : 'open' };
  });
  return _rdZ({ months, month: m, year: y, monthNumber: n + 1, offset: new Date(y, n, 1).getDay(), today, days });
}
const _pageTrail = r => r.view.journey;
// 最早的手持寫成 slot:'item'，收藏要放進「手持」才找得到。裝備：目錄裡已經沒有的舊章也給章鍵和章名，才回得去那一章（ready:false）
const _pageGear = i => { const g = gearView(i), own = i.chapter != null && i.chapter !== '' && !['starter', 'title'].includes(i.chapter) && i.slot !== 'title', c = g.key || own ? _pageChapter(g.key || i.chapter) : null; return { ...g, slot: g.slot === 'item' ? 'hand' : g.slot, key: c ? c.key : null, full: c ? c.full : '', ready: !!c && c.ready }; };
function memoryView(r, id) {
  const c = _pageChapter(id), m = window.JourneyHomeModel.chapterMemory(state, c.key, null), trail = _pageTrail(r), at = trail.findIndex(k => window.JourneyHomeModel.keyOf(k) === c.key), near = k => k ? _rdJ(_pageChapter(k)) : null;
  const items = (state.items || []).filter(i => i && typeof i === 'object' && window.JourneyHomeModel.keyOf(i.chapter) === c.key);
  return _rdZ({ ...c, loaded: m.contentReady, verse: m.verse, verseRef: m.verseRef, items: items.map(_pageGear), index: at, prev: near(trail[at - 1]), next: at < 0 ? null : near(trail[at + 1]),
    diary: !!currentUser && c.done && items.length >= 2 });   // 兩件＝寫過默想（和漏領補看同一個判斷），不必先讀日記
}
function travelerView(r) {
  const v = r.view, trail = _pageTrail(r), last = trail[trail.length - 1];
  let worn = null;   // 「帶著這一頁」：身上第一個穿著的部位剛好只對到一件、那一章也完成了，才認得出是哪一章
  for (const slot of ['bg', 'hand', 'body', 'hat']) { const o = v.outfit[slot]; if (o.status === 'empty' || o.maybeFace) continue; const k = o.status === 'one' && o.sources[0].chapter; if (k && state.completed[k] && getChapterInfo(k)) worn = k; break; }
  const t = nextTitle(booksCompleted());
  return _rdZ({ name: v.name, title: v.outfit.title.value, isGuest: v.isGuest, isNight: _isNight(), calm: _rdCalm(), group: v.group, days: v.days, level: v.level, xp: v.xp, chapters: v.chaptersDone, books: booksCompleted(), itemCount: v.items.filter(i => i.slot === 'item' || window.JourneyHomeModel.SLOTS[i.slot]).length,
    awards: ACHIEVEMENTS.filter(a => unlockedAchievements[a.key]).length, wardrobe: v.wardrobe.homeEntry, nextTitle: t ? { name: t.name, books: t.books - booksCompleted() } : null,
    page: worn || last ? { ..._pageChapter(worn || last), worn: !!worn } : null });
}
// 成就：和正式版同一套規則（退役但已得的看得到、沒得到的金級是問號）；已得的排前面
function awardsView() {
  const list = ACHIEVEMENTS.filter(a => !a.retired || unlockedAchievements[a.key]).map(a => {
    const at = unlockedAchievements[a.key], got = !!at, hidden = !got && a.tier === 'gold', d = new Date(at);
    let progress = '';
    if (!got && !hidden && a.progress) try { progress = String(a.progress()); } catch (e) {}
    return { key: a.key, got, hidden, tier: a.tier, retired: !!a.retired, emoji: hidden ? '❓' : a.emoji, name: hidden ? '???' : a.name, desc: hidden ? '' : a.desc, date: got && !isNaN(d) ? dateStr(d) : null, progress };
  });
  return _rdZ({ done: list.filter(a => a.got).length, total: list.length, list: [...list.filter(a => a.got), ...list.filter(a => !a.got)] });
}
const booksView = () => _rdZ(BOOKS.map(b => ({ key: b.key, name: b.name, ..._rdJ(getBookProgress(b)) })));
function volumeView(key) {
  const b = BOOKS.find(x => x.key === key);
  return b ? _rdZ({ key, name: b.name, ..._rdJ(getBookProgress(b)), chapters: b.entries.map(_pageChapter) }) : null;
}
// 人物冊：還沒載到回 null（先叫 loadPeople）。沒名字、沒標題的不列，和書卷介紹同一條規則
function peopleView() {
  if (!ContentStore.extraReady()) return null;
  const has = v => !!(v && String(v).trim()), all = Object.values(CHARACTERS).filter(c => c && c.periods && has(c.name)).flatMap(c => Object.values(c.periods).filter(p => p && has(p.title) && p.unlock != null).map(p => ({ c, p })));
  const met = all.filter(({ p }) => state.completed[window.JourneyHomeModel.keyOf(p.unlock)]);
  return _rdZ({ met: met.length, total: all.length, list: met.map(({ c, p }) => ({ who: c.name, title: p.title, desc: p.desc || '', ref: p.ref || '', chapter: _pageChapter(p.unlock) })) });
}
// 章紀錄寫好之後才存下的一版（在別處先完成，這支手機最後寫的只進了默想歷史）。沒有、換了人回 ''；讀不到回 null，下次再試。
// 識別碼就是寫下的時間；早於完成時間的是完成前改掉的草稿（改成乙又改回甲），不能當成後來的版本。補送晚到的寧可少給
async function readLaterNote(uid, key, text, at) {
  const seq = _authSeq, all = [], done = at?.toMillis ? at.toMillis() : at?.seconds * 1000;
  try { (await _withTimeout(db.collection('users').doc(uid).collection('chapters').doc(key).collection('reflections').get(), MAIN_DOC_TIMEOUT_MS)).forEach(d => all.push([Number(d.id) || 0, d.data().reflectionText || ''])); } catch (e) { return null; }
  if (currentUser?.uid !== uid || seq !== _authSeq || _ownerDrifted()) return '';
  const last = all.sort((a, b) => a[0] - b[0]).pop();
  if (!text) return last ? last[1] : '';   // 章紀錄當時沒留下文字：默想歷史裡有就用最後那篇
  return last && last[0] > done && last[1] !== text ? last[1] : '';
}
const _diaryName = e => { const i = getChapterInfo(e.key); return { full: _pageChapter(e.key).full, title: i?.reflectionTitle || '', book: bookOfChapter(e.key)?.name || '其他' }; };
// 還沒存上雲端的默想（手機待送、或這一頁沒存成的）
const _diaryPending = e => !_otherOwner() && (_readReflPending(currentUser.uid).some(p => p.key === e.key && p.text !== e.reflectionText) || !!_reflLate.get(e.key)?.bad);
function _diaryAgain(p) {
  const d = p.diary, ask = p.ask;
  readDiary().then(x => { if (p.diary !== d || p.ask !== ask || x.status !== 'ok') return; d.entries = x.entries; if (p.on) p.ui?.update(); });
}
function diaryView(p, q) {   // 列表不給默想內容；搜尋在這裡做，規則和舊日記相同
  if (!p.diary) return null;
  const word = String(q || '').trim().toLowerCase(), groups = new Map();
  let n = 0;
  for (const e of p.diary.entries) {
    const { full, title, book } = _diaryName(e);
    if (word && ![full, title, e.reflectionText || ''].some(t => t.toLowerCase().includes(word))) continue;
    if (!groups.has(book)) groups.set(book, []);
    groups.get(book).push({ key: e.key, full, title, date: e.date || '', kept: !!e.reflectionText });
    n++;
  }
  const have = new Set(p.diary.entries.map(e => e.key)), waiting = _readChapterPending(currentUser.uid).filter(c => c.hasReflection && !have.has(c.key)).length, was = p.diary.waiting;
  p.diary.waiting = waiting;
  if (was > waiting) _diaryAgain(p);   // 補送完了：安靜地重讀一次
  return _rdZ({ count: n, total: p.diary.entries.length, waiting, groups: [...groups].map(([book, items]) => ({ book, items })) });
}
function entryView(p, key) {
  const e = p.diary?.entries.find(x => x.key === key);
  if (!e) return null;
  const later = p.diary.later[key] || '', ch = getChapter(key), sum = ch && e.interact ? interactSummary(ch) : null, pick = ch && e.choiceSelected ? (ch.choices || []).find(c => c.k === e.choiceSelected) : null;
  return _rdZ({ key, ..._diaryName(e), chapter: _pageChapter(key), date: e.date || '', time: { morning: '清晨', afternoon: '下午', evening: '傍晚', night: '深夜' }[e.timeOfDay] || '', loaded: !!ch, ready: !!getChapterInfo(key),
    choice: pick ? { k: pick.k, text: pick.text } : null, reply: pick ? ch.responses?.[pick.k] || '' : '', lines: sum ? _rdJ(sum.lines) : [], prompt: ch?.reflection || '',
    text: e.reflectionText || later, kept: !!(e.reflectionText || later), later: e.reflectionText ? later : '', ai: e.aiResponse || e.aiResponseGemma || e.aiResponseGemini || '', aiFallback: e.aiIsFallback === true, pending: _diaryPending(e) });
}
// 設定頁。帳號只說種類，不給帳號代碼、信箱；字和規則都是正式版那一份
function settingsView(r) {
  const v = r.view, font = ['sm', 'md', 'lg'].find(k => document.documentElement.classList.contains('fs-' + k)) || 'md';
  return _rdZ({ name: v.name, days: v.days, isGuest: !currentUser, account: !currentUser ? '' : currentUser.uid.startsWith('line:') ? 'LINE' : 'Google', group: v.group, unread: v.unread, version: GAME_VERSION,
    font, commit: commitAskEnabled(), show: { night: _isNight(), calm: _rdCalm(), plain: _show.plain }, fixed: { night: _nightHour(), calm: _sysCalm() }, homeSwitch: HOME_STAGE === 'choice' });
}
// 教學：給人看的數字都是現有進度。auto＝第一次用新首頁自己出現的；upgrade＝已經完成過至少一章的人
const guideView = (r, p) => _rdZ({ auto: p.page === 'welcome', upgrade: r.view.chaptersDone > 0, isGuest: !currentUser, days: r.view.days, chapters: r.view.chaptersDone, items: r.view.items.length });
// 更新公告：文字只有舊畫面那一份，這裡照抄成資料
let _news;
const changelogView = () => _news?.length ? _news : _news = _rdZ([...document.querySelectorAll('#page-changelog .log-entry')].map(e => ({
  title: e.querySelector('.log-ver')?.textContent.trim() || '', date: e.querySelector('.log-date')?.textContent.trim() || '',
  items: [...e.querySelectorAll('.log-item')].map(i => { const tag = i.querySelector('.log-tag')?.textContent.trim() || ''; return { tag, text: (i.lastElementChild && !i.lastElementChild.classList.contains('log-tag') ? i.lastElementChild : i).textContent.trim() }; }),
})));
// 給畫面的動作。看的：不是這個人、畫面收掉了＝null。做的：視窗蓋著、正在讀某一章時不動、回 undefined
function _pageActions(r, p, live) {
  const mine = () => r === _homeRun && r.pages === p && r.seq === _authSeq && !_ownerDrifted(), front = () => mine() && live() && p.on;
  const see = fn => (...a) => mine() ? fn(...a) : null, on = fn => (...a) => front() ? fn(...a) : undefined;
  const cancel = () => { ++_openSeq; chapterNotice(); if (r.page) _close(r, 'back'); };
  const late = async work => { const ok = await work; return !mine() ? 'stale' : ok ? 'ok' : 'failed'; };
  const sign = login => async kind => {   // 只叫正式的登入登出；寫到一半先問，取消就留在原處
    if (!!currentUser === login || (_draftAtRisk() && await _keepWriting(login)) || !mine() || !!currentUser === login) return;
    return (login ? kind : currentUser.uid.startsWith('line:') ? 'line' : 'google') === 'line' ? handleLineLoginClick() : handleAuthClick();
  };
  return Object.freeze({
    settings: see(() => settingsView(r)), changelog: see(changelogView), guide: see(() => guideView(r, p)),
    openGuide: on(async show => {   // 檔案現載；載好才叫 show()，它回 true（真的切過去了）才記事件
      if (p.asking) return false;
      p.asking = true;
      const ok = await _homeFile('guide.js').then(() => true, () => false);
      p.asking = false;
      if (!front()) return false;   // 等的時候被視窗蓋住、收掉：不切
      if (!ok) { showToast('這一頁暫時打不開，請再試一次'); return false; }
      if (show() !== true) return false;   // 等的時候已經去了別頁
      track('tutorial_open', { source: 'menu' });
      return true;
    }), tour: on(() => _tourOpen(r, p)),
    login: on(sign(true)), logout: on(sign(false)), openProfile: on(openProfileSheet), openMessages: on(openMyMessages), openReset: on(() => openOverlay('reset-overlay')),
    setFont: on(k => { if (['sm', 'md', 'lg'].includes(k)) setFontSize(k); }), setCommit: on(v => { if (!!v !== commitAskEnabled()) toggleCommitAsk(); }),
    setShow: on((k, v) => { if (!(k in _show)) return; _show[k] = !!v; document.body.classList.toggle('home-calm', _show.calm); }), oldHome: on(() => { if (HOME_STAGE === 'choice') setHomeChoice(false); }),
    calendar: see(calendarView), traveler: see(() => travelerView(r)), trail: see(() => _rdZ(_pageTrail(r).map(_pageChapter).reverse())), memory: see(id => memoryView(r, id)), worn: see(() => r.view), view: see(() => _rdZ({ isNight: travelerView(r).isNight })),   // view 給衣櫃（wear.js）用
    closet: see(() => _rdZ((state.items || []).filter(i => i && typeof i === 'object').map(_pageGear))),
    books: see(booksView), volume: see(volumeView), people: see(peopleView), awards: see(awardsView),
    loadChapter: see(id => late(getChapter(id) ? true : ContentStore.load(id).then(x => x.ok && !!getChapter(id)))), loadPeople: see(() => late(ContentStore.loadExtra().then(x => x.ok || ContentStore.extraReady()))),
    openDiary: on(async () => {
      if (!currentUser) return 'guest';
      if (!p.asked) { p.asked = true; track('diary_open'); }   // 讀不到再按「再試一次」不重複記
      const ask = p.ask = {}, d = await readDiary();
      if (!mine() || p.ask !== ask) return 'stale';
      if (d.status === 'ok') p.diary = { entries: d.entries, later: {} };
      return d.status;
    }),
    diary: see(q => diaryView(p, q)), entry: see(key => entryView(p, key)),
    openEntry: on(key => {   // 點開某一篇：記一次事件，再看有沒有更晚存下的一版（有才會多叫一次 update）
      const d = p.diary, e = d?.entries.find(x => x.key === key);
      if (!e) return null;
      track('diary_detail', { chapter: key });
      readLaterNote(currentUser.uid, key, e.reflectionText || '', e.completedAt).then(t => { if (!mine() || p.diary !== d || t === null) return; const old = d.later[key] || ''; d.later[key] = t; if (t !== old && p.on) p.ui?.update(); });
      return entryView(p, key);
    }),
    closeDiary: () => { p.ask = p.diary = null; p.asked = false; },
    read: on(id => { const k = _pageChapter(id); if (!k.ready) return; const y = window.scrollY; if (r.page) { _close(r, 'back'); window.scrollTo(0, y); } p.y = y; return r.actions.startChapter(k.key); }),
    cancelRead: on(cancel),   // 按了開章、還在下載，玩家卻換到別頁：那一次作廢
    wear: on((slot, id) => r.view.wardrobe.homeEntry && wearItem(slot, id)), award: on(reviewAchievement), openBook: on(openBookDetail), openFontSize: on(openFontSizePicker), openFeedback: on(() => openFeedback()), home: on(() => { cancel(); _pagesClose(r, true); }),
  });
}
window.JourneyPagesData = Object.freeze({ version: '1', actions: _pageActions });
})();
