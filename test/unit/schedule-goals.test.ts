import assert from 'node:assert/strict';
import { test } from 'node:test';
import { goalsReached } from '../../src/motion/schedule.ts';

test('a place is reached once everything on its way to it has arrived', () => {
  const moves = [
    { from: 'app', to: 'cache', label: 'question' },
    { from: 'database', to: 'app', label: 'answer' },
    { from: 'app', to: 'cache', label: 'copy' },
  ];
  assert.deepEqual([...goalsReached(moves, 0)], []);
  assert.deepEqual([...goalsReached(moves, 2)], ['app']);
  assert.deepEqual([...goalsReached(moves, 3)], ['cache', 'app']);
});
