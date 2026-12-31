import { useMemo, type CSSProperties, type RefObject } from 'react';
import type { Animation, Model, StagePlace } from '../../content/types.ts';
import { fitModel, footprintsOf, isCrateMove, rowsFromBack, rowsInUse, wayOfWire } from '../../motion/pieces.ts';
import { leavingCells, pictureAt, readPlace, type ShownRow } from '../../motion/stage.ts';
import { classes } from '../style.ts';
import { useSizeOf } from '../useSizeOf.ts';
import { Board } from './Board.tsx';
import { ModelLabels } from './ModelLabels.tsx';
import { Card, MovingCrate, RowPiece } from './pieces.tsx';
import { Line, UnitContext } from './shapes.tsx';

function Wires({ model, animation, frame }: { model: Model; animation: Animation; frame: number }) {
  const { moves } = animation.frames[frame];
  const isLive = ([first, second]: [StagePlace, StagePlace]) =>
    moves.some(({ from, to }) => (from === first && to === second) || (from === second && to === first));
  return model.wires?.map((wire) => (
    <Line key={wire.join()} name={classes('wire', isLive(wire) && 'is-live')} way={wayOfWire(model, wire)} />
  ));
}

/** What moves in this frame. motion/carry.ts makes it seen and moves it. */
function Cargo({ model, animation, frame }: { model: Model; animation: Animation; frame: number }) {
  return animation.frames[frame].moves.map(({ from, label }, index) => (
    <g key={`${frame} ${index}`} className="cargo" data-move={index}>
      {isCrateMove(animation, frame, index) ? (
        <MovingCrate row={model.rows[readPlace(from).name]} text={label} />
      ) : (
        <Card text={label} />
      )}
    </g>
  ));
}

interface ModelStageProps {
  animation: Animation;
  model: Model;
  frame: number;
  /** The moves of this frame have arrived, so its results show. */
  isSettled: boolean;
  /** Rows that already got everything of this frame. */
  landed: ReadonlySet<string>;
  root: RefObject<HTMLDivElement | null>;
}
/** An animation drawn in 3D. */
export function ModelStage({ animation, model, frame, isSettled, landed, root }: ModelStageProps) {
  const size = useSizeOf(root);
  const fit = useMemo(() => fitModel(model, size), [model, size]);
  const { rows, hidden } = pictureAt(animation, frame, isSettled, landed);
  const used = rowsInUse(animation, frame);
  const leaving = isSettled ? new Set<StagePlace>() : leavingCells(animation, frame);
  const isLeaving = (name: string) => (cell: number) => leaving.has(`${name}[${cell}]`) || leaving.has(name);
  // What a sign says about a value goes with that value
  const shownRow = (name: string): ShownRow => {
    const { cells, tones, pointers } = rows[name];
    const stays = ([, cell]: [string, number]) => !isLeaving(name)(cell);
    return {
      cells,
      tones: Object.fromEntries(Object.entries(tones).filter(([cell]) => !isLeaving(name)(Number(cell)))),
      pointers: Object.fromEntries(Object.entries(pointers).filter(stays)),
    };
  };
  const shown = Object.fromEntries(Object.keys(rows).map((name) => [name, shownRow(name)]));
  const lookOf = (name: string) => ({
    className: classes(
      'model-row',
      hidden.has(name) && 'is-gone',
      used.size > 0 && !used.has(name) && 'is-further-back',
    ),
    // Rows that come in together do so one after the other
    style: { '--order': Math.max(0, animation.frames[frame].appear?.indexOf(name) ?? 0) } as CSSProperties,
  });
  const origin = `translate(${fit.left} ${fit.top})`;
  return (
    <div className="stage model" data-world={model.world} ref={root}>
      {size.width > 0 && (
        <UnitContext value={fit.unit}>
          <svg aria-hidden="true">
            <g transform={origin}>
              <Board footprints={footprintsOf(model)} />
              <Wires model={model} animation={animation} frame={frame} />
              {rowsFromBack(model).map(([name, row]) => (
                <g key={name} data-row={name} {...lookOf(name)}>
                  <RowPiece row={row} {...shown[name]} isLeaving={isLeaving(name)} />
                </g>
              ))}
            </g>
          </svg>
          <ModelLabels model={model} fit={fit} rows={shown} lookOf={lookOf} />
          <svg className="in-front" aria-hidden="true">
            <Cargo model={model} animation={animation} frame={frame} />
          </svg>
        </UnitContext>
      )}
    </div>
  );
}
