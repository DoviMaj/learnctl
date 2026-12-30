// Every sentence the app can read aloud, taken from the content itself, so a changed lesson is found by itself.
// tools/record.py records them. test/browser/app.test.ts checks that no screen says anything else.
import { fileURLToPath } from 'node:url';
import { BIG_QUIZZES, LEVELS, quizTitle } from '../src/content/index.ts';
import { plainText } from '../src/content/plain-text.ts';
import type { Lesson, Question } from '../src/content/types.ts';
import { aboutBigQuiz } from '../src/quiz/big-quiz-text.ts';
import { blanksOf, filledSentence, textAroundBlanks, TYPE_NAMES } from '../src/quiz/question.ts';
import { keyOf, spokenText } from '../src/voice/speech-text.ts';

export interface Sentence {
  key: string;
  text: string;
  /** The recording it goes in: "ui" is always loaded, the others belong to one lesson. */
  file: string;
}

const FIXED = [
  'In short',
  'An everyday example',
  'How it works',
  'When to use it',
  'Use it',
  'Avoid it',
  'What it costs',
  'Say it in the interview',
  'Short answer',
  'Go deeper',
  'Complete the sentence',
  'Try this one again',
  'True',
  'False',
  'On the left:',
  'On the right:',
  'The steps are:',
  'Your words are:',
  'You answered:',
  'Correct',
  'Here’s why.',
  'Not quite',
  'Some pairs didn’t match at first.',
  'You’ll see it again at the end of the quiz.',
  'Lessons to read again',
  'All correct.',
  'The quiz has 10 questions on the five lessons you just read. It takes about 5 minutes.',
  '10 questions, two for each lesson. Every answer is explained. If you miss one, it comes back at the end.',
  'The questions you missed are saved for review.',
  'Read the lessons below again, then retake the quiz.',
  'You’ll get different questions where possible.',
  'Good work.',
  'You know this level well.',
  'You know this whole path well.',
  'You’ve finished all three levels.',
  'One bigger quiz covers them all.',
  'You haven’t read these lessons yet.',
  'You can read them first or go straight to the quiz.',
  'You can read it first or go straight to the quiz.',
];

const MAX_OPTIONS = 6;
/** A review has as many questions as you missed, at most 10. */
const QUIZ_LENGTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20];

function answerSentences(question: Question): string[] {
  switch (question.type) {
    case 'choice':
      return [question.question, question.right, ...question.wrong];
    case 'pick':
      return [question.question, ...question.right, ...question.wrong];
    case 'order':
      return [question.question, ...question.steps];
    case 'type':
      return [question.question, question.accepted[0]];
    case 'match':
      return [question.question, ...question.pairs.flatMap(([left, right]) => [left, right, `${left}: ${right}`])];
    case 'fill': {
      const { sentence, extraWords } = question;
      const spoken = [textAroundBlanks(sentence).join(' blank '), filledSentence(sentence)];
      return [...spoken, ...blanksOf(sentence), ...extraWords];
    }
    case 'true-false':
      return [question.question];
  }
}

const questionSentences = (question: Question) => [
  question.setup,
  ...question.deeper.map(plainText),
  question.why,
  ...answerSentences(question),
];

const lessonSentences = (lesson: Lesson) => [
  lesson.summary,
  lesson.example,
  lesson.useWhen,
  lesson.avoidWhen,
  lesson.cost,
  ...lesson.steps,
  lesson.interviewLine,
  ...lesson.questions.flatMap(questionSentences),
];

const levelSentences = () =>
  LEVELS.flatMap(({ number, name, lessons }) => [
    `Level ${number} quiz: ${name}`,
    `Level ${number}: ${name}`,
    lessons.map((lesson) => lesson.name).join(', '),
    `You’ve reached the end of level ${number}`,
    `You’re ready for level ${number}.`,
  ]);

const bigQuizSentences = () =>
  BIG_QUIZZES.flatMap((quiz) => [
    quizTitle(quiz),
    aboutBigQuiz(quiz),
    ...(quiz.isFinal ? [] : [`You know ${quiz.name} well.`, `You’ve finished the ${quiz.name} levels.`]),
  ]);

const resultSentences = () =>
  QUIZ_LENGTHS.flatMap((count) =>
    Array.from({ length: count + 1 }, (_, right) => `${right} of ${count} right the first time`),
  );

function sentencesByFile(): [file: string, sentences: string[]][] {
  // The number in the file name is the lesson's id + 1
  const lessons = LEVELS.flatMap((level) => level.lessons).sort((first, second) => first.id - second.id);
  const options = Array.from({ length: MAX_OPTIONS }, (_, index) => `Option ${index + 1}:`);
  const names = lessons.flatMap(({ name }) => [name, `Next: ${name}`]);
  return [
    ['ui', [...FIXED, ...Object.values(TYPE_NAMES), ...options, ...names]],
    ['results', [...levelSentences(), ...bigQuizSentences(), ...resultSentences()]],
    ...lessons.map((lesson): [string, string[]] => [`lesson-${lesson.id + 1}`, lessonSentences(lesson)]),
  ];
}

/** Every sentence once. */
export function sentencesOfApp(): Sentence[] {
  const found = new Map<string, Sentence>();
  for (const [file, sentences] of sentencesByFile()) {
    for (const sentence of sentences) {
      const text = spokenText(sentence);
      const key = keyOf(text);
      if (!found.has(key)) found.set(key, { key, text, file });
    }
  }
  return [...found.values()];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify(sentencesOfApp()));
