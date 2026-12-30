export interface QuizScore {
  best: number;
  times: number;
}

export interface ProjectMark {
  isDone: boolean;
  /** The newer mark wins when two devices are put together, also when it takes "done" back. */
  changedAt: number;
}

export interface Progress {
  readLessons: Record<number, 1>;
  levelScores: Record<number, QuizScore>;
  bigQuizScores: Record<number, QuizScore>;
  /** By the id of their level. */
  projects: Record<number, ProjectMark>;
  /** How often each question was answered: quizzes start with the ones seen least. */
  timesSeen: Record<string, number>;
  /** Questions to review. */
  missed: string[];
  /** Quizzes finished on each day, as "2026-12-30". */
  days: Record<string, number>;
  path: number;
  isSoundOn: boolean;
  readingRate: number;
  voice?: string;
  savedAt: number;
}

export const EMPTY_PROGRESS: Progress = {
  readLessons: {},
  levelScores: {},
  bigQuizScores: {},
  projects: {},
  timesSeen: {},
  missed: [],
  days: {},
  path: 0,
  isSoundOn: false,
  readingRate: 1,
  savedAt: 0,
};

/** The names used until 2026-12-30. Accounts and browsers can still hold progress in this form. */
interface FirstProgress {
  read?: Record<number, 1>;
  V?: Record<number, QuizScore>;
  D?: Record<number, QuizScore>;
  seen?: Record<string, number>;
  miss?: string[];
  days?: Record<string, number>;
  p?: number;
  sound?: boolean;
  rate?: number;
  voice?: string;
  ts?: number;
}

const fromFirst = (first: FirstProgress): Progress => ({
  readLessons: first.read ?? {},
  levelScores: first.V ?? {},
  bigQuizScores: first.D ?? {},
  projects: {},
  timesSeen: first.seen ?? {},
  missed: first.miss ?? [],
  days: first.days ?? {},
  path: first.p ?? 0,
  isSoundOn: first.sound ?? false,
  readingRate: first.rate ?? 1,
  voice: first.voice,
  savedAt: first.ts ?? 0,
});

/** Progress from a browser or an account, in today's form. */
export function readProgress(saved: unknown): Progress {
  if (!saved || typeof saved !== 'object') return EMPTY_PROGRESS;
  if ('read' in saved) return fromFirst(saved as FirstProgress);
  return { ...EMPTY_PROGRESS, ...saved };
}
