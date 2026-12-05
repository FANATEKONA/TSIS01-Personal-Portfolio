export const mercuryEndpoint = 'https://api.inceptionlabs.ai/v1/chat/completions';
const upstream = new URL(mercuryEndpoint);

const errorTypes = new Set([
  'invalid_request_error', 'authentication_error', 'permission_error',
  'account_error', 'rate_limit_error', 'server_error',
]);
const errorCodes = new Set([
  'model_not_found', 'invalid_api_key', 'invalid_request_error', 'invalid_request',
  'invalid_parameter', 'invalid_value', 'context_length_exceeded', 'account_error',
  'rate_limit_reached', 'server_error', 'unsupported_parameter',
]);

export function providerErrorFields(value) {
  return {
    providerErrorType: errorTypes.has(value?.type) ? value.type : null,
    providerErrorCode: errorCodes.has(value?.code) ? value.code : null,
  };
}

export function transportCategory(error) {
  const details = [error?.name, error?.code, error?.message, error?.cause?.code, error?.cause?.message]
    .filter(value => typeof value === 'string').join(' ');
  if (/redirect/i.test(details)) return 'redirect_runtime_error';
  if (/\b(?:DNS|ENOTFOUND|EAI_AGAIN)\b|resolve host/i.test(details)) return 'dns_error';
  if (/\b(?:TLS|SSL)\b|certificate|CERT_|ERR_TLS_|SELF_SIGNED|UNABLE_TO_VERIFY/i.test(details)) return 'tls_error';
  if (/\b(?:ETIMEDOUT|UND_ERR_CONNECT_TIMEOUT)\b|\bTimeoutError\b/i.test(details)) return 'timeout';
  return 'network_error';
}

const envelopeFields = [
  'responseContentType', 'validJson', 'choicesPresent', 'contentPresent', 'contentType', 'contentEmpty',
  'finishReason', 'inputTokens', 'outputTokens', 'reasoningTokens', 'responseValidationOutcome',
];
const supportedTypes = new Set(['application/json', 'application/problem+json', 'text/plain', 'text/html', 'text/event-stream']);
const finishReasons = new Set(['stop', 'length', 'tool_calls', 'content_filter', 'function_call']);

export function responseType(response) {
  const value = response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
  return value ? (supportedTypes.has(value) ? value : 'other') : null;
}

export function completionMetadata(payload) {
  const choices = Array.isArray(payload?.choices);
  const choice = choices ? payload.choices[0] : undefined;
  const message = choice?.message;
  const contentPresent = !!message && Object.hasOwn(message, 'content');
  const value = message?.content;
  const tokenCount = value => Number.isSafeInteger(value) && value >= 0 ? value : null;
  return {
    validJson: true,
    choicesPresent: choices,
    contentPresent,
    contentType: contentPresent ? value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value : null,
    contentEmpty: contentPresent ? value === null || (typeof value === 'string' && !value.trim()) : null,
    finishReason: typeof choice?.finish_reason === 'string'
      ? finishReasons.has(choice.finish_reason) ? choice.finish_reason : 'other' : null,
    inputTokens: tokenCount(payload?.usage?.prompt_tokens),
    outputTokens: tokenCount(payload?.usage?.completion_tokens),
    reasoningTokens: tokenCount(payload?.usage?.completion_tokens_details?.reasoning_tokens),
  };
}

export function mercuryTrace(model, emit, conversationMessages = 0) {
  const start = Date.now();
  const event = {
    requestId: crypto.randomUUID(),
    provider: 'mercury',
    model,
    upstreamHost: upstream.hostname,
    upstreamPath: upstream.pathname,
    upstreamStatus: null,
    providerErrorType: null,
    providerErrorCode: null,
    failureCategory: null,
    responseParsingSucceeded: null,
    conversationMessages,
    ...Object.fromEntries(envelopeFields.map(field => [field, null])),
  };
  return {
    requestId: event.requestId,
    observe(fields) {
      for (const [key, value] of Object.entries(fields)) {
        if (Object.hasOwn(event, key) && key !== 'requestId') event[key] = value;
      }
    },
    markUnexpectedFailure() {
      event.failureCategory ??= 'response_processing_error';
      event.responseParsingSucceeded ??= false;
    },
    finish() {
      if (emit) {
        try { emit({ ...event, durationMs: Math.max(0, Date.now() - start) }); }
        catch { /* Diagnostics must not change the HTTP result. */ }
      }
    },
  };
}
