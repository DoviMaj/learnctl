import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  arrivalOf,
  clockAt,
  followScroll,
  marksOf,
  paceOf,
  passedAt,
  placeAtScroll,
  scrollAtPlace,
  stopOf,
} from '../../src/motion/story-pace.ts';
import { Story, type StoryPage } from '../../src/motion/story.ts';

const TICK_MS = 16;
const PACES = [paceOf(60, 1400), paceOf(40, 0), paceOf(90, 2850)];
const MARKS = [0, 400, 700, 1300];

function tell({ isStill = false, hasRoom = true } = {}) {
  let scroll = 0;
  let now = 0;
  const page: StoryPage = {
    marks: () => (hasRoom ? MARKS : null),
    scroll: () => scroll,
    scrollTo: (to) => (scroll = Math.round(to)),
  };
  const story = new Story(PACES, page, isStill, () => now);
  const pass = (durationMs: number) => {
    for (let elapsed = 0; elapsed < durationMs; elapsed += TICK_MS) {
      now += TICK_MS;
      story.tick(TICK_MS);
    }
  };
  return { story, pass, scroll: () => scroll, scrollBy: (distance: number) => (scroll += distance) };
}

test('a step is about one swipe long, longer with more to see or to read, and has a rest', () => {
  for (const { distance, movingShare } of PACES) {
    assert.ok(distance >= 250 && distance <= 600, `${distance} px`);
    assert.ok(movingShare > 0.5 && movingShare < 0.9);
  }
  assert.ok(paceOf(60, 2850).distance > paceOf(60, 1400).distance);
  assert.ok(paceOf(110, 1400).distance > paceOf(60, 1400).distance);
  assert.ok(paceOf(110, 1400).playMs >= 110 * 60, 'Play leaves time to read');
});

test('a scroll position is a place in the story, and the other way round', () => {
  assert.deepEqual(marksOf([450, 850, 1150, 1750], 450, 5000), MARKS);
  assert.deepEqual(marksOf([600, 850, 1150, 1750], 450, 900), [0, 400, 700, 900], 'the page ends earlier');
  assert.equal(placeAtScroll(MARKS, -30), 0);
  assert.equal(placeAtScroll(MARKS, 550), 1.5);
  assert.equal(Math.floor(placeAtScroll(MARKS, 9000)), 2);
  for (const scroll of [0, 130, 400, 699, 1200]) {
    assert.ok(Math.abs(scrollAtPlace(MARKS, placeAtScroll(MARKS, scroll)) - scroll) < 0.01);
  }
});

test('results show from the moment all has arrived, and then the picture holds still', () => {
  const arrival = arrivalOf(PACES, 0);
  assert.equal(clockAt(PACES, arrival / 2).ms, 700);
  assert.equal(clockAt(PACES, arrival / 2).isArrived, false);
  assert.equal(clockAt(PACES, arrival).isArrived, true);
  const stop = stopOf(PACES, 0);
  assert.equal(clockAt(PACES, stop - 0.02).ms, clockAt(PACES, stop + 0.02).ms);
});

test('a sentence hardly moves while its step does, then makes way, and the last one stays', () => {
  const passed = [0, arrivalOf(PACES, 0), 0.999].map((place) => passedAt(PACES, place));
  assert.equal(passed[0], 0);
  assert.ok(passed[1] < 0.25);
  assert.ok(passed[2] > 0.98);
  assert.equal(passedAt(PACES, 2.9), 0);
});

test('the keyboard on a sentence takes page and story there', () => {
  const { story, pass, scroll } = tell();
  story.reach(2);
  pass(300);
  assert.equal(story.step, 2);
  assert.ok(scroll() >= 700 && scroll() < 720);
});

test('a fast flick leaves the scene close behind, in both directions', () => {
  assert.ok(3000 - followScroll(0, 3000, TICK_MS) <= 80);
  assert.ok(followScroll(3000, 0, TICK_MS) <= 80);
  const { story, pass, scrollBy } = tell();
  scrollBy(1000);
  pass(TICK_MS);
  assert.equal(story.step, 2);
  scrollBy(-900);
  pass(600);
  assert.ok(Math.abs(story.place - 0.25) < 0.01);
});

test('Play takes the page along, and a touch gives it back at the same place', () => {
  const { story, pass, scroll, scrollBy } = tell();
  story.play();
  pass(PACES[0].playMs + 1500);
  assert.equal(story.step, 1);
  assert.ok(scroll() > 400);
  const { place } = story;
  story.touch();
  assert.equal(story.lead, 'hand');
  pass(500);
  assert.ok(Math.abs(story.place - place) < 0.1);
  scrollBy(100);
  pass(500);
  assert.ok(story.place > place + 0.2);
});

test('scrolling with the scrollbar ends Play too', () => {
  const { story, pass, scrollBy } = tell();
  story.play();
  pass(1000);
  scrollBy(300);
  pass(50);
  assert.equal(story.lead, 'hand');
});

test('Step shows the next step and waits, and Back returns to the one before', () => {
  const { story, pass, scroll } = tell();
  story.next();
  pass(4000);
  assert.ok(Math.abs(story.place - stopOf(PACES, 0)) < 0.01, 'the first step comes first');
  story.next();
  pass(4000);
  assert.equal(story.lead, 'hand');
  assert.ok(Math.abs(story.place - stopOf(PACES, 1)) < 0.01);
  assert.ok(scroll() > 400 && scroll() < 700);
  story.back();
  pass(2000);
  assert.ok(Math.abs(story.place - stopOf(PACES, 0)) < 0.01);
});

test('the voice goes on in the middle of a step, waits for what moves, and leaves off at the same place', async () => {
  const { story, pass, scrollBy } = tell();
  scrollBy(100);
  pass(500);
  assert.ok(Math.abs(story.place - 0.25) < 0.01);
  let isTold = false;
  const arrival = story.tell(0, new AbortController().signal).then(() => (isTold = true));
  assert.ok(Math.abs(story.place - 0.25) < 0.01, 'it does not start over');
  pass(3000);
  await arrival;
  assert.ok(isTold);
  story.release();
  const { place } = story;
  pass(500);
  assert.equal(story.lead, 'hand');
  assert.ok(Math.abs(story.place - place) < 0.02);
});

test('who scrolls while the voice reads is left alone', () => {
  const { story, pass, scroll, scrollBy } = tell();
  void story.tell(0, new AbortController().signal);
  pass(500);
  story.touch();
  scrollBy(900);
  const there = scroll();
  pass(500);
  assert.equal(scroll(), there);
  assert.equal(story.step, 0);
  void story.tell(1, new AbortController().signal);
  pass(300);
  assert.equal(scroll(), there, 'not pulled back at once');
  pass(3000);
  void story.tell(2, new AbortController().signal);
  pass(6000);
  assert.ok(scroll() > 700);
});

test('without motion there is nothing in between, and without room the page stays where it is', () => {
  const still = tell({ isStill: true });
  still.story.next();
  still.pass(TICK_MS);
  assert.equal(still.story.place, stopOf(PACES, 1));
  assert.equal(still.scroll() >= 400, true);
  const narrow = tell({ hasRoom: false });
  narrow.story.show(1);
  narrow.pass(3000);
  assert.equal(narrow.story.step, 1);
  assert.equal(narrow.scroll(), 0);
});
