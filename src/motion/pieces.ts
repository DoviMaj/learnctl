// The pieces of a model: how big they are, and where things stand on them. components/model/ draws them.
import type { Animation, Model, ModelRow, PieceName, Point, StagePlace } from '../content/types.ts';
import { fitInto, outlineAround, type Fit, type Footprint, type Size } from './isometric.ts';
import { leavingCells, readPlace } from './stage.ts';

interface Piece {
  /** Width and depth of one cell. */
  size: [width: number, depth: number];
  height: number;
  /** Its values are crates, which can move away and leave an empty place. */
  holdsCrates?: boolean;
  /** All cells are one block, with their texts on a sign next to it. */
  isOneBlock?: boolean;
}
export const PIECES: Record<PieceName, Piece> = {
  /** A flat plate with a word or a number that doesn't change. */
  plate: { size: [1, 1.4], height: 0.22 },
  /** A switch: 1 stands up and is lit, 0 lies flat. */
  bit: { size: [1, 1.4], height: 0.38 },
  /** An open place for a crate, such as a slot of an array or a hash table. */
  slot: { size: [1.4, 1.4], height: 0.25, holdsCrates: true },
  /** Crates that wait in line or come in. */
  belt: { size: [1.6, 1.5], height: 0.6, holdsCrates: true },
  /** A screen with one big value, such as a total. */
  display: { size: [2.6, 1.9], height: 0.45 },
  /** One layer of a pile. The first cell is its name, the second what it's doing. */
  slab: { size: [3, 3], height: 1.35, isOneBlock: true },
  /** Nothing but the crate, for one that waits in the air. */
  held: { size: [1.4, 1.4], height: 0, holdsCrates: true },
};
export const CRATE_HEIGHT = 0.8;
export const BOARD_HEIGHT = 0.55;
export const BOARD_MARGIN = 0.75;
const LARGEST_UNIT_PX = 58;
const ROOM_PX = 10;
const CARD_ABOVE = 0.25;
/** A card that belongs to a slab moves in front of the pile, where it covers nothing. */
const IN_FRONT_OF_SLAB = 0.75;

export const cellSizeOf = ({ piece, cellSize }: ModelRow) => cellSize ?? PIECES[piece].size;

export function footprintOf(row: ModelRow): Footprint {
  const [width, depth] = cellSizeOf(row);
  const blocks = PIECES[row.piece].isOneBlock ? 1 : row.cells.length;
  return { x: row.at[0], y: row.at[1], width: width * blocks, depth };
}

/** The corner of a cell at the back. */
export function cornerOf(row: ModelRow, cell: number): Required<Point> {
  const [x, y, z = 0] = row.at;
  const step = PIECES[row.piece].isOneBlock ? 0 : cellSizeOf(row)[0];
  return [x + cell * step, y, z];
}

/** The middle of the top of a cell, where its crate stands. A row without a cell means its middle. */
export function topOf(model: Model, place: StagePlace): Required<Point> {
  const { name, cell } = readPlace(place);
  const row = model.rows[name];
  const { height, isOneBlock } = PIECES[row.piece];
  const [width, depth] = cellSizeOf(row);
  const [x, y, z] = cornerOf(row, cell ?? (row.cells.length - 1) / 2);
  if (isOneBlock) return [x + width / 2, y + depth + IN_FRONT_OF_SLAB, z + height / 4];
  return [x + width / 2, y + depth / 2, z + height];
}

const isOnBoard = ({ at: [, , z = 0] }: ModelRow) => z === 0;
export const footprintsOf = ({ rows }: Model) => Object.values(rows).filter(isOnBoard).map(footprintOf);

function cornersOf(row: ModelRow): Point[] {
  const { x, y, width, depth } = footprintOf(row);
  const { height, holdsCrates } = PIECES[row.piece];
  const top = (row.at[2] ?? 0) + height + (holdsCrates ? CRATE_HEIGHT : 0);
  return [
    [x, y, top],
    [x + width, y, top],
    [x, y + depth, top],
  ];
}

/** The scale at which the whole model fits on the stage, with everything that comes later. */
export function fitModel(model: Model, stage: Size): Fit {
  const board = outlineAround(footprintsOf(model), BOARD_MARGIN);
  const boardBelow = board.map(([x, y]): Point => [x, y, -BOARD_HEIGHT]);
  const points = [...board, ...boardBelow, ...Object.values(model.rows).flatMap(cornersOf)];
  const room = { top: ROOM_PX, right: ROOM_PX, bottom: ROOM_PX, left: ROOM_PX, ...model.room };
  return fitInto(points, stage, room, LARGEST_UNIT_PX);
}

/** Rows in the order they are drawn: what stands further in front, or higher, comes later. */
export const rowsFromBack = ({ rows }: Model) =>
  Object.entries(rows).toSorted(([, { at: first }], [, { at: second }]) => {
    const isSameLine = first[1] === second[1];
    return isSameLine ? (first[2] ?? 0) - (second[2] ?? 0) : first[1] - second[1];
  });

/** What this frame is about. The other rows step back a little. */
export function rowsInUse({ frames }: Animation, frame: number): Set<string> {
  const { moves, rows = {}, appear = [] } = frames[frame];
  const touched = moves.flatMap(({ from, to }) => [readPlace(from).name, readPlace(to).name]);
  return new Set([...touched, ...Object.keys(rows), ...appear]);
}

/** Where a card stops: above what's there, so that it never covers the value. */
export function cardSpotOf(model: Model, place: StagePlace): Required<Point> {
  const [x, y, z] = topOf(model, place);
  const { holdsCrates } = PIECES[model.rows[readPlace(place).name].piece];
  return [x, y, z + (holdsCrates ? CRATE_HEIGHT : 0) + CARD_ABOVE];
}

/** A value that leaves its cell moves as the crate it is. Anything else is a card: something said or returned. */
export function isCrateMove(animation: Animation, frame: number, move: number) {
  const { from, to } = animation.frames[frame].moves[move];
  const holdsCrates = (place: StagePlace) => {
    const row = animation.model?.rows[readPlace(place).name];
    return row !== undefined && PIECES[row.piece].holdsCrates;
  };
  return leavingCells(animation, frame).has(from) && Boolean(holdsCrates(from) && holdsCrates(to));
}

const roundTo = (value: number) => Math.round(value * 100) / 100;
/** The way of a wire over the board: out at the front of the first piece, into the back of the second. */
export function wayOfWire(model: Model, [from, to]: [StagePlace, StagePlace]): Point[] {
  const [startX, startY] = topOf(model, from);
  const [endX, endY] = topOf(model, to);
  const depthOf = (place: StagePlace) => cellSizeOf(model.rows[readPlace(place).name])[1];
  const start = startY + depthOf(from) / 2;
  const end = endY - depthOf(to) / 2;
  if (roundTo(startX) === roundTo(endX)) {
    return [
      [startX, start],
      [endX, end],
    ];
  }
  const turn = (start + end) / 2;
  return [
    [startX, start],
    [startX, turn],
    [endX, turn],
    [endX, end],
  ];
}
