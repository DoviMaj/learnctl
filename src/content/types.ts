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
  /** The one thing to take away, said to the reader. */
  remember: string;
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
  /** Cells with values between the nodes, such as files, tests or steps. */
  rows?: Record<string, CellRow>;
  /** Draws the animation as a model in 3D. Its rows stand in the model, and it has no nodes. */
  model?: Model;
  frames: AnimationFrame[];
}
/** A row of cells in an animation that is drawn flat. */
export interface CellRow {
  /** Stands above the cells. */
  label?: string;
  /** Where the middle of the row is, as a percentage of the stage. From left to right it is always in the middle. */
  y: number;
  /** What the cells hold at the start. '' is an empty cell. */
  cells: string[];
  /** A percentage of the stage. */
  cellWidth: number;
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
  /** The story is told again in another way: when this frame starts, nothing stands under the nodes any more. */
  startsOver?: boolean;
  /** By the name of the row. Shown once the moves are done, like states. */
  rows?: Record<string, RowChange>;
  /** Nodes and rows that come in when this frame starts. Until then they can't be seen. */
  appear?: string[];
  /** Nodes and rows that go once the moves are done. */
  vanish?: string[];
  /**
   * In a model: builds the scene again before anything moves. The rows named here get a new place or size, and the board
   * and the scale fit what is seen from here on. So nothing keeps space free for what comes later. {} only fits again, as soon as
   * the frame before is done. A search needs a scene of its own, which puts its row in the middle of the board.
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
  /** Starts when the move before it has arrived. For labels that would cover each other on the way. */
  isAfterLast?: boolean;
  /** In a model: only looks at one cell after another, along the front of their row. */
  isSearch?: boolean;
  /**
   * In a scene of the town: what the van brings. A question is a white van with a question mark, content has the colour
   * that the content has everywhere. You see it, so the label isn't shown.
   */
  carries?: 'question' | 'content';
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

/** An animation to look at before its lesson is written. */
export interface Sample {
  /** A name from the animations.ts of this path. */
  animation: string;
  name: string;
  about: string;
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
  /** For a path that has no levels yet. */
  samples?: Sample[];
  /** By the id of their level. */
  projects: Record<number, Project>;
  /** Names are shared by all paths, so each is used once. */
  animations: AnimationSet;
}
