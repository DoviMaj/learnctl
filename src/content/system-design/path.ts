import type { Path } from '../types.ts';
import { level as theBasics } from './1-the-basics.ts';
import { level as servingMorePeople } from './2-serving-more-people.ts';
import { level as correctAndSafe } from './3-correct-and-safe.ts';
import { level as liveFastAndShared } from './4-live-fast-and-shared.ts';
import { level as acrossManySystems } from './5-across-many-systems.ts';
import { level as runningItForReal } from './6-running-it-for-real.ts';
import { level as everydayChoices } from './7-everyday-choices.ts';
import { level as deeperIntoData } from './8-deeper-into-data.ts';
import { level as stayingReliable } from './9-staying-reliable.ts';
import { animations } from './animations.ts';
import { projects } from './projects.ts';

export const path: Path = {
  name: 'System design',
  title: 'System design path',
  sections: [
    {
      name: 'Easy',
      summary: 'The parts that appear in every design.',
      levels: [theBasics, servingMorePeople],
      quizId: 0,
    },
    {
      name: 'Medium',
      summary: 'The tools that answer most interview questions.',
      levels: [correctAndSafe, liveFastAndShared],
      quizId: 1,
    },
    {
      name: 'Hard',
      summary: 'Depth, for when the rest feels comfortable.',
      levels: [acrossManySystems, runningItForReal, everydayChoices, deeperIntoData, stayingReliable],
      quizId: 2,
    },
  ],
  projects,
  animations,
};
