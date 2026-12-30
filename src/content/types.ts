/** Text with **bold** and `code`. Every other field is plain text. */
export type RichText = string;

interface QuestionBase {
  /** Never change or reuse an id: saved progress points to it. */
  id: string;
  /** The situation, shown under the question. */
  setup: string;
  /** The short explanation after answering. */
  why: string;
  /** Paragraphs of "Go deeper". */
  deeper: RichText[];
  /** A name from the animations.ts of this path. */
  animation?: string;
  animationNote?: string;
}

export interface ChoiceQuestion extends QuestionBase {
  type: 'choice';
  question: string;
  right: string;
  wrong: string[];
}
export interface TrueFalseQuestion extends QuestionBase {
  type: 'true-false';
  question: string;
  isTrue: boolean;
}
export interface PickQuestion extends QuestionBase {
  type: 'pick';
  question: string;
  right: string[];
  wrong: string[];
}
export interface FillQuestion extends QuestionBase {
  type: 'fill';
  /** The words to fill in stand in {braces}. */
  sentence: string;
  extraWords: string[];
}
export interface OrderQuestion extends QuestionBase {
  type: 'order';
  question: string;
  /** In the right order. */
  steps: string[];
}
export interface MatchQuestion extends QuestionBase {
  type: 'match';
  question: string;
  pairs: [left: string, right: string][];
}
export interface TypeQuestion extends QuestionBase {
  type: 'type';
  question: string;
  /** The first one is shown as the answer. */
  accepted: string[];
}
export type Question =
  ChoiceQuestion | TrueFalseQuestion | PickQuestion | FillQuestion | OrderQuestion | MatchQuestion | TypeQuestion;

export interface Lesson {
  /** Never change or reuse an id: saved progress points to it. */
  id: number;
  name: string;
  summary: string;
  example: string;
  /** Boxes with arrows: "Browser > Node* > Postgres". * marks the one it is about, < points back, · starts a new row. */
  diagram: string;
  steps: string[];
  useWhen: string;
  avoidWhen: string;
  cost: string;
  interviewLine: string;
  /** A name from the animations.ts of this path. Shown instead of the diagram. */
  animation?: string;
  /** Which steps the captions of the animation already say, counted from 0. The voice then skips them. */
  stepsInAnimation?: number[];
  questions: Question[];
}

/** Something to build after a level. Nobody has to. */
export interface Project {
  title: string;
  goal: string;
  needs: string;
  hours: number;
  steps: string[];
  /** How you know that it works. */
  doneWhen: string;
}

export interface Level {
  /** Never change or reuse an id: saved progress points to it. */
  id: number;
  name: string;
  lessons: Lesson[];
}

export interface Animation {
  /** x and y are percentages of the stage. */
  nodes: Record<string, { label: string; x: number; y: number }>;
  frames: AnimationFrame[];
}
export interface AnimationFrame {
  caption: string;
  moves: AnimationMove[];
  /** What stands under a node once the moves are done. It stays until a later frame changes it. */
  states: Record<string, NodeState>;
}
export interface AnimationMove {
  from: string;
  to: string;
  label: string;
  isLost?: boolean;
}
export interface NodeState {
  text: string;
  tone?: 'good' | 'bad';
}
export type AnimationSet = Record<string, Animation>;

export interface Section {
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
  /** By the id of their level. */
  projects: Record<number, Project>;
  /** Names are shared by all paths, so each is used once. */
  animations: AnimationSet;
}
