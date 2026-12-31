// What stands and moves between the buildings: vans, roads and trees. A van is a request on its way.
import type { CSSProperties } from 'react';
import { toScreen, UNIT, type Point } from '../../drawing/projection.ts';
import { Box, CircleOnSide, Disc, Face, Line, OnLeftSide, OnRightSide, OnTop } from '../../drawing/shapes.tsx';
import { UprightText } from '../../drawing/upright.tsx';
import type { Tone } from './buildings.tsx';

/** Where a van drives to: +x is right and down on the screen, +y is left and down. */
export type Heading = '+x' | '-x' | '+y' | '-y';

const WIDTH = 0.48;
const HALF = WIDTH / 2;
/** From the middle of the van, for one that drives forward. */
const LOAD = { start: -0.55, length: 0.75, height: 0.58 };
/** The plate with a question mark, and how high its letter is. */
const QUESTION = { radius: 0.4, size: 0.66, back: 0.12 };
const CAB = { start: 0.2, length: 0.35, height: 0.38 };

interface VanProps {
  heading: Heading;
  /** Of its load. Without one it's white. */
  tone?: Tone;
  size: number;
  /** It brings a question, so there's a question mark on it. */
  isAsking?: boolean;
}
/** A small van, drawn around 0, 0. */
export function Van({ heading, tone, size, isAsking }: VanProps) {
  const isForward = heading[0] === '+';
  const isAlongX = heading[1] === 'x';
  const startOf = ({ start, length }: typeof LOAD) => (isForward ? start : -start - length) * size;

  const block = (part: typeof LOAD) => {
    const [start, side] = [startOf(part), -HALF * size];
    const [length, width] = [part.length * size, WIDTH * size];
    return isAlongX ? (
      <Box x={start} y={side} z={0.1 * size} width={length} depth={width} height={part.height * size} />
    ) : (
      <Box x={side} y={start} z={0.1 * size} width={width} depth={length} height={part.height * size} />
    );
  };
  /** A stripe or window on the long side that can be seen. */
  const onSide = (className: string, start: number, length: number, z: number, height: number) => {
    const sign = { className, z: z * size, width: length * size, height: height * size };
    return isAlongX ? (
      <OnLeftSide {...sign} x={start} y={HALF * size} />
    ) : (
      <OnRightSide {...sign} x={HALF * size} y={start + length * size} />
    );
  };
  const windscreen = { className: 'is-dark', z: 0.27 * size, width: 0.38 * size, height: 0.16 * size };
  const nose = (CAB.start + CAB.length) * size;

  // It faces the reader on every road. A cab in front of the load leaves less room, so then it hangs further back
  const middle = startOf(LOAD) + (LOAD.length / 2 - (isForward ? QUESTION.back : 0)) * size;
  const questionAt: Point = [isAlongX ? middle : 0, isAlongX ? 0 : middle, (0.1 + LOAD.height / 2) * size];
  const questionPlace = toScreen(questionAt);
  const questionMark = (
    <>
      <circle
        className="question-plate"
        cx={questionPlace.left}
        cy={questionPlace.top}
        r={QUESTION.radius * size * UNIT}
      />
      <UprightText className="question" text="?" at={questionAt} size={QUESTION.size * size} />
    </>
  );
  const load = (
    <g className={isAsking ? 'is-asking' : tone} key="load">
      {block(LOAD)}
      {!isAsking && onSide('is-pale', startOf(LOAD) + 0.14 * size, 0.47, 0.32, 0.12)}
    </g>
  );
  const cab = (
    <g className="cab" key="cab">
      {block(CAB)}
      {onSide('is-dark', startOf(CAB) + 0.07 * size, 0.2, 0.28, 0.14)}
      {heading === '+x' && <OnRightSide {...windscreen} x={nose} y={0.19 * size} />}
      {heading === '+y' && <OnLeftSide {...windscreen} x={-0.19 * size} y={nose} />}
    </g>
  );
  const ahead = (distance: number, side: number): Point => {
    const way = (isForward ? distance : -distance) * size;
    return isAlongX ? [way, side * size, 0.03] : [side * size, way, 0.03];
  };
  return (
    <>
      <Face className="beam" corners={[ahead(0.55, -0.14), ahead(2.1, -0.42), ahead(2.1, 0.42), ahead(0.55, 0.14)]} />
      {isForward ? [load, cab] : [cab, load]}
      {isAsking && questionMark}
      {[-0.33, 0.33].map((spot) => (
        <CircleOnSide
          key={spot}
          x={(isAlongX ? spot : HALF) * size}
          y={(isAlongX ? HALF : spot) * size}
          z={0.1 * size}
          radius={0.11 * size}
          side={isAlongX ? 'left' : 'right'}
        />
      ))}
    </>
  );
}

const PATH_VAN_SIZE = 1.75;

interface DriveProps {
  tone: Tone;
  from: Point;
  to: Point;
  seconds: number;
  /** Where in its round it starts. */
  startsAt?: number;
  /** Stays at the end for a while, as if it delivers something. */
  isDelivering?: boolean;
  /** How far along the way it stands when nothing may move. */
  stillAt: number;
}
/** A van that drives along x again and again. */
export function Drive({ tone, from, to, seconds, startsAt = 0, isDelivering, stillAt }: DriveProps) {
  const [start, end] = [toScreen(from), toScreen(to)];
  const between = (first: number, last: number) => `${first + (last - first) * stillAt}px`;
  const style = {
    '--from-x': `${start.left}px`,
    '--from-y': `${start.top}px`,
    '--to-x': `${end.left}px`,
    '--to-y': `${end.top}px`,
    '--still-x': between(start.left, end.left),
    '--still-y': between(start.top, end.top),
    animationDuration: `${seconds}s`,
    animationDelay: `${-startsAt}s`,
  } as CSSProperties;
  return (
    <g className={isDelivering ? 'drive is-delivering' : 'drive'} style={style}>
      <Van heading="+x" tone={tone} size={PATH_VAN_SIZE} />
    </g>
  );
}

export function Tree({ x, y, z = 0, size = 1 }: { x: number; y: number; z?: number; size?: number }) {
  const { left, top } = toScreen([x, y, z]);
  const radius = 0.42 * size * UNIT;
  return (
    <g className="tree" data-thing="tree">
      <Disc className="tree-shade" x={x} y={y} z={z} radius={0.32 * size} />
      <path className="trunk" d={`M${left} ${top}V${top - 0.6 * size * UNIT}`} />
      <circle className="leaves" cx={left} cy={top - 0.95 * size * UNIT} r={radius} />
      <circle className="leaves is-light" cx={left - radius * 0.28} cy={top - 1.05 * size * UNIT} r={radius * 0.6} />
    </g>
  );
}

const ROAD_WIDTH = 1.2;
/** A road with a line in the middle, along straight stretches from stop to stop. */
export function Road({ stops }: { stops: readonly Point[] }) {
  const stretches = stops.slice(1).map((stop, index) => [stops[index], stop] as const);
  return (
    <>
      {stretches.map(([[x1, y1, z = 0], [x2, y2]], index) => (
        <OnTop
          key={index}
          className="road"
          x={Math.min(x1, x2) - (x1 === x2 ? ROAD_WIDTH / 2 : 0)}
          y={Math.min(y1, y2) - (y1 === y2 ? ROAD_WIDTH / 2 : 0)}
          z={z}
          width={Math.abs(x2 - x1) || ROAD_WIDTH}
          depth={Math.abs(y2 - y1) || ROAD_WIDTH}
        />
      ))}
      <Line className="lane" stops={stops} />
    </>
  );
}
