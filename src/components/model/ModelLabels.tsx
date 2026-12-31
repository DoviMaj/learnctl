import type { CSSProperties, ReactNode } from 'react';
import type { CellTone, Model, ModelRow, Point } from '../../content/types.ts';
import { toPixels, type Fit } from '../../motion/isometric.ts';
import { cellSizeOf, cornerOf, CRATE_HEIGHT, footprintOf, PIECES } from '../../motion/pieces.ts';
import type { ShownRow } from '../../motion/stage.ts';
import { classes } from '../style.ts';

const INDEX_IN_FRONT = 0.42;
/** Signs stand in front of the indexes, because above the crates they would cover the values further back. */
const POINTER_IN_FRONT = 1.45;

interface LabelProps {
  fit: Fit;
  at: Point;
  kind: 'sign' | 'state-sign' | 'index' | 'pointer' | 'mark';
  tone?: CellTone;
  children: ReactNode;
}
/** Always upright and never smaller than what can be read, however small the model is. */
function Label({ fit, at, kind, tone, children }: LabelProps) {
  const { left, top } = toPixels(fit, at);
  return (
    <span className={classes('model-label', `is-${kind}`, tone && `is-${tone}`)} style={{ left, top } as CSSProperties}>
      {children}
    </span>
  );
}

/** Good and bad are never only a colour. */
const MARKS: Partial<Record<CellTone, string>> = { good: '✓', bad: '!' };

function topOfContent({ piece }: ModelRow) {
  const { height, holdsCrates } = PIECES[piece];
  return height + (holdsCrates ? CRATE_HEIGHT : 0);
}

/**
 * At the right corner of a cell. Bits stand too close to each other for that, so theirs is on the board in front, and
 * the one of a display is on its left, away from the rows behind it.
 */
function markSpotOf(row: ModelRow, cell: number): Point {
  const [x, y, z] = cornerOf(row, cell);
  const [width, depth] = cellSizeOf(row);
  if (row.piece === 'bit') return [x + width / 2, y + depth + INDEX_IN_FRONT];
  if (row.piece === 'display') return [x, y + depth, z + topOfContent(row)];
  return [x + width, y, z + topOfContent(row)];
}

function CellLabels({ fit, row, shown }: { fit: Fit; row: ModelRow; shown: ShownRow }) {
  const [width, depth] = cellSizeOf(row);
  return (
    <>
      {row.hasIndexes &&
        row.cells.map((_, index) => {
          const [x, y] = cornerOf(row, index);
          return (
            <Label key={index} fit={fit} at={[x + width / 2, y + depth + INDEX_IN_FRONT]} kind="index">
              {index}
            </Label>
          );
        })}
      {Object.entries(shown.tones).map(([cell, tone]) => {
        return (
          MARKS[tone] && (
            <Label key={cell} fit={fit} at={markSpotOf(row, Number(cell))} kind="mark" tone={tone}>
              {MARKS[tone]}
            </Label>
          )
        );
      })}
      {Object.entries(shown.pointers).map(([pointer, cell]) => {
        const [x, y] = cornerOf(row, cell);
        return (
          <Label key={pointer} fit={fit} at={[x + width / 2, y + depth + POINTER_IN_FRONT]} kind="pointer">
            {pointer}
          </Label>
        );
      })}
    </>
  );
}

/** The sign of a slab: its name and what it's doing. */
function SlabLabel({ fit, row, shown }: { fit: Fit; row: ModelRow; shown: ShownRow }) {
  const { x, y, width } = footprintOf(row);
  const [name, state] = shown.cells;
  const tone = Object.values(shown.tones)[0];
  return (
    <Label fit={fit} at={[x + width, y, (row.at[2] ?? 0) + PIECES.slab.height / 2]} kind="state-sign" tone={tone}>
      <b>{name}</b>
      <span key={state}>{state}</span>
    </Label>
  );
}

interface ModelLabelsProps {
  model: Model;
  fit: Fit;
  rows: Record<string, ShownRow>;
  /** What the group of a row gets, the same as its drawing. */
  lookOf: (name: string) => { className: string; style: CSSProperties };
}
export function ModelLabels({ model, fit, rows, lookOf }: ModelLabelsProps) {
  return Object.entries(model.rows).map(([name, row]) => (
    <div key={name} {...lookOf(name)}>
      {row.label && (
        <Label fit={fit} at={row.label.at} kind="sign">
          {row.label.text}
        </Label>
      )}
      {PIECES[row.piece].isOneBlock ? (
        <SlabLabel fit={fit} row={row} shown={rows[name]} />
      ) : (
        <CellLabels fit={fit} row={row} shown={rows[name]} />
      )}
    </div>
  ));
}
