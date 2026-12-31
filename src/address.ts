// The address of every screen, such as #/system-design/cdn/2. They stand behind a #, so every server gives them the same
// page, and an address without a file stays a 404: that is how account.ts notices that there is no API.
import { BIG_QUIZZES, LEVELS, PATHS, bigQuizById, levelById, levelOfLesson, projectOfLevel } from './content/index.ts';
import { LAST_LESSON_SCREEN } from './lesson-screens.ts';
import type { QuizKind } from './quiz/quiz.ts';

export type Target =
  | { view: 'start'; path: number }
  | { view: 'lesson'; lesson: number; screen: number }
  | { view: 'project'; level: number }
  | { view: 'sample'; path: number; sample: number }
  | { view: 'quiz' | 'result'; about: QuizKind; path: number };

/** "Node's event loop" is nodes-event-loop. */
const asWord = (name: string) =>
  name
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function quizAddress(about: QuizKind): string {
  if (about.kind === 'level') return `level-${levelById(about.id).number}/quiz`;
  if (about.kind === 'review') return 'review';
  if (about.kind === 'mixed') return 'mixed-test';
  const { isFinal, name } = bigQuizById(about.id);
  return `${isFinal ? 'final' : asWord(name)}/quiz`;
}

const at = (path: number, ...rest: (string | number)[]) => ['#', asWord(PATHS[path].name), ...rest].join('/');

export function addressOf(target: Target): string {
  switch (target.view) {
    case 'start':
      return at(target.path);
    case 'lesson': {
      const level = levelOfLesson(target.lesson);
      const name = level.lessons.find(({ id }) => id === target.lesson)?.name ?? '';
      return at(level.path, asWord(name), target.screen + 1);
    }
    case 'project': {
      const { path, number } = levelById(target.level);
      return at(path, `level-${number}`, 'project');
    }
    case 'sample':
      return at(target.path, 'samples', target.sample + 1);
    case 'quiz':
      return at(target.path, quizAddress(target.about));
    case 'result':
      return at(target.path, quizAddress(target.about), 'result');
  }
}

function targetsOfPath(path: number): Target[] {
  const levels = LEVELS.filter((level) => level.path === path);
  const quizzes: QuizKind[] = [
    ...levels.map(({ id }) => ({ kind: 'level', id }) as const),
    ...BIG_QUIZZES.filter((quiz) => quiz.path === path).map(({ id }) => ({ kind: 'big', id }) as const),
    { kind: 'review' },
    { kind: 'mixed' },
  ];
  const screens = Array.from({ length: LAST_LESSON_SCREEN + 1 }, (_, screen) => screen);
  return [
    { view: 'start', path },
    ...levels
      .flatMap((level) => level.lessons)
      .flatMap(({ id }) => screens.map((screen) => ({ view: 'lesson', lesson: id, screen }) as const)),
    ...levels.filter(({ id }) => projectOfLevel(id)).map(({ id }) => ({ view: 'project', level: id }) as const),
    ...(PATHS[path].samples ?? []).map((_, sample) => ({ view: 'sample', path, sample }) as const),
    ...quizzes.flatMap((about) => (['quiz', 'result'] as const).map((view) => ({ view, about, path }))),
  ];
}

let targets: Map<string, Target> | undefined;

/** undefined: there is no such screen. A lesson without a page is its first one. */
export function readAddress(address: string): Target | undefined {
  targets ??= new Map(PATHS.flatMap((_, path) => targetsOfPath(path)).map((target) => [addressOf(target), target]));
  const wanted = address.toLowerCase().replace(/\/$/, '');
  return targets.get(wanted) ?? targets.get(`${wanted}/1`);
}
