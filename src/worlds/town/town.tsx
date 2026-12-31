// System design: a town that grows. Each lesson that is read gives a building its colour.
import { toScreen, viewBoxOf, type View } from '../../drawing/projection.ts';
import type { LevelProgress, Overview, World } from '../world.ts';
import { BUILDING_HEIGHTS } from './buildings.tsx';
import { buildingLeft, buildingOf, LAND, LevelStrip } from './level.tsx';
import { scenes } from './scenes.tsx';

/** How far the next level lies behind this one, and how much higher. */
const PITCH = 4.7;
const RISE = 1.6;
const LEVEL_COUNT = 9;
const stripAt = (place: number) => ({ y: (LEVEL_COUNT - 1 - place) * PITCH, z: place * RISE });

/** A sign over the building to go on with, or over the end of the road when the quiz is next. */
function NextSign({ progress: { next }, place }: { progress: LevelProgress; place: number }) {
  const { y, z } = stripAt(place);
  const isQuiz = next === undefined;
  const x = isQuiz ? LAND.width - 2 : buildingLeft(next) + 1.2;
  const height = BUILDING_HEIGHTS[isQuiz ? 'yard' : buildingOf(place, next)];
  const { left, top } = toScreen([x, y + 1.2, z + height + 0.8]);
  return (
    <g className="next-sign" transform={`translate(${left} ${top})`}>
      <rect x="-22" y="-47" width="87" height="45" rx="12" />
      <path d="M-10 -3L0 10L10 -3Z" />
      <text x="21.5" y="-16" textAnchor="middle">
        {isQuiz ? 'Quiz' : 'Next'}
      </text>
    </g>
  );
}

const overview: Overview = {
  view: [-36.25, -16.25, 62.5, 50.3],
  labelPoint(place) {
    const { y, z } = stripAt(place);
    return [LAND.width, y + 2.25, z - 1.27];
  },
  Drawing({ levels }) {
    const current = levels.findIndex(({ state }) => state === 'current');
    return (
      <>
        {/* The last level is at the back */}
        {levels.toReversed().map((progress) => {
          const place = levels.indexOf(progress);
          return (
            <LevelStrip
              key={place}
              progress={progress}
              place={place}
              {...stripAt(place)}
              hasOutlines
              // The sign over the level in front would cover them
              hasTrees={current < 0 || place !== current + 1}
            />
          );
        })}
        {current >= 0 && <NextSign progress={levels[current]} place={current} />}
      </>
    );
  },
};

const LEVEL_VIEW: View = [-3.8, -3.9, 21.5, 17];

export const town: World = {
  overview,
  LevelPicture: ({ levels, open }) => (
    <svg className="picture" viewBox={viewBoxOf(LEVEL_VIEW)} aria-hidden="true">
      <LevelStrip progress={levels[open]} place={open} y={0} z={0} hasOutlines={false} hasTrees />
    </svg>
  ),
  scenes,
};
