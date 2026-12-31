// The buildings of the town: one for each lesson of system design, and the place for a project.
import type { ReactNode } from 'react';
import { Box, Disc, Drum, Face, OnLeftSide } from '../../drawing/shapes.tsx';

interface Spot {
  x: number;
  y: number;
  z: number;
}
export type BuildingName =
  | 'browser'
  | 'numbers'
  | 'stores'
  | 'cache'
  | 'cdn'
  | 'balancer'
  | 'index'
  | 'queue'
  | 'loop'
  | 'replica'
  | 'rack'
  | 'tower'
  | 'gate'
  | 'pair'
  | 'yard'
  | 'house';

// Things that belong together stand side by side on the screen, so that none hides another: the left one at the front.

function Browser({ x, y, z }: Spot) {
  const front = y + 1.35;
  return (
    <>
      <Box x={x} y={y + 1} z={z} width={2.4} depth={0.35} height={2.1} />
      <OnLeftSide className="is-pale" x={x + 0.15} y={front} z={z + 0.2} width={2.1} height={1.45} />
      <OnLeftSide className="is-dark" x={x + 0.35} y={front} z={z + 0.75} width={0.8} height={0.7} />
      <OnLeftSide className="is-dark" x={x + 1.35} y={front} z={z + 1.2} width={0.7} height={0.18} />
      <OnLeftSide className="is-dark" x={x + 1.35} y={front} z={z + 0.8} width={0.5} height={0.18} />
    </>
  );
}

const Numbers = ({ x, y, z }: Spot) => (
  <>
    <Box x={x} y={y + 0.6} z={z} width={0.65} depth={0.9} height={0.8} />
    <Box x={x + 0.85} y={y + 0.6} z={z} width={0.65} depth={0.9} height={1.5} />
    <Box x={x + 1.7} y={y + 0.6} z={z} width={0.65} depth={0.9} height={2.3} />
  </>
);

const Stores = ({ x, y, z }: Spot) => (
  <>
    <Drum x={x + 0.6} y={y + 1.65} z={z} radius={0.62} height={1.7} />
    {[0, 0.5, 1].map((level) => (
      <Box key={level} x={x + 1.3} y={y + 0.1} z={z + level} width={1.1} depth={1.1} height={0.4} />
    ))}
  </>
);

const LIGHTNING = [
  [1.3, 0.5],
  [0.55, 1.3],
  [1.05, 1.3],
  [0.85, 1.95],
  [1.65, 1.05],
  [1.15, 1.05],
];
const Cache = ({ x, y, z }: Spot) => (
  <>
    <Box x={x} y={y + 0.2} z={z} width={2.2} depth={2} height={0.9} />
    <Face className="is-dark" corners={LIGHTNING.map(([left, front]) => [x + left, y + front, z + 0.9])} />
  </>
);

const Cdn = ({ x, y, z }: Spot) => (
  <>
    <Box x={x + 0.3} y={y + 0.3} z={z} width={1.8} depth={1.8} height={0.4} />
    <Box x={x + 0.95} y={y + 0.95} z={z + 0.4} width={0.5} depth={0.5} height={2.6} />
    <Disc className="is-line" x={x + 1.2} y={y + 1.2} z={z + 3.3} radius={0.5} />
    <Disc className="is-line" x={x + 1.2} y={y + 1.2} z={z + 3.3} radius={0.95} />
    <Disc className="is-top" x={x + 1.2} y={y + 1.2} z={z + 3.25} radius={0.16} />
  </>
);

const Balancer = ({ x, y, z }: Spot) => (
  <>
    <Box x={x} y={y} z={z} width={0.7} depth={2.3} height={0.9} />
    {[0, 0.9, 1.8].map((front) => (
      <Box key={front} x={x + 0.7} y={y + front} z={z} width={1.7} depth={0.5} height={0.45} />
    ))}
  </>
);

/** A cabinet with one drawer open. It stands further back, so that the drawer stays off the road. */
const Index = ({ x, y, z }: Spot) => (
  <>
    <Box x={x} y={y - 0.1} z={z} width={1.6} depth={1.8} height={2} />
    <OnLeftSide className="is-pale" x={x + 0.2} y={y + 1.7} z={z + 1.35} width={1.2} height={0.45} />
    <OnLeftSide className="is-pale" x={x + 0.2} y={y + 1.7} z={z + 0.2} width={1.2} height={0.45} />
    <Box x={x + 0.2} y={y + 1.7} z={z + 0.75} width={1.2} depth={0.8} height={0.45} />
    <OnLeftSide className="is-pale" x={x + 0.55} y={y + 2.5} z={z + 0.88} width={0.5} height={0.18} />
  </>
);

const Queue = ({ x, y, z }: Spot) => (
  <>
    <Box x={x} y={y + 0.7} z={z} width={2.6} depth={1.1} height={0.6} />
    {[0.2, 1, 1.8].map((left) => (
      <Box key={left} x={x + left} y={y + 0.9} z={z + 0.6} width={0.65} depth={0.7} height={0.6} />
    ))}
  </>
);

const Loop = ({ x, y, z }: Spot) => (
  <>
    <Drum x={x + 1.2} y={y + 1.2} z={z} radius={0.95} height={0.5} />
    <Disc className="is-pale" x={x + 1.2} y={y + 1.2} z={z + 0.5} radius={0.72} />
    <Disc className="is-top" x={x + 1.2} y={y + 1.2} z={z + 0.5} radius={0.42} />
    <Box x={x + 1.75} y={y + 1.15} z={z + 0.5} width={0.35} depth={0.35} height={0.35} />
  </>
);

const Replica = ({ x, y, z }: Spot) => (
  <>
    <Drum x={x + 1.8} y={y + 0.6} z={z} radius={0.58} height={1.9} />
    <Drum x={x + 0.6} y={y + 1.7} z={z} radius={0.58} height={1.9} />
  </>
);

/** An office block with a row of windows on each floor. */
function Offices({ x, y, z, floors }: Spot & { floors: number }) {
  const front = y + 1.9;
  return (
    <>
      <Box x={x + 0.2} y={y + 0.2} z={z} width={1.7} depth={1.7} height={0.6 + floors * 0.5} />
      {Array.from({ length: floors }, (_, floor) => z + 0.3 + floor * 0.5).map((height) => (
        <g key={height}>
          <OnLeftSide className="is-dark" x={x + 0.4} y={front} z={height} width={0.9} height={0.2} />
          <OnLeftSide className="is-window" x={x + 1.45} y={front} z={height} width={0.22} height={0.2} />
        </g>
      ))}
    </>
  );
}

const Gate = ({ x, y, z }: Spot) => (
  <>
    <Box x={x} y={y + 0.8} z={z} width={0.5} depth={0.7} height={2} />
    <Box x={x + 1.9} y={y + 0.8} z={z} width={0.5} depth={0.7} height={2} />
    <Box x={x} y={y + 0.8} z={z + 2} width={2.4} depth={0.7} height={0.4} />
  </>
);

const Pair = ({ x, y, z }: Spot) => (
  <>
    <Box x={x + 1.3} y={y} z={z} width={1.1} depth={1.1} height={2.2} />
    <Box x={x} y={y + 1.2} z={z} width={1.1} depth={1.1} height={1.4} />
  </>
);

const POSTS = [
  [0.9, 0.4],
  [2.5, 0.4],
  [0.9, 1.9],
  [2.5, 1.9],
];
/** The place for a project: a crane over a frame. */
const Yard = ({ x, y, z }: Spot) => (
  <>
    <Box x={x} y={y + 0.1} z={z} width={3} depth={2.3} height={0.2} />
    {POSTS.map(([left, front]) => (
      <Box key={`${left} ${front}`} x={x + left} y={y + front} z={z + 0.2} width={0.14} depth={0.14} height={1.5} />
    ))}
    <Box x={x + 0.9} y={y + 0.4} z={z + 1.7} width={1.74} depth={1.64} height={0.14} />
    <Box x={x + 0.2} y={y + 1} z={z + 0.2} width={0.3} depth={0.3} height={3} />
    <Box x={x + 0.2} y={y + 1} z={z + 3.2} width={2.4} depth={0.3} height={0.25} />
  </>
);

/** What the yard becomes once the project is done. */
function House({ x, y, z }: Spot) {
  const [eaves, ridge, front] = [z + 1.7, z + 2.7, y + 2.2];
  return (
    <>
      <Box x={x} y={y + 0.1} z={z} width={3} depth={2.3} height={0.2} />
      <Box x={x + 0.5} y={y + 0.4} z={z + 0.2} width={2} depth={1.7} height={1.5} />
      <OnLeftSide className="is-dark" x={x + 0.8} y={y + 2.1} z={z + 0.2} width={0.5} height={0.9} />
      <OnLeftSide className="is-pale" x={x + 1.6} y={y + 2.1} z={z + 0.6} width={0.6} height={0.5} />
      <Face
        className="is-left"
        corners={[
          [x + 0.4, front, eaves],
          [x + 2.6, front, eaves],
          [x + 1.5, front, ridge],
        ]}
      />
      <Face
        className="is-top"
        corners={[
          [x + 1.5, front, ridge],
          [x + 1.5, y + 0.3, ridge],
          [x + 2.6, y + 0.3, eaves],
          [x + 2.6, front, eaves],
        ]}
      />
    </>
  );
}

const DRAWINGS: Record<BuildingName, (spot: Spot) => ReactNode> = {
  browser: Browser,
  numbers: Numbers,
  stores: Stores,
  cache: Cache,
  cdn: Cdn,
  balancer: Balancer,
  index: Index,
  queue: Queue,
  loop: Loop,
  replica: Replica,
  rack: (spot) => <Offices {...spot} floors={4} />,
  tower: (spot) => <Offices {...spot} floors={6} />,
  gate: Gate,
  pair: Pair,
  yard: Yard,
  house: House,
};

export const BUILDING_HEIGHTS: Record<BuildingName, number> = {
  browser: 2.2,
  numbers: 2.4,
  stores: 1.8,
  cache: 1,
  cdn: 3.5,
  balancer: 1,
  index: 2.1,
  queue: 1.3,
  loop: 1,
  replica: 2,
  rack: 2.7,
  tower: 3.7,
  gate: 2.5,
  pair: 2.3,
  yard: 3.5,
  house: 2.8,
};

export type Tone = 'blue' | 'teal' | 'gold' | 'rust';

interface BuildingProps extends Spot {
  name: BuildingName;
  /** Its colour once it's learned. Without one it's white. */
  tone?: Tone;
  /** Only the lines of something that comes later. */
  isOutline?: boolean;
}
export function Building({ name, tone, isOutline, ...spot }: BuildingProps) {
  const Drawing = DRAWINGS[name];
  return (
    <g className={isOutline ? 'is-outline' : tone && `is-on ${tone}`} data-thing={name}>
      <Drawing {...spot} />
    </g>
  );
}
