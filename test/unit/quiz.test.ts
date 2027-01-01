import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIG_QUIZZES, LEVELS, lessonOfQuestion } from '../../src/content/index.ts';
import type { Question } from '../../src/content/types.ts';
import {
  answerGiven,
  answersAtOnce,
  canCheck,
  isAnswerRight,
  isCloseEnough,
  openQuestion,
  pickOption,
  takeBack,
  type OpenQuestion,
} from '../../src/quiz/question.ts';
import { afterQuiz, newQuiz, readQuiz, recordAnswer, recordResult, weakLessons } from '../../src/quiz/quiz.ts';
import { EMPTY_PROGRESS } from '../../src/progress/types.ts';

const questions = LEVELS.flatMap((level) => level.lessons).flatMap((lesson) => lesson.questions);
function open<Type extends Question['type']>(type: Type) {
  const question = questions.find((candidate) => candidate.type === type) as Extract<Question, { type: Type }>;
  return { question, state: openQuestion(question.id) };
}
const pickTexts = (state: OpenQuestion, texts: string[]) =>
  texts.reduce(
    (current, text) =>
      pickOption(
        current,
        current.options.findIndex((option) => option.text === text),
      ),
    state,
  );

test('a question with one answer is answered by giving it, and all others wait for Check', () => {
  const kinds = questions.map((question) => ({ question, isAtOnce: answersAtOnce(question) }));
  for (const { question, isAtOnce } of kinds) {
    const gaps = question.type === 'fill' ? question.sentence.split('{').length - 1 : undefined;
    assert.equal(isAtOnce, ['choice', 'true-false'].includes(question.type) || gaps === 1, question.id);
  }
});

test('one choice replaces the other, and only the right one is right', () => {
  const { question, state } = open('choice');
  assert.equal(canCheck(state), false);
  const wrong = pickTexts(state, [question.wrong[0]]);
  assert.equal(isAnswerRight(wrong), false);
  assert.equal(isAnswerRight(pickTexts(wrong, [question.right])), true);
});

test('all right answers and no other have to be picked', () => {
  const { question, state } = open('pick');
  const right = pickTexts(state, question.right);
  assert.equal(isAnswerRight(right), true);
  assert.equal(isAnswerRight(pickTexts(state, question.right.slice(1))), false);
  assert.equal(isAnswerRight(pickTexts(right, [question.wrong[0]])), false);
  assert.equal(
    isAnswerRight(pickTexts(right, [question.wrong[0], question.wrong[0]])),
    true,
    'a second click undoes it',
  );
});

test('steps never start in the right order, and can be taken back', () => {
  const { question, state } = open('order');
  for (let round = 0; round < 50; round++) {
    const shown = openQuestion(question.id).options.map(({ text }) => text);
    assert.notDeepEqual(shown, question.steps);
  }
  const placed = pickTexts(state, question.steps);
  assert.equal(canCheck(placed), true);
  assert.equal(isAnswerRight(placed), true);
  assert.equal(canCheck(takeBack(placed, 0)), false);
});

test('a word goes into the first empty blank', () => {
  const { question, state } = open('fill');
  const words = [...question.sentence.matchAll(/\{(.+?)\}/g)].map(([, word]) => word);
  const filled = pickTexts(state, words);
  assert.equal(isAnswerRight(filled), true);
  const reopened = takeBack(filled, 0);
  assert.equal(canCheck(reopened), false);
  assert.equal(isAnswerRight(pickTexts(reopened, [words[0]])), true);
});

test('one wrong pair is forgiven, two are not', () => {
  const { question, state } = open('match');
  const position = (side: 'left' | 'right', pair: number) =>
    state.options.findIndex((option) => option.side === side && option.pair === pair);
  const mistake = (current: OpenQuestion) => pickOption(pickOption(current, position('left', 0)), position('right', 1));
  const matchAll = (current: OpenQuestion) =>
    question.pairs.reduce(
      (now, _, pair) => pickOption(pickOption(now, position('right', pair)), position('left', pair)),
      current,
    );
  assert.equal(isAnswerRight(matchAll(state)), true);
  assert.equal(isAnswerRight(matchAll(mistake(state))), true);
  assert.equal(isAnswerRight(matchAll(mistake(mistake(state)))), false);
  assert.equal(canCheck(matchAll(state)), true);
});

test('a long word may have a typo, a short one may not', () => {
  assert.equal(isCloseEnough('Idempotancy', 'idempotency'), true);
  assert.equal(isCloseEnough(' idempotency! ', 'idempotency'), true);
  assert.equal(isCloseEnough('SSR', 'SSE'), false);
  assert.equal(isCloseEnough('sharing', 'sharding'), true);
  assert.equal(isCloseEnough('compound', 'geospatial'), false);
});

test('a level quiz has two questions for each lesson, and starts with what was seen least', () => {
  const [level] = LEVELS;
  const crowded = level.lessons.find((lesson) => lesson.questions.length > 2);
  const seen = crowded?.questions.slice(0, crowded.questions.length - 2).map(({ id }) => id) ?? [];
  const timesSeen = Object.fromEntries(seen.map((id) => [id, 1]));
  const quiz = newQuiz({ kind: 'level', id: level.id }, { ...EMPTY_PROGRESS, timesSeen });
  assert.equal(quiz.position, -1);
  assert.equal(new Set(quiz.questions).size, 10);
  for (const lesson of level.lessons) {
    assert.equal(quiz.questions.filter((id) => lessonOfQuestion(id) === lesson).length, 2);
  }
  assert.ok(seen.every((id) => !quiz.questions.includes(id)));
});

test('a bigger quiz has 20 different questions and leaves no lesson out if there is room', () => {
  for (const quiz of BIG_QUIZZES) {
    const { questions: asked } = newQuiz({ kind: 'big', id: quiz.id }, EMPTY_PROGRESS);
    assert.equal(asked.length, 20, quiz.name);
    assert.equal(new Set(asked).size, asked.length);
    const askedLessons = asked.map((id) => lessonOfQuestion(id).id);
    const lessonCount = quiz.levels.flatMap(({ lessons }) => lessons).length;
    assert.equal(new Set(askedLessons).size, Math.min(lessonCount, 20), quiz.name);
    for (const id of askedLessons) assert.ok(askedLessons.filter((other) => other === id).length <= 2);
  }
});

test('over several bigger quizzes, every lesson gets its turn', () => {
  for (const quiz of BIG_QUIZZES) {
    const lessons = quiz.levels.flatMap((level) => level.lessons);
    const timesAsked = new Map(lessons.map(({ id }) => [id, 0]));
    let progress = EMPTY_PROGRESS;
    for (let round = 0; round < 6; round++) {
      const timesSeen = { ...progress.timesSeen };
      for (const question of newQuiz({ kind: 'big', id: quiz.id }, progress).questions) {
        const lesson = lessonOfQuestion(question).id;
        timesSeen[question] = (timesSeen[question] ?? 0) + 1;
        timesAsked.set(lesson, (timesAsked.get(lesson) ?? 0) + 1);
      }
      progress = { ...progress, timesSeen };
    }
    const counts = [...timesAsked.values()];
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, `${quiz.name}: ${counts.join(' ')}`);
  }
});

test('a missed question comes back at the end and stays for review until it is right the first time', () => {
  const quiz = { ...newQuiz({ kind: 'level', id: 0 }, EMPTY_PROGRESS), position: 0 };
  const [id] = quiz.questions;
  const missed = recordAnswer(quiz, EMPTY_PROGRESS, false);
  assert.equal(missed.quiz.questions.at(-1), id);
  assert.deepEqual([missed.quiz.missed, missed.progress.missed], [[id], [id]]);
  assert.deepEqual(weakLessons(missed.quiz), [lessonOfQuestion(id)]);

  const progress = { ...EMPTY_PROGRESS, ...missed.progress };
  const repeated = recordAnswer({ ...missed.quiz, position: quiz.count }, progress, true);
  assert.deepEqual(repeated.progress.missed, [id], 'right after seeing the answer is not enough');
  const later = recordAnswer({ ...quiz, position: 0 }, progress, true);
  assert.deepEqual(later.progress.missed, []);
});

test('the best score stays, and the bigger quiz follows once its levels are done', () => {
  const { levels, id: bigQuiz } = BIG_QUIZZES[0];
  const last = levels[levels.length - 1];
  const about = { kind: 'level', id: last.id } as const;
  const quiz = { ...newQuiz(about, EMPTY_PROGRESS), missed: ['one', 'two'] };
  const levelScores = Object.fromEntries(levels.map(({ id }) => [id, { best: 9, times: 1 }]));
  const progress = { ...EMPTY_PROGRESS, levelScores };
  assert.deepEqual(recordResult(quiz, progress).levelScores?.[last.id], { best: 9, times: 2 });
  assert.deepEqual(afterQuiz(quiz, progress), { bigQuiz });
  const next = LEVELS[LEVELS.indexOf(last) + 1];
  assert.deepEqual(afterQuiz(quiz, { ...progress, bigQuizScores: { [bigQuiz]: { best: 1, times: 1 } } }), {
    level: next.id,
    lesson: next.lessons[0].id,
  });
});

test('a saved quiz is only used when all its questions still exist', () => {
  const quiz = newQuiz({ kind: 'mixed' }, EMPTY_PROGRESS);
  assert.deepEqual(readQuiz(JSON.parse(JSON.stringify(quiz))), quiz);
  assert.equal(readQuiz({ ...quiz, questions: ['removed'] }), null);
  assert.equal(readQuiz(null), null);
  assert.equal(readQuiz({ kind: 'level', q: ['12-0'] }), null);
});

test('a wrong order is shown next to the right one, in the order it was given', () => {
  const { question, state } = open('order');
  const given = question.steps.toReversed();
  assert.deepEqual(answerGiven(pickTexts(state, given)), given);
});
