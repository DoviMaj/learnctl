// One level as a strip of land: five buildings, a road, and a place for the project.
import { OnTop, Box, Line } from '../../drawing/shapes.tsx';
import type { LevelProgress } from '../world.ts';
import { Building, type BuildingName, type Tone } from './buildings.tsx';
import { Drive, Tree } from './street.tsx';

export const LAND = { width: 20, depth: 4, height: 0.6 };
const LANE = 3.35;
const YARD = LAND.width - 3.3;
const VAN_ROUND_SECONDS = 11;

/** By the place of the level and of its lesson. */
const ROWS: BuildingName[][] = [
  ['browser', 'numbers', 'stores', 'cache', 'cdn'],
  ['balancer', 'index', 'queue', 'loop', 'replica'],
  ['gate', 'rack', 'numbers', 'pair', 'gate'],
  ['cdn', 'browser', 'stores', 'pair', 'loop'],
  ['queue', 'balancer', 'replica', 'rack', 'index'],
  ['pair', 'rack', 'gate', 'pair', 'rack'],
  ['numbers', 'browser', 'index', 'stores', 'gate'],
  ['rack', 'pair', 'rack', 'cdn', 'replica'],
  ['tower', 'rack', 'tower', 'pair', 'tower'],
];
const TONES: Tone[][] = [
  ['blue', 'gold', 'teal', 'gold', 'blue'],
  ['blue', 'teal', 'rust', 'gold', 'teal'],
];
export const buildingOf = (level: number, place: number) => ROWS[level % ROWS.length][place];
export const toneOf = (level: number, place: number) => TONES[level % TONES.length][place];
export const buildingLeft = (place: number) => 0.6 + place * 3.25;

function Traffic({ progress: { state, next }, y, z }: { progress: LevelProgress; y: number; z: number }) {
  const lane = y + LANE;
  if (state === 'learned') {
    const way = { from: [0.9, lane, z], to: [LAND.width - 0.9, lane, z], seconds: VAN_ROUND_SECONDS } as const;
    return (
      <>
        <Drive {...way} tone="blue" stillAt={0.25} />
        <Drive {...way} tone="rust" startsAt={VAN_ROUND_SECONDS / 2} stillAt={0.7} />
      </>
    );
  }
  // It brings what the next lesson needs. To the first building it would have no way to drive
  if (state !== 'current' || !next) return null;
  const goal = buildingLeft(next) + 1.2;
  return <Drive tone="gold" from={[0.9, lane, z]} to={[goal, lane, z]} seconds={7} isDelivering stillAt={1} />;
}

interface StripProps {
  progress: LevelProgress;
  /** The place of the level in its path. */
  place: number;
  y: number;
  z: number;
  /** A level that comes later is only drawn as lines. */
  hasOutlines: boolean;
}
export function LevelStrip({ progress, place, y, z, hasOutlines }: StripProps) {
  const { state, isRead, isBuilt } = progress;
  const isOutline = hasOutlines && state === 'later';
  const land = <Box x={0} y={y} z={z - LAND.height} {...LAND} />;
  const buildings = isRead.map((isLearned, lesson) => (
    <Building
      key={lesson}
      name={buildingOf(place, lesson)}
      x={buildingLeft(lesson)}
      y={y + 0.2}
      z={z}
      tone={isLearned ? toneOf(place, lesson) : undefined}
      isOutline={isOutline}
    />
  ));
  if (isOutline) {
    const trees = [1 + (place % 2), 3 + (place % 3)];
    return (
      <>
        <g className="ground is-later">{land}</g>
        {buildings}
        <Building name="yard" x={YARD} y={y + 0.1} z={z} isOutline />
        {trees.map((gap) => (
          <Tree key={gap} x={buildingLeft(gap) - 0.4} y={y + 3.3} z={z} size={0.85} />
        ))}
      </>
    );
  }
  return (
    <>
      <g className={state === 'current' ? 'ground is-current' : 'ground'}>{land}</g>
      <OnTop className="road" x={0} y={y + LANE - 0.6} z={z} width={LAND.width} depth={1.2} />
      <Line
        className="lane"
        stops={[
          [0.3, y + LANE, z],
          [LAND.width - 0.3, y + LANE, z],
        ]}
      />
      {buildings.slice(0, 1)}
      <Tree x={buildingLeft(1) - 0.4} y={y + 0.8} z={z} size={0.85} />
      {buildings.slice(1, 4)}
      <Tree x={buildingLeft(4) - 0.4} y={y + 1.5} z={z} size={0.85} />
      {buildings.slice(4)}
      <Building name={isBuilt ? 'house' : 'yard'} x={YARD} y={y + 0.1} z={z} tone={isBuilt ? 'rust' : undefined} />
      <Traffic progress={progress} y={y} z={z} />
    </>
  );
}
