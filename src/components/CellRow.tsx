import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import type { CellRow as Row, CellTone } from '../content/types.ts';
import { animate } from '../motion/motion.ts';
import type { ShownRow } from '../motion/stage.ts';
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

/** A row of cells with values, and signs under them: files, tests or steps one after the other. */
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
          left: '50%',
          top: `${row.y}%`,
          width: `${row.cellWidth * count}%`,
          '--cells': count,
        } as CSSProperties
      }
    >
      {row.label && <small className="row-label">{row.label}</small>}
      {shown.cells.map((text, index) => (
        <Cell key={index} place={`${name}[${index}]`} text={text} tone={shown.tones[index]} />
      ))}
      {Object.entries(shown.pointers).map(([pointer, cell]) => (
        <em key={pointer} className="cell-pointer" style={{ left: `${((cell + 0.5) / count) * 100}%` }}>
          {pointer}
        </em>
      ))}
    </div>
  );
}
