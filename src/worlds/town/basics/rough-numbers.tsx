// Rough numbers: the requests of a day as one big block, and those of one second as small ones that you can count.
import type { ReactNode } from 'react';
import { groundAt, toScreen, UNIT, type Point } from '../../../drawing/projection.ts';
import { Box, Face, Line, Prism } from '../../../drawing/shapes.tsx';
import { Standing } from '../../../diagram/shapes3d.tsx';
import { SIGNS } from '../../../diagram/signs.ts';
import { Placed } from '../../../things/Placed.tsx';
import { Appearing } from '../../../things/states.tsx';
import { Database, THING_TONES } from '../../../things/things.tsx';
import type { Scene } from '../../world.ts';

const DAY = groundAt(-7.9, 0);
const MIDDLE = groundAt(0.1, 0.2);
const SECOND = groundAt(7.9, 0.2);
const DAY_SIZE = 4;

/** The frames in which something changes. */
const DAY_IS_CUT = 1;
const SECOND_ARRIVES = 2;
const EVERYBODY_COMES = 3;
const DATABASE_COMES = 4;

const LAND_HEIGHT = 0.7;
const LAND = [
  groundAt(12.5, 0.2),
  groundAt(8.2, 2.7),
  groundAt(-8.2, 2.7),
  groundAt(-12.5, 0.2),
  groundAt(-8.2, -2.5),
  groundAt(8.2, -2.5),
];

const GRAIN = 0.17 * UNIT;
const SIDES = { top: '.866 .5 -.866 .5', left: '.866 .5 0 1', right: '.866 -.5 0 1' };
/** So many small dots that nobody would count them. */
const Crowd = () => (
  <defs>
    {Object.entries(SIDES).map(([side, slant]) => (
      <pattern
        key={side}
        id={`crowd-${side}`}
        width={GRAIN}
        height={GRAIN}
        patternUnits="userSpaceOnUse"
        patternTransform={`matrix(${slant} 0 0)`}
      >
        <rect className={`crowd is-${side}`} width={GRAIN} height={GRAIN} />
        <rect className="crowd is-dark" width={GRAIN * 0.42} height={GRAIN * 0.42} />
      </pattern>
    ))}
  </defs>
);

const HALF_DAY = DAY_SIZE / 2;
const CUTS = Array.from({ length: 17 }, (_, cut) => -HALF_DAY + ((cut + 1) * DAY_SIZE) / 18);
/** How far the thin slice stands from the day it was cut from. */
const PULLED_OUT = 1.5;
const LAST_WAY = toScreen([SECOND[0] - DAY[0] - HALF_DAY, SECOND[1] - DAY[1], -1.6]);
const PULLED = toScreen([PULLED_OUT, 0]);

const SLICE_PLACES = {
  inside: { opacity: 0 },
  pulled: { transform: `translate(${PULLED.left}px, ${PULLED.top}px)` },
  arrived: { transform: `translate(${LAST_WAY.left}px, ${LAST_WAY.top}px) scale(.3)`, opacity: 0 },
};

function Day({ slice, isCut }: { slice: keyof typeof SLICE_PLACES; isCut: boolean }) {
  return (
    <Placed at={DAY}>
      <Crowd />
      <g className="is-crowded">
        <Box x={-HALF_DAY} y={-HALF_DAY} width={DAY_SIZE} depth={DAY_SIZE} height={DAY_SIZE} />
      </g>
      <Appearing isThere={isCut} from={{ left: 0, top: 0 }}>
        {CUTS.map((x) => (
          <Line
            key={x}
            className="cut"
            stops={[
              [x, -HALF_DAY, DAY_SIZE],
              [x, HALF_DAY, DAY_SIZE],
              [x, HALF_DAY, 0],
            ]}
          />
        ))}
      </Appearing>
      <g className="moving slice" style={SLICE_PLACES[slice]}>
        <Box x={HALF_DAY} y={-HALF_DAY} width={0.1} depth={DAY_SIZE} height={DAY_SIZE} />
      </g>
    </Placed>
  );
}

/** Ten blocks in each direction are the 1,000 requests of a second that one database can take. */
const ROW = 10;
const BLOCK = 0.37;
const TANK = ROW * BLOCK;
const HALF_TANK = TANK / 2;
const place = (index: number) => -HALF_TANK + index * BLOCK;

interface Block {
  x: number;
  y: number;
  z: number;
}
const layerOf = (z: number, rows: number): Block[] =>
  Array.from({ length: ROW * rows }, (_, index) => ({ x: index % ROW, y: Math.floor(index / ROW), z }));
/** From the back to the front: a full layer, and 20 on it. */
const BUSY_SECOND = [...layerOf(0, ROW), ...layerOf(1, 2)];
const isInUsualSecond = ({ x, y, z }: Block) => z === 0 && x >= 3 && x < 7 && y >= 4 && y < 7;
const USUAL_SECOND = BUSY_SECOND.filter(isInUsualSecond);

const Requests = ({ isThere, isBusy }: { isThere: boolean; isBusy: boolean }) =>
  BUSY_SECOND.map((block, index) => {
    const usualPlace = USUAL_SECOND.indexOf(block);
    const isUsual = usualPlace >= 0;
    return (
      <Appearing
        key={index}
        isThere={isUsual ? isThere : isBusy}
        delay={isUsual && !isBusy ? 450 + usualPlace * 70 : index * 7}
        from={{ left: 0, top: -40 }}
      >
        <Box
          x={place(block.x) + 0.03}
          y={place(block.y) + 0.03}
          z={0.2 + block.z * BLOCK}
          width={BLOCK - 0.06}
          depth={BLOCK - 0.06}
          height={BLOCK - 0.06}
        />
      </Appearing>
    );
  });

const FLOOR = 0.2;
const LINES = Array.from({ length: ROW + 1 }, (_, line) => line * BLOCK);
/** The walls of the tank at the back, or those at the front. */
function Walls({ side }: { side: 'back' | 'front' }) {
  const edge = side === 'back' ? -HALF_TANK : HALF_TANK;
  const [low, high] = [FLOOR, FLOOR + TANK];
  const wall = (corner: (along: number, z: number) => Point): ReactNode => (
    <>
      <Face
        className="glass"
        corners={[corner(-HALF_TANK, low), corner(HALF_TANK, low), corner(HALF_TANK, high), corner(-HALF_TANK, high)]}
      />
      {side === 'front' &&
        LINES.map((line) => (
          <Line
            key={line}
            className="glass-line"
            stops={[corner(-HALF_TANK, low + line), corner(HALF_TANK, low + line)]}
          />
        ))}
      {side === 'front' &&
        LINES.map((line) => (
          <Line
            key={line}
            className="glass-line"
            stops={[corner(line - HALF_TANK, low), corner(line - HALF_TANK, high)]}
          />
        ))}
    </>
  );
  return (
    <>
      {wall((along, z) => [along, edge, z])}
      {wall((along, z) => [edge, along, z])}
    </>
  );
}

export const roughNumbers: Scene = {
  view: [-12.75, -9.15, 25.5, 12.17],
  Ground: ({ moment }) => (
    <>
      <g className="ground">
        <Prism outline={LAND} z={-LAND_HEIGHT} height={LAND_HEIGHT} />
      </g>
      <g className="gold">
        <Appearing isThere={!moment.isDone(DATABASE_COMES)}>
          <Placed at={MIDDLE} size={1.35}>
            <Placed at={[-1.3, -1.3]}>
              <Standing {...SIGNS.clock} />
            </Placed>
          </Placed>
        </Appearing>
      </g>
    </>
  ),
  nodes: {
    database: {
      Drawing: () => (
        <Placed at={MIDDLE} size={0.95}>
          <Database />
        </Placed>
      ),
      label: [MIDDLE[0], MIDDLE[1], 4.1],
      tone: THING_TONES.database,
    },
    second: {
      Drawing: ({ moment }) => (
        <Placed at={SECOND}>
          <g className="ground">
            <Box x={-HALF_TANK - 0.2} y={-HALF_TANK - 0.2} width={TANK + 0.4} depth={TANK + 0.4} height={FLOOR} />
          </g>
          <g className={THING_TONES.database}>
            <Appearing isThere={moment.isDone(DATABASE_COMES)}>
              <Walls side="back" />
            </Appearing>
          </g>
          <Requests isThere={moment.isDone(SECOND_ARRIVES)} isBusy={moment.isDone(EVERYBODY_COMES)} />
          <g className={THING_TONES.database}>
            <Appearing isThere={moment.isDone(DATABASE_COMES)}>
              <Walls side="front" />
            </Appearing>
          </g>
        </Placed>
      ),
      label: [SECOND[0], SECOND[1], 6.1],
      tone: 'blue',
    },
    day: {
      Drawing: ({ moment }) => (
        <Day
          isCut={moment.isDone(DAY_IS_CUT)}
          slice={moment.isDone(SECOND_ARRIVES) ? 'arrived' : moment.isDone(DAY_IS_CUT) ? 'pulled' : 'inside'}
        />
      ),
      label: [DAY[0], DAY[1], 6.2],
      tone: 'blue',
    },
  },
  routes: {},
  focus: [['day'], ['day'], ['second'], ['second'], ['second', 'database']],
};
