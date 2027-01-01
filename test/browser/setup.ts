import { readFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { chromium, type BrowserContext, type BrowserContextOptions, type Browser, type Page } from 'playwright-core';
import { sentencesOfApp } from '../../tools/sentences.ts';
import type { Voice } from '../../tools/voice-files.ts';

export const VOICES: Voice[] = JSON.parse(readFileSync(new URL('../../voices/voices.json', import.meta.url), 'utf8'));

export const launchBrowser = () =>
  chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome', headless: true, args: ['--mute-audio'] });

/** A port that nobody uses, so that the tests of several worktrees can run at the same time. */
export const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const probe = createServer();
    probe.once('error', reject);
    probe.listen(0, 'localhost', () => {
      const { port } = probe.address() as AddressInfo;
      probe.close(() => resolve(port));
    });
  });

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
const recordings = () => ({
  f: ['ui.mp3'],
  s: [0, 0, 7 * FRAME_BYTES],
  g: [0, 0, 20 * FRAME_BYTES],
  c: Object.fromEntries(sentencesOfApp().map(({ key }) => [key, [0, 0, SENTENCE_BYTES]])),
});

async function standInForVoices(page: Page) {
  await page.route('**/voices/voices.json', (route) => route.fulfill({ json: VOICES }));
  await page.route('**/voices/*/voice.json', (route) => route.fulfill({ json: recordings() }));
  await page.route('**/voices/*/*.mp3', (route) => route.fulfill({ body: silence(), contentType: 'audio/mpeg' }));
}

/**
 * The computer's own voice speaks aloud even in a muted browser. This stands in for it: it starts at once, ends a moment
 * later or when it's cancelled, and nobody hears it. Every context needs it before its first page opens.
 */
export const silenceDeviceVoice = (context: BrowserContext) =>
  context.addInitScript(() => {
    const SENTENCE_MS = 300;
    const ending = new Map<SpeechSynthesisUtterance, number>();
    const end = (utterance: SpeechSynthesisUtterance) => {
      clearTimeout(ending.get(utterance));
      if (ending.delete(utterance)) utterance.dispatchEvent(new Event('end'));
    };
    SpeechSynthesis.prototype.speak = (utterance) => {
      ending.set(
        utterance,
        window.setTimeout(() => end(utterance), SENTENCE_MS),
      );
      queueMicrotask(() => {
        if (ending.has(utterance)) utterance.dispatchEvent(new Event('start'));
      });
    };
    SpeechSynthesis.prototype.cancel = () => [...ending.keys()].forEach(end);
  });

/** A new person on a new device. Everything that goes wrong in the page is in problems, which several pages can share. */
export async function openPage(
  browser: Browser,
  address: string,
  options: BrowserContextOptions = {},
  problems: string[] = [],
) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, ...options });
  await silenceDeviceVoice(context);
  const page = await context.newPage();
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    const isExpected = message.text().startsWith('Failed to load resource');
    if (message.type() === 'error' && !isExpected) problems.push(message.text());
  });
  await standInForVoices(page);
  await page.goto(address);
  return { page, problems };
}
