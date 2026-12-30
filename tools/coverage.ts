// Says how many of the app's sentences each voice has, and names the first missing ones.
import { sentencesOfApp } from './sentences.ts';
import { recordingsOf, VOICES } from './voice-files.ts';

const SHOWN = 5;
const sentences = sentencesOfApp();
for (const voice of VOICES) {
  const recordings = recordingsOf(voice);
  const missing = sentences.filter(({ key }) => !recordings[key]);
  console.log(`${voice.name}: ${sentences.length - missing.length} of ${sentences.length} sentences`);
  for (const { text } of missing.slice(0, SHOWN)) console.log(`  missing: ${text}`);
}
