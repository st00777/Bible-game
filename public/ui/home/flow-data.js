// 從 app.js 原樣搬出（C3，2026-12-30）：只有新首頁用得到，開章或開月曆等頁時才載，首次下載少 4.6 KB。
// 和 app.js 共用同一個全域；用 function 與 var，慢網重試時載兩次也不會出錯。
// ==== HOME FLOW START ====
// 新首頁的回應、默想、領獎、衣櫃用的正式入口（CC，2026-12-30；介面卡 C2b 第 4 節）。
// 畫面只拿這裡給的凍結副本、只叫這裡的動作；計分、存檔、AI、發獎都在原來的函式，舊畫面照舊。
function interactView() {
  const st = interactState, data = getChapter(selectedChapter);
  if (!st || !data) return null;
  const { kind, layout } = st, order = kind === 'order', bare = list => list.map(({ id, text }) => ({ id, text })), result = sessionInteract && sessionInteract.result;
  return _rdZ(_rdJ({
    kind, prompt: data.interact.prompt, locked: st.locked, result,
    ...(order ? { items: bare(layout.items), picked: st.picked } : { left: bare(layout.left), right: bare(layout.right), pairs: st.pairs, pendingLeft: st.pendingLeft }),
    ready: order ? st.picked.length === layout.items.length : st.pairs.length === layout.pairs.length,
    hasHint: !!interactHintText(), hint: st.hintUsed ? interactHintText() : '',
    lines: st.locked || _flowDone() ? interactSummary(data).lines : [], feedback: result ? data.interact[result === 'skip' ? 'skipText' : 'doneText'] : '',   // 經文順序按下之後才給
  }));
}
// 真的收尾了才算完成：寫到一半、這章在別處完成的，字和完成鈕要留著，按下完成才會把最後一版存好
function _flowDone() { return isChapterDone(selectedChapter) && !_openUndone; }
function interactClear() {
  if (!interactState || interactState.locked) return;
  Object.assign(interactState, { picked: [], pairs: [], pendingLeft: null });
  renderInteractUI();
}
function sessionView() {
  const ta = document.getElementById('refl-text');
  return _rdZ({
    choice: sessionChoice, confirmed: choiceConfirmed, interactResult: sessionInteract && { ...sessionInteract }, mood: sessionMood, hasRead: sessionHasRead,
    draft: ta.value, locked: ta.readOnly,
    companion: { waiting: !!_aiRun, text: lastAiResponse, fallback: lastAiIsFallback, edited: !!lastAiResponse && _reflSentText !== ta.value.trim() },
  });
}
// 這一章從情境題到默想要畫的東西。不是這個人打開的、沒有內容：null，畫面要收掉
function flowView() {
  const data = getChapter(selectedChapter);
  if (!data || _notMine()) return null;
  const session = sessionView(), type = chapterType(data), s = saveStateNow(), late = _reflLate.get(chapterKey(selectedChapter));
  return _rdZ({
    key: chapterKey(selectedChapter), label: chapterFull(selectedChapter), type, done: _flowDone(), isGuest: !currentUser, isNight: _isNight(), calm: _rdCalm(), wrote: _reflWrote || reflSubmitted,
    scene: data.scene, verse: data.verse, verseRef: data.verseRef, question: data.q || '', choices: (data.choices || []).map(c => ({ k: c.k, text: c.text, emoji: choiceEmoji(c) })),
    reply: session.choice ? data.responses[session.choice] : '', review: type === 'review' ? reviewChapters(data, state.completed).map(({ label, done }) => ({ label, done })) : [],
    interact: interactView(), reflectionTitle: data.reflectionTitle, reflection: data.reflection, session,
    late: _flowDone() && late && !late.hide ? { text: late.raw, bad: !!currentUser && late.bad } : null,   // 別處先完成時，最後寫的這一版
    claimable: _flowDone() && !(state.rewardClaimed && state.rewardClaimed[chapterKey(selectedChapter)]), save: { state: s, text: saveTextNow(s) },
  });
}
// 裝備經文的出處：{ ref, excerpt 只引了那節的一部分 }；查不到就 null，不猜。對照表 ui/home/gear-refs.js 隨新畫面載入
function itemSource(item) {
  const [ch, part] = currentItemId(item).split('|'), at = part && window.JourneyGearRefs?.refs[chapterKey(getChapterInfo(ch).chapter)]?.split(',')[part === 'base' ? 0 : 1];
  if (at) return { ref: `${chapterFull(getChapterInfo(ch).chapter).replace(/\s*第\s*(\d+)\s*[章篇]$/, ' $1')}:${at.replace('*', '')}`, excerpt: at.endsWith('*') };
  const fixed = item && (item.slot === 'title' ? TITLE_LADDER : item.chapter === 'starter' ? Object.values(STARTER_ITEMS).flat() : []).find(x => x.name === item.name);
  return fixed && currentItemVerse(item) ? { ref: fixed.ref, excerpt: !WHOLE_REFS.includes(fixed.ref) } : null;
}
var WHOLE_REFS = ['王下 2:13', '箴 31:10', '路 15:8'];   // 稱號與初始裝備裡引了整節的，其餘都是節錄
// 一件裝備要畫的：經文、出處、書卷色（0–6，沒有是 -1）、來源的短章名
function gearView(i) {
  const ch = currentItemId(i).split('|')[0] || (i.slot === 'title' || i.chapter === 'starter' ? '' : i.chapter), info = ch !== '' && ch != null && getChapterInfo(ch), book = info && bookOfChapter(info.chapter);
  return { id: itemIdentity(i), slot: window.JourneyHomeModel.slotOf(i), emoji: i.emoji, name: i.name, verse: currentItemVerse(i), source: itemSource(i),
    tone: book ? BOOKS.findIndex(b => b.key === book.key) % 7 : -1, from: i.slot === 'title' ? '稱號' : i.chapter === 'starter' ? '初始裝備' : info ? chapterLabel(info.chapter) : '舊收藏', key: info ? chapterKey(info.chapter) : null };
}
function closetView() { return _rdZ((state.items || []).filter(i => i && typeof i === 'object').map(gearView)); }
function rewardView({ item, bonus, newTitles, chapter, shareText, replay }) {   // replay＝補看：不再加，畫面不能寫 +XP
  const data = getChapter(chapter), book = bookOfChapter(chapter), day = findScheduleDate(chapter);
  const other = (day ? getScheduleChapters(day) : []).find(c => c !== chapter && getChapterInfo(c) && !isChapterDone(c));
  const own = new Set((state.items || []).map(i => i && itemIdentity(i))), gear = i => ({ ...gearView(i), owned: own.has(itemIdentity(i)) });
  return _rdZ({
    key: chapterKey(chapter), label: chapterFull(chapter), items: [item, bonus].filter(Boolean).map(gear), titles: newTitles.map(gear),
    xp: replay ? 0 : completionXp(!!bonus), days: devotionDays(), level: state.level, book: book ? { name: book.name, ...getBookProgress(book) } : null,
    node: chapterType(data) === 'node' && data.node ? { title: data.node.title || '走到這裡了', text: data.node.text || '' } : null,
    other: other == null ? null : { key: chapterKey(other), label: chapterFull(other) }, shareText,
  });
}
function commitView() {
  let slot = '';
  try { slot = localStorage.getItem(COMMIT_LS_SLOT) || ''; } catch (e) {}
  return _rdZ({ on: commitAskEnabled(), slot, slots: COMMIT_SLOTS.map(s => ({ k: s.k, label: commitSlotLabel(s.k) })) });
}
// 穿一件（id＝itemIdentity）或卸下（null）：只送這一個部位。回有沒有真的換
function wearItem(slot, id) {
  if (_ownerDrifted()) return false;
  let w;
  try { w = window.JourneyHomeModel.wearIntent(state, slot, id); } catch (e) { return false; }
  if (!w || !applyWear({ [w.field]: w.value }).changed.length) return false;
  track('equipment_change', { hat: state.hat || '', body: state.body || '', hand: state.item || '', bg: state.bg || '', title: state.title || '' });
  return true;
}
// 給畫面的動作。live＝人沒換、沒有視窗蓋住；mine＝還是這一次打開的畫面。不成立時什麼都不做、回 undefined
var _finishing = () => _finalizing != null && _finalizing === _chapterSession;   // 按了完成、還在等存檔
function _flowActions(r, p, live) {
  const mine = () => r === _homeRun && r.page === p && r.seq === _authSeq && !_ownerDrifted(), front = () => mine() && live() && p.flow?.on;   // 回看閱讀時這幾頁藏著，也不收動作
  const see = fn => (...a) => mine() ? fn(...a) : null, on = fn => (...a) => front() ? fn(...a) : undefined;
  return Object.freeze({
    view: see(flowView), commitView: see(commitView), closet: see(closetView), worn: see(() => r.view),   // worn：首頁那一份（性別、outfit、背包、旅程）
    confirm: on(k => { const ok = confirmChoice(k); if (ok) _paintChoice(getChapter(selectedChapter), k); return ok; }),   // 舊畫面同步畫好，中途退回去才接得上
    pick: on(interactPick), unpick: on(interactUnpick), match: on(interactMatchTap), hint: on(interactHint), clear: on(interactClear),
    interactDone: on(() => { if (interactView()?.ready) interactDone(); }), interactSkip: on(interactSkip),
    draft: on(setReflDraft), ask: on(() => askCompanion()), stopAsk: on(cancelCompanion), complete: on(completeChapter), replay: on(replayReward), retryLate: on(_saveLate), copy: on(copyText), commit: on(pickCommit), wear: on(wearItem),
    openFontSize: on(openFontSizePicker), openFeedback: on(() => openFeedback()),
    back: on(() => _flowShow(p, false)), finish: on(key => _flowFinish(r, key)),
  });
}
// 讀完往下：載入這一段的檔，接在閱讀畫面後面。閱讀畫面留著、只藏起來，回頭看金句時原樣還在。
// 載不到或畫不出來：照 C2a 的老路，露出舊畫面同一章的情境題
function _flowOpen(r, live) {
  const p = r.page;
  if (!p || !p.ui) return;
  _forget(r);   // 外連回來要捲回的位置只給閱讀畫面用
  if (p.flow) return p.flow.box ? _flowShow(p, true) : undefined;
  const f = p.flow = {}, slow = setTimeout(() => { if (r.page === p) showToast('正在翻開…'); }, 400);
  return Promise.all(Object.keys(_flowFiles).map(_homeFile)).then(() => {
    if (r.page !== p) return;
    homeReadingCheck();
    if (r.page !== p) return;
    const read = p.ui, box = document.createElement('div');
    let ui;
    p.ui = {
      update(v) { read.update(v); if (!_finishing()) ui?.update(); },   // 完成中的通知比領獎早到，先不重畫
      unmount() {
        cancelCompanion();
        if (_ownerDrifted()) { _rewardPresenter = null; _dropCeremony(); }   // 別的分頁換了人：上一個人的成就不放給下一個人看
        else if (_rewardPresenter) setRewardPresenter(null);   // 領獎開著時被收掉：成就要放行
        try { ui?.unmount(); } catch (e) {}
        box.remove();
        read.unmount();
      },
    };
    r.host.append(box);
    ui = window.JourneyFlow.mount(box, _flowActions(r, p, live));
    Object.assign(f, { box, read: p.box, y: 0 });
    setRewardPresenter(x => { if (r.page !== p || box.hidden) throw Error('gone'); 
      try { ui.reward(rewardView(x)); }
      catch (e) { Promise.resolve().then(() => { if (r.page === p) _close(r); }); throw e; }   // 改走正式領獎視窗：後面不能留著壞掉的這一頁
      if (!_rdCalm()) launchConfetti();
    });
    f.ui = ui;
    _flowShow(p, true);
  }).catch(() => { if (r.page === p) _close(r, 'next'); }).finally(() => clearTimeout(slow));
}
function _flowShow(p, on) {
  const f = p.flow;
  if (!f || !f.box || _rewardView || _finishing() || f.on === on) return;
  if (!on && f.dead) return _close(_homeRun, 'back');
  const { y, from } = f;
  f.y = window.scrollY; f.from = document.activeElement; f.on = on;
  f.box.hidden = !on; f.read.hidden = on;
  window.scrollTo({ top: y });
  if (on) f.ui.show();   // 第一次把標題當焦點；回來時模組不動焦點
  if (from) from.focus({ preventScroll: true });
}
// 離開領獎：先收畫面回封面，再放行成就（成就卡才不會被搶走焦點）。
// key＝同日另一章：成就都判定完、播完再開；個人資料的提問留到下一次領獎，不蓋在剛打開的章上
function _flowFinish(r, key) {
  if (_finishing()) return;
  _pagesClose(r);   // 「回首頁」就是回封面，不回月曆
  if (!_rewardView || _ownerDrifted()) return _close(r, 'back');
  _rewardPresenter = null;
  if (key) pendingProfileNudge = false;
  _close(r, 'back');
  leaveReward();
  const seq = _openSeq, next = () => {
    if (r !== _homeRun || r.page || seq !== _openSeq) return;   // 等的時候自己開了別章：這個就作廢
    if (_saveWatch?.checking || showingAchievement || achievementQueue.length || r.host.inert) return setTimeout(next, 300);
    r.actions.startChapter(key);
  };
  if (key) Promise.resolve().then(next);
}
// 返回與 Esc：完成中先不離開（存檔有時限，最多等幾秒），否則領獎會跳在封面上
function _flowLeave(r, why) {
  const f = r.page?.flow;
  // 圖文閱讀被正式流程收掉（重選同一章、換人）：它藏在後面，這幾頁不跟著收；該收的由 homeReadingCheck 判斷
  if (why === 'external' && f?.on) { f.dead = true; return homeReadingCheck(); }
  if (f && _finishing()) return;
  return r.page && _rewardView ? _flowFinish(r) : _close(r, why);
}
// ==== HOME FLOW END ====
window.JourneyFlowData = Object.freeze({ version: '1', loaded: () => true });
