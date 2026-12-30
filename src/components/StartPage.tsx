import { useAccount } from '../progress/account.ts';
import { BIG_QUIZZES, LEVELS, PATHS, lessonById, lessonsOfPath, levelsOfPath, quizTitle } from '../content/index.ts';
import type { BigQuiz, CourseLevel } from '../content/index.ts';
import { updateProgress, useProgress } from '../progress/progress.ts';
import { daysInARow, isRead, missedInPath, nextStep, unreadLessons, type NextStep } from '../progress/status.ts';
import type { Quiz } from '../quiz/quiz.ts';
import { openLesson, resumeQuiz, startQuiz, useSession } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { openDialog } from '../ui.ts';
import { playTone } from '../voice/tone.ts';
import { useVoices } from '../voice/voices.ts';
import { AccountButton } from './AccountButton.tsx';
import { Meter } from './Meter.tsx';
import { PathPicker } from './PathPicker.tsx';
import { classes } from './style.ts';

function nameOfQuiz({ about }: Quiz) {
  if (about.kind === 'level') return `the level ${LEVELS[about.index].number} quiz`;
  if (about.kind === 'big') return `the ${BIG_QUIZZES[about.index].name} quiz`;
  return about.kind === 'review' ? 'your review' : 'the mixed test';
}

/** The one thing to do now, for the main button. */
function mainAction(next: NextStep, waitingQuiz: Quiz | null, hasBegun: boolean) {
  if (waitingQuiz) {
    const { rightCount, count } = waitingQuiz;
    return { label: `Go on with ${nameOfQuiz(waitingQuiz)} (${rightCount} of ${count})`, start: resumeQuiz };
  }
  if (!next) return { label: 'Mixed test', start: () => startQuiz({ kind: 'mixed' }) };
  if ('bigQuiz' in next) {
    const { isFinal, name, index } = BIG_QUIZZES[next.bigQuiz];
    return { label: `Take the ${isFinal ? 'final' : name} quiz`, start: () => startQuiz({ kind: 'big', index }) };
  }
  if ('levelQuiz' in next) {
    const { number, index } = LEVELS[next.levelQuiz];
    return { label: `Take the level ${number} quiz`, start: () => startQuiz({ kind: 'level', index }) };
  }
  const { name, id } = lessonById(next.lesson);
  return { label: `${hasBegun ? 'Continue' : 'Start'}: ${name}`, start: () => openLesson(id) };
}

function Stats() {
  const progress = useProgress();
  const lessons = lessonsOfPath(progress.path);
  const levels = levelsOfPath(progress.path);
  const bigQuizzes = BIG_QUIZZES.filter(({ path }) => path === progress.path);
  const levelsTaken = levels.filter(({ index }) => progress.levelScores[index]).length;
  const bigQuizzesTaken = bigQuizzes.filter(({ index }) => progress.bigQuizScores[index]).length;
  const days = daysInARow(progress);
  return (
    <div className="stats">
      <div>
        <b>{`${lessons.filter((lesson) => isRead(progress, lesson)).length} of ${lessons.length}`}</b>
        lessons read
      </div>
      <div>
        <b>{`${levelsTaken + bigQuizzesTaken} of ${levels.length + bigQuizzes.length}`}</b>
        quizzes taken
      </div>
      <div>
        <b>{days}</b>
        {days === 1 ? 'day' : 'days'} in a row
      </div>
    </div>
  );
}

function LevelCard({ level, next }: { level: CourseLevel; next: NextStep }) {
  const progress = useProgress();
  const readCount = level.lessons.length - unreadLessons(progress, level).length;
  const score = progress.levelScores[level.index];
  const isQuizNext = next !== null && 'levelQuiz' in next && next.levelQuiz === level.index;
  const quizNote = score ? `Best ${score.best} of 10` : readCount === level.lessons.length ? 'Ready' : 'Take it';
  return (
    <div className="level-card">
      <div className="level-head">
        <h3>
          Level {level.number}: {level.name}
        </h3>
        <Meter value={readCount} max={level.lessons.length} />
      </div>
      <ol>
        {level.lessons.map((lesson, index) => {
          const isDone = isRead(progress, lesson);
          const isNext = next !== null && 'lesson' in next && next.lesson === lesson.id;
          return (
            <li key={lesson.id}>
              <button type="button" data-lesson={lesson.id} onClick={() => openLesson(lesson.id)}>
                <i>{index + 1}</i>
                <span>{lesson.name}</span>
                <em className={isDone ? 'is-done' : ''}>{isDone ? 'Read' : isNext && 'Next'}</em>
              </button>
            </li>
          );
        })}
      </ol>
      <button
        className={classes('quiz-row', isQuizNext && 'is-next')}
        type="button"
        onClick={() => startQuiz({ kind: 'level', index: level.index })}
      >
        <span>
          <b>Level {level.number} quiz</b>
          <small>10 questions on these 5 lessons</small>
        </span>
        <em>{quizNote}</em>
      </button>
    </div>
  );
}

function BigQuizCard({ quiz, next }: { quiz: BigQuiz; next: NextStep }) {
  const progress = useProgress();
  const score = progress.bigQuizScores[quiz.index];
  const isReady = quiz.levels.every(({ index }) => progress.levelScores[index]);
  const isNext = next !== null && 'bigQuiz' in next && next.bigQuiz === quiz.index;
  const [first, last] = [quiz.levels[0], quiz.levels[quiz.levels.length - 1]];
  const about = quiz.isFinal
    ? '15 questions, one for each lesson'
    : `20 questions on all 10 lessons in levels ${first.number} and ${last.number}`;
  return (
    <div className="level-card is-big-quiz">
      <button
        className={classes('quiz-row', isNext && 'is-next')}
        type="button"
        onClick={() => startQuiz({ kind: 'big', index: quiz.index })}
      >
        <span>
          <b>{quizTitle(quiz)}</b>
          <small>{about}</small>
        </span>
        <em>{score ? `Best ${score.best} of ${quiz.questionCount}` : isReady ? 'Ready' : 'Take it'}</em>
      </button>
    </div>
  );
}

function PathLevels({ next }: { next: NextStep }) {
  const path = useProgress((progress) => progress.path);
  const levels = levelsOfPath(path);
  const finalQuiz = BIG_QUIZZES.find((quiz) => quiz.path === path && quiz.isFinal);
  return (
    <div className="path-levels">
      {PATHS[path].sections.map((section) => {
        const inSection = levels.filter((level) => level.section === section.name);
        return (
          <section key={section.name}>
            <h2>{section.name}</h2>
            <p>{section.summary}</p>
            {inSection.map((level) => (
              <LevelCard key={level.index} level={level} next={next} />
            ))}
            {!finalQuiz && <BigQuizCard quiz={BIG_QUIZZES[inSection[0].bigQuiz]} next={next} />}
          </section>
        );
      })}
      {finalQuiz && (
        <section>
          <h2>All together</h2>
          <p>Everything you learned in this path, in mixed order.</p>
          <BigQuizCard quiz={finalQuiz} next={next} />
        </section>
      )}
    </div>
  );
}

function toggleSound() {
  updateProgress({ isSoundOn: !useProgress.getState().isSoundOn });
  playTone(true);
}

function PageFoot() {
  const isSoundOn = useProgress((progress) => progress.isSoundOn);
  const voice = useVoices((voices) => voices.current);
  const message = useAccount((account) => account.message);
  return (
    <div className="page-foot">
      <div className="foot-buttons">
        <button className="button-side" type="button" aria-pressed={isSoundOn} onClick={toggleSound} {...shortcut('T')}>
          Sound: {isSoundOn ? 'on' : 'off'}
        </button>
        {voice && (
          <button className="button-side" type="button" onClick={() => openDialog('voices')} {...shortcut('C')}>
            <span>Voice: {voice.name}</span>
          </button>
        )}
        <AccountButton className="button-side" />
      </div>
      <p id="sync" role="status">
        {message}
      </p>
    </div>
  );
}

export function StartPage() {
  const progress = useProgress();
  const waitingQuiz = useSession((session) => session.waitingQuiz);
  const path = PATHS[progress.path];
  const next = nextStep(progress);
  const hasBegun = lessonsOfPath(progress.path).some((lesson) => isRead(progress, lesson));
  const action = mainAction(next, waitingQuiz, hasBegun);
  const missedCount = missedInPath(progress).length;
  return (
    <>
      <header className="start-header">
        <div>
          <div>
            <PathPicker />
            <h1>{path.title}</h1>
            <p>
              {next
                ? path.summary
                : 'You’ve finished every level. Retake a quiz for new questions, or try the mixed test.'}
            </p>
          </div>
          <div className="start-actions">
            <button className="button-main" type="button" onClick={action.start} {...shortcut('Enter')}>
              {action.label}
            </button>
            {missedCount > 0 && (
              <button
                className="button-side"
                type="button"
                onClick={() => startQuiz({ kind: 'review' })}
                {...shortcut('V')}
              >
                Review mistakes ({missedCount})
              </button>
            )}
          </div>
        </div>
      </header>
      <Stats />
      <PathLevels next={next} />
      <PageFoot />
    </>
  );
}
