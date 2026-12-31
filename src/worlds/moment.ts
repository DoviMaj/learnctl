// How far an animation is, for the drawings of a scene. They show what is so at that moment, never what happened on the way
// there. So every moment is a whole picture, and going back works by itself.

export interface Moment {
  frame: number;
  /**
   * If a frame is over. With the name of a node, that is already so once everything on its way to that node has arrived.
   */
  isDone: (frame: number, node?: string) => boolean;
}

const NOBODY: ReadonlySet<string> = new Set();

export const momentAt = (frame: number, isSettled: boolean, landed = NOBODY): Moment => ({
  frame,
  isDone: (asked, node) =>
    asked < frame || (asked === frame && (isSettled || (node !== undefined && landed.has(node)))),
});
