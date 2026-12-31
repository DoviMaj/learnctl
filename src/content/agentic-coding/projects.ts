import type { Project } from '../types.ts';

/** One project for each level of this path, by level id. */
export const projects: Record<number, Project> = {
  40: {
    title: 'Ship one small feature',
    goal: 'You add a search to a small notes program, together with an agent, and save every step that works.',
    needs:
      'Git, a programming language that you know, and any coding agent that can read files, change them and run commands. Free choices change often. Use only made-up notes, and set a spending limit if you pay. No agent? A normal chat works, too: paste your files into it, and make the changes yourself.',
    hours: 2,
    steps: [
      'In an empty folder, let the agent write a tiny notes program. It can add a note and show all notes, and it keeps them in a file. Add five made-up notes, two of them with the same word.',
      'Try it out. Look up what your agent may do without asking you, and check that there are no keys or passwords in the folder. Save everything in Git, and make a new branch for the search.',
      'Write the task in a file. Add two examples with the exact result, one that finds two notes and one that finds none. Also write what must stay the same.',
      'Let the agent read the task and the project and write a plan with two or three steps, without changing anything yet.',
      'Check the plan. After each step, you must be able to run something new. Correct it, or write down why it’s right. Then put the plan in a file, too, and save both files in Git, so that a new chat can read them.',
      'Let it build only the first step. Run the program yourself, look at the changed files, and save the step in Git.',
      'Now practice starting over. Let it build the next step, but don’t save it. Throw the change away with “git restore --staged --worktree .”, and delete new files that are still there. Then build the same step again in a new chat, and save it when it works.',
      'If your plan has a third step, build it in the same way. At the end, add a new note and search for a word in it that you never told the agent.',
    ],
    doneWhen:
      'Both examples show exactly the result that you wrote down before, and the search finds your new note, too. Git shows at least two saved steps of the search, and the only changed files are the program, the notes, the task and the plan.',
  },
};
