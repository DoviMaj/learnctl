import type { AnimationSet } from '../types.ts';

export const animations: AnimationSet = {
  'how-a-model-is-trained': {
    nodes: {
      text: { label: 'Lots of text', x: 17, y: 18 },
      examples: { label: 'Good examples', x: 17, y: 82 },
      model: { label: 'Model', x: 50, y: 50 },
      people: { label: 'People', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'A new model reads trillions of tokens and always guesses the next one.',
        moves: [{ from: 'text', to: 'model', label: 'books, web, code' }],
        states: { model: { text: 'learns language' } },
      },
      {
        caption: 'Now it knows a lot, but it can only continue a text.',
        moves: [],
        states: { model: { text: 'only continues' } },
      },
      {
        caption: 'Then it sees many requests with a good answer, and learns to answer.',
        moves: [{ from: 'examples', to: 'model', label: 'request + answer' }],
        states: { model: { text: 'answers' } },
      },
      {
        caption: 'It writes two answers, and people say which one is better.',
        moves: [
          { from: 'model', to: 'people', label: 'answers A and B' },
          { from: 'people', to: 'model', label: 'B is better' },
        ],
        states: { people: { text: 'compare' } },
      },
      {
        caption: 'So the model learns to write more like the better answers.',
        moves: [],
        states: { model: { text: 'more like B', tone: 'good' } },
      },
    ],
  },
  'tokens-per-language': {
    nodes: {
      english: { label: 'English text', x: 17, y: 22 },
      'other-language': { label: 'Other language', x: 17, y: 78 },
      tokenizer: { label: 'Tokenizer', x: 50, y: 50 },
      model: { label: 'Model', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'The tokenizer cuts a short English sentence into pieces.',
        moves: [{ from: 'english', to: 'tokenizer', label: 'Where is my order?' }],
        states: { tokenizer: { text: 'has a fixed list' } },
      },
      {
        caption: 'Most of the words are in its list, so it needs only 6 tokens.',
        moves: [{ from: 'tokenizer', to: 'model', label: '6 tokens' }],
        states: { english: { text: '6 tokens', tone: 'good' } },
      },
      {
        caption: 'Now comes the same sentence in another language.',
        moves: [{ from: 'other-language', to: 'tokenizer', label: 'same sentence' }],
        states: { tokenizer: { text: 'few ready pieces' } },
      },
      {
        caption: 'Its words are cut into 18 small pieces, so it costs three times as much.',
        moves: [{ from: 'tokenizer', to: 'model', label: '18 tokens' }],
        states: { 'other-language': { text: '18 tokens', tone: 'bad' } },
      },
    ],
  },
  'inside-a-coding-agent': {
    nodes: {
      you: { label: 'User', x: 14, y: 50 },
      agent: { label: 'AI agent', x: 45, y: 50 },
      code: { label: 'Project files', x: 82, y: 20 },
      tests: { label: 'Tests', x: 82, y: 80 },
    },
    frames: [
      {
        caption: 'You ask for a bug fix. The agent searches the project and reads the files that matter.',
        moves: [
          { from: 'you', to: 'agent', label: 'wrong total' },
          { from: 'agent', to: 'code', label: 'read cart' },
          { from: 'code', to: 'agent', label: 'code' },
        ],
        states: { agent: { text: 'has an idea' } },
      },
      {
        caption: 'It changes one line.',
        moves: [{ from: 'agent', to: 'code', label: 'edit' }],
        states: { code: { text: '1 line changed' } },
      },
      {
        caption: 'Then it runs the tests and reads what they say. One still fails.',
        moves: [
          { from: 'agent', to: 'tests', label: 'run' },
          { from: 'tests', to: 'agent', label: '1 failed' },
        ],
        states: { tests: { text: '1 of 12 fails', tone: 'bad' } },
      },
      {
        caption: 'So it looks again and tries another change.',
        moves: [
          { from: 'agent', to: 'code', label: 'edit' },
          { from: 'agent', to: 'tests', label: 'run' },
          { from: 'tests', to: 'agent', label: 'all pass' },
        ],
        states: { tests: { text: 'all 12 pass', tone: 'good' }, code: { text: '2 lines changed' } },
      },
      {
        caption: 'The agent stops, and you read the changes before you use them.',
        moves: [{ from: 'agent', to: 'you', label: 'changes' }],
        states: { agent: { text: 'done' }, you: { text: 'reads them', tone: 'good' } },
      },
    ],
  },
  'checking-an-ai-judge': {
    nodes: {
      answers: { label: 'Answers', x: 17, y: 50 },
      you: { label: 'Person', x: 50, y: 20 },
      judge: { label: 'AI judge', x: 50, y: 80 },
      score: { label: 'Score', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'You grade 50 real answers yourself, as good or bad.',
        moves: [
          { from: 'answers', to: 'you', label: '50' },
          { from: 'you', to: 'score', label: 'your grades' },
        ],
        states: { you: { text: '30 good, 20 bad' } },
      },
      {
        caption: 'The judge grades the same answers with clear rules, without seeing your grades.',
        moves: [
          { from: 'answers', to: 'judge', label: 'the same 50' },
          { from: 'judge', to: 'score', label: 'its grades' },
        ],
        states: { judge: { text: '36 good, 14 bad' } },
      },
      {
        caption: 'You compare. On 8 answers, you disagree.',
        moves: [],
        states: { score: { text: '42 of 50 agree', tone: 'bad' } },
      },
      {
        caption: 'You read every one of those 8 and make the rules clearer.',
        moves: [{ from: 'you', to: 'judge', label: 'clearer rules' }],
        states: { judge: { text: 'new rules' } },
      },
      {
        caption: 'Then you check again with 50 new answers. Now you agree on 47.',
        moves: [
          { from: 'answers', to: 'you', label: '50 new' },
          { from: 'answers', to: 'judge', label: '50 new' },
        ],
        states: { score: { text: '47 of 50 agree', tone: 'good' } },
      },
    ],
  },
  'the-first-in-the-row': {
    nodes: {
      letters: { label: 'Job letters', x: 17, y: 50 },
      model: { label: 'Model', x: 50, y: 50 },
      answer: { label: 'Answer', x: 83, y: 20 },
      reason: { label: '“Why?”', x: 83, y: 80 },
    },
    frames: [
      {
        caption: 'You give the model three job letters and ask which one is best. It takes letter A.',
        moves: [
          { from: 'letters', to: 'model', label: 'A, B, C' },
          { from: 'model', to: 'answer', label: 'A' },
        ],
        states: { letters: { text: 'A comes first' }, answer: { text: 'A is best' } },
      },
      {
        caption: 'You ask why. Its reason sounds good.',
        moves: [{ from: 'model', to: 'reason', label: 'reason' }],
        states: { reason: { text: 'best experience' } },
      },
      {
        caption: 'Now you change only the order of the letters and ask again.',
        moves: [{ from: 'letters', to: 'model', label: 'C, B, A' }],
        states: { letters: { text: 'C comes first' }, answer: { text: '' }, reason: { text: '' } },
      },
      {
        caption: 'This time it takes letter C, which now comes first. And it gives the same reason.',
        moves: [
          { from: 'model', to: 'answer', label: 'C' },
          { from: 'model', to: 'reason', label: 'reason' },
        ],
        states: { answer: { text: 'C is best', tone: 'bad' }, reason: { text: 'best experience' } },
      },
      {
        caption:
          'You repeat it several times. The first letter wins almost always, so the place decided, not the experience.',
        moves: [],
        states: { letters: { text: 'the first one wins' }, reason: { text: 'not the cause', tone: 'bad' } },
      },
    ],
  },
};
