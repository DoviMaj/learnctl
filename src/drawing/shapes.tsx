// The shapes that every building, vehicle and piece is made of. Their class says which side of a thing they are, and
// styles/drawing.css gives each side its shade: is-top, is-left, is-right, is-dark for signs, is-pale for windows.
import { CIRCLE_HEIGHT, CIRCLE_WIDTH, linePath, polygonPoints, toScreen, UNIT, type Point } from './projection.ts';

interface Spot {
  x: number;
  y: number;
  z?: number;
}
interface Block extends Spot {
  /** Along x. */
  width: number;
  /** Along y. */
  depth: number;
  height: number;
}

export const Face = ({ className, corners }: { className: string; corners: readonly Point[] }) => (
  <polygon className={className} points={polygonPoints(corners)} />
);

export const Line = ({ className, stops }: { className: string; stops: readonly Point[] }) => (
  <path className={className} d={linePath(stops)} />
);

export function Box({ x, y, z = 0, width, depth, height }: Block) {
  const [right, front, top] = [x + width, y + depth, z + height];
  return (
    <>
      <Face
        className="is-right"
        corners={[
          [right, y, z],
          [right, front, z],
          [right, front, top],
          [right, y, top],
        ]}
      />
      <Face
        className="is-left"
        corners={[
          [x, front, z],
          [right, front, z],
          [right, front, top],
          [x, front, top],
        ]}
      />
      <Face
        className="is-top"
        corners={[
          [x, y, top],
          [right, y, top],
          [right, front, top],
          [x, front, top],
        ]}
      />
    </>
  );
}

interface Sign extends Spot {
  className: string;
  width: number;
  height: number;
}
/** A sign or window on the side that looks to the front left. */
export const OnLeftSide = ({ className, x, y, z = 0, width, height }: Sign) => (
  <Face
    className={className}
    corners={[
      [x, y, z],
      [x + width, y, z],
      [x + width, y, z + height],
      [x, y, z + height],
    ]}
  />
);
/** The same on the side that looks to the front right. It starts at the front and goes back. */
export const OnRightSide = ({ className, x, y, z = 0, width, height }: Sign) => (
  <Face
    className={className}
    corners={[
      [x, y, z],
      [x, y - width, z],
      [x, y - width, z + height],
      [x, y, z + height],
    ]}
  />
);
/** Lies flat, such as a road. */
export const OnTop = ({ className, x, y, z = 0, width, depth }: Omit<Block, 'height'> & { className: string }) => (
  <Face
    className={className}
    corners={[
      [x, y, z],
      [x + width, y, z],
      [x + width, y + depth, z],
      [x, y + depth, z],
    ]}
  />
);

export function Disc({ className, x, y, z = 0, radius }: Spot & { className: string; radius: number }) {
  const { left, top } = toScreen([x, y, z]);
  return (
    <ellipse
      className={className}
      cx={left}
      cy={top}
      rx={radius * CIRCLE_WIDTH * UNIT}
      ry={radius * CIRCLE_HEIGHT * UNIT}
    />
  );
}

/** A round building. x and y are its middle. */
export function Drum({ x, y, z = 0, radius, height }: Spot & { radius: number; height: number }) {
  const { left: middle, top: low } = toScreen([x, y, z]);
  const high = low - height * UNIT;
  const across = radius * CIRCLE_WIDTH * UNIT;
  const down = radius * CIRCLE_HEIGHT * UNIT;
  const [left, right] = [middle - across, middle + across];
  return (
    <>
      <path className="is-left" d={`M${left} ${high}V${low}A${across} ${down} 0 0 0 ${right} ${low}V${high}`} />
      <path
        className="is-right is-seamless"
        d={`M${middle} ${low + down}A${across} ${down} 0 0 0 ${right} ${low}V${high}A${across} ${down} 0 0 1 ${middle} ${high + down}Z`}
      />
      <Disc className="is-top" x={x} y={y} z={z + height} radius={radius} />
    </>
  );
}

/** A block with any outline that has no dents. The corners go clockwise on the screen. */
export function Prism({ outline, z = 0, height }: { outline: readonly Point[]; z?: number; height: number }) {
  return (
    <>
      {outline.map(([x, y], index) => {
        const [nextX, nextY] = outline[(index + 1) % outline.length];
        const facesRight = nextY - y;
        const facesLeft = x - nextX;
        // The walls at the back can't be seen
        if (facesRight + facesLeft <= 0.001) return null;
        return (
          <Face
            key={index}
            className={facesLeft > facesRight ? 'is-left' : 'is-right'}
            corners={[
              [x, y, z],
              [nextX, nextY, z],
              [nextX, nextY, z + height],
              [x, y, z + height],
            ]}
          />
        );
      })}
      <Face className="is-top" corners={outline.map(([x, y]) => [x, y, z + height])} />
    </>
  );
}
export const hexagonAround = (x: number, y: number, radius: number): Point[] =>
  [0, 1, 2, 3, 4, 5].map((corner) => {
    const angle = (corner * Math.PI) / 3;
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
  });

/** A wheel or a lamp on a side of something. */
export function CircleOnSide({ x, y, z = 0, radius, side }: Spot & { radius: number; side: 'left' | 'right' }) {
  const { left, top } = toScreen([x, y, z]);
  const slope = side === 'left' ? 0.5 : -0.5;
  return <circle className="wheel" r={radius * UNIT} transform={`matrix(.866 ${slope} 0 1 ${left} ${top})`} />;
}
