import assert from 'node:assert/strict';
import { test } from 'node:test';
import { momentAt } from '../../src/worlds/moment.ts';
import { scheduleDrives } from '../../src/components/scene/timing.ts';
import type { Scene } from '../../src/worlds/world.ts';

test('a node shows its result once everything for it has arrived, the others at the end of the step', () => {
  const moment = momentAt(2, false, new Set(['redis']));
  assert.deepEqual(
    [
      moment.isDone(1),
      moment.isDone(2),
      moment.isDone(2, 'redis'),
      moment.isDone(2, 'node'),
      moment.isDone(3, 'redis'),
    ],
    [true, false, true, false, false],
  );
  assert.equal(momentAt(2, true).isDone(2, 'node'), true);
});

test('vans drive one after the other, and the long road takes longer, also on the way back', () => {
  const scene: Scene = { view: [0, 0, 1, 1], Ground: () => null, nodes: {}, routes: {}, driveMs: { 'near>far': 2000 } };
  const { moves, end } = scheduleDrives(scene, [
    { from: 'far', to: 'near', label: 'data' },
    { from: 'near', to: 'door', label: 'page' },
  ]);
  assert.deepEqual(
    moves.map(({ start, moveMs }) => [start, moveMs]),
    [
      [0, 2000],
      [2050, 1400],
    ],
  );
  assert.equal(end, 3450);
});
