// Sentences that depend on how many levels and lessons there are. tools/sentences.ts has the ones that are read aloud.
import { levelsOfPath, PATHS, type BigQuiz } from './index.ts';
import type { Project } from './types.ts';

const MAX_BIG_QUIZ_LENGTH = 20;
const MAX_PER_LESSON = 2;
const COUNT_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

export const lessonsOfQuiz = (quiz: BigQuiz) => quiz.levels.flatMap((level) => level.lessons);

/**
 * Doesn't get shorter when a level is added, so a saved "best 18" never stands next to "of 15". With more lessons than
 * questions, some lessons are left out.
 */
export const bigQuizLength = (quiz: BigQuiz) =>
  Math.min(MAX_BIG_QUIZ_LENGTH, lessonsOfQuiz(quiz).length * MAX_PER_LESSON);

function shareOfQuestions(quiz: BigQuiz) {
  const questionCount = bigQuizLength(quiz);
  const lessonCount = lessonsOfQuiz(quiz).length;
  if (lessonCount > questionCount) return `${questionCount} questions from ${lessonCount} lessons`;
  if (lessonCount === questionCount) return `${questionCount} questions, one for each lesson`;
  if (lessonCount * MAX_PER_LESSON === questionCount) return `${questionCount} questions, two for each lesson`;
  return `${questionCount} questions, at least one for each lesson`;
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
  `${shareOfQuestions(quiz)}, in mixed order. It starts with questions you’ve seen least. It takes about ${Math.ceil(bigQuizLength(quiz) / 2)} minutes, and you can leave and come back.`;

export const shortAboutBigQuiz = (quiz: BigQuiz) =>
  quiz.isFinal ? shareOfQuestions(quiz) : `${shareOfQuestions(quiz)} in ${levelNumbers(quiz).toLowerCase()}`;

export function pathSummary(path: number) {
  const { about, finalQuiz, moreToCome, samples, sections } = PATHS[path];
  const levelCount = levelsOfPath(path).length;
  const count = COUNT_WORDS[levelCount] ?? String(levelCount);
  if (samples)
    return `${about} ${COUNT_WORDS[samples.length]} animations to look at so far. The lessons are on the way.`;
  if (finalQuiz) return `${about} ${count} levels with five lessons and a quiz each, then one quiz on everything.`;
  if (moreToCome && levelCount === 1) {
    return `${about} One level so far, with five lessons and a quiz. More levels are on the way.`;
  }
  if (moreToCome) {
    return `${about} ${count} levels so far, with five lessons and a quiz each. More levels are on the way.`;
  }
  const names = sections.map(({ name }) => name);
  return `${count} short levels. Read five lessons, then take one quiz on them. ${names.slice(0, -1).join(', ')} and ${names.at(-1)} each end with a bigger quiz.`;
}

export const hoursText = ({ hours }: Project) => `About ${hours} ${hours === 1 ? 'hour' : 'hours'}`;
