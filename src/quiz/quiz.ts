// A quiz from its first question to its result.
import { bigQuizLength, lessonsOfQuiz } from '../content/course-text.ts';
import {
  LEVELS,
  bigQuizById,
  hasQuestion,
  lessonOfQuestion,
  lessonsOfPath,
  levelById,
  levelOfLesson,
} from '../content/index.ts';
import type { Lesson, Level } from '../content/types.ts';
import { dayOf, isRead, missedInPath } from '../progress/status.ts';
import type { Progress, QuizScore } from '../progress/types.ts';
import { shuffle } from './shuffle.ts';

export const REVIEW_LENGTH = 10;
export const MIXED_LENGTH = 12;
const QUESTIONS_PER_LESSON = 2;
/** With fewer lessons read, a mixed test would repeat itself, so it asks about the whole path. */
const MIN_LESSONS_FOR_MIXED = 5;
const PASS_SHARE = 0.7;

/** id: which level, or which bigger quiz. */
export type QuizKind =
  { kind: 'level'; id: number } | { kind: 'big'; id: number } | { kind: 'review' } | { kind: 'mixed' };

export interface Quiz {
  about: QuizKind;
  /** A missed question is added again at the end. */
  questions: string[];
  /** Without the repeated ones. */
  count: number;
  /** -1: the page that introduces the quiz. */
  position: number;
  missed: string[];
  rightCount: number;
  rightInARow: number;
}

const leastSeenFirst = (questions: string[], { timesSeen }: Progress) =>
  shuffle(questions).toSorted((first, second) => (timesSeen[first] ?? 0) - (timesSeen[second] ?? 0));
const questionIds = (lesson: Lesson) => lesson.questions.map(({ id }) => id);

function questionsFor(about: QuizKind, progress: Progress): string[] {
  const fromEach = (lessons: Lesson[], count: number) =>
    shuffle(lessons.flatMap((lesson) => leastSeenFirst(questionIds(lesson), progress).slice(0, count)));
  switch (about.kind) {
    case 'level':
      return fromEach(levelById(about.id).lessons, QUESTIONS_PER_LESSON);
    case 'big': {
      const quiz = bigQuizById(about.id);
      // The lessons asked about least come first. Every lesson gets its first question before any gets a second one.
      const timesAsked = (lesson: Lesson) =>
        questionIds(lesson).reduce((sum, id) => sum + (progress.timesSeen[id] ?? 0), 0);
      const lessons = shuffle(lessonsOfQuiz(quiz)).toSorted((first, second) => timesAsked(first) - timesAsked(second));
      const ofLessons = lessons.map((lesson) => leastSeenFirst(questionIds(lesson), progress));
      const inTurn = [...ofLessons.map(([first]) => first), ...ofLessons.map(([, second]) => second)];
      return shuffle(inTurn.slice(0, bigQuizLength(quiz)));
    }
    case 'review':
      return shuffle(missedInPath(progress)).slice(0, REVIEW_LENGTH);
    case 'mixed': {
      const all = lessonsOfPath(progress.path);
      const known = all.filter(
        (lesson) => isRead(progress, lesson) || progress.levelScores[levelOfLesson(lesson.id).id],
      );
      const lessons = known.length >= MIN_LESSONS_FOR_MIXED ? known : all;
      return shuffle(leastSeenFirst(lessons.flatMap(questionIds), progress).slice(0, MIXED_LENGTH));
    }
  }
}

export function newQuiz(about: QuizKind, progress: Progress): Quiz {
  const questions = questionsFor(about, progress);
  const hasIntroduction = about.kind === 'level' || about.kind === 'big';
  return {
    about,
    questions,
    count: questions.length,
    position: hasIntroduction ? -1 : 0,
    missed: [],
    rightCount: 0,
    rightInARow: 0,
  };
}

/** A quiz from storage, or null if its questions are gone. */
export function readQuiz(saved: unknown): Quiz | null {
  const quiz = saved as Quiz | null;
  if (!quiz?.about || !Array.isArray(quiz.questions) || quiz.questions.length === 0) return null;
  return quiz.questions.every(hasQuestion) ? quiz : null;
}

export const isRepeat = (quiz: Quiz) => quiz.position >= quiz.count;

/** The quiz and progress after the open question was answered. */
export function recordAnswer(quiz: Quiz, progress: Progress, isRight: boolean) {
  const id = quiz.questions[quiz.position];
  const isFirstTry = !isRepeat(quiz);
  const timesSeen = isFirstTry
    ? { ...progress.timesSeen, [id]: (progress.timesSeen[id] ?? 0) + 1 }
    : progress.timesSeen;
  const position = quiz.position + 1;
  if (isRight) {
    const missed = isFirstTry ? progress.missed.filter((other) => other !== id) : progress.missed;
    return {
      quiz: { ...quiz, position, rightCount: quiz.rightCount + 1, rightInARow: quiz.rightInARow + 1 },
      progress: { timesSeen, missed },
    };
  }
  const withId = (list: string[]) => (list.includes(id) ? list : [...list, id]);
  return {
    quiz: { ...quiz, position, rightInARow: 0, missed: withId(quiz.missed), questions: [...quiz.questions, id] },
    progress: { timesSeen, missed: withId(progress.missed) },
  };
}

const withScore = (score: QuizScore | undefined, right: number): QuizScore => ({
  best: Math.max(right, score?.best ?? 0),
  times: (score?.times ?? 0) + 1,
});

export const rightFirstTime = (quiz: Quiz) => quiz.count - quiz.missed.length;

export function recordResult(quiz: Quiz, progress: Progress): Partial<Progress> {
  const today = dayOf(new Date());
  const days = { ...progress.days, [today]: (progress.days[today] ?? 0) + 1 };
  const right = rightFirstTime(quiz);
  const { about } = quiz;
  if (about.kind === 'level') {
    const score = withScore(progress.levelScores[about.id], right);
    return { days, levelScores: { ...progress.levelScores, [about.id]: score } };
  }
  if (about.kind === 'big') {
    const score = withScore(progress.bigQuizScores[about.id], right);
    return { days, bigQuizScores: { ...progress.bigQuizScores, [about.id]: score } };
  }
  return { days };
}

/** Stays true when the level gets a new lesson later. */
export function hasPassedLevel({ levelScores }: Progress, { id, lessons }: Level) {
  const best = levelScores[id]?.best ?? 0;
  return best >= lessons.length * QUESTIONS_PER_LESSON * PASS_SHARE;
}

export const isPassed = (quiz: Quiz) => rightFirstTime(quiz) >= quiz.count * PASS_SHARE;

/** Lessons behind the missed questions, each once. */
export const weakLessons = (quiz: Quiz) => [...new Set(quiz.missed.map(lessonOfQuestion))];

export type AfterQuiz = { bigQuiz: number } | { level: number; lesson: number } | null;

/** What to do after a level or bigger quiz: the bigger quiz it completes, or the next level of the path. */
export function afterQuiz({ about }: Quiz, progress: Progress): AfterQuiz {
  if (about.kind !== 'level' && about.kind !== 'big') return null;
  const bigQuiz = bigQuizById(about.kind === 'level' ? levelById(about.id).bigQuiz : about.id);
  const lastLevel = bigQuiz.levels[bigQuiz.levels.length - 1].id;
  const completesBigQuiz =
    about.kind === 'level' &&
    about.id === lastLevel &&
    bigQuiz.levels.every(({ id }) => progress.levelScores[id]) &&
    !progress.bigQuizScores[bigQuiz.id];
  if (completesBigQuiz) return { bigQuiz: bigQuiz.id };
  const done = levelById(about.kind === 'level' ? about.id : lastLevel);
  const next = LEVELS[LEVELS.indexOf(done) + 1];
  if (next?.path !== progress.path) return null;
  const lesson = next.lessons.find((candidate) => !isRead(progress, candidate)) ?? next.lessons[0];
  return { level: next.id, lesson: lesson.id };
}
