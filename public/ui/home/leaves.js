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
  function vellum() {
    function draw(parent, tag, attrs) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [name,value] of Object.entries(attrs)) el.setAttribute(name,value);
      parent?.append(el);
      return el;
    }
    const svg = draw(null,'svg',{'class': 'vellum', 'aria-hidden': 'true', 'viewBox': '0 0 400 400', 'fill': 'none', 'stroke': 'currentColor'});
    const defs = draw(svg,'defs',{});
    const etch = draw(defs,'pattern',{'id': 'jh-etch', 'width': '4', 'height': '5', 'patternUnits': 'userSpaceOnUse', 'patternTransform': 'rotate(34)'});
    draw(etch,'path',{'d': 'M1 0V5', 'stroke': '#855029', 'opacity': '.6'});
    const hills = draw(defs,'linearGradient',{'id': 'jh-hills', 'x2': '0%', 'y2': '100%'});
    draw(hills,'stop',{'stop-color': '#c7904d'});
    draw(hills,'stop',{'offset': '1', 'stop-color': '#edd2a0'});
    const glow = draw(defs,'radialGradient',{'id': 'jh-skyGlow'});
    draw(glow,'stop',{'stop-color': '#f6b344', 'stop-opacity': '.44'});
    draw(glow,'stop',{'offset': '1', 'stop-color': '#efaa45', 'stop-opacity': '0'});
    draw(svg,'path',{'d': 'M12 12H388V388H12Z', 'stroke-width': '1.3'});
    draw(svg,'path',{'d': 'M16 29 29 16H371L384 29V371L371 384H29L16 371Z', 'opacity': '.75'});
    for (const angle of [0,90,180,270]) {
      const corner = draw(svg,'g',{transform:'rotate('+angle+' 200 200)'});
      draw(corner,'path',{d:'M16 58V29L29 16H58M22 43V33L33 22H43M26 26l9 9m-3-6 13-2-7 6m-9-1-2 13 6-7'});
      draw(corner,'path',{fill:'currentColor',d:'M36 36l8 3 4 9-9-4z'});
    }
    const rose = draw(svg,'g',{'class': 'rose', 'transform': 'translate(200 75)'});
    draw(rose,'path',{'d': 'M-104 0h65m78 0h65M-80 -3h33m94 0h33', 'opacity': '.7'});
    draw(rose,'path',{'fill': 'currentColor', 'd': 'm-110 0 6-3v6zM110 0l-6-3v6z'});
    draw(rose,'circle',{'r': '35'});
    draw(rose,'circle',{'r': '26', 'stroke-width': '.6'});
    for (let i=0;i<32;i++) draw(rose,'path',{transform:'rotate('+i*11.25+')',d:'M0 -34v'+(i%4?3:7)});
    const compass = draw(rose,'g',{'fill': '#966225'});
    draw(compass,'path',{'d': 'M-20-20 0-7 20-20 7 0 20 20 0 7-20 20-7 0Z', 'fill': '#ba8444'});
    draw(compass,'path',{'d': 'M0-44 6-6 38 0 6 6 0 44-6 6-38 0-6-6Z', 'fill': '#fff2cc'});
    draw(compass,'path',{'d': 'M0 0V-44L6-6ZM0 0H38L6 6ZM0 0V44L-6 6ZM0 0H-38L-6-6Z', 'fill': '#22514c'});
    draw(compass,'circle',{'r': '4', 'fill': '#b26731'});
    const landInk = draw(svg,'g',{'class': 'landInk', 'stroke-linejoin': 'round'});
    draw(landInk,'ellipse',{'cx': '224', 'cy': '316', 'rx': '114', 'ry': '61', 'fill': 'url(#jh-skyGlow)', 'stroke': 'none'});
    draw(landInk,'circle',{'cx': '224', 'cy': '314', 'r': '20', 'fill': '#e7ae51', 'stroke': '#c28a40'});
    const sky = draw(landInk,'g',{'stroke': '#b8823c', 'stroke-width': '.8'});
    draw(sky,'path',{'d': 'M174 304h35m-70 6h81m24-11h24m-31 5h61m-35 4h24M95 293h29m-40 6h48m157-15h24m-31 4h42'});
    draw(sky,'path',{'d': 'm154 286 6-2 6 3 4-4 6-1m-16-7 4-1 4 2 3-3 5-1m85 20 5-2 4 2 4-3 4 1', 'stroke': '#614531', 'stroke-width': '1.5'});
    draw(landInk,'path',{'fill': '#efcf94', 'd': 'M16 335 70 309 87 314 116 302 133 305 144 299 170 311 181 309 208 320 227 313 254 317 281 306 331 325 384 311V355H16Z'});
    draw(landInk,'path',{'fill': 'url(#jh-hills)', 'd': 'M16 295 35 284 49 289 54 286 79 302 89 300 134 322 159 321 204 336H16ZM223 333 268 319 288 307 303 306 323 290 331 293 348 278 368 293 384 290V342Z'});
    draw(landInk,'path',{'fill': 'url(#jh-etch)', 'stroke': 'none', 'd': 'M16 303 35 284 28 302 40 299 56 313 91 323 120 332H16ZM244 333 288 307 277 319 323 290 301 316 348 278 340 304 367 293 384 301V340Z'});
    draw(landInk,'path',{'d': 'M36 285 53 304 65 307 89 319M54 288 68 301 78 305 90 312M89 301 102 314 121 319M349 280 355 301 360 306M348 281 327 313 312 320M323 292 313 309M138 330h51m-18 4h72m6-4h47', 'stroke-width': '.9'});
    draw(landInk,'path',{'fill': '#cf9955', 'd': 'M16 322Q53 311 100 329T185 339Q155 351 78 349L16 356ZM384 315Q360 316 330 326T242 338L384 363Z'});
    draw(landInk,'path',{'d': 'M16 340Q47 327 95 337T158 343M67 346Q122 349 147 345M287 339Q337 337 384 332M207 337Q159 341 213 348T144 383M227 338Q182 341 232 348T203 383'});
    draw(landInk,'path',{'fill': '#986536', 'd': 'M16 351Q29 340 71 341T161 360L116 371 81 384H29L16 371ZM384 343Q346 333 299 351T234 384H371L384 371Z'});
    draw(landInk,'path',{'stroke': '#f4d392', 'stroke-width': '.9', 'd': 'M21 356Q72 334 148 360M21 362Q78 341 136 361M29 369Q80 349 129 365M43 377Q81 360 103 369M267 373Q345 333 380 348M281 375Q351 343 378 356M289 378Q359 350 381 362M318 378Q366 361 379 369'});
    const tents = draw(landInk,'g',{'stroke': '#71492e', 'fill': '#ffe9b9', 'stroke-width': '1.35'});
    draw(tents,'path',{'d': 'm76 344 22-23 37 5 20 21-48 3Z'});
    draw(tents,'path',{'fill': 'url(#jh-etch)', 'd': 'm98 321 37 5 20 21-39 2Z'});
    draw(tents,'path',{'d': 'm71 347 27-26 20 30m-19-34-1 4-3-5M83 334l-16 8m51 7 5 4m30-7 10 4'});
    draw(tents,'path',{'fill': '#67432a', 'd': 'm93 346 5-25 5 27Z'});
    draw(tents,'path',{'d': 'm278 346 13-14 19 1 12 12-23 3Z'});
    draw(tents,'path',{'fill': '#745038', 'd': 'm288 346 3-14 5 14Z'});
    return svg;
  }
  function turn(host, book, read, quick) {
    const art = window.JourneyArt.forChapter(book.key, book);
    const picture = window.JourneyArt.paint(art, book.worn);
    const sheet = node('div','jh-sheet'), face = node('div','jh-face');
    const ink = node('div','jh-inscription'), rule = node('div','jh-rule');
    rule.setAttribute('aria-hidden','true');
    if (!art.generic) ink.append(node('small','',book.label));
    ink.append(node('strong','',art.title),rule);
    if (art.look) ink.append(node('p','',art.look));
    face.append(vellum(),ink);
    const canvas = node('canvas','jh-curl');
    canvas.setAttribute('aria-hidden','true');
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
      sheet.classList.toggle('jh-spread',p === 1);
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
    const desk = node('div','jh-desk'), slot = node('div','jh-slot'), controls = node('div','jh-controls');
    slot.append(sheet);
    controls.append(slider,rail,hint);
    if (art.generic || art.plate === 'home-2')
      controls.append(node('p','jh-caption',art.generic ? art.alt : '現代情境改編'));
    desk.append(slot,controls);
    host.append(desk);
    function fit() {
      if (disposed || !ink.clientHeight) return;
      face.classList.remove('jh-roomy');
      face.classList.remove('jh-dense');
      const crowded = () => ink.firstElementChild.offsetTop < -1 ||
        ink.lastElementChild.offsetTop + ink.lastElementChild.offsetHeight > ink.clientHeight + 1;
      if (crowded()) face.classList.add('jh-roomy');
      if (crowded()) face.classList.add('jh-dense');
    }
    const sizing = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    sizing?.observe(slot);
    // 標題跟著字級改變，roomy、dense 只調整間距與說明行高。
    sizing?.observe(ink.querySelector('strong'));
    fit();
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
        grab = { x:e.clientX, id:e.pointerId, width:sheet.clientWidth, p, at:performance.now() };
        halt();
        sheet.setPointerCapture?.(e.pointerId);
      });
      sheet.addEventListener('pointermove',e => {
        if (!grab || grab.id !== e.pointerId) return;
        const dx = grab.x-e.clientX;
        if (Math.abs(dx) < 5 && !grab.moved) return;
        grab.moved = true;
        show(grab.p+dx/(grab.width*.76));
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
      sizing?.disconnect();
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
      stage.append(notes);
    }
    async function read() {
      if (!alive || reading) return;
      reading = true;
      root.classList.remove('jh-opening');
      stage.classList.add('jh-paper');
      stage.classList.toggle('jh-night',book.isNight);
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
          if (!book.plain && ['NUM9','NUM20','NUM26'].includes(book.key)) warning.textContent = '圖文版暫時打不開，先用文字讀。';
          else warning.remove();
          text = window.JourneyReadText.mount(target,book,actions);
        }
        mood();
      } catch { actions.leaveReading('external'); }
    }
    function open() {
      if (book.reducedMotion || book.plain || mode === 2) return read();
      page?.stop();
      root.classList.add('jh-opening');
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
