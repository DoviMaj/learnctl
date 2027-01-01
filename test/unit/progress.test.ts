import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS, lessonOfQuestion } from '../../src/content/index.ts';
import { fingerprint, mergeProgress } from '../../src/progress/merge.ts';
import { dayOf, daysInARow, missedInPath, nextStep } from '../../src/progress/status.ts';
import { EMPTY_PROGRESS, readProgress, type Progress } from '../../src/progress/types.ts';
import { afterQuiz, newQuiz } from '../../src/quiz/quiz.ts';

const progress = (change: Partial<Progress>): Progress => ({ ...EMPTY_PROGRESS, ...change });
const SCORE = { best: 7, times: 1 };
const idsOf = (level: number) => LEVELS[level].lessons.map(({ id }) => id);
const read = (ids: number[]) => Object.fromEntries(ids.map((id) => [id, 1 as const]));

test('two devices put together lose nothing, and the newer one decides the settings', () => {
  const mac = progress({
    readLessons: read([0, 1]),
    levelScores: { 0: { best: 9, times: 1 } },
    timesSeen: { '12-0': 3 },
    days: { '2026-12-29': 1 },
    missed: ['12-1'],
    voice: 'af_heart',
    savedAt: 10,
  });
  const phone = progress({
    readLessons: read([2]),
    levelScores: { 0: { best: 6, times: 4 }, 1: SCORE },
    timesSeen: { '12-0': 1, '12-1': 2 },
    days: { '2026-12-30': 2 },
    missed: ['12-2'],
    voice: 'am_michael',
    savedAt: 20,
  });
  const merged = mergeProgress(mac, phone);
  assert.deepEqual(merged.readLessons, read([0, 1, 2]));
  assert.deepEqual(merged.levelScores, { 0: { best: 9, times: 4 }, 1: SCORE });
  assert.deepEqual(merged.timesSeen, { '12-0': 3, '12-1': 2 });
  assert.deepEqual(merged.days, { '2026-12-29': 1, '2026-12-30': 2 });
  assert.deepEqual([merged.missed, merged.voice, merged.savedAt], [['12-2'], 'am_michael', 20]);
  assert.equal(fingerprint(mergeProgress(merged, phone)), fingerprint(merged), 'doing it again changes nothing');
});

test('the order of keys makes no difference to a fingerprint', () => {
  const first = progress({ readLessons: { 1: 1, 2: 1 }, savedAt: 1 });
  const second = { ...progress({ readLessons: { 2: 1, 1: 1 } }), voice: undefined };
  assert.equal(fingerprint(first), fingerprint({ ...second, savedAt: 1 }));
});

test('progress in the first form is read, and broken progress is empty', () => {
  const first = {
    read: { 0: 1 },
    V: { 0: SCORE },
    D: { 3: SCORE },
    seen: { '12-0': 1 },
    miss: ['12-0'],
    days: { '2026-12-30': 1 },
    p: 2,
    sound: true,
    rate: 1.4,
    voice: 'am_michael',
    ts: 7,
    xp: 50,
  };
  assert.deepEqual(readProgress(first), {
    readLessons: { 0: 1 },
    levelScores: { 0: SCORE },
    bigQuizScores: { 3: SCORE },
    projects: {},
    timesSeen: { '12-0': 1 },
    missed: ['12-0'],
    days: { '2026-12-30': 1 },
    path: 2,
    isSoundOn: true,
    readingRate: 1.4,
    voice: 'am_michael',
    savedAt: 7,
  });
  assert.deepEqual(readProgress(null), EMPTY_PROGRESS);
  assert.deepEqual(readProgress('broken'), EMPTY_PROGRESS);
  assert.deepEqual(readProgress(progress({ path: 1 })), progress({ path: 1 }));
});

test('the next step is a lesson, then its quiz, then the bigger quiz, then nothing', () => {
  assert.deepEqual(nextStep(EMPTY_PROGRESS), { lesson: idsOf(0)[0], level: LEVELS[0].id });
  assert.deepEqual(nextStep(progress({ readLessons: read(idsOf(0)) })), { levelQuiz: LEVELS[0].id });

  const inPath = LEVELS.filter((level) => level.path === 1);
  const readLessons = read(inPath.flatMap(({ lessons }) => lessons.map(({ id }) => id)));
  const levelScores = Object.fromEntries(inPath.map(({ id }) => [id, SCORE]));
  const allButFinal = progress({ path: 1, readLessons, levelScores });
  assert.deepEqual(nextStep(allButFinal), { bigQuiz: 3 });
  assert.equal(nextStep({ ...allButFinal, bigQuizScores: { 3: SCORE } }), null);
});

test('a path without a bigger quiz yet is done after its last level', () => {
  const inPath = LEVELS.filter(({ bigQuiz }) => bigQuiz === undefined);
  const [{ path }] = inPath;
  const readLessons = read(inPath.flatMap(({ lessons }) => lessons.map(({ id }) => id)));
  const levelScores = Object.fromEntries(inPath.map(({ id }) => [id, SCORE]));
  assert.deepEqual(nextStep(progress({ path, readLessons })), { levelQuiz: inPath[0].id });
  assert.equal(nextStep(progress({ path, readLessons, levelScores })), null);
  const quiz = newQuiz({ kind: 'level', id: inPath[inPath.length - 1].id }, EMPTY_PROGRESS);
  assert.equal(afterQuiz(quiz, progress({ path, levelScores })), null);
});

test('days in a row count to yesterday until today has a quiz', () => {
  const today = new Date(2026, 11, 30);
  assert.equal(dayOf(today), '2026-12-30');
  const days = { '2026-12-29': 1, '2026-12-28': 1, '2026-12-26': 1 };
  assert.equal(daysInARow(progress({ days }), today), 2);
  assert.equal(daysInARow(progress({ days: { ...days, '2026-12-30': 1 } }), today), 3);
  assert.equal(daysInARow(EMPTY_PROGRESS, today), 0);
});

test('review has only questions of the chosen path that still exist', () => {
  const [ofThisPath] = LEVELS[0].lessons[0].questions;
  const ofAnother = LEVELS.find(({ path }) => path === 1)?.lessons[0].questions[0].id ?? '';
  assert.deepEqual(missedInPath(progress({ missed: [ofThisPath.id, ofAnother, 'removed'] })), [ofThisPath.id]);
});

test('questions that moved to another lesson keep their place in someone’s progress', () => {
  // By lesson id, after the move of 2026-12-30
  const moved = { '1-7': 8, '5-7': 12, '10-6': 12, '10-7': 11, '11-2': 27 };
  for (const [id, lesson] of Object.entries(moved)) assert.equal(lessonOfQuestion(id).id, lesson);
  const missed = Object.keys(moved);
  const timesSeen = Object.fromEntries(missed.map((id) => [id, 2]));
  const saved = readProgress({ read: { 23: 1 }, seen: timesSeen, miss: missed, p: 0, ts: 1 });
  assert.deepEqual(missedInPath(saved), missed);
  assert.deepEqual(saved.timesSeen, timesSeen);
  assert.deepEqual(saved.readLessons, { 23: 1 });
});
