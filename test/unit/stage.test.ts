import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Animation } from '../../src/content/types.ts';
import { arrowEnds, centreOf, pictureAt, readPlace } from '../../src/motion/stage.ts';

const animation: Animation = {
  nodes: { hash: { label: 'Hash', x: 20, y: 50 }, late: { label: 'Late', x: 80, y: 50 } },
  rows: { slots: { y: 80, cells: ['a', '', '', ''], cellWidth: 10 }, box: { x: 20, y: 20, cells: ['X'] } },
  frames: [
    {
      caption: 'One',
      moves: [],
      states: { hash: { text: 'ready' } },
      rows: { slots: { cells: { 1: 'b' }, tones: { 1: 'marked' }, pointers: { top: 1 } } },
      arrows: { first: { from: 'box', to: 'slots[0]' } },
    },
    {
      caption: 'Two',
      moves: [],
      states: {},
      appear: ['late'],
      rows: { slots: { cells: { 0: '' }, pointers: { top: 2 } } },
      arrows: { first: { from: 'box', to: 'slots[2]' }, second: { from: 'late', to: 'slots' } },
    },
    {
      caption: 'Three',
      moves: [],
      states: {},
      vanish: ['late'],
      rows: { slots: { pointers: { top: null } } },
      arrows: { first: null },
    },
  ],
};

test('a place is a node, a row or one cell of a row', () => {
  assert.deepEqual(readPlace('slots[12]'), { name: 'slots', cell: 12 });
  assert.deepEqual(readPlace('hash'), { name: 'hash', cell: undefined });
  assert.deepEqual(centreOf(animation, 'slots'), { x: 50, y: 80 });
  assert.deepEqual(centreOf(animation, 'slots[0]'), { x: 35, y: 80 });
  assert.deepEqual(centreOf(animation, 'slots[3]'), { x: 65, y: 80 });
});

test('cells and signs change once the moves of a frame are done, and stay', () => {
  const before = pictureAt(animation, 0, false).rows.slots;
  assert.deepEqual(before, { cells: ['a', '', '', ''], tones: {}, pointers: {} });
  const first = pictureAt(animation, 0, true).rows.slots;
  assert.deepEqual(first, { cells: ['a', 'b', '', ''], tones: { 1: 'marked' }, pointers: { top: 1 } });
  const second = pictureAt(animation, 1, true).rows.slots;
  assert.deepEqual(second, { cells: ['', 'b', '', ''], tones: {}, pointers: { top: 2 } });
  assert.deepEqual(pictureAt(animation, 2, true).rows.slots.pointers, {});
});

test('an arrow is added, turned and removed, and goes with its box', () => {
  assert.deepEqual(pictureAt(animation, 0, false).arrows, {});
  assert.equal(pictureAt(animation, 0, true).arrows.first.to, 'slots[0]');
  assert.equal(pictureAt(animation, 1, true).arrows.first.to, 'slots[2]');
  assert.deepEqual(Object.keys(pictureAt(animation, 1, true).arrows), ['first', 'second']);
  assert.deepEqual(pictureAt(animation, 2, true).arrows, {});
});

const isLateHidden = (frame: number, isSettled: boolean) => pictureAt(animation, frame, isSettled).hidden.has('late');
test('a box comes in when its frame starts, and goes when the moves are done', () => {
  assert.deepEqual([isLateHidden(0, true), isLateHidden(1, false), isLateHidden(1, true)], [true, false, false]);
  assert.deepEqual([isLateHidden(2, false), isLateHidden(2, true)], [false, true]);
});

test('an arrow reaches from edge to edge and points the right way', () => {
  const stage = { width: 400, height: 400 };
  const { start, end, angle } = arrowEnds(animation, { from: 'slots[0]', to: 'slots[3]' }, stage);
  // Cells are 40 pixels wide, with their middles at 140 and 260
  assert.deepEqual([start.x, end.x, angle], [163, 235, 0]);
  const down = arrowEnds(animation, { from: 'box', to: 'slots[0]' }, stage);
  assert.ok(down.start.y > 80 + 20 && down.end.y < 320 - 20, 'it stays outside of both boxes');
});
