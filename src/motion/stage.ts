// What an animation shows after each frame, and where its nodes stand. No drawing in here.
import type { Animation, CellTone, RowChange, NodeState, StagePlace } from '../content/types.ts';

/** Nodes have a name under them, so the low ones stand higher than their place says. The top ones keep clear of the edge. */
export const nodeTop = (y: number) => y * 0.87 + 1;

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
  const middle = (row.cells.length - 1) / 2;
  return { x: 50 + ((cell ?? middle) - middle) * row.cellWidth, y: row.y };
}

export interface ShownRow {
  cells: string[];
  tones: Record<number, CellTone>;
  pointers: Record<string, number>;
}
export interface Picture {
  states: Record<string, NodeState>;
  rows: Record<string, ShownRow>;
  /** Names of nodes and rows that can't be seen. */
  hidden: Set<string>;
}

const withoutNulls = <T>(values: Record<string, T | null>) =>
  Object.fromEntries(Object.entries(values).filter((entry): entry is [string, T] => entry[1] !== null));

const rowsOf = ({ rows, model }: Animation) => model?.rows ?? rows ?? {};

/** What a move that has already arrived changes in the cell it went to. */
function landIn(row: ShownRow, change: RowChange | undefined, cell: number): ShownRow {
  const text = change?.cells?.[cell];
  const tone = change?.tones?.[cell];
  return {
    ...row,
    cells: row.cells.map((before, index) => (index === cell && text !== undefined ? text : before)),
    tones: tone ? { ...row.tones, [cell]: tone } : row.tones,
  };
}

function rowAfter(animation: Animation, name: string, settled: number): ShownRow {
  const { frames } = animation;
  const cells = [...rowsOf(animation)[name].cells];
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

/**
 * What stands on the stage during a frame: with its results once the moves are done, before that without.
 * In a model, the first moves of a frame can have landed before the others: their cells already show the result.
 */
export function pictureAt(animation: Animation, frame: number, isSettled: boolean, landed = 0): Picture {
  const settled = isSettled ? frame : frame - 1;
  const tellsAgainFrom = animation.frames.findLastIndex(({ startsOver }, index) => startsOver && index <= frame);
  const done = animation.frames.slice(Math.max(0, tellsAgainFrom), settled + 1);
  const names = Object.keys(rowsOf(animation));
  const places = isSettled ? [] : animation.frames[frame].moves.slice(0, landed).map(({ to }) => readPlace(to));
  const change = animation.frames[frame].rows;
  const rows = names.map((name) => {
    const own = places.filter((place) => place.name === name);
    const before = rowAfter(animation, name, settled);
    // A sign that goes does so before anything moves
    for (const [pointer, cell] of Object.entries(change?.[name]?.pointers ?? {})) {
      if (cell === null) delete before.pointers[pointer];
    }
    const row = own.reduce((shown, { cell = 0 }) => landIn(shown, change?.[name], cell), before);
    return [name, row];
  });
  return {
    states: Object.assign({}, ...done.map(({ states }) => states)),
    rows: Object.fromEntries(rows),
    hidden: hiddenAt(animation, frame, settled),
  };
}

/**
 * Rows that can be seen at some time between two frames that build the scene, around this frame. With the frame that
 * built it.
 */
export function chapterAt(animation: Animation, frame: number) {
  const { frames } = animation;
  const isStart = (index: number) => index === 0 || frames[index]?.places !== undefined;
  let first = frame;
  while (!isStart(first)) first--;
  let next = frame + 1;
  while (next < frames.length && !isStart(next)) next++;
  const names = Object.keys(animation.model?.rows ?? {});
  const hiddenOnes = Array.from({ length: next - first }, (_, index) => {
    const each = first + index;
    return hiddenAt(animation, each, each - 1);
  });
  return { first, names: names.filter((name) => hiddenOnes.some((hidden) => !hidden.has(name))) };
}

/**
 * The frame whose scene is on the stage. A scene that brings nothing new, but only fits what is left, is built as soon
 * as the frame before it is done. So a board never keeps the free space of something that has gone.
 */
export function sceneFrame({ frames }: Animation, frame: number, isSettled: boolean) {
  const next = frames[frame + 1];
  const onlyFits = next?.places !== undefined && !next.appear;
  return isSettled && onlyFits ? frame + 1 : frame;
}

/** Cells that are empty after a frame because their value goes somewhere else, with one of its first moves. */
export function leavingCells({ frames }: Animation, frame: number, started = Infinity): Set<StagePlace> {
  const { moves, rows } = frames[frame];
  const isEmptied = (place: StagePlace) => {
    const { name, cell = 0 } = readPlace(place);
    return rows?.[name]?.cells?.[cell] === '';
  };
  return new Set(
    moves
      .slice(0, started)
      .map(({ from }) => from)
      .filter(isEmptied),
  );
}
