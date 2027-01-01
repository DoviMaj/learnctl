// Draws what moves in one step at any moment of it, forwards or backwards: it starts all of it, stops it, and winds it.
import type { Animation } from '../../content/types.ts';
import { clearStage, sendMove } from '../../motion/flight.ts';
import type { ScheduledMove } from '../../motion/schedule.ts';
import { FADING_MS, LEAVING_MS } from '../../motion/story-pace.ts';
import { sceneOf } from '../../worlds/index.ts';
import { clearRoads, drive, wayOf } from '../scene/drive.ts';
import { isGoneAfter } from '../scene/SceneStage.tsx';

interface Wound {
  running: globalThis.Animation;
  /** On the clock of the step. */
  start: number;
}

/** A van that still stands there fades out, because the next step starts without it. */
function leave(stage: HTMLElement, index: number) {
  const parts = stage.querySelectorAll(`[data-van="${index}"], [data-van-name="${index}"]`);
  const timing = { duration: LEAVING_MS, fill: 'forwards' } as const;
  return [...parts].map((part) => part.animate([{ opacity: 1 }, { opacity: 0 }], timing));
}

function startMove(stage: HTMLElement, animation: Animation, frame: number, scheduled: ScheduledMove, index: number) {
  const { move, moveMs } = scheduled;
  const scene = sceneOf(animation);
  const way = scene && wayOf(scene, move.from, move.to);
  if (!way) return sendMove(stage, animation, move);
  const goesIn = isGoneAfter(animation.frames[frame].moves, index);
  return drive(stage, { scene, move: index, way, isLost: move.isLost === true, goesIn, durationMs: moveMs });
}

/** Returns what shows a moment. For another step, unwind and start again. */
export function windStep(stage: HTMLElement, animation: Animation, frame: number, moves: ScheduledMove[], end: number) {
  const { moves: all } = animation.frames[frame];
  const isLast = frame === animation.frames.length - 1;
  const wound = moves.flatMap((scheduled, index): Wound[] => {
    const started = startMove(stage, animation, frame, scheduled, index);
    const isLeaving = sceneOf(animation) && !isLast && !isGoneAfter(all, index);
    return [
      ...started.map((running) => ({ running, start: scheduled.start })),
      ...(isLeaving ? leave(stage, index) : []).map((running) => ({ running, start: end + FADING_MS })),
    ];
  });
  for (const { running } of wound) running.pause();
  return (ms: number) => {
    for (const { running, start } of wound) {
      // Before its time it must have no effect at all: two things can use the same line, one after the other
      if (ms < start) running.cancel();
      else running.currentTime = ms - start;
    }
  };
}

export function unwind(stage: HTMLElement) {
  clearStage(stage);
  clearRoads(stage);
}
