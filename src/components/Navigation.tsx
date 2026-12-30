// A sidebar on wide screens, a top bar with a menu on small ones.
import { useEffect, useRef } from 'react';
import { BIG_QUIZZES, levelOfLesson, levelsOfPath } from '../content/index.ts';
import type { CourseLevel } from '../content/index.ts';
import { useProgress } from '../progress/progress.ts';
import { isRead, missedInPath, nextStep, unreadLessons } from '../progress/status.ts';
import { openLesson, openStart, startQuiz, useSession } from '../session.ts';
import { shortcut, silentShortcut } from '../shortcuts.ts';
import { openDialog, setMenuOpen, useUi } from '../ui.ts';
import { AccountButton } from './AccountButton.tsx';
import { PathPicker } from './PathPicker.tsx';

/** What is open now, as a name that the button to it has too. */
function useCurrentPlace() {
  return useSession(({ view, place, quiz }) => {
    if (view === 'lesson') return `lesson ${place?.lesson}`;
    if (view !== 'quiz' || !quiz) return 'start';
    const { about } = quiz;
    return 'index' in about ? `${about.kind} ${about.index}` : about.kind;
  });
}
const markCurrent = (isCurrent: boolean) => (isCurrent ? { 'aria-current': 'page' as const } : {});

function MainButtons() {
  const current = useCurrentPlace();
  const missedCount = useProgress((progress) => missedInPath(progress).length);
  return (
    <>
      <button type="button" onClick={openStart} {...markCurrent(current === 'start')} {...shortcut('P')}>
        Path
      </button>
      <button
        type="button"
        disabled={missedCount === 0}
        onClick={() => startQuiz({ kind: 'review' })}
        {...markCurrent(current === 'review')}
        {...shortcut('V')}
      >
        Review{missedCount > 0 && <em>{missedCount}</em>}
      </button>
      <button
        className="mixed-test"
        type="button"
        onClick={() => startQuiz({ kind: 'mixed' })}
        {...markCurrent(current === 'mixed')}
        {...shortcut('M')}
      >
        Mixed test
      </button>
    </>
  );
}

function LevelLinks({ level, isOpen }: { level: CourseLevel; isOpen: boolean }) {
  const progress = useProgress();
  const current = useCurrentPlace();
  const score = progress.levelScores[level.index];
  const readCount = level.lessons.length - unreadLessons(progress, level).length;
  return (
    <details open={isOpen}>
      <summary>
        {level.number}. {level.name}
        <em>{score ? `${score.best}/10` : `${readCount}/${level.lessons.length}`}</em>
      </summary>
      {level.lessons.map((lesson) => (
        <button
          key={lesson.id}
          type="button"
          onClick={() => openLesson(lesson.id)}
          {...markCurrent(current === `lesson ${lesson.id}`)}
        >
          <span>{lesson.name}</span>
          <em>{isRead(progress, lesson) && 'Read'}</em>
        </button>
      ))}
      <button
        type="button"
        className="quiz-link"
        onClick={() => startQuiz({ kind: 'level', index: level.index })}
        {...markCurrent(current === `level ${level.index}`)}
      >
        <span>Level {level.number} quiz</span>
        <em>{score && `${score.best}/10`}</em>
      </button>
    </details>
  );
}

function BigQuizLink({ index }: { index: number }) {
  const current = useCurrentPlace();
  const score = useProgress((progress) => progress.bigQuizScores[index]);
  const quiz = BIG_QUIZZES[index];
  return (
    <button
      type="button"
      className="quiz-link"
      onClick={() => startQuiz({ kind: 'big', index })}
      {...markCurrent(current === `big ${index}`)}
    >
      <span>{quiz.isFinal ? 'Final' : quiz.name} quiz</span>
      <em>{score && `${score.best}/${quiz.questionCount}`}</em>
    </button>
  );
}

/** The level of what is open now, else the one to go on with. */
function useOpenLevel(levels: CourseLevel[]) {
  const progress = useProgress();
  const { view, place, quiz } = useSession();
  if (view === 'lesson' && place) return levelOfLesson(place.lesson).index;
  if (view === 'quiz' && quiz?.about.kind === 'level') return quiz.about.index;
  if (view === 'quiz' && quiz?.about.kind === 'big') return -1;
  const next = nextStep(progress);
  if (next && 'lesson' in next) return next.level;
  if (next && 'levelQuiz' in next) return next.levelQuiz;
  if (next && 'bigQuiz' in next) return BIG_QUIZZES[next.bigQuiz].levels.at(-1)?.index;
  return levels[0].index;
}

function scrollToCurrent(sidebar: HTMLElement) {
  const link = sidebar.querySelector<HTMLElement>('details [aria-current], .quiz-link[aria-current]');
  if (!link) return;
  const { scrollTop, clientHeight } = sidebar;
  const isVisible = link.offsetTop >= scrollTop && link.offsetTop <= scrollTop + clientHeight - 60;
  if (!isVisible) sidebar.scrollTop = link.offsetTop - clientHeight / 2;
}

export function Sidebar() {
  const sidebar = useRef<HTMLElement>(null);
  const path = useProgress((progress) => progress.path);
  const isMenuOpen = useUi((ui) => ui.isMenuOpen);
  const current = useCurrentPlace();
  const levels = levelsOfPath(path);
  const openLevel = useOpenLevel(levels);

  useEffect(() => {
    if (sidebar.current) scrollToCurrent(sidebar.current);
  }, [current]);
  useEffect(() => {
    if (isMenuOpen) sidebar.current?.querySelector<HTMLElement>('[aria-current], button')?.focus();
  }, [isMenuOpen]);

  return (
    <nav id="sidebar" aria-label="All lessons and quizzes" ref={sidebar}>
      <p className="logo">learnctl</p>
      <PathPicker />
      <div className="main-nav">
        <MainButtons />
      </div>
      {levels.map((level, position) => {
        const isFirstOfSection = levels[position - 1]?.section !== level.section;
        const isLastOfQuiz = BIG_QUIZZES[level.bigQuiz].levels.at(-1)?.index === level.index;
        return (
          <div key={level.index}>
            {isFirstOfSection && <h4>{level.section}</h4>}
            <LevelLinks level={level} isOpen={level.index === openLevel} />
            {isLastOfQuiz && <BigQuizLink index={level.bigQuiz} />}
          </div>
        );
      })}
      <AccountButton className="account-link" />
      <button type="button" className="keys-link" onClick={() => openDialog('shortcuts')} {...shortcut('?')}>
        <span>Keyboard shortcuts</span>
      </button>
    </nav>
  );
}

export function TopBar() {
  const isMenuOpen = useUi((ui) => ui.isMenuOpen);
  return (
    <header id="top-bar">
      <button
        id="menu"
        type="button"
        aria-expanded={isMenuOpen}
        aria-controls="sidebar"
        onClick={() => setMenuOpen(!isMenuOpen)}
        {...silentShortcut('B')}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        Menu
      </button>
      <div id="tabs">
        <MainButtons />
      </div>
    </header>
  );
}
