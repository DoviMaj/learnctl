import type { Path } from '../types.ts';
import { level as firstTasks } from './1-first-tasks.ts';
import { animations } from './animations.ts';
import { projects } from './projects.ts';

export const path: Path = {
  name: 'Coding with agents',
  title: 'Coding with agents path',
  about: 'How to give work to a coding agent and know that the result is right. It works with any agent.',
  sections: [{ name: 'Easy', summary: 'Give an agent its first tasks, without risk.', levels: [firstTasks] }],
  moreToCome:
    'Next: how to trust the result, how to set up a project for agents, and how to work with several at once.',
  projects,
  animations,
};
