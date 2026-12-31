// The stages for the animations of system design, by the name of the animation. What is sent from one place to another
// drives there as a van. Nodes stand side by side on the screen, and the roads run in front of them.
import { hexagonAround, Box, Drum, OnLeftSide, Prism } from '../../drawing/shapes.tsx';
import type { Point } from '../../drawing/projection.ts';
import type { Scene } from '../world.ts';
import { Road, Tree } from './street.tsx';

interface Spot {
  x: number;
  y: number;
}

/** A computer that somebody sits at. */
function Computer({ x, y }: Spot) {
  const screen = y + 0.3;
  return (
    <>
      <Box x={x - 2} y={y + 0.4} width={3.9} depth={1} height={0.3} />
      <Box x={x - 1.8} y={y - 0.1} z={0.3} width={3.5} depth={0.4} height={2.5} />
      <OnLeftSide className="is-pale" x={x - 1.6} y={screen} z={0.5} width={3.1} height={2.1} />
      <OnLeftSide className="is-dark" x={x - 1.4} y={screen} z={1.85} width={2} height={0.45} />
      <OnLeftSide className="is-left" x={x + 0.75} y={screen} z={1.85} width={0.5} height={0.45} />
      <OnLeftSide className="is-dark" x={x - 1.4} y={screen} z={1.3} width={2.4} height={0.15} />
      <OnLeftSide className="is-dark" x={x - 1.4} y={screen} z={0.9} width={1.6} height={0.15} />
    </>
  );
}

/** Three layers with a lamp each. */
const Server = ({ x, y }: Spot) => (
  <>
    {[0, 0.9, 1.8].map((level) => (
      <g key={level}>
        <Prism outline={hexagonAround(x, y, 2)} z={level} height={0.8} />
        <OnLeftSide className="is-dark" x={x - 0.7} y={y + 1.74} z={level + 0.3} width={0.9} height={0.2} />
        <OnLeftSide className="lamp" x={x + 0.45} y={y + 1.74} z={level + 0.3} width={0.22} height={0.2} />
      </g>
    ))}
  </>
);

const Database = ({ x, y }: Spot) => (
  <>
    {[0, 0.9, 1.8].map((level) => (
      <Drum key={level} x={x} y={y} z={level} radius={1.9} height={0.8} />
    ))}
  </>
);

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
    postgres: { Drawing: () => <Database {...RIGHT} />, label: above(RIGHT), tone: 'teal' },
    'node-api': { Drawing: () => <Server {...MIDDLE} />, label: above(MIDDLE), tone: 'gold' },
    browser: { Drawing: () => <Computer {...LEFT} />, label: above(LEFT), tone: 'blue' },
  },
  routes: { 'browser>node-api': LEFT_TO_MIDDLE, 'node-api>postgres': MIDDLE_TO_RIGHT },
};

export const scenes: Record<string, Scene> = {
  'how-a-request-travels': howARequestTravels,
};
