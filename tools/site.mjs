// Puts what goes online into dist: the page, and the voices that are recorded. Vercel runs this for each deploy (vercel.json).
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const site = `${root}/dist`;
rmSync(site, { recursive: true, force: true });
mkdirSync(`${site}/voices`, { recursive: true });
cpSync(`${root}/index.html`, `${site}/index.html`);

const voices = JSON.parse(readFileSync(`${root}/voices/voices.json`, 'utf8'));
// A voice with only its sample would leave nearly every lesson to the device's own voice
const MIN_SENTENCES = 500;
const isRecorded = ({ id }) => {
  const list = `${root}/voices/${id}/voice.json`;
  return existsSync(list) && Object.keys(JSON.parse(readFileSync(list, 'utf8')).c).length >= MIN_SENTENCES;
};
const recorded = voices.filter(isRecorded);
for (const { id } of recorded) cpSync(`${root}/voices/${id}`, `${site}/voices/${id}`, { recursive: true });
writeFileSync(`${site}/voices/voices.json`, JSON.stringify(recorded));
console.log(`dist: the page and ${recorded.length} of ${voices.length} voices`);
