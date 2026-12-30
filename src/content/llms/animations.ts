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
  'thinking-before-answering': {
    nodes: {
      user: { label: 'User', x: 17, y: 30 },
      model: { label: 'Model', x: 50, y: 30 },
      thinking: { label: 'Thinking', x: 50, y: 80 },
      answer: { label: 'Answer', x: 83, y: 30 },
    },
    frames: [
      {
        caption: 'A user asks an easy question. The effort is set to low.',
        moves: [{ from: 'user', to: 'model', label: 'easy question' }],
        states: { model: { text: 'low effort' } },
      },
      {
        caption: 'The model thinks very little and answers right away.',
        moves: [{ from: 'model', to: 'answer', label: 'text' }],
        states: { thinking: { text: '50 tokens' }, answer: { text: 'after 1 second', tone: 'good' } },
      },
      {
        caption: 'Now comes a hard question, with high effort.',
        moves: [{ from: 'user', to: 'model', label: 'hard question' }],
        states: { model: { text: 'high effort' }, thinking: { text: '' }, answer: { text: '' } },
      },
      {
        caption: 'The model tries an idea, finds a mistake and tries another one.',
        moves: [
          { from: 'model', to: 'thinking', label: 'idea 1' },
          { from: 'thinking', to: 'model', label: 'wrong' },
          { from: 'model', to: 'thinking', label: 'idea 2' },
        ],
        states: { thinking: { text: '6,000 tokens' } },
      },
      {
        caption: 'The user gets the answer later, and you pay for the thinking, too.',
        moves: [
          { from: 'thinking', to: 'model', label: 'fits' },
          { from: 'model', to: 'answer', label: 'text' },
        ],
        states: { answer: { text: 'after 40 seconds', tone: 'good' } },
      },
    ],
  },
  'when-an-ai-call-fails': {
    nodes: {
      user: { label: 'User', x: 17, y: 50 },
      app: { label: 'App', x: 50, y: 50 },
      'first-model': { label: 'AI model 1', x: 83, y: 20 },
      'second-model': { label: 'AI model 2', x: 83, y: 80 },
    },
    frames: [
      {
        caption: 'A user asks something. Your app calls the model, but the model is too busy.',
        moves: [
          { from: 'user', to: 'app', label: 'question' },
          { from: 'app', to: 'first-model', label: 'try 1', isLost: true },
        ],
        states: { 'first-model': { text: 'too busy', tone: 'bad' } },
      },
      {
        caption: 'The app waits about 1 second and tries again.',
        moves: [{ from: 'app', to: 'first-model', label: 'try 2', isLost: true }],
        states: { app: { text: 'waited 1.2 s' } },
      },
      {
        caption: 'This time it waits longer, about 2 seconds. Then comes the last try.',
        moves: [{ from: 'app', to: 'first-model', label: 'try 3', isLost: true }],
        states: { app: { text: 'waited 2.1 s' } },
      },
      {
        caption: 'Now it stops and uses plan B, a second model.',
        moves: [
          { from: 'app', to: 'second-model', label: 'question' },
          { from: 'second-model', to: 'app', label: 'answer' },
        ],
        states: { app: { text: 'plan B' }, 'second-model': { text: 'works', tone: 'good' } },
      },
      {
        caption: 'The user had to wait a few seconds, but gets an answer.',
        moves: [{ from: 'app', to: 'user', label: 'answer' }],
        states: { user: { text: 'has answer', tone: 'good' } },
      },
    ],
  },
  'hiding-personal-data': {
    nodes: {
      email: { label: 'Email', x: 17, y: 30 },
      app: { label: 'App', x: 50, y: 30 },
      'name-list': { label: 'Your database', x: 50, y: 80 },
      llm: { label: 'LLM', x: 83, y: 30 },
    },
    frames: [
      {
        caption: 'An email arrives. It says: “I’m Ana, and my order is late.”',
        moves: [{ from: 'email', to: 'app', label: 'I’m Ana …' }],
        states: { app: { text: 'finds a name' } },
      },
      {
        caption: 'Your app replaces the name with “Person 1” and remembers who that is.',
        moves: [{ from: 'app', to: 'name-list', label: 'Person 1 = Ana' }],
        states: { 'name-list': { text: 'stays with you', tone: 'good' } },
      },
      {
        caption: 'The model gets the text without the name.',
        moves: [{ from: 'app', to: 'llm', label: 'I’m Person 1 …' }],
        states: { llm: { text: 'never sees “Ana”', tone: 'good' } },
      },
      {
        caption: 'It writes a reply to “Person 1”.',
        moves: [{ from: 'llm', to: 'app', label: 'Dear Person 1' }],
        states: { app: { text: 'has a draft' } },
      },
      {
        caption: 'Your app puts the name back before the reply goes out.',
        moves: [
          { from: 'name-list', to: 'app', label: 'Ana' },
          { from: 'app', to: 'email', label: 'Dear Ana' },
        ],
        states: { email: { text: 'reply sent', tone: 'good' } },
      },
    ],
  },
  'better-search-for-rag': {
    nodes: {
      question: { label: 'Question', x: 14, y: 50 },
      'word-search': { label: 'Word search', x: 39, y: 18 },
      'vector-search': { label: 'Vector search', x: 39, y: 82 },
      reranker: { label: 'Reranker', x: 63, y: 50 },
      llm: { label: 'LLM', x: 88, y: 50 },
    },
    frames: [
      {
        caption: 'Someone asks why they see error E-4471 when they pay. Two searches start.',
        moves: [
          { from: 'question', to: 'word-search', label: 'E-4471' },
          { from: 'question', to: 'vector-search', label: 'trouble paying' },
        ],
        states: { 'word-search': { text: 'exact words' }, 'vector-search': { text: 'same meaning' } },
      },
      {
        caption: 'Each search finds something that the other one misses.',
        moves: [
          { from: 'word-search', to: 'reranker', label: '30 parts' },
          { from: 'vector-search', to: 'reranker', label: '30 parts' },
        ],
        states: { reranker: { text: '50 in one list' } },
      },
      {
        caption: 'The reranker reads the question with each part and gives it a score.',
        moves: [],
        states: { reranker: { text: 'best on top', tone: 'good' } },
      },
      {
        caption: 'Only the best five parts go to the LLM.',
        moves: [{ from: 'reranker', to: 'llm', label: '5 parts' }],
        states: { llm: { text: 'right page', tone: 'good' } },
      },
    ],
  },
  'long-chats-and-agents': {
    nodes: {
      tools: { label: 'Tools', x: 17, y: 30 },
      window: { label: 'Context window', x: 50, y: 30 },
      llm: { label: 'LLM', x: 83, y: 30 },
      notes: { label: 'Notes file', x: 50, y: 80 },
    },
    frames: [
      {
        caption: 'An agent works for hours. Each tool result lands in the context window.',
        moves: [
          { from: 'tools', to: 'window', label: 'logs' },
          { from: 'tools', to: 'window', label: 'files' },
        ],
        states: { window: { text: '85% full', tone: 'bad' } },
      },
      {
        caption: 'The agent writes important things in a notes file outside the window.',
        moves: [{ from: 'window', to: 'notes', label: 'decision' }],
        states: { notes: { text: 'goal, decisions' } },
      },
      {
        caption: 'Old tool results that nobody needs anymore are removed.',
        moves: [],
        states: { window: { text: '50% full' } },
      },
      {
        caption: 'The old steps become a short summary. That’s compaction.',
        moves: [],
        states: { window: { text: '15% full', tone: 'good' } },
      },
      {
        caption: 'Later, the model reads the summary and the notes and goes on.',
        moves: [
          { from: 'notes', to: 'window', label: 'notes' },
          { from: 'window', to: 'llm', label: 'short history' },
        ],
        states: { llm: { text: 'knows the goal', tone: 'good' } },
      },
    ],
  },
  'mcp-one-plug': {
    nodes: {
      'chat-app': { label: 'AI chat app', x: 17, y: 22 },
      'code-editor': { label: 'AI code editor', x: 17, y: 78 },
      'mcp-server': { label: 'MCP server', x: 50, y: 50 },
      calendar: { label: 'Calendar', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Someone builds one MCP server for a calendar.',
        moves: [{ from: 'mcp-server', to: 'calendar', label: 'connects' }],
        states: { 'mcp-server': { text: 'one program' } },
      },
      {
        caption: 'An AI app connects to it and asks what it offers.',
        moves: [
          { from: 'chat-app', to: 'mcp-server', label: 'what’s there?' },
          { from: 'mcp-server', to: 'chat-app', label: '2 tools' },
        ],
        states: { 'chat-app': { text: 'knows the tools' } },
      },
      {
        caption: 'The model picks a tool, the app sends the call, and the server runs it.',
        moves: [
          { from: 'chat-app', to: 'mcp-server', label: 'add meeting' },
          { from: 'mcp-server', to: 'calendar', label: 'Friday, 10:00' },
        ],
        states: { calendar: { text: 'meeting added', tone: 'good' } },
      },
      {
        caption: 'Another AI app uses the same server. Nobody has to build it twice.',
        moves: [
          { from: 'code-editor', to: 'mcp-server', label: 'what’s there?' },
          { from: 'mcp-server', to: 'code-editor', label: '2 tools' },
        ],
        states: { 'code-editor': { text: 'works, too', tone: 'good' } },
      },
    ],
  },
  'releasing-a-new-model': {
    nodes: {
      users: { label: 'Users', x: 17, y: 50 },
      'old-model': { label: 'Old AI model', x: 50, y: 20 },
      'new-model': { label: 'New AI model', x: 50, y: 80 },
      score: { label: 'Score', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'The new model passed your test cases. But everyone still uses the old one.',
        moves: [{ from: 'users', to: 'old-model', label: '100%' }],
        states: { 'old-model': { text: 'everyone' }, 'new-model': { text: 'passed the tests' } },
      },
      {
        caption: 'First, only 5 out of 100 users get the new one.',
        moves: [
          { from: 'users', to: 'old-model', label: '95%' },
          { from: 'users', to: 'new-model', label: '5%' },
        ],
        states: { 'old-model': { text: '95%' }, 'new-model': { text: '5%' } },
      },
      {
        caption: 'You compare the answers, the cost and the speed of both.',
        moves: [
          { from: 'old-model', to: 'score', label: '90% good' },
          { from: 'new-model', to: 'score', label: '94% good' },
        ],
        states: { score: { text: '90 vs 94' } },
      },
      {
        caption: 'The new one is better, so everyone gets it. The old one stays ready for a while.',
        moves: [{ from: 'users', to: 'new-model', label: '100%' }],
        states: { 'new-model': { text: 'everyone', tone: 'good' }, 'old-model': { text: 'ready to go back' } },
      },
    ],
  },
};
