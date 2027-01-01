// 經文嚴格判定（純邏輯，不連網、不讀 content.js；給 verify-scripture.js 與 test/ 共用）
//
// 2026-12-20 由第三階段原型 verify-strict.cjs 搬入正式工具（規格＝第三階段 02-scripture-reliability.md
// 第九節 9.1）。舊做法「整章去標籤後 includes 片段」作廢：它看不出節號錯、半句、跨節，連側欄的他版
// 每日經文都會放行。這裡改成：只讀 <textarea name="bible"> 正文、逐節建索引、出處節號要對、
// 正規化只用明文白名單。
//
// 判定等級（由好到壞）：
//   PASS_WHOLE       與宣稱範圍的完整一節（或連續數節）逐字相同，且起點在句首、終點不是「，；、」
//   PASS_SENTENCE    節內完整句：起點在句首、終點在「。？！」或不以「，；、」收尾的節尾
//   WARN_VERSE_FRAGMENT  整節本身是半句：切點落在節界，但前一節以逗號結尾（起點側）或本節以「，；、」結尾（結尾側）
//                    ★ James 2026-12-20 裁定：維持提醒（舊章列冊；新內容要語意完整、例外在 excerptOk 記原因；不全面強制整節）
//   WARN_CLAUSE      節內半句：起點或終點落在節中間的逗號、頓號、分號
//   WARN_PUNCT_EDGE  字都對，只有尾端標點被改（例：原文「，」改成「。」）
//   FAIL_PUNCT       去掉標點後字對，中間標點不同
//   FAIL_REF         字對，但不在宣稱的節範圍（節號錯、跨節只標單節、合併節只標一半、範圍比引文寬…）
//   FAIL_SPLICE      由不相鄰的片段拼成（中間刪節沒標）
//   FAIL_TEXT        字詞不同（錯字、漏字、多字、改字、他本用字、異體字）
//   ERR_ID／ERR_REF／ERR_NOPAGE  頁面缺版本識別區塊／出處無法解析／沒有章頁
// 「句首」＝本章第一個字，或前一個字（跳過括號）是「。；：？！」。節首本身不算句首：
//   前一節若以「，」結尾，這一節是從句子中間開始（2026-12-20 民 27 試產稿兩件裝備的漏洞）→ WARN_VERSE_FRAGMENT。
//
// 正規化白名單（只有這三條；其他任何差異都報）：
//   W1 去所有空白（含全形空白、換行）   W2 裏→裡   W3 去「」『』
//   着／著、鈎／鉤、窰／窯、什麼／甚麼、臺／台、人名間隔號「‧」都不在白名單（James 尚未裁定，照最嚴）。
//   「他」不做任何轉換。

'use strict';
const crypto = require('crypto');

// ---------- 待裁定規則的開關 ----------
// 「整節本身是半句」（WARN_VERSE_FRAGMENT）：James 2026-12-20 裁定維持提醒（'note'），不全面強制改成整節；
// 舊章列冊（docs/scripture-fragment-register.md），新內容要語意完整、必要例外在 excerptOk 記原因（由主編審查把關）。
// 日後若要改成擋，只改這一行成 'block'：新章會擋（可用 excerptOk 豁免），舊章已在基線內、只提醒。
const VERSE_FRAGMENT_POLICY = 'note';
const FRAG_END = '，；、';   // 本節以這些字結尾＝句子還沒完

// ---------- 版本識別 ----------
// 頁面內嵌 catalog 區塊的字面字串。title 不算、HTTP 200 不算、只看到「CUNP1」加「新標點和合本」兩個詞也不算。
const ID_BLOCK = 'CUNP1|新標點和合本(神)';
const SOURCE_BASE = 'https://rcuv.hkbs.org.hk/CUNP1/';   // 唯一合法來源

// ---------- 書卷 ----------
const CODES = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
const FULL = '創世記,出埃及記,利未記,民數記,申命記,約書亞記,士師記,路得記,撒母耳記上,撒母耳記下,列王紀上,列王紀下,歷代志上,歷代志下,以斯拉記,尼希米記,以斯帖記,約伯記,詩篇,箴言,傳道書,雅歌,以賽亞書,耶利米書,耶利米哀歌,以西結書,但以理書,何西阿書,約珥書,阿摩司書,俄巴底亞書,約拿書,彌迦書,那鴻書,哈巴谷書,西番雅書,哈該書,撒迦利亞書,瑪拉基書,馬太福音,馬可福音,路加福音,約翰福音,使徒行傳,羅馬書,哥林多前書,哥林多後書,加拉太書,以弗所書,腓立比書,歌羅西書,帖撒羅尼迦前書,帖撒羅尼迦後書,提摩太前書,提摩太後書,提多書,腓利門書,希伯來書,雅各書,彼得前書,彼得後書,約翰一書,約翰二書,約翰三書,猶大書,啟示錄'.split(',');
const ABBR = '創,出,利,民,申,書,士,得,撒上,撒下,王上,王下,代上,代下,拉,尼,斯,伯,詩,箴,傳,歌,賽,耶,哀,結,但,何,珥,摩,俄,拿,彌,鴻,哈,番,該,亞,瑪,太,可,路,約,徒,羅,林前,林後,加,弗,腓,西,帖前,帖後,提前,提後,多,門,來,雅,彼前,彼後,約一,約二,約三,猶,啟'.split(',');
const NAME2CODE = {};
CODES.forEach((c, i) => { NAME2CODE[FULL[i]] = c; NAME2CODE[ABBR[i]] = c; NAME2CODE[c] = c; });

// 遊戲章節 key 前綴 → CUNP1 書卷代碼。前綴本身就是書卷代碼（DEU、JOS…）時不必補表。
const KEY_PREFIX = {
  GEN: 'GEN', EXO: 'EXO', LEV: 'LEV', NUM: 'NUM', ACT: 'ACT', ROM: 'ROM',
  COR1: '1CO', COR2: '2CO', GAL: 'GAL', EPH: 'EPH', PHP: 'PHP', COL: 'COL',
  TH1: '1TH', TH2: '2TH', TIM1: '1TI', TIM2: '2TI', TIT: 'TIT', PHM: 'PHM',
  HEB: 'HEB', JAS: 'JAS', PE1: '1PE', PE2: '2PE',
  JN1: '1JN', JN2: '2JN', JN3: '3JN', JUD: 'JUD', REV: 'REV',
};
const prefixCode = p => KEY_PREFIX[p] || (CODES.includes(p) ? p : undefined);

// 章節 key → { code, ch }。使徒行傳的 key 是純數字（'10'）；COR1_5 型；GEN11 型。
function parseKey(key) {
  const k = String(key);
  if (/^\d+$/.test(k)) return { code: 'ACT', ch: +k };
  if (k.includes('_')) { const [p, c] = k.split('_'); return { code: prefixCode(p), ch: +c }; }
  const m = k.match(/^([A-Z0-9]+?)(\d+)$/);
  return m ? { code: prefixCode(m[1]), ch: +m[2] } : null;
}

// ---------- 出處解析 ----------
// 「—— 民數記 6:24-26」「徒 10:9-16、10:34」「6:24」（缺書卷時用 defaultCode）
// 回傳 { code, segs:[{ch, from, to}] }；解析不了回 null
function parseRef(ref, defaultCode) {
  let s = String(ref || '').replace(/^[—\s]+/, '').replace(/[–－—]/g, '-').replace(/：/g, ':').replace(/\s+/g, ' ').trim();
  let code = defaultCode;
  const bm = s.match(/^([\u4e00-\u9fff]+|[1-3]?[A-Z]{2,3})\s*/);
  if (bm) { code = NAME2CODE[bm[1]]; if (!code) return null; s = s.slice(bm[0].length); }
  const segs = []; let ch = null;
  for (const part of s.split(/[、,，;；]\s*/)) {
    let m;
    if ((m = part.match(/^(\d+):(\d+)-(\d+):(\d+)$/))) { segs.push({ ch: +m[1], from: +m[2], to: Infinity }); segs.push({ ch: +m[3], from: 1, to: +m[4] }); ch = +m[3]; }
    else if ((m = part.match(/^(\d+):(\d+)(?:-(\d+))?$/))) { ch = +m[1]; segs.push({ ch, from: +m[2], to: m[3] ? +m[3] : +m[2] }); }
    else if ((m = part.match(/^(\d+)(?:-(\d+))?$/)) && ch != null) segs.push({ ch, from: +m[1], to: m[2] ? +m[2] : +m[1] });
    else return null;
  }
  if (!code || !segs.length) return null;
  for (const g of segs) if (!(g.from >= 1 && g.to >= g.from)) return null;
  return { code, segs };
}

// ---------- 章頁解析 ----------
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
const bibleBody = html => { const m = String(html).match(/<textarea name="bible"[^>]*>([\s\S]*?)<\/textarea>/); return m ? m[1] : null; };

// 回傳 { idOk, units:[{nums:[..], text}] }。只取 <textarea name="bible"> 的正文：
// <b>N</b> 或 <b>N-M</b>（新標點和合本合併節）開一個節單位；其後所有 <span> 都屬該節
// （詩行續段、人名分行在不同 <p>／<span>）；<h1>-<h6> 小標題與交叉參照先拿掉，不算經文。
function parseChapter(html) {
  const idOk = String(html).includes(ID_BLOCK);
  const raw = bibleBody(html);
  if (raw == null) return { idOk, units: [] };
  const body = raw.replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/g, '');
  const units = []; let cur = null;
  for (const t of body.matchAll(/<b>(\d+)(?:-(\d+))?<\/b>|<span>([\s\S]*?)<\/span>/g)) {
    if (t[1]) {
      const a = +t[1], b = t[2] ? +t[2] : a; const nums = []; for (let i = a; i <= b; i++) nums.push(i);
      cur = { nums, text: '' }; units.push(cur);
    } else if (cur) cur.text += decode(t[3].replace(/<[^>]*>/g, ''));
  }
  return { idOk, units };
}

// 章頁指紋：只雜湊正文 textarea（整頁有側欄「主題經文」每天換，不能整頁雜湊）
function bodyHash(html) {
  const b = bibleBody(html);
  return b == null ? null : crypto.createHash('sha256').update(b).digest('hex');
}

// ---------- 正規化白名單 ----------
const PUNCT_CLASS = '，。；：、！？（）—…－·‧,.;:!?()\\-';
const PUNCT = new RegExp('[' + PUNCT_CLASS + ']', 'g');
const isPunct = ch => new RegExp('[' + PUNCT_CLASS + ']').test(ch);
const W = t => String(t).replace(/\s+/g, '').replace(/裏/g, '裡').replace(/[「」『』]/g, '');
const stripEdge = t => t.replace(/^[，。；：、！？]+/, '').replace(/[，。；：、！？]+$/, '');

function buildIndex(units) {
  let S = ''; const owner = []; const starts = new Set(); const ends = new Set();
  units.forEach((u, ui) => { starts.add(S.length); const t = W(u.text); S += t; for (let i = 0; i < t.length; i++) owner.push(ui); ends.add(S.length); });
  let P = ''; const pmap = [];   // 去標點版本＋對回原位置（只用來定位標點差異，不算通過）
  for (let i = 0; i < S.length; i++) if (!isPunct(S[i])) { P += S[i]; pmap.push(i); }
  return { S, owner, starts, ends, P, pmap, units };
}

const SENT_START = '。；：？！';
const SENT_END = '。？！';
// 起點是否在句首：本章開頭，或前一個字（跳過括號）是「。；：？！」。節首本身不算。
// 跳過括號：「…。）下一句」與「…。（括號裡的完整句」都算句首（啟 16:15 整節在括號裡）。
function startsSentence(S, a) {
  let i = a - 1;
  while (i >= 0 && '（）()'.includes(S[i])) i--;
  return i < 0 || SENT_START.includes(S[i]);
}
function spanInfo(ix, a, b) {
  const nums = []; for (let ui = ix.owner[a]; ui <= ix.owner[b - 1]; ui++) nums.push(...ix.units[ui].nums);
  const wholeStart = ix.starts.has(a), wholeEnd = ix.ends.has(b);
  const sentStart = startsSentence(ix.S, a);
  // 句尾：「。？！」、或句子完整只是沒抄句末標點、或節尾且本節不以「，；、」結尾
  const sentEnd = SENT_END.includes(ix.S[b - 1]) || SENT_END.includes(ix.S[b] || '') || (wholeEnd && !FRAG_END.includes(ix.S[b - 1]));
  return { first: nums[0], last: nums[nums.length - 1], nums, wholeStart, wholeEnd, sentStart, sentEnd, prev: ix.S[a - 1] || '', last1: ix.S[b - 1] || '' };
}
function allIdx(hay, needle) { const r = []; let i = -1; while ((i = hay.indexOf(needle, i + 1)) !== -1) r.push(i); return r; }

// 最相近的一段（只用來給人看差在哪，不做判定通過）
function nearest(ix, q) {
  const qp = q.replace(PUNCT, ''); if (!qp) return null;
  let best = null; const cand = new Set();
  for (let i = 0; i + 4 <= qp.length; i += 2) for (const p of allIdx(ix.P, qp.slice(i, i + 4))) cand.add(Math.max(0, p - i));
  for (const st of cand) {
    const l = lcs(qp, ix.P.slice(st, st + qp.length + 8));
    if (!best || l > best.l) best = { l, st };
  }
  if (!best) return null;
  const a = ix.pmap[best.st], b = ix.pmap[Math.min(best.st + qp.length, ix.pmap.length) - 1] + 1;
  return { ratio: best.l / qp.length, a, b, src: ix.S.slice(a, b), diff: diffStr(qp, ix.P.slice(best.st, best.st + qp.length + 4)) };
}
function lcs(a, b) { const dp = new Array(b.length + 1).fill(0); for (let i = 1; i <= a.length; i++) { let prev = 0; for (let j = 1; j <= b.length; j++) { const t = dp[j]; dp[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(dp[j], dp[j - 1]); prev = t; } } return dp[b.length]; }
// 簡易逐字差異：[遊戲多:…]＝遊戲有、原文沒有；[原文作:…]＝原文有、遊戲沒有
function diffStr(q, s) {
  const n = q.length, m = s.length; const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = q[i] === s[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  let i = 0, j = 0, out = '', mode = '';
  const put = (md, c) => { if (md !== mode) { if (mode) out += ']'; if (md) out += md === '+' ? '[遊戲多:' : '[原文作:'; mode = md; } out += c; };
  while (i < n && j < m) { if (q[i] === s[j]) { put('', q[i]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) { put('+', q[i]); i++; } else { put('-', s[j]); j++; } }
  while (i < n) { put('+', q[i]); i++; }
  if (mode) out += ']';
  return out.replace(/\[原文作:[^\]]*\]$/, '');   // 尾端多抓的原文窗不算
}
const inSegs = (segs, ch, nums) => nums.every(v => segs.some(g => g.ch === ch && v >= g.from && v <= g.to));
const span = info => `${info.first}${info.last !== info.first ? '-' + info.last : ''}`;

// ---------- 單筆判定 ----------
// pages(code, ch) → parseChapter 的結果或 null；ref 可以是字串、已解析的 {code,segs}、或 null（＝本章全部）
// opts.exactRange：宣稱範圍必須剛好等於引文涵蓋的節（金句用；範圍比引文寬判 FAIL_REF）
// 回傳 { verdict, detail, found:{first,last,nums,...}, src }
function judge(pages, code, ch, quote, ref, opts = {}) {
  const page = pages(code, ch);
  if (!page) return { verdict: 'ERR_NOPAGE', detail: `${code}/${ch} 沒有章頁快取` };
  if (!page.idOk) return { verdict: 'ERR_ID', detail: '頁面缺版本識別區塊 ' + ID_BLOCK };
  let segs = [{ ch, from: 1, to: Infinity }];
  if (ref) {
    const r = typeof ref === 'string' ? parseRef(ref, code) : ref;
    if (!r) return { verdict: 'ERR_REF', detail: '出處無法解析：' + ref };
    if (r.code !== code) return { verdict: 'FAIL_REF', detail: `出處書卷 ${r.code} ≠ 章節 ${code}` };
    if (r.segs.some(g => g.ch !== ch)) return { verdict: 'FAIL_REF', detail: '出處跨章或章號不符：' + ref };
    segs = r.segs;
    const missing = missingVerses(page, segs);
    if (missing) return { verdict: 'FAIL_REF', detail: `第 ${missing} 節不存在` };
  }
  const ix = page.ix || (page.ix = buildIndex(page.units));
  const q = W(quote);
  if (!q) return { verdict: 'FAIL_TEXT', detail: '引文為空' };
  const where = info => `${ch}:${span(info)}`;
  // 宣稱範圍是否剛好涵蓋（金句：標 24-26 只引 24 → 範圍太寬；合併節 N-M 只標一半在 inSegs 就擋掉）
  const tooWide = info => ref && opts.exactRange && !segs.every(g => { const to = g.to === Infinity ? info.last : g.to; for (let v = g.from; v <= to; v++) if (!info.nums.includes(v)) return false; return true; });

  // 1. 原樣（W1-W3）
  let hits = allIdx(ix.S, q).map(a => ({ a, b: a + q.length, info: spanInfo(ix, a, a + q.length) }));
  let mode = 'exact';
  // 2. 尾端標點改動
  if (!hits.length) { const q2 = stripEdge(q); if (q2 && q2 !== q) { hits = allIdx(ix.S, q2).map(a => ({ a, b: a + q2.length, info: spanInfo(ix, a, a + q2.length) })); mode = 'edge'; } }
  if (hits.length) {
    const inside = hits.filter(h => inSegs(segs, ch, h.info.nums));
    const h = inside[0] || hits[0];
    const src = ix.S.slice(h.a, h.b), info = h.info;
    if (!inside.length) return { verdict: 'FAIL_REF', detail: `文字在 ${where(info)}，不在宣稱範圍`, found: info, src };
    if (tooWide(info)) return { verdict: 'FAIL_REF', detail: `出處範圍比引文寬：引文只在 ${where(info)}`, found: info, src };
    // 兩側各自分三種：句首／句尾（好）、落在節界但句子沒完（整節半句）、落在節中間（節內半句）
    const startSide = info.sentStart ? 'ok' : info.wholeStart ? 'verse' : 'mid';
    const startNote = { ok: '', verse: `前一節以「${info.prev}」結尾，句子從中間開始`, mid: `起點在句中（前一字「${info.prev}」）` }[startSide];
    if (mode === 'edge') {
      const fixedEnd = (q.match(/[，。；：、！？]+$/) || [''])[0];
      const edgeNote = `尾端標點：遊戲「${fixedEnd}」原文「${ix.S[h.b] || ''}」`;
      const src2 = ix.S.slice(h.a, h.b + 1);
      // 起點也有問題就不能只當成標點提醒：節界 → 整節半句；節中間 → 節內半句
      if (startSide === 'verse') return { verdict: 'WARN_VERSE_FRAGMENT', detail: `${startNote}；${edgeNote}`, found: info, src: src2 };
      if (startSide === 'mid') return { verdict: 'WARN_CLAUSE', detail: `${startNote}；${edgeNote}`, found: info, src: src2 };
      return { verdict: 'WARN_PUNCT_EDGE', detail: `${edgeNote}；起點在句首`, found: info, src: src2 };
    }
    const endSide = info.sentEnd ? 'ok' : info.wholeEnd ? 'verse' : 'mid';
    const endNote = { ok: '', verse: `本節以「${info.last1}」結尾，句子還沒完`, mid: `終點在句中（原文下一字「${ix.S[h.b] || ''}」）` }[endSide];
    if (startSide === 'ok' && endSide === 'ok') {
      if (info.wholeStart && info.wholeEnd) return { verdict: 'PASS_WHOLE', detail: info.nums.length > 1 ? `完整 ${info.nums.length} 節` : '整節', found: info, src };
      return { verdict: 'PASS_SENTENCE', detail: `${where(info)} 節內完整句`, found: info, src };
    }
    const notes = [startNote, endNote].filter(Boolean).join('、');
    if (startSide === 'mid' || endSide === 'mid') return { verdict: 'WARN_CLAUSE', detail: notes, found: info, src };
    return { verdict: 'WARN_VERSE_FRAGMENT', detail: `${info.wholeStart && info.wholeEnd ? '整節，但' : ''}${notes}`, found: info, src };
  }
  // 3. 去標點
  const qp = q.replace(PUNCT, '');
  const ph = allIdx(ix.P, qp);
  if (qp && ph.length) {
    const a = ix.pmap[ph[0]], b = ix.pmap[ph[0] + qp.length - 1] + 1; const info = spanInfo(ix, a, b);
    const src = ix.S.slice(a, b);
    if (!inSegs(segs, ch, info.nums)) return { verdict: 'FAIL_REF', detail: `去標點後在 ${where(info)}，不在宣稱範圍（另有標點差異）`, found: info, src };
    return { verdict: 'FAIL_PUNCT', detail: '標點：' + diffStr(q, src), found: info, src };
  }
  // 4. 拼接：拆成以標點為界的片段，每段都在且依序出現、中間有跳
  const parts = q.split(/(?<=[，。；：、！？])/).map(stripEdge).filter(Boolean);
  if (parts.length > 1) {
    let pos = 0, ok = true, gap = false; const locs = [];
    for (const p of parts) { const at = ix.S.indexOf(p, pos); if (at < 0) { ok = false; break; } if (pos && at > pos + 1) gap = true; locs.push(spanInfo(ix, at, at + p.length)); pos = at + p.length; }
    if (ok && gap) { const nums = [...new Set(locs.flatMap(l => l.nums))]; return { verdict: 'FAIL_SPLICE', detail: `由不相鄰片段組成（${ch}:${nums.join(',')}）`, found: { first: nums[0], last: nums[nums.length - 1], nums }, src: '' }; }
  }
  const nb = nearest(ix, q);
  if (nb) { const info = spanInfo(ix, nb.a, nb.b); return { verdict: 'FAIL_TEXT', detail: nb.diff, found: info, src: nb.src, ratio: +nb.ratio.toFixed(2) }; }
  return { verdict: 'FAIL_TEXT', detail: '本章找不到相近文字（可能跨章或非經文）' };
}

function missingVerses(page, segs) {
  const have = new Set(page.units.flatMap(u => u.nums));
  for (const g of segs) for (let v = g.from; v <= Math.min(g.to, 999); v++) if (!have.has(v)) return v;
  return 0;
}

// 判定好壞排序（多章出處時取最好的那個）
const RANK = ['PASS_WHOLE', 'PASS_SENTENCE', 'WARN_VERSE_FRAGMENT', 'WARN_CLAUSE', 'WARN_PUNCT_EDGE', 'FAIL_PUNCT', 'FAIL_REF', 'FAIL_SPLICE', 'FAIL_TEXT', 'ERR_REF', 'ERR_ID', 'ERR_NOPAGE'];
const rank = v => { const i = RANK.indexOf(v); return i < 0 ? RANK.length : i; };

// 出處可能跨數章（人物冊 ref「彼前 1:1、5:1」）：逐章判、取最好的
function judgeAcross(pages, claim, quote) {
  const chs = [...new Set(claim.segs.map(g => g.ch))];
  let best = null;
  for (const ch of chs) {
    const r = judge(pages, claim.code, ch, quote, { code: claim.code, segs: claim.segs.filter(g => g.ch === ch) });
    if (r.found) r.where = `${ch}:${span(r.found)}`;
    if (r.where && String(r.detail).startsWith(r.where)) r.where = '';
    if (!best || rank(r.verdict) < rank(best.verdict)) best = r;
  }
  return best;
}

// ---------- 一章的全部檢查 ----------
const REQUIRED = ['sceneEmoji', 'readTime', 'guide', 'verse', 'verseRef', 'scene', 'q',
  'choices', 'responses', 'reflectionTitle', 'reflection', 'baseItem', 'bonusItem'];
const quotesIn = t => [...String(t || '').matchAll(/「([^「」]+)」/g)].map(m => m[1]);
const slim = f => f ? { first: f.first, last: f.last, nums: f.nums } : undefined;

// 欄位完整性（沿用舊工具，與 content.js validateContent 檢查 1 同口徑：互動章可省 q／choices／responses）
function structErrors(c) {
  const out = []; const iaOnly = !!c.interact && c.choices === undefined;
  for (const f of REQUIRED) if (c[f] === undefined && !(iaOnly && ['q', 'choices', 'responses'].includes(f))) out.push(`缺欄位 ${f}`);
  if (!iaOnly) {
    if (c.choices?.length !== 4) out.push('choices 不是 4 項');
    for (const k of ['A', 'B', 'C', 'D']) if (!c.responses?.[k]) out.push(`responses 缺 ${k}`);
  }
  if (!c.guide?.intro || !c.guide?.outline?.length || !c.guide?.focus) out.push('guide 不完整');
  return out;
}

// 章節定位：key 規則為主；BIBLE_LINKS（bible.com 連結）指向別章時報 FAIL_LOC
function locate(key, bibleLinks) {
  const k = parseKey(key);
  const m = String((bibleLinks || {})[key] || '').match(/\/([A-Z0-9]{3})\.(\d+)\./);
  const a = m ? { code: m[1], ch: +m[2] } : null;
  if (k && k.code && a && (a.code !== k.code || a.ch !== k.ch)) return { ...k, warn: `BIBLE_LINKS 指向 ${a.code}/${a.ch}，與 key 規則 ${k.code}/${k.ch} 不一致` };
  if (k && k.code) return k;
  return a;
}

// 回傳 rows：{ key, field, quote, ref, verdict, detail, found }
function checkChapter(c, pages, loc) {
  const key = String(c.chapter); const rows = [];
  for (const msg of structErrors(c)) rows.push({ key, field: 'struct', quote: msg, verdict: 'FAIL_STRUCT', detail: msg });
  if (!loc || !loc.code) { rows.push({ key, field: 'loc', quote: key, verdict: 'ERR_REF', detail: '無法解析書卷代碼（KEY_PREFIX 缺這卷？）' }); return rows; }
  if (loc.warn) rows.push({ key, field: 'loc', quote: key, verdict: 'FAIL_LOC', detail: loc.warn });
  const items = [['verse', c.verse, c.verseRef], ['base', c.baseItem?.desc, null], ['bonus', c.bonusItem?.desc, null]];
  const found = {};
  for (const [field, quote, ref] of items) {
    let r;
    if (field === 'verse' && !String(ref || '').trim()) r = { verdict: 'ERR_REF', detail: '金句缺 verseRef' };
    else {
      // 金句只引節內完整句時，出處可標「（節錄）」讓玩家看得出不是整節（James 2026-12-20 J2）；標了就要記原因，也不可以其實是整節
      const cut = field === 'verse' && /（節錄）$/.test(String(ref));
      r = judge(pages, loc.code, loc.ch, quote || '', cut ? String(ref).replace(/（節錄）$/, '') : ref, { exactRange: field === 'verse' });
      if (cut && r.verdict === 'PASS_WHOLE') r = { ...r, verdict: 'FAIL_REF', detail: '引的是整節，出處不要標（節錄）' };
      else if (cut && !c.excerptOk?.verse) r = { ...r, verdict: 'FAIL_REF', detail: '出處標了（節錄），excerptOk.verse 要記原因' };
    }
    found[field] = r.found;
    rows.push({ key, field, quote: quote || '', ref: ref ? String(ref).replace(/^[—\s]+/, '') : null, verdict: r.verdict, detail: r.detail, found: slim(r.found) });
  }
  // 兩件裝備不拆同一節（skill 規則）
  if (found.base && found.bonus) {
    const same = found.base.nums.filter(v => found.bonus.nums.includes(v));
    if (same.length) rows.push({ key, field: 'base+bonus', quote: `${c.baseItem.desc}｜${c.bonusItem.desc}`, verdict: 'WARN_SAME_VERSE', detail: `兩件裝備同在第 ${same.join(',')} 節` });
  }
  // 互動題：ref 必須在本章、節存在；text／l／r 裡的每個「」引語要落在自己的 ref
  // 配對題可用 lRef／rRef 分兩側，或 ref 寫「15:13／15:28」（左／右）
  if (c.interact) {
    for (const it of [...(c.interact.items || []), ...(c.interact.pairs || [])]) {
      const sides = [];
      const two = String(it.ref || '').split(/[／/]/);
      if (it.lRef || it.rRef || two.length === 2) {
        sides.push([it.l, it.lRef || two[0]], [it.r, it.rRef || two[1] || two[0]]);
        if (it.text) sides.push([it.text, it.ref]);
      } else sides.push([[it.text, it.l, it.r].filter(Boolean).join(' '), it.ref]);
      for (const [txt, refRaw] of sides) {
        const claim = parseRef(refRaw, loc.code);
        if (!claim || claim.code !== loc.code || claim.segs.some(g => g.ch !== loc.ch)) {
          rows.push({ key, field: 'interact', quote: String(refRaw), ref: refRaw, verdict: 'FAIL_REF', detail: 'ref 無法解析或不在本章：' + refRaw }); continue;
        }
        const page = pages(loc.code, loc.ch);
        const miss = page && page.idOk ? missingVerses(page, claim.segs) : 0;
        if (miss) { rows.push({ key, field: 'interact', quote: String(refRaw), ref: refRaw, verdict: 'FAIL_REF', detail: `ref 第 ${miss} 節不存在` }); continue; }
        for (const q of quotesIn(txt)) {
          const r = judge(pages, loc.code, loc.ch, q, claim);
          rows.push({ key, field: 'interact', quote: q, ref: refRaw, verdict: r.verdict, detail: r.detail, found: slim(r.found) });
        }
      }
    }
  }
  return rows;
}

// 人物冊：desc 裡的「」引語要落在 ref 列出的章節（有引語卻沒有 ref → FAIL_REF）
function checkCharacters(characters, pages, onlyIds) {
  const rows = [];
  for (const [id, p] of Object.entries(characters || {})) for (const [pk, per] of Object.entries(p.periods || {})) {
    const key = `CHAR:${id}.${pk}`;
    if (onlyIds && !onlyIds(per, key)) continue;
    const qs = quotesIn(per.desc);
    if (!qs.length) continue;
    const claim = per.ref ? parseRef(per.ref, undefined) : null;
    for (const q of qs) {
      if (!per.ref) { rows.push({ key, field: 'character', quote: q, ref: null, verdict: 'FAIL_REF', detail: '有「」引語但沒有 ref 出處' }); continue; }
      if (!claim) { rows.push({ key, field: 'character', quote: q, ref: per.ref, verdict: 'ERR_REF', detail: '出處無法解析：' + per.ref }); continue; }
      const r = judgeAcross(pages, claim, q);
      rows.push({ key, field: 'character', quote: q, ref: per.ref, verdict: r.verdict, detail: (r.where ? r.where + ' ' : '') + r.detail, found: slim(r.found) });
    }
  }
  return rows;
}

// ---------- 處置分級 ----------
// pass   通過
// note   提醒，不擋（尾標點改動、兩件裝備同節、整節半句、已明文豁免的半句）
// block  擋（結束碼 1），除非在舊章基線內
// 金句與裝備的節內半句（WARN_CLAUSE）要擋，除非內容物件明文豁免：
//   excerptOk: { verse: 'James 2026-12-xx 同意', base: '…', bonus: '…' }（verseExcerptOk 字串等同 excerptOk.verse）
// 整節半句（WARN_VERSE_FRAGMENT）照 VERSE_FRAGMENT_POLICY；設成 'block' 時與 WARN_CLAUSE 同規則（可豁免）。
// 互動題、人物冊的「」可以是片語，所以兩種半句都算通過。
// opts.verseFragment 可臨時覆寫政策（測試用）。
function classify(row, chapter, opts = {}) {
  const v = row.verdict;
  if (/^PASS/.test(v)) return 'pass';
  const fragPolicy = opts.verseFragment || VERSE_FRAGMENT_POLICY;
  if (v === 'WARN_VERSE_FRAGMENT' && fragPolicy !== 'block')
    return row.field === 'interact' || row.field === 'character' ? 'pass' : 'note';
  if (v === 'WARN_CLAUSE' || v === 'WARN_VERSE_FRAGMENT') {
    if (row.field === 'interact' || row.field === 'character') return 'pass';
    const ok = chapter && ((chapter.excerptOk || {})[row.field] || (row.field === 'verse' && chapter.verseExcerptOk));
    return ok ? 'note' : 'block';
  }
  if (v === 'WARN_PUNCT_EDGE' || v === 'WARN_SAME_VERSE') return 'note';
  return 'block';
}
// 環境問題（沒快取、頁面不是 CUNP1）不能進基線：那不是內容的舊帳
const baselinable = row => !['ERR_ID', 'ERR_NOPAGE'].includes(row.verdict);

// ---------- 舊章問題基線 ----------
// 指紋＝章 key＋欄位＋白名單正規化後引文的 sha256 前 16 碼。引文一改，指紋就變：
// 改好了 → 報「已解決」；改了但仍錯 → 變成新問題擋下。
const fingerprint = row => crypto.createHash('sha256').update(W(row.quote || '')).digest('hex').slice(0, 16);
const bkey = (key, field, fp) => `${key}|${field}|${fp}`;

// 整節半句即使目前只提醒也收進基線：裁定改成擋時，舊章不會一夕全紅，只改一個設定就能生效。
function makeBaseline(rows, chapterOf) {
  const entries = rows.filter(r => baselinable(r) && classify(r, chapterOf(r.key), { verseFragment: 'block' }) === 'block')
    .map(r => ({ key: r.key, field: r.field, fp: fingerprint(r), verdict: r.verdict, quote: r.quote }));
  const seen = new Set();
  return entries.filter(e => { const k = bkey(e.key, e.field, e.fp); if (seen.has(k)) return false; seen.add(k); return true; });
}

// 把 rows 分成 block（新問題）／known（基線內）／note（提醒）／pass，並找出已解決的基線項
// checkedKeys：這次有檢查到的章 key（只對這些章報「已解決」）
function applyBaseline(rows, entries, chapterOf, checkedKeys, opts = {}) {
  const base = new Map((entries || []).map(e => [bkey(e.key, e.field, e.fp), e]));
  const out = { pass: [], note: [], known: [], block: [], resolved: [], noteKnown: [] };
  const hit = new Set();
  for (const r of rows) {
    const cls = classify(r, chapterOf(r.key), opts);
    const k = bkey(r.key, r.field, fingerprint(r));
    if (cls === 'note' && base.has(k)) { hit.add(k); out.noteKnown.push(r); }   // 只提醒的基線項（整節半句）仍算「還在」，不報已解決
    if (cls !== 'block') { out[cls].push(r); continue; }
    if (baselinable(r) && base.has(k)) { hit.add(k); out.known.push(r); } else out.block.push(r);
  }
  for (const [k, e] of base) if (!hit.has(k) && checkedKeys.has(e.key)) out.resolved.push(e);
  return out;
}

module.exports = {
  ID_BLOCK, SOURCE_BASE, VERSE_FRAGMENT_POLICY, CODES, NAME2CODE, KEY_PREFIX,
  parseKey, parseRef, parseChapter, bodyHash, W, stripEdge, judge, judgeAcross,
  checkChapter, checkCharacters, structErrors, locate, classify, baselinable,
  fingerprint, makeBaseline, applyBaseline,
};
