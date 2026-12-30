import type { Line } from './lines.ts';
import { SpeechError, type Play } from './player.ts';
import { clipOf, loadFile, useVoices, type Clip } from './voices.ts';

// The recordings are MP3 with 40 kbit/s
const BYTES_PER_SECOND = 5000;
const FOLLOW_EVERY_MS = 90;
const START_TOLERANCE_S = 0.05;
/** Below this share of recorded lines, the device's voice reads the whole screen instead of leaving gaps. */
const MIN_RECORDED_SHARE = 0.65;
// iPhones only let a page play sound later if something played during a tap. This is an empty sound.
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

const audio = new Audio();
let address = '';

export const allowSound = () => {
  audio.src = SILENCE;
  audio.play().catch(() => {});
};
export const isPlayingRecording = () => !audio.paused && audio.src === address;

export function setRecordingRate(rate: number) {
  audio.preservesPitch = true;
  audio.defaultPlaybackRate = rate;
  audio.playbackRate = rate;
}

const isRecorded = ({ parts }: Line) => parts.every(clipOf);

export function hasRecordings(lines: Line[]) {
  // An animation without one of its captions makes no sense
  if (!lines.filter(({ narrated }) => narrated).every(isRecorded)) return false;
  const recorded = lines.filter(isRecorded).length;
  return recorded > lines.length * MIN_RECORDED_SHARE;
}

/** One sound out of the pieces of every line, and the second at which each line starts. */
async function joinClips(lines: Line[], from: number, to: number) {
  const { recordings } = useVoices.getState();
  if (!recordings) throw new SpeechError('recording');
  const clips = lines.slice(from, to).map(({ parts }) => parts.map(clipOf).filter((clip) => clip !== undefined));
  const files = new Map<number, ArrayBuffer>();
  const needed = new Set([0, ...clips.flat().map(([file]) => file)]);
  await Promise.all([...needed].map(async (file) => files.set(file, await loadFile(file))));

  const pieces: ArrayBuffer[] = [];
  const starts: { second: number; line: number }[] = [];
  let bytes = 0;
  const add = ([file, start, size]: Clip) => {
    const piece = files.get(file)?.slice(start, start + size);
    if (!piece) return;
    pieces.push(piece);
    bytes += size;
  };
  clips.forEach((lineClips, line) => {
    if (lineClips.length === 0) return;
    starts.push({ second: bytes / BYTES_PER_SECOND, line: from + line });
    lineClips.forEach((clip, index) => {
      if (index > 0) add(recordings.s);
      add(clip);
    });
    add(recordings.g);
  });
  return { sound: new Blob(pieces, { type: 'audio/mpeg' }), starts };
}

export const playRecordings: Play = async (lines, { from, to, rate, onLine, signal }) => {
  const { sound, starts } = await joinClips(lines, from, to).catch(() => {
    throw new SpeechError('recording');
  });
  if (signal.aborted || starts.length === 0) return;
  URL.revokeObjectURL(address);
  address = URL.createObjectURL(sound);
  audio.src = address;
  setRecordingRate(rate);

  await new Promise<void>((resolve, reject) => {
    let current = -1;
    const follow = () => {
      const line = starts.findLast(({ second }) => audio.currentTime >= second - START_TOLERANCE_S)?.line ?? from;
      if (line === current) return;
      current = line;
      onLine(line);
    };
    const timer = setInterval(follow, FOLLOW_EVERY_MS);
    const listeners = new AbortController();
    const finish = (end: () => void) => {
      clearInterval(timer);
      listeners.abort();
      end();
    };
    const options = { signal: listeners.signal };
    const stop = () => {
      audio.pause();
      finish(resolve);
    };
    signal.addEventListener('abort', stop, options);
    audio.addEventListener('ended', () => finish(resolve), options);
    audio.addEventListener('error', () => finish(() => reject(new SpeechError('recording'))), options);
    audio.play().catch((error: Error) => {
      if (signal.aborted) return;
      finish(() => reject(new SpeechError(error.name === 'NotAllowedError' ? 'blocked' : 'recording')));
    });
  });
};
