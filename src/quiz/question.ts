// One open question: what was picked so far, and whether it is right.
import { questionById } from '../content/index.ts';
import type { Question } from '../content/types.ts';
import { shuffle } from './shuffle.ts';

export interface Option {
  text: string;
  /** For "match": its column, and the pair it belongs to. */
  side?: 'left' | 'right';
  pair?: number;
}

export interface OpenQuestion {
  question: Question;
  options: Option[];
  /** Positions in options. For "fill", null is an empty blank. */
  picked: (number | null)[];
  typed: string;
  matched: number[];
  mismatch: number[];
  mismatchCount: number;
  isAnswered: boolean;
  isRight: boolean;
}

export const TYPE_NAMES: Record<Question['type'], string> = {
  choice: 'Choose one',
  'true-false': 'True or false?',
  fill: 'Fill in the blanks',
  match: 'Match the pairs',
  order: 'Put them in order',
  type: 'Type the answer',
  pick: 'Pick all that apply',
};

const BLANK = /\{(.+?)\}/g;
export const blanksOf = (sentence: string) => [...sentence.matchAll(BLANK)].map(([, word]) => word);
export const textAroundBlanks = (sentence: string) => sentence.split(/\{.+?\}/);
export const filledSentence = (sentence: string) => sentence.replace(BLANK, '$1');

export const headingOf = (question: Question) =>
  question.type === 'fill' ? 'Complete the sentence' : question.question;

const asOptions = (texts: string[]): Option[] => texts.map((text) => ({ text }));
const isSameOrder = <T>(first: T[], second: T[]) => first.every((value, index) => value === second[index]);

/** Shuffled until it isn't already the answer. */
function shuffledUnlike<T>(values: T[], answer: T[]): T[] {
  let shuffled = shuffle(values);
  while (values.length > 1 && isSameOrder(shuffled, answer)) shuffled = shuffle(values);
  return shuffled;
}

function pairOptions(pairs: [string, string][]): Option[] {
  const positions = pairs.map((_, index) => index);
  const left = shuffle(positions);
  const right = shuffledUnlike(positions, left);
  return left.flatMap((pair, row): Option[] => [
    { text: pairs[pair][0], side: 'left', pair },
    { text: pairs[right[row]][1], side: 'right', pair: right[row] },
  ]);
}

function optionsOf(question: Question): Option[] {
  switch (question.type) {
    case 'choice':
      return asOptions(shuffle([question.right, ...question.wrong]));
    case 'true-false':
      return asOptions(['True', 'False']);
    case 'pick':
      return asOptions(shuffle([...question.right, ...question.wrong]));
    case 'fill':
      return asOptions(shuffle([...blanksOf(question.sentence), ...question.extraWords]));
    case 'order':
      return asOptions(shuffledUnlike(question.steps, question.steps));
    case 'match':
      return pairOptions(question.pairs);
    case 'type':
      return [];
  }
}

export const openQuestion = (id: string): OpenQuestion => ({
  question: questionById(id),
  options: optionsOf(questionById(id)),
  picked: [],
  typed: '',
  matched: [],
  mismatch: [],
  mismatchCount: 0,
  isAnswered: false,
  isRight: false,
});

function pickPair(open: OpenQuestion, position: number): OpenQuestion {
  if (open.matched.includes(position)) return open;
  const [first] = open.picked;
  if (first == null || open.options[first].side === open.options[position].side) {
    return { ...open, picked: first === position ? [] : [position] };
  }
  const cards = [first, position];
  if (open.options[first].pair === open.options[position].pair) {
    return { ...open, picked: [], mismatch: [], matched: [...open.matched, ...cards] };
  }
  return { ...open, picked: [], mismatch: cards, mismatchCount: open.mismatchCount + 1 };
}

function fillBlank(open: OpenQuestion, sentence: string, position: number): OpenQuestion {
  const blank = blanksOf(sentence).findIndex((_, index) => open.picked[index] == null);
  if (blank < 0) return open;
  const picked = Array.from(blanksOf(sentence), (_, index) => open.picked[index] ?? null);
  picked[blank] = position;
  return { ...open, picked };
}

export function pickOption(open: OpenQuestion, position: number): OpenQuestion {
  const { question, picked } = open;
  if (open.isAnswered || !open.options[position]) return open;
  const isPicked = picked.includes(position);
  switch (question.type) {
    case 'choice':
    case 'true-false':
      return { ...open, picked: [position] };
    case 'pick':
      return { ...open, picked: isPicked ? picked.filter((other) => other !== position) : [...picked, position] };
    case 'fill':
      return isPicked ? open : fillBlank(open, question.sentence, position);
    case 'order':
      return isPicked ? open : { ...open, picked: [...picked, position] };
    case 'match':
      return pickPair(open, position);
    case 'type':
      return open;
  }
}

/** Takes a word out of its blank, or a step out of its place. */
export function takeBack(open: OpenQuestion, place: number): OpenQuestion {
  if (open.isAnswered) return open;
  const picked =
    open.question.type === 'fill'
      ? open.picked.map((position, index) => (index === place ? null : position))
      : open.picked.filter((_, index) => index !== place);
  return { ...open, picked };
}

/** One answer is all there is to give, so giving it is enough. For the others the app can't know when somebody is done. */
export function answersAtOnce(question: Question) {
  if (question.type === 'fill') return blanksOf(question.sentence).length === 1;
  return question.type === 'choice' || question.type === 'true-false';
}

export function canCheck({ question, options, picked, typed, matched }: OpenQuestion) {
  switch (question.type) {
    case 'fill':
      return blanksOf(question.sentence).every((_, index) => picked[index] != null);
    case 'order':
      return picked.length === options.length;
    case 'type':
      return typed.trim() !== '';
    case 'match':
      return matched.length === options.length;
    default:
      return picked.length > 0;
  }
}

const simplify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9+ ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** How many letters to add, remove or change to turn one word into the other. */
function editDistance(first: string, second: string) {
  let previous = Array.from({ length: second.length + 1 }, (_, index) => index);
  for (let i = 1; i <= first.length; i++) {
    const row = [i];
    for (let j = 1; j <= second.length; j++) {
      const change = previous[j - 1] + (first[i - 1] === second[j - 1] ? 0 : 1);
      row.push(Math.min(previous[j] + 1, row[j - 1] + 1, change));
    }
    previous = row;
  }
  return previous[second.length];
}

/** Short words must be exact, because one other letter makes another word (SSE, SSR). Longer ones may have a typo. */
export function isCloseEnough(typed: string, accepted: string) {
  const [typedWord, word] = [simplify(typed), simplify(accepted)];
  const allowed = word.length < 6 ? 0 : word.length > 9 ? 2 : 1;
  if (Math.abs(typedWord.length - word.length) > Math.min(allowed, 1)) return false;
  return editDistance(typedWord, word) <= allowed;
}

const pickedTexts = ({ options, picked }: OpenQuestion) =>
  picked.flatMap((position) => (position == null ? [] : [options[position].text]));

export function isAnswerRight(open: OpenQuestion): boolean {
  const { question, typed, mismatchCount } = open;
  const texts = pickedTexts(open);
  switch (question.type) {
    case 'choice':
      return texts[0] === question.right;
    case 'true-false':
      return texts[0] === (question.isTrue ? 'True' : 'False');
    case 'pick':
      return texts.length === question.right.length && texts.every((text) => question.right.includes(text));
    case 'fill':
      return isSameOrder(blanksOf(question.sentence), texts);
    case 'order':
      return isSameOrder(question.steps, texts);
    case 'type':
      return question.accepted.some((accepted) => isCloseEnough(typed, accepted));
    case 'match':
      return mismatchCount < 2;
  }
}

/** What the person answered, to show next to the right answer. Empty for pairs: they stay until they are right. */
export function answerGiven(open: OpenQuestion): string[] {
  const { type } = open.question;
  if (type === 'type') return [open.typed];
  return type === 'match' ? [] : pickedTexts(open);
}
