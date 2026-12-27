# 其餘含經文工作檔的舊分支盤點（2026-12-27）

> **只有清單，沒有刪任何一條。** 要刪由 James 另外核准。這件事不擋詢問信。
> 對象：公開專案裡，現行檔案還帶著三個經文校對工作檔（`archive/content-gen/P0-取材-*`）的分支。`main`、`dev`、`integration/reader` 已經沒有。

| 分類 | 條數 | 怎麼判斷 |
|---|---|---|
| 可安全刪除 | **223** | 內容已全部在 `main`、`dev` 或 `integration/reader`；PR 已合併；沒有開啟中的 PR 用到；程式、測試、部署沒有引用 |
| 仍有工程用途 | **5** | 開啟中的 PR（同時也還沒合併） |
| 尚未合併、沒有開啟中的 PR | **1** | 有 3 個提交沒進任何主線 |
| 合計 | **229** | |

共同前提：

- **刪分支不等於經文消失**：修改紀錄與已合併的 PR 頁面仍然查得到。它只會讓「目前的分支」不再直接列出這些檔案。
- 回退不需要它們：正式站的回退點在 `main` 的歷史裡。
- 核准後的做法和上次相同：刪之前重核提交編號，不同就停；只刪 GitHub 上的，本機分支與工作資料夾保留；備份只留本機。

## 一、仍有工程用途（5 條，不建議刪）

| 分支 | 最後提交 | PR | 用途 |
|---|---|---|---|
| `codex/art-first-assets` | 7e67b7c | #297 | 美術先行素材，暫停中；#298 以它為底 |
| `codex/art-first-ui` | ceb7c17 | #298 | 美術先行畫面，暫停中 |
| `codex/p8a2-content-loader` | bf87e5f | #338 | A2，已審過，等一起合併；#343 以它為底 |
| `codex/p8a3-content-version` | 16059d2 | #343 | A3，已審過；A4 從這裡開 |
| `codex/water-crossing-handoff-20261225` | 7d78eee | #317 | 新版設計基準 |

這幾條之後把 `dev` 合回去，或合併進 `dev` 時，三個檔就會消失。A4 的新分支從 A3 開，一開始也會帶著，合併時一樣會消失。

## 二、尚未合併（1 條，先留著）

| 分支 | 最後提交 | PR | 沒進主線的內容 |
|---|---|---|---|
| `feat/tut-overlay-update` | 8e314bb | #59 | PR 合併後又加的 3 個提交（2026-08-30）：主畫面隱藏背景雲朵、雲朵位置、進版文字。從來沒上線，先前決定留到視覺升級時再看 |

如果新首頁不會用到，James 可以決定放棄，再歸到可刪除。

## 三、可安全刪除（223 條）

其中 5 條是「壓成一筆」合併的，提交編號不在主線裡，但合併當下的檔案內容和分支完全相同（已逐條比對），標「內容相同」。標「本機」的有本機工作資料夾，都沒有未提交的改動，或資料夾已不存在；刪 GitHub 上的不影響本機。

| 分支 | 最後提交 | PR | 備註 |
|---|---|---|---|
| `a1-genesis-slice` | 9b4e7d5 | #13 |  |
| `adr-refocus` | f99d5c7 | #18 |  |
| `chore/art-assets-cleanup` | 6849f74 | #158 |  |
| `chore/claude-md-slim` | a20b3b0 | #22 |  |
| `chore/claude-md-slim-2026-09-04` | 3151161 | #99 |  |
| `chore/codex-mirror-symlinks` | d659d47 | #134 |  |
| `chore/emil-skills` | 01b53e9 | #141 |  |
| `chore/ga4-filter-and-data-1121` | b65f9f8 | #206 |  |
| `chore/review-residue-2026-09-02` | ca345f3 | #98 |  |
| `chore/sync-public-app-2026-12-11` | 62cad5b | #218 |  |
| `chore/trim-sharecount-2026-12-10` | 1247da8 | #214 |  |
| `codex/p8a1-content-build` | 13c0c5c | #333 | 本機 |
| `codex/reader-num-2026-12-20` | b749de7 | #246 | 本機 |
| `content-gen11-17` | 8143f1d | #20 |  |
| `content-pipeline` | 23f2fed | #19 |  |
| `content/choice-quota` | 928edd9 | #52 |  |
| `content/exo1-12` | 2c91e53 | #119 |  |
| `content/exo13-24` | a4979df | #131 |  |
| `content/gen-characters-a` | e19bc0d | #109 |  |
| `content/gen18-21-reflection-variety` | 407d813 | #125 |  |
| `content/gen18-24` | a277458 | #33 |  |
| `content/gen22-node` | 45c2ff3 | #127 |  |
| `content/gen25-36` | a45dc91 | #68 |  |
| `content/gen35-review` | 8d3a11e | #129 |  |
| `content/gen35-review-to-dev` | 2ec7e76 | #132 |  |
| `content/gen37-50` | 432f036 | #102 |  |
| `data/weekly-2026-09-19` | b7ef9dc | #148 |  |
| `design/p4-anchor` | d86c5f3 | #138 |  |
| `design/style-ref-p0-p3` | cc7e603 | #123 |  |
| `docs/a1-issue-2026-12-27` | e991918 | #332 |  |
| `docs/a2-no-public-content-2026-12-27` | 3d455db | #336 | 內容相同 |
| `docs/a2-passed-2026-12-27` | e834a8c | #341 |  |
| `docs/adr-0003-single-executor` | 71bb918 | #28 |  |
| `docs/adr-0006-desk-2026-12-11` | ca3d543 | #217 |  |
| `docs/adr-endgame-followup` | 3c9e07d | #195 |  |
| `docs/ai-nicknames-2026-12-19` | 6d72da8 | #231 |  |
| `docs/art-and-save-2026-12-27` | aa40343 | #335 | 內容相同 |
| `docs/art-consent-2026-12-27` | c37d48d | #337 | 內容相同 |
| `docs/art-first-card-2026-12-25` | 9b65583 | #296 | 本機 |
| `docs/authorization-tiers` | 384900f | #227 |  |
| `docs/blueprint-aimran-ref` | 433737d | #196 |  |
| `docs/bold-review-2026-12` | 767225e | #210 |  |
| `docs/churn-diagnosis-2026-10-02` | 32c7b8c | #163 |  |
| `docs/claude-md-quality-rules` | 4c76e79 | #223 |  |
| `docs/codex-integration-contract-2026-12-20` | 7fb6e8e | #234 |  |
| `docs/content-versioning-2026-12-20` | 6defe16 | #238 |  |
| `docs/copyright-decisions-2026-12-27` | d1a6ed5 | #342 |  |
| `docs/decisions-savefail-k19-2026-12-24` | 9df6e6c | #280 |  |
| `docs/design-principles-reward` | 7935d73 | #130 |  |
| `docs/deu-tone-draft-2026-12-20` | e7a939c | #245 |  |
| `docs/duet-r2-2026-12-25` | 89757cc | #304 |  |
| `docs/endgame-blueprint` | 107487d | #192 |  |
| `docs/external-advisor-2026-10-11` | ce0cf4a | #174 |  |
| `docs/fix-study-class-premise` | fbb3f21 | #211 |  |
| `docs/handoff-batch4-2026-12-25` | 97e266b | #314 |  |
| `docs/interface-cards-2026-12-27` | 9b644c1 | #329 |  |
| `docs/james-decisions-2026-12-25-pm` | 46f0a2b | #306 | 本機 |
| `docs/james-decisions-round2-2026-12-20` | c9bff9a | #240 |  |
| `docs/kouko-intake-2026-12-27` | b4de98b | #326 |  |
| `docs/m8-and-review-update` | fa2e88c | #212 |  |
| `docs/motion-timing-spec` | dbfbd5e | #164 |  |
| `docs/num20-36-prep-2026-12-11` | 0e614f1 | #221 |  |
| `docs/peer-app-bible-puzzle-2026-12-10` | ea49141 | #215 |  |
| `docs/phase3-decisions-2026-12-20` | 1560a8e | #233 |  |
| `docs/phase4-reader-spec-2026-12-20` | d8bcdec | #243 |  |
| `docs/phase6-data-contract-2026-12-22` | cde8aff | #255 |  |
| `docs/phase7-integration-2026-12-23` | 80adc88 | #261 |  |
| `docs/phase8-close-2026-12-23` | 92a0650 | #277 |  |
| `docs/phase8-preflight-review-2026-12-24` | 7e69003 | #279 |  |
| `docs/playtest-2026-09-05` | 5cc0346 | #108 |  |
| `docs/playtest-2026-09-05b-device` | 702cd99 | #114 |  |
| `docs/playtest-baseline-gen37-50` | df6e9d5 | #104 |  |
| `docs/playtest-record-2026-09-19` | 4f28e62 | #152 |  |
| `docs/pr3c-cut` | 496133b | #51 |  |
| `docs/quality-guide` | 5496b34 | #224 |  |
| `docs/reader-286-round2-2026-12-25` | 43c5a83 | #290 |  |
| `docs/reader-286-round3-2026-12-25` | 99ba522 | #292 |  |
| `docs/reader-286-round3-result-2026-12-25` | fc7cadc | #294 |  |
| `docs/reader-early-start-2026-12-24` | 718f773 | #284 |  |
| `docs/reader-round6-plans-2026-12-20` | 5f61332 | #250 |  |
| `docs/reader-round7-2026-12-21` | 4eb2e47 | #252 |  |
| `docs/reader-round8-2026-12-21` | 4149b5e | #254 |  |
| `docs/reader-spec-r2-2026-12-20` | 68e6572 | #244 |  |
| `docs/reading-schedule-2027-2028` | b812da3 | #220 |  |
| `docs/readme-135-schedule-line` | 9ff4292 | #147 |  |
| `docs/readme-overview` | 09b5857 | #137 |  |
| `docs/recon-2026-12-20` | cfe10ac | #232 |  |
| `docs/recon-2026-12-26` | ab62618 | #318 | 本機 |
| `docs/recon-snapshot-2026-12-19` | 802af91 | #230 |  |
| `docs/recraft-first-trial` | deb221e | #162 |  |
| `docs/recraft-mcp-billing` | c0ac18c | #161 |  |
| `docs/recraft-parts-sheet` | 72ebba0 | #165 |  |
| `docs/release-2026-09-05b` | c7bf629 | #112 |  |
| `docs/release-card-2026-12-25` | a5f3389 | #307 |  |
| `docs/release-card-datefix-2026-12-25` | aa57286 | #311 |  |
| `docs/release-prep-2026-12-25-pm` | 725f890 | #316 |  |
| `docs/release-result-2026-12-23` | ab1d2c3 | #265 |  |
| `docs/release-result-2026-12-27` | 5425357 | #324 |  |
| `docs/release-save-result-2026-12-27` | d70db5e | #340 | 內容相同 |
| `docs/research-bible-games` | 05941e2 | #173 |  |
| `docs/research-content-variety` | dd54cf8 | #124 |  |
| `docs/research-image-to-3d-2026-10-09` | ac68d02 | #172 |  |
| `docs/review-batch-c` | 24402ed | #82 | 本機 |
| `docs/review-wording-2026-12-23` | 03ad287 | #272 |  |
| `docs/rive-agent-trial` | b312d67 | #140 |  |
| `docs/rive-ai-agent` | 50aff63 | #139 |  |
| `docs/rive-mcp-playbook-recraft` | be33ba1 | #160 |  |
| `docs/rive-r4-proportion-2026-10-09` | 6b8034d | #171 |  |
| `docs/role-review-2026-08` | 03986f3 | #23 |  |
| `docs/roles-and-handoff-2026-12-24` | f70e108 | #278 |  |
| `docs/round12-decisions-2026-12-23` | 5dc4dc6 | #268 |  |
| `docs/round28-2026-12-27` | 078fa4c | #331 |  |
| `docs/round9-followup-2026-12-22` | 285d08d | #257 |  |
| `docs/schedule-q4` | 4ca3d10 | #70 |  |
| `docs/shadow-trial-closed-2026-12-27` | a4d8141 | #321 |  |
| `docs/todo-reconcile-2026-09-09` | 376da34 | #121 |  |
| `docs/tone-guide-exo-cunp1-check` | 94b7dd0 | #122 |  |
| `docs/tone-guide-gen34-49-exo-2026-09-09` | b583852 | #118 |  |
| `docs/tone-guide-lev` | 5d3c73d | #181 |  |
| `docs/tone-guide-lev-decided` | f2a6d12 | #183 |  |
| `docs/tone-guide-lev-leprosy` | 8a671c0 | #187 |  |
| `docs/tone-guide-num7-19` | cb13c63 | #203 | 本機 |
| `docs/tone-rule8-2026-12-20` | e5d4881 | #242 |  |
| `docs/v8-integration-eval-2026-12-27` | 4ff1383 | #319 | 本機 |
| `docs/version-2026-08-29` | a290d80 | #43 |  |
| `docs/visual-refs-2026-12-10` | 9593abe | #213 |  |
| `docs/visual-reward-docs-2026-09-09` | bbec3ea | #117 |  |
| `feat/a0-c-layout-2026-12-11` | 385616e | #219 |  |
| `feat/a0-visual-2026-12-11` | d3bf8c0 | #216 |  |
| `feat/agents-and-playtest` | 4a886a3 | #30 |  |
| `feat/book-intro-lev` | ddad573 | #186 |  |
| `feat/deu1-2` | bc85ba4 | #258 | 本機 |
| `feat/deu3-8` | f0719a5 | #320 | 本機 |
| `feat/deu9-14` | 0ec579e | #323 |  |
| `feat/finale-before-version-notice` | a5c2d4a | #34 |  |
| `feat/finale-events-funnel` | fe2cdeb | #29 |  |
| `feat/focus-mode` | 5375981 | #40 |  |
| `feat/funnel-two-lines` | 87a9bdd | #39 |  |
| `feat/guide-layering` | dbef3a6 | #153 |  |
| `feat/hard-chapter-help` | 66bb1ec | #37 |  |
| `feat/interact-exo14` | 7c8860b | #175 |  |
| `feat/interact-week1` | b7cb565 | #176 |  |
| `feat/lev-batch` | b7ce1e8 | #188 |  |
| `feat/mobile-polish-2026-09-18` | 20ca44c | #142 |  |
| `feat/new-feature-events` | 736bfd2 | #64 |  |
| `feat/num1-4-genealogy` | b52f3a0 | #193 |  |
| `feat/num12-14-frozen-2026-12-25` | f1554b5 | #301 |  |
| `feat/num12-14-simplify-2026-12-25` | 3d9823c | #300 |  |
| `feat/num15-19-frozen-2026-12-25` | c2e1312 | #303 |  |
| `feat/num15-19-simplify-2026-12-25` | f6a003e | #302 |  |
| `feat/num20-26-frozen-2026-12-25` | 36bebba | #310 |  |
| `feat/num20-26-simplify-2026-12-25` | 523fc9a | #309 |  |
| `feat/num20-36` | bb2ce6e | #222 |  |
| `feat/num27-36-frozen-2026-12-25` | 87a25e0 | #313 |  |
| `feat/num27-36-simplify-2026-12-25` | 28c3d8c | #312 |  |
| `feat/num5-6` | 4707db3 | #194 |  |
| `feat/num7-19` | 5480dbb | #207 |  |
| `feat/phase8-start-2026-12-23` | e8d5b99 | #270 |  |
| `feat/pr1-copy-commit-ai-equipment` | 8971619 | #26 |  |
| `feat/pr3a-books-tab` | 8dece02 | #48 |  |
| `feat/pr3b-title-slot` | 71dc270 | #49 |  |
| `feat/reflection-draft-retry` | 8d50f26 | #199 |  |
| `feat/reward-merge` | 8d70eac | #46 |  |
| `feat/schedule-extract` | 0eba309 | #204 | 本機 |
| `feat/verify-cuv` | a222f9e | #116 |  |
| `fix/act26-reading-note-2026-12-20` | 80071de | #241 |  |
| `fix/ai-logs-post-only` | 530abd7 | #282 |  |
| `fix/ai-truncation` | 8eff679 | #38 |  |
| `fix/col-name-2026-12-23` | e92aa7e | #267 |  |
| `fix/day-select-draft-2026-12-27` | bf3e74e | #325 |  |
| `fix/day-select-mismatch-2026-12-25` | 222c58f | #308 |  |
| `fix/done-flash-pace` | 305d575 | #45、#44 |  |
| `fix/font-scale-contrast-2026-12-20` | 33dc550 | #239 |  |
| `fix/ga4-exclude-sheepfold` | 9b77674 | #191 |  |
| `fix/ga4-realtime-check` | 37d22db | #105 |  |
| `fix/guest-save-and-reset-2026-12-22` | 3a832ae | #259 |  |
| `fix/interact-review-2026-10-16` | 553588d | #179 |  |
| `fix/interact-review-4-7-8` | 0f941f5 | #182 |  |
| `fix/iso-preview-shared-2026-12-25` | 735237b | #299 | 本機 |
| `fix/issue-31-32` | 82d2998 | #50 |  |
| `fix/lev19-focus-2026-12-23` | 05e700d | #273 |  |
| `fix/lev19-outline-2026-12-23` | 67a7ced | #276 |  |
| `fix/line-logs-post-only` | 9b12fbd | #281 |  |
| `fix/login-guard-inert-2026-12-23` | ba9046b | #262 |  |
| `fix/mobile-scroll-lock-and-anim-wait` | 3d541ca | #149 |  |
| `fix/read-already-btn-affordance` | a6a73a3 | #27 |  |
| `fix/reliability-r1-r4` | 93372fd | #225 |  |
| `fix/save-last-version-2026-12-27` | a6836ba | #330 |  |
| `fix/scripture-acts-2026-12-20` | e5d4e15 | #235 |  |
| `fix/scripture-epistles-2026-12-20` | 328a1e6 | #236 |  |
| `fix/scripture-hardcoded-2026-12-22` | dc422ee | #256 |  |
| `fix/security-feedback-line-state` | 1d10991 | #71 |  |
| `fix/small-2026-11-21` | 8011c53 | #202 | 本機 |
| `fix/verify-scripture-strict-2026-12-20` | dd1dc90 | #237 |  |
| `nt-finale` | 0d9dc65 | #17 | 本機 |
| `pipeline-hardening` | 2a7c8cc | #21 | 本機 |
| `reader/verses-out-of-repo-2026-12-27` | 6d103e0 | #346 |  |
| `refactor-issues-20260823` | df5460f | #12 |  |
| `refactor/review-batch-d6` | 2047342 | #83 | 本機 |
| `refactor/review-batch-d9` | 3a94bf9 | #85 | 本機 |
| `release-prep-2026-08-27` | 00b33c0 | #24 |  |
| `release/2026-09-05-characters` | 0c44fe4 | #110 |  |
| `release/2026-10-16` | 12fd52b | #180 |  |
| `release/2026-10-23-patch` | 8950317 | #184 |  |
| `release/2026-11-05` | b94e3a3 | #189 |  |
| `release/2026-11-09` | 7ef90b7 | #197 |  |
| `release/2026-11-21` | 17ee093 | #200 |  |
| `release/2026-11-28` | 6b1f203 | #208 |  |
| `release/2026.08.29` | fd122e2 | #41 |  |
| `release/2026.09.19` | 44fd820 | #150 |  |
| `release/2026.12.19` | a259fa5 | #228 |  |
| `release/2026.12.20` | d878e17 | #247 |  |
| `release/2026.12.23` | 7fe136b | #263 |  |
| `release/2026.12.25` | be166fa | #315 | 本機 |
| `release/2026.12.27-b` | 40eec24 | #327 |  |
| `release/2026.12.27-save` | 6052330 | #334 | 內容相同、本機 |
| `review/phase7-r3-2026-12-23` | b619f65 | #266 |  |
| `review/phase7-r4-2026-12-23` | 4a69e7c | #269 |  |
| `review/phase8-design-r3-2026-12-23` | 949215a | #274 |  |
| `review/reading-studio-2026-12-23` | d140be5 | #271 |  |
| `review/reading-studio-r2-2026-12-23` | f64bc84 | #275 |  |
| `tools/freeze-exception-2026-12-25` | d9f4118 | #305 | 本機 |
| `version-notice-20260823` | c2fef81 | #15 |  |
