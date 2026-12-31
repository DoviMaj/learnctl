// The animations in 3D, on the page that shows them before their lessons exist.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Browser, BrowserContextOptions, Page } from 'playwright-core';
import { createServer, type ViteDevServer } from 'vite';
import { animationOf, SAMPLES, spokenInSamples } from '../../tools/animation-preview/samples.ts';
import { freePort, launchBrowser, openPage } from './setup.ts';

const PORT = await freePort();
const ADDRESS = `http://localhost:${PORT}/tools/animation-preview/`;
const STILL_FRAME_MS = 200;
const MOST_OF_THE_BOARD = 0.7;
const FEWEST_MOMENTS = 10;
const WHOLE_ANIMATION_MS = 60_000;
const LONGER_THAN_A_STEP_MS = 5000;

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

const SIZES = [
  { width: 320, height: 1000 },
  { width: 360, height: 1000 },
  { width: 390, height: 1000 },
  { width: 768, height: 1000 },
  { width: 1280, height: 1000 },
];
for (const { name } of SAMPLES) {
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
}

const watchSample = async (name: string, width: number) => {
  const { page } = await openSample(name, { viewport: { width, height: 1100 } });
  await page.evaluate(() => window.inside.watchWords());
  const step = page.getByRole('button', { name: 'Next step' });
  // The first step moves by itself. A key ends the playing, and each next step waits for one.
  for (;;) {
    await page.locator('.model[data-settled=true]').waitFor();
    if (!(await step.isEnabled())) break;
    await page.keyboard.press('.');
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

test('it plays by itself like all animations, without a stop until the end', async () => {
  const { page, problems } = await openSample('cs-binary');
  await page.getByRole('button', { name: 'Pause' }).waitFor();
  await page.getByText('5 of 5').waitFor({ timeout: WHOLE_ANIMATION_MS });
  await page.getByRole('button', { name: 'Play again' }).waitFor();
  assert.deepEqual(problems, []);
});

test('with reduced motion it waits for the person', async () => {
  const { page } = await openSample('cs-binary', { reducedMotion: 'reduce' });
  await page.waitForTimeout(LONGER_THAN_A_STEP_MS);
  await page.getByText('1 of 5').waitFor();
  await page.getByRole('button', { name: 'Play', exact: true }).waitFor();
});

test('the voice reads the sentences one after another, and the animation follows it', async () => {
  const { page, problems } = await openSample('cs-collisions');
  const { frames } = animationOf(SAMPLES[2]);
  await page.keyboard.press('l');
  for (const { caption } of frames) {
    await page.locator('.sentence-link[aria-current]').getByText(caption, { exact: true }).waitFor();
  }
  await page.getByRole('button', { name: 'Play again' }).waitFor();
  assert.deepEqual(problems, []);
});
