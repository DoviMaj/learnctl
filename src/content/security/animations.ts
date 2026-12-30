import type { AnimationSet } from '../types.ts';

export const animations: AnimationSet = {
  'https-and-encryption': {
    nodes: {
      browser: { label: 'Browser', x: 17, y: 30 },
      attacker: { label: 'Attacker', x: 50, y: 76 },
      node: { label: 'Node', x: 83, y: 30 },
    },
    frames: [
      {
        caption: 'With plain HTTP, a login crosses the café Wi-Fi as readable text.',
        moves: [{ from: 'browser', to: 'node', label: 'password' }],
        states: { attacker: { text: 'can read it', tone: 'bad' } },
      },
      {
        caption: 'With HTTPS, the server first proves who it is with a certificate.',
        moves: [{ from: 'node', to: 'browser', label: 'certificate' }],
        states: { browser: { text: 'checks it' }, attacker: { text: 'listening' } },
      },
      {
        caption: 'Both sides agree on a secret key that only they know.',
        moves: [{ from: 'browser', to: 'node', label: 'agree on key' }],
        states: { browser: { text: 'has key' }, node: { text: 'has key' } },
      },
      {
        caption: 'Now the attacker sees only scrambled data.',
        moves: [{ from: 'browser', to: 'node', label: 'x8#kQ2' }],
        states: { attacker: { text: 'can’t read it' }, node: { text: 'safe login', tone: 'good' } },
      },
    ],
  },
  'phishing-and-passkeys': {
    nodes: {
      ana: { label: 'Ana', x: 17, y: 50 },
      'fake-site': { label: 'Fake site', x: 80, y: 20 },
      'real-site': { label: 'Real site', x: 80, y: 80 },
    },
    frames: [
      {
        caption: 'A fake email sends Ana to a copy of the login page.',
        moves: [{ from: 'fake-site', to: 'ana', label: 'log in here' }],
        states: { 'fake-site': { text: 'looks real' } },
      },
      {
        caption: 'She types her password and the 6-digit code.',
        moves: [{ from: 'ana', to: 'fake-site', label: 'password, code' }],
        states: { 'fake-site': { text: 'has both', tone: 'bad' } },
      },
      {
        caption: 'The attacker uses them on the real site right away.',
        moves: [{ from: 'fake-site', to: 'real-site', label: 'password, code' }],
        states: { 'real-site': { text: 'attacker is in', tone: 'bad' } },
      },
      {
        caption: 'A passkey only works on the site where it was made.',
        moves: [{ from: 'ana', to: 'real-site', label: 'passkey' }],
        states: { 'real-site': { text: 'Ana is in', tone: 'good' }, 'fake-site': { text: 'gets nothing' } },
      },
    ],
  },
  'sql-injection': {
    nodes: {
      attacker: { label: 'Attacker', x: 17, y: 50 },
      node: { label: 'Node', x: 50, y: 50 },
      database: { label: 'Database', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'A search box puts the text straight into the SQL.',
        moves: [{ from: 'attacker', to: 'node', label: "' OR 1=1 --" }],
        states: { node: { text: 'glues text in' } },
      },
      {
        caption: 'The database can’t tell the text from the command.',
        moves: [{ from: 'node', to: 'database', label: 'changed query' }],
        states: { database: { text: 'runs it', tone: 'bad' } },
      },
      {
        caption: 'It returns every customer.',
        moves: [
          { from: 'database', to: 'node', label: 'all rows' },
          { from: 'node', to: 'attacker', label: 'all rows' },
        ],
        states: { attacker: { text: 'has it all', tone: 'bad' } },
      },
      {
        caption: 'With a parameter, the query and the text travel separately.',
        moves: [{ from: 'node', to: 'database', label: 'query + text' }],
        states: { database: { text: 'just text', tone: 'good' }, node: { text: 'parameters' } },
      },
      {
        caption: 'The database looks for that strange name and finds nothing.',
        moves: [{ from: 'database', to: 'node', label: '0 rows' }],
        states: { attacker: { text: 'gets nothing' } },
      },
    ],
  },
  'cross-site-scripting': {
    nodes: {
      attacker: { label: 'Attacker', x: 17, y: 22 },
      'your-server': { label: 'Your server', x: 80, y: 22 },
      ana: { label: 'Ana', x: 80, y: 80 },
    },
    frames: [
      {
        caption: 'The attacker posts a comment with hidden code in it.',
        moves: [{ from: 'attacker', to: 'your-server', label: 'comment + code' }],
        states: { 'your-server': { text: 'saves it' } },
      },
      {
        caption: 'Ana opens the page, and her browser runs the code.',
        moves: [{ from: 'your-server', to: 'ana', label: 'page' }],
        states: { ana: { text: 'code runs', tone: 'bad' } },
      },
      {
        caption: 'The code acts as Ana: it can read her page and send it away.',
        moves: [{ from: 'ana', to: 'attacker', label: 'Ana’s data' }],
        states: { attacker: { text: 'has her data', tone: 'bad' } },
      },
      {
        caption: 'If you escape the comment, the browser shows it as plain text.',
        moves: [{ from: 'your-server', to: 'ana', label: 'safe text' }],
        states: { ana: { text: 'only text', tone: 'good' }, attacker: { text: 'gets nothing' } },
      },
    ],
  },
  'csrf-and-cors': {
    nodes: {
      'anas-browser': { label: 'Ana’s browser', x: 17, y: 50 },
      'bad-site': { label: 'Bad site', x: 80, y: 20 },
      'your-app': { label: 'Your app', x: 80, y: 80 },
    },
    frames: [
      {
        caption: 'Ana is logged in to your app. Her browser keeps a cookie.',
        moves: [{ from: 'your-app', to: 'anas-browser', label: 'cookie' }],
        states: { 'anas-browser': { text: 'logged in' } },
      },
      {
        caption: 'In another tab, she opens a bad site.',
        moves: [{ from: 'bad-site', to: 'anas-browser', label: 'hidden form' }],
        states: { 'bad-site': { text: 'sends a form' } },
      },
      {
        caption: 'The browser sends the form to your app and adds the cookie.',
        moves: [{ from: 'anas-browser', to: 'your-app', label: 'change email' }],
        states: { 'your-app': { text: 'looks like Ana', tone: 'bad' } },
      },
      {
        caption: 'With SameSite, the cookie isn’t added to a form sent from another site.',
        moves: [{ from: 'anas-browser', to: 'your-app', label: 'no cookie' }],
        states: { 'your-app': { text: 'refused', tone: 'good' } },
      },
    ],
  },
  'broken-access-control': {
    nodes: {
      'customer-7': { label: 'Customer 7', x: 17, y: 50 },
      node: { label: 'Node', x: 50, y: 50 },
      orders: { label: 'Orders', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Customer 7 opens their own order.',
        moves: [
          { from: 'customer-7', to: 'node', label: 'order 901' },
          { from: 'node', to: 'orders', label: '901' },
        ],
        states: { orders: { text: '901: customer 7' } },
      },
      {
        caption: 'Then they change the number in the address.',
        moves: [{ from: 'customer-7', to: 'node', label: 'order 902' }],
        states: { 'customer-7': { text: 'tries 902' } },
      },
      {
        caption: 'Without a check, Node returns someone else’s order.',
        moves: [
          { from: 'node', to: 'orders', label: '902' },
          { from: 'node', to: 'customer-7', label: 'order 902' },
        ],
        states: { node: { text: 'no check', tone: 'bad' }, 'customer-7': { text: 'sees it', tone: 'bad' } },
      },
      {
        caption: 'Now the query also asks for the owner.',
        moves: [{ from: 'node', to: 'orders', label: '902 + owner 7' }],
        states: { orders: { text: '0 rows' }, node: { text: 'checks owner', tone: 'good' } },
      },
      {
        caption: 'Nothing is found, so the answer is 404.',
        moves: [{ from: 'node', to: 'customer-7', label: '404' }],
        states: { 'customer-7': { text: 'sees nothing' } },
      },
    ],
  },
  'server-side-request-forgery': {
    nodes: {
      attacker: { label: 'Attacker', x: 17, y: 50 },
      node: { label: 'Node', x: 50, y: 50 },
      'public-image': { label: 'Public image', x: 83, y: 18 },
      'internal-server': { label: 'Internal server', x: 83, y: 82 },
    },
    frames: [
      {
        caption: 'Your app loads an image from any address a user gives.',
        moves: [
          { from: 'attacker', to: 'node', label: 'image URL' },
          { from: 'node', to: 'public-image', label: 'get' },
        ],
        states: { 'public-image': { text: 'normal use' } },
      },
      {
        caption: 'The attacker gives an address inside your network.',
        moves: [{ from: 'attacker', to: 'node', label: 'internal URL' }],
        states: { node: { text: 'trusts it', tone: 'bad' } },
      },
      {
        caption: 'Node is inside, so the internal server answers.',
        moves: [
          { from: 'node', to: 'internal-server', label: 'get' },
          { from: 'internal-server', to: 'node', label: 'secret keys' },
        ],
        states: { 'internal-server': { text: 'answers', tone: 'bad' } },
      },
      {
        caption: 'Allow only known addresses and block internal ones.',
        moves: [{ from: 'attacker', to: 'node', label: 'internal URL' }],
        states: { node: { text: 'refuses', tone: 'good' }, 'internal-server': { text: 'safe' } },
      },
    ],
  },
  'oauth-and-sign-in-with-google': {
    nodes: {
      'anas-browser': { label: 'Ana’s browser', x: 17, y: 50 },
      'your-app': { label: 'Your app', x: 80, y: 20 },
      google: { label: 'Google', x: 80, y: 80 },
    },
    frames: [
      {
        caption: 'Ana clicks “Sign in with Google”. Your app sends her there.',
        moves: [
          { from: 'anas-browser', to: 'your-app', label: 'sign in' },
          { from: 'your-app', to: 'anas-browser', label: 'go to Google' },
        ],
        states: { 'anas-browser': { text: 'redirected' } },
      },
      {
        caption: 'She logs in at Google. Your app never sees her password.',
        moves: [{ from: 'anas-browser', to: 'google', label: 'password' }],
        states: { google: { text: 'checks her' } },
      },
      {
        caption: 'Google sends her back with a short code.',
        moves: [
          { from: 'google', to: 'anas-browser', label: 'code' },
          { from: 'anas-browser', to: 'your-app', label: 'code' },
        ],
        states: { 'your-app': { text: 'has a code' } },
      },
      {
        caption: 'Your server swaps the code for tokens, directly with Google.',
        moves: [
          { from: 'your-app', to: 'google', label: 'code + secret' },
          { from: 'google', to: 'your-app', label: 'tokens' },
        ],
        states: { 'your-app': { text: 'knows Ana', tone: 'good' } },
      },
    ],
  },
};
