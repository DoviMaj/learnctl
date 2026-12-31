import { toScreen, UNIT, type Point } from '../../../drawing/projection.ts';

interface GroundSignProps {
  text: string;
  at: Point;
  along?: 'x' | 'y';
  /** How high the letters are, in units. */
  size?: number;
}
/**
 * The title of a piece of land, such as the name of a country: one short word that lies on it, along x or along y.
 * Everything else that people read stands straight: see drawing/upright.tsx.
 */
export function GroundSign({ text, at, along = 'x', size = 1.35 }: GroundSignProps) {
  const { left, top } = toScreen(at);
  const slant = along === 'x' ? '.866 .5 -.866 .5' : '.866 -.5 .866 .5';
  return (
    <text className="ground-sign" fontSize={size * UNIT} transform={`matrix(${slant} ${left} ${top})`}>
      {text}
    </text>
  );
}
