// Opens every kind of screen of the app, one after the other, with everything that can lie on top of it.
import type { Page } from 'playwright-core';
import { VOICES } from './setup.ts';

type Visit = (name: string) => Promise<void>;
const LONG_ADDRESS = 'someone.with.a.long.name@company.example.com';

const closeDialog = async (page: Page) => {
  await page.keyboard.press('Escape');
  await page.locator('dialog[open]').waitFor({ state: 'detached' });
};

async function visitPaths(page: Page, visit: Visit) {
  const names = await page.evaluate(() => window.inside.content.PATHS.map(({ name }) => name));
  for (const [path, name] of names.entries()) {
    await page.evaluate((chosen) => window.inside.session.choosePath(chosen), path);
    await visit(`path ${name}`);
    const levelNames = page.locator('.level-name');
    for (let place = 0; place < (await levelNames.count()); place++) {
      await levelNames.nth(place).click();
      await visit(`path ${name}, level ${place + 1}`);
    }
  }
  await page.evaluate(() => window.inside.warn('Your progress could not be saved to your account. It is kept here.'));
  await visit('path with a warning');
  await page.evaluate(() => {
    window.inside.warn('');
    window.inside.session.choosePath(0);
  });
}

async function visitMenuAndDialogs(page: Page, visit: Visit) {
  await page.locator('#menu').click();
  await visit('menu');
  await page.evaluate(() => window.inside.signIn(''));
  await visit('menu, signed out');
  await page.evaluate((email) => window.inside.signIn(email), LONG_ADDRESS);
  await visit('menu, signed in');
  await page.locator('#menu-panel').getByRole('button', { name: LONG_ADDRESS }).click();
  await visit('account');
  await page.getByRole('button', { name: 'Delete account' }).click();
  await visit('account, are you sure');
  await closeDialog(page);

  await page.keyboard.press('c');
  await visit('voices');
  await page.getByRole('button', { name: `Hear ${VOICES[1].name}` }).click();
  await page.getByRole('button', { name: `Stop ${VOICES[1].name}` }).waitFor();
  await visit('voices, one plays');
  await page.route('**/sample.mp3', (route) => route.abort());
  await page.getByRole('button', { name: `Hear ${VOICES[2].name}` }).click();
  await page.getByText('This sample didn’t load').waitFor();
  await visit('voices, one failed');
  await page.unroute('**/sample.mp3');
  await closeDialog(page);

  // Opens nothing where keys are not shown
  await page.keyboard.press('?');
  if ((await page.locator('dialog[open]').count()) > 0) {
    await visit('shortcuts');
    await closeDialog(page);
  }
}

async function visitSamples(page: Page, visit: Visit) {
  const paths = await page.evaluate(() => window.inside.content.PATHS.map(({ samples = [] }) => samples.length));
  const next = page.getByRole('button', { name: 'Next step' });
  for (const [path, count] of paths.entries()) {
    for (let place = 0; place < count; place++) {
      await page.evaluate(
        ([chosen, sample]) => {
          window.inside.session.choosePath(chosen);
          window.inside.session.openSample(sample);
        },
        [path, place],
      );
      await visit(`sample ${place + 1} of path ${path}`);
      while (await next.isEnabled()) await next.click();
      await visit(`sample ${place + 1} of path ${path}, last step`);
    }
  }
  await page.evaluate(() => window.inside.session.choosePath(0));
}

async function visitLessons(page: Page, visit: Visit) {
  const lessons = await page.evaluate(() => window.inside.content.LEVELS.map((level) => level.lessons[0].id));
  for (const lesson of lessons) {
    for (let screen = 0; screen < 4; screen++) {
      await page.evaluate(([id, place]) => window.inside.showLesson(id, place), [lesson, screen]);
      await visit(`lesson ${lesson}, page ${screen + 1}`);
    }
  }
  const lastOfLevel = await page.evaluate(() => window.inside.content.LEVELS[0].lessons.at(-1)?.id ?? 0);
  await page.evaluate((id) => window.inside.showLesson(id, 3), lastOfLevel);
  await visit('last lesson of a level');

  const next = page.getByRole('button', { name: 'Next step' });
  for (const lesson of await page.evaluate(() => window.inside.lessonsWithScene())) {
    await page.evaluate((id) => window.inside.showLesson(id, 1), lesson);
    // Without motion it opens with the last step
    await page.locator('.told').first().click();
    for (let step = 2; await next.isEnabled(); step++) {
      await next.click();
      await visit(`scene of lesson ${lesson}, step ${step}`);
    }
  }

  await page.evaluate(() => window.inside.showLesson(0, 1));
  await page.getByRole('switch', { name: 'Read aloud' }).click();
  await visit('lesson with the voice on');
  await page.getByRole('switch', { name: 'Read aloud' }).click();
  await page.evaluate(() => window.inside.tellReader('The recording didn’t load, so another voice is reading.'));
  await visit('lesson with a note about the voice');
  await page.evaluate(() => window.inside.tellReader(''));
}

async function visitQuizzes(page: Page, visit: Visit) {
  const questions = await page.evaluate(() => {
    const all = window.inside.content.LEVELS.flatMap((level) => level.lessons).flatMap((lesson) => lesson.questions);
    return [...new Map(all.map(({ type, id }) => [type, id])).entries()];
  });
  for (const [type, id] of questions) {
    for (const isRight of [false, true]) {
      await page.evaluate((question) => window.inside.ask(question), id);
      if (!isRight) await visit(`question, ${type}`);
      await page.evaluate((answer) => window.inside.answer(answer), isRight);
      await visit(`${type}, ${isRight ? 'right' : 'wrong'}`);
    }
  }
  await page.evaluate((id) => window.inside.ask(id), questions[0][1]);
  await page.getByRole('button', { name: 'Lesson' }).click();
  await visit('lesson from a quiz');
  await page.evaluate(() => window.inside.session.openStart());
  await visit('path with a quiz that waits');

  for (const mistakes of [0, 1, 8]) {
    await page.evaluate((count) => window.inside.finish({ kind: 'level', id: 0 }, count), mistakes);
    await visit(`result with ${mistakes} mistakes`);
  }
  await page.evaluate((id) => {
    window.inside.ask(id);
    window.inside.answer(false);
    window.inside.session.choosePath(0);
  }, questions[0][1]);
  await visit('path with mistakes to review');
  await page.evaluate(() => window.inside.session.startQuiz({ kind: 'level', id: 0 }));
  await visit('level quiz');
  await page.evaluate(() => {
    const final = window.inside.content.PATHS.find(({ finalQuiz }) => finalQuiz)?.finalQuiz;
    if (final) window.inside.session.startQuiz({ kind: 'big', id: final.id });
  });
  await visit('final quiz');
  await page.evaluate(() => window.inside.session.startQuiz({ kind: 'mixed' }));
  await visit('mixed test');
  await page.evaluate(() => window.inside.session.startQuiz({ kind: 'review' }));
  await visit('review');
}

async function visitProjects(page: Page, visit: Visit) {
  await page.evaluate(() => window.inside.session.openProject(0));
  await visit('project');
  await page.keyboard.press('d');
  await visit('project, done');
}

export async function visitEverything(page: Page, visit: Visit) {
  await visitPaths(page, visit);
  await visitMenuAndDialogs(page, visit);
  await visitSamples(page, visit);
  await visitLessons(page, visit);
  await visitQuizzes(page, visit);
  await visitProjects(page, visit);
}
