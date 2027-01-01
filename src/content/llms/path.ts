import type { Path } from '../types.ts';
import { level as howLlmsWork } from './1-how-llms-work.ts';
import { level as buildingWithLlms } from './2-building-with-llms.ts';
import { level as llmsInProduction } from './3-llms-in-production.ts';
import { level as everydayLlmChoices } from './4-everyday-llm-choices.ts';
import { level as advancedLlmSystems } from './5-advanced-llm-systems.ts';
import { animations as underTheHoodAnimations } from './6-animations.ts';
import { level as underTheHood } from './6-under-the-hood.ts';
import { animations as localAiAnimations } from './7-animations.ts';
import { level as localAi } from './7-local-ai.ts';
import { animations as buildingAgentsAnimations } from './8-animations.ts';
import { level as buildingAgents } from './8-building-agents.ts';
import { animations } from './animations.ts';
import { projects } from './projects.ts';

export const path: Path = {
  name: 'LLMs',
  title: 'LLM path',
  about: 'How AI language models work and how to build with them.',
  sections: [
    { name: 'Easy', summary: 'What’s inside, without any math.', levels: [howLlmsWork] },
    {
      name: 'Medium',
      summary: 'The building blocks of most AI features.',
      levels: [buildingWithLlms, everydayLlmChoices],
    },
    {
      name: 'Hard',
      summary: 'What changes when real people use it.',
      levels: [llmsInProduction, advancedLlmSystems, underTheHood, localAi, buildingAgents],
    },
  ],
  finalQuiz: { id: 4, name: 'LLM' },
  projects,
  animations: { ...animations, ...underTheHoodAnimations, ...localAiAnimations, ...buildingAgentsAnimations },
};
