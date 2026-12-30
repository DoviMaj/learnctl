// Checks the recordings on this computer. They aren't in git, so a voice that isn't recorded yet is skipped.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { sentencesOfApp } from '../tools/sentences.ts';
import { recordingsOf, VOICES } from '../tools/voice-files.ts';

const root = fileURLToPath(new URL('..', import.meta.url));

for (const voice of VOICES) {
  const folder = `${root}/voices/${voice.id}`;
  const skip = existsSync(`${folder}/voice.json`) ? false : 'not recorded here';
  test(`${voice.name} has a recording of every sentence`, { skip }, () => {
    const places = recordingsOf(voice);
    const { f: files }: { f: string[] } = JSON.parse(readFileSync(`${folder}/voice.json`, 'utf8'));
    const missing = sentencesOfApp().filter(({ key }) => !places[key]);
    assert.equal(missing.length, 0, `${missing.length} sentences are missing, such as: ${missing[0]?.text}`);
    const sizes = files.map((file) => statSync(`${folder}/${file}`).size);
    for (const [file, start, size] of Object.values(places)) assert.ok(size > 0 && start + size <= sizes[file]);
    assert.ok(statSync(`${folder}/sample.mp3`).size > 0);
  });
}
