// Everything that people have to read in a scene stands straight and faces them. Only the title of a piece of land lies
// on the ground: see worlds/town/basics/GroundSign.tsx.
// A board that faces the reader is as true to the angle of the drawings as a box: you see its front and a bit of its top.
import { groundAt, toScreen, UNIT, type Point } from './projection.ts';
import { Prism } from './shapes.tsx';

/** How far below their middle letters start, as a part of their size. */
const BASELINE = 0.35;

interface UprightTextProps {
  text: string;
  /** The middle of the text. */
  at: Point;
  /** How high the letters are, in units. */
  size: number;
  className: string;
}
/** A word or number on a thing. */
export function UprightText({ text, at, size, className }: UprightTextProps) {
  const { left, top } = toScreen(at);
  return (
    <text
      className={className}
      fontSize={size * UNIT}
      textAnchor="middle"
      transform={`translate(${left} ${top + BASELINE * size * UNIT})`}
    >
      {text}
    </text>
  );
}

/** A place on something that faces the reader, in units of the screen. */
export interface Area {
  left: number;
  top: number;
  width: number;
  height: number;
}
export const UprightArea = ({ className, left, top, width, height }: Area & { className: string }) => (
  <rect className={className} x={left * UNIT} y={top * UNIT} width={width * UNIT} height={height * UNIT} />
);

const LEG_WIDTH = 0.26;
/** How far the legs stand from the sides of the board. */
const LEG_INSET = 0.5;
const slab = ({ left, width }: Pick<Area, 'left' | 'width'>, depth: number) => [
  groundAt(left, -depth),
  groundAt(left + width, -depth),
  groundAt(left + width, 0),
  groundAt(left, 0),
];

interface BoardProps {
  width: number;
  height: number;
  /** How high it stands above the ground. */
  legs?: number;
}
/** A board around 0, 0 on the ground. The caller draws what is on it, after it. */
export const Board = ({ width, height, legs = 0 }: BoardProps) => (
  <>
    {legs > 0 &&
      [LEG_INSET - width / 2, width / 2 - LEG_INSET - LEG_WIDTH].map((left) => (
        <Prism key={left} outline={slab({ left, width: LEG_WIDTH }, 0.1)} height={legs} />
      ))}
    <Prism outline={slab({ left: -width / 2, width }, 0.25)} z={legs} height={height} />
  </>
);
