import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  ANIMATION_NAMES,
  BIG_QUIZZES,
  LEVELS,
  PATHS,
  PATH_ORDER,
  animationByName,
  levelById,
  levelOfLesson,
  projectOfLevel,
} from '../../src/content/index.ts';
import { aboutBigQuiz, bigQuizLength, levelNumbers, pathSummary } from '../../src/content/course-text.ts';
import { asSentence } from '../../src/content/plain-text.ts';
import type { Question } from '../../src/content/types.ts';
import { readPlace } from '../../src/motion/stage.ts';
import { blanksOf, openQuestion } from '../../src/quiz/question.ts';
import { sentencesOfApp } from '../../tools/sentences.ts';

const lessons = LEVELS.flatMap((level) => level.lessons);
const questions = lessons.flatMap((lesson) => lesson.questions);
const repeated = <T>(values: T[]) => values.filter((value, index) => values.indexOf(value) !== index);

test('every id is used once, because saved progress points to it', () => {
  assert.deepEqual(repeated(LEVELS.map(({ id }) => id)), []);
  assert.deepEqual(repeated(BIG_QUIZZES.map(({ id }) => id)), []);
  assert.deepEqual(repeated(lessons.map(({ id }) => id)), []);
  assert.deepEqual(repeated(questions.map(({ id }) => id)), []);
});

const idOf = (name: string) => LEVELS.find((level) => level.name === name)?.id;

test('levels and bigger quizzes keep the ids that people’s progress has', () => {
  assert.deepEqual([idOf('The basics'), idOf('Running it for real'), idOf('How LLMs work')], [0, 5, 9]);
  const quizzes = BIG_QUIZZES.map(({ id, name }) => `${id} ${name}`);
  for (const quiz of ['0 Easy', '1 Medium', '2 Hard', '3 Cybersecurity', '4 LLM'])
    assert.ok(quizzes.includes(quiz), quiz);
  // Progress remembers the chosen path by its place
  assert.deepEqual(
    PATHS.slice(0, 3).map(({ name }) => name),
    ['System design', 'Cybersecurity', 'LLMs'],
  );
});

test('system design levels go from Easy to Hard, and are numbered in that order', () => {
  const levels = LEVELS.filter(({ path }) => path === 0).map(
    ({ number, id, section }) => `${number}: ${id} ${section}`,
  );
  const [easy, medium, hard] = [
    [0, 1],
    [2, 3, 16],
    [4, 5, 17, 18],
  ];
  const sections = [easy.map((id) => `${id} Easy`), medium.map((id) => `${id} Medium`), hard.map((id) => `${id} Hard`)];
  assert.deepEqual(
    levels,
    sections.flat().map((level, index) => `${index + 1}: ${level}`),
  );
});

test('every level has five lessons, and every lesson enough questions for its quiz', () => {
  for (const { name, lessons: inLevel } of LEVELS) assert.equal(inLevel.length, 5, name);
  for (const { name, questions: about } of lessons) assert.ok(about.length >= 2, `${name} has ${about.length}`);
});

/** What every lesson has, in every path. AGENTS.md says how long each part usually is. */
const LESSON_PARTS = [
  ['id', 'name', 'summary', 'example', 'diagram', 'steps'],
  ['useWhen', 'avoidWhen', 'cost', 'remember', 'questions'],
].flat();
/** An animation takes the place of the diagram, and says some of the steps. */
const ANIMATION_PARTS = ['animation', 'stepsInAnimation'];
/** Older levels have two to ten questions for each lesson. */
const LAST_LEVEL_BEFORE_THE_STANDARD = 19;

test('every lesson in every path has the same parts, and nothing else', () => {
  for (const lesson of lessons) {
    const parts = Object.keys(lesson).filter((part) => !ANIMATION_PARTS.includes(part));
    assert.deepEqual(parts.toSorted(), LESSON_PARTS.toSorted(), lesson.name);
    const { id: _, questions: about, steps, ...texts } = lesson;
    for (const [part, text] of Object.entries(texts)) assert.ok(text.length > 0, `${lesson.name}: ${part} is empty`);
    assert.ok(steps.length >= 4, `${lesson.name} has ${steps.length} steps`);
    if (levelOfLesson(lesson.id).id > LAST_LEVEL_BEFORE_THE_STANDARD) assert.equal(about.length, 4, lesson.name);
  }
});

test('every named animation exists, only names its own nodes and rows, and is used', () => {
  const samples = PATHS.flatMap((path) => path.samples ?? []);
  const named = [...lessons, ...questions, ...samples].flatMap(({ animation }) => animation ?? []);
  for (const name of named) {
    const { nodes, model, rows = model?.rows, frames } = animationByName(name);
    for (const { moves, states, rows: changes = {}, appear = [], vanish = [] } of frames) {
      for (const node of Object.keys(states)) assert.ok(nodes[node], `${name} has no node ${node}`);
      for (const row of Object.keys(changes)) assert.ok(rows?.[row], `${name} has no row ${row}`);
      for (const place of [...moves.flatMap(({ from, to }) => [from, to]), ...appear, ...vanish]) {
        const { name: box, cell = 0 } = readPlace(place);
        assert.ok(nodes[box] || cell < (rows?.[box]?.cells.length ?? 0), `${name} has no place ${place}`);
      }
    }
  }
  assert.deepEqual(
    ANIMATION_NAMES.filter((name) => !named.includes(name)),
    [],
  );
});

test('a path keeps the number that saved progress has for it, and people see each path once', () => {
  const names = PATHS.map(({ name }) => name);
  assert.deepEqual(names, ['System design', 'Cybersecurity', 'LLMs', 'Agentic coding', 'Computer science']);
  assert.deepEqual(
    PATH_ORDER.map((path) => names[path]),
    ['Computer science', 'System design', 'Cybersecurity', 'LLMs', 'Agentic coding'],
  );
});

test('a path has levels or samples, and says so if it isn’t finished', () => {
  for (const { name, sections, samples, moreToCome } of PATHS) {
    assert.equal(sections.length === 0, samples !== undefined, name);
    if (samples) assert.ok(moreToCome, name);
  }
});

test('only a path that isn’t finished may have levels without a bigger quiz', () => {
  for (const { name, path, bigQuiz } of LEVELS) assert.ok(bigQuiz !== undefined || PATHS[path].moreToCome, name);
});

test('no path takes the name of an animation or the level of a project from another one', () => {
  assert.deepEqual(repeated(PATHS.flatMap(({ animations }) => Object.keys(animations))), []);
  for (const [path, { projects }] of PATHS.entries()) {
    for (const level of Object.keys(projects)) assert.equal(levelById(Number(level)).path, path, `project ${level}`);
  }
  assert.deepEqual(
    LEVELS.filter(({ id }) => !projectOfLevel(id)).map(({ name }) => name),
    [],
  );
});

function problemIn(question: Question): string | undefined {
  const { options } = openQuestion(question.id);
  // A pair may repeat on the other side, never on its own
  const texts = options.map(({ text, side }) => `${side}: ${text}`);
  if (repeated(texts).length > 0) return `has the option ${repeated(texts)[0]} twice`;
  if (options.length > 10) return 'has more options than there are number keys';
  if (question.type === 'fill' && blanksOf(question.sentence).length === 0) return 'has no blank';
  if (question.type === 'type' && question.accepted.length === 0) return 'accepts nothing';
  if (question.deeper.length === 0) return 'has nothing under "Go deeper"';
  return undefined;
}

test('every question can be answered', () => {
  const problems = questions.flatMap((question) => {
    const problem = problemIn(question);
    return problem ? [`${question.id} ${problem}`] : [];
  });
  assert.deepEqual(problems, []);
});

test('a lesson name that is a question gets no full stop', () => {
  assert.equal(asSentence('Tool use'), 'Tool use.');
  assert.equal(asSentence('One agent or helpers?'), 'One agent or helpers?');
});

test('texts have no HTML and no marks left open', () => {
  const texts = JSON.stringify(LEVELS);
  assert.doesNotMatch(texts, /<\/?(b|code|i|p|br)>|&(lt|gt|amp);/);
  for (const { id, deeper } of questions) {
    for (const paragraph of deeper) assert.equal(paragraph.split('**').length % 2, 1, `${id}: ${paragraph}`);
  }
});

test('the texts about a quiz follow the number of lessons', () => {
  const quiz = { id: 99, name: 'Test', path: 1, isFinal: true, levels: LEVELS.slice(0, 5) };
  assert.equal(bigQuizLength(quiz), 20);
  assert.match(aboutBigQuiz(quiz), /^20 questions from 25 lessons, .* about 10 minutes/);
  assert.match(aboutBigQuiz({ ...quiz, levels: LEVELS.slice(0, 3) }), /^20 questions, at least one for each lesson/);
  assert.match(aboutBigQuiz({ ...quiz, levels: LEVELS.slice(0, 4) }), /^20 questions, one for each lesson/);
  assert.match(aboutBigQuiz({ ...quiz, levels: LEVELS.slice(0, 2) }), /^20 questions, two for each lesson/);
  assert.equal(levelNumbers({ ...quiz, levels: LEVELS.slice(0, 3) }), 'Levels 1, 2 and 3');
  const unfinished = PATHS.findIndex(({ name }) => name === 'Agentic coding');
  assert.match(
    pathSummary(unfinished),
    /Three levels so far, with five lessons and a quiz each\. More levels are on the way\.$/,
  );
  for (const path of PATHS.keys()) assert.match(pathSummary(path), /^[A-Z].*\.$/);
});

/** What only somebody who prepares for an interview needs. Commands to an AI model, such as "Say what you want", are fine. */
const INTERVIEW_WORDS = /interview|out loud|impress|strong answer|mention it/i;

test('no text coaches people for an interview', () => {
  const texts = [
    ...sentencesOfApp().map(({ text }) => text),
    ...JSON.stringify([PATHS, LEVELS]).split('"'),
    ...PATHS.map((_, path) => pathSummary(path)),
  ];
  assert.deepEqual(
    texts.filter((text) => INTERVIEW_WORDS.test(text)),
    [],
  );
});

test('the line to remember speaks to the reader, and isn’t a sentence to recite', () => {
  for (const { name, remember } of lessons) {
    assert.doesNotMatch(remember, /[“”]|\b(I|I’\w+|my)\b/, name);
    assert.ok(remember.split(' ').length <= 25, `${name}: ${remember}`);
  }
});

test('the recorder gets every sentence once', () => {
  const sentences = sentencesOfApp();
  assert.deepEqual(repeated(sentences.map(({ key }) => key)), []);
  assert.ok(sentences.every(({ text }) => text.length > 1));
});
