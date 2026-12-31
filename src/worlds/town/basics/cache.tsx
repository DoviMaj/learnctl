// Cache: the copy is close by, the original at the end of a long road.
import type { Point } from '../../../drawing/projection.ts';
import { Prism } from '../../../drawing/shapes.tsx';
import { Placed } from '../../../things/Placed.tsx';
import { Appearing } from '../../../things/states.tsx';
import {
  Cache,
  CACHE_PLACES,
  CACHE_TOP,
  Crate,
  Database,
  Laptop,
  Server,
  THING_TONES,
  TOP,
} from '../../../things/things.tsx';
import type { Scene } from '../../world.ts';
import { Road, Tree } from '../street.tsx';

const SHOPPER: Point = [-4.3, 4.3];
const NODE: Point = [0, 0];
const REDIS: Point = [4, -4];
const POSTGRES: Point = [7.8, -9.2];
const LAND: Point[] = [
  [9.7, -11.1],
  [9.7, -0.2],
  [3.1, 6.4],
  [-6.2, 6.4],
  [-6.2, 2.2],
  [7.1, -11.1],
];
const LAND_HEIGHT = 0.9;

/** The frames in which something changes. */
const PAGE_ARRIVES = 3;
const COPY_ARRIVES = 3;
const NEXT_SHOPPER = 4;
const SECOND_PAGE_ARRIVES = 5;
const FAR_LEFT = { left: -150, top: 40 };

const Product = () => (
  <g className={THING_TONES.content}>
    <Crate size={0.95} />
  </g>
);

export const cache: Scene = {
  view: [-11.2, -7.9, 29.5, 14.08],
  Ground: () => (
    <>
      <g className="ground">
        <Prism outline={LAND} z={-LAND_HEIGHT} height={LAND_HEIGHT} />
      </g>
      <Road
        stops={[
          [-2.6, 4.3],
          [0, 4.3],
          [0, 1.6],
        ]}
      />
      <Road
        stops={[
          [1.7, 0],
          [7.8, 0],
          [7.8, -7.4],
        ]}
      />
      <Road
        stops={[
          [4, 0],
          [4, -3.2],
        ]}
      />
      <Tree x={5.4} y={-8} />
      <Tree x={8.9} y={-2.4} size={0.9} />
      <Tree x={-3.4} y={0.2} size={0.9} />
    </>
  ),
  nodes: {
    postgres: {
      Drawing: () => (
        <Placed at={POSTGRES}>
          <Database />
          {/* The original stays here, also when a copy of it leaves */}
          <Placed at={[0, 0, TOP]}>
            <Product />
          </Placed>
        </Placed>
      ),
      label: [POSTGRES[0] - 0.5, POSTGRES[1] + 0.5, 4.5],
      tone: THING_TONES.database,
    },
    redis: {
      Drawing: ({ moment }) => (
        <Placed at={REDIS}>
          <Cache
            copies={[
              <Appearing key="product 12" isThere={moment.isDone(COPY_ARRIVES, 'redis')}>
                <Placed at={[CACHE_PLACES[0], 0, CACHE_TOP]}>
                  <Product />
                </Placed>
              </Appearing>,
            ]}
          />
        </Placed>
      ),
      label: [REDIS[0], REDIS[1], 3.4],
      tone: THING_TONES.cache,
    },
    node: {
      Drawing: () => (
        <Placed at={NODE}>
          <Server />
        </Placed>
      ),
      label: [NODE[0], NODE[1], 4.3],
      tone: THING_TONES.server,
    },
    shopper: {
      Drawing: ({ moment }) => {
        const isNext = moment.frame >= NEXT_SHOPPER;
        return (
          <Placed at={SHOPPER}>
            <Appearing isThere={!isNext} from={FAR_LEFT}>
              <Laptop screen={moment.isDone(PAGE_ARRIVES, 'shopper') ? 'page' : 'empty'} />
            </Appearing>
            <Appearing isThere={isNext} from={FAR_LEFT} delay={250}>
              <Laptop screen={moment.isDone(SECOND_PAGE_ARRIVES, 'shopper') ? 'page' : 'empty'} />
            </Appearing>
          </Placed>
        );
      },
      label: [SHOPPER[0], SHOPPER[1], 4.1],
      tone: THING_TONES.laptop,
    },
  },
  routes: {
    'shopper>node': [
      [-1.4, 4.3],
      [0, 4.3],
      [0, 2.9],
    ],
    'node>redis': [
      [2.7, 0],
      [4, 0],
      [4, -1.2],
    ],
    'node>postgres': [
      [2.7, 0],
      [7.8, 0],
      [7.8, -6.1],
    ],
  },
  driveMs: { 'node>redis': 1000, 'node>postgres': 2100 },
  focus: [['node'], ['redis'], ['node', 'postgres'], ['redis', 'shopper'], ['shopper', 'node'], ['redis', 'shopper']],
  // The next shopper asks, and the copy is there: which way will Node go?
  still: { frame: 4, isSettled: true },
};
