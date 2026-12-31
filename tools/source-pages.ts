// The pages that the facts in the lessons come from: docs/sources.json has their addresses, .cache their text.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { textOfHtml, wordsOf, type FixedTerm } from './wording.ts';

const LIST = new URL('../docs/sources.json', import.meta.url);
const CACHE = new URL('../.cache/sources/', import.meta.url);
const TIMEOUT_MS = 40_000;
/** A page with fewer words is an error, a sign-in or an empty shell that a script fills. */
const FEWEST_WORDS = 200;

export interface SourceList {
  /** By the id of the level. */
  levels: Record<string, string[]>;
  /** Ids of older levels. Nobody has written down where their facts come from. */
  notCheckedYet: number[];
  fixedTerms: FixedTerm[];
}

export const readSourceList = (): SourceList => JSON.parse(readFileSync(LIST, 'utf8'));

const withoutHash = (address: string) => address.replace(/#.*/, '');

/** The text of a page. Throws if it can't be read, so that no page is skipped without a word. */
export async function download(address: string, get: typeof fetch = fetch): Promise<string> {
  const response = await get(address, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`the server answered ${response.status}`);
  if (response.redirected && response.url !== withoutHash(address)) throw new Error(`it has moved to ${response.url}`);
  const type = response.headers.get('content-type') ?? 'no type';
  if (!/^text\/(html|plain|markdown)/.test(type)) throw new Error(`it isn't a text page (${type})`);
  const body = await response.text();
  return type.startsWith('text/html') ? textOfHtml(body) : body;
}

export function checkLength(text: string) {
  const count = wordsOf(text).length;
  if (count < FEWEST_WORDS) throw new Error(`it has only ${count} words, so this can't be the whole page`);
}

const cacheFile = (address: string) =>
  new URL(
    `${withoutHash(address)
      .replace(/^https?:\/\//, '')
      .replace(/[^\w.-]+/g, '_')}.txt`,
    CACHE,
  );

/** From .cache if it's there. isFresh loads it again. */
export async function pageText(address: string, isFresh: boolean): Promise<string> {
  const file = cacheFile(address);
  try {
    const isSaved = existsSync(file) && !isFresh;
    const text = isSaved ? readFileSync(file, 'utf8') : await download(address);
    checkLength(text);
    if (!isSaved) {
      mkdirSync(CACHE, { recursive: true });
      writeFileSync(file, text);
    }
    return text;
  } catch (error) {
    const why = error instanceof Error ? error.message : String(error);
    throw new Error(`${address}\n    ${why}\n    By hand: save its text as ${file.pathname}`, { cause: error });
  }
}
