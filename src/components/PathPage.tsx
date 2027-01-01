// The page of a path: its picture, its levels, and the one thing to do next.
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { bigQuizLength, hoursText, pathSummary, quizTitle } from '../content/course-text.ts';
import {
  bigQuizAfter,
  bigQuizById,
  lessonById,
  lessonsOfPath,
  levelById,
  pathOfQuestion,
  PATHS,
  projectOfLevel,
  type BigQuiz,
  type CourseLevel,
} from '../content/index.ts';
import { placeInView, viewBoxOf } from '../drawing/projection.ts';
import { useAccount } from '../progress/account.ts';
import { useProgress } from '../progress/progress.ts';
import { isRead, missedInPath, nextStep, unreadLessons, type NextStep } from '../progress/status.ts';
import type { Progress } from '../progress/types.ts';
import type { Sample } from '../content/types.ts';
import type { Quiz } from '../quiz/quiz.ts';
import { openLesson, openProject, openSample, resumeQuiz, startQuiz, useSession } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { worldOfPath } from '../worlds/index.ts';
import { levelProgressOf } from '../worlds/progress.ts';
import { PlatePile } from '../worlds/quiet.tsx';
import { Building } from '../worlds/town/buildings.tsx';
import type { LevelProgress, Overview } from '../worlds/world.ts';
import { Logo } from './Logo.tsx';
import { MenuButton } from './Menu.tsx';
import { classes } from './style.ts';
import { ThemeSwitch } from './ThemeSwitch.tsx';
import { useIsWide } from './useIsWide.ts';
import { useTitlePlace } from './useTitlePlace.ts';

/** When every row is closed. */
const NO_LEVEL = -1;

function nameOfQuiz({ about }: Quiz) {
  if (about.kind === 'level') return `the level ${levelById(about.id).number} quiz`;
  if (about.kind === 'big') return `the ${bigQuizById(about.id).name} quiz`;
  return about.kind === 'review' ? 'your review' : 'the mixed test';
}

/** The waiting quiz, but only when it belongs to the path on screen: a paused quiz
 * lives in session state for the whole app, so without this guard its "Go on…" button
 * would appear on every path page (even a samples-only path with no quiz) and jump away
 * to the quiz's own path. */
function waitingQuizOfPath(waitingQuiz: Quiz | null, path: Progress['path']): Quiz | null {
  if (!waitingQuiz || waitingQuiz.questions.length === 0) return null;
  return pathOfQuestion(waitingQuiz.questions[0]) === path ? waitingQuiz : null;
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

/** The level to show first: where to go on, else the last one. */
function levelToOpen(levels: LevelProgress[], next: NextStep) {
  const current = levels.findIndex(({ state }) => state === 'current');
  if (current >= 0) return current;
  const quizLevel = next && 'bigQuiz' in next ? bigQuizById(next.bigQuiz).levels.at(-1)?.id : undefined;
  const before = levels.findIndex(({ level }) => level.id === quizLevel);
  return before >= 0 ? before : levels.length - 1;
}

function stateText(progress: Progress, level: CourseLevel) {
  const readCount = level.lessons.length - unreadLessons(progress, level).length;
  const score = progress.levelScores[level.id];
  const built = progress.projects[level.id]?.isDone ? ', built' : '';
  if (score) return `Quiz ${score.best} of 10${built}`;
  if (readCount === level.lessons.length) return `All ${readCount} read, quiz ready${built}`;
  return readCount > 0 ? `${readCount} of ${level.lessons.length} read${built}` : '';
}

function BigQuizRow({ quiz, next }: { quiz: BigQuiz; next: NextStep }) {
  const score = useProgress((progress) => progress.bigQuizScores[quiz.id]);
  const isNext = next !== null && 'bigQuiz' in next && next.bigQuiz === quiz.id;
  const length = bigQuizLength(quiz);
  return (
    <button
      type="button"
      className={classes('row', isNext && 'is-next')}
      onClick={() => startQuiz({ kind: 'big', id: quiz.id })}
    >
      <span>{quizTitle(quiz)}</span>
      <small>{score ? `Best ${score.best} of ${length}` : `${length} questions`}</small>
    </button>
  );
}

function LevelContent({ level, next }: { level: CourseLevel; next: NextStep }) {
  const progress = useProgress();
  const score = progress.levelScores[level.id];
  const project = projectOfLevel(level.id);
  const isBuilt = progress.projects[level.id]?.isDone ?? false;
  const isQuizNext = next !== null && 'levelQuiz' in next && next.levelQuiz === level.id;
  const bigQuiz = bigQuizAfter(level);
  return (
    <>
      <ol>
        {level.lessons.map((lesson) => {
          const isNext = next !== null && 'lesson' in next && next.lesson === lesson.id;
          return (
            <li key={lesson.id}>
              <button
                type="button"
                className={classes('row', isNext && 'is-next')}
                data-lesson={lesson.id}
                onClick={() => openLesson(lesson.id)}
              >
                <span>{lesson.name}</span>
                <small>{isRead(progress, lesson) ? 'Read' : isNext && 'Next'}</small>
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            className={classes('row', isQuizNext && 'is-next')}
            onClick={() => startQuiz({ kind: 'level', id: level.id })}
          >
            <span>Level {level.number} quiz</span>
            <small>{score ? `Best ${score.best} of 10` : '10 questions'}</small>
          </button>
        </li>
        {bigQuiz && !bigQuiz.isFinal && (
          <li>
            <BigQuizRow quiz={bigQuiz} next={next} />
          </li>
        )}
      </ol>
      {project && (
        <button type="button" className="build" onClick={() => openProject(level.id)}>
          <svg viewBox="-57 -79 123 136" aria-hidden="true">
            <Building name={isBuilt ? 'house' : 'yard'} x={-0.4} y={-0.2} z={0} tone="rust" />
          </svg>
          <span>
            <b>Build it: {project.title}</b>
            <small>{isBuilt ? 'Done' : `${hoursText(project)}, if you like`}</small>
          </span>
        </button>
      )}
    </>
  );
}

const Pips = ({ isRead: lessons }: { isRead: boolean[] }) => (
  <span className="pips" aria-hidden="true">
    {lessons.map((isOn, place) => (
      <i key={place} className={isOn ? 'is-on' : ''} />
    ))}
  </span>
);

interface LevelsProps {
  levels: LevelProgress[];
  next: NextStep;
  open: number;
  onOpen: (place: number) => void;
}

/** Every level is one row. One is open at a time. */
function LevelList({ levels, next, open, onOpen }: LevelsProps) {
  const progress = useProgress();
  const lastQuiz = bigQuizAfter(levels[levels.length - 1].level);
  const opened = useRef<HTMLButtonElement>(null);
  const lastOpen = useRef(open);
  // The level that closes above it can pull the row behind the bar
  useEffect(() => {
    if (open === lastOpen.current) return;
    lastOpen.current = open;
    opened.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);
  return (
    <div className="level-list path-levels">
      {levels.map(({ level, isRead: lessons }, place) => {
        const isOpen = place === open;
        const state = stateText(progress, level);
        return (
          <section key={level.id}>
            <h2>
              <button
                ref={isOpen ? opened : undefined}
                type="button"
                className="level-row"
                aria-expanded={isOpen}
                onClick={() => onOpen(isOpen ? NO_LEVEL : place)}
              >
                <b className="level-number">{level.number}</b>
                <span>
                  <b>{level.name}</b>
                  {state && <small>{state}</small>}
                </span>
                <Pips isRead={lessons} />
              </button>
            </h2>
            {isOpen && (
              <div className="level-inside">
                <LevelContent level={level} next={next} />
              </div>
            )}
          </section>
        );
      })}
      {lastQuiz?.isFinal && <BigQuizRow quiz={lastQuiz} next={next} />}
    </div>
  );
}

function LevelNames({ overview, levels, open, onOpen }: Omit<LevelsProps, 'next'> & { overview: Overview }) {
  const progress = useProgress();
  return levels.map(({ level, state, isRead: lessons }, place) => {
    const { left, top } = placeInView(overview.view, overview.labelPoint(place));
    const readCount = lessons.filter(Boolean).length;
    const text =
      state === 'current' ? `You are here, ${readCount} of ${lessons.length} read` : stateText(progress, level);
    const style: CSSProperties = { left, top, maxWidth: `calc(100% - ${left})` };
    return (
      <button
        key={level.id}
        type="button"
        className={`level-name is-${state}`}
        aria-pressed={place === open}
        style={style}
        onClick={() => onOpen(place)}
      >
        <b>
          {level.number} {level.name}
        </b>
        {text && <small>{state === 'learned' ? `✓ ${text}` : text}</small>}
      </button>
    );
  });
}

interface PathHeaderProps {
  name: string;
  title: RefObject<HTMLElement | null>;
  readCount: number;
  count: number;
}
/** Stays at the top. The name of the path stands in it as soon as the big title is behind it. */
function PathHeader({ name, title, readCount, count }: PathHeaderProps) {
  const bar = useRef<HTMLElement>(null);
  const titlePlace = useTitlePlace(title, bar);
  const missedCount = useProgress((progress) => missedInPath(progress).length);
  return (
    <header ref={bar} className={`path-header is-title-${titlePlace}`}>
      <span className="bar-start">
        <Logo />
        <span className="bar-title" aria-hidden="true">
          {name}
        </span>
      </span>
      {count > 0 && <span className="part-count">{`${readCount} of ${count} parts read`}</span>}
      <span className="header-tools">
        {missedCount > 0 && (
          <button type="button" onClick={() => startQuiz({ kind: 'review' })} {...shortcut('V')}>
            Review mistakes ({missedCount})
          </button>
        )}
        {count > 0 && (
          <button type="button" onClick={() => startQuiz({ kind: 'mixed' })} {...shortcut('M')}>
            Mixed test
          </button>
        )}
        <ThemeSwitch />
      </span>
      <MenuButton />
    </header>
  );
}

function AccountWarning() {
  const { message, isWarning } = useAccount();
  if (!isWarning) return null;
  return (
    <p className="account-warning" role="status">
      {message}
    </p>
  );
}

/** A path without lessons yet: what there is to look at so far. */
function SamplesPage({ samples }: { samples: Sample[] }) {
  const title = useRef<HTMLHeadingElement>(null);
  const path = useProgress((progress) => progress.path);
  const waitingQuiz = useSession((session) => session.waitingQuiz);
  const waitingHere = waitingQuizOfPath(waitingQuiz, path);
  const { name } = PATHS[path];
  const action = waitingHere
    ? mainAction(null, waitingHere, false)
    : { label: `Look at: ${samples[0].name}`, start: () => openSample(0) };
  return (
    <div className="path-page">
      <PathHeader name={name} title={title} readCount={0} count={0} />
      <div className="path-title has-summary">
        <h1 ref={title}>{name}</h1>
        <p>{pathSummary(path)}</p>
        <AccountWarning />
      </div>
      <div className="path-picture">
        <PlatePile tones={samples.map(() => undefined)} />
      </div>
      <ol className="level-list path-levels">
        {samples.map((sample, place) => (
          <li key={sample.animation}>
            <button type="button" className="level-row" onClick={() => openSample(place)}>
              <b className="level-number">{place + 1}</b>
              <span>
                <b>{sample.name}</b>
                <small>{sample.about}</small>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="path-action">
        <button className="button-main" type="button" onClick={action.start} {...shortcut('Enter')}>
          {action.label}
        </button>
      </div>
    </div>
  );
}

function LevelsPage() {
  const title = useRef<HTMLHeadingElement>(null);
  const progress = useProgress();
  const waitingQuiz = useSession((session) => session.waitingQuiz);
  const path = PATHS[progress.path];
  const { overview: wideOverview, LevelPicture } = worldOfPath(progress.path);
  const overview = useIsWide() ? wideOverview : undefined;
  const next = nextStep(progress);
  const levels = levelProgressOf(progress, next);
  const [chosen, setChosen] = useState<number>();
  const open = chosen ?? levelToOpen(levels, next);
  /** The picture keeps the last level when all rows are closed. */
  const [pictured, setPictured] = useState(open);
  const choose = (place: number) => {
    setChosen(place);
    if (place >= 0) setPictured(place);
  };
  const lessons = lessonsOfPath(progress.path);
  const readCount = lessons.filter((lesson) => isRead(progress, lesson)).length;
  const waitingHere = waitingQuizOfPath(waitingQuiz, progress.path);
  const action = mainAction(next, waitingHere, readCount > 0);
  const { level } = levels[pictured];
  const mainButton = (
    <button className="button-main" type="button" onClick={action.start} {...shortcut('Enter')}>
      {action.label}
    </button>
  );
  return (
    <div className={classes('path-page', overview && 'has-overview')}>
      <PathHeader name={path.name} title={title} readCount={readCount} count={lessons.length} />
      <div className="path-title">
        <h1 ref={title}>{path.name}</h1>
        <p>
          {next
            ? pathSummary(progress.path)
            : `You’ve finished every level${path.moreToCome ? ' so far' : ''}. Retake a quiz for new questions, or try the mixed test.`}
        </p>
        <AccountWarning />
      </div>
      {overview ? (
        <>
          <div className="path-overview">
            <svg viewBox={viewBoxOf(overview.view)} aria-hidden="true">
              <overview.Drawing levels={levels} />
            </svg>
            <LevelNames overview={overview} levels={levels} open={pictured} onOpen={choose} />
          </div>
          <section className="level-sheet path-levels">
            <h2>
              {level.number} {level.name}
            </h2>
            <LevelContent level={level} next={next} />
            {mainButton}
          </section>
        </>
      ) : (
        <>
          <div className="path-picture">
            <LevelPicture levels={levels} open={pictured} />
          </div>
          <LevelList levels={levels} next={next} open={open} onOpen={choose} />
          <div className="path-action">{mainButton}</div>
        </>
      )}
    </div>
  );
}

export function PathPage() {
  const samples = useProgress((progress) => PATHS[progress.path].samples);
  return samples ? <SamplesPage samples={samples} /> : <LevelsPage />;
}
