import type { Path } from '../types.ts';
import { level as basicsOfSecurity } from './1-the-basics-of-security.ts';
import { level as attacksOnWebApps } from './2-attacks-on-web-apps.ts';
import { level as protectingAWholeSystem } from './3-protecting-a-whole-system.ts';
import { level as loginsAndSafeInput } from './4-logins-and-safe-input.ts';
import { level as buildingSafeFeatures } from './5-building-safe-features.ts';
import { animations } from './animations.ts';
import { projects } from './projects.ts';

export const path: Path = {
  name: 'Cybersecurity',
  title: 'Cybersecurity path',
  about: 'How attacks work and how you stop them.',
  sections: [
    { name: 'Easy', summary: 'What everyone who builds software should know.', levels: [basicsOfSecurity] },
    {
      name: 'Medium',
      summary: 'The attacks you’ll meet in web apps, and how to stop them.',
      levels: [attacksOnWebApps, loginsAndSafeInput],
    },
    {
      name: 'Hard',
      summary: 'Protecting a whole company, and reacting when something goes wrong.',
      levels: [protectingAWholeSystem, buildingSafeFeatures],
    },
  ],
  finalQuiz: { id: 3, name: 'Cybersecurity' },
  projects,
  animations,
};
