import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arrivalOf, clockAt, paceOf, stopOf } from '../../src/motion/story-pace.ts';
import { Story } from '../../src/motion/story.ts';

const TICK_MS = 16;
const PACES = [paceOf(60, 1400), paceOf(40, 0), paceOf(90, 2850)];
const LAST_STOP = stopOf(2);

function tell({ isStill = false } = {}) {
  const story = new Story(PACES, isStill);
  const pass = (durationMs: number) => {
    for (let elapsed = 0; elapsed < durationMs; elapsed += TICK_MS) story.tick(TICK_MS);
  };
  return { story, pass };
}
const isNear = (first: number, second: number) => Math.abs(first - second) < 0.01;

test('Play leaves time to read the sentence, and more time where more happens', () => {
  assert.ok(paceOf(110, 1400).playMs >= 110 * 60);
  assert.ok(paceOf(20, 6000).playMs > paceOf(20, 1400).playMs);
});

test('results show from the moment all has arrived, and then the picture holds still', () => {
  const arrival = arrivalOf(0);
  assert.equal(clockAt(PACES, arrival / 2).ms, 700);
  assert.equal(clockAt(PACES, arrival / 2).isArrived, false);
  assert.equal(clockAt(PACES, arrival).isArrived, true);
  assert.equal(clockAt(PACES, stopOf(0) - 0.02).ms, clockAt(PACES, stopOf(0) + 0.02).ms);
});

test('it plays from the start to the last step, rests there, and Play starts it over', () => {
  const { story, pass } = tell();
  story.play(700);
  pass(600);
  assert.equal(story.place, 0, 'it waits a moment before it begins');
  pass(PACES[0].playMs + 500);
  assert.equal(story.step, 1);
  pass(PACES[1].playMs + PACES[2].playMs);
  assert.equal(story.place, LAST_STOP);
  assert.equal(story.lead, 'nobody');
  assert.ok(story.isOver);
  story.play();
  pass(TICK_MS);
  assert.equal(story.step, 0);
});

test('Pause keeps the place, and Play goes on from it', () => {
  const { story, pass } = tell();
  story.play();
  pass(PACES[0].playMs + 500);
  story.pause();
  const { place } = story;
  pass(2000);
  assert.equal(story.place, place);
  story.play();
  pass(TICK_MS);
  assert.ok(story.place > place && isNear(story.place, place));
});

test('Step shows the next step and waits, Back returns to the one before, and a pressed sentence shows its own', () => {
  const { story, pass } = tell();
  story.play();
  pass(1000);
  story.next();
  pass(4000);
  assert.equal(story.lead, 'nobody');
  assert.ok(isNear(story.place, stopOf(1)));
  story.back();
  pass(100);
  assert.ok(story.place > stopOf(0) && story.place < stopOf(1), 'it goes back the way it came');
  pass(1000);
  assert.ok(isNear(story.place, stopOf(0)));
  story.show(2);
  assert.equal(story.place, 2);
  pass(5000);
  assert.equal(story.place, LAST_STOP);
  story.next();
  pass(5000);
  assert.equal(story.place, LAST_STOP, 'nothing comes after the last step');
});

test('two quick presses go two steps', () => {
  const { story, pass } = tell();
  story.show(2);
  pass(5000);
  story.back();
  pass(TICK_MS);
  story.back();
  pass(1000);
  assert.ok(isNear(story.place, stopOf(0)));
});

test('the voice goes on in the middle of a step, waits for what moves, and leaves off at the same place', async () => {
  const { story, pass } = tell();
  story.play();
  pass(1000);
  const { place } = story;
  let isTold = false;
  const arrival = story.tell(0, new AbortController().signal).then(() => (isTold = true));
  assert.equal(story.place, place, 'it does not start over');
  await Promise.resolve();
  assert.equal(isTold, false);
  pass(3000);
  await arrival;
  assert.ok(isTold);
  story.release();
  pass(500);
  assert.equal(story.lead, 'nobody');
  assert.equal(story.place, stopOf(0));
});

test('nobody waits for a step that the voice has left', async () => {
  const { story } = tell();
  const stopped = new AbortController();
  const arrival = story.tell(1, stopped.signal);
  stopped.abort();
  await arrival;
  const pausedArrival = story.tell(2, new AbortController().signal);
  story.pause();
  await pausedArrival;
});

test('without motion the last step shows at once, and there is nothing in between', () => {
  const { story, pass } = tell({ isStill: true });
  assert.ok(story.isOver);
  assert.equal(story.step, 2);
  story.show(0);
  pass(TICK_MS);
  assert.equal(story.place, stopOf(0));
  story.next();
  pass(TICK_MS);
  assert.equal(story.place, stopOf(1));
});
