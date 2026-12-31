// The look of a path that has no world of its own yet: one white plate for each level. A finished level turns gold.
import { viewBoxOf, type View } from '../drawing/projection.ts';
import { Box } from '../drawing/shapes.tsx';
import type { LevelProgress, World } from './world.ts';

const PLATE = { width: 5, depth: 5, height: 0.5 };
const PITCH = 0.85;

/** Plates on top of each other, by the class of each. */
export function PlatePile({ tones }: { tones: (string | undefined)[] }) {
  const top = tones.length * PITCH;
  const view: View = [-7, -top - 0.6, 14, top + 7.8];
  return (
    <svg className="picture" viewBox={viewBoxOf(view)} aria-hidden="true">
      <g className="ground">
        <Box x={-1} y={-1} z={-0.6} width={7} depth={7} height={0.6} />
      </g>
      {tones.map((tone, place) => (
        <g key={place} className={tone}>
          <Box x={0} y={0} z={place * PITCH + 0.3} {...PLATE} />
        </g>
      ))}
    </svg>
  );
}

function toneOf({ state }: LevelProgress, isOpen: boolean) {
  if (state === 'learned') return 'is-on gold';
  return isOpen ? 'is-chosen' : undefined;
}

export const quiet: World = {
  LevelPicture: ({ levels, open }) => <PlatePile tones={levels.map((level, place) => toneOf(level, place === open))} />,
  scenes: {},
};
