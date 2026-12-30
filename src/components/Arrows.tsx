import { useLayoutEffect, useRef } from 'react';
import type { Animation, Arrow } from '../content/types.ts';
import { animate } from '../motion/motion.ts';
import { arrowEnds, type Size } from '../motion/stage.ts';

const HEAD = 'M-8 -5 0 0-8 5';
const FADE_MS = 520;

function OneArrow({ name, ends }: { name: string; ends: ReturnType<typeof arrowEnds> }) {
  const root = useRef<SVGGElement>(null);
  useLayoutEffect(() => animate(root.current, [{ opacity: 0 }, { opacity: 1 }], FADE_MS), []);
  const { start, end, angle } = ends;
  return (
    <g ref={root} className="arrow" data-arrow={name}>
      <path d={`M${start.x} ${start.y} ${end.x} ${end.y}`} />
      <path d={HEAD} transform={`translate(${end.x} ${end.y}) rotate(${angle})`} />
    </g>
  );
}

interface ArrowsProps {
  animation: Animation;
  arrows: Record<string, Arrow>;
  size: Size;
}
export function Arrows({ animation, arrows, size }: ArrowsProps) {
  if (size.width === 0) return null;
  return Object.entries(arrows).map(([name, arrow]) => (
    // A turned arrow is a new one, so it fades in at its new place
    <OneArrow key={`${name} ${arrow.from} ${arrow.to}`} name={name} ends={arrowEnds(animation, arrow, size)} />
  ));
}
