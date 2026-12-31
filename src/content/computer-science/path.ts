import type { Path } from '../types.ts';
import { animations } from './animations.ts';

export const path: Path = {
  name: 'Computer science',
  title: 'Computer science path',
  about: 'What a computer does with your data while a program runs.',
  sections: [],
  samples: [
    { animation: 'cs-binary', name: 'Binary and bytes', about: 'How eight bits hold a number.' },
    { animation: 'cs-stack', name: 'The stack', about: 'How a program remembers which calls are still waiting.' },
    {
      animation: 'cs-collisions',
      name: 'Collisions and growing',
      about: 'What a hash table does when two keys want the same slot.',
    },
  ],
  moreToCome: 'Next: the lessons of the first level.',
  projects: {},
  animations,
};
