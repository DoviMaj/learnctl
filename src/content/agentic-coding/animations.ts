import type { AnimationSet } from '../types.ts';

export const animations: AnimationSet = {
  'what-to-hand-over': {
    nodes: {
      you: { label: 'User', x: 14, y: 50 },
      agent: { label: 'AI agent', x: 50, y: 22 },
      check: { label: 'Quick check', x: 84, y: 76 },
    },
    frames: [
      {
        caption: 'You give the agent a small task: sort the notes by date, with the newest first.',
        moves: [{ from: 'you', to: 'agent', label: 'sort by date' }],
        states: { agent: { text: 'writes code' } },
      },
      {
        caption: 'It comes back. You open the list, and the newest note is on top. Checking took ten seconds.',
        moves: [
          { from: 'agent', to: 'check', label: 'new code' },
          { from: 'check', to: 'you', label: 'it’s right' },
        ],
        states: { agent: { text: 'done' }, check: { text: 'newest on top', tone: 'good' } },
      },
      {
        caption: 'Now you ask for something else: make the page nicer.',
        moves: [{ from: 'you', to: 'agent', label: 'make it nicer' }],
        states: { agent: { text: 'has to guess' }, check: { text: 'what’s “nicer”?' } },
      },
      {
        caption: 'It sends a blue page, and you don’t like it. It sends a green one. No check can say “yes”.',
        moves: [
          { from: 'agent', to: 'you', label: 'blue page' },
          { from: 'you', to: 'agent', label: 'not quite' },
          { from: 'agent', to: 'you', label: 'green page' },
        ],
        states: { you: { text: 'not happy', tone: 'bad' }, check: { text: 'can’t answer', tone: 'bad' } },
      },
      {
        caption: 'So you ask for less: the text must have a size of at least 16. Now there’s a quick check again.',
        moves: [
          { from: 'you', to: 'agent', label: 'size 16' },
          { from: 'agent', to: 'check', label: 'new code' },
          { from: 'check', to: 'you', label: 'it’s right' },
        ],
        states: {
          you: { text: 'happy', tone: 'good' },
          agent: { text: 'done' },
          check: { text: 'size is 16', tone: 'good' },
        },
      },
    ],
  },
  'a-safe-place-to-start': {
    nodes: {
      agent: { label: 'AI agent', x: 16, y: 50 },
      files: { label: 'Project files', x: 50, y: 18 },
      git: { label: 'Git history', x: 84, y: 18 },
      password: { label: 'Password file', x: 50, y: 82 },
      email: { label: 'Email', x: 84, y: 82 },
    },
    frames: [
      {
        caption: 'Before the agent starts, you save all 12 files in Git.',
        moves: [{ from: 'files', to: 'git', label: 'save' }],
        states: { git: { text: '12 files saved', tone: 'good' } },
      },
      {
        caption: 'The agent cleans up and deletes a file that you still need.',
        moves: [{ from: 'agent', to: 'files', label: 'delete' }],
        states: { files: { text: '1 file missing', tone: 'bad' } },
      },
      {
        caption: 'Git still has it. One command brings it back.',
        moves: [{ from: 'git', to: 'files', label: 'restore' }],
        states: { files: { text: 'all 12 back', tone: 'good' } },
      },
      {
        caption: 'Next, it tries to open a password file outside the project. You’ve set a limit, so it’s refused.',
        moves: [{ from: 'agent', to: 'password', label: 'open', isLost: true }],
        states: { password: { text: 'refused', tone: 'good' } },
      },
      {
        caption: 'For emails, you’ve set no limit. This one is gone, and Git can’t call it back.',
        moves: [{ from: 'agent', to: 'email', label: 'send' }],
        states: { email: { text: 'can’t be undone', tone: 'bad' } },
      },
    ],
  },
  'a-task-with-a-finish-line': {
    nodes: {
      you: { label: 'User', x: 14, y: 50 },
      agent: { label: 'AI agent', x: 46, y: 50 },
      titles: { label: 'Search in titles', x: 84, y: 14 },
      text: { label: 'Search in all text', x: 84, y: 50 },
      package: { label: 'New package', x: 84, y: 86 },
    },
    frames: [
      {
        caption: 'You write “Add a search”, and nothing else.',
        moves: [{ from: 'you', to: 'agent', label: 'add a search' }],
        states: { agent: { text: 'has to guess' } },
      },
      {
        caption: 'Three results fit: a search in the titles, a search in titles and text, or a new package.',
        moves: [
          { from: 'agent', to: 'titles', label: '?' },
          { from: 'agent', to: 'text', label: '?' },
          { from: 'agent', to: 'package', label: '?' },
        ],
        states: { titles: { text: 'fits' }, text: { text: 'fits' }, package: { text: 'fits' } },
      },
      {
        caption: 'With your example, the search in the titles is out. It finds only one of the two notes.',
        moves: [
          { from: 'you', to: 'agent', label: '“tea” shows 2' },
          { from: 'agent', to: 'titles', label: 'tea' },
        ],
        states: { titles: { text: 'finds only 1', tone: 'bad' } },
      },
      {
        caption: 'You also say what you don’t want: no new packages. So that’s out, too.',
        moves: [
          { from: 'you', to: 'agent', label: 'no packages' },
          { from: 'agent', to: 'package', label: 'not this' },
        ],
        states: { package: { text: 'not allowed', tone: 'bad' } },
      },
      {
        caption: 'One result is left, and it’s the one you meant.',
        moves: [{ from: 'agent', to: 'text', label: 'builds it' }],
        states: { agent: { text: 'knows the goal' }, text: { text: 'finds 2', tone: 'good' } },
      },
    ],
  },
  'look-first-then-plan': {
    nodes: {
      you: { label: 'User', x: 20, y: 18 },
      agent: { label: 'AI agent', x: 80, y: 18 },
    },
    rows: {
      plan: { label: 'The plan: where are the notes?', y: 54, cells: [''], cellWidth: 44 },
      files: { label: 'Five files that use the notes', y: 85, cells: ['', '', '', '', ''], cellWidth: 16 },
    },
    frames: [
      {
        caption: 'The agent reads the project and writes a plan. It thinks that the notes are in a database.',
        moves: [{ from: 'agent', to: 'plan', label: 'writes' }],
        states: { agent: { text: 'has a wrong idea' } },
        rows: { plan: { cells: { 0: 'in a database' }, tones: { 0: 'bad' } } },
      },
      {
        caption: 'You know that they’re in a file, so you correct one sentence.',
        moves: [{ from: 'you', to: 'plan', label: 'in a file' }],
        states: { agent: { text: 'knows better now' } },
        rows: { plan: { cells: { 0: 'in a file' }, tones: { 0: 'good' } } },
      },
      {
        caption: 'Now it writes the code, and all five files are right.',
        moves: [{ from: 'plan', to: 'files', label: 'code' }],
        states: {},
        rows: {
          files: {
            cells: { 0: '✓', 1: '✓', 2: '✓', 3: '✓', 4: '✓' },
            tones: { 0: 'good', 1: 'good', 2: 'good', 3: 'good', 4: 'good' },
          },
        },
      },
      {
        caption: 'Without a plan, nobody sees the wrong idea. It goes into all five files.',
        moves: [{ from: 'agent', to: 'files', label: 'code' }],
        states: { agent: { text: 'has a wrong idea' } },
        vanish: ['plan'],
        rows: {
          files: {
            cells: { 0: '✗', 1: '✗', 2: '✗', 3: '✗', 4: '✗' },
            tones: { 0: 'bad', 1: 'bad', 2: 'bad', 3: 'bad', 4: 'bad' },
          },
        },
      },
      {
        caption: 'You notice it at the end. Now you have five files to fix instead of one sentence.',
        moves: [{ from: 'files', to: 'you', label: 'errors' }],
        states: { you: { text: '5 files to fix', tone: 'bad' } },
        rows: { files: { tones: { 0: 'bad', 1: 'bad', 2: 'bad', 3: 'bad', 4: 'bad' } } },
      },
    ],
  },
  'small-steps-and-starting-over': {
    nodes: {
      you: { label: 'User', x: 20, y: 86 },
      agent: { label: 'AI agent', x: 80, y: 86 },
    },
    rows: {
      saved: { label: 'Steps saved in Git', y: 16, cells: ['', '', '', ''], cellWidth: 20 },
      chat: { label: 'What’s in the chat', y: 47, cells: ['task', '', '', ''], cellWidth: 20 },
    },
    frames: [
      {
        caption: 'Three small steps work, and you’ve saved each one.',
        moves: [{ from: 'agent', to: 'saved', label: 'steps 1 to 3' }],
        states: {},
        rows: {
          saved: { cells: { 0: '1', 1: '2', 2: '3' }, tones: { 0: 'good', 1: 'good', 2: 'good' } },
        },
      },
      {
        caption: 'Then step 4 crashes. The agent changes the code two more times, but the crash is still there.',
        moves: [
          { from: 'you', to: 'agent', label: 'still wrong' },
          { from: 'agent', to: 'chat', label: 'more tries' },
        ],
        states: { agent: { text: 'is stuck', tone: 'bad' } },
        rows: {
          saved: { cells: { 3: '4?' }, tones: { 3: 'bad' } },
          chat: { cells: { 1: 'try 1', 2: 'try 2', 3: 'try 3' }, tones: { 1: 'bad', 2: 'bad', 3: 'bad' } },
        },
      },
      {
        caption: 'Your next message takes this whole chat along. By now, three of its four parts are wrong tries.',
        moves: [{ from: 'chat', to: 'agent', label: 'all of it' }],
        states: {},
        rows: {
          saved: { tones: { 3: 'bad' } },
          chat: { tones: { 1: 'bad', 2: 'bad', 3: 'bad' } },
        },
      },
      {
        caption: 'So you go back to step 3 and open a new chat, with only the task and what you learned.',
        moves: [{ from: 'you', to: 'chat', label: 'new chat' }],
        states: { agent: { text: 'starts fresh' } },
        rows: {
          saved: { cells: { 3: '' }, pointers: { 'back here': 2 } },
          chat: { cells: { 1: 'a hint', 2: '', 3: '' }, tones: { 0: 'good', 1: 'good' } },
        },
      },
      {
        caption: 'Now step 4 works. You try it out, and save it.',
        moves: [
          { from: 'agent', to: 'you', label: 'step 4' },
          { from: 'you', to: 'saved[3]', label: 'save' },
        ],
        states: { agent: { text: 'done', tone: 'good' } },
        rows: { saved: { cells: { 3: '4' }, tones: { 3: 'good' }, pointers: { 'back here': null } } },
      },
    ],
  },
};
