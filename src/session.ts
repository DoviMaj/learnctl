// Which screen is open, and what every button does.
import { create } from 'zustand';
import {
  bigQuizById,
  hasLesson,
  lessonOfQuestion,
  levelById,
  lessonById,
  levelOfLesson,
  pathOfQuestion,
  projectOfLevel,
  type CourseLevel,
} from './content/index.ts';
import type { Guess } from './content/types.ts';
import { updateProgress, useProgress } from './progress/progress.ts';
import { unreadLessons } from './progress/status.ts';
import { isRightGuess, SKIPPED } from './quiz/guess.ts';
import { canCheck, isAnswerRight, openQuestion, pickOption, takeBack, type OpenQuestion } from './quiz/question.ts';
import { newQuiz, readQuiz, recordAnswer, recordResult, type Quiz, type QuizKind } from './quiz/quiz.ts';
import { readSaved, writeSaved } from './saved.ts';
import { playTone } from './voice/tone.ts';

const QUIZ_KEY = 'learnctl-quiz';
const LESSON_KEY = 'learnctl-lesson';
const PROJECT_KEY = 'learnctl-project';
export const LAST_LESSON_SCREEN = 3;
const MISMATCH_SHOWN_MS = 500;

export interface LessonPlace {
  lesson: number;
  /** 0 in short, 1 how it works, 2 when to use it, 3 say it in the interview. */
  screen: number;
  /** Opened from a question of the waiting quiz. */
  isFromQuiz: boolean;
}

interface Session {
  view: 'start' | 'lesson' | 'quiz' | 'result' | 'project';
  place: LessonPlace | null;
  /** The level whose project is open. */
  project: number | null;
  /** The running quiz or, for "result", the finished one. */
  quiz: Quiz | null;
  question: OpenQuestion | null;
  /** A quiz the person left. It goes on from the start page or a lesson. */
  waitingQuiz: Quiz | null;
  /** The chosen option of each question that a lesson asks along the way. Not saved: a guess counts for nothing. */
  guesses: Record<string, number>;
  /** Which way lesson screens move: 1 forward, -1 back. */
  direction: 1 | -1;
  /** False until the first click or key, so opening the page doesn't move the focus. */
  hasActed: boolean;
}

function savedPlace(): LessonPlace | null {
  const place = readSaved(LESSON_KEY) as LessonPlace | null;
  if (!place || !hasLesson(place.lesson) || !(place.screen >= 0 && place.screen <= LAST_LESSON_SCREEN)) return null;
  return place;
}

function firstSession(): Session {
  const saved = readSaved(QUIZ_KEY) as { quiz: unknown; isWaiting: boolean } | null;
  const quiz = readQuiz(saved?.quiz);
  const nothing = {
    place: null,
    project: null,
    quiz: null,
    question: null,
    waitingQuiz: null,
    guesses: {},
    direction: 1,
    hasActed: false,
  } as const;
  if (quiz && !saved?.isWaiting && quiz.position < quiz.questions.length) {
    const question = quiz.position < 0 ? null : openQuestion(quiz.questions[quiz.position]);
    return { ...nothing, view: 'quiz', quiz, question };
  }
  const project = readSaved(PROJECT_KEY);
  if (typeof project === 'number' && projectOfLevel(project)) {
    return { ...nothing, view: 'project', project, waitingQuiz: quiz };
  }
  const place = savedPlace();
  if (!place) return { ...nothing, view: 'start', waitingQuiz: quiz };
  return {
    ...nothing,
    view: 'lesson',
    place: { ...place, isFromQuiz: place.isFromQuiz && quiz !== null },
    waitingQuiz: quiz,
  };
}

export const useSession = create<Session>(firstSession);
const get = useSession.getState;

function show(change: Partial<Session>) {
  useSession.setState({ hasActed: true, direction: 1, ...change });
  const { view, place, project, quiz, waitingQuiz } = get();
  writeSaved(PROJECT_KEY, view === 'project' ? project : null);
  writeSaved(LESSON_KEY, view === 'lesson' ? place : null);
  const running = view === 'quiz' ? quiz : null;
  const kept = running ?? waitingQuiz;
  writeSaved(QUIZ_KEY, kept && { quiz: kept, isWaiting: !running });
}

export function forgetSession() {
  for (const key of [LESSON_KEY, PROJECT_KEY, QUIZ_KEY]) writeSaved(key, null);
}

/** Changes to view, keeping a quiz that has begun. */
function leaveQuiz() {
  const { view, quiz, waitingQuiz } = get();
  const isRunning = view === 'quiz' && quiz && quiz.position >= 0;
  return { quiz: null, question: null, place: null, waitingQuiz: isRunning ? quiz : waitingQuiz };
}

const setPath = (path: number) => {
  if (useProgress.getState().path !== path) updateProgress({ path });
};

export const openStart = () => show({ ...leaveQuiz(), view: 'start' });

export function choosePath(path: number) {
  setPath(path);
  openStart();
}

function showLesson(place: LessonPlace, change: Partial<Session> = {}) {
  setPath(levelOfLesson(place.lesson).path);
  if (place.screen === LAST_LESSON_SCREEN) {
    updateProgress({ readLessons: { ...useProgress.getState().readLessons, [place.lesson]: 1 } });
  }
  show({ ...change, view: 'lesson', place });
}

export const openLesson = (lesson: number) => showLesson({ lesson, screen: 0, isFromQuiz: false }, leaveQuiz());

export function openProject(level: number) {
  setPath(levelById(level).path);
  show({ ...leaveQuiz(), view: 'project', project: level });
}

export function markProject(level: number, isDone: boolean) {
  const { projects } = useProgress.getState();
  updateProgress({ projects: { ...projects, [level]: { isDone, changedAt: Date.now() } } });
}

export function startQuiz(about: QuizKind) {
  if (about.kind === 'level') setPath(levelById(about.id).path);
  if (about.kind === 'big') setPath(bigQuizById(about.id).path);
  goOn(newQuiz(about, useProgress.getState()), { waitingQuiz: null });
}

/** Opens the quiz where it stands: its introduction, a question or the result. */
function goOn(quiz: Quiz, change: Partial<Session> = {}) {
  if (quiz.position >= quiz.questions.length) {
    updateProgress(recordResult(quiz, useProgress.getState()));
    show({ ...change, view: 'result', quiz, question: null, place: null });
    return;
  }
  const question = quiz.position < 0 ? null : openQuestion(quiz.questions[quiz.position]);
  show({ ...change, view: 'quiz', quiz, question, place: null });
}

export function resumeQuiz() {
  const { waitingQuiz } = get();
  if (!waitingQuiz) {
    openStart();
    return;
  }
  setPath(pathOfQuestion(waitingQuiz.questions[0]));
  goOn(waitingQuiz, { waitingQuiz: null });
}

/** A level ends after its last lesson, or earlier when all of it is read and its quiz isn't taken yet. */
export function isEndOfLevel(level: CourseLevel, lesson: number) {
  const progress = useProgress.getState();
  const isAllRead = unreadLessons(progress, level).length === 0;
  return level.lessons.at(-1)?.id === lesson || (isAllRead && !progress.levelScores[level.id]);
}

export function lessonAfter(lesson: number): number {
  const level = levelOfLesson(lesson);
  const next = level.lessons.findIndex(({ id }) => id === lesson) + 1;
  return level.lessons[next]?.id ?? lesson;
}

export function moveInLesson(direction: 1 | -1) {
  const { place, waitingQuiz } = get();
  if (!place) return;
  const screen = place.screen + direction;
  if (screen >= 0 && screen <= LAST_LESSON_SCREEN) {
    showLesson({ ...place, screen }, { direction });
    return;
  }
  if (place.isFromQuiz && waitingQuiz) {
    resumeQuiz();
    return;
  }
  if (screen < 0) {
    openStart();
    return;
  }
  const level = levelOfLesson(place.lesson);
  if (isEndOfLevel(level, place.lesson)) startQuiz({ kind: 'level', id: level.id });
  else openLesson(lessonAfter(place.lesson));
}

export const openingKey = (lesson: number) => `opening ${lesson}`;
export const whatNextKey = (lesson: number) => `next ${lesson}`;

export function answerGuess(key: string, guess: Guess, answer: number) {
  const { guesses } = get();
  if (guesses[key] !== undefined) return;
  useSession.setState({ guesses: { ...guesses, [key]: answer }, hasActed: true, direction: 1 });
  if (answer !== SKIPPED) playTone(isRightGuess(guess, answer));
}

/** The lesson starts with a question that is still open. Who comes from a quiz wants to look something up instead. */
export function isOpeningAsked({ view, place, guesses } = get()) {
  if (view !== 'lesson' || place?.screen !== 0 || place.isFromQuiz) return false;
  return lessonById(place.lesson).opening !== undefined && guesses[openingKey(place.lesson)] === undefined;
}

export function skipOpening() {
  const { place } = get();
  const opening = place && lessonById(place.lesson).opening;
  if (opening) answerGuess(openingKey(place.lesson), opening, SKIPPED);
}

/** Reading goes on to the next lesson screen. In a quiz it waits for the person. False: a level ends here, so it stops. */
export function moveAfterReading() {
  const { view, place } = get();
  if (view !== 'lesson' || !place) return true;
  if (isOpeningAsked()) {
    skipOpening();
    return true;
  }
  const isLast = place.screen === LAST_LESSON_SCREEN;
  if (isLast && (place.isFromQuiz || isEndOfLevel(levelOfLesson(place.lesson), place.lesson))) return false;
  moveInLesson(1);
  return true;
}

/** From a question to the lesson about it, or from the quiz's introduction back to its last lesson. */
export function openLessonOfQuiz() {
  const { quiz, question } = get();
  if (!quiz) return;
  const { about } = quiz;
  if (question) {
    const lesson = lessonOfQuestion(question.question.id).id;
    showLesson({ lesson, screen: 0, isFromQuiz: true }, { ...leaveQuiz(), direction: -1 });
    return;
  }
  if (about.kind !== 'level' && about.kind !== 'big') return;
  const level = about.kind === 'level' ? levelById(about.id) : bigQuizById(about.id).levels.at(-1);
  const lesson = level?.lessons.at(-1);
  if (!lesson) return;
  showLesson({ lesson: lesson.id, screen: LAST_LESSON_SCREEN, isFromQuiz: false }, { ...leaveQuiz(), direction: -1 });
}

export function beginQuiz() {
  const { quiz } = get();
  if (quiz) goOn({ ...quiz, position: 0 });
}

export function continueQuiz() {
  const { quiz } = get();
  if (quiz) goOn(quiz);
}

export const typeAnswer = (typed: string) => {
  const { question } = get();
  if (question && !question.isAnswered) useSession.setState({ question: { ...question, typed } });
};

export function pick(position: number) {
  const before = get().question;
  if (!before) return;
  const question = pickOption(before, position);
  if (question === before) return;
  useSession.setState({ question, hasActed: true });
  if (question.matched.length > before.matched.length) {
    playTone(true);
    if (canCheck(question)) checkAnswer();
  } else if (question.mismatchCount > before.mismatchCount) {
    playTone(false);
    setTimeout(() => clearMismatch(question.mismatch), MISMATCH_SHOWN_MS);
  }
}

function clearMismatch(mismatch: number[]) {
  const { question } = get();
  if (question?.mismatch === mismatch) useSession.setState({ question: { ...question, mismatch: [] } });
}

export function unpick(place: number) {
  const { question } = get();
  if (question) useSession.setState({ question: takeBack(question, place) });
}

export function checkAnswer() {
  const { quiz, question } = get();
  if (!quiz || !question || question.isAnswered || !canCheck(question)) return;
  const isRight = isAnswerRight(question);
  const after = recordAnswer(quiz, useProgress.getState(), isRight);
  updateProgress(after.progress);
  show({ quiz: after.quiz, question: { ...question, isAnswered: true, isRight } });
  // The last pair already made its sound
  if (question.question.type !== 'match' || !isRight) playTone(isRight);
}

/** Changes with every new screen, and only then. */
export function screenKey(session: Session, path: number): string {
  const { view, place, project, quiz, question } = session;
  if (view === 'lesson') return `lesson ${place?.lesson} ${place?.screen} ${isOpeningAsked(session)}`;
  if (view === 'project') return `project ${project}`;
  if (view === 'quiz') return `quiz ${JSON.stringify(quiz?.about)} ${quiz?.position} ${question?.isAnswered}`;
  return `${view} ${path}`;
}
