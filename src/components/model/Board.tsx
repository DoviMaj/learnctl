import type { Point } from '../../content/types.ts';
import { outlineAround, type Footprint } from '../../motion/isometric.ts';
import { BOARD_HEIGHT, BOARD_MARGIN } from '../../motion/pieces.ts';
import { Face, Line, useSpot } from './shapes.tsx';

const TRACE_MARGIN = BOARD_MARGIN - 0.32;
const CONTACT = { width: 0.22, step: 0.42, top: -0.12, bottom: -0.43 };

const below = ([x, y]: Point): Point => [x, y, -BOARD_HEIGHT];

/** Which side of the board an edge belongs to, or undefined if it's at the back. */
function sideOf([startX, startY]: Point, [endX, endY]: Point) {
  const [towardsRight, towardsLeft] = [endY - startY, startX - endX];
  if (towardsRight + towardsLeft <= 0.01) return undefined;
  if (Math.abs(towardsRight - towardsLeft) < 0.01) return 'side-front';
  return towardsLeft > towardsRight ? 'side-left' : 'side-right';
}

/** The gold contacts at the edge of a circuit board, on its left side. */
function Contacts({ outline }: { outline: Point[] }) {
  const front = Math.max(...outline.map(([, y]) => y));
  const edge = outline.filter(([, y]) => front - y < 0.01).map(([x]) => x);
  const [start, end] = [Math.min(...edge), Math.max(...edge)];
  const count = Math.max(0, Math.floor((end - start - CONTACT.step) / CONTACT.step));
  const first = (start + end - (count - 1) * CONTACT.step - CONTACT.width) / 2;
  return Array.from({ length: count }, (_, index) => {
    const x = first + index * CONTACT.step;
    const corners: Point[] = [
      [x, front, CONTACT.bottom],
      [x + CONTACT.width, front, CONTACT.bottom],
      [x + CONTACT.width, front, CONTACT.top],
      [x, front, CONTACT.top],
    ];
    return <Face key={index} name="contact" corners={corners} />;
  });
}

/** Everything stands on a circuit board: it has a trace along its edge, solder points and gold contacts. */
export function Board({ footprints }: { footprints: Footprint[] }) {
  const spot = useSpot();
  const outline = outlineAround(footprints, BOARD_MARGIN);
  const trace = outlineAround(footprints, TRACE_MARGIN);
  return (
    <g className="board">
      {outline.map((corner, index) => {
        const next = outline[(index + 1) % outline.length];
        const side = sideOf(corner, next);
        return side && <Face key={index} name={side} corners={[corner, next, below(next), below(corner)]} />;
      })}
      <Face name="side-top" corners={outline} />
      <Contacts outline={outline} />
      <Line name="wire" way={[...trace, trace[0]]} />
      {trace.map((corner, index) => {
        const { x, y } = spot(corner);
        return <ellipse key={index} className="solder" cx={x} cy={y} rx={4} ry={2.3} />;
      })}
    </g>
  );
}
