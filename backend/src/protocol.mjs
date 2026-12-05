export class ApiError extends Error {
  constructor(code, status, retryAfter) {
    super(code);
    this.code = code;
    this.status = status;
    this.retryAfter = retryAfter;
  }
}
export const locales = ['kk', 'ru', 'en'];
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const shape = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));

export async function readJSON(message, limit, oversize, invalid, signal) {
  if (Number(message.headers.get('Content-Length')) > limit) {
    message.body?.cancel().catch(() => {});
    throw oversize;
  }
  if (!message.body) throw invalid;
  const reader = message.body.getReader();
  const stop = () => { reader.cancel().catch(() => {}); };
  const buffer = new Uint8Array(limit);
  let size = 0;
  try {
    if (signal?.aborted) {
      stop();
      signal.throwIfAborted();
    }
    signal?.addEventListener('abort', stop, { once: true });
    for (;;) {
      const { value, done } = await reader.read();
      signal?.throwIfAborted();
      if (done) break;
      if (size + value.byteLength > limit) {
        reader.cancel().catch(() => {});
        throw oversize;
      }
      buffer.set(value, size);
      size += value.byteLength;
    }
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size)));
  } catch (error) {
    if (signal?.aborted || error instanceof ApiError) throw error;
    throw invalid;
  } finally {
    signal?.removeEventListener('abort', stop);
    reader.releaseLock();
  }
}

export async function validateChat(request, limits, signal) {
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new ApiError('invalid_input', 415);
  }
  const invalid = new ApiError('invalid_input', 400);
  const body = await readJSON(request, limits.bodyBytes, new ApiError('too_large', 413), invalid, signal);
  if (!shape(body, ['locale', 'messages']) || !locales.includes(body.locale) || !Array.isArray(body.messages) ||
      body.messages.length < 1 || body.messages.length > limits.history + 1 || body.messages.length % 2 === 0) {
    throw invalid;
  }
  const messages = body.messages.map((entry, index) => {
    if (!shape(entry, ['role', 'text']) || entry.role !== (index % 2 ? 'assistant' : 'user') ||
        typeof entry.text !== 'string' || !entry.text.trim() || [...entry.text].length > limits.messageChars ||
        /[\x00-\x08\x0b\x0c\x0e-\x1f\u007f]/u.test(entry.text)) throw invalid;
    return { role: entry.role, text: entry.text.trim() };
  });
  return { locale: body.locale, messages };
}

export function exactOrigin(value) {
  try {
    const url = new URL(value);
    const loopback = url.hostname === '127.0.0.1' || url.hostname === 'localhost';
    return url.origin === value && (url.protocol === 'https:' || loopback && url.protocol === 'http:');
  } catch {
    return false;
  }
}

export function originPolicy(request, env) {
  const origin = request.headers.get('Origin');
  if (!exactOrigin(origin) || !(env.APPROVED_ORIGINS ?? '').split(',').map(item => item.trim()).includes(origin)) {
    throw new ApiError('origin_denied', 403);
  }
  return origin;
}

export async function requireDemo(request, expected) {
  const token = request.headers.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]{32,128})$/i)?.[1];
  if (!token) throw new ApiError('access_required', 401);
  const enc = new TextEncoder();
  const [left, right] = await Promise.all([token, expected].map(value => crypto.subtle.digest('SHA-256', enc.encode(value))));
  if (typeof crypto.subtle.timingSafeEqual === 'function') {
    if (crypto.subtle.timingSafeEqual(left, right)) return;
  } else {
    const other = new Uint8Array(right);
    const difference = new Uint8Array(left).reduce((acc, byte, i) => acc | (byte ^ other[i]), 0);
    if (difference === 0) return;
  }
  throw new ApiError('access_required', 401);
}

export function settings(env, request) {
  function bounded(key, fallback, min, max) {
    const value = env[key] === undefined ? fallback : Number(env[key]);
    if (!Number.isInteger(value) || value < min || value > max) throw new ApiError('not_configured', 503);
    return value;
  }
  function quota(key, fallback, max) {
    const value = env[key];
    if (value !== undefined && typeof value !== 'number' && (typeof value !== 'string' || !/^\d+$/.test(value))) {
      throw new ApiError('not_configured', 503);
    }
    return bounded(key, fallback, 1, max);
  }
  const minute = quota('QUOTA_PER_MINUTE', 2, 4);
  const daily = quota('QUOTA_PER_DAY', 8, 30);
  const total = quota('QUOTA_TOTAL', 12, 50);
  const proposed = minute === 1 && daily === 30 && total === 50;
  const endpoint = request && new URL(request.url);
  // Preserve the existing local-only acceptance allowance and admit the new 1/30/50 profile.
  const localAcceptance = minute === 1 && daily === 20 && total === 20 &&
    endpoint?.protocol === 'http:' && endpoint.hostname === '127.0.0.1' &&
    env.APPROVED_ORIGINS === 'http://127.0.0.1:4176' &&
    request.headers.get('Origin') === env.APPROVED_ORIGINS;
  if (!proposed && !localAcceptance && (daily > 16 || total > 24)) {
    throw new ApiError('not_configured', 503);
  }
  const config = {
    bodyBytes: bounded('MAX_BODY_BYTES', 8192, 1024, 8192),
    messageChars: bounded('MAX_MESSAGE_CHARS', 1000, 80, 1000),
    history: bounded('MAX_HISTORY', 4, 0, 4),
    tokens: bounded('MAX_OUTPUT_TOKENS', 512, 128, 768),
    timeout: bounded('REQUEST_TIMEOUT_MS', 10000, 500, 10000),
    minute,
    daily,
    total,
    model: env.MERCURY_MODEL,
  };
  if (config.history % 2 || !/^[a-zA-Z0-9][a-zA-Z0-9_.-]{1,63}$/.test(config.model ?? '')) {
    throw new ApiError('not_configured', 503);
  }
  return config;
}
