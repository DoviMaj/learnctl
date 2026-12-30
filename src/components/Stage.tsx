import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { Animation, NodeState } from '../content/types.ts';
import { lineName } from '../motion/flight.ts';
import { animate } from '../motion/motion.ts';
import { centreOf, nodeTop, pictureAt } from '../motion/stage.ts';
import { Arrows } from './Arrows.tsx';
import { CellRow } from './CellRow.tsx';
import { IconTile } from './IconTile.tsx';
import { classes } from './style.ts';

/** The dotted lines between nodes that send each other something. Cells and arrows do without. */
function linesOf({ nodes, frames }: Animation) {
  const moves = frames.flatMap((frame) => frame.moves).filter(({ from, to }) => nodes[from] && nodes[to]);
  const names = new Set(moves.map(({ from, to }) => lineName(from, to)));
  return [...names].map((name) => ({ name, ends: name.split('>') }));
}

function StageNode({ name, node, state }: { name: string; node: Animation['nodes'][string]; state?: NodeState }) {
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef<NodeState | undefined>(undefined);
  useLayoutEffect(() => {
    const isSame = shown.current?.text === state?.text && shown.current?.tone === state?.tone;
    shown.current = state;
    if (isSame || !state?.text) return;
    const appear = [
      { opacity: 0, transform: 'translateY(-5px) scale(.85)' },
      { opacity: 1, transform: 'none' },
    ];
    animate(root.current?.querySelector(':scope > span'), appear, 420);
    if (!state.tone) return;
    const pulse = [
      { transform: 'scale(1)' },
      { transform: state.tone === 'good' ? 'scale(1.1)' : 'scale(.93)' },
      { transform: 'scale(1)' },
    ];
    animate(root.current?.querySelector('.icon-tile'), pulse, 460);
  });
  return (
    <div
      ref={root}
      className={classes('node', state?.tone)}
      data-node={name}
      style={{ left: `${node.x}%`, top: `${nodeTop(node.y)}%` }}
    >
      <IconTile label={node.label} />
      <b>{node.label}</b>
      <span>{state?.text}</span>
    </div>
  );
}

function enterNode(node: Element, delayMs = 0) {
  const icon = [
    { opacity: 0, transform: 'scale(.4)' },
    { opacity: 1, transform: 'scale(1.06)', offset: 0.65 },
    { opacity: 1, transform: 'none' },
  ];
  animate(node.querySelector('.icon-tile'), icon, 560, delayMs);
  animate(node.querySelector('b'), [{ opacity: 0 }, { opacity: 1 }], 400, delayMs + 160);
}

function enterStage(stage: HTMLElement) {
  stage.querySelectorAll('.node').forEach((node, index) => enterNode(node, index * 70));
  stage.querySelectorAll('line:not(.flow)').forEach((line, index) => {
    animate(line, [{ opacity: 0 }, { opacity: 0.6 }], 700, 250 + index * 60);
  });
}

/** Follows the size of the stage, because arrows end at the edges of boxes that are partly measured in pixels. */
function useSizeOf(element: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const { current } = element;
    if (!current) return;
    const measure = () => setSize({ width: current.clientWidth, height: current.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(current);
    return () => observer.disconnect();
  }, [element]);
  return size;
}

interface StageProps {
  animation: Animation;
  frame: number;
  /** The moves of this frame have arrived, so its results show. */
  isSettled: boolean;
  root: RefObject<HTMLDivElement | null>;
}
export function Stage({ animation, frame, isSettled, root }: StageProps) {
  const { states, rows, arrows, hidden } = pictureAt(animation, frame, isSettled);
  const shownNodes = Object.keys(animation.nodes).filter((name) => !hidden.has(name));
  const size = useSizeOf(root);
  const nodesBefore = useRef(shownNodes);
  useLayoutEffect(() => {
    if (root.current) enterStage(root.current);
  }, [root]);
  useLayoutEffect(() => {
    const isNew = (name: string) => !nodesBefore.current.includes(name);
    for (const name of shownNodes.filter(isNew)) {
      const node = root.current?.querySelector(`[data-node="${name}"]`);
      if (node) enterNode(node);
    }
    nodesBefore.current = shownNodes;
  });
  return (
    <div className="stage" ref={root}>
      <svg aria-hidden="true">
        {linesOf(animation)
          .filter(({ ends }) => ends.every((end) => !hidden.has(end)))
          .map(({ name, ends }) => {
            const [start, end] = ends.map((node) => centreOf(animation, node));
            const place = { x1: `${start.x}%`, y1: `${start.y}%`, x2: `${end.x}%`, y2: `${end.y}%` };
            return (
              <g key={name}>
                <line {...place} />
                <line {...place} className="flow" pathLength={1} data-line={name} />
              </g>
            );
          })}
      </svg>
      {shownNodes.map((name) => (
        <StageNode key={name} name={name} node={animation.nodes[name]} state={states[name]} />
      ))}
      {Object.entries(animation.rows ?? {})
        .filter(([name]) => !hidden.has(name))
        .map(([name, row]) => (
          <CellRow key={name} name={name} row={row} shown={rows[name]} />
        ))}
      <svg aria-hidden="true">
        <Arrows animation={animation} arrows={arrows} size={size} />
      </svg>
    </div>
  );
}
