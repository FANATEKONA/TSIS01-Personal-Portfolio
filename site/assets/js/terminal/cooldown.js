const key = 'portfolio.ai-terminal.quota.v1';
const states = new Set(['ready', 'cooldown', 'daily', 'total']);
const day = 86_400_000;
export const unknown = { kind: 'unknown', until: 0, span: 0 };

export function quotaFromHeaders(headers, now = Date.now()) {
  const kind = headers.get('X-AI-Quota');
  const server = Number(headers.get('X-AI-Server-Time'));
  const available = Number(headers.get('X-AI-Available-At'));
  if (!states.has(kind) || !Number.isSafeInteger(server) || server <= 0 || !Number.isSafeInteger(available)) return null;
  if (!headers.has('X-AI-Available-At') ||
      ((kind === 'cooldown' || kind === 'daily') ? available <= 0 : available !== 0)) return null;
  const wait = Math.min(day, Math.max(0, available - server));
  return { kind, until: available > 0 ? now + wait : 0, span: wait };
}

export function loadCooldown(storage, origin, now = Date.now()) {
  try {
    const saved = JSON.parse(storage.getItem(key));
    if (saved?.origin !== origin || !states.has(saved?.quota?.kind) || !Number.isFinite(saved.savedAt) ||
        now - saved.savedAt > day || saved.savedAt - now > day) throw new Error();
    const { quota, upstreamUntil } = saved;
    if (![quota.until, quota.span, upstreamUntil].every(Number.isSafeInteger) ||
        quota.span < 0 || quota.span > day || Math.max(quota.until, upstreamUntil) > now + day) throw new Error();
    return { quota, upstreamUntil };
  } catch {
    return { quota: unknown, upstreamUntil: 0 };
  }
}

export function saveCooldown(storage, origin, quota, upstreamUntil, now = Date.now()) {
  try { storage.setItem(key, JSON.stringify({ origin, quota, upstreamUntil, savedAt: now })); }
  catch { /* Tab memory is sufficient when storage is unavailable. */ }
}

export function cooldownView(quota, upstreamUntil, now = Date.now()) {
  if (quota.kind === 'total' || quota.kind === 'daily') return { kind: quota.kind, until: quota.until, seconds: 0 };
  const until = Math.max(quota.until, upstreamUntil);
  if (until > now) return { kind: upstreamUntil > quota.until ? 'provider_wait' : 'cooldown',
    until, seconds: Math.ceil((until - now) / 1000) };
  return { kind: quota.kind === 'cooldown' ? 'checking' : quota.kind, until, seconds: 0 };
}

export function formatTime(seconds) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}
