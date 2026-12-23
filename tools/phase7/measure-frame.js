#!/usr/bin/env node
// 弱網載入：正式版、第六階段、第七階段第三版同條件輪流量（2026-12-23）。桌機模擬，不等於真機。
// 用法：node tools/phase7/measure-frame.js <實驗站 repo> <正式版隔離建置資料夾> [次數]
// 條件：gzip、共用一條頻寬、無快取、處理器放慢 4 倍、390×844、減少動態。兩級：1.6 Mbps／150 ms、0.4 Mbps／400 ms。
'use strict';
const { serve, launch, sleep } = require('./lab-browser.js'), [repo, prod, N = 5] = process.argv.slice(2);
const seed = JSON.stringify({ setup: true, name: '合成', gender: 'n', level: 1, xp: 10, streak: 0, hat: '', body: '🧑', item: '', bg: '🌿', title: '', items: [], completed: {}, rewardClaimed: {}, rewardClaimedMigrated: true });
const vis = s => `(()=>{const e=document.querySelector('${s}');return !!e&&e.getClientRects().length>0})()`;
// home＝首頁可以按；verse＝看得到今天的金句；guide＝看得到完整導讀
const SETS = [
  { name: '正式版 2026.12.23', root: prod, url: '/index.html', init: `if(self===top){localStorage.setItem('login_choice_made','1');localStorage.setItem('tut_done','1');localStorage.setItem('last_seen_version','x');localStorage.setItem('nt_finale_seen','1');localStorage.setItem('bible_state_owner','guest');localStorage.setItem('bible_state',${JSON.stringify(seed)})}`, home: `document.querySelector('#verse-text')?.textContent.length>5&&document.getElementById('main-app').style.display!=='none'`, verse: `document.querySelector('#verse-text')?.textContent.length>5`, guide: `document.querySelector('#verse-text')?.textContent.length>5` },
  { name: '第六階段', root: repo, url: '/v/2026-12-22-traveler/preview.html?day=30', home: vis('.begin') },
  { name: '七日同行第三版', root: repo, url: '/v/2026-12-23-seven-days-r3/', frame: true, home: vis('[data-do=direct]'), go: `act('direct')`, verse: vis('.reading .verse'), guide: vis('[data-do=question]') },
];
(async () => {
  for (const [label, rate, latency] of [['1.6 Mbps', 2e5, 150], ['0.4 Mbps', 5e4, 400]]) {
    const R = SETS.map(() => ({ home: [], art: [], verse: [], guide: [], kb: [], homeKb: [], files: 0 }));
    for (let n = 0; n < +N; n++) for (const [i, x] of SETS.entries()) {
      const sv = await serve(x.root, { rate, latency }), b = await launch(), t0 = Date.now(), p = await b.page(sv.base + x.url, { cpu: 4, init: x.init }), g = x.frame ? p.inner : p.outer, kb = () => Math.round(sv.log.reduce((a, l) => a + (l[2] || 0), 0) / 1024), t = () => Date.now() - t0, r = R[i];
      const w = async (k, e) => { if (await p.until(() => g(e), 60000)) r[k].push(t()); else r[k].push(NaN); };
      await w('home', x.home); r.homeKb.push(kb()); if (x.go) await g(x.go); if (x.verse) await w('verse', x.verse); if (x.guide) await w('guide', x.guide); await sleep(rate > 1e5 ? 2500 : 8000); r.kb.push(kb()); r.files = sv.log.length; await b.close(); sv.close();
    }
    const med = a => (a.length ? `${(a.slice().sort((x, y) => x - y)[a.length >> 1] / 1000).toFixed(1)}（${(Math.min(...a) / 1000).toFixed(1)}–${(Math.max(...a) / 1000).toFixed(1)}）` : '—');
    console.log(`\n${label}、往返 ${latency} 毫秒，各 ${N} 次，單位秒：中位數（最快–最慢）`); R.forEach((r, i) => console.log(`${SETS[i].name}｜首頁可按 ${med(r.home)}｜看到金句 ${med(r.verse)}｜導讀完整 ${med(r.guide)}｜下載 ${Math.max(...r.kb)} KB、${r.files} 檔`));
  }
  process.exit(0);
})();
