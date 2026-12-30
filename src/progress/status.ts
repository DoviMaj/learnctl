// Questions about someone's progress that several screens ask.
import { BIG_QUIZZES, hasQuestion, lessonsOfPath, levelsOfPath, pathOfQuestion } from '../content/index.ts';
import type { CourseLevel } from '../content/index.ts';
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
    if (!progress.levelScores[level.index]) {
      const [unread] = unreadLessons(progress, level);
      return unread ? { lesson: unread.id, level: level.index } : { levelQuiz: level.index };
    }
    const quiz = BIG_QUIZZES[level.bigQuiz];
    const isLast = quiz.levels.at(-1)?.index === level.index;
    const isReady = quiz.levels.every(({ index }) => progress.levelScores[index]);
    if (isLast && isReady && !progress.bigQuizScores[quiz.index]) return { bigQuiz: quiz.index };
  }
  const unread = lessonsOfPath(progress.path).find((lesson) => !isRead(progress, lesson));
  if (!unread) return null;
  const level = levels.find(({ lessons }) => lessons.includes(unread));
  return { lesson: unread.id, level: level?.index ?? 0 };
}
