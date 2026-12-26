'use strict'
// Offline reconstruction from three immutable revisions. Never writes to either checkout.
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const vm = require('node:vm')
const { execFileSync } = require('node:child_process')
const { createHash } = require('node:crypto')
const assert = require('node:assert/strict')

const repo = path.resolve(__dirname, '../..')
const lab = path.resolve(process.argv[2] || path.join(repo, '../bible-game-lab'))
const prototype = 'f788c695dd13d2e35fe366b5c5e05af16bc40c76'
const reader = '8783bafe165f8fd4c224b0946b2055d5b797ad2a'
const content = '690c4a68aba036cdd532860ea52d122af6fa0c48'
const crossing = 'v/2026-12-23-crossing-r4/'
const traveler = 'v/2026-12-22-traveler/'
const notes = 'v/2026-12-22-journey-notes/'
const cover = 'v/2026-12-19-phase3-journey/app/art/'
const reading = 'v/2026-12-20-phase4-reading/'
const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'water-crossing-'))
function git(cwd, ...args) {
  return execFileSync('git', args, {cwd, maxBuffer: 8 * 1024 * 1024, env: {...process.env, GIT_ALLOW_PROTOCOL: ''}})
}
function write(name, data) {
  const target = path.join(dest, name)
  fs.mkdirSync(path.dirname(target), {recursive: true})
  fs.writeFileSync(target, data, {flag: 'wx'})
}
const show = (ref, file) => git(repo, 'show', ref + ':' + file)
const fromLab = file => git(lab, 'show', prototype + ':' + file)
const list = dir => git(lab, 'ls-tree', '--name-only', '-z', prototype + ':' + dir)
  .toString().split('\0').filter(Boolean)
function copyArt(dir, output) {
  for (const file of list(dir).filter(f => /\.(webp|png|svg)$/.test(f))) {
    write(output + file, fromLab(dir + file))
  }
}

for (const name of ['dawn','wordmark','icon-cloud','icon-rock','icon-census','avatar']) {
  write('cover/' + name + '.webp', fromLab(cover + name + '.webp'))
}
for (const file of ['icons.js','achievements.js','rules.js','desk.js','LICENSE-three.txt']) {
  write('traveler/' + file, fromLab(traveler + file))
}
for (const dir of ['art/', 'atelier/', 'img/reader/']) copyArt(traveler + dir, 'traveler/' + dir)
copyArt(crossing + 'art/', 'art/')
write('art/letter.webp', fromLab(reading + 'art/letter.webp'))
for (const name of ['num20-rock','num26-census','num9-cloud-camp','num9-cloud-pillar','num9-cloud-journey']) {
  const file = 'img/reader/' + name + '.webp'
  write(file, show(reader, file))
}
for (const file of ['reader.js','reader.css','cloud.css','scenes.js','verses.js']) {
  write('reader/' + file, show(reader, 'ui/reader/' + file))
}

// Same projection as the isolated prototype. Do not replace equipment, schedule or scoring.
write('catalog.js', fromLab(notes + 'catalog.js'))
const chapters = JSON.parse(vm.runInNewContext(show(content, 'content.js').toString() +
  ';JSON.stringify(CHAPTERS)', {}, {timeout: 5000}))
for (const file of list(notes + 'books/').filter(f => f.endsWith('.js'))) {
  const data = fromLab(notes + 'books/' + file)
  if (file !== 'NUM.js') {
    write('books/' + file, data)
    continue
  }
  const book = JSON.parse(data.toString().trim().slice(7, -1))
  for (let i = 12; i <= 36; ++i) {
    const key = 'NUM' + i
    const source = chapters.find(c => c.chapter === key)
    const entry = book.find(c => c.chapter === key)
    assert(source && entry, key)
    for (const field of ['guide','scene','q','choices','responses','reflection']) {
      if (Object.hasOwn(source, field)) entry[field] = source[field]
    }
    assert.deepEqual(entry, source)
  }
  write('books/' + file, 'attach(' + JSON.stringify(book) + ')\n')
}

for (const file of list(crossing)) {
  if (file === 'frame.js' || (!/\.(js|css)$/.test(file) && file !== 'journey.html')) continue
  const text = fromLab(crossing + file).toString()
    .replaceAll('../2026-12-22-traveler/', 'traveler/')
    .replaceAll('../2026-12-22-journey-notes/', '')
    .replaceAll('../2026-12-20-phase4-reading/', '')
  write(file === 'journey.html' ? 'index.html' : file, text)
}
for (const name of ['bridge.js','cover.css']) write(name, fs.readFileSync(path.join(__dirname, name)))
git(dest, 'apply', '--no-index', path.join(__dirname, 'ui.patch'))

// Pin each layer. Never apply the interaction changes to a different private baseline.
function verifyBuild(expected) {
  const digest = createHash('sha256')
  const files = fs.readdirSync(dest, {recursive:true}).filter(f => fs.statSync(path.join(dest,f)).isFile()).sort()
  for (const file of files) {
    const data = fs.readFileSync(path.join(dest, file))
    if (file.endsWith('.js')) new vm.Script(data.toString(), {filename:file})
    digest.update(file.replaceAll(path.sep, '/') + '\0' + createHash('sha256').update(data).digest('hex') + '\n')
  }
  assert.equal(files.length, expected.files)
  assert.equal(digest.digest('hex'), expected.sha256)
}
verifyBuild(require('../../docs/integration/water-crossing-folio-2026-12-26.json'))
git(dest, 'apply', '--no-index', path.join(__dirname, 'flow.patch'))
verifyBuild(require('../../docs/integration/water-crossing-flow-2026-12-26.json'))
git(dest, 'apply', '--no-index', path.join(__dirname, 'polish.patch'))
verifyBuild(require('../../docs/integration/water-crossing-polish-2026-12-27.json'))
console.log(dest)
