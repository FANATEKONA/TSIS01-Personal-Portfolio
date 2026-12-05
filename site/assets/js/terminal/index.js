import { labels, localKnowledge } from './copy.js?v=quota-11-1';
import { api, historyTtl, parse, recentTurns, restore, save, sections, serviceOrigin } from './core.js?v=quota-10-5-1';
import { cooldownView, formatTime, loadCooldown, saveCooldown, unknown } from './cooldown.js?v=quota-10-5-1';
import { formatStatus } from './status.js?v=status-10-5-2';

const root = document.querySelector('[data-terminal]');
const locale = document.documentElement.lang;
const copy = labels[locale];
const select = name => root.querySelector('[data-' + name + ']');
const form = select('compose');
const field = select('entry');
const log = select('log');
const feedback = select('feedback');
const submit = select('submit');
const cancel = select('cancel');
const retry = select('retry');
const quotaText = select('quota-text');
const quotaLive = select('quota-live');
const quotaProgress = select('quota-progress');
const access = document.querySelector('[data-access]');
const origin = serviceOrigin(location);
let storage;
try { storage = sessionStorage; } catch { /* Memory fallback. */ }
let { lines, expires } = restore(storage);
const legacyStatus = new Set(Object.values(labels).map(label => label.legacyConfigured));
const cleaned = lines.filter(line => line.kind !== 'local' || !legacyStatus.has(line.text));
if (cleaned.length !== lines.length) lines = save(storage, cleaned, expires - historyTtl);
let { quota, upstreamUntil } = loadCooldown(storage, origin);
let expiryTimer;
let quotaTimer;
let quotaEpoch = 0;
let statusJob;
let statusLine;
let statusSequence = 0;
let availabilityIssue = origin ? '' : 'configuration';
let syncBeforeSubmit = false;
let progressUntil;
let progressSpan = 1;
let pending;
let retryText;
let historyIndex = 0;
let draft = '';
const inputs = lines.filter(line => line.kind === 'user').map(line => line.text);
const recoverable = new Set(['access_required', 'timeout', 'network', 'upstream_network', 'upstream_error', 'upstream_rate', 'rate_limited', 'malformed_reply', 'empty_reply', 'unavailable']);
const configurationErrors = new Set(['backend_missing', 'disabled', 'missing_credential', 'not_configured', 'origin_denied', 'quota_unavailable']);

function gate() {
  const view = cooldownView(quota, upstreamUntil);
  if (availabilityIssue === 'configuration') return { ...unknown, kind: 'configuration' };
  if (availabilityIssue && ['ready', 'unknown', 'checking'].includes(view.kind)) {
    return { ...unknown, kind: availabilityIssue };
  }
  return syncBeforeSubmit && ['ready', 'unknown'].includes(view.kind) ? { ...view, kind: 'checking' } : view;
}

function blocked(view = gate()) {
  return ['checking', 'cooldown', 'provider_wait', 'daily', 'total', 'configuration'].includes(view.kind);
}

function showQuota() {
  clearTimeout(quotaTimer);
  const view = gate();
  const instructions = ['daily', 'total', 'unknown', 'configuration', 'connection'].includes(view.kind) ? ' ' + copy.quota.local : '';
  const label = pending ? '' : copy.quota[view.kind].replace('{time}', formatTime(view.seconds)) + instructions;
  if (quotaText.textContent !== label) quotaText.textContent = label;
  const announcement = (view.kind === 'cooldown' ? copy.quota.waiting :
    view.kind === 'provider_wait' ? copy.quota.providerPaused : copy.quota[view.kind]) + instructions;
  const live = pending ? '' : announcement;
  if (quotaLive.textContent !== live) quotaLive.textContent = live;
  quotaProgress.hidden = !!pending || view.kind !== 'cooldown';
  if (view.kind === 'cooldown') {
    if (progressUntil !== view.until) {
      progressUntil = view.until;
      progressSpan = Math.max(1, view.seconds, Math.ceil(quota.span / 1000));
    }
    quotaProgress.max = progressSpan;
    quotaProgress.value = view.seconds;
    quotaTimer = setTimeout(showQuota, 250);
  } else if (view.kind === 'provider_wait') {
    quotaTimer = setTimeout(showQuota, 250);
  } else if (view.kind === 'daily' && view.until > Date.now()) {
    quotaTimer = setTimeout(() => synchronize(true), view.until - Date.now());
  } else if ((quota.kind === 'cooldown' || quota.kind === 'daily') && view.until <= Date.now() && !pending && !statusJob) {
    synchronize(true);
  }
  const command = parse(field.value).command;
  submit.disabled = (!!pending || blocked(view)) && !command;
  retry.disabled = !!pending || blocked(view);
}

function receiveQuota(next) {
  if (quota.kind === next.kind && Math.abs(quota.until - next.until) < 1500) {
    next.span = Math.max(quota.span, next.span);
  }
  quota = next;
  saveCooldown(storage, origin, quota, upstreamUntil);
  showQuota();
}

function synchronize(required = false, token = '') {
  if (!origin) return Promise.resolve({ code: 'backend_missing' });
  syncBeforeSubmit ||= required;
  if (statusJob?.epoch === quotaEpoch && (!token || statusJob.token === token)) return statusJob.promise;
  const job = { epoch: quotaEpoch, token };
  statusJob = job;
  let received = false;
  job.promise = api(origin, { token, onQuota: value => {
    if (job.epoch !== quotaEpoch || statusJob !== job) return;
    received = true;
    receiveQuota(value);
  } }).then(report => ({ code: '', report }), error => ({ code: error.code || 'unavailable' })).then(result => {
    const { code } = result;
    if (job.epoch === quotaEpoch && statusJob === job) {
      if (code !== 'access_required') availabilityIssue = configurationErrors.has(code) ? 'configuration' : code ? 'connection' : '';
      if (!received && (!quota.until || quota.until <= Date.now()) && quota.kind !== 'total') receiveQuota(unknown);
      syncBeforeSubmit = false;
    }
    if (statusJob === job) statusJob = undefined;
    showQuota();
    return result;
  });
  showQuota();
  return job.promise;
}

function renderLine(line) {
  const row = document.createElement('li');
  row.className = 'terminal-line terminal-line-' + line.kind;
  const title = document.createElement('span');
  title.className = 'terminal-line-label';
  title.textContent = copy[line.kind];
  const body = document.createElement('p');
  body.textContent = line.text;
  row.append(title, body);
  for (const id of line.sources ?? []) {
    if (!Object.hasOwn(sections, id)) continue;
    const a = document.createElement('a');
    a.href = sections[id];
    a.textContent = copy.links[id];
    row.append(a);
  }
  return row;
}

function append(line) {
  const stick = log.scrollHeight - log.clientHeight - log.scrollTop <= 28;
  lines = save(storage, [...lines, line]);
  scheduleExpiry(Date.now() + historyTtl);
  log.append(renderLine(line));
  while (log.childElementCount > lines.length + Number(Boolean(statusLine))) {
    const first = log.firstElementChild;
    (first === statusLine ? first.nextElementSibling : first).remove();
  }
  select('empty').hidden = true;
  if (stick || line.kind === 'user') log.scrollTop = log.scrollHeight;
}

function removeStatus() {
  statusSequence++;
  statusLine?.remove();
  statusLine = undefined;
}

async function showStatus() {
  removeStatus();
  const sequence = statusSequence;
  const token = access.value.trim();
  const { code, report } = await synchronize(false, token);
  if (sequence !== statusSequence || token !== access.value.trim()) return;
  statusLine = renderLine({ kind: 'local', text: formatStatus(copy, report, Boolean(token), code) });
  statusLine.dataset.statusResult = '';
  log.append(statusLine);
  log.scrollTop += statusLine.getBoundingClientRect().top - log.getBoundingClientRect().top;
}

function show(message = '', isError = false) {
  feedback.textContent = message;
  feedback.classList.toggle('terminal-error', isError);
}
function busy(value) {
  cancel.hidden = !value;
  root.dataset.busy = String(value);
  showQuota();
}
function setRetry(text) {
  retryText = text;
  retry.hidden = !text;
  showQuota();
}
async function request(text) {
  const controller = new AbortController();
  pending = controller;
  quotaEpoch++;
  statusJob = undefined;
  syncBeforeSubmit = false;
  busy(true);
  show(copy.busy);
  let received = false;
  let recheck = false;
  try {
    const result = await api(origin, {
      signal: controller.signal,
      payload: { locale, messages: recentTurns(lines, text) },
      token: access.value.trim(),
      onQuota(value) {
        if (pending === controller) {
          received = true;
          receiveQuota(value);
        }
      },
    });
    if (pending !== controller) return;
    availabilityIssue = '';
    append({ kind: 'assistant', text: result.answer, sources: result.sources, question: text });
    show();
  } catch (error) {
    if (pending !== controller) return;
    const code = error.code ?? 'unavailable';
    if (configurationErrors.has(code)) availabilityIssue = 'configuration';
    recheck = ['cancelled', 'network', 'timeout', 'malformed_reply'].includes(code);
    show(copy.errors[code] ?? copy.errors.unavailable, code !== 'cancelled');
    if (code === 'upstream_rate' && error.retryAfter > 0) {
      upstreamUntil = Date.now() + Math.min(86400, error.retryAfter) * 1000;
      saveCooldown(storage, origin, quota, upstreamUntil);
    } else if (code === 'rate_limited' && !received && error.retryAfter > 0) {
      const span = Math.min(86400, error.retryAfter) * 1000;
      received = true;
      receiveQuota({ kind: 'cooldown', span, until: Date.now() + span });
    }
    if (recoverable.has(code)) setRetry(text);
    if (code === 'access_required') access.closest('details').open = true;
  } finally {
    if (pending === controller) {
      pending = undefined;
      if (!received && recheck) synchronize(true);
      busy(false);
      if (document.activeElement === document.body || document.activeElement === cancel) field.focus();
    }
  }
}

function scheduleExpiry(next) {
  clearTimeout(expiryTimer);
  expires = next;
  if (expires) expiryTimer = setTimeout(checkExpiry, Math.max(1, expires - Date.now()));
}
function checkExpiry() {
  if (expires && Date.now() >= expires) clear(false);
}
function clear(announce = true) {
  const cancelled = !!pending;
  removeStatus();
  pending?.abort();
  pending = undefined;
  if (cancelled) synchronize(true);
  lines = save(storage, []);
  scheduleExpiry(0);
  inputs.length = 0;
  historyIndex = 0;
  draft = '';
  log.replaceChildren();
  select('empty').hidden = false;
  field.value = '';
  busy(false);
  setRetry();
  show(announce ? copy.cleared : '');
}
function run(value, quick = false) {
  checkExpiry();
  const operation = parse(value);
  if (operation.command === 'clear') { clear(); return; }
  if (!operation.command && (pending || blocked())) return;
  if (operation.error) { show(copy.errors[operation.error], true); return; }
  if (!operation.command) { setRetry(); show(); }
  if (!quick) field.value = '';
  inputs.push(value.trim());
  if (inputs.length > 36) inputs.shift();
  historyIndex = inputs.length;
  draft = '';
  append({ kind: 'user', text: value.trim() });
  if (operation.command === 'status') void showStatus();
  else if (operation.command) append({
    kind: 'local', text: localKnowledge(locale, operation.command),
    sources: Object.hasOwn(sections, operation.command) ? [operation.command] : [],
  });
  else request(operation.text);
  showQuota();
}

for (const line of lines) log.append(renderLine(line));
select('empty').hidden = lines.length > 0;
historyIndex = inputs.length;
form.addEventListener('submit', event => { event.preventDefault(); run(field.value); });
root.querySelectorAll('[data-command]').forEach(button => button.addEventListener('click', () => {
  run(button.dataset.command, true);
  field.focus();
}));
cancel.addEventListener('click', () => pending?.abort());
retry.addEventListener('click', () => {
  if (!retryText || pending || blocked()) return;
  const current = retryText;
  setRetry();
  request(current);
  field.focus();
});
field.addEventListener('input', showQuota);
field.addEventListener('keydown', event => {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    run(field.value);
  }
  if (event.shiftKey || !inputs.length || field.selectionStart !== field.selectionEnd) return;
  const browsing = historyIndex < inputs.length;
  const up = event.key === 'ArrowUp' && (browsing || field.selectionStart === 0 && !field.value.includes('\n'));
  const down = event.key === 'ArrowDown' && browsing;
  if (!up && !down) return;
  if (historyIndex === inputs.length) draft = field.value;
  historyIndex = Math.max(0, Math.min(inputs.length, historyIndex + (up ? -1 : 1)));
  field.value = inputs[historyIndex] ?? draft;
  field.setSelectionRange(up ? 0 : field.value.length, up ? 0 : field.value.length);
  showQuota();
  event.preventDefault();
});
access.addEventListener('input', removeStatus);
window.addEventListener('pagehide', () => { access.value = ''; removeStatus(); pending?.abort(); });
window.addEventListener('pageshow', () => { checkExpiry(); if (!pending) synchronize(); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { checkExpiry(); showQuota(); if (!pending) synchronize(); }
});
scheduleExpiry(expires);
root.hidden = false;
document.querySelector('[data-fallback]').hidden = true;
document.querySelector('[data-access-panel]').hidden = false;
log.scrollTop = log.scrollHeight;
showQuota();
synchronize();
