// Nothing breaks on any screen of any size, also in a narrow window with a mouse: a preview of a phone has one.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Browser, Page } from 'playwright-core';
import { createServer, type ViteDevServer } from 'vite';
import { freePort, launchBrowser, openPage } from './setup.ts';
import { visitEverything } from './walk.ts';

const PORT = await freePort();
const ADDRESS = `http://localhost:${PORT}/`;
const WIDTHS = [320, 360, 393, 430];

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

async function openAt(width: number, { height = 852, isTouched = false } = {}) {
  const options = {
    viewport: { width, height },
    reducedMotion: 'reduce',
    hasTouch: isTouched,
    isMobile: isTouched,
  } as const;
  const { page } = await openPage(browser, ADDRESS, options);
  await page.addScriptTag({ type: 'module', url: '/test/browser/in-page.ts' });
  await page.waitForFunction(() => window.inside?.isReady());
  const hasMouse = await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches);
  assert.equal(hasMouse, !isTouched);
  return page;
}

const DEVICES = [
  ...WIDTHS.map((width) => ({ name: `${width} px with a mouse`, width })),
  { name: 'a small phone', width: 320, height: 568, isTouched: true },
  { name: 'a phone', width: 393, isTouched: true },
  { name: 'a phone on its side', width: 852, height: 393, isTouched: true },
  { name: 'a large tablet', width: 1180, height: 820, isTouched: true },
  { name: 'a small tablet', width: 768, height: 1024, isTouched: true },
  { name: 'a tablet on its side', width: 1024, height: 768, isTouched: true },
  { name: 'a laptop', width: 1280, height: 800 },
  { name: 'a low laptop', width: 1366, height: 768 },
  { name: 'a computer', width: 1440, height: 900 },
  { name: 'a large screen', width: 1920, height: 1080 },
  { name: 'a very large screen', width: 2560, height: 1440 },
];
for (const { name, width, ...options } of DEVICES) {
  test(`nothing is broken on any screen: ${name}`, async () => {
    const page = await openAt(width, options);
    const problems: string[] = [];
    await visitEverything(page, async (screen) => {
      const found = await page.evaluate(() => [...window.inside.brokenLayout(), ...window.inside.hiddenFocus()]);
      problems.push(...found.map((problem) => `${screen}: ${problem}`));
    });
    await page.context().close();
    assert.deepEqual(problems, []);
  });
}

test('the rows of the menu that are scrolled out of sight cover nothing, and a real overlap is still found', async () => {
  const page = await openAt(320, { height: 568, isTouched: true });
  const covering = async () => {
    const problems = await page.evaluate(() => window.inside.brokenLayout());
    return problems.filter((problem) => problem.includes(' covers '));
  };
  await page.locator('#menu').click();
  assert.deepEqual(await covering(), []);

  const close = page.locator('#menu-panel > .button-side');
  await close.evaluate((button) => (button.style.marginTop = '-60px'));
  assert.ok((await covering()).some((problem) => problem.endsWith('covers Close')));
  await close.evaluate((button) => (button.style.marginTop = ''));

  // Also between two rows that nobody sees before scrolling
  const rows = page.locator('#menu-panel .tools > button');
  await rows.filter({ hasText: 'Sound' }).evaluate((sound) => {
    const voice = [...document.querySelectorAll('#menu-panel .tools > button')].find((row) =>
      row.textContent?.startsWith('Voice'),
    );
    const from = sound.getBoundingClientRect();
    const to = voice?.getBoundingClientRect() ?? from;
    sound.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px)`;
  });
  assert.deepEqual(await covering(), ['Sound: off covers Voice: Heart']);
  await page.context().close();
});

const isOneRow = (page: Page) =>
  page.evaluate(() => {
    const buttons = [...document.querySelectorAll('.action-bar button')].map((button) =>
      button.getBoundingClientRect(),
    );
    const middles = buttons.filter(({ width }) => width > 0).map(({ top, height }) => top + height / 2);
    return Math.max(...middles) - Math.min(...middles) < 10;
  });

test('the buttons of a lesson stand in one row, and very large text stays inside them', async () => {
  for (const width of WIDTHS) {
    const page = await openAt(width);
    for (let screen = 0; screen < 4; screen++) {
      await page.evaluate((place) => window.inside.showLesson(0, place), screen);
      assert.ok(await isOneRow(page), `page ${screen + 1} at ${width} px`);
    }
    await page.evaluate(() => window.inside.showLesson(0, 0));
    await page.keyboard.press('Space');
    await page.getByRole('button', { name: 'Pause' }).waitFor();
    assert.ok(await isOneRow(page));
    await page.evaluate(() => window.inside.enlargeText(1.35));
    assert.deepEqual(await page.evaluate(() => window.inside.brokenLayout()), []);
    await page.context().close();
  }
});

test('the voice is one button with a sign that says if it is on', async () => {
  const page = await openAt(393);
  await page.evaluate(() => window.inside.showLesson(0, 0));
  const voice = page.getByRole('switch', { name: 'Read aloud' });
  const { width, height } = (await voice.boundingBox()) ?? { width: 0, height: 0 };
  assert.ok(width >= 44 && height >= 44);
  assert.equal(await voice.textContent(), '');
  const colour = () => voice.locator('.voice-sign').evaluate((sign) => getComputedStyle(sign).backgroundColor);
  const colourWhenOff = await colour();
  await voice.click();
  assert.equal(await voice.getAttribute('aria-checked'), 'true');
  assert.notEqual(await colour(), colourWhenOff);
  await page.context().close();
});

test('every diagram lines up at every width', async () => {
  const crooked: string[] = [];
  for (const width of [...WIDTHS, 768, 1100, 1440]) {
    const page = await openAt(width);
    const found = await page.evaluate(async () => {
      const problems: string[] = [];
      for (const { id, name } of window.inside.content.LEVELS.flatMap((level) => level.lessons)) {
        window.inside.showDiagram(id);
        await new Promise((resolve) => setTimeout(resolve));
        problems.push(...window.inside.crookedDiagram().map((problem) => `${name}: ${problem}`));
      }
      return problems;
    });
    crooked.push(...found.map((problem) => `${width} px, ${problem}`));
    await page.context().close();
  }
  assert.deepEqual(crooked, []);
});

test('the bar of a path stays at the top, with its title once the big one is gone, and Menu opens', async () => {
  for (const width of [320, 393, 1440]) {
    const page = await openAt(width, { height: 720 });
    // This path has no overview, so its page is long at every width
    await page.evaluate(() => window.inside.session.choosePath(1));
    const bar = page.locator('.path-header');
    const smallTitle = page.locator('.bar-title');
    const opacity = () => smallTitle.evaluate((title) => getComputedStyle(title).opacity);
    assert.equal(await opacity(), '0');
    const { height } = (await bar.boundingBox()) ?? {};
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.locator('.is-title-gone').waitFor();
    const box = await bar.boundingBox();
    assert.equal(box?.y, 0);
    assert.equal(box?.height, height);
    assert.equal(await opacity(), '1');
    assert.equal(await smallTitle.textContent(), await page.locator('h1').textContent());
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1);
    await page.locator('#menu').click();
    await page.locator('.menu-open').waitFor();
    await page.context().close();
  }
});

/** Whole levels that are learned, and lessons of the next one that are read. */
const PROGRESS = [
  [0, 0],
  [0, 2],
  [1, 1],
  [3, 3],
  [5, 4],
  [6, 5],
  [9, 0],
];
test('nothing in the town hides behind something else, however much is learned', async () => {
  const hidden: string[] = [];
  const phone = await openAt(393);
  const computer = await openAt(1440);
  for (const [levels, lessons] of PROGRESS) {
    const look = async (page: Page, name: string) => {
      const found = await page.evaluate(() => window.inside.hiddenThings());
      hidden.push(...found.map((problem) => `${levels} levels and ${lessons} lessons, ${name}: ${problem}`));
    };
    for (const page of [phone, computer]) {
      await page.evaluate(
        ([levelCount, lessonCount]) => window.inside.learn(levelCount, lessonCount),
        [levels, lessons],
      );
    }
    await look(computer, 'overview');
    const rows = phone.locator('.level-row');
    for (let place = 0; place < (await rows.count()); place++) {
      if ((await rows.nth(place).getAttribute('aria-expanded')) !== 'true') await rows.nth(place).click();
      await phone.evaluate(() => scrollTo(0, 0));
      await look(phone, `level ${place + 1}`);
    }
  }
  await phone.context().close();
  await computer.context().close();
  assert.deepEqual(hidden, []);
});

test('the whole town fits on a laptop without scrolling, with each level as the one to go on with', async () => {
  const problems: string[] = [];
  for (const [width, height] of [
    [1280, 800],
    [1366, 768],
    [1440, 900],
  ]) {
    const page = await openAt(width, { height });
    for (let levels = 0; levels <= 8; levels++) {
      for (const lessons of [0, 5]) {
        await page.evaluate(([learned, read]) => window.inside.learn(learned, read), [levels, lessons]);
        const found = await page.evaluate(() => {
          const isScrolled = document.documentElement.scrollHeight > innerHeight;
          return [...window.inside.brokenLayout(), ...(isScrolled ? ['the page scrolls'] : [])];
        });
        problems.push(...found.map((problem) => `${width} px, level ${levels + 1}, ${lessons} read: ${problem}`));
      }
    }
    await page.context().close();
  }
  assert.deepEqual(problems, []);
});

test('the voice stands at the same place on every page of a lesson, and only the later pages have one before them', async () => {
  for (const width of [393, 1280]) {
    const page = await openAt(width, { height: 800 });
    const places = new Set<number>();
    for (let screen = 0; screen < 4; screen++) {
      await page.evaluate((place) => window.inside.showLesson(0, place), screen);
      const box = await page.getByRole('switch', { name: 'Read aloud' }).boundingBox();
      places.add(Math.round(box?.x ?? -1));
      assert.equal(await page.getByRole('button', { name: 'Previous page' }).count(), screen === 0 ? 0 : 1);
    }
    assert.equal(places.size, 1, `at ${width} px: ${[...places].join()}`);
    await page.context().close();
  }
});

test('the pieces on top show the pages, and go to them', async () => {
  const page = await openAt(1280, { height: 800 });
  await page.evaluate(() => window.inside.showLesson(0, 0));
  const widths = () =>
    page
      .locator('.progress-track i')
      .evaluateAll((pieces) => pieces.map((piece) => (piece as HTMLElement).style.width));
  assert.deepEqual(await widths(), ['100%', '0%', '0%', '0%']);
  await page.getByRole('button', { name: 'Page 2' }).click();
  await page.getByText('Page 2 of 4').waitFor({ state: 'attached' });
  assert.deepEqual(await widths(), ['100%', '100%', '0%', '0%']);
  await page.keyboard.press('ArrowLeft');
  await page.getByText('Page 1 of 4').waitFor({ state: 'attached' });
  await page.context().close();
});

test('all steps to put in order are in sight on a phone and a laptop', async () => {
  const hidden: string[] = [];
  for (const [width, height] of [
    [393, 852],
    [1280, 800],
  ]) {
    const page = await openAt(width, { height, isTouched: width < 1100 });
    const found = await page.evaluate(async () => {
      const questions = window.inside.content.LEVELS.flatMap((level) => level.lessons)
        .flatMap((lesson) => lesson.questions)
        .filter(({ type }) => type === 'order');
      const below: string[] = [];
      for (const { id } of questions) {
        window.inside.ask(id);
        await new Promise((resolve) => setTimeout(resolve));
        const bar = document.querySelector('.action-bar')?.getBoundingClientRect().top ?? 0;
        const last = Math.max(
          ...[...document.querySelectorAll('.word')].map((word) => word.getBoundingClientRect().bottom),
        );
        if (last > bar) below.push(`${id} by ${Math.round(last - bar)} px`);
      }
      return below;
    });
    hidden.push(...found.map((problem) => `${width} px: ${problem}`));
    await page.context().close();
  }
  assert.deepEqual(hidden, []);
});

test('the bar of a path has no line after a quiz, because nothing is behind it', async () => {
  const page = await openAt(1280, { height: 800 });
  await page.evaluate(() => window.inside.session.startQuiz({ kind: 'level', id: 0 }));
  await page.getByRole('button', { name: 'Start the quiz' }).click();
  await page.getByRole('button', { name: 'Close quiz' }).click();
  await page.locator('.path-header').waitFor();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.is-title-in-view').count(), 1);
  await page.context().close();
});
