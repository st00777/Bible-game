// 唯讀：數「公開位置」裡出現多少經節（盤點報告第 10 節）。2026-12-22
// 用法：CUNP1_CACHE=<章頁快取> LAB=<實驗站本機 repo> node docs/copyright/count-public-verses.js
// 做法：檔案文字去標點後和 CUNP1 章頁比對。整節＝整節文字連續出現；碰到＝連續 8 個字以上相同（含敘述中的短引，會高估）。
// 2026-12-27 修正：中文檔名原本被略過，漏掉 archive/content-gen/P0-取材-*.txt（9 章全文）。
// 限制：只比快取裡有的章；一節少於 6 個字的不算。需要 scripts/scripture-strict.js（main 或 dev）。
const fs=require('fs'),path=require('path'),cp=require('child_process');
const R=path.join(__dirname,'../..'),S=require(R+'/scripts/scripture-strict.js');
const C=process.env.CUNP1_CACHE, LAB=process.env.LAB;
const only=t=>(S.W(t).match(/[\u4e00-\u9fff]/g)||[]).join('');
const verses=[];
for(const code of fs.readdirSync(C)) for(const f of fs.readdirSync(path.join(C,code))){const ch=+f.split('.')[0];const p=S.parseChapter(fs.readFileSync(path.join(C,code,f),'utf8'));if(!p.idOk)continue;for(const u of p.units){const h=only(u.text);if(h.length>=6)verses.push({id:`${code} ${ch}:${u.nums[0]}`,n:u.nums.length,h});}}
const G=8;const idx=new Map();verses.forEach((v,i)=>{for(let k=0;k+G<=v.h.length;k++){const g=v.h.slice(k,k+G);(idx.get(g)||idx.set(g,[]).get(g)).push(i);}});
function scan(text){const h=only(text);const touch=new Set(),whole=new Set();for(let k=0;k+G<=h.length;k++){const c=idx.get(h.slice(k,k+G));if(c&&c.length<=3)for(const i of c)touch.add(i);}
 for(const i of touch) if(h.includes(verses[i].h)) whole.add(i);return{touch,whole};}
const cnt=s=>[...s].reduce((a,i)=>a+verses[i].n,0);
const union=(a,b)=>{for(const x of b)a.add(x);};
const show=(name,r)=>console.log(name.padEnd(46),'整節',String(cnt(r.whole)).padStart(5),' 碰到(≥8字)',String(cnt(r.touch)).padStart(5));
const git=(d,...a)=>cp.execFileSync('git',['-C',d,'-c','core.quotepath=off',...a],{maxBuffer:1<<30}).toString();
// 正式遊戲：main 內容檔＋程式檔
const mainText=['content.js','app.js','core.js','bible-game-v2.html'].map(f=>git(R,'show','origin/main:'+f)).join('\n');
const main=scan(mainText);show('正式遊戲 main',main);
// 金句＋裝備的不重複經節數不在這裡算：用 verify-scripture.js --all --json 的節號去重
// 實驗站各版本
const files=git(LAB,'ls-tree','-r','--name-only','origin/main').split('\n').filter(f=>/\.(js|mjs|cjs|json|html|md|txt|css|svg)$/.test(f));
const by={};for(const f of files){const m=f.match(/^v\/([^/]+)\//);const k=m?m[1]:f.startsWith('docs/')?'(docs)':f.startsWith('latest')?'(latest)':'(其他根目錄檔)';(by[k]=by[k]||[]).push(f);}
const labU={touch:new Set(),whole:new Set()};let sumW=0;
for(const k of Object.keys(by).sort()){const r=scan(by[k].map(f=>git(LAB,'show','origin/main:'+f)).join('\n'));show('實驗站 '+k,r);union(labU.touch,r.touch);union(labU.whole,r.whole);if(!k.startsWith('('))sumW+=cnt(r.touch);}
show('實驗站 全部去重',labU);console.log('實驗站各版本相加（不去重，碰到）',sumW);
const all={touch:new Set(main.touch),whole:new Set(main.whole)};union(all.touch,labU.touch);union(all.whole,labU.whole);show('正式＋實驗站 去重',all);
// Bible-game repo：其他公開文字檔（文件、草稿、測試）
const gf=git(R,'ls-tree','-r','--name-only','origin/main').split('\n').filter(f=>/\.(js|json|html|md|txt|py)$/.test(f));
const repo=scan(gf.map(f=>git(R,'show','origin/main:'+f)).join('\n'));show('Bible-game main 整個 repo',repo);
// 歷代 content.js
const revs=git(R,'log','--format=%H','origin/main','--','content.js').trim().split('\n');const hist={touch:new Set(),whole:new Set()};
for(const h of revs){let t;try{t=git(R,'show',h+':content.js');}catch{continue;}const r=scan(t);union(hist.touch,r.touch);union(hist.whole,r.whole);}
show(`content.js 歷代 ${revs.length} 版去重`,hist);
const tot={touch:new Set(all.touch),whole:new Set(all.whole)};union(tot.touch,repo.touch);union(tot.touch,hist.touch);union(tot.whole,repo.whole);union(tot.whole,hist.whole);show('全部公開位置去重',tot);
