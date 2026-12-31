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
      'Let the agent write a tiny program that only adds notes, shows them and keeps them in a file. It has no search yet. Add five made-up notes, two of them with the same word.',
      'Try it out, save everything in Git, and make a new branch. Look up what your agent may do without asking you.',
      'Write the task in a file: one example that finds two notes, one that finds none, and what must stay the same.',
      'Ask for a plan with two or three steps, and correct it. After each step, you must be able to try something new. Save the task and the plan in Git.',
      'Build one step at a time. Run the program yourself, look at the changed files, and save the step in Git.',
      'Practice starting over once: before you save a step, throw it away with “git restore --staged --worktree .”, and delete new files that are still there. Then build it again in a new chat.',
    ],
    doneWhen:
      'Both examples show the result that you wrote down before. The search also finds a new note that the agent has never seen, and Git shows each step of the search.',
  },
  41: {
    title: 'Find the planted mistakes',
    goal: 'You find the mistakes in a change that looks finished, and make sure that your tests would notice the next ones.',
    needs:
      'The notes program from the first project, or another small one that is saved in Git, and a coding agent. A mutation tool for your language helps, but you can also break the code by hand. Use only made-up notes.',
    hours: 4,
    steps: [
      'On a new branch, ask for a way to delete notes, with three planted mistakes: a forgotten case, an error that looks like success, and a change outside the task. Their list goes in a file that you don’t open yet.',
      'Save this version. Then read the change, write down what surprises you, and take out what doesn’t belong to the task.',
      'For each mistake that you find, write a test that’s red. Fix the code until it’s green, and save it.',
      'Break the code on purpose in three places, one after the other. If all tests stay green, write a better one. Take each mistake out again.',
      'Now open the list. For each mistake that you missed, add a test, and write down the question that would have found it.',
    ],
    doneWhen:
      'Both planted bugs have a test that’s red on the first version and green on yours. Each of your own three mistakes turned a test red, and nothing outside the task has changed.',
  },
  42: {
    title: 'Make a project ready for agents',
    goal: 'A new chat works well in your project without long explanations, and it can’t reach what it doesn’t need.',
    needs:
      'The notes program from the first project, or another small one that is saved in Git, and a coding agent. If your agent has no skills, name the file with the steps in your task. Use only made-up notes and keys.',
    hours: 5,
    steps: [
      'Save your project. On a branch of its own, let a new chat do a small task. Note what it asked, guessed or got wrong.',
      'On the old version, put tests and style behind one command, and get it green. Write it and the missing facts into a rules file.',
      'Choose steps that come again and again, such as a new version with its list of changes. Let a new chat do them.',
      'Write a skill for these steps. Go back to the earlier version, and give the task to another new chat. Keep it if it helps.',
      'Put a made-up key outside the project. Lock it away with a setting or a container. Let the agent try directly, and with a program.',
      'Give the first task to a new chat, on a version with your setup but without the first result. Compare the two lists.',
    ],
    doneWhen:
      'A new chat runs the command without being told, and a planted mistake turns it red. Neither the agent nor its programs can read the key. You can say why you kept or deleted the skill.',
  },
};
