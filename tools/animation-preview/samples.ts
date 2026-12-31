// The animations to look at. Their questions stand here until their lessons exist.
import { animations } from '../../src/content/computer-science/animations.ts';
import type { Animation, AskingLesson } from '../../src/content/types.ts';

interface Sample {
  name: string;
  title: string;
  about: string;
  lesson: AskingLesson;
}
export const SAMPLES: Sample[] = [
  {
    name: 'cs-binary',
    title: 'Binary and bytes',
    about: 'Shows switches that turn on, and cards that carry a value.',
    lesson: {
      id: 200,
      whatNext: {
        frame: 3,
        question: 'We have 12 and want 13. Which bit becomes 1 next?',
        right: 'The one worth 1',
        wrong: ['The one worth 2', 'The one worth 16'],
        why: '12 plus 2 would be 14, and that’s too much. Only 1 is missing.',
      },
    },
  },
  {
    name: 'cs-stack',
    title: 'The stack',
    about: 'Shows a pile that grows and shrinks.',
    lesson: {
      id: 206,
      whatNext: {
        frame: 3,
        question: 'The call sum(1) now has its result, 1. What happens next?',
        right: 'It returns 1 to sum(2)',
        wrong: ['Your program gets 1 and is done', 'It calls sum(0) again'],
        why: 'Each call returns to the one below it, and sum(2) is still waiting to add its own number.',
      },
    },
  },
  {
    name: 'cs-collisions',
    title: 'Collisions and growing',
    about: 'Shows crates that move from place to place, signs, and a row that takes the place of another.',
    lesson: {
      id: 214,
      whatNext: {
        frame: 1,
        question: 'Slot 2 is already taken. What does this table do with “bird”?',
        right: 'It puts it in the next free slot',
        wrong: ['It replaces “cat” with it', 'It refuses it'],
        why: 'Both keys must be kept, so the table looks for another place.',
      },
    },
  },
];

export const animationOf = ({ name }: Sample): Animation => animations[name];

/** Everything the voice says in them. */
export const spokenInSamples = () =>
  SAMPLES.flatMap((sample) => {
    const { whatNext } = sample.lesson;
    const asked = whatNext ? [whatNext.question, whatNext.right, ...whatNext.wrong, whatNext.why] : [];
    return [sample.title, sample.about, ...animationOf(sample).frames.map(({ caption }) => caption), ...asked];
  });
