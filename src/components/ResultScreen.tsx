import { PATHS, bigQuizById, levelById, questionById } from '../content/index.ts';
import { useProgress } from '../progress/progress.ts';
import { headingOf } from '../quiz/question.ts';
import { afterQuiz, isPassed, rightFirstTime, weakLessons, type AfterQuiz, type Quiz } from '../quiz/quiz.ts';
import { openLesson, openStart, startQuiz } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { speaks } from '../voice/lines.ts';
import { Deeper } from './Deeper.tsx';
import { RightAnswer } from './Explanation.tsx';
import { Meter } from './Meter.tsx';
import { ScreenBar } from './ScreenBar.tsx';

const REVIEW_NOTE = 'The questions you missed are saved for review.';

function titleOf({ about }: Quiz) {
  if (about.kind === 'review') return 'Review';
  if (about.kind === 'mixed') return 'Mixed test';
  if (about.kind === 'level') return `Level ${levelById(about.id).number}: ${levelById(about.id).name}`;
  const quiz = bigQuizById(about.id);
  return quiz.isFinal ? `${PATHS[quiz.path].name}: final quiz` : `${quiz.name} quiz`;
}

/** Sentences, each with its own recording. */
function noteFor(quiz: Quiz, next: AfterQuiz): string[] {
  const { about } = quiz;
  const isCourseQuiz = about.kind === 'level' || about.kind === 'big';
  if (quiz.missed.length === 0) {
    if (!isCourseQuiz) return ['All correct.'];
    if (about.kind === 'level') return ['You know this level well.'];
    const { isFinal, name } = bigQuizById(about.id);
    return [isFinal ? 'You know this whole path well.' : `You know ${name} well.`];
  }
  if (!isCourseQuiz) return [REVIEW_NOTE];
  if (!isPassed(quiz)) {
    return ['Read the lessons below again, then retake the quiz.', 'You’ll get different questions where possible.'];
  }
  const sentences = ['Good work.'];
  if (next && 'bigQuiz' in next) {
    const { isFinal, name } = bigQuizById(next.bigQuiz);
    sentences.push(isFinal ? 'You’ve finished every level of this path.' : `You’ve finished the ${name} levels.`);
    sentences.push('One bigger quiz covers them all.');
  } else if (next) {
    sentences.push(`You’re ready for level ${levelById(next.level).number}.`);
  }
  return [...sentences, REVIEW_NOTE];
}

function WhatToReview({ quiz }: { quiz: Quiz }) {
  const lessons = weakLessons(quiz);
  if (lessons.length === 0) return null;
  return (
    <>
      <div className="review">
        <h3 ref={speaks('Lessons to read again')}>Lessons to read again</h3>
        <div className="lesson-links" ref={speaks(...lessons.map(({ name }) => name))}>
          {lessons.map(({ id, name }, index) => (
            <button
              key={id}
              className="button-side"
              type="button"
              onClick={() => openLesson(id)}
              {...(index < 9 ? shortcut(String(index + 1)) : {})}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="review">
        <h3>What you missed</h3>
        {quiz.missed.map(questionById).map((question) => (
          <div key={question.id}>
            <h4>{headingOf(question)}</h4>
            <div className="short-answer">
              <h5>Right answer</h5>
              <RightAnswer question={question} />
            </div>
            <p>{question.why}</p>
            <Deeper paragraphs={question.deeper} />
          </div>
        ))}
      </div>
    </>
  );
}

function NextButton({ next }: { next: NonNullable<AfterQuiz> }) {
  if ('bigQuiz' in next) {
    const { isFinal, name, id } = bigQuizById(next.bigQuiz);
    return (
      <button
        className="button-main"
        type="button"
        onClick={() => startQuiz({ kind: 'big', id })}
        {...shortcut('Enter')}
      >
        Take the {isFinal ? 'final' : name} quiz
      </button>
    );
  }
  return (
    <button className="button-main" type="button" onClick={() => openLesson(next.lesson)} {...shortcut('Enter')}>
      Start level {levelById(next.level).number}
    </button>
  );
}

function Buttons({ quiz, next }: { quiz: Quiz; next: AfterQuiz }) {
  const { about } = quiz;
  const retake = () => startQuiz(about);
  if (about.kind !== 'level' && about.kind !== 'big') {
    return (
      <button className="button-main" type="button" onClick={openStart} {...shortcut('Enter', 'Escape')}>
        Back to the path
      </button>
    );
  }
  if (next && isPassed(quiz)) {
    return (
      <>
        <button className="button-side" type="button" onClick={retake} {...shortcut('R')}>
          Retake
        </button>
        <NextButton next={next} />
      </>
    );
  }
  return (
    <>
      <button className="button-side" type="button" onClick={openStart} {...shortcut('Escape')}>
        Back to the path
      </button>
      <button className="button-main" type="button" onClick={retake} {...shortcut('Enter')}>
        Retake the quiz
      </button>
    </>
  );
}

export function ResultScreen({ quiz }: { quiz: Quiz }) {
  const progress = useProgress();
  const right = rightFirstTime(quiz);
  const next = afterQuiz(quiz, progress);
  const heading = `${right} of ${quiz.count} right the first time`;
  const note = noteFor(quiz, next);
  return (
    <>
      <ScreenBar closes="quiz" />
      <div className="screen">
        <div className="quiz-end">
          <p className="kicker">{titleOf(quiz)}</p>
          <h2 ref={speaks(heading)}>{heading}</h2>
          <Meter value={right} max={quiz.count} />
          <p className="end-note" ref={speaks(...note)}>
            {note.join(' ')}
          </p>
        </div>
        <WhatToReview quiz={quiz} />
      </div>
      <div className="action-bar">
        <div>
          <Buttons quiz={quiz} next={next} />
        </div>
      </div>
    </>
  );
}
