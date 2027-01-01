// The recordings are too big for git and too many for the bundler, so this small plugin takes care of them:
// `vite` serves them from voices/, and `vite build` copies the finished ones into dist.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { sendFile } from './send-file.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const PUBLIC_FILE = /^\/voices\/(\w+\/)?[\w-]+\.(json|mp3)$/;
/** A voice with only its sample would leave nearly every lesson to the device's own voice. */
const MIN_SENTENCES = 500;

export interface Voice {
  id: string;
  name: string;
  about: string;
}
export const VOICES: Voice[] = JSON.parse(readFileSync(`${root}/voices/voices.json`, 'utf8'));

export function recordingsOf({ id }: Voice): Record<string, [file: number, start: number, size: number]> {
  const list = `${root}/voices/${id}/voice.json`;
  return existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')).c : {};
}
const isRecorded = (voice: Voice) => Object.keys(recordingsOf(voice)).length >= MIN_SENTENCES;

export const voiceFiles = (): Plugin => ({
  name: 'voice-files',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const { pathname } = new URL(request.url ?? '/', 'http://localhost');
      if (!PUBLIC_FILE.test(pathname) || !sendFile(`${root}${pathname}`, request, response)) next();
    });
  },
  writeBundle({ dir }) {
    const recorded = VOICES.filter(isRecorded);
    mkdirSync(`${dir}/voices`, { recursive: true });
    for (const { id } of recorded)
      cpSync(`${root}/voices/${id}`, `${dir}/voices/${id}`, { recursive: true, dereference: true });
    writeFileSync(`${dir}/voices/voices.json`, JSON.stringify(recorded));
    this.info(`${recorded.length} of ${VOICES.length} voices are recorded and included`);
  },
});
