(() => {
  'use strict';
  if (window.JourneyGuide) return;

  const rows = [
    ['今日靈修','首頁中間的開始鈕'],
    ['補讀或看其他日期','首頁 → 月曆補讀'],
    ['衣櫃','我的旅人 → 我的衣櫃（領到裝備就有）'],
    ['徽章、人物冊','我的旅人 → 我的成就、人物冊'],
    ['書卷與成就（書卷進度）','旅程回顧 → 書卷進度'],
    ['靈修日記','旅程回顧 → 我的日記',true],
    ['曠野呼聲','右上角的「求助」（建議也寫在這裡）'],
    ['我的留言','設定 → 我的留言',true],
    ['字體大小、明天約定','設定'],
    ['遊戲說明','設定 → 遊戲說明'],
    ['個人資料','設定 → 個人資料'],
    ['更新公告','設定 → 更新公告'],
    ['登入、登出','設定'],
    ['重置進度','設定 → 重置進度']
  ];

  function draw(page,{put,block,button,heading,kicker,fine,paper,actions,from}) {
    const g = actions.guide();
    if (!g) return;
    const again = '帶我看一遍', compare = '新舊對照表';
    if (page === 'welcome') {
      paper.className += ' jh-welcome';
      const sky = block(paper,'jh-sky'), img = put(sky,'img');
      if (!img.src) {
        img.alt = '';
        img.onerror = () => { sky.hidden = true; };
        img.src = 'img/home/arrival.webp';
      }
      kicker(paper,'旅人帶路');
      heading(paper,g.upgrade ? '畫面換新了' : '一起翻開第一頁');
      if (g.upgrade) {
        put(paper,'p',g.isGuest ? '這個瀏覽器裡的進度還在。' : '走過的路都帶過來了。');
        const line = block(paper,'jh-counts');
        for (const [name,n,unit] of [['累積天數',g.days,'天'],['完成章數',g.chapters,'章'],['裝備',g.items,'件']]) {
          const cell = block(line);
          put(cell,'small',name);
          put(cell,'b',String(n));
          put(cell,'small',unit);
        }
      } else put(paper,'p','等一下到首頁，按中間的開始鈕，讀經文、回應一題，再領裝備。其他地方之後慢慢看。');
      const pair = block(paper,'jh-pair');
      button(pair,g.upgrade ? '看看東西搬到哪' : again,'tour');
      button(pair,'我自己走走','home');
      fine(paper,'之後想再看，到「設定」裡的「遊戲說明」。');
      if (g.upgrade) button(paper,compare,'guide',null,'jh-link');
      return;
    }

    heading(paper,'遊戲說明');
    for (const text of ['先讀當天的經文，再來這裡。','回應一題，排列和配對的題目可以跳過。默想寫不寫都可以。',
      '最後按「領取裝備」，這一章就完成了。','中間隔幾天也沒關係，想補的時候，到首頁的「月曆補讀」。']) put(paper,'p',text);
    button(paper,again,'tour');
    const end = () => {
      button(paper,from === 'settings' ? '回設定' : '返回','back');
      fine(paper,'經文取自《新標點和合本》（神版），版權由香港聖經公會代理。');
    };
    if (!g.upgrade) return end();   // 新玩家沒用過舊首頁，不放對照表
    put(paper,'h2',compare);
    function part(parent,tag,role,text) {
      const el = put(parent,tag,text);
      el.setAttribute('role',role);
      return el;
    }
    const table = part(block(paper,'jh-map-table'),'table','table');
    const head = part(part(table,'thead','rowgroup'),'tr','row');
    for (const text of ['以前','現在']) part(head,'th','columnheader',text).setAttribute('scope','col');
    const body = part(table,'tbody','rowgroup');
    for (const [old,now,member] of rows) {
      if (member && g.isGuest) continue;
      const tr = part(body,'tr','row');
      part(tr,'th','rowheader',old).setAttribute('scope','row');
      part(tr,'td','cell',now);
    }
    end();
  }

  const clamp = (n,min,max) => Math.max(min,Math.min(n,max));
  function place(r,w,h,height,width,top,bottom,min = 0) {
    const side = w >= 560 && h <= 620 && w > h;
    const mid = r.left + r.width/2, end = h-bottom;
    const left = side ? (mid < w/2 ? w-width-12 : 12) : clamp(mid-width/2,12,w-width-12);
    const clear = side && (left >= r.right+10 || left+width <= r.left-10);
    const above = r.top-top >= end-r.bottom;
    const room = clear ? end-top : (above ? r.top-top : end-r.bottom)-20;
    const size = Math.max(min,Math.min(height,h*.6));
    const limit = clamp(room,min,size);
    const shift = clear || room >= size ? 0 : size-room;
    const scroll = clamp(above ? -shift : shift,r.bottom-end+10,r.top-top-10);
    const y = clear ? (top+end-limit)/2 : above ? r.top-20-limit : r.bottom+20;
    return {left,y:clamp(y,Math.min(top,end-limit),end-limit),limit,scroll,tip:clamp(mid-left,22,width-22),above};
  }

  function tour(host,opts) {
    const steps = [
      ['start','開始靈修','每天的經文從這裡翻開。讀過的章，也從這裡重讀。'],
      ['calendar','月曆補讀','想補讀，或看其他日期，從這裡選。'],
      ['history','旅程回顧',opts.isGuest ? '讀過的章和書卷進度都在這裡。' : '讀過的章、日記和書卷進度都在這裡。'],
      ['traveler','我的旅人','看穿搭和收藏，成就、人物冊也在這裡。']
    ];
    function add(p,tag,text) {
      const el = document.createElement(tag);
      if (text) el.textContent = text;
      p.append(el);
      return el;
    }
    const root = add(host,'section'), card = add(root,'div'), words = add(card,'div');
    root.className = 'jh-root jh-reading jh-tour';
    card.tabIndex = -1;
    card.setAttribute('role','group');
    const line = add(words,'div'), img = add(line,'img');
    img.alt = '';
    img.src = 'img/home/avatar.webp';
    const title = add(line,'b'), count = add(line,'small'), copy = add(words,'p');
    const buttons = add(card,'div');
    const skip = add(buttons,'button','略過'), prev = add(buttons,'button','上一處'), next = add(buttons,'button');
    for (const b of buttons.children) b.type = 'button';
    let closed, paused, target, frame, step, observer, turn, width = window.innerWidth;
    const rect = n => n.getBoundingClientRect();
    function clear() {
      target?.classList.remove('jh-point');
      target = null;
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    }
    function close() {
      if (closed) return;
      closed = true;
      clear();
      observer?.disconnect();
      window.removeEventListener('resize',queue);
      window.removeEventListener('orientationchange',queue);
      window.removeEventListener('scroll',queue);
      document.removeEventListener('keydown',key);
      skip.onclick = prev.onclick = next.onclick = null;
      root.remove();
    }
    function end() {
      if (closed || paused) return;
      close();
      opts.end();
    }
    function key(e) {
      if (!paused && !closed && e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault();
        end();
      }
    }
    function queue(e) {
      if (e?.type === 'orientationchange') turn = true;
      if (!closed && !paused && !frame) frame = window.requestAnimationFrame(() => {
        frame = 0;
        render();
      });
    }
    function render(move = 0,{resume,restore} = {}) {
      if (closed || paused) return;
      const available = steps.flatMap(([act],i) => {
        const el = host.querySelector('[data-act="'+act+'"]');
        return el && rect(el).width && rect(el).height ? [{el,i}] : [];
      });
      if (!available.length) { close(); opts.cancel(); return; }
      let index = available.findIndex(x => x.i >= (step ?? 0));
      if (index < 0) index = available.length-1;
      if (available[index].i === step) index += move;
      if (index === available.length) return end();
      const {el,i} = available[Math.max(0,index)];
      const first = step == null, changed = step !== i, scrollTop = changed ? 0 : words.scrollTop;
      const align = resume || changed || turn || width !== window.innerWidth;
      turn = false;
      width = window.innerWidth;
      step = i;
      if (target !== el) {
        clear();
        target = el;
        target.classList.add('jh-point');
      }
      const {night} = opts.look();
      card.className = 'jh-paper' + (night ? ' jh-night' : '');
      const label = '第 '+(index+1)+'／'+available.length+' 處';
      if (changed || count.textContent !== label) {
        title.textContent = steps[i][1];
        count.textContent = label;
        copy.textContent = steps[i][2];
        card.setAttribute('aria-label',[count,title,copy].map(n => n.textContent).join(' '));
        prev.hidden = index === 0;
        next.textContent = index === available.length-1 ? '完成' : '下一處';
      }
      const bar = host.querySelector('.jh-bar');
      const style = card.style;
      style.maxHeight = '';
      const locate = () => place(rect(el),window.innerWidth,window.innerHeight,card.offsetHeight,card.offsetWidth,
        (bar ? rect(bar).bottom : 0)+6,parseFloat(window.getComputedStyle(root).paddingBottom)+6,
        parseFloat(window.getComputedStyle(card).minHeight) || 0);
      let pos = locate();
      if (align && Math.abs(pos.scroll) > 1) {
        window.scrollBy({top:pos.scroll,behavior:'instant'});
        pos = locate();
      }
      root.classList.toggle('jh-above',pos.above);
      style.setProperty('--jh-tip',pos.tip+'px');
      style.left = pos.left+'px';
      style.top = pos.y+'px';
      style.maxHeight = pos.limit+'px';
      words.scrollTop = scrollTop;
      if (resume || move || first || restore) card.focus({preventScroll:true});
    }
    function pause(on) {
      if (closed || !!paused === on) return;
      paused = root.hidden = on;
      if (on) clear();
      else render(0,{resume:true});
    }
    skip.onclick = end;
    prev.onclick = () => render(-1);
    next.onclick = () => render(1);
    document.addEventListener('keydown',key);
    window.addEventListener('resize',queue);
    window.addEventListener('orientationchange',queue);
    window.addEventListener('scroll',queue);
    if (window.ResizeObserver) {
      observer = new window.ResizeObserver(queue);
      observer.observe(host);
      observer.observe(card);
    }
    render();
    return Object.freeze({update:() => render(0,{restore:document.activeElement === card}),pause,close});
  }

  window.JourneyGuide = Object.freeze({version:'1',draw,tour});
})();
