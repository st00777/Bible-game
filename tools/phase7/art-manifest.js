#!/usr/bin/env node
// node tools/phase7/art-manifest.js --check [清單.json] [專案根目錄]
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const limits = { 章畫:250000, 閱讀圖:250000, 封面:250000, 改版卡:250000,
  人物:40960, 道具:20000, 章印:20000, 裝備圓章:20000, 封面小圖:25000 };
const exceptions = { 'img/home/dawn.webp':471092, 'img/home/leaf/stand0.webp':43692 };
const active = list => list.圖.filter(r => r.現況 === '已在 integration/home');

function chapters(rows) {
  const scenes = {}, poses = {}, panels = [];
  for (const row of rows.filter(r => r.用途 === '章畫')) {
    const id = path.basename(row.檔名,'.webp').replace(/^olive-tree$/, 'tree');
    const p = row.站位;
    if (p === '三格直接排，不疊旅人') {
      assert.match(id,/^home-[012]$/);
      assert.equal(row.文字.length,1);
      panels[Number(id.at(-1))] = row.文字[0];
      continue;
    }
    assert.ok(['sit','stand'].includes(p.姿勢) && p.腳的位置.length === 2 &&
      p.腳的位置.every(n => Number.isFinite(n) && n >= 0 && n <= 130) &&
      p.人物高 > 0 && p.人物高 <= 100, id);
    poses[id] = [p.姿勢,...p.腳的位置,p.人物高,p.畫面焦點,p.光線,p.前景];
    assert.ok(row.文字.length,id);
    for (const t of row.文字) {
      assert.ok(!scenes[t.章],t.章);
      scenes[t.章] = [id,t.標題,t.替代文字,t.看畫提示];
    }
  }
  assert.equal(panels.length,3);
  const { 標題,看畫提示 } = panels[2];
  for (const t of panels) assert.deepEqual([t.章,t.標題,t.看畫提示],['COL3',標題,看畫提示]);
  assert.ok(!scenes.COL3);
  scenes.COL3 = ['home-2',標題,panels.map(t => t.替代文字),看畫提示];
  return { scenes,poses };
}

function check(root,list = JSON.parse(fs.readFileSync(path.join(root,'docs/integration/art-list-v9.json')))) {
  const rows = active(list), files = rows.map(r => r.檔名).sort();
  const actual = ['img/home','img/reader'].flatMap(dir =>
    fs.readdirSync(path.join(root,dir),{ recursive:true,withFileTypes:true })
      .filter(e => !e.isDirectory()).map(e => path.relative(root,path.join(e.parentPath,e.name))));
  for (const f of actual) assert.ok(files.includes(f),'清單外檔案 ' + f);
  for (const f of files) assert.ok(actual.includes(f),'缺檔 ' + f);
  assert.equal(new Set(files).size,files.length,'重複檔名');
  const warnings = new Set();
  let cloud = 0;
  for (const r of rows) {
    const f = r.檔名, bytes = fs.readFileSync(path.join(root,f));
    assert.equal(bytes.length,r.大小,'大小 ' + f);
    assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,12),r.指紋,'指紋 ' + f);
    if (exceptions[f]) assert.equal(bytes.length,exceptions[f],f);
    else assert.ok(bytes.length > 0 && bytes.length <= limits[r.用途],'上限 ' + f);
    assert.doesNotMatch(JSON.stringify(r),/待主編/,f);
    for (const t of r.文字 || []) {
      assert.match(t.章,/^[1-3]?[A-Z]{2,3}[1-9]\d{0,2}$/,f);
      assert.ok(t.替代文字.trim(),f);
      if (r.用途 === '章畫') assert.ok(t.標題.trim() && t.看畫提示.trim(),f);
      if (/[「」『』]/.test(t.標題 + t.看畫提示)) warnings.add(t.章 + ' 標題或提示含引號');
      if (r.用途 === '閱讀圖' && t.章 === 'NUM9') cloud += bytes.length;
    }
  }
  assert.ok(cloud <= 250000,'民 9 三層合計');
  const { scenes,poses } = chapters(rows);
  assert.ok(files.includes(list.通用圖.檔名));
  assert.deepEqual(list.統計,{ 同意的圖:list.圖.length, 已在整合分支:rows.length,
    沒帶進來:list.圖.length-rows.length, 有專屬章畫的章:Object.keys(scenes).length,
    共用底圖代碼:new Set(Object.values(scenes).map(s => s[0])).size });
  return { rows,scenes,poses,warnings };
}

module.exports = { check,active,chapters };
if (require.main === module) {
  const [mode,file,root = path.resolve(__dirname,'../..')] = process.argv.slice(2);
  if (mode !== '--check') process.exit(2);
  try {
    const result = check(root,file ? JSON.parse(fs.readFileSync(file)) : undefined);
    for (const note of result.warnings) console.warn('提醒',note);
    console.log('通過',result.rows.length,'張',Object.keys(result.scenes).length,'章');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
