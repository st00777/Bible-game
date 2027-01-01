'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { gzipSync } = require('node:zlib');
const source = name => fs.readFileSync('ui/home/' + name,'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));
const deferred = () => {
  let resolve;
  const promise = new Promise(r => { resolve = r; });
  return { promise,resolve };
};
const ch = (key,more) => ({ key,full:'章' + key,label:key,done:true,ready:true,date:'2026-01-03',...more });
const trail = [ch('COL3'),ch('old',{ ready:false,date:null }),ch('NUM9'),ch('plain')];
const record = key => ({ ...ch(key),loaded:true,lines:[],choice:{ text:'當時選項' },reply:'答覆',prompt:'問題',
  kept:true,text:'私人\n原文',time:'清晨',later:'新版',pending:true,ai:'陪伴內容' });
function calendar(month,today) {
  const months = ['2026-01','2026-02'];
  month ||= today.slice(0,7);
  const yes = ch('A'), no = ch('B',{done:false}), soon = ch('C',{ready:false,done:false});
  const cases = [[],[yes],[no],[yes,no],[soon],[no,soon],[soon,soon],[no,ch('D',{done:false})]];
  const days = cases.map((chapters,i) => {
    const date = month + '-0' + (i+1);
    const total = chapters.filter(c => c.ready).length, done = chapters.filter(c => c.done).length;
    return { date,day:i+1,week:i%7,chapters,total,done,
      state:['none','done','open','part','soon','open','soon','open'][i],
      when:date === today ? 'today' : date < today ? 'past' : 'future' };
  });
  return { today,months,month,monthNumber:+month.slice(-2),offset:0,days };
}
function setup(page = 'traveler',overrides = {}) {
  const log = [], scroll = [], document = {};
  class Node {
    constructor(tag) {
      this.tag = tag;
      this.children = [];
      this.attrs = {};
      this.events = {};
      this.style = { setProperty() {} };
      this.dataset = {};
      this.text = '';
    }
    append(...nodes) { for (const n of nodes) { n.remove(); n.parent = this; this.children.push(n); } }
    insertBefore(n,b) { n.remove(); this.children.splice(this.children.indexOf(b),0,n); n.parent = this; }
    remove() {
      if (!this.parent) return;
      if (this.contains(document.activeElement)) document.activeElement = null;
      this.parent.children.splice(this.parent.children.indexOf(this),1);
      this.parent = null;
    }
    replaceChildren(...nodes) { for (const n of [...this.children]) n.remove(); this.text = ''; this.append(...nodes); }
    get textContent() { return this.text + this.children.map(c => c.textContent).join(''); }
    set textContent(v) { this.replaceChildren(); this.text = String(v); }
    contains(n) { return n === this || this.children.some(c => c.contains(n)); }
    querySelector(selector) { return this.visible().find(n => n.className?.split(' ').includes(selector.slice(1))); }
    setAttribute(k,v) { this.attrs[k] = String(v); }
    addEventListener(k,fn) { this.events[k] = fn; }
    focus(opts) { assert.equal(opts.preventScroll,true); document.activeElement = this; }
    click() { if (!this.disabled) { this.focus({preventScroll:true}); this.events.click(); } }
    change(value,event = 'change') { this.value = value; this.events[event](); }
    visible() { return this.hidden ? [] : [this,...this.children.flatMap(c => c.visible())]; }
  }
  document.createElement = t => new Node(t);
  const box = new Node('div');
  const window = { scrollY:0,scrollTo({top}) { this.scrollY = top; scroll.push(top); } };
  const context = vm.createContext({ window,document,clearTimeout,setTimeout });
  for (const name of ['Art','Wear','Calendar','Settings','Pages']) {
    const code = source(name.toLowerCase()+'.js');
    vm.runInContext(code,context);
    const mod = window['Journey'+name];
    vm.runInContext(code,context);
    assert.equal(window['Journey'+name],mod);
    assert.ok(Object.isFrozen(mod));
    assert.equal(mod.version,'1');
  }
  const t = { name:'甲',days:2,level:1,xp:5,itemCount:3,books:1,chapters:4,awards:2 };
  const book = { key:'V',name:'卷一',done:1,total:2 };
  const a = {
    traveler:() => t,view:() => t,worn:() => ({outfit:{},journey:[],days:t.days}),closet:() => [],
    trail:() => trail,calendar:m => calendar(m,'2026-01-03'),
    memory:key => {
      const i = trail.findIndex(c => c.key === key);
      return { ...trail[i],items:[],index:i,loaded:true,verse:'金句'+key,verseRef:'出處',prev:trail[i+1],next:trail[i-1] };
    },
    people:() => null,loadPeople:async () => 'failed',books:() => [book],
    volume:() => ({ ...book,chapters:[ch('plain'),ch('NUM9',{done:false})] }),
    loadChapter:async key => { log.push('load '+key); return 'failed'; },
    openDiary:async () => { log.push('open'); return 'ok'; },closeDiary:() => log.push('close'),
    diary:q => ({ count:1,total:1,groups:[{book:'群',items:[{ ...ch('plain'),title:'題目',kept:true }]}] }),
    openEntry:key => { log.push('entry '+key); return record(key); },entry:record,
    read:key => log.push('read '+key),cancelRead:() => log.push('cancel'),home:() => log.push('home'),
    openBook:key => log.push('book '+key),award:key => log.push('award '+key),...overrides
  };
  const ui = window.JourneyPages.mount(box,a,page);
  assert.ok(Object.isFrozen(ui));
  ui.update();
  ui.show();
  const all = tag => box.visible().filter(n => n.tag === tag);
  const button = text => {
    const b = all('button').find(n => n.textContent.includes(text));
    assert.ok(b,'missing button '+text);
    return b;
  };
  return { a,t,box,ui,log,scroll,window,document,all,button,click:text => button(text).click(),
    cls:name => box.visible().filter(n => n.className?.split(' ').includes(name)),
    has:text => assert.ok(box.textContent.includes(text),text),
    lacks:text => assert.ok(!box.textContent.includes(text),text) };
}

test('calendar states, accessible dates, limits, merged rows and midnight',() => {
  let today = '2026-01-03';
  const x = setup('calendar',{ calendar:m => calendar(m,today) });
  const days = () => x.cls('jh-day'), selected = () => days().findIndex(n => n.attrs['aria-pressed'] === 'true');
  for (const name of ['none','done','open','part','soon','today']) assert.ok(x.cls('jh-'+name).length);
  assert.equal(selected(),2);
  assert.equal(x.button('開始靈修').textContent,'章B今日讀經・開始靈修');
  assert.equal(days()[3].attrs['aria-label'],'1月4日，星期三，合併日，章A、章B，完成 1 章，共 2 章');
  assert.match(days()[5].attrs['aria-label'],/章B，可閱讀，另一章準備中/);
  assert.match(days()[6].attrs['aria-label'],/合併日，準備中/);
  assert.equal(x.button('←').disabled,true);
  today = '2026-01-04'; x.ui.update(); assert.equal(selected(),3);
  days()[7].click(); x.has('0/2'); assert.equal(x.cls('jh-route').length,2);
  days()[3].click(); assert.deepEqual(x.log,[]);
  today = '2026-01-05'; x.ui.update(); assert.equal(selected(),3);
  const b = x.button('補讀'); assert.equal(b.textContent,'章B補讀'); b.click(); assert.deepEqual(x.log,['read B']);
  x.ui.update(); x.ui.show(); assert.equal(x.document.activeElement,b);
  days()[5].click(); assert.equal(x.button('提前靈修').textContent,'章B提前靈修'); x.has('這一章的內容還在準備中。');
  days()[6].click(); assert.equal(x.cls('jh-route').filter(n => n.tag === 'button').length,0);
  x.click('→'); assert.ok(x.button('→').disabled); assert.equal(selected(),0);
  x.click('回今天'); today = '2026-02-02'; x.ui.update(); assert.equal(selected(),1);
  assert.equal(x.button('重新閱讀').textContent,'章A已完成・重新閱讀');
  x.click('重新閱讀'); today = '2026-02-03'; x.ui.update(); assert.equal(selected(),1);
  assert.equal(x.ui.back(),false);
});
test('history order, distinct parallel choices, stations, comic, generic and old memories',() => {
  const x = setup('history');
  assert.deepEqual(x.cls('jh-route').slice(2).map(b => b.children[0].children[0].textContent),trail.map(c => c.full));
  const [one,two] = x.all('select');
  x.all('details')[0].open = true;
  one.change('plain'); assert.ok(two.children[4].disabled);
  two.change('plain'); assert.equal(two.value,'');
  two.change('NUM9'); assert.ok(one.children[3].disabled);
  assert.equal(x.all('blockquote').length,2);
  assert.equal(x.cls('jh-scene').length,0);
  x.click('章plain'); assert.equal(x.cls('jh-scene').length,0);
  x.click('下一站'); assert.equal(x.cls('jh-scene').length,1); assert.equal(x.cls('jh-stamp').length,1);
  x.click('上一站'); x.has('金句plain');
  for (let i=0;i<3;i++) assert.ok(x.ui.back());
  assert.equal(x.all('select')[1].value,'NUM9'); assert.ok(x.all('details')[0].open);
  x.click('章old'); x.has('這一章不在現在的目錄裡'); x.lacks('重新閱讀'); assert.deepEqual(x.log,[]);
  x.ui.back(); x.click('章COL3'); assert.equal(x.cls('jh-comic')[0].children.length,3);
  x.lacks('下一站'); assert.equal(x.cls('jh-main').length,1);
});
test('load once during synchronous refresh, retry and reject stale result after navigation',async () => {
  const x = setup('history'), memory = x.a.memory, late = deferred();
  x.a.memory = k => ({ ...memory(k),loaded:k !== 'plain' });
  x.a.loadChapter = k => { x.log.push(k); x.ui.update(); return Promise.resolve('failed'); };
  x.click('章plain'); x.has('正在翻開這一章…'); await tick(); x.has('這章還沒載入');
  assert.deepEqual(x.log,['plain']);
  x.a.loadChapter = () => late.promise;
  x.click('再試一次'); x.click('下一站'); late.resolve('failed'); await tick();
  x.has('金句NUM9'); x.lacks('再試一次');
});
test('traveler, five slots, shared appearance, starter and legacy equipment',() => {
  const gear = { ...ch('NUM9'),from:'民9',id:'1',slot:'hat',name:'甲帽',emoji:'👒',verse:'整節',source:{ref:'章節',excerpt:true} };
  const x = setup('traveler',{ closet:() => [gear,{ ...gear,id:'2',name:'乙帽' },
    { ...gear,id:'3',slot:'body',name:'舊衣',key:'old',ready:false },
    { ...gear,id:'4',slot:'hand',key:null,full:'',from:'初始裝備',name:'杖' }] });
  assert.match(x.cls('jh-sliders')[0].textContent,/^設定/);
  assert.match(x.cls('jh-map')[0].textContent,/^旅程回顧/);
  x.t.isGuest = true; x.ui.update(); x.has('訪客'); x.has('領到第一件裝備，就能從這裡換裝。'); x.lacks('我的衣櫃');
  x.click('先看看收藏'); assert.equal(x.cls('jh-tabs')[0].children.length,5);
  assert.equal(x.cls('jh-grid')[0].children.length,1);
  x.click('相同外觀'); x.has('甲帽'); x.has('乙帽'); x.has('章節・節錄'); x.has('整節');
  x.ui.back(); x.click('衣服'); x.ui.update(); x.click('舊衣'); x.lacks('整節');
  x.click('回到這一章'); x.has('這一章不在現在的目錄裡'); x.ui.back(); x.ui.back(); x.has('舊衣');
  x.click('手持'); x.click('杖'); x.lacks('整節'); x.lacks('回到這一章'); x.has('旅程一開始');
  x.ui.back(); x.click('背景'); x.has('這個部位還沒有收藏。'); x.click('稱號'); x.has('第一個稱號');
  x.ui.back(); x.t.wardrobe = true; x.ui.update(); x.has('全部收藏・3');
  const b = x.button('我的衣櫃'); b.click(); x.ui.update(); assert.ok(x.ui.back()); assert.equal(x.document.activeElement,b);
});
test('awards keep retired dates, replay, progress and mystery',() => {
  const list = [
    { key:'a',got:true,tier:'bronze',name:'第一',date:'2026-03-04' },
    { key:'b',got:true,tier:'gold',name:'退役',retired:true,date:'2026-03-05' },
    { key:'c',got:false,tier:'silver',name:'未得',desc:'進度',progress:'2/3' },
    { key:'d',got:false,tier:'gold',hidden:true,name:'秘密' }
  ];
  const x = setup('traveler',{awards:() => ({ done:2,total:4,list })});
  x.click('我的成就'); x.has('2026-03-05・舊版紀念'); x.has('進度・2/3'); x.has('???'); x.lacks('秘密');
  const b = x.button('退役'); b.click(); x.ui.update(); assert.equal(x.button('退役'),b); assert.deepEqual(x.log,['award b']);
});
test('book dialog, missing volume and people retry',async () => {
  const x = setup();
  x.click('旅程回顧'); x.click('書卷進度'); x.click('卷一'); x.click('書卷介紹');
  assert.deepEqual(x.log,['book V']); x.has('翻開這一章');
  x.a.volume = () => null; x.ui.update(); x.has('書卷進度'); x.ui.back(); x.ui.back();
  x.click('人物冊'); await tick(); x.has('人物冊暫時載不到');
  x.a.loadPeople = async () => {
    x.a.people = () => ({ met:1,total:2,list:[{who:'人',title:'時期',desc:'事蹟',chapter:ch('plain')}] });
    return 'ok';
  };
  x.click('再試一次'); await tick(); x.has('人・時期'); x.has('還有 1 段');
});
test('diary refresh preserves search composition, button identity, scroll and focus across nested returns',async () => {
  const x = setup();
  const open = x.button('我的日記');
  x.window.scrollY = 60;
  x.a.openDiary = async () => { x.log.push('open'); x.ui.update(); return 'ok'; };
  open.click(); x.has('正在翻開日記'); await tick();
  const input = x.all('input')[0], row = x.button('章plain');
  x.window.scrollY = 87;
  input.focus({preventScroll:true});
  input.selectionStart = 1;
  input.change('原','input');
  x.ui.update(); x.has('找到 1 篇'); x.lacks('私人');
  assert.equal(x.all('input')[0],input);
  assert.equal(input.selectionStart,1);
  assert.equal(x.document.activeElement,input);
  assert.equal(x.button('章plain'),row);
  assert.equal(x.window.scrollY,87);
  assert.deepEqual(x.log,['open']);
  const openEntry = x.a.openEntry;
  x.a.openEntry = key => { x.ui.update(); return openEntry(key); };
  row.click(); x.has('私人\n原文'); x.has('當時選項'); x.has('清晨'); x.has('答覆'); x.has('AI 陪伴');
  x.has('後來又存下的一版'); x.has('新版'); x.has('還有一版沒存到雲端');
  const old = x.cls('jh-select').find(n => n.textContent.includes('私人'));
  x.window.scrollY = 108;
  x.click('回顧這一章'); x.lacks('私人'); assert.equal(old.textContent,'');
  assert.deepEqual(x.log,['open','entry plain']);
  x.a.entry = k => ({ ...record(k),text:'更新後' });
  assert.ok(x.ui.back()); x.has('更新後'); assert.equal(x.window.scrollY,108);
  assert.equal(x.document.activeElement,x.button('回顧這一章'));
  assert.ok(x.ui.back()); x.lacks('更新後'); assert.equal(x.window.scrollY,87);
  assert.equal(x.all('input')[0].value,'原');
  assert.equal(x.document.activeElement,x.button('章plain'));
  assert.ok(x.ui.back()); assert.equal(x.window.scrollY,60);
  assert.equal(x.document.activeElement,x.button('我的日記'));
  assert.equal(x.ui.back(),false);
  assert.deepEqual(x.log,['open','entry plain','close']);
  x.click('返回'); assert.equal(x.log.at(-1),'home');
});
test('diary missing text, interaction, delayed revision, no mood and missing entry',async () => {
  const x = setup('history');
  x.click('我的日記'); await tick();
  x.a.entry = k => ({ ...record(k),text:'',kept:false,later:'',choice:null,reply:'',mood:'不可見' });
  x.click('章plain'); x.has('當時寫過默想，但沒有存下文字。'); x.lacks('當時的選擇'); x.lacks('不可見');
  x.ui.back();
  x.a.entry = k => ({ ...record(k),lines:[{text:'互動文',ref:'來源'}],aiFallback:true,later:'' });
  x.click('章plain'); x.has('經文對照'); x.has('互動文'); x.has('來源'); x.has('給你的一段話');
  x.lacks('答覆'); x.lacks('當時選項'); x.lacks('新版');
  x.a.entry = record; x.ui.update(); x.has('新版');
  x.a.entry = () => null; x.ui.update(); x.has('共 1 篇'); x.lacks('私人');
  x.a.openEntry = () => null; x.click('章plain'); x.has('共 1 篇');
  x.a.diary = () => ({ total:0,count:0,groups:[],waiting:2 }); x.ui.update(); x.has('有 2 篇'); x.lacks('還沒有日記');
  x.a.diary = () => ({ total:0,count:0,groups:[] }); x.ui.update(); x.has('還沒有日記');
  x.all('input')[0].change('空','input'); x.has('找不到「空」'); x.click('看全部日記'); x.lacks('找不到');
});
test('diary guest, stale and failed loads do not read entries, retry explicitly',async () => {
  for (const status of ['guest','stale','failed',undefined]) {
    const x = setup('history',{ openDiary:async () => status,diary:() => assert.fail('unexpected diary') });
    x.click('我的日記'); await tick(); x.ui.update();
    if (status === 'guest') x.has('訪客寫的默想不會保存');
    else {
      x.lacks('正在翻開日記');
      x.has('日記暫時讀不到');
      x.a.openDiary = async () => 'guest'; x.click('再試一次'); await tick(); x.has('訪客寫的默想不會保存');
    }
    assert.ok(x.ui.back()); assert.deepEqual(x.log,['close']);
  }
});
test('chapter diary link, missing chapter content and close on home',async () => {
  const x = setup('history'), memory = x.a.memory;
  x.a.memory = k => ({ ...memory(k),diary:true });
  x.a.entry = k => ({...record(k),loaded:false});
  x.click('章plain'); x.lacks('私人'); x.click('打開這篇日記'); await tick();
  x.has('題目和選項暫時載不到'); x.has('私人');
  x.click('回顧這一章'); x.lacks('私人'); x.click('回首頁');
  assert.deepEqual(x.log,['open','entry plain','load plain','close','home']);
  x.ui.unmount(); assert.equal(x.log.filter(v => v === 'close').length,1);
});
test('pending read cancelled on back, hidden reader returns to the same control after a label change',async () => {
  const d = deferred(), x = setup('history',{ read:() => d.promise });
  x.click('書卷進度'); x.click('卷一'); x.click('章NUM9');
  assert.ok(x.ui.back()); assert.deepEqual(x.log,['cancel']); d.resolve(); await tick();
  const m = x.a.memory;
  x.a.memory = k => ({ ...m(k),done:false });
  x.ui.back(); x.click('章plain');
  const b = x.button('閱讀這一章');
  x.a.read = async () => { x.a.memory = m; x.ui.update(); };
  b.click(); await tick();
  x.window.scrollY = 360;
  x.ui.update(); x.ui.show();
  assert.equal(x.window.scrollY,360);
  assert.equal(x.document.activeElement,x.button('重新閱讀'));
  assert.equal(x.document.activeElement,b);
});
test('late chapter, people, diary and entry are ignored after close, back or owner change',async () => {
  for (const action of ['loadChapter','loadPeople','openDiary','openEntry']) {
    for (const leave of ['unmount','back','owner']) {
      const d = deferred(), x = setup('traveler',{ [action]:() => d.promise });
      if (action === 'loadChapter') {
        const memory = x.a.memory;
        x.a.memory = k => ({ ...memory(k),loaded:false });
        x.click('旅程回顧'); x.click('章plain');
      } else if (action === 'loadPeople') x.click('人物冊');
      else {
        x.click('我的日記');
        if (action === 'openEntry') { await tick(); x.click('章plain'); }
      }
      if (leave === 'owner') x.a.traveler = () => null;
      else x.ui[leave]();
      const before = x.box.textContent;
      d.resolve(action === 'openEntry' ? record('plain') : 'ok');
      await tick(); x.ui.update();
      assert.equal(x.box.textContent,before);
      x.lacks('私人');
      if (leave === 'unmount') assert.equal(x.box.children.length,0);
    }
  }
});
test('invalid views stop quietly and gzip stays below the page budget',() => {
  const x = setup('history',{traveler:() => null});
  assert.equal(x.all('h1').length,0);
  assert.equal(x.ui.back(),false); x.ui.unmount(); x.ui.update();
  const files = ['settings.js','pages.js','calendar.js','pages.css','pages-data.js'];
  assert.ok(files.reduce((sum,f) => sum + gzipSync(source(f)).length,0) <= 25800);   // C4 各檔增量上限加總
});
test('volume keeps the chapter button when an unread chapter becomes a memory',async () => {
  const x = setup('history');
  x.click('書卷進度'); x.click('卷一');
  const b = x.button('章NUM9'), volume = x.a.volume;
  x.a.read = async () => {
    x.a.volume = () => ({ ...volume(),chapters:[ch('plain'),ch('NUM9')] });
    x.ui.update();
  };
  b.click(); await tick(); x.ui.update(); x.ui.show();
  assert.equal(x.button('章NUM9'),b);
  assert.equal(x.document.activeElement,b);
  b.click(); x.has('金句NUM9');
});
test('calendar nested back restores history and cancels a pending start',async () => {
  const d = deferred(), x = setup('history',{ read:() => d.promise });
  x.window.scrollY = 720; x.click('打開月曆補讀'); x.click('開始靈修');
  assert.ok(x.ui.back()); assert.deepEqual(x.log,['cancel']);
  assert.equal(x.document.activeElement,x.button('打開月曆補讀'));
  assert.equal(x.window.scrollY,720); d.resolve(); await tick(); assert.equal(x.ui.back(),false);
});

test('identical equipment retains both detail and memory rows across three updates and removes surplus',() => {
  const item = { ...ch('plain'),id:'same',slot:'hat',from:'來源',name:'帽',emoji:'👒' };
  let count = 2;
  const items = () => Array.from({length:count},() => ({ ...item }));
  const x = setup('traveler',{ closet:items });
  const memory = x.a.memory;
  x.a.memory = key => ({ ...memory(key),items:items() });
  x.click('先看看收藏'); x.click('相同外觀');
  function stable(name) {
    const original = x.cls(name);
    const links = () => x.all('button').filter(b => b.textContent === '回到這一章');
    const buttons = links();
    assert.equal(original.length,2);
    if (name === 'jh-origin') assert.equal(buttons.length,2);
    for (let i=0;i<3;i++) {
      x.ui.update();
      assert.equal(x.cls(name).length,2);
      original.forEach((node,index) => assert.equal(x.cls(name)[index],node));
      buttons.forEach((b,index) => assert.equal(links()[index],b));
    }
    count = 1; x.ui.update();
    assert.equal(x.cls(name).length,1);
    assert.equal(x.cls(name)[0],original[0]);
    count = 2; x.ui.update();
  }
  stable('jh-origin'); x.click('回到這一章'); stable('jh-gear');
});

test('one visible nonempty h1 on every page including unnamed legacy equipment',async () => {
  const x = setup('traveler',{
    closet:() => [{...ch('old'),id:'old',slot:'hat',name:' ',emoji:'👒',from:'舊收藏',ready:false}],
    awards:() => ({done:0,total:0,list:[]})
  });
  function title(expected) {
    const headings = x.all('h1');
    assert.equal(headings.length,1);
    assert.equal(headings[0].textContent,expected);
  }
  function enter(link,expected) { x.click(link); title(expected); }
  title('甲');
  x.cls('panorama')[0].onerror(); assert.equal(x.cls('jh-avatar').length,1);
  assert.equal(x.cls('jh-portrait').length,0);
  enter('先看看收藏','我的收藏'); enter('舊收藏','章old');
  x.ui.back(); x.ui.back();
  enter('我的成就','我的成就'); x.ui.back();
  enter('人物冊','人物冊'); x.ui.back();
  x.t.wardrobe = true; x.ui.update(); enter('我的衣櫃','我的衣櫃'); x.ui.back();
  enter('旅程回顧','一路走來'); enter('章plain','章plain'); x.ui.back();
  enter('打開月曆補讀','月曆與補讀'); x.ui.back();
  enter('書卷進度','書卷進度'); enter('卷一','卷一'); x.ui.back(); x.ui.back();
  enter('我的日記','我的日記'); await tick(); title('我的日記'); enter('章plain','章plain');
});

test('late invalid diary responses do not replace a newly opened diary',async () => {
  for (const status of ['stale',undefined]) {
    const d = deferred(), x = setup('history',{openDiary:() => d.promise});
    x.click('我的日記'); x.ui.back();
    x.a.openDiary = async () => 'ok';
    x.click('我的日記'); await tick(); d.resolve(status); await tick();
    x.has('共 1 篇'); x.lacks('再試一次');
  }
});

test('chapter panorama failure removes the whole scene and leaves the verse below the heading',() => {
  const x = setup('history');
  x.click('章NUM9');
  const old = x.cls('panorama')[0];
  x.ui.update();
  old.onerror();
  assert.equal(x.cls('jh-scene').length,1);
  x.cls('panorama')[0].onerror();
  for (const name of ['jh-scene','jh-spread','column']) assert.equal(x.cls(name).length,0);
  assert.equal(x.all('h1')[0].textContent,'章NUM9');
  x.has('金句NUM9');
});
