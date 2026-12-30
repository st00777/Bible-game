'use strict';
// A controlled clock only inside synchronous remounts. Real timers and artwork
// are exercised separately in faults, flows and perf.
function exercise({ctx,n}) {
  const host=document.querySelector('#reader-host');
  const input=document.createElement('input');
  host.after(input);
  const original={set:window.setTimeout,clear:window.clearTimeout};
  const pending=new Map();
  let id=-1, handle, log=[];
  const actions={track:(name,p)=>log.push([name,p.reason])};
  const first=()=>host.querySelector('.jr-root');
  const q=s=>host.querySelector('.jr-'+s);
  const delays=()=>[...pending.values()].map(x=>x.ms);
  function tick(late=false){
    const pair=[...pending].find(([,v])=>late?v.ms>3000:v.ms<=3000);
    if(!pair)throw Error('No pending '+(late?'deadline':'stage'));
    pending.delete(pair[0]);
    pair[1].fn();
  }
  function start(){
    log=[];
    handle=JourneyReader.mount(host,ctx,actions);
    if(!handle?.unmount||!handle.update||!q('ask-help')||q('header')||!delays().some(x=>x>3000&&x<=4000))
      throw Error('synchronous shell, help or image deadline missing');
    tick();
    if(!q('header')||q('figure')||q('cloud')||q('quote'))throw Error('header not isolated');
    if(!q('chapter')||q('time')||q('direct')||q('tools'))throw Error('chapter must render separately');
  }
  function finish(){
    for(let i=0;i<60&&delays().some(x=>x<=3000);i++)tick();
    if(!q('proceed'))throw Error('mount did not finish');
    if(!q('time')||!q('tools')||(n===9&&(!q('direct')||q('direct').disabled)))
      throw Error('header controls missing after mount');
  }
  window.setTimeout=(fn,ms)=>{pending.set(--id,{fn,ms});return id};
  window.clearTimeout=k=>pending.delete(k);
  try{
    start();
    const removed=first(), size=removed.childElementCount;
    handle.unmount();
    const cleared=!pending.size;
    for(const item of [...pending.values()])item.fn();
    const cancel=cleared&&!first()&&removed.childElementCount===size&&!log.length;
    pending.clear();
    start();
    handle.update({xpReady:false,done:true,doneDate:'2026-12-25'});
    input.focus();
    finish();
    const focus=document.activeElement===input;
    const update=q('hint').textContent.includes('不再加 XP')&&!q('hint').textContent.includes('加 15 XP')&&
      [...host.querySelectorAll('.jr-notice')].some(e=>!e.hidden&&e.textContent.includes('2026/12/25'));
    const numbers=n!==26||(q('count').textContent==='43,730'&&q('total').textContent.includes('601,730'));
    handle.unmount();
    const failures=[];
    for(const cause of ['load','timeout']){
      start();
      if(cause==='timeout')tick(true);
      else {
        // The loading figure is still detached. Fire the same event the image uses.
        const img=window.testImage;
        if(!img)throw Error('expected pending image');
        img.dispatchEvent(new Event('error'));
      }
      finish();
      failures.push(log.length===1&&log[0][0]==='reader_art_fail'&&log[0][1]===cause&&
        !q('figure')&&!q('stage')&&!q('plates')&&!q('spots')&&q('quote').textContent===ctx.verse&&
        (n!==9||host.querySelectorAll('.jr-plain').length===3));
      handle.unmount();
    }
    input.blur();
    start();
    finish();
    const normalFocus=document.activeElement===first();
    handle.unmount();
    return {cancel,update,focus,numbers,earlyFailure:failures.every(Boolean),normalFocus};
  }finally{
    handle?.unmount();
    input.remove();
    window.setTimeout=original.set;
    window.clearTimeout=original.clear;
  }
}

module.exports=async function staging(page,check){
  const file='ui/reader/reader.js';
  const mutations={
    cancel:s=>s.replace('clearTimeout(stage);',''),
    update:s=>s.replace('read.gain(next.xpReady);',';'),
    earlyFailure:s=>s.replace('artFailed = true;',''),
    focus:s=>s.replace('document.activeElement === document.body','true')
  };
  for(const [n,broken] of [[9],[20],[26],...Object.keys(mutations).map(k=>[26,k])]){
    const opts={reduce:true,edit:broken?{[file]:mutations[broken]}:{}};
    const p=await page(n,[390,844],'md',opts);
    await p.open();
    const ctx=await p.evaluate(async()=>{
      const c=await _rdCtx(selectedChapter);
      readerUnmount();
      document.body.classList.add('reader-open');
      // Hold test images until the simulated load error or four-second timeout.
      Object.defineProperty(HTMLImageElement.prototype,'src',{set(){window.testImage=this},configurable:true});
      return c;
    });
    const result=await p.evaluate(exercise,{ctx,n});
    if(broken)check(!result[broken],'caught '+broken,result);
    else for(const [k,ok] of Object.entries(result))check(ok,n+' '+k,result);
    await p.close();
  }
  for(const w of [320,360,375,390]){
    for(const broken of w===320?[false,true]:[false]){
      // Unknown lengths force the browser itself to reject the calc() declaration.
      const legacy=s=>{
        if(broken)s=s.replace("marker.style.left = x + '%';",'');
        return s.replaceAll('cqw','unsupportedw').replaceAll('cqh','unsupportedh');
      };
      const p=await page(20,[w,740],'md',{edit:{[file]:legacy}});
      await p.open();
      const points=await p.evaluate(()=>{
        const f=document.querySelector('.jr-figure').getBoundingClientRect();
        return [...document.querySelectorAll('.jr-marker')].map((m,i)=>{
          const b=m.getBoundingClientRect();
          const correct=f.left+f.width/2+([.64,.32][i]-.5)*Math.max(f.width,f.height*1280/854);
          return {left:m.style.left,delta:+Math.abs(b.left+b.width/2-correct).toFixed(2),
            inside:b.left>=f.left&&b.right<=f.right&&b.top>=f.top&&b.bottom<=f.bottom};
        });
      });
      const ok=points.length===2&&points.every((pt,i)=>pt.inside&&pt.delta<=20&&pt.left===['64%','32%'][i]);
      check(broken?!ok:ok,broken?'caught missing fallback':w+' legacy',points);
      await p.close();
    }
  }
  for(const w of [320,360]){
    const p=await page(9,[w,w===320?568:740],'lg');
    await p.open();
    const btn=p.locator('.jr-swap');
    for(const [mode,label] of [['single','三張圖都展開'],['all','一次看一張']]){
      await btn.evaluate(el=>el.closest('.jr-question').scrollIntoView({behavior:'instant',block:'center'}));
      const box=await btn.evaluate(el=>{
        const r=el.getBoundingClientRect(),range=document.createRange();
        range.selectNodeContents(el);
        return {text:el.textContent,width:r.width,height:r.height,visible:r.left>=0&&r.right<=innerWidth&&
          [...range.getClientRects()].every(t=>t.left>=r.left-1&&t.right<=r.right+1&&t.top>=r.top-1&&t.bottom<=r.bottom+1)};
      });
      check(box.visible&&box.text===label,'U3 '+w+' '+mode,box);
      await p.shot('swap-'+w+'-'+mode);
      await btn.tap();
    }
    await p.close();
  }
};
