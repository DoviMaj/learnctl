// Every path, level and lesson in the order they are shown.
// The order of the levels and of the bigger quizzes is saved in people's progress: add new ones at the end.
import { animations as llmAnimations } from './llms/animations.ts';
import { level as howLlmsWork } from './llms/1-how-llms-work.ts';
import { level as buildingWithLlms } from './llms/2-building-with-llms.ts';
import { level as llmsInProduction } from './llms/3-llms-in-production.ts';
import { animations as securityAnimations } from './security/animations.ts';
import { level as basicsOfSecurity } from './security/1-the-basics-of-security.ts';
import { level as attacksOnWebApps } from './security/2-attacks-on-web-apps.ts';
import { level as protectingAWholeSystem } from './security/3-protecting-a-whole-system.ts';
import { animations as systemDesignAnimations } from './system-design/animations.ts';
import { level as theBasics } from './system-design/1-the-basics.ts';
import { level as servingMorePeople } from './system-design/2-serving-more-people.ts';
import { level as correctAndSafe } from './system-design/3-correct-and-safe.ts';
import { level as liveFastAndShared } from './system-design/4-live-fast-and-shared.ts';
import { level as acrossManySystems } from './system-design/5-across-many-systems.ts';
import { level as runningItForReal } from './system-design/6-running-it-for-real.ts';
import type { AnimationSet, Lesson, Level, Question } from './types.ts';

interface Section {
  name: 'Easy' | 'Medium' | 'Hard';
  summary: string;
  levels: Level[];
}

export interface Path {
  name: string;
  title: string;
  summary: string;
  sections: Section[];
  /** One quiz on the whole path. Without it, every section ends with a bigger quiz. */
  finalQuizName?: string;
}

export const PATHS: Path[] = [
  {
    name: 'System design',
    title: 'System design path',
    summary:
      'Six short levels. Read five lessons, then take one quiz on them. Easy, Medium and Hard each end with a bigger quiz.',
    sections: [
      { name: 'Easy', summary: 'The parts that appear in every design.', levels: [theBasics, servingMorePeople] },
      {
        name: 'Medium',
        summary: 'The tools that answer most interview questions.',
        levels: [correctAndSafe, liveFastAndShared],
      },
      {
        name: 'Hard',
        summary: 'Depth, for when the rest feels comfortable.',
        levels: [acrossManySystems, runningItForReal],
      },
    ],
  },
  {
    name: 'Cybersecurity',
    title: 'Cybersecurity path',
    summary:
      'How attacks work and how you stop them. Three levels with five lessons and a quiz each, then one quiz on everything.',
    sections: [
      { name: 'Easy', summary: 'What everyone who builds software should know.', levels: [basicsOfSecurity] },
      {
        name: 'Medium',
        summary: 'The attacks you’ll meet in web apps, and how to stop them.',
        levels: [attacksOnWebApps],
      },
      {
        name: 'Hard',
        summary: 'Protecting a whole company, and reacting when something goes wrong.',
        levels: [protectingAWholeSystem],
      },
    ],
    finalQuizName: 'Cybersecurity',
  },
  {
    name: 'LLMs',
    title: 'LLM path',
    summary:
      'How AI language models work and how to build with them. Three levels with five lessons and a quiz each, then one quiz on everything.',
    sections: [
      { name: 'Easy', summary: 'What’s inside, without any math.', levels: [howLlmsWork] },
      { name: 'Medium', summary: 'The building blocks of most AI features.', levels: [buildingWithLlms] },
      { name: 'Hard', summary: 'What changes when real people use it.', levels: [llmsInProduction] },
    ],
    finalQuizName: 'LLM',
  },
];

export interface CourseLevel extends Level {
  /** Position among all levels. Progress is saved under it. */
  index: number;
  /** The number people see: every path starts at 1. */
  number: number;
  path: number;
  section: Section['name'];
  bigQuiz: number;
}

export interface BigQuiz {
  /** Position among all bigger quizzes. Progress is saved under it. */
  index: number;
  name: string;
  path: number;
  isFinal: boolean;
  levels: CourseLevel[];
  questionsPerLesson: number;
  questionCount: number;
}

const QUESTIONS_PER_LESSON = 2;
export const LEVELS: CourseLevel[] = [];
export const BIG_QUIZZES: BigQuiz[] = [];

function addBigQuiz(name: string, path: number, isFinal: boolean): BigQuiz {
  const questionsPerLesson = isFinal ? 1 : QUESTIONS_PER_LESSON;
  const quiz = { index: BIG_QUIZZES.length, name, path, isFinal, levels: [], questionsPerLesson, questionCount: 0 };
  BIG_QUIZZES.push(quiz);
  return quiz;
}

PATHS.forEach((path, pathIndex) => {
  const finalQuiz = path.finalQuizName ? addBigQuiz(path.finalQuizName, pathIndex, true) : undefined;
  let number = 1;
  for (const section of path.sections) {
    const quiz = finalQuiz ?? addBigQuiz(section.name, pathIndex, false);
    for (const level of section.levels) {
      const courseLevel: CourseLevel = {
        ...level,
        index: LEVELS.length,
        number: number++,
        path: pathIndex,
        section: section.name,
        bigQuiz: quiz.index,
      };
      LEVELS.push(courseLevel);
      quiz.levels.push(courseLevel);
      quiz.questionCount += level.lessons.length * quiz.questionsPerLesson;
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

const found = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) throw new Error(`There is no ${what}`);
  return value;
};

export const hasLesson = (id: number) => lessons.has(id);
export const hasQuestion = (id: string) => questions.has(id);
export const lessonById = (id: number) => found(lessons.get(id), `lesson ${id}`).lesson;
export const levelOfLesson = (id: number) => found(lessons.get(id), `lesson ${id}`).level;
export const questionById = (id: string) => found(questions.get(id), `question ${id}`).question;
export const lessonOfQuestion = (id: string) => found(questions.get(id), `question ${id}`).lesson;
export const pathOfQuestion = (id: string) => levelOfLesson(lessonOfQuestion(id).id).path;

export const levelsOfPath = (path: number) => LEVELS.filter((level) => level.path === path);
export const lessonsOfPath = (path: number) => levelsOfPath(path).flatMap((level) => level.lessons);

const animations: AnimationSet = { ...systemDesignAnimations, ...securityAnimations, ...llmAnimations };
export const ANIMATION_NAMES = Object.keys(animations);
export const animationByName = (name: string) => found(animations[name], `animation ${name}`);

export const quizTitle = (quiz: BigQuiz) =>
  quiz.isFinal ? `Final quiz: the whole ${PATHS[quiz.path].title}` : `${quiz.name} quiz: everything in ${quiz.name}`;
