// The recorded voices. tools/record.py makes them: every sentence as a piece of a few MP3 files.
import { create } from 'zustand';
import { updateProgress, useProgress } from '../progress/progress.ts';
import { mediaAddress } from './media.ts';
import { keyOf, spokenText } from './speech-text.ts';

export interface Voice {
  id: string;
  name: string;
  about: string;
}

/** [file, first byte, bytes] */
export type Clip = [file: number, start: number, size: number];

interface Recordings {
  /** Files. */
  f: string[];
  /** Clips by the key of their sentence. */
  c: Record<string, Clip>;
  /** Silence between two parts of a line. */
  s: Clip;
  /** Silence after a line. */
  g: Clip;
}

interface Voices {
  voices: Voice[];
  current: Voice | null;
  recordings: Recordings | null;
  /** No voice could be loaded. */
  hasFailed: boolean;
}

export const useVoices = create<Voices>(() => ({ voices: [], current: null, recordings: null, hasFailed: false }));

async function load(path: string): Promise<Response> {
  const response = await fetch(mediaAddress(path));
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response;
}

let files = new Map<number, Promise<ArrayBuffer>>();

export function loadFile(file: number): Promise<ArrayBuffer> {
  const { current, recordings } = useVoices.getState();
  let loading = files.get(file);
  if (!loading) {
    loading = load(`${current?.id}/${recordings?.f[file]}`).then((response) => response.arrayBuffer());
    files.set(file, loading);
    // So the next try loads it again
    loading.catch(() => files.delete(file));
  }
  return loading;
}

/** Loads what a voice has recorded. Nothing changes until the returned function runs. */
async function takeVoice(voice: Voice) {
  const recordings: Recordings = await (await load(`${voice.id}/voice.json`)).json();
  return () => {
    files = new Map();
    useVoices.setState({ current: voice, recordings });
    // The words of the app itself are needed on every screen
    loadFile(0).catch(() => {});
  };
}

export async function loadVoices() {
  try {
    const voices: Voice[] = await (await load('voices.json')).json();
    useVoices.setState({ voices });
    const wanted = voices.find(({ id }) => id === useProgress.getState().voice) ?? voices[0];
    const others = voices.filter((voice) => voice !== wanted);
    for (const voice of [wanted, ...others.slice(0, 1)]) {
      const switchTo = await takeVoice(voice).catch(() => null);
      if (switchTo) return switchTo();
    }
  } catch {
    // Without recordings the device's own voice reads
  }
  useVoices.setState({ hasFailed: true });
}

let latestChoice = 0;
/** Fails when the voice doesn't load. Then the old one stays. */
export async function chooseVoice(voice: Voice) {
  const choice = ++latestChoice;
  try {
    const switchTo = await takeVoice(voice);
    if (choice !== latestChoice) return;
    switchTo();
    updateProgress({ voice: voice.id });
  } catch (error) {
    if (choice === latestChoice) throw error;
  }
}

export const clipOf = (sentence: string) => useVoices.getState().recordings?.c[keyOf(spokenText(sentence))];
