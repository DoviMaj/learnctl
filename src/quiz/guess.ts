// The questions a lesson asks along the way. They count for nothing, so they are apart from the quizzes.
import type { Guess } from '../content/types.ts';
import { keyOf } from '../voice/speech-text.ts';

/** Stands in for the number of an option. */
export const SKIPPED = -1;

/** Mixed, but always in the same order: the voice names the options by their number. */
export function optionsOf({ question, right, wrong }: Guess) {
  const placeOf = (text: string) => keyOf(`${question} ${text}`);
  return [right, ...wrong].toSorted((first, second) => (placeOf(first) < placeOf(second) ? -1 : 1));
}

export const isRightGuess = (guess: Guess, answer: number) => optionsOf(guess)[answer] === guess.right;

/** The question and its options, as they are read aloud. */
export const spokenGuess = (guess: Guess) => [
  guess.question,
  ...optionsOf(guess).flatMap((text, index) => [`Option ${index + 1}:`, text]),
];
