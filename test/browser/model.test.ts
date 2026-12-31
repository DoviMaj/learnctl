// The animations in 3D, on the page that shows them before their lessons exist.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Browser, BrowserContextOptions, Page } from 'playwright-core';
import { createServer, type ViteDevServer } from 'vite';
import { SAMPLES, spokenInSamples } from '../../tools/animation-preview/samples.ts';
import { freePort, launchBrowser, openPage } from './setup.ts';

const PORT = await freePort();
const ADDRESS = `http://localhost:${PORT}/tools/animation-preview/`;
const STILL_FRAME_MS = 200;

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
        assert.equal(await heightOf(page), height, 'the card keeps its height');
        if (!(await step.isEnabled())) break;
        await page.keyboard.press('.');
      }
      assert.deepEqual(crowded, [], `at ${viewport.width} pixels`);
    }
    assert.deepEqual(problems, []);
  });
}

test('nothing plays by itself, and Play goes on to the next step', async () => {
  const { page } = await openSample('cs-binary');
  await page.waitForTimeout(4000);
  await page.getByText('1 of 5').waitFor();
  await page.keyboard.press('Space');
  await page.getByText('2 of 5').waitFor();
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: /^Play/ }).waitFor();
});
