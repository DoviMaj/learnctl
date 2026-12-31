// Questions about someone's progress that several screens ask.
import {
  bigQuizById,
  hasQuestion,
  levelOfLesson,
  lessonsOfPath,
  levelsOfPath,
  pathOfQuestion,
  type CourseLevel,
} from '../content/index.ts';
import type { Progress } from './types.ts';

const twoDigits = (number: number) => String(number).padStart(2, '0');
export const dayOf = (date: Date) =>
  `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;

/** Days in a row with a quiz. A day that just started doesn't break it. */
export function daysInARow(progress: Progress, today = new Date()) {
  const date = new Date(today);
  if (!progress.days[dayOf(date)]) date.setDate(date.getDate() - 1);
  let count = 0;
  while (progress.days[dayOf(date)]) {
    count++;
    date.setDate(date.getDate() - 1);
  }
  return count;
}

export const isRead = (progress: Progress, lesson: { id: number }) => Boolean(progress.readLessons[lesson.id]);
export const unreadLessons = (progress: Progress, level: CourseLevel) =>
  level.lessons.filter((lesson) => !isRead(progress, lesson));
export const missedInPath = (progress: Progress) =>
  progress.missed.filter((id) => hasQuestion(id) && pathOfQuestion(id) === progress.path);

export type NextStep = { lesson: number; level: number } | { levelQuiz: number } | { bigQuiz: number } | null;

/** The first unread lesson, or the quiz of what is all read. null when the path is finished. */
export function nextStep(progress: Progress): NextStep {
  const levels = levelsOfPath(progress.path);
  for (const level of levels) {
    if (!progress.levelScores[level.id]) {
      const [unread] = unreadLessons(progress, level);
      return unread ? { lesson: unread.id, level: level.id } : { levelQuiz: level.id };
    }
    const quiz = bigQuizById(level.bigQuiz);
    const isLast = quiz.levels.at(-1)?.id === level.id;
    const isReady = quiz.levels.every(({ id }) => progress.levelScores[id]);
    if (isLast && isReady && !progress.bigQuizScores[quiz.id]) return { bigQuiz: quiz.id };
  }
  const unread = lessonsOfPath(progress.path).find((lesson) => !isRead(progress, lesson));
  if (!unread) return null;
  return { lesson: unread.id, level: levelOfLesson(unread.id).id };
}

/** The quizzes of the open path, and how many of them were taken. */
export function quizCount(progress: Progress) {
  const levels = levelsOfPath(progress.path);
  const bigQuizzes = new Set(levels.map((level) => level.bigQuiz));
  const taken =
    levels.filter(({ id }) => progress.levelScores[id]).length +
    [...bigQuizzes].filter((id) => progress.bigQuizScores[id]).length;
  return { taken, count: levels.length + bigQuizzes.size };
}
