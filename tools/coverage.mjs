// Says how many of the page's sentences each voice has, and names the missing ones: node tools/coverage.mjs [voices/af_heart/voice.json]
import { readFileSync } from 'node:fs';
import { sentencesOfPage } from './sentences.mjs';

const mapPath = process.argv[2] ?? 'voices/af_heart/voice.json';
const recordings = JSON.parse(readFileSync(mapPath, 'utf8')).c;
const sentences = sentencesOfPage();
const missing = sentences.filter(({ key }) => !recordings[key]);
const used = new Set(sentences.map(({ key }) => key));
const unused = Object.keys(recordings).filter((key) => !used.has(key));
const letters = (list) => list.reduce((sum, { text }) => sum + text.length, 0);

console.log(`${mapPath}: ${sentences.length - missing.length} of ${sentences.length} sentences recorded (${letters(sentences)} letters in all, ${letters(missing)} missing)`);
console.log(`Recordings that no sentence uses: ${unused.length}`);
for (const { text } of missing.slice(0, 12)) console.log(`  missing: ${text}`);
