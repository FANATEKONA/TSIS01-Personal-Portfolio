import { formatTime } from './cooldown.js?v=quota-10-5-1';

export function formatStatus(copy, report, hasCode, code) {
  const label = copy.status;
  if (code === 'access_required') return [label.invalid, label.free].join('\n');
  if (code) return [copy.errors[code] ?? copy.errors.unavailable, label.free].join('\n');
  if (!hasCode) return [label.configured, label.missing, label.provider, label.free].join('\n');

  const { quota, serverTime } = report ?? {};
  if (report?.authentication !== 'accepted' || !quota?.total || !quota?.daily ||
      !Number.isSafeInteger(serverTime) || !Number.isSafeInteger(quota.availableAt) ||
      !['ready', 'cooldown', 'daily', 'total'].includes(quota.kind)) {
    return [label.configured, label.unverified, label.free].join('\n');
  }

  const counts = (template, values) => template.replace('{used}', values.used)
    .replace('{limit}', values.limit).replace('{remaining}', values.remaining);
  const seconds = Math.max(0, Math.ceil((quota.availableAt - serverTime) / 1000));
  const availability = copy.quota[quota.kind].replace('{time}', formatTime(seconds));
  return [label.configured, label.accepted, '', counts(label.total, quota.total), counts(label.remaining, quota.total),
    counts(label.daily, quota.daily), availability, '', label.provider, label.free].join('\n');
}
