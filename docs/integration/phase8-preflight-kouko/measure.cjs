'use strict'
// Run from scratch containing sibling directories main/ and dev/ (git archive). No source editing.
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),http=require('node:http'),os=require('node:os'),{chromium}=require('playwright')
const files=['bible-game-v2.html','schedule.js','content.js','core.js','shared/feedback-schema.js','app.js']
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const sets={}
for(const key of ['main','dev']){
 const read=f=>fs.readFileSync(path.join(__dirname,'..',key,f))
 const bytes={},data={}
 for(const f of files){const b=read(f);data[f]=z.gzipSync(b);bytes[f]=[b.length,data[f].length]}
 sets[key]={bytes,data,fake:read('tools/reliability/fake-firebase.js').toString(),version:read('content.js').toString().match(/const GAME_VERSION = '([^']+)/)[1],runs:[]}
}
let cur,pipe=Promise.resolve(),sent
const srv=http.createServer(async(req,res)=>{
 const f=req.url.split('?')[0].slice(1)
 if(!files.includes(f)){res.writeHead(404);res.end();return}
 const b=cur.data[f];sent+=b.length
 res.writeHead(200,{'Content-Type':(f.endsWith('js')?'text/javascript':'text/html')+'; charset=utf-8','Cache-Control':'no-store','Content-Encoding':'gzip'})
 await sleep(150)
 for(let i=0;i<b.length;i+=8192){
 const c=b.subarray(i,i+8192)
 await (pipe=pipe.then(()=>sleep(c.length/200)));res.write(c)}
 res.end()
})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND,EXCLUDE 127.0.0.1']})
 try{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+srv.address().port+'/'
 const output={node:process.version,chrome:browser.version(),cpu:os.cpus()[0].model,host:os.platform()+' '+os.release(),samples:{}}
 for(let round=0;round<Number(process.argv[2]||5);round++)for(const [key,s] of Object.entries(sets)){
 cur=s;sent=0
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,serviceWorkers:'block',timezoneId:'Asia/Taipei'})
 const errs=[]
 await ctx.route('**/*',r=>{
 const url=r.request().url()
 if(url.startsWith(base))return r.continue()
 if(url.endsWith('firebase-app-compat.js'))return r.fulfill({contentType:'text/javascript',body:s.fake})
 return r.abort('blockedbyclient')
 })
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message))
 const c=await ctx.newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:4})
 await p.addInitScript(version=>{
 const D=Date,t=D.parse("2026-12-24T04:00:00Z");window.Date=class extends D {constructor(...a){super(...(a.length?a:[t]))}static now(){return t}}
 for(const [k,v] of Object.entries({login_choice_made:'1',tut_done:'1',last_seen_version:version,bible_state_owner:'guest',bible_state:JSON.stringify({setup:true,name:'合成',gender:'n',level:1,xp:10,streak:0,hat:'',body:'🧑',item:'',bg:'🌿',title:'',items:[],completed:{},rewardClaimed:{},rewardClaimedMigrated:true})}))localStorage.setItem(k,v)
 window.tasks=[];new PerformanceObserver(l=>window.tasks.push(...l.getEntries().map(x=>Math.round(x.duration)))).observe({type:'longtask',buffered:true})
 const probe=()=>{if(document.querySelector('#main-app')?.offsetWidth && document.querySelector('#verse-text')?.textContent.trim() && document.querySelector('#verse-text').offsetHeight){requestAnimationFrame(()=>window.readyAt=performance.now())}else requestAnimationFrame(probe)}
 requestAnimationFrame(probe)
 },s.version)
 await p.goto(base+files[0]+'?guest',{waitUntil:'domcontentloaded',timeout:30000})
 await p.waitForFunction(()=>window.readyAt,null,{timeout:6000}).catch(()=>{})
 await sleep(200)
 const metrics=await p.evaluate(()=>({fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),dcl:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),ready:Math.round(window.readyAt||0),tasks:window.tasks,ch:typeof selectedChapter==='undefined'?null:selectedChapter,seed:!!localStorage.getItem('bible_state')}))
 if(errs.length||metrics.ch!=='NUM11'||!metrics.ready||!metrics.seed||sent!==Object.values(s.bytes).reduce((a,b)=>a+b[1],0))throw Error(JSON.stringify({errs,metrics,sent}))
 s.runs.push(metrics);output.samples[key]={version:s.version,bytes:s.bytes,totalGzip:sent,runs:s.runs}
 console.log(key,metrics.ready,metrics.fcp,sent)
 await ctx.close()
 }
 console.log(JSON.stringify(output))
 }finally{await browser.close();srv.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
