// What a model looks like as a whole: which rows stand where, how far the board reaches and how big everything is.
import type { Animation, Model, ModelRow, Point } from '../content/types.ts';
import { boundsAround, fitInto, outlineOf, type Bounds, type Fit, type Size } from './isometric.ts';
import { BOARD_HEIGHT, cellSizeOf, footprintOf, heightOf, searchSpaceOf } from './pieces.ts';
import { chapterAt } from './stage.ts';

export interface Scene {
  model: Model;
  bounds: Bounds;
  fit: Fit;
}

const BOARD_MARGIN = 0.5;
const LARGEST_UNIT_PX = 58;
const ROOM_PX = 10;
/** From here on, the signs beside a pile are bigger. styles/model.css has the same number. */
const WIDE_STAGE_PX = 560;
const WIDER_SIDES = 1.45;

const isOnBoard = ({ at: [, , z = 0] }: ModelRow) => z === 0;

function cornersOf(row: ModelRow): Point[] {
  const { x, y, width, depth } = footprintOf(row);
  const top = (row.at[2] ?? 0) + heightOf(row);
  return [
    [x, y, top],
    [x + width, y, top],
    [x, y + depth, top],
  ];
}

/** The rows that are on the stage around this frame, at their places. */
export function modelAt(animation: Animation, model: Model, frame: number): Model {
  const { first, names } = chapterAt(animation, frame);
  const places = Object.assign({}, ...animation.frames.slice(0, first + 1).map((each) => each.places));
  const rows = names.map((name): [string, ModelRow] => [name, { ...model.rows[name], ...places[name] }]);
  return { ...model, rows: Object.fromEntries(rows) };
}

/** As big as it can be with everything that is on the stage around this frame. */
export function sceneAt(animation: Animation, model: Model, frame: number, stage: Size): Scene {
  const built = modelAt(animation, model, frame);
  const rows = Object.values(built.rows);
  const searches = animation.frames[chapterAt(animation, frame).first].moves.filter(({ isSearch }) => isSearch);
  const covered = [
    ...rows.filter(isOnBoard).map(footprintOf),
    ...searches.flatMap((search) => searchSpaceOf(built, search)),
  ];
  const bounds = boundsAround(covered, BOARD_MARGIN);
  const board = outlineOf(bounds);
  const boardBelow = board.map(([x, y]): Point => [x, y, -BOARD_HEIGHT]);
  const room = { top: ROOM_PX, right: ROOM_PX, bottom: ROOM_PX, left: ROOM_PX, ...model.room };
  if (stage.width >= WIDE_STAGE_PX) {
    room.left *= WIDER_SIDES;
    room.right *= WIDER_SIDES;
  }
  return {
    model: built,
    bounds,
    fit: fitInto([...board, ...boardBelow, ...rows.flatMap(cornersOf)], stage, room, LARGEST_UNIT_PX),
  };
}

/** A moment on the way from one scene to the next. share goes from 0 to 1. */
export function between(before: Scene, after: Scene, share: number): Scene {
  const mix = (first: number, second: number) => first + (second - first) * share;
  const rows = Object.entries(after.model.rows).map(([name, row]): [string, ModelRow] => {
    const old = before.model.rows[name];
    if (!old) return [name, row];
    const [x, y, z = 0] = row.at;
    const [oldX, oldY, oldZ = 0] = old.at;
    const [width, depth] = cellSizeOf(row);
    const [oldWidth, oldDepth] = cellSizeOf(old);
    const place = {
      at: [mix(oldX, x), mix(oldY, y), mix(oldZ, z)],
      cellSize: [mix(oldWidth, width), mix(oldDepth, depth)],
    };
    return [name, { ...row, ...(place as Pick<ModelRow, 'at' | 'cellSize'>) }];
  });
  return {
    // What isn't in the next scene is still there while it fades
    model: { ...after.model, rows: { ...before.model.rows, ...Object.fromEntries(rows) } },
    bounds: after.bounds.map((bound, index) => mix(before.bounds[index], bound)) as Bounds,
    fit: {
      unit: mix(before.fit.unit, after.fit.unit),
      left: mix(before.fit.left, after.fit.left),
      top: mix(before.fit.top, after.fit.top),
    },
  };
}
