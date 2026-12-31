// What every piece is made of. A shape takes its colours from the class of a group around it: see styles/model.css.
import { createContext, use, type ReactNode } from 'react';
import type { Point } from '../../content/types.ts';
import { project } from '../../motion/isometric.ts';
import { classes } from '../style.ts';

/** How many pixels one unit has. */
export const UnitContext = createContext(1);

const oneDecimal = (value: number) => Math.round(value * 10) / 10;
export function useSpot() {
  const unit = use(UnitContext);
  return (point: Point) => {
    const { left, top } = project(point);
    return { x: oneDecimal(left * unit), y: oneDecimal(top * unit) };
  };
}

/** A flat side with these corners. */
export function Face({ name, corners }: { name: string; corners: Point[] }) {
  const spot = useSpot();
  const points = corners.map(spot).map(({ x, y }) => `${x},${y}`);
  return <polygon className={name} points={points.join(' ')} />;
}

/** A line over the board. */
export function Line({ name, way }: { name: string; way: Point[] }) {
  const spot = useSpot();
  const stops = way.map(spot).map(({ x, y }) => `${x} ${y}`);
  return <path className={name} d={`M${stops.join('L')}`} />;
}

export interface BlockSize {
  /** The corner at the back, at the bottom. */
  at: Point;
  width: number;
  depth: number;
  height: number;
}
/** A box. You see its top, its left side and its right side. */
export function Block({ at: [x, y, z = 0], width, depth, height }: BlockSize) {
  const [right, front, top] = [x + width, y + depth, z + height];
  const rightSide: Point[] = [
    [right, y, z],
    [right, front, z],
    [right, front, top],
    [right, y, top],
  ];
  const leftSide: Point[] = [
    [x, front, z],
    [right, front, z],
    [right, front, top],
    [x, front, top],
  ];
  const lid: Point[] = [
    [x, y, top],
    [right, y, top],
    [right, front, top],
    [x, front, top],
  ];
  return (
    <>
      <Face name="side-right" corners={rightSide} />
      <Face name="side-left" corners={leftSide} />
      <Face name="side-top" corners={lid} />
    </>
  );
}

/** A thin area on the top of something, such as a screen. */
export function Inlay({ name, at: [x, y, z = 0], width, depth }: { name: string } & Omit<BlockSize, 'height'>) {
  const corners: Point[] = [
    [x, y, z],
    [x + width, y, z],
    [x + width, y + depth, z],
    [x, y + depth, z],
  ];
  return <Face name={name} corners={corners} />;
}

interface ValueProps {
  /** The middle of the text. */
  at: Point;
  /** In units. It never gets too small to read. */
  size?: number;
  /** For one sign, such as 0 or 1: it lies on the block. Everything longer stays upright. */
  isLying?: boolean;
  name?: string;
  children: ReactNode;
}
const SMALLEST_TEXT_PX = 14;
export function Value({ at, size = 0.5, isLying = false, name, children }: ValueProps) {
  const unit = use(UnitContext);
  const { x, y } = useSpot()(at);
  return (
    <text
      className={classes('value', name)}
      fontSize={Math.max(SMALLEST_TEXT_PX, size * unit)}
      transform={isLying ? `matrix(.866 .5 -.866 .5 ${x} ${y})` : `translate(${x} ${y})`}
    >
      {children}
    </text>
  );
}
