import { bigQuizLength, hoursText, pathSummary, quizTitle, shortAboutBigQuiz } from '../content/course-text.ts';
import {
  BIG_QUIZZES,
  PATHS,
  bigQuizAfter,
  bigQuizById,
  lessonById,
  lessonsOfPath,
  projectOfLevel,
  levelById,
  levelsOfPath,
  type BigQuiz,
  type CourseLevel,
} from '../content/index.ts';
import { useAccount } from '../progress/account.ts';
import { updateProgress, useProgress } from '../progress/progress.ts';
import { daysInARow, isRead, missedInPath, nextStep, unreadLessons, type NextStep } from '../progress/status.ts';
import type { Quiz } from '../quiz/quiz.ts';
import { openLesson, openProject, resumeQuiz, startQuiz, useSession } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { openDialog } from '../ui.ts';
import { playTone } from '../voice/tone.ts';
import { useVoices } from '../voice/voices.ts';
import { AccountButton } from './AccountButton.tsx';
import { Meter } from './Meter.tsx';
import { PathPicker } from './PathPicker.tsx';
import { classes } from './style.ts';

function nameOfQuiz({ about }: Quiz) {
  if (about.kind === 'level') return `the level ${levelById(about.id).number} quiz`;
  if (about.kind === 'big') return `the ${bigQuizById(about.id).name} quiz`;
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
    const { isFinal, name, id } = bigQuizById(next.bigQuiz);
    return { label: `Take the ${isFinal ? 'final' : name} quiz`, start: () => startQuiz({ kind: 'big', id }) };
  }
  if ('levelQuiz' in next) {
    const { number, id } = levelById(next.levelQuiz);
    return { label: `Take the level ${number} quiz`, start: () => startQuiz({ kind: 'level', id }) };
  }
  const { name, id } = lessonById(next.lesson);
  return { label: `${hasBegun ? 'Continue' : 'Start'}: ${name}`, start: () => openLesson(id) };
}

function Stats() {
  const progress = useProgress();
  const lessons = lessonsOfPath(progress.path);
  const levels = levelsOfPath(progress.path);
  const bigQuizzes = BIG_QUIZZES.filter(({ path }) => path === progress.path);
  const levelsTaken = levels.filter(({ id }) => progress.levelScores[id]).length;
  const bigQuizzesTaken = bigQuizzes.filter(({ id }) => progress.bigQuizScores[id]).length;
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
  const score = progress.levelScores[level.id];
  const project = projectOfLevel(level.id);
  const isQuizNext = next !== null && 'levelQuiz' in next && next.levelQuiz === level.id;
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
        onClick={() => startQuiz({ kind: 'level', id: level.id })}
      >
        <span>
          <b>Level {level.number} quiz</b>
          <small>10 questions on these 5 lessons</small>
        </span>
        <em>{quizNote}</em>
      </button>
      {project && (
        <button className="quiz-row" type="button" onClick={() => openProject(level.id)}>
          <span>
            <b>Build it: {project.title}</b>
            <small>{hoursText(project)}, if you like</small>
          </span>
          <em>{progress.projects[level.id]?.isDone ? 'Done' : 'Open'}</em>
        </button>
      )}
    </div>
  );
}

function BigQuizCard({ quiz, next }: { quiz: BigQuiz; next: NextStep }) {
  const progress = useProgress();
  const score = progress.bigQuizScores[quiz.id];
  const isReady = quiz.levels.every(({ id }) => progress.levelScores[id]);
  const isNext = next !== null && 'bigQuiz' in next && next.bigQuiz === quiz.id;
  return (
    <div className="level-card is-big-quiz">
      <button
        className={classes('quiz-row', isNext && 'is-next')}
        type="button"
        onClick={() => startQuiz({ kind: 'big', id: quiz.id })}
      >
        <span>
          <b>{quizTitle(quiz)}</b>
          <small>{shortAboutBigQuiz(quiz)}</small>
        </span>
        <em>{score ? `Best ${score.best} of ${bigQuizLength(quiz)}` : isReady ? 'Ready' : 'Take it'}</em>
      </button>
    </div>
  );
}

function PathLevels({ next }: { next: NextStep }) {
  const path = useProgress((progress) => progress.path);
  const levels = levelsOfPath(path);
  const { sections, moreToCome } = PATHS[path];
  const finalQuiz = BIG_QUIZZES.find((quiz) => quiz.path === path && quiz.isFinal);
  return (
    <div className="path-levels">
      {sections.map((section) => {
        const inSection = levels.filter((level) => level.section === section.name);
        const sectionQuiz = finalQuiz ? undefined : inSection.map(bigQuizAfter).find(Boolean);
        return (
          <section key={section.name}>
            <h2>{section.name}</h2>
            <p>{section.summary}</p>
            {inSection.map((level) => (
              <LevelCard key={level.id} level={level} next={next} />
            ))}
            {sectionQuiz && <BigQuizCard quiz={sectionQuiz} next={next} />}
          </section>
        );
      })}
      {moreToCome && (
        <section>
          <h2>More to come</h2>
          <p>{moreToCome}</p>
        </section>
      )}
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
                ? pathSummary(progress.path)
                : `You’ve finished every level${path.moreToCome ? ' so far' : ''}. Retake a quiz for new questions, or try the mixed test.`}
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
