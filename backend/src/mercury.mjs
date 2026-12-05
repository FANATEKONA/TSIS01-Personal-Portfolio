import { ApiError, readJSON } from './protocol.mjs';
import { completionMetadata, mercuryEndpoint, providerErrorFields, responseType, transportCategory } from './mercury-diagnostics.mjs';

const malformed = () => new ApiError('malformed_reply', 502);

// These HTTP responses may tell Fetch to resend the request elsewhere. Keep every hop blocked.
const redirect = status => status >= 300 && status < 400;

function providerRetryAfter(response) {
  const header = response.headers.get('Retry-After') ?? '';
  const seconds = /^\d+$/.test(header) ? Number(header) : Math.ceil((Date.parse(header) - Date.now()) / 1000);
  return Number.isFinite(seconds) ? Math.min(86_400, Math.max(0, seconds)) : 30;
}

function formatFor(ids) {
  return {
    reasoning_effort: 'instant',
    response_format: { type: 'json_schema', json_schema: { name: 'portfolio_reply', strict: true, schema: {
      type: 'object', additionalProperties: false, required: ['answer', 'sources'],
      properties: { answer: { type: 'string' }, sources: { type: 'array', items: { type: 'string', enum: ids } } },
    } } },
  };
}

async function rejectUpstream(response, signal, observe) {
  if (redirect(response.status)) {
    response.body?.cancel().catch(() => {});
    observe({ failureCategory: 'unexpected_redirect' });
    throw new ApiError('upstream_error', 502);
  }

  let problem;
  try {
    const payload = await readJSON(response, 4096, malformed(), malformed(), signal);
    observe({ validJson: true });
    problem = payload?.error;
  } catch (error) {
    if (signal.aborted) throw error;
    observe({ validJson: false });
  }
  const fields = providerErrorFields(problem);
  observe({ ...fields, responseParsingSucceeded: !!problem && typeof problem === 'object' });

  if (fields.providerErrorCode === 'model_not_found') {
    observe({ failureCategory: 'model_not_found' });
    throw new ApiError('unsupported_model', 503);
  }
  if (response.status === 401 || response.status === 403) {
    observe({ failureCategory: 'authentication_failure' });
    throw new ApiError('invalid_credential', 503);
  }
  if (response.status === 429) {
    observe({ failureCategory: 'provider_rate_limit' });
    throw new ApiError('upstream_rate', 503, providerRetryAfter(response));
  }
  observe({ failureCategory: response.status === 400 || response.status === 422
    ? 'invalid_request_parameters' : 'provider_failure' });
  throw new ApiError('upstream_error', 502);
}

export async function mercury({ config, apiKey, messages, ids = [], signal, deliver = fetch, observe = () => {} }) {
  const deadline = AbortSignal.timeout(config.timeout);
  const upstreamSignal = signal ? AbortSignal.any([signal, deadline]) : deadline;
  let received = false;
  let jsonDecoded = false;
  try {
    const response = await deliver(mercuryEndpoint, {
      method: 'POST',
      redirect: 'manual',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        model: config.model, messages, max_tokens: config.tokens, stream: false,
        ...(config.model === 'mercury-3' && ids.length ? formatFor(ids) : {}),
      }),
      signal: upstreamSignal,
    });
    received = true;
    observe({ upstreamStatus: response.status, responseContentType: responseType(response) });
    if (!response.ok) await rejectUpstream(response, upstreamSignal, observe);
    const payload = await readJSON(response, 32_768, malformed(), malformed(), upstreamSignal);
    jsonDecoded = true;
    observe(completionMetadata(payload));
    const choice = payload?.choices?.[0];
    if (choice?.finish_reason === 'length') {
      observe({ failureCategory: 'completion_truncated', responseParsingSucceeded: false, responseValidationOutcome: 'truncated' });
      throw new ApiError('output_truncated', 502);
    }
    const content = choice?.message?.content;
    if (choice?.message?.tool_calls?.length || content === undefined ||
        (content !== null && typeof content !== 'string')) throw malformed();
    if (content === null || !content.trim()) {
      observe({ failureCategory: 'empty_reply', responseParsingSucceeded: false, responseValidationOutcome: 'empty' });
      throw new ApiError('empty_reply', 502);
    }
    return content;
  } catch (error) {
    if (deadline.aborted) {
      observe({ failureCategory: 'timeout', ...(received ? { responseParsingSucceeded: false } : {}) });
      throw new ApiError('timeout', 504);
    }
    if (signal?.aborted) {
      observe({ failureCategory: 'cancelled' });
      throw new ApiError('cancelled', 499);
    }
    if (error instanceof ApiError) {
      if (error.code === 'malformed_reply') observe({
        failureCategory: 'malformed_response', responseParsingSucceeded: false,
        validJson: jsonDecoded, responseValidationOutcome: 'invalid_envelope',
      });
      throw error;
    }
    const category = received ? 'response_processing_error' : transportCategory(error);
    observe({ failureCategory: category, ...(received ? { responseParsingSucceeded: false } : {}) });
    if (category === 'timeout') throw new ApiError('timeout', 504);
    throw new ApiError(received ? 'malformed_reply' : 'upstream_network', 502);
  }
}
