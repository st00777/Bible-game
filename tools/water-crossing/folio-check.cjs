'use strict'
// Exercises the leaf separately so intentional network failures never mask normal flow failures.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {chromium} = require('playwright')
const dir = fs.realpathSync(process.argv[2])
const proof = process.argv[3] && path.resolve(process.argv[3])
const origin = 'https://trial.invalid'
const phone = {width:390,height:844}
async function main() {
  const browser = await chromium.launch({channel:'chrome'})
  const errors = [], passed = []
  let layout = 0
  try {
    const context = await browser.newContext({viewport:phone,isMobile:true,hasTouch:true,serviceWorkers:'block'})
    const page = await context.newPage()
    page.setDefaultTimeout(6000)
    page.on('pageerror',e => errors.push(e.message))
    let fault = '', release
    await context.route('**/*', async route => {
      const url = new URL(route.request().url())
      const file = path.join(dir,url.pathname.slice(1)||'index.html')
      if (url.origin !== origin || !file.startsWith(dir + path.sep) ||
          !fs.existsSync(file) || !fs.realpathSync(file).startsWith(dir + path.sep)) {
        errors.push(url.pathname)
        return route.abort()
      }
      if (url.pathname.endsWith('/cloud.webp')) {
        if (fault === 'art') return route.abort()
        if (fault === 'slow') await new Promise(resolve => { release = resolve })
      }
      if (fault === 'readerImage' && url.pathname.includes('/img/reader/num9-')) return route.abort()
      if (fault === 'reader' && url.pathname.endsWith('/reader/reader.js')) return route.abort()
      return route.fulfill({path:file})
    })
    const at = key => page.locator('[data-do="'+key+'"]').first()
    const tap = key => at(key).tap()
    const wait = ms => page.waitForTimeout(ms)
    const snap = async name => {
      if (!proof) return
      fs.mkdirSync(proof,{recursive:true})
      await page.screenshot({path:path.join(proof,name+'.png')})
    }
    const load = async (mode='',day=3,size='md') => {
      fault = mode
      await page.goto(origin+'/?who=E&day='+day+'&size='+size+'&v=A')
      await at('full').waitFor()
      await page.evaluate(() => {
        window.arrivals = 0
        new MutationObserver(() => {
          if (document.body.dataset.view === 'reader') window.arrivals++
        }).observe(document.body,{attributes:true,attributeFilter:['data-view']})
      })
    }
    const go = async (...args) => { await load(...args); await tap('full'); await page.locator('.leafFront').waitFor() }
    const read = async () => {
      await page.locator('.jr-proceed').first().waitFor()
      assert.equal(await page.evaluate(() => window.arrivals),1)
    }
    const fit = async () => {
      const issues = await page.evaluate(() => {
        const box = s=>document.querySelector(s).getBoundingClientRect()
        const paper=box('.folio'),text=box('.inscription'),ref=box('.folioRef'),end=box('.inscription p')
        const buttons=box('#turns'),title=box('.inscription h1')
        const result = []
        if (ref.top<text.top-1 || end.bottom>text.bottom+1 || title.bottom>end.top+1) result.push('type')
        if (paper.bottom>buttons.top && paper.right>buttons.left && paper.left<buttons.right) result.push('overlap')
        if (paper.top<box('#bar').bottom-1 || buttons.bottom>innerHeight+1 ||
            paper.left<0 || paper.right>innerWidth+1 || buttons.right>innerWidth+1) result.push('viewport')
        if (document.querySelector('.leafFront .artBox, .leafFront img') ||
            document.querySelector('.beneath').getAttribute('aria-hidden')!=='true' ||
            document.querySelector('.inscription').innerText.indexOf(c.name)<0 && c.name!==c.label ||
            document.querySelector('.folioRef').textContent!==c.label) result.push('content')
        if (result.length) return [c.n,innerWidth,innerHeight,result,ref.top,end.bottom,text.top,text.bottom]
        return []
      })
      assert.deepEqual(issues,[])
      layout++
    }
    for (const [width,height] of [[320,568],[360,740],[390,844],[844,390]]) {
      await page.setViewportSize({width,height})
      for (const size of ['md','lg']) {
        await go('',3,size)
        await fit()
        await snap('leaf-'+width+'-'+size)
        // Stress the actual longest title and caption using only the synthetic inventory.
        for (const key of ['NUM20','NUM26','longTitle','longCaption']) {
          await page.evaluate(key => {
            let entry
            if(key==='longTitle') entry=BOOKS.flatMap(b=>b.entries).map(keyOf).map(get).filter(Boolean)
              .sort((a,b)=>b.name.length-a.name.length)[0]
            else if(key==='longCaption') entry=Object.keys(chapters).map(get).filter(Boolean)
              .sort((a,b)=>b.caption.length-a.caption.length)[0]
            else entry=get(key)
            c=entry
            openBook()
          },key)
          await fit()
          if(width===320 && size==='lg') await snap('narrow-'+key)
        }
      }
    }
    await page.setViewportSize(phone)
    await go()
    const paper = page.locator('.folio')
    await page.locator('.beneath .panorama').evaluate(img=>img.decode())
    const b = await paper.boundingBox()
    const x=b.x+b.width*.92, y=b.y+b.height*.5
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(x-b.width*.38,y,{steps:8})
    const progress = page.locator('#scrub')
    assert(Math.abs(Number(await progress.inputValue())-500)<30)
    await snap('half')
    await page.mouse.up()
    await page.locator('.spreadOpen').waitFor()
    await tap('readnow');await read()
    await go()
    await progress.fill('500')
    await wait(220)
    assert.equal(await progress.inputValue(),'500')
    await tap('undo')
    await wait(700)
    assert.equal(await progress.inputValue(),'0')
    await tap('turn'); await wait(200); await tap('turn')
    const paused=await progress.inputValue()
    await wait(170)
    assert.equal(await progress.inputValue(),paused)
    await page.keyboard.press('ArrowRight')
    await page.locator('.spreadOpen').waitFor()
    await wait(540)
    await page.locator('.beneath .actor .crown').waitFor()
    const opened=await paper.boundingBox()
    assert(Math.abs(opened.width/opened.height-1.5)<.015)
    await snap('revealed')
    await read()
    await wait(600)
    await snap('reader')
    passed.push('drag, undo, pause, keyboard, dressed traveler, one arrival')
    await go('',4)
    await page.mouse.move(x,y); await page.mouse.down()
    await page.mouse.move(x-b.width*.85,y,{steps:12}); await page.mouse.up()
    await read()
    await tap('home');await tap('choose:NUM21');await tap('full')
    await fit()
    await tap('turn')
    await at('question').waitFor()
    passed.push('touch viewport, full drag, paired day, classic chapter')
    await go()
    await progress.fill('1000')
    await page.locator('.spreadOpen').waitFor()
    await tap('home'); await wait(4500)
    await page.locator('.landing').waitFor()
    assert.equal(await page.evaluate(()=>window.arrivals),0)
    passed.push('leave during reveal')
    await go('art')
    await at('readnow').waitFor()
    await snap('no-art')
    await tap('readnow')
    await read()
    await go('slow')
    await progress.fill('1000')
    await at('readnow').waitFor()
    await read()
    release()
    await wait(200)
    await read()
    passed.push('broken art, slow art deadline, stale reply')
    await load()
    await page.evaluate(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
    await tap('full'); await progress.fill('500')
    assert((await page.locator('.leafFront').evaluate(n=>n.style.clipPath)).includes('50%'))
    await tap('turn'); await read()
    passed.push('canvas fallback')
    await go('readerImage')
    await tap('turn');await page.locator(".spreadOpen").waitFor(); await read()
    await page.locator('.jr-plain').first().waitFor()
    await go('reader')
    await tap('turn');await page.locator(".spreadOpen").waitFor();await at('question').waitFor()
    passed.push('reader image fallback, reader module fallback')
    await page.emulateMedia({reducedMotion:'reduce'})
    await load(); await tap('full'); await read()
    assert.equal(await paper.count(),0)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await load();await tap('settings');await tap('reduce');await tap('back');await tap('full');await read()
    assert.equal(await paper.count(),0)
    passed.push('system and app reduced motion')
    assert.deepEqual(errors,[])
    console.log(JSON.stringify({layout,passed,errors}))
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
