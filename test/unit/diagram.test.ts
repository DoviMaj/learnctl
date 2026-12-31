import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS } from '../../src/content/index.ts';
import { pieceFor } from '../../src/diagram/meanings.ts';
import { readDiagram } from '../../src/diagram/read.ts';

const lessons = LEVELS.flatMap((level) => level.lessons);

test('a diagram is read as rows of parts with arrows', () => {
  const [first, second] = readDiagram('load balancer > old version* < Ana · npm package > check');
  assert.deepEqual(first, [
    { label: 'Load balancer', isMain: false, arrow: undefined },
    { label: 'Old version', isMain: true, arrow: 'on' },
    { label: 'Ana', isMain: false, arrow: 'back' },
  ]);
  assert.deepEqual(
    second.map(({ label }) => label),
    ['npm package', 'Check'],
  );
  assert.equal(readDiagram('Question · answer*').length, 1, 'parts without arrows stand in one row');
});

test('every part of every diagram has a piece', () => {
  const labels = lessons.flatMap(({ diagram }) => readDiagram(diagram).flat()).map(({ label }) => label);
  assert.deepEqual(
    labels.filter((label) => !pieceFor(label)),
    [],
  );
});

/** The same idea twice in one diagram, with other words. */
const SAME_IDEA = [
  ['A holds row 1', 'B holds row 2'],
  ['Waits for row 2', 'Waits for row 1'],
];
const isSameIdea = (first: string, second: string) =>
  first === second || SAME_IDEA.some((pair) => pair.includes(first) && pair.includes(second));

test('no diagram shows two ideas with the same piece', () => {
  const problems = lessons.flatMap(({ name, diagram }) => {
    const labels = readDiagram(diagram)
      .flat()
      .map(({ label }) => label);
    return labels.flatMap((label, index) =>
      labels
        .slice(index + 1)
        .filter((other) => pieceFor(other) === pieceFor(label) && !isSameIdea(label, other))
        .map((other) => `${name}: ${label} and ${other} are both ${pieceFor(label)}`),
    );
  });
  assert.deepEqual(problems, []);
});
