// Copies finished recordings into a checkout of https://github.com/DoviMaj/learnctl-media, where the page online loads them:
//   node tools/media.mjs ../learnctl-media af_heart bm_george
// Each sound file gets its content's hash in its name and older ones stay, so a page that is still open keeps its sounds.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sentencesOfPage } from './sentences.mjs';

const HASH_LENGTH = 10;
const root = fileURLToPath(new URL('..', import.meta.url));
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const [target, ...ids] = process.argv.slice(2);
if (!target || !ids.length) throw new Error('Usage: node tools/media.mjs <folder> <voice>...');

const known = readJson(`${root}/voices/voices.json`);
const sentences = sentencesOfPage();

function copyVoice(id) {
  if (!known.some((voice) => voice.id === id)) throw new Error(`${id} is not in voices/voices.json`);
  const from = `${root}/voices/${id}`;
  if (!existsSync(`${from}/voice.json`)) throw new Error(`${id} is not recorded yet`);
  const voiceMap = readJson(`${from}/voice.json`);
  const missing = sentences.filter(({ key }) => !voiceMap.c[key]);
  if (missing.length) throw new Error(`${id} has no recording of ${missing.length} sentences`);

  const to = `${target}/${id}`;
  mkdirSync(to, { recursive: true });
  const files = voiceMap.f.map((file) => {
    const hash = createHash('sha256').update(readFileSync(`${from}/${file}`)).digest('hex').slice(0, HASH_LENGTH);
    const name = file.replace('.mp3', `.${hash}.mp3`);
    if (!existsSync(`${to}/${name}`)) copyFileSync(`${from}/${file}`, `${to}/${name}`);
    return name;
  });
  copyFileSync(`${from}/sample.mp3`, `${to}/sample.mp3`);
  writeFileSync(`${to}/voice.json`, JSON.stringify({ ...voiceMap, f: files }));
  const bytes = files.reduce((sum, name) => sum + statSync(`${to}/${name}`).size, 0);
  console.log(`${id}: ${files.length} files, ${Math.round(bytes / 1e6)} MB`);
}

ids.forEach(copyVoice);
const ready = known.filter(({ id }) => existsSync(`${target}/${id}/voice.json`));
writeFileSync(`${target}/voices.json`, `${JSON.stringify(ready, null, 2)}\n`);
console.log(`voices.json: ${ready.map(({ name }) => name).join(', ')}`);
