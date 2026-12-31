import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addressOf, readAddress, type Target } from '../../src/address.ts';
import { BIG_QUIZZES, LEVELS, PATHS } from '../../src/content/index.ts';

const lessonOf = (name: string) => {
  const lesson = LEVELS.flatMap((level) => level.lessons).find((each) => each.name === name);
  assert.ok(lesson);
  return lesson.id;
};

test('addresses say what is open', () => {
  const samples: [Target, string][] = [
    [{ view: 'start', path: 0 }, '#/system-design'],
    [{ view: 'lesson', lesson: lessonOf('CDN'), screen: 1 }, '#/system-design/cdn/2'],
    [{ view: 'project', level: LEVELS[0].id }, '#/system-design/level-1/project'],
    [{ view: 'quiz', about: { kind: 'level', id: LEVELS[0].id }, path: 0 }, '#/system-design/level-1/quiz'],
    [{ view: 'result', about: { kind: 'level', id: LEVELS[0].id }, path: 0 }, '#/system-design/level-1/quiz/result'],
    [{ view: 'quiz', about: { kind: 'big', id: 0 }, path: 0 }, '#/system-design/easy/quiz'],
    [{ view: 'quiz', about: { kind: 'big', id: 3 }, path: 1 }, '#/cybersecurity/final/quiz'],
    [{ view: 'quiz', about: { kind: 'mixed' }, path: 0 }, '#/system-design/mixed-test'],
    [{ view: 'quiz', about: { kind: 'review' }, path: 1 }, '#/cybersecurity/review'],
    [{ view: 'sample', path: 4, sample: 0 }, '#/computer-science/samples/1'],
  ];
  for (const [target, address] of samples) {
    assert.equal(addressOf(target), address);
    assert.deepEqual(readAddress(address), target);
  }
});

test('every screen has an address of its own that leads back to it', () => {
  const targets: Target[] = [
    ...PATHS.map((_, path) => ({ view: 'start', path }) as const),
    ...LEVELS.flatMap((level) => level.lessons).flatMap(({ id }) =>
      [0, 1, 2, 3].map((screen) => ({ view: 'lesson', lesson: id, screen }) as const),
    ),
    ...LEVELS.map(({ id, path }) => ({ view: 'quiz', about: { kind: 'level', id }, path }) as const),
    ...BIG_QUIZZES.map(({ id, path }) => ({ view: 'quiz', about: { kind: 'big', id }, path }) as const),
  ];
  assert.equal(new Set(targets.map(addressOf)).size, targets.length);
  for (const target of targets) assert.deepEqual(readAddress(addressOf(target)), target);
});

test('a lesson without a page is its first page, and unknown addresses are nothing', () => {
  assert.deepEqual(readAddress('#/system-design/cdn'), readAddress('#/system-design/cdn/1'));
  assert.deepEqual(readAddress('#/System-Design/CDN/2/'), readAddress('#/system-design/cdn/2'));
  for (const address of ['', '#', '#/', '#/nothing', '#/system-design/cdn/5', '#/cybersecurity/cdn/1']) {
    assert.equal(readAddress(address), undefined, address);
  }
});
