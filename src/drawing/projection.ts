// The angle of every drawing: no perspective, x goes right and down, y goes left and down, z goes up.
// Drawings are made in units and always at the same size. The viewBox of their picture makes them bigger or smaller.

export type Point = readonly [x: number, y: number, z?: number];

/** Pixels in one unit, before the viewBox scales them. */
export const UNIT = 24;
const HALF_WIDTH = 0.866;
const HALF_HEIGHT = 0.5;

/** How far a circle on the ground reaches to the side and down. */
export const CIRCLE_WIDTH = Math.sqrt(1.5);
export const CIRCLE_HEIGHT = Math.SQRT1_2;

const rounded = (value: number) => Math.round(value * 10) / 10;

/** Where a point is in the picture. */
export function toScreen([x, y, z = 0]: Point) {
  return { left: rounded((x - y) * HALF_WIDTH * UNIT), top: rounded(((x + y) * HALF_HEIGHT - z) * UNIT) };
}

/** The point on the ground at a place of the picture, in units of the screen. */
export function groundAt(left: number, top: number): Point {
  const across = left / HALF_WIDTH;
  return [top + across / 2, top - across / 2];
}

export function polygonPoints(corners: readonly Point[]) {
  return corners
    .map(toScreen)
    .map(({ left, top }) => `${left},${top}`)
    .join(' ');
}

export function linePath(stops: readonly Point[]) {
  const places = stops.map(toScreen).map(({ left, top }) => `${left} ${top}`);
  return `M${places.join('L')}`;
}

/** What a picture shows, in units of the screen: from its left and top edge, how wide and how high. */
export type View = readonly [left: number, top: number, width: number, height: number];
export const viewBoxOf = (view: View) => view.map((value) => rounded(value * UNIT)).join(' ');

/** Where a point is in a picture, as percentages. For labels that stand over the drawing. */
export function placeInView([left, top, width, height]: View, point: Point) {
  const spot = toScreen(point);
  return {
    left: `${(100 * (spot.left / UNIT - left)) / width}%`,
    top: `${(100 * (spot.top / UNIT - top)) / height}%`,
  };
}
