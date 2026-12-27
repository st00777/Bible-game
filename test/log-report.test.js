// 登入／AI 呼叫紀錄的統計口徑（scripts/_shared.js tallyRequests）
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { tallyRequests } = require('../scripts/_shared');

const req = (requestMethod, status, timestamp = '2026-12-24T00:00:00Z') => ({ timestamp, httpRequest: { requestMethod, status } });

// 2026-12-24 實例：1 次真登入，被報成 6 次裡只成功 2 次
const bots = [req('GET', 404), req('GET', 404), req('GET', 404), req('GET', 405)];
const sample = [...bots, req('OPTIONS', 204), req('POST', 200)];

test('postOnly：機器人與連線檢查不算登入，另外計數', () => {
  assert.deepEqual(tallyRequests(sample, { postOnly: true }),
    { total: 1, http2xx: 1, http4xx: 0, http5xx: 0, failedTimes: [], preflight: 1, otherMethods: 4 });
});

test('postOnly：真正的登入失敗仍然算失敗，並留下時間', () => {
  const t = tallyRequests([req('POST', 400, 'A'), req('POST', 500, 'B'), ...bots], { postOnly: true });
  assert.equal(t.total, 2);
  assert.equal(t.http4xx, 1);
  assert.equal(t.http5xx, 1);
  assert.deepEqual(t.failedTimes, ['A', 'B']);
});

test('沒開 postOnly：維持原口徑，全部請求都算', () => {
  const t = tallyRequests(sample);
  assert.equal(t.total, 6);
  assert.equal(t.http2xx, 2);
  assert.equal(t.http4xx, 4);
});
