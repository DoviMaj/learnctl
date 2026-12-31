// What an animation shows after each frame, and where its nodes stand. No drawing in here.
import type { Animation, CellTone, NodeState, StagePlace } from '../content/types.ts';

/** Nodes have a name under them, so they stand a little higher than their place says. */
export const nodeTop = (y: number) => y * 0.91 - 2.5;

/** The middle of a node, as percentages of the stage. */
export const centreOf = ({ nodes }: Animation, name: string) => ({ x: nodes[name].x, y: nodeTop(nodes[name].y) });

/** "slots[2]" is cell 2 of the row slots. A name without a number is a node or a whole row. */
export function readPlace(place: StagePlace) {
  const [, name, cell] = /^(.+?)(?:\[(\d+)\])?$/.exec(place) ?? ['', place];
  return { name, cell: cell === undefined ? undefined : Number(cell) };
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

function rowAfter({ model, frames }: Animation, name: string, settled: number): ShownRow {
  const cells = [...(model?.rows[name].cells ?? [])];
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

const NOTHING: ReadonlySet<string> = new Set();

/**
 * What stands on the stage during a frame: with its results once the moves are done, before that without.
 * A row in landed has already got everything that was on its way to it, so it shows its result earlier.
 */
export function pictureAt(animation: Animation, frame: number, isSettled: boolean, landed = NOTHING): Picture {
  const settled = isSettled ? frame : frame - 1;
  const tellsAgainFrom = animation.frames.findLastIndex(({ startsOver }, index) => startsOver && index <= frame);
  const done = animation.frames.slice(Math.max(0, tellsAgainFrom), settled + 1);
  const names = Object.keys(animation.model?.rows ?? {});
  const rows = names.map((name) => [name, rowAfter(animation, name, landed.has(name) ? frame : settled)]);
  return {
    states: Object.assign({}, ...done.map(({ states }) => states)),
    rows: Object.fromEntries(rows),
    hidden: hiddenAt(animation, frame, settled),
  };
}

/** Cells that are empty after a frame because their value goes somewhere else. It's on its way, so it isn't there. */
export function leavingCells({ frames }: Animation, frame: number): Set<StagePlace> {
  const { moves, rows } = frames[frame];
  const isEmptied = (place: StagePlace) => {
    const { name, cell = 0 } = readPlace(place);
    return rows?.[name]?.cells?.[cell] === '';
  };
  return new Set(moves.map(({ from }) => from).filter(isEmptied));
}
