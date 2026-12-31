// Carries a crate or a card from place to place in a model. ModelStage has already drawn it, unseen, at 0 0.
import type { Animation, Point } from '../content/types.ts';
import { toPixels, type Fit } from './isometric.ts';
import { cardSpotOf, fitModel, isCrateMove, topOf } from './pieces.ts';

const GLIDE = 'cubic-bezier(.45,0,.3,1)';
const LIFT = 0.8;

const lifted = ([x, y, z]: Required<Point>, height: number): Point => [x, y, z + height];

export function carry(stage: HTMLElement, animation: Animation, frame: number, move: number, durationMs: number) {
  const { model, frames } = animation;
  const cargo = stage.querySelector<SVGGElement>(`[data-move="${move}"]`);
  if (!model || !cargo) return;
  const { from, to } = frames[frame].moves[move];
  const fit: Fit = fitModel(model, { width: stage.clientWidth, height: stage.clientHeight });
  const isCrate = isCrateMove(animation, frame, move);
  const spotOf = isCrate ? topOf : cardSpotOf;
  const [start, end] = [spotOf(model, from), spotOf(model, to)];
  const at = (point: Point) => {
    const { left, top } = toPixels(fit, point);
    return `translate(${left}px,${top}px)`;
  };
  // A crate is there all the time. A card comes out of what sends it, and goes into what gets it.
  const edge = isCrate ? 1 : 0;
  const way = [
    { transform: at(start), opacity: edge },
    { transform: at(lifted(start, LIFT)), opacity: 1, offset: 0.2 },
    { transform: at(lifted(end, LIFT)), opacity: 1, offset: 0.8 },
    { transform: at(end), opacity: edge },
  ];
  cargo.animate(way, { duration: durationMs, easing: GLIDE });
}

export function clearCargo(stage: HTMLElement) {
  for (const cargo of stage.querySelectorAll('[data-move]')) {
    for (const running of cargo.getAnimations()) running.cancel();
  }
}
