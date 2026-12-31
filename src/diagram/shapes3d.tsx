// Solid signs for the pieces of a diagram, such as a question mark or a key: a line drawing that stands upright.
import { CIRCLE_HEIGHT, CIRCLE_WIDTH, toScreen, UNIT } from '../drawing/projection.ts';

const DEPTH = 0.26;
const LAYERS = 6;
/** Signs are drawn on a square of 24 and stand this many units high. */
const SIGN_HEIGHT = 2.7;

/** Lays a square of 24 on something's left side, with its upper left corner at a point. */
function onLeftSide(x: number, y: number, z: number, size: number) {
  const { left, top } = toScreen([x, y, z]);
  const scale = (size * UNIT) / 24;
  return `matrix(${0.866 * scale} ${0.5 * scale} 0 ${scale} ${left} ${top})`;
}

const matrixAt = (back: number) => onLeftSide(-0.05, 1.5 - back, SIGN_HEIGHT + 0.1, SIGN_HEIGHT);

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

/** Thin lines on something's left side. They are drawn on a square of 24 that is this wide and high. */
export const DrawnOnSide = (props: { path: string; x: number; y: number; z: number; size: number }) => (
  <path
    className="sign is-mark"
    d={props.path}
    strokeWidth={2.6}
    transform={onLeftSide(props.x, props.y, props.z + props.size, props.size)}
  />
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
