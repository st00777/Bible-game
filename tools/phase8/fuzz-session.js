// 亂數排列事件順序，檢查默想與完成（B-CC，2026-12-28）：打字、清空、切章、問 AI、完成、別處先完成、斷網、登入通知晚到、換帳號…
// 不變條件：不丟字、不存錯人、已完成後的字不另存、同一版不存兩篇、不重複計分、身分沒確認不計分。
// 用法：node tools/phase8/fuzz-session.js [秒數=60] [起始編號=1] [要測的 app.js]；失敗會印編號與步驟，同編號可重跑。
// 假環境直接取自 test/session-split.test.js，不另抄一份。
const fs = require('fs'), path = require('path');
const SEC = +(process.argv[2] || 60), FROM = +(process.argv[3] || 1), APP = process.argv[4];
const file = path.join(__dirname, '../../test/session-split.test.js'), src = fs.readFileSync(file, 'utf8');
let head = src.slice(0, src.indexOf("test('只完成、不問 AI"));
if (APP) head = head.replace("path.join(ROOT, 'app.js')", JSON.stringify(path.resolve(APP)));
const { world, tick } = new Function('require', '__dirname', head + '\nreturn { world, tick };')(p => require(p.startsWith('.') ? path.join(path.dirname(file), p) : p), path.dirname(file));
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}}
const CH=['NUM4','NUM5'];
async function one(seed){
  const R=rng(seed), pick=a=>a[Math.floor(R()*a.length)], x=world({uid:'u1'}), log=[]; let n=0, holds=[], person='u1', phone=true;
  // 假雲端：記錄真正存成功的
  const ok=[]; x.w._writeReflDoc=async(uid,it)=>{ const m=x.net.save; x.calls.push(['save',it.text,it.id,uid]); if(x.net.hold){await new Promise(r=>holds.push(r));} if(x.net.save!=='cloud')throw Error('down'); ok.push([uid,it.text,it.id]); };
  x.w._writeReflPending=(uid,l)=>{ if(x.net.save===false)return false; if(l.length)ok.push([uid,l.at(-1).text,l.at(-1).id]); return true; };
  x.w.showConfirm=async()=>{ if(R()<.3) x.w.done.add(x.w.selectedChapter); return R()<.5; };
  const rel=()=>{const h=holds;holds=[];h.forEach(f=>f());};
  x.net.fetch=o=>new Promise((res,rej)=>{ o.signal.addEventListener('abort',()=>rej(Error('abort'))); holds.push(()=>res({json:async()=>({aiResponse:'AI'})})); });
  const typed={}, need={};   // 每章：最後在「這一頁打開時未完成、還沒告知已完成」時打的字
  const own=new Set(); let told=false, openDone=false;
  const cur=()=>x.w.selectedChapter;
  let seen; const sync=()=>{ const n=x.run('_chapterSession'); if(n!==seen){ seen=n; openDone=x.w.isChapterDone(cur()); told=false; } };   // 畫面重開過（含完成後自動重畫）就重新看完成了沒
  const open=c=>{ x.open(c); sync(); };
  open('NUM4');
  const acts={
    type(){ sync(); if(x.el('refl-text').readOnly)return; const t=person+':'+(++n); x.el('refl-text').value=t; typed[t]={who:person,ch:cur(),late:openDone||told||own.has(cur())}; if(!typed[t].late)need[person+cur()]=t; },
    clear(){ sync(); if(x.el('refl-text').readOnly)return; x.el('refl-text').value=''; if(!openDone&&!told)delete need[person+cur()]; },
    pickA(){ x.run("confirmChoice('A')"); }, go(){ const c=cur(); if(!x.el('complete-btn').disabled){ const s=x.run('_chapterSession'); x.run('completeDevotional()'); } },
    claim(){ const b=x.el('ai-resp').children.at(-1); if(b&&b.onclick&&x.el('ai-resp').classList.contains('show'))b.onclick(); },
    ask(){ x.run('askCompanion()'); }, saveR(){ x.run('saveReflection()'); },
    comp(){ const s=x.run('_chapterSession'); x.run('completeChapter()').then(r=>{ if(r.reason==='done'&&s===x.run('_chapterSession'))told=true; }); },
    sw(){ open(cur()==='NUM4'?'NUM5':'NUM4'); }, re(){ open(cur()); }, elsewhere(){ x.w.done.add(pick(CH)); }, rel(){ rel(); }, hold(){ x.net.hold=!x.net.hold; }, net(){ x.net.save=pick(['cloud','phone',false]); },
    late(){ if(x.w.currentUser)x.w.currentUser=null; else if(x.w.owner!=='guest')x.w.currentUser={uid:x.w.owner}; x.w._authSeq++; },
    swap(){ if(R()<.6)return; person=person==='u1'?'u2':'u1'; x.w.currentUser={uid:person}; x.w._authSeq++; x.w.owner=person; const m=mem[person]||={done:new Set(R()<.5?['NUM4']:[]),completed:{}}; x.w.done=m.done; x.w.state.completed=m.completed; own.clear(); Object.keys(m.completed).forEach(c=>own.add(c)); for(const k in need)delete need[k]; x.run('_dropCeremony()'); if(R()<.5){open('NUM4');} else {told=true; swapped=true;} },
  };
  let swapped=false; const mem={u1:{done:x.w.done,completed:x.w.state.completed}};   // 每個人各自的進度，換回來還在
  const names=Object.keys(acts), rew={}; let lastFin=0;
  x.w.saveChapterRecord=(ch)=>{ const k=person+ch; rew[k]=(rew[k]||0)+1; own.add(ch); if(x.w.done.has(ch))log.push('計分給已完成 '+ch); if(!x.w.currentUser&&x.w.owner!=='guest')log.push('身分未定就計分'); };
  const steps=[]; for(let i=0;i<30;i++){ let a=pick(names); if(swapped&&!['sw','re','rel'].includes(a)&&(a==='type')){a='re';} steps.push(a); const before=cur(); const s0=x.run('_chapterSession'); acts[a](); if(a==='sw'||a==='re')swapped=false; await null; if(R()<.7)await tick(); if(x.run('_chapterSession')!==s0&&a!=='sw'&&a!=='re'&&a!=='swap'){ openDone=x.w.isChapterDone(cur()); told=false; } }
  // 收尾：一切恢復正常，兩章各開兩次
  x.net.save='cloud'; x.net.hold=false; for(let i=0;i<4;i++){rel();await tick();} if(x.w.owner!=='guest'){x.w.currentUser={uid:x.w.owner};x.w._authSeq++;}
  for(const c of ['NUM4','NUM5','NUM4','NUM5','NUM4']){ x.open(c); await tick(); rel(); }
  const bad=[...log]; for(const [u,t] of ok) if(typed[t]&&typed[t].who!==u)bad.push('存錯人 '+t+'→'+u);
  for(const [,t] of ok) if(typed[t]&&typed[t].late)bad.push('已完成後的字被存 '+t);
  const ids={}; ok.forEach(([u,t,id])=>{(ids[u+t+typed[t]?.ch]||=new Set()).add(id);}); for(const k in ids)if(ids[k].size>1)bad.push('同版兩篇 '+k);
  for(const k in rew)if(rew[k]>1)bad.push('重複計分 '+k);
  for(const k in need){ const t=need[k], c=typed[t].ch; if(typed[t].who!==person)continue; if(!ok.some(o=>o[1]===t)){ x.open(c); if(x.el('refl-text').value!==t)bad.push('丟字 '+t+' '+c); } }
  return bad.length?{seed,bad,steps:steps.join(' ')}:null;
}
(async()=>{ process.on('unhandledRejection',()=>{}); const T=Date.now(), kinds={}; let i=0, f=0; for(;Date.now()-T<SEC*1000;i++){ const r=await one(FROM+i); if(r){f++; for(const b of r.bad){const k=b.split(' ')[0]; (kinds[k]||=[]).push(r);} } } console.log('跑',i,'失敗',f); for(const k in kinds){ console.log(k,kinds[k].length); kinds[k].sort((a,b)=>a.steps.length-b.steps.length).slice(0,2).forEach(r=>console.log('  ',r.seed,r.bad.join('；'),'|',r.steps)); } process.exit(f ? 1 : 0); })();
