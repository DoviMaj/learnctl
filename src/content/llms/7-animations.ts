import type { AnimationSet } from '../types.ts';

export const animations: AnimationSet = {
  'fitting-in-memory': {
    nodes: {
      programs: { label: 'Other programs', x: 17, y: 20 },
      text: { label: 'Long text', x: 17, y: 80 },
      memory: { label: 'Memory', x: 50, y: 50 },
      model: { label: 'Model', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Your computer has 16 gigabytes of memory. The system and other programs need about 5.',
        moves: [{ from: 'programs', to: 'memory', label: '5 GB' }],
        states: { memory: { text: '11 GB free' } },
      },
      {
        caption: 'With 2 bytes for each weight, this model needs 16 gigabytes. It doesn’t fit.',
        moves: [{ from: 'model', to: 'memory', label: '16 GB', isLost: true }],
        states: { model: { text: '16 GB: too big', tone: 'bad' } },
      },
      {
        caption: 'With 4 bits for each weight, the same model needs only about 5 gigabytes.',
        moves: [],
        states: { model: { text: 'now 5 GB', tone: 'good' } },
      },
      {
        caption: 'Now it fits in memory, and it runs without internet.',
        moves: [{ from: 'model', to: 'memory', label: '5 GB' }],
        states: { memory: { text: '6 GB free', tone: 'good' } },
      },
      {
        caption: 'A long text needs memory, too. Here it takes 4 gigabytes, so always leave some free.',
        moves: [{ from: 'text', to: 'memory', label: '4 GB' }],
        states: { memory: { text: '2 GB free' } },
        appear: ['text'],
      },
    ],
  },
  'choosing-a-model-file': {
    nodes: {
      a: { label: 'Model A', x: 17, y: 18 },
      b: { label: 'Model B', x: 17, y: 82 },
      c: { label: 'Model C', x: 83, y: 18 },
      d: { label: 'Model D', x: 83, y: 82 },
      you: { label: 'You', x: 50, y: 50 },
    },
    frames: [
      {
        caption:
          'You look for a model for the chat in your shop. You have 8 gigabytes free, and there are four to choose from.',
        moves: [],
        states: { you: { text: '8 GB free' } },
      },
      {
        caption: 'Model A has 70 billion weights. It’s far too big for your memory.',
        moves: [{ from: 'a', to: 'you', label: '43 GB', isLost: true }],
        states: { a: { text: 'too big', tone: 'bad' } },
      },
      {
        caption: 'Model B is a base model. It would fit, but it hasn’t learned to answer.',
        moves: [{ from: 'b', to: 'you', label: 'base', isLost: true }],
        states: { b: { text: 'can’t chat', tone: 'bad' } },
      },
      {
        caption: 'Model C can answer, but its license doesn’t allow use in a shop.',
        moves: [{ from: 'c', to: 'you', label: 'license', isLost: true }],
        states: { c: { text: 'not for shops', tone: 'bad' } },
      },
      {
        caption:
          'Model D fits, can answer, and may be used in a shop. You take the file from its maker, not from a stranger.',
        moves: [{ from: 'd', to: 'you', label: 'maker’s file' }],
        states: { d: { text: 'fits', tone: 'good' }, you: { text: 'takes model D', tone: 'good' } },
      },
    ],
  },
  'changing-the-address': {
    nodes: {
      app: { label: 'Your app', x: 17, y: 50 },
      provider: { label: 'AI provider', x: 70, y: 16 },
      local: { label: 'Local model', x: 52, y: 78 },
      disk: { label: 'Disk', x: 85, y: 78 },
    },
    frames: [
      {
        caption: 'Until now, your app asks a provider over the internet.',
        moves: [
          { from: 'app', to: 'provider', label: 'question' },
          { from: 'provider', to: 'app', label: 'answer' },
        ],
        states: { provider: { text: 'on the internet' } },
      },
      {
        caption: 'You change the address. The question stays the same, but now it goes to your own computer.',
        moves: [{ from: 'app', to: 'local', label: 'question' }],
        states: { local: { text: 'not loaded yet' } },
      },
      {
        caption: 'The first answer takes longer, because the model must be loaded from the disk into memory.',
        moves: [
          { from: 'disk', to: 'local', label: '5 GB' },
          { from: 'local', to: 'app', label: 'answer' },
        ],
        states: { local: { text: 'loaded', tone: 'good' } },
      },
      {
        caption: 'Then you send ten pages. This program has room for only four, and it drops the beginning.',
        moves: [{ from: 'app', to: 'local', label: '10 pages' }],
        states: { local: { text: 'reads 4 of 10', tone: 'bad' } },
      },
      {
        caption: 'You set a bigger context window. Now all ten pages fit, but they need more memory.',
        moves: [{ from: 'app', to: 'local', label: '10 pages' }],
        states: { local: { text: 'reads 10 of 10', tone: 'good' } },
      },
    ],
  },
  'two-kinds-of-waiting': {
    nodes: {
      text: { label: 'Your text', x: 17, y: 50 },
      model: { label: 'Model', x: 50, y: 50 },
      memory: { label: 'Weights in memory', x: 50, y: 90 },
      answer: { label: 'Chat answer', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'First the model reads your whole text. A single page is read quickly.',
        moves: [{ from: 'text', to: 'model', label: '1 page' }],
        states: { answer: { text: 'starts after 1 s' } },
      },
      {
        caption: 'Then it writes. For each token, this model reads almost all its weights from memory.',
        moves: [
          { from: 'memory', to: 'model', label: '5 GB' },
          { from: 'model', to: 'answer', label: 'token' },
        ],
        states: { answer: { text: '20 tokens a second', tone: 'good' } },
      },
      {
        caption: 'With a file twice as big, it writes about half as fast.',
        moves: [
          { from: 'memory', to: 'model', label: '10 GB' },
          { from: 'model', to: 'answer', label: 'token' },
        ],
        states: { answer: { text: '10 tokens a second', tone: 'bad' } },
      },
      {
        caption: 'You take the smaller file again and send 30 pages. Now the first word comes late.',
        moves: [{ from: 'text', to: 'model', label: '30 pages' }],
        states: { answer: { text: 'starts after 30 s', tone: 'bad' } },
      },
      {
        caption:
          'You ask again about the same pages. This program has kept what it read, so the first word comes quickly.',
        moves: [{ from: 'text', to: 'model', label: 'new question' }],
        states: { model: { text: 'knows the pages' }, answer: { text: 'starts after 1 s', tone: 'good' } },
      },
    ],
  },
  'ways-out-of-the-house': {
    nodes: {
      app: { label: 'Your app', x: 17, y: 50 },
      local: { label: 'Local model', x: 50, y: 50 },
      provider: { label: 'AI provider', x: 83, y: 18 },
      other: { label: 'Someone else', x: 83, y: 82 },
    },
    frames: [
      {
        caption: 'Your app sends a private letter to the model on your computer. The letter stays at home.',
        moves: [
          { from: 'app', to: 'local', label: 'letter' },
          { from: 'local', to: 'app', label: 'answer' },
        ],
        states: { local: { text: 'on your computer', tone: 'good' } },
      },
      {
        caption:
          'The same program also offers a model that runs at a company. If you choose that one, the letter goes out.',
        moves: [{ from: 'local', to: 'provider', label: 'letter' }],
        states: { provider: { text: 'has your letter', tone: 'bad' } },
      },
      {
        caption: 'Or the local model fails, and the app’s plan B sends the letter out without asking you.',
        moves: [{ from: 'app', to: 'provider', label: 'letter' }],
        states: { local: { text: 'has stopped', tone: 'bad' } },
      },
      {
        caption: 'Or the address is open and has no password, so other people can use your model.',
        moves: [{ from: 'other', to: 'local', label: 'question' }],
        states: { local: { text: 'open to all', tone: 'bad' }, other: { text: 'gets in', tone: 'bad' } },
      },
      {
        caption: 'You close all three ways and turn off the internet for a test. The model still answers.',
        moves: [
          { from: 'app', to: 'local', label: 'letter' },
          { from: 'local', to: 'app', label: 'answer' },
        ],
        states: {
          local: { text: 'answers offline', tone: 'good' },
          provider: { text: 'gets nothing' },
          other: { text: 'can’t get in' },
        },
        startsOver: true,
      },
    ],
  },
};
