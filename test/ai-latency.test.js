// AI 回應時間統計（scripts/ai-latency.js）的純函式
const test = require('node:test');
const assert = require('node:assert');
const { percentile, summarize, wilsonUpper, pairEvents, classifyFailure } = require('../scripts/ai-latency');

test('百分位用最近名次，不內插出沒發生過的數字', () => {
  assert.equal(percentile([1, 2, 3, 4], .5), 2);
  assert.equal(percentile([1, 2, 3, 4], .95), 4);
  assert.equal(percentile([], .5), null);
});
test('超過門檻的筆數：剛好等於不算超過', () => {
  const r = summarize([4, 10, 10.01, 30]);
  assert.equal(r.over[10], 2); assert.equal(r.over[4], 3); assert.equal(r.max, 30);
});
test('0 次失敗也給得出信心上限', () => {
  assert.ok(wilsonUpper(0, 84) > .04 && wilsonUpper(0, 84) < .05);
  assert.equal(wilsonUpper(0, 0), null);
});
test('配對：同一次開啟＋同一章；重送以最近一次起算；沒收到要算出來；備用標記跟著收到的那筆', () => {
  const e = (type, at, chapter, extra) => ({ type, at, sessionId: 's', chapter, ...extra });
  const r = pairEvents([
    e('ai_response_received', 9000, 'A', { fallback: true }), e('submit_reflection', 1000, 'A'), e('submit_reflection', 5000, 'A'),
    e('submit_reflection', 6000, 'B'), e('ai_response_received', 7000, 'C'),
  ]);
  assert.deepEqual(r.pairs, [{ at: 5000, sec: 4, fallback: true }]);
  assert.equal(r.unanswered, 2);
});
test('失敗分類', () => {
  assert.match(classifyFailure('gemini error: 503 UNAVAILABLE'), /503/);
  assert.match(classifyFailure('RESOURCE_EXHAUSTED'), /429/);
  assert.equal(classifyFailure('怪事'), '其他');
});
