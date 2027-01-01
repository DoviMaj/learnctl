// When the vans of one step drive. No drawing in here.
import type { AnimationMove } from '../../content/types.ts';
import type { ScheduledMove } from '../../motion/schedule.ts';
import type { Scene } from '../../worlds/world.ts';

/** A road is longer than a line of a flat animation. */
const DRIVE_MS = 1400;
const PAUSE_BETWEEN_DRIVES_MS = 50;

const driveMsOf = ({ driveMs = {} }: Scene, { from, to }: AnimationMove) =>
  driveMs[`${from}>${to}`] ?? driveMs[`${to}>${from}`] ?? DRIVE_MS;

/** One van after the other, so that you can follow each of them. */
export function scheduleDrives(scene: Scene, moves: AnimationMove[]) {
  let end = 0;
  const scheduled = moves.map((move): ScheduledMove => {
    const moveMs = driveMsOf(scene, move);
    const start = end === 0 ? 0 : end + PAUSE_BETWEEN_DRIVES_MS;
    end = start + moveMs;
    return { move, start, moveMs };
  });
  return { moves: scheduled, end };
}
