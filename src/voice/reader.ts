// Reads the screen aloud, line by line, and marks the line. In lessons it goes on to the next screen by itself.
import { create } from 'zustand';
import { scrollBehavior } from '../motion/motion.ts';
import { updateProgress, useProgress } from '../progress/progress.ts';
import { isOpeningAsked, moveAfterReading } from '../session.ts';
import { hasDeviceVoice, playDeviceVoice } from './device-player.ts';
import { linesOnScreen, narrationsOnScreen, type Line, type Narration } from './lines.ts';
import { SpeechError, type SpeechProblem } from './player.ts';
import { allowSound, hasRecordings, playRecordings, setRecordingRate } from './recording-player.ts';
import { useVoices } from './voices.ts';

/** 0.5 to 2, in steps of 0.1. */
export const RATES = Array.from({ length: 16 }, (_, index) => (index + 5) / 10);
const PAUSE_BETWEEN_SCREENS_MS = 650;
/** How long the voice waits for a guess before it goes on by itself. */
const THINKING_MS = 8000;
const TOP_BAR_HEIGHT = 70;
const ACTION_BAR_HEIGHT = 110;

interface Reader {
  isReading: boolean;
  note: string;
}
export const useReader = create<Reader>(() => ({ isReading: false, note: '' }));

let reading: { controller: AbortController; line: number; isRecording: boolean } | null = null;
export const currentLine = () => reading?.line ?? 0;

function scrollToLine(element: HTMLElement) {
  const { top, bottom, height } = element.getBoundingClientRect();
  const room = innerHeight - ACTION_BAR_HEIGHT;
  // An animation whose parts stand apart has no box of its own. Its text follows the step by itself
  if (element.getClientRects().length === 0) return;
  if (bottom <= room && top >= TOP_BAR_HEIGHT) return;
  const margin = TOP_BAR_HEIGHT + 10;
  const place = height > room - margin ? margin : Math.max(margin, (room - height) / 2);
  scrollBy({ top: top - place, behavior: scrollBehavior() });
}

function markLine(element?: HTMLElement) {
  for (const marked of document.querySelectorAll<HTMLElement>('[data-reading]')) delete marked.dataset.reading;
  if (!element) return;
  element.dataset.reading = '';
  scrollToLine(element);
}

/** What to mark for a line. For a question in an animation, that's only the question. */
function elementOf({ element, narrated }: Line) {
  const question = narrated?.line.kind === 'question' && element.querySelector<HTMLElement>('.what-next');
  return question || element;
}

const PROBLEMS: Record<SpeechProblem, string> = {
  recording: 'The recording didn’t load. Check your connection and turn the voice on again.',
  blocked: 'Press Voice once more to start.',
  interrupted: '',
  silent: 'Your device’s voice didn’t start. Press Voice to try again.',
  failed: 'The voice couldn’t start. Press Voice to try again.',
};

function stopSound() {
  reading?.controller.abort();
  markLine();
}

export function stopReading() {
  stopSound();
  useReader.setState({ isReading: false });
  for (const narration of narrationsOnScreen()) narration.release();
}

/** One voice reads the whole screen: a recorded one if it has enough, else the device's. */
function chooseVoiceFor(mayUseRecordings: boolean) {
  const narrated = linesOnScreen({ isNarrated: true });
  if (mayUseRecordings && hasRecordings(narrated)) return { lines: narrated, play: playRecordings, isRecording: true };
  if (hasDeviceVoice) return { lines: narrated, play: playDeviceVoice, isRecording: false };
  // The captions may be all that isn't recorded. The animation then plays on its own.
  const lines = linesOnScreen({ isNarrated: false });
  return mayUseRecordings && hasRecordings(lines) ? { lines, play: playRecordings, isRecording: true } : null;
}

/** Lines that are read in one go. Each line of an animation stands alone, because the animation decides when to go on. */
function piecesOf(lines: Line[], from: number) {
  const pieces: { from: number; to: number }[] = [];
  for (let line = from; line < lines.length; line++) {
    const last = pieces.at(-1);
    if (last && !lines[line].narrated && !lines[line - 1].narrated) last.to = line + 1;
    else pieces.push({ from: line, to: line + 1 });
  }
  return pieces;
}

const wait = (delayMs: number) => new Promise((resolve) => setTimeout(resolve, delayMs));

/** What the animation does while a line of it is read. Ends when its moves have arrived. */
function moveWith({ narration, line }: NonNullable<Line['narrated']>, signal: AbortSignal) {
  if (line.kind === 'caption') return narration.playFrame(line.frame, signal);
  if (line.kind === 'question') narration.ask();
  return undefined;
}

export async function readScreen(from = 0, mayUseRecordings = true) {
  stopSound();
  const voice = chooseVoiceFor(mayUseRecordings);
  if (!voice || voice.lines.length === 0) {
    stopReading();
    return;
  }
  const { lines, play, isRecording } = voice;
  const controller = new AbortController();
  const { signal } = controller;
  const mine = { controller, line: from, isRecording };
  reading = mine;
  for (const { narrated } of lines.slice(from)) if (narrated?.line.frame === 0) narrated.narration.waitAtStart();
  const onLine = (line: number) => {
    mine.line = line;
    markLine(elementOf(lines[line]));
  };
  try {
    for (const piece of piecesOf(lines, from)) {
      const { narrated } = lines[piece.from];
      const isQuestion = narrated?.line.kind === 'question';
      if (isQuestion && !narrated?.narration.isQuestionOpen()) continue;
      const moves = narrated && moveWith(narrated, signal);
      const { readingRate: rate } = useProgress.getState();
      await play(lines, { ...piece, rate, signal, onLine });
      // The next frame waits for both: the voice and what moves on the screen
      await moves;
      if (signal.aborted) return;
      if (isQuestion) {
        // An answer in the meantime starts the voice again, at the next frame
        await wait(THINKING_MS);
        if (signal.aborted) return;
        narrated?.narration.skipQuestion();
      }
      if (narrated && narrated.line === narrated.narration.lines.at(-1)) narrated.narration.finish();
    }
    markLine();
    await wait(isOpeningAsked() ? THINKING_MS : PAUSE_BETWEEN_SCREENS_MS);
    if (!signal.aborted && !moveAfterReading()) stopReading();
  } catch (error) {
    if (signal.aborted) return;
    const problem = error instanceof SpeechError ? error.problem : 'failed';
    if (problem === 'recording' && hasDeviceVoice) {
      useReader.setState({ note: 'The recording didn’t load, so another voice is reading.' });
      await readScreen(mine.line, false);
      return;
    }
    stopReading();
    useReader.setState({ note: PROBLEMS[problem] });
  }
}

/** Moves the voice to one frame of an animation, or to the question before it. */
export function readFrame(narration: Narration, frame: number) {
  const { lines } = chooseVoiceFor(true) ?? { lines: [] };
  const first = narration.isQuestionOpen() ? ['question', 'caption'] : ['caption'];
  const line = lines.findIndex(
    ({ narrated }) =>
      narrated?.narration === narration && narrated.line.frame === frame && first.includes(narrated.line.kind),
  );
  if (line >= 0) void readScreen(line);
}

/** Someone turns the voice on in the middle of an animation: it goes on from there. */
function lineToStart() {
  const { lines } = chooseVoiceFor(true) ?? { lines: [] };
  const frame = narrationsOnScreen()[0]?.frameToStart?.();
  if (frame === undefined) return 0;
  const lastNarrated = lines.findLastIndex(({ narrated }) => narrated);
  const line = lines.findIndex(({ narrated }) => narrated?.line.frame === frame);
  if (line >= 0) return line;
  return Math.max(0, Math.min(lines.length - 1, lastNarrated + 1));
}

export const canListen = () => useVoices.getState().recordings !== null || hasDeviceVoice;

export function toggleReading() {
  if (useReader.getState().isReading) {
    stopReading();
    return;
  }
  if (!canListen()) return;
  allowSound();
  useReader.setState({ isReading: true, note: '' });
  void readScreen(lineToStart());
}

export function setReadingRate(rate: number) {
  const rounded = Math.round(rate * 10) / 10;
  if (!RATES.includes(rounded)) return;
  updateProgress({ readingRate: rounded });
  if (reading?.isRecording) setRecordingRate(rounded);
  else if (useReader.getState().isReading) void readScreen(currentLine());
}

/** Listening stays on: continueReading goes on at the same line. */
export const pauseReading = stopSound;
export const continueReading = () => {
  if (useReader.getState().isReading) void readScreen(currentLine());
};
