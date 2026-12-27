// 唯讀：數「公開位置」裡完整出現多少經節（詢問信與盤點報告用）。2026-12-27 重寫：實驗站已不公開，改數測試站與公開專案全部分支、PR、修改紀錄。
// 用法：
//   git clone --bare --shared <repo> <暫存>/m.git
//   git -C <暫存>/m.git fetch https://github.com/st00777/Bible-game '+refs/heads/*:refs/pub/heads/*' '+refs/pull/*/head:refs/pub/pull/*'
//   章頁快取（CUNP1）放 <暫存>/cunp/{書卷}/{章}.html
//   node docs/copyright/count-public-verses.js <暫存>
// 限制：只比快取裡有的章；一節少於 6 個字的不算；跨很多行才拼成一節的可能漏算。
const fs=require('fs'),path=require('path'),cp=require('child_process');
const S0=process.argv[2],R=path.join(__dirname,'../..'),S=require(R+'/scripts/scripture-strict.js'),C=S0+'/cunp',G=S0+'/m.git';
const only=t=>(S.W(t).match(/[\u4e00-\u9fff]/g)||[]).join('');
const verses=[];for(const code of fs.readdirSync(C))for(const f of fs.readdirSync(path.join(C,code))){const p=S.parseChapter(fs.readFileSync(path.join(C,code,f),'utf8'));if(!p.idOk)continue;for(const u of p.units){const h=only(u.text);if(h.length>=6)verses.push({id:code+' '+parseInt(f)+':'+u.nums[0],n:u.nums.length,h});}}
const K=6,idx=new Map();verses.forEach((v,i)=>{const g=v.h.slice(0,K);(idx.get(g)||idx.set(g,[]).get(g)).push(i);});
const scan=(t,set)=>{const h=only(t);for(let k=0;k+K<=h.length;k++){const c=idx.get(h.slice(k,k+K));if(c)for(const i of c)if(!set.has(i)&&h.startsWith(verses[i].h,k))set.add(i);}return set;};
const n=s=>[...s].reduce((a,i)=>a+verses[i].n,0);
const git=(...a)=>cp.execFileSync('git',['-C',G,'-c','core.quotepath=off',...a],{maxBuffer:2**31-1});
const txt=/\.(js|mjs|cjs|json|html|md|txt|css|svg|py|sh|csv|yml)$/i;
const head=(ref,fl)=>{const fs_=git('ls-tree','-r','-z','--name-only',ref).toString().split('\0').filter(f=>f&&txt.test(f)&&fl(f));const s=new Set();for(const f of fs_)scan(git('show',ref+':'+f).toString(),s);return s;};
const game=scan(['content.js','app.js','core.js','bible-game-v2.html'].map(f=>git('show','refs/pub/heads/main:'+f).toString()).join('\n'),new Set());
console.log('正式遊戲',n(game));
const main=head('refs/pub/heads/main',()=>true);console.log('main 現行全部檔',n(main));
// 正式站網址＋各站
const site={};for(const [k,u] of [['live','https://bible-game-bcb84.web.app'],['dev','https://bible-game-bcb84--dev-01luz2yz.web.app'],['deu','https://bible-game-bcb84--deu-7mvb1j3w.web.app']]){let t='';for(const f of ['content.js','app.js','core.js','bible-game-v2.html']){try{t+=cp.execFileSync('curl',['-sf','-m','30',u+'/'+f],{maxBuffer:1e8})+'\n';}catch{}}const s=scan(t,new Set());site[k]=s;let ch='?';try{const vm=require('vm');const c=cp.execFileSync('curl',['-sf','-m','30',u+'/content.js'],{maxBuffer:1e8}).toString();const x={window:{},console:{log(){},warn(){},error(){}}};x.globalThis=x;vm.createContext(x);vm.runInContext(c+';globalThis.__c=Object.keys(CHAPTERS).length',x);ch=x.__c}catch(e){ch=String(e).slice(0,60)}
console.log('測試站',k,n(s),'不在正式遊戲',[...s].filter(i=>!game.has(i)).map(i=>verses[i].id).join(','),'章',ch);}
// 全部分支現行檔
const refs=git('for-each-ref','--format=%(refname)','refs/pub/heads').toString().trim().split('\n');
const seen=new Map();const blobs=(a)=>{const o=new Set();for(const l of a){const m=l.match(/^\d+ blob ([0-9a-f]+)\t(.*)$/s);if(m&&txt.test(m[2]))o.add(m[1]);}return o;};
const cur=new Set();const byRef={};for(const r of refs){const b=blobs(git('ls-tree','-r','-z',r).toString().split('\0'));byRef[r]=b;b.forEach(x=>cur.add(x));}
const objs=git('rev-list','--objects','--glob=refs/pub/*').toString().split('\n').map(l=>[l.slice(0,40),l.slice(41)]).filter(x=>txt.test(x[1]));
const all=new Set(objs.map(x=>x[0]));
const read=set=>{const lines=new Set();const ids=[...set];for(let i=0;i<ids.length;i+=200){const out=cp.execFileSync('git',['-C',G,'cat-file','--batch'],{input:ids.slice(i,i+200).join('\n')+'\n',maxBuffer:2**31-1});for(const l of out.toString('latin1').split('\n'))lines.add(l);}return lines;};
const dec=ls=>Buffer.from([...ls].join('\n'),'latin1').toString();
const u=(...s)=>new Set(s.flatMap(x=>[...x]));
const c1=scan(dec(read(cur)),new Set());const curU=u(c1,main);console.log('所有分支現行檔',refs.length,'條',n(curU));
const a1=scan(dec(read(all)),new Set());const allU=u(a1,curU);console.log('含分支、PR、修改紀錄',n(allU));
const U5=['NUM 9:16','NUM 9:22','NUM 26:54','NUM 26:55','NUM 26:56','NUM 9:17','NUM 26:53'];
for(const id of U5){const i=verses.findIndex(v=>v.id===id);console.log(id,'正式',game.has(i),'分支現行',curU.has(i),'紀錄',allU.has(i));}
console.log('正式＋測試站＋原始碼含紀錄',n(u(allU,...Object.values(site))),'；正式＋測試站相加',n(game)+Object.values(site).reduce((a,s)=>a+n(s),0));
const by={};for(const s of [...allU])if(!game.has(s)){const k=verses[s].id.split(':')[0];by[k]=(by[k]||0)+1}console.log('不在正式遊戲的前幾章',Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,14).join(' '));
