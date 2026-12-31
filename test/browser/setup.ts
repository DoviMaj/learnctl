import { readFileSync } from 'node:fs';
import { chromium, type BrowserContextOptions, type Browser, type Page } from 'playwright-core';
import { keyOf, spokenText } from '../../src/voice/speech-text.ts';
import { sentencesOfApp } from '../../tools/sentences.ts';
import type { Voice } from '../../tools/voice-files.ts';

export const VOICES: Voice[] = JSON.parse(readFileSync(new URL('../../voices/voices.json', import.meta.url), 'utf8'));

/** Two copies of the project can test at the same time if one of them sets another TEST_PORT. It takes three ports. */
export const FIRST_PORT = Number(process.env.TEST_PORT ?? 5187);

export const launchBrowser = () =>
  chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome', headless: true, args: ['--mute-audio'] });

// The real recordings aren't in git. These stand in: MP3 frames of silence, 24 ms each, for every listed sentence.
const FRAME_BYTES = 120;
const FRAMES = 200;
const SENTENCE_BYTES = 40 * FRAME_BYTES;
function silence() {
  const frame = Buffer.alloc(FRAME_BYTES);
  // MPEG-2 layer III, 40 kbit/s, 24 kHz, one channel
  frame.set([0xff, 0xf3, 0x54, 0xc0]);
  return Buffer.concat(Array.from({ length: FRAMES }, () => frame));
}
const recordingsWith = (sentences: string[]) => ({
  f: ['ui.mp3'],
  s: [0, 0, 7 * FRAME_BYTES],
  g: [0, 0, 20 * FRAME_BYTES],
  c: Object.fromEntries(
    [...sentencesOfApp().map(({ key }) => key), ...sentences.map((text) => keyOf(spokenText(text)))].map((key) => [
      key,
      [0, 0, SENTENCE_BYTES],
    ]),
  ),
});

async function standInForVoices(page: Page, sentences: string[]) {
  await page.route('**/voices/voices.json', (route) => route.fulfill({ json: VOICES }));
  await page.route('**/voices/*/voice.json', (route) => route.fulfill({ json: recordingsWith(sentences) }));
  await page.route('**/voices/*/*.mp3', (route) => route.fulfill({ body: silence(), contentType: 'audio/mpeg' }));
}

/** A new person on a new device. Everything that goes wrong in the page is in problems, which several pages can share. */
export async function openPage(
  browser: Browser,
  address: string,
  options: BrowserContextOptions = {},
  problems: string[] = [],
  /** What this page says and the app doesn't. */
  sentences: string[] = [],
) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, ...options });
  const page = await context.newPage();
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    const isExpected = message.text().startsWith('Failed to load resource');
    if (message.type() === 'error' && !isExpected) problems.push(message.text());
  });
  await standInForVoices(page, sentences);
  await page.goto(address);
  return { page, problems };
}
