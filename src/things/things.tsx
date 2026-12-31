// The things that systems are made of. Each of them looks the same in every scene, every diagram and in the town.
// They are drawn around 0, 0 on the ground: <Placed> in Placed.tsx puts them somewhere, states.tsx says how they are.
// Their colour comes from the group around them: THING_TONES has the usual one. A message is a Van (town/street.tsx).
import type { ReactNode } from 'react';
import { Box, Drum, Face, hexagonAround, OnLeftSide, OnTop, Prism } from '../drawing/shapes.tsx';
import { DrawnOnSide } from '../diagram/shapes3d.tsx';
import { Placed } from './Placed.tsx';

export const THING_TONES = {
  laptop: 'blue',
  server: 'gold',
  database: 'teal',
  cache: 'gold',
  queue: 'gold',
  worker: 'rust',
  file: 'blue',
  /** What is asked for and sent, such as a product or a photo. */
  content: 'rust',
} as const;

const PHOTO_LINES = 'M2 20L8 10L13 16L17 11L22 20M17 5V5.1';

/** What the browser shows. Without content it still waits for its page. */
export type Screen = 'empty' | 'page' | 'photo';

function Page() {
  return (
    <>
      <g className={THING_TONES.content}>
        <OnLeftSide className="is-left" x={-1.4} y={0.3} z={1.3} width={1.1} height={1.05} />
      </g>
      <OnLeftSide className="is-dark" x={-0.05} y={0.3} z={2.05} width={1.3} height={0.3} />
      <OnLeftSide className="is-dark" x={-0.05} y={0.3} z={1.62} width={0.9} height={0.18} />
      <OnLeftSide className="is-dark" x={-1.4} y={0.3} z={0.85} width={2.65} height={0.18} />
    </>
  );
}
const PhotoOnScreen = () => (
  <g className={THING_TONES.content}>
    <OnLeftSide className="is-left" x={-1.35} y={0.3} z={0.7} width={2.6} height={1.7} />
    <OnLeftSide className="is-pale" x={-1.15} y={0.3} z={0.85} width={2.2} height={1.4} />
    <DrawnOnSide path={PHOTO_LINES} x={-0.85} y={0.3} z={0.72} size={1.6} />
  </g>
);

/** The browser: a computer that somebody sits at. */
export const Laptop = ({ screen }: { screen: Screen }) => (
  <>
    <Box x={-2} y={0.4} width={3.9} depth={1} height={0.3} />
    <Box x={-1.8} y={-0.1} z={0.3} width={3.5} depth={0.4} height={2.5} />
    <OnLeftSide className="is-pale" x={-1.6} y={0.3} z={0.5} width={3.1} height={2.1} />
    {screen === 'page' && <Page />}
    {screen === 'photo' && <PhotoOnScreen />}
  </>
);

const FLOORS = [0, 0.9, 1.8];
/** Three layers with a lamp each. */
export const Server = () =>
  FLOORS.map((z) => (
    <g key={z}>
      <Prism outline={hexagonAround(0, 0, 2)} z={z} height={0.8} />
      <OnLeftSide className="is-dark" x={-0.7} y={1.74} z={z + 0.3} width={0.9} height={0.2} />
      <OnLeftSide className="lamp" x={0.45} y={1.74} z={z + 0.3} width={0.22} height={0.2} />
    </g>
  ));

export const Database = () => FLOORS.map((z) => <Drum key={z} x={0} y={0} z={z} radius={1.9} height={0.8} />);
/** How high a server and a database are. */
export const TOP = 2.6;

const LIGHTNING = [
  [0.62, 1],
  [0, 0.42],
  [0.42, 0.42],
  [0.3, 0],
  [0.95, 0.58],
  [0.52, 0.58],
];
const CACHE = { width: 4, depth: 1.9, height: 1 };
/** The middle of each place on top of a cache. */
export const CACHE_PLACES = [-1.25, 0, 1.25];
/** A low box with places for copies. What is in a place stands on CACHE.height, in the middle of the place. */
export function Cache({ copies = [] }: { copies?: ReactNode[] }) {
  const front = CACHE.depth / 2;
  return (
    <>
      <Box x={-CACHE.width / 2} y={-front} {...CACHE} />
      <Face
        className="is-dark"
        corners={LIGHTNING.map(([along, up]) => [-1.6 + along * 0.85, front, 0.1 + up * 0.8] as const)}
      />
      {CACHE_PLACES.map((x, place) => (
        <g key={x}>
          <OnTop className="is-dark" x={x - 0.5} y={-0.55} z={CACHE.height} width={1} depth={1.1} />
          {copies[place]}
        </g>
      ))}
    </>
  );
}
export const CACHE_TOP = CACHE.height;

const CRATE = 0.72;
/** Around 0, 0. For a product, or a job in a queue. */
export const Crate = ({ size = CRATE }) => (
  <>
    <Box x={-size / 2} y={-size / 2} width={size} depth={size} height={size * 0.95} />
    <OnTop className="is-pale" x={-size / 10} y={-size / 2} z={size * 0.95} width={size / 5} depth={size} />
  </>
);

const QUEUE_PLACES = [-1.65, -0.55, 0.55, 1.65];
/** A belt with crates that wait. The first one stands at the right end. */
export const Queue = ({ waiting }: { waiting: number }) => (
  <>
    <Box x={-2.3} y={-0.7} width={4.6} depth={1.4} height={0.6} />
    <OnTop className="is-dark" x={-2.15} y={-0.5} z={0.6} width={4.3} depth={1} />
    {QUEUE_PLACES.slice(QUEUE_PLACES.length - waiting).map((x) => (
      <g key={x} className={THING_TONES.content}>
        <Placed at={[x, 0, 0.6]}>
          <Crate size={0.8} />
        </Placed>
      </g>
    ))}
  </>
);

/** A machine with one place for a crate, so you see if it has work. */
export const Worker = ({ hasWork }: { hasWork: boolean }) => (
  <>
    <Box x={-1.3} y={-1.1} width={2.6} depth={0.7} height={2.2} />
    <OnLeftSide className="is-dark" x={-1.05} y={-0.4} z={1.55} width={1.2} height={0.35} />
    <OnLeftSide className="lamp" x={0.6} y={-0.4} z={1.6} width={0.3} height={0.25} />
    <Box x={-1.3} y={-0.4} width={2.6} depth={1.5} height={0.55} />
    <OnTop className="is-dark" x={-0.55} y={-0.2} z={0.55} width={1.1} depth={1.1} />
    {hasWork && (
      <Placed at={[0, 0.35, 0.55]}>
        <g className="gold">
          <Crate size={0.85} />
        </g>
      </Placed>
    )}
  </>
);

/** A sheet with lines of text. */
export const File = () => (
  <>
    <Box x={-0.8} y={-0.06} width={1.6} depth={0.12} height={2.1} />
    {[1.6, 1.22, 0.84, 0.46].map((z, line) => (
      <OnLeftSide key={z} className="is-dark" x={-0.52} y={0.06} z={z} width={line === 3 ? 0.6 : 1.04} height={0.15} />
    ))}
  </>
);

/** A file that is a photo. */
export const Photo = () => (
  <>
    <Box x={-1.15} y={-0.17} width={2.3} depth={0.34} height={1.95} />
    <OnLeftSide className="is-pale" x={-0.95} y={0.17} z={0.2} width={1.9} height={1.55} />
    <DrawnOnSide path={PHOTO_LINES} x={-0.88} y={0.17} z={0.08} size={1.75} />
  </>
);
