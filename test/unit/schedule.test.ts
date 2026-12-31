import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PATHS } from '../../src/content/index.ts';
import type { AnimationMove } from '../../src/content/types.ts';
import { lineName } from '../../src/motion/flight.ts';
import { scheduleMoves } from '../../src/motion/schedule.ts';

const MOVE_MS = 1000;
const send = (from: string, to: string): AnimationMove => ({ from, to, label: 'x' });
const startsOf = (...moves: AnimationMove[]) => scheduleMoves(moves, MOVE_MS).moves.map(({ start }) => start);

test('moves start together, unless one goes on from where another arrived', () => {
  assert.deepEqual(startsOf(send('a', 'c'), send('b', 'c')), [0, 0]);
  assert.deepEqual(startsOf(send('a', 'b'), send('b', 'c')), [0, 1050]);
  assert.equal(scheduleMoves([], MOVE_MS).end, 0);
});

test('two labels are never between the same two places at the same time', () => {
  assert.deepEqual(startsOf(send('a', 'b'), send('a', 'b'), send('a', 'b')), [0, 1050, 2100]);
  for (const { animations } of PATHS) {
    for (const [name, { frames }] of Object.entries(animations)) {
      for (const [frame, { moves }] of frames.entries()) {
        const taken = scheduleMoves(moves, MOVE_MS).moves.map(
          ({ move, start }) => `${start} ${lineName(move.from, move.to)}`,
        );
        assert.equal(new Set(taken).size, taken.length, `${name}, step ${frame + 1}`);
      }
    }
  }
});
