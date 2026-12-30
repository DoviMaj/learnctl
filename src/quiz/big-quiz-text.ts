import type { BigQuiz } from '../content/index.ts';

export const aboutBigQuiz = ({ questionCount, isFinal }: BigQuiz) =>
  `${questionCount} questions, ${isFinal ? 'one' : 'two'} for each lesson, in mixed order. It starts with questions you’ve seen least. It takes about ${isFinal ? 8 : 10} minutes, and you can leave and come back.`;
