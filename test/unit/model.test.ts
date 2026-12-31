import assert from 'node:assert/strict';
import { test } from 'node:test';
import { animations } from '../../src/content/computer-science/animations.ts';
import type { Animation, Model, ModelRow, Point } from '../../src/content/types.ts';
import { boundsAround, fitInto, outlineOf, project, toPixels } from '../../src/motion/isometric.ts';
import {
  cargoOf,
  cornerOf,
  crateSizeOf,
  footprintOf,
  INDEX_DEPTH,
  INDEX_IN_FRONT,
  laneOf,
  PIECES,
  routeOf,
  rowsFromBack,
  rowsInUse,
  topOf,
  wayOfWire,
} from '../../src/motion/pieces.ts';
import { between, modelAt, sceneAt } from '../../src/motion/scene.ts';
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
  const outline = outlineOf(boundsAround([{ x: 0, y: 0, width: 4, depth: 4 }], 1));
  assert.equal(outline.length, 8);
  for (const [x, y] of outline) assert.ok(x >= -1 && x <= 5 && y >= -1 && y <= 5);
  // A piece in only one corner doesn't make the board bigger than needed
  const pieces = [
    { x: 0, y: 0, width: 8, depth: 1 },
    { x: 0, y: 4, width: 1, depth: 1 },
  ];
  const slanted = outlineOf(boundsAround(pieces, 0.5));
  assert.ok(slanted.every(([x, y]) => x + y < 10));
});

test('a cell of a row and a layer of a pile have their own places', () => {
  const [first, , third] = [0, 1, 2].map((cell) => topOf(model, `back[${cell}]`));
  assert.equal(first[1], third[1]);
  assert.ok(Math.abs(footprintOf(model.rows.back).width - (third[0] - first[0] + 1.5)) < 0.001);
  assert.equal(footprintOf(model.rows.calls).width, 3, 'a slab is one block, whatever its cells say');
  const [below, above] = [topOf(model, 'calls[1]'), topOf(model, 'second[1]')];
  assert.ok(above[2] > below[2] && below[0] === above[0] && below[1] === above[1]);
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

test('crates next to each other never touch on the screen, whatever their size', () => {
  for (const width of [0.8, 1, 1.5, 2.2]) {
    const row: ModelRow = { piece: 'slot', at: [0, 0], cells: ['a', 'b'], cellSize: [width, width] };
    const crate = crateSizeOf(row);
    const gap = cornerOf(row, 1)[0] - cornerOf(row, 0)[0] - crate.width;
    // Something as high as h hides what is up to h further back
    assert.ok(gap > crate.height, `cells of ${width}`);
    const laneCrateFrom = laneOf(row) - crate.depth / 2 - crate.height;
    assert.ok(laneCrateFrom > width, 'a crate in the lane hides nothing of the row');
  }
});

const collisions = animations['cs-collisions'];
const collisionsModel = collisions.model as Model;
test('what moves goes around the rows, over free board', () => {
  const built = modelAt(collisions, collisionsModel, 3);
  const lane = laneOf(built.rows.small);
  const route = routeOf(built, collisions.frames[3].moves[0], 'crate');
  assert.deepEqual(
    route.slice(1, -1).map(([, y, z]) => [y, z]),
    [
      [lane, 0],
      [lane, 0],
    ],
  );
  assert.ok(lane < built.rows.large.at[1]);
  const search = routeOf(modelAt(collisions, collisionsModel, 2), collisions.frames[2].moves[0], 'search');
  assert.equal(search.length, 2);
  assert.ok(search.every(([, y]) => y === laneOf(collisionsModel.rows.small)));
});

test('a value that moves to another place is a crate, and a search is not', () => {
  assert.equal(cargoOf(collisions, 0, 0), 'crate');
  assert.equal(cargoOf(collisions, 2, 0), 'search');
  assert.equal(cargoOf(animations['cs-stack'], 2, 0), 'card');
  assert.deepEqual([...rowsInUse(collisions, 2)], ['small']);
});

test('a scene keeps no space for rows that come later, and changes step by step', () => {
  const stage = { width: 322, height: 290 };
  const [first, before, after] = [0, 2, 3].map((frame) => sceneAt(collisions, collisionsModel, frame, stage));
  assert.deepEqual(Object.keys(first.model.rows), ['small', 'lane']);
  assert.deepEqual(Object.keys(before.model.rows), ['small']);
  assert.ok(before.fit.unit > first.fit.unit, 'the space of the new key is used once it has gone in');
  assert.deepEqual(Object.keys(after.model.rows), ['small', 'large']);
  assert.ok(before.fit.unit > after.fit.unit, 'fewer slots are bigger');
  const middle = between(before, after, 0.5);
  assert.deepEqual(middle.model.rows.small.at, [1.5, 0, 0]);
  assert.equal(middle.fit.unit, (before.fit.unit + after.fit.unit) / 2);
});

test('a row that is searched stands in the middle of its board', () => {
  const { bounds, model: built } = sceneAt(collisions, collisionsModel, 2, { width: 322, height: 290 });
  const { y, depth } = footprintOf(built.rows.small);
  const indexes = INDEX_IN_FRONT + INDEX_DEPTH;
  const [, , back, front] = bounds;
  assert.ok(Math.abs(y - back - (front - y - depth - indexes)) < 0.001);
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
      const named = [
        ...Object.keys(frame.rows ?? {}),
        ...(frame.appear ?? []),
        ...(frame.vanish ?? []),
        ...Object.keys(frame.places ?? {}),
      ];
      for (const row of named) assert.ok(built.rows[row], `${name}: ${row}`);
    }
  }
});

test('on a phone every value has room on its piece', () => {
  const phone = { width: 322, height: 290 };
  const SMALLEST_LETTER_PX = 7.5;
  for (const [name, animation] of Object.entries(animations)) {
    assert.ok(animation.model);
    for (const frame of animation.frames.keys()) {
      const { model: built, fit } = sceneAt(animation, animation.model, frame, phone);
      for (const [row, { cells }] of Object.entries(built.rows)) {
        const { piece } = built.rows[row];
        if (PIECES[piece].isOneBlock) continue;
        const { width } = footprintOf({ ...built.rows[row], cells: [''] });
        const depth = footprintOf(built.rows[row]).depth;
        const longest = Math.max(...cells.map((text) => text.length));
        const room = (width + depth) * 0.866 * fit.unit;
        assert.ok(room > longest * SMALLEST_LETTER_PX, `${name}, step ${frame + 1}: ${row}`);
      }
    }
  }
});
