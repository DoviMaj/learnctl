// Sentences that depend on how many levels and lessons there are. tools/sentences.ts has the ones that are read aloud.
import { levelsOfPath, PATHS, type BigQuiz } from './index.ts';
import type { Project } from './types.ts';

const MAX_BIG_QUIZ_LENGTH = 20;
const COUNT_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

export const lessonsOfQuiz = (quiz: BigQuiz) => quiz.levels.flatMap((level) => level.lessons);

/** Two questions for each lesson if that fits, else one. With more lessons than questions, some lessons are left out. */
export function bigQuizLength(quiz: BigQuiz) {
  const lessonCount = lessonsOfQuiz(quiz).length;
  const questionsPerLesson = lessonCount * 2 <= MAX_BIG_QUIZ_LENGTH ? 2 : 1;
  return { questionsPerLesson, questionCount: Math.min(MAX_BIG_QUIZ_LENGTH, lessonCount * questionsPerLesson) };
}

function shareOfQuestions(quiz: BigQuiz) {
  const { questionsPerLesson, questionCount } = bigQuizLength(quiz);
  const lessonCount = lessonsOfQuiz(quiz).length;
  if (lessonCount > questionCount) return `${questionCount} questions from ${lessonCount} lessons`;
  return `${questionCount} questions, ${questionsPerLesson === 1 ? 'one' : 'two'} for each lesson`;
}

/** "Levels 1, 2 and 3" */
export function levelNumbers({ levels }: BigQuiz) {
  const numbers = levels.map(({ number }) => number);
  return numbers.length === 1
    ? `Level ${numbers[0]}`
    : `Levels ${numbers.slice(0, -1).join(', ')} and ${numbers.at(-1)}`;
}

export const quizTitle = (quiz: BigQuiz) =>
  quiz.isFinal ? `Final quiz: the whole ${PATHS[quiz.path].title}` : `${quiz.name} quiz: everything in ${quiz.name}`;

export const aboutBigQuiz = (quiz: BigQuiz) =>
  `${shareOfQuestions(quiz)}, in mixed order. It starts with questions you’ve seen least. It takes about ${Math.ceil(bigQuizLength(quiz).questionCount / 2)} minutes, and you can leave and come back.`;

export const shortAboutBigQuiz = (quiz: BigQuiz) =>
  quiz.isFinal ? shareOfQuestions(quiz) : `${shareOfQuestions(quiz)} in ${levelNumbers(quiz).toLowerCase()}`;

export function pathSummary(path: number) {
  const { about, finalQuiz, sections } = PATHS[path];
  const levelCount = levelsOfPath(path).length;
  const count = COUNT_WORDS[levelCount] ?? String(levelCount);
  if (finalQuiz) return `${about} ${count} levels with five lessons and a quiz each, then one quiz on everything.`;
  const names = sections.map(({ name }) => name);
  return `${count} short levels. Read five lessons, then take one quiz on them. ${names.slice(0, -1).join(', ')} and ${names.at(-1)} each end with a bigger quiz.`;
}

export const hoursText = ({ hours }: Project) => `About ${hours} ${hours === 1 ? 'hour' : 'hours'}`;
