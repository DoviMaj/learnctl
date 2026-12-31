import { levelsOfPath, type CourseLevel } from '../content/index.ts';
import { isRead, type NextStep } from '../progress/status.ts';
import { hasPassedLevel } from '../quiz/quiz.ts';
import type { Progress } from '../progress/types.ts';
import type { LevelProgress } from './world.ts';

/** The place of the level to go on with, or -1 when the path is finished or a bigger quiz is next. */
function currentLevel(levels: CourseLevel[], next: NextStep) {
  if (!next || 'bigQuiz' in next) return -1;
  const id = 'lesson' in next ? next.level : next.levelQuiz;
  return levels.findIndex((level) => level.id === id);
}

/** What the picture of a path shows. */
export function levelProgressOf(progress: Progress, next: NextStep): LevelProgress[] {
  const levels = levelsOfPath(progress.path);
  const current = currentLevel(levels, next);
  return levels.map((level, place) => {
    const readLessons = level.lessons.map((lesson) => isRead(progress, lesson));
    const nextPlace = next && 'lesson' in next ? level.lessons.findIndex((lesson) => lesson.id === next.lesson) : -1;
    const isLearned = readLessons.every(Boolean) || hasPassedLevel(progress, level);
    const stateBefore = isLearned ? 'learned' : readLessons.some(Boolean) ? 'begun' : 'later';
    return {
      level,
      state: place === current ? 'current' : stateBefore,
      isRead: readLessons,
      next: nextPlace < 0 ? undefined : nextPlace,
      isBuilt: progress.projects[level.id]?.isDone ?? false,
    };
  });
}
