#!/usr/bin/env node
// 已退役（2026-12-20）：和合本逐節比對 verify-cuv.js
//
// 退役原因：它以 bible-api.com 的舊和合本為第一來源，違反 CLAUDE.md「經文來源查驗標準」
// 「唯一合法來源＝CUNP1，不得使用任何其他來源，包含備援」；照抄舊和合本的引文會被它判「一致」。
// 逐節比對、節號檢查、標點差異分類已併入正式護欄 scripts/verify-scripture.js（嚴格逐節判定）。
//
// 保留這支殼而不直接刪檔：舊文件、記憶筆記、進行中的分支可能還會叫 `npm run verify:cuv`，
// 大聲失敗比「找不到檔案」或悄悄放行好懂。之後確認沒人再叫，可連同 package.json 的 verify:cuv 一起刪。
console.error([
  '✖ verify-cuv.js 已退役（2026-12-20）：它用 bible-api.com 舊和合本當第一來源，違反唯一來源規則。',
  '  請改用：npm run verify:scripture <章節key...>（逐節嚴格比對 CUNP1，含節號、標點、半句檢查）',
  '  全量：  npm run verify:scripture -- --all',
].join('\n'));
process.exit(1);
