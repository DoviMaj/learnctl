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

/** Something to guess before it's explained. Nobody has to, and it doesn't count for any score. */
export interface Guess {
  question: string;
  right: string;
  wrong: string[];
  why: string;
}
/** Stops the animation of the lesson and asks what happens next. */
export interface WhatNext extends Guess {
  /** The frame that shows the answer, counted from 0. The animation stops before it. */
  frame: number;
}

export interface Lesson {
  /** Never change or reuse an id: saved progress points to it. */
  id: number;
  name: string;
  /** Asked before the lesson says anything. */
  opening?: Guess;
  summary: string;
  example: string;
  /** Boxes with arrows: "Browser > Node* > Postgres". * marks the one it is about, < points back, · starts a new row. */
  diagram: string;
  steps: string[];
  useWhen: string;
  avoidWhen: string;
  cost: string;
  /** A lesson has either this or whyItMatters. */
  interviewLine?: string;
  /** For an idea that nobody chooses to use: the headings around it change too. */
  whyItMatters?: string;
  /** A name from the animations.ts of this path. Shown instead of the diagram. */
  animation?: string;
  whatNext?: WhatNext;
  /** Which steps the captions of the animation already say, counted from 0. The voice then skips them. */
  stepsInAnimation?: number[];
  /** Ids of lessons that go deeper into something here, also in other paths. */
  related?: number[];
  questions: Question[];
}

/** What an animation needs to know about its lesson to ask what happens next. */
export type AskingLesson = Pick<Lesson, 'id' | 'whatNext'>;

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
  /** Cells with values, such as an array, the bits of a number, or one box in memory. */
  rows?: Record<string, CellRow>;
  frames: AnimationFrame[];
}
export interface CellRow {
  /** Stands above the cells. */
  label?: string;
  /** The middle of the cells, as percentages of the stage. x is 50 if it's left out. */
  x?: number;
  y: number;
  /** What the cells hold at the start. '' is an empty cell. */
  cells: string[];
  /** Shows 0, 1, 2 … above the cells. */
  hasIndexes?: boolean;
  /** A percentage of the stage. */
  cellWidth?: number;
}
export interface AnimationFrame {
  caption: string;
  moves: AnimationMove[];
  /** What stands under a node once the moves are done. It stays until a later frame changes it. */
  states: Record<string, NodeState>;
  /** By the name of the row. Shown once the moves are done, like states. */
  rows?: Record<string, RowChange>;
  /** By a name of your own. The same name with other ends turns the arrow, null removes it. */
  arrows?: Record<string, Arrow | null>;
  /** Nodes and rows that come in when this frame starts. Until then they can't be seen. */
  appear?: string[];
  /** Nodes and rows that go once the moves are done. */
  vanish?: string[];
}
/** A node, a row, or one cell of a row, such as "slots[2]". */
export type StagePlace = string;
export interface AnimationMove {
  from: StagePlace;
  to: StagePlace;
  label: string;
  isLost?: boolean;
}
export interface Arrow {
  from: StagePlace;
  to: StagePlace;
}
export interface RowChange {
  /** New values by the place of their cell. They stay. */
  cells?: Record<number, string>;
  /** Only for this frame. */
  tones?: Record<number, CellTone>;
  /** A small sign under a cell, such as "top". It stays until a later frame moves it, or null removes it. */
  pointers?: Record<string, number | null>;
}
export type CellTone = 'marked' | 'good' | 'bad';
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
  /**
   * One quiz on the whole path. Without it, every section with a quizId ends with a bigger quiz. A path with moreToCome
   * may have neither yet. Never change or reuse an id.
   */
  finalQuiz?: { id: number; name: string };
  /** For a path that isn't finished: what is still missing. */
  moreToCome?: string;
  /** By the id of their level. */
  projects: Record<number, Project>;
  /** Names are shared by all paths, so each is used once. */
  animations: AnimationSet;
}
