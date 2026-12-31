import assert from 'node:assert/strict';
import { test } from 'node:test';
import { animations } from '../../src/content/computer-science/animations.ts';
import type { Animation, Model, Point } from '../../src/content/types.ts';
import { fitInto, outlineAround, project, toPixels } from '../../src/motion/isometric.ts';
import {
  fitModel,
  footprintOf,
  footprintsOf,
  isCrateMove,
  rowsFromBack,
  rowsInUse,
  topOf,
  wayOfWire,
} from '../../src/motion/pieces.ts';
import { readPlace } from '../../src/motion/stage.ts';

const NO_ROOM = { top: 0, right: 0, bottom: 0, left: 0 };
const model: Model = {
  world: 'computer',
  rows: {
    front: { piece: 'slot', at: [0, 4], cells: ['', ''] },
    calls: { piece: 'slab', at: [0, 0], cells: ['main', 'waits'] },
    second: { piece: 'slab', at: [0, 0, 1.2], cells: ['sum', 'runs'] },
    back: { piece: 'slot', at: [4, 0], cells: ['a', 'b', 'c'] },
  },
};

test('x goes right and down, y left and down, z up', () => {
  assert.deepEqual(project([1, 0]), { left: 0.866, top: 0.5 });
  assert.deepEqual(project([0, 1]), { left: -0.866, top: 0.5 });
  assert.deepEqual(project([0, 0, 1]), { left: 0, top: -1 });
});

test('a model fills its stage and stays inside, also with room for labels', () => {
  const corners: Point[] = [
    [0, 0],
    [4, 0],
    [4, 4],
    [0, 4],
  ];
  const fit = fitInto(corners, { width: 300, height: 1000 }, { ...NO_ROOM, right: 100 }, 1000);
  const lefts = corners.map((corner) => Math.round(toPixels(fit, corner).left));
  assert.deepEqual([Math.min(...lefts), Math.max(...lefts)], [0, 200]);
  assert.equal(fitInto(corners, { width: 9000, height: 9000 }, NO_ROOM, 50).unit, 50);
});

test('a board goes around all pieces, and its corners are cut off', () => {
  const outline = outlineAround([{ x: 0, y: 0, width: 4, depth: 4 }], 1);
  assert.equal(outline.length, 8);
  for (const [x, y] of outline) assert.ok(x >= -1 && x <= 5 && y >= -1 && y <= 5);
  // A piece in only one corner doesn't make the board bigger than needed
  const slanted = outlineAround(
    [
      { x: 0, y: 0, width: 8, depth: 1 },
      { x: 0, y: 4, width: 1, depth: 1 },
    ],
    0.5,
  );
  assert.ok(slanted.every(([x, y]) => x + y < 10));
});

test('a cell of a row and a layer of a pile have their own places', () => {
  const [x, y] = topOf(model, 'back[1]');
  assert.deepEqual([x.toFixed(2), y.toFixed(2)], ['6.10', '0.70']);
  assert.equal(footprintOf(model.rows.back).width, 1.4 * 3);
  assert.equal(footprintOf(model.rows.calls).width, 3, 'a slab is one block, whatever its cells say');
  const [first, second] = [topOf(model, 'calls[1]'), topOf(model, 'second[1]')];
  assert.ok(second[2] > first[2] && first[0] === second[0] && first[1] === second[1]);
});

test('what stands in front or higher is drawn later', () => {
  assert.deepEqual(
    rowsFromBack(model).map(([name]) => name),
    ['calls', 'back', 'second', 'front'],
  );
});

test('a wire goes straight, or turns between the rows', () => {
  assert.equal(wayOfWire(animations['cs-binary'].model as Model, ['worth[3]', 'bits[3]']).length, 2);
  assert.equal(wayOfWire(model, ['back[0]', 'front[0]']).length, 4);
});

const collisions = animations['cs-collisions'];
test('a value that moves to another place is a crate, and a question about it is a card', () => {
  assert.equal(isCrateMove(collisions, 0, 0), true);
  assert.equal(isCrateMove(collisions, 2, 0), false);
  assert.deepEqual([...rowsInUse(collisions, 2)], ['small']);
});

const placesOf = ({ model: built, frames }: Animation) => [
  ...frames.flatMap(({ moves }) => moves.flatMap(({ from, to }) => [from, to])),
  ...(built?.wires?.flat() ?? []),
];
test('every place in a model exists, and nothing stands in something else', () => {
  for (const [name, animation] of Object.entries(animations)) {
    const { model: built } = animation;
    assert.ok(built, `${name} is a model`);
    for (const place of placesOf(animation)) {
      const { name: row, cell = 0 } = readPlace(place);
      assert.ok(built.rows[row]?.cells[cell] !== undefined, `${name}: ${place}`);
    }
    for (const frame of animation.frames) {
      const named = [...Object.keys(frame.rows ?? {}), ...(frame.appear ?? []), ...(frame.vanish ?? [])];
      for (const row of named) assert.ok(built.rows[row], `${name}: ${row}`);
    }
  }
});

test('a model of a phone is big enough to read', () => {
  const phone = { width: 322, height: 310 };
  for (const [name, { model: built }] of Object.entries(animations)) {
    assert.ok(built);
    const { unit } = fitModel(built, phone);
    assert.ok(unit >= 23, `${name} has only ${unit} pixels for a unit`);
    assert.ok(footprintsOf(built).length > 0);
  }
});
