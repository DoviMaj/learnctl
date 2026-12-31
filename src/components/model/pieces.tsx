// The pieces that models are built with. Their sizes stand in motion/pieces.ts.
import type { ReactNode } from 'react';
import type { CellTone, ModelRow, Point } from '../../content/types.ts';
import { cellSizeOf, cornerOf, CRATE_HEIGHT, footprintOf, PIECES } from '../../motion/pieces.ts';
import { classes } from '../style.ts';
import { Block, Face, Inlay, Line, Value } from './shapes.tsx';

const GAP = 0.06;
const CRATE_INSET = 0.14;
const SLOT_INSET = 0.1;
const SCREEN_INSET = 0.18;
const FLAT_BIT_HEIGHT = 0.16;
const CARD = { width: 1.5, depth: 1.1, height: 0.3 };

const middleOf = ([x, y, z = 0]: Point, width: number, depth: number, height: number): Point => [
  x + width / 2,
  y + depth / 2,
  z + height,
];

/** A yellow box with a value on it. at is its corner at the back. */
export function Crate({ at, width, depth, text }: { at: Point; width: number; depth: number; text: string }) {
  return (
    <g className="is-gold">
      <Block at={at} width={width} depth={depth} height={CRATE_HEIGHT} />
      <Value at={middleOf(at, width, depth, CRATE_HEIGHT)}>{text}</Value>
    </g>
  );
}

/** A flat card for something that is said, asked or returned. Its middle is at 0 0. */
export function Card({ text }: { text: string }) {
  const at: Point = [-CARD.width / 2, -CARD.depth / 2, 0];
  return (
    <g className="is-gold">
      <Block at={at} {...CARD} />
      <Value at={[0, 0, CARD.height]}>{text}</Value>
    </g>
  );
}

/** The crate of a cell of this row, with its middle at 0 0, for the time it moves. */
export function MovingCrate({ row, text }: { row: ModelRow; text: string }) {
  const [width, depth] = cellSizeOf(row).map((side) => side - 2 * CRATE_INSET);
  return <Crate at={[-width / 2, -depth / 2, 0]} width={width} depth={depth} text={text} />;
}

interface CellProps {
  row: ModelRow;
  at: Point;
  text: string;
}

function CrateInCell({ row, at: [x, y, z = 0], text }: CellProps) {
  if (!text) return null;
  const [width, depth] = cellSizeOf(row);
  const corner: Point = [x + CRATE_INSET, y + CRATE_INSET, z + PIECES[row.piece].height];
  return <Crate at={corner} width={width - 2 * CRATE_INSET} depth={depth - 2 * CRATE_INSET} text={text} />;
}

function Plate({ row, at, text }: CellProps) {
  const [width, depth] = cellSizeOf(row);
  const { height } = PIECES.plate;
  return (
    <>
      <Block at={at} width={width - GAP} depth={depth} height={height} />
      <Value at={middleOf(at, width - GAP, depth, height)}>{text}</Value>
    </>
  );
}

/** A 1 is only a little higher, or it would cover the bit behind it. */
function Bit({ row, at, text }: CellProps) {
  const [width, depth] = cellSizeOf(row);
  const isOne = text === '1';
  const height = isOne ? PIECES.bit.height : FLAT_BIT_HEIGHT;
  return (
    // A new key, so that a bit that becomes 1 rises
    <g key={text} className={isOne ? 'is-leaf rises' : undefined}>
      <Block at={at} width={width - GAP} depth={depth} height={height} />
      <Value at={middleOf(at, width - GAP, depth, height)} size={0.8} isLying>
        {text}
      </Value>
    </g>
  );
}

function Slot({ row, at, text }: CellProps) {
  const [width, depth] = cellSizeOf(row);
  const { height } = PIECES.slot;
  const [x, y, z = 0] = at;
  return (
    <>
      <Block at={at} width={width - GAP} depth={depth} height={height} />
      <Inlay
        name="inlay"
        at={[x + SLOT_INSET, y + SLOT_INSET, z + height]}
        width={width - GAP - 2 * SLOT_INSET}
        depth={depth - 2 * SLOT_INSET}
      />
      <CrateInCell row={row} at={at} text={text} />
    </>
  );
}

function Display({ row, at, text }: CellProps) {
  const [width, depth] = cellSizeOf(row);
  const { height } = PIECES.display;
  const [x, y, z = 0] = at;
  return (
    <>
      <Block at={at} width={width} depth={depth} height={height} />
      <Inlay
        name="screen"
        at={[x + SCREEN_INSET, y + SCREEN_INSET, z + height]}
        width={width - 2 * SCREEN_INSET}
        depth={depth - 2 * SCREEN_INSET}
      />
      <Value key={text} at={middleOf(at, width, depth, height)} size={0.95} name="on-screen">
        {text}
      </Value>
    </>
  );
}

const CELLS: Partial<Record<ModelRow['piece'], (props: CellProps) => ReactNode>> = {
  plate: Plate,
  bit: Bit,
  slot: Slot,
  display: Display,
  belt: CrateInCell,
  held: CrateInCell,
};

/** The long block under all crates of a belt. */
function BeltBlock({ row }: { row: ModelRow }) {
  const { x, y, width, depth } = footprintOf(row);
  const { height } = PIECES.belt;
  const [middle, front] = [height / 2, y + depth];
  const line: Point[] = [
    [x + 0.2, front, middle],
    [x + width - 0.2, front, middle],
  ];
  return (
    <g className="is-rust">
      <Block at={row.at} width={width} depth={depth} height={height} />
      <Line name="belt-line" way={line} />
    </g>
  );
}

/** One call on the stack. Its name and state stand on a sign next to it: see ModelLabels. */
function Slab({ row, isCurrent }: { row: ModelRow; isCurrent: boolean }) {
  const [width, depth] = cellSizeOf(row);
  const { height } = PIECES.slab;
  const [x, y, z = 0] = row.at;
  const slit = (from: number, to: number): Point[] => [
    [x + from, y + depth, z + height * 0.38],
    [x + to, y + depth, z + height * 0.38],
    [x + to, y + depth, z + height * 0.62],
    [x + from, y + depth, z + height * 0.62],
  ];
  return (
    <g className={isCurrent ? 'is-leaf' : undefined}>
      <Block at={row.at} width={width} depth={depth} height={height - GAP} />
      <Face name="lamp" corners={slit(0.35, 0.65)} />
      <Face name="slit" corners={slit(0.95, width - 0.4)} />
    </g>
  );
}

interface RowPieceProps {
  row: ModelRow;
  cells: string[];
  tones: Record<number, CellTone>;
  /** Their value is on its way to another place. */
  isLeaving: (cell: number) => boolean;
}
export function RowPiece({ row, cells, tones, isLeaving }: RowPieceProps) {
  if (PIECES[row.piece].isOneBlock) {
    const tone = Object.values(tones)[0];
    return (
      <g className={classes('cell', tone && `is-${tone}`)}>
        <Slab row={row} isCurrent={tone !== undefined} />
      </g>
    );
  }
  const Cell = CELLS[row.piece];
  if (!Cell) return null;
  return (
    <>
      {row.piece === 'belt' && <BeltBlock row={row} />}
      {cells.map((text, index) => (
        <g key={index} className={classes('cell', tones[index] && `is-${tones[index]}`)}>
          <Cell row={row} at={cornerOf(row, index)} text={isLeaving(index) ? '' : text} />
        </g>
      ))}
    </>
  );
}
