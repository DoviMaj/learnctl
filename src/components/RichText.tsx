import type { RichText as Text } from '../content/types.ts';

const MARKED = /(\*\*.+?\*\*|`.+?`)/;

/** **bold** and `code`, without ever putting HTML on the page. */
export function RichText({ text }: { text: Text }) {
  return text.split(MARKED).map((piece, index) => {
    if (piece.startsWith('**')) return <b key={index}>{piece.slice(2, -2)}</b>;
    if (piece.startsWith('`')) return <code key={index}>{piece.slice(1, -1)}</code>;
    return piece;
  });
}
