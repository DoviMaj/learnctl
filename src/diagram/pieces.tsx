// The pieces of the diagrams: small things that stand on a square plate from 0, 0 to 2.6, 2.6. Which part of a diagram
// gets which piece is in meanings.ts.
import type { ReactNode } from 'react';
import { toScreen } from '../drawing/projection.ts';
import { Box, Disc, Drum, OnLeftSide, OnRightSide, OnTop } from '../drawing/shapes.tsx';
import { Building, type BuildingName, type Tone } from '../worlds/town/buildings.tsx';
import { Van } from '../worlds/town/street.tsx';
import { Ball, DrawnOnSide, Ring, Standing } from './shapes3d.tsx';
import { SIGNS } from './signs.ts';

interface Piece {
  tone: Tone;
  drawing: ReactNode;
}

/** Where the front of everything upright is. */
const FRONT = 1.7;

const building = (name: BuildingName, x = 0.1, y = 0.2) => <Building name={name} x={x} y={y} z={0} />;
/** For the high ones, so that they stay on their picture. It shrinks towards the middle of the plate. */
const smaller = (drawing: ReactNode) => <g transform="translate(0 31.2) scale(.8) translate(0 -31.2)">{drawing}</g>;
const sign = (name: keyof typeof SIGNS, tone: Tone): Piece => ({ tone, drawing: <Standing {...SIGNS[name]} /> });

interface BoardProps {
  width?: number;
  height?: number;
  children?: ReactNode;
}
/** A board that stands upright in the middle, with something on it. */
const Board = ({ width = 2, height = 2.1, children }: BoardProps) => (
  <>
    <Box x={(2.6 - width) / 2} y={FRONT - 0.35} width={width} depth={0.35} height={height} />
    {children}
  </>
);
interface MarkProps {
  x: number;
  z: number;
  width: number;
  height: number;
}
const Dark = (props: MarkProps) => <OnLeftSide className="is-dark" y={FRONT} {...props} />;
const Pale = (props: MarkProps) => <OnLeftSide className="is-pale" y={FRONT} {...props} />;

interface GridProps {
  columns: number[];
  rows: number[];
  children: (column: number, row: number) => ReactNode;
}
const Grid = ({ columns, rows, children }: GridProps) =>
  rows.flatMap((row) => columns.map((column) => <g key={`${column} ${row}`}>{children(column, row)}</g>));

const FLOOR_HEIGHT = 0.68;
const Server = ({ x = 0.45, y = 0.45, size = 1.6, floors = 3 }) => (
  <>
    <Box x={x} y={y} width={size} depth={size} height={floors * FLOOR_HEIGHT} />
    {Array.from({ length: floors }, (_, floor) => {
      const light = { y: y + size, z: floor * FLOOR_HEIGHT + 0.24, height: 0.2 };
      return (
        <g key={floor}>
          <OnLeftSide className="is-dark" x={x + 0.18} width={size * 0.5} {...light} />
          <OnLeftSide className="is-pale" x={x + size * 0.76} width={0.2} {...light} />
        </g>
      );
    })}
  </>
);

const Person = ({ x = 1.3, y = 1.3, size = 1.15 }) => (
  <>
    <Drum x={x} y={y} radius={0.52 * size} height={1.05 * size} />
    <Ball x={x} y={y} z={1.55 * size} radius={0.44 * size} />
  </>
);

const Sheet = ({ x = 0.5, y = FRONT }) => (
  <>
    <Box x={x} y={y - 0.12} width={1.6} depth={0.12} height={2.1} />
    {[1.6, 1.22, 0.84, 0.46].map((z, line) => (
      <OnLeftSide key={z} className="is-dark" x={x + 0.28} y={y} z={z} width={line === 3 ? 0.6 : 1.04} height={0.15} />
    ))}
  </>
);

/** Piles of coins, from the back to the front. */
const Coins = ({ piles }: { piles: [x: number, y: number, count: number][] }) =>
  piles.map(([x, y, count]) => (
    <g key={`${x} ${y}`}>
      {Array.from({ length: count }, (_, coin) => (
        <Drum key={coin} x={x} y={y} z={coin * 0.24} radius={0.42} height={0.22} />
      ))}
    </g>
  ));

/** A van is drawn around 0, 0. */
function VanAt({ x, y, size }: { x: number; y: number; size: number }) {
  const { left, top } = toScreen([x, y]);
  return (
    <g transform={`translate(${left} ${top})`}>
      <Van heading="+x" tone="gold" size={size} />
    </g>
  );
}

function Chip({ size }: { size: number }) {
  const start = 1.3 - size / 2;
  const core = size * 0.5;
  return (
    <>
      {[0.2, 0.5, 0.8].map((share) => (
        <g key={share} className="is-metal">
          <Box x={start + size * share - 0.08} y={start - 0.25} width={0.16} depth={size + 0.5} height={0.14} />
          <Box x={start - 0.25} y={start + size * share - 0.08} width={size + 0.5} depth={0.16} height={0.14} />
        </g>
      ))}
      <Box x={start} y={start} z={0.12} width={size} depth={size} height={0.42} />
      <Box x={1.3 - core / 2} y={1.3 - core / 2} z={0.54} width={core} depth={core} height={0.3} />
    </>
  );
}

const DICE_DOTS = [
  [0.92, 0.92],
  [1.3, 1.3],
  [1.68, 1.68],
];
const COOKIE_CHIPS = [
  [0.8, 1.2],
  [1.4, 0.75],
  [1.95, 1.4],
  [1.25, 1.65],
  [1.6, 2],
];

export const PIECES = {
  // People
  person: { tone: 'gold', drawing: <Person /> },
  friend: { tone: 'teal', drawing: <Person /> },
  people: {
    tone: 'gold',
    drawing: (
      <>
        <Person x={0.7} y={0.6} size={0.88} />
        <Person x={2} y={0.9} size={0.88} />
        <Person x={0.95} y={2} size={0.88} />
      </>
    ),
  },

  // Computers and places for data
  browser: { tone: 'blue', drawing: building('browser', 0.1, 0.35) },
  server: { tone: 'blue', drawing: <Server /> },
  servers: {
    tone: 'blue',
    drawing: (
      <>
        <Server x={0.1} y={0.1} size={1} />
        <Server x={1.5} y={0.4} size={1} />
        <Server x={0.25} y={1.5} size={1} />
      </>
    ),
  },
  tower: { tone: 'blue', drawing: smaller(<Server x={0.15} y={0.15} size={2.3} floors={5} />) },
  database: {
    tone: 'teal',
    drawing: [0, 0.62, 1.24].map((z) => <Drum key={z} x={1.3} y={1.3} z={z} radius={0.92} height={0.56} />),
  },
  copies: { tone: 'teal', drawing: building('replica') },
  cache: { tone: 'rust', drawing: building('cache', 0.2, 0.1) },
  antenna: { tone: 'blue', drawing: smaller(building('cdn', 0.1, 0.1)) },
  balancer: { tone: 'gold', drawing: building('balancer', 0.1, 0.15) },
  wall: { tone: 'rust', drawing: building('gate') },
  queue: { tone: 'gold', drawing: building('queue', 0, 0.1) },
  drawers: { tone: 'gold', drawing: building('index', 0.5, 0.2) },
  loop: { tone: 'gold', drawing: building('loop', 0.1, 0.1) },
  crane: { tone: 'gold', drawing: smaller(building('yard', -0.2, 0.05)) },
  bars: { tone: 'gold', drawing: building('numbers', 0.15, 0.3) },
  storage: {
    tone: 'teal',
    drawing: (
      <>
        <Box x={0.2} y={0.2} width={1} depth={1} height={0.9} />
        <Box x={0.2} y={0.2} z={0.9} width={1} depth={1} height={0.9} />
        <Box x={1.35} y={0.2} width={1} depth={1} height={0.9} />
        <Box x={0.2} y={1.35} width={1} depth={1} height={0.9} />
        <Box x={1.35} y={1.35} width={1} depth={1} height={0.9} />
      </>
    ),
  },
  box: {
    tone: 'rust',
    drawing: (
      <>
        <Box x={0.4} y={0.4} width={1.8} depth={1.8} height={1.5} />
        <OnTop className="is-pale" x={1.1} y={0.4} z={1.5} width={0.4} depth={1.8} />
        <OnLeftSide className="is-pale" x={1.1} y={2.2} z={0.95} width={0.4} height={0.55} />
      </>
    ),
  },
  safe: {
    tone: 'teal',
    drawing: (
      <>
        <Box x={0.4} y={0.4} width={1.8} depth={1.7} height={1.9} />
        <OnLeftSide className="is-pale" x={0.6} y={2.1} z={0.22} width={1.4} height={1.46} />
        <DrawnOnSide path="M12 18A6 6 0 1 0 12 6A6 6 0 0 0 12 18ZM12 2V22M2 12H22" x={0.8} y={2.1} z={0.45} size={1} />
      </>
    ),
  },
  chip: { tone: 'blue', drawing: <Chip size={1.4} /> },
  bigChip: { tone: 'blue', drawing: <Chip size={2.1} /> },
  pool: {
    tone: 'teal',
    drawing: (
      <>
        <Box x={0.2} y={0.2} width={2.2} depth={2.2} height={0.4} />
        <Grid columns={[0.4, 1.07, 1.75]} rows={[0.4, 1.07, 1.75]}>
          {(x, y) => <Box x={x} y={y} z={0.4} width={0.45} depth={0.45} height={0.7} />}
        </Grid>
      </>
    ),
  },
  blocks: {
    tone: 'blue',
    drawing: (
      <>
        <Box x={0.2} y={0.3} width={1} depth={1} height={0.9} />
        <Box x={1.4} y={0.3} width={1} depth={1} height={0.9} />
        <Box x={0.8} y={0.3} z={0.9} width={1} depth={1} height={0.9} />
        <Box x={0.8} y={1.5} width={1} depth={0.9} height={0.6} />
      </>
    ),
  },
  apart: {
    tone: 'blue',
    drawing: (
      <>
        <Box x={0} y={0} width={1.4} depth={1.5} height={1.7} />
        <Box x={1.75} y={1.6} width={0.8} depth={0.8} height={0.8} />
      </>
    ),
  },
  rows: {
    tone: 'teal',
    drawing: [0, 0.5, 1].map((z) => <Box key={z} x={0.2} y={0.6} z={z} width={2.2} depth={1.4} height={0.3} />),
  },
  ring: {
    tone: 'teal',
    drawing: (
      <>
        <Ring x={1.3} y={1.3} z={0.35} radius={0.98} />
        <Ball x={0.6} y={0.6} z={0.5} radius={0.25} />
        <Ball x={2.28} y={1.4} z={0.5} radius={0.25} />
        <Ball x={0.95} y={2.22} z={0.5} radius={0.25} />
      </>
    ),
  },
  weight: {
    tone: 'rust',
    drawing: (
      <>
        <Drum x={1.3} y={1.3} radius={0.95} height={0.95} />
        <Drum x={1.3} y={1.3} z={0.95} radius={0.3} height={0.3} />
        <Drum x={1.3} y={1.3} z={1.25} radius={0.55} height={0.3} />
      </>
    ),
  },
  smallWeight: {
    tone: 'teal',
    drawing: (
      <>
        <Drum x={1.3} y={1.3} radius={0.6} height={0.6} />
        <Drum x={1.3} y={1.3} z={0.6} radius={0.2} height={0.2} />
        <Drum x={1.3} y={1.3} z={0.8} radius={0.36} height={0.2} />
      </>
    ),
  },
  coins: {
    tone: 'gold',
    drawing: (
      <Coins
        piles={[
          [0.8, 1.1, 3],
          [1.8, 1.5, 2],
        ]}
      />
    ),
  },
  manyCoins: {
    tone: 'gold',
    drawing: (
      <Coins
        piles={[
          [0.65, 0.65, 8],
          [1.85, 0.7, 6],
          [0.7, 1.85, 5],
          [1.9, 1.9, 3],
        ]}
      />
    ),
  },
  dice: {
    tone: 'gold',
    drawing: (
      <>
        <Box x={0.45} y={0.45} width={1.7} depth={1.7} height={1.7} />
        {DICE_DOTS.map(([x, y]) => (
          <Disc key={x} className="is-dark" x={x} y={y} z={1.7} radius={0.15} />
        ))}
        <OnLeftSide className="is-dark" x={0.75} y={2.15} z={1.05} width={0.28} height={0.28} />
        <OnLeftSide className="is-dark" x={1.55} y={2.15} z={0.35} width={0.28} height={0.28} />
        <OnRightSide className="is-dark" x={2.15} y={1.44} z={0.7} width={0.28} height={0.28} />
      </>
    ),
  },
  cookie: {
    tone: 'gold',
    drawing: (
      <>
        <Drum x={1.3} y={1.3} radius={1.08} height={0.5} />
        {COOKIE_CHIPS.map(([x, y]) => (
          <Disc key={`${x} ${y}`} className="is-dark" x={x} y={y} z={0.5} radius={0.15} />
        ))}
      </>
    ),
  },
  globe: {
    tone: 'blue',
    drawing: (
      <>
        <Drum x={1.3} y={1.3} radius={0.55} height={0.25} />
        <Ball x={1.3} y={1.3} z={1.25} radius={1.02} isGlobe />
      </>
    ),
  },
  bin: {
    tone: 'rust',
    drawing: (
      <>
        <Drum x={1.3} y={1.3} radius={0.75} height={1.4} />
        <Drum x={1.3} y={1.3} z={1.45} radius={0.88} height={0.2} />
        <Drum x={1.3} y={1.3} z={1.65} radius={0.22} height={0.16} />
      </>
    ),
  },

  // Paper and boards
  page: { tone: 'blue', drawing: <Sheet /> },
  papers: {
    tone: 'blue',
    drawing: (
      <>
        <Sheet x={0.9} y={0.8} />
        <Sheet x={0.5} y={1.5} />
        <Sheet x={0.1} y={2.2} />
      </>
    ),
  },
  book: {
    tone: 'teal',
    drawing: (
      <>
        <Box x={0.3} y={0.5} width={2.1} depth={1.7} height={0.5} />
        <OnLeftSide className="is-pale" x={0.42} y={2.2} z={0.12} width={1.98} height={0.26} />
        <Box x={0.45} y={0.35} z={0.5} width={1.8} depth={1.5} height={0.5} />
        <OnLeftSide className="is-pale" x={0.57} y={1.85} z={0.62} width={1.68} height={0.26} />
      </>
    ),
  },
  list: {
    tone: 'blue',
    drawing: (
      <Board width={1.9}>
        {[1.46, 0.92, 0.38].map((z) => (
          <g key={z}>
            <Pale x={0.55} z={z} width={0.32} height={0.32} />
            <Dark x={1.05} z={z + 0.08} width={0.95} height={0.16} />
          </g>
        ))}
      </Board>
    ),
  },
  table: {
    tone: 'teal',
    drawing: (
      <Board width={2.3} height={1.9}>
        <Grid columns={[0.35, 1.03, 1.72]} rows={[1.35, 0.8, 0.25]}>
          {(x, z) => <Pale x={x} z={z} width={0.53} height={0.4} />}
        </Grid>
      </Board>
    ),
  },
  receipt: {
    tone: 'rust',
    drawing: (
      <Board width={1.6} height={2.3}>
        <Dark x={0.78} z={1.88} width={1.04} height={0.15} />
        <Dark x={0.78} z={1.5} width={0.7} height={0.15} />
        <Dark x={0.78} z={1.12} width={1.04} height={0.15} />
        <Pale x={0.78} z={0.3} width={1.04} height={0.5} />
      </Board>
    ),
  },
  card: {
    tone: 'rust',
    drawing: (
      <Board width={2.5} height={1.65}>
        <Dark x={0.05} z={1.08} width={2.5} height={0.3} />
        <Pale x={0.32} z={0.32} width={0.8} height={0.32} />
      </Board>
    ),
  },
  password: {
    tone: 'teal',
    drawing: (
      <Board width={2.6} height={1.3}>
        <Pale x={0.18} z={0.22} width={2.24} height={0.86} />
        {[0.42, 0.92, 1.42, 1.92].map((x) => (
          <Dark key={x} x={x} z={0.52} width={0.26} height={0.26} />
        ))}
      </Board>
    ),
  },
  badge: {
    tone: 'gold',
    drawing: (
      <Board width={2.4} height={1.7}>
        <Pale x={0.32} z={0.36} width={0.85} height={1} />
        <Dark x={1.4} z={1.1} width={0.85} height={0.16} />
        <Dark x={1.4} z={0.76} width={0.85} height={0.16} />
        <Dark x={1.4} z={0.42} width={0.5} height={0.16} />
      </Board>
    ),
  },
  phone: {
    tone: 'blue',
    drawing: (
      <Board width={1.3} height={2.4}>
        <Pale x={0.8} z={0.42} width={1} height={1.7} />
        <Dark x={1.12} z={0.15} width={0.36} height={0.13} />
      </Board>
    ),
  },
  door: {
    tone: 'teal',
    drawing: (
      <Board width={1.8} height={2.4}>
        <Dark x={0.68} z={0} width={1.24} height={2.1} />
        <Pale x={1.55} z={0.9} width={0.2} height={0.26} />
      </Board>
    ),
  },
  picture: {
    tone: 'rust',
    drawing: (
      <Board width={2.3} height={1.95}>
        <Pale x={0.35} z={0.2} width={1.9} height={1.55} />
        <DrawnOnSide path="M2 20L8 10L13 16L17 11L22 20M17 5V5.1" x={0.42} y={FRONT} z={0.08} size={1.75} />
      </Board>
    ),
  },
  video: {
    tone: 'rust',
    drawing: (
      <Board width={2.4} height={1.8}>
        <Pale x={0.3} z={0.2} width={2} height={1.4} />
        <DrawnOnSide path="M8 5L18 12L8 19Z" x={0.6} y={FRONT} z={0.2} size={1.4} />
      </Board>
    ),
  },
  save: {
    tone: 'teal',
    drawing: (
      <Board>
        <Dark x={0.8} z={1.45} width={1} height={0.65} />
        <Pale x={0.6} z={0.15} width={1.4} height={0.95} />
      </Board>
    ),
  },
  sliders: {
    tone: 'gold',
    drawing: (
      <Board width={2.3} height={1.9}>
        {[
          [1.4, 0.65],
          [0.88, 1.6],
          [0.36, 1.05],
        ].map(([z, knob]) => (
          <g key={z}>
            <Dark x={0.42} z={z + 0.1} width={1.76} height={0.12} />
            <Pale x={knob} z={z - 0.03} width={0.3} height={0.38} />
          </g>
        ))}
      </Board>
    ),
  },
  calculator: {
    tone: 'gold',
    drawing: (
      <Board width={1.8} height={2.3}>
        <Pale x={0.62} z={1.62} width={1.36} height={0.45} />
        <Grid columns={[0.62, 1.13, 1.64]} rows={[1.12, 0.69, 0.26]}>
          {(x, z) => <Dark x={x} z={z} width={0.34} height={0.26} />}
        </Grid>
      </Board>
    ),
  },
  calendar: {
    tone: 'rust',
    drawing: (
      <Board width={2.2}>
        <Dark x={0.2} z={1.65} width={2.2} height={0.45} />
        <Grid columns={[0.4, 0.92, 1.44, 1.94]} rows={[1.12, 0.68, 0.24]}>
          {(x, z) => <Pale x={x} z={z} width={0.3} height={0.27} />}
        </Grid>
      </Board>
    ),
  },
  mail: {
    tone: 'gold',
    drawing: (
      <>
        <Board width={2.5} height={1.75} />
        <DrawnOnSide path="M2 3L12 12.5L22 3" x={0.15} y={FRONT} z={-0.45} size={2.3} />
      </>
    ),
  },

  // Tools
  keyboard: {
    tone: 'blue',
    drawing: (
      <>
        <Box x={0} y={0.5} width={2.6} depth={1.6} height={0.32} />
        <Grid columns={[0.18, 0.66, 1.14, 1.62, 2.1]} rows={[0.66, 1.14, 1.62]}>
          {(x, y) => <OnTop className="is-pale" x={x} y={y} z={0.32} width={0.34} depth={0.34} />}
        </Grid>
      </>
    ),
  },
  signpost: {
    tone: 'gold',
    drawing: (
      <>
        <Box x={1.2} y={1.2} width={0.22} depth={0.22} height={2.5} />
        <Box x={0.1} y={1.42} z={1.75} width={1.9} depth={0.18} height={0.55} />
        <Box x={0.7} y={1.42} z={0.98} width={1.8} depth={0.18} height={0.55} />
      </>
    ),
  },
  switch: {
    tone: 'rust',
    drawing: (
      <>
        <Box x={0.1} y={0.8} width={2.4} depth={1} height={0.45} />
        <Box x={0.35} y={1.15} z={0.45} width={0.35} depth={0.35} height={0.5} />
        <Box x={1.85} y={1.15} z={0.45} width={0.35} depth={0.35} height={0.5} />
        <Standing path="M4 14L16 1" thickness={3} />
      </>
    ),
  },
  scales: {
    tone: 'gold',
    drawing: (
      <>
        <Box x={0.8} y={0.9} width={1} depth={0.8} height={0.25} />
        <Box x={1.2} y={1.2} z={0.25} width={0.2} depth={0.2} height={1.9} />
        <Box x={0.05} y={1.2} z={2.1} width={2.5} depth={0.2} height={0.18} />
        <DrawnOnSide path="M2 23L11 1L20 23M34 23L43 1L52 23" x={-0.15} y={1.3} z={1.15} size={1} />
        <Box x={-0.2} y={0.9} z={0.95} width={0.95} depth={0.8} height={0.22} />
        <Box x={1.85} y={0.9} z={0.95} width={0.95} depth={0.8} height={0.22} />
      </>
    ),
  },
  van: { tone: 'gold', drawing: <VanAt x={1.2} y={1.3} size={2.5} /> },
  vans: {
    tone: 'gold',
    drawing: (
      <>
        <VanAt x={1.5} y={0.5} size={1.7} />
        <VanAt x={1} y={1.9} size={1.7} />
      </>
    ),
  },

  // Signs
  question: sign('question', 'gold'),
  questions: sign('questions', 'rust'),
  check: sign('check', 'teal'),
  cross: sign('cross', 'rust'),
  repeat: sign('repeat', 'gold'),
  turn: sign('turn', 'gold'),
  hash: sign('hash', 'teal'),
  code: sign('code', 'blue'),
  download: sign('download', 'teal'),
  key: sign('key', 'gold'),
  link: sign('link', 'blue'),
  broken: sign('broken', 'rust'),
  split: sign('split', 'gold'),
  wrench: sign('wrench', 'teal'),
  magnifier: sign('magnifier', 'blue'),
  basket: sign('basket', 'rust'),
  pencil: sign('pencil', 'gold'),
  shield: sign('shield', 'teal'),
  warning: sign('warning', 'rust'),
  star: sign('star', 'gold'),
  chat: sign('chat', 'teal'),
  bug: sign('bug', 'rust'),
  bell: sign('bell', 'gold'),
  target: sign('target', 'rust'),
  clock: sign('clock', 'gold'),
  lock: sign('lock', 'teal'),
  gear: sign('gear', 'rust'),
  plug: sign('plug', 'teal'),
} satisfies Record<string, Piece>;

export type PieceName = keyof typeof PIECES;
