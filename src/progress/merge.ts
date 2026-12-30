import type { Progress, QuizScore } from './types.ts';

function highest(first: Record<string, number>, second: Record<string, number>) {
  const result = { ...first };
  for (const [key, value] of Object.entries(second)) result[key] = Math.max(result[key] ?? 0, value);
  return result;
}

function bestScores(first: Record<number, QuizScore>, second: Record<number, QuizScore>) {
  const result = { ...first };
  for (const [key, score] of Object.entries(second)) {
    const other = result[Number(key)];
    result[Number(key)] = {
      best: Math.max(score.best, other?.best ?? 0),
      times: Math.max(score.times, other?.times ?? 0),
    };
  }
  return result;
}

/** Puts the progress of two devices together: nothing done on either is lost. The newer one decides the settings. */
export function mergeProgress(mine: Progress, theirs: Progress): Progress {
  const newer = mine.savedAt >= theirs.savedAt ? mine : theirs;
  return {
    readLessons: { ...theirs.readLessons, ...mine.readLessons },
    levelScores: bestScores(mine.levelScores, theirs.levelScores),
    bigQuizScores: bestScores(mine.bigQuizScores, theirs.bigQuizScores),
    timesSeen: highest(mine.timesSeen, theirs.timesSeen),
    days: highest(mine.days, theirs.days),
    path: mine.path,
    missed: newer.missed,
    isSoundOn: newer.isSoundOn,
    readingRate: newer.readingRate,
    voice: newer.voice,
    savedAt: newer.savedAt,
  };
}

/** The same content always gives the same text, whatever order it was written in. */
export const fingerprint = (progress: Progress) =>
  JSON.stringify(progress, (_key, value: unknown) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
    return Object.fromEntries(Object.entries(value).sort(([first], [second]) => (first < second ? -1 : 1)));
  });
