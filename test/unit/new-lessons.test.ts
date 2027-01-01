// What people keep when a path gets new levels and lessons. "Local AI" and lesson 436 came on 2026-12-30.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bigQuizLength } from '../../src/content/course-text.ts';
import { bigQuizById, lessonById, lessonOfQuestion, levelById, levelOfLesson } from '../../src/content/index.ts';
import { missedInPath, nextStep } from '../../src/progress/status.ts';
import { EMPTY_PROGRESS, readProgress, type Progress } from '../../src/progress/types.ts';
import { newQuiz, readQuiz } from '../../src/quiz/quiz.ts';
import { levelProgressOf } from '../../src/worlds/progress.ts';

const LLM_PATH = 2;
const FINAL_QUIZ = 4;
const UNDER_THE_HOOD = 19;
const LOCAL_AI = 45;
const MOVED_LESSON = 94;
const MOVED_QUESTIONS = ['18-16', '18-17', '18-18', '18-19'];
const NEW_LESSON = 436;
const OLD_LEVELS = [9, 10, 14, 11, 15, UNDER_THE_HOOD];
const OLD_LESSONS = [
  ...OLD_LEVELS.flatMap((id) => levelById(id).lessons.map((lesson) => lesson.id)).filter((id) => id !== NEW_LESSON),
  MOVED_LESSON,
];
const SCORE = { best: 8, times: 1 };

/** Somebody who had finished the whole LLM path before, as a browser or an account has it saved. */
const finishedBefore: Progress = readProgress(
  JSON.parse(
    JSON.stringify({
      ...EMPTY_PROGRESS,
      path: LLM_PATH,
      readLessons: Object.fromEntries(OLD_LESSONS.map((id) => [id, 1])),
      levelScores: Object.fromEntries(OLD_LEVELS.map((id) => [id, SCORE])),
      bigQuizScores: { [FINAL_QUIZ]: { best: 18, times: 1 } },
      projects: { [UNDER_THE_HOOD]: { isDone: true, changedAt: 1 } },
      timesSeen: Object.fromEntries(MOVED_QUESTIONS.map((id) => [id, 2])),
      missed: MOVED_QUESTIONS,
      savedAt: 1,
    }),
  ),
);
const pictureOf = (progress: Progress, id: number) =>
  levelProgressOf(progress, nextStep(progress)).find(({ level }) => level.id === id);

test('the moved lesson keeps its id and its questions, so it stays read', () => {
  assert.equal(OLD_LESSONS.length, 30);
  assert.equal(levelOfLesson(MOVED_LESSON).id, LOCAL_AI);
  assert.deepEqual(
    lessonById(MOVED_LESSON).questions.map(({ id }) => id),
    MOVED_QUESTIONS,
  );
  for (const id of MOVED_QUESTIONS) assert.equal(lessonOfQuestion(id).id, MOVED_LESSON);
  assert.deepEqual(missedInPath(finishedBefore), MOVED_QUESTIONS);
  assert.deepEqual(pictureOf(finishedBefore, LOCAL_AI)?.isRead, [true, false, false, false, false]);
});

test('a passed level stays learned and built, although it has a new lesson', () => {
  const level = pictureOf(finishedBefore, UNDER_THE_HOOD);
  assert.deepEqual([level?.state, level?.isBuilt], ['learned', true]);
  assert.deepEqual(level?.isRead, [true, true, true, true, false]);
  const failed = { ...finishedBefore, levelScores: { [UNDER_THE_HOOD]: { best: 6, times: 1 } } };
  assert.equal(pictureOf(failed, UNDER_THE_HOOD)?.state, 'begun');
});

test('a passed final quiz stays passed, with the same number of questions', () => {
  assert.equal(bigQuizLength(bigQuizById(FINAL_QUIZ)), 20);
  const { levels } = bigQuizById(FINAL_QUIZ);
  const levelScores = Object.fromEntries(levels.map(({ id }) => [id, SCORE]));
  const readLessons = Object.fromEntries(levels.flatMap(({ lessons }) => lessons.map(({ id }) => [id, 1 as const])));
  assert.equal(nextStep({ ...finishedBefore, levelScores, readLessons }), null, 'it isn’t asked for again');
});

test('the new lessons come next, and never an old one again', () => {
  const [, firstNew] = levelById(LOCAL_AI).lessons;
  assert.deepEqual(nextStep(finishedBefore), { lesson: firstNew.id, level: LOCAL_AI });
  const withoutFinal = { ...finishedBefore, bigQuizScores: {} };
  assert.deepEqual(nextStep(withoutFinal), { lesson: firstNew.id, level: LOCAL_AI });
});

test('a quiz that was saved before the move goes on', () => {
  const quiz = newQuiz({ kind: 'level', id: UNDER_THE_HOOD }, finishedBefore);
  const saved = { ...quiz, questions: ['18-0', ...MOVED_QUESTIONS], count: 5, position: 1 };
  assert.deepEqual(readQuiz(JSON.parse(JSON.stringify(saved))), saved);
});
