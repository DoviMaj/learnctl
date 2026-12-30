// What an animation shows after each frame, and where on the stage it stands. No drawing in here.
import type { Animation, Arrow, CellRow, CellTone, NodeState, StagePlace } from '../content/types.ts';

export const CELL_HEIGHT_PX = 40;
const ICON_SIZE_PX = 52;
const MAX_CELL_WIDTH = 11;
/** How much of the stage a full row takes. */
const MAX_ROW_WIDTH = 92;
const GAP_AT_START_PX = 3;
const GAP_AT_END_PX = 5;

/** Nodes have a name under them, so they stand a little higher than their place says. */
export const nodeTop = (y: number) => y * 0.91 - 2.5;

export const cellWidthOf = ({ cells, cellWidth }: CellRow) =>
  cellWidth ?? Math.min(MAX_CELL_WIDTH, MAX_ROW_WIDTH / cells.length);

/** "slots[2]" is cell 2 of the row slots. A name without a number is a node or a whole row. */
export function readPlace(place: StagePlace) {
  const [, name, cell] = /^(.+?)(?:\[(\d+)\])?$/.exec(place) ?? ['', place];
  return { name, cell: cell === undefined ? undefined : Number(cell) };
}

/** The middle of a node, a row or a cell, as percentages of the stage. */
export function centreOf({ nodes, rows }: Animation, place: StagePlace) {
  const { name, cell } = readPlace(place);
  const row = rows?.[name];
  if (!row) return { x: nodes[name].x, y: nodeTop(nodes[name].y) };
  const { x = 50, y, cells } = row;
  return { x: cell === undefined ? x : x + (cell - (cells.length - 1) / 2) * cellWidthOf(row), y };
}

/** Of the stage, in pixels. */
export interface Size {
  width: number;
  height: number;
}
function boxInPixels(animation: Animation, place: StagePlace, stage: Size) {
  const { name, cell } = readPlace(place);
  const row = animation.rows?.[name];
  const centre = centreOf(animation, place);
  const cellCount = row && cell === undefined ? row.cells.length : 1;
  return {
    x: (centre.x / 100) * stage.width,
    y: (centre.y / 100) * stage.height,
    halfWidth: row ? (cellWidthOf(row) * cellCount * stage.width) / 200 : ICON_SIZE_PX / 2,
    halfHeight: (row ? CELL_HEIGHT_PX : ICON_SIZE_PX) / 2,
  };
}

/** An arrow from the edge of one box to the edge of the other, in pixels. */
export function arrowEnds(animation: Animation, { from, to }: Arrow, stage: Size) {
  const start = boxInPixels(animation, from, stage);
  const end = boxInPixels(animation, to, stage);
  const [width, height] = [end.x - start.x, end.y - start.y];
  const length = Math.hypot(width, height) || 1;
  const wayOut = (box: typeof start) =>
    Math.min(
      width === 0 ? Infinity : (box.halfWidth * length) / Math.abs(width),
      height === 0 ? Infinity : (box.halfHeight * length) / Math.abs(height),
    );
  const pointAt = (distance: number) => ({
    x: start.x + (width / length) * distance,
    y: start.y + (height / length) * distance,
  });
  return {
    start: pointAt(wayOut(start) + GAP_AT_START_PX),
    end: pointAt(length - wayOut(end) - GAP_AT_END_PX),
    angle: (Math.atan2(height, width) * 180) / Math.PI,
  };
}

export interface ShownRow {
  cells: string[];
  tones: Record<number, CellTone>;
  pointers: Record<string, number>;
}
export interface Picture {
  states: Record<string, NodeState>;
  rows: Record<string, ShownRow>;
  arrows: Record<string, Arrow>;
  /** Names of nodes and rows that can't be seen. */
  hidden: Set<string>;
}

const withoutNulls = <T>(values: Record<string, T | null>) =>
  Object.fromEntries(Object.entries(values).filter((entry): entry is [string, T] => entry[1] !== null));

function rowAfter({ rows, frames }: Animation, name: string, settled: number): ShownRow {
  const cells = [...(rows?.[name].cells ?? [])];
  let pointers: Record<string, number | null> = {};
  for (const frame of frames.slice(0, settled + 1)) {
    const change = frame.rows?.[name];
    for (const [cell, text] of Object.entries(change?.cells ?? {})) cells[Number(cell)] = text;
    pointers = { ...pointers, ...change?.pointers };
  }
  return { cells, tones: frames[settled]?.rows?.[name]?.tones ?? {}, pointers: withoutNulls(pointers) };
}

function hiddenAt({ frames }: Animation, frame: number, settled: number) {
  const hidden = new Set(frames.flatMap(({ appear = [] }) => appear));
  frames.forEach(({ appear = [], vanish = [] }, index) => {
    if (index <= frame) for (const name of appear) hidden.delete(name);
    if (index <= settled) for (const name of vanish) hidden.add(name);
  });
  return hidden;
}

/** What stands on the stage during a frame: with its results once the moves are done, before that without. */
export function pictureAt(animation: Animation, frame: number, isSettled: boolean): Picture {
  const settled = isSettled ? frame : frame - 1;
  const done = animation.frames.slice(0, settled + 1);
  const rows = Object.keys(animation.rows ?? {}).map((name) => [name, rowAfter(animation, name, settled)]);
  const hidden = hiddenAt(animation, frame, settled);
  const isShown = (place: StagePlace) => !hidden.has(readPlace(place).name);
  const arrows = withoutNulls<Arrow>(Object.assign({}, ...done.map((each) => each.arrows)));
  return {
    states: Object.assign({}, ...done.map(({ states }) => states)),
    rows: Object.fromEntries(rows),
    // An arrow goes with the box it touches
    arrows: Object.fromEntries(Object.entries(arrows).filter(([, { from, to }]) => isShown(from) && isShown(to))),
    hidden,
  };
}
