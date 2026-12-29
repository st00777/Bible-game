'use strict';
// From the worktree root: node ui/reader/dev/verify.cjs <isolated test dir> <output dir> <suite>
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const [site, out, suite] = process.argv.slice(2);
assert(site && out && /^(before|layout|cloud|help|flows|faults|gallery|perf|baseline|staging|edges|mutations)$/.test(suite));
assert(fs.readFileSync(path.join(site,'bible-game-v2.html'),'utf8').includes('src="isolated/firebase-shim.js"'));
fs.mkdirSync(out,{recursive:true});
const stats={suite,node:process.version,playwright:require('playwright/package.json').version,checks:[],errors:[]};
const sizes=[[390,844],[360,740],[320,568],[844,390]];
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const save=()=>fs.writeFileSync(path.join(out,suite+'.json'),JSON.stringify(stats,null,2)+'\n');
const check=(ok,key,details)=>{stats.checks.push({key,ok:!!ok,details});if(!ok){save();throw Error(key+' '+JSON.stringify(details??{}).slice(0,450))}};
const date={9:'2026-12-22',20:'2027-01-01',26:'2027-01-06'};
let browser,loopback;
const version=/GAME_VERSION = '([^']+)'/.exec(fs.readFileSync(path.join(site,'content.js'),'utf8'))[1];   // 當作看過公告，免得公告擋住點按
async function serve(){
  const types={'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.html':'text/html'};
  loopback=require('node:http').createServer((req,res)=>{
    const f=new URL(req.url,'http://127.0.0.1').pathname.slice(1);
    const type=types[path.extname(f)];
    if(!type||!/^[a-zA-Z0-9._/-]+$/.test(f)||f.includes('..')||!fs.existsSync(path.join(site,f))){
      res.writeHead(404);res.end();return;
    }
    const buf=fs.readFileSync(path.join(site,f));
    const zip=type!=='image/webp';
    res.writeHead(200,{'Content-Type':type,...(zip?{'Content-Encoding':'gzip'}:{})});
    res.end(zip?require('node:zlib').gzipSync(buf):buf);
  });
  await new Promise(r=>loopback.listen(0,'127.0.0.1',r));
}
async function page(n,size=[390,844],font='md',opts={}) {
  const [width,height]=size, calls=[];
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,timezoneId:'Asia/Taipei',serviceWorkers:'block',reducedMotion:opts.reduce?'reduce':'no-preference'});
  p.setDefaultTimeout(4200);
  p.on('pageerror',e=>stats.errors.push(String(e)));
  const base=loopback?'http://127.0.0.1:'+loopback.address().port+'/':'https://reader.test/';
  await p.route('**/*',async r=>{
    const u=new URL(r.request().url()), f=u.pathname.slice(1);
    if(u.origin+'/'!==base || !/^[a-zA-Z0-9_./-]+$/.test(f)||f.includes('..')){stats.errors.push('blocked '+u.origin);return r.abort()}
    if(f==='favicon.ico')return r.fulfill({status:204});
    const file=path.join(site,f);
    if(!fs.existsSync(file))return r.fulfill({status:404,body:''});
    if(/^(ui|img)\/reader\//.test(f))calls.push(f);
    if(opts.block && f.endsWith(opts.block))return r.fulfill({status:404,body:''});
    if(opts.latency && f.startsWith("ui/reader/"))await pause(opts.latency);
    if(opts.slow && f.startsWith('img/reader/'))await pause(opts.slow);
    if(p.isClosed())return;
    if(opts.edit?.[f])return r.fulfill({contentType:f.endsWith(".js")?"text/javascript":"text/css",body:opts.edit[f](fs.readFileSync(file,'utf8'))});
    if(loopback)return r.continue();
    await r.fulfill({path:file});
  });
  await p.addInitScript(({day,font,night,seen})=>{
    const D=Date,t=D.parse(day+'T'+(night?'23':'12')+':00:00+08:00')-D.now();
    window.Date=class extends D{constructor(...args){super(...(args.length?args:[D.now()+t]))}static now(){return D.now()+t}};
    if(!sessionStorage.seeded){
      const player={setup:true,name:'合成旅人',gender:'n',level:1,xp:10,streak:0,hat:'',body:'🧑',item:'',bg:'🌿',title:'',items:[],completed:{},rewardClaimed:{},rewardClaimedMigrated:true};
      for(const [k,v] of Object.entries({login_choice_made:'1',tut_done:'1',last_seen_version:seen,bible_state_owner:'guest',bible_state:JSON.stringify(player),fontSize:font}))localStorage.setItem(k,v);
      sessionStorage.seeded='1';
    }
  },{day:date[n],font,night:!!opts.night,seen:version});
  await p.goto(base+'bible-game-v2.html'+(opts.user?'?fakeuser=a':''));
  await p.waitForFunction(ch=>typeof selectedChapter!=='undefined'&&selectedChapter===ch&&!document.querySelector('#login-busy'),'NUM'+n);
  await p.locator(n===20?'.merged-day-card:first-child':'#day-info-btn').tap();
  await p.locator(width===844&&font==='lg'?'.mood-chip:first-child':'.mood-skip').tap();
  await p.waitForFunction(()=>document.body.classList.contains('focus-mode'));
  await pause(opts.reduce?310:760);
  p.calls=calls;
  p.beforeWidth=await p.evaluate(()=>document.documentElement.scrollWidth);
  assert.equal(calls.length,0);
  p.open=async()=>{
    await p.locator('#reader-entry button').tap();
    await p.waitForSelector('.jr-root');
    // 一般操作等待最後的「往下」按鈕。冷開 perf 直接按入口，另計金句時間。
    await Promise.all([p.waitForSelector('.jr-proceed'),pause(opts.reduce?110:480)]);
    assert.equal(await p.locator('.jr-root').count(),1);
  };
  p.shot=async(name,fullPage=false)=>p.screenshot({path:path.join(out,name+'.png'),fullPage});
  return p;
}
async function layout(before){
  for(const n of [20,26])for(const size of [...sizes,...(n===20?[[375,812]]:[])])for(const font of ['md','lg']){
    const p=await page(n,size,font), [w]=size, key=n+'-'+w+'-'+font;
    await p.open();
    const shape=await p.evaluate(()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect();
      const f=rect('.jr-figure'), r=rect('.jr-root'), b=rect('#focus-bar');
      const points=[...document.querySelectorAll('.jr-marker')].map(m=>{const a=m.getBoundingClientRect();return [+((a.x+22-f.x)/f.width).toFixed(3),+((a.y+22-f.y)/f.height).toFixed(3)]});
      return {width:document.documentElement.scrollWidth,bounds:f.left>=r.left-1&&f.right<=r.right+1,figure:[f.width,f.height],points,bar:b.bottom};
    });
    shape.before=p.beforeWidth;
    if(n===20&&!before){
      const [width,height]=shape.figure;
      const scaledWidth=Math.max(width,height*1280/854);
      const anchors=[[.64,.52],[.32,.24]];
      shape.aligned=shape.points.length===2&&shape.points.every(([x,y],i)=>
        Math.abs((x-.5)*width-(anchors[i][0]-.5)*scaledWidth)<1 &&
        Math.abs(y-anchors[i][1])*height<1);
      assert(shape.aligned,key+' cropped image anchors');
    }
    if(!before)check(shape.width===shape.before&&shape.bounds,key+' width',shape);
    if(n===20&&w!==844&&font==='md')await p.shot('rock-'+w);
    if(n===26&&w>=360&&w<=390)await purpose(p,key);
    for(let i=0;i<(n===20?2:3);i++){
      const m=p.locator('.jr-marker').nth(i);
      await m.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await pause(60);
      const t=Date.now();
      await m.tap();
      await pause(150);
      const d=await p.evaluate(i=>{
        const q=s=>document.querySelector(s), rect=s=>q(s).getBoundingClientRect(), marker=document.querySelectorAll('.jr-marker')[i];
        const note=document.getElementById(marker.getAttribute('aria-controls'));
        const line=document.createRange();line.selectNodeContents(note.lastChild);
        const top=rect('#focus-bar').bottom, bottom=innerHeight;
        const f=rect('.jr-figure'), m=marker.getBoundingClientRect(), first=[...line.getClientRects()].find(r=>r.width>1),help=rect('.jr-ask-help');
        return {ratio:+(Math.max(0,Math.min(f.bottom,bottom)-Math.max(f.top,top))/f.height).toFixed(3),
          marker:m.top>=top&&m.bottom<=bottom&&marker.contains(document.elementFromPoint(m.x+22,m.y+22)),
          first:!!first&&first.top>=top&&first.bottom<=bottom&&(first.bottom<=help.top||first.right<=help.left),
          focus:document.activeElement===note,linked:marker.ariaExpanded==='true'&&document.querySelectorAll('.jr-entry')[i].ariaExpanded==='false'&&marker.getAttribute('aria-label').includes('已看'),
          geometry:[top,m.top,m.bottom,first?.top,first?.bottom,help.top]};
      },i);
      d.ms=Date.now()-t;
      if(i===1||!d.first||!d.marker)await p.shot(key+'-spot'+i);
      check(before||((w===320||w===844||d.ratio>=.5)&&d.marker&&d.first&&d.focus&&d.linked&&d.ms<=500),key+' point '+i,d);
    }
    if(!before){
      const entry=p.locator('.jr-entry').first();
      await entry.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      for(let j=0;j<2;j++){
        const y=(await entry.boundingBox()).y;
        await entry.tap();await pause(90);
        check(Math.abs((await entry.boundingBox()).y-y)<2,key+' stable list '+j);
      }
    }
    await p.close();
  }
}
async function purpose(p,key){
  const d=await p.evaluate(()=>{const rect=s=>document.querySelector(s).getBoundingClientRect(),a=rect('.jr-purpose');return [rect('#focus-bar').bottom,a.top,a.bottom,rect('.jr-ask-help').top,rect('.jr-banner').top]});
  check(d[0]<=d[1]&&d[2]<d[3]&&d[2]<d[4],key+' purpose',d);
}
const launch=()=>chromium.launch({channel:'chrome',args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
async function main(){
  if(['perf','baseline'].includes(suite)&&!process.env.READER_INTERCEPT)await serve();
  browser=await launch();
  stats.chrome=browser.version();
  try{
    await ({before:()=>layout(true),layout:()=>layout(false),cloud:()=>cloud(),help:()=>help(),flows:()=>flows(),faults:()=>faults(),perf,baseline:perf,staging,gallery:()=>gallery(),edges:()=>edges(),mutations:()=>mutations()})[suite]();
    assert.deepEqual(stats.errors,[]);
    console.log(suite,stats.checks.length,'checks');
  }finally{save();await browser.close();loopback?.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});

async function sampleCloud(p,steps){
  return p.evaluate(async steps=>{
    const q=s=>document.querySelector('.jr-stage .jr-'+s);
    const rows=[],bad=[];
    const css=s=>getComputedStyle(q(s));
    for(const [to,ms] of steps){
      const b=document.querySelectorAll('.jr-choice')[to];
      b.dispatchEvent(new MouseEvent('click',{detail:1,bubbles:true}));
      const start=performance.now();
      for(let t=0;t<=ms;t+=50){
        if(t)await new Promise(r=>setTimeout(r,Math.max(0,t-performance.now()+start)));
        const fire=+css('flame').opacity, show=+css('callout').opacity;
        const travel=-new DOMMatrixReadOnly(css('pillar').transform).m42/(parseFloat(css('pillar').height)*.22);
        const label=q('callout').textContent;
        const correct=['雲柱','火柱','雲彩收上去'][to]===label && [fire<=.5&&travel<=.5,fire>=.5,travel>=.5][to];
        const row=[to,t,Math.round(performance.now()-start),+fire.toFixed(3),+travel.toFixed(3),+show.toFixed(3),label];
        if((show>=.5&&!correct)||(t>=900&&show!==1)||b.ariaPressed!=='true'||!q('explanation').textContent)bad.push(row);
        rows.push(row);
      }
    }
    return {bad,rows};
  },steps);
}
async function cloud(){
  // 「看金句」：捲到的標題要在返回列下面看得到（舊畫面的返回列黏在頂端）
  for(const size of [[390,844],[320,568]])for(const font of ['md','lg']){
    const p=await page(9,size,font);await p.open();
    await p.waitForFunction(()=>{const b=document.querySelector('.jr-direct');return b&&!b.disabled});
    await p.locator('.jr-direct').tap();await pause(150);
    const d=await p.evaluate(()=>{
      const h=[...document.querySelectorAll('.jr-heading')].find(e=>e.textContent==='今日金句').getBoundingClientRect();
      return {bar:document.querySelector('#focus-bar').getBoundingClientRect().bottom,top:h.top,bottom:h.bottom,
        focus:document.activeElement===document.querySelector('.jr-verse')};
    });
    check(d.top>=d.bar&&d.bottom<=size[1]/2&&d.focus,'direct heading '+size[0]+' '+font,d);
    await p.close();
  }
  for(const reduce of [false,true]){
    const p=await page(9,[390,844],'md',{reduce});await p.open();
    await p.waitForSelector('.jr-ready');
    if(reduce)await p.locator('.jr-swap').tap();
    const steps=[1,2,0,2,1,0].map(i=>[i,reduce?0:950]);
    if(!reduce)steps.push([1,100],[2,100],[0,300],[1,450],[0,950],[2,400],[1,500],[2,950]);
    const {bad,rows}=await sampleCloud(p,steps);
    fs.writeFileSync(path.join(out,reduce?'instant.json':'50ms.json'),JSON.stringify(rows));
    check(!bad.length,'scene match '+(reduce?'instant':'50ms'),{samples:rows.length,bad:bad.slice(0,5)});
    if(reduce){
      const motion=await p.locator('.jr-cloud').evaluate(e=>e.getAnimations({subtree:true}).map(a=>[
        a.effect.target.getAttribute('class'),a.transitionProperty,a.animationName,a.effect.getTiming().duration]));
      check(!motion.length,'no motion',motion);
    }
    else{
      await p.locator('.jr-choice').first().tap();await pause(950);
      await p.locator('.jr-choice').nth(1).tap();await pause(100);await p.shot('fire-start');
      await pause(900);await p.shot('fire-end');
      await p.locator('.jr-choice').last().tap();
    }
    await p.keyboard.press('Escape');await pause(80);
    check(await p.evaluate(()=>!document.querySelector('.jr-root')&&!document.getAnimations().some(a=>a.effect?.target?.closest('.jr-root'))),'close clears');
    await p.close();
  }
}
async function help(){
  for(const size of sizes)for(const n of [9,20,26]){
    const p=await page(n,size,'lg');await p.open();
    for(const pos of ['top','mid','end']){
      const d=await p.evaluate(pos=>{
        const q=s=>document.querySelector(s),r=q('.jr-root').getBoundingClientRect();
        if(pos!=='top')scrollBy({top:pos==='mid'?r.top+r.height/2-innerHeight/2:r.bottom-innerHeight+8,behavior:'instant'});
        const h=q('.jr-ask-help'),b=h.getBoundingClientRect(),a=q('.jr-proceed').getBoundingClientRect();
        return {hit:h.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)),size:[b.width,b.height],visible:b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight,clear:pos!=='end'||a.bottom<=b.top,y:scrollY};
      },pos);
      check(d.hit&&Math.min(...d.size)>=44&&d.visible&&d.clear,[n,size[0],pos].join(' '),d);
      await p.locator('.jr-ask-help').tap();
      await p.waitForSelector('#feedback-overlay.show');
      await p.keyboard.press('Escape');
      assert.equal(await p.locator('.jr-root').count(),1);
      if(await p.locator('#feedback-overlay.show').count())await p.locator('#feedback-overlay button[onclick*="closeOverlay"]').first().tap();
      await p.waitForSelector('#feedback-overlay.show',{state:'detached'});
      await pause(120);
      assert(Math.abs(await p.evaluate(()=>scrollY)-d.y)<2,'form return');
    }
    await p.close();
  }
}

async function flows(){
  for(const n of [9,20,26])for(const user of [false,true]){
    let old;
    for(const fresh of [false,true]){
      const key=[n,user?'synthetic':'guest',fresh?'new':'old'].join('-');
      console.log(key);
      const p=await page(n,[390,844],'md',{user,reduce:true});
      if(fresh){
        await p.open();
        if(n===9){await p.locator('.jr-swap').tap();await p.locator('.jr-choice').last().tap()}
        else await p.locator('.jr-marker').first().tap();
        await p.locator('.jr-already').tap();
        await p.locator('.jr-proceed').tap();await pause(80);
        assert(await p.evaluate(()=>document.querySelector('#scenario-lbl').getBoundingClientRect().top>=document.querySelector('#focus-bar').getBoundingClientRect().bottom));
      }else{
        if(!await p.locator('#read-content.open').count())await p.locator('#step2-row').tap();
        await p.locator('#read-already-btn').tap();
      }
      await p.locator('#choice-A').tap();await p.locator('#choice-A').tap();await pause(1000);
      await p.locator('#refl-text').fill('合成測試');
      if(fresh){
        await p.open();
        assert.equal(await p.locator('.jr-already').count(),0);
        await p.locator('.jr-ask-help').tap();
        await p.locator('#feedback-overlay button[onclick*="closeOverlay"]').first().tap();await pause(300);
        await p.locator('.jr-root [data-act=close]').tap();
        assert.equal(await p.locator('#refl-text').inputValue(),'合成測試');
        assert.equal(await p.locator('#choice-A.selected').count(),1);
      }
      await p.locator('#complete-btn').tap();
      await p.locator('#ai-resp .green-btn').waitFor();
      assert(!await p.evaluate(()=>state.completed[selectedChapter]));
      await p.locator('#ai-resp .green-btn').tap();
      await p.waitForSelector('#reward-overlay.show');await pause(500);
      const snapshot=()=>p.evaluate(()=>({chapter:selectedChapter,done:state.completed,claimed:state.rewardClaimed,xp:state.xp,level:state.level,items:state.items.map(i=>[i.slot,i.name]),uid:currentUser?.uid||null}));
      const d=await snapshot();
      check(d.xp===60&&d.done['NUM'+n]&&d.claimed['NUM'+n]&&d.items.length>=2&&d.uid===(user?'iso-fake-a':null),key,d);
      if(fresh)assert.deepEqual(d,old);else old=d;
      await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&!!state.setup&&!document.querySelector('#login-busy'));await pause(350);
      const again=await snapshot();
      for(const k of ['done','claimed','xp','items','uid'])assert.deepEqual(again[k],d[k],key+' persisted '+k);
      await p.close();
    }
  }
}
async function faults(){
  for(const f of ['reader.js','reader.css','cloud.css','scenes.js','verses.js']){
    const opts={reduce:true,block:f},p=await page(20,undefined,'md',opts);
    await p.locator('#reader-entry button').tap();
    await p.locator('#reader-entry button').filter({hasText:'暫時打不開'}).waitFor();
    assert(await p.locator('#verse-card').isVisible());
    opts.block=null;await p.open();check(await p.locator('.jr-quote').isVisible(),f+' retry');
    await p.close();
  }
  for(const [n,file] of [[9,'num9-cloud-pillar.webp'],[20,'num20-rock.webp'],[26,'num26-census.webp']]){
    for(const mode of ['404','timeout','badsrc']){
      const opt=mode==='badsrc'?{edit:{'ui/reader/scenes.js':s=>s.replace(/src: '[0-9a-f]{8}'/g,"src: 'deadbeef'")}}:mode==='404'?{block:file}:{slow:5200};
      const p=await page(n,undefined,'md',{...opt,reduce:true});await p.open();
      if(mode==='timeout')await pause(5300);
      if(mode!=='badsrc')await p.waitForFunction(()=>__eventLog.some(e=>e.name==='reader_art_fail'));
      const d=await p.evaluate(()=>({errors:__eventLog.filter(e=>e.name==='reader_art_fail').map(e=>e.params.reason),fig:document.querySelectorAll('.jr-figure,.jr-illustration').length,quote:document.querySelector('.jr-quote').textContent===document.querySelector('#verse-text').textContent}));
      check(!d.fig&&d.quote&&String(d.errors)===({'404':'load',timeout:'timeout',badsrc:''})[mode],n+' '+mode,d);
      await p.locator('.jr-root [data-act=close]').tap();
      assert(await p.locator('#verse-card').isVisible());await p.close();
    }
  }
}

async function gallery(){
  for(const n of [9,20,26])for(const night of [false,true]){
    const p=await page(n,undefined,'md',{night});
    await p.open();
    const context=await p.evaluate(async()=>{const ctx=await _rdCtx(selectedChapter);readerUnmount();return ctx});
    check(context.isNight===night&&context.scene,'theme '+n+' '+night,{verse:context.verse.length,hard:context.guide.hard?.map(h=>h.length),merged:!!context.merged});
    for(const font of ['sm','md','lg'])for(const art of [true,false]){
      // Visual fixtures only. Remount using the actual isolated context, never a real account.
      await p.evaluate(({context,font,art})=>{
        window.fixture?.unmount();
        applyFontSize(font);
        if(!art)Object.assign(context,{scene:null,verses:{}});
        document.body.classList.add('reader-open');
        const host=document.querySelector('#reader-host');
        window.fixture=JourneyReader.mount(host,Object.freeze(context),Object.freeze({track(){}}));
        host.scrollIntoView({block:'start',behavior:'instant'});
      },{context,font,art});
      await p.waitForSelector('.jr-proceed');
      if(art)await p.waitForSelector(n===9?'.jr-ready':'.jr-marker');
      const tag=[n,font,art?'art':'text',night?'night':'day'].join('-');
      await p.shot(tag);
      if(font==='lg'&&!night&&art){
        if(n===20)assert(await p.locator('.jr-notice').filter({hasText:'21'}).count());
        await p.locator('.jr-verse').scrollIntoViewIfNeeded();
        await p.shot(tag+'-verse');
        if(context.guide.hard?.length){
          await p.locator('.jr-panel').last().evaluate(e=>{e.open=true;e.scrollIntoView({behavior:'instant'})});
          await p.shot(tag+'-hard',true);
        }
      }
    }
    if(!night){
      await p.evaluate(ctx=>{
        fixture.unmount();ctx.guide.hard=[];
        const host=document.querySelector('#reader-host');
        window.fixture=JourneyReader.mount(host,ctx,{track(){}});
      },context);
      await p.waitForSelector('.jr-proceed');
      await p.locator('.jr-panels').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
      assert.equal(await p.locator('.jr-panel').count(),1);await p.shot(n+'-no-hard');
    }
    await p.close();
  }
  for(const size of [[360,740],[390,844]]){
    const p=await page(26,size,'sm');await p.open();await purpose(p,'26-'+size[0]+'-sm');await p.shot('purpose-'+size[0]+'-sm');await p.close();
  }
}
async function mutations(){
  const edits={
    'ui/reader/reader.js':s=>s.replace("figure.scrollIntoView({ block: 'start', behavior: 'instant' });\n      } else {\n        // 收起","entry.scrollIntoView({ block: 'center', behavior: 'instant' });\n      } else {\n        // 收起"),
    'ui/reader/cloud.css':s=>s.replace('opacity 140ms linear 500ms','opacity 1ms linear 0ms')
  };
  for(const [n,f] of [[20,'ui/reader/reader.js'],[9,'ui/reader/cloud.css']]){
    const p=await page(n,undefined,'md',{edit:{[f]:edits[f]}});await p.open();
    if(n===20){
      await p.locator('.jr-marker').first().tap();await pause(250);
      const ratio=await p.evaluate(()=>{const r=document.querySelector('.jr-figure').getBoundingClientRect();return Math.max(0,r.bottom-document.querySelector('#focus-bar').getBoundingClientRect().bottom)/r.height});
      check(ratio<.5,'U1 caught center regression',ratio);
    }else{
      const {bad}=await sampleCloud(p,[[1,950]]);
      check(bad.length>0,'U2 caught premature label',bad);
    }
    await p.close();
  }
}

// Only the reader action is throttled. Separate text-mode warm start from
// uncached artwork, since NUM26 intentionally puts the roster before the verse.
async function perf(){
  // 每個案例獨立啟動 Chrome，暖開仍在同一頁先開一次。底版每章三次冷開取中位數。
  const baseline=suite==='baseline';
  for(const n of [9,20,26])for(const type of baseline?['art','art','art']:['text','art','warm','slow']){
    if(stats.checks.length){await browser.close();browser=await launch()}
    const opts=type==='text'?{edit:{'ui/reader/scenes.js':s=>s.replace(/src: '[0-9a-f]{8}'/g,"src: 'deadbeef'")}}:type==='slow'?{slow:2050,latency:150}:{};
    const p=await page(n,undefined,'md',opts);
    // 等首頁的轉場與新 Chrome 啟動工作結束。兩版相同，從按入口才開始計時。
    await pause(1600);
    assert.equal(p.calls.length,0);
    const c=await p.context().newCDPSession(p);
    await c.send('Emulation.setCPUThrottlingRate',{rate:4});
    if(type==='text'||type==='warm'){
      await p.open();await p.locator('.jr-root [data-act=close]').tap();await pause(800);
    }
    const probe=await p.evaluate(async ({n,type,baseline})=>{
      const tasks=[];
      const observer=new PerformanceObserver(l=>tasks.push(...l.getEntries().map(x=>[Math.round(x.startTime-start),x.duration])));
      observer.observe({type:'longtask'});
      const start=performance.now(),q=s=>document.querySelector(s);
      q('#reader-entry button').click();
      const ready=await new Promise(resolve=>{
        function poll(){
          const v=q('.jr-quote');
          if(v?.offsetHeight&&v.textContent===q('#verse-text').textContent)requestAnimationFrame(()=>resolve(performance.now()-start));
          else if(performance.now()-start>4500)resolve(Infinity);
          else requestAnimationFrame(poll);
        }poll();
      });
      const wait=ms=>new Promise(r=>setTimeout(r,ms));
      await wait(type==='slow'?2500:750);
      const first=q('.jr-quote').getBoundingClientRect(),visible=first.top>=q('#focus-bar').getBoundingClientRect().bottom&&first.bottom<=innerHeight;
      const art=!!q('.jr-ready,.jr-marker:not([hidden])');
      const actionAt=Math.round(performance.now()-start);
      if(art&&!baseline){
        const el=q(n===9?'.jr-choice[data-view="2"]':'.jr-marker');
        el.dispatchEvent(new MouseEvent('click',{detail:1,bubbles:true}));
        await wait(n===9?2900:500);
      }
      await wait(100);observer.disconnect();
      return {ready:Math.round(ready),visible,art,actionAt,tasks:tasks.filter(x=>x[0]>=0&&x[1]>50)};
    },{n,type,baseline});
    const k=n+' '+type;
    probe.requestFiles=p.calls;
    if(!baseline&&type==='art'&&n===9){
      await p.locator('.jr-choice').first().tap();await pause(950);
      await p.locator('.jr-choice').nth(1).tap();await pause(100);await p.shot('transition-early');
      await pause(950);await p.shot('transition-end');
    }
    console.log(k,JSON.stringify(probe));
    stats.checks.push({key:k,ok:probe.ready<=1000&&(type!=='text'||probe.visible)&&probe.art===(type!=='text')&&!probe.tasks.length,details:probe});
    save();await p.close();
  }
  if(baseline){
    assert.equal(stats.checks.length,9);
    const limit={9:130,20:120,26:180};
    stats.medians={};
    for(const n of [9,20,26]){
      const rows=stats.checks.filter(r=>r.key===n+' art');
      assert(rows.length===3&&rows.every(r=>r.details.art&&r.details.ready>0));
      stats.medians[n]=rows.map(r=>Math.max(0,...r.details.tasks
        .filter(t=>t[0]<r.details.actionAt).map(t=>t[1]))).sort((a,b)=>a-b)[1];
    }
    stats.quiet=Object.keys(limit).every(n=>stats.medians[n]<=limit[n]);
  }else{
    assert.equal(stats.checks.length,12);
    assert(stats.checks.every(x=>x.ok),'see perf.json');
  }
}

// Keyboard and visual edge cases. Pass the isolated base test/ directory as argument 5.
async function edges(){
  const baseDir=process.argv[5];
  assert(baseDir&&fs.readFileSync(path.join(baseDir,'bible-game-v2.html'),'utf8').includes('isolated/firebase-shim.js'));
  for(const n of [20,26]){
    const p=await page(n,[844,390],'lg');await p.open();
    const count=await p.locator('.jr-marker').count();
    for(let i=0;i<count;i++){
      const m=p.locator('.jr-marker').nth(i);
      await m.focus();await p.keyboard.press('Enter');await pause(100);
      const d=await p.evaluate(()=>{
        const note=document.activeElement, range=document.createRange();
        range.selectNodeContents(note.lastChild);
        const first=range.getClientRects()[0],help=document.querySelector('.jr-ask-help').getBoundingClientRect();
        return {bottom:first.bottom,right:first.right,clear:first.bottom<=help.top||first.right<=help.left,
          focused:note.classList.contains('jr-observation'),inside:first.bottom<=innerHeight};
      });
      check(d.inside&&d.clear&&d.focused,n+' keyboard landscape '+i,d);
      await p.shot('key-'+n+'-'+i);
    }
    const entry=p.locator('.jr-entry').last();
    await entry.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
    for(let i=0;i<2;i++){
      const y=(await entry.boundingBox()).y;
      await entry.tap();await pause(100);
      check(Math.abs((await entry.boundingBox()).y-y)<2,n+' list after same marker '+i);
    }
    await p.close();
  }
  for(const n of [9,20,26]){
    const opts={reduce:true};
    const p=await page(n,undefined,'md',opts);
    const data=()=>p.evaluate(()=>JSON.stringify([state.completed,state.items,state.xp,state.level,state.rewardClaimed]));
    const initial=await data();
    await p.open();
    await p.locator('.jr-root [data-act=close]').tap();
    assert.equal(await data(),initial);
    opts.edit=Object.fromEntries(['reader.js','reader.css','cloud.css'].map(name=>{
      const f='ui/reader/'+name;
      return [f,()=>fs.readFileSync(path.join(baseDir,f),'utf8')];
    }));
    await p.reload();await p.waitForSelector('#reader-entry button');
    await p.open();
    assert.equal(await data(),initial);
    if(n!==9){
      await p.locator('.jr-marker').first().tap();
      assert(await p.locator('.jr-entry').first().evaluate(e=>document.activeElement===e));
    }
    await p.locator('.jr-root [data-act=close]').tap();
    check(await data()===initial&&await p.locator('#verse-card').isVisible(),n+' rollback baseline files');
    await p.close();
  }
}

async function staging(){await require('./staging.cjs')(page,check)}
