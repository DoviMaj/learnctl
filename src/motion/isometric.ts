// The angle of all models: no perspective, x goes right and down, y goes left and down, z goes up.
// Everything in here is in units. A model becomes pixels only through its fit: see fitInto().
import type { Point } from '../content/types.ts';

const HALF_WIDTH = 0.866;
const HALF_HEIGHT = 0.5;

/** Where a point of the model is on the screen, before scaling. */
export const project = ([x, y, z = 0]: Point) => ({
  left: (x - y) * HALF_WIDTH,
  top: (x + y) * HALF_HEIGHT - z,
});

/** The middle of the drawing in pixels, and how many pixels one unit has. */
export interface Fit {
  unit: number;
  left: number;
  top: number;
}
export function toPixels({ unit, left, top }: Fit, point: Point) {
  const projected = project(point);
  return { left: left + projected.left * unit, top: top + projected.top * unit };
}

export interface Size {
  width: number;
  height: number;
}
export interface Room {
  top: number;
  right: number;
  bottom: number;
  left: number;
}
/** The biggest scale at which all these points are inside, with this room around them. */
export function fitInto(points: Point[], stage: Size, room: Room, largestUnit: number): Fit {
  const spots = points.map(project);
  const lefts = spots.map(({ left }) => left);
  const tops = spots.map(({ top }) => top);
  const [firstLeft, lastLeft] = [Math.min(...lefts), Math.max(...lefts)];
  const [firstTop, lastTop] = [Math.min(...tops), Math.max(...tops)];
  const width = Math.max(0, stage.width - room.left - room.right);
  const height = Math.max(0, stage.height - room.top - room.bottom);
  const unit = Math.min(largestUnit, width / (lastLeft - firstLeft), height / (lastTop - firstTop));
  return {
    unit,
    left: room.left + width / 2 - ((firstLeft + lastLeft) / 2) * unit,
    top: room.top + height / 2 - ((firstTop + lastTop) / 2) * unit,
  };
}

/** What a piece covers on the ground: from its corner at the back to the one at the front. */
export interface Footprint {
  x: number;
  y: number;
  width: number;
  depth: number;
}
type Side = (x: number, y: number) => number;

/** Cuts off the part of an outline where a side is above 0. */
function cut(outline: Point[], side: Side): Point[] {
  return outline.flatMap((corner, index) => {
    const next = outline[(index + 1) % outline.length];
    const here = side(corner[0], corner[1]);
    const there = side(next[0], next[1]);
    const kept: Point[] = here <= 0 ? [corner] : [];
    if (here > 0 === there > 0) return kept;
    const share = here / (here - there);
    return [...kept, [corner[0] + (next[0] - corner[0]) * share, corner[1] + (next[1] - corner[1]) * share]];
  });
}

/** A board with eight sides, or fewer, that leaves this much free around all pieces. */
export function outlineAround(footprints: Footprint[], margin: number): Point[] {
  const corners = footprints.flatMap(({ x, y, width, depth }) => [
    [x, y],
    [x + width, y],
    [x + width, y + depth],
    [x, y + depth],
  ]);
  const smallest = (side: Side) => Math.min(...corners.map(([x, y]) => side(x, y))) - margin;
  const [firstX, firstY] = [smallest((x) => x), smallest((_, y) => y)];
  const [lastX, lastY] = [-smallest((x) => -x), -smallest((_, y) => -y)];
  const square: Point[] = [
    [firstX, firstY],
    [lastX, firstY],
    [lastX, lastY],
    [firstX, lastY],
  ];
  const slants: Side[] = [(x, y) => x + y, (x, y) => -x - y, (x, y) => x - y, (x, y) => y - x];
  return slants.reduce((outline, slant) => {
    // A slanted side is as far away as the others, measured straight across
    const end = -smallest((x, y) => -slant(x, y)) + margin * (Math.SQRT2 - 1);
    return cut(outline, (x, y) => slant(x, y) - end);
  }, square);
}
