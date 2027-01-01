import type { ReactNode } from 'react';
import type { OpenQuestion } from '../quiz/question.ts';
import type { Quiz } from '../quiz/quiz.ts';
import { openLessonOfQuiz } from '../session.ts';
import { useKeyHints } from '../key-hints.ts';
import { shortcut, silentShortcut } from '../shortcuts.ts';
import { Explanation } from './Explanation.tsx';
import { QuestionForm } from './QuestionForm.tsx';
import { QuizIntroduction } from './QuizIntroduction.tsx';
import { ProgressPart } from './ProgressPieces.tsx';
import { ScreenBar } from './ScreenBar.tsx';
import { classes } from './style.ts';

interface FrameProps {
  quiz: Quiz;
  className?: string;
  keyNote: string;
  /** Without it there is no main button: the answers are the buttons. */
  mainLabel?: string;
  isMainDisabled?: boolean;
  onMain: () => void;
  children: ReactNode;
}

/** What every screen of a quiz has: the progress on top and the buttons below. */
export function QuizFrame({ quiz, className, keyNote, mainLabel, isMainDisabled, onMain, children }: FrameProps) {
  const hasKeyHints = useKeyHints();
  return (
    <>
      <ScreenBar
        closes="quiz"
        progress={<ProgressPart label="Quiz progress" share={quiz.rightCount / quiz.count} />}
        note={quiz.rightInARow > 1 ? `${quiz.rightInARow} in a row` : ''}
      />
      <div className={classes('screen', className)}>{children}</div>
      <div className="action-bar">
        <div>
          <button className="button-side" type="button" onClick={openLessonOfQuiz} {...shortcut('ArrowLeft')}>
            {quiz.position < 0 ? 'Back' : 'Lesson'}
          </button>
          {hasKeyHints && <span className="key-note">{keyNote}</span>}
          {mainLabel && (
            <button
              className="button-main"
              type="button"
              disabled={isMainDisabled}
              onClick={onMain}
              {...silentShortcut('Enter')}
            >
              {mainLabel}
            </button>
          )}
        </div>
      </div>
    </>
  );
}

export function QuizScreen({ quiz, open }: { quiz: Quiz; open: OpenQuestion | null }) {
  if (!open) return <QuizIntroduction quiz={quiz} />;
  if (open.isAnswered) return <Explanation quiz={quiz} open={open} />;
  return <QuestionForm quiz={quiz} open={open} />;
}
