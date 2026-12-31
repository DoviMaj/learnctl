import type { Project } from '../types.ts';

/** One project for each level of this path, by level id. */
export const projects: Record<number, Project> = {
  40: {
    title: 'Ship one small feature',
    goal: 'You add a search to a small notes program, together with an agent, and save every step that works.',
    needs:
      'Git, a programming language that you know, and a coding agent that can change files and run commands. Some have a free plan. If you pay, set a spending limit first. No agent? Paste your files into a normal chat, and make the changes yourself.',
    hours: 3,
    steps: [
      'Let the agent write a tiny program that adds notes, shows them and keeps them in a file. Add five made-up notes, two of them with the same word.',
      'Try it out, save everything in Git, and make a new branch. Look up what your agent may do without asking you.',
      'Write the task in a file: one example that finds two notes, one that finds none, and what must stay the same.',
      'Ask for a plan with two or three steps, and correct it. After each step, you must be able to try something new.',
      'Build one step at a time. Run the program yourself, look at the changed files, and save the step in Git.',
      'Practice starting over once: before you save a step, throw it away with “git restore --staged --worktree .”, and delete new files that are still there. Then build it again in a new chat.',
    ],
    doneWhen:
      'Both examples show the result that you wrote down before. The search also finds a new note that the agent has never seen, and Git shows each step of the search.',
  },
};
