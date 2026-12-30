import { IconTile } from './IconTile.tsx';

const SEPARATOR = / ([><·]) /;

/** See "diagram" in content/types.ts for how the text is written. */
export function Diagram({ text }: { text: string }) {
  return (
    <div className="diagram">
      {text.split(SEPARATOR).map((piece, index) => {
        if (piece === '>') return <i key={index}>→</i>;
        if (piece === '<') return <i key={index}>←</i>;
        if (piece === '·') return <hr key={index} />;
        const label = piece.replace('*', '');
        return (
          <span key={index} className={piece.includes('*') ? 'is-focus' : ''}>
            <IconTile label={label} />
            {label}
          </span>
        );
      })}
    </div>
  );
}
