// How fast a story goes: how long each step takes, and what shows on the way. All values are here and nowhere else.
// No drawing and no page in here.

/** Calmly reading a sentence, and time to look up from it. */
const READING_MS_PER_LETTER = 65;
const LOOKING_MS = 900;
const MIN_PLAY_MS = 3200;
/** With so much time, things may take longer than they do on their own. */
const PLAY_SLOWNESS = 1.2;
/** One step alone, and its way back, which nobody waits for. */
const STEP_SLOWNESS = 1.1;
const STEP_WITHOUT_MOVES_MS = 500;
const BACK_MS = 650;

/** The part of a step before its rest, from 0 to 1. */
const MOVING_SHARE = 0.7;
/** Parts of the rest: rings and lit lines fade, then nothing changes, then what still stands there leaves. */
const FADED_AT = 0.4;
const LEAVES_AT = 0.75;
/** Step and the voice stop here, in the middle of what holds still. */
const STOPS_AT = 0.5;
export const FADING_MS = 500;
export const LEAVING_MS = 300;

export interface StepPace {
  /** Until everything in the step has arrived, on its own clock. */
  movesMs: number;
  /** With Play. */
  playMs: number;
}

export function paceOf(letters: number, movesMs: number): StepPace {
  const readingMs = LOOKING_MS + letters * READING_MS_PER_LETTER;
  return { movesMs, playMs: Math.max(MIN_PLAY_MS, readingMs, (movesMs * PLAY_SLOWNESS) / MOVING_SHARE) };
}

/** Where a story is: the number of the step, counted from 0, and how much of it is done. 2.5 is the middle of the third. */
export type StoryPlace = number;
export const stepAt = (place: StoryPlace) => Math.floor(place);
export const arrivalOf = (step: number): StoryPlace => step + MOVING_SHARE;
export const stopOf = (step: number): StoryPlace => step + MOVING_SHARE + (1 - MOVING_SHARE) * STOPS_AT;

/** What the clock of a step shows at a place. After movesMs come the fading and the leaving. */
export function clockAt(paces: StepPace[], place: StoryPlace) {
  const step = stepAt(place);
  const { movesMs } = paces[step];
  const share = place - step;
  if (place < arrivalOf(step)) return { step, isArrived: false, ms: (share / MOVING_SHARE) * movesMs };
  const rested = (share - MOVING_SHARE) / (1 - MOVING_SHARE);
  const faded = Math.min(1, rested / FADED_AT);
  const left = Math.max(0, (rested - LEAVES_AT) / (1 - LEAVES_AT));
  return { step, isArrived: true, ms: movesMs + faded * FADING_MS + left * LEAVING_MS };
}

/** How the story goes on: calmly with Play, faster if someone asks for one step. In steps per millisecond. */
export function speedOf(paces: StepPace[], place: StoryPlace, isPlaying: boolean) {
  const { movesMs, playMs } = paces[stepAt(place)];
  return isPlaying ? 1 / playMs : MOVING_SHARE / (movesMs * STEP_SLOWNESS || STEP_WITHOUT_MOVES_MS);
}
/** The way back takes as long, however far it is. */
export const speedBack = (steps: number) => steps / BACK_MS;
