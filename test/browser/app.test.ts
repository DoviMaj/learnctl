// The app on its own, without an account.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Browser, BrowserContextOptions, Page } from 'playwright-core';
import { createServer, type ViteDevServer } from 'vite';
import { SECOND_TAP_MS } from '../../src/components/useSecondTap.ts';
import { freePort, launchBrowser, openPage, silenceDeviceVoice, VOICES } from './setup.ts';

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
async function openApp(options: BrowserContextOptions = {}) {
  const opened = await openPage(browser, ADDRESS, options);
  await takeInside(opened.page);
  return opened;
}
const readingAt = (page: Page, line: number) =>
  page.waitForFunction((wanted) => window.inside.isReading() && window.inside.currentLine() >= wanted, line);
/** A screen of a quiz that has just appeared takes no tap yet. */
const untilTapsCount = (page: Page) => page.waitForTimeout(SECOND_TAP_MS + 100);
/** The silent recording of one line and the pause after it, with much to spare. */
const LONGER_THAN_READING_MS = 9000;
const heading = (page: Page) => page.locator('#app h1, #app h2').first().textContent();

test('the app is called learnctl and starts with system design', async () => {
  const { page, problems } = await openApp();
  assert.equal(await page.title(), 'learnctl');
  assert.equal(await page.locator('.logo').textContent(), 'learnctl');
  assert.equal(await page.locator('h1').textContent(), 'System design');
  assert.equal(await page.locator('[data-account]').count(), 0, 'no sign-in without the API');
  assert.deepEqual(problems, []);
});

test('nobody hears the voice of the computer in a test', async () => {
  const { page } = await openApp();
  const events = await page.evaluate(async () => {
    if (/native code/.test(speechSynthesis.speak.toString())) throw new Error('The real voice would speak');
    const heard: string[] = [];
    for (const isCancelled of [false, true]) {
      const utterance = new SpeechSynthesisUtterance('Hello');
      for (const type of ['start', 'end']) utterance.addEventListener(type, () => heard.push(type));
      const end = new Promise((resolve) => utterance.addEventListener('end', resolve));
      speechSynthesis.speak(utterance);
      await Promise.resolve();
      if (isCancelled) speechSynthesis.cancel();
      await end;
    }
    return heard;
  });
  assert.deepEqual(events, ['start', 'end', 'start', 'end']);
});

test('a chosen voice goes on at the same line and is remembered', async () => {
  const { page, problems } = await openApp();
  await page.keyboard.press('Enter');
  await page.keyboard.press('l');
  await readingAt(page, 2);
  await page.keyboard.press('c');
  assert.equal(await page.locator('#voices input').count(), VOICES.length);
  assert.equal(await page.evaluate(() => window.inside.isReading()), false, 'reading waits while the picker is open');
  const line = await page.evaluate(() => window.inside.currentLine());
  await page.locator(`#voices input[value="${VOICES[1].id}"]`).check();
  await page.waitForFunction((id) => window.inside.voice() === id, VOICES[1].id);
  await page.getByRole('button', { name: 'Done' }).click();
  await readingAt(page, line);
  assert.ok((await page.evaluate(() => window.inside.currentLine())) <= line + 1);
  await page.locator('.voice-box').getByText(VOICES[1].name).waitFor();
  await page.reload();
  await takeInside(page);
  assert.equal(await page.evaluate(() => window.inside.voice()), VOICES[1].id);
  assert.deepEqual(problems, []);
});

test('reading goes on to the next screen, marks its line and stops with L', async () => {
  const { page, problems } = await openApp();
  await page.keyboard.press('Enter');
  await page.keyboard.press('l');
  await page.locator('[data-reading]').waitFor();
  await page.locator('h3', { hasText: 'How it works' }).waitFor();
  await readingAt(page, 1);
  await page.keyboard.press('+');
  assert.equal(await page.locator('.speed-select').first().inputValue(), '1.1');
  await page.keyboard.press('l');
  assert.equal(await page.evaluate(() => window.inside.isReading()), false);
  assert.equal(await page.locator('[data-reading]').count(), 0);
  assert.deepEqual(problems, []);
});

test('a voice that does not load leaves the old one and says so', async () => {
  const { page } = await openApp();
  await page.route(`**/voices/${VOICES[2].id}/voice.json`, (route) => route.abort());
  await page.keyboard.press('c');
  await page.locator(`#voices input[value="${VOICES[2].id}"]`).click();
  await page.getByText(`${VOICES[2].name} didn’t load, so ${VOICES[0].name} stays.`).waitFor();
  assert.equal(await page.locator('#voices input:checked').getAttribute('value'), VOICES[0].id);
  assert.equal(await page.evaluate(() => window.inside.voice()), VOICES[0].id);
});

test('a page without a recording in the chosen voice says so, until another voice has one', async () => {
  const { page } = await openApp();
  const nothing = { f: ['ui.mp3'], s: [0, 0, 840], g: [0, 840, 2400], c: {} };
  await page.route(`**/voices/${VOICES[1].id}/voice.json`, (route) => route.fulfill({ json: nothing }));
  const choose = async (place: number) => {
    await page.keyboard.press('c');
    await page.locator(`#voices input[value="${VOICES[place].id}"]`).click();
    await page.waitForFunction((id) => window.inside.voice() === id, VOICES[place].id);
    await page.getByRole('button', { name: 'Done' }).click();
  };
  const note = page.getByText(`${VOICES[1].name} has no recording of this page yet, so another voice is reading.`);
  await page.keyboard.press('Enter');
  await page.keyboard.press('l');
  await readingAt(page, 0);
  assert.equal(await note.count(), 0);
  await choose(1);
  await note.waitFor();
  await choose(0);
  await readingAt(page, 0);
  assert.equal(await note.count(), 0);
  await page.context().close();
});

test('when no recorded voice loads, the page says that another one is reading', async () => {
  const { page } = await openApp();
  await page.route('**/voices/**', (route) => route.abort());
  await page.reload();
  await page.keyboard.press('Enter');
  await page.keyboard.press('l');
  await page.getByText('The recorded voices didn’t load, so another voice is reading.').waitFor();
  await page.context().close();
});

test('one sample plays at a time, stops by itself or with its button, and chooses no voice', async () => {
  const { page } = await openApp();
  await page.keyboard.press('c');
  const button = (action: 'Hear' | 'Stop', voice: number) =>
    page.getByRole('button', { name: `${action} ${VOICES[voice].name}` });
  await button('Hear', 1).click();
  await button('Stop', 1).waitFor();
  await button('Hear', 2).click();
  await button('Stop', 2).waitFor();
  await button('Hear', 1).waitFor();
  await button('Stop', 2).click();
  await button('Hear', 2).waitFor();
  await button('Hear', 1).click();
  await button('Stop', 1).waitFor();
  // The stand-in recording ends after five seconds
  await button('Hear', 1).waitFor({ timeout: 10_000 });
  assert.equal(await page.evaluate(() => window.inside.voice()), VOICES[0].id);
});

test('progress from the first version of the app is taken over', async () => {
  const context = await browser.newContext();
  await silenceDeviceVoice(context);
  await context.addInitScript(() => {
    const first = { read: { 0: 1, 1: 1 }, V: { 0: { best: 8, times: 1 } }, miss: ['12-1'], days: {}, p: 0, ts: 5 };
    localStorage.setItem('sd-path', JSON.stringify(first));
  });
  const page = await context.newPage();
  await page.goto(ADDRESS);
  assert.match((await page.locator('.part-count').textContent()) ?? '', /^2 of/);
  await page.getByText('Quiz 8 of 10').waitFor();
  await page.getByRole('button', { name: 'Review mistakes (1)' }).waitFor();
});

test('a whole level goes by keyboard: lessons, quiz, a mistake that comes back, and the result', async () => {
  const { page, problems } = await openApp({ reducedMotion: 'reduce' });
  await page.keyboard.press('Enter');
  assert.equal(await heading(page), 'How a request travels');
  for (let screen = 0; screen < 4 * 5; screen++) await page.keyboard.press('ArrowRight');
  assert.equal(await heading(page), 'Level 1 quiz: The basics');
  await page.keyboard.press('Enter');
  const missed = await page.evaluate(() => {
    window.inside.answer(false);
    return window.inside.question().question.id;
  });
  await page.getByText('Not quite').waitFor();

  await page.keyboard.press('ArrowLeft');
  await page.getByRole('button', { name: 'Back to the quiz' }).waitFor();
  await page.reload();
  await takeInside(page);
  await page.keyboard.press('Enter');
  for (let count = 1; count <= 10; count++) {
    await page.waitForFunction(() => window.inside.question()?.isAnswered === false);
    if (count === 10) {
      assert.equal(await page.evaluate(() => window.inside.question().question.id), missed);
      assert.match((await page.locator('.kicker').textContent()) ?? '', /Try this one again/);
    }
    await page.evaluate(() => window.inside.answer(true));
    await page.getByText('Here’s why.').waitFor();
    await untilTapsCount(page);
    await page.keyboard.press('Enter');
  }
  assert.equal(await heading(page), '9 of 10 right the first time');
  await page.getByRole('button', { name: 'Start level 2' }).waitFor();
  assert.deepEqual(problems, []);
});

test('number keys, Backspace and Enter answer a question', async () => {
  const { page } = await openApp({ reducedMotion: 'reduce' });
  const idOf = (type: string) =>
    page.evaluate((wanted) => {
      const { LEVELS } = window.inside.content;
      const questions = LEVELS.flatMap((level) => level.lessons).flatMap((lesson) => lesson.questions);
      return questions.find((question) => question.type === wanted)?.id ?? '';
    }, type);
  const gaps = page.evaluate(() => {
    const questions = window.inside.content.LEVELS.flatMap((level) => level.lessons).flatMap(
      (lesson) => lesson.questions,
    );
    return questions.find((each) => each.type === 'fill' && each.sentence.split('{').length > 2)?.id ?? '';
  });
  const main = page.locator('.action-bar .button-main');

  await page.evaluate((id) => window.inside.ask(id), await idOf('choice'));
  assert.equal(await main.count(), 0, 'one answer needs no Check');
  await page.keyboard.press('2');
  assert.equal(await page.locator('.result').count(), 0, 'a key right after the question came is for the one before');
  await untilTapsCount(page);
  await page.keyboard.press('2');
  await page.locator('.result').waitFor();
  assert.deepEqual(await page.evaluate(() => window.inside.question().picked), [1]);

  await page.evaluate((id) => window.inside.ask(id), await idOf('choice'));
  await untilTapsCount(page);
  await page.locator('.option').first().focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowUp');
  assert.equal(await page.locator('.option:focus').getAttribute('data-option'), '1');
  assert.equal(await page.locator('.result').count(), 0, 'arrows only move the focus');
  await page.keyboard.press('Enter');
  await page.locator('.result').waitFor();
  assert.deepEqual(await page.evaluate(() => window.inside.question().picked), [1]);

  await page.evaluate((id) => window.inside.ask(id), await idOf('pick'));
  await untilTapsCount(page);
  assert.equal(await main.isDisabled(), true);
  await page.keyboard.press('1');
  await page.keyboard.press('2');
  assert.equal(await page.locator('.option.is-selected').count(), 2);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await page.locator('.result').waitFor();

  await page.evaluate((id) => window.inside.ask(id), await idOf('order'));
  await untilTapsCount(page);
  await page.keyboard.press('1');
  await page.keyboard.press('2');
  assert.equal(await page.locator('.order-slots button').count(), 2);
  await page.keyboard.press('Backspace');
  assert.equal(await page.locator('.order-slots button').count(), 1);

  await page.evaluate((id) => window.inside.ask(id), await gaps);
  await untilTapsCount(page);
  await page.keyboard.press('1');
  assert.notEqual(await page.locator('.blank').first().textContent(), '');
  await page.keyboard.press('Backspace');
  assert.equal(await page.locator('.blank').first().textContent(), '');

  await page.evaluate((id) => window.inside.ask(id), await idOf('type'));
  await page.locator('#answer').pressSequentially('lpc 1');
  assert.equal(await page.locator('#answer').inputValue(), 'lpc 1', 'letters are not shortcuts while typing');
  await page.keyboard.press('Enter');
  await page.getByText('You answered: lpc 1').waitFor();
});

test('two quick taps give one answer and skip neither the explanation nor the next question', async () => {
  const { page } = await openApp({ viewport: { width: 393, height: 852 } });
  await page.evaluate(() => window.inside.session.startQuiz({ kind: 'mixed' }));
  const position = () => page.evaluate(() => window.inside.quizPosition());
  await page.evaluate((id) => window.inside.ask(id), '12-1');
  await untilTapsCount(page);
  await page.locator('[data-option]').first().focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.locator('.result').waitFor();
  assert.equal(await position(), 1);

  await page.evaluate(() => window.inside.session.startQuiz({ kind: 'mixed' }));
  await page.evaluate(() => window.inside.answer(true));
  await untilTapsCount(page);
  await page.keyboard.press('Enter');
  await page.keyboard.press('1');
  assert.deepEqual(await page.evaluate(() => window.inside.question().picked), []);
  await page.reload();
  await takeInside(page);
  assert.equal(await position(), 1, 'the first answer is kept');
  await page.context().close();
});

test('nothing opens the next lesson, question or project by itself, also when the voice has read everything', async () => {
  const { page } = await openApp();
  const watched = async (name: string) => {
    const screen = await page.evaluate(() => window.inside.openScreen());
    await page.waitForTimeout(LONGER_THAN_READING_MS);
    assert.equal(await page.evaluate(() => window.inside.openScreen()), screen, name);
  };
  for (const isWithVoice of [false, true]) {
    const name = isWithVoice ? 'with the voice' : 'without the voice';
    const maybeRead = async () => {
      if (!isWithVoice) return;
      await page.evaluate(() => window.inside.readFromLastLine());
      await readingAt(page, 0);
    };
    // Not the last lesson of its level: another one follows
    await page.evaluate(() => window.inside.showLesson(1, 3));
    await maybeRead();
    await watched(`the end of a lesson ${name}`);
    assert.equal(await page.evaluate(() => window.inside.isReading()), false, 'the voice stops with the lesson');
    for (const isRight of [true, false]) {
      await page.evaluate((right) => {
        window.inside.session.startQuiz({ kind: 'mixed' });
        window.inside.answer(right);
      }, isRight);
      await maybeRead();
      await watched(`${isRight ? 'a right' : 'a wrong'} answer ${name}`);
      if (isWithVoice) await page.keyboard.press('l');
    }
    await page.evaluate(() => window.inside.session.openProject(0));
    await maybeRead();
    await watched(`a project ${name}`);
    if (isWithVoice) await page.keyboard.press('l');
  }
  await page.context().close();
});

test('in a lesson, all text is there from the start and the animation plays beside it', async () => {
  for (const viewport of [
    { width: 393, height: 700 },
    { width: 1280, height: 800 },
  ]) {
    const { page, problems } = await openApp({ viewport });
    await page.evaluate(() => window.inside.showLesson(0, 0));
    const sentences = page.locator('.told');
    const last = sentences.last();
    const lastBox = await last.boundingBox();
    const barBox = await page.locator('.action-bar').boundingBox();
    assert.ok(lastBox && barBox && lastBox.y + lastBox.height <= barBox.y, 'every sentence is on the first screen');
    await page.getByRole('heading', { name: 'In short' }).waitFor();

    const present = page.locator('.told[aria-current]');
    const textAt = async (step: number) => (await sentences.nth(step).textContent()) ?? '';
    await page.getByRole('button', { name: 'Pause' }).waitFor();
    assert.equal(await present.textContent(), await textAt(0));
    await page.locator('.told[aria-current]', { hasText: await textAt(1) }).waitFor({ timeout: 15_000 });
    assert.deepEqual(await last.boundingBox(), lastBox, 'the text stays where it is');

    await sentences.first().click();
    await page.locator('.told[aria-current]', { hasText: await textAt(0) }).waitFor();
    await page.getByRole('button', { name: /^Play/ }).waitFor();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 300)));
    assert.equal(await present.textContent(), await textAt(0), 'scrolling changes nothing');
    await page.getByRole('button', { name: 'Step on' }).click();
    await page.locator('.told[aria-current]', { hasText: await textAt(1) }).waitFor();
    await last.click();
    await page.getByRole('button', { name: 'Play again' }).waitFor({ timeout: 15_000 });
    assert.deepEqual(problems, []);
    await page.context().close();
  }
});

test('on a phone turned sideways, the drawing and the present sentence are both in sight at every step', async () => {
  const viewport = { width: 852, height: 393 };
  const { page } = await openApp({ viewport, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  for (const lesson of [0, 2, 402]) {
    await page.evaluate((id) => window.inside.showLesson(id, 0), lesson);
    const sentences = page.locator('.told');
    const isPresent = async (step: number) => {
      const caption = (await sentences.nth(step - 1).textContent()) ?? '';
      await page.locator('.told[aria-current]', { hasText: caption }).waitFor();
    };
    await sentences.first().click();
    const next = page.getByRole('button', { name: 'Step on' });
    for (let step = 1; ; step++) {
      await isPresent(step);
      const [stage, sentence, top, bottom] = await Promise.all(
        ['.stage', '.told[aria-current]', '.screen-bar', '.action-bar'].map((part) => page.locator(part).boundingBox()),
      );
      assert.ok(stage && sentence && top && bottom);
      const highest = top.y + top.height - 1;
      for (const part of [stage, sentence]) {
        const isInSight: boolean = part.y >= highest && part.y + part.height <= bottom.y + 1;
        assert.ok(isInSight, `lesson ${lesson}, step ${step}: ${JSON.stringify({ stage, sentence, highest, bottom })}`);
      }
      assert.ok(stage.x + stage.width <= sentence.x + 1, 'they stand beside each other');
      if (await next.isDisabled()) break;
      await next.click();
    }
  }
});

test('Step does not move the page while the present sentence is in sight', async () => {
  const { page } = await openApp({ viewport: { width: 393, height: 852 }, reducedMotion: 'reduce' });
  const path = await page.evaluate(() =>
    window.inside.content.PATHS.findIndex(({ samples = [] }) => samples.length > 1),
  );
  await page.evaluate((chosen) => {
    window.inside.session.choosePath(chosen);
    window.inside.session.openSample(1);
  }, path);
  await page.getByRole('button', { name: 'Step on' }).click();
  await page.getByRole('button', { name: 'Step back' }).click();
  assert.equal(await page.evaluate(() => scrollY), 0);
});

test('with reduced motion the last step shows at once', async () => {
  const { page } = await openApp({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.inside.showLesson(0, 0));
  await page.getByRole('button', { name: 'Play again' }).waitFor();
  const last = await page.locator('.told').last().textContent();
  assert.equal(await page.locator('.told[aria-current]').textContent(), last);
  await page.locator('.told').first().click();
  await page.locator('.told[aria-current]', { hasNotText: last ?? '' }).waitFor();
});

test('only the first page of a lesson has the drawing, and the second one the example and the details', async () => {
  const { page } = await openApp();
  await page.evaluate(() => window.inside.showLesson(0, 0));
  await page.locator('.stage').waitFor();
  assert.deepEqual(await page.locator('h3').allTextContents(), ['In short', 'How it works']);
  await page.keyboard.press('ArrowRight');
  await page.getByRole('heading', { name: 'An everyday example' }).waitFor();
  assert.deepEqual(await page.locator('h3').allTextContents(), ['An everyday example', 'In more detail']);
  for (let screen = 1; screen < 4; screen++) {
    await page.evaluate((place) => window.inside.showLesson(0, place), screen);
    assert.equal(await page.locator('.stage').count(), 0, `page ${screen + 1}`);
  }
});

test('an animation in a quiz plays, waits and steps', async () => {
  const { page, problems } = await openApp();
  const captions = await page.evaluate(() => {
    const { LEVELS, animationByName } = window.inside.content;
    const questions = LEVELS.flatMap((level) => level.lessons).flatMap((lesson) => lesson.questions);
    const question = questions.find(
      ({ animation }) =>
        animation && window.inside.isFlat(animation) && animationByName(animation).frames[0].moves.length > 0,
    );
    if (!question?.animation) throw new Error('No question has a flat animation that starts with a move');
    window.inside.ask(question.id);
    window.inside.answer(true);
    return animationByName(question.animation).frames.map(({ caption }) => caption);
  });
  const player = page.locator('.animation');
  await player.locator('.packet').first().waitFor();
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Play' }).waitFor();
  assert.equal(await player.locator('.packet').count(), 0);
  await page.keyboard.press('.');
  await player.locator('.caption', { hasText: captions[1] }).waitFor();
  await page.keyboard.press(',');
  await player.locator('.caption', { hasText: captions[0] }).waitFor();
  assert.deepEqual(problems, []);
});

test('the voice reads what the animation tells, and leads it', async () => {
  const { page, problems } = await openApp();
  const { lesson, captions } = await page.evaluate(() => {
    const { LEVELS, animationByName } = window.inside.content;
    const found = LEVELS.flatMap((level) => level.lessons).find((each) => each.animation);
    if (!found?.animation) throw new Error('No lesson has an animation');
    window.inside.showLesson(found.id, 0);
    const { frames } = animationByName(found.animation);
    return { lesson: found, captions: frames.map(({ caption }) => caption) };
  });
  await page.locator('.stage').waitFor();
  const spoken = await page.evaluate(() => [true, false].map((isNarrated) => window.inside.spokenLines(isNarrated)));
  const [withAnimation, alone] = spoken.map((lines) => lines.map(({ text }) => text));
  const start = [lesson.name, 'In short', lesson.summary, 'How it works'];
  assert.deepEqual(withAnimation, [...start, ...captions]);
  assert.deepEqual(alone, start);

  await page.locator('.told').first().click();
  await page.keyboard.press('l');
  const [{ frame: firstFrame }] = spoken[0].filter(({ frame }) => frame !== undefined);
  const firstLine = spoken[0].findIndex(({ frame }) => frame === firstFrame);
  for (const [index, caption] of captions.entries()) {
    await page.waitForFunction((line) => window.inside.currentLine() === line, firstLine + index);
    assert.equal(await page.locator('.caption, .told[aria-current]').textContent(), caption);
  }
  assert.deepEqual(problems, []);
});

test('night mode follows the device until someone chooses, and the choice stays', async () => {
  const { page } = await openApp({ colorScheme: 'dark' });
  const sky = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const night = page.locator('.path-header').getByRole('switch', { name: 'Night mode' });
  assert.equal(await night.getAttribute('aria-checked'), 'true');
  const skyAtNight = await sky();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.locator('.path-header [aria-label="Night mode"][aria-checked=false]').waitFor();
  const skyByDay = await sky();
  assert.notEqual(skyByDay, skyAtNight);

  await night.click();
  assert.equal(await night.getAttribute('aria-checked'), 'true');
  assert.equal(await sky(), skyAtNight);
  await page.reload();
  assert.equal(await night.getAttribute('aria-checked'), 'true');
  assert.equal(await sky(), skyAtNight);
  await page.keyboard.press('d');
  assert.equal(await night.getAttribute('aria-checked'), 'false');
});

test('nothing in an animation covers something else on a small phone, at any step', async () => {
  const { page } = await openApp({ viewport: { width: 360, height: 780 }, reducedMotion: 'reduce' });
  await page.clock.install();
  const next = page.getByRole('button', { name: 'Step on' });
  const crowded: string[] = [];
  for (const name of await page.evaluate(() => window.inside.animationNames())) {
    await page.evaluate(() => window.inside.session.openStart());
    await page.evaluate((animation) => window.inside.showAnimation(animation), name);
    if ((await page.locator('.stage.model').count()) > 0) continue;
    // Without motion it opens with the last step
    await page.locator('.told').first().click();
    for (let step = 1; ; step++) {
      // The results of a step appear a moment after it
      await page.clock.runFor(200);
      const problems = await page.evaluate(() => [...window.inside.crowdedNodes(), ...window.inside.hiddenThings()]);
      crowded.push(...problems.map((problem) => `${name}, step ${step}: ${problem}`));
      if (await next.isDisabled()) break;
      await next.press('.');
    }
  }
  assert.deepEqual(crowded, []);
});

test('a project is read, marked as done and still done after a reload', async () => {
  const { page, problems } = await openApp();
  const project = page
    .locator('.path-levels')
    .getByRole('button', { name: /^Build it/ })
    .first();
  assert.match((await project.textContent()) ?? '', /if you like$/);
  await project.click();
  await page.locator('h3', { hasText: 'Step by step' }).waitFor();
  await page.getByRole('button', { name: 'Mark as done' }).click();
  await page.locator('.action-bar').getByText('Back to the path').click();
  await page.reload();
  assert.match((await project.textContent()) ?? '', /Done$/);
  await project.click();
  await page.getByRole('button', { name: 'Not done yet' }).click();
  await page.locator('.action-bar').getByText('Back').click();
  assert.match((await project.textContent()) ?? '', /if you like$/);
  assert.deepEqual(problems, []);
});

test('on a phone, the menu changes the path and closes, and a level opens its lessons', async () => {
  const { page, problems } = await openApp({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const menu = page.locator('#menu-panel');
  assert.equal(await menu.isVisible(), false);
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await menu.getByRole('button', { name: 'Cybersecurity' }).click();
  await menu.waitFor({ state: 'hidden' });
  assert.equal(await heading(page), 'Cybersecurity');
  await page.getByRole('button', { name: 'Attacks on web apps' }).click();
  await page.locator('[data-lesson]').first().click();
  await page.getByText('Level 2, lesson 1 of 5').waitFor();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.equal(overflow, 0);
  assert.deepEqual(problems, []);
});

test('a path without lessons shows its samples, one after the other, and the keys follow the order in the menu', async () => {
  const { page, problems } = await openApp();
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const names = await page.locator('.path-picker b').allTextContents();
  assert.deepEqual(names, ['Computer science', 'System design', 'Cybersecurity', 'LLMs', 'Agentic coding']);
  assert.equal(await page.locator('.path-picker [aria-pressed=true] b').textContent(), 'System design');
  await page.locator('.path-picker button', { hasText: 'Computer science' }).click();
  assert.equal(await heading(page), 'Computer science');
  assert.equal(await page.getByRole('button', { name: 'Mixed test' }).count(), 0);
  await page.keyboard.press('Enter');
  for (const name of ['Binary and bytes', 'The stack', 'Collisions and growing']) {
    await page.getByRole('heading', { name }).waitFor();
    await page.keyboard.press('Enter');
  }
  assert.equal(await heading(page), 'Computer science');
  await page.reload();
  assert.equal(await heading(page), 'Computer science');
  assert.deepEqual(problems, []);
});

test("a paused quiz's go-on button shows on its own path, not on another path that has no quiz", async () => {
  const { page, problems } = await openApp();
  const { ownPath, samplesPath } = await page.evaluate(() => {
    const { session, content } = window.inside;
    session.startQuiz({ kind: 'level', id: 0 });
    const { quiz } = session.useSession.getState();
    if (!quiz) throw new Error('No quiz started');
    const quizPath = content.pathOfQuestion(quiz.questions[0]);
    session.useSession.setState({
      quiz: null,
      question: null,
      place: null,
      view: 'start',
      waitingQuiz: { ...quiz, position: 0 },
    });
    const samplesPathIndex = content.PATHS.findIndex((path) => (path.samples ?? []).length > 0);
    return { ownPath: quizPath, samplesPath: samplesPathIndex };
  });
  // On a samples-only path the paused quiz must not borrow the main button or jump away.
  await page.evaluate((path) => window.inside.session.choosePath(path), samplesPath);
  await page.locator('.path-action .button-main').waitFor();
  assert.equal(await page.getByRole('button', { name: /Go on with/ }).count(), 0);
  assert.match((await page.locator('.path-action .button-main').textContent()) ?? '', /^Look at:/);
  // On the quiz's own path the go-on button is present.
  await page.evaluate((path) => window.inside.session.choosePath(path), ownPath);
  await page.getByRole('button', { name: /Go on with the level 1 quiz/ }).waitFor();
  assert.deepEqual(problems, []);
});

test('day or night follows the device until someone chooses, and the choice is remembered', async () => {
  const { page, problems } = await openApp({ colorScheme: 'light' });
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const day = await background();
  await page.keyboard.press('d');
  const night = await background();
  assert.notEqual(night, day);
  await page.reload();
  assert.equal(await background(), night);
  assert.deepEqual(problems, []);
});

test('in a scene, words stand straight, and no name covers another one or a text or leaves a small phone, also while a van drives', async () => {
  const { page, problems } = await openApp({ viewport: { width: 360, height: 780 } });
  const crowded = new Set<string>();
  const lessons = await page.evaluate(() => window.inside.lessonsWithScene());
  assert.ok(lessons.length > 0);
  for (const lesson of lessons) {
    await page.evaluate((id) => window.inside.showLesson(id, 0), lesson);
    await page.keyboard.press('Space');
    const sentences = page.locator('.told');
    for (let frame = 0; frame < (await sentences.count()); frame++) {
      await sentences.nth(frame).click();
      const problemsOnTheWay = await page.evaluate(() => window.inside.watchScene(3500));
      const unreadable = await page.evaluate(() => [...window.inside.coveredTexts(), ...window.inside.slantedTexts()]);
      for (const problem of [...problemsOnTheWay, ...unreadable])
        crowded.add(`lesson ${lesson}, step ${frame + 1}: ${problem}`);
    }
  }
  assert.deepEqual([...crowded], []);
  assert.deepEqual(problems, []);
});

test('the list for the recorder has every line of every lesson, question, answer and result', async () => {
  const { page, problems } = await openApp({ reducedMotion: 'reduce' });
  const { count, unlisted } = await page.evaluate(async () => {
    const { inside } = window;
    const { LEVELS, BIG_QUIZZES } = inside.content;
    const lessons = LEVELS.flatMap((level) => level.lessons);
    const notRecorded = new Set<string>();
    let looked = 0;
    const look = async () => {
      const parts = await inside.spokenParts();
      looked += parts.length;
      for (const part of parts) if (!inside.hasClip(part)) notRecorded.add(part);
    };
    for (const lesson of lessons) {
      for (let screen = 0; screen < 4; screen++) {
        inside.showLesson(lesson.id, screen);
        await look();
      }
    }
    for (const [path, { samples = [] }] of inside.content.PATHS.entries()) {
      for (const place of samples.keys()) {
        inside.session.choosePath(path);
        inside.session.openSample(place);
        await look();
      }
    }
    const quizzes = [
      ...LEVELS.map(({ id }) => ({ kind: 'level', id }) as const),
      ...BIG_QUIZZES.map(({ id }) => ({ kind: 'big', id }) as const),
    ];
    for (const about of quizzes) {
      inside.session.startQuiz(about);
      await look();
      for (const mistakes of [0, 1, 8]) {
        inside.finish(about, mistakes);
        await look();
      }
    }
    for (const question of lessons.flatMap((lesson) => lesson.questions)) {
      for (const isRight of [true, false]) {
        inside.ask(question.id);
        await look();
        inside.answer(isRight);
        if (inside.question().isRight !== isRight) notRecorded.add(`${question.id} was not marked ${isRight}`);
        await look();
      }
    }
    return { count: looked, unlisted: [...notRecorded] };
  });
  assert.deepEqual(unlisted, []);
  assert.ok(count > 5000, `only ${count} lines were looked at`);
  assert.deepEqual(problems, []);
});
