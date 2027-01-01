'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {gzipSync} = require('node:zlib');
const source = file => readFileSync('ui/home/'+file,'utf8');
const names = ['start','calendar','history','traveler'];
const box = (left,top,width,height) => ({left,top,width,height,right:left+width,bottom:top+height});

function setup() {
  const listeners = new Map(), frames = new Map(), observed = new Set(), scroll = [];
  const events = {
    addEventListener(type,fn) {
      if (!listeners.has(type)) listeners.set(type,new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type,fn) {
      const set = listeners.get(type);
      if (set?.delete(fn) && !set.size) listeners.delete(type);
    }
  };
  const document = {...events,createElement:tag => new Element(tag)};
  class Element {
    constructor(tag) {
      this.tag = tag;
      this.children = [];
      this.attrs = {};
      this.classList = new Set();
      this.classList.remove = name => this.classList.delete(name);
      this.classList.toggle = (name,on) => on ? this.classList.add(name) : this.classList.delete(name);
      this.style = {setProperty(k,v) { this[k] = v; }};
      this.scrollTop = 0;
      this.text = '';
      this.offsetHeight = 252;
      this.offsetWidth = 296;
    }
    append(n) { n.remove(); this.children.push(n); n.parent = this; }
    remove() {
      if (!this.parent) return;
      this.parent.children.splice(this.parent.children.indexOf(this),1);
      this.parent = null;
    }
    replaceChildren() { for (const n of [...this.children]) n.remove(); this.text = ''; }
    setAttribute(k,v) { this.attrs[k] = String(v); }
    addEventListener(k,fn) { this['on'+k] = fn; }
    contains(n) { return n === this || this.children.some(c => c.contains(n)); }
    all() { return [this,...this.children.flatMap(n => n.all())]; }
    querySelector(q) {
      return this.all().find(n => q === '.jh-bar' ? n.tag === 'header' : n.act && q === '[data-act="'+n.act+'"]');
    }
    get textContent() { return this.text+this.children.map(n => n.textContent).join(''); }
    set textContent(v) { this.replaceChildren(); this.text = String(v); }
    getBoundingClientRect() { return this.rect; }
    focus(opts) { assert.equal(opts.preventScroll,true); document.activeElement = this; }
    click() { this.focus({preventScroll:true}); this.onclick(); }
  }
  let observer, id = 0;
  const window = {...events,innerWidth:320,innerHeight:568,scrollY:0,scrollTo() {},
    getComputedStyle:() => ({paddingBottom:'0px',minHeight:'152px'}),
    scrollBy(o) { assert.equal(o.behavior,'instant'); scroll.push(o.top); },
    requestAnimationFrame(fn) { frames.set(++id,fn); return id; },
    cancelAnimationFrame(i) { frames.delete(i); },
    ResizeObserver:class {
      constructor(fn) { observer = fn; }
      observe(n) { observed.add(n); }
      disconnect() { observed.clear(); }
    }
  };
  for (const file of ['settings','pages','guide']) runInNewContext(source(file+'.js'),{window,document});
  const host = new Element('main');
  function emit(type,event) { for (const fn of listeners.get(type) || []) fn({type,...event}); }
  function flush() { for (const [i,fn] of frames) { frames.delete(i); fn(); } }
  return {window,document,host,frames,listeners,observed,scroll,emit,flush,resize:() => observer([])};
}

function page(start,guide,overrides) {
  const {host,window,document} = setup(), calls = [];
  const actions = {
    traveler:() => ({}),settings:() => ({show:{},fixed:{}}),guide:() => guide,
    home:() => calls.push('home'),tour:() => calls.push('tour'),
    openGuide:show => { calls.push('open'); return show(); },...overrides
  };
  const ui = window.JourneyPages.mount(host,actions,start);
  ui.update();
  ui.show();
  const all = tag => host.all().filter(n => n.tag === tag);
  const button = text => all('button').findLast(b => b.textContent.startsWith(text));
  return {host,ui,calls,document,all,button};
}

for (const [upgrade,isGuest,title,copy] of [
  [true,false,'畫面換新了','走過的路都帶過來了。'],
  [true,true,'畫面換新了','這個瀏覽器裡的進度還在。'],
  [false,true,'一起翻開第一頁','等一下到首頁，按中間的開始鈕，讀經文、回應一題，再領裝備。其他地方之後慢慢看。']
]) test('welcome upgrade='+upgrade+' guest='+isGuest,() => {
  const x = page('welcome',Object.freeze({upgrade,isGuest,days:365,chapters:81,items:12}));
  const h = x.all('h1')[0], img = x.all('img')[0];
  assert.equal(x.document.activeElement,h);
  assert.equal(h.textContent,title);
  assert.equal(x.all('p')[0].textContent,copy);
  assert.equal(x.button('字級').hidden,true);
  assert.equal(img.alt,'');
  assert.equal(img.src,'img/home/arrival.webp');
  img.onerror();
  assert.equal(img.parent.className,'jh-sky');
  assert.equal(img.parent.hidden,true);
  assert.equal(!!x.button('新舊對照表'),upgrade);
  if (upgrade) assert.match(x.host.textContent,/累積天數365天完成章數81章裝備12件/);
  else assert.doesNotMatch(x.host.textContent,/換新|[0-9]|新舊對照表/);
  const tour = x.button(upgrade ? '看看東西搬到哪' : '帶我看一遍');
  for (const b of [tour,x.button('我自己走走')]) assert.equal(b.attrs['aria-pressed'],undefined);
  tour.click();
  x.button('我自己走走').click();
  x.button('返回').click();
  assert.deepEqual(x.calls,['tour','home','home']);
});

test('invalid guide draws no content',() => {
  for (const name of ['welcome','guide']) {
    const x = page(name,null);
    for (const tag of ['h1','p','table','img']) assert.equal(x.all(tag).length,0);
  }
});

for (const isGuest of [true,false]) test('comparison roles and welcome return, guest='+isGuest,() => {
  const x = page('welcome',{upgrade:true,isGuest});
  x.button('新舊對照表').click();
  assert.deepEqual(x.calls,[]);
  assert.equal(x.all('h1')[0].textContent,'遊戲說明');
  assert.equal(x.all('p').length,5);   // 四段說明＋譯本標示
  assert.equal(x.all('table')[0].attrs.role,'table');
  assert.equal(x.all('tr').length,isGuest ? 13 : 15);
  for (const tr of x.all('tr')) {
    assert.equal(tr.attrs.role,'row');
    assert.equal(tr.parent.attrs.role,'rowgroup');
    const [a,b] = tr.children;
    if (tr.parent.tag === 'thead') {
      for (const n of [a,b]) assert.deepEqual(n.attrs,{role:'columnheader',scope:'col'});
    } else {
      assert.deepEqual(a.attrs,{role:'rowheader',scope:'row'});
      assert.equal(b.attrs.role,'cell');
    }
  }
  for (const word of ['日記','留言']) assert.equal(x.host.textContent.includes(word),!isGuest);
  x.button('返回').click();
  assert.equal(x.all('h1')[0].textContent,'畫面換新了');
});

test('沒用過舊首頁的人：遊戲說明不放新舊對照表，譯本標示還在',() => {
  const x = page('guide',Object.freeze({upgrade:false,isGuest:true}));
  assert.equal(x.all('table').length,0);
  assert.doesNotMatch(x.host.textContent,/新舊對照|以前/);
  assert.match(x.host.textContent,/帶我看一遍.*返回經文取自《新標點和合本》/);
});
test('settings opens once and returns to the guide row',() => {
  let show;
  const x = page('settings',{}, {openGuide:fn => { show = fn; }});
  const b = x.button('遊戲說明');
  assert.match(b.className,/jh-book/);
  assert.match(x.host.textContent,/遊戲說明怎麼玩、東西在哪裡更新公告/);
  b.click();
  assert.equal(show(),true);
  assert.equal(show(),false);
  x.button('回設定').click();
  assert.equal(x.document.activeElement,x.button('遊戲說明'));
});

test('failed load and late show leave the current page alone',() => {
  let show;
  const x = page('settings',{}, {openGuide:fn => { show = fn; return false; }});
  x.button('遊戲說明').click();
  assert.equal(x.all('h1')[0].textContent,'設定');
  x.ui.unmount();
  assert.equal(show(),false);
  assert.equal(x.host.children.length,0);
});

function tour({guest=false,missing=[],zero=[],size=[320,568],onEnd}={}) {
  const x = setup(), {window,host,document} = x;
  [window.innerWidth,window.innerHeight] = size;
  const bar = document.createElement('header');
  bar.rect = box(0,0,size[0],76);
  host.append(bar);
  const targets = {}, calls = [], look = {night:false,calm:true};
  function add(name) {
    const n = document.createElement('button');
    n.act = name;
    n.rect = box(60,300,zero.includes(name) ? 0 : 120,50);
    n.onclick = () => calls.push(name);
    targets[name] = n;
    host.append(n);
    return n;
  }
  for (const name of names) if (!missing.includes(name)) add(name);
  function finish(reason) {
    assert.equal(host.children.some(n => n.tag === 'section'),false);
    assert.equal(x.observed.size+x.frames.size+x.listeners.size,0);
    calls.push(reason);
    if (reason === 'end') onEnd?.();
  }
  const api = window.JourneyGuide.tour(host,{isGuest:guest,look:() => look,
    end:() => finish('end'),cancel:() => finish('cancel')});
  const root = host.children.find(n => n.tag === 'section'), card = root?.children[0];
  const [words,buttons] = card?.children || [], [skip,prev,next] = buttons?.children || [];
  return {...x,api,root,card,words,skip,prev,next,targets,add,calls,look};
}

test('calm first focus and all four accessible steps, previous and finish',() => {
  const x = tour();
  assert.equal(x.root.style.visibility,undefined);
  assert.doesNotMatch(source('guide.js'),/visibility/);
  assert.equal(x.card.tabIndex,-1);
  assert.equal(x.card.attrs.role,'group');
  assert.equal(x.skip.textContent,'略過');
  assert.equal(x.prev.textContent,'上一處');
  const steps = [
    '開始靈修 每天的經文從這裡翻開。讀過的章，也從這裡重讀。',
    '月曆補讀 想補讀，或看其他日期，從這裡選。',
    '旅程回顧 讀過的章、日記和書卷進度都在這裡。',
    '我的旅人 看穿搭和收藏，成就、人物冊也在這裡。'
  ];
  for (const [i,name] of names.entries()) {
    assert.equal(x.document.activeElement,x.card);
    assert.equal(x.card.attrs['aria-label'],'第 '+(i+1)+'／4 處 '+steps[i]);
    assert.equal(x.prev.hidden,i === 0);
    assert.equal(x.next.textContent,i === 3 ? '完成' : '下一處');
    for (const k of names) assert.equal(x.targets[k].classList.has('jh-point'),name === k);
    if (i === 1) {
      x.prev.click();
      assert.match(x.card.attrs['aria-label'],/第 1／4/);
      x.next.click();
    }
    x.next.click();
  }
  assert.deepEqual(x.calls,['end']);
});

test('missing and zero-sized targets reduce the guest count',() => {
  const x = tour({guest:true,missing:['start'],zero:['calendar']});
  assert.equal(x.card.attrs['aria-label'],'第 1／2 處 旅程回顧 讀過的章和書卷進度都在這裡。');
  x.next.click();
  assert.match(x.card.attrs['aria-label'],/第 2／2 處 我的旅人/);
  assert.deepEqual(tour({missing:names}).calls,['cancel']);
});

test('cover clicks pass through and replacement retains card focus only when owned',() => {
  const x = tour(), old = x.targets.start;
  old.remove();
  const fresh = x.add('start');
  x.look.night = true;
  const look = x.window.getComputedStyle;
  x.window.getComputedStyle = n => {
    if (x.document.activeElement === x.card) x.document.activeElement = fresh;
    return look(n);
  };
  x.api.update();
  assert.equal(x.document.activeElement,x.card);
  assert.equal(old.classList.size,0);
  assert.ok(fresh.classList.has('jh-point'));
  assert.match(x.card.className,/jh-night/);
  fresh.click();
  x.targets.calendar.click();
  x.api.update();
  assert.equal(x.document.activeElement,x.targets.calendar);
  assert.deepEqual(x.calls,['start','calendar']);
  assert.equal(x.listeners.has('click'),false);
});

test('scroll, observer, height resize and update preserve both scroll positions',() => {
  const x = tour();
  assert.ok(x.observed.has(x.host));
  x.scroll.length = 0;
  // Expanding the card for measurement can reset the scrollable child in a browser.
  Object.defineProperty(x.card.style,'maxHeight',{
    set(value) { if (!value) x.words.scrollTop = 0; this.limit = value; },
    get() { return this.limit; }
  });
  x.words.scrollTop = 37;
  for (const y of [-500,1100]) {
    x.targets.start.rect = box(40,y,100,50);
    x.emit('scroll');
    x.flush();
    x.resize();
    x.flush();
    x.window.innerHeight -= 12;
    x.emit('resize');
    x.flush();
    x.api.update();
    assert.equal(x.words.scrollTop,37);
    assert.deepEqual(x.scroll,[]);
    const top = parseFloat(x.card.style.top);
    assert.ok(top >= 82 && top+parseFloat(x.card.style.maxHeight) <= x.window.innerHeight-6);
  }
  x.window.innerWidth += 12;
  x.emit('resize');
  x.flush();
  x.emit('orientationchange');
  x.flush();
  assert.equal(x.scroll.length,2);
  x.next.click();
  assert.equal(x.words.scrollTop,0);
});

test('a turn while paused, or cut short by a redraw, is used once and never pulls a later scroll back',() => {
  const x = tour(), far = () => { x.targets.start.rect = box(40,1100,100,50); };
  far();
  x.api.pause(true);
  x.window.innerWidth += 12;
  x.emit('orientationchange');
  x.api.pause(false);
  x.scroll.length = 0;
  x.emit('scroll'); x.flush();
  assert.deepEqual(x.scroll,[]);
  x.emit('orientationchange');
  x.targets.start.remove(); x.add('start'); far();   // 封面重畫換了節點，那一格動畫被取消
  x.api.update();
  assert.equal(x.scroll.length,1);
  x.emit('scroll'); x.flush();
  assert.equal(x.scroll.length,1);
});

test('losing the current target scrolls the next one into view',() => {
  const x = tour();
  x.scroll.length = 0;
  x.targets.calendar.rect = box(40,1100,100,50);
  x.targets.start.remove();
  x.api.update();
  assert.equal(x.scroll.length,1);
  assert.ok(x.observed.has(x.card));
});

test('pause hides the guide, ignores Escape and resumes at the same step',() => {
  const x = tour();
  x.next.click();
  x.words.scrollTop = 21;
  x.targets.start.click();
  x.api.pause(true);
  x.api.update();
  x.emit('keydown',{key:'Escape'});
  assert.ok(x.root.hidden);
  assert.equal(x.targets.calendar.classList.size,0);
  assert.equal(x.document.activeElement,x.targets.start);
  x.api.pause(false);
  assert.equal(x.root.hidden,false);
  assert.equal(x.document.activeElement,x.card);
  assert.equal(x.words.scrollTop,21);
  assert.ok(x.targets.calendar.classList.has('jh-point'));
  let prevented = false;
  x.emit('keydown',{key:'Escape',preventDefault() { prevented = true; }});
  assert.ok(prevented);
  assert.deepEqual(x.calls,['start','end']);
});

for (const reason of ['close','end','cancel']) test(reason+' removes all guide resources and ignores late calls',() => {
  const x = tour(), skip = x.skip.onclick;
  x.targets.start.click();
  x.emit('scroll');
  assert.equal(x.frames.size,1);
  const late = [...x.frames.values()][0];
  if (reason === 'close') x.api.close();
  if (reason === 'end') skip();
  if (reason === 'cancel') {
    for (const n of Object.values(x.targets)) n.remove();
    x.api.update();
  }
  assert.equal(x.frames.size+x.listeners.size+x.observed.size,0);
  assert.equal(x.host.contains(x.root),false);
  for (const n of [x.skip,x.prev,x.next]) assert.equal(n.onclick,null);
  x.api.pause(true);
  x.api.pause(false);
  x.api.update();
  x.resize();
  late();
  skip();
  x.api.close();
  assert.equal(x.frames.size+x.listeners.size+x.observed.size,0);
  assert.equal(x.document.activeElement,x.targets.start);
  assert.equal(x.host.contains(x.root),false);
  for (const n of Object.values(x.targets)) assert.equal(n.classList.size,0);
  assert.deepEqual(x.calls,reason === 'close' ? ['start'] : ['start',reason]);
});

test('guide tour hands off to the cover and finishes there',() => {
  const x = page('settings',{}, {openGuide:show => show(),tour:() => {
    x.ui.unmount();
    x.cover = tour({onEnd:() => x.cover.targets.start.focus({preventScroll:true})});
  }});
  x.button('遊戲說明').click();
  x.button('帶我看一遍').click();
  x.cover.skip.click();
  assert.equal(x.host.children.length,0);
  assert.equal(x.cover.document.activeElement,x.cover.targets.start);
});

for (const size of [[520,320],[320,260]]) test('short view keeps two lines and controls '+size.join('x'),() => {
  const x = tour({size});
  x.targets.calendar.rect = box(80,145,120,48);
  x.next.click();
  const top = parseFloat(x.card.style.top), height = parseFloat(x.card.style.maxHeight);
  assert.ok(height >= 44+4+20*(2+2*1.6));
  assert.ok(top >= 0 && top+height <= size[1]-6);
  assert.equal(x.prev.hidden,false);
  assert.match(source('pages.css'),/min-height:calc\(5\.2em \+ 48px\)/);
});

test('placement clears four target rectangles in portrait and landscape',() => {
  const window = {};
  runInNewContext(source('guide.js').replace('window.JourneyGuide =','window.place = place; window.JourneyGuide ='),{window});
  for (const [w,h] of [[390,844],[320,568],[844,390]]) {
    const landscape = w > h, width = Math.min(w-24,352);
    const targets = [box((landscape ? .275 : .5)*w-100,h*.55,200,50)];
    for (let i=0;i<3;i++) targets.push(box(i*w/3+12,h-88,w/3-24,78));
    for (const r of targets) {
      const {left,y,limit} = window.place(r,w,h,240,width,82,6,152);
      assert.ok(left >= 12 && left+width <= w-12 && y >= 82 && y+limit <= h-6);
      assert.ok(left >= r.right+10 || left+width <= r.left-10 || y >= r.bottom+20 || y+limit <= r.top-20);
    }
  }
});

test('C4 gzip limits',() => {
  for (const [file,max] of Object.entries({'guide.js':4160,'pages.js':9194,'settings.js':2584,'pages.css':4193}))
    assert.ok(gzipSync(source(file)).length <= max,file);
});
