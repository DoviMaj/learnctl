// Reads the screen aloud, line by line, and marks the line. In lessons it goes on to the next screen by itself.
import { create } from 'zustand';
import { scrollBehavior } from '../motion/motion.ts';
import { updateProgress, useProgress } from '../progress/progress.ts';
import { moveAfterReading } from '../session.ts';
import { hasDeviceVoice, playDeviceVoice } from './device-player.ts';
import { linesOnScreen, narrationsOnScreen, type Line, type Narration } from './lines.ts';
import { SpeechError, type SpeechProblem } from './player.ts';
import { allowSound, hasRecordings, playRecordings, setRecordingRate } from './recording-player.ts';
import { useVoices } from './voices.ts';

/** 0.5 to 2, in steps of 0.1. */
export const RATES = Array.from({ length: 16 }, (_, index) => (index + 5) / 10);
const PAUSE_BETWEEN_SCREENS_MS = 650;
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

/** The person or the end of a lesson stops it, so there is nothing left to explain. */
function endReading() {
  stopReading();
  useReader.setState({ note: '' });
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

/** Why the chosen voice doesn't read this screen: never change to another voice without a word. */
function noteOnMissingVoice(isRead: boolean) {
  const { current, recordings, hasFailed } = useVoices.getState();
  const instead = isRead ? 'so another voice is reading' : 'so it can’t be read aloud';
  if (recordings) return `${current?.name} has no recording of this page yet, ${instead}.`;
  return hasFailed ? `The recorded voices didn’t load, ${instead}. Reload the page to try again.` : '';
}

// Someone may turn the voice on before it is known that no recording loads
useVoices.subscribe(({ hasFailed }, before) => {
  if (hasFailed && !before.hasFailed && useReader.getState().isReading)
    useReader.setState({ note: noteOnMissingVoice(true) });
});

/** Lines that are read in one go. Each caption of an animation stands alone, because its frame decides when to go on. */
function piecesOf(lines: Line[], from: number) {
  const pieces: { from: number; to: number }[] = [];
  for (let line = from; line < lines.length; line++) {
    const last = pieces.at(-1);
    if (last && !lines[line].frame && !lines[line - 1].frame) last.to = line + 1;
    else pieces.push({ from: line, to: line + 1 });
  }
  return pieces;
}

export async function readScreen(from = 0, mayUseRecordings = true) {
  stopSound();
  const voice = chooseVoiceFor(mayUseRecordings);
  // Without mayUseRecordings there is a note already
  if (mayUseRecordings) useReader.setState({ note: voice?.isRecording ? '' : noteOnMissingVoice(voice !== null) });
  if (!voice || voice.lines.length === 0) {
    stopReading();
    return;
  }
  const { lines, play, isRecording } = voice;
  const controller = new AbortController();
  const { signal } = controller;
  const mine = { controller, line: from, isRecording };
  reading = mine;
  for (const { frame } of lines.slice(from)) if (frame?.index === 0) frame.narration.waitAtStart();
  const onLine = (line: number) => {
    mine.line = line;
    markLine(lines[line].element);
  };
  try {
    for (const piece of piecesOf(lines, from)) {
      const { frame } = lines[piece.from];
      const moves = frame?.narration.playFrame(frame.index, signal);
      const { readingRate: rate } = useProgress.getState();
      await play(lines, { ...piece, rate, signal, onLine });
      // The next frame waits for both: the voice and what moves on the screen
      await moves;
      if (signal.aborted) return;
      if (frame && frame.index === frame.narration.captions.length - 1) frame.narration.finish();
    }
    markLine();
    await new Promise((resolve) => setTimeout(resolve, PAUSE_BETWEEN_SCREENS_MS));
    if (!signal.aborted && !moveAfterReading()) endReading();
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

/** Moves the voice to one frame of an animation. */
export function readFrame(narration: Narration, index: number) {
  const { lines } = chooseVoiceFor(true) ?? { lines: [] };
  const line = lines.findIndex(({ frame }) => frame?.narration === narration && frame.index === index);
  if (line >= 0) void readScreen(line);
}

/** Someone turns the voice on in the middle of an animation: it goes on from there. */
function lineToStart() {
  const start = narrationsOnScreen()[0]?.frameToStart?.();
  if (start === undefined) return 0;
  const { lines } = chooseVoiceFor(true) ?? { lines: [] };
  const line = lines.findIndex(({ frame }) => frame?.index === start);
  return Math.max(0, line);
}

export const canListen = () => useVoices.getState().recordings !== null || hasDeviceVoice;

export function toggleReading() {
  if (useReader.getState().isReading) {
    endReading();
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
