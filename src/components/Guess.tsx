import { useLayoutEffect, useRef } from 'react';
import type { Guess } from '../content/types.ts';
import { animate } from '../motion/motion.ts';
import { isRightGuess, optionsOf, SKIPPED } from '../quiz/guess.ts';
import { silentShortcut } from '../shortcuts.ts';
import { speaks } from '../voice/lines.ts';
import { classes } from './style.ts';

/** One tap or number key answers. */
export function GuessOptions({ guess, onAnswer }: { guess: Guess; onAnswer: (answer: number) => void }) {
  return (
    <div className="options">
      {optionsOf(guess).map((text, index) => (
        <button
          key={text}
          ref={speaks(`Option ${index + 1}:`, text)}
          className="option"
          type="button"
          onClick={() => onAnswer(index)}
          {...silentShortcut(String(index + 1))}
        >
          <kbd>{index + 1}</kbd>
          <span>{text}</span>
        </button>
      ))}
    </div>
  );
}

function verdictOf(guess: Guess, answer: number) {
  if (answer === SKIPPED) return 'The answer';
  return isRightGuess(guess, answer) ? 'Correct' : 'Not quite';
}

const RISE = [
  { opacity: 0, transform: 'translateY(8px)' },
  { opacity: 1, transform: 'none' },
];

export function GuessAnswer({ guess, answer }: { guess: Guess; answer: number }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => animate(root.current, RISE), []);
  const verdict = verdictOf(guess, answer);
  const isRight = isRightGuess(guess, answer);
  return (
    <div ref={root} className={classes('guess-answer', isRight && 'is-correct')} role="status">
      <b ref={speaks(verdict)}>{verdict}</b>
      {!isRight && <p ref={speaks(guess.right)}>{guess.right}</p>}
      <p ref={speaks(guess.why)}>{guess.why}</p>
    </div>
  );
}
