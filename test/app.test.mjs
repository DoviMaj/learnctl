import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { sentencesOfPage } from '../tools/sentences.mjs';

const PORT = 5187;
const ADDRESS = `http://127.0.0.1:${PORT}/`;
const root = fileURLToPath(new URL('..', import.meta.url));
const voices = JSON.parse(readFileSync(`${root}/voices/voices.json`, 'utf8'));
// The page keeps its functions to itself. The test gets the few it needs, in its own copy of the page.
const OPENED = `
window.inside={lines,clip,concept,step,check,levels:LEVELS,lessons:T,bank:BANK,quizzes:STAGE,start,go,
 show(k,i){R=null;P=null;C={k,i};concept()},question(id){C=null;P=null;R={kind:"mix",u:undefined,q:[id],n:1,i:0,bad:[],right:0,combo:0,best:0};step()},
 result(kind,u,wrong){start(kind,u);R.bad=R.q.slice(0,wrong);finish()},
 answer(){E.pick=[0];check()},voice:()=>VM?.id,ready:()=>!!VM&&VOICES.length>0,at:()=>vAt,reading:()=>hearing&&vEng===3&&!AU.paused};
`;

let server;
let browser;

before(async () => {
  server = spawn('node', ['tools/serve.mjs'], { cwd: root, env: { ...process.env, PORT } });
  await new Promise((resolve) => server.stdout.once('data', resolve));
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome', headless: true, args: ['--mute-audio'] });
});

after(async () => {
  await browser?.close();
  server?.kill();
});

async function openApp(options = {}, prepare = () => {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, ...options });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route(ADDRESS, async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace('connect();\n}\n</script>', () => `connect();${OPENED}}\n</script>`);
    await route.fulfill({ response, body: html });
  });
  await prepare(page);
  await page.goto(ADDRESS);
  await page.waitForFunction(() => window.inside?.ready());
  return { page, errors };
}

const readingAt = (page, index) => page.waitForFunction((line) => window.inside.reading() && window.inside.at() >= line, index);

test('the app is called learnctl and keeps system design as a path', async () => {
  const { page, errors } = await openApp();
  assert.equal(await page.title(), 'learnctl');
  assert.equal(await page.locator('#side .logo').textContent(), 'learnctl');
  assert.equal(await page.locator('h1').textContent(), 'System design path');
  assert.deepEqual(errors, []);
});

test('a chosen voice goes on at the same line and is remembered', async () => {
  const { page, errors } = await openApp();
  await page.evaluate(() => window.inside.show(0, 0));
  await page.keyboard.press('l');
  await readingAt(page, 2);
  await page.keyboard.press('c');
  assert.equal(await page.locator('#voices input').count(), voices.length);
  assert.equal(await page.evaluate(() => window.inside.reading()), false, 'reading waits while the picker is open');
  const line = await page.evaluate(() => window.inside.at());
  await page.locator(`#voices input[value="${voices[1].id}"]`).check();
  await page.waitForFunction((id) => window.inside.voice() === id, voices[1].id);
  await page.getByRole('button', { name: 'Done' }).click();
  await readingAt(page, line);
  assert.ok((await page.evaluate(() => window.inside.at())) <= line + 1);
  assert.equal(await page.locator('.les [data-voice]').textContent(), voices[1].name);
  await page.reload();
  await page.waitForFunction(() => window.inside?.ready());
  assert.equal(await page.evaluate(() => window.inside.voice()), voices[1].id);
  assert.deepEqual(errors, []);
});

test('a voice that does not load leaves the old one and says so', async () => {
  const { page } = await openApp();
  await page.route(`**/voices/${voices[2].id}/voice.json`, (route) => route.abort());
  await page.keyboard.press('c');
  await page.locator(`#voices input[value="${voices[2].id}"]`).click();
  await page.getByText(`${voices[2].name} didn’t load, so ${voices[0].name} stays.`).waitFor();
  assert.equal(await page.locator('#voices input:checked').getAttribute('value'), voices[0].id);
  assert.equal(await page.evaluate(() => window.inside.voice()), voices[0].id);
});

test('a page without a recording in the chosen voice says so, on the page and in the picker', async () => {
  const { page, errors } = await openApp({}, async (page) => {
    await page.route(`**/voices/${voices[1].id}/voice.json`, (route) => route.fulfill({ json: { f: ['ui.mp3'], s: [0, 0, 840], g: [0, 840, 2400], c: {} } }));
  });
  const message = `${voices[1].name} has no recording of this page yet`;
  await page.evaluate(() => window.inside.show(6, 0));
  await page.keyboard.press('l');
  await readingAt(page, 0);
  assert.equal(await page.locator('.les .vm').count(), 0);
  await page.keyboard.press('c');
  await page.locator(`#voices input[value="${voices[1].id}"]`).click();
  await page.locator('#voices .vm', { hasText: message }).waitFor();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.locator('.les .vm', { hasText: message }).waitFor();
  await page.keyboard.press('c');
  await page.locator(`#voices input[value="${voices[0].id}"]`).click();
  await page.waitForFunction((id) => window.inside.voice() === id, voices[0].id);
  assert.equal(await page.locator('#voices .vm').textContent(), '');
  await page.getByRole('button', { name: 'Done' }).click();
  await readingAt(page, 0);
  assert.equal(await page.locator('.les .vm').count(), 0);
  assert.deepEqual(errors, []);
});

test('when no recorded voice loads, the page says that another one is reading', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.route('**/voices/**', (route) => route.abort());
  await page.goto(ADDRESS);
  await page.locator('[data-c="0"]').first().click();
  await page.keyboard.press('l');
  await page.locator('.les .vm', { hasText: 'The recorded voices didn’t load' }).waitFor();
});

test('the page online may load recordings from exactly the address it asks', () => {
  const [, media] = /const MEDIA=.*?"(https:[^"]+)"/.exec(readFileSync(`${root}/index.html`, 'utf8'));
  const policy = JSON.parse(readFileSync(`${root}/vercel.json`, 'utf8')).headers[0].headers[0].value;
  for (const kind of ['media-src', 'connect-src']) {
    const rule = policy.split('; ').find((part) => part.startsWith(kind));
    assert.deepEqual(rule.split(' ').filter((part) => part.startsWith('http')), [`${media}/`]);
  }
});

test('Hear it plays a sample without choosing the voice', async () => {
  const { page } = await openApp();
  await page.keyboard.press('c');
  const button = page.getByRole('button', { name: `Hear ${voices[1].name}` });
  await button.click();
  assert.equal(await button.textContent(), 'Stop');
  await button.click();
  assert.equal(await button.textContent(), 'Hear it');
  assert.equal(await page.evaluate(() => window.inside.voice()), voices[0].id);
});

test('the list for the recorder has every line of every lesson, question and answer', async () => {
  const { page, errors } = await openApp({ reducedMotion: 'reduce' }, async (page) => {
    // A map with a place for every listed sentence, so what the page still misses is not on the list
    const places = Object.fromEntries(sentencesOfPage().map(({ key }) => [key, [0, 0, 120]]));
    const voiceMap = { f: ['ui.mp3'], s: [0, 0, 840], g: [0, 840, 2400], c: places };
    await page.route('**/voice.json', (route) => route.fulfill({ json: voiceMap }));
  });
  const { count, missing } = await page.evaluate(() => {
    const { inside } = window;
    const missing = new Set();
    let count = 0;
    const look = () => {
      for (const line of inside.lines(false)) {
        for (const part of line.parts) {
          count++;
          if (!inside.clip(part)) missing.add(part);
        }
      }
    };
    inside.lessons.forEach((_, lesson) => {
      for (let screen = 0; screen < 4; screen++) {
        inside.show(lesson, screen);
        look();
      }
    });
    inside.levels.forEach((_, level) => {
      inside.start('level', level);
      look();
    });
    for (const wrong of [0, 1, 8]) {
      inside.levels.forEach((_, level) => {
        inside.result('level', level, wrong);
        look();
      });
      inside.quizzes.forEach((_, quiz) => {
        inside.result('all', quiz, wrong);
        look();
      });
    }
    inside.quizzes.forEach((_, quiz) => {
      inside.start('all', quiz);
      look();
    });
    for (const question of Object.values(inside.bank).flat()) {
      inside.question(question);
      look();
      if (document.querySelector('#ty')) document.querySelector('#ty').value = 'x';
      inside.answer();
      look();
    }
    return { count, missing: [...missing] };
  });
  assert.deepEqual(missing, []);
  assert.ok(count > 2000, `only ${count} lines were looked at`);
  assert.deepEqual(errors, []);
});

const MIN_SENTENCES = 500;
for (const { id, name } of voices) {
  test(`${name} has a recording of every sentence`, (t) => {
    const folder = `${root}/voices/${id}`;
    const { c: places = {}, f: files } = existsSync(`${folder}/voice.json`) ? JSON.parse(readFileSync(`${folder}/voice.json`, 'utf8')) : {};
    if (Object.keys(places).length < MIN_SENTENCES) return t.skip('not recorded yet');
    const missing = sentencesOfPage().filter(({ key }) => !places[key]);
    assert.deepEqual(missing, []);
    const sizes = files.map((file) => statSync(`${folder}/${file}`).size);
    for (const [file, start, size] of Object.values(places)) assert.ok(size > 0 && start + size <= sizes[file]);
    assert.ok(statSync(`${folder}/sample.mp3`).size > 0);
  });
}
