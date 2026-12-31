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
  /** Draws the animation as a model in 3D. It has rows of cells instead of nodes. */
  model?: Model;
  frames: AnimationFrame[];
}
/**
 * A small world on a board. Places are in units, about as wide as one cell: x goes right and down on the screen,
 * y goes left and down, z goes up. The board and the scale are worked out from what stands on it.
 */
export interface Model {
  /** Sets the colours and what the board looks like. */
  world: 'computer';
  rows: Record<string, ModelRow>;
  /** Lines on the board between two places. They light up while something goes that way. */
  wires?: [from: StagePlace, to: StagePlace][];
  /** Space in pixels for signs next to the board. Those at the sides are bigger on a wide stage, and so is their space. */
  room?: Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>;
}
/** Cells with values, such as an array, the bits of a number, or one call on the stack. */
export interface ModelRow {
  /** What it's drawn with: src/motion/pieces.ts says what each piece is for. */
  piece: PieceName;
  /** The corner at the back: x, y, and z for what stands on something else. */
  at: Point;
  /** What the cells hold at the start. '' is an empty cell. */
  cells: string[];
  /** The name on a sign, above or below a point. The point is counted from the corner of the row, so it moves along. */
  label?: { text: string; at: Point; side?: 'below' };
  /** Shows 0, 1, 2 … in front of the cells. */
  hasIndexes?: boolean;
  /** Width and depth of a cell, if not those of the piece. */
  cellSize?: [width: number, depth: number];
}
export type PieceName = 'plate' | 'bit' | 'slot' | 'belt' | 'display' | 'slab' | 'held';
export type Point = [x: number, y: number, z?: number];
export type RowPlace = Pick<ModelRow, 'at' | 'cellSize'>;
export interface AnimationFrame {
  caption: string;
  moves: AnimationMove[];
  /** What stands under a node once the moves are done. It stays until a later frame changes it. */
  states: Record<string, NodeState>;
  /** By the name of the row. Shown once the moves are done, like states. */
  rows?: Record<string, RowChange>;
  /** Nodes and rows that come in when this frame starts. Until then they can't be seen. */
  appear?: string[];
  /** Nodes and rows that go once the moves are done. */
  vanish?: string[];
  /**
   * In a model: builds the scene again before anything moves. The rows named here get a new place or size, and the board
   * and the scale fit what is seen from here on. So nothing keeps space free for what comes later. {} only fits again.
   */
  places?: Record<string, RowPlace>;
}
/** A node, a row, or one cell of a row, such as "slots[2]". */
export type StagePlace = string;
export interface AnimationMove {
  from: StagePlace;
  to: StagePlace;
  label: string;
  isLost?: boolean;
  /** In a model: only looks at one cell after another, along the front of their row. */
  isSearch?: boolean;
}
export interface RowChange {
  /** New values by the place of their cell. They stay. */
  cells?: Record<number, string>;
  /** Only for this frame. */
  tones?: Record<number, CellTone>;
  /** A small sign in front of a cell, such as "top". It stays until a later frame moves it, or null removes it. */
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
  /** One quiz on the whole path. Without it, every section ends with a bigger quiz. Never change or reuse an id. */
  finalQuiz?: { id: number; name: string };
  /** For a path that isn't finished: what is still missing. */
  moreToCome?: string;
  /** By the id of their level. */
  projects: Record<number, Project>;
  /** Names are shared by all paths, so each is used once. */
  animations: AnimationSet;
}
