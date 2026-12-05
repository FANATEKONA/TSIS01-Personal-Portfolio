import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { quotaStatus, reserveNext, QuotaStore } from '../src/quota.mjs';
import { createWorker } from '../src/worker.mjs';

const minute = 60_000;
const limits = { minute: 1, daily: 30, total: 50 };
const fixtureDay = Date.parse('2026-12-04T00:00:00Z');
const origin = 'https://fixture.example';
const token = 'rolling-fixture-' + 'z'.repeat(32);

for (const second of [0, 1, 30, 58, 59]) {
  test('acceptance at second ' + second + ' expires at the exact +60-second boundary', () => {
    const at = fixtureDay + second * 1000;
    const accepted = reserveNext(undefined, limits, at);
    assert.deepEqual(accepted.quota, { kind: 'cooldown', availableAt: at + minute });
    for (const elapsed of [0, 2000, 30_000, 59_000, 59_999]) {
      const blocked = reserveNext(accepted.state, limits, at + elapsed);
      assert.equal(blocked.code, 'rate_limited');
      assert.equal(blocked.retryAfter, Math.ceil((minute - elapsed) / 1000));
    }
    assert.equal(reserveNext(accepted.state, limits, at + minute).state.total, 2);
  });
}

test('an existing multi-request limit releases the next rolling slot at the first expiry', () => {
  const settings = { ...limits, minute: 2 };
  let state = reserveNext(undefined, settings, fixtureDay).state;
  state = reserveNext(state, settings, fixtureDay + 25_000).state;
  assert.equal(quotaStatus(state, settings, fixtureDay + 59_999).availableAt, fixtureDay + minute);
  assert.equal(reserveNext(state, settings, fixtureDay + minute).quota.availableAt, fixtureDay + 85_000);
});

function storage(db) {
  return {
    sql: { exec(query, ...params) {
      if (query.startsWith('CREATE')) return db.exec(query);
      const statement = db.prepare(query);
      if (query.startsWith('SELECT')) return { toArray: () => statement.all(...params) };
      return statement.run(...params);
    } },
    transactionSync(fn) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const result = fn();
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

function controller(store, providerCalls) {
  const worker = createWorker(async () => {
    providerCalls.push('mock');
    return '{"answer":"Fixture only","sources":["projects"]}';
  });
  const env = { AI_ENABLED: 'true', APPROVED_ORIGINS: origin, MERCURY_MODEL: 'mercury-3',
    DEMO_ACCESS_TOKEN: token, INCEPTION_API_KEY: 'mock-only', QUOTA_PER_MINUTE: '1',
    QUOTA_PER_DAY: '30', QUOTA_TOTAL: '50',
    QUOTA: { idFromName: value => value, get: () => ({ fetch: (url, init) => store.fetch(new Request(url, init)) }) },
  };
  return (path = 'status', authorization = token, overrides = {}) => {
    const isAssistant = path === 'assistant';
    return worker.fetch(new Request('https://worker.example/v1/' + path, {
      method: isAssistant ? 'POST' : 'GET',
      headers: { Origin: origin, Authorization: 'Bearer ' + authorization, 'Content-Type': 'application/json' },
      ...(isAssistant ? { body: JSON.stringify({ locale: 'en', messages: [{ role: 'user', text: 'Question?' }] }) } : {}),
    }), { ...env, ...overrides });
  };
}

test('SQLite upgrade preserves legacy counters, then persists the exact timestamp and counters across reopen', async t => {
  const folder = mkdtempSync(join(tmpdir(), 'rolling-quota-test-'));
  const path = join(folder, 'legacy.sqlite3');
  let db = new DatabaseSync(path);
  const now = t.mock.method(Date, 'now', () => fixtureDay + minute - 2000);
  const calls = [];
  const counters = () => ({ ...db.prepare('SELECT dayUsed,total FROM quota WHERE id=1').get() });
  try {
    db.exec('CREATE TABLE quota (id INTEGER PRIMARY KEY, minute INTEGER, day INTEGER, minuteUsed INTEGER, dayUsed INTEGER, total INTEGER)');
    db.prepare('INSERT INTO quota VALUES (1,?,?,?,?,?)').run(fixtureDay / minute, fixtureDay / 86_400_000, 1, 3, 16);
    let fetch = controller(new QuotaStore(storage(db)), calls);
    assert.equal((await fetch('status', 'x'.repeat(40))).status, 401);
    assert.equal((await fetch('status', token, { QUOTA_TOTAL: '51' })).status, 503);
    const legacy = await (await fetch()).json();
    assert.deepEqual(legacy.quota.total, { used: 16, limit: 50, remaining: 34 });
    assert.equal(legacy.quota.daily.used, 3);
    assert.equal(legacy.quota.availableAt, fixtureDay + 2 * minute);
    assert.deepEqual(counters(), { dayUsed: 3, total: 16 });
    assert.equal(db.prepare('SELECT count(*) AS rows FROM quota_recent').get().rows, 0);
    assert.equal((await fetch('assistant')).status, 429);
    now.mock.mockImplementation(() => fixtureDay + 2 * minute);
    assert.equal((await fetch('assistant')).status, 200);
    assert.deepEqual(counters(), { dayUsed: 4, total: 17 });
    db.close();
    db = new DatabaseSync(path);
    fetch = controller(new QuotaStore(storage(db)), calls);
    const after = await (await fetch()).json();
    assert.equal(after.quota.availableAt, fixtureDay + 3 * minute);
    assert.deepEqual(counters(), { dayUsed: 4, total: 17 });
    assert.equal(calls.length, 1);
  } finally {
    db.close();
    rmSync(folder, { recursive: true, force: true });
  }
});

test('actual Worker enforces 30/day and 50 total; midnight resets daily but never rolling or total', async t => {
  const db = new DatabaseSync(':memory:');
  const calls = [];
  const midnight = fixtureDay + 86_400_000;
  const now = t.mock.method(Date, 'now', () => midnight - 2000);
  try {
    const fetch = controller(new QuotaStore(storage(db)), calls);
    const set = db.prepare('INSERT OR REPLACE INTO quota VALUES (1,?,?,?,?,?)');
    set.run(Math.floor((midnight - 1) / minute), fixtureDay / 86_400_000, 0, 29, 48);
    assert.equal((await fetch('assistant')).status, 200);
    const reachedDay = await fetch('assistant');
    assert.equal(reachedDay.status, 429);
    assert.equal(reachedDay.headers.get('X-AI-Quota'), 'daily');
    now.mock.mockImplementation(() => midnight);
    const crossed = await (await fetch()).json();
    assert.equal(crossed.quota.kind, 'cooldown');
    assert.equal(crossed.quota.daily.used, 0);
    assert.equal(crossed.quota.availableAt, midnight + 58_000);
    assert.equal((await fetch('assistant')).status, 429);
    now.mock.mockImplementation(() => midnight + 58_000);
    assert.equal((await fetch('assistant')).status, 200);
    now.mock.mockImplementation(() => midnight + 86_400_000);
    const reachedTotal = await fetch('assistant');
    assert.equal(reachedTotal.status, 429);
    assert.equal(reachedTotal.headers.get('X-AI-Quota'), 'total');
    const final = await (await fetch()).json();
    assert.equal(final.quota.daily.used, 0);
    assert.deepEqual(final.quota.total, { used: 50, limit: 50, remaining: 0 });
    assert.equal(calls.length, 2);
  } finally { db.close(); }
});
