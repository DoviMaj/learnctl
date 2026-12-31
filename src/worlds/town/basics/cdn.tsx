// CDN: a store with copies of the photo in the city of Ana and Ben, and the server with the original across the sea.
import { groundAt, type Point } from '../../../drawing/projection.ts';
import { Box, Face, Line, Prism } from '../../../drawing/shapes.tsx';
import { Placed } from '../../../things/Placed.tsx';
import { Appearing } from '../../../things/states.tsx';
import { Cache, CACHE_PLACES, CACHE_TOP, Laptop, Photo, Server, THING_TONES, TOP } from '../../../things/things.tsx';
import type { Scene } from '../../world.ts';
import { Road, Tree } from '../street.tsx';
import { GroundSign } from './GroundSign.tsx';

const ANA = groundAt(-9, -2.4);
const BEN = groundAt(-9, 3.6);
const CDN: Point = [0, 0];
const SERVER = groundAt(14, 0.9);
/** Where the road turns, in the middle of the sea. */
const TURN: Point = [SERVER[0], 0];
/** Where the road from Ben turns to the store. */
const BENS_TURN: Point = [1.6, BEN[1]];

const LAND_HEIGHT = 0.6;
const WATER = -LAND_HEIGHT;
const SPAIN = [
  groundAt(4.4, -1.2),
  groundAt(4.4, 4),
  groundAt(-5.6, 6.5),
  groundAt(-11.5, 5.2),
  groundAt(-11.5, -2.9),
  groundAt(-8.6, -4.3),
];
const USA = [
  groundAt(17.2, -0.5),
  groundAt(17.2, 2.3),
  groundAt(13.6, 4.2),
  groundAt(9.9, 2.8),
  groundAt(9.9, -0.4),
  groundAt(13, -2),
];
const onWater = ([x, y]: Point): Point => [x, y, WATER];
const SEA = [groundAt(17.9, -4.6), groundAt(17.9, 6.9), groundAt(-11.7, 6.9), groundAt(-11.7, -4.6)].map(onWater);
/** Places on the screen, where only water is. */
const WAVES = [
  [6.2, 0.2],
  [8.7, 0.6],
  [6.4, 5],
  [10.4, 4.6],
  [13.6, 5],
  [7.9, -2],
  [10.2, -3.2],
  [2.2, 6],
];
const Wave = ({ left, top }: { left: number; top: number }) => (
  <Line
    className="wave"
    stops={[
      groundAt(left - 0.7, top),
      groundAt(left - 0.3, top - 0.18),
      groundAt(left + 0.1, top),
      groundAt(left + 0.5, top - 0.18),
      groundAt(left + 0.9, top),
    ].map(onWater)}
  />
);

/** The frames in which something changes. */
const COPY_ARRIVES = 1;
const ANA_GETS_IT = 2;
const BEN_GETS_IT = 3;

const LAPTOP_SIZE = 0.75;
const PHOTO_SIZE = 0.62;
const Copy = () => (
  <g className={THING_TONES.content}>
    <Photo />
  </g>
);

const BRIDGE = { width: 1.7, height: 0.25, startX: 3, endY: SERVER[1] + 3 };
const Bridge = () => (
  <g className="bridge">
    {[-5, -2.6].map((y) => (
      <Box key={y} x={TURN[0] - 0.5} y={y} z={WATER} width={1} depth={0.35} height={0.4} />
    ))}
    {[5.6, 7.6].map((x) => (
      <Box key={x} x={x} y={-0.5} z={WATER} width={0.35} depth={1} height={0.4} />
    ))}
    <Box
      x={TURN[0] - BRIDGE.width / 2}
      y={BRIDGE.endY}
      z={-BRIDGE.height}
      width={BRIDGE.width}
      depth={-BRIDGE.endY}
      height={BRIDGE.height}
    />
    <Box
      x={BRIDGE.startX}
      y={-BRIDGE.width / 2}
      z={-BRIDGE.height}
      width={TURN[0] - BRIDGE.startX + BRIDGE.width / 2}
      depth={BRIDGE.width}
      height={BRIDGE.height}
    />
  </g>
);

export const cdn: Scene = {
  view: [-11.7, -7.1, 29.6, 14.13],
  Ground: () => (
    <>
      <g className="sea">
        <Face className="is-top" corners={SEA} />
        {WAVES.map(([left, top]) => (
          <Wave key={`${left} ${top}`} left={left} top={top} />
        ))}
      </g>
      <g className="ground">
        <Prism outline={USA} z={-LAND_HEIGHT} height={LAND_HEIGHT} />
        <Prism outline={SPAIN} z={-LAND_HEIGHT} height={LAND_HEIGHT} />
      </g>
      <Bridge />
      <Road stops={[[1.9, 0], TURN, [TURN[0], SERVER[1] + 1.6]]} />
      <Road
        stops={[
          [ANA[0] + 1.3, ANA[1]],
          [0, ANA[1]],
          [0, 0.9],
        ]}
      />
      <Road stops={[[BEN[0] + 1.3, BEN[1]], BENS_TURN, [BENS_TURN[0], 0.9]]} />
      <GroundSign text="Madrid" at={groundAt(-0.4, 5.1)} along="y" />
      <GroundSign text="US" at={groundAt(11.7, 3)} />
      <Tree x={-4.4} y={-0.8} size={0.9} />
    </>
  ),
  nodes: {
    'your-server-us': {
      Drawing: () => (
        <Placed at={SERVER} size={0.85}>
          <Server />
          {/* The original stays here, also when a copy of it leaves */}
          <Placed at={[0, 0, TOP]} size={0.8}>
            <Copy />
          </Placed>
        </Placed>
      ),
      label: [SERVER[0], SERVER[1], 4.5],
      tone: THING_TONES.server,
    },
    'cdn-in-madrid': {
      Drawing: ({ moment }) => (
        <Placed at={CDN}>
          <Cache
            copies={[
              <Appearing key="photo" isThere={moment.isDone(COPY_ARRIVES, 'cdn-in-madrid')}>
                <Placed at={[CACHE_PLACES[0], 0, CACHE_TOP]} size={PHOTO_SIZE}>
                  <Copy />
                </Placed>
              </Appearing>,
            ]}
          />
        </Placed>
      ),
      label: [CDN[0], CDN[1], 3.6],
      tone: THING_TONES.cache,
    },
    'ana-madrid': {
      Drawing: ({ moment }) => (
        <Placed at={ANA} size={LAPTOP_SIZE}>
          <Laptop screen={moment.isDone(ANA_GETS_IT, 'ana-madrid') ? 'photo' : 'empty'} />
        </Placed>
      ),
      label: [ANA[0], ANA[1], 3.1],
      tone: THING_TONES.laptop,
    },
    'ben-madrid': {
      Drawing: ({ moment }) => (
        <Placed at={BEN} size={LAPTOP_SIZE}>
          <Laptop screen={moment.isDone(BEN_GETS_IT, 'ben-madrid') ? 'photo' : 'empty'} />
        </Placed>
      ),
      label: [BEN[0], BEN[1], 3.1],
      tone: THING_TONES.laptop,
    },
  },
  routes: {
    'ana-madrid>cdn-in-madrid': [
      [ANA[0] + 2.6, ANA[1]],
      [-0.9, ANA[1]],
    ],
    'ben-madrid>cdn-in-madrid': [[BEN[0] + 2.4, BEN[1]], BENS_TURN, [BENS_TURN[0], 2.2]],
    'cdn-in-madrid>your-server-us': [[3, 0], TURN, [TURN[0], SERVER[1] + 2.9]],
  },
  driveMs: { 'ana-madrid>cdn-in-madrid': 1100, 'ben-madrid>cdn-in-madrid': 1300, 'cdn-in-madrid>your-server-us': 2100 },
  focus: [
    ['ana-madrid', 'cdn-in-madrid'],
    ['cdn-in-madrid', 'your-server-us'],
    ['ana-madrid', 'cdn-in-madrid'],
    ['ben-madrid', 'cdn-in-madrid'],
  ],
  // Ana has her photo, and a copy stayed in Madrid. Where will Ben's come from?
  still: { frame: 3, isSettled: false },
};
