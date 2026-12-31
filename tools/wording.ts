// Finds words that a lesson shares with the pages its facts come from. tools/check-wording.ts runs it.
import { PATHS, animationByName, projectOfLevel, type CourseLevel } from '../src/content/index.ts';

/** From this many words in a row, it counts as copied. */
export const COPIED_LENGTH = 6;
/** Often a coincidence, so it's only shown. */
export const HINT_LENGTH = 5;

/** Words that have no other form, such as a command or a fixed name. They don't count in a shared run. */
export interface FixedTerm {
  words: string;
  reason: string;
}
export interface SharedRun {
  words: string;
  /** How many of the words count, without the fixed terms. */
  length: number;
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  lsquo: '‘',
  rsquo: '’',
  shy: '',
};

function decoded(entity: string, name: string) {
  if (!name.startsWith('#')) return ENTITIES[name] ?? ' ';
  const code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : Number(name.slice(1));
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
}

/** What people read on a web page, without its code. */
export const textOfHtml = (html: string) =>
  html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x?[\da-f]+|\w+);/gi, decoded);

/** Without capitals, punctuation, `code` marks and **bold**, so that changing those doesn't hide a copy. */
export const wordsOf = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/['’‘\u00AD\u200B]/g, '')
    .match(/[\p{L}\p{N}]+/gu) ?? [];

export interface Page {
  words: string[];
  /** Where each run of HINT_LENGTH words starts. */
  starts: Map<string, number[]>;
}

const runAt = (words: string[], start: number) => words.slice(start, start + HINT_LENGTH).join(' ');

export function pageOf(text: string): Page {
  const words = wordsOf(text);
  const starts = new Map<string, number[]>();
  for (let start = 0; start + HINT_LENGTH <= words.length; start++) {
    const run = runAt(words, start);
    starts.set(run, [...(starts.get(run) ?? []), start]);
  }
  return { words, starts };
}

function sharedLength(words: string[], start: number, page: Page, pageStart: number) {
  let length = HINT_LENGTH;
  while (start + length < words.length && words[start + length] === page.words[pageStart + length]) length++;
  return length;
}

function countedLength(words: string[], terms: FixedTerm[]) {
  const isFixed = words.map(() => false);
  for (const term of terms) {
    const termWords = wordsOf(term.words);
    words.forEach((_, start) => {
      if (termWords.every((word, index) => words[start + index] === word))
        isFixed.fill(true, start, start + termWords.length);
    });
  }
  return isFixed.filter((fixed) => !fixed).length;
}

/** Every run of HINT_LENGTH or more words that the text shares with the page. */
export function sharedRuns(text: string, page: Page, terms: FixedTerm[] = []): SharedRun[] {
  const words = wordsOf(text);
  const runs: SharedRun[] = [];
  let end = 0;
  for (let start = 0; start + HINT_LENGTH <= words.length; start++) {
    const places = page.starts.get(runAt(words, start)) ?? [];
    const longest = Math.max(0, ...places.map((place) => sharedLength(words, start, page, place)));
    // The rest of a run that was already found
    if (start + longest <= end) continue;
    end = start + longest;
    const run = words.slice(start, end);
    const length = countedLength(run, terms);
    if (length >= HINT_LENGTH) runs.push({ words: run.join(' '), length });
  }
  return runs;
}

const NOT_SHOWN = new Set(['id', 'type', 'animation']);

/** Every text inside, so that a new field of a lesson is compared without a change here. */
function textsIn(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, inner]) => (NOT_SHOWN.has(key) ? [] : textsIn(inner)));
}

/** All that a learner sees of a level: its lessons, questions, animations and project, and the words about its path. */
export function textsOfLevel(level: CourseLevel): string[] {
  const { name, title, about, moreToCome, sections } = PATHS[level.path];
  const section = sections.find((one) => one.name === level.section);
  const animations = level.lessons
    .flatMap((lesson) => [lesson.animation, ...lesson.questions.map((question) => question.animation)])
    .filter((animation) => animation !== undefined);
  const shown = [
    [name, title, about, moreToCome, section?.summary],
    level.name,
    level.lessons,
    projectOfLevel(level.id),
    [...new Set(animations)].map(animationByName),
  ];
  return [...new Set(textsIn(shown))];
}
