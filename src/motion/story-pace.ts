// How fast a story goes: how far to scroll for each step, how long Play takes for it, and what shows on the way. All
// values are here and nowhere else. No drawing and no page in here.

/** Scrolling. On a phone, a comfortable swipe is about 350 pixels. */
const PX_PER_MOVING_SECOND = 170;
const PX_PER_LETTER = 3.6;
const MIN_MOVING_PX = 170;
const MAX_MOVING_PX = 460;
/** After everything has arrived: the picture holds still while the next sentence comes near. */
const REST_PX = 110;

/** The sentences stand close together and pass more slowly than the page. While a step moves, its sentence hardly does. */
const PASSED_WHILE_MOVING = 0.18;

/** Play without a voice: calmly reading a sentence, and time to look up from it. */
const READING_MS_PER_LETTER = 65;
const LOOKING_MS = 900;
const MIN_PLAY_MS = 3200;
/** With so much time, things may take longer than they do on their own. */
const PLAY_SLOWNESS = 1.2;
/** One step alone, and its way back, which nobody waits for. */
const STEP_SLOWNESS = 1.1;
const STEP_WITHOUT_MOVES_MS = 500;
const BACK_MS = 650;

/** Parts of the rest: rings and lit lines fade, then nothing changes, then what still stands there leaves. */
const FADED_AT = 0.4;
const LEAVES_AT = 0.75;
/** Step, Play and the voice stop here, where a small scroll in either direction changes nothing. */
const STOPS_AT = 0.5;
export const FADING_MS = 500;
export const LEAVING_MS = 300;

/** The scene is a little behind the finger, so that a mouse wheel doesn't make it jump. Never by more than this. */
const SMOOTHING_MS = 55;
const MAX_LAG_PX = 80;
/** How the page goes along with Play, Step or the voice. */
const PAGE_SMOOTHING_MS = 130;
/** Closer than this, it has arrived. */
const ARRIVED_PX = 0.4;

export interface StepPace {
  /** Until everything in the step has arrived, on its own clock. */
  movesMs: number;
  /** How far to scroll for the step, with its rest. */
  distance: number;
  /** The part of the step before its rest, from 0 to 1. */
  movingShare: number;
  playMs: number;
}

export function paceOf(letters: number, movesMs: number): StepPace {
  const wanted = Math.max((movesMs / 1000) * PX_PER_MOVING_SECOND, letters * PX_PER_LETTER);
  const movingPx = Math.min(MAX_MOVING_PX, Math.max(MIN_MOVING_PX, wanted));
  const distance = Math.round(movingPx + REST_PX);
  const movingShare = movingPx / (movingPx + REST_PX);
  const readingMs = LOOKING_MS + letters * READING_MS_PER_LETTER;
  const playMs = Math.max(MIN_PLAY_MS, readingMs, (movesMs * PLAY_SLOWNESS) / movingShare);
  return { movesMs, distance, movingShare, playMs };
}

/**
 * Where a story is: the number of the step, counted from 0, and how much of its distance is done. 2.5 is the middle of
 * the third step. The last step ends a hair before the next number, so the whole part always names a step.
 */
export type StoryPlace = number;
const HAIR = 1e-6;
export const stepAt = (place: StoryPlace) => Math.floor(place);

export const arrivalOf = (paces: StepPace[], step: number): StoryPlace => step + paces[step].movingShare;
export const stopOf = (paces: StepPace[], step: number): StoryPlace =>
  step + paces[step].movingShare + (1 - paces[step].movingShare) * STOPS_AT;

/** What the clock of a step shows at a place. After movesMs come the fading and the leaving. */
export function clockAt(paces: StepPace[], place: StoryPlace) {
  const step = stepAt(place);
  const { movesMs, movingShare } = paces[step];
  const share = place - step;
  if (share < movingShare) return { step, isArrived: false, ms: (share / movingShare) * movesMs };
  const rested = (share - movingShare) / (1 - movingShare);
  const faded = Math.min(1, rested / FADED_AT);
  const left = Math.max(0, (rested - LEAVES_AT) / (1 - LEAVES_AT));
  return { step, isArrived: true, ms: movesMs + faded * FADING_MS + left * LEAVING_MS };
}

/** How far the sentence of the present step has made way for the next one, from 0 to 1. The last one stays. */
export function passedAt(paces: StepPace[], place: StoryPlace) {
  const step = stepAt(place);
  if (step === paces.length - 1) return 0;
  const { movingShare } = paces[step];
  const share = place - step;
  if (share < movingShare) return (share / movingShare) * PASSED_WHILE_MOVING;
  return PASSED_WHILE_MOVING + ((share - movingShare) / (1 - movingShare)) * (1 - PASSED_WHILE_MOVING);
}

/** How the story goes on by itself: calmly with Play, faster if someone asks for one step. In steps per millisecond. */
export function speedOf(paces: StepPace[], place: StoryPlace, isPlaying: boolean) {
  const { movesMs, movingShare, playMs } = paces[stepAt(place)];
  return isPlaying ? 1 / playMs : movingShare / (movesMs * STEP_SLOWNESS || STEP_WITHOUT_MOVES_MS);
}
/** The way back takes as long, however far it is. */
export const speedBack = (steps: number) => steps / BACK_MS;

const MIN_STEP_PX = 60;
/**
 * The scroll positions where the steps start, and last the one where the story ends.
 * edges: where the stretches of the steps start on the page, and where the last one ends. pin: how high on the screen a sentence
 * stays while it's told. lastScroll: the page doesn't scroll further.
 */
export function marksOf(edges: number[], pin: number, lastScroll: number) {
  const marks = edges.map((edge) => edge - pin);
  // The first swipe moves something at once, although the title of the lesson stands above the story
  marks[0] = 0;
  const end = marks.length - 1;
  marks[end] = Math.max(marks[end - 1] + MIN_STEP_PX, Math.min(marks[end], lastScroll));
  return marks;
}

export function placeAtScroll(marks: number[], scroll: number): StoryPlace {
  const count = marks.length - 1;
  if (scroll >= marks[count]) return count - HAIR;
  const step = Math.max(
    0,
    marks.findLastIndex((mark) => mark <= scroll),
  );
  const share = (scroll - marks[step]) / (marks[step + 1] - marks[step]);
  return step + Math.min(1 - HAIR, Math.max(0, share));
}

export function scrollAtPlace(marks: number[], place: StoryPlace) {
  const step = stepAt(place);
  return marks[step] + (place - step) * (marks[step + 1] - marks[step]);
}

function closer(from: number, to: number, elapsedMs: number, smoothingMs: number) {
  const next = to + (from - to) * Math.exp(-elapsedMs / smoothingMs);
  return Math.abs(to - next) < ARRIVED_PX ? to : next;
}
/** The scroll position that the scene shows, on its way to the real one. */
export function followScroll(shown: number, scroll: number, elapsedMs: number) {
  const near = Math.min(scroll + MAX_LAG_PX, Math.max(scroll - MAX_LAG_PX, shown));
  return closer(near, scroll, elapsedMs, SMOOTHING_MS);
}
/** The scroll position of the page, on its way to where the story is. */
export const followStory = (scroll: number, wanted: number, elapsedMs: number) =>
  closer(scroll, wanted, elapsedMs, PAGE_SMOOTHING_MS);
