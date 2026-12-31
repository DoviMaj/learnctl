// The animations to look at before their lessons exist: those that a path names in its samples.
import { animationByName, PATHS } from '../../src/content/index.ts';
import type { Animation } from '../../src/content/types.ts';

interface Sample {
  name: string;
  title: string;
  about: string;
}
export const SAMPLES = PATHS.flatMap(({ samples = [] }) => samples).map(({ animation, name, about }): Sample => ({
  name: animation,
  title: name,
  about,
}));

export const animationOf = ({ name }: Sample): Animation => animationByName(name);
