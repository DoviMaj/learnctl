// Solid signs for the pieces of a diagram, such as a question mark or a key: a line drawing that stands upright.
import { CIRCLE_HEIGHT, CIRCLE_WIDTH, toScreen, UNIT } from '../drawing/projection.ts';

const DEPTH = 0.26;
const LAYERS = 6;
/** Signs are drawn on a square of 24 and stand this many units high. */
const SIGN_HEIGHT = 2.7;

type Side = 'left' | 'right';
/** Lays a square of 24 on a side of something, with its upper left corner at a point. */
function onSide(x: number, y: number, z: number, size: number, side: Side = 'left') {
  const { left, top } = toScreen([x, y, z]);
  const scale = (size * UNIT) / 24;
  const slope = side === 'left' ? 0.5 : -0.5;
  return `matrix(${0.866 * scale} ${slope * scale} 0 ${scale} ${left} ${top})`;
}

const matrixAt = (back: number) => onSide(-0.05, 1.5 - back, SIGN_HEIGHT + 0.1, SIGN_HEIGHT);

interface StandingProps {
  /** Lines on a square of 24, seen from the front. */
  path: string;
  /** Of the lines, on the same square. */
  thickness?: number;
  /** The inside is solid too, as in a shield. */
  isFilled?: boolean;
  /** Thin lines on the front, such as the mark on a shield. */
  mark?: string;
}
/** The sign many times, one behind the other, looks like one thick piece. */
export function Standing({ path, thickness = 4.4, isFilled, mark }: StandingProps) {
  const kind = isFilled ? 'sign is-filled' : 'sign';
  return (
    <>
      <path className={`${kind} is-border`} d={path} strokeWidth={thickness + 1.8} transform={matrixAt(DEPTH)} />
      {Array.from({ length: LAYERS }, (_, layer) => (
        <path
          key={layer}
          className={`${kind} is-side`}
          d={path}
          strokeWidth={thickness + 0.6}
          transform={matrixAt(DEPTH - (DEPTH * layer) / LAYERS)}
        />
      ))}
      <path className={`${kind} is-border`} d={path} strokeWidth={thickness + 1.2} transform={matrixAt(0)} />
      <path className={`${kind} is-front`} d={path} strokeWidth={thickness} transform={matrixAt(0)} />
      {mark && <path className="sign is-mark" d={mark} strokeWidth={2.4} transform={matrixAt(0)} />}
    </>
  );
}

interface CutOutProps {
  /** Its outline from the front, on a square of 24. The lower edge of the square is the ground. */
  path: string;
  /** How wide and high the square is. */
  size: number;
  depth: number;
  /** Thin lines on the front. */
  mark?: string;
}
const LAYER_DEPTH = 0.06;
/** A solid piece with this outline, around 0, 0. For things that you know by their outline, such as a shoe. */
export function CutOut({ path, size, depth, mark }: CutOutProps) {
  const layers = Math.ceil(depth / LAYER_DEPTH);
  const matrixOf = (y: number) => onSide(-size / 2, y, size, size);
  return (
    <>
      <path className="sign is-filled is-border" d={path} strokeWidth={1.6} transform={matrixOf(-depth / 2)} />
      {Array.from({ length: layers }, (_, layer) => (
        <path key={layer} className="is-top" d={path} transform={matrixOf(-depth / 2 + (depth * layer) / layers)} />
      ))}
      <path className="sign is-filled is-border" d={path} strokeWidth={1.6} transform={matrixOf(depth / 2)} />
      <path className="sign is-filled is-front" d={path} transform={matrixOf(depth / 2)} />
      {mark && <path className="sign is-mark" d={mark} strokeWidth={1.7} transform={matrixOf(depth / 2)} />}
    </>
  );
}

interface DrawnProps {
  path: string;
  x: number;
  y: number;
  z: number;
  size: number;
  side?: Side;
  thickness?: number;
  className?: string;
}
/** Thin lines on a side of something, the left one if not said. They are drawn on a square of 24 of this size. */
export const DrawnOnSide = ({ path, x, y, z, size, side, thickness = 2.6, className = 'sign is-mark' }: DrawnProps) => (
  <path className={className} d={path} strokeWidth={thickness} transform={onSide(x, y, z + size, size, side)} />
);

interface Round {
  x: number;
  y: number;
  z: number;
  radius: number;
}
/** x, y and z are its middle. */
export function Ball({ x, y, z, radius, isGlobe }: Round & { isGlobe?: boolean }) {
  const { left, top } = toScreen([x, y, z]);
  const size = radius * UNIT;
  return (
    <>
      <circle className="ball" cx={left} cy={top} r={size} />
      <ellipse className="ball-light" cx={left - size * 0.3} cy={top - size * 0.35} rx={size * 0.45} ry={size * 0.36} />
      {isGlobe && (
        <g className="globe-lines">
          <ellipse cx={left} cy={top} rx={size * 0.45} ry={size} />
          <path d={`M${left - size} ${top}H${left + size}M${left} ${top - size}V${top + size}`} />
        </g>
      )}
    </>
  );
}

/** A thick ring that lies on the ground. */
export function Ring({ x, y, z, radius }: Round) {
  const { left, top } = toScreen([x, y, z]);
  const size = { cx: left, rx: radius * CIRCLE_WIDTH * UNIT, ry: radius * CIRCLE_HEIGHT * UNIT };
  return (
    <>
      <ellipse className="hoop is-low" cy={top + 5} {...size} />
      <ellipse className="hoop" cy={top} {...size} />
    </>
  );
}
