import assert from 'node:assert/strict';
import test from 'node:test';
import { createWorker } from '../src/worker.mjs';
import { quotaStatus, quotaCounters } from '../src/quota.mjs';
import { settings } from '../src/protocol.mjs';
import { cooldownView, quotaFromHeaders } from '../../site/assets/js/terminal/cooldown.js';

const origin = 'http://127.0.0.1:4176';
const local = 'http://127.0.0.1:8787';
const demo = 'offline_fixture_' + 'a'.repeat(32);
const requested = { MERCURY_MODEL: 'mercury-3', AI_ENABLED: 'true', APPROVED_ORIGINS: origin,
  QUOTA_PER_MINUTE: '1', QUOTA_PER_DAY: '20', QUOTA_TOTAL: '20',
  DEMO_ACCESS_TOKEN: demo, INCEPTION_API_KEY: 'offline synthetic provider credential' };
const requestFrom = (endpoint, sender) => new Request(endpoint + '/v1/status', { headers: { Origin: sender } });
test('local 1/20/20 and proposed production 1/30/50 work within bounded quotas', () => {
  const quotas = ({ minute, daily, total }) => [minute, daily, total];
  const localRequest = requestFrom(local, origin);
  assert.deepEqual(quotas(settings(requested, localRequest)), [1, 20, 20]);
  assert.deepEqual(quotas(settings({ ...requested, QUOTA_PER_DAY: '30', QUOTA_TOTAL: '50' })), [1, 30, 50]);
  assert.deepEqual(quotas(settings({ ...requested, QUOTA_PER_MINUTE: '4', QUOTA_PER_DAY: '16', QUOTA_TOTAL: '24' })), [4, 16, 24]);
  for (const request of [requestFrom('https://public.example', origin), requestFrom(local, 'http://127.0.0.1:4177')]) {
    assert.throws(() => settings(requested, request), { code: 'not_configured', status: 503 });
  }
  for (const override of [
    { QUOTA_PER_DAY: '31' }, { QUOTA_TOTAL: '51' }, { QUOTA_PER_MINUTE: '5' },
    { QUOTA_PER_MINUTE: '0' }, { QUOTA_PER_DAY: '-1' }, { QUOTA_TOTAL: '20.5' },
    { QUOTA_PER_DAY: 'Infinity' }, { QUOTA_TOTAL: '0x14' }, { QUOTA_PER_DAY: '1e1' },
    { QUOTA_PER_MINUTE: true }, { QUOTA_PER_MINUTE: '' }, { QUOTA_TOTAL: ' 50' },
    { QUOTA_PER_DAY: '30', QUOTA_TOTAL: '49' }, { QUOTA_PER_MINUTE: '2', QUOTA_PER_DAY: '30', QUOTA_TOTAL: '50' },
  ]) assert.throws(() => settings({ ...requested, ...override }, localRequest), { code: 'not_configured', status: 503 });
  assert.equal(settings({ MERCURY_MODEL: 'mercury-3', QUOTA_PER_DAY: '16' }).daily, 16);
});

test('same quota record under 13 and 20, authenticated status is read-only', async () => {
  const ownerCount = 13;
  let calls = 0, reserves = 0;
  const quota = { total: ownerCount };
  const env = { ...requested, QUOTA: { idFromName: name => name, get: () => ({ fetch(url, init) {
    reserves += Number(url.endsWith('/reserve'));
    const settings = JSON.parse(init.body);
    const now = Date.now();
    return Response.json({ quota: quotaStatus(quota, settings, now),
      ...(settings.includeCounters ? { counters: quotaCounters(quota, settings, now) } : {}) });
  } }) } };
  const worker = createWorker(async () => { calls++; throw new Error('unexpected provider'); });
  const options = token => ({ headers: { Origin: origin, ...(token ? { Authorization: 'Bearer ' + token } : {}) } });
  for (const [daily, total, state] of [['13','13','total'], ['20','20','ready']]) {
    for (const token of ['', demo]) {
      const reply = await worker.fetch(new Request(local + '/v1/status', options(token)), {
        ...env, QUOTA_PER_DAY: daily, QUOTA_TOTAL: total,
      });
      assert.equal(reply.status, 200);
      assert.equal(reply.headers.get('X-AI-Quota'), state);
    }
  }
  const rejected = await worker.fetch(new Request(local + '/v1/status', options('z'.repeat(40))), env);
  assert.equal(rejected.status, 401);
  assert.equal(rejected.headers.get('X-AI-Quota'), null);
  assert.deepEqual({ calls, reserves, total: quota.total }, { calls: 0, reserves: 0, total: 13 });
});

test('missing or contradictory quota headers create no countdown; upstream retry is a distinct state', () => {
  const headers = new Headers({ 'X-AI-Quota': 'cooldown', 'X-AI-Server-Time': '10000' });
  assert.equal(quotaFromHeaders(headers, 10000), null);
  headers.set('X-AI-Available-At', '14000');
  const authoritative = quotaFromHeaders(headers, 10000);
  assert.deepEqual(cooldownView(authoritative, 0, 10000), { kind: 'cooldown', until: 14000, seconds: 4 });
  assert.deepEqual(cooldownView(authoritative, 18000, 10000), { kind: 'provider_wait', until: 18000, seconds: 8 });
  assert.equal(cooldownView(authoritative, 0, 14000).kind, 'checking');
  headers.set('X-AI-Quota', 'total');
  assert.equal(quotaFromHeaders(headers, 10000), null);
});
