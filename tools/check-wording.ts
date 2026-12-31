// Fails if a lesson has the same words in a row as a page its facts come from, or if such a page can't be read.
// It can't find a close paraphrase. A person or an agent has to read for those.
//   npm run check:wording              uses the pages in .cache/sources, and loads those that are missing
//   npm run check:wording -- --fresh   loads every page again
import { LEVELS, PATHS } from '../src/content/index.ts';
import { pageText, readSourceList } from './source-pages.ts';
import { COPIED_LENGTH, pageOf, sharedRuns, textsOfLevel, wordsOf } from './wording.ts';

const isFresh = process.argv.includes('--fresh');
const { levels: sources, notCheckedYet, fixedTerms } = readSourceList();
const problems: string[] = [];
const hints: string[] = [];

for (const level of LEVELS) {
  const name = `${PATHS[level.path].name}, level ${level.number} (id ${level.id})`;
  const addresses = sources[level.id] ?? [];
  if (addresses.length === 0) {
    if (notCheckedYet.includes(level.id)) console.log(`NOT CHECKED YET: ${name}`);
    else problems.push(`${name} has no sources in docs/sources.json`);
    continue;
  }
  const texts = textsOfLevel(level);
  const pages = await Promise.allSettled(addresses.map((address) => pageText(address, isFresh)));
  let wordCount = 0;
  pages.forEach((result, index) => {
    if (result.status === 'rejected') {
      problems.push(`Can't read ${result.reason instanceof Error ? result.reason.message : result.reason}`);
      return;
    }
    const page = pageOf(result.value);
    wordCount += wordsOf(result.value).length;
    for (const text of texts) {
      for (const run of sharedRuns(text, page, fixedTerms)) {
        const found = `“${run.words}”\n    in: ${text}\n    page: ${addresses[index]}`;
        if (run.length >= COPIED_LENGTH) problems.push(`${run.length} words in a row: ${found}`);
        else hints.push(found);
      }
    }
  });
  const readable = pages.filter(({ status }) => status === 'fulfilled').length;
  console.log(`${name}: ${texts.length} texts, ${readable} of ${pages.length} pages, ${wordCount} words`);
}

if (hints.length > 0) console.log(`\nLook at these, they may be fine:\n  ${hints.join('\n  ')}`);
if (problems.length > 0) {
  console.error(`\nFAILED\n  ${problems.join('\n  ')}`);
  process.exitCode = 1;
} else {
  console.log(`\nNo ${COPIED_LENGTH} words in a row are the same. Now read it once more for close paraphrases.`);
}
