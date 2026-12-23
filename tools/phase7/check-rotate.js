#!/usr/bin/env node
// 手機轉向後「要再點一次」的成因對照（2026-12-23）：直接跑實驗站版本自己的 verify/rotate.cjs，只換架構。
// 用法：node tools/phase7/check-rotate.js <實驗站 repo> <版本> <playwright 所在的 node_modules> [輪數]
// 不寫進對方資料夾。CC 自己的觸控工具（先把按鈕捲到中間）重現不出來，叩叩的腳本可以，所以用他的。桌機模擬，不等於真機。
'use strict';
const { serve } = require('./lab-browser.js'), { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [repo, ver, mods, N = 3] = process.argv.slice(2), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rot-')), src = fs.readFileSync(path.join(repo, ver, 'verify/rotate.cjs'), 'utf8');
const edit = (file, a, b) => (f, t) => { if (!f.endsWith(ver + '/' + file)) return t; if (!t.includes(a)) throw Error('對照組改不到：' + a); return t.replace(a, b); };
const V = { '有框，隔離（現況）': {}, '有框，拿掉下緣補救': { mutate: edit('frame.js', "addEventListener('pointerdown'", "addEventListener('nope'") }, '有框，不隔離': { mutate: edit('index.html', ' sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"', '') }, '不套框': { top: true } };
(async () => {
  for (const [name, o] of Object.entries(V)) {
    const s = await serve(repo, o); let miss = 0, n = 0; const stuck = [];
    for (let k = 0; k < +N; k++) {
      let t = src.replaceAll('http://127.0.0.1:8073', s.base); if (o.top) t = t.replace('const f=p.frames()[1]', 'const f=p.mainFrame()').replace('/?day=4', '/journey.html?day=4');
      fs.writeFileSync(path.join(tmp, 'v.cjs'), t); fs.rmSync(path.join(tmp, 'rotate.json'), { force: true });
      await new Promise(r => spawn(process.execPath, [path.join(tmp, 'v.cjs')], { env: { ...process.env, NODE_PATH: mods, QA_OUTPUT: tmp }, stdio: 'ignore' }).on('exit', r));
      for (const r of JSON.parse(fs.readFileSync(path.join(tmp, 'rotate.json'), 'utf8'))) { n++; if (r.missed) miss++; if (!r.ok && !r.afterScroll) stuck.push(r.from.join('×') + '→' + r.to.join('×')); }
    }
    console.log(`${name}：轉向 ${n} 次，漏點 ${miss} 次，走不完 ${stuck.length} 次 ${stuck.join('、')}`); s.close();
  }
  fs.rmSync(tmp, { recursive: true, force: true }); process.exit(0);
})();
