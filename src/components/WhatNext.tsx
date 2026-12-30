import { useLayoutEffect, useRef } from 'react';
import type { AskingLesson } from '../content/types.ts';
import { animate, scrollBehavior } from '../motion/motion.ts';
import { answerGuess, useSession, whatNextKey } from '../session.ts';
import { GuessAnswer, GuessOptions } from './Guess.tsx';

const ACTION_BAR_HEIGHT = 100;
const RISE = [
  { opacity: 0, transform: 'translateY(8px)' },
  { opacity: 1, transform: 'none' },
];

/** Moves the page so that all options can be seen, unless the person is reading something else. */
function bringIntoView(panel: HTMLElement) {
  const { top, bottom } = panel.getBoundingClientRect();
  const below = bottom - (innerHeight - ACTION_BAR_HEIGHT);
  const isPartlySeen = top > 0 && top < innerHeight;
  if (below > 0 && isPartlySeen) scrollBy({ top: below, behavior: scrollBehavior() });
}

/** The animation waits here before the frame that gives the answer. */
export function WhatNextQuestion({ lesson, onAnswer }: { lesson: AskingLesson; onAnswer: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const { id, whatNext } = lesson;
  useLayoutEffect(() => {
    if (!panel.current) return;
    animate(panel.current, RISE);
    bringIntoView(panel.current);
  }, []);
  if (!whatNext) return null;
  const answer = (option: number) => {
    answerGuess(whatNextKey(id), whatNext, option);
    onAnswer();
  };
  return (
    <div ref={panel} className="what-next" role="group" aria-label="What happens next?">
      <p>{whatNext.question}</p>
      <GuessOptions guess={whatNext} onAnswer={answer} />
    </div>
  );
}

export function WhatNextAnswer({ lesson: { id, whatNext } }: { lesson: AskingLesson }) {
  const answer = useSession(({ guesses }) => guesses[whatNextKey(id)]);
  if (!whatNext || answer === undefined) return null;
  return (
    <div className="what-next">
      <GuessAnswer guess={whatNext} answer={answer} />
    </div>
  );
}
