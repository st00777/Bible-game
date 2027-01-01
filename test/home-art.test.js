'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { check } = require('../tools/phase7/art-manifest');
const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const list = JSON.parse(read('docs/integration/art-list-v9.json'));

test('清單逐檔對正本、公開副本與認定表第 4 節', t => {
  const { rows,warnings } = check(root);
  for (const warning of warnings) t.diagnostic(warning);
  // 第 4 節＝12/27 那批；第 7 節＝之後新生的章畫，一批一個日期，沒寫「James 同意」的過不了
  const part = n => read('docs/integration/art-clearance-2026-12-27.md').split(new RegExp('^## ' + n + '\\.','m'))[1].split(/^## /m)[0];
  const approved = [[4,/^James 同意 (12\/27)$/,'2026-12-27'],[7,/^James 同意 (2027-\d\d-\d\d)$/,null]].flatMap(([n,re,day]) =>
    part(n).split('\n').filter(l => l.startsWith('|') && l.includes('James 同意'))
    .map(l => l.split('|').slice(1,-1).map(v => v.trim()))
    .map(cells => {
      assert.equal(cells.length,7,cells[0]);
      const [id,file,size,hash,allowed,source,decision] = cells;
      assert.equal(allowed,'是',id);
      assert.match(decision,re,id);
      return [id,file,Number(size.replaceAll(',','')),hash,source,day || decision.match(re)[1]];
    }));
  assert.deepEqual(list.圖.map(r => {
    assert.equal(r.認定,'James 書面同意');
    return [r.編號,'`'+(r.第9版原檔 || r.檔名)+'`',r.大小,'`'+r.指紋+'`',r.來源狀態,r.認定日期];
  }).sort(),approved.sort());
  for (const r of rows) {
    if (r.檔名.startsWith('img/home/') || fs.existsSync(path.join(root,'public/img/reader')))
      assert.ok(fs.readFileSync(path.join(root,r.檔名)).equals(fs.readFileSync(path.join(root,'public',r.檔名))),r.檔名);
  }
});

test('暫存副本多一張、少一張、同大小改一個位元組都會被擋下', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'c5-'));
  t.after(() => fs.rmSync(dir,{ recursive:true,force:true }));
  for (const f of ['img/home','img/reader','docs/integration/art-list-v9.json'])
    fs.cpSync(path.join(root,f),path.join(dir,f),{ recursive:true });
  check(dir);
  const extra = path.join(dir,'img/home/leaf/extra.webp');
  const file = path.join(dir,'img/reader/num20-rock.webp');
  fs.copyFileSync(file,extra);
  assert.throws(() => check(dir),/清單外檔案 img\/home\/leaf\/extra.webp/);
  fs.unlinkSync(extra);
  const bytes = fs.readFileSync(file);
  fs.unlinkSync(file);
  assert.throws(() => check(dir),/缺檔 img\/reader\/num20-rock.webp/);
  bytes[0] ^= 1;
  fs.writeFileSync(file,bytes);
  assert.throws(() => check(dir),/指紋 img\/reader\/num20-rock.webp/);
});

test('章畫站位與文字、通用圖、閱讀圖各層和清單雙向相符', () => {
  const { scenes,poses,rows } = check(root);
  // 只在測試沙盒中取出閉包的兩張表，連程式多出來的章也檢查。
  const window = {};
  vm.runInNewContext(read('ui/home/art.js').replace('window.JourneyArt =','window.tables = { scenes,poses }; window.JourneyArt ='),{ window });
  assert.deepEqual(JSON.parse(JSON.stringify(window.tables)),{ scenes,poses });
  const g = list.通用圖;
  const fallback = window.JourneyArt.forChapter('DEU4',{ label:g.標題,verseRef:g.看畫提示 });
  assert.deepEqual({...fallback},{ plate:path.basename(g.檔名,'.webp'),title:'用章名',look:'用當天金句的出處',alt:g.替代文字,generic:true });
  const reader = vm.runInNewContext(read('ui/reader/scenes.js')+'\nREADER_SCENES');
  const expected = [];
  for (const [章,s] of Object.entries(reader)) {
    if (章 === 'NUM9') assert.equal(s.layers.length,3);
    for (const layer of s.layers || ['']) {
      const file = 'img/reader/' + s.art + (layer ? '-' + layer : '') + '.webp';
      expected.push([file,[{ 章,標題:'',替代文字:s.alt,看畫提示:'' }]]);
    }
  }
  assert.deepEqual(rows.filter(r => r.用途 === '閱讀圖').map(r => [r.檔名,r.文字]).sort(),expected.sort());
});

// 只允許這些既有的動態副檔名，逐次計算也能攔下同一行多拼一次。
const suffixes = {
  'home/art.js':['.svg','.webp','.svg','.webp'],
  'home/home.js':['.webp'],
  'reader/reader.js':['.webp','.webp']
};

function checkSource(file,code,verify) {
  assert.doesNotMatch(code,/data\s*:\s*image/i,file);
  function checkCss(css) {
    for (const [,url] of css.matchAll(/\burl\(\s*['"]?([^'")\s]+)['"]?\s*\)/gi))
      if (!url.startsWith('#')) verify(url,file);
  }
  if (/\.css$/i.test(file)) checkCss(code);
  else {
    // 只取字串中的樣式，避免把 request().url() 等方法當成 CSS。
    for (const [literal] of code.matchAll(/"(?:\\[\s\S]|[^"\\\r\n])*"|'(?:\\[\s\S]|[^'\\\r\n])*'|`(?:\\[\s\S]|[^`\\])*`/g))
      checkCss(literal);
  }
  const found = [];
  for (const [,prefix,suffix] of code.matchAll(/['"`]([^'"\s`]*)(\.(?:webp|png|jpe?g|gif|svg|avif|bmp|ico)(?:[?#][^'"`]*)?)['"`]/gi)) {
    if (prefix) verify(prefix + suffix,file);
    else found.push(suffix);
  }
  assert.deepEqual(found,suffixes[file] || [],file + ' 圖片副檔名片段');
}

test('介面圖片網址限清單內檔案，禁止內嵌圖片', () => {
  const files = new Set(check(root).rows.map(r => r.檔名));
  function verify(url,file) {
    const name = url.replace(/^(?:\.\.?\/)*\/?/,'').split(/[?#]/)[0];
    assert.ok(files.has(name),file + ' ' + url);
  }
  for (const file of fs.readdirSync(path.join(root,'ui'),{ recursive:true })) {
    if (file.startsWith('reader/dev/') || !/\.(?:[cm]?js|css|html|json|svg)$/i.test(file)) continue;
    checkSource(file,read('ui/' + file),verify);
  }
  const cover = read('ui/home/home.js');
  for (const [,id] of cover.matchAll(/(?:picture\(|\['\w+', '[^']+', )'([^']+)'/g))
    verify('img/home/' + id + '.webp','home.js');
});

test('略過 JS 網址方法，仍攔下樣式網址與拼接圖名', () => {
  const reject = url => assert.fail('清單外 ' + url);
  checkSource('sample.js','r.request().url(); r.url(value);',reject);
  assert.throws(() => checkSource('sample.css','a { background:url(x) }',reject),/清單外 x/);
  assert.throws(() => checkSource('sample.js',"const css = 'background:url(x)';",reject),/清單外 x/);
  const fake = "img.src = 'img/home/leaf/' + 'x' + '.webp';";
  assert.throws(() => checkSource('home/home.js',read('ui/home/home.js') + fake,reject),/圖片副檔名片段/);
});
