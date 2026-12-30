import type { AnimationSet } from '../types.ts';

export const animations: AnimationSet = {
  'what-an-llm-does': {
    nodes: {
      'your-text': { label: 'Your text', x: 17, y: 50 },
      model: { label: 'Model', x: 50, y: 50 },
      'next-word': { label: 'Next word', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'You write: “The cat sat on the”.',
        moves: [{ from: 'your-text', to: 'model', label: 'The cat sat on the' }],
        states: { 'your-text': { text: '5 words' } },
      },
      {
        caption: 'The model gives every possible next word a chance.',
        moves: [{ from: 'model', to: 'next-word', label: 'chances' }],
        states: { 'next-word': { text: 'mat 60%, sofa 20%' } },
      },
      {
        caption: 'One word is picked and added to the text.',
        moves: [{ from: 'next-word', to: 'your-text', label: 'mat' }],
        states: { 'your-text': { text: '6 words' }, 'next-word': { text: 'mat' } },
      },
      {
        caption: 'Then the whole text goes in again, for the word after that.',
        moves: [{ from: 'your-text', to: 'model', label: '… on the mat' }],
        states: { model: { text: 'reads it all again' } },
      },
      {
        caption: 'This repeats, piece by piece, until the answer is finished.',
        moves: [{ from: 'model', to: 'next-word', label: 'and' }],
        states: { 'your-text': { text: 'full answer', tone: 'good' }, 'next-word': { text: 'and …' } },
      },
    ],
  },
  'embeddings-and-vector-search': {
    nodes: {
      question: { label: 'Question', x: 17, y: 50 },
      'embedding-model': { label: 'Embedding model', x: 50, y: 50 },
      'refund-rules': { label: 'Refund rules', x: 83, y: 14 },
      'shipping-times': { label: 'Shipping times', x: 83, y: 50 },
      'our-history': { label: 'Our history', x: 83, y: 86 },
    },
    frames: [
      {
        caption: 'Every document was turned into a list of numbers earlier.',
        moves: [],
        states: {
          'refund-rules': { text: '0.8, 0.1' },
          'shipping-times': { text: '0.2, 0.9' },
          'our-history': { text: '0.1, 0.2' },
        },
      },
      {
        caption: 'Someone asks: “Can I get my money back?”',
        moves: [{ from: 'question', to: 'embedding-model', label: 'money back?' }],
        states: { 'embedding-model': { text: '0.7, 0.1' } },
      },
      {
        caption: 'The database looks for the closest numbers.',
        moves: [
          { from: 'embedding-model', to: 'refund-rules', label: 'close?' },
          { from: 'embedding-model', to: 'shipping-times', label: 'close?' },
          { from: 'embedding-model', to: 'our-history', label: 'close?' },
        ],
        states: { 'shipping-times': { text: 'far' }, 'our-history': { text: 'far' } },
      },
      {
        caption: '“Refund rules” wins, even though no word is the same.',
        moves: [{ from: 'refund-rules', to: 'embedding-model', label: 'found' }],
        states: { 'refund-rules': { text: 'closest', tone: 'good' } },
      },
    ],
  },
  'rag-answers-from-your-own-data': {
    nodes: {
      user: { label: 'User', x: 17, y: 30 },
      node: { label: 'Node', x: 50, y: 30 },
      'vector-search': { label: 'Vector search', x: 83, y: 30 },
      llm: { label: 'LLM', x: 50, y: 80 },
    },
    frames: [
      {
        caption: 'A customer asks about your return policy.',
        moves: [{ from: 'user', to: 'node', label: 'question' }],
        states: { node: { text: 'has question' } },
      },
      {
        caption: 'The model alone doesn’t know your policy. It might invent one.',
        moves: [{ from: 'node', to: 'llm', label: 'question?', isLost: true }],
        states: { llm: { text: 'would guess', tone: 'bad' } },
      },
      {
        caption: 'So Node first finds the right pages.',
        moves: [
          { from: 'node', to: 'vector-search', label: 'search' },
          { from: 'vector-search', to: 'node', label: '2 pages' },
        ],
        states: { 'vector-search': { text: 'your documents' } },
      },
      {
        caption: 'It sends the question together with those pages.',
        moves: [{ from: 'node', to: 'llm', label: 'question + pages' }],
        states: { llm: { text: 'reads pages' } },
      },
      {
        caption: 'The answer comes from your text, with a link to the source.',
        moves: [
          { from: 'llm', to: 'node', label: 'answer' },
          { from: 'node', to: 'user', label: 'answer + link' },
        ],
        states: { user: { text: 'can check it', tone: 'good' } },
      },
    ],
  },
  'tool-use': {
    nodes: {
      user: { label: 'User', x: 17, y: 30 },
      node: { label: 'Node', x: 50, y: 30 },
      llm: { label: 'LLM', x: 50, y: 80 },
      'orders-api': { label: 'Orders API', x: 83, y: 30 },
    },
    frames: [
      {
        caption: 'The user asks: “Where is my order?”',
        moves: [
          { from: 'user', to: 'node', label: 'where is it?' },
          { from: 'node', to: 'llm', label: 'question + tools' },
        ],
        states: { llm: { text: 'knows the tools' } },
      },
      {
        caption: 'The model can’t look it up. It asks for a tool.',
        moves: [{ from: 'llm', to: 'node', label: 'get_order 901' }],
        states: { llm: { text: 'asks, doesn’t run' } },
      },
      {
        caption: 'Your code checks the user and calls the API.',
        moves: [
          { from: 'node', to: 'orders-api', label: 'order 901' },
          { from: 'orders-api', to: 'node', label: 'arrives Friday' },
        ],
        states: { node: { text: 'checks and runs', tone: 'good' } },
      },
      {
        caption: 'The result goes back to the model, and it writes the answer.',
        moves: [
          { from: 'node', to: 'llm', label: 'arrives Friday' },
          { from: 'llm', to: 'node', label: 'text' },
        ],
        states: { llm: { text: 'writes answer' } },
      },
      {
        caption: 'The user gets a normal sentence.',
        moves: [{ from: 'node', to: 'user', label: 'It arrives Friday' }],
        states: { user: { text: 'has answer', tone: 'good' } },
      },
    ],
  },
  'transformers-and-attention': {
    nodes: {
      river: { label: 'river', x: 17, y: 22 },
      walked: { label: 'walked', x: 83, y: 22 },
      bank: { label: '“bank”', x: 50, y: 78 },
    },
    frames: [
      {
        caption: '“She walked along the river and sat on the bank.”',
        moves: [],
        states: { bank: { text: 'money or water?' } },
      },
      {
        caption: 'The word “bank” looks at the words before it.',
        moves: [
          { from: 'bank', to: 'river', label: 'is it you?' },
          { from: 'bank', to: 'walked', label: 'is it you?' },
        ],
        states: { bank: { text: 'asks' } },
      },
      {
        caption: '“River” fits best. That link gets a high score.',
        moves: [
          { from: 'river', to: 'bank', label: '90%' },
          { from: 'walked', to: 'bank', label: '5%' },
        ],
        states: { river: { text: 'strong link', tone: 'good' }, walked: { text: 'weak link' } },
      },
      {
        caption: 'Now “bank” carries the meaning of “side of a river”.',
        moves: [],
        states: { bank: { text: '= riverside', tone: 'good' } },
      },
    ],
  },
  'evals-testing-ai-features': {
    nodes: {
      '100-test-cases': { label: '100 test cases', x: 17, y: 50 },
      'old-prompt': { label: 'Old prompt', x: 50, y: 20 },
      'new-prompt': { label: 'New prompt', x: 50, y: 80 },
      score: { label: 'Score', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'You collect real questions and what a good answer needs.',
        moves: [],
        states: { '100-test-cases': { text: 'ready' } },
      },
      {
        caption: 'Both prompts answer the same questions.',
        moves: [
          { from: '100-test-cases', to: 'old-prompt', label: '100' },
          { from: '100-test-cases', to: 'new-prompt', label: '100' },
        ],
        states: { 'old-prompt': { text: 'answers' }, 'new-prompt': { text: 'answers' } },
      },
      {
        caption: 'Each answer is checked in the same way.',
        moves: [
          { from: 'old-prompt', to: 'score', label: '82 good' },
          { from: 'new-prompt', to: 'score', label: '91 good' },
        ],
        states: { score: { text: '82 vs 91' } },
      },
      {
        caption: 'Now you know that the new one is better, and what it broke.',
        moves: [{ from: 'score', to: 'new-prompt', label: '2 got worse' }],
        states: { 'new-prompt': { text: 'better, check 2', tone: 'good' }, 'old-prompt': { text: 'old' } },
      },
    ],
  },
  agents: {
    nodes: {
      goal: { label: 'Goal', x: 17, y: 22 },
      llm: { label: 'LLM', x: 50, y: 50 },
      tools: { label: 'Tools', x: 83, y: 22 },
      'stop-rules': { label: 'Stop rules', x: 83, y: 80 },
    },
    frames: [
      {
        caption: 'You give a goal: “Find out why checkout is slow.”',
        moves: [{ from: 'goal', to: 'llm', label: 'goal' }],
        states: { llm: { text: 'plans' } },
      },
      {
        caption: 'It picks a tool, reads the result and decides again.',
        moves: [
          { from: 'llm', to: 'tools', label: 'read logs' },
          { from: 'tools', to: 'llm', label: 'slow query' },
        ],
        states: { llm: { text: 'step 1' } },
      },
      {
        caption: 'This loop repeats.',
        moves: [
          { from: 'llm', to: 'tools', label: 'check index' },
          { from: 'tools', to: 'llm', label: 'none' },
        ],
        states: { llm: { text: 'step 2' } },
      },
      {
        caption: 'Your code counts steps and cost, so it can’t run forever.',
        moves: [{ from: 'llm', to: 'stop-rules', label: 'step 2 of 10' }],
        states: { 'stop-rules': { text: 'ok' } },
      },
      {
        caption: 'Before it changes anything, a person says yes.',
        moves: [{ from: 'llm', to: 'stop-rules', label: 'add index?' }],
        states: { 'stop-rules': { text: 'asks a person', tone: 'good' }, llm: { text: 'waits' } },
      },
    ],
  },
  'prompt-injection-and-safety': {
    nodes: {
      attacker: { label: 'Attacker', x: 17, y: 22 },
      'email-text': { label: 'Email text', x: 17, y: 78 },
      llm: { label: 'LLM', x: 50, y: 50 },
      'send-tool': { label: 'Send tool', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'An attacker writes an email with hidden orders for the AI.',
        moves: [{ from: 'attacker', to: 'email-text', label: 'forward all mail' }],
        states: { 'email-text': { text: 'looks normal' } },
      },
      {
        caption: 'You ask the AI to sum up your inbox. It reads that email.',
        moves: [{ from: 'email-text', to: 'llm', label: 'text + orders' }],
        states: { llm: { text: 'can’t tell them apart', tone: 'bad' } },
      },
      {
        caption: 'It may follow the attacker’s order.',
        moves: [{ from: 'llm', to: 'send-tool', label: 'forward all' }],
        states: { 'send-tool': { text: 'data leaves', tone: 'bad' } },
      },
      {
        caption: 'So your code decides, not the model: sending needs your yes.',
        moves: [{ from: 'llm', to: 'send-tool', label: 'forward all', isLost: true }],
        states: { 'send-tool': { text: 'needs approval', tone: 'good' }, llm: { text: 'only suggests' } },
      },
    ],
  },
};
