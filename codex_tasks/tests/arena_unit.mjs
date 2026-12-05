import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bank, catalog } from '../../site/assets/js/arena/challenges.js';
import { copy } from '../../site/assets/js/arena/copy.js';
import { advance, chooseMissions, levels, startSession, summarize } from '../../site/assets/js/arena/engine.js';
import { getRecords, recordKey, restoreSession, saveRecords, sessionKey, storeSession, updateRecords }
  from '../../site/assets/js/arena/storage.js';

const ids = bank.filter(item => item.level === 'junior').slice(0, 5).map(item => item.id);
const start = (mode = 'timed', at = 1000) => startSession(bank, 'junior', mode, at, ids);
const send = (state, type, at, fields = {}) => advance(state, { type, at, ...fields }, catalog);
const answer = (state, choice, at = 1010) => send(state, 'answer', at, { choice, stage: state.phase, index: state.index });
const storage = () => {
  const data = new Map();
  return { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key) };
};
const expected = new Map(Object.entries({
  'j-range': [1, 1], 'j-equality': [2], 'j-null': [1], 'j-index': [0], 'j-loop': [2, 1],
  'j-count': [2], 'j-limit': [1], 'j-some': [0], 'j-order': [0, 2], 'j-min': [2],
  'm-alias': [1], 'm-sort': [0], 'm-left': [2, 3], 'm-microtask': [2], 'm-default': [0, 0],
  'm-join-count': [1], 'm-test-copy': [2, 1], 'm-binary': [0], 'm-not-in': [1], 'm-all-order': [2],
  's-heap': [0, 2], 's-race': [1], 's-window': [2], 's-iterator': [1], 's-finally': [1],
  's-correlate': [2, 4], 's-path': [1], 's-immutability': [0], 's-join-sum': [2], 's-regression': [1],
}));

test('30 distinct IDs, 10 per level, every mode per level', () => {
  assert.equal(catalog.size, 30);
  for (const level of Object.keys(levels)) {
    const group = bank.filter(item => item.level === level);
    assert.equal(group.length, 10);
    assert.deepEqual(new Set(group.map(item => item.kind)), new Set(['line', 'output', 'logic']));
  }
});

test('Three locale schemas and challenge solutions are complete and consistent', () => {
  const locales = ['en', 'ru', 'kk'];
  assert.deepEqual(Object.keys(copy.en), Object.keys(copy.ru));
  assert.deepEqual(Object.keys(copy.en), Object.keys(copy.kk));
  assert.equal(expected.size, bank.length);
  for (const item of bank) {
    assert.deepEqual(item.kind === 'line' ? [item.correct, item.line] : [item.correct], expected.get(item.id));
    assert.equal(item.options.length, 3);
    assert(item.correct >= 0 && item.correct < item.options.length);
    if (item.kind === 'line') assert(item.code.split('\n')[item.line]?.trim());
    for (const locale of locales) {
      for (const value of [item.title, item.prompt, item.explanation]) assert(value[locale]?.trim(), item.id);
      const options = item.options.map(option => typeof option === 'string' ? option : option[locale]);
      assert(options.every(option => option?.trim()));
      assert.equal(new Set(options).size, 3);
    }
  }
});

test('Partial shuffle selects only five unique missions from the chosen level', () => {
  for (const level of Object.keys(levels)) {
    const first = chooseMissions(bank, level, () => 0);
    const last = chooseMissions(bank, level, () => .999);
    assert.equal(new Set(first).size, 5);
    assert.equal(new Set(last).size, 5);
    assert.notDeepEqual(first, last);
    assert(last.every(id => catalog.get(id).level === level));
  }
});

test('Launch validation rejects unknown difficulty, mode and malformed decks', () => {
  assert.equal(startSession(bank, 'unknown', 'timed', 0), null);
  assert.equal(startSession(bank, 'junior', 'extended', 0), null);
  assert.equal(startSession(bank, 'junior', 'timed', 0, Array(5).fill(ids[0])), null);
  assert.equal(startSession(bank, 'junior', 'timed', 0, [...ids.slice(0, 4), 's-path']), null);
});

test('Stale, duplicate, invalid-choice and out-of-order events preserve state', () => {
  const begun = start();
  assert.equal(send(begun, 'next', 1001), begun);
  assert.equal(answer(begun, 12), begun);
  assert.equal(answer(begun, 1, 999), begun);
  const fixed = answer(begun, 1);
  assert.equal(fixed.score, 50);
  assert.equal(fixed.phase, 'fix');
  assert.equal(send(fixed, 'answer', 1010, { choice: 1, stage: 'line', index: 0 }), fixed);
  assert.equal(send(fixed, 'answer', 1011, { choice: 1, stage: 'fix', index: 1 }), fixed);
  const feedback = answer(fixed, 1);
  assert.equal(feedback.score, 100);
  assert.equal(answer(feedback, 1), feedback);
});

test('Split points, single-stage scoring and streak reset', () => {
  let state = start('practice');
  state = answer(state, 0);
  assert.equal(state.score, 0);
  state = answer(state, 1);
  assert.equal(state.score, 50);
  state = send(state, 'next', 3000);
  state = answer(state, 2, 3100);
  assert.equal(state.score, 150);
  assert.equal(state.bestStreak, 2);
  assert.deepEqual(summarize(state), { correct: 2, incorrect: 1, expired: 0, score: 150,
    accuracy: 67, bestStreak: 2, elapsed: 110 });
  state = send(state, 'next', 3200);
  state = answer(state, 0, 3300);
  assert.equal(state.streak, 0);
  assert.equal(state.bestStreak, 2);
});

test('Timed deadlines vary by level and next starts a fresh per-mission clock', () => {
  for (const [level, seconds] of Object.entries(levels)) {
    const state = startSession(bank, level, 'timed', 1000);
    assert.equal(state.deadline, 1000 + seconds * 1000);
  }
  let state = answer(start(), 1, 45999);
  assert.equal(state.score, 50);
  assert.equal(state.deadline, 46000);
  state = answer(state, 1, 46000);
  assert.equal(state.score, 50);
  assert.equal(state.phase, 'feedback');
  assert.equal(state.answers.at(-1).choice, null);
  assert.equal(state.elapsed, 45000);
  assert.equal(send(state, 'next', 60000).deadline, 105000);
});

test('Late tick expires both unanswered stages and never expires untimed practice', () => {
  const expired = send(start(), 'tick', 60000);
  assert.deepEqual(expired.answers.map(item => item.choice), [null, null]);
  assert.equal(expired.events[0].at, 46000);
  const practice = start('practice');
  assert.equal(send(practice, 'tick', 60000), practice);
});

function complete(mode = 'practice') {
  let state = start(mode);
  let time = 1100;
  for (const id of ids) {
    const item = catalog.get(id);
    if (item.kind === 'line') state = answer(state, item.line, time++);
    state = answer(state, item.correct, time++);
    state = send(state, 'next', time++);
  }
  return state;
}

test('Only the fifth feedback leads to results, capped score, fresh restart', () => {
  const final = complete();
  assert.equal(final.phase, 'results');
  assert.equal(final.score, 500);
  assert.equal(final.bestStreak, final.answers.length);
  assert.equal(send(final, 'next', 5000), final);
  const replacement = start('practice', 10000);
  assert.equal(replacement.index, 0);
  assert.equal(replacement.score, 0);
  assert.equal(replacement.answers.length, 0);
  assert.equal(replacement.events.length, 0);
});

test('Only completed and higher scores are retained in each difficulty/mode bucket', () => {
  const initial = {};
  assert.equal(updateRecords(initial, start()), initial);
  const record = updateRecords(initial, complete());
  assert.deepEqual(record, { 'junior:practice': 500 });
  assert.equal(updateRecords(record, { ...complete(), score: 450 }), record);
  assert.equal(updateRecords(record, complete()), record);
  assert.deepEqual(updateRecords(record, complete('timed')), { 'junior:practice': 500, 'junior:timed': 500 });
});

test('Records tolerate malformed and unavailable storage', () => {
  const area = storage();
  area.setItem(recordKey, 'broken');
  assert.deepEqual(getRecords(area), {});
  area.setItem(recordKey, JSON.stringify({ 'junior:practice': 301, 'middle:timed': 150, 'senior:timed': 550 }));
  assert.deepEqual(getRecords(area), { 'middle:timed': 150 });
  assert.equal(saveRecords(null, {}), false);
  assert.equal(saveRecords({ setItem() { throw new Error('quota'); } }, {}), false);
});

test('Language-independent event replay restores points and elapsed time without resetting deadline', () => {
  const area = storage();
  const before = answer(start(), 1);
  assert(storeSession(area, before));
  const same = restoreSession(area, bank, catalog, 35000);
  assert.deepEqual(same, before);
  const expired = restoreSession(area, bank, catalog, 47000);
  assert.equal(expired.phase, 'feedback');
  assert.equal(expired.score, 50);
  assert.deepEqual(restoreSession(area, bank, catalog, 47000), expired);
  assert(storeSession(area, null));
  assert.equal(restoreSession(area, bank, catalog, 47000), null);
});

test('Session replay rejects malformed snapshots and tampered actions', () => {
  const area = storage();
  for (const example of [
    '{',
    JSON.stringify({ level: 'invalid', mode: 'timed', started: 100, ids, events: [] }),
    JSON.stringify({ level: 'junior', mode: 'timed', started: 100, events: [] }),
    JSON.stringify({ level: 'junior', mode: 'timed', started: 100, ids, events: [{ type: 'next', at: 102 }] }),
    JSON.stringify({ level: 'junior', mode: 'timed', started: 100, ids, events: [{ type: 'answer', at: 2000 }] }),
  ]) {
    area.setItem(sessionKey, example);
    assert.equal(restoreSession(area, bank, catalog, 1000), null);
  }
});
