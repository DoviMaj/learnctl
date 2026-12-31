import type { ReactNode } from 'react';
import type { Animation, AskingLesson, WhatNext } from '../content/types.ts';
import { optionsOf } from '../quiz/guess.ts';
import { useSession, whatNextKey } from '../session.ts';
import { classes } from './style.ts';
import { WhatNextAnswer, WhatNextQuestion } from './WhatNext.tsx';

/** The same size as the question, but nobody can see, hear or press it. */
function QuestionSpace({ whatNext }: { whatNext: WhatNext }) {
  return (
    <div className="what-next">
      <p>{whatNext.question}</p>
      <div className="options">
        {optionsOf(whatNext).map((text) => (
          <div key={text} className="option">
            <kbd />
            <span>{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** As big as the longest answer: the one after a wrong guess. */
function AnswerSpace({ whatNext }: { whatNext: WhatNext }) {
  return (
    <div className="what-next">
      <div className="guess-answer">
        <b>Not quite</b>
        <p>{whatNext.right}</p>
        <p>{whatNext.why}</p>
      </div>
    </div>
  );
}

const Space = ({ children }: { children: ReactNode }) => (
  <div className="space" aria-hidden="true" inert>
    {children}
  </div>
);

interface SentencesProps {
  animation: Animation;
  frame: number;
  lesson?: AskingLesson;
  /** The question about the next frame is open. */
  isAsking: boolean;
  onAnswer: () => void;
  onGoTo: (frame: number) => void;
}
/**
 * Under a model: all its sentences, or its question, or the answer. They share one place that is as high as the
 * highest of them, so nothing on the page jumps.
 */
export function Sentences({ animation: { frames }, frame, lesson, isAsking, onAnswer, onGoTo }: SentencesProps) {
  const whatNext = lesson?.whatNext;
  const guess = useSession(({ guesses }) => (lesson ? guesses[whatNextKey(lesson.id)] : undefined));
  // Later sentences would give the answer away
  const isSecret = (index: number) => whatNext !== undefined && guess === undefined && index >= whatNext.frame;
  const isAnswering = whatNext?.frame === frame && guess !== undefined;
  const { caption } = frames[frame];
  return (
    <div className="sentences">
      {frames.map((_, current) => (
        // The current sentence is bigger, so each step can need another height
        <Space key={current}>
          {frames.map((each, index) => (
            <span key={index} className={classes('sentence-link', index === current && 'is-current')}>
              {each.caption}
            </span>
          ))}
        </Space>
      ))}
      {whatNext && (
        <>
          <Space>
            <QuestionSpace whatNext={whatNext} />
          </Space>
          <Space>
            <p>
              <b>{frames[whatNext.frame].caption}</b>
            </p>
            <AnswerSpace whatNext={whatNext} />
          </Space>
        </>
      )}
      {lesson && isAsking && <WhatNextQuestion lesson={lesson} onAnswer={onAnswer} />}
      {lesson && isAnswering && !isAsking && (
        <div>
          <p>
            <b>{caption}</b>
          </p>
          <WhatNextAnswer lesson={lesson} />
        </div>
      )}
      {!isAsking && !isAnswering && (
        <div>
          {frames.map((each, index) =>
            isSecret(index) ? null : (
              <button
                key={index}
                type="button"
                className={classes('sentence-link', index === frame && 'is-current')}
                aria-current={index === frame ? 'step' : undefined}
                onClick={() => onGoTo(index)}
              >
                {each.caption}
              </button>
            ),
          )}
          {whatNext && isSecret(whatNext.frame) && <span className="soon">Then a question: what happens next?</span>}
        </div>
      )}
      <p className="only-heard" aria-live="polite">
        {isAsking ? '' : caption}
      </p>
    </div>
  );
}
