// Every sentence the app can read aloud, taken from the content itself, so a changed lesson is found by itself.
// tools/record.py records them. test/browser/app.test.ts checks that no screen says anything else.
import { fileURLToPath } from 'node:url';
import {
  ANIMATION_NAMES,
  BIG_QUIZZES,
  LEVELS,
  PROJECT_LEVELS,
  animationByName,
  projectOfLevel,
} from '../src/content/index.ts';
import { aboutBigQuiz, bigQuizLength, hoursText, quizTitle } from '../src/content/course-text.ts';
import { plainText } from '../src/content/plain-text.ts';
import type { Guess, Lesson, Question } from '../src/content/types.ts';
import { blanksOf, filledSentence, openQuestion, textAroundBlanks, TYPE_NAMES } from '../src/quiz/question.ts';
import { MIXED_LENGTH, REVIEW_LENGTH } from '../src/quiz/quiz.ts';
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
  'In your code',
  'Look out for it',
  'Don’t worry about it',
  'What goes wrong',
  'Why it matters',
  'Take a guess',
  'The answer',
  'What you build',
  'What you need',
  'Time',
  'Step by step',
  'Done when',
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
  'You’ve finished every level of this path.',
  'One bigger quiz covers them all.',
  'You haven’t read these lessons yet.',
  'You can read them first or go straight to the quiz.',
  'You can read it first or go straight to the quiz.',
];

/** The longest review and the mixed test. The other quizzes are as long as the content makes them. */
const QUIZ_LENGTHS = [REVIEW_LENGTH, MIXED_LENGTH, ...BIG_QUIZZES.map((quiz) => bigQuizLength(quiz))];
/** A review has as many questions as were missed. */
const resultLengths = () =>
  new Set([...Array.from({ length: REVIEW_LENGTH }, (_, index) => index + 1), ...QUIZ_LENGTHS]);

const LESSONS = LEVELS.flatMap((level) => level.lessons).toSorted((first, second) => first.id - second.id);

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

/** The lesson that shows an animation, or else the first one with a question that does. */
const ownerOf = (animation: string) =>
  LESSONS.find((lesson) => lesson.animation === animation) ??
  LESSONS.find((lesson) => lesson.questions.some((question) => question.animation === animation));

const captionsOfLesson = (lesson: Lesson) =>
  ANIMATION_NAMES.filter((name) => ownerOf(name) === lesson)
    .flatMap((name) => animationByName(name).frames)
    .map(({ caption }) => caption);

const projectSentences = () =>
  PROJECT_LEVELS.flatMap((level) => {
    const project = projectOfLevel(level);
    if (!project) return [];
    const { title, goal, needs, steps, doneWhen } = project;
    return [title, goal, needs, hoursText(project), ...steps, doneWhen];
  });

const guessSentences = (guess?: Guess) => (guess ? [guess.question, guess.right, ...guess.wrong, guess.why] : []);

const lessonSentences = (lesson: Lesson) => [
  lesson.summary,
  lesson.example,
  lesson.useWhen,
  lesson.avoidWhen,
  lesson.cost,
  ...lesson.steps,
  lesson.interviewLine ?? lesson.whyItMatters ?? '',
  ...guessSentences(lesson.opening),
  ...guessSentences(lesson.whatNext),
  ...lesson.questions.flatMap(questionSentences),
  ...captionsOfLesson(lesson),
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
  [...resultLengths()].flatMap((count) =>
    Array.from({ length: count + 1 }, (_, right) => `${right} of ${count} right the first time`),
  );

/** Answers that are read as "Option 1:" and so on. */
const mostOptions = () =>
  Math.max(
    ...LEVELS.flatMap((level) => level.lessons)
      .flatMap((lesson) => lesson.questions)
      .filter(({ type }) => type === 'choice' || type === 'pick')
      .map((question) => openQuestion(question.id).options.length),
  );

function sentencesByFile(): [file: string, sentences: string[]][] {
  const options = Array.from({ length: mostOptions() }, (_, index) => `Option ${index + 1}:`);
  const names = LESSONS.flatMap(({ name }) => [name, `Next: ${name}`]);
  return [
    ['ui', [...FIXED, ...Object.values(TYPE_NAMES), ...options, ...names]],
    ['results', [...levelSentences(), ...bigQuizSentences(), ...resultSentences()]],
    ['projects', projectSentences()],
    // The number in the file name is the lesson's id + 1
    ...LESSONS.map((lesson): [string, string[]] => [`lesson-${lesson.id + 1}`, lessonSentences(lesson)]),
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
