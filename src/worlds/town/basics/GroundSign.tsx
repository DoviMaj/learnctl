import { toScreen, UNIT, type Point } from '../../../drawing/projection.ts';

interface GroundSignProps {
  text: string;
  at: Point;
  along?: 'x' | 'y';
  /** How high the letters are, in units. */
  size?: number;
  className?: string;
}
/** One short word that lies on something flat, along x or along y, such as the name of a country. */
export function GroundSign({ text, at, along = 'x', size = 1.35, className = 'ground-sign' }: GroundSignProps) {
  const { left, top } = toScreen(at);
  const slant = along === 'x' ? '.866 .5 -.866 .5' : '.866 -.5 .866 .5';
  return (
    <text className={className} fontSize={size * UNIT} transform={`matrix(${slant} ${left} ${top})`}>
      {text}
    </text>
  );
}
