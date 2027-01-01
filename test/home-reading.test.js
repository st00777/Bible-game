'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const read = f => fs.readFileSync(__dirname + '/../' + f,'utf8');
const tick = () => new Promise(done => setImmediate(done));
// 共用 C1 的合成書卷和節點，只取測試宣告前的 fixture，不執行另一份測試。
const world = vm.runInNewContext(read('test/home-adapter.test.js').split("\ntest('")[0] + '\nworld',
  { require, URLSearchParams, __dirname, structuredClone, setImmediate, queueMicrotask });
const name = 'jr1:resume';
const record = patch => JSON.stringify({ owner:'a',key:'NUM9',at:Date.now(),scrollY:123,readerOpen:true,...patch });
const cleanups = [];
test.afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});
async function setup(opts = {}) {
  const x = world('param',['NUM9',opts.other || 'NUM30']);
  const { w,host,run,calls,store } = x, d = w.document;
  const events = new Set(), files = [];
  cleanups.push(() => {
    w.homeUnmount();
    assert.equal(events.size,0,'卸載後不留 window 或 document 事件');
  });
  for (const el of [w,d]) {
    el.addEventListener = (type,fn,capture) => events.add({el,type,fn,capture});
    el.removeEventListener = (type,fn,capture) => {
      for (const e of events) if (e.el===el && e.type===type && e.fn===fn && e.capture===capture) events.delete(e);
    };
  }
  let now = Date.now();
  w.clock = () => now;
  run('Date.now = clock');
  d.readyState = opts.ready || 'complete';
  const scroll = w.scrollTo;
  w.scrollTo = arg => { scroll(arg); w.scrollY = arg.top; };
  x.advance = ms => {
    now += ms;
    for (const [id,t] of [...x.timers]) if (t.ms === ms && x.timers.delete(id)) t.fn();
  };
  const emit = (type,extra,el = ['pageshow','pagehide','wheel','touchstart','pointerdown'].includes(type) ? w : d) => {
    for (const e of [...events]) if (e.el===el && e.type===type) e.fn({type,...extra});
  };
  const proto = Object.getPrototypeOf(host), query = proto.querySelector;
  proto.querySelector = function(sel) {
    if (!sel.startsWith('.')) return query.call(this,sel);
    return this.children.find(c => sel.split(', ').includes('.'+c.className)) ||
      this.children.map(c => c.querySelector(sel)).find(Boolean);
  };
  proto.getClientRects = () => opts.invisible ? [] : [{}];
  proto.scrollIntoView = function() { calls.push('scrollTo'+this.tag); };
  const get = d.getElementById, scenario = d.createElement('div');
  d.getElementById = id => id === 'scenario-lbl' ? scenario : get(id);
  d.documentElement = {scrollHeight:2000};
  d.head.append = el => {
    const file = el.url || el.href;
    files.push(file);
    const finish = () => {
      if (opts.fail === file || (!opts.flow && /\/(?:gear-refs|flow|wear)\./.test(file))) return el.onerror?.();   // C2b 的檔：見 home-flow.test.js
      if (el.url) run(read(file));
      if (opts.badReading && file.endsWith('/leaves.js')) w.JourneyReading = {version:'1',mount(){throw Error()}};
      el.onload?.();
    };
    if (/\/(?:gear-refs|flow|wear)\./.test(file)) files.pop();
    if (opts.delay === file) x.finishLate = finish;
    else queueMicrotask(finish);
  };
  if (opts.raw) store.set(name,opts.raw);
  w.failChapter = opts.failChapter;
  if (opts.guest) { w.currentUser = null; w.owner = w._memOwner = 'guest'; }
  if (opts.done) w.state.completed.NUM9 = '2026-11-01';
  if (opts.past) {
    w.SCHEDULE['2027-01-01'] = ['NUM30'];
    if (opts.past !== 'absent') w.SCHEDULE['2026-12-01'] = ['NUM9'];
  }
  let frame;
  Object.assign(w, {
    scrollY:123,innerHeight:600,performance:{now:()=>0},
    _dayBarDate:'2027-01-01',calShowChapter(ch) { w._dayBarDate = w.findScheduleDate(ch) || w._dayBarDate; },
    sessionStorage:w.localStorage, sessionMood:null, chapterReadDone:false,
    BIBLE_LINKS:{NUM9:'bible',NUM12:'bible',NUM30:'bible'},next:'往下',readerNextText:()=>w.next,
    _rdCalm:()=>!!opts.reduced, _rdTo:id=>calls.push(id),readerRefresh:()=>calls.push('refresh'),
    readXpAvailable:()=>!w.noXP, markAsRead(source) {
      calls.push(source);
      if (!w.noXP) x.notify('read');
      w.chapterReadDone = true;
    },
    readerOpenIn(f) {
      x.frame = f;
      if (opts.result === 'opened') {
        frame = f;
        const b = d.createElement('button');
        b.className = 'jr-proceed';
        f.host.append(b);
      }
      return opts.result || 'text';
    },
    readerUnmount() { const f = frame; frame = null; f?.gone(); },
    chapterContent:ch=>({ chapter:ch,verse:'V',verseRef:'R',readTime:7,
      guide:{intro:'I',focus:'F',outline:[{nodes:'1',text:'O'}],hard:['H']} }),
  });
  run(read('app.js').match(/function _rdZ[^\n]+/)[0]);
  run(read('app.js').match(/const MOODS = .*\nfunction setSessionMood.*$/m)[0]);
  if (opts.mountFail) run('window.JourneyHome = { version:"1", mount(){throw Error()} }');
  if (opts.mountFail) x.requests.find(e=>e.url?.endsWith('/home.js')).settled = true;
  if (opts.mountFail) {
    const task = w.homeSync();
    x.requests.find(e=>e.url?.endsWith('/home.js')).onload();
    x.finish();
    await task;
  } else await x.mount();
  const btn = label => host.querySelectorAll('button').find(b=>b.textContent === label);
  const has = k => d.body.classList.contains(k);
  const start = async (i=0) => {
    host.querySelectorAll('button').filter(b=>b.dataset.act === 'start')[i].fire('click');
    await tick();
  };
  const click = label => { assert.ok(btn(label),label); btn(label).fire('click'); };
  const accessible = () => {
    assert.equal(has('home-reading'),false);
    if (has('focus-mode') || !has('home-new')) {
      assert.ok(!x.legacy.inert && !x.legacy.hidden);
      assert.ok(d.querySelector('#focus-bar button'));
    } else assert.ok(!host.hidden && !host.inert && !host.children[0].hidden && x.btn('start'));
  };
  await tick();
  return Object.assign(x,{files,emit,click,find:btn,has,start,accessible,d,events});
}

test('按開始才載六檔，模組凍結，重載不換物件，首張可拖停、回翻和停留',async()=>{
  const x = await setup();
  assert.equal(x.files.length,0);
  await x.start();
  assert.equal(new Set(x.files).size,6);
  for (const [file,key] of Object.entries({'leaves':'Reading','read-text':'ReadText',art:'Art',resume:'Resume'})) {
    const api = x.w['Journey'+key];
    assert.ok(Object.isFrozen(api));
    assert.equal(api.version,'1');
    x.run(read('ui/home/'+file+'.js'));
    assert.equal(x.w['Journey'+key],api);
  }
  assert.ok(x.find('向右翻回').hidden);
  const slider = x.host.querySelector('input');
  slider.value = 500;
  slider.fire('input');
  assert.match(x.host.querySelector('.jh-face').style.clipPath,/50%/);
  x.click('向右翻回');
  assert.ok(x.find('向右翻回').hidden);
  for (const i of x.host.querySelector('.jh-paint').querySelectorAll('img')) Object.assign(i,{complete:true,naturalWidth:60});
  x.click('翻頁看畫');
  x.click('停留看畫');
  x.advance(4200);
  assert.ok(!x.frame);
  x.click('翻回扉頁');
  x.click('翻頁看畫');
  x.advance(4200);
  await tick();
  assert.ok(x.frame);
});
test('快速翻頁、直接閱讀只在本次沿用，減少動態直接閱讀',async()=>{
  for (const mode of [1,2]) {
    const x = await setup();
    await x.start();
    const select = x.host.querySelector('select');
    select.selectedIndex = mode;
    select.fire('change');
    if (mode === 1) { assert.ok(!x.frame); x.advance(615); }
    await tick();
    assert.ok(x.frame);
    x.click('返回');
    await x.start();
    assert.equal(x.host.querySelector('select').selectedIndex,mode);
    assert.equal(x.files.length,6);
  }
  const x = await setup({reduced:true});
  await x.start();
  assert.ok(x.frame && !x.host.querySelector('canvas'));
});
test('圖慢、圖壞仍進閱讀，通用章與雲柱、三格和行囊的替代文字',async()=>{
  for (const bad of [false,true]) {
    const x = await setup({other:'NUM12'});   // 民 12 沒有專屬章畫；民 30 從 2027-01-01 起有了
    await x.start(1);
    assert.match(x.host.textContent,/旅途通用插畫/);
    if (bad) for (const i of x.host.querySelector('.jh-paint').querySelectorAll('img')) i.complete=true;
    x.click('翻頁看畫');
    if (!bad) { assert.ok(!x.frame); x.advance(2400); }
    await tick();
    assert.ok(x.frame);
    assert.doesNotMatch(x.host.textContent,/圖文版暫時/);
    const api = x.w.JourneyArt;
    const paint = k=>api.paint(api.forChapter(k,{}),{journey:['NUM9','ROM12'],days:30,
      outfit:{hat:{value:'👑',status:'one',sources:[{name:'A'}]},hand:{status:'many',value:'🍞'},body:{status:'unknown',value:'🌿'}}});
    const art = paint('NUM9');
    const place = art.querySelector('.artLayer').children.at(-1);
    assert.equal(place.children[0]['aria-label'],'旅人，A');
    assert.match(art.querySelector('.lastPin').url,/seal-heart/);
    assert.match(art.querySelector('.firstPin').url,/pin9/);
    art.querySelector('.column').onerror();
    assert.equal(art.querySelector('.panorama').alt,'曠野中的營地，中間是帳幕');
    assert.ok(!paint('NUM24').querySelector('.column'));
    const worn = (status,...names)=>!!api.portrait({},{bg:{value:'🌫️',status,sources:names.map(name=>({name}))}}).querySelector('.column');
    assert.deepEqual([worn('one','雲彩停住的地方'),worn('one','雲霧的謙卑'),worn('many','雲彩停住的地方','雲霧的謙卑'),worn('unknown')],[true,false,false,false],'只有認得出是民 9 那一件才有雲柱');
    assert.equal(new Set(paint('COL3').querySelectorAll('img').map(i=>i.alt)).size,3);
  }
});

test('文字、仍在本次的 stale，更新保留大綱、按鈕與焦點，已讀立即更新',async()=>{
  for (const result of ['text','stale']) {
    const x = await setup({reduced:true,result});
    await x.start();
    const article = x.host.querySelector('article'), fold = article.querySelector('details');
    assert.match(x.host.textContent,/圖文版暫時打不開/);
    assert.match(article.textContent,/讀整章.*今日金句V.*導讀I今天看這裡F段落大綱（共 1 段）.*難處說明（共 1 條）.*往下/);
    assert.equal(article.textContent.split('今天看這裡').length,2);
    const next = x.find('往下');
    fold.open = true;
    next.focus();
    x.w.state.name = '新名稱';
    x.w.next = '下一題';
    x.w.noXP = true;
    x.notify('cloud');
    assert.equal(x.host.querySelector('article'),article);
    assert.ok(fold.open);
    assert.equal(next.textContent,'下一題');
    assert.equal(x.d.activeElement,next);
    assert.doesNotMatch(x.host.children[0].textContent,/新名稱/);
    assert.match(article.textContent,/這章不再加 XP/);
    x.click('我已經讀過整章');
    assert.ok(x.find('已讀 🏅'));
    x.click('返回');
    assert.match(x.host.textContent,/新名稱/);
    x.accessible();
  }
});
test('心情選填、改選、取消、先不說、訪客、完成章與圖文跳轉',async()=>{
  for (const guest of [false,true]) {
    const x = await setup({guest,reduced:true,result:'opened'});
    await x.start();
    assert.equal(x.w.sessionMood,null);
    assert.match(x.host.textContent,guest ? /訪客的心情/ : /完成後會存進/);
    x.frame.openNotes();
    assert.equal(x.d.activeElement.textContent,'今天的心情（選填）');
    const buttons = x.host.querySelector('.jh-notes').querySelectorAll('button');
    assert.equal(buttons.length,6);
    for (const i of [1,3,3,0,5]) {
      buttons[i].fire('click');
      assert.equal(buttons.filter(b=>b['aria-pressed']==='true').length,1);
      assert.equal(x.w.sessionMood,buttons[5]['aria-pressed']==='true' ? null : buttons[i].textContent);
    }
    x.frame.leave();
    assert.equal(JSON.parse(x.store.get(name)).readerOpen,true);
    x.frame.proceed();
  await tick();
    assert.equal(x.calls.at(-1),'scenario-lbl');
    x.accessible();
  }
  const x = await setup({done:true,reduced:true});
  await x.start(1);
  assert.ok(!x.host.querySelector('.jh-notes') && !x.frame.openNotes);
});
test('晚到的 opened、text、stale 和 gone 不蓋掉新一輪',async()=>{
  for (const result of ['opened','text','stale']) {
    let resolve;
    const opts = {reduced:true,result:new Promise(done=>resolve=done)};
    const x = await setup(opts);
    await x.start();
    const old = x.frame;
    x.click('返回');
    opts.result = 'opened';
    await x.start(1);
    resolve(result);
    await tick();
    old.gone(); old.proceed(); old.close(); old.leave();
    assert.ok(x.has('home-reading') && !x.host.querySelector('article') && !x.store.has(name));
    x.frame.gone();
    x.accessible();
  }
});
test('字級和求助焦點、視窗不搶 Esc，合併日返回第二顆',async()=>{
  const x = await setup();
  await x.start(1);
  for (const label of ['字級','求助']) {
    x.click(label);
    x.legacy.inert = true;
    x.observers.forEach(f=>f());
    x.emit('keydown',{key:'Escape'});
    assert.ok(x.has('home-reading'));
    x.legacy.inert = false;
    x.observers.forEach(f=>f());
    assert.equal(x.d.activeElement,x.find(label));
  }
  x.emit('keydown',{key:'Escape'});
  x.accessible();
  assert.equal(x.d.activeElement.dataset.key,'NUM30');
});
for (const reason of ['往下','返回','Esc','換人','登出','跨頁換人','開關關閉','換章','擋板','更新失敗','掛載失敗','載章失敗','翻頁途中']) {
  test(reason+' 後有可操作的畫面',async()=>{
    const x = await setup({reduced:reason!=='翻頁途中',mountFail:reason==='掛載失敗'});
    const {w} = x;
    if (reason === '掛載失敗') return x.accessible();
    if (reason === '載章失敗') w.failChapter = true;
    await x.start();
    if (reason !== '載章失敗') assert.ok(x.has('home-reading'));
    switch(reason) {
      case '往下': x.click('往下'); await tick(); assert.equal(w.sessionMood,null); assert.equal(x.calls.at(-1),'scenario-lbl'); break;
      case '返回': x.click('返回'); break;
      case 'Esc': x.emit('keydown',{key:'Escape'}); break;
      case '換人': case '登出': case '跨頁換人':
        w.currentUser = reason==='登出' ? null : {uid:'b'};
        if (reason==='跨頁換人') w.storage({key:'bible_state_owner'});
        else w.homeUnmount('owner');
        assert.ok(!x.has('focus-mode'));
        break;
      case '開關關閉': w.location.search=''; w.homeSync(); break;
      case '換章': w.selectedChapter='NUM30'; w.homeReadingCheck(); break;
      case '擋板': w.busy=true; w.homeReadingCheck(); w.busy=false; break;
      case '更新失敗': w.chapterContent=()=>{throw Error()}; x.notify('tab'); break;
      case '翻頁途中':
        w.requestAnimationFrame = f=>{ x.lateFrame=f; return 42; };
        w.cancelAnimationFrame = id=>assert.equal(id,42);
        x.click('翻頁看畫'); x.click('返回'); x.lateFrame(2000);
        assert.ok(!x.frame); break;
    }
    x.accessible();
    assert.equal(x.host.querySelector('.jh-pages'),undefined);
    w.homeUnmount(); w.homeUnmount();
    assert.equal(x.events.size,0);
  });
}
test('閱讀檔逾時露出原章，晚到失效，重試只補失敗的檔案',async()=>{
  const opts = {delay:'ui/home/art.js'};
  const x = await setup(opts);
  await x.start();
  assert.ok(x.has('home-reading'));
  assert.match(x.btn('start').textContent,/正在翻開/);
  x.advance(10000);
  await tick();
  x.accessible();
  assert.equal(x.w.selectedChapter,'NUM9');
  x.finishLate();
  assert.ok(!x.has('home-reading'));
  opts.delay = null;
  x.w.exitFocusMode({noScroll:true});
  await x.start();
  assert.ok(x.find('直接閱讀'));
  assert.equal(x.files.length,7);
});
test('接續純判斷拒絕壞資料、過期、換人、已完成與缺章',async()=>{
  const x = await setup();
  x.run(read('ui/home/resume.js'));
  const ctx = {owner:'a',now:Date.now(),completed:{},isReady:k=>k==='NUM9'};
  const check = raw=>x.w.JourneyResume.check(raw,ctx);
  assert.ok(Object.isFrozen(check(record())));
  for (const patch of [{owner:'b'},{key:'BAD'},{key:9},{at:ctx.now-3600001},{at:ctx.now+60000},
    {readerOpen:0},{scrollY:'0'},{scrollY:-1},{at:null}]) assert.equal(check(record(patch)),null);
  assert.equal(check('{'),null);
  ctx.completed.NUM9=true;
  assert.equal(check(record()),null);
});
test('重載補讀日只接一次，圖文與文字等高度，舊畫面不載閱讀',async()=>{
  for (const result of ['text','opened',false]) {
    const opts = {result,past:true,raw:record({readerOpen:!!result}),invisible:true};
    const x = await setup(opts);
    assert.ok(!x.store.has(name));
    assert.equal(x.w._dayBarDate,'2026-12-01');
    assert.equal(x.has('home-reading'),!!result);
    if (!result) assert.deepEqual(x.files,['ui/home/resume.js']);
    assert.ok(!x.calls.includes('scroll123'));
    opts.invisible=false;
    x.d.documentElement.scrollHeight=601;
    x.advance(50);
    assert.ok(!x.calls.includes('scroll123'));
    x.d.documentElement.scrollHeight=1000;
    x.advance(50);
    x.advance(50);
    assert.deepEqual([...x.calls.slice(-2)],['scroll123','已回到剛才讀到的地方。']);
    x.w.homeSync(); x.emit('pageshow');
    assert.equal(x.calls.filter(c=>c==='enterNUM9').length,1);
    assert.equal(x.calls.filter(c=>c==='scroll123').length,1);
  }
});
test('接續過期、他人、無排程、已完成都留在封面',async()=>{
  for (const opts of [{raw:record({at:1})},{raw:record({owner:'b'})},{past:'absent'},{done:true}]) {
    const x = await setup({raw:record(),...opts});
    assert.ok(!x.store.has(name) && !x.has('focus-mode'));
    assert.equal(x.calls.length,0);
  }
});
test('外連取消保留，真的離開後只捲一次，往下清除，舊畫面換章失效',async()=>{
  const x = await setup({reduced:true});
  await x.start();
  x.w.scrollY = 123;
  x.host.querySelector('a').fire('click');
  x.emit('pageshow');
  assert.ok(JSON.parse(x.store.get(name)).readerOpen);
  x.d.visibilityState='hidden'; x.emit('visibilitychange');
  x.d.visibilityState='visible'; x.emit('pageshow'); x.emit('visibilitychange');
  assert.ok(!x.store.has(name));
  assert.equal(x.calls.filter(c=>c==='scroll123').length,1);
  x.host.querySelector('a').fire('click');
  x.click('往下'); await tick();
  assert.ok(!x.store.has(name));
  const old = () => x.emit('click',{target:{closest:s=>s==='#bible-link'}});
  old();
  assert.equal(JSON.parse(x.store.get(name)).readerOpen,false);
  x.emit('pagehide'); x.emit('pageshow');
  assert.equal(x.calls.filter(c=>c==='scroll123').length,2);
  old();
  x.w.selectedChapter='NUM30';
  x.w.homeReadingCheck();
  old();
  assert.ok(!x.store.has(name));
});
test('閱讀掛載失敗或下載失敗都留在原章，下載失敗可重試',async()=>{
  for (const options of [{badReading:true},{fail:'ui/home/leaves.css'}]) {
    const x = await setup(options);
    await x.start();
    x.accessible();
    assert.ok(x.has('focus-mode') && x.w.selectedChapter === 'NUM9');
    if (options.fail) {
      options.fail = null;
      x.w.exitFocusMode({noScroll:true});
      await x.start();
      assert.ok(x.find('翻頁看畫'));
      assert.equal(x.files.length,7);
    }
  }
});
test('四秒仍未有高度就停章首，接續載章失敗不進焦點',async()=>{
  const bad = await setup({raw:record(),failChapter:true});
  assert.deepEqual([...bad.calls],['openNUM9']);
  bad.accessible();
  for (const readerOpen of [true,false]) {
    const x = await setup({raw:record({readerOpen}),invisible:true});
    assert.ok(!x.host.querySelector('canvas'));
    x.run('Date.now = () => Number.MAX_SAFE_INTEGER');
    x.advance(50);
    assert.ok(![...x.timers.values()].some(t=>t.ms===50));
    assert.ok(!x.calls.includes('scroll123') && !x.calls.includes('已回到剛才讀到的地方。'));
  }
});
test('舊畫面返回後不再記位置，儲存失敗仍可外連與往下',async()=>{
  const x = await setup({reduced:true});
  await x.start();
  x.w.sessionStorage = {setItem(){throw Error()},removeItem(){throw Error()}};
  x.host.querySelector('a').fire('click');
  assert.ok(x.find('已讀 🏅'));
  x.click('往下'); await tick();
  x.w.sessionStorage = x.w.localStorage;
  const old = () => x.emit('click',{target:{closest:()=>true}});
  old();
  assert.ok(x.store.has(name));
  x.w.exitFocusMode({noScroll:true});
  old();
  assert.ok(!x.store.has(name));
  x.accessible();
});
test('手指慢拖停在半頁再向右拖回，壞圖不影響直接閱讀',async()=>{
  const x = await setup();
  await x.start();
  const sheet = x.host.querySelector('.jh-sheet'), slider = x.host.querySelector('input');
  sheet.clientWidth = 400;
  function drag(from,to) {
    const point = clientX=>({clientX,pointerId:1,button:0});
    x.w.performance.now = ()=>0;
    sheet.events.pointerdown(point(from));
    sheet.events.pointermove(point(to));
    x.w.performance.now = ()=>700;
    sheet.events.pointerup(point(to));
  }
  drag(300,148);
  assert.equal(slider.value,500);
  drag(148,300);
  assert.equal(slider.value,0);
  const base = x.host.querySelector('.panorama');
  base.complete = true;
  base.onerror();
  base.fire('error');
  assert.match(x.host.textContent,/章畫未能載入/);
  x.click('直接閱讀');
  await tick();
  assert.ok(x.host.querySelector('article'));
});
test('章畫定稿表所有章的檔名、標題、替代文字與提示一致',async()=>{
  const x = await setup();
  x.run(read('ui/home/art.js'));
  const art = x.w.JourneyArt;
  const { active,chapters } = require('../tools/phase7/art-manifest');
  const rows = Object.entries(chapters(active(require('../docs/integration/art-list-v9.json'))).scenes);
  assert.equal(rows.length,require('../docs/integration/art-list-v9.json').統計.有專屬章畫的章);
  assert.ok(rows.length >= 36,String(rows.length));
  for (const [key,[plate,title,alt,look]] of rows) {
    const scene = art.forChapter(key,{});
    assert.equal(scene.title,title);
    assert.equal(scene.look,look);
    assert.equal(scene.plate,plate);
    const images = art.paint(scene,{}).querySelectorAll('img');
    const labels = images.map(i=>i.alt).filter(Boolean);
    assert.deepEqual([...labels],key==='COL3' ? alt : [alt]);
    for (const img of images) {
      if (img.url === 'img/reader/num9-cloud-pillar.webp') assert.equal(key,'NUM9');
      else assert.ok(img.url.startsWith('img/home/leaf/') && fs.existsSync(__dirname+'/../'+img.url));
    }
  }
});

test('同章三連點只進焦點一次、保留等待提示、只掛一次',async()=>{
  const x = await setup({delay:'ui/home/art.js'});
  await x.start(); await x.start(); await x.start();
  assert.equal(x.calls.filter(v=>v==='enterNUM9').length,1);
  assert.match(x.btn('start').textContent,/正在翻開/);
  x.finishLate();
  await tick();
  assert.equal(x.host.querySelectorAll('canvas').length,1);
  x.click('直接閱讀');
  await tick();
  x.click('往下'); await tick();
  assert.equal(x.d.activeElement,x.d.querySelector('#focus-bar button'));
  x.w.homeUnmount();
  assert.equal(x.events.size,0);
});
test('等待 complete 後一百毫秒，被瀏覽器拉回只在再次捲到後提示',async()=>{
  const x = await setup({raw:record({readerOpen:false}),ready:'interactive'});
  const step = ()=>x.advance(50);
  step(); step(); step();
  x.d.readyState='complete';
  step(); step();
  assert.ok(!x.calls.includes('scroll123'));
  step();
  assert.equal(x.calls.at(-1),'scroll123');
  x.w.scrollY=0;
  step();
  assert.equal(x.calls.filter(v=>v==='scroll123').length,2);
  assert.ok(!x.calls.includes('已回到剛才讀到的地方。'));
  step();
  assert.equal(x.calls.at(-1),'已回到剛才讀到的地方。');
  x.w.homeUnmount();
  assert.equal(x.events.size,0);
});
test('接續期間玩家操作立即停止，事件依目標全部移除',async()=>{
  for (const type of ['wheel','pointerdown','touchstart','keydown']) {
    const x = await setup({raw:record()});
    x.emit(type,{},x.w);
    for (let i=0;i<6;i++) x.advance(50);
    assert.ok(!x.calls.includes('scroll123'));
    x.w.homeUnmount();
    assert.equal(x.events.size,0);
  }
});

test('專屬和通用扉頁都有雙框羅盤、營地與分隔線，翻開及翻回切換橫幅',async()=>{
  for (const index of [0,1]) {
    const x = await setup();
    await x.start(index);
    const sheet = x.host.querySelector('.jh-sheet');
    const svg = sheet.querySelector('svg');
    assert.equal(svg['aria-hidden'],'true');
    assert.ok(svg.querySelectorAll('path').length>50);
    assert.equal(sheet.querySelector('.jh-rule')['aria-hidden'],'true');
    x.click('翻頁看畫');
    assert.ok(sheet.classList.contains('jh-spread'));
    x.click('向右翻回');
    assert.ok(!sheet.classList.contains('jh-spread'));
  }
});
test('日夜文字閱讀順序、提醒、重點與心情共用紙面',async()=>{
  for (const night of [true,false]) {
    const x = await setup({reduced:true});
    x.run('Date.prototype.getHours=()=>'+(night?23:10));
    await x.start(1);
    const stage = x.host.querySelector('.jh-stage');
    assert.ok(stage.classList.contains('jh-paper'));
    assert.equal(stage.classList.contains('jh-night'),night);
    assert.ok(stage.querySelector('.jh-notes'));
    const article = stage.querySelector('article');
    assert.match(article.textContent,/第30章.*建議先讀整章.*到 Bible.com.*我已經讀過整章.*加 15 XP。離開後頁面可能重新載入.*今日金句/);
    assert.equal(article.children[1].hidden,night);
    assert.equal(article.querySelector('.jh-focus').textContent,'今天看這裡F');
    assert.equal(article.querySelectorAll('cite').length,1);
  }
});

test('同一手勢展成橫幅後沿用按下時的寬度，微移不跳回半頁',async()=>{
  const x = await setup();
  await x.start();
  const sheet = x.host.querySelector('.jh-sheet'), slider = x.host.querySelector('input');
  const point = clientX => ({clientX,pointerId:1,button:0});
  sheet.clientWidth = 300;
  sheet.events.pointerdown(point(300));
  sheet.events.pointermove(point(72));
  assert.equal(slider.value,1000);
  assert.ok(sheet.classList.contains('jh-spread'));
  sheet.clientWidth = 402;
  sheet.events.pointermove(point(71));
  assert.equal(slider.value,1000);
  sheet.events.pointermove(point(73));
  assert.equal(slider.value,996);
  sheet.events.pointercancel();
});
test('扉頁框大小不變，改字級時重新量字，收放裝飾不觀察會變動的說明框',async()=>{
  const x = await setup();
  const watched = new Map();
  x.w.ResizeObserver = class {
    constructor(fn) { this.fn = fn; }
    observe(el) { watched.set(el,this.fn); }
    disconnect() { for (const [el,fn] of watched) if (fn===this.fn) watched.delete(el); }
  };
  await x.start();
  const face = x.host.querySelector('.jh-face'), ink = face.querySelector('.jh-inscription');
  const heading = ink.querySelector('strong');
  assert.ok(watched.has(heading));
  assert.ok(!watched.has(ink));
  ink.clientHeight = 120;
  ink.firstElementChild = ink.children[0];
  ink.lastElementChild = ink.children.at(-1);
  ink.firstElementChild.offsetTop = 0;
  ink.lastElementChild.offsetHeight = 50;
  for (const [top,crowded] of [[60,false],[90,true],[60,false]]) {
    ink.lastElementChild.offsetTop = top;
    watched.get(heading)([{target:heading}]);
    assert.equal(face.classList.contains('jh-roomy'),crowded);
    assert.equal(face.classList.contains('jh-dense'),crowded);
  }
  x.click('返回');
  assert.equal(watched.size,0);
});

test('段落大綱的 ✦：文字版和圖文版都換成看得懂的字', () => {
  const fs = require('fs'), path = require('path');
  for (const f of ['ui/home/read-text.js', 'ui/reader/reader.js']) for (const d of ['', 'public/'])
    assert.ok(fs.readFileSync(path.join(__dirname, '..', d + f), 'utf8').includes(".replace(/\\s*✦/"), d + f);
});
