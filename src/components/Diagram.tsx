// The idea of a lesson in two to six pieces. Next to each other on a wide screen, below each other on a phone.
import { Box } from '../drawing/shapes.tsx';
import { pieceFor } from '../diagram/meanings.ts';
import { PIECES, type PieceName } from '../diagram/pieces.tsx';
import { readDiagram, type Part } from '../diagram/read.ts';
import { classes } from './style.ts';

const FALLBACK: PieceName = 'box';

function PartOfDiagram({ part: { label, isMain, arrow } }: { part: Part }) {
  const name = pieceFor(label) ?? FALLBACK;
  const { tone, drawing } = PIECES[name];
  return (
    <li className={classes('part', isMain && 'is-main')}>
      {arrow && (
        <svg className={`part-arrow is-${arrow}`} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3V20M6 14.5L12 20.5L18 14.5" />
        </svg>
      )}
      <svg className="part-piece" data-piece={name} viewBox="-72 -68 144 150" aria-hidden="true">
        <g className="ground">
          <Box x={-0.2} y={-0.2} z={-0.34} width={3} depth={3} height={0.34} />
        </g>
        <g className={tone}>{drawing}</g>
      </svg>
      <span className="part-label">{label}</span>
    </li>
  );
}

export function Diagram({ text }: { text: string }) {
  const rows = readDiagram(text);
  return (
    <div className="diagram" data-columns={Math.max(...rows.map((row) => row.length))}>
      {rows.map((parts, row) => (
        <ol key={row}>
          {parts.map((part, place) => (
            <PartOfDiagram key={place} part={part} />
          ))}
        </ol>
      ))}
    </div>
  );
}
