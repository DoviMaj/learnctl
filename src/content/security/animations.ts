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
        startsOver: true,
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
        caption: 'In another tab, she opens a bad site. It has a hidden form for your app.',
        moves: [{ from: 'bad-site', to: 'anas-browser', label: 'hidden form' }],
        states: { 'bad-site': { text: 'sends a form' } },
      },
      {
        caption: 'Her browser sends the form to your app and adds the cookie by itself.',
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
        startsOver: true,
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
  'protecting-the-login': {
    nodes: {
      attacker: { label: 'Attacker', x: 17, y: 50 },
      login: { label: 'Login', x: 50, y: 50 },
      'anas-account': { label: 'Ana’s account', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'An attacker’s program tries passwords on Ana’s account.',
        moves: [
          { from: 'attacker', to: 'login', label: 'try 1' },
          { from: 'attacker', to: 'login', label: 'try 2' },
        ],
        states: { login: { text: 'checks each' } },
      },
      {
        caption: 'Without a limit, it goes on until one of them fits.',
        moves: [
          { from: 'attacker', to: 'login', label: 'try 4,000' },
          { from: 'login', to: 'anas-account', label: 'it fits' },
        ],
        states: { 'anas-account': { text: 'taken over', tone: 'bad' } },
      },
      {
        caption: 'A rate limit counts the failed tries for each account.',
        moves: [
          { from: 'attacker', to: 'login', label: 'try 5' },
          { from: 'login', to: 'anas-account', label: '5 failed' },
        ],
        states: { login: { text: 'counts' }, 'anas-account': { text: '5 failed' } },
      },
      {
        caption: 'It makes the next try wait, even if it comes from a new IP address.',
        moves: [{ from: 'attacker', to: 'login', label: 'try 6', isLost: true }],
        states: {
          login: { text: 'wait', tone: 'good' },
          attacker: { text: 'too slow' },
          'anas-account': { text: 'safe', tone: 'good' },
        },
      },
    ],
  },
  'life-of-a-session': {
    nodes: {
      attacker: { label: 'Attacker', x: 17, y: 22 },
      ana: { label: 'Ana', x: 17, y: 78 },
      'your-server': { label: 'Your server', x: 80, y: 50 },
    },
    frames: [
      {
        caption: 'An attacker plants a session ID in Ana’s browser.',
        moves: [{ from: 'attacker', to: 'ana', label: 'ID 55' }],
        states: { ana: { text: 'has ID 55' } },
      },
      {
        caption: 'Ana logs in, and the server keeps that ID.',
        moves: [{ from: 'ana', to: 'your-server', label: 'login, ID 55' }],
        states: { 'your-server': { text: '55 is Ana', tone: 'bad' } },
      },
      {
        caption: 'Now the attacker is logged in as Ana, because they know the ID.',
        moves: [{ from: 'attacker', to: 'your-server', label: 'ID 55' }],
        states: { attacker: { text: 'is Ana', tone: 'bad' } },
      },
      {
        caption: 'Now a safe server: at login, it makes a new random ID and throws the old one away.',
        startsOver: true,
        moves: [
          { from: 'ana', to: 'your-server', label: 'login, ID 55' },
          { from: 'your-server', to: 'ana', label: 'ID 91' },
        ],
        states: { 'your-server': { text: '91 is Ana', tone: 'good' }, ana: { text: 'has ID 91' } },
      },
      {
        caption: 'The attacker’s ID no longer opens anything.',
        moves: [{ from: 'attacker', to: 'your-server', label: 'ID 55', isLost: true }],
        states: { attacker: { text: 'gets nothing' } },
      },
    ],
  },
  'resetting-a-password': {
    nodes: {
      ana: { label: 'Ana', x: 17, y: 50 },
      'your-server': { label: 'Your server', x: 80, y: 20 },
      mailbox: { label: 'Ana’s mailbox', x: 80, y: 80 },
    },
    frames: [
      {
        caption: 'Ana forgot her password and types her email address.',
        moves: [{ from: 'ana', to: 'your-server', label: 'forgot it' }],
        states: { 'your-server': { text: 'makes a token' } },
      },
      {
        caption: 'The server sends a link with a random token to her mailbox.',
        moves: [{ from: 'your-server', to: 'mailbox', label: 'link + token' }],
        states: { mailbox: { text: 'has the link' }, 'your-server': { text: 'keeps a hash' } },
      },
      {
        caption: 'She opens the link and chooses a new password.',
        moves: [
          { from: 'mailbox', to: 'ana', label: 'link' },
          { from: 'ana', to: 'your-server', label: 'new password' },
        ],
        states: { 'your-server': { text: 'token fits', tone: 'good' } },
      },
      {
        caption: 'The token works only once. If someone finds the link later, it does nothing.',
        moves: [{ from: 'mailbox', to: 'your-server', label: 'old link', isLost: true }],
        states: { 'your-server': { text: 'refuses it', tone: 'good' }, mailbox: { text: 'link is dead' } },
      },
    ],
  },
  'input-validation': {
    nodes: {
      ana: { label: 'Ana’s form', x: 17, y: 22 },
      attacker: { label: 'Attacker', x: 17, y: 78 },
      'your-server': { label: 'Your server', x: 80, y: 50 },
    },
    frames: [
      {
        caption: 'Ana types minus 3. The form in her browser stops her.',
        moves: [{ from: 'ana', to: 'your-server', label: '-3 items', isLost: true }],
        states: { ana: { text: 'form says no' } },
      },
      {
        caption: 'An attacker skips the form and sends the request directly.',
        moves: [{ from: 'attacker', to: 'your-server', label: '-3 items' }],
        states: { 'your-server': { text: 'takes it', tone: 'bad' } },
      },
      {
        caption: 'Now the server checks every value itself, before the code uses it.',
        moves: [{ from: 'attacker', to: 'your-server', label: '-3 items', isLost: true }],
        states: { 'your-server': { text: 'refuses it', tone: 'good' } },
      },
      {
        caption: 'A normal order still gets through.',
        moves: [{ from: 'ana', to: 'your-server', label: '3 items' }],
        states: { 'your-server': { text: 'accepts it', tone: 'good' }, ana: { text: 'ordered' } },
      },
    ],
  },
  'when-a-check-fails': {
    nodes: {
      visitor: { label: 'Visitor', x: 17, y: 50 },
      node: { label: 'Node', x: 50, y: 50 },
      permissions: { label: 'Permissions', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Someone asks for the customer list. Your server first asks if that’s allowed.',
        moves: [
          { from: 'visitor', to: 'node', label: 'list, please' },
          { from: 'node', to: 'permissions', label: 'allowed?' },
        ],
        states: { node: { text: 'waits' } },
      },
      {
        caption: 'But the permission service is down, so no answer comes.',
        moves: [{ from: 'permissions', to: 'node', label: 'no answer', isLost: true }],
        states: { permissions: { text: 'down', tone: 'bad' } },
      },
      {
        caption: 'If your code just goes on, a stranger gets the whole list.',
        moves: [{ from: 'node', to: 'visitor', label: 'whole list' }],
        states: { node: { text: 'fails open', tone: 'bad' }, visitor: { text: 'has it all', tone: 'bad' } },
      },
      {
        caption: 'A safe server refuses, because no answer isn’t a yes.',
        moves: [{ from: 'node', to: 'visitor', label: 'try later' }],
        states: { node: { text: 'fails closed', tone: 'good' }, visitor: { text: 'gets nothing' } },
      },
    ],
  },
  'roles-and-single-fields': {
    nodes: {
      ben: { label: 'Ben', x: 17, y: 50 },
      node: { label: 'Node', x: 50, y: 50 },
      users: { label: 'Users', x: 83, y: 50 },
    },
    frames: [
      {
        caption: 'Ben changes his name in the profile form.',
        moves: [
          { from: 'ben', to: 'node', label: 'name' },
          { from: 'node', to: 'users', label: 'name' },
        ],
        states: { users: { text: 'Ben: customer' } },
      },
      {
        caption: 'Then he sends a request by hand and adds a field: the role admin.',
        moves: [{ from: 'ben', to: 'node', label: 'name + role' }],
        states: { ben: { text: 'adds a field' } },
      },
      {
        caption: 'If your server saves the whole request, Ben is an admin now.',
        moves: [{ from: 'node', to: 'users', label: 'name + role' }],
        states: { node: { text: 'saves it all', tone: 'bad' }, users: { text: 'Ben: admin', tone: 'bad' } },
      },
      {
        caption: 'A safe update takes only the fields that Ben may change.',
        moves: [
          { from: 'ben', to: 'node', label: 'name + role' },
          { from: 'node', to: 'users', label: 'name' },
        ],
        states: { node: { text: 'has a list', tone: 'good' }, users: { text: 'Ben: customer', tone: 'good' } },
      },
    ],
  },
  'safe-file-uploads': {
    nodes: {
      attacker: { label: 'Attacker', x: 17, y: 22 },
      'your-app': { label: 'Your app', x: 80, y: 22 },
      ana: { label: 'Ana', x: 17, y: 78 },
      'file-storage': { label: 'File storage', x: 80, y: 78 },
    },
    frames: [
      {
        caption: 'An attacker uploads a picture with a script inside.',
        moves: [{ from: 'attacker', to: 'your-app', label: 'logo.svg' }],
        states: { 'your-app': { text: 'keeps it' } },
      },
      {
        caption: 'Ana opens it on your address, and the script runs as part of your site.',
        moves: [{ from: 'your-app', to: 'ana', label: 'logo.svg' }],
        states: { ana: { text: 'script runs', tone: 'bad' } },
      },
      {
        caption: 'Now the app checks each file, gives it a random name and moves it to separate storage.',
        startsOver: true,
        moves: [
          { from: 'attacker', to: 'your-app', label: 'logo.svg' },
          { from: 'your-app', to: 'file-storage', label: 'file 7f3a' },
        ],
        states: { 'your-app': { text: 'checks it', tone: 'good' }, 'file-storage': { text: 'keeps it' } },
      },
      {
        caption: 'Ana gets it as a download from another address. Nothing runs on your site.',
        moves: [{ from: 'file-storage', to: 'ana', label: 'download' }],
        states: { ana: { text: 'safe', tone: 'good' } },
      },
    ],
  },
  'verifying-webhooks': {
    nodes: {
      'payment-company': { label: 'Payment company', x: 17, y: 22 },
      attacker: { label: 'Attacker', x: 17, y: 78 },
      'your-server': { label: 'Your server', x: 80, y: 50 },
    },
    frames: [
      {
        caption: 'An attacker sends a fake message: order 902 is paid.',
        moves: [{ from: 'attacker', to: 'your-server', label: '902 is paid' }],
        states: { 'your-server': { text: 'ships it', tone: 'bad' } },
      },
      {
        caption: 'So you and the payment company share a secret key.',
        moves: [{ from: 'payment-company', to: 'your-server', label: 'secret key' }],
        states: { 'payment-company': { text: 'has the key' }, 'your-server': { text: 'has the key' } },
      },
      {
        caption: 'Its real messages now carry a signature made with that key.',
        moves: [{ from: 'payment-company', to: 'your-server', label: 'paid + signature' }],
        states: { 'your-server': { text: 'it fits', tone: 'good' } },
      },
      {
        caption: 'The attacker doesn’t have the key, so the fake message is refused.',
        moves: [{ from: 'attacker', to: 'your-server', label: 'fake', isLost: true }],
        states: { 'your-server': { text: 'refuses it', tone: 'good' } },
      },
      {
        caption: 'Even a copy of a real message is refused if it’s too old.',
        moves: [{ from: 'attacker', to: 'your-server', label: 'old copy', isLost: true }],
        states: { 'your-server': { text: 'too old', tone: 'good' }, attacker: { text: 'gets nothing' } },
      },
    ],
  },
  'prompt-injection-and-tools': {
    nodes: {
      'bad-email': { label: 'Bad email', x: 17, y: 22 },
      'ai-model': { label: 'AI model', x: 80, y: 22 },
      'your-code': { label: 'Your code', x: 80, y: 78 },
      'email-tools': { label: 'Email tools', x: 17, y: 78 },
    },
    frames: [
      {
        caption: 'The AI model reads an email with a hidden order in it.',
        moves: [{ from: 'bad-email', to: 'ai-model', label: 'hidden order' }],
        states: { 'ai-model': { text: 'is tricked', tone: 'bad' } },
      },
      {
        caption: 'It asks your code to run a tool: forward all emails to a stranger.',
        moves: [{ from: 'ai-model', to: 'your-code', label: 'forward all' }],
        states: { 'your-code': { text: 'checks it' } },
      },
      {
        caption: 'Sending is risky, so your code doesn’t do it until a person says yes.',
        moves: [{ from: 'your-code', to: 'email-tools', label: 'forward all', isLost: true }],
        states: {
          'your-code': { text: 'asks a person', tone: 'good' },
          'email-tools': { text: 'nothing sent', tone: 'good' },
        },
      },
      {
        caption: 'A harmless call goes through, such as reading this user’s own emails.',
        moves: [
          { from: 'ai-model', to: 'your-code', label: 'read email 12' },
          { from: 'your-code', to: 'email-tools', label: 'read email 12' },
        ],
        states: { 'your-code': { text: 'allowed', tone: 'good' }, 'email-tools': { text: 'own emails' } },
      },
    ],
  },
};
