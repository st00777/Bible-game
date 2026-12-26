'use strict'
// Run the reconstructed static site in an ephemeral mobile context. No live server or account.
const {chromium} = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const dir = fs.realpathSync(process.argv[2])
const proof = process.argv[3] && path.resolve(process.argv[3])
const origin = 'https://trial.invalid'
async function main() {
  const browser = await chromium.launch({channel:'chrome'})
  try {
    const context = await browser.newContext({isMobile:true, hasTouch:true, serviceWorkers:'block',
      viewport:{width:390,height:844}})
    const errors = []
    await context.route('**/*', route => {
      const url = new URL(route.request().url())
      const file = path.join(dir, url.pathname.slice(1) || 'index.html')
      if (url.origin !== origin || !file.startsWith(dir + path.sep) ||
          !fs.existsSync(file) || !fs.realpathSync(file).startsWith(dir + path.sep)) {
        errors.push(url.pathname)
        return route.abort()
      }
      return route.fulfill({path:file})
    })
    const page = await context.newPage()
    page.on('pageerror', e => errors.push(e.message))
    page.setDefaultTimeout(6000)
    const at = key => page.locator('[data-do="' + key + '"]').first()
    const tap = async key => {
      if(['home','back'].includes(key)){
        const b=await at(key).boundingBox()
        await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)
      }else await at(key).tap()
      await page.waitForTimeout(100)
    }
    const shot = async name => {
      if (!proof) return
      fs.mkdirSync(proof, {recursive:true})
      await page.screenshot({path:path.join(proof, name + '.png')})
    }
    const view = v => page.waitForSelector('body[data-view="'+v+'"]')
    const wait = ms => page.waitForTimeout(ms)
    const read = async () => {await view('reader');await page.locator('.jr-proceed').waitFor();await wait(300)}
    const step = async name => {
      assert.equal(await page.locator('.steps li').count(),4)
      assert.equal(await page.locator('.steps [aria-current]').innerText(),name)
      assert.equal(await page.locator('.steps li:visible').count(),1)
      assert.equal(await page.locator('.progressLine :is(button,a,[tabindex],[role="tab"],[data-do])').count(),0)
      const i=['閱讀','回應','默想','裝備'].indexOf(name)+1
      assert((await page.locator('.progressLine').innerText()).includes(i+' / 4'))
    }
    const verseInView=async()=>{
      const verse=page.locator('#host .jr-verse, #host .verseStart')
      await verse.waitFor()
      const offset=await verse.evaluate(el=>el.getBoundingClientRect().top-document.querySelector('#bar').getBoundingClientRect().bottom)
      const room=await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight-scrollY)
      assert(offset>=0&&(offset<=12||room<1&&offset<=60),'verse offset '+offset+' remaining '+room)
      assert(await verse.evaluate(el=>el===document.activeElement))
    }
    const cloudFits=async scene=>{
      const frame=page.locator(scene+' .jr-illustration[data-view="2"]')
      await frame.waitFor()
      assert(await frame.evaluate(el=>{
        const box=el.getBoundingClientRect()
        return ['.jr-pillar','.jr-callout'].every(selector=>{
          const b=el.querySelector(selector).getBoundingClientRect()
          return b.top>=box.top&&b.bottom<=box.bottom&&b.left>=box.left&&b.right<=box.right
        })
      }),'rising cloud cropped '+scene)
    }
    const y = ()=>page.evaluate(()=>Math.round(scrollY))
    const start = async (query='')=>{await page.goto(origin+'/'+query);await at('full').waitFor()}
    const next = async ()=>{await page.locator('.jr-proceed').tap();await view('question')}
    const begin = async ()=>{await tap('full');await tap('readnow');await read()}
    const recap = async (name,kind='continue')=>{
      const before=await y()
      await tap('home');await view('home');await tap(kind);await view(name)
      if(name==='reader')await read()
      await wait(300)
      if(Math.abs(before-await y())>=5)console.log(await page.evaluate(()=>[run.point,document.documentElement.scrollHeight,document.activeElement.tagName]),errors)
      assert(Math.abs(before-await y())<5,name+' scroll '+before+' vs '+await y())
    }
    const fits = async name => {
      const issues=await page.evaluate(()=>{
        const bad=[]
        if(document.documentElement.scrollWidth>innerWidth+1)bad.push('width')
        for(const el of document.querySelectorAll('#bar button,.landing button,.bookFoot button,.loot button,.confirmBar button,.newGear button,.tabs button,#detail button')){
          const b=el.getBoundingClientRect()
          if(b.width&&(b.right>innerWidth+1||b.left<0||(el.matches(".station")?el.querySelector("strong").scrollWidth>el.clientWidth+2:el.scrollWidth>el.clientWidth+2)))bad.push(el.innerText)
        }
        return bad
      })
      assert.deepEqual(issues,[],name+' '+issues)
    }
    const runReport=[]
    for(const [width,height,size] of [[390,844,'md'],[500,980,'md'],[320,568,'lg'],[360,740,'md'],[844,390,'md']]){
      await page.setViewportSize({width,height})
      await start('?who=E&day=3&size='+size)
      await fits('home')
      assert.match(await at('full').innerText(),/開始今日靈修/)
      assert.match(await page.locator(".chapterline").innerText(),/1月2日/)
      await tap('full');await fits('folio')
      if(width===390){
        const cd=await context.newCDPSession(page)
        const b=await page.locator('.folio').boundingBox()
        for(let i=0;i<=7;i++){
          await cd.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===7?'touchEnd':'touchMove',
            touchPoints:i===7?[]:[{x:b.x+b.width*.75-i*16,y:b.y+b.height/2}]})
        }
        await page.locator('.spreadOpen').waitFor()
        await tap('turn');await wait(4500);await view('book')
        await shot('pause')
      }
      await tap('readnow');await read();await step('閱讀');await fits('reader')
      assert.equal(await page.getByRole('button',{name:'求助',exact:true}).count(),1)
      await page.locator('.jr-link').tap()
      assert.match(await page.locator('#voice').innerText(),/Bible.com/)
      if(width===390){
        // Synthetic clipboard only. Do not change the host clipboard.
        await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>{window.copied=v}}}))
        await page.locator('#copyAddress').tap()
        assert(await page.evaluate(()=>window.copied===document.querySelector('.jr-link').href))
        await page.evaluate(()=>navigator.clipboard.writeText=async()=>{throw Error('denied')})
        await page.locator('#copyAddress').tap()
        assert.match(await page.locator('#copyStatus').innerText(),/長按/)
      }
      await tap('close');assert.equal(await page.evaluate(()=>!!run.read),false)
      await page.locator('.jr-choice[data-view="2"]').tap()
      await wait(1050)
      await cloudFits('.jr-stage')
      if(width===500&&proof)await page.locator('.jr-stage .jr-illustration').screenshot({path:path.join(proof,'cloud.png')})
      await page.locator('.jr-swap').tap()
      await cloudFits('.jr-plates')
      await page.locator('.jr-swap').tap()
      await page.locator('.jr-choice[data-view="1"]').tap()
      assert.equal(await page.locator('.jr-stage .jr-flame').evaluate(n=>getComputedStyle(n).opacity),'1')
      await recap('reader')
      assert.equal(await page.locator('.jr-choice[data-view="1"]').getAttribute('aria-pressed'),'true')
      if(width===390)await shot('night')
      await next();await step('回應')
      await tap('choice:A');await tap('choice:B')
      const rect=await at('confirm').boundingBox()
      assert(rect.y>=70&&rect.y+rect.height<=height+1,'confirm '+width+' '+JSON.stringify(rect))
      await recap('question')
      assert.equal(await at('choice:B').getAttribute('aria-pressed'),'true')
      if(width===390)await shot('choice')
      await tap('reviewReading');await read();await verseInView()
      await tap('returnFromReading');await view('question')
      assert.equal(await at('choice:B').getAttribute('aria-pressed'),'true')
      await tap('confirm');await view('response')
      await tap('reviewReading');await read();await verseInView()
      if(width===390||width===320)await shot('review-'+width)
      assert.equal(await page.locator('.jr-choice[data-view="1"]').getAttribute('aria-pressed'),'true')
      await tap('back');await view('response')
      await recap('response')
      await tap('reviewReading');await read();await verseInView()
      await page.evaluate(()=>scrollBy(0,150))
      await recap('reader')
      await tap('returnFromReading');await view('response')
      await tap('back');await view('question')
      assert(await at('choice:A').isDisabled())
      await tap('response');await tap('reflect');await step('默想')
      const note='虛構測試 '+width
      await page.fill('#note',note)
      await tap('back');await tap('reflect')
      await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await recap('reflect')
      assert.equal(await page.inputValue('#note'),note)
      if(width===390)await shot('reflection')
      await tap('completeNote');await view('prize');await step('裝備');await fits('prize')
      assert.equal(await page.locator('.loot').count(),2)
      assert.deepEqual(await page.evaluate(()=>[account.notes.NUM9.reflectionText,!!account.notes.NUM9.aiResponse,run.note,account.prize.bonus]),[note,false,undefined,true])
      assert.match(await page.locator('.stamp').innerText(),/35 XP/)
      assert.match(await page.locator('.badges').innerText(),/初次默想/)
      if(width===390)await shot('prize')
      const gear=page.locator('.loot [data-do^="try:"]')
      const initial=await page.evaluate(()=>[s.hat,s.bg,s.items.length])
      await gear.first().tap();await view('trial');await fits('trial')
      await page.locator('.newGear button').nth(1).tap()
      assert.equal(await page.locator('.newGear strong:has-text("未穿上")').count(),2)
      await tap('slot:hat');await tap('slot:bg')
      assert.deepEqual(await page.evaluate(()=>[s.hat,s.bg,s.items.length]),initial)
      await tap('home')
      assert.equal(await page.locator('.seal .actor .crown').count(),1)
      await tap('traveler');await view('traveler')
      await tap('back');await view('home')
      await tap('traveler')
      await tap('closet');await tap('slot:hat')
      assert.match(await page.locator('.gear:has-text("相同外觀")').first().innerText(),/相同外觀使用中/)
      await page.locator('.gear:has-text("同歸一例")').tap()
      await fits('wardrobe')
      assert.match(await at('slot:hat').innerText(),/未穿上/)
      await tap('wear')
      if(await at('after:wardrobe').count())await tap('after:wardrobe')
      assert.match(await at('slot:hat').innerText(),/使用中/)
      await tap('home');await view('home')
      await page.locator('.seal .actor .straw').waitFor()
      if(width===390)await shot('home-worn')
      await tap('traveler');await page.locator('.portrait .actor .straw').waitFor()
      assert.equal(await page.evaluate(()=>s.items.length),initial[2])
      runReport.push(width+'x'+height+' '+size)
    }
    await page.setViewportSize({width:390,height:844})
    await start();await begin()
    await page.locator('.jr-already').tap()
    const xp=await page.evaluate(()=>s.xp)
    await recap('reader')
    assert.equal(await page.locator('.jr-already').count(),0)
    assert.equal(await page.evaluate(()=>s.xp),xp)
    await next();await tap('choice:B');await tap('confirm');await tap('reflect')
    await tap('example');await tap('submit');await view('reply');await recap('reply')
    await tap('claim');await view('prize')
    assert(await page.evaluate(()=>!!account.notes.NUM9.aiResponse))
    await page.locator('.loot button').first().tap();await view('trial')
    await page.locator('.newGear button').nth(1).tap()
    await page.locator('.portrait .straw').evaluate(img=>img.decode())
    await shot('try')
    const originalBg=await page.evaluate(()=>s.bg)
    for(const slot of ['hat','bg']){
      await tap('slot:'+slot);await tap('wear')
      if(await at('after:trial').count())await tap('after:trial')
      if(slot==='hat'){
        assert.deepEqual(await page.locator('.newGear strong').allTextContents(),['試穿中，未穿上','已穿上'])
        assert.equal(await page.evaluate(()=>s.bg),originalBg)
        await shot('one-worn')
        await tap('back');await view('prize')
        assert.equal(await page.locator('.loot:has-text("未穿上")').count(),1)
        assert.equal(await page.locator('.loot:has-text("使用中")').count(),1)
        await page.locator('.loot button').first().tap();await view('trial')
      }
      assert(await page.evaluate(k=>s[k]===account.prize.loot.find(i=>i.slot===k).emoji,slot))
    }
    assert.deepEqual(await page.locator('.newGear strong').allTextContents(),['已穿上','已穿上'])
    await tap('back');await view('prize')
    assert.equal(await page.locator('.loot:has-text("使用中")').count(),2)
    await tap('home');await page.locator('.seal .straw').waitFor()
    await start('?who=guest&day=3');await begin();await next()
    await tap('choice:C');await tap('confirm');await tap('reflect')
    await tap('completeNote');await view('skipNote');await tap('claim')
    assert.equal(await page.locator('.loot').count(),1)
    assert.match(await page.locator('.stamp').innerText(),/20 XP/)
    await page.locator('.loot button').tap();await tap('wear');await tap('home')
    await tap('traveler');await tap('closet');await view('locked')
    await start('?who=E&day=4');await begin();await next();await tap('choice:B');await tap('home')
    await tap('choose:NUM21');await tap('full');await tap('readnow');await view('read')
    assert.equal(await page.evaluate(()=>run.choice),undefined)
    await tap('home');await tap('choose:NUM20');await tap('continue');await view('question')
    assert.equal(await at('choice:B').getAttribute('aria-pressed'),'true')
    await tap('home');await tap('players');await tap('who:guest')
    assert.equal(await page.evaluate(()=>drafts.size),0)
    await start('?who=E&day=3&light=night')
    await tap('calendar');await tap('pickDate:2027-01-01')
    await tap('calendarRead:NUM21');await view('read')
    await page.locator('details:has([data-do="feel:2"]) summary').tap()
    await tap('feel:2')
    await recap('read','continue:NUM21')
    assert.equal(await at('feel:2').getAttribute('aria-pressed'),'true')
    await tap('back');await view('calendar')
    await start('?who=E&day=4')
    await tap('choose:NUM21');await tap('full');await tap('readnow');await view('read')
    await tap('question');await tap('reviewReading');await view('read');await wait(300)
    await verseInView();await tap('back');await view('question')
    await start('?who=E&day=3&ai=off')
    await begin();await next();await tap('choice:B');await tap('confirm');await tap('reflect')
    await tap('example');await tap('submit')
    assert.match(await page.locator('#app').innerText(),/無法連線/)
    await tap('back');await tap('completeNote');await view('prize')
    assert.equal(await page.evaluate(()=>!!account.notes.NUM9.aiResponse),false)
    assert.deepEqual(errors,[])
    console.log(JSON.stringify({chrome:browser.version(),duet:runReport,verseReview:true,cloudFits:true,partialWear:true,oneSwipe:true,holdMs:4500,optionalExample:true,readOnce:true,emptyNote:true,locked:true,bothItems:true,merged:true,accountSwitch:true,calendarNight:true,simulatedClipboard:true,fallbackThenDirect:true,errors}))
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
