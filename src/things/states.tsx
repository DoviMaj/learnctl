// How a thing is, so that you can see it without reading: not there yet, waiting, stopped or locked. A road can be cut.
import type { ReactNode } from 'react';
import type { Point } from '../drawing/projection.ts';
import { Face } from '../drawing/shapes.tsx';
import { Standing } from '../diagram/shapes3d.tsx';
import { SIGNS } from '../diagram/signs.ts';
import { Road } from '../worlds/town/street.tsx';
import type { Tone } from '../worlds/town/buildings.tsx';
import { Placed } from './Placed.tsx';

export type ThingState = 'missing' | 'waiting' | 'stopped';

/**
 * missing: it isn't there yet, only its edges are, as glass. waiting: it's there and does nothing. stopped: it's broken,
 * dark, and stands crooked. Without a state it works.
 */
export const InState = ({ state, children }: { state?: ThingState; children: ReactNode }) => (
  <g className={state && `is-${state}`}>{children}</g>
);

/** Hangs in front of a thing, in the colour of who holds it. */
export const Padlock = ({ holder, at }: { holder: Tone; at: Point }) => (
  <g className={holder}>
    <Placed at={at} size={0.42}>
      <Standing {...SIGNS.lock} />
    </Placed>
  </g>
);

const GAP = 1.5;
const JAG = 0.22;
/** A straight road along x or y that broke in the middle. Both ends stay in sight. */
export function CutRoad({ from: [x1, y1], to: [x2, y2] }: { from: Point; to: Point }) {
  const isAlongX = y1 === y2;
  const middle = isAlongX ? (x1 + x2) / 2 : (y1 + y2) / 2;
  const place = (along: number, across: number): Point => (isAlongX ? [along, y1 + across] : [x1 + across, along]);
  const [start, end] = isAlongX ? [Math.min(x1, x2), Math.max(x1, x2)] : [Math.min(y1, y2), Math.max(y1, y2)];
  const breakAt = (edge: number, way: 1 | -1) => (
    <Face
      className="road-break"
      corners={[
        place(edge, -0.6),
        place(edge + way * JAG * 2, -0.3),
        place(edge + way * JAG * 0.5, 0),
        place(edge + way * JAG * 2.4, 0.3),
        place(edge, 0.6),
      ]}
    />
  );
  return (
    <>
      <Road stops={[place(start, 0), place(middle - GAP / 2, 0)]} />
      <Road stops={[place(middle + GAP / 2, 0), place(end, 0)]} />
      {breakAt(middle - GAP / 2, 1)}
      {breakAt(middle + GAP / 2, -1)}
    </>
  );
}

interface AppearingProps {
  isThere: boolean;
  /** After how many milliseconds it comes. It goes at once. */
  delay?: number;
  /** Where it comes from, in pixels of the drawing. Without it, it drops from a little above. */
  from?: { left: number; top: number };
  children: ReactNode;
}
/** Comes in and goes again, softly. */
export const Appearing = ({ isThere, delay = 0, from = { left: 0, top: -16 }, children }: AppearingProps) => (
  <g
    className="appearing"
    style={
      isThere
        ? { transitionDelay: `${delay}ms` }
        : { opacity: 0, pointerEvents: 'none', transform: `translate(${from.left}px, ${from.top}px)` }
    }
  >
    {children}
  </g>
);
