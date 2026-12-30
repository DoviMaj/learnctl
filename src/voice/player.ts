import type { Line } from './lines.ts';

export type SpeechProblem = 'recording' | 'blocked' | 'interrupted' | 'silent' | 'failed';

export class SpeechError extends Error {
  readonly problem: SpeechProblem;
  constructor(problem: SpeechProblem) {
    super(problem);
    this.problem = problem;
  }
}

export interface PlayOptions {
  /** The first line to read. */
  from: number;
  /** The line to stop before. */
  to: number;
  rate: number;
  onLine: (index: number) => void;
  signal: AbortSignal;
}

/** Ends when the last line was read or the signal stopped it, and fails with a SpeechError. */
export type Play = (lines: Line[], options: PlayOptions) => Promise<void>;
