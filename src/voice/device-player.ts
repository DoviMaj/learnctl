// The voice of the phone or computer, for copies without recordings and lines that aren't recorded yet.
import { SpeechError, type Play } from './player.ts';
import { spokenText } from './speech-text.ts';

const synthesis = 'speechSynthesis' in window ? window.speechSynthesis : null;
export const hasDeviceVoice = synthesis !== null;

// Some browsers accept a sentence and never say it
const START_LIMIT_MS = 5000;
const MAX_LENGTH = 1900;

const LIKED = [
  { name: /natural|neural|premium|siri/i, points: 8 },
  { name: /enhanced/i, points: 6 },
  { name: /google/i, points: 5 },
  { name: /samantha|ava|allison|zoe|evan/i, points: 3 },
];
const NOVELTY =
  /albert|bad news|bahh|bells|boing|bubbles|cellos|compact|eloquence|fred|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox/i;

function pointsOf({ name, lang }: SpeechSynthesisVoice) {
  const liked = LIKED.find((rule) => rule.name.test(name))?.points ?? 0;
  return liked + (lang === 'en-US' ? 1 : 0) - (NOVELTY.test(name) ? 9 : 0);
}

const bestVoice = () =>
  synthesis
    ?.getVoices()
    .filter(({ lang }) => /^en/i.test(lang))
    .toSorted((first, second) => pointsOf(second) - pointsOf(first))[0];

function sayOne(text: string, rate: number, signal: AbortSignal, onStart: () => void) {
  return new Promise<void>((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.voice = bestVoice() ?? null;
    utterance.rate = rate;
    const limit = setTimeout(() => {
      synthesis?.cancel();
      reject(new SpeechError('silent'));
    }, START_LIMIT_MS);
    utterance.addEventListener('start', () => {
      clearTimeout(limit);
      if (!signal.aborted) onStart();
    });
    utterance.addEventListener('end', () => {
      clearTimeout(limit);
      resolve();
    });
    utterance.addEventListener('error', ({ error }) => {
      clearTimeout(limit);
      const isStopped = error === 'canceled' || error === 'interrupted';
      reject(new SpeechError(isStopped ? 'interrupted' : error === 'not-allowed' ? 'blocked' : 'failed'));
    });
    signal.addEventListener('abort', () => {
      clearTimeout(limit);
      resolve();
    });
    synthesis?.speak(utterance);
  });
}

export const playDeviceVoice: Play = async (lines, { from, to, rate, onLine, signal }) => {
  synthesis?.cancel();
  signal.addEventListener('abort', () => synthesis?.cancel());
  for (let line = from; line < to; line++) {
    if (signal.aborted) return;
    const text = lines[line].parts.map(spokenText).join(' ').slice(0, MAX_LENGTH);
    await sayOne(text, rate, signal, () => onLine(line));
  }
};

// A closed page would go on talking
addEventListener('pagehide', () => synthesis?.cancel());
