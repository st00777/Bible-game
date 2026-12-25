'use strict'
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { gzipSync } = require('node:zlib')

const root = path.resolve(__dirname, '..')
const read = name => fs.readFileSync(path.join(root, name), 'utf8')
const html = read('bible-game-v2.html')
const block = /<style id="af1-style">([\s\S]*?)<\/style>/g
const css = block.exec(html)?.[1] || ''

// AF03 僅接受本次用到的狀態，不能把狀態名稱單獨當成選擇器。
const types = new Set((
  'cloud topbar book-badge streak-pill auth-btn icon-btn nav-tabs nav-tab ' +
  'avatar-card av-info av-name av-level av-title xp-bg xp-fill xp-lbl wardrobe-btn av-wrap ' +
  'unlock-hint cal-entry cal-card week-tab weekday-lbl today-jump ' +
  'day-info-bar day-info-btn verse-card reading-steps focus-bar'
).split(' '))
const families = /^(?:ul|ce|cal|day-info|merged-day|verse|step|guide)-[a-z0-9-]+$/
const states = new Set([
  'nav-tab.active', 'week-tab.active', 'streak-pill.lit', 'auth-btn.logged-in',
  'step-num-badge.s1', 'step-num-badge.s2', 'step-num-badge.s2.done',
  'merged-day-card.done', 'ul-dot.on', 'day-info-bar.merged'
])
// 每筆須有 selector、property、reason，並與實際宣告逐項相符。
const importantExceptions = []

function checkRule(selector, declarations, unused) {
  assert.match(selector, /^\.af1\s+\S/, '缺少 .af1 前綴：' + selector)
  const target = selector.slice(4).trim()
  const pseudo = /::(?:before|after)$/.test(target)
  const body = target === 'body'
  if (!body) {
    for (const part of target.replace(/::(?:before|after)$/, '').split(/\s+(?:\+\s+)?/)) {
      const name = part.replace(/:(?:active|disabled|focus-visible)$/, '')
      const list = name.slice(1).split('.')
      const main = list[0]
      assert(name.startsWith('.') && (types.has(main) || families.test(main)), 'AF03 未授權：' + part)
      assert(list.length === 1 || states.has(list.join('.')) ||
        (main === 'cal-day' && list.length === 2 && /^cal-(today|done|partial)$/.test(list[1])), 'AF03 未授權狀態：' + part)
    }
  }
  for (const decl of declarations.split(';').map(d => d.trim()).filter(Boolean)) {
    const split = decl.indexOf(':')
    assert(split > 0)
    const prop = decl.slice(0, split).trim().toLowerCase()
    const value = decl.slice(split + 1).trim().toLowerCase()
    assert.match(prop, /^[a-z-]+$/)
    if (body) assert.match(prop, /^background(?:-[a-z-]+)?$/)
    if (target.endsWith('.av-wrap')) assert.match(prop, /^(border(-color|-radius)?|box-shadow)$/)
    assert(!['font', 'font-family', 'order', 'visibility', 'all'].includes(prop))
    if (prop === 'display' || prop === 'content') assert(pseudo)
    if (prop === 'position') assert.equal(value, pseudo ? 'absolute' : 'relative')
    if (prop === 'font-size') assert.match(value, /var\(--fs-(?:k|body)\)/)
    if (value.includes('!')) {
      assert.match(value, /^[^!]*!\s*important$/)
      const i = unused.findIndex(e => e.selector === selector && e.property === prop && e.reason.trim())
      assert(i >= 0, '缺少 !important 理由')
      unused.splice(i, 1)
    }
  }
}

// 只接受本包會用的簡單規則。條件內也必須逐一檢查逗號分開的選擇器。
function checkRules(input) {
  const source = input.replace(/\/\*[\s\S]*?\*\//g, '')
  const unused = [...importantExceptions]
  let i = 0, rules = 0
  function walk(nested) {
    while (i < source.length) {
      const start = i
      while (i < source.length && !'{}'.includes(source[i])) i++
      const head = source.slice(start, i).trim()
      if (i === source.length) {
        assert.equal(head, '', '規則未完結')
        break
      }
      if (source[i++] === '}') {
        assert(nested && !head, '多餘的結尾')
        return
      }
      if (/^@(media|supports)\s/.test(head)) {
        assert(!head.includes(';'))
        walk(true)
        continue
      }
      const end = source.indexOf('}', i)
      assert(end >= 0 && !source.slice(i, end).includes('{'), '不可巢狀改寫選擇器')
      for (const s of head.split(',')) checkRule(s.trim(), source.slice(i, end), unused)
      i = end + 1
      rules++
    }
    assert(!nested, '條件區塊未關閉')
  }
  walk(false)
  assert(rules > 0)
  assert.deepEqual(unused, [])
}

test('AF02 只有一個獨立樣式區塊，接在主樣式後方', () => {
  assert.match(html, /<html lang="zh-TW" class="af1">/)
  assert.equal((html.match(/id=["']af1-style["']/g) || []).length, 1)
  assert.match(html, /<\/style>\s*<style id="af1-style">[^<]+<\/style>\s*<\/head>/)
  assert(css.trim())
})

test('AF03 所有選擇器都限定於 .af1', () => checkRules(css))

test('AF03 故意移除前綴，含條件與同列第二項也要攔截', () => {
  assert.throws(() => checkRules(css.replace(/\.af1\s+/, '')), /缺少 .af1 前綴/)
  const valid = '@media (width:320px){@supports (color:red){.af1 .av-info,.af1 .av-name{color:red}}}'
  checkRules(valid)
  assert.throws(() => checkRules(valid.replace('.af1 .av-name', '.av-name')), /缺少 .af1 前綴/)
})

test('AF03 不改視窗、其他頁、字型與結構', () => {
  assert.doesNotMatch(css, /\.overlay|month-picker|#page-(?:books|changelog)|:root|@import|@font-face|http|\\/i)
  for (const rule of ['.sheet', '*', 'div', '.av-hat', '.topbar .sheet', '.nav-tab.sheet', 'body::before']) {
    assert.throws(() => checkRules('.af1 ' + rule + '{color:red}'), /AF03 未授權/)
  }
  for (const prop of ['order:2', 'font-family:serif', 'position:fixed', 'position:sticky',
    'position:absolute', 'display:none', 'content:"X"', 'color:red!important']) {
    assert.throws(() => checkRules('.af1 .avatar-card{' + prop + '}'))
  }
  assert.throws(() => checkRules('.af1 body{--sky:red}'))
  assert.throws(() => checkRules('.af1 .avatar-card::before{position:fixed}'))
})

test('AF05–06 圖片指紋、來源清單與檔案一一對應', () => {
  const dir = 'img/legacy-art'
  const urls = [...css.matchAll(/url\(\s*['"]?([^'"()\s]+)['"]?\s*\)/gi)].map(m => m[1])
  assert.equal(urls.length, (css.match(/url\s*\(/gi) || []).length)
  assert(urls.length <= 1)
  const disk = fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)).sort() : []
  const manifest = read('docs/integration/legacy-art-first-assets.md')
  const rows = [...manifest.matchAll(/^\|\s*\x60?img\/legacy-art\/([^\x60\s|]+)\x60?\s*\|\s*(\d+)\s*\|\s*\x60?([a-f0-9]{64})\x60?\s*\|/gm)]
  assert.equal(rows.length, manifest.split('\n').filter(line => line.startsWith('|') && line.includes('.webp')).length)
  assert.deepEqual(disk, rows.map(r => r[1]).sort())
  assert.deepEqual(urls, disk.map(f => dir + '/' + f))
  for (const [, file, size, hash] of rows) {
    const data = fs.readFileSync(path.join(root, dir, file))
    assert.match(file, /^[a-z0-9-]+\.[0-9a-f]{8}\.webp$/)
    assert.equal(createHash('sha256').update(data).digest('hex'), hash)
    assert.equal(file.split('.')[1], hash.slice(0, 8))
    assert.equal(data.length, Number(size))
    assert(data.length <= 80000)
    assert.equal(data.toString('ascii', 8, 12), 'WEBP')
  }
})

test('AF05 送審須接上一張風景', t => {
  if (!css.includes('url(')) return t.todo('等待試玩圖確認，缺圖樣式不代表交件')
  assert.equal((css.match(/url\(/g) || []).length, 1)
  assert.match(css, /\.af1\s+\.avatar-card\s*\{[^}]*url\(/)
})

test('AF06 樣式獨立 gzip 不超過 6144 B', () => {
  assert(gzipSync(css).length <= 6144)
})
