// Every path, level and lesson in the order they are shown.
// Add a level by importing it here and naming it in a section: its id, not its place, is what progress remembers.
// The chosen path is remembered by its place, so add a new path at the end.
import { animations as llmAnimations } from './llms/animations.ts';
import { level as howLlmsWork } from './llms/1-how-llms-work.ts';
import { level as buildingWithLlms } from './llms/2-building-with-llms.ts';
import { level as llmsInProduction } from './llms/3-llms-in-production.ts';
import { level as everydayLlmChoices } from './llms/4-everyday-llm-choices.ts';
import { level as advancedLlmSystems } from './llms/5-advanced-llm-systems.ts';
import { animations as underTheHoodAnimations } from './llms/6-animations.ts';
import { level as underTheHood } from './llms/6-under-the-hood.ts';
import { projects as llmProjects } from './llms/projects.ts';
import { animations as securityAnimations } from './security/animations.ts';
import { projects as securityProjects } from './security/projects.ts';
import { level as basicsOfSecurity } from './security/1-the-basics-of-security.ts';
import { level as attacksOnWebApps } from './security/2-attacks-on-web-apps.ts';
import { level as protectingAWholeSystem } from './security/3-protecting-a-whole-system.ts';
import { level as loginsAndSafeInput } from './security/4-logins-and-safe-input.ts';
import { level as buildingSafeFeatures } from './security/5-building-safe-features.ts';
import { animations as systemDesignAnimations } from './system-design/animations.ts';
import { level as theBasics } from './system-design/1-the-basics.ts';
import { level as servingMorePeople } from './system-design/2-serving-more-people.ts';
import { level as correctAndSafe } from './system-design/3-correct-and-safe.ts';
import { level as liveFastAndShared } from './system-design/4-live-fast-and-shared.ts';
import { level as acrossManySystems } from './system-design/5-across-many-systems.ts';
import { level as runningItForReal } from './system-design/6-running-it-for-real.ts';
import { level as everydayChoices } from './system-design/7-everyday-choices.ts';
import { level as deeperIntoData } from './system-design/8-deeper-into-data.ts';
import { level as stayingReliable } from './system-design/9-staying-reliable.ts';
import { projects as systemDesignProjects } from './system-design/projects.ts';
import type { AnimationSet, Lesson, Level, Project, Question } from './types.ts';

interface Section {
  name: 'Easy' | 'Medium' | 'Hard';
  summary: string;
  levels: Level[];
  /** The bigger quiz after this section. Never change or reuse an id. */
  quizId?: number;
}

export interface Path {
  name: string;
  title: string;
  /** What it is about. pathSummary() adds how it is built. */
  about?: string;
  sections: Section[];
  /** One quiz on the whole path. Without it, every section ends with a bigger quiz. Never change or reuse an id. */
  finalQuiz?: { id: number; name: string };
}

export const PATHS: Path[] = [
  {
    name: 'System design',
    title: 'System design path',
    sections: [
      {
        name: 'Easy',
        summary: 'The parts that appear in every design.',
        levels: [theBasics, servingMorePeople],
        quizId: 0,
      },
      {
        name: 'Medium',
        summary: 'The tools that answer most interview questions.',
        levels: [correctAndSafe, liveFastAndShared],
        quizId: 1,
      },
      {
        name: 'Hard',
        summary: 'Depth, for when the rest feels comfortable.',
        levels: [acrossManySystems, runningItForReal, everydayChoices, deeperIntoData, stayingReliable],
        quizId: 2,
      },
    ],
  },
  {
    name: 'Cybersecurity',
    title: 'Cybersecurity path',
    about: 'How attacks work and how you stop them.',
    sections: [
      { name: 'Easy', summary: 'What everyone who builds software should know.', levels: [basicsOfSecurity] },
      {
        name: 'Medium',
        summary: 'The attacks you’ll meet in web apps, and how to stop them.',
        levels: [attacksOnWebApps, loginsAndSafeInput],
      },
      {
        name: 'Hard',
        summary: 'Protecting a whole company, and reacting when something goes wrong.',
        levels: [protectingAWholeSystem, buildingSafeFeatures],
      },
    ],
    finalQuiz: { id: 3, name: 'Cybersecurity' },
  },
  {
    name: 'LLMs',
    title: 'LLM path',
    about: 'How AI language models work and how to build with them.',
    sections: [
      { name: 'Easy', summary: 'What’s inside, without any math.', levels: [howLlmsWork] },
      {
        name: 'Medium',
        summary: 'The building blocks of most AI features.',
        levels: [buildingWithLlms, everydayLlmChoices],
      },
      {
        name: 'Hard',
        summary: 'What changes when real people use it.',
        levels: [llmsInProduction, advancedLlmSystems, underTheHood],
      },
    ],
    finalQuiz: { id: 4, name: 'LLM' },
  },
];

export interface CourseLevel extends Level {
  /** The number people see: every path starts at 1. */
  number: number;
  path: number;
  section: Section['name'];
  /** The id of the bigger quiz that asks about it. */
  bigQuiz: number;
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

PATHS.forEach(({ sections, finalQuiz }, path) => {
  let number = 1;
  const addQuiz = (id: number, name: string): BigQuiz => {
    const quiz = { id, name, path, isFinal: finalQuiz !== undefined, levels: [] };
    BIG_QUIZZES.push(quiz);
    return quiz;
  };
  const pathQuiz = finalQuiz && addQuiz(finalQuiz.id, finalQuiz.name);
  for (const section of sections) {
    const quiz = pathQuiz ?? addQuiz(found(section.quizId, `quiz for ${section.name}`), section.name);
    for (const level of section.levels) {
      const courseLevel = { ...level, number: number++, path, section: section.name, bigQuiz: quiz.id };
      LEVELS.push(courseLevel);
      quiz.levels.push(courseLevel);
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
export const hasLesson = (id: number) => lessons.has(id);
export const hasQuestion = (id: string) => questions.has(id);
export const lessonById = (id: number) => found(lessons.get(id), `lesson ${id}`).lesson;
export const levelOfLesson = (id: number) => found(lessons.get(id), `lesson ${id}`).level;
export const questionById = (id: string) => found(questions.get(id), `question ${id}`).question;
export const lessonOfQuestion = (id: string) => found(questions.get(id), `question ${id}`).lesson;
export const pathOfQuestion = (id: string) => levelOfLesson(lessonOfQuestion(id).id).path;

export const levelsOfPath = (path: number) => LEVELS.filter((level) => level.path === path);
export const lessonsOfPath = (path: number) => levelsOfPath(path).flatMap((level) => level.lessons);

const projects: Record<number, Project> = { ...systemDesignProjects, ...securityProjects, ...llmProjects };
export const PROJECT_LEVELS = Object.keys(projects).map(Number);
/** undefined: this level has none. */
export const projectOfLevel = (level: number): Project | undefined => projects[level];

const animations: AnimationSet = {
  ...systemDesignAnimations,
  ...securityAnimations,
  ...llmAnimations,
  ...underTheHoodAnimations,
};
export const ANIMATION_NAMES = Object.keys(animations);
export const animationByName = (name: string) => found(animations[name], `animation ${name}`);
