// Drives a van along its road in a scene, with its name below it. SceneStage has already drawn both at the end of the way.
import { placeInView, toScreen, type Point } from '../../drawing/projection.ts';
import type { Scene } from '../../worlds/world.ts';
import type { Heading } from '../../worlds/town/street.tsx';

const EASE = 'cubic-bezier(.4,0,.35,1)';
/** The point under a van that its name hangs from, lower than its middle. */
const NAME_DROP = -0.9;

/** The way of a move. undefined: the scene has no road between these two. */
export function wayOf({ routes }: Scene, from: string, to: string): Point[] | undefined {
  return routes[`${from}>${to}`] ?? routes[`${to}>${from}`]?.toReversed();
}

export function headingBetween([x1, y1]: Point, [x2, y2]: Point): Heading {
  if (x1 !== x2) return x2 > x1 ? '+x' : '-x';
  return y2 > y1 ? '+y' : '-y';
}
export const headingsOf = (way: Point[]) => way.slice(1).map((stop, index) => headingBetween(way[index], stop));

export const nameSpot = ({ view }: Scene, [x, y, z = 0]: Point) => placeInView(view, [x, y, z + NAME_DROP]);
export const vanSpot = (point: Point) => {
  const { left, top } = toScreen(point);
  return `translate(${left}px, ${top}px)`;
};

/** How much of the way is done at each stop, from 0 to 1. */
function sharesOf(way: Point[]) {
  const lengths = way.slice(1).map(([x, y], index) => Math.hypot(x - way[index][0], y - way[index][1]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let done = 0;
  return [0, ...lengths.map((length) => (done += length) / total)];
}

/** Every stretch has its own drawing of the van. Only the one of the stretch it is on can be seen. */
function turnVan(van: Element, shares: number[], timing: KeyframeAnimationOptions) {
  return [...van.querySelectorAll('[data-stretch]')].map((drawing, stretch) => {
    const isOn = (share: number) => share >= shares[stretch] && share < shares[stretch + 1];
    const keyframes = shares.flatMap((share, index) => {
      const isLast = index === shares.length - 1;
      const isShown = isLast ? stretch === shares.length - 2 : isOn(share);
      return [{ opacity: isShown ? 1 : 0, offset: share, easing: 'steps(1, end)' }];
    });
    return drawing.animate(keyframes, timing);
  });
}

const FADE_SHARE = 0.06;

interface Drive {
  scene: Scene;
  /** The place of the move in its frame. */
  move: number;
  way: Point[];
  isLost: boolean;
  /** Something else leaves from where this one arrives, so it goes in and doesn't wait there. */
  goesIn: boolean;
  durationMs: number;
}
/** Starts everything that belongs to the drive, so all of it can be wound to any moment. */
export function drive(stage: HTMLElement, { scene, move, way, isLost, goesIn, durationMs }: Drive): Animation[] {
  const van = stage.querySelector(`[data-van="${move}"]`);
  const name = stage.querySelector(`[data-van-name="${move}"]`);
  const shares = sharesOf(way);
  const isGone = isLost || goesIn;
  const timing = { duration: durationMs, easing: EASE, fill: 'both' } as const;
  const running = [
    van?.animate(
      way.map((stop, index) => ({ transform: vanSpot(stop), offset: shares[index] })),
      timing,
    ),
    name?.animate(
      way.map((stop, index) => ({ ...nameSpot(scene, stop), offset: shares[index] })),
      timing,
    ),
  ];
  const appearance = [
    { opacity: 0 },
    { opacity: 1, offset: FADE_SHARE },
    { opacity: 1, offset: 1 - 2 * FADE_SHARE },
    { opacity: isGone ? 0 : 1 },
  ];
  for (const element of [van, name]) running.push(element?.animate(appearance, { duration: durationMs, fill: 'both' }));
  if (van) running.push(...turnVan(van, shares, timing));
  return running.filter((each) => each !== undefined);
}

/** Vans that are still on their way stop being shown, because another step is open now. */
export function clearRoads(stage: HTMLElement) {
  for (const moving of stage.querySelectorAll('[data-van], [data-van-name], [data-stretch]')) {
    for (const running of moving.getAnimations()) running.cancel();
  }
}
