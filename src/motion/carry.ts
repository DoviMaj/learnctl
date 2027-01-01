// Carries something from place to place in a model. ModelStage has already drawn it, unseen, at 0 0.
import type { Animation, AnimationMove, Point } from '../content/types.ts';
import { toPixels } from './isometric.ts';
import { cargoOf, crateSizeOf, routeOf, type Cargo } from './pieces.ts';
import { sceneAt } from './scene.ts';
import { chapterAt, readPlace } from './stage.ts';

const GLIDE = 'cubic-bezier(.45,0,.3,1)';
/** The scene is built again before anything moves in it. */
export const SCENE_MS = 700;
const CRATE_MS = 1300;
const CARD_MS = 1100;
/** A search stops at each cell, so that you can see what it finds there. */
const SEARCH_MS = 2500;
const DURATION: Record<Cargo, number> = { crate: CRATE_MS, card: CARD_MS, search: SEARCH_MS };
const PAUSE_BETWEEN_MOVES_MS = 150;

interface TimedMove {
  move: AnimationMove;
  start: number;
  end: number;
}
/** One thing moves at a time, and nothing before the scene stands. */
export function timeMoves(animation: Animation, frame: number, frameBefore: number) {
  const isNewScene = chapterAt(animation, frame).first !== chapterAt(animation, frameBefore).first;
  let start = isNewScene ? SCENE_MS : 0;
  let end = start;
  const moves = animation.frames[frame].moves.map((move, index): TimedMove => {
    end = start + DURATION[cargoOf(animation, frame, index)];
    const timed = { move, start, end };
    start = end + PAUSE_BETWEEN_MOVES_MS;
    return timed;
  });
  return { moves, end };
}

/** How much of the whole way is behind each stop, from 0 to 1. */
function sharesOf(route: Point[]) {
  let distance = 0;
  const distances = route.map(([x, y, z = 0], index) => {
    const [oldX, oldY, oldZ = 0] = route[Math.max(0, index - 1)];
    distance += Math.hypot(x - oldX, y - oldY, z - oldZ);
    return distance;
  });
  return distances.map((each) => each / (distance || 1));
}

export function carry(stage: HTMLElement, animation: Animation, frame: number, index: number, durationMs: number) {
  const { model, frames } = animation;
  const element = stage.querySelector<SVGGElement>(`[data-move="${index}"]`);
  if (!model || !element) return;
  const move = frames[frame].moves[index];
  const cargo = cargoOf(animation, frame, index);
  const scene = sceneAt(animation, model, frame, { width: stage.clientWidth, height: stage.clientHeight });
  const route = routeOf(scene.model, move, cargo);
  // Lands as big as the crates it comes to
  const [oldWidth, newWidth] = [move.from, move.to].map(
    (place) => crateSizeOf(scene.model.rows[readPlace(place).name]).width,
  );
  const size = cargo === 'crate' ? newWidth / oldWidth : 1;
  const shares = sharesOf(route);
  const at = (stop: number) => {
    const { left, top } = toPixels(scene.fit, route[stop]);
    return `translate(${left}px,${top}px) scale(${1 + (size - 1) * shares[stop]})`;
  };
  const last = route.length - 1;
  const way = route.map((_, stop) => ({ transform: at(stop), offset: shares[stop] }));
  if (cargo === 'crate') {
    element.animate(
      way.map((stop) => ({ ...stop, opacity: 1 })),
      { duration: durationMs, easing: GLIDE },
    );
    return;
  }
  // A card or a search isn't there before and after. A search also stands still at both ends.
  const stillness = cargo === 'search' ? 0.38 : 0.12;
  const between = way.slice(1, -1).map((stop) => ({
    ...stop,
    opacity: 1,
    offset: stillness + stop.offset * (1 - 2 * stillness),
  }));
  element.animate(
    [
      { transform: at(0), opacity: 0, offset: 0 },
      { transform: at(0), opacity: 1, offset: 0.1 },
      { transform: at(0), opacity: 1, offset: stillness, easing: GLIDE },
      ...between,
      { transform: at(last), opacity: 1, offset: 1 - stillness },
      { transform: at(last), opacity: 1, offset: 0.88 },
      // Gone a little before the result shows at the same place
      { transform: at(last), opacity: 0, offset: 0.96 },
      { transform: at(last), opacity: 0, offset: 1 },
    ],
    { duration: durationMs },
  );
}

export function clearCargo(stage: HTMLElement) {
  for (const cargo of stage.querySelectorAll('[data-move]')) {
    for (const running of cargo.getAnimations()) running.cancel();
  }
}
