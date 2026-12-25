'use strict'
// Keep the accepted reader and lab rules separate. This layer only owns view transitions.
function canReadScene(p){
 const sheet=name=>!!document.querySelector('link[href="reader/'+name+'.css"]')?.sheet
 if(!sheet('reader')||(p.n==='NUM9'&&!settings.text&&!sheet('cloud')))return false
 return typeof READER_SCENES!=='undefined' && !!READER_SCENES[p.n] && !!window.JourneyReader && (p.n==='NUM20'||!!window.READER_VERSES?.verses[p.n])
}
function closeReader(){ classicRead() }
function restoreReader(y){
 const current=epoch
 let count=0
 const settle=()=>{
  if(current!==epoch||place!=='reader')return
  if(!$('.jr-proceed')&&count++<75)return requestAnimationFrame(settle)
  scrollTo(0,y)
 }
 requestAnimationFrame(settle)
}
function read(){
 const p=c
 if(!canReadScene(p))return classicRead()
 activate('reader')
 const ticket=epoch,key=p.n,d=p.d
 root.innerHTML='<div id="readerCue"></div><div id="host"><div class="page">'+kicker(p.label)+verse(d)+fine('正在翻開這一章…')+other('plainRead','改用文字閱讀')+'</div></div><div id="readerFoot"></div>'
 cue()
 const live=()=>ticket===epoch&&key===c.n
 const fallback=()=>{if(live()){classicRead();flash('暫時無法載入圖文頁，已開啟章節筆記。')}}
 let timeout=setTimeout(fallback,8500)
 dispose=()=>clearTimeout(timeout)
 loadContent(p).then(()=>{
  clearTimeout(timeout)
  if(!live())return
  if(!d.guide)return fallback()
  const done=!!s.completed[key],book=BOOK_INTRO[p.book.key],siblings=todayKeys().filter(k=>k!==key)
  const ctx={key,full:p.label,bookName:p.book.name,bookKey:p.book.key,bookIntro:book,
   guide:d.guide,scene:settings.text?null:READER_SCENES[key],verses:READER_VERSES.verses[key]||{},
   reducedMotion:reduced(),isNight:settings.night,verse:d.verse,verseRef:d.verseRef,readTime:d.readTime,
   bibleLink:BIBLE_LINKS[d.chapter],readDone:!!run.read,xpReady:!done&&!account.read.has(key),done,doneDate:s.completed[key],
   merged:!run.calendar&&todayKeys().includes(key)&&siblings.length?{siblings}:null}
  const reader=JourneyReader.mount($('#host'),ctx,{
   track(){},
   markRead(){if(live())flash(markRead()?'閱讀勳章 · +15 XP':'已記下閱讀，不重複加分。')},
   openFeedback(){openFeedback($('.jr-ask-help'))},
   openFontSize(){act('settings')},
   openBookIntro(){
    caller=$('.jr-book');originalScroll=scrollY
    voiceView(p.book.name+' · 書卷介紹','<p>'+E(book.summary)+'</p>'+[['主題',book.theme],['作者',book.author],['對象',book.audience]].filter(([,v])=>typeof v==='string').map(([k,v])=>'<h3>'+k+'</h3><p>'+E(v)+'</p>').join(''))
   },
   close(){if(live())closeReader()},
   proceed(){if(live())question()}
  })
  dispose=()=>reader.unmount()
  const status=run.calendar?fine('月曆 · '+compactDate(run.calendar)+' 排程')+other('calendarBack:'+run.calendar,'回到月曆'):''
  $('#readerFoot').innerHTML=status+other('plainRead','看章節筆記與心情選填')+other('home','回到封面')
 }).catch(fallback)
}
// No third-party request in the isolated preview. Offer the source address for manual use.
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]')
 if(!link||link.origin===location.origin)return
 e.preventDefault();e.stopImmediatePropagation()
 caller=link;originalScroll=scrollY
 voiceView('閱讀完整章節','<p>試玩環境不會連到外部網站。可長按複製網址，另開瀏覽器閱讀。</p><p class="manualLink">'+E(link.href)+'</p>'+fine('讀完回來，請按已讀按鈕。'))
},true)
document.addEventListener('error',e=>{
 const img=e.target
 if(img.matches?.('.logotype img'))img.nextElementSibling.hidden=false
 if(img.matches?.('.dawn'))img.closest('.vista').classList.add('noDawn')
},true)
