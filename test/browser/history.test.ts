// The address, and the back and forward buttons of the browser.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Browser, Page } from 'playwright-core';
import { createServer, type ViteDevServer } from 'vite';
import { SECOND_TAP_MS } from '../../src/components/useSecondTap.ts';
import { freePort, launchBrowser, openPage } from './setup.ts';

const PORT = await freePort();
const ADDRESS = `http://localhost:${PORT}/`;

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

async function takeInside(page: Page) {
  await page.addScriptTag({ type: 'module', url: '/test/browser/in-page.ts' });
  await page.waitForFunction(() => window.inside?.isReady());
}
async function openApp(address = '') {
  const opened = await openPage(browser, ADDRESS + address, { reducedMotion: 'reduce' });
  await takeInside(opened.page);
  return opened;
}
const isAt = (page: Page, address: string) =>
  page
    .waitForFunction((wanted) => location.hash === wanted, address, { timeout: 5000 })
    .catch(async () => {
      assert.equal(await page.evaluate(() => location.hash), address);
    });
/** The browser's own buttons. Playwright's goBack waits for a page to load. */
const back = (page: Page) => page.evaluate(() => history.back());
const forward = (page: Page) => page.evaluate(() => history.forward());
/** The bar shows it as pieces. The words are for a screen reader. */
const untilPage = (page: Page, number: number) => page.getByText(`Page ${number} of 4`).waitFor({ state: 'attached' });
/** A screen of a quiz that has just appeared takes no tap yet. */
const untilTapsCount = (page: Page) => page.waitForTimeout(SECOND_TAP_MS + 100);
const heading = (page: Page) => page.locator('#app h1, #app h2').first().textContent();
const FIRST = '#/system-design/how-a-request-travels';

test('back goes to the page before, then to the path, and forward goes there again', async () => {
  const { page, problems } = await openApp();
  await isAt(page, '#/system-design');
  await page.keyboard.press('Enter');
  await isAt(page, `${FIRST}/1`);
  await page.keyboard.press('ArrowRight');
  await isAt(page, `${FIRST}/2`);
  await back(page);
  await isAt(page, `${FIRST}/1`);
  await untilPage(page, 1);
  await back(page);
  await isAt(page, '#/system-design');
  await page.locator('h1', { hasText: 'System design' }).waitFor();
  await forward(page);
  await forward(page);
  await untilPage(page, 2);
  await isAt(page, `${FIRST}/2`);
  await page.reload();
  await untilPage(page, 2);
  await back(page);
  await isAt(page, `${FIRST}/1`);
  assert.deepEqual(problems, []);
});

test('the back button of a lesson and a closed lesson leave no pile of entries', async () => {
  const { page } = await openApp();
  await page.keyboard.press('Enter');
  for (let count = 0; count < 5; count++) await page.keyboard.press('ArrowRight');
  await isAt(page, '#/system-design/rough-numbers/2');
  await page.keyboard.press('ArrowLeft');
  await isAt(page, '#/system-design/rough-numbers/1');
  await back(page);
  await isAt(page, `${FIRST}/4`);
  await page.keyboard.press('Escape');
  await isAt(page, '#/system-design');
  assert.equal(await heading(page), 'System design');
  assert.deepEqual(await page.evaluate(() => history.state), { trail: [] });
  // Only what was open before the app is behind it
  await back(page);
  await page.waitForURL('about:blank');
});

test('an address opens its screen, and closing it opens the path', async () => {
  const { page } = await openApp('#/cybersecurity/sql-injection');
  await isAt(page, '#/cybersecurity/sql-injection/1');
  assert.equal(await heading(page), 'SQL injection');
  await page.keyboard.press('Escape');
  await isAt(page, '#/cybersecurity');
  assert.equal(await heading(page), 'Cybersecurity');

  const screens = {
    '#/system-design/level-2/project': 'Step by step',
    '#/system-design/level-2/quiz': 'Level 2 quiz',
    '#/system-design/mixed-test': 'Lesson',
    '#/computer-science/samples/2': 'The stack',
  };
  for (const [address, text] of Object.entries(screens)) {
    const opened = await openApp(address);
    await opened.page.locator('#app').getByText(text).first().waitFor();
    await isAt(opened.page, address);
    await opened.page.context().close();
  }
});

test('an unknown address opens the path, also when it is typed over another one', async () => {
  const { page } = await openApp('#/system-design/nothing/7');
  await isAt(page, '#/system-design');
  await page.goto(`${ADDRESS}#/system-design/cdn/3`);
  await page.locator('h2', { hasText: 'When to use it' }).waitFor();
  await page.goto(`${ADDRESS}#/nothing`);
  await isAt(page, '#/system-design');
  assert.equal(await heading(page), 'System design');
  await page.goto(`${ADDRESS}#/system-design/level-1/quiz/result`);
  await isAt(page, '#/system-design');
});

test('who comes back later goes on where they were, with the path behind it', async () => {
  const { page } = await openApp();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  await isAt(page, `${FIRST}/2`);
  await page.goto('about:blank');
  await page.goto(ADDRESS);
  await isAt(page, `${FIRST}/2`);
  await back(page);
  await isAt(page, '#/system-design');
});

for (const isLessonBehind of [true, false]) {
  const which = isLessonBehind ? 'the lesson that was open before it' : 'another lesson';
  test(`back leaves a quiz and forward goes on with it, with a question about ${which}`, async () => {
    const { page, problems } = await openApp();
    await page.evaluate((isBehind) => {
      const { session, content } = window.inside;
      session.openLesson(0);
      session.startQuiz({ kind: 'level', id: 0 });
      const { quiz } = session.useSession.getState();
      if (!quiz) throw new Error('No quiz');
      const second = quiz.questions.find((id) => (content.lessonOfQuestion(id).id === 0) === isBehind) ?? '';
      const [first, ...others] = quiz.questions.filter((id) => id !== second);
      session.useSession.setState({ quiz: { ...quiz, questions: [first, second, ...others] } });
    }, isLessonBehind);
    await page.keyboard.press('Enter');
    const entries = await page.evaluate(() => history.length);
    await page.evaluate(() => window.inside.answer(true));
    await untilTapsCount(page);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.inside.quizPosition() === 1);
    assert.equal(await page.evaluate(() => history.length), entries, 'a quiz is one entry');
    const idOf = () => page.evaluate(() => window.inside.question().question.id);
    const open = await idOf();
    await back(page);
    await isAt(page, `${FIRST}/1`);
    await forward(page);
    await isAt(page, '#/system-design/level-1/quiz');
    assert.equal(await idOf(), open);
    assert.equal(await page.evaluate(() => window.inside.quizPosition()), 1);

    // To the lesson of the question and on to its second page: the quiz is still where it was
    await page.keyboard.press('ArrowLeft');
    await page.getByRole('button', { name: 'Back to the quiz' }).waitFor();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await untilPage(page, 2);
    await back(page);
    await untilPage(page, 1);
    await page.getByRole('button', { name: 'Back to the quiz' }).click();
    await isAt(page, '#/system-design/level-1/quiz');
    assert.equal(await idOf(), open);
    await back(page);
    await isAt(page, `${FIRST}/1`);
    assert.deepEqual(problems, []);
  });
}

test('the result takes the place of its quiz and stays over a reload, with its mistakes', async () => {
  const { page, problems } = await openApp();
  await page.evaluate(() => window.inside.finish({ kind: 'level', id: 0 }, 3));
  await isAt(page, '#/system-design/level-1/quiz/result');
  const missed = await page.locator('.review').last().textContent();
  const scores = () => page.evaluate(() => JSON.parse(localStorage['learnctl-progress']).levelScores);
  const scoresAtFirst = await scores();
  await page.reload();
  await page.locator('h2', { hasText: '7 of 10 right the first time' }).waitFor();
  assert.equal(await page.locator('.review').last().textContent(), missed);
  await back(page);
  await isAt(page, '#/system-design');
  await forward(page);
  await page.locator('h2', { hasText: '7 of 10 right the first time' }).waitFor();
  assert.deepEqual(await scores(), scoresAtFirst, 'it counts once');
  assert.deepEqual(problems, []);
});
