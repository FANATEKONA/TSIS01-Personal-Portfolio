import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, recentTurns, restore, save, historyTtl, serviceOrigin } from '../../site/assets/js/terminal/core.js';
import { labels } from '../../site/assets/js/terminal/copy.js';

test('command parsing handles exact identifiers, whitespace and natural questions', () => {
  assert.deepEqual(parse('  HELP  '), { command: 'help' });
  assert.deepEqual(parse('projects in Python'), { text: 'projects in Python' });
  assert.deepEqual(parse('Білімі туралы айтыңыз'), { text: 'Білімі туралы айтыңыз' });
  assert.deepEqual(parse(' '), { error: 'empty_input' });
  assert.deepEqual(parse('🙂'.repeat(1001)), { error: 'too_large' });
  assert.equal(parse('🙂'.repeat(1000)).text.length, 2000);
});
test('recent context includes two successful pairs and excludes local commands', () => {
  const answer = letter => ({ kind: 'assistant', question: letter, text: letter.toUpperCase() });
  const messages = recentTurns([answer('a'), { kind: 'local', text: 'help' }, answer('b'), answer('c')], 'next');
  assert.deepEqual(messages.map(x => x.text), ['b', 'B', 'c', 'C', 'next']);
  const huge = recentTurns([answer('🙂'.repeat(1000)), answer('🙂'.repeat(1000))], '🙂'.repeat(1000));
  assert.equal(huge.length, 1);
});
test('session is bounded, expires, strips unknown properties and clears', () => {
  const items = new Map();
  const storage = { setItem: (k,v) => items.set(k,v), getItem: k => items.get(k), removeItem: k => items.delete(k) };
  const history = Array.from({ length: 48 }, () => ({ kind: 'user', text: 'a', hiddenValue: 'private-test-only' }));
  assert.equal(save(storage, history, 0).length, 36);
  assert.equal(restore(storage, 15).lines.length, 36);
  assert(![...items.values()][0].includes('private-test-only'));
  assert.deepEqual(restore(storage, historyTtl).lines, []);
  assert.equal(items.size, 0);
  assert.deepEqual(save(undefined, history, 0).length, 36);
});
test('endpoint configuration requires an exact HTTPS origin outside loopback', () => {
  const loc = { origin: 'https://example.test' };
  assert.equal(serviceOrigin(loc), '');
  assert.equal(serviceOrigin(loc, 'http://example.test'), '');
  assert.equal(serviceOrigin(loc, 'https://example.test/anything'), '');
  assert.equal(serviceOrigin(loc, 'https://example.test'), 'https://example.test');
  assert.equal(serviceOrigin({ origin:'http://example.test' }, 'https://example.test'), '');
  assert.equal(serviceOrigin({ origin:'http://127.0.0.1:4176' }), 'http://127.0.0.1:8787');
});
test('all locales define the same copy and error keys', () => {
  for (const copy of Object.values(labels)) {
    assert.deepEqual(Object.keys(copy), Object.keys(labels.en));
    assert.deepEqual(Object.keys(copy.errors), Object.keys(labels.en.errors));
  }
});
