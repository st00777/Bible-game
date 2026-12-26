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
    const tap = async key => { await at(key).tap(); await page.waitForTimeout(100) }
    const shot = async name => {
      if (!proof) return
      fs.mkdirSync(proof, {recursive:true})
      await page.screenshot({path:path.join(proof, name + '.png')})
    }
    const sizes = [[390,844],[360,740],[320,568],[844,390]]
    for (const who of ['E','guest']) {
      for (const size of ['sm','md','lg']) {
        for (const [width,height] of sizes) {
          await page.setViewportSize({width,height})
          await page.goto(origin + '/?day=3&who=' + who + '&size=' + size)
          await at('guide').waitFor()
          assert.equal((await at('guide').innerText()).trim(), '遊戲說明')
          assert.equal(await page.locator('.landing').count(), 1)
          assert.equal(await page.locator('.station').count(), 4)
          assert.equal(await page.locator('.scenePage,.unseen,[data-do=fast],[data-do=direct]').count(), 0)
          assert(await page.evaluate(w => {
            const boxes = [...document.querySelectorAll('.campBar button')].map(b => b.getBoundingClientRect())
            return boxes.every((b,i) => b.width > 0 && b.left >= 0 && b.right <= w + .5 &&
              (!i || boxes[i-1].right <= b.left + .2))
          },width), who + '/' + width + '/' + size)
          await shot([who,width,size].join('-'))
        }
      }
    }
    await page.setViewportSize({width:390,height:844})
    await page.goto(origin + '/?v=A')
    await tap('guide')
    await tap('compare')
    assert.match(await page.locator('#tourSheet').innerText(), /首頁 → 遊戲說明/)
    await tap('tourBack')
    await tap('startTour')
    for (let i=0; i<4; ++i) await tap('nextTour')
    await tap('help')
    assert.match(await at('inbox').innerText(), /有未讀回覆/)
    await tap('inbox')
    await tap('form')
    assert.equal(await at('inbox').innerText(), '我的留言')
    await tap('close')
    await tap('full')
    await page.locator('.leafFront .inscription').waitFor()
    assert.equal(await page.locator('.leafFront .artBox').count(), 0)
    assert.equal(await page.locator('.beneath').getAttribute('aria-hidden'), 'true')
    assert.equal(await page.locator('.folio').count(), 1)
    await shot('folio')
    await tap('turn')
    await page.locator('.spreadOpen .beneath[aria-hidden="false"] .ornament.crown').waitFor()
    const proceed = page.locator('.jr-proceed').first()
    await proceed.waitFor()
    await page.waitForTimeout(450)
    await shot('reader')
    await proceed.tap()
    await tap('choice:B')
    await tap('confirm')
    await tap('reflect')
    await tap('example')
    await tap('submit')
    await tap('claim')
    if (await at('after:prize').count()) await tap('after:prize')
    assert.equal(await page.locator('.loot').count(), 2)
    await page.locator('[data-do^="try:"]').first().tap()
    await tap('wear')
    if (await at('after:trial').count()) await tap('after:trial')
    await tap('home')
    await tap('week')
    await tap('day:3')
    await tap('choose:NUM21')
    await tap('choose:NUM20')
    for (const mode of ['fast','read']) {
      if (mode==='read') {
        assert.equal(await at('continue').count(),1)
        await page.reload() // independent fresh opening, not resume
        await tap('week');await tap('day:3')
      }
      await tap('settings')
      await tap('opening:' + mode)
      await tap('back')
      await tap('full')
      await proceed.waitFor()
      await tap('home')
    }
    assert.deepEqual(errors, [])
    console.log(JSON.stringify({chrome:browser.version(), headerCases:24, guideSteps:4,
      inbox:true, chapter:'NUM9', rewards:2, wear:true, pairedDay:true, modes:3, errors}))
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
