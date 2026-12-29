(() => {
  'use strict';
  if (window.JourneyReading) return;
  let mode = 0;
  const ways = ['翻頁看畫', '快速翻頁', '直接閱讀'];
  function node(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    return el;
  }
  function button(text, fn) {
    const el = node('button', '', text);
    el.type = 'button';
    el.addEventListener('click', fn);
    return el;
  }
  function turn(host, book, read, quick) {
    const art = window.JourneyArt.forChapter(book.key, book);
    const picture = window.JourneyArt.paint(art, book.worn);
    const sheet = node('div','jh-sheet'), face = node('div','jh-face');
    if (!art.generic) face.append(node('small','',book.label));
    face.append(node('strong','',art.title));
    if (art.look) face.append(node('p','',art.look));
    const canvas = node('canvas','jh-curl');
    sheet.append(picture, face, canvas);
    const initial = '左滑翻頁，拖動滑桿可停在半途。';
    const hint = node('p','jh-hint',initial);
    hint.setAttribute('aria-live','polite');
    const rail = node('div','jh-rail'), slider = node('input','');
    slider.type = 'range';
    slider.min = 0;
    slider.max = 1000;
    slider.setAttribute('aria-label','拖動翻頁，放手暫停');
    let p = 0, phase, timer, raf, grab, disposed, flip, folio;
    const blocked = () => document.hidden || host.closest('[inert]');
    function halt() {
      clearTimeout(timer);
      if (raf != null) window.cancelAnimationFrame(raf);
      raf = null;
      flip?.cancel();
      flip = null;
    }
    function show(value) {
      p = Math.max(0, Math.min(1,value));
      slider.value = Math.round(p * 1000);
      undo.hidden = p === 0;
      folio?.render(p);
    }
    function pause() {
      if (disposed) return;
      halt();
      phase = 'paused';
      main.textContent = ways[0];
      hint.textContent = p ? '書頁已停下。輕點繼續，或向右翻回。' : initial;
    }
    function hold() {
      halt();
      phase = 'held';
      main.textContent = '翻回扉頁';
      hint.textContent = '已停在章畫，按「直接閱讀」繼續。';
    }
    const images = [...picture.querySelectorAll('img')];
    const bases = images.filter(i => ['panorama','panel'].includes(i.className));
    function reveal() {
      if (disposed || phase !== 'waiting') return;
      if (blocked()) return hold();
      if (bases.some(i => !i.naturalWidth)) return read();
      halt();
      phase = 'art';
      main.textContent = '停留看畫';
      hint.textContent = '稍後會進入閱讀。想多看一會兒，按「停留看畫」。';
      timer = setTimeout(() => {
        if (!disposed && phase === 'art') blocked() ? hold() : read();
      },4200);
    }
    function ready() {
      if (disposed || quick) return;
      if (phase === 'waiting' && images.every(i => i.complete)) reveal();
      else if (phase === 'paused' && bases.some(i => i.complete && !i.naturalWidth))
        hint.textContent = '章畫未能載入，仍可翻頁或直接閱讀。';
    }
    function cross() {
      if (disposed) return;
      halt();
      show(1);
      phase = 'waiting';
      main.textContent = '暫停翻頁';
      hint.textContent = '正在展開章畫，也可以直接閱讀。';
      timer = setTimeout(reveal,2400);
      ready();
    }
    function animate(to, duration = 1080) {
      if (disposed || blocked()) return;
      halt();
      phase = 'moving';
      main.textContent = '暫停翻頁';
      const start = performance.now(), from = p;
      function step(now) {
        if (disposed || phase !== 'moving') return;
        if (blocked()) return pause();
        const t = Math.min(1,Math.max(0,(now-start) / (duration * Math.max(.25,Math.abs(to-from)))));
        show(from+(to-from)*t*t*(3-2*t));
        if (t < 1) raf = window.requestAnimationFrame(step);
        else if (to) cross();
        else pause();
      }
      if (window.requestAnimationFrame) raf = window.requestAnimationFrame(step);
      else step(start+duration);
    }
    function toggle() {
      if (disposed) return;
      if (phase === 'art') hold();
      else if (phase === 'held') animate(0);
      else if (phase === 'paused') animate(1);
      else pause();
    }
    const main = button(ways[0],toggle), undo = button('向右翻回',() => animate(0));
    rail.append(main, undo, button(ways[2],() => { if (!disposed) read(); }));
    host.append(sheet);
    if (art.generic || art.plate === 'home-2')
      host.append(node('p','jh-caption',art.generic ? art.alt : '現代情境改編'));
    host.append(slider,rail,hint);
    function suspend() {
      if (disposed) return;
      if (quick) {
        flip?.pause();
        clearTimeout(timer);
      } else if (phase === 'art') hold();
      else if (phase !== 'held') pause();
    }
    function resume() {
      if (!quick || disposed || blocked()) return;
      flip?.play();
      clearTimeout(timer);
      timer = setTimeout(() => { if (!disposed && !blocked()) read(); },615);
    }
    function arrow(e) {
      if (disposed || blocked() || e.target === slider) return;
      if (e.key === 'ArrowRight') animate(1);
      if (e.key === 'ArrowLeft') animate(0);
    }
    if (!quick) host.addEventListener('keydown',arrow);
    const visibility = () => document.hidden ? suspend() : resume();
    document.addEventListener('visibilitychange',visibility);
    if (quick) {
      main.hidden = slider.hidden = undo.hidden = hint.hidden = true;
      flip = face.animate?.([0,-12,-163].map((deg,i) => ({
        transform: 'perspective(1400px) rotateY(' + deg + 'deg)', offset: [0,.12,1][i]
      })), { duration:540, fill:'both', easing:'cubic-bezier(.65,0,.35,1)' });
      resume();
    } else {
      folio = createFolio(sheet,face,canvas);
      show(0);
      pause();
      for (const img of images) {
        img.addEventListener('load',ready);
        img.addEventListener('error',ready);
      }
      ready();
      slider.addEventListener('input',() => { show(slider.value/1000); pause(); });
      slider.addEventListener('change',() => { if (p >= .99) cross(); });
      sheet.addEventListener('pointerdown',e => {
        if (disposed || e.isPrimary === false || e.button > 0) return;
        grab = { x:e.clientX, id:e.pointerId, p, at:performance.now() };
        halt();
        sheet.setPointerCapture?.(e.pointerId);
      });
      sheet.addEventListener('pointermove',e => {
        if (!grab || grab.id !== e.pointerId) return;
        const dx = grab.x-e.clientX;
        if (Math.abs(dx) < 5 && !grab.moved) return;
        grab.moved = true;
        show(grab.p+dx/(sheet.clientWidth*.76));
        pause();
      });
      sheet.addEventListener('pointercancel',() => { grab = null; pause(); });
      sheet.addEventListener('pointerup',e => {
        if (!grab || grab.id !== e.pointerId) return;
        const g = grab, dx = g.x-e.clientX;
        grab = null;
        if (!g.moved) return toggle();
        if (p === 1 || p === 0 || (performance.now()-g.at < 300 && Math.abs(dx) >= 32))
          animate(dx > 0 ? 1 : 0,550);
      });
    }
    return { suspend, resume, stop() {
      disposed = true;
      grab = null;
      halt();
      folio?.dispose();
      host.removeEventListener('keydown',arrow);
      document.removeEventListener('visibilitychange',visibility);
    } };
  }
  // 捲邊寬度由翻過的弧長決定，半途停止時保留同一個截面。
  function createFolio(layer,face,canvas){
   let ctx=null
   try{ctx=canvas.getContext('2d')}catch{}
   let progress=0
   function measure(){
    if(!ctx)return
    const d=Math.min(window.devicePixelRatio||1,2)
    canvas.width=Math.max(1,Math.round(layer.clientWidth*d))
    canvas.height=Math.max(1,Math.round(layer.clientHeight*d))
    render(progress)
   }
   const ro=typeof ResizeObserver==='function'?new ResizeObserver(measure):null
   if(ro)ro.observe(layer)
   else window.addEventListener('resize',measure)
   measure()
   function render(p){
    progress=p
    if(!ctx){face.style.clipPath='inset(0 '+(p*100)+'% 0 0)';return}
    const w=canvas.width,h=canvas.height
    ctx.clearRect(0,0,w,h)
    const lift=Math.sin(Math.PI*p),r=lift*w*.085,crease=w*(1-p),arc=Math.min(w-crease,Math.PI*r)
    const edge=crease+r*Math.sin(arc/(r||1))
    const turn=arc>r*Math.PI/2?crease+r:edge
    const start=edge-Math.max(0,w-crease-arc)
    face.style.clipPath='inset(0 '+(100*(1-turn/w))+'% 0 0)'
    if(p<=.001||p>=.999)return
    const slope=.037*lift*w
    ctx.save();ctx.transform(1,0,-2*slope/h,1,slope,0)
    function band(x,y,stops){
     if(y-x<.1)return
     const grad=ctx.createLinearGradient(x,0,y,0)
     for(const [t,col] of stops)grad.addColorStop(t,col)
     ctx.fillStyle=grad;ctx.fillRect(x,-1,y-x,h+2)
    }
    band(start-.09*w*lift,start,[[0,'#11090200'],[1,'#11090268']])
    band(turn-slope,turn+.11*w*lift,[[0,'#1d0a028c'],[1,'#1d0a0200']])
    band(start,turn,[[0,'#c69b64'],[.02,'#fbe9c1'],[.66,'#f7dfad'],[.84,'#ffefcd'],[1,'#a87947']])
    if(turn-start>w*.08){
     ctx.strokeStyle='#a67844';ctx.lineWidth=Math.max(1,w*.002)
     const u=start+w*.026
     ctx.beginPath();ctx.moveTo(turn,h*.03);ctx.lineTo(u,h*.03);ctx.lineTo(u,h*.97);ctx.lineTo(turn,h*.97);ctx.stroke()
     ctx.fillStyle='#a77544';for(const y of [.03,.97]){ctx.save();ctx.translate(u,y*h);ctx.rotate(Math.PI/4);ctx.fillRect(-w*.009,-w*.009,w*.018,w*.018);ctx.restore()}
    }
    ctx.restore()
   }
   return {render,dispose(){ro?.disconnect();window.removeEventListener('resize',measure)}}
  }

  function mount(host, book, actions) {
    const root = node('section','jh-root jh-reading');
    const bar = node('header','jh-reader-bar'), body = node('div','jh-pages');
    const stage = node('div','jh-stage'), settings = node('label','jh-method','怎麼翻開這一章：');
    const select = node('select','');
    ways.forEach(name => select.append(node('option','',name)));
    select.selectedIndex = mode;
    settings.append(select);
    let alive = true, reading = false, page, text, notes, title;
    const back = () => { if (alive) actions.leaveReading(); };
    function dialog(fn) {
      page?.suspend();
      fn();
    }
    const shell = host.parentElement || host;
    const observer = new MutationObserver(() => { if (!shell.inert) page?.resume(); });
    observer.observe(shell,{ attributes:true, attributeFilter:['inert'] });
    const prev = button('返回',back);
    bar.append(prev,button('字級',() => dialog(actions.openFontSize)),button('求助',() => dialog(actions.openFeedback)));
    root.append(bar,body);
    body.append(stage,settings);
    host.append(root);
    prev.focus({ preventScroll:true });
    function mood() {
      if (book.done || notes) return;
      notes = node('section','jh-notes');
      title = node('h3','','今天的心情（選填）');
      title.tabIndex = -1;
      notes.append(title,node('p','',book.isGuest ?
        '訪客的心情不會存下來；選看 AI 陪伴時會一起送出。先不說就不送。' :
        '完成後會存進這一章的紀錄；選看 AI 陪伴時也會一起送出。先不說，就不存也不送。'));
      const values = [...book.mood.options,null];
      let current = book.mood.value;
      const buttons = values.map(value => button(value || '先不說',() => {
        if (!alive || book.done) return;
        current = value === current ? null : value;
        actions.setMood(current);
        sync();
      }));
      function sync() {
        buttons.forEach((b,i) => b.setAttribute('aria-pressed',String(values[i] === current)));
      }
      sync();
      notes.append(...buttons);
      body.append(notes);
    }
    async function read() {
      if (!alive || reading) return;
      reading = true;
      if (stage.contains(document.activeElement)) prev.focus({preventScroll:true});
      page?.stop();
      page = null;
      const target = node('div','jh-reader');
      const warning = node('p','jh-warning','離開後頁面可能重新載入，還沒存下的默想會消失。');
      stage.replaceChildren(warning,target);
      if (!host.dataset.resume) window.scrollTo({top:0,behavior:'instant'});
      const frame = {
        host:target, close:back, proceed:() => alive && actions.nextStep(),
        gone:() => { if (alive) actions.leaveReading('external'); },
      };
      if (!book.done) frame.openNotes = () => {
        if (!alive || !title || book.done) return;
        title.scrollIntoView({block:'start'});
        title.focus({preventScroll:true});
      };
      let result;
      try { result = await actions.openReader(frame); } catch { result = 'text'; }
      if (!alive) return;
      try {
        if (result !== 'opened') {
          if (['NUM9','NUM20','NUM26'].includes(book.key)) warning.textContent = '圖文版暫時打不開，先用文字讀。';
          else warning.remove();
          text = window.JourneyReadText.mount(target,book,actions);
        }
        mood();
      } catch { actions.leaveReading('external'); }
    }
    function open() {
      if (book.reducedMotion || mode === 2) return read();
      page?.stop();
      stage.replaceChildren();
      page = turn(stage,book,read,mode === 1);
    }
    select.addEventListener('change',() => {
      if (!alive) return;
      mode = select.selectedIndex;
      if (!reading) open();
    });
    function unmount() {
      alive = false;
      observer.disconnect();
      page?.stop();
      text?.unmount();
      root.remove();
    }
    try { if (!host.dataset.resume) open(); } catch (e) { unmount(); throw e; }
    return {
      back, restore:read, unmount,
      update(next) {
        if (!alive) return;
        book = next;
        text?.update(book);
        if (notes) notes.hidden = book.done;
        else if (reading && !book.done && text) mood();
      },
    };
  }
  window.JourneyReading = Object.freeze({ version:'1', mount });
})();
