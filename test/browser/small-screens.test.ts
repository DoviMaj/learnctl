// What has to stay in sight on a low screen and with larger text, and the answers on the results page.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Browser, BrowserContextOptions } from 'playwright-core';
import { createServer, type ViteDevServer } from 'vite';
import { freePort, launchBrowser, openPage } from './setup.ts';

const PORT = await freePort();

let server: ViteDevServer;
let browser: Browser;

before(async () => {
  server = await createServer({ server: { port: PORT, strictPort: true, hmr: false, watch: null }, logLevel: 'error' });
  await server.listen();
  browser = await launchBrowser();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function openApp(options: BrowserContextOptions) {
  const { page } = await openPage(browser, `http://localhost:${PORT}/`, { reducedMotion: 'reduce', ...options });
  await page.addScriptTag({ type: 'module', url: '/test/browser/in-page.ts' });
  await page.waitForFunction(() => window.inside?.isReady());
  return page;
}

test('Close stays in sight in the menu of a very small phone', async () => {
  const page = await openApp({ viewport: { width: 320, height: 568 } });
  await page.locator('#menu').click();
  const close = page.locator('#menu-panel').getByRole('button', { name: 'Close', exact: true });
  await close.click({ trial: true });
  const box = await close.boundingBox();
  assert.ok(box && box.y + box.height <= 568);
  await page.locator('#sync').scrollIntoViewIfNeeded();
  assert.deepEqual(await close.boundingBox(), box);
});

test('on a laptop at 200 % zoom, the text of the last two pages is in sight', async () => {
  const page = await openApp({ viewport: { width: 640, height: 400 } });
  for (const lesson of await page.evaluate(() => window.inside.lessonsWithScene())) {
    for (const screen of [2, 3]) {
      await page.evaluate(([id, place]) => window.inside.showLesson(id, place), [lesson, screen] as const);
      const text = await page.locator('.lesson-text p').first().boundingBox();
      const bar = await page.locator('.action-bar').boundingBox();
      assert.ok(text && bar && text.y + 40 < bar.y, `lesson ${lesson}, page ${screen + 1}`);
    }
  }
});

test('text follows the text size of the browser, and nothing sticks out', async () => {
  const page = await openApp({ viewport: { width: 393, height: 852 } });
  await page.evaluate(() => window.inside.showLesson(0, 0));
  const sizeOf = (selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
  assert.equal(await sizeOf('.lesson-summary .text'), 18);
  const devtools = await page.context().newCDPSession(page);
  await devtools.send('Page.setFontSizes', { fontSizes: { standard: 24 } });
  assert.equal(await sizeOf('.lesson-summary .text'), 27);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);

  await page.evaluate(() => {
    const { content, session } = window.inside;
    session.choosePath(content.PATHS.findIndex(({ samples }) => samples));
    session.openSample(0);
  });
  const large = await sizeOf('.sentences button');
  await devtools.send('Page.setFontSizes', { fontSizes: { standard: 16 } });
  assert.equal(large / (await sizeOf('.sentences button')), 1.5);
});

test('the results show the right answer to every kind of question', async () => {
  const page = await openApp({ viewport: { width: 393, height: 852 } });
  const wanted = await page.evaluate(() => {
    const { inside } = window;
    const all = inside.content.LEVELS.flatMap((level) => level.lessons).flatMap((lesson) => lesson.questions);
    const questions = [...new Map(all.map((question) => [question.type, question])).values()];
    inside.finish({ kind: 'level', id: 0 }, 1);
    const { quiz } = inside.session.useSession.getState();
    if (quiz) inside.session.useSession.setState({ quiz: { ...quiz, missed: questions.map(({ id }) => id) } });
    return questions.map((question) => {
      switch (question.type) {
        case 'choice':
          return question.right;
        case 'true-false':
          return question.isTrue ? 'True' : 'False';
        case 'type':
          return question.accepted[0];
        case 'fill':
          return question.sentence.replace(/[{}]/g, '');
        case 'order':
          return question.steps.join('');
        case 'match':
          return question.pairs.map(([left, right]) => `${left}: ${right}`).join('');
        case 'pick':
          return question.right.join('');
      }
    });
  });
  assert.equal(wanted.length, 7);
  await page.locator('.review .short-answer').nth(6).waitFor();
  const shown = await page.locator('.review .short-answer').allTextContents();
  assert.deepEqual(
    shown,
    wanted.map((answer) => `Right answer${answer}`),
  );
});
