// The stages for the animations of system design, by the name of the animation. What is sent from one place to another
// drives there as a van. Nodes stand side by side on the screen, and the roads run in front of them.
import { Prism } from '../../drawing/shapes.tsx';
import type { Point } from '../../drawing/projection.ts';
import { Placed } from '../../things/Placed.tsx';
import { Database, Laptop, Server, THING_TONES } from '../../things/things.tsx';
import type { Scene } from '../world.ts';
import { cache } from './basics/cache.tsx';
import { cdn } from './basics/cdn.tsx';
import { roughNumbers } from './basics/rough-numbers.tsx';
import { sqlAndNosql } from './basics/sql-and-nosql.tsx';
import { Road, Tree } from './street.tsx';

interface Spot {
  x: number;
  y: number;
}

const LAND_HEIGHT = 0.9;
/** Land with room for three nodes side by side. */
const WIDE_LAND: Point[] = [
  [15, 0],
  [15, 8],
  [8, 15],
  [0, 15],
  [0, 5],
  [5, 0],
];
const LEFT = { x: 2.5, y: 12.5 };
const MIDDLE = { x: 7.5, y: 7.5 };
const RIGHT = { x: 12.5, y: 2.5 };
const LABEL_HEIGHT = 4.3;
const above = ({ x, y }: Spot): Point => [x, y, LABEL_HEIGHT];
const LEFT_TO_MIDDLE: Point[] = [
  [5, 12.5],
  [7.5, 12.5],
  [7.5, 10.9],
];
const MIDDLE_TO_RIGHT: Point[] = [
  [10.7, 7.5],
  [12.5, 7.5],
  [12.5, 6],
];

/** The frame in which the browser gets its page. */
const ANSWER_ARRIVES = 3;

const howARequestTravels: Scene = {
  view: [-13.3, 0.1, 26.6, 12.7],
  Ground: () => (
    <>
      <g className="ground">
        <Prism outline={WIDE_LAND} z={-LAND_HEIGHT} height={LAND_HEIGHT} />
      </g>
      <Road
        stops={[
          [4, 12.5],
          [7.5, 12.5],
          [7.5, 9],
        ]}
      />
      <Road
        stops={[
          [9, 7.5],
          [12.5, 7.5],
          [12.5, 4],
        ]}
      />
      <Tree x={4.2} y={7.6} />
      <Tree x={8.4} y={3.6} size={0.9} />
    </>
  ),
  nodes: {
    postgres: {
      Drawing: () => (
        <Placed at={[RIGHT.x, RIGHT.y]}>
          <Database />
        </Placed>
      ),
      label: above(RIGHT),
      tone: THING_TONES.database,
    },
    'node-api': {
      Drawing: () => (
        <Placed at={[MIDDLE.x, MIDDLE.y]}>
          <Server />
        </Placed>
      ),
      label: above(MIDDLE),
      tone: THING_TONES.server,
    },
    browser: {
      Drawing: ({ moment }) => (
        <Placed at={[LEFT.x, LEFT.y]}>
          <Laptop screen={moment.isDone(ANSWER_ARRIVES, 'browser') ? 'page' : 'empty'} />
        </Placed>
      ),
      label: above(LEFT),
      tone: THING_TONES.laptop,
    },
  },
  routes: { 'browser>node-api': LEFT_TO_MIDDLE, 'node-api>postgres': MIDDLE_TO_RIGHT },
  // Nothing is on its way yet, and the browser is empty
  still: { frame: 0, isSettled: false },
};

export const scenes: Record<string, Scene> = {
  'how-a-request-travels': howARequestTravels,
  'rough-numbers': roughNumbers,
  'sql-and-nosql': sqlAndNosql,
  cache,
  cdn,
};
