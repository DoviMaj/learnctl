import type { AnimationSet } from '../types.ts';

export const animations: AnimationSet = {
  'how-a-request-travels': {
    nodes: {
      browser: { label: 'Browser', x: 17, y: 50 },
      'node-api': { label: 'Node API', x: 50, y: 50 },
      postgres: { label: 'Postgres', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Someone opens product 12, and the browser asks your server.',
        moves: [{ from: 'browser', to: 'node-api', label: 'product 12' }],
        states: { browser: { text: 'waiting' } },
      },
      {
        caption: 'Node checks who is asking and what they may see.',
        moves: [],
        states: { 'node-api': { text: 'checking' } },
      },
      {
        caption: 'It asks the database for the data.',
        moves: [{ from: 'node-api', to: 'postgres', label: 'get 12' }],
        states: { 'node-api': { text: 'waiting' }, postgres: { text: 'looking' } },
      },
      {
        caption: 'The data goes back through Node to the browser.',
        moves: [
          { from: 'postgres', to: 'node-api', label: 'data' },
          { from: 'node-api', to: 'browser', label: 'answer' },
        ],
        states: {
          'node-api': { text: 'done' },
          postgres: { text: 'done' },
          browser: { text: 'shows product', tone: 'good' },
        },
      },
    ],
  },
  'rough-numbers': {
    nodes: {
      day: { label: 'One day', x: 17, y: 50 },
      database: { label: 'Database', x: 50, y: 50 },
      second: { label: 'One second', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Your app gets 1 million requests a day. Is that a lot?',
        moves: [],
        states: { day: { text: '1 million' }, second: { text: 'how many?' } },
      },
      {
        caption: 'Cut the day into its 86,400 seconds. Each second gets only a thin slice.',
        moves: [],
        states: {},
      },
      {
        caption: 'In that slice are about 12 requests.',
        moves: [],
        states: { second: { text: 'about 12' } },
      },
      {
        caption: 'People don’t come evenly, so plan for a busy moment with 10 times as many.',
        moves: [],
        states: { second: { text: 'busy: 120' } },
      },
      {
        caption: 'One database can often handle 1,000 per second. So one is enough, with lots of room.',
        moves: [],
        states: { database: { text: 'takes 1,000' } },
        appear: ['database'],
      },
    ],
  },
  'sql-and-nosql': {
    nodes: {
      customers: { label: 'Customers', x: 17, y: 50 },
      orders: { label: 'Orders', x: 50, y: 50 },
      carts: { label: 'Carts', x: 83, y: 50 },
    },
    frames: [
      {
        caption:
          'SQL keeps data in tables, where all rows have the same fields. A document store keeps folders, and each can hold something else.',
        moves: [],
        states: {},
      },
      {
        caption: 'An order only has the ID of its customer. A JOIN finds that customer in the other table.',
        moves: [],
        states: {},
      },
      {
        caption: 'Tables have rules. Ana is already a customer, so a second row with her email is refused.',
        moves: [],
        states: {},
      },
      {
        caption: 'Ana’s cart is one folder with everything in it. You ask for it by its ID and get it all at once.',
        moves: [],
        states: {},
      },
      {
        caption:
          'Now a new question: who wants shoes? SQL can tell you. With folders, you may have to look into every one.',
        moves: [],
        states: {},
      },
    ],
  },
  cache: {
    nodes: {
      shopper: { label: 'Shopper', x: 17, y: 50 },
      node: { label: 'Node', x: 50, y: 50 },
      redis: { label: 'Redis', x: 83, y: 20 },
      postgres: { label: 'Postgres', x: 83, y: 80 },
    },
    frames: [
      {
        caption: 'A shopper opens product 12.',
        moves: [{ from: 'shopper', to: 'node', label: 'product 12', carries: 'question' }],
        states: { postgres: { text: '0 reads' } },
      },
      {
        caption: 'Node checks Redis first. There’s no copy yet.',
        moves: [
          { from: 'node', to: 'redis', label: 'have it?', carries: 'question' },
          { from: 'redis', to: 'node', label: 'no', carries: 'question' },
        ],
        states: {},
      },
      {
        caption: 'So Node reads the database.',
        moves: [
          { from: 'node', to: 'postgres', label: 'read', carries: 'question' },
          { from: 'postgres', to: 'node', label: 'product 12', carries: 'content' },
        ],
        states: { postgres: { text: '1 read' } },
      },
      {
        caption: 'It saves a copy in Redis for next time and sends the page.',
        moves: [
          { from: 'node', to: 'redis', label: 'copy', carries: 'content' },
          { from: 'node', to: 'shopper', label: 'page', carries: 'content' },
        ],
        states: {},
      },
      {
        caption: 'Another shopper opens the same product.',
        moves: [{ from: 'shopper', to: 'node', label: 'product 12', carries: 'question' }],
        states: {},
      },
      {
        caption: 'Redis has it now, so the database does nothing.',
        moves: [
          { from: 'node', to: 'redis', label: 'have it?', carries: 'question' },
          { from: 'redis', to: 'node', label: 'copy', carries: 'content' },
          { from: 'node', to: 'shopper', label: 'page', carries: 'content' },
        ],
        states: { postgres: { text: 'still 1', tone: 'good' } },
      },
    ],
  },
  cdn: {
    nodes: {
      'ana-madrid': { label: 'Ana', x: 17, y: 22 },
      'ben-madrid': { label: 'Ben', x: 17, y: 78 },
      'cdn-in-madrid': { label: 'CDN', x: 50, y: 50 },
      'your-server-us': { label: 'Server', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Ana opens a page. Her request goes to the nearest CDN server.',
        moves: [{ from: 'ana-madrid', to: 'cdn-in-madrid', label: 'photo?', carries: 'question' }],
        states: { 'your-server-us': { text: '0 trips' } },
      },
      {
        caption: 'It has no copy, so it asks your server far away. That’s slow, but only once.',
        moves: [
          { from: 'cdn-in-madrid', to: 'your-server-us', label: 'photo?', carries: 'question' },
          { from: 'your-server-us', to: 'cdn-in-madrid', label: 'photo', carries: 'content' },
        ],
        states: { 'your-server-us': { text: '1 trip' } },
      },
      {
        caption: 'Ana gets her photo.',
        moves: [{ from: 'cdn-in-madrid', to: 'ana-madrid', label: 'photo', carries: 'content' }],
        states: {},
      },
      {
        caption: 'Ben asks for the same photo. The copy is already in Madrid.',
        moves: [
          { from: 'ben-madrid', to: 'cdn-in-madrid', label: 'photo?', carries: 'question' },
          { from: 'cdn-in-madrid', to: 'ben-madrid', label: 'photo', carries: 'content' },
        ],
        states: { 'your-server-us': { text: 'still 1', tone: 'good' } },
      },
    ],
  },
  'load-balancer-and-stateless-servers': {
    nodes: {
      ana: { label: 'Ana', x: 17, y: 50 },
      'server-1': { label: 'Server 1', x: 50, y: 22 },
      'server-2': { label: 'Server 2', x: 50, y: 78 },
      redis: { label: 'Redis', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Ana logs in. Server 1 keeps it in its own memory.',
        moves: [{ from: 'ana', to: 'server-1', label: 'log in' }],
        states: { ana: { text: 'logged in' }, 'server-1': { text: 'knows Ana' } },
      },
      {
        caption: 'Her next click goes to server 2, which doesn’t know her.',
        moves: [{ from: 'ana', to: 'server-2', label: 'my orders' }],
        states: { 'server-2': { text: 'who is this?', tone: 'bad' } },
      },
      {
        caption: 'Ana has to log in again.',
        moves: [{ from: 'server-2', to: 'ana', label: 'log in please' }],
        states: { ana: { text: 'logged out', tone: 'bad' } },
      },
      {
        caption: 'The fix: keep logins in Redis, where every server can see them.',
        moves: [
          { from: 'ana', to: 'server-1', label: 'log in' },
          { from: 'server-1', to: 'redis', label: 'save' },
        ],
        states: {
          ana: { text: 'logged in' },
          redis: { text: 'knows Ana', tone: 'good' },
          'server-1': { text: 'no memory' },
          'server-2': { text: 'no memory' },
        },
      },
      {
        caption: 'Now server 2 can look her up, and any server works.',
        moves: [
          { from: 'ana', to: 'server-2', label: 'my orders' },
          { from: 'server-2', to: 'redis', label: 'who?' },
          { from: 'redis', to: 'server-2', label: 'Ana' },
          { from: 'server-2', to: 'ana', label: 'orders' },
        ],
        states: { ana: { text: 'sees orders', tone: 'good' }, 'server-2': { text: 'knows Ana', tone: 'good' } },
      },
    ],
  },
  index: {
    nodes: {
      query: { label: 'Query', x: 19, y: 50 },
      'orders-table': { label: 'Orders table', x: 78, y: 22 },
      index: { label: 'Index', x: 78, y: 78 },
    },
    frames: [
      {
        caption: '“Give me the newest 50 orders for store 7.”',
        moves: [{ from: 'query', to: 'orders-table', label: 'store 7?' }],
        states: { 'orders-table': { text: '20M rows' }, index: { text: 'none yet' } },
      },
      {
        caption: 'Without an index, the database reads every row to find them.',
        moves: [],
        states: { 'orders-table': { text: 'reads 20M rows', tone: 'bad' } },
      },
      {
        caption: 'Now add an index: orders sorted by store, then by date.',
        moves: [],
        states: { 'orders-table': { text: '20M rows' }, index: { text: 'store, date' } },
      },
      {
        caption: 'The query jumps straight to store 7 in the index.',
        moves: [{ from: 'query', to: 'index', label: 'store 7?' }],
        states: { index: { text: 'found it' } },
      },
      {
        caption: 'The index points to the 50 newest rows, and only those are read.',
        moves: [
          { from: 'index', to: 'orders-table', label: 'these 50' },
          { from: 'orders-table', to: 'query', label: '50 orders' },
        ],
        states: { 'orders-table': { text: 'reads 50 rows', tone: 'good' }, query: { text: 'fast', tone: 'good' } },
      },
    ],
  },
  'transaction-and-atomic-update': {
    nodes: {
      node: { label: 'Node', x: 19, y: 50 },
      stock: { label: 'Stock', x: 78, y: 22 },
      order: { label: 'Order', x: 78, y: 78 },
    },
    frames: [
      {
        caption: 'Node starts a transaction.',
        moves: [],
        states: { node: { text: 'BEGIN' }, stock: { text: '5 left' }, order: { text: 'none' } },
      },
      {
        caption: 'It reserves one item. The change isn’t final yet.',
        moves: [{ from: 'node', to: 'stock', label: 'minus 1' }],
        states: { stock: { text: '4, not final' } },
      },
      {
        caption: 'The server crashes before it creates the order.',
        moves: [],
        states: { node: { text: 'crashed', tone: 'bad' } },
      },
      {
        caption: 'The transaction never finished, so the database undoes it.',
        moves: [],
        states: { stock: { text: '5 left', tone: 'good' }, order: { text: 'none' } },
      },
      {
        caption: 'Node restarts and tries again. This time both changes are made.',
        moves: [
          { from: 'node', to: 'stock', label: 'minus 1' },
          { from: 'node', to: 'order', label: 'create' },
        ],
        states: { node: { text: 'BEGIN' }, stock: { text: '4, not final' }, order: { text: 'new, not final' } },
      },
      {
        caption: 'COMMIT makes both final at the same moment.',
        moves: [],
        states: {
          node: { text: 'COMMIT', tone: 'good' },
          stock: { text: '4 left', tone: 'good' },
          order: { text: 'pending', tone: 'good' },
        },
      },
    ],
  },
  idempotency: {
    nodes: {
      browser: { label: 'Browser', x: 17, y: 50 },
      node: { label: 'Node', x: 50, y: 50 },
      database: { label: 'Database', x: 83, y: 20 },
      provider: { label: 'Provider', x: 83, y: 80 },
    },
    frames: [
      {
        caption: 'The shopper clicks Pay. The request carries a key.',
        moves: [{ from: 'browser', to: 'node', label: 'key 7f3a' }],
        states: { provider: { text: '0 charges' } },
      },
      {
        caption: 'Node saves the key. It’s new, so this is a new purchase.',
        moves: [{ from: 'node', to: 'database', label: 'save key' }],
        states: { database: { text: 'key 7f3a' } },
      },
      {
        caption: 'The card is charged once. The provider gets the key too.',
        moves: [{ from: 'node', to: 'provider', label: 'charge' }],
        states: { provider: { text: '1 charge' } },
      },
      {
        caption: 'The network drops, and the answer never reaches the browser.',
        moves: [{ from: 'node', to: 'browser', label: 'paid', isLost: true }],
        states: { browser: { text: 'no answer', tone: 'bad' } },
      },
      {
        caption: 'The shopper clicks again. The browser sends the same key.',
        moves: [{ from: 'browser', to: 'node', label: 'key 7f3a' }],
        states: { browser: { text: 'waiting' } },
      },
      {
        caption: 'Node finds the key, so it knows this is a repeat.',
        moves: [{ from: 'node', to: 'database', label: 'seen it?' }],
        states: { database: { text: 'already here', tone: 'good' } },
      },
      {
        caption: 'It returns the first result. No second charge.',
        moves: [{ from: 'node', to: 'browser', label: 'first result' }],
        states: { browser: { text: 'paid', tone: 'good' }, provider: { text: 'still 1 charge', tone: 'good' } },
      },
    ],
  },
  'queue-and-worker': {
    nodes: {
      storage: { label: 'Storage', x: 17, y: 50 },
      queue: { label: 'Queue', x: 50, y: 50 },
      'worker-1': { label: 'Worker 1', x: 83, y: 18 },
      'worker-2': { label: 'Worker 2', x: 83, y: 50 },
      'worker-3': { label: 'Worker 3', x: 83, y: 82 },
    },
    frames: [
      {
        caption: 'Four videos arrive. Each becomes a job in the queue.',
        moves: [{ from: 'storage', to: 'queue', label: '4 jobs' }],
        states: {
          queue: { text: '4 waiting' },
          'worker-1': { text: 'ready' },
          'worker-2': { text: 'not running' },
          'worker-3': { text: 'not running' },
        },
      },
      {
        caption: 'One worker takes one job. The other three wait.',
        moves: [{ from: 'queue', to: 'worker-1', label: 'job 1' }],
        states: { queue: { text: '3 waiting', tone: 'bad' }, 'worker-1': { text: 'job 1' } },
      },
      {
        caption: 'The queue is long, so you start two more workers.',
        moves: [],
        states: { 'worker-2': { text: 'ready', tone: 'good' }, 'worker-3': { text: 'ready', tone: 'good' } },
      },
      {
        caption: 'Now three jobs run at once.',
        moves: [
          { from: 'queue', to: 'worker-2', label: 'job 2' },
          { from: 'queue', to: 'worker-3', label: 'job 3' },
        ],
        states: { queue: { text: '1 waiting' }, 'worker-2': { text: 'job 2' }, 'worker-3': { text: 'job 3' } },
      },
      {
        caption: 'Worker 1 finishes and takes the last one. The API never slowed down.',
        moves: [{ from: 'queue', to: 'worker-1', label: 'job 4' }],
        states: { queue: { text: 'empty', tone: 'good' }, 'worker-1': { text: 'job 4' } },
      },
    ],
  },
  'retries-waiting-and-the-dead-letter-queue': {
    nodes: {
      'worker-a': { label: 'Worker A', x: 17, y: 18 },
      'worker-b': { label: 'Worker B', x: 17, y: 50 },
      'worker-c': { label: 'Worker C', x: 17, y: 82 },
      'email-service': { label: 'Email service', x: 78, y: 50 },
    },
    frames: [
      {
        caption: 'Three workers call the service together. It’s overloaded, and all of them fail.',
        moves: [
          { from: 'worker-a', to: 'email-service', label: 'call' },
          { from: 'worker-b', to: 'email-service', label: 'call' },
          { from: 'worker-c', to: 'email-service', label: 'call' },
        ],
        states: {
          'email-service': { text: 'overloaded', tone: 'bad' },
          'worker-a': { text: 'failed', tone: 'bad' },
          'worker-b': { text: 'failed', tone: 'bad' },
          'worker-c': { text: 'failed', tone: 'bad' },
        },
      },
      {
        caption: 'Each one waits about a second, a little more or less at random.',
        moves: [],
        states: {
          'worker-a': { text: 'wait 1.2 s' },
          'worker-b': { text: 'wait 0.8 s' },
          'worker-c': { text: 'wait 1.5 s' },
        },
      },
      {
        caption: 'Worker B goes first and gets through.',
        moves: [{ from: 'worker-b', to: 'email-service', label: 'call' }],
        states: { 'worker-b': { text: 'done', tone: 'good' }, 'email-service': { text: 'recovering' } },
      },
      {
        caption: 'Worker A tries too early and fails again, so its next wait is longer.',
        moves: [{ from: 'worker-a', to: 'email-service', label: 'call' }],
        states: { 'worker-a': { text: 'wait 2.3 s' } },
      },
      {
        caption: 'Worker C gets through.',
        moves: [{ from: 'worker-c', to: 'email-service', label: 'call' }],
        states: { 'worker-c': { text: 'done', tone: 'good' } },
      },
      {
        caption: 'Worker A tries again. Spread out like this, the service could recover.',
        moves: [{ from: 'worker-a', to: 'email-service', label: 'call' }],
        states: { 'worker-a': { text: 'done', tone: 'good' }, 'email-service': { text: 'healthy', tone: 'good' } },
      },
    ],
  },
  'polling-sse-websocket-and-webhook': {
    nodes: {
      browser: { label: 'Browser', x: 17, y: 50 },
      'your-server': { label: 'Your server', x: 50, y: 50 },
      'payment-provider': { label: 'Payment provider', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Polling: the browser asks every few seconds. Often there’s nothing new.',
        moves: [
          { from: 'browser', to: 'your-server', label: 'anything new?' },
          { from: 'your-server', to: 'browser', label: 'no' },
        ],
        states: { browser: { text: 'polling' } },
      },
      {
        caption: 'Server-sent events: one line stays open, and the server sends updates.',
        moves: [{ from: 'your-server', to: 'browser', label: 'order shipped' }],
        states: { browser: { text: 'listening' } },
      },
      {
        caption: 'WebSocket: the line is open both ways. Good for chat.',
        moves: [
          { from: 'browser', to: 'your-server', label: 'hi' },
          { from: 'your-server', to: 'browser', label: 'hello' },
        ],
        states: { browser: { text: 'chatting' } },
      },
      {
        caption: 'Webhook: another company’s server calls yours. No browser is involved.',
        moves: [{ from: 'payment-provider', to: 'your-server', label: 'payment done' }],
        states: { 'payment-provider': { text: 'calls you' }, 'your-server': { text: 'got a webhook', tone: 'good' } },
      },
    ],
  },
  'read-replica': {
    nodes: {
      checkout: { label: 'Checkout', x: 19, y: 22 },
      dashboard: { label: 'Dashboard', x: 19, y: 78 },
      'main-database': { label: 'Main database', x: 80, y: 22 },
      replica: { label: 'Replica', x: 80, y: 78 },
    },
    frames: [
      {
        caption: 'Checkout and a heavy report use the same database.',
        moves: [
          { from: 'checkout', to: 'main-database', label: 'order' },
          { from: 'dashboard', to: 'main-database', label: 'report' },
        ],
        states: { 'main-database': { text: 'overloaded', tone: 'bad' }, checkout: { text: 'slow', tone: 'bad' } },
      },
      {
        caption: 'Add a replica. It copies every change from the main one.',
        moves: [{ from: 'main-database', to: 'replica', label: 'changes' }],
        states: { replica: { text: 'copy' } },
      },
      {
        caption: 'Send the report to the replica.',
        moves: [{ from: 'dashboard', to: 'replica', label: 'report' }],
        states: { replica: { text: 'busy' }, dashboard: { text: 'works', tone: 'good' } },
      },
      {
        caption: 'Checkout has the main database to itself.',
        moves: [{ from: 'checkout', to: 'main-database', label: 'order' }],
        states: { 'main-database': { text: 'calm', tone: 'good' }, checkout: { text: 'fast', tone: 'good' } },
      },
      {
        caption: 'The copy is slightly behind. That’s fine for a report, but not for checking a payment.',
        moves: [{ from: 'main-database', to: 'replica', label: 'changes' }],
        states: { replica: { text: 'a bit behind' } },
      },
    ],
  },
  'rate-limiting': {
    nodes: {
      'customer-a': { label: 'Customer A', x: 17, y: 22 },
      'customer-b': { label: 'Customer B', x: 17, y: 78 },
      'api-servers': { label: 'API servers', x: 50, y: 50 },
      redis: { label: 'Redis', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Customer A may send 100 requests per minute. Each one adds 1 to a counter.',
        moves: [
          { from: 'customer-a', to: 'api-servers', label: 'request' },
          { from: 'api-servers', to: 'redis', label: 'add 1' },
        ],
        states: { redis: { text: 'A: 1' } },
      },
      {
        caption: 'All servers use the same counter in Redis, so nothing is missed.',
        moves: [
          { from: 'customer-a', to: 'api-servers', label: 'many more' },
          { from: 'api-servers', to: 'redis', label: 'add 1' },
        ],
        states: { redis: { text: 'A: 100' } },
      },
      {
        caption: 'Customer A sends one more and goes over the limit.',
        moves: [
          { from: 'customer-a', to: 'api-servers', label: 'request' },
          { from: 'api-servers', to: 'redis', label: 'add 1' },
        ],
        states: { redis: { text: 'A: 101', tone: 'bad' } },
      },
      {
        caption: 'The API answers 429: slow down and try again later.',
        moves: [{ from: 'api-servers', to: 'customer-a', label: '429' }],
        states: { 'customer-a': { text: 'must wait', tone: 'bad' } },
      },
      {
        caption: 'Customer B has their own counter, so they don’t notice anything.',
        moves: [
          { from: 'customer-b', to: 'api-servers', label: 'request' },
          { from: 'api-servers', to: 'customer-b', label: 'OK' },
        ],
        states: { 'customer-b': { text: 'works fine', tone: 'good' }, redis: { text: 'A: 101, B: 1' } },
      },
    ],
  },
  'nodes-event-loop': {
    nodes: {
      'video-upload': { label: 'Video upload', x: 17, y: 18 },
      'shopper-a': { label: 'Shopper A', x: 17, y: 50 },
      'shopper-b': { label: 'Shopper B', x: 17, y: 82 },
      'node-api': { label: 'Node API', x: 51, y: 50 },
      worker: { label: 'Worker', x: 84, y: 50 },
    },
    frames: [
      {
        caption: 'The problem: someone uploads a video, and the Node API starts processing it.',
        moves: [{ from: 'video-upload', to: 'node-api', label: 'video' }],
        states: { 'node-api': { text: 'processing', tone: 'bad' }, worker: { text: 'none yet' } },
      },
      {
        caption: 'Two shoppers ask for a page. Node has one main thread, and it’s busy.',
        moves: [
          { from: 'shopper-a', to: 'node-api', label: 'page' },
          { from: 'shopper-b', to: 'node-api', label: 'page' },
        ],
        states: { 'shopper-a': { text: 'waiting', tone: 'bad' }, 'shopper-b': { text: 'waiting', tone: 'bad' } },
      },
      {
        caption: 'Only when the video is done can Node answer them.',
        moves: [
          { from: 'node-api', to: 'shopper-a', label: 'page' },
          { from: 'node-api', to: 'shopper-b', label: 'page' },
        ],
        states: {
          'node-api': { text: 'free' },
          'shopper-a': { text: 'slow page' },
          'shopper-b': { text: 'slow page' },
        },
      },
      {
        caption: 'The solution: add a worker. It’s a separate program that only processes videos.',
        moves: [],
        states: { worker: { text: 'ready', tone: 'good' }, 'shopper-a': { text: '' }, 'shopper-b': { text: '' } },
      },
      {
        caption: 'Another video arrives. Node doesn’t process it. It only hands over the job.',
        moves: [
          { from: 'video-upload', to: 'node-api', label: 'video' },
          { from: 'node-api', to: 'worker', label: 'job' },
        ],
        states: { 'node-api': { text: 'free', tone: 'good' }, worker: { text: 'processing' } },
      },
      {
        caption: 'The worker is busy for minutes, but Node still answers shoppers right away.',
        moves: [
          { from: 'shopper-a', to: 'node-api', label: 'page' },
          { from: 'shopper-b', to: 'node-api', label: 'page' },
          { from: 'node-api', to: 'shopper-a', label: 'page' },
          { from: 'node-api', to: 'shopper-b', label: 'page' },
        ],
        states: {
          'shopper-a': { text: 'fast page', tone: 'good' },
          'shopper-b': { text: 'fast page', tone: 'good' },
          worker: { text: 'still processing' },
        },
      },
    ],
  },
  outbox: {
    nodes: {
      node: { label: 'Node', x: 17, y: 50 },
      orders: { label: 'Orders', x: 50, y: 22 },
      outbox: { label: 'Outbox', x: 50, y: 78 },
      worker: { label: 'Worker', x: 83, y: 78 },
      'email-service': { label: 'Email service', x: 83, y: 22 },
    },
    frames: [
      {
        caption: 'One transaction saves the order and a note: “send the email”.',
        moves: [
          { from: 'node', to: 'orders', label: 'order 901' },
          { from: 'node', to: 'outbox', label: 'send email' },
        ],
        states: { orders: { text: '901 saved' }, outbox: { text: '1 to do' } },
      },
      {
        caption: 'Then the server crashes, before sending anything.',
        moves: [],
        states: { node: { text: 'crashed', tone: 'bad' } },
      },
      {
        caption: 'The note is still in the database. A worker finds it.',
        moves: [{ from: 'outbox', to: 'worker', label: 'send email' }],
        states: { worker: { text: 'working' } },
      },
      {
        caption: 'The email goes out, and nothing was lost.',
        moves: [{ from: 'worker', to: 'email-service', label: 'email' }],
        states: {
          'email-service': { text: 'sent', tone: 'good' },
          outbox: { text: 'done', tone: 'good' },
          worker: { text: 'done' },
        },
      },
    ],
  },
  saga: {
    nodes: {
      'your-app': { label: 'Your app', x: 17, y: 50 },
      stock: { label: 'Stock', x: 83, y: 16 },
      payment: { label: 'Payment', x: 83, y: 50 },
      delivery: { label: 'Delivery', x: 83, y: 84 },
    },
    frames: [
      {
        caption: 'Step 1: reserve the stock.',
        moves: [{ from: 'your-app', to: 'stock', label: 'reserve' }],
        states: { stock: { text: 'reserved' } },
      },
      {
        caption: 'Step 2: charge the card.',
        moves: [{ from: 'your-app', to: 'payment', label: 'charge' }],
        states: { payment: { text: 'charged' } },
      },
      {
        caption: 'Step 3: book the delivery. It fails, because there’s no driver.',
        moves: [
          { from: 'your-app', to: 'delivery', label: 'book' },
          { from: 'delivery', to: 'your-app', label: 'no driver' },
        ],
        states: { delivery: { text: 'failed', tone: 'bad' } },
      },
      {
        caption: 'One transaction can’t undo this, because these are different systems. So undo step 2.',
        moves: [{ from: 'your-app', to: 'payment', label: 'refund' }],
        states: { payment: { text: 'refunded' } },
      },
      {
        caption: 'Then undo step 1. Everything is back as it was.',
        moves: [{ from: 'your-app', to: 'stock', label: 'return' }],
        states: { stock: { text: 'returned', tone: 'good' }, 'your-app': { text: 'order cancelled', tone: 'good' } },
      },
    ],
  },
  'partitioning-and-sharding': {
    nodes: {
      node: { label: 'Node', x: 17, y: 50 },
      'database-a': { label: 'Database A', x: 80, y: 16 },
      'database-b': { label: 'Database B', x: 80, y: 50 },
      'database-c': { label: 'Database C', x: 80, y: 84 },
    },
    frames: [
      {
        caption: 'One database can’t handle all the writes, so you split the stores over three.',
        moves: [],
        states: {
          'database-a': { text: 'stores 1–100' },
          'database-b': { text: 'stores 101–200' },
          'database-c': { text: 'stores 201–300' },
        },
      },
      {
        caption: 'An order for store 42 goes to database A.',
        moves: [{ from: 'node', to: 'database-a', label: 'store 42' }],
        states: { 'database-a': { text: 'saved', tone: 'good' } },
      },
      {
        caption: 'An order for store 250 goes to database C. The work is shared.',
        moves: [{ from: 'node', to: 'database-c', label: 'store 250' }],
        states: { 'database-a': { text: 'stores 1–100' }, 'database-c': { text: 'saved', tone: 'good' } },
      },
      {
        caption: 'The hard part: a question about all stores has to ask every database.',
        moves: [
          { from: 'node', to: 'database-a', label: 'total?' },
          { from: 'node', to: 'database-b', label: 'total?' },
          { from: 'node', to: 'database-c', label: 'total?' },
        ],
        states: {
          'database-a': { text: 'adding up' },
          'database-b': { text: 'adding up' },
          'database-c': { text: 'adding up' },
          node: { text: 'slower', tone: 'bad' },
        },
      },
    ],
  },
  'consistency-or-availability': {
    nodes: {
      ana: { label: 'Ana', x: 17, y: 22 },
      'region-a': { label: 'Region A', x: 50, y: 22 },
      'region-b': { label: 'Region B', x: 50, y: 78 },
      ben: { label: 'Ben', x: 17, y: 78 },
      balance: { label: 'Balance', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Two regions share the same account, and they keep each other up to date.',
        moves: [{ from: 'region-a', to: 'region-b', label: 'in sync' }],
        states: { 'region-a': { text: '$50' }, 'region-b': { text: '$50' }, balance: { text: '$50' } },
      },
      {
        caption: 'The connection between them breaks.',
        moves: [{ from: 'region-a', to: 'region-b', label: 'update', isLost: true }],
        states: {
          'region-a': { text: 'can’t reach B', tone: 'bad' },
          'region-b': { text: 'can’t reach A', tone: 'bad' },
        },
      },
      {
        caption: 'Choice 1: both keep answering. Ana and Ben each spend the same $50.',
        moves: [
          { from: 'ana', to: 'region-a', label: 'spend $50' },
          { from: 'ben', to: 'region-b', label: 'spend $50' },
        ],
        states: { 'region-a': { text: 'OK' }, 'region-b': { text: 'OK' }, balance: { text: 'minus $50', tone: 'bad' } },
      },
      {
        caption: 'Choice 2: Region B refuses until it can check. Ben sees an error, but no money is wrong.',
        moves: [
          { from: 'ben', to: 'region-b', label: 'spend $50' },
          { from: 'region-b', to: 'ben', label: 'try later' },
        ],
        states: { 'region-b': { text: 'refuses' }, balance: { text: '$0, correct', tone: 'good' } },
      },
      { caption: 'For money, choose correct. For likes, choose to keep answering.', moves: [], states: {} },
    ],
  },
  'circuit-breaker-and-graceful-degradation': {
    nodes: {
      node: { label: 'Node', x: 19, y: 50 },
      'ai-provider': { label: 'AI provider', x: 78, y: 22 },
      'normal-search': { label: 'Normal search', x: 78, y: 78 },
    },
    frames: [
      {
        caption: 'Node asks the AI, but no answer comes. It stops waiting.',
        moves: [{ from: 'node', to: 'ai-provider', label: 'question', isLost: true }],
        states: { 'ai-provider': { text: 'down', tone: 'bad' }, node: { text: 'timeout' } },
      },
      {
        caption: 'It keeps failing, so the circuit breaker opens: no more calls for now.',
        moves: [{ from: 'node', to: 'ai-provider', label: 'question', isLost: true }],
        states: { node: { text: 'breaker open', tone: 'bad' } },
      },
      {
        caption: 'Shoppers get normal search right away.',
        moves: [{ from: 'node', to: 'normal-search', label: 'search' }],
        states: { 'normal-search': { text: 'works', tone: 'good' } },
      },
      {
        caption: 'After 30 seconds, Node sends one test call.',
        moves: [{ from: 'node', to: 'ai-provider', label: 'test' }],
        states: { node: { text: 'testing' } },
      },
      {
        caption: 'It works, so the breaker closes and the assistant is back.',
        moves: [{ from: 'ai-provider', to: 'node', label: 'OK' }],
        states: { 'ai-provider': { text: 'back', tone: 'good' }, node: { text: 'breaker closed', tone: 'good' } },
      },
    ],
  },
  'logs-metrics-and-traces': {
    nodes: {
      checkout: { label: 'Checkout', x: 17, y: 50 },
      api: { label: 'API', x: 50, y: 20 },
      payment: { label: 'Payment', x: 50, y: 80 },
      database: { label: 'Database', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'A metric shows that checkout is slow. But which part?',
        moves: [],
        states: { checkout: { text: '2.4 s', tone: 'bad' } },
      },
      {
        caption: 'Follow one request by its ID through every step.',
        moves: [{ from: 'checkout', to: 'api', label: 'ID 7f3' }],
        states: { api: { text: '0.1 s' } },
      },
      {
        caption: 'The database is fast.',
        moves: [{ from: 'api', to: 'database', label: 'ID 7f3' }],
        states: { database: { text: '0.1 s' } },
      },
      {
        caption: 'The payment step takes almost all the time, so look there first.',
        moves: [{ from: 'api', to: 'payment', label: 'ID 7f3' }],
        states: { payment: { text: '2.2 s', tone: 'bad' } },
      },
      {
        caption: 'Now read the logs of that step to find the cause.',
        moves: [],
        states: { payment: { text: '3 retries', tone: 'bad' } },
      },
    ],
  },
  'logins-and-permissions': {
    nodes: {
      'staff-store-7': { label: 'Staff, store 7', x: 17, y: 50 },
      node: { label: 'Node', x: 50, y: 22 },
      session: { label: 'Session', x: 50, y: 78 },
      orders: { label: 'Orders', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Someone from store 7 changes the address to order 902.',
        moves: [{ from: 'staff-store-7', to: 'node', label: 'order 902' }],
        states: { orders: { text: '902 = store 8' } },
      },
      {
        caption: 'Without a check, Node just fetches it. Store 7 sees store 8’s order.',
        moves: [
          { from: 'node', to: 'orders', label: 'get 902' },
          { from: 'orders', to: 'node', label: 'order 902' },
          { from: 'node', to: 'staff-store-7', label: 'order 902' },
        ],
        states: { 'staff-store-7': { text: 'sees store 8', tone: 'bad' } },
      },
      {
        caption: 'Now with the check: Node reads the store from the session.',
        moves: [
          { from: 'staff-store-7', to: 'node', label: 'order 902' },
          { from: 'node', to: 'session', label: 'which store?' },
          { from: 'session', to: 'node', label: 'store 7' },
        ],
        states: { 'staff-store-7': { text: 'asks again' }, session: { text: 'store 7' } },
      },
      {
        caption: 'It asks for order 902 of store 7. There isn’t one.',
        moves: [{ from: 'node', to: 'orders', label: '902, store 7' }],
        states: { orders: { text: 'no match', tone: 'good' } },
      },
      {
        caption: 'The user gets “not found”, and store 8’s data stays private.',
        moves: [{ from: 'node', to: 'staff-store-7', label: '404' }],
        states: { 'staff-store-7': { text: 'not found' }, node: { text: 'safe', tone: 'good' } },
      },
    ],
  },
  'fast-react-pages': {
    nodes: {
      'search-box': { label: 'Search box', x: 19, y: 50 },
      'search-sho': { label: 'Search “sho”', x: 78, y: 22 },
      'search-shoes': { label: 'Search “shoes”', x: 78, y: 78 },
    },
    frames: [
      {
        caption: 'The shopper types “sho”. This search is slow.',
        moves: [{ from: 'search-box', to: 'search-sho', label: 'sho' }],
        states: { 'search-box': { text: 'sho' }, 'search-sho': { text: 'searching' } },
      },
      {
        caption: 'They finish typing “shoes”. This one is fast.',
        moves: [{ from: 'search-box', to: 'search-shoes', label: 'shoes' }],
        states: { 'search-box': { text: 'shoes' }, 'search-shoes': { text: 'searching' } },
      },
      {
        caption: '“shoes” comes back first. The page is right.',
        moves: [{ from: 'search-shoes', to: 'search-box', label: 'shoes results' }],
        states: { 'search-box': { text: 'shoes results', tone: 'good' }, 'search-shoes': { text: 'done' } },
      },
      {
        caption: 'Then the slow one arrives and replaces it. Now the page is wrong.',
        moves: [{ from: 'search-sho', to: 'search-box', label: 'sho results' }],
        states: { 'search-box': { text: 'sho results', tone: 'bad' }, 'search-sho': { text: 'done' } },
      },
      {
        caption: 'The fix: when the text changes, cancel the old search.',
        moves: [{ from: 'search-box', to: 'search-shoes', label: 'shoes' }],
        states: {
          'search-box': { text: 'shoes' },
          'search-sho': { text: 'cancelled', tone: 'good' },
          'search-shoes': { text: 'searching' },
        },
      },
      {
        caption: 'Only the latest answer can reach the page.',
        moves: [{ from: 'search-shoes', to: 'search-box', label: 'shoes results' }],
        states: { 'search-box': { text: 'shoes results', tone: 'good' }, 'search-shoes': { text: 'done' } },
      },
    ],
  },
  'uploading-large-files': {
    nodes: {
      browser: { label: 'Browser', x: 17, y: 50 },
      node: { label: 'Node', x: 80, y: 22 },
      storage: { label: 'Storage', x: 80, y: 78 },
    },
    frames: [
      {
        caption: 'The browser asks: may I upload a 5 GB file?',
        moves: [{ from: 'browser', to: 'node', label: 'may I?' }],
        states: { node: { text: 'checks user' } },
      },
      {
        caption: 'Node checks the user and returns links that expire soon, one for each part.',
        moves: [{ from: 'node', to: 'browser', label: 'signed URLs' }],
        states: { browser: { text: 'has links' } },
      },
      {
        caption: 'The file goes straight to storage. Node never touches it.',
        moves: [
          { from: 'browser', to: 'storage', label: 'part 1' },
          { from: 'browser', to: 'storage', label: 'part 2' },
          { from: 'browser', to: 'storage', label: 'part 3', isLost: true },
        ],
        states: { storage: { text: 'has 1, 2' }, node: { text: 'free', tone: 'good' } },
      },
      {
        caption: 'Part 3 got lost, so only that part is sent again. Then Node tells storage to join the parts.',
        moves: [
          { from: 'browser', to: 'storage', label: 'part 3' },
          { from: 'node', to: 'storage', label: 'join parts' },
        ],
        states: { storage: { text: 'complete', tone: 'good' }, node: { text: 'joins them' } },
      },
    ],
  },
  'two-people-editing-the-same-thing': {
    nodes: {
      ana: { label: 'Ana', x: 18, y: 22 },
      ben: { label: 'Ben', x: 18, y: 78 },
      product: { label: 'Product', x: 78, y: 50 },
    },
    frames: [
      {
        caption: 'Both open the product at version 5.',
        moves: [
          { from: 'product', to: 'ana', label: 'v5' },
          { from: 'product', to: 'ben', label: 'v5' },
        ],
        states: { ana: { text: 'has v5' }, ben: { text: 'has v5' }, product: { text: 'version 5' } },
      },
      {
        caption: 'Ana saves. It was still version 5, so it works.',
        moves: [{ from: 'ana', to: 'product', label: 'save, was v5' }],
        states: { ana: { text: 'saved', tone: 'good' }, product: { text: 'version 6' } },
      },
      {
        caption: 'Ben saves and says he had version 5. But it’s 6 now.',
        moves: [{ from: 'ben', to: 'product', label: 'save, was v5' }],
        states: { product: { text: '6, not 5' } },
      },
      {
        caption: '0 rows change. Ben sees what Ana did, and nothing is lost.',
        moves: [{ from: 'product', to: 'ben', label: 'changed by Ana' }],
        states: { ben: { text: 'sees conflict' }, product: { text: 'still correct', tone: 'good' } },
      },
    ],
  },
  'feeds-and-fan-out': {
    nodes: {
      'ana-posts': { label: 'Ana posts', x: 17, y: 24 },
      'singer-posts': { label: 'Singer posts', x: 17, y: 76 },
      workers: { label: 'Workers', x: 50, y: 24 },
      'followers-feeds': { label: 'Followers’ feeds', x: 83, y: 24 },
      'ben-opens-app': { label: 'Ben opens app', x: 83, y: 76 },
    },
    frames: [
      {
        caption: 'Ana has 200 followers. A worker copies her post to 200 feeds.',
        moves: [
          { from: 'ana-posts', to: 'workers', label: 'post' },
          { from: 'workers', to: 'followers-feeds', label: '200 copies' },
        ],
        states: { 'followers-feeds': { text: 'ready', tone: 'good' } },
      },
      {
        caption: 'The singer has 80 million. The same method means 80 million copies.',
        moves: [{ from: 'singer-posts', to: 'workers', label: 'post' }],
        states: { workers: { text: '80 million copies', tone: 'bad' } },
      },
      {
        caption: 'So the singer’s post is saved only once, with no copies.',
        moves: [],
        states: { 'singer-posts': { text: 'saved once' }, workers: { text: 'free' } },
      },
      {
        caption: 'When Ben opens the app, he gets his ready feed plus the singer’s newest posts.',
        moves: [
          { from: 'followers-feeds', to: 'ben-opens-app', label: 'feed' },
          { from: 'singer-posts', to: 'ben-opens-app', label: 'new posts' },
        ],
        states: { 'ben-opens-app': { text: 'full feed', tone: 'good' } },
      },
    ],
  },
  'failover-and-backups': {
    nodes: {
      app: { label: 'App', x: 17, y: 50 },
      'main-database': { label: 'Main database', x: 80, y: 22 },
      replica: { label: 'Replica', x: 80, y: 78 },
    },
    frames: [
      {
        caption: 'The app saves to the main database, and the replica follows it.',
        moves: [
          { from: 'app', to: 'main-database', label: 'save' },
          { from: 'main-database', to: 'replica', label: 'copy' },
        ],
        states: { 'main-database': { text: 'working' }, replica: { text: 'following' } },
      },
      {
        caption: 'The main database stops. Health checks get no answer.',
        moves: [{ from: 'app', to: 'main-database', label: 'save', isLost: true }],
        states: { 'main-database': { text: 'stopped', tone: 'bad' }, app: { text: 'saves fail', tone: 'bad' } },
      },
      {
        caption: 'After several misses, the replica becomes the new main database.',
        moves: [],
        states: { replica: { text: 'new main', tone: 'good' } },
      },
      {
        caption: 'The app connects to it and tries its saves again.',
        moves: [{ from: 'app', to: 'replica', label: 'save' }],
        states: { app: { text: 'works again', tone: 'good' } },
      },
    ],
  },
  'batching-and-prepared-totals': {
    nodes: {
      viewers: { label: 'Viewers', x: 17, y: 50 },
      queue: { label: 'Queue', x: 50, y: 20 },
      worker: { label: 'Worker', x: 66, y: 80 },
      'video-row': { label: 'Video row', x: 83, y: 20 },
    },
    frames: [
      {
        caption: 'If each view updates the row, 50,000 per second all wait for the same row.',
        moves: [{ from: 'viewers', to: 'video-row', label: '+1, +1, +1' }],
        states: { 'video-row': { text: 'everyone waits', tone: 'bad' } },
      },
      {
        caption: 'Now each view becomes a small event in a queue.',
        moves: [{ from: 'viewers', to: 'queue', label: 'views' }],
        states: { queue: { text: '250,000 events' }, 'video-row': { text: 'free' } },
      },
      {
        caption: 'A worker collects them for 5 seconds and adds them up.',
        moves: [{ from: 'queue', to: 'worker', label: 'events' }],
        states: { worker: { text: '= 250,000' }, queue: { text: 'empty' } },
      },
      {
        caption: 'One single update saves them all.',
        moves: [{ from: 'worker', to: 'video-row', label: '+250,000' }],
        states: { 'video-row': { text: '1 update', tone: 'good' } },
      },
    ],
  },
  'unique-short-link': {
    nodes: {
      person: { label: 'Person', x: 17, y: 50 },
      node: { label: 'Node', x: 50, y: 50 },
      redis: { label: 'Redis', x: 83, y: 20 },
      postgres: { label: 'Postgres', x: 83, y: 80 },
    },
    frames: [
      {
        caption: 'Someone opens go.co/x7Kp2.',
        moves: [{ from: 'person', to: 'node', label: 'x7Kp2' }],
        states: { redis: { text: 'no copy yet' } },
      },
      {
        caption: 'Node looks in Redis first. Nothing there.',
        moves: [{ from: 'node', to: 'redis', label: 'x7Kp2?' }],
        states: { redis: { text: 'missing', tone: 'bad' } },
      },
      {
        caption: 'So it reads Postgres and saves a copy in Redis.',
        moves: [
          { from: 'node', to: 'postgres', label: 'x7Kp2?' },
          { from: 'postgres', to: 'node', label: 'long link' },
          { from: 'node', to: 'redis', label: 'save copy' },
        ],
        states: { postgres: { text: '1 read' }, redis: { text: 'has a copy', tone: 'good' } },
      },
      {
        caption: 'The person is sent to the long link.',
        moves: [{ from: 'node', to: 'person', label: 'redirect' }],
        states: { person: { text: 'arrived', tone: 'good' } },
      },
      {
        caption: 'The next person gets it straight from Redis.',
        moves: [
          { from: 'person', to: 'node', label: 'x7Kp2' },
          { from: 'node', to: 'redis', label: 'x7Kp2?' },
          { from: 'redis', to: 'node', label: 'long link' },
          { from: 'node', to: 'person', label: 'redirect' },
        ],
        states: { postgres: { text: 'still 1 read' } },
      },
    ],
  },
  'popular-item-expires': {
    nodes: {
      'request-a': { label: 'Request A', x: 17, y: 18 },
      'request-b': { label: 'Request B', x: 17, y: 50 },
      'request-c': { label: 'Request C', x: 17, y: 82 },
      redis: { label: 'Redis', x: 51, y: 50 },
      postgres: { label: 'Postgres', x: 84, y: 50 },
    },
    frames: [
      {
        caption: 'The copy of a popular product just got old. Three requests arrive together.',
        moves: [
          { from: 'request-a', to: 'redis', label: 'get' },
          { from: 'request-b', to: 'redis', label: 'get' },
          { from: 'request-c', to: 'redis', label: 'get' },
        ],
        states: { redis: { text: 'old copy', tone: 'bad' }, postgres: { text: '0 reads' } },
      },
      {
        caption: 'All three try to take the lock. Only the first one gets it.',
        moves: [],
        states: {
          'request-a': { text: 'has the lock', tone: 'good' },
          'request-b': { text: 'no lock' },
          'request-c': { text: 'no lock' },
        },
      },
      {
        caption: 'Requests B and C get the old copy right away. They’re done.',
        moves: [
          { from: 'redis', to: 'request-b', label: 'old copy' },
          { from: 'redis', to: 'request-c', label: 'old copy' },
        ],
        states: { 'request-b': { text: 'done' }, 'request-c': { text: 'done' } },
      },
      {
        caption: 'Only request A reads the database.',
        moves: [{ from: 'request-a', to: 'postgres', label: 'read' }],
        states: { postgres: { text: '1 read' } },
      },
      {
        caption: 'Request A saves the new copy and releases the lock. One query, not three.',
        moves: [
          { from: 'postgres', to: 'request-a', label: 'new data' },
          { from: 'request-a', to: 'redis', label: 'save' },
        ],
        states: {
          redis: { text: 'new copy', tone: 'good' },
          'request-a': { text: 'done' },
          postgres: { text: '1 query', tone: 'good' },
        },
      },
    ],
  },
  'double-withdrawal': {
    nodes: {
      node: { label: 'Node', x: 17, y: 50 },
      ana: { label: 'Ana', x: 80, y: 22 },
      ben: { label: 'Ben', x: 80, y: 78 },
    },
    frames: [
      {
        caption: 'Ana sends Ben $50. Node starts a transaction.',
        moves: [],
        states: { node: { text: 'BEGIN' }, ana: { text: '$80' }, ben: { text: '$10' } },
      },
      {
        caption: 'It takes $50 from Ana. The change isn’t final yet.',
        moves: [{ from: 'node', to: 'ana', label: 'minus $50' }],
        states: { ana: { text: '$30, not final' } },
      },
      {
        caption: 'The server crashes before Ben gets the money.',
        moves: [],
        states: { node: { text: 'crashed', tone: 'bad' } },
      },
      {
        caption: 'The transaction never finished, so the database undoes it.',
        moves: [],
        states: { ana: { text: '$80', tone: 'good' }, ben: { text: '$10' } },
      },
      {
        caption: 'The next try completes both changes and commits.',
        moves: [
          { from: 'node', to: 'ana', label: 'minus $50' },
          { from: 'node', to: 'ben', label: 'plus $50' },
        ],
        states: {
          node: { text: 'COMMIT', tone: 'good' },
          ana: { text: '$30', tone: 'good' },
          ben: { text: '$60', tone: 'good' },
        },
      },
    ],
  },
  'last-item-in-stock': {
    nodes: {
      'buyer-a': { label: 'Buyer A', x: 19, y: 22 },
      'buyer-b': { label: 'Buyer B', x: 19, y: 78 },
      'stock-row': { label: 'Stock row', x: 78, y: 50 },
    },
    frames: [
      {
        caption: 'One item is left. Both updates reach the database at the same moment.',
        moves: [
          { from: 'buyer-a', to: 'stock-row', label: 'buy' },
          { from: 'buyer-b', to: 'stock-row', label: 'buy' },
        ],
        states: { 'stock-row': { text: '1 left' } },
      },
      {
        caption: 'The database lets buyer A go first. Buyer B has to wait for the row.',
        moves: [],
        states: { 'buyer-a': { text: 'updating' }, 'buyer-b': { text: 'waiting' } },
      },
      {
        caption: 'At least 1 available? Yes. Buyer A’s update changes one row.',
        moves: [{ from: 'stock-row', to: 'buyer-a', label: '1 row' }],
        states: { 'stock-row': { text: '0 left' }, 'buyer-a': { text: 'got it', tone: 'good' } },
      },
      {
        caption: 'Now it’s buyer B’s turn. The database checks again: at least 1 available? No.',
        moves: [],
        states: { 'buyer-b': { text: 'checking' } },
      },
      {
        caption: 'Buyer B’s update changes nothing, so they see “sold out”.',
        moves: [{ from: 'stock-row', to: 'buyer-b', label: '0 rows' }],
        states: { 'buyer-b': { text: 'sold out', tone: 'bad' } },
      },
    ],
  },
  'seat-hold': {
    nodes: {
      ana: { label: 'Ana', x: 18, y: 22 },
      ben: { label: 'Ben', x: 18, y: 78 },
      'seat-a12': { label: 'Seat A12', x: 78, y: 50 },
    },
    frames: [
      {
        caption: 'Ana and Ben click the same seat at the same moment.',
        moves: [
          { from: 'ana', to: 'seat-a12', label: 'hold it' },
          { from: 'ben', to: 'seat-a12', label: 'hold it' },
        ],
        states: { 'seat-a12': { text: 'free' } },
      },
      {
        caption: 'The database lets Ana’s update go first. Is it free? Yes.',
        moves: [{ from: 'seat-a12', to: 'ana', label: '1 row' }],
        states: {
          ana: { text: 'got it', tone: 'good' },
          'seat-a12': { text: 'held by Ana' },
          ben: { text: 'waiting' },
        },
      },
      {
        caption: 'Then Ben’s update runs. Is it free? Not anymore.',
        moves: [{ from: 'seat-a12', to: 'ben', label: '0 rows' }],
        states: { ben: { text: 'taken', tone: 'bad' } },
      },
    ],
  },
  'separate-queues': {
    nodes: {
      api: { label: 'API', x: 17, y: 50 },
      queue: { label: 'Queue', x: 50, y: 22 },
      'email-queue': { label: 'Email queue', x: 50, y: 78 },
      workers: { label: 'Workers', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Texts and emails share one queue.',
        moves: [{ from: 'api', to: 'queue', label: 'text, email' }],
        states: { queue: { text: 'text, email' } },
      },
      {
        caption: 'The text provider is slow, and the workers get stuck on texts.',
        moves: [{ from: 'queue', to: 'workers', label: 'text' }],
        states: { workers: { text: 'stuck on texts', tone: 'bad' } },
      },
      {
        caption: 'Emails wait behind them, even though the email provider is fine.',
        moves: [],
        states: { queue: { text: 'emails waiting', tone: 'bad' } },
      },
      {
        caption: 'With a queue for each, emails have their own workers and go out on time.',
        moves: [
          { from: 'api', to: 'email-queue', label: 'email' },
          { from: 'email-queue', to: 'workers', label: 'email' },
        ],
        appear: ['email-queue'],
        states: {
          queue: { text: 'only texts' },
          'email-queue': { text: 'only emails' },
          workers: { text: 'emails on time', tone: 'good' },
        },
      },
    ],
  },
  'send-once': {
    nodes: {
      queue: { label: 'Queue', x: 17, y: 22 },
      worker: { label: 'Worker', x: 50, y: 50 },
      'email-provider': { label: 'Email provider', x: 83, y: 22 },
      database: { label: 'Database', x: 83, y: 78 },
    },
    frames: [
      {
        caption: 'A worker takes the job and sends the email with a key.',
        moves: [
          { from: 'queue', to: 'worker', label: 'job 9' },
          { from: 'worker', to: 'email-provider', label: 'key 9' },
        ],
        states: { 'email-provider': { text: 'sent once' } },
      },
      {
        caption: 'It crashes before it can save “sent”.',
        moves: [{ from: 'worker', to: 'database', label: 'sent', isLost: true }],
        states: { worker: { text: 'crashed', tone: 'bad' }, database: { text: 'not sent?' } },
      },
      {
        caption: 'The queue heard nothing, so it gives the job to another worker.',
        moves: [{ from: 'queue', to: 'worker', label: 'job 9' }],
        states: { worker: { text: 'tries again' } },
      },
      {
        caption: 'The provider sees the same key and doesn’t send a second email.',
        moves: [{ from: 'worker', to: 'email-provider', label: 'key 9' }],
        states: { 'email-provider': { text: 'still once', tone: 'good' } },
      },
      {
        caption: 'Now it saves “sent”.',
        moves: [{ from: 'worker', to: 'database', label: 'sent' }],
        states: { database: { text: 'sent', tone: 'good' }, worker: { text: 'done', tone: 'good' } },
      },
    ],
  },
  'provider-fallback': {
    nodes: {
      ana: { label: 'Ana', x: 17, y: 22 },
      'server-1': { label: 'Server 1', x: 50, y: 22 },
      redis: { label: 'Redis', x: 83, y: 50 },
      'server-2': { label: 'Server 2', x: 50, y: 78 },
      ben: { label: 'Ben', x: 17, y: 78 },
    },
    frames: [
      {
        caption: 'Ana is connected to server 1, and Ben to server 2.',
        moves: [],
        states: { ana: { text: 'online' }, ben: { text: 'online' } },
      },
      {
        caption: 'Ana sends a message. Server 1 saves it in the database first.',
        moves: [{ from: 'ana', to: 'server-1', label: 'hi Ben' }],
        states: { 'server-1': { text: 'saved' } },
      },
      {
        caption: 'Server 1 can’t reach Ben, so it publishes the message to Redis.',
        moves: [{ from: 'server-1', to: 'redis', label: 'hi Ben' }],
        states: { redis: { text: 'chat channel' } },
      },
      {
        caption: 'Server 2 is listening to that chat and gets it.',
        moves: [{ from: 'redis', to: 'server-2', label: 'hi Ben' }],
        states: { 'server-2': { text: 'got it' } },
      },
      {
        caption: 'Server 2 sends it to Ben.',
        moves: [{ from: 'server-2', to: 'ben', label: 'hi Ben' }],
        states: { ben: { text: 'sees it', tone: 'good' } },
      },
    ],
  },
  'lost-update': {
    nodes: {
      ana: { label: 'Ana', x: 18, y: 22 },
      ben: { label: 'Ben', x: 18, y: 78 },
      product: { label: 'Product', x: 78, y: 50 },
    },
    frames: [
      {
        caption: 'Both open the product. The price is $50.',
        moves: [
          { from: 'product', to: 'ana', label: '$50' },
          { from: 'product', to: 'ben', label: '$50' },
        ],
        states: { ana: { text: 'sees $50' }, ben: { text: 'sees $50' }, product: { text: '$50' } },
      },
      {
        caption: 'Ana changes the price to $60 and saves.',
        moves: [{ from: 'ana', to: 'product', label: '$60' }],
        states: { ana: { text: 'saved' }, product: { text: '$60' } },
      },
      {
        caption: 'Ben only changes the text, but his page still sends the old price.',
        moves: [{ from: 'ben', to: 'product', label: 'new text, $50' }],
        states: { ben: { text: 'saved' }, product: { text: '$50 again', tone: 'bad' } },
      },
      {
        caption: 'Ana’s change is gone, and nobody saw an error.',
        moves: [],
        states: { ana: { text: 'change lost', tone: 'bad' } },
      },
    ],
  },
  'reading-every-row': {
    nodes: {
      node: { label: 'Node', x: 17, y: 50 },
      'service-1': { label: 'Service 1', x: 80, y: 16 },
      'service-2': { label: 'Service 2', x: 80, y: 50 },
      'service-3': { label: 'Service 3', x: 80, y: 84 },
    },
    frames: [
      {
        caption: 'One after another: Node waits for service 1.',
        moves: [
          { from: 'node', to: 'service-1', label: '?' },
          { from: 'service-1', to: 'node', label: '1 s' },
        ],
        states: { node: { text: '1 second' } },
      },
      {
        caption: 'Then for service 2.',
        moves: [
          { from: 'node', to: 'service-2', label: '?' },
          { from: 'service-2', to: 'node', label: '1 s' },
        ],
        states: { node: { text: '2 seconds' } },
      },
      {
        caption: 'Then for service 3. It adds up.',
        moves: [
          { from: 'node', to: 'service-3', label: '?' },
          { from: 'service-3', to: 'node', label: '1 s' },
        ],
        states: { node: { text: '3 seconds', tone: 'bad' } },
      },
      {
        caption: 'Now ask all three at the same moment.',
        moves: [
          { from: 'node', to: 'service-1', label: '?' },
          { from: 'node', to: 'service-2', label: '?' },
          { from: 'node', to: 'service-3', label: '?' },
        ],
        states: { node: { text: 'waiting' } },
      },
      {
        caption: 'The answers come back together, in about 1 second.',
        moves: [
          { from: 'service-1', to: 'node', label: '1 s' },
          { from: 'service-2', to: 'node', label: '1 s' },
          { from: 'service-3', to: 'node', label: '1 s' },
        ],
        states: { node: { text: '1 second', tone: 'good' } },
      },
    ],
  },
  'restore-a-backup': {
    nodes: {
      someone: { label: 'Someone', x: 17, y: 50 },
      'main-database': { label: 'Main database', x: 50, y: 22 },
      replica: { label: 'Replica', x: 83, y: 22 },
      'backup-10-00': { label: 'Backup, 10:00', x: 50, y: 80 },
    },
    frames: [
      {
        caption: 'The replica follows the main database. The backup is a copy from 10:00.',
        moves: [{ from: 'main-database', to: 'replica', label: 'changes' }],
        states: {
          'main-database': { text: 'orders' },
          replica: { text: 'orders' },
          'backup-10-00': { text: 'orders' },
        },
      },
      {
        caption: 'At 10:41 someone deletes the orders by mistake.',
        moves: [{ from: 'someone', to: 'main-database', label: 'delete' }],
        states: { 'main-database': { text: 'empty', tone: 'bad' } },
      },
      {
        caption: 'The replica copies everything, including the mistake.',
        moves: [{ from: 'main-database', to: 'replica', label: 'delete' }],
        states: { replica: { text: 'empty too', tone: 'bad' } },
      },
      {
        caption: 'The backup isn’t connected, so it still has the orders. You restore from it.',
        moves: [{ from: 'backup-10-00', to: 'main-database', label: 'orders' }],
        states: { 'main-database': { text: 'orders back', tone: 'good' } },
      },
    ],
  },
  'redirects-301-and-302': {
    nodes: {
      browser: { label: 'Browser', x: 17, y: 50 },
      'your-server': { label: 'Your server', x: 80, y: 22 },
      'new-page': { label: 'New page', x: 80, y: 78 },
    },
    frames: [
      {
        caption: 'The browser asks for the old address.',
        moves: [{ from: 'browser', to: 'your-server', label: 'old address' }],
        states: { browser: { text: 'waiting' }, 'your-server': { text: '1 click' } },
      },
      {
        caption: 'With a 301, the server says: this moved forever, and here’s the new address.',
        moves: [{ from: 'your-server', to: 'browser', label: '301' }],
        states: { browser: { text: 'may remember it' } },
      },
      {
        caption: 'The browser goes to the new address by itself.',
        moves: [{ from: 'browser', to: 'new-page', label: 'open' }],
        states: { 'new-page': { text: 'opened', tone: 'good' } },
      },
      {
        caption:
          'The browser may remember a 301. Then the next click goes straight to the new page, and your server doesn’t see it.',
        moves: [{ from: 'browser', to: 'new-page', label: 'open' }],
        states: { 'your-server': { text: 'still 1 click', tone: 'bad' } },
      },
      {
        caption: 'With a 302, the server says: it’s there only for now.',
        moves: [
          { from: 'browser', to: 'your-server', label: 'old address' },
          { from: 'your-server', to: 'browser', label: '302' },
        ],
        states: { browser: { text: 'only for now' }, 'your-server': { text: '1 click' } },
      },
      {
        caption: 'After a 302, the browser normally asks your server again each time, so you see every click.',
        moves: [
          { from: 'browser', to: 'your-server', label: 'old address' },
          { from: 'your-server', to: 'browser', label: '302' },
          { from: 'browser', to: 'new-page', label: 'open' },
        ],
        states: { 'your-server': { text: '2 clicks', tone: 'good' } },
      },
    ],
  },
  'scaling-up-and-out': {
    nodes: {
      users: { label: 'Users', x: 17, y: 50 },
      'server-1': { label: 'Server 1', x: 80, y: 16 },
      'server-2': { label: 'Server 2', x: 80, y: 50 },
      'server-3': { label: 'Server 3', x: 80, y: 84 },
    },
    frames: [
      {
        caption: 'One server gets more requests than it can handle.',
        moves: [{ from: 'users', to: 'server-1', label: 'requests' }],
        states: {
          users: { text: 'waiting', tone: 'bad' },
          'server-1': { text: 'full', tone: 'bad' },
          'server-2': { text: 'not there' },
          'server-3': { text: 'not there' },
        },
      },
      {
        caption: 'Scaling up: you move to a bigger machine, and the code stays the same.',
        moves: [{ from: 'users', to: 'server-1', label: 'requests' }],
        states: { users: { text: 'fast', tone: 'good' }, 'server-1': { text: 'bigger', tone: 'good' } },
      },
      {
        caption: 'But it’s still only one. When it stops, everything stops.',
        moves: [{ from: 'users', to: 'server-1', label: 'requests', isLost: true }],
        states: { users: { text: 'no answer', tone: 'bad' }, 'server-1': { text: 'stopped', tone: 'bad' } },
      },
      {
        caption: 'Scaling out: three servers share the requests.',
        moves: [
          { from: 'users', to: 'server-1', label: 'request' },
          { from: 'users', to: 'server-2', label: 'request' },
          { from: 'users', to: 'server-3', label: 'request' },
        ],
        states: {
          users: { text: 'fast', tone: 'good' },
          'server-1': { text: 'a third' },
          'server-2': { text: 'a third' },
          'server-3': { text: 'a third' },
        },
      },
      {
        caption: 'Now one of them can stop, and the other two keep answering.',
        moves: [
          { from: 'users', to: 'server-1', label: 'request' },
          { from: 'users', to: 'server-3', label: 'request' },
        ],
        states: {
          'server-1': { text: 'half', tone: 'good' },
          'server-2': { text: 'stopped', tone: 'bad' },
          'server-3': { text: 'half', tone: 'good' },
        },
      },
    ],
  },
  'cache-eviction': {
    nodes: {
      node: { label: 'Node', x: 17, y: 50 },
      'place-1': { label: 'Place 1', x: 80, y: 16 },
      'place-2': { label: 'Place 2', x: 80, y: 50 },
      'place-3': { label: 'Place 3', x: 80, y: 84 },
    },
    frames: [
      {
        caption: 'This small cache has three places, and all of them are taken.',
        moves: [],
        states: {
          'place-1': { text: 'shoes, 9 min ago' },
          'place-2': { text: 'hat, 5 min ago' },
          'place-3': { text: 'bag, 1 min ago' },
        },
      },
      {
        caption: 'Someone opens the shoes, so they’ve just been used.',
        moves: [{ from: 'place-1', to: 'node', label: 'shoes' }],
        states: { 'place-1': { text: 'shoes, just now', tone: 'good' } },
      },
      {
        caption: 'Now a coat should go into the cache, but there’s no free place.',
        moves: [],
        states: { node: { text: 'has a coat' }, 'place-1': { text: 'shoes, just now' } },
      },
      {
        caption: 'The hat hasn’t been used for the longest time, so the hat has to go.',
        moves: [],
        states: { 'place-2': { text: 'hat, removed', tone: 'bad' } },
      },
      {
        caption: 'The coat takes its place. Whoever wants the hat next has to wait for the database.',
        moves: [{ from: 'node', to: 'place-2', label: 'coat' }],
        states: { node: { text: 'done' }, 'place-2': { text: 'coat, just now', tone: 'good' } },
      },
    ],
  },
  'connection-pooling': {
    nodes: {
      'request-a': { label: 'Request A', x: 17, y: 18 },
      'request-b': { label: 'Request B', x: 17, y: 50 },
      'request-c': { label: 'Request C', x: 17, y: 82 },
      pool: { label: 'Pool', x: 51, y: 50 },
      database: { label: 'Database', x: 84, y: 50 },
    },
    frames: [
      {
        caption: 'This small pool keeps two connections to the database open.',
        moves: [],
        states: { pool: { text: '2 free' }, database: { text: '2 connections' } },
      },
      {
        caption: 'Request A and request B each borrow one and run their query.',
        moves: [
          { from: 'request-a', to: 'pool', label: 'borrow' },
          { from: 'request-b', to: 'pool', label: 'borrow' },
          { from: 'pool', to: 'database', label: '2 queries' },
        ],
        states: { 'request-a': { text: 'has one' }, 'request-b': { text: 'has one' }, pool: { text: '0 free' } },
      },
      {
        caption: 'Both connections are in use, so request C has to wait for a moment.',
        moves: [{ from: 'request-c', to: 'pool', label: 'borrow' }],
        states: { 'request-c': { text: 'waiting', tone: 'bad' } },
      },
      {
        caption: 'Request A is finished and gives its connection back.',
        moves: [{ from: 'request-a', to: 'pool', label: 'give back' }],
        states: { 'request-a': { text: 'done', tone: 'good' }, pool: { text: '1 free' } },
      },
      {
        caption: 'Request C gets the same connection. The database never needed a third one.',
        moves: [
          { from: 'pool', to: 'request-c', label: 'your turn' },
          { from: 'pool', to: 'database', label: 'query' },
        ],
        states: {
          'request-c': { text: 'has one', tone: 'good' },
          pool: { text: '0 free' },
          database: { text: 'still 2', tone: 'good' },
        },
      },
    ],
  },
  deadlock: {
    nodes: {
      'transfer-1': { label: 'Transfer 1', x: 18, y: 22 },
      'transfer-2': { label: 'Transfer 2', x: 18, y: 78 },
      'ana-row': { label: 'Ana’s row', x: 80, y: 22 },
      'ben-row': { label: 'Ben’s row', x: 80, y: 78 },
    },
    frames: [
      {
        caption: 'Transfer 1 sends money from Ana to Ben. It locks Ana’s row first.',
        moves: [{ from: 'transfer-1', to: 'ana-row', label: 'lock' }],
        states: { 'ana-row': { text: 'locked by 1' }, 'transfer-1': { text: 'has Ana’s row' } },
      },
      {
        caption: 'At the same moment, transfer 2 sends money from Ben to Ana. It locks Ben’s row first.',
        moves: [{ from: 'transfer-2', to: 'ben-row', label: 'lock' }],
        states: { 'ben-row': { text: 'locked by 2' }, 'transfer-2': { text: 'has Ben’s row' } },
      },
      {
        caption: 'Now each one needs the row that the other one holds, so both wait for each other. That’s a deadlock.',
        moves: [
          { from: 'transfer-1', to: 'ben-row', label: 'lock?', isLost: true },
          { from: 'transfer-2', to: 'ana-row', label: 'lock?', isLost: true },
        ],
        states: { 'transfer-1': { text: 'waiting', tone: 'bad' }, 'transfer-2': { text: 'waiting', tone: 'bad' } },
      },
      {
        caption: 'The database notices it and cancels one of them, here transfer 2.',
        moves: [],
        states: { 'transfer-2': { text: 'canceled', tone: 'bad' }, 'ben-row': { text: 'free' } },
      },
      {
        caption: 'Transfer 1 can finish. After that, transfer 2 runs again from the beginning.',
        moves: [{ from: 'transfer-1', to: 'ben-row', label: 'lock' }],
        states: {
          'transfer-1': { text: 'done', tone: 'good' },
          'transfer-2': { text: 'runs again' },
          'ana-row': { text: 'free' },
        },
      },
      {
        caption: 'It’s better if both start with Ana’s row. Then one simply waits until the other is done.',
        moves: [
          { from: 'transfer-1', to: 'ana-row', label: 'lock' },
          { from: 'transfer-2', to: 'ana-row', label: 'lock' },
        ],
        states: {
          'transfer-1': { text: 'goes first', tone: 'good' },
          'transfer-2': { text: 'waits its turn', tone: 'good' },
          'ana-row': { text: 'locked by 1' },
        },
      },
    ],
  },
  'event-streams': {
    nodes: {
      orders: { label: 'Orders', x: 17, y: 50 },
      stream: { label: 'Stream', x: 50, y: 50 },
      email: { label: 'Email', x: 83, y: 22 },
      reports: { label: 'Reports', x: 83, y: 78 },
    },
    frames: [
      {
        caption: 'Order 901 is paid. The orders service adds an event at the end of the stream.',
        moves: [{ from: 'orders', to: 'stream', label: '901 paid' }],
        states: { stream: { text: '3 events' }, email: { text: 'read 2' }, reports: { text: 'read 0' } },
      },
      {
        caption: 'The email service reads it and sends the confirmation.',
        moves: [{ from: 'stream', to: 'email', label: '901 paid' }],
        states: { email: { text: 'read 3', tone: 'good' } },
      },
      {
        caption: 'The event is still in the stream. Reading doesn’t remove it.',
        moves: [],
        states: { stream: { text: 'still 3 events', tone: 'good' } },
      },
      {
        caption: 'The reports service comes later and reads all three at its own pace.',
        moves: [{ from: 'stream', to: 'reports', label: '3 events' }],
        states: { reports: { text: 'read 3', tone: 'good' } },
      },
      {
        caption: 'The report had a bug? Fix it, go back to the start and read the events again.',
        moves: [{ from: 'stream', to: 'reports', label: '3 events' }],
        states: { reports: { text: 'correct now', tone: 'good' } },
      },
    ],
  },
  'consistent-hashing': {
    nodes: {
      'server-a': { label: 'Server A', x: 50, y: 16 },
      'server-d': { label: 'Server D', x: 83, y: 50 },
      'server-b': { label: 'Server B', x: 50, y: 84 },
      'server-c': { label: 'Server C', x: 17, y: 50 },
    },
    frames: [
      {
        caption: 'Three servers, A, B and C, stand on a ring. Each key belongs to the next server on the ring.',
        moves: [],
        states: {
          'server-a': { text: 'keys 5, 6' },
          'server-b': { text: 'keys 1, 2' },
          'server-c': { text: 'keys 3, 4' },
          'server-d': { text: 'not there yet' },
        },
      },
      {
        caption: 'Server D joins, between server A and server B.',
        moves: [],
        states: { 'server-d': { text: 'new, no keys' } },
      },
      {
        caption: 'It takes over only the key just before it. Key 1 moves there from server B.',
        moves: [{ from: 'server-b', to: 'server-d', label: 'key 1' }],
        states: { 'server-d': { text: 'key 1', tone: 'good' }, 'server-b': { text: 'key 2' } },
      },
      {
        caption: 'All the other keys stay where they are. With the simple way, most of them would have moved.',
        moves: [],
        states: {
          'server-a': { text: 'still 5, 6', tone: 'good' },
          'server-b': { text: 'still 2', tone: 'good' },
          'server-c': { text: 'still 3, 4', tone: 'good' },
        },
      },
    ],
  },
  'canary-release': {
    nodes: {
      users: { label: 'Users', x: 17, y: 50 },
      'old-version': { label: 'Old version', x: 80, y: 22 },
      'new-version': { label: 'New version', x: 80, y: 78 },
    },
    frames: [
      {
        caption: 'All the traffic goes to the old version. The new one is ready, but nobody uses it yet.',
        moves: [{ from: 'users', to: 'old-version', label: '100%' }],
        states: { 'old-version': { text: '100%' }, 'new-version': { text: 'ready' } },
      },
      {
        caption: 'Now 5% of the traffic goes to the new version.',
        moves: [
          { from: 'users', to: 'old-version', label: '95%' },
          { from: 'users', to: 'new-version', label: '5%' },
        ],
        states: { 'old-version': { text: '95%' }, 'new-version': { text: '5%' } },
      },
      {
        caption: 'You compare the two. The new version has many more errors.',
        moves: [],
        states: { 'old-version': { text: 'few errors' }, 'new-version': { text: 'many errors', tone: 'bad' } },
      },
      {
        caption: 'So all the traffic goes back to the old version. Only a few people met the bug.',
        moves: [{ from: 'users', to: 'old-version', label: '100%' }],
        states: { 'old-version': { text: '100%', tone: 'good' }, 'new-version': { text: '0%' } },
      },
      {
        caption: 'You fix the bug and try again: first 5%, then half, and then everyone.',
        moves: [{ from: 'users', to: 'new-version', label: '100%' }],
        states: { 'old-version': { text: '0%' }, 'new-version': { text: '100%', tone: 'good' } },
      },
    ],
  },
  'chat-delivery': {
    nodes: {
      ana: { label: 'Ana', x: 17, y: 50 },
      server: { label: 'Server', x: 50, y: 50 },
      ben: { label: 'Ben', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Ana sends a message. The server saves it as number 57 and tells her phone.',
        moves: [
          { from: 'ana', to: 'server', label: 'hi' },
          { from: 'server', to: 'ana', label: 'saved' },
        ],
        states: { ana: { text: 'sent' }, server: { text: 'saved 57' }, ben: { text: 'online' } },
      },
      {
        caption: 'Ben’s phone gets it and answers: got it.',
        moves: [
          { from: 'server', to: 'ben', label: '57' },
          { from: 'ben', to: 'server', label: 'got it' },
        ],
        states: { ana: { text: 'delivered', tone: 'good' }, ben: { text: 'has 57' } },
      },
      {
        caption: 'Ben’s train goes into a tunnel, and the next message can’t reach him. The server keeps it.',
        moves: [
          { from: 'ana', to: 'server', label: 'coffee?' },
          { from: 'server', to: 'ben', label: '58', isLost: true },
        ],
        states: { ana: { text: 'sent' }, server: { text: 'saved 58' }, ben: { text: 'offline', tone: 'bad' } },
      },
      {
        caption: 'After the tunnel, Ben’s phone connects again and says: my last one is 57.',
        moves: [{ from: 'ben', to: 'server', label: 'last: 57' }],
        states: { ben: { text: 'online' } },
      },
      {
        caption: 'The server sends everything after that. Nothing got lost.',
        moves: [{ from: 'server', to: 'ben', label: '58' }],
        states: { ben: { text: 'has 58', tone: 'good' }, ana: { text: 'delivered', tone: 'good' } },
      },
    ],
  },
  'leader-election': {
    nodes: {
      'server-1': { label: 'Server 1', x: 17, y: 22 },
      'server-2': { label: 'Server 2', x: 17, y: 78 },
      'server-3': { label: 'Server 3', x: 52, y: 50 },
      'server-4': { label: 'Server 4', x: 84, y: 22 },
      'server-5': { label: 'Server 5', x: 84, y: 78 },
    },
    frames: [
      {
        caption: 'Server 1 is the leader. It regularly tells the others that it’s still there. That’s its heartbeat.',
        moves: [
          { from: 'server-1', to: 'server-2', label: 'here' },
          { from: 'server-1', to: 'server-3', label: 'here' },
          { from: 'server-1', to: 'server-4', label: 'here' },
          { from: 'server-1', to: 'server-5', label: 'here' },
        ],
        states: { 'server-1': { text: 'leader', tone: 'good' } },
      },
      {
        caption: 'A connection breaks. Server 1 can only reach server 2 now.',
        moves: [
          { from: 'server-1', to: 'server-2', label: 'here' },
          { from: 'server-1', to: 'server-3', label: 'here', isLost: true },
        ],
        states: { 'server-3': { text: 'hears nothing', tone: 'bad' } },
      },
      {
        caption: 'The other three haven’t heard the leader for a while, so server 3 asks for votes.',
        moves: [
          { from: 'server-3', to: 'server-4', label: 'vote?' },
          { from: 'server-3', to: 'server-5', label: 'vote?' },
        ],
        states: { 'server-3': { text: '1 vote' } },
      },
      {
        caption: 'With its own vote, it has three of five. That’s more than half, so it’s the new leader.',
        moves: [
          { from: 'server-4', to: 'server-3', label: 'yes' },
          { from: 'server-5', to: 'server-3', label: 'yes' },
        ],
        states: { 'server-3': { text: 'new leader', tone: 'good' } },
      },
      {
        caption: 'Servers 1 and 2 are only two of five, so no change can be made there.',
        moves: [],
        states: { 'server-1': { text: 'can’t save', tone: 'bad' }, 'server-2': { text: 'can’t save', tone: 'bad' } },
      },
      {
        caption: 'When the connection is back, server 1 sees the new leader and steps down.',
        moves: [
          { from: 'server-3', to: 'server-1', label: 'here' },
          { from: 'server-3', to: 'server-2', label: 'here' },
        ],
        states: { 'server-1': { text: 'follows', tone: 'good' }, 'server-2': { text: 'follows', tone: 'good' } },
      },
    ],
  },
  'two-phase-commit': {
    nodes: {
      coordinator: { label: 'Coordinator', x: 19, y: 50 },
      orders: { label: 'Orders', x: 80, y: 22 },
      stock: { label: 'Stock', x: 80, y: 78 },
    },
    frames: [
      {
        caption: 'Phase 1: the coordinator asks both databases if they can save the change.',
        moves: [
          { from: 'coordinator', to: 'orders', label: 'can you?' },
          { from: 'coordinator', to: 'stock', label: 'can you?' },
        ],
        states: { coordinator: { text: 'asking' } },
      },
      {
        caption: 'Both prepare the change, lock their rows and say yes.',
        moves: [
          { from: 'orders', to: 'coordinator', label: 'yes' },
          { from: 'stock', to: 'coordinator', label: 'yes' },
        ],
        states: { coordinator: { text: '2 of 2 yes' }, orders: { text: 'locked' }, stock: { text: 'locked' } },
      },
      {
        caption: 'Phase 2: the coordinator tells both to commit, and both save.',
        moves: [
          { from: 'coordinator', to: 'orders', label: 'commit' },
          { from: 'coordinator', to: 'stock', label: 'commit' },
        ],
        states: {
          coordinator: { text: 'done', tone: 'good' },
          orders: { text: 'saved', tone: 'good' },
          stock: { text: 'saved', tone: 'good' },
        },
      },
      {
        caption: 'The weak spot: imagine that the coordinator crashes after both said yes.',
        moves: [{ from: 'coordinator', to: 'orders', label: 'commit', isLost: true }],
        states: {
          coordinator: { text: 'crashed', tone: 'bad' },
          orders: { text: 'locked' },
          stock: { text: 'locked' },
        },
      },
      {
        caption: 'Both databases have to wait until it’s back, and their rows stay locked.',
        moves: [],
        states: { orders: { text: 'waiting', tone: 'bad' }, stock: { text: 'waiting', tone: 'bad' } },
      },
    ],
  },
};
