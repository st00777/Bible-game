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

// 只接受本包會用的簡單規則。條件內也必須逐一檢查逗號分開的選擇器。
function checkRules(input) {
  const source = input.replace(/\/\*[\s\S]*?\*\//g, '')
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
      for (const selector of head.split(',')) {
        const s = selector.trim()
        assert.match(s, /^\.af1\s+\S/, '缺少 .af1 前綴：' + s)
        assert(!/[;@\\]/.test(s))
      }
      const end = source.indexOf('}', i)
      assert(end >= 0 && !source.slice(i, end).includes('{'), '不可巢狀改寫選擇器')
      i = end + 1
      rules++
    }
    assert(!nested, '條件區塊未關閉')
  }
  walk(false)
  assert(rules > 0)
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

test('AF03 不改視窗、其他頁、全域變數、字型與結構', () => {
  assert.doesNotMatch(css, /\.overlay|#page-(?:books|changelog)|:root|@import|@font-face|https?:?|!\s*important|\\/i)
  assert.doesNotMatch(css, /(?:^|[;{])\s*(?:display|position|order|visibility|font-family)\s*:/i)
  for (const [, props] of css.matchAll(/\.af1\s+body\s*\{([^}]*)\}/g)) {
    assert.doesNotMatch(props, /--(?!af-)[\w-]+\s*:/)
  }
})

test('AF05–06 單張本地風景，指紋、來源清單與檔案完全對應', () => {
  const dir = 'img/legacy-art'
  const urls = [...css.matchAll(/url\(\s*['"]?([^'"()\s]+)['"]?\s*\)/gi)].map(m => m[1])
  assert.equal(urls.length, (css.match(/url\s*\(/gi) || []).length)
  assert(urls.length <= 1)
  const disk = fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)).sort() : []
  const manifest = read('docs/integration/legacy-art-first-assets.md')
  const rows = [...manifest.matchAll(/^\|\s*\x60?img\/legacy-art\/([^\x60\s|]+)\x60?\s*\|\s*(\d+)\s*\|\s*\x60?([a-f0-9]{64})\x60?\s*\|/gm)]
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

test('AF06 樣式獨立 gzip 不超過 6144 B', () => {
  assert(gzipSync(css).length <= 6144)
})
