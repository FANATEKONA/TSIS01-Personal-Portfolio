import { workerOrigin } from './config.js';
import { quotaFromHeaders } from './cooldown.js?v=quota-10-5-1';

export const commands = ['help', 'about', 'projects', 'skills', 'roadmap', 'contact', 'clear', 'status'];
export const sections = {
  about: '../#profile', projects: '../#projects', explorer: '../#projects', skills: '../#skills',
  skillTree: '../#skills', roadmap: '../#roadmap', contact: '../#contact', gateway: '../../', arena: '../debug-arena/',
};
export const maxChars = 1000;
const maxLines = 36;
const key = 'portfolio.ai-terminal.v1';
export const historyTtl = 30 * 60 * 1000;

export function parse(value) {
  const text = value.trim();
  if (!text) return { error: 'empty_input' };
  if ([...text].length > maxChars) return { error: 'too_large' };
  const word = text.toLowerCase();
  return commands.includes(word) ? { command: word } : { text };
}

export function recentTurns(lines, latest) {
  const context = lines
    .filter(line => line.kind === 'assistant' && line.question)
    .slice(-2)
    .flatMap(line => [{ role: 'user', text: line.question }, { role: 'assistant', text: [...line.text].slice(0, maxChars).join('') }]);
  while (context.length && new TextEncoder().encode(JSON.stringify({ locale: 'kk', messages: [
    ...context, { role: 'user', text: latest },
  ] })).length > 8192) context.splice(0, 2);
  return [...context, { role: 'user', text: latest }];
}

function kept(line) {
  if (!['user', 'local', 'assistant'].includes(line?.kind) || typeof line.text !== 'string' || line.text.length > 4000) return null;
  const sources = Array.isArray(line.sources) ? line.sources.slice(0, 8).filter(id => Object.hasOwn(sections, id)) : [];
  const question = line.kind === 'assistant' && typeof line.question === 'string' && [...line.question].length <= maxChars ? line.question : '';
  return { kind: line.kind, text: line.text, sources, question };
}

export function restore(storage, now = Date.now()) {
  try {
    const value = JSON.parse(storage.getItem(key));
    if (!value || !Number.isFinite(value.expires) || value.expires <= now || !Array.isArray(value.lines)) {
      storage.removeItem(key);
      return { lines: [], expires: 0 };
    }
    return { lines: value.lines.slice(-maxLines).map(kept).filter(Boolean), expires: Math.min(value.expires, now + historyTtl) };
  } catch {
    return { lines: [], expires: 0 };
  }
}

export function save(storage, lines, now = Date.now()) {
  try {
    if (lines.length) storage.setItem(key, JSON.stringify({ expires: now + historyTtl, lines: lines.slice(-maxLines).map(kept).filter(Boolean) }));
    else storage.removeItem(key);
  } catch { /* Storage is optional. */ }
  return lines.slice(-maxLines);
}

export function serviceOrigin(location, configured = workerOrigin) {
  if (!configured && location.origin === 'http://127.0.0.1:4176') return 'http://127.0.0.1:8787';
  try {
    const url = new URL(configured);
    const securePage = new URL(location.origin).protocol === 'https:';
    return securePage && url.protocol === 'https:' && url.origin === configured ? url.origin : '';
  } catch {
    return '';
  }
}

export class TerminalError extends Error {
  constructor(code, retryAfter = 0) { super(code); this.code = code; this.retryAfter = retryAfter; }
}
export async function api(origin, { signal, token, payload, onQuota } = {}) {
  if (!origin) throw new TerminalError('backend_missing');
  const deadline = AbortSignal.timeout(20_000);
  try {
    const result = await fetch(origin + (payload ? '/v1/assistant' : '/v1/status'), {
      method: payload ? 'POST' : 'GET', signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
      headers: { ...(payload ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: payload ? JSON.stringify(payload) : undefined,
      credentials: 'omit', redirect: 'error', cache: 'no-store', referrerPolicy: 'no-referrer',
    });
    const quota = quotaFromHeaders(result.headers);
    if (quota) onQuota?.(quota);
    const response = await result.json();
    if (!response || typeof response !== 'object' || Array.isArray(response)) throw new TerminalError('malformed_reply');
    if (!result.ok) throw new TerminalError(response.error?.code || 'unavailable', Number(result.headers.get('Retry-After')));
    if (payload) {
      if (typeof response.answer !== 'string' || !response.answer.trim() || !Array.isArray(response.sources)) {
        throw new TerminalError('malformed_reply');
      }
      return response;
    }
    if (response.status !== 'configured') throw new TerminalError('unavailable');
    return response;
  } catch (error) {
    if (signal?.aborted) throw new TerminalError('cancelled');
    if (deadline.aborted) throw new TerminalError('timeout');
    if (error instanceof TerminalError) throw error;
    if (error instanceof SyntaxError) throw new TerminalError('malformed_reply');
    throw new TerminalError('network');
  }
}
