import type { Path } from '../types.ts';
import { level as firstTasks } from './1-first-tasks.ts';
import { level as trustingTheResult } from './2-trusting-the-result.ts';
import { animations } from './animations.ts';
import { projects } from './projects.ts';

export const path: Path = {
  name: 'Agentic coding',
  title: 'Agentic coding path',
  about: 'Hand work to AI agents, and check what comes back.',
  sections: [
    {
      name: 'Easy',
      summary: 'Give an agent its first tasks without risk, and check the result.',
      levels: [firstTasks, trustingTheResult],
    },
  ],
  moreToCome: 'Next: how to set up a project for agents, and how to work with several at once.',
  projects,
  animations,
};
