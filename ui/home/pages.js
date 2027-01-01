(() => {
  'use strict';
  if (window.JourneyPages) return;
  const slots = { hat:'帽子', body:'衣服', hand:'手持', bg:'背景', title:'稱號' };
  const joined = (...parts) => parts.filter(Boolean).join('・');
  const focus = n => n?.focus({ preventScroll:true });
  function append(p, tag, cls = '', text = '') {
    const n = document.createElement(tag);
    n.className = cls;
    if (text) n.textContent = text;
    p.append(n);
    return n;
  }
  function find(root, id) {
    if (root.jhId === id) return root;
    for (const n of root.children) {
      const hit = find(n,id);
      if (hit) return hit;
    }
  }

  // Match children inside their existing parents. Never detach a live input to reorder siblings.
  function drawing() {
    const parents = new Map();
    function put(p, tag, text, cls = '', id) {
      if (!parents.has(p)) parents.set(p,{ old:new Map(Array.from(p.children,n => [n.jhKey,n])), counts:new Map(), at:0 });
      const group = parents.get(p), at = group.at++, base = tag + ':' + (id ?? cls + ':' + at);
      const occurrence = group.counts.get(base) || 0;
      group.counts.set(base,occurrence + 1);
      const key = occurrence + ':' + base;
      let n = group.old.get(key);
      group.old.delete(key);
      if (!n) n = append(p,tag);
      if (p.children[at] !== n) p.insertBefore(n,p.children[at]);
      n.jhKey = key;
      n.jhId = id;
      if (n.className !== cls) n.className = cls;
      if (text != null && n.textContent !== text) n.textContent = text;
      return n;
    }
    function finish() {
      for (const { old } of parents.values()) for (const n of old.values()) n.remove();
    }
    return { put, finish };
  }

  function mount(box, a, page) {
    const art = window.JourneyArt;
    const root = append(box,'section','jh-root jh-reading jh-index');
    const bar = append(root,'header','jh-reader-bar');
    const pages = append(root,'div','jh-pages');
    const paper = append(pages,'div');
    const stack = [];
    let current = { page }, live = true, calendar, wear, pending, readId, visit = new Map();
    let put, trigger;
    for (const [text,fn] of [['返回',() => { if (!back()) home(); }],['字級',a.openFontSize],['求助',a.openFeedback]]) {
      const b = append(bar,'button','',text);
      b.type = 'button';
      b.addEventListener('click',() => { if (active()) fn(); });
    }
    function active() { return live && !!a.traveler(); }
    function cancel() {
      if (pending) { pending = null; a.cancelRead(); }
    }
    function read(key) {
      if (!active()) return;
      cancel();
      readId = trigger || 'read:' + key;
      const token = pending = {};
      const done = () => { if (pending === token) pending = null; };
      const result = a.read(key);
      if (result?.then) result.then(done,done);
      else done();
    }
    function inDiary() { return current.page === 'diary' || stack.some(f => f.page === 'diary'); }
    function home() {
      if (!active()) return;
      cancel();
      if (inDiary()) { clear(); a.closeDiary(); current = {}; stack.length = 0; }
      a.home();
    }
    function clear() {
      visit = new Map();
      readId = null;
      calendar?.unmount();
      calendar = null;
      if (current.page === 'entry') {
        for (const n of paper.children) n.textContent = '';
      }
      paper.replaceChildren();
    }
    function remember() {
      current.y = window.scrollY;
      current.focus = trigger || document.activeElement?.jhId;
      current.open = [];
      function scan(n) {
        if (n.open && n.jhId) current.open.push(n.jhId);
        for (const child of n.children) scan(child);
      }
      scan(paper);
    }
    function show() {
      if (!active() || wear) return;
      focus((readId && find(paper,readId)) || title());
      readId = null;
    }
    function title() { return find(paper,'heading'); }
    function move(frame, index) {
      cancel();
      const diary = inDiary();
      if (index == null) remember();
      clear();
      if (index == null) stack.push(current);
      else stack.length = index;
      current = frame;
      if (diary && !inDiary()) a.closeDiary();
      update();
      if (frame !== current || !active()) return;
      for (const id of frame.open || []) {
        const detail = find(paper,id);
        if (detail) detail.open = true;
      }
      window.scrollTo({ top:frame.y || 0 });
      focus((frame.focus && find(paper,frame.focus)) || title());
    }
    function go(page,key) { move({ page,key }); }
    function returnTo(page) {
      const index = stack.map(f => f.page).lastIndexOf(page);
      if (index < 0 && inDiary() && page === 'history') {
        move({ page },stack.findIndex(f => f.page === 'diary'));
      } else if (index < 0) go(page);
      else move(stack[index],index);
    }
    function back() {
      if (!active()) return false;
      if (wear) {
        wear.unmount();
        wear = null;
        root.hidden = false;
        update();
        window.scrollTo({ top:current.y });
        focus(find(paper,current.focus) || title());
        return true;
      }
      cancel();
      if (!stack.length) return false;
      move(stack[stack.length - 1],stack.length - 1);
      return true;
    }
    function wardrobe() {
      if (!a.traveler()?.wardrobe) return;
      remember();
      root.hidden = true;
      window.scrollTo({ top:0 });
      wear = window.JourneyWear.mount(box,a,{ onBack:back });
    }
    function unmount() {
      if (!live) return;
      live = false;
      cancel();
      wear?.unmount();
      clear();
      if (inDiary()) a.closeDiary();
      stack.length = 0;
      current = {};
      root.remove();
    }

    // Only primitive keys cross the event boundary. The view is read again on each draw.
    function command(cmd,key) {
      switch (cmd) {
        case 'tour': return a.tour();
        case 'openGuide': return a.openGuide(() => {
          if (current.page !== 'settings' || !active()) return false;
          go('guide');
          return true;
        });
        case 'login': return a.login(key);
        case 'logout': case 'openProfile': case 'openMessages': case 'openReset': case 'oldHome':
          return a[cmd]();
        case 'setFont': case 'setCommit':
          a[cmd](key);
          return update();
        case 'setShow': {
          const s = a.settings();
          if (!s || s.fixed[key]) return;
          a.setShow(key,!s.show[key]);
          return update();
        }
        case 'retryNews':
          update();
          if (!find(paper,trigger)) focus(title());
          return;
        case 'home': return home();
        case 'back': return back();
        case 'return': return returnTo(key);
        case 'wear': return wardrobe();
        case 'read': return read(key);
        case 'book': return a.openBook(key);
        case 'award': return a.award(key);
        case 'tab': current.slot = key; return update();
        case 'item': return move({ page:'item',slot:current.slot,key });
        case 'retry': visit.delete(key); return update();
        case 'diary': return openDiary(key);
        case 'retryDiary': return fetchDiary();
        case 'entry': return openEntry(key);
        case 'clear':
          current.q = '';
          find(paper,'search').value = '';
          update();
          return focus(find(paper,'search'));
        default: go(cmd,key);
      }
    }
    function bind(b) {
      b.type = 'button';
      b.addEventListener('click',() => {
        if (!active() || !paper.contains(b) || wear) return;
        trigger = b.jhId;
        try { command(b.jhCmd,b.jhArg); } finally { trigger = null; }
      });
    }
    function button(p,text,cmd,key,cls = '',id = cmd + ':' + (key ?? '')) {
      const b = put(p,'button',text,cls,id);
      if (!b.jhCmd) bind(b);
      b.jhCmd = cmd;
      b.jhArg = key;
      return b;
    }
    function row(p,name,sub,cmd,key,icon = 'book',id) {
      const cls = 'jh-route jh-' + icon;
      const b = cmd ? button(p,null,cmd,key,cls,id) : block(p,cls,id);
      const copy = put(b,'span');
      put(copy,'span',name);
      put(copy,'small',sub);
      return b;
    }
    const block = (p,cls,id) => put(p,'div',null,cls,id);
    const fine = (p,text,id) => put(p,'p',text,'jh-fine',id);
    const kicker = (p,text) => put(p,'div',text,'jh-kicker');
    const review = (p,key,id) => button(p,'回顧這一章','memory',key,'',id);
    function heading(p,name,sub) {
      if (sub) kicker(p,sub);
      put(p,'h1',name,'','heading').tabIndex = -1;
    }
    function diaryLink(p,t) {
      row(p,'我的日記',t.isGuest ? '登入後才有日記' : '點開才顯示內容','diary',null,'pen');
    }
    function traveler(t) {
      const group = block(paper,'jh-spread');
      const left = block(group);
      heading(left,joined(t.name,t.title),t.isGuest && '訪客');
      const w = a.worn();
      if (!w) return;
      block(left,'jh-avatar').replaceChildren(art.portrait(w,w.outfit));
      const p = block(group);
      put(p,'p','累積 ' + t.days + ' 天・等級 ' + t.level + '・' + t.xp + ' / 100 XP','jh-stats');
      fine(p,!t.title ? '還沒有稱號，走完第一卷書就會得到。' : t.nextTitle ?
        '再走完 ' + t.nextTitle.books + ' 卷，會得到稱號「' + t.nextTitle.name + '」' : '已走遍全書');
      if (t.wardrobe) {
        const pair = block(p,'jh-pair jh-primary');
        button(pair,'我的衣櫃','wear',null,'jh-main');
        button(pair,'全部收藏・' + t.itemCount,'bag');
      } else {
        kicker(p,'全部收藏・' + t.itemCount);
        fine(p,'領到第一件裝備，就能從這裡換裝。');
        fine(p,'每次領裝備時，都可以直接試穿。');
        button(p,'先看看收藏','bag');
      }
      if (t.page) row(p,'回顧這一章',(t.page.worn ? '背包帶著〈' : '最近讀過〈') + t.page.full + (t.page.worn ? '〉這一頁' : '〉'),'memory',t.page.key);
      else fine(p,'完成第一章後，這裡會放最近讀過的那一頁。');
      row(p,'旅程回顧',t.chapters + ' 章・走完 ' + t.books + ' 卷','history',null,'map');
      row(p,'我的成就',t.awards + ' 項','awards',null,'star');
      row(p,'人物冊','按相遇的章節翻閱','people',null,'eye');
      diaryLink(p,t);
      row(p,'設定','字體、帳號、公告','settings',null,'sliders');
      button(p,'回首頁','home');
    }
    function jewel(p,item) {
      put(p,'span',null,'jh-medal').replaceChildren(art.jewel({ ...item, emoji:item.emoji || '◆' }));
    }
    function source(p,i) {
      if (i.from === '初始裝備') return fine(p,'旅程一開始就帶著的裝備。');
      if ((!i.ready && i.slot !== 'title') || !i.verse) return;
      put(p,'p',i.verse,'jh-select');
      if (i.source?.ref) put(p,'div',joined(i.source.ref,i.source.excerpt && '節錄'),'jh-ref');
    }
    function collection() {
      const items = a.closet();
      if (!items) return;
      const slot = current.slot ||= 'hat', groups = new Map();
      for (const i of items) if (i.slot === slot) {
        const k = slot === 'title' ? i.name : i.emoji || i.id;
        if (!groups.has(k)) groups.set(k,[]);
        groups.get(k).push(i);
      }
      if (current.page === 'item') {
        const list = groups.get(current.key);
        if (!list) return back();
        const first = list[0], many = list.length > 1;
        const name = first.name?.trim(), origin = first.full || first.from || '舊收藏';
        heading(paper,many ? '相同外觀' : name || origin,!many && name && origin);
        if (many) fine(paper,'這 ' + list.length + ' 件外觀相同，來源都列在下面。');
        for (const i of list) {
          const part = block(paper,'jh-origin',i.id);
          jewel(part,i);
          if (many) { kicker(part,i.full || i.from); put(part,'h2',i.name); }
          source(part,i);
          if (i.key && i.full) button(part,'回到這一章','memory',i.key,'','origin:' + i.id);
        }
        return;
      }
      heading(paper,'我的收藏','每件都記著是在哪一章得到的');
      const tabs = block(paper,'jh-tabs');
      for (const k of Object.keys(slots)) button(tabs,slots[k],'tab',k).setAttribute('aria-pressed',String(slot === k));
      if (!groups.size) fine(paper,slot === 'title' ? '走完第一卷書，會得到第一個稱號。' : '這個部位還沒有收藏。');
      else {
        const grid = block(paper,'jh-grid','grid:' + slot);
        for (const [key,list] of [...groups].reverse()) {
          const b = button(grid,null,'item',key);
          jewel(b,list[0]);
          put(b,'span',list.length > 1 ? '相同外觀' : list[0].name);
          put(b,'small',list.length > 1 ? list.length + ' 件裝備共用' : list[0].from);
        }
      }
      button(paper,'回到旅人','back');
    }

    function load(key,people) {
      if (visit.has(key)) return;
      const ticket = visit;
      const token = {};
      ticket.set(key,token);
      const done = status => {
        if (ticket !== visit || ticket.get(key) !== token || !active() || !status || status === 'stale') return;
        ticket.set(key,status);
        update();
      };
      Promise.resolve(people ? a.loadPeople() : a.loadChapter(key)).then(done,() => done('failed'));
    }
    function waiting(p,key,people = false,entry = false) {
      const result = visit.get(key);
      if (!result) jobs.push(() => load(key,people));
      if (!result || typeof result === 'object') {
        fine(p,people ? '正在載入人物冊…' : '正在翻開這一章…');
      } else {
        fine(p,people ? '人物冊暫時載不到，請再試一次。' :
          entry ? '題目和選項暫時載不到，默想都在下面。' : '這章還沒載入，請再試一次。');
        button(p,'再試一次','retry',key);
      }
    }
    function verse(p,m) {
      if (!m.ready) return fine(p,'這一章不在現在的目錄裡，你的完成紀錄還在。');
      if (!m.loaded) return waiting(p,m.key);
      if (!m.verse) return;
      const quote = put(p,'blockquote',null,'jh-quote');
      put(quote,'div',m.verse,'jh-select');
      if (m.verseRef) put(quote,'footer',m.verseRef,'jh-ref');
    }
    function selector(p,i,label,trail) {
      const wrap = put(p,'label',null,'jh-pick','pick:' + i);
      put(wrap,'span',label);
      const s = put(wrap,'select',null,'','select:' + i);
      if (!s.jhBound) {
        s.jhBound = true;
        bindSelect(s,i);
      }
      put(s,'option','選一章讀過的','','empty').value = '';
      for (const c of trail) {
        const o = put(s,'option',joined(c.full,c.date),'','option:' + i + ':' + c.key);
        o.value = c.key;
        o.disabled = c.key === current.pair[1-i];
      }
      if (s.value !== current.pair[i]) s.value = current.pair[i];
    }
    function bindSelect(s,i) {
      s.addEventListener('change',() => {
        if (!active() || !paper.contains(s)) return;
        if (!s.value || s.value !== current.pair[1-i]) {
          const old = current.pair[i];
          if (old !== s.value) visit.delete(old);
          current.pair[i] = s.value;
        }
        update();
      });
    }
    function history(t) {
      const trail = a.trail();
      if (!trail) return;
      heading(paper,'一路走來','累積 ' + t.days + ' 天・' + t.chapters + ' 章・走完 ' + t.books + ' 卷');
      if (trail.length > 1) {
        const d = put(paper,'details',null,'','parallel');
        put(d,'summary','自己挑兩頁並讀');
        current.pair ||= ['',''];
        selector(d,0,'第一頁',trail);
        selector(d,1,'第二頁',trail);
        for (const key of current.pair) if (key) {
          const m = a.memory(key);
          if (!m) return;
          const side = block(d,'','side:' + key);
          verse(side,m);
          review(side,key,'parallel:' + key);
        }
      }
      diaryLink(paper,t);
      row(paper,'書卷進度','從卷名找章節','books');
      put(paper,'h2','走過的日子');
      if (!trail.length) fine(paper,'完成第一章後，這裡會多一頁。');
      for (const c of trail) row(paper,c.full,c.date || '沒有記下日期','memory',c.key);
      button(paper,'打開月曆補讀','calendar');
    }
    function memory(t,key) {
      const m = a.memory(key);
      if (!m) return;
      const scene = m.ready && art.forChapter(key,{ label:m.label,verseRef:m.verseRef });
      const painted = scene && !scene.generic;
      const spread = block(paper,painted ? 'jh-spread' : '');
      const left = block(spread);
      heading(left,m.full,!m.done ? '還沒讀的一章' : m.date ? '回顧・完成於 ' + m.date : '回顧・已完成');
      if (painted) {
        const w = a.worn();
        if (!w) return;
        const frame = block(left,'jh-scene');
        frame.replaceChildren(art.paint(scene,w));
        const main = frame.querySelector('.panorama');
        if (main) main.onerror = () => {
          if (!frame.contains(main)) return;
          frame.remove();
          spread.className = '';
        };
      }
      const p = block(spread);
      if (m.done) {
        const stamp = art.stamp(key,m.index);
        stamp.onerror = () => stamp.remove();
        block(p,'jh-seal').replaceChildren(stamp);
      }
      verse(p,m);
      if (m.items.length) kicker(p,'這一章的裝備');
      for (const i of m.items) {
        const row = block(p,'jh-gear',i.id);
        jewel(row,i);
        const copy = block(row);
        put(copy,'strong',i.name);
        source(copy,i);
      }
      if (m.ready) {
        button(p,m.done ? '重新閱讀' : '閱讀這一章','read',key,'jh-main');
        if (m.done) fine(p,'打開閱讀頁，再讀一次經文和導讀。');
      }
      if (m.diary && !t.isGuest) button(p,'打開這篇日記','diary',key);
      if (m.prev || m.next) {
        const pair = block(p,'jh-pair');
        for (const [c,label] of [[m.prev,'上一站'],[m.next,'下一站']]) {
          if (c) button(pair,label,'memory',c.key).setAttribute('aria-label',label + '，' + c.full);
          else put(pair,'span','');
        }
      }
      button(p,'回到旅程','return','history');
      button(p,'回首頁','home');
    }
    function books() {
      const list = a.books();
      if (!list) return;
      heading(paper,'書卷進度');
      for (const b of list) row(paper,b.name,(b.complete ? '已走完・' : b.done + ' / ') + b.total + ' 章','volume',b.key);
      button(paper,'回到旅程','back');
    }
    function volume(key) {
      const b = a.volume(key);
      if (!b) return active() && back();
      heading(paper,b.name);
      fine(paper,'已完成 ' + b.done + ' / ' + b.total + ' 章');
      button(paper,'書卷介紹','book',key);
      for (const c of b.chapters) {
        const sub = c.done ? c.date || '已完成' : c.ready ? '翻開這一章' : '準備中';
        row(paper,c.full,sub,c.done ? 'memory' : c.ready ? 'read' : null,c.key,'book','chapter:' + c.key);
      }
      button(paper,'回書卷進度','back');
    }
    function people() {
      const data = a.people();
      if (!data && !active()) return;
      heading(paper,'人物冊',data && '遇見 ' + data.met + ' 段');
      if (!data) waiting(paper,'people',true);
      else {
        if (!data.met) fine(paper,'讀到有人物的章節，這裡就會多一段故事。');
        for (const x of data.list) {
          const id = joined(x.who,x.title);
          const d = put(paper,'details',null,'','person:' + id);
          put(d,'summary',id,'','summary:' + id);
          put(d,'p',x.desc);
          if (x.ref) put(d,'div',x.ref,'jh-ref');
          review(d,x.chapter.key,'personReview:' + id);
        }
        fine(paper,data.total > data.met ? '還有 ' + (data.total-data.met) + ' 段，讀到那一章就會遇見。' :
          '現有的 ' + data.total + ' 段都遇見了。');
      }
      button(paper,'回到旅人','back');
    }
    function awards() {
      const data = a.awards();
      if (!data) return;
      heading(paper,'我的成就','已解鎖 ' + data.done + ' / ' + data.total);
      if (!data.done) fine(paper,'完成第一次靈修，就會得到第一項。');
      let group;
      for (const x of data.list) {
        if (group !== x.got) {
          group = x.got;
          put(paper,'h2',group ? '已得到' : '進行中');
          if (group) fine(paper,'點一項，可以重看得到時的畫面。');
        }
        const b = x.got ? button(paper,null,'award',x.key,'jh-badge-row') : block(paper,'jh-badge-row jh-locked',x.key);
        if (x.got) b.setAttribute('aria-label',x.name + '，已得到，點一下重看');
        if (x.hidden) { b.setAttribute('role','group'); b.setAttribute('aria-label','還沒揭曉的金級成就'); }
        put(b,'span',x.hidden ? '❓' : x.emoji);
        const copy = put(b,'span');
        put(copy,'strong',x.hidden ? '???' : x.name);
        put(copy,'small',x.hidden ? '得到時才揭曉' : x.got ? joined('已得到',x.date,x.retired && '舊版紀念') : joined(x.desc,x.progress));
        put(b,'small',({bronze:'銅級',silver:'銀級',gold:'金級'})[x.tier]);
      }
      button(paper,'回到旅人','back');
    }

    function openDiary(key) {
      if (inDiary()) return openEntry(key);
      go('diary',key);
      if (current.page === 'diary') fetchDiary();
    }
    function fetchDiary() {
      const ticket = visit, request = {};
      ticket.set('diary',request);
      current.status = 'loading';
      update();
      const done = status => {
        if (ticket !== visit || ticket.get('diary') !== request || !active()) return;
        current.status = status === 'ok' || status === 'guest' ? status : 'failed';
        update();
        if (status === 'ok' && current.key && visit === ticket) openEntry(current.key);
      };
      Promise.resolve(a.openDiary()).then(done,() => done('failed'));
    }
    function openEntry(key) {
      const ticket = visit, request = {};
      ticket.set('entry',request);
      function done(result) {
        if (visit !== ticket || ticket.get('entry') !== request || !active() || result === undefined || result === 'stale') return;
        if (result === null) {
          if (current.page !== 'diary') returnTo('diary');
          else update();
        } else if (result.key === key) go('entry',key);
      }
      const entry = a.openEntry(key);
      if (entry?.then) entry.then(done,() => done(null));
      else done(entry);
    }
    function bindSearch(input) {
      input.placeholder = '搜尋章節或默想內容';
      input.setAttribute('aria-label',input.placeholder);
      input.value = current.q || '';
      input.addEventListener('input',() => {
        if (!paper.contains(input) || !active()) return;
        current.q = input.value;
        update();
      });
    }
    function login(p) {
      const pair = block(p,'jh-login','login');
      button(pair,'用 LINE 登入','login','line');
      button(pair,'用 Google 登入','login','google');
      fine(p,'LINE 和 Google 是兩份不同的進度，請固定用同一種。','providers');
    }
    function diary() {
      heading(paper,'我的日記');
      const status = current.status;
      if (status === 'guest') {
        fine(paper,'登入後才有日記，訪客寫的默想不會保存。');
        login(paper);
      } else if (status === 'failed') {
        fine(paper,'日記暫時讀不到，請再試一次。');
        button(paper,'再試一次','retryDiary');
      } else {
        const q = current.q || '', data = status === 'ok' && a.diary(q);
        if (!data) fine(paper,'正在翻開日記…');
        else {
          const search = block(paper,'jh-search','filter');
          const input = put(search,'input',null,'','search');
          if (!input.placeholder) bindSearch(input);
          button(search,'×','clear').setAttribute('aria-label','清除搜尋');
          fine(paper,q.trim() ? '找到 ' + data.count + ' 篇，共 ' + data.total + ' 篇' : '共 ' + data.total + ' 篇');
          if (data.waiting) fine(paper,'有 ' + data.waiting + ' 篇還在等上傳，存好後會出現在這裡。');
          if (!data.count && q.trim()) {
            fine(paper,'找不到「' + q.trim() + '」，換個字試試。');
            button(paper,'看全部日記','clear',null,'','all');
          } else if (!data.total && !data.waiting) fine(paper,'還沒有日記。完成靈修時寫下默想，就會收在這裡。');
          for (const group of data.groups) {
            put(paper,'h2',group.book || '其他');
            for (const e of group.items) row(paper,e.full,joined(e.date,e.kept ? e.title : '沒有留下文字'),'entry',e.key,'pen');
          }
        }
      }
      const prev = stack[stack.length - 1].page;
      if (prev === 'traveler' || prev === 'history') button(paper,prev === 'traveler' ? '回到旅人' : '回到旅程','back');
    }
    function section(label,text,cls = 'jh-select') {
      if (!text) return;
      put(paper,'h2',label);
      put(paper,'p',text,cls);
    }
    function entry(key) {
      const e = a.entry(key);
      if (!e) return active() && returnTo('diary');
      heading(paper,e.full,joined(e.date,e.time));
      if (e.ready && !e.loaded) waiting(paper,key,false,true);
      if (e.lines.length) {
        put(paper,'h2','經文對照');
        const sequence = block(paper,'jh-sequence');
        for (const line of e.lines) {
          const p = put(sequence,'p');
          put(p,'span',line.text);
          if (line.ref) put(p,'strong',line.ref);
        }
      } else {
        section('當時的選擇',e.choice?.text);
        section('給你的回應',e.reply);
      }
      section('默想題目',e.prompt);
      section('我的默想',e.text || (!e.kept && '當時寫過默想，但沒有存下文字。'));
      if (e.later) {
        section('後來又存下的一版',e.later);
        fine(paper,'完成之後又存了這一版，兩版都留著。');
      }
      if (e.pending) fine(paper,'還有一版沒存到雲端，連上網會再試。');
      section(e.aiFallback ? '給你的一段話' : 'AI 陪伴',e.ai,'jh-answer jh-select');
      review(paper,key);
      button(paper,'回日記','return','diary');
    }

    let jobs;
    function update() {
      if (!live) return;
      const t = a.traveler();
      if (!t) return;
      if (wear) return wear.update();
      const { page,key } = current;
      bar.children[1].hidden = page === 'settings' || page === 'welcome';
      pages.className = 'jh-pages' + (page === 'calendar' ? ' jh-almanac' : '');
      paper.className = 'jh-paper jh-flow' + (t.isNight ? ' jh-night' : '');
      if (page === 'calendar') {
        calendar ||= window.JourneyCalendar.mount(paper,a,{ read,cancel,home });
        calendar.update();
        return;
      }
      const before = document.activeElement, ticket = visit;
      const focusId = before && paper.contains(before) && before.jhId;
      const draw = drawing(), queue = [];
      jobs = queue;
      put = draw.put;
      switch (page) {
        case 'settings': case 'changelog':
        case 'welcome': case 'guide':
          (page === 'welcome' || page === 'guide' ? window.JourneyGuide : window.JourneySettings).draw(page,{ put,button,row,block,fine,kicker,heading,paper,actions:a,login,
            from:stack[stack.length - 1]?.page });
          break;
        case 'traveler': traveler(t); break;
        case 'history': history(t); break;
        case 'memory': memory(t,key); break;
        case 'bag': case 'item': collection(); break;
        case 'people': people(); break;
        case 'books': books(); break;
        case 'volume': volume(key); break;
        case 'awards': awards(); break;
        case 'diary': diary(); break;
        case 'entry': entry(key); break;
      }
      put = jobs = null;
      if (ticket !== visit) return;
      draw.finish();
      if (focusId && document.activeElement !== before) focus(find(paper,focusId));
      for (const job of queue) if (ticket === visit) job();
    }
    return Object.freeze({ show,update,back,unmount });
  }
  window.JourneyPages = Object.freeze({ version:'1', mount });
})();
