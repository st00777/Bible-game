#!/usr/bin/env node
// aiReflection 回應時間、逾時與失敗統計（B 介面卡用，2026-12-28）
// 用法：npm run ai-latency [天數]   預設 90 天（雲端紀錄只留約 30 天，查得到多少會印出來）
//
// 兩個口徑：
//   ① 伺服器端：Cloud Run 存取紀錄的處理時間（訪客與登入者都算；只有玩家送出的 POST）
//   ② 玩家端：事件 submit_reflection → ai_response_received 的時間差（只有登入者；含「先存默想」那一段）
// 隱私：事件只取 type／sessionId／chapter／metadata.isFallback 與事件編號，不讀 chapters 與 reflections（默想內容）；
//       時間取事件編號開頭那段（手機按下當時的時間），不用 ts：ts 是寫到雲端的時間，網路慢或離線時會偏。
//       帳號只在記憶體裡用來配對。只印統計，不印任何帳號、章節或紀錄原文。
const { PROJECT, getAccessToken, fetchLogs, fetchAllUsers, FIRESTORE_BASE, parseDoc } = require('./_shared');

// 2026-08-29 關掉 Gemini 的思考後快很多，之前與之後不能混著看
const SPLIT = Date.parse('2026-08-30T00:00:00+08:00');
const LIMITS = [3, 4, 5, 6, 8, 10, 12, 15, 20];

// 最近名次法：第 p 百分位＝排序後第 ceil(p*n) 個，不內插，樣本少時不會算出沒發生過的數字
function percentile(sorted, p) {
  if (!sorted.length) return null;
  return sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)];
}
function summarize(values) {
  const s = [...values].sort((a, b) => a - b);
  return { n: s.length, min: s[0] ?? null, p50: percentile(s, .5), p75: percentile(s, .75), p90: percentile(s, .9),
    p95: percentile(s, .95), p99: percentile(s, .99), max: s[s.length - 1] ?? null,
    over: Object.fromEntries(LIMITS.map(l => [l, s.filter(v => v > l).length])) };
}
// 0 次發生時，95% 信心下真實比例的上限約 3/n；這裡用 Wilson 區間，有發生也能用
function wilsonUpper(k, n, z = 1.96) {
  if (!n) return null;
  const p = k / n, d = 1 + z * z / n;
  return (p + z * z / (2 * n) + z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d;
}
// 同一次開啟（sessionId）＋同一章：每筆收到配「之前最近、還沒配過」的那筆送出。
// events：{ type, at(毫秒), sessionId, chapter, fallback }
function pairEvents(events) {
  const open = new Map(), pairs = []; let unanswered = 0;
  for (const e of [...events].sort((a, b) => a.at - b.at)) {
    const k = `${e.sessionId}|${e.chapter}`;
    if (e.type === 'submit_reflection') { if (open.has(k)) unanswered++; open.set(k, e.at); }
    else if (e.type === 'ai_response_received' && open.has(k)) {
      pairs.push({ at: open.get(k), sec: (e.at - open.get(k)) / 1000, fallback: !!e.fallback }); open.delete(k);
    }
  }
  return { pairs, unanswered: unanswered + open.size };
}
function classifyFailure(t) {
  if (/truncated twice/.test(t)) return '回應兩次被截斷';
  if (/\b503\b|UNAVAILABLE/.test(t)) return '503 過載（重試用完）';
  if (/\b429\b|RESOURCE_EXHAUSTED/.test(t)) return '429 額度或限流';
  if (/\b40[013]\b|PERMISSION_DENIED|API_KEY/.test(t)) return '金鑰或權限';
  if (/timeout|ETIMEDOUT|aborted/i.test(t)) return '逾時';
  return '其他';
}
module.exports = { percentile, summarize, wilsonUpper, pairEvents, classifyFailure };

const fmt = v => v == null ? '—' : v.toFixed(2);
function printTable(title, r) {
  console.log(`\n${title}（${r.n} 筆）`);
  if (!r.n) return;
  console.log(`  最短 ${fmt(r.min)}｜中位 ${fmt(r.p50)}｜P75 ${fmt(r.p75)}｜P90 ${fmt(r.p90)}｜P95 ${fmt(r.p95)}｜P99 ${fmt(r.p99)}｜最長 ${fmt(r.max)} 秒`);
  console.log('  超過 ' + LIMITS.map(l => `${l} 秒：${r.over[l]}`).join('｜'));
}

async function eventsOf(token, uid, since) {
  const res = await fetch(`${FIRESTORE_BASE}/users/${encodeURIComponent(uid)}:runQuery`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: 'events' }],
      select: { fields: ['type', 'sessionId', 'chapter', 'metadata.isFallback'].map(fieldPath => ({ fieldPath })) },
      where: { fieldFilter: { field: { fieldPath: 'type' }, op: 'IN', value: { arrayValue: { values:
        ['submit_reflection', 'ai_response_received'].map(stringValue => ({ stringValue })) } } } },
    } }),
  });
  if (!res.ok) throw new Error(`事件查詢失敗 HTTP ${res.status}`);
  return (await res.json()).filter(r => r.document).map(r => {
    const d = parseDoc(r.document);
    return { type: d.type, sessionId: d.sessionId, chapter: d.chapter, fallback: d.metadata?.isFallback === true,
      at: parseInt(r.document.name.split('/').pop(), 10) };
  }).filter(e => e.at >= since);
}

async function main() {
  const days = Number(process.argv[2]) || 90;
  const since = new Date(Date.now() - days * 86400_000).toISOString();
  const token = await getAccessToken();
  // 雲端紀錄只留約 30 天；查更久只會多翻空頁，撞到每分鐘 60 次的讀取上限
  const logSince = new Date(Date.now() - Math.min(days, 30) * 86400_000).toISOString();
  const base = `resource.type="cloud_run_revision" AND resource.labels.service_name="aireflection" AND timestamp>="${logSince}"`;
  const [reqs, fnLogs, users] = await Promise.all([
    fetchLogs(token, `logName="projects/${PROJECT}/logs/run.googleapis.com%2Frequests" AND ${base}`),
    fetchLogs(token, `${base} AND (textPayload:"aiReflection result" OR textPayload:"503 retry" OR textPayload:"error:" OR textPayload:"truncated" OR textPayload:"aiReflection error" OR textPayload:"Starting new instance")`),
    fetchAllUsers(token),
  ]);
  const posts = reqs.filter(r => r.httpRequest?.requestMethod === 'POST');
  const ok = posts.filter(r => r.httpRequest.status === 200);
  const sec = r => parseFloat(r.httpRequest.latency);
  console.log(`伺服器端紀錄期間：${posts.at(-1)?.timestamp.slice(0, 10)} ～ ${posts[0]?.timestamp.slice(0, 10)}（最多 30 天）`);
  console.log(`送出 ${posts.length} 次｜HTTP 200：${ok.length}｜4xx：${posts.filter(r => r.httpRequest.status >= 400 && r.httpRequest.status < 500).length}｜5xx：${posts.filter(r => r.httpRequest.status >= 500).length}`);
  printTable('① 伺服器處理時間', summarize(ok.map(sec)));

  const text = e => e.textPayload || '';
  const results = fnLogs.filter(e => /aiReflection result/.test(text(e)));
  const fb = results.filter(e => /fallback=true/.test(text(e))).length;
  const up = wilsonUpper(fb, results.length);
  console.log(`\n  AI 沒回應、改用備用文字：${fb}／${results.length}（95% 信心上限約 ${up == null ? '—' : (up * 100).toFixed(1)}%）`);
  console.log(`  503 重試：${fnLogs.filter(e => /503 retry/.test(text(e))).length} 次｜截斷重試：${fnLogs.filter(e => /truncated \(MAX/.test(text(e))).length} 次`);
  const kinds = {};
  fnLogs.filter(e => /\berror:|truncated twice|aiReflection error/.test(text(e))).forEach(e => { const k = classifyFailure(text(e)); kinds[k] = (kinds[k] || 0) + 1; });
  console.log('  失敗類型：' + (Object.entries(kinds).map(([k, v]) => `${k} ${v}`).join('｜') || '無'));

  const all = [];
  for (let i = 0; i < users.length; i += 20) {
    all.push(...await Promise.all(users.slice(i, i + 20).map(u => eventsOf(token, u.localId, Date.parse(since)))));
  }
  for (const [label, from, to] of [['8/29 以前（思考開著）', 0, SPLIT], ['8/30 起（現在的設定）', SPLIT, Infinity]]) {
    const per = all.map(ev => pairEvents(ev.filter(e => e.at >= from && e.at < to)));
    const pairs = per.flatMap(p => p.pairs);
    if (!pairs.length) continue;
    printTable(`② 玩家實際等待（存默想＋AI＋網路），${label}，${per.filter(p => p.pairs.length).length} 人`, summarize(pairs.map(p => p.sec)));
    const f = pairs.filter(p => p.fallback);
    console.log(`  改用備用文字：${f.length}／${pairs.length}（上限約 ${(wilsonUpper(f.length, pairs.length) * 100).toFixed(1)}%）${f.length ? `，等了 ${f.map(p => p.sec.toFixed(1)).sort((a, b) => a - b).join('、')} 秒` : ''}｜送出後沒有收到：${per.reduce((n, p) => n + p.unanswered, 0)}`);
  }
}
if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
