const minuteMs = 60_000;
const dayMs = 86_400_000;

const withinWindow = (previous, now) => (previous?.recentAccepted ?? []).filter(time => time + minuteMs > now);

// Day boundaries use UTC. The shorter limit uses elapsed time.
export function quotaStatus(previous, limits, now) {
  const day = Math.floor(now / dayMs);
  const dayUsed = previous?.day === day ? previous.dayUsed : 0;
  const total = previous?.total ?? 0;
  if (total >= limits.total) return { kind: 'total', availableAt: 0 };
  if (dayUsed >= limits.daily) return { kind: 'daily', availableAt: (day + 1) * dayMs };
  const recent = withinWindow(previous, now);
  if (recent.length >= limits.minute) return { kind: 'cooldown', availableAt: recent.at(-limits.minute) + minuteMs };
  // A legacy record has a minute bucket, not a precise reservation time.
  // Allow a full minute after the latest possible end of that legacy bucket.
  if (!previous?.recentAccepted && previous?.minuteUsed > 0) {
    const availableAt = (previous.minute + 2) * minuteMs;
    if (availableAt > now) return { kind: 'cooldown', availableAt };
  }
  return { kind: 'ready', availableAt: 0 };
}

export function reserveNext(previous, limits, now) {
  const quota = quotaStatus(previous, limits, now);
  if (quota.kind !== 'ready') {
    return {
      code: quota.kind === 'cooldown' ? 'rate_limited' : 'quota_exceeded',
      retryAfter: quota.availableAt ? Math.ceil((quota.availableAt - now) / 1000) : undefined,
      quota,
    };
  }
  const minute = Math.floor(now / minuteMs);
  const day = Math.floor(now / dayMs);
  const state = {
    minute, day,
    minuteUsed: (previous?.minute === minute ? previous.minuteUsed : 0) + 1,
    dayUsed: (previous?.day === day ? previous.dayUsed : 0) + 1,
    total: (previous?.total ?? 0) + 1,
    recentAccepted: [...withinWindow(previous, now), now].sort((a, b) => a - b),
  };
  return { state, quota: quotaStatus(state, limits, now) };
}

export function quotaCounters(previous, limits, now) {
  const day = Math.floor(now / dayMs);
  const counts = (used, limit) => ({ used, limit, remaining: Math.max(0, limit - used) });
  return {
    total: counts(previous?.total ?? 0, limits.total),
    daily: { ...counts(previous?.day === day ? previous.dayUsed : 0, limits.daily), resetsAt: (day + 1) * dayMs },
  };
}

export class QuotaStore {
  constructor(storage) {
    this.storage = storage;
    this.sql = storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS quota (
      id INTEGER PRIMARY KEY CHECK (id = 1), minute INTEGER, day INTEGER,
      minuteUsed INTEGER, dayUsed INTEGER, total INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS quota_recent (
      id INTEGER PRIMARY KEY CHECK (id = 1), accepted TEXT NOT NULL)`);
  }

  async fetch(request) {
    const operation = new URL(request.url).pathname;
    if (request.method !== 'POST' || !['/status', '/reserve'].includes(operation)) {
      return new Response(null, { status: 404 });
    }
    const limits = await request.json();
    const result = this.storage.transactionSync(() => {
      const [row] = this.sql.exec(`SELECT quota.*, quota_recent.accepted FROM quota
        LEFT JOIN quota_recent ON quota.id = quota_recent.id WHERE quota.id = 1`).toArray();
      const previous = row?.accepted ? { ...row, recentAccepted: JSON.parse(row.accepted) } : row;
      const now = Date.now();
      if (operation === '/status') {
        const status = { quota: quotaStatus(previous, limits, now) };
        if (limits.includeCounters === true) status.counters = quotaCounters(previous, limits, now);
        return status;
      }
      const next = reserveNext(previous, limits, now);
      if (next.state) {
        const { minute, day, minuteUsed, dayUsed, total, recentAccepted } = next.state;
        this.sql.exec('INSERT OR REPLACE INTO quota VALUES (1, ?, ?, ?, ?, ?)', minute, day, minuteUsed, dayUsed, total);
        this.sql.exec('INSERT OR REPLACE INTO quota_recent VALUES (1, ?)', JSON.stringify(recentAccepted));
      }
      return next.state ? { allowed: true, quota: next.quota } : next;
    });
    return Response.json(result);
  }
}
