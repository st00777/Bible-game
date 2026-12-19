const vm=require('vm'),fs=require('fs');
const root=require('path').resolve(__dirname,'../../')+'/';
const ctx={console:{log(){},warn(){},error(){}},globalThis:null};ctx.globalThis=ctx;ctx.window=undefined;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(root+'schedule.js','utf8')+'\n;globalThis.SCHEDULE=typeof SCHEDULE!=="undefined"?SCHEDULE:globalThis.SCHEDULE;',ctx);
vm.runInContext(fs.readFileSync(root+'content.js','utf8')+'\n;globalThis.__C=CHAPTERS;globalThis.__B=BOOKS;globalThis.__BI=BOOK_INTRO;globalThis.__CH=CHARACTERS;',ctx);
const C=ctx.__C;
const len=s=>typeof s==='string'?[...s].length:0;
const stat=a=>{a=a.slice().sort((x,y)=>x-y);const n=a.length;return {n,mean:Math.round(a.reduce((x,y)=>x+y,0)/n),med:a[Math.floor(n/2)],p90:a[Math.floor(n*.9)],max:a[n-1],min:a[0]}};
const F={};const add=(k,v)=>{(F[k]=F[k]||[]).push(v)};
const rows=[];
const types={};
for(const c of C){
 const g=c.guide||{};
 const t=c.type||'normal'; const ty=t+(c.interact?'+'+c.interact.kind:'');types[ty]=(types[ty]||0)+1;
 const f={
  guide_intro:len(g.intro),
  guide_outline:(g.outline||[]).reduce((s,o)=>s+len(o.text)+len(o.nodes),0),
  guide_focus:len(g.focus),
  guide_hard:(g.hard||[]).reduce((s,x)=>s+len(x),0),
  verse:len(c.verse),scene:len(c.scene),q:len(c.q),
  choices:(c.choices||[]).reduce((s,x)=>s+len(x.text),0),
  responses_all4:Object.values(c.responses||{}).reduce((s,x)=>s+len(x),0),
  response_one:Object.values(c.responses||{}).length?Math.round(Object.values(c.responses).reduce((s,x)=>s+len(x),0)/Object.values(c.responses).length):0,
  refl_title:len(c.reflectionTitle),reflection:len(c.reflection),
  base_desc:len(c.baseItem&&c.baseItem.desc),bonus_desc:len(c.bonusItem&&c.bonusItem.desc),
  interact:c.interact?JSON.stringify(c.interact).length:0,
  node:c.node?len(c.node.text):0,
 };
 for(const k in f)add(k,f[k]);
 // 玩家一路讀的：guide+verse+scene+q+choices+一則response+reflection+desc*2
 const read=f.guide_intro+f.guide_outline+f.guide_focus+f.guide_hard+f.verse+f.scene+f.q+f.choices+f.response_one+f.reflection+f.base_desc+f.bonus_desc+f.node;
 const readAll=read-f.response_one+f.responses_all4;
 rows.push({ch:c.chapter,ty,read,readAll,...f});
}
const out={total:C.length,types,fields:{}};
for(const k in F)out.fields[k]=stat(F[k]);
out.read=stat(rows.map(r=>r.read));
out.top3=rows.slice().sort((a,b)=>b.read-a.read).slice(0,3);
out.bottom=rows.slice().sort((a,b)=>a.read-b.read).slice(0,2);
// 近20章 vs 前20章
out.recent20=stat(rows.slice(-20).map(r=>r.read));out.first20=stat(rows.slice(0,20).map(r=>r.read));
// 書卷分布
const bk={};for(const c of C){const b=String(c.chapter).replace(/\d+$/,'')||'ACT';bk[b]=(bk[b]||0)+1}
out.books=bk;out.booksCount=ctx.__B.length;out.chars=Object.keys(ctx.__CH).length;out.bookIntro=Object.keys(ctx.__BI).length;
out.sched=Object.keys(ctx.SCHEDULE||{}).length;
// 裝備
const slots={},emo=new Set();let items=0;
for(const c of C)for(const it of [c.baseItem,c.bonusItem]){if(it){items++;slots[it.slot]=(slots[it.slot]||0)+1;emo.add(it.emoji)}}
out.items=items;out.slots=slots;out.uniqueItemEmoji=emo.size;
fs.writeFileSync((process.argv[2]||__dirname)+'/measure.json',JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1));
