import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS } from '../../src/content/index.ts';
import { nextStep } from '../../src/progress/status.ts';
import { EMPTY_PROGRESS, type Progress } from '../../src/progress/types.ts';
import { levelProgressOf } from '../../src/worlds/progress.ts';

const pictureOf = (progress: Progress) => levelProgressOf(progress, nextStep(progress));
const readAll = (level: number) => Object.fromEntries(LEVELS[level].lessons.map(({ id }) => [id, 1 as const]));

test('at the start, the first level is the current one and nothing is built', () => {
  const [first, ...others] = pictureOf(EMPTY_PROGRESS);
  assert.equal(first.state, 'current');
  assert.equal(first.next, 0);
  assert.ok(others.every(({ state, isRead, isBuilt }) => state === 'later' && !isRead.includes(true) && !isBuilt));
});

test('a level is learned after its lessons and quiz, and shows what was built', () => {
  const [first, second] = pictureOf({
    ...EMPTY_PROGRESS,
    readLessons: { ...readAll(0), [LEVELS[1].lessons[0].id]: 1 },
    levelScores: { [LEVELS[0].id]: { best: 9, times: 1 } },
    projects: { [LEVELS[0].id]: { isDone: true, changedAt: 1 } },
  });
  assert.equal(first.state, 'learned');
  assert.equal(first.isBuilt, true);
  assert.equal(second.state, 'current');
  assert.equal(second.next, 1);
  assert.deepEqual(second.isRead, [true, false, false, false, false]);
});
