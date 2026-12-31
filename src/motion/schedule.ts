// When the moves of one step start and arrive. No drawing in here.
import type { AnimationMove } from '../content/types.ts';
import { lineName } from './flight.ts';

/** After one has arrived, the next one waits this long before it starts. */
const PAUSE_BETWEEN_MOVES_MS = 50;

export interface ScheduledMove {
  move: AnimationMove;
  start: number;
  moveMs: number;
}

/**
 * Moves start together, but one waits for the move before it if it leaves from where that one arrived, or if something
 * is still on its way between the same two places: their labels would lie on top of each other. Content can say it too.
 */
export function scheduleMoves(moves: AnimationMove[], moveMs: number) {
  let start = 0;
  let arrivedAt: string | undefined;
  const busyLines = new Set<string>();
  const scheduled = moves.map((move): ScheduledMove => {
    const line = lineName(move.from, move.to);
    if (move.isAfterLast || arrivedAt === move.from || busyLines.has(line)) {
      start += moveMs + PAUSE_BETWEEN_MOVES_MS;
      busyLines.clear();
    }
    busyLines.add(line);
    arrivedAt = move.to;
    return { move, start, moveMs };
  });
  return { moves: scheduled, end: scheduled.length > 0 ? start + moveMs : 0 };
}

/** The places that already got everything on its way to them, after so many moves of the step have arrived. */
export function goalsReached(moves: AnimationMove[], arrivedCount: number): ReadonlySet<string> {
  const waiting = new Set<string>(moves.slice(arrivedCount).map(({ to }) => to));
  return new Set(moves.slice(0, arrivedCount).flatMap(({ to }) => (waiting.has(to) ? [] : [to])));
}
