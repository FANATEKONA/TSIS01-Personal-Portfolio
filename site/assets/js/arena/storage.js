import { advance, levels, modes, startSession } from './engine.js';

export const recordKey = 'portfolio.debug-arena.records.v1';
export const sessionKey = 'portfolio.debug-arena.session.v1';

function read(storage, key) {
  try { return JSON.parse(storage?.getItem(key) ?? 'null'); } catch { return null; }
}

function write(storage, key, value) {
  try {
    if (!storage) return false;
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, JSON.stringify(value));
    return true;
  } catch { return false; }
}

export function recordId(level, mode) { return level + ':' + mode; }

export function getRecords(storage) {
  const raw = read(storage, recordKey);
  const records = {};
  for (const level of Object.keys(levels)) for (const mode of modes) {
    const id = recordId(level, mode);
    const score = raw?.[id];
    if (Number.isInteger(score) && score >= 0 && score <= 500 && score % 50 === 0) records[id] = score;
  }
  return records;
}

export function updateRecords(records, state) {
  if (state.phase !== 'results') return records;
  const key = recordId(state.level, state.mode);
  return state.score > (records[key] ?? -1) ? { ...records, [key]: state.score } : records;
}

export function saveRecords(storage, records) { return write(storage, recordKey, records); }

export function storeSession(storage, state) {
  if (!state) return write(storage, sessionKey, null);
  const { level, mode, ids, started, events } = state;
  return write(storage, sessionKey, { level, mode, ids, started, events });
}

export function restoreSession(storage, bank, catalog, now) {
  const snapshot = read(storage, sessionKey);
  if (!snapshot || snapshot.started > now || !Array.isArray(snapshot.ids)
      || !Array.isArray(snapshot.events) || snapshot.events.length > 15) return null;
  let state = startSession(bank, snapshot.level, snapshot.mode, snapshot.started, snapshot.ids);
  if (!state) return null;
  for (const event of snapshot.events) {
    if (!event || event.at > now) return null;
    const next = advance(state, event, catalog);
    const recorded = next.events.at(-1);
    if (next === state || recorded.type !== event.type || recorded.at !== event.at) return null;
    state = next;
  }
  return advance(state, { type: 'tick', at: now }, catalog);
}
