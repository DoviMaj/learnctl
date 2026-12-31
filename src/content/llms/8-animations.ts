import type { AnimationSet } from '../types.ts';

export const animations: AnimationSet = {
  'what-the-model-really-reads': {
    nodes: {
      customer: { label: 'Customer', x: 17, y: 20 },
      code: { label: 'Your code', x: 50, y: 20 },
      note: { label: 'Note on the wall', x: 83, y: 20 },
      text: { label: 'One long text', x: 50, y: 80 },
      model: { label: 'Model', x: 83, y: 80 },
    },
    frames: [
      {
        caption:
          'A customer asks a bike shop: “Can I get my bike today?” Your code puts the rules, the tools and this question into one text.',
        moves: [
          { from: 'customer', to: 'code', label: 'today?' },
          { from: 'code', to: 'text', label: 'rules, tools, question' },
        ],
        states: { text: { text: '3 parts' } },
      },
      {
        caption: 'The model reads all of it and asks for a tool: “Find repair 58.”',
        moves: [
          { from: 'text', to: 'model', label: '3 parts' },
          { from: 'model', to: 'code', label: 'find repair 58' },
        ],
        states: { model: { text: 'wants a tool' }, code: { text: 'runs the tool' } },
      },
      {
        caption: 'Your code adds the call and its result at the end. Then the model gets everything again.',
        moves: [
          { from: 'code', to: 'text', label: 'bike is ready' },
          { from: 'text', to: 'model', label: '5 parts' },
        ],
        states: { text: { text: '5 parts' }, model: { text: 'has an answer' }, code: { text: '' } },
      },
      {
        caption:
          'It answers: “Yes, come at 5.” But today the shop closes at 2. That was only on a note on the wall, and nobody told the model.',
        moves: [
          { from: 'model', to: 'code', label: 'yes, at 5' },
          { from: 'code', to: 'customer', label: 'yes, at 5' },
        ],
        states: { customer: { text: 'comes too late', tone: 'bad' }, note: { text: 'closes at 2', tone: 'bad' } },
      },
      {
        caption: 'So you change your code. Now it puts this note into the text, too.',
        moves: [
          { from: 'note', to: 'code', label: 'closes at 2' },
          { from: 'code', to: 'text', label: 'closes at 2' },
        ],
        states: {
          note: { text: 'in the text', tone: 'good' },
          text: { text: 'nothing missing', tone: 'good' },
          model: { text: '' },
          customer: { text: '' },
        },
      },
      {
        caption: 'The model reads the text again, and this time its answer is right: “Yes, come before 2.”',
        moves: [
          { from: 'text', to: 'model', label: 'all parts' },
          { from: 'model', to: 'code', label: 'before 2' },
          { from: 'code', to: 'customer', label: 'before 2' },
        ],
        states: { customer: { text: 'gets the bike', tone: 'good' } },
      },
    ],
  },
  'tools-an-agent-uses-well': {
    nodes: {
      agent: { label: 'AI agent', x: 16, y: 50 },
      get: { label: 'Tool: get', x: 50, y: 16 },
      fetch: { label: 'Tool: fetch', x: 50, y: 50 },
      info: { label: 'Tool: info', x: 50, y: 84 },
      find: { label: 'Tool: find room', x: 50, y: 50 },
      rooms: { label: 'Data about rooms', x: 84, y: 50 },
    },
    frames: [
      {
        caption:
          'An agent has to find a meeting room. Its three tools are called get, fetch and info. It can only guess.',
        moves: [],
        states: { agent: { text: 'which one?' } },
        appear: ['get', 'fetch', 'info'],
      },
      {
        caption: 'It tries one and gets “Error 7”. That explains nothing, so it sends the same again.',
        moves: [
          { from: 'agent', to: 'fetch', label: 'May 3' },
          { from: 'fetch', to: 'agent', label: 'Error 7' },
          { from: 'agent', to: 'fetch', label: 'May 3' },
          { from: 'fetch', to: 'agent', label: 'Error 7' },
        ],
        states: { agent: { text: '2 calls, no room', tone: 'bad' }, fetch: { text: 'Error 7', tone: 'bad' } },
      },
      {
        caption: 'You take all three away and build one tool that does the whole job.',
        moves: [],
        states: { agent: { text: '' } },
        vanish: ['get', 'fetch', 'info'],
      },
      {
        caption:
          'It’s called find room, and it asks for a day and the number of people. Now the agent knows which tool to take.',
        moves: [{ from: 'agent', to: 'find', label: 'May 3, 6 people' }],
        states: { agent: { text: 'sure' } },
        appear: ['find'],
      },
      {
        caption: 'The date is still wrong. But this error says how to do it: “Write the day like 2027-05-03.”',
        moves: [{ from: 'find', to: 'agent', label: 'like 2027-05-03' }],
        states: { agent: { text: 'knows the fix', tone: 'good' } },
      },
      {
        caption: 'The second call works, and room 4 is free.',
        moves: [
          { from: 'agent', to: 'find', label: '2027-05-03, 6' },
          { from: 'find', to: 'rooms', label: 'free?' },
          { from: 'rooms', to: 'find', label: 'room 4' },
          { from: 'find', to: 'agent', label: 'room 4' },
        ],
        states: { agent: { text: 'has a room', tone: 'good' }, rooms: { text: 'room 4 is free' } },
      },
    ],
  },
  'did-the-job-really-get-done': {
    nodes: {
      start: { label: 'Test data', x: 15, y: 50 },
      first: { label: 'AI run 1', x: 50, y: 16 },
      second: { label: 'AI run 2', x: 50, y: 50 },
      third: { label: 'AI run 3', x: 50, y: 84 },
      check: { label: 'Check', x: 85, y: 50 },
    },
    frames: [
      {
        caption:
          'Three runs get the same job: move a dentist appointment from Tuesday to Thursday. Each one starts with a fresh copy of the same calendar.',
        moves: [
          { from: 'start', to: 'first', label: 'copy 1' },
          { from: 'start', to: 'second', label: 'copy 2' },
          { from: 'start', to: 'third', label: 'copy 3' },
        ],
        states: { first: { text: 'works' }, second: { text: 'works' }, third: { text: 'works' } },
      },
      {
        caption: 'After a while, all three say that they’re done.',
        moves: [],
        states: { first: { text: '“Done”' }, second: { text: '“Done”' }, third: { text: '“Done”' } },
      },
      {
        caption:
          'The check looks into the calendars. In the third one, the appointment is there twice, on both days. So it’s 2 of 3.',
        moves: [
          { from: 'first', to: 'check', label: 'Thu' },
          { from: 'second', to: 'check', label: 'Thu' },
          { from: 'third', to: 'check', label: 'Tue and Thu' },
        ],
        states: {
          first: { text: 'right', tone: 'good' },
          second: { text: 'right', tone: 'good' },
          third: { text: 'twice', tone: 'bad' },
          check: { text: '2 of 3', tone: 'bad' },
        },
      },
      {
        caption:
          'You read the steps of run 3. The tool couldn’t delete the old date, but its answer didn’t say so. The agent just went on.',
        moves: [],
        states: { third: { text: 'step 3 failed', tone: 'bad' } },
      },
      {
        caption:
          'Now the tool says: “Not deleted. Try again.” You start all three again with fresh calendars, and this time it’s 3 of 3.',
        moves: [
          { from: 'start', to: 'first', label: 'new copy' },
          { from: 'start', to: 'second', label: 'new copy' },
          { from: 'start', to: 'third', label: 'new copy' },
          { from: 'first', to: 'check', label: 'Thu' },
          { from: 'second', to: 'check', label: 'Thu' },
          { from: 'third', to: 'check', label: 'Thu' },
        ],
        states: { third: { text: 'right', tone: 'good' }, check: { text: '3 of 3', tone: 'good' } },
      },
    ],
  },
  'one-program-not-forty-calls': {
    nodes: {
      model: { label: 'Model', x: 17, y: 24 },
      fridges: { label: '40 fridges', x: 83, y: 24 },
      sandbox: { label: 'Sandbox', x: 50, y: 80 },
    },
    frames: [
      {
        caption:
          'Which of the 40 fridges in a supermarket are too warm? The model asks for the first one and reads the result.',
        moves: [
          { from: 'model', to: 'fridges', label: 'fridge 1?' },
          { from: 'fridges', to: 'model', label: '4 degrees' },
        ],
        states: { model: { text: '1 result to read' } },
      },
      {
        caption:
          'It goes on like this, one by one. After ten fridges, there are ten results in its text, and 30 are still to come.',
        moves: [
          { from: 'model', to: 'fridges', label: 'fridge 10?' },
          { from: 'fridges', to: 'model', label: '3 degrees' },
        ],
        states: { model: { text: '10 results to read', tone: 'bad' } },
      },
      {
        caption: 'Now another way. The model writes one short program: “Ask all 40, and keep those over 5 degrees.”',
        moves: [{ from: 'model', to: 'sandbox', label: 'program' }],
        states: { sandbox: { text: 'runs it' } },
        startsOver: true,
      },
      {
        caption: 'The program asks every fridge. It runs in a sandbox, so it can reach the fridges and nothing else.',
        moves: [
          { from: 'sandbox', to: 'fridges', label: '40 calls' },
          { from: 'fridges', to: 'sandbox', label: '40 results' },
        ],
        states: { sandbox: { text: '40 results stay here' } },
      },
      {
        caption: 'The model gets one short answer: “Fridges 7 and 31.”',
        moves: [{ from: 'sandbox', to: 'model', label: '7 and 31' }],
        states: { model: { text: '1 result to read', tone: 'good' } },
      },
    ],
  },
  'one-agent-or-helpers': {
    nodes: {
      user: { label: 'User', x: 17, y: 20 },
      main: { label: 'Main AI agent', x: 17, y: 80 },
      helper: { label: 'AI helper', x: 83, y: 80 },
      websites: { label: 'Hotel websites', x: 83, y: 20 },
    },
    frames: [
      {
        caption: 'You need a hotel for six people. You also tell the agent that Mia uses a wheelchair.',
        moves: [{ from: 'user', to: 'main', label: '6 people, wheelchair' }],
        states: { main: { text: 'knows both' } },
      },
      {
        caption: 'The agent gives the search to a helper. But it writes only: “Find a hotel for six.”',
        moves: [{ from: 'main', to: 'helper', label: 'hotel for 6' }],
        states: { helper: { text: 'knows one thing' } },
      },
      {
        caption: 'The helper reads 30 pages in its own window. None of them lands in the window of the main agent.',
        moves: [{ from: 'websites', to: 'helper', label: '30 pages' }],
        states: { helper: { text: '30 pages' }, main: { text: 'lots of space', tone: 'good' } },
      },
      {
        caption:
          'It suggests a nice hotel with six beds and a lot of stairs. The helper didn’t know about the wheelchair.',
        moves: [{ from: 'helper', to: 'main', label: 'Hotel Sol, stairs' }],
        states: { main: { text: 'doesn’t fit', tone: 'bad' } },
      },
      {
        caption: 'So the main agent sends the task again, now with both limits. The helper reads more pages.',
        moves: [
          { from: 'main', to: 'helper', label: '6, no stairs' },
          { from: 'websites', to: 'helper', label: '20 pages' },
        ],
        states: { helper: { text: 'knows both', tone: 'good' }, main: { text: 'waits' } },
      },
      {
        caption: 'This hotel fits. The main agent’s window is still nearly empty, but you paid for two searches.',
        moves: [
          { from: 'helper', to: 'main', label: 'Hotel Mar' },
          { from: 'main', to: 'user', label: 'Hotel Mar' },
        ],
        states: { main: { text: 'it fits', tone: 'good' }, user: { text: 'happy', tone: 'good' } },
      },
    ],
  },
};
