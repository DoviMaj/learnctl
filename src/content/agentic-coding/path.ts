import type { Path } from '../types.ts';
import { level as firstTasks } from './1-first-tasks.ts';
import { level as trustingTheResult } from './2-trusting-the-result.ts';
import { level as settingUpTheProject } from './3-setting-up-the-project.ts';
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
    {
      name: 'Medium',
      summary: 'Prepare a project so that agents work well in it, and can’t do much harm.',
      levels: [settingUpTheProject],
    },
  ],
  moreToCome: 'Next: how to work with several agents at once.',
  projects,
  animations,
};
