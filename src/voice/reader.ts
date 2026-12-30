// Reads the screen aloud, line by line, and marks the line. In lessons it goes on to the next screen by itself.
import { create } from 'zustand';
import { scrollBehavior } from '../motion/motion.ts';
import { updateProgress, useProgress } from '../progress/progress.ts';
import { moveAfterReading } from '../session.ts';
import { hasDeviceVoice, playDeviceVoice } from './device-player.ts';
import { linesOnScreen } from './lines.ts';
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
  recording: 'The recording didn’t load. Check your connection and tap Listen again.',
  blocked: 'Tap Listen once more to start.',
  interrupted: '',
  silent: 'Your device’s voice didn’t start. Tap Listen to try again.',
  failed: 'The voice couldn’t start. Tap Listen to try again.',
};

function stopSound() {
  reading?.controller.abort();
  markLine();
}

export function stopReading() {
  stopSound();
  useReader.setState({ isReading: false });
}

export async function readScreen(from = 0, mayUseRecordings = true) {
  stopSound();
  const lines = linesOnScreen();
  const isRecording = mayUseRecordings && hasRecordings(lines);
  if (lines.length === 0 || (!isRecording && !hasDeviceVoice)) {
    stopReading();
    return;
  }
  const controller = new AbortController();
  const { signal } = controller;
  const mine = { controller, line: from, isRecording };
  reading = mine;
  const play = isRecording ? playRecordings : playDeviceVoice;
  try {
    await play(lines, {
      from,
      rate: useProgress.getState().readingRate,
      signal,
      onLine(line) {
        mine.line = line;
        markLine(lines[line].element);
      },
    });
    if (signal.aborted) return;
    markLine();
    await new Promise((resolve) => setTimeout(resolve, PAUSE_BETWEEN_SCREENS_MS));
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

export const canListen = () => useVoices.getState().recordings !== null || hasDeviceVoice;

export function toggleReading() {
  if (useReader.getState().isReading) {
    stopReading();
    return;
  }
  if (!canListen()) return;
  allowSound();
  useReader.setState({ isReading: true, note: '' });
  void readScreen();
}

export function setReadingRate(rate: number) {
  const rounded = Math.round(rate * 10) / 10;
  if (!RATES.includes(rounded)) return;
  updateProgress({ readingRate: rounded });
  if (reading?.isRecording) setRecordingRate(rounded);
  else if (useReader.getState().isReading) void readScreen(currentLine());
}

/** While the voice picker is open. */
export const pauseReading = stopSound;
export const continueReading = () => {
  if (useReader.getState().isReading) void readScreen(currentLine());
};
