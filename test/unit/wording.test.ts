import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS, PATHS, projectOfLevel } from '../../src/content/index.ts';
import { checkLength, download, readSourceList } from '../../tools/source-pages.ts';
import { pageOf, sharedRuns, textOfHtml, textsOfLevel, wordsOf } from '../../tools/wording.ts';

const PAGE = pageOf('Every morning the baker counts seven warm loaves before the first bus arrives at the harbour.');
const lengths = (text: string, terms = [] as { words: string; reason: string }[]) =>
  sharedRuns(text, PAGE, terms).map(({ length }) => length);

test('a copied sentence is found, also with other capitals, marks and words around it', () => {
  assert.deepEqual(lengths('She says: the BAKER counts **seven** warm, `loaves`! Then she sleeps.'), [6]);
  assert.deepEqual(sharedRuns('Before the first bus arrives at noon', PAGE), [
    { words: 'before the first bus arrives at', length: 6 },
  ]);
});

test('five words in a row are a hint, and four are nothing', () => {
  assert.deepEqual(lengths('A baker counts seven warm loaves.'), [5]);
  assert.deepEqual(lengths('A baker counts seven warm rolls.'), []);
});

test('two copied parts of one text are both found, each once', () => {
  assert.deepEqual(
    lengths('The baker counts seven warm loaves, and later the first bus arrives at the harbour.'),
    [6, 7],
  );
});

test('runs from two places of a page aren’t added up', () => {
  const page = pageOf('one two three four five. Other words here. two three four five six');
  assert.deepEqual(
    sharedRuns('one two three four five six', page).map(({ length }) => length),
    [5, 5],
  );
});

test('a paraphrase isn’t found, which is why somebody has to read for it', () => {
  assert.deepEqual(
    lengths('Before the first bus comes to the port, the baker counts her seven loaves each morning.'),
    [],
  );
});

test('a fixed term doesn’t count, but the words around it do', () => {
  const terms = [{ words: 'seven warm loaves', reason: 'a name' }];
  assert.deepEqual(lengths('The baker counts seven warm loaves.', terms), []);
  assert.deepEqual(lengths('Every morning the baker counts seven warm loaves before noon.', terms), [6]);
});

test('a web page is read without its code and with its signs', () => {
  const html = `<style>p { color: red }</style><script>let hidden;</script><!-- no --><p>Don&rsquo;t <b>stop</b> &#x27;now&#39; &amp; here</p>`;
  assert.deepEqual(wordsOf(textOfHtml(html)), ['dont', 'stop', 'now', 'here']);
});

const answer = (body: string, status = 200, type = 'text/html') =>
  download('https://example.com/page', () =>
    Promise.resolve(new Response(body, { status, headers: { 'content-type': type } })),
  );

test('a page that can’t be read is an error', async () => {
  await assert.rejects(answer('gone', 404), /answered 404/);
  await assert.rejects(answer('%PDF', 200, 'application/pdf'), /isn't a text page/);
  await assert.rejects(
    download('https://example.com/page', () => Promise.reject(new TypeError('fetch failed'))),
    /fetch failed/,
  );
  assert.throws(() => checkLength('Please sign in to go on.'), /only 6 words/);
  assert.equal(await answer('<p>hello</p>'), ' hello ');
});

const { levels: sources, notCheckedYet, fixedTerms } = readSourceList();
/** Levels with a higher id were written after the check, so they can't be left out. */
const LAST_LEVEL_BEFORE_THE_CHECK = 19;

test('every level names its sources, apart from the older ones that are listed as not checked yet', () => {
  for (const { id, name } of LEVELS) {
    const hasSources = (sources[id] ?? []).length > 0;
    assert.notEqual(hasSources, notCheckedYet.includes(id), `level ${id}, ${name}: sources or notCheckedYet, not both`);
  }
  assert.deepEqual(
    notCheckedYet.filter((id) => id > LAST_LEVEL_BEFORE_THE_CHECK),
    [],
  );
  const agentic = LEVELS.filter(({ path }) => PATHS[path].name === 'Agentic coding');
  assert.ok(agentic.length > 0);
  for (const { id } of agentic) assert.ok(sources[id]?.length > 0, `level ${id}`);
});

test('the list has only addresses, once each, and a reason for every fixed term', () => {
  for (const [level, addresses] of Object.entries(sources)) {
    assert.ok(
      LEVELS.some(({ id }) => String(id) === level),
      `there is no level ${level}`,
    );
    assert.equal(new Set(addresses).size, addresses.length);
    for (const address of addresses) assert.match(address, /^https:\/\/[^\s]+$/);
  }
  for (const { words, reason } of fixedTerms) {
    assert.ok(reason.length > 0, words);
    // A whole sentence is never a fixed term
    assert.ok(wordsOf(words).length <= 6, words);
  }
});

test('all that a learner sees of a level is compared', () => {
  const level = LEVELS.find(({ id }) => id === 40);
  assert.ok(level);
  const texts = textsOfLevel(level);
  const [lesson] = level.lessons;
  const [question] = lesson.questions;
  const project = projectOfLevel(40);
  const expected = [lesson.name, lesson.summary, lesson.opening?.why, lesson.whatNext?.right, question.setup];
  for (const text of [...expected, ...question.deeper, project?.goal, project?.steps[0], PATHS[level.path].about])
    assert.ok(text !== undefined && texts.includes(text), text);
  assert.ok(texts.includes('Git still has it. One command brings it back.'), 'a caption of an animation');
});
