// The pieces of a model: how big they are, and where things stand and move. components/model/ draws them.
// The rules in here keep every word readable: crates of a row can't reach each other, and what moves goes over free
// board. test/browser/model.test.ts watches it at every moment.
import type { Animation, Model, ModelRow, PieceName, Point, StagePlace } from '../content/types.ts';
import type { Footprint } from './isometric.ts';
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
  bit: { size: [1, 1.4], height: 0.26 },
  /** An open place for a crate, such as a slot of an array or a hash table. */
  slot: { size: [1.5, 1.5], height: 0.2, holdsCrates: true },
  /** Crates that wait in line or come in. */
  belt: { size: [1.5, 1.5], height: 0.5, holdsCrates: true },
  /** A screen with one big value, such as a total. */
  display: { size: [2.6, 1.9], height: 0.45 },
  /** One layer of a pile. The first cell is its name, the second what it's doing. */
  slab: { size: [3, 3], height: 1.35, isOneBlock: true },
  /** Nothing but the crate, for one that stands on the board itself. */
  held: { size: [1.5, 1.5], height: 0, holdsCrates: true },
};
export const BOARD_HEIGHT = 0.55;
/** Between two places for crates, as a share of their width. A crate is lower than this gap and its own inset. */
const CRATE_GAP = 0.27;
const CRATE_INSET = 0.12;
const CRATE_HEIGHT = 0.36;
export const INDEX_IN_FRONT = 0.42;
export const INDEX_DEPTH = 0.25;
/** How far in front of a cell a card comes out, and how far behind the next one it goes in. */
const CARD_DISTANCE = 0.45;
/** A card that belongs to a slab moves in front of the pile, where it covers nothing. */
const IN_FRONT_OF_SLAB = 0.75;

/** What the sign of a search takes of the board in front of its lane, so that it doesn't hang over the edge. */
const SEARCH_SIGN_DEPTH = 0.35;

export const cellSizeOf = ({ piece, cellSize }: ModelRow) => cellSize ?? PIECES[piece].size;

/** From the start of one cell to the start of the next. */
function stepOf(row: ModelRow) {
  const [width] = cellSizeOf(row);
  const { isOneBlock, holdsCrates } = PIECES[row.piece];
  if (isOneBlock) return 0;
  return holdsCrates ? width * (1 + CRATE_GAP) : width;
}

/** A crate gets smaller with its cell. */
export function crateSizeOf(row: ModelRow) {
  const [width, depth] = cellSizeOf(row);
  return {
    inset: CRATE_INSET,
    width: width - 2 * CRATE_INSET,
    depth: depth - 2 * CRATE_INSET,
    height: width * CRATE_HEIGHT,
  };
}

export function footprintOf(row: ModelRow): Footprint {
  const [width, depth] = cellSizeOf(row);
  return { x: row.at[0], y: row.at[1], width: width + stepOf(row) * (row.cells.length - 1), depth };
}

/** The corner of a cell at the back. */
export function cornerOf(row: ModelRow, cell: number): Required<Point> {
  const [x, y, z = 0] = row.at;
  return [x + cell * stepOf(row), y, z];
}

/** How high a row reaches, with its crates. */
export function heightOf(row: ModelRow) {
  const { height, holdsCrates } = PIECES[row.piece];
  return height + (holdsCrates ? crateSizeOf(row).height : 0);
}

/** The free lane in front of a row. A crate that stands there covers neither the row nor its indexes. */
export function laneOf(row: ModelRow) {
  const front = row.at[1] + cellSizeOf(row)[1];
  if (!PIECES[row.piece].holdsCrates) return front + CARD_DISTANCE;
  const { depth, height } = crateSizeOf(row);
  return front + INDEX_IN_FRONT + INDEX_DEPTH + height + depth / 2;
}

/**
 * The board that a search needs: the lane it goes along, and as much free board behind the row, so that the row stands
 * in the middle. The part behind is shorter, because the corners of a board are cut off.
 */
export function searchSpaceOf(model: Model, { from, to }: { from: StagePlace; to: StagePlace }): Footprint[] {
  const row = model.rows[readPlace(from).name];
  const { x, y, width, depth } = footprintOf(row);
  const lane = laneOf(row);
  const front = lane + SEARCH_SIGN_DEPTH;
  const free = front - (y + depth + INDEX_IN_FRONT + INDEX_DEPTH);
  const [start, end] = [topOf(model, from)[0], topOf(model, to)[0]];
  return [
    { x: Math.min(start, end), y: front - free, width: Math.abs(end - start), depth: free },
    { x: x + free, y: y - free, width: width - 2 * free, depth: free },
  ];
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

/**
 * A value that leaves its cell moves as the crate it is. A search is a sign with a magnifier. Anything else is a card:
 * something said or returned.
 */
export type Cargo = 'crate' | 'search' | 'card';
export function cargoOf(animation: Animation, frame: number, move: number): Cargo {
  const { from, to, isSearch } = animation.frames[frame].moves[move];
  if (isSearch) return 'search';
  const holdsCrates = (place: StagePlace) => {
    const row = animation.model?.rows[readPlace(place).name];
    return row !== undefined && PIECES[row.piece].holdsCrates;
  };
  return leavingCells(animation, frame).has(from) && holdsCrates(from) && holdsCrates(to) ? 'crate' : 'card';
}

const NEARLY_NOTHING = 0.02;
const isSamePoint = ([x, y, z = 0]: Point, [otherX, otherY, otherZ = 0]: Point) =>
  Math.abs(x - otherX) + Math.abs(y - otherY) + Math.abs(z - otherZ) < NEARLY_NOTHING;

/** Straight lines from stop to stop, over free board: never across the cells of a row. */
export function routeOf(model: Model, { from, to }: { from: StagePlace; to: StagePlace }, cargo: Cargo): Point[] {
  const rowOf = (place: StagePlace) => model.rows[readPlace(place).name];
  const [sender, receiver] = [rowOf(from), rowOf(to)];
  const [start, end] = [topOf(model, from), topOf(model, to)];
  const isInPile = PIECES[sender.piece].isOneBlock && PIECES[receiver.piece].isOneBlock;
  // On the board itself nothing is in the way
  if (isInPile || (sender === receiver && sender.piece === 'held')) return [start, end];
  const isToTheFront = receiver.at[1] > sender.at[1];
  const lane = laneOf(isToTheFront ? sender : receiver);
  const alongLane: Point[] = [
    [start[0], lane, 0],
    [end[0], lane, 0],
  ];
  if (cargo === 'search') return alongLane;
  const behindEnd: Point = [end[0], receiver.at[1] - CARD_DISTANCE, 0];
  const stops = cargo === 'crate' ? [start, ...alongLane, end] : [...alongLane, ...(isToTheFront ? [behindEnd] : [])];
  return stops.filter((stop, index) => index === 0 || !isSamePoint(stop, stops[index - 1]));
}

/** The way of a wire over the board: out at the front of the first piece, into the back of the second. */
export function wayOfWire(model: Model, [from, to]: [StagePlace, StagePlace]): Point[] {
  const [startX, startY] = topOf(model, from);
  const [endX, endY] = topOf(model, to);
  const depthOf = (place: StagePlace) => cellSizeOf(model.rows[readPlace(place).name])[1];
  const start = startY + depthOf(from) / 2;
  const end = endY - depthOf(to) / 2;
  const turn = (start + end) / 2;
  const isStraight = isSamePoint([startX, 0], [endX, 0]);
  const corners: Point[] = [
    [startX, turn],
    [endX, turn],
  ];
  return [[startX, start], ...(isStraight ? [] : corners), [endX, end]];
}
