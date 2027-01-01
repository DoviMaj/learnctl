import type { AnimationSet } from '../types.ts';

const EMPTY_BITS = ['0', '0', '0', '0', '0', '0', '0', '0'];

export const animations: AnimationSet = {
  'cs-binary': {
    nodes: {},
    model: {
      world: 'computer',
      rows: {
        worth: {
          piece: 'plate',
          at: [0, 0],
          cells: ['128', '64', '32', '16', '8', '4', '2', '1'],
          label: { text: 'What each bit is worth', at: [-0.5, -0.5] },
        },
        bits: { piece: 'bit', at: [0, 3.1], cells: EMPTY_BITS, label: { text: 'One byte', at: [0, 0.9, 0.7] } },
        total: {
          piece: 'display',
          at: [3, 6],
          cells: ['0'],
          label: { text: 'The number', at: [2.6, 1.9], side: 'below' },
        },
      },
      wires: [0, 1, 2, 3, 4, 5, 6, 7].map((bit) => [`worth[${bit}]`, `bits[${bit}]`]),
      room: { top: 42, bottom: 28 },
    },
    frames: [
      {
        caption: 'These 8 cells are the bits of one byte. Behind each bit you see what it’s worth.',
        moves: [],
        states: {},
      },
      {
        caption: 'We want the number 13. The 8 fits, so its bit becomes 1.',
        moves: [
          { from: 'worth[4]', to: 'bits[4]', label: '8' },
          { from: 'bits[4]', to: 'total', label: '+ 8' },
        ],
        states: {},
        rows: { bits: { cells: { 4: '1' }, tones: { 4: 'marked' } }, total: { cells: { 0: '8' } } },
      },
      {
        caption: 'The 4 fits too. Together that’s 12.',
        moves: [
          { from: 'worth[5]', to: 'bits[5]', label: '4' },
          { from: 'bits[5]', to: 'total', label: '+ 4' },
        ],
        states: {},
        rows: { bits: { cells: { 5: '1' }, tones: { 5: 'marked' } }, total: { cells: { 0: '12' } } },
      },
      {
        caption: 'With the 2 it would be 14, so that bit stays 0. With the 1, it’s 13.',
        moves: [
          { from: 'worth[7]', to: 'bits[7]', label: '1' },
          { from: 'bits[7]', to: 'total', label: '+ 1' },
        ],
        states: {},
        rows: { bits: { cells: { 7: '1' }, tones: { 7: 'marked' } }, total: { cells: { 0: '13' } } },
      },
      {
        caption: '8 plus 4 plus 1 is 13. So in binary, 13 is 0000 1101.',
        moves: [],
        states: {},
        rows: { bits: { tones: { 4: 'good', 5: 'good', 7: 'good' } }, total: { tones: { 0: 'good' } } },
      },
    ],
  },
  'cs-stack': {
    nodes: {},
    model: {
      world: 'computer',
      rows: {
        program: { piece: 'slab', at: [0, 0], cells: ['Your program', 'starts'] },
        second: { piece: 'slab', at: [0, 0, 1.35], cells: ['sum(2)', '2 + ?'] },
        first: { piece: 'slab', at: [0, 0, 2.7], cells: ['sum(1)', '1 + ?'] },
        base: { piece: 'slab', at: [0, 0, 4.05], cells: ['sum(0)', '0'] },
      },
      room: { right: 150 },
    },
    frames: [
      {
        caption: 'Your program calls sum(2), which adds up 2, 1 and 0. The call gets a frame on top.',
        moves: [],
        states: {},
        appear: ['second'],
        rows: { program: { cells: { 1: 'waits' } }, second: { tones: { 0: 'marked', 1: 'marked' } } },
      },
      {
        caption: 'sum(2) needs sum(1) first, and that needs sum(0). Each call gets a frame of its own.',
        moves: [],
        states: {},
        appear: ['first', 'base'],
        rows: { base: { tones: { 0: 'marked', 1: 'marked' } } },
      },
      {
        caption: 'sum(0) is where it stops. It returns 0, and its frame goes away.',
        moves: [{ from: 'base[1]', to: 'first[1]', label: '0' }],
        states: {},
        vanish: ['base'],
        rows: { first: { cells: { 1: '1 + 0 = 1' }, tones: { 1: 'marked' } } },
      },
      {
        caption: 'sum(1) returns 1 to sum(2), which was waiting for exactly that.',
        moves: [{ from: 'first[1]', to: 'second[1]', label: '1' }],
        states: {},
        vanish: ['first'],
        rows: { second: { cells: { 1: '2 + 1 = 3' }, tones: { 1: 'marked' } } },
      },
      {
        caption: 'sum(2) returns 3. The pile is as small as before, and your program goes on.',
        moves: [{ from: 'second[1]', to: 'program[1]', label: '3' }],
        states: {},
        vanish: ['second'],
        rows: { program: { cells: { 1: 'has 3' }, tones: { 1: 'good' } } },
      },
    ],
  },
  'cs-collisions': {
    nodes: {},
    model: {
      world: 'computer',
      rows: {
        small: {
          piece: 'slot',
          at: [0, 0],
          cells: ['', '', 'cat', ''],
          hasIndexes: true,
          label: { text: '4 slots', at: [0, 0.4, 0.7] },
        },
        // The free board in front of the slots, where a new key comes in
        lane: { piece: 'held', at: [1.905, 2.6], cells: ['bird', '', ''] },
        large: {
          piece: 'slot',
          at: [0, 3.3],
          cells: ['', '', '', '', '', '', '', ''],
          hasIndexes: true,
          cellSize: [1.1, 1.1],
          label: { text: '8 slots', at: [0, 0.4, 0.7] },
        },
      },
      room: { top: 30 },
    },
    frames: [
      {
        caption: '“cat” is in slot 2. Now “bird” comes, and its slot is 2 as well.',
        moves: [{ from: 'lane[0]', to: 'lane[1]', label: 'bird' }],
        states: {},
        rows: { lane: { cells: { 0: '', 1: 'bird' } }, small: { tones: { 2: 'bad' } } },
      },
      {
        caption: 'Slot 2 is taken, so “bird” goes into the next free slot.',
        moves: [{ from: 'lane[1]', to: 'small[3]', label: 'bird' }],
        states: {},
        rows: { lane: { cells: { 1: '' } }, small: { cells: { 3: 'bird' }, tones: { 3: 'marked' } } },
        vanish: ['lane'],
      },
      {
        caption: 'To find “bird”, the table starts at slot 2 again, sees “cat”, and looks one slot further.',
        moves: [{ from: 'small[2]', to: 'small[3]', label: 'bird', isSearch: true }],
        places: {},
        states: {},
        rows: { small: { tones: { 3: 'good' }, pointers: { '1st': 2, '2nd': 3 } } },
      },
      {
        caption: 'Before it gets too full, the table takes 8 slots. Now every key gets its slot calculated again.',
        moves: [
          { from: 'small[2]', to: 'large[6]', label: 'cat' },
          { from: 'small[3]', to: 'large[2]', label: 'bird' },
        ],
        states: {},
        appear: ['large'],
        // The old row moves back and gets smaller, so that the new one has room
        places: { small: { at: [3, 0], cellSize: [1, 1] } },
        vanish: ['small'],
        rows: {
          small: { cells: { 2: '', 3: '' }, pointers: { '1st': null, '2nd': null } },
          large: { cells: { 6: 'cat', 2: 'bird' }, tones: { 6: 'marked', 2: 'marked' } },
        },
      },
      {
        caption: '“cat” is now in slot 6, and “bird” in slot 2. They don’t collide any more.',
        moves: [],
        places: {},
        states: {},
        rows: { large: { tones: { 6: 'good', 2: 'good' } } },
      },
    ],
  },
};
