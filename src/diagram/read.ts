// Reads the text of a diagram: see "diagram" in content/types.ts.

export interface Part {
  label: string;
  /** The one the diagram is about. */
  isMain: boolean;
  /** Which way the arrow from the part before points. undefined: there is none. */
  arrow?: 'on' | 'back';
}

const SEPARATOR = / ([><·]) /;

/** Names that stay small at the start of a label. */
const SMALL_NAMES = /^npm\b/;
const withCapital = (label: string) =>
  SMALL_NAMES.test(label) ? label : label.replace(/^\p{Ll}/u, (letter) => letter.toUpperCase());

/** Rows of parts. Parts that only stand next to each other, without any arrow, are one row. */
export function readDiagram(text: string): Part[][] {
  const pieces = text.split(SEPARATOR);
  const hasArrows = pieces.some((piece) => piece === '>' || piece === '<');
  const rows: Part[][] = [[]];
  for (let index = 0; index < pieces.length; index += 2) {
    const [before, piece] = [pieces[index - 1], pieces[index]];
    if (before === '·' && hasArrows) rows.push([]);
    const arrow = before === '>' ? 'on' : before === '<' ? 'back' : undefined;
    rows[rows.length - 1].push({ label: withCapital(piece.replace('*', '')), isMain: piece.includes('*'), arrow });
  }
  return rows;
}
