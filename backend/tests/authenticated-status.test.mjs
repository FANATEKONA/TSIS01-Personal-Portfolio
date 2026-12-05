import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorker } from '../src/worker.mjs';
import { quotaCounters, quotaStatus } from '../src/quota.mjs';
import { labels } from '../../site/assets/js/terminal/copy.js';
import { formatStatus } from '../../site/assets/js/terminal/status.js';

const origin = 'http://127.0.0.1:4176';
const endpoint = 'http://127.0.0.1:8787/v1/status';
const demo = 'fixture-status-' + 'y'.repeat(40);
const now = Date.parse('2026-12-04T03:00:17Z');
const day = Math.floor(now / 86_400_000);
const minute = Math.floor(now / 60_000);

function fixture(row) {
  const operations = [];
  const worker = createWorker(() => { assert.fail('status must not contact the provider'); });
  const env = { AI_ENABLED: 'true', APPROVED_ORIGINS: origin, MERCURY_MODEL: 'mercury-3', INCEPTION_API_KEY: 'fixture',
    DEMO_ACCESS_TOKEN: demo, QUOTA_PER_MINUTE: '1', QUOTA_PER_DAY: '6', QUOTA_TOTAL: '20',
    QUOTA: { idFromName: name => name, get: () => ({ fetch(url, init) {
      const limits = JSON.parse(init.body);
      operations.push({ path: new URL(url).pathname, counters: limits.includeCounters === true });
      return Response.json({ quota: quotaStatus(row, limits, now),
        ...(limits.includeCounters ? { counters: quotaCounters(row, limits, now) } : {}) });
    } }) } };
  const get = (token, overrides = {}) => worker.fetch(new Request(endpoint, {
    headers: { Origin: origin, ...(token ? { Authorization: 'Bearer ' + token } : {}) },
  }), { ...env, ...overrides });
  return { operations, get };
}

test('public status keeps coarse readiness only and an invalid code never reads quota', async () => {
  const f = fixture({ day, dayUsed: 3, total: 16 });
  const anon = await f.get();
  assert.deepEqual(await anon.json(), { status: 'configured' });
  assert.equal(anon.headers.get('Cache-Control'), 'no-store');
  assert.equal(anon.headers.get('X-AI-Quota'), 'ready');
  const denied = await f.get('z'.repeat(40));
  assert.equal(denied.status, 401);
  assert.equal(denied.headers.get('X-AI-Quota'), null);
  assert.deepEqual(await denied.json(), { error: { code: 'access_required' } });
  assert.deepEqual(f.operations, [{ path: '/status', counters: false }]);
});

for (const [kind, row, expectedDaily, expectedTotal] of [
  ['ready', { day, dayUsed: 3, total: 16 }, 3, 16],
  ['cooldown', { day, minute, minuteUsed: 1, dayUsed: 3, total: 16 }, 3, 16],
  ['daily', { day, dayUsed: 6, total: 16 }, 6, 16],
  ['total', { day, dayUsed: 6, total: 21 }, 6, 21],
  ['ready', { day: day - 1, dayUsed: 6, total: 16 }, 0, 16],
]) {
  test('authenticated ' + kind + ' status returns exact counters, UTC day and no reservation (' + expectedDaily + '/' + expectedTotal + ')', async () => {
    const f = fixture(row);
    const r = await f.get(demo);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('X-AI-Quota'), kind);
    const body = await r.json();
    assert.equal(body.authentication, 'accepted');
    assert.deepEqual(body.quota.total, { used: expectedTotal, limit: 20, remaining: Math.max(0, 20 - expectedTotal) });
    assert.deepEqual(body.quota.daily, { used: expectedDaily, limit: 6, remaining: 6 - expectedDaily,
      resetsAt: Date.parse('2026-12-05T00:00:00Z') });
    assert.equal(body.serverTime, Number(r.headers.get('X-AI-Server-Time')));
    assert.equal(body.quota.availableAt, Number(r.headers.get('X-AI-Available-At')));
    assert(!JSON.stringify(body).includes(demo));
    assert.deepEqual(f.operations, [{ path: '/status', counters: true }]);
  });
}

test('unavailable and invalid configuration remain distinguishable from authentication', async () => {
  const f = fixture(undefined);
  for (const [env, code] of [[{ AI_ENABLED: 'false' }, 'disabled'], [ { QUOTA_PER_DAY: '31' }, 'not_configured' ]]) {
    const r = await f.get(demo, env);
    assert.equal(r.status, 503);
    assert.deepEqual(await r.json(), { error: { code } });
  }
  assert.deepEqual(f.operations, []);
});

test('three languages render accepted, missing, invalid, exhausted and countdown messages', () => {
  const total = { used: 16, limit: 20, remaining: 4 };
  const daily = { used: 3, limit: 6, remaining: 3 };
  for (const copy of Object.values(labels)) {
    const report = { authentication: 'accepted', serverTime: now, quota: { kind: 'cooldown', availableAt: now + 31000, total, daily } };
    const text = formatStatus(copy, report, true, '');
    assert(text.includes(copy.status.accepted) && !text.includes(copy.status.missing));
    assert(text.includes('16 / 20') && text.includes('3 / 6') && text.includes('00:31'));
    for (const kind of ['daily', 'total']) {
      const exhausted = formatStatus(copy, { ...report, quota: { ...report.quota, kind } }, true, '');
      assert(exhausted.includes(copy.quota[kind]) && !exhausted.includes('00:31'));
    }
    assert(formatStatus(copy, {}, false, '').includes(copy.status.missing));
    assert(formatStatus(copy, {}, true, 'access_required').includes(copy.status.invalid));
    assert(formatStatus(copy, {}, true, 'network').includes(copy.errors.network));
    assert(formatStatus(copy, {}, true, '').includes(copy.status.unverified));
  }
});
