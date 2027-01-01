import { useProgress } from '../progress/progress.ts';

const LENGTH_S = 0.28;
const SECOND_NOTE_AFTER_S = 0.09;
const VOLUME = 0.09;
let context: AudioContext | undefined;

/** Two short notes: up for right, down for wrong. Silent unless the person turned sound on. */
export function playTone(isGood: boolean) {
  if (!useProgress.getState().isSoundOn) return;
  try {
    context ??= new AudioContext();
  } catch {
    return;
  }
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(isGood ? 620 : 230, now);
  oscillator.frequency.setValueAtTime(isGood ? 930 : 190, now + SECOND_NOTE_AFTER_S);
  volume.gain.setValueAtTime(VOLUME, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + LENGTH_S);
  oscillator.connect(volume).connect(context.destination);
  oscillator.start();
  oscillator.stop(now + LENGTH_S);
}
