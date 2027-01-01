'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const { gzipSync } = require('node:zlib');
const source = f => fs.readFileSync('ui/home/'+f,'utf8');

function setup(page = 'settings',options = {}) {
  const document = {}, calls = [], scroll = [], focus = [];
  class Element {
    constructor(tag) {
      this.tag = tag;
      this.children = [];
      this.attrs = {};
      this.events = {};
      this.dataset = {};
      this.classes = new Set();
      this.classList = { toggle:(name,on) => on ? this.classes.add(name) : this.classes.delete(name) };
      this.text = '';
    }
    append(...nodes) { for (const n of nodes) this.insertBefore(n); }
    insertBefore(n,before) {
      n.remove();
      this.children.splice(before ? this.children.indexOf(before) : this.children.length,0,n);
      n.parent = this;
    }
    remove() {
      if (!this.parent) return;
      if (this.contains(document.activeElement)) document.activeElement = null;
      this.parent.children.splice(this.parent.children.indexOf(this),1);
      this.parent = null;
    }
    replaceChildren(...nodes) {
      for (const n of [...this.children]) n.remove();
      this.text = '';
      this.append(...nodes);
    }
    get textContent() { return this.text + this.children.map(n => n.textContent).join(''); }
    set textContent(t) { this.replaceChildren(); this.text = String(t); }
    setAttribute(k,v) { this.attrs[k] = String(v); }
    addEventListener(k,fn) { this.events[k] = fn; }
    contains(n) { return this === n || this.children.some(c => c.contains(n)); }
    closest(tag) { return this.tag === tag ? this : this.parent?.closest(tag); }
    querySelectorAll(tag) {
      return this.children.flatMap(n => [...(n.tag === tag ? [n] : []),...n.querySelectorAll(tag)]);
    }
    focus(opts) {
      assert.equal(opts.preventScroll,true);
      focus.push(this);
      document.activeElement = this;
    }
    click() {
      this.focus({preventScroll:true});
      if (this.events.click) this.events.click();
      else this.closest('section').events.click.handleEvent({target:this,type:'click'});
    }
  }
  document.createElement = tag => new Element(tag);
  document.createElementNS = (_,tag) => new Element(tag);
  const box = new Element('div');
  const window = { scrollY:0,scrollTo({top}) { scroll.push(top); this.scrollY = top; },
    JourneyArt:{ portrait:() => new Element('figure') } };
  const context = vm.createContext({document,window});
  const code = source('settings.js'), keys = Object.keys(window);
  vm.runInContext(code,context);
  const mod = window.JourneySettings;
  vm.runInContext(code,context);
  assert.deepEqual(Object.keys(window),[...keys,'JourneySettings']);
  assert.equal(window.JourneySettings,mod);
  assert.equal(mod.version,'1');
  assert.ok(Object.isFrozen(mod));
  const s = { name:'甲<乙>',days:123,account:'',isGuest:true,group:'',version:'v7',font:'md',commit:true,
    show:{night:false,calm:false,plain:false},fixed:{night:false,calm:false},...options };
  const a = {
    traveler:() => ({...s,isNight:s.show.night}),worn:() => ({outfit:{}}),settings:() => s,
    openDiary:async () => 'guest',changelog:() => [],closeDiary() {}
  };
  for (const cmd of ['openFeedback','openFontSize','openMessages','openProfile','openReset','oldHome','login',
    'logout','home','setShow','setCommit','setFont','openPage']) a[cmd] = (...args) => calls.push([cmd,...args]);
  const view = { ...s,today:'2026-01-02',isToday:true,chapter:'A',todayChapters:[{key:'A',bookKey:'B',label:'A'}] };
  const cover = page === 'cover';
  vm.runInContext(source(cover ? 'home.js' : 'pages.js'),context);
  const ui = cover ? window.JourneyHome.mount(box,view,a) : window.JourneyPages.mount(box,a,page);
  if (!cover) { ui.update(); ui.show(); }
  const all = tag => box.querySelectorAll(tag).filter(n => !n.hidden);
  const button = name => {
    const b = all('button').find(n => n.textContent.startsWith(name));
    assert.ok(b,'missing '+name);
    return b;
  };
  function action(name,...expected) {
    const count = calls.length;
    button(name).click();
    assert.deepEqual(calls.slice(count),[expected]);
  }
  function stable(target) {
    target.focus({preventScroll:true});
    const count = focus.length, moves = scroll.length;
    const nodes = all('button').concat(all('details'),all('summary'),all('div'),all('img'));
    ui.update();
    assert.equal(document.activeElement,target);
    assert.equal(focus.length,count);
    assert.equal(scroll.length,moves);
    const after = all('button').concat(all('details'),all('summary'),all('div'),all('img'));
    assert.ok(nodes.length === after.length && nodes.every((n,i) => n === after[i]));
  }
  return { s,view,ui,a,box,document,window,calls,all,button,action,stable };
}

test('C3 gzip budgets against starting snapshot',() => {
  const bytes = f => gzipSync(source(f)).length;
  assert.ok(bytes('leaves.css') <= 5009);
  assert.ok(bytes('settings.js') <= 2584);
  assert.ok(bytes('pages.js') <= 9044);
  assert.ok(bytes('pages.css') <= 4119);
  assert.ok(bytes('home.js')+bytes('home.css') <= 4009+2925+347);   // 2027-01-01 加「今天已完成／再讀一章」，放寬 40
});

test('cover keeps the same settings button and announces new replies',() => {
  const x = setup('cover'), b = x.button('設定');
  assert.equal(b.dataset.act,'settings');
  for (const unread of [false,true,false]) {
    x.ui.update({...x.view,unread});
    assert.equal(x.button('設定'),b);
    assert.equal(b.textContent,'設定');
    assert.equal(b.attrs['aria-label'],unread ? '設定，有新回覆' : '設定');
    assert.equal(b.classes.has('jh-unread'),unread);
    x.action('設定','openPage','settings');
  }
});

function logins(x) {
  assert.match(x.box.textContent,/用 LINE 登入用 Google 登入LINE 和 Google 是兩份不同的進度，請固定用同一種。/);
  x.stable(x.button('用 LINE'));
  x.action('用 LINE','login','line');
  x.action('用 Google','login','google');
}
function artNote(x) {
  const note = '本遊戲美術採用 AI 生成及程式繪製，部分插畫為經文情境的視覺詮釋。歌羅西書第 3 章現代情境插畫中的遠景建築為台北 101。';
  assert.ok(x.box.textContent.endsWith(note));
  assert.equal(x.all('p').filter(p => p.className === 'jh-fine' && p.textContent === note).length,1);
  assert.match(x.button('重置進度').className,/jh-map/);
}

test('guest settings, profile, reset, help and home',() => {
  const x = setup();
  assert.deepEqual(x.all('button').slice(0,2).map(b => b.textContent),['返回','求助']);
  assert.doesNotMatch(x.box.textContent,/我的留言|首頁樣式|登出/);
  assert.match(x.box.textContent,/甲<乙>訪客・累積 123 天.*個人資料登入後可以填.*選好範圍就會清掉，救不回來/);
  const img = x.all('img')[0];
  assert.equal(img.alt,'');
  assert.equal(img.src,'img/home/avatar.webp');
  img.onerror();
  logins(x);
  assert.ok(img.hidden);
  x.action('個人資料','openProfile');
  artNote(x);
  x.action('重置進度','openReset');
  x.action('求助','openFeedback');
  x.action('回首頁','home');
  x.action('返回','home');
});

test('guest diary shares login choices and keeps return to traveler',async () => {
  const x = setup('traveler');
  x.button('我的日記').click();
  await new Promise(resolve => setImmediate(resolve));
  assert.match(x.box.textContent,/訪客寫的默想不會保存。用 LINE/);
  logins(x);
  x.button('回到旅人').click();
  assert.equal(x.document.activeElement,x.button('我的日記'));
});

for (const account of ['LINE','Google']) test(account+' account and reply state',() => {
  const x = setup('settings',{account,isGuest:false,group:'組一',homeSwitch:true});
  assert.ok(x.box.textContent.includes('甲<乙>已用 '+account+' 登入・累積 123 天・組一'));
  assert.doesNotMatch(x.box.textContent,/用 LINE 登入用 Google 登入|兩份不同/);
  assert.match(x.box.textContent,/只清這支手機，雲端的進度會留著/);
  const b = x.button('我的留言');
  assert.equal(b.textContent,'我的留言看團隊的回覆');
  x.s.unread = true;
  x.s.group = '';
  x.stable(b);
  assert.equal(b.textContent,'我的留言有新回覆');
  assert.match(b.className,/jh-reply/);
  assert.doesNotMatch(x.box.textContent,/天・/);
  x.action('我的留言','openMessages');
  x.action('個人資料','openProfile');
  x.action('換回原本的首頁','oldHome');
  artNote(x);
  x.action('重置進度','openReset');
  x.action('登出','logout');
});

test('font, commit and display choices reread settings and retain focus',() => {
  const x = setup();
  const pressed = name => x.button(name).attrs['aria-pressed'];
  for (const name of ['字體大小','明天約定','閱讀顯示'])
    assert.ok(x.all('div').some(n => n.attrs.role === 'group' && n.attrs['aria-label'] === name));
  assert.equal(pressed('中'),'true');
  assert.equal(pressed('問我'),'true');
  x.window.scrollY = 91;
  for (const [name,cmd,key] of [['小','setFont','sm'],['大','setFont','lg'],['中','setFont','md'],
    ['不問','setCommit',false],['問我','setCommit',true]]) {
    const b = x.button(name);
    const prop = cmd === 'setFont' ? 'font' : 'commit';
    x.a[cmd] = (...args) => { x.calls.push([cmd,...args]); x.s[prop] = args[0]; };
    x.action(name,cmd,key);
    assert.equal(x.document.activeElement,b);
    assert.equal(pressed(name),'true');
    assert.equal(x.all('button').filter(n => n.jhCmd === cmd && n.attrs['aria-pressed'] === 'true').length,1);
    x.stable(b);
  }
  for (const [name,key] of [['夜間紙色','night'],['減少動態','calm'],['不放插圖','plain']]) {
    const b = x.button(name);
    let reads = 0;
    x.a.settings = () => { reads++; return {...x.s,show:{...x.s.show}}; };
    x.action(name,'setShow',key,true);
    assert.ok(reads >= 2);
    assert.equal(pressed(name),'false');
    x.s.show[key] = true;
    x.stable(b);
    assert.equal(pressed(name),'true');
    const original = x.a.setShow;
    x.a.setShow = (...args) => { original(...args); x.s.show[key] = false; };
    x.action(name,'setShow',key,false);
    assert.equal(pressed(name),'false');
    x.a.setShow = original;
    assert.equal(x.document.activeElement,b);
    assert.equal(x.window.scrollY,91);
  }
});

test('fixed switches remain pressed, explain both constraints and ignore clicks',() => {
  const x = setup();
  for (const [night,calm] of [[true,false],[false,true],[true,true],[false,false]]) {
    x.s.fixed = {night,calm};
    x.ui.update();
    for (const [name,fixed] of [['夜間紙色',night],['減少動態',calm]]) {
      const b = x.button(name);
      assert.equal(b.attrs['aria-disabled'],String(fixed));
      assert.equal(b.attrs['aria-pressed'],String(fixed));
      if (fixed) b.click();
    }
    assert.equal(x.box.textContent.includes('現在是深夜，已經是夜間紙色。'),night);
    assert.equal(x.box.textContent.includes('手機設定已經減少動態，這裡會跟著套用。'),calm);
    assert.match(x.box.textContent,/只在這次有效，重新打開遊戲就恢復原樣。/);
    assert.equal(x.calls.length,0);
  }
});

test('pending login can outlive the page without restoring it',async () => {
  const x = setup();
  let finish;
  const pending = new Promise(resolve => { finish = resolve; });
  x.a.login = kind => { x.calls.push(kind); return pending; };
  const b = x.button('用 LINE');
  b.click();
  x.ui.unmount();
  finish();
  await pending;
  x.ui.update();
  b.events.click();
  assert.equal(x.box.textContent,'');
  assert.deepEqual(x.calls,['line']);
});

test('null snapshots stop rendering silently',() => {
  for (const page of ['settings','changelog']) {
    const x = setup(page);
    const before = x.box.textContent;
    x.a[page] = () => null;
    x.stable(x.button('回首頁'));
    assert.equal(x.box.textContent,before);
    assert.deepEqual(x.calls,[]);
  }
});

test('news retry retains focus on failure and focuses the heading on success',() => {
  const x = setup('changelog');
  const retry = x.button('再試一次');
  retry.click();
  assert.equal(x.document.activeElement,retry);
  x.a.changelog = () => [{ title:'v7',date:'',items:[] }];
  retry.click();
  assert.ok(!x.box.contains(retry));
  assert.equal(x.document.activeElement,x.all('h1')[0]);
});

test('direct news retries, preserves two open versions and yields back to cover',() => {
  const x = setup('changelog');
  assert.match(x.box.textContent,/目前版本 v7更新公告公告暫時讀不到，請再試一次。/);
  let reads = 0;
  x.a.changelog = () => {
    reads++;
    return ['最新','舊版','更早'].map((title,i) => ({title,date:i === 1 ? '2026/12/30' : '',
      items:[{tag:'標籤',text:'原文<連續>再 5 天'}]}));
  };
  x.button('再試一次').click();
  assert.equal(reads,1);
  assert.equal(x.all('small').length,1);
  assert.equal(x.all('section').at(-1).textContent,'最新標籤原文<連續>再 5 天');
  assert.equal(x.all('details').length,2);
  assert.equal(x.all('details')[0].textContent,'舊版2026/12/30標籤原文<連續>再 5 天');
  for (const d of x.all('details')) { assert.ok(d.jhId && !d.open); d.open = true; }
  x.window.scrollY = 333;
  x.stable(x.all('summary')[1]);
  assert.equal(reads,2);
  assert.equal(x.window.scrollY,333);
  assert.ok(x.all('details').every(d => d.open));
  x.action('字級','openFontSize');
  x.action('求助','openFeedback');
  assert.equal(x.ui.back(),false);
  x.action('回首頁','home');
  x.action('返回','home');
});

test('news returns through settings to traveler or cover with scroll and focus',() => {
  for (const route of ['back','footer','bar']) {
    const x = setup('traveler');
    x.window.scrollY = 78;
    const link = x.button('設定');
    x.stable(link);
    link.click();
    assert.ok(!x.all('button').some(n => n.textContent === '字級'));
    x.window.scrollY = 156;
    x.button('更新公告').click();
    x.action('求助','openFeedback');
    function back(name) {
      if (route === 'back') assert.equal(x.ui.back(),true);
      else x.button(route === 'bar' ? '返回' : name).click();
    }
    back('回設定');
    assert.equal(x.window.scrollY,156);
    assert.equal(x.document.activeElement,x.button('更新公告'));
    back('回到旅人');
    assert.equal(x.window.scrollY,78);
    assert.equal(x.document.activeElement,x.button('設定'));
    assert.equal(x.ui.back(),false);
  }
  const x = setup();
  x.button('更新公告').click();
  x.button('回設定').click();
  assert.equal(x.document.activeElement,x.button('更新公告'));
  assert.equal(x.ui.back(),false);
});
