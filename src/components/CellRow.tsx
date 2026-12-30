import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import type { CellRow as Row, CellTone } from '../content/types.ts';
import { animate } from '../motion/motion.ts';
import { cellWidthOf, type ShownRow } from '../motion/stage.ts';
import { classes } from './style.ts';

const FADE_MS = 420;

function Cell({ place, text, tone }: { place: string; text: string; tone?: CellTone }) {
  const root = useRef<HTMLSpanElement>(null);
  const shownText = useRef(text);
  useLayoutEffect(() => {
    if (shownText.current === text) return;
    shownText.current = text;
    const pop = [
      { opacity: 0, transform: 'scale(.6)' },
      { opacity: 1, transform: 'none' },
    ];
    animate(root.current?.firstElementChild, pop, FADE_MS);
  }, [text]);
  return (
    <span ref={root} className={classes('cell', tone && `is-${tone}`)} data-cell={place}>
      <b>{text}</b>
    </span>
  );
}

/** How many other signs stand under the same cell, so that this one goes below them. */
const placeInPile = (pointers: ShownRow['pointers'], name: string) => {
  const names = Object.keys(pointers);
  return names.slice(0, names.indexOf(name)).filter((other) => pointers[other] === pointers[name]).length;
};

/** A row of cells with values, and signs under them: an array, the bits of a number or one box in memory. */
export function CellRow({ name, row, shown }: { name: string; row: Row; shown: ShownRow }) {
  const root = useRef<HTMLDivElement>(null);
  const count = row.cells.length;
  useLayoutEffect(() => {
    const appear = [
      { opacity: 0, transform: 'translate(-50%, -50%) scale(.85)' },
      { opacity: 1, transform: 'translate(-50%, -50%)' },
    ];
    animate(root.current, appear, FADE_MS);
  }, []);
  return (
    <div
      ref={root}
      className="cell-row"
      data-row={name}
      style={
        {
          left: `${row.x ?? 50}%`,
          top: `${row.y}%`,
          width: `${cellWidthOf(row) * count}%`,
          '--cells': count,
        } as CSSProperties
      }
    >
      {row.label && <small className={classes('row-label', row.hasIndexes && 'is-above-indexes')}>{row.label}</small>}
      {shown.cells.map((text, index) => (
        <Cell key={index} place={`${name}[${index}]`} text={text} tone={shown.tones[index]} />
      ))}
      {row.hasIndexes &&
        row.cells.map((_, index) => (
          <small key={index} className="cell-index" style={{ left: `${((index + 0.5) / count) * 100}%` }}>
            {index}
          </small>
        ))}
      {Object.entries(shown.pointers).map(([pointer, cell]) => (
        <em
          key={pointer}
          className={classes('cell-pointer', placeInPile(shown.pointers, pointer) > 0 && 'is-below')}
          style={{ left: `${((cell + 0.5) / count) * 100}%` }}
        >
          {pointer}
        </em>
      ))}
    </div>
  );
}
