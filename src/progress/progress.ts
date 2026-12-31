// What is remembered about the person. Kept in this browser, and in the account of who signs in (account.ts).
import { create } from 'zustand';
import { PATHS } from '../content/index.ts';
import { readSaved, writeSaved } from '../saved.ts';
import { EMPTY_PROGRESS, readProgress, type Progress } from './types.ts';

const KEY = 'learnctl-progress';
// Until 2026-12-30 progress was saved under this key
const FIRST_KEY = 'sd-path';

/** A newer version of the app can have saved a path that this one doesn't have. */
const onKnownPath = (progress: Progress): Progress => (PATHS[progress.path] ? progress : { ...progress, path: 0 });

export const useProgress = create<Progress>(() => onKnownPath(readProgress(readSaved(KEY) ?? readSaved(FIRST_KEY))));

let onChange = () => {};
/** The account saves after each change that the person made. */
export const whenProgressChanges = (listener: () => void) => {
  onChange = listener;
};

/** Takes over progress from the account: nobody changed anything, so it isn't sent back. */
export function replaceProgress(newest: Progress) {
  const progress = onKnownPath(newest);
  useProgress.setState(progress, true);
  writeSaved(KEY, progress);
}

export function updateProgress(change: Partial<Progress>) {
  replaceProgress({ ...useProgress.getState(), ...change, savedAt: Date.now() });
  onChange();
}

export function forgetProgress() {
  useProgress.setState(EMPTY_PROGRESS, true);
  writeSaved(KEY, null);
  writeSaved(FIRST_KEY, null);
}
