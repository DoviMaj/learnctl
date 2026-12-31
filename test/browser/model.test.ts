// The animations in 3D, on the page that shows them before their lessons exist.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Browser, BrowserContextOptions, Page } from 'playwright-core';
import { createServer, type ViteDevServer } from 'vite';
import { optionsOf } from '../../src/quiz/guess.ts';
import { animationOf, SAMPLES, spokenInSamples } from '../../tools/animation-preview/samples.ts';
import { launchBrowser, openPage } from './setup.ts';

const PORT = 5188;
const ADDRESS = `http://localhost:${PORT}/tools/animation-preview/`;
const STILL_FRAME_MS = 200;
const MOST_OF_THE_BOARD = 0.7;
const FEWEST_MOMENTS = 10;

let server: ViteDevServer;
let browser: Browser;

before(async () => {
  server = await createServer({
    server: { port: PORT, strictPort: true, hmr: false, watch: null },
    logLevel: 'error',
  });
  await server.listen();
  browser = await launchBrowser();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function openSample(name: string, options: BrowserContextOptions = {}) {
  const opened = await openPage(browser, `${ADDRESS}#${name}`, options, [], spokenInSamples());
  await opened.page.addScriptTag({ type: 'module', url: '/test/browser/in-page.ts' });
  await opened.page.waitForFunction(() => window.inside?.isReady());
  return opened;
}
const heightOf = (page: Page) => page.locator('.animation').evaluate((card) => card.getBoundingClientRect().height);
const currentSentence = (page: Page) => page.locator('.sentence-link[aria-current]').textContent();

const SIZES = [
  { width: 320, height: 1000 },
  { width: 360, height: 1000 },
  { width: 390, height: 1000 },
  { width: 768, height: 1000 },
  { width: 1280, height: 1000 },
];
for (const sample of SAMPLES) {
  const { name, lesson } = sample;
  test(`${name}: everything can be read at each step, and the card keeps its height`, async () => {
    const { page, problems } = await openSample(name, { reducedMotion: 'reduce' });
    const step = page.getByRole('button', { name: 'Next step' });
    for (const viewport of SIZES) {
      await page.setViewportSize(viewport);
      await page.getByRole('button', { name: 'Start again' }).click();
      const height = await heightOf(page);
      const crowded: string[] = [];
      for (;;) {
        await page.waitForTimeout(STILL_FRAME_MS);
        crowded.push(...(await page.evaluate(() => window.inside.crowdedModel())));
        const used = await page.evaluate(() => window.inside.usedWidth());
        assert.ok(used > MOST_OF_THE_BOARD, `only ${used} of the board is used`);
        assert.equal(await heightOf(page), height, 'the card keeps its height');
        if (!(await step.isEnabled())) break;
        await page.keyboard.press('.');
      }
      assert.deepEqual(crowded, [], `at ${viewport.width} pixels`);
    }
    assert.deepEqual(problems, []);
  });

  test(`${name}: number keys answer, and the answer goes away at the next step`, async () => {
    const { page, problems } = await openSample(name, { reducedMotion: 'reduce' });
    const { whatNext } = lesson;
    assert.ok(whatNext);
    for (let frame = 0; frame < whatNext.frame; frame++) await page.keyboard.press('.');
    await page.getByRole('group', { name: 'What happens next?' }).waitFor();
    const right = optionsOf(whatNext).indexOf(whatNext.right);
    await page.keyboard.press(String(right + 1));
    await page.getByText('Correct', { exact: true }).waitFor();
    await page.getByText(`${whatNext.frame + 1} of`).waitFor();
    await page.keyboard.press('.');
    assert.equal(await page.locator('.guess-answer:visible').count(), 0);
    assert.equal(await currentSentence(page), animationOf(sample).frames[whatNext.frame + 1].caption);
    assert.deepEqual(problems, []);
  });
}

const watchSample = async (name: string, width: number) => {
  const { page } = await openSample(name, { viewport: { width, height: 1100 } });
  await page.evaluate(() => window.inside.watchWords());
  const step = page.getByRole('button', { name: 'Next step' });
  // The first step moves by itself, and each next one after a key
  for (;;) {
    await page.locator('.model[data-settled=true]').waitFor();
    if (!(await step.isEnabled())) break;
    await page.keyboard.press('.');
    if (await page.getByRole('group', { name: 'What happens next?' }).count()) await page.keyboard.press('1');
  }
  const { covered, moments } = await page.evaluate(() => window.inside.stopWatching());
  await page.context().close();
  assert.ok(moments > FEWEST_MOMENTS, `${name} was watched while it moved`);
  return covered.map((problem) => `${name} at ${width}: ${problem}`);
};

test('nothing covers a word at any moment of a movement', async () => {
  const problems: string[] = [];
  for (const width of [320, 390, 768, 1280]) {
    const found = await Promise.all(SAMPLES.map(({ name }) => watchSample(name, width)));
    problems.push(...found.flat());
  }
  assert.deepEqual(problems, []);
});

test('nothing plays by itself, and Play shows all until the question', async () => {
  const { page } = await openSample('cs-binary');
  await page.waitForTimeout(4000);
  await page.getByText('1 of 5').waitFor();
  await page.keyboard.press('Space');
  await page.getByText('2 of 5').waitFor();
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: /^Play/ }).waitFor();
});

test('the voice reads the question, waits for a number key and goes on with the answer', async () => {
  const { page, problems } = await openSample('cs-collisions');
  const { whatNext } = SAMPLES[2].lesson;
  assert.ok(whatNext);
  const lines = await page.evaluate(() => window.inside.spokenLines(true).map(({ text }) => text));
  const question = lines.findIndex((text) => text.startsWith(whatNext.question));
  await page.keyboard.press('l');
  await page.waitForFunction((line) => window.inside.currentLine() === line, question);
  await page.getByRole('group', { name: 'What happens next?' }).waitFor();
  const wrong = optionsOf(whatNext).indexOf(whatNext.wrong[0]);
  await page.keyboard.press(String(wrong + 1));
  await page.waitForFunction((line) => window.inside.currentLine() === line, question + 1);
  await page.getByText('Not quite').and(page.locator('[role=status] *')).waitFor();
  await page.waitForFunction((line) => window.inside.currentLine() === line, question + 2);
  // The next sentence follows, and the answer has gone
  await page.waitForFunction((line) => window.inside.currentLine() === line, question + 3);
  assert.equal(await currentSentence(page), lines[question + 3]);
  assert.deepEqual(problems, []);
});
