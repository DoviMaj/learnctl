// The app with sign-in: the real API with a real Postgres in memory, a stand-in for WorkOS, and browsers as devices.
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer, type Server } from 'node:http';
import { text } from 'node:stream/consumers';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import type { Browser, BrowserContextOptions, Page } from 'playwright-core';
import { freePort, launchBrowser, openPage } from './setup.ts';

const PORT = await freePort();
const WORKOS_PORT = await freePort();
const ADDRESS = `http://localhost:${PORT}`;
const root = fileURLToPath(new URL('../..', import.meta.url));
const workosCalls: string[] = [];
let standIn: Server;
let server: ChildProcess;
let browser: Browser;

/** Signs in whoever is named in the browser's "person" cookie, as the sign-in page of WorkOS would after the code. */
function startStandIn() {
  return createServer(async (request, response) => {
    const { pathname, searchParams } = new URL(request.url ?? '/', 'http://localhost');
    const body = await text(request);
    workosCalls.push(`${request.method} ${pathname} ${body}`);
    if (pathname === '/user_management/authorize') {
      const person = /person=([^;]+)/.exec(request.headers.cookie ?? '')?.[1] ?? 'nobody';
      const back = new URL(searchParams.get('redirect_uri') ?? '');
      back.search = new URLSearchParams({ code: person, state: searchParams.get('state') ?? '' }).toString();
      response.writeHead(302, { location: back.href }).end();
      return;
    }
    if (pathname === '/user_management/authenticate') {
      const { code, client_secret: secret } = JSON.parse(body);
      if (code === 'refused' || secret !== 'test-key') {
        response.writeHead(400).end('{}');
        return;
      }
      const claims = Buffer.from(JSON.stringify({ sid: `session_${code}` })).toString('base64url');
      response.end(
        JSON.stringify({ user: { id: `user_${code}`, email: `${code}@example.com` }, access_token: `x.${claims}.x` }),
      );
      return;
    }
    response.end('{}');
  }).listen(WORKOS_PORT);
}

before(async () => {
  standIn = startStandIn();
  const env = {
    ...process.env,
    PORT: String(PORT),
    WORKOS_URL: `http://localhost:${WORKOS_PORT}`,
    WORKOS_API_KEY: 'test-key',
    WORKOS_CLIENT_ID: 'test-client',
  };
  server = spawn('node', ['tools/online.ts'], { cwd: root, env, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve) => server.stdout?.once('data', resolve));
  browser = await launchBrowser();
});

after(async () => {
  await browser?.close();
  server?.kill();
  standIn?.close();
});

/** What went wrong in any of the pages. */
const problems: string[] = [];
async function newDevice(options: BrowserContextOptions = {}) {
  const { page } = await openPage(browser, ADDRESS, options, problems);
  await page.locator('[data-account]').waitFor({ state: 'attached' });
  return page;
}

/** Signing in, or the account, is in the menu. */
async function openAccount(page: Page) {
  await page.locator('#menu').click();
  await page.locator('[data-account]').click();
}
const showsAccount = (page: Page, email: string) =>
  page.locator('[data-account]', { hasText: email }).waitFor({ state: 'attached' });

async function signIn(page: Page, person: string) {
  await page.context().addCookies([{ name: 'person', value: person, domain: 'localhost', path: '/' }]);
  await openAccount(page);
  await showsAccount(page, `${person}@example.com`);
}

const isSaved = (page: Page) =>
  page.waitForFunction(() => /saved to your account/.test(document.querySelector('#sync')?.textContent ?? ''));
const lessonsRead = (page: Page) =>
  page
    .locator('.part-count')
    .textContent()
    .then((shown) => shown ?? '');
// The fourth screen of a lesson marks it as read
async function readLesson(page: Page, lesson: string | null) {
  const saved = page.waitForResponse((response) => response.request().method() === 'PUT' && response.ok());
  await page.locator(`.path-levels [data-lesson="${lesson}"]`).click();
  for (let screen = 0; screen < 3; screen++) await page.locator('.action-bar .button-main').click();
  await saved;
  await page.keyboard.press('Escape');
  await page.locator('.path-levels').waitFor();
}
const lookAgain = async (page: Page) => {
  await page.waitForTimeout(5100);
  const looked = page.waitForResponse(
    (response) => response.url().endsWith('/api/progress') && response.request().method() === 'GET',
  );
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })));
  await looked;
};

test('progress follows the person to another device, both ways, and what was done before signing in is kept', async () => {
  const mac = await newDevice();
  await mac.locator('.path-levels [data-lesson]').first().click();
  for (let screen = 0; screen < 3; screen++) await mac.locator('.action-bar .button-main').click();
  await mac.keyboard.press('Escape');
  assert.match(await lessonsRead(mac), /^1 of/);
  await signIn(mac, 'ana');
  await isSaved(mac);

  const phone = await newDevice({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await signIn(phone, 'ana');
  assert.match(await lessonsRead(phone), /^1 of/);
  const second = await phone.locator('.path-levels [data-lesson]').nth(1).getAttribute('data-lesson');
  await readLesson(phone, second);

  await lookAgain(mac);
  await mac.waitForFunction(() => document.querySelector('.part-count')?.textContent?.startsWith('2 of'));
  await mac.reload();
  await isSaved(mac);
  assert.match(await lessonsRead(mac), /^2 of/);
  // Nothing broke the security headers either: the browser reports that as an error
  assert.deepEqual(problems, []);
});

test('two devices that change something at the same time both keep it', async () => {
  const first = await newDevice();
  await signIn(first, 'ben');
  const second = await newDevice();
  await signIn(second, 'ben');
  const lessons = await first
    .locator('.path-levels [data-lesson]')
    .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('data-lesson')));
  await readLesson(first, lessons[2]);
  // The second device has not seen the first one's lesson, so its save is refused, put together and saved again
  await readLesson(second, lessons[3]);
  const third = await newDevice();
  await signIn(third, 'ben');
  assert.match(await lessonsRead(third), /^2 of/);
});

test('signing out leaves nothing for the next person, and people never see each other’s progress', async () => {
  const page = await newDevice();
  await signIn(page, 'cleo');
  const lesson = await page.locator('.path-levels [data-lesson]').first().getAttribute('data-lesson');
  await readLesson(page, lesson);
  await openAccount(page);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await showsAccount(page, 'Sign in');
  assert.match(await lessonsRead(page), /^0 of/);
  assert.ok(workosCalls.some((call) => call.includes('sessions/revoke') && call.includes('session_cleo')));
  assert.equal(await page.evaluate(() => localStorage.getItem('learnctl-account')), null);
  await signIn(page, 'dan');
  assert.match(await lessonsRead(page), /^0 of/);
  const back = await newDevice();
  await signIn(back, 'cleo');
  assert.match(await lessonsRead(back), /^1 of/);
});

test('progress made without a connection is saved to the account when it is back', async () => {
  const page = await newDevice();
  await signIn(page, 'eve');
  await page.route('**/api/progress', (route) => route.abort());
  await page.locator('.path-levels [data-lesson]').first().click();
  for (let screen = 0; screen < 3; screen++) await page.locator('.action-bar .button-main').click();
  await page.keyboard.press('Escape');
  await page.locator('.account-warning', { hasText: 'when the connection is back' }).waitFor();
  await page.unroute('**/api/progress');
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await isSaved(page);
  const other = await newDevice();
  await signIn(other, 'eve');
  assert.match(await lessonsRead(other), /^1 of/);
});

test('a sign-in that fails or that another browser started signs nobody in', async () => {
  const page = await newDevice();
  await page.context().addCookies([{ name: 'person', value: 'refused', domain: 'localhost', path: '/' }]);
  await openAccount(page);
  await page.locator('.account-warning', { hasText: 'Sign-in didn’t work' }).waitFor();
  assert.equal(page.url(), `${ADDRESS}/#/system-design`);
  await page.goto(`${ADDRESS}/api/callback?code=mallory&state=made-up`);
  await page.locator('.account-warning', { hasText: 'Sign-in didn’t work' }).waitFor();
  assert.equal(await page.evaluate(() => fetch('/api/progress').then((response) => response.status)), 401);
});

test('scripts can’t read the session, and other sites and broken saves are refused', async () => {
  const page = await newDevice();
  await signIn(page, 'gina');
  assert.ok(!(await page.evaluate(() => document.cookie)).includes('session'));
  const save = (progress: object) =>
    page.evaluate(async (body) => {
      const response = await fetch('/api/progress', { method: 'PUT', body: JSON.stringify(body) });
      return (await response.json()).error;
    }, progress);
  assert.equal(await save({ email: 'gina@example.com', version: 0, state: [] }), 'bad-request');
  assert.equal(await save({ email: 'gina@example.com', version: 7, state: {} }), 'changed');
  assert.equal(await save({ email: 'hugo@example.com', version: 0, state: {} }), 'other-account');
  assert.equal(await save({ email: 'gina@example.com', version: 0, state: { x: 'x'.repeat(200_000) } }), 'too-big');
  const [session] = (await page.context().cookies()).filter(({ name }) => name === '__Host-session');
  const other = await fetch(`${ADDRESS}/api/account`, {
    method: 'DELETE',
    headers: { origin: 'https://example.org', cookie: `__Host-session=${session.value}` },
  });
  assert.equal((await other.json()).error, 'other-site');
});

test('deleting the account signs out everywhere and keeps this browser’s progress', async () => {
  const page = await newDevice();
  await signIn(page, 'iris');
  await readLesson(page, await page.locator('.path-levels [data-lesson]').first().getAttribute('data-lesson'));
  const other = await newDevice();
  await signIn(other, 'iris');
  await openAccount(page);
  await page.getByRole('button', { name: 'Delete account' }).click();
  await page.getByRole('button', { name: 'Yes, delete it' }).click();
  await page.locator('.account-warning', { hasText: 'Your account is deleted' }).waitFor();
  assert.ok(workosCalls.some((call) => call.startsWith('DELETE /user_management/users/user_iris')));
  assert.match(await lessonsRead(page), /^1 of/);
  assert.equal(await other.evaluate(() => fetch('/api/progress').then((response) => response.status)), 401);
});
