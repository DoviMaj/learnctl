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
  'proof-that-can-fail': {
    nodes: {
      you: { label: 'User', x: 20, y: 86 },
      agent: { label: 'AI agent', x: 80, y: 86 },
    },
    rows: {
      old: { label: 'On the old code', y: 16, cells: [''], cellWidth: 48 },
      fixed: { label: 'On the new code', y: 47, cells: [''], cellWidth: 48 },
    },
    frames: [
      {
        caption: 'The agent says that the total is right again. So far, these are only words.',
        moves: [{ from: 'agent', to: 'you', label: 'done' }],
        states: { agent: { text: 'says “done”' } },
      },
      {
        caption: 'You ask for a test. The agent writes one, and it’s green on the new code.',
        moves: [
          { from: 'you', to: 'agent', label: 'show me' },
          { from: 'agent', to: 'fixed', label: 'first test' },
        ],
        states: { agent: { text: '' } },
        rows: { fixed: { cells: { 0: 'first test: green' }, tones: { 0: 'good' } } },
      },
      {
        caption: 'But it’s green on the old code, too. It can’t see this bug, so it proves nothing.',
        moves: [{ from: 'you', to: 'old', label: 'first test' }],
        states: { you: { text: 'no proof', tone: 'bad' } },
        rows: { old: { cells: { 0: 'first test: green' }, tones: { 0: 'marked' } } },
      },
      {
        caption: 'A better test adds three notes and expects a total of 3. On the old code, it’s red.',
        moves: [{ from: 'agent', to: 'old', label: 'better test' }],
        states: { you: { text: '' } },
        rows: {
          old: { cells: { 0: 'better test: red' }, tones: { 0: 'bad' } },
          fixed: { cells: { 0: '' } },
        },
      },
      {
        caption: 'On the new code, the same test is green. It can fail, and now it passes. That’s proof.',
        moves: [{ from: 'agent', to: 'fixed', label: 'better test' }],
        states: { you: { text: 'proof', tone: 'good' } },
        rows: {
          old: { tones: { 0: 'bad' } },
          fixed: { cells: { 0: 'better test: green' }, tones: { 0: 'good' } },
        },
      },
    ],
  },
  'break-it-on-purpose': {
    nodes: {
      you: { label: 'User', x: 20, y: 86 },
      tool: { label: 'Mutation tool', x: 80, y: 86 },
    },
    rows: {
      code: { label: 'The code: when is there a discount?', y: 16, cells: ['at least 10 items'], cellWidth: 52 },
      tests: { label: 'The tests, by number of items', y: 47, cells: ['5', '20', ''], cellWidth: 20 },
    },
    frames: [
      {
        caption: 'From 10 items on, there’s a discount. Two tests check 5 and 20 items, and both are green.',
        moves: [{ from: 'code', to: 'tests', label: 'run' }],
        states: {},
        rows: { tests: { tones: { 0: 'good', 1: 'good' } } },
      },
      {
        caption: 'You put in a small mistake: now it takes more than 10 items. For exactly 10, that’s wrong.',
        moves: [{ from: 'you', to: 'code', label: 'mistake' }],
        states: {},
        rows: { code: { cells: { 0: 'more than 10 items' }, tones: { 0: 'bad' } } },
      },
      {
        caption: 'The tests run again, and both stay green. Nobody would notice this mistake.',
        moves: [{ from: 'code', to: 'tests', label: 'run' }],
        states: { you: { text: 'not noticed', tone: 'bad' } },
        rows: { code: { tones: { 0: 'bad' } }, tests: { tones: { 0: 'good', 1: 'good' } } },
      },
      {
        caption: 'You add a test with exactly 10 items. It turns red, so now the mistake is noticed.',
        moves: [{ from: 'you', to: 'tests[2]', label: 'new test' }],
        states: { you: { text: 'noticed', tone: 'good' } },
        rows: {
          code: { tones: { 0: 'bad' } },
          tests: { cells: { 2: '10' }, tones: { 0: 'good', 1: 'good', 2: 'bad' } },
        },
      },
      {
        caption: 'You take the mistake out, and all three are green. A tool can do the same with many lines.',
        moves: [
          { from: 'you', to: 'code', label: 'repair' },
          { from: 'tool', to: 'code', label: 'next mistake' },
        ],
        states: { you: { text: '' }, tool: { text: 'goes on' } },
        rows: {
          code: { cells: { 0: 'at least 10 items' }, tones: { 0: 'good' } },
          tests: { tones: { 0: 'good', 1: 'good', 2: 'good' } },
        },
      },
    ],
  },
  'read-until-you-can-explain-it': {
    nodes: {
      you: { label: 'User', x: 20, y: 78 },
      agent: { label: 'AI agent', x: 80, y: 78 },
    },
    rows: {
      files: { label: 'Changed files', y: 26, cells: ['', '', '', '', ''], cellWidth: 18 },
    },
    frames: [
      {
        caption: 'You asked for a search. The agent has changed five files.',
        moves: [{ from: 'agent', to: 'files', label: '5 files' }],
        states: { agent: { text: 'done' } },
        rows: { files: { cells: { 0: 'search', 1: 'list', 2: 'menu', 3: 'tests', 4: 'login' } } },
      },
      {
        caption: 'Four of them fit the task. But what does the login have to do with a search?',
        moves: [{ from: 'files[4]', to: 'you', label: 'surprise' }],
        states: { you: { text: 'didn’t expect it' } },
        rows: { files: { tones: { 0: 'good', 1: 'good', 2: 'good', 3: 'good', 4: 'bad' } } },
      },
      {
        caption: 'So you start with the login, and ask why it has changed.',
        moves: [{ from: 'you', to: 'agent', label: 'why?' }],
        states: { agent: { text: 'just tidied up' } },
        rows: { files: { tones: { 4: 'bad' } } },
      },
      {
        caption: 'That wasn’t part of the task, so the login goes back to how it was.',
        moves: [{ from: 'agent', to: 'files[4]', label: 'undo' }],
        states: { agent: { text: '' }, you: { text: '' } },
        rows: { files: { cells: { 4: '' } } },
      },
      {
        caption: 'Now you read the other four. When you can explain each one, you accept the change.',
        moves: [{ from: 'files', to: 'you', label: 'read' }],
        states: { you: { text: 'can explain it', tone: 'good' } },
        rows: { files: { tones: { 0: 'good', 1: 'good', 2: 'good', 3: 'good' } } },
      },
    ],
  },
  'code-that-doesnt-exist': {
    nodes: {
      agent: { label: 'AI agent', x: 16, y: 18 },
      attacker: { label: 'Attacker', x: 84, y: 18 },
      store: { label: 'Package store', x: 50, y: 50 },
      docs: { label: 'Official docs', x: 16, y: 84 },
      computer: { label: 'Your computer', x: 84, y: 84 },
    },
    frames: [
      {
        caption: 'The agent needs a package for dates. It writes a name that sounds right, but it made the name up.',
        moves: [{ from: 'agent', to: 'store', label: 'invented name' }],
        states: { store: { text: 'not found' } },
      },
      {
        caption: 'If nobody has this name, the installation stops with an error. No harm is done.',
        moves: [{ from: 'store', to: 'computer', label: 'package', isLost: true }],
        states: { computer: { text: 'an error' } },
      },
      {
        caption: 'But an attacker can take the name and put harmful code behind it.',
        moves: [{ from: 'attacker', to: 'store', label: 'harmful code' }],
        states: { store: { text: 'found', tone: 'bad' }, computer: { text: '' } },
      },
      {
        caption: 'Now the installation works. Everything looks fine, and the harmful code is on your computer.',
        moves: [{ from: 'store', to: 'computer', label: 'harmful code' }],
        states: { computer: { text: 'in danger', tone: 'bad' } },
      },
      {
        caption: 'So look it up first. The official docs show the right package, or that you don’t need one.',
        moves: [{ from: 'docs', to: 'computer', label: 'the right one' }],
        states: { docs: { text: 'look here first', tone: 'good' }, computer: { text: 'fine', tone: 'good' } },
      },
    ],
  },
  'bugs-that-look-right': {
    nodes: {
      you: { label: 'User', x: 20, y: 86 },
      app: { label: 'Notes program', x: 80, y: 86 },
    },
    rows: {
      cases: { label: 'What you try', y: 16, cells: ['', '', '', ''], cellWidth: 23 },
      results: { label: 'What you get', y: 47, cells: ['', '', '', ''], cellWidth: 23 },
    },
    frames: [
      {
        caption: 'You save three notes, and the program says “Saved”. The normal case works.',
        moves: [
          { from: 'you', to: 'cases[0]', label: '3 notes' },
          { from: 'app', to: 'results[0]', label: 'saved' },
        ],
        states: {},
        rows: {
          cases: { cells: { 0: '3 notes' } },
          results: { cells: { 0: 'Saved' }, tones: { 0: 'good' } },
        },
      },
      {
        caption: 'Then you try it without any notes, and the program crashes.',
        moves: [
          { from: 'you', to: 'cases[1]', label: 'no notes' },
          { from: 'app', to: 'results[1]', label: 'crash' },
        ],
        states: {},
        rows: { cases: { cells: { 1: 'nothing' } }, results: { cells: { 1: 'crash' }, tones: { 1: 'bad' } } },
      },
      {
        caption: 'You click the button twice. Now every note is there two times.',
        moves: [
          { from: 'you', to: 'cases[2]', label: '2 clicks' },
          { from: 'app', to: 'results[2]', label: '6 notes' },
        ],
        states: {},
        rows: { cases: { cells: { 2: '2 clicks' } }, results: { cells: { 2: '6 notes' }, tones: { 2: 'bad' } } },
      },
      {
        caption: 'The disk is full. The program still says “Saved”, but there’s nothing in the file.',
        moves: [
          { from: 'you', to: 'cases[3]', label: 'full disk' },
          { from: 'app', to: 'results[3]', label: 'saved' },
        ],
        states: { app: { text: 'hides an error', tone: 'bad' } },
        rows: { cases: { cells: { 3: 'full disk' } }, results: { cells: { 3: 'Saved' }, tones: { 3: 'bad' } } },
      },
      {
        caption: 'The last bug is the worst, because nobody sees it. Each case gets a test, and then a fix.',
        moves: [{ from: 'you', to: 'app', label: '3 tests' }],
        states: { app: { text: 'fixed', tone: 'good' } },
        rows: {
          results: {
            cells: { 1: 'empty list', 2: '3 notes', 3: 'an error' },
            tones: { 0: 'good', 1: 'good', 2: 'good', 3: 'good' },
          },
        },
      },
    ],
  },
};
