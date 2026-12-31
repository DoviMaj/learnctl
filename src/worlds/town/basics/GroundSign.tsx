import { toScreen, UNIT, type Point } from '../../../drawing/projection.ts';

/** One short word that lies on the ground, along x or along y, such as the name of a country. */
export function GroundSign({ text, at, along = 'x' }: { text: string; at: Point; along?: 'x' | 'y' }) {
  const { left, top } = toScreen(at);
  const slant = along === 'x' ? '.866 .5 -.866 .5' : '.866 -.5 .866 .5';
  return (
    <text className="ground-sign" fontSize={1.35 * UNIT} transform={`matrix(${slant} ${left} ${top})`}>
      {text}
    </text>
  );
}
