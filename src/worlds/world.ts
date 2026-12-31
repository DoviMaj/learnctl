// What a path looks like. A path without a world of its own gets the quiet one: see index.ts.
import type { ReactNode } from 'react';
import type { CourseLevel } from '../content/index.ts';
import type { Point, View } from '../drawing/projection.ts';
import type { Moment } from './moment.ts';

export interface LevelProgress {
  level: CourseLevel;
  /** later: nothing in it is read yet. begun: something is, but it isn't where you go on. */
  state: 'learned' | 'current' | 'begun' | 'later';
  /** For each lesson, if it's read. */
  isRead: boolean[];
  /** The place of the lesson to go on with. undefined: it isn't in this level, or the quiz is next. */
  next?: number;
  isBuilt: boolean;
}

/** All levels of a path in one picture, with a place for the name of each. For wide screens. */
export interface Overview {
  view: View;
  /** Where the name of a level starts, by its place in the path. */
  labelPoint: (place: number) => Point;
  Drawing: (props: { levels: LevelProgress[] }) => ReactNode;
}

/** The stage for an animation of a lesson. The names of nodes are those of the animation. */
export interface Scene {
  view: View;
  /** Everything that isn't a node. */
  Ground: (props: { moment: Moment }) => ReactNode;
  /** From the back to the front. */
  nodes: Record<string, SceneNode>;
  /** The way from one node to another, by "from>to". The way back is found by turning it round. */
  routes: Record<string, Point[]>;
  /** How long a van takes for a route that isn't as long as the usual one. The way back takes as long. */
  driveMs?: Record<string, number>;
  /** The nodes that each frame is about, by its place. Without it: where the last move goes, or whatever changes. */
  focus?: string[][];
  /** What stands at the top of the lesson. Without it: the first frame, once it's done. */
  still?: { frame: number; isSettled: boolean };
}
export interface SceneNode {
  Drawing: (props: { moment: Moment }) => ReactNode;
  /** The point its name stands above. */
  label: Point;
  /** What it sends has the same colour. */
  tone: string;
}

export interface World {
  overview?: Overview;
  /** One level alone, for phones and for paths without an overview. */
  LevelPicture: (props: { levels: LevelProgress[]; open: number }) => ReactNode;
  /** By the name of the animation. The others are drawn flat. */
  scenes: Record<string, Scene>;
}
