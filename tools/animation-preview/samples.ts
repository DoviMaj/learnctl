// The animations to look at before their lessons exist.
import { animations } from '../../src/content/computer-science/animations.ts';
import type { Animation } from '../../src/content/types.ts';

interface Sample {
  name: string;
  title: string;
  about: string;
}
export const SAMPLES: Sample[] = [
  {
    name: 'cs-binary',
    title: 'Binary and bytes',
    about: 'Shows switches that turn on, and cards that carry a value.',
  },
  {
    name: 'cs-stack',
    title: 'The stack',
    about: 'Shows a pile that grows and shrinks.',
  },
  {
    name: 'cs-collisions',
    title: 'Collisions and growing',
    about: 'Shows crates that move from place to place, signs, and a row that takes the place of another.',
  },
];

export const animationOf = ({ name }: Sample): Animation => animations[name];

/** Everything the voice says in them. */
export const spokenInSamples = () =>
  SAMPLES.flatMap((sample) => [
    sample.title,
    sample.about,
    ...animationOf(sample).frames.map(({ caption }) => caption),
  ]);
