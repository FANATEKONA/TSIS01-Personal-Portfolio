import { ApiError, originPolicy, requireDemo, settings, validateChat } from './protocol.mjs';
import { buildPrompt, publicReply } from './knowledge.mjs';
import { mercury } from './mercury.mjs';
import { mercuryTrace } from './mercury-diagnostics.mjs';

function availability(env, request) {
  if (env.AI_ENABLED !== 'true') throw new ApiError('disabled', 503);
  if (!env.INCEPTION_API_KEY?.trim()) throw new ApiError('missing_credential', 503);
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(env.DEMO_ACCESS_TOKEN ?? '') || !env.QUOTA) {
    throw new ApiError('not_configured', 503);
  }
  return settings(env, request);
}

const exposedHeaders = 'Retry-After, X-Request-ID, X-AI-Quota, X-AI-Available-At, X-AI-Server-Time';

async function budget(env, config, operation, includeCounters = false) {
  try {
    const quota = env.QUOTA.get(env.QUOTA.idFromName('portfolio-demo-budget-v1'));
    const response = await quota.fetch('https://quota.internal/' + operation, {
      method: 'POST',
      body: JSON.stringify({ minute: config.minute, daily: config.daily, total: config.total,
        ...(includeCounters ? { includeCounters: true } : {}) }),
    });
    if (!response.ok) throw new Error();
    const result = await response.json();
    const { kind, availableAt } = result.quota ?? {};
    if (!['ready', 'cooldown', 'daily', 'total'].includes(kind) || !Number.isSafeInteger(availableAt) ||
        ((kind === 'cooldown' || kind === 'daily') ? availableAt <= 0 : availableAt !== 0)) throw new Error();
    if (operation === 'reserve' && result.allowed !== true && !['rate_limited', 'quota_exceeded'].includes(result.code)) throw new Error();
    if (includeCounters) {
      const { total, daily } = result.counters ?? {};
      const valid = (counts, limit) => counts?.limit === limit && Number.isSafeInteger(counts.used) &&
        counts.used >= 0 && counts.remaining === Math.max(0, limit - counts.used);
      if (!valid(total, config.total) || !valid(daily, config.daily) ||
          !Number.isSafeInteger(daily.resetsAt) || daily.resetsAt <= 0) throw new Error();
    }
    return result;
  } catch {
    throw new ApiError('quota_unavailable', 503);
  }
}

function attachQuota(headers, quota) {
  headers.set('X-AI-Quota', quota.kind);
  headers.set('X-AI-Available-At', String(quota.availableAt));
}

export function createWorker(provider = mercury, { log = event => console.info(JSON.stringify(event)) } = {}) {
  return {
    async fetch(request, env) {
      const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin', 'X-Content-Type-Options': 'nosniff' });
      try {
        headers.set('Access-Control-Allow-Origin', originPolicy(request, env));
        headers.set('Access-Control-Expose-Headers', exposedHeaders);
        const url = new URL(request.url);
        const chat = url.pathname === '/v1/assistant';
        const status = url.pathname === '/v1/status';
        if ((!chat && !status) || url.search) throw new ApiError('not_found', 404);
        const method = chat ? 'POST' : 'GET';
        headers.set('Allow', `${method}, OPTIONS`);
        if (request.method === 'OPTIONS') {
          if (request.headers.get('Access-Control-Request-Method') !== method) throw new ApiError('method_denied', 405);
          headers.set('Access-Control-Allow-Methods', method);
          headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
          headers.set('Access-Control-Max-Age', '120');
          return new Response(null, { status: 204, headers });
        }
        if (request.method !== method) throw new ApiError('method_denied', 405);
        const config = availability(env, request);
        if (status) {
          const authenticated = Boolean(request.headers.get('Authorization'));
          if (authenticated) await requireDemo(request, env.DEMO_ACCESS_TOKEN);
          const result = await budget(env, config, 'status', authenticated);
          const serverTime = Date.now();
          attachQuota(headers, result.quota);
          headers.set('X-AI-Server-Time', String(serverTime));
          if (authenticated) {
            const counts = ({ used, limit, remaining }) => ({ used, limit, remaining });
            const { total, daily } = result.counters;
            return Response.json({ status: 'configured', authentication: 'accepted', serverTime,
              quota: { kind: result.quota.kind, availableAt: result.quota.availableAt, total: counts(total),
                daily: { ...counts(daily), resetsAt: daily.resetsAt } },
            }, { headers });
          }
          return Response.json({ status: 'configured' }, { headers });
        }
        await requireDemo(request, env.DEMO_ACCESS_TOKEN);
        const deadline = AbortSignal.timeout(8_000);
        const input = await validateChat(request, config, AbortSignal.any([request.signal, deadline])).catch(error => {
          if (request.signal.aborted) throw new ApiError('cancelled', 499);
          if (deadline.aborted) throw new ApiError('timeout', 408);
          throw error;
        });
        if (request.signal.aborted) throw new ApiError('cancelled', 499);
        const trace = mercuryTrace(config.model, env.DIAGNOSTICS_ENABLED === 'true' ? log : null, input.messages.length);
        headers.set('X-Request-ID', trace.requestId);
        const reservation = await budget(env, config, 'reserve').catch(error => {
          trace.observe({ failureCategory: 'quota_unavailable' });
          trace.finish();
          throw error;
        });
        attachQuota(headers, reservation.quota);
        if (!reservation.allowed) {
          trace.observe({ failureCategory: 'quota_' + reservation.quota.kind });
          trace.finish();
          throw new ApiError(reservation.code, 429, reservation.retryAfter);
        }
        if (request.signal.aborted) throw new ApiError('cancelled', 499);
        const { messages, ids } = buildPrompt(input);
        try {
          const response = await provider({
            config, apiKey: env.INCEPTION_API_KEY, messages, ids, signal: request.signal, observe: trace.observe,
          });
          let reply;
          try {
            reply = publicReply(response, ids);
          } catch (error) {
            trace.observe({
              failureCategory: error?.code === 'empty_reply' ? 'empty_reply' : 'response_processing_error',
              responseParsingSucceeded: false,
              responseValidationOutcome: error?.code === 'empty_reply' ? 'empty' : 'invalid_portfolio_reply',
            });
            throw error;
          }
          trace.observe({ responseParsingSucceeded: true, responseValidationOutcome: 'valid' });
          headers.set('X-AI-Server-Time', String(Date.now()));
          return Response.json(reply, { headers });
        } catch (error) {
          if (!(error instanceof ApiError)) trace.markUnexpectedFailure();
          throw error;
        } finally {
          trace.finish();
        }
      } catch (error) {
        const failure = error instanceof ApiError ? error : new ApiError('unavailable', 503);
        if (failure.retryAfter > 0) headers.set('Retry-After', String(failure.retryAfter));
        if (headers.has('X-AI-Quota')) headers.set('X-AI-Server-Time', String(Date.now()));
        return Response.json({ error: { code: failure.code } }, { status: failure.status, headers });
      }
    },
  };
}
export default createWorker();
