// Every path, level and lesson in the order they are shown.
// To add a path, make a folder like the others and name its path.ts at the end of PATHS: the chosen path is remembered
// by its place. PATH_ORDER says where people see it. To add a level, name it in a section of its path.ts: its id, not its place, is what progress remembers.
import { path as agenticCoding } from './agentic-coding/path.ts';
import { path as computerScience } from './computer-science/path.ts';
import { path as llms } from './llms/path.ts';
import { path as security } from './security/path.ts';
import { path as systemDesign } from './system-design/path.ts';
import type { AnimationSet, Lesson, Level, Path, Project, Question, Section } from './types.ts';

/** Saved progress and older versions of the app know a path by its place in here, so a new one always goes to the end. */
export const PATHS: Path[] = [systemDesign, security, llms, agenticCoding, computerScience];
/** The places of the paths, in the order in which people see them. */
export const PATH_ORDER = [computerScience, systemDesign, security, llms, agenticCoding].map((path) =>
  PATHS.indexOf(path),
);

export interface CourseLevel extends Level {
  /** The number people see: every path starts at 1. */
  number: number;
  path: number;
  section: Section['name'];
  /** The id of the bigger quiz that asks about it. undefined: its path isn't finished and has none yet. */
  bigQuiz?: number;
}

export interface BigQuiz {
  id: number;
  name: string;
  path: number;
  isFinal: boolean;
  levels: CourseLevel[];
}

function found<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`There is no ${what}`);
  return value;
}

export const LEVELS: CourseLevel[] = [];
export const BIG_QUIZZES: BigQuiz[] = [];

PATHS.forEach(({ sections, finalQuiz, moreToCome }, path) => {
  let number = 1;
  const addQuiz = (id: number, name: string): BigQuiz => {
    const quiz = { id, name, path, isFinal: finalQuiz !== undefined, levels: [] };
    BIG_QUIZZES.push(quiz);
    return quiz;
  };
  const pathQuiz = finalQuiz && addQuiz(finalQuiz.id, finalQuiz.name);
  for (const section of sections) {
    const hasNoQuizYet = moreToCome !== undefined && section.quizId === undefined;
    const sectionQuiz = () => addQuiz(found(section.quizId, `quiz for ${section.name}`), section.name);
    const quiz = pathQuiz ?? (hasNoQuizYet ? undefined : sectionQuiz());
    for (const level of section.levels) {
      const courseLevel = { ...level, number: number++, path, section: section.name, bigQuiz: quiz?.id };
      LEVELS.push(courseLevel);
      quiz?.levels.push(courseLevel);
    }
  }
});

const lessons = new Map<number, { lesson: Lesson; level: CourseLevel }>();
const questions = new Map<string, { question: Question; lesson: Lesson }>();
for (const level of LEVELS) {
  for (const lesson of level.lessons) {
    lessons.set(lesson.id, { lesson, level });
    for (const question of lesson.questions) questions.set(question.id, { question, lesson });
  }
}

export const levelById = (id: number) =>
  found(
    LEVELS.find((level) => level.id === id),
    `level ${id}`,
  );
export const bigQuizById = (id: number) =>
  found(
    BIG_QUIZZES.find((quiz) => quiz.id === id),
    `bigger quiz ${id}`,
  );
/** The bigger quiz that ends with this level. */
export function bigQuizAfter(level: CourseLevel): BigQuiz | undefined {
  const quiz = level.bigQuiz === undefined ? undefined : bigQuizById(level.bigQuiz);
  return quiz?.levels.at(-1)?.id === level.id ? quiz : undefined;
}
export const hasLesson = (id: number) => lessons.has(id);
export const hasQuestion = (id: string) => questions.has(id);
export const lessonById = (id: number) => found(lessons.get(id), `lesson ${id}`).lesson;
export const levelOfLesson = (id: number) => found(lessons.get(id), `lesson ${id}`).level;
export const questionById = (id: string) => found(questions.get(id), `question ${id}`).question;
export const lessonOfQuestion = (id: string) => found(questions.get(id), `question ${id}`).lesson;
export const pathOfQuestion = (id: string) => levelOfLesson(lessonOfQuestion(id).id).path;

export const levelsOfPath = (path: number) => LEVELS.filter((level) => level.path === path);
export const lessonsOfPath = (path: number) => levelsOfPath(path).flatMap((level) => level.lessons);

const projects: Record<number, Project> = Object.assign({}, ...PATHS.map((path) => path.projects));
export const PROJECT_LEVELS = Object.keys(projects).map(Number);
/** undefined: this level has none. */
export const projectOfLevel = (level: number): Project | undefined => projects[level];

const animations: AnimationSet = Object.assign({}, ...PATHS.map((path) => path.animations));
export const ANIMATION_NAMES = Object.keys(animations);
export const animationByName = (name: string) => found(animations[name], `animation ${name}`);
