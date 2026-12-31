import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PATHS } from '../../src/content/index.ts';
import type { Animation } from '../../src/content/types.ts';
import {
  centreOf,
  chapterAt,
  leavingCells,
  nodeTop,
  pictureAt,
  readPlace,
  sceneFrame,
} from '../../src/motion/stage.ts';

const animation: Animation = {
  nodes: { hash: { label: 'Hash', x: 20, y: 50 }, late: { label: 'Late', x: 80, y: 50 } },
  model: {
    world: 'computer',
    rows: {
      slots: { piece: 'slot', at: [0, 0], cells: ['a', '', '', ''] },
      other: { piece: 'slot', at: [0, 3], cells: [''] },
    },
  },
  frames: [
    {
      caption: 'One',
      moves: [],
      states: { hash: { text: 'ready' } },
      rows: { slots: { cells: { 1: 'b' }, tones: { 1: 'marked' }, pointers: { top: 1 } } },
    },
    {
      caption: 'Two',
      moves: [
        { from: 'slots[0]', to: 'other[0]', label: 'a' },
        { from: 'slots[1]', to: 'other[0]', label: 'b?' },
      ],
      states: {},
      appear: ['late'],
      rows: { slots: { cells: { 0: '' }, pointers: { top: 2 } }, other: { cells: { 0: 'a' } } },
    },
    { caption: 'Three', moves: [], states: {}, vanish: ['late'], rows: { slots: { pointers: { top: null } } } },
  ],
};

test('a place is a node, a row or one cell of a row', () => {
  assert.deepEqual(readPlace('slots[12]'), { name: 'slots', cell: 12 });
  assert.deepEqual(readPlace('hash'), { name: 'hash', cell: undefined });
  assert.deepEqual(centreOf(animation, 'hash'), { x: 20, y: nodeTop(50) });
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

test('a cell shows what it got as soon as that move has landed', () => {
  assert.equal(pictureAt(animation, 1, false, 0).rows.other.cells[0], '');
  const { slots, other } = pictureAt(animation, 1, false, 1).rows;
  assert.deepEqual([slots.cells[0], other.cells[0]], ['a', 'a']);
});

test('a value is on its way only if its cell is empty afterwards', () => {
  assert.deepEqual([...leavingCells(animation, 1)], ['slots[0]']);
  assert.deepEqual([...leavingCells(animation, 0)], []);
  assert.deepEqual([...leavingCells(animation, 1, 0)], [], 'before it starts, it’s still there');
});

const isLateHidden = (frame: number, isSettled: boolean) => pictureAt(animation, frame, isSettled).hidden.has('late');
test('a box comes in when its frame starts, and goes when the moves are done', () => {
  assert.deepEqual([isLateHidden(0, true), isLateHidden(1, false), isLateHidden(1, true)], [true, false, false]);
  assert.deepEqual([isLateHidden(2, false), isLateHidden(2, true)], [false, true]);
});

test('a story that starts over shows nothing of the one before it', () => {
  const again: Animation = {
    nodes: animation.nodes,
    frames: [
      { caption: 'Unsafe', moves: [], states: { hash: { text: 'has it all', tone: 'bad' } } },
      { caption: 'Now safe', moves: [], states: { late: { text: 'checks' } }, startsOver: true },
      { caption: 'Nothing found', moves: [], states: { hash: { text: 'gets nothing' } } },
    ],
  };
  assert.deepEqual(pictureAt(again, 1, false).states, {});
  assert.deepEqual(pictureAt(again, 1, true).states, { late: { text: 'checks' } });
  assert.deepEqual(Object.keys(pictureAt(again, 2, true).states), ['late', 'hash']);
});

test('a scene has only the rows that are seen until it is built again', () => {
  const [first, second, third] = animation.frames;
  const built: Animation = {
    ...animation,
    frames: [first, { ...second, appear: ['other'], vanish: ['slots'] }, { ...third, places: {} }],
  };
  assert.deepEqual(chapterAt(built, 0), { first: 0, names: ['slots', 'other'] });
  assert.deepEqual(chapterAt(built, 1), chapterAt(built, 0));
  assert.deepEqual(chapterAt(built, 2), { first: 2, names: ['other'] });
});

const frameWith = (more: object) => ({ caption: '', moves: [], states: {}, ...more });
test('a scene that only fits what is left is built as soon as the frame before is done', () => {
  const frames = [frameWith({}), frameWith({ places: {} }), frameWith({ places: {}, appear: ['other'] })];
  const built: Animation = { ...animation, frames };
  assert.equal(sceneFrame(built, 0, false), 0);
  assert.equal(sceneFrame(built, 0, true), 1);
  assert.equal(sceneFrame(built, 1, true), 1, 'what is new comes with its own frame');
  assert.equal(sceneFrame(built, 2, true), 2);
});

test('the icons of the first row keep clear of the upper edge', () => {
  // On a laptop, half an icon is 38 of 420 px
  const min = (38 + 8) / 4.2;
  for (const shown of PATHS.flatMap(({ animations }) => Object.values(animations))) {
    if (shown.model) continue;
    for (const { label, y } of Object.values(shown.nodes)) {
      assert.ok(nodeTop(y) >= min, `${label} at ${y}`);
    }
  }
});
