// With an account, progress follows the person to their other devices. server/api.ts answers these calls.
// A copy without that API (npm start) shows no sign-in.
import { create } from 'zustand';
import { readSaved, writeSaved } from '../saved.ts';
import { forgetSession } from '../session.ts';
import { fingerprint, mergeProgress } from './merge.ts';
import { forgetProgress, replaceProgress, useProgress, whenProgressChanges } from './progress.ts';
import { readProgress } from './types.ts';

const ACCOUNT_KEY = 'learnctl-account';
const SAVE_AFTER_MS = 1000;
const RETRY_AFTER_MS = 15_000;
const LOOK_AGAIN_AFTER_MS = 5000;

interface Account {
  /** undefined: this copy has no accounts. '': signed out. */
  email?: string;
  message: string;
  /** Something didn't work or changed, so the message shows outside the menu too. */
  isWarning: boolean;
}
export const useAccount = create<Account>(() => ({
  message: 'Your progress is saved in this browser.',
  isWarning: false,
}));
const tell = (message: string) => useAccount.setState({ message, isWarning: false });
const warn = (message: string) => useAccount.setState({ message, isWarning: true });

class ApiError extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}
const codeOf = (error: unknown) => (error instanceof ApiError ? error.code : 'unavailable');

async function callApi<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
    // The last save still arrives when the page is closed
    keepalive: document.hidden,
  });
  const answer = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(answer?.error ?? (response.status === 404 ? 'no-accounts' : 'unavailable'));
  return answer;
}

let isConnected = false;
let isSaving = false;
let hasUnsaved = false;
let version = 0;
let saveTimer: number | undefined;
let lookedAt = Date.now();

function setEmail(email: string) {
  if (useAccount.getState().email === email) return;
  useAccount.setState({ email });
  writeSaved(ACCOUNT_KEY, email || null);
}

function signedOut(message: string) {
  isConnected = false;
  setEmail('');
  warn(message);
}

const tellSaved = () => tell(`Your progress is saved to your account, ${useAccount.getState().email}.`);

/** Another person may be next, so the address of the open screen goes too: it would be marked as read for them. */
function startAgain() {
  history.replaceState(null, '', location.pathname);
  location.reload();
}

/** Reads the account's progress and puts it together with this browser's. */
async function pull() {
  const saved = await callApi<{ email: string; version: number; state: unknown }>('GET', 'progress');
  version = saved.version;
  setEmail(saved.email);
  if (!saved.state) {
    hasUnsaved = useProgress.getState().savedAt > 0;
    return;
  }
  const theirs = readProgress(saved.state);
  const mine = useProgress.getState();
  const merged = mergeProgress(mine, theirs);
  if (fingerprint(merged) !== fingerprint(mine)) replaceProgress(merged);
  hasUnsaved = fingerprint(merged) !== fingerprint(theirs);
}

const saveLater = (delayMs: number) => {
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(save, delayMs);
};

async function save() {
  clearTimeout(saveTimer);
  if (!isConnected || isSaving || !hasUnsaved) return;
  isSaving = true;
  hasUnsaved = false;
  try {
    const body = { email: useAccount.getState().email, version, state: useProgress.getState() };
    ({ version } = await callApi<{ version: number }>('PUT', 'progress', body));
    tellSaved();
    if (hasUnsaved) saveLater(0);
  } catch (error) {
    hasUnsaved = true;
    await saveFailed(codeOf(error));
  } finally {
    isSaving = false;
  }
}

async function saveFailed(code: string) {
  if (code === 'signed-out') {
    signedOut('You were signed out. Your progress is saved in this browser. Sign in to save it to your account.');
    return;
  }
  if (code === 'other-account') {
    isConnected = false;
    startAgain();
    return;
  }
  const wasPulled =
    code === 'changed' &&
    (await pull().then(
      () => true,
      () => false,
    ));
  if (wasPulled) {
    saveLater(0);
    return;
  }
  warn('Saved in this browser. It goes to your account when the connection is back.');
  saveLater(RETRY_AFTER_MS);
}

async function lookAgain() {
  if (!isConnected || isSaving || Date.now() - lookedAt < LOOK_AGAIN_AFTER_MS) return;
  lookedAt = Date.now();
  try {
    await pull();
    await save();
  } catch (error) {
    if (codeOf(error) === 'signed-out') {
      signedOut('You were signed out. Sign in to save your progress to your account.');
    }
  }
}

/** True once, on the way back from a sign-in that didn't work. */
function didSignInFail() {
  if (new URLSearchParams(location.search).get('sign-in') !== 'failed') return false;
  history.replaceState(history.state, '', location.pathname + location.hash);
  return true;
}

export async function connectAccount() {
  whenProgressChanges(() => {
    hasUnsaved = true;
    if (isConnected) saveLater(SAVE_AFTER_MS);
  });
  addEventListener('visibilitychange', () => (document.hidden ? save() : lookAgain()));
  addEventListener('online', () => save().then(lookAgain));
  // Another tab signed in or out: start again with what it left, so two people's progress never mixes
  addEventListener('storage', ({ key }) => {
    if (key !== ACCOUNT_KEY || (readSaved(ACCOUNT_KEY) ?? '') === (useAccount.getState().email ?? '')) return;
    isConnected = false;
    startAgain();
  });
  const isFailedSignIn = didSignInFail();
  try {
    await pull();
    isConnected = true;
    await save();
    if (!hasUnsaved) tellSaved();
  } catch (error) {
    const code = codeOf(error);
    if (code === 'no-accounts') return;
    if (code !== 'signed-out') {
      warn('Saved in this browser. Your account can’t be reached right now.');
      return;
    }
    signedOut('Sign-in didn’t work. Your progress is saved in this browser. Try again.');
    if (!isFailedSignIn) tell('Your progress is saved in this browser. Sign in to have it on all your devices.');
  }
}

/** Fails when the last progress can't be saved first. */
export async function signOut() {
  await save();
  if (hasUnsaved || isSaving) throw new ApiError('unavailable');
  await callApi('POST', 'sign-out', {});
  isConnected = false;
  // On a shared computer the next person must not find, or take over, this progress. It is safe in the account.
  forgetProgress();
  writeSaved(ACCOUNT_KEY, null);
  forgetSession();
  startAgain();
}

export async function deleteAccount() {
  isConnected = false;
  try {
    await callApi('DELETE', 'account');
  } catch (error) {
    isConnected = true;
    throw error;
  }
  signedOut('Your account is deleted. Your progress is saved in this browser.');
}
