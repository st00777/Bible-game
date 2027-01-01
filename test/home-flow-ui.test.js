'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { gzipSync } = require('node:zlib');
const source = f => fs.readFileSync('ui/home/' + f,'utf8');
const deferred = () => {
  let resolve;
  const promise = new Promise(r => { resolve = r; });
  return { promise,resolve };
};
const tick = () => new Promise(r => setImmediate(r));
const hat = { id:'h',slot:'hat',name:'草帽',emoji:'👒',owned:true,verse:'全文',source:{ref:'民 9:1',excerpt:true},from:'民9',tone:1 };
const bg = { ...hat,id:'b',slot:'bg',emoji:'🌫️',name:'雲彩',source:null };
const prize = { key:'NUM9', label:'民數記',days:1,xp:35,items:[bg,hat],titles:[],shareText:'小組文字' };
function setup(opts = {}) {
  const events = [], scroll = [], focus = [], timers = new Map();
  class Element {
    constructor(tag) {
      this.tag = tag;
      this.className = '';
      this.children = [];
      this.attributes = {};
      this.style = { setProperty(k,v) { this[k] = v; } };
      this.events = {};
      this.text = '';
    }
    append(...els) { for (const el of els) { el.parent = this; this.children.push(el); } }
    remove() { this.parent.children = this.parent.children.filter(n => n !== this); }
    replaceChildren(...els) { this.children = []; this.text = ''; this.append(...els); }
    get textContent() { return this.text + this.children.map(c => c.textContent).join(''); }
    set textContent(t) { this.replaceChildren(); this.text = String(t); }
    setAttribute(k,v) { this.attributes[k] = v; }
    getAttribute(k) { return this.attributes[k]; }
    addEventListener(k,f) { this.events[k] = f; }
    focus() { focus.push(this); }
    click() { if (!this.disabled) this.events.click(); }
    contains(node) { return this === node || this.children.some(c => c.contains(node)); }
    visible() { return this.hidden ? [] : [this,...this.children.flatMap(c => c.visible())]; }
  }
  const box = new Element('div');
  const window = { scrollY:0, scrollTo:x => scroll.push(x.top) };
  const context = vm.createContext({ window,document:{createElement:t => new Element(t)},
    setTimeout(fn,ms) { timers.set(fn,ms); return fn; }, clearTimeout:fn => timers.delete(fn) });
  for (const name of ['Art','Wear','Flow']) {
    const code = source(name.toLowerCase()+'.js');
    const run = () => vm.runInContext(name === (opts.module || 'Flow') && opts.mutate ? opts.mutate(code) : code,context);
    run();
    const mod = window['Journey'+name];
    run();
    assert.equal(mod,window['Journey'+name]);
    assert.ok(Object.isFrozen(mod));
    assert.equal(mod.version,'1');
  }
  const s = { locked:false,confirmed:!!opts.reflect,choice:opts.reflect ? 'A' : null,draft:opts.reflect ? '草稿' : '',companion:{text:''} };
  const v = { key:'NUM9',label:'民數記',scene:'情境',question:'問題',reply:'回饋',verse:'經文',verseRef:'出處',
    choices:[...'ABCD'].map(k => ({ k,text:k+'選項',emoji:'' })),session:s,save:{text:'同步中'},
    reflectionTitle:'默想題',reflection:'引導',...opts.view };
  const w = { gender:'m',journey:['NUM9'],days:1,outfit:{} };
  const items = opts.items || [bg,hat];
  const c = { on:true,slot:opts.prev,slots:[{ k:'bed',label:'睡前' },{ k:'none',label:'不設定' }] };
  const call = (name,...args) => events.push([name,...args]);
  const calls = name => events.filter(e => e[0] === name);
  const it = v.interact;
  let ui;
  const actions = {
    view:() => opts.gone ? null : structuredClone(v), worn:() => structuredClone(w), closet:() => structuredClone(items),commitView:() => c,
    confirm(k) { call('confirm',k); if (opts.reject || !v.choices.some(c => c.k === k)) return false; s.confirmed = true; s.choice = k; ui.update(); return true; },
    draft(t) { call('draft',t); s.draft = t; if (t.trim()) v.wrote = true; ui.update(); },
    ask() { call('ask'); return opts.ask.promise; }, stopAsk:() => call('stop'),
    async complete() {
      call('complete');
      const result = await opts.complete.promise;
      if (result.ok || result.reason === 'done') v.done = true;
      return result;
    },
    pick(k) { it.picked.push(k); it.ready = it.picked.length === it.items.length; },
    unpick(k) { it.picked = it.picked.filter(x => x !== k); it.ready = false; },
    match(side,k) { if (side === 'L') it.pendingLeft = k; else { it.pairs.push({l:it.pendingLeft,r:k}); it.ready = true; } },
    hint() { it.hint = '線索'; }, clear() { it.picked = []; it.pairs = []; it.ready = false; },
    interactDone() { s.confirmed = it.locked = true; it.result = 'done'; },
    interactSkip() { s.confirmed = it.locked = true; it.result = 'skip'; },
    wear(k,id) {
      call('wear',k,id);
      const i = items.find(x => x.id === id);
      w.outfit[k] = i ? {status:'one',value:i.emoji,sources:[i]} : {status:'empty',value:''};
      ui.update();
      return true;
    },
    commit:(...args) => call('commit',...args), finish:k => call('finish',k),
    back:() => call('back'), replay:() => call('replay'), retryLate:() => call('retryLate'),
    copy(t) { call('copy',t); return opts.copy.promise; }
  };
  if (opts.wardrobe) ui = window.JourneyWear.mount(box,actions,{onBack() {}});
  else {
    ui = window.JourneyFlow.mount(box,actions);
    assert.ok(Object.isFrozen(ui));
    ui.show();
  }
  const find = (tag,t) => box.visible().find(el => el.tag === tag && (t == null || el.textContent === t));
  const click = t => { const b = find('button',t); assert.ok(b,'missing '+t); b.click(); };
  const has = t => box.visible().some(el => el.text.includes(t));
  const type = t => { const el = find('textarea'); el.value = t; el.events.input(); };
  return { window,ui,box,find,click,has,type,v,s,w,c,calls,focus,scroll,timers,art:window.JourneyArt };
}

test('選擇、改選、拒絕與確認，回看不搶焦點或捲動', () => {
  const opts = { reject:true,view:{ type:'review',review:[{label:'週一',done:true}] } };
  const h = setup(opts);
  assert.ok(h.has('本週回顧') && h.has('✓ 週一'));
  assert.equal(h.focus[0],h.find('h1'));
  assert.ok(h.find('button','確認選擇').disabled);
  h.click('AA選項'); h.click('BB選項');
  assert.equal(h.calls('confirm').length,0);
  h.click('回看金句與導讀'); h.ui.show(); h.ui.update();
  assert.equal(h.calls('back').length,1);
  assert.deepEqual(h.scroll,[]);
  assert.equal(h.focus.length,1);
  h.click('確認選擇');
  assert.ok(h.find('button','確認選擇').disabled);
  opts.reject = false;
  h.click('DD選項'); h.click('確認選擇');
  assert.deepEqual(h.calls('confirm'),[['confirm','B'],['confirm','D']]);
  assert.ok(h.has('給你的回應'));
  assert.equal(h.focus.at(-1),h.find('h1'));
  h.click('返回');
  assert.ok(h.find('button','DD選項').disabled);
  h.click('回到我的回應'); h.click('下一步：默想'); h.click('返回');
  assert.deepEqual(h.scroll,[0,0,0,0,0]);
});
for (const kind of ['order','match']) for (const skip of [true,false]) {
  test(kind + (skip ? ' 跳過' : ' 對照'), () => {
    const left = [{id:'a',text:'甲'}],right = [{id:'b',text:'乙'}];
    const interact = {kind,items:left.concat(right),left,right,picked:[],pairs:[],hasHint:true,lines:[{ref:'1',text:'對照句'}]};
    const h = setup({view:{interact}});
    h.click('看提示');
    assert.ok(h.has('線索'));
    h.click(kind === 'order' ? '·甲' : '甲');
    if (kind === 'order') { h.click('1甲'); h.click('·甲'); }
    h.click(kind === 'order' ? '·乙' : '乙');
    assert.ok(h.find('button',kind === 'order' ? '2乙' : '1乙'));
    assert.equal(h.focus.length,1);
    h.click(skip ? '先跳過' : '對照經文');
    assert.ok(h.has('對照句'));
    assert.equal(!!h.find('details'),!skip);
  });
}
const finish = '完成靈修，領取裝備';
test('不寫的確認頁、寫過清空直接交給正式流程，未問 AI', () => {
  const opts = { complete:deferred() }, h = setup(opts);
  h.click('AA選項'); h.click('確認選擇'); h.click('下一步：默想');
  assert.ok(!h.find('button','看 AI 陪伴'));
  h.click('這次先不寫，下一步');
  assert.ok(h.has('不寫默想，也可以完成'));
  h.click('回去寫默想');
  h.type('字'); h.type(''); h.click('這次先不寫，下一步');
  assert.equal(h.calls('complete').length,1);
  assert.equal(h.calls('ask').length,0);
  assert.ok(h.find('textarea').readOnly);
});
for (const reason of ['choice','busy','cancelled','save-failed','moved','done','']) {
  test('完成連按與同步通知 ' + (reason || 'ok'),async () => {
    const complete = deferred(), h = setup({reflect:true,complete});
    const ta = h.find('textarea'), b = h.find('button',finish);
    ta.selectionStart = 1; ta.scrollTop = 10;
    h.type('輸入'); h.ui.show(); h.ui.update();
    assert.equal(h.find('textarea'),ta);
    assert.equal(ta.selectionStart,1); assert.equal(ta.scrollTop,10);
    assert.equal(h.focus.length,1);
    for (let i=0;i<10;i++) b.click();
    assert.equal(h.calls('complete').length,1);
    assert.equal(h.calls('ask').length,0);
    assert.ok(b.disabled && ta.readOnly);
    if (!reason) h.ui.reward(prize);

    const title = h.find('h1');
    complete.resolve({ok:!reason,reason}); await tick();
    if (!reason) {
      assert.equal(h.v.done,true);
      h.ui.update();
      assert.equal(h.find('h1'),title);
      assert.ok(h.has('裝備已領取'));
    } else if (reason === 'done') assert.ok(h.has('這一章已經完成。'));
    else {
      assert.equal(h.find('textarea'),ta);
      assert.ok(!ta.readOnly && !b.disabled);
      assert.equal(h.has('默想沒存成功'),reason === 'save-failed');
    }
  });
}
for (const guest of [true,false]) for (const result of ['ok','fallback','stale','save-failed']) {
  test('AI ' + result + (guest ? ' 訪客' : ' 登入'),async () => {
    const ask = deferred(), h = setup({reflect:true,ask,view:{isGuest:guest}});
    assert.equal(h.has('帳號代碼'),!guest);
    assert.ok(h.has('不看 AI 也能完成。') && h.has('離開後頁面'));
    h.click('看 AI 陪伴');
    assert.ok(h.has('正在等回應'));
    const fallback = result === 'fallback';
    if (fallback || result === 'ok') h.s.companion = { text:'真回應',fallback };
    ask.resolve({status:result,text:'真回應'}); await tick();
    if (result === 'stale') return assert.ok(!h.has('真回應'));
    if (result === 'save-failed') return assert.ok(h.has('默想沒存成功') && h.find('textarea').value === '草稿');
    assert.ok(h.has('真回應'));
    h.click('回到默想');
    h.s.companion.edited = true;
    h.type('新版');
    assert.equal(h.has('這段回應是照'),!fallback);
    assert.equal(h.has('完成會存現在'),!guest);
    assert.equal(h.calls('ask').length,1);
  });
}
test('等待中回去改字、重問、直接完成，舊結果都不畫',async () => {
  const ask = deferred(), opts = {reflect:true,ask,complete:deferred()}, h = setup(opts);
  h.click('看 AI 陪伴'); h.click('返回'); h.type('改');
  opts.ask = deferred(); h.click('看 AI 陪伴');
  ask.resolve({status:'save-failed'}); await tick();
  assert.ok(h.has('正在等回應'));
  h.click(finish); h.ui.reward(prize);
  opts.ask.resolve({status:'ok',text:'晚回'}); opts.complete.resolve({ok:true}); await tick();
  assert.equal(h.calls('ask').length,2);
  assert.equal(h.calls('stop').length,2);
  assert.ok(!h.has('晚回') && h.has('裝備已領取'));
});
test('補看、未入袋、書卷、節點、稱號、同日另一章', () => {
  const h = setup();
  h.ui.reward({...prize,xp:0,items:[{...hat,owned:false}],titles:[{...hat,slot:'title'}],
    book:{name:'民數記',done:36,total:36},node:{title:'里程',text:'節點'},other:{key:'K',label:'另一章'}});
  for (const t of ['補看這一章的裝備','全文','民 9:1','節錄','走完了民數記','里程','節點','新稱號','36 / 36']) assert.ok(h.has(t),t);
  for (const t of ['已入袋','XP','試穿']) assert.ok(!h.has(t));
  h.click('同日另一章・另一章');
  assert.deepEqual(h.calls('finish'),[['finish','K']]);
});
for (const first of [hat,bg]) test('先穿'+first.name+'，再穿另一件，試穿、穿上、卸下均保留焦點', () => {
  const h = setup();
  h.ui.reward(prize);
  const heading = h.find('h1');
  assert.ok(h.has('累積 1 天・+35 XP') && h.has('民9'));
  h.click('試穿背景');
  const count = h.focus.length;
  const tab = h.find('button','帽子・草帽點一下試穿');
  tab.click(); h.ui.update();
  assert.ok(h.has('試穿中・帽子、背景'));
  assert.equal(h.calls('wear').length,0);
  const order = first === hat ? [hat,bg] : [bg,hat];
  for (const [n,i] of order.entries()) {
    const label = i === hat ? '帽子' : '背景';
    h.click(label+'・'+i.name+'試穿中');
    h.click('穿上'+label+'・'+i.name);
    assert.equal(h.calls('wear').length,n+1);
    assert.deepEqual(h.calls('wear')[n],['wear',i.slot,i.id]);
    if (!n) assert.ok(h.has('仍在試穿'));
    assert.deepEqual([...h.timers.values()],[2600]);
  }
  assert.ok(h.has('目前穿搭'));
  assert.equal(h.focus.length,count);
  assert.equal(h.scroll.length,count-1);
  h.click('卸下目前的'+(first === hat ? '背景' : '帽子'));
  assert.deepEqual(h.calls('wear').at(-1),['wear',order[1].slot,null]);
  h.click('回到領獎');
  assert.equal(h.find('h1'),heading);
  assert.ok(h.has('已穿上・查看'));
  assert.equal(h.timers.size,0);
});
test('同部位互換且另一件仍列名', () => {
  const items = [hat,{...hat,id:'h2',name:'皇冠',emoji:'👑'}], h = setup({items});
  h.ui.reward({...prize,items});
  h.click('試穿帽子'); h.click('帽子・皇冠點一下試穿');
  h.click('穿上帽子・皇冠');
  assert.ok(h.find('button','帽子・草帽點一下試穿'));
  assert.deepEqual(h.calls('wear'),[['wear','hat','h2']]);
  h.ui.unmount();
});
test('衣櫃可單開，同圖合併、全列來源與臉孔例外', () => {
  const items = [hat,{...hat,id:'2',name:'另一頂'},{...hat,id:'3',slot:'body',name:'首領',emoji:'🧔'}];
  const h = setup({wardrobe:true,items});
  h.w.outfit.hat = {status:'many',value:'👒',sources:items.slice(0,2)};
  h.w.outfit.body = {status:'one',value:'🧔',maybeFace:true,sources:[items[2]]};
  h.ui.update();
  assert.ok(h.has('2 件裝備共用') && h.has('另一頂') && h.has('草帽'));
  assert.ok(h.has('相同外觀使用中'));
  h.click('衣服相同外觀');
  assert.ok(h.has('看不出有沒有穿上'));
  assert.equal(h.calls('wear').length,0);
  h.click('手持無');
  assert.ok(h.has('這個部位還沒有收藏。'));
});
for (const mode of ['pick','confirm','off']) test('約定 '+mode, () => {
  const h = setup({prev:mode === 'pick' ? '' : 'bed'});
  h.ui.reward(prize);
  if (mode === 'off') h.click('換一個');
  h.click({pick:'睡前',confirm:'是',off:'以後不用問我'}[mode]);
  h.ui.update();
  assert.deepEqual(h.calls('commit'),[['commit',mode === 'off' ? 'off' : 'bed',mode]]);
  assert.ok(h.has(mode === 'off' ? '好，不再問了。' : '好，明天「睡前」見'));
});
for (const ok of [true,false]) test('分享 '+ok,async () => {
  const copy = deferred(), opts = {copy}, h = setup(opts);
  h.ui.reward({...prize,items:[hat]});
  h.click('複製分享給小組');
  opts.copy = deferred(); h.click('複製分享給小組');
  opts.copy.resolve(ok); await tick();
  copy.resolve(!ok); await tick();
  assert.equal(h.has('小組文字'),!ok);
  assert.ok(h.has(ok ? '已複製' : '沒有複製成功'));
  assert.deepEqual(h.calls('copy')[0],['copy',prize.shareText]);
});
test('已完成、舊紀錄晚到、最後一版重存、補領', () => {
  const h = setup({view:{done:true,claimable:true,choices:[],late:{text:'全文\n第二段',bad:true}}});
  assert.ok(!h.find('textarea') && h.has('全文\n第二段'));
  h.click('再存一次');
  h.v.late.bad = false;
  h.v.interact = {lines:[{ref:'2',text:'晚到經文'}]};
  h.ui.update();
  assert.ok(h.has('晚到經文') && !h.find('button','再存一次'));
  assert.equal(h.focus.length,1);
  h.click('領取裝備');
  assert.equal(h.calls('replay').length,1);
  assert.equal(h.calls('retryLate').length,1);
});
test('view 為 null 不留畫面', () => {
  const opts = {}, h = setup(opts);
  opts.gone = true; h.ui.update();
  assert.equal(h.box.children.length,0);
  assert.equal(setup(opts).box.children.length,0);
});
for (const kind of ['ask','copy','complete']) test('收掉後晚回 '+kind, async () => {
  const job = deferred(), h = setup({reflect:true,[kind]:job});
  if (kind === 'copy') h.ui.reward(prize);
  h.click({ask:'看 AI 陪伴',complete:finish,copy:'複製分享給小組'}[kind]);
  const node = h.box.children[0], before = node.textContent;
  h.ui.unmount();
  job.resolve(kind === 'ask' ? {status:'save-failed'} : kind === 'copy' ? false : {ok:false,reason:'save-failed'});
  await tick();
  assert.equal(node.textContent,before);
  assert.equal(h.box.children.length,0);
});
test('圖章延遲、特例、失敗退回圖示', () => {
  const { art } = setup();
  for (const [slot,emoji,n] of [['hat','🕊️',6],['body','🫀',3],['body','🗒️',2]]) {
    const [icon,pic] = art.jewel({slot,emoji}).children;
    assert.equal(pic.loading,'lazy');
    assert.ok(pic.src.endsWith('tile-'+n+'.webp'));
    pic.onload(); assert.ok(icon.hidden);
    pic.onerror(); assert.ok(!icon.hidden && pic.hidden);
  }
  assert.equal(art.jewel({...hat,slot:'title'}).children.length,1);
  // 沒有專屬圖的背景、衣服顯示自己的圖示，不退回同一張通用圖（收藏裡才分得出是哪一件）
  for (const slot of ['bg','body','hat','hand']) {
    const all = art.jewel({slot,emoji:'🌆'}).children;
    assert.equal(all.length,1);
    assert.equal(all[0].textContent,'🌆');
  }
});
test('檔案大小與畫面邊界', () => {
  const flow = ['flow.js','wear.js','gear-refs.js','flow.css'];
  const bytes = files => files.reduce((n,f) => n+gzipSync(source(f)).length,0);
  assert.ok(bytes(flow)<=26000);
  assert.ok(bytes(fs.readdirSync('ui/home').filter(f => !flow.includes(f) && !['pages.js','calendar.js','pages.css','pages-data.js','guide.js','entry.css','sheets.css','art.js'].includes(f) && /\.(css|js)$/.test(f)))<=34627);
  assert.ok(bytes(['art.js'])<=7168);   // 章畫標題與提示會隨每批內容變多，2027-01-01 起自己一條上限（第二批多七章，由 6,656 調到 7,168）；上一行同時扣掉它原本的 5,373，其他檔沒有放寬
  assert.ok(bytes(['entry.css'])<=1536);   // 登入頁樣式：只有沒登入、沒建角色的人會載
  assert.ok(bytes(['sheets.css'])<=2560);   // 書卷介紹、曠野呼聲的樣式：自己一條上限
  assert.ok(bytes(['guide.js'])<=4160);   // 教學另外載，自己一條上限；2027-01-01 加譯本標示，由 4096 放寬
  const code = source('flow.js')+source('wear.js');
  const boundary = /innerHTML|setInterval|fetch\(|localStorage|track\(|applyXp|checkAwards|checkAchievements|completionXp|items\.push|\b(?:35|25)\b/;
  assert.doesNotMatch(code,boundary);
  for (const mutation of ['applyXp(35)','items.push(i)']) assert.match(code+mutation,boundary);
  const css = source('flow.css');
  assert.doesNotMatch(css,/!important|--(?!jh-)[a-z]/);
  for (const m of css.replace(/@media[^{]+\{/g,'').matchAll(/([^{}]+)\{/g)) assert.match(m[1].trim(),/^\.jh-root/);
});
test('重新進入的落點、組字與閱讀往返', () => {
  for (const mode of ['response','draft','answer']) {
    const h = setup({view:{session:{confirmed:true,choice:'C',draft:mode === 'draft' ? '我的字' : '',
      companion:{text:mode === 'answer' ? '上一版' : ''}}}});
    if (mode === 'response') {
      assert.ok(h.has('給你的回應'));
      continue;
    }
    const ta = h.find('textarea');
    ta.events.compositionstart(); ta.value = '組字';
    h.ui.update();
    assert.equal(ta.value,'組字');
    ta.events.compositionend(); ta.events.input();
    h.click('回看金句與導讀'); h.ui.show();
    assert.equal(h.find('textarea'),ta);
    assert.equal(h.focus.length,1);
    assert.equal(h.scroll.length,0);
  }
});
test('領獎同步只換存檔和穿著，跨試穿的複製回覆作廢',async () => {
  const copy = deferred(), h = setup({copy});
  h.ui.reward(prize);
  h.click('複製分享給小組');
  const title = h.find('h1'), b = h.find('button','試穿帽子');
  h.v.save.text = '已存';
  h.w.outfit.hat = {status:'many',value:'👒'};
  h.ui.update();
  assert.equal(h.find('button','查看穿搭'),b);
  assert.ok(h.find('div','帽子・已入袋・相同外觀使用中') && h.has('已存'));
  h.click('試穿背景'); h.click('回到領獎');
  copy.resolve(true); await tick();
  assert.equal(h.find('h1'),title);
  assert.ok(!h.has('已複製'));
});
test('直接完成空白與已完成的四格只讀', () => {
  const h = setup({complete:deferred()});
  h.click('CC選項'); h.click('確認選擇'); h.click('下一步：默想');
  h.click('這次先不寫，下一步'); h.click('直接完成，領取裝備');
  assert.equal(h.calls('ask').length,0);
  assert.equal(h.calls('complete').length,1);
  const done = setup({reflect:true,view:{done:true}});
  assert.ok(done.has('回饋') && done.has('問題') && done.has('引導'));
  assert.ok(!done.find('button','AA選項') && !done.find('textarea'));
});
test('僅在記憶體故意加問 AI、重送完成、讓舊複製覆寫，觀察值均會改變',async () => {
  for (const [name,insert] of [['ask','a.ask();'],['complete','a.complete();']]) {
    const h = setup({reflect:true,complete:deferred(),ask:deferred(),
      mutate:s => s.replace('const result = await a.complete();',insert+' const result = await a.complete();')});
    h.click(finish);
    assert.equal(h.calls(name).length,name === 'ask' ? 1 : 2);
  }
  const copy = deferred(), opts = {copy,mutate:s => s.replace('run !== copyRun ||','')};
  const h = setup(opts);
  h.ui.reward(prize);
  h.click('複製分享給小組'); opts.copy = deferred(); h.click('複製分享給小組');
  opts.copy.resolve(true); await tick();
  copy.resolve(false); await tick();
  assert.ok(h.has('沒有複製成功'));
});
test('定稿中文字與圓章資產', () => {
  const card = fs.readFileSync('docs/integration/cards-v9/C2b.md','utf8').split('### 5.7')[1].split('## 6')[0];
  for (const file of ['flow.js','wear.js']) {
    for (const [,part] of source(file).matchAll(/'([^'\n]*[\u3400-\u9fff][^'\n]*)'/g)) assert.ok(card.includes(part.trim()),part);
  }
  const art = setup().art;
  const keys = [...source('art.js').matchAll(/'((?:hat|hand|body|bg)\|[^']+)':/g)].map(m => m[1]);
  assert.ok(keys.length > 30);
  for (const key of keys) {
    const [slot,emoji] = key.split('|');
    const pic = art.jewel({slot,emoji}).children[1];
    assert.ok(pic.src.startsWith('img/home/leaf/') && fs.existsSync(pic.src),key);
  }
});
test('回看時存檔失敗不移動閱讀頁，返回仍保留文字',async () => {
  const ask = deferred(), h = setup({reflect:true,ask});
  h.click('看 AI 陪伴');
  h.click('回看金句與導讀');
  h.box.hidden = true;
  ask.resolve({status:'save-failed'}); await tick();
  h.box.hidden = false;
  h.ui.show();
  assert.equal(h.find('textarea').value,'草稿');
  assert.ok(h.has('默想沒存成功'));
  assert.equal(h.focus.length,2);
  assert.deepEqual(h.scroll,[0]);
});

// 每一個案例先跑原檔，再只在獨立 VM 改壞一處，必須由斷言抓到差異。
function regression(name, from, to, verify, module = 'Flow') {
  test(name, async () => {
    await verify({});
    assert.ok(source(module.toLowerCase()+'.js').includes(from),from);
    await assert.rejects(verify({module, mutate:code => code.replace(from,to)}),
      e => e.code === 'ERR_ASSERTION');
  });
}
for (const result of [undefined,{status:'stale'}]) {
  regression('AI 退回默想 '+result?.status,
    "result.status === 'stale') return go('reflect');","result.status === 'stale') return;",async patch => {
      const ask = deferred(), h = setup({...patch,reflect:true,ask});
      h.click('看 AI 陪伴');
      ask.resolve(result); await tick();
      assert.ok(!h.has('正在等回應'));
      assert.equal(h.find('textarea')?.value,'草稿');
    });
}
for (const reason of ['save-failed','cancelled']) {
  regression('等待中完成失敗不留空框 '+reason,
    'frame.hidden = !waiting && !c.text;', 'frame.hidden = false;',async patch => {
      const complete = deferred(), h = setup({...patch,reflect:true,ask:deferred(),complete});
      h.click('看 AI 陪伴'); h.click(finish);
      complete.resolve({ok:false,reason}); await tick();
      assert.ok(!h.has('正在等回應'));
      assert.ok(!h.box.visible().some(n => n.className === 'jh-answer'));
      assert.equal(h.find('button',finish).disabled,false);
    });
}
regression('穿上後回原位置與原鈕','target.focus({ preventScroll:true });','focus();',async patch => {
  const h = setup(patch);
  h.ui.reward(prize);
  h.window.scrollY = 463;
  const trigger = h.find('button','試穿帽子');
  trigger.click(); h.click('穿上帽子・草帽'); h.click('回到領獎');
  assert.equal(h.scroll.at(-1),463);
  assert.equal(h.focus.at(-1),trigger);
  assert.equal(trigger.textContent,'已穿上・查看');
});
test('試穿入口已移除時回標題',() => {
  const h = setup();
  h.ui.reward(prize);
  const trigger = h.find('button','試穿帽子');
  trigger.click(); trigger.remove(); h.click('回到領獎');
  assert.equal(h.focus.at(-1),h.find('h1'));
});
regression('領獎時換人由正式視窗接手',"throw new Error('gone');",'return;',async patch => {
  const h = setup(patch);
  patch.gone = true;
  assert.throws(() => h.ui.reward(prize),/gone/);
  assert.equal(h.box.children.length,0);
});
regression('單開衣櫃不自動試穿','.find(Boolean);','.find(Boolean) || all[0];',async patch => {
  const h = setup({...patch,wardrobe:true});
  assert.ok(h.has('目前穿搭'));
  assert.ok(!h.has('穿上背景'));
  assert.equal(h.calls('wear').length,0);
},'Wear');
regression('完成後 done 同步不能蓋掉領獎',"page !== 'reward' && page !== 'done'","page !== 'done'",async patch => {
  const complete = deferred(), h = setup({...patch,reflect:true,complete});
  h.click(finish); h.ui.reward(prize);
  const heading = h.find('h1');
  complete.resolve({ok:true}); await tick();
  assert.equal(h.v.done,true);
  h.ui.update();
  assert.equal(h.find('h1'),heading);
});
regression('確認時選項已不存在','selected = undefined;','',async patch => {
  const h = setup(patch);
  h.click('AA選項'); h.v.choices.shift(); h.click('確認選擇');
  assert.ok(h.find('button','確認選擇')?.disabled);
  assert.ok(!h.find('button','AA選項'));
  h.click('CC選項'); h.click('確認選擇');
  assert.equal(h.s.choice,'C');
});
regression('busy 後可以重試','busy = completeButton.disabled = false;','completeButton.disabled = false;',async patch => {
  const complete = deferred(), h = setup({...patch,reflect:true,complete});
  h.click(finish); complete.resolve({ok:false,reason:'busy'}); await tick();
  assert.equal(h.find('textarea').readOnly,false);
  h.click(finish);
  assert.equal(h.calls('complete').length,2);
});
regression('完成中返回無效','valid(id) && !busy &&','valid(id) &&',async patch => {
  const h = setup({...patch,reflect:true,complete:deferred()});
  const ta = h.find('textarea');
  h.click(finish); h.click('返回');
  assert.equal(h.find('textarea'),ta);
  assert.equal(h.calls('back').length,0);
});
regression('領獎更新同步到已開的衣櫃','wear?.update();','',async patch => {
  const h = setup(patch);
  h.ui.reward(prize); h.click('試穿帽子');
  h.w.outfit.hat = {status:'one',value:hat.emoji,sources:[hat]};
  h.ui.update();
  assert.ok(h.find('button','帽子・草帽已穿上'));
  assert.ok(h.has('目前穿搭'));
});
regression('卸載連同衣櫃計時器一併收掉','alive = false;\n      wear?.unmount();','alive = false;',async patch => {
  const h = setup(patch);
  h.ui.reward(prize); h.click('試穿帽子'); h.click('穿上帽子・草帽');
  assert.equal(h.timers.size,1);
  h.ui.unmount();
  assert.equal(h.timers.size,0);
});
regression('確認後所有選項鎖定','b.disabled = s.confirmed;','b.disabled = false;',async patch => {
  const h = setup(patch);
  h.click('AA選項'); h.click('確認選擇'); h.click('返回');
  for (const k of 'ABCD') {
    const b = h.find('button',k+k+'選項');
    assert.ok(b.disabled);
    b.click();
  }
  assert.equal(h.s.choice,'A');
  assert.equal(h.calls('confirm').length,1);
});
regression('同部位替換保留另一部位試穿','trial[slot] = i.id;','delete trial.bg; trial[slot] = i.id;',async patch => {
  const items = [bg,hat,{...hat,id:'c',name:'皇冠',emoji:'👑'}], h = setup({...patch,items});
  h.ui.reward({...prize,items}); h.click('試穿背景');
  h.click('帽子・草帽點一下試穿'); h.click('帽子・皇冠點一下試穿');
  assert.ok(h.has('試穿中・帽子、背景'));
  h.click('穿上帽子・皇冠');
  assert.ok(h.has('背景仍在試穿'));
  h.click('帽子・草帽點一下試穿');
  assert.ok(h.find('button','穿上帽子・草帽'));
  assert.deepEqual(h.calls('wear'),[['wear','hat','c']]);
  h.ui.unmount();
},'Wear');
regression('未入背包的獎品沒有試穿入口','if (i.owned && !title)','if (!title)',async patch => {
  const h = setup({...patch,items:[bg]});
  h.ui.reward({...prize,items:[bg,{...hat,owned:false}]});
  assert.ok(!h.find('button','試穿帽子'));
  h.click('試穿背景');
  assert.ok(!h.has('草帽'));
});
regression('場景圖失敗時隱藏整個人像框','scene.onerror = () => { box.hidden = true; };','',async patch => {
  const h = setup({...patch,wardrobe:true});
  const scene = h.box.visible().find(el => el.className === 'panorama');
  scene.onerror();
  assert.ok(!h.box.visible().some(n => n.className.includes('jh-portrait')));
  assert.ok(h.has('目前穿搭') && h.find('button','帽子無'));
},'Art');
regression('同部位穿上第二件後仍可試穿第一件','trial[slot] = i.id;',
  "if (!actions.worn().outfit[slot]) trial[slot] = i.id;",async patch => {
    const items = [hat,{...hat,id:'c',name:'皇冠',emoji:'👑'}];
    const h = setup({...patch,items});
    h.ui.reward({...prize,items});
    h.click('試穿帽子'); h.click('帽子・皇冠點一下試穿'); h.click('穿上帽子・皇冠');
    h.click('帽子・草帽點一下試穿');
    assert.ok(h.find('button','穿上帽子・草帽'));
    assert.ok(h.find('button','帽子・皇冠已穿上'));
    assert.deepEqual(h.calls('wear'),[['wear','hat','c']]);
    h.ui.unmount();
  },'Wear');
