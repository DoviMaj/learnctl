// The first rule that matches a label gives the colour and icon of its box.
const SHAPES = {
  bug: 'M8 9a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0zM9.500 5.500 8 3.500M14.500 5.500 16 3.500M8 12H3.500M20.500 12H16M8 9 4.500 6.500M16 9l3.500-2.500M8 15l-3.500 2.500M16 15l3.500 2.500',
  key: 'M8 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h9M18 12v3.500M15 12v2.500',
  shield: 'M12 3 4.500 6v6c0 4.500 3.200 7.700 7.500 9 4.300-1.300 7.500-4.500 7.500-9V6zM9 12l2.200 2.200L15.500 10',
  page: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.5-3.700 3.500-5.500 7.500-5.500s7 1.800 7.500 5.500',
  database:
    'M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3zM4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3',
  bolt: 'M13 2.500 4.500 14H11l-1 7.500L19.500 10H13z',
  mail: 'M3 6h18v13H3zM3 7l9 7 9-7',
  spark: 'M11 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4',
  search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500 21 21',
  video: 'M3 5h18v14H3zM10 9v6l5-3z',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c5 5.500 5 12.500 0 18M12 3c-5 5.500-5 12.500 0 18',
  stack: 'M12 3 3 8l9 5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
  chip: 'M6 6h12v12H6zM10 10h4v4h-4zM9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3',
  list: 'M9 6h12M9 12h9M9 18h6M4 6h.01M4 12h.01M4 18h.01',
  cart: 'M2.500 4H5l2.500 11h10.500L20.500 7H6M9 20h.01M17 20h.01',
  card: 'M3 5h18v14H3zM3 10h18M7 15h4',
  truck:
    'M2 6h12v11H2zM14 10h4l4 4v3h-8M6.500 19.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.500 19.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  chart: 'M4 20h16M7 16v-4M12 16V5M17 16V9',
  heart:
    'M12 20C5 15.500 3 12 3 8.800 3 6 5 4.500 7.300 4.500c2 0 3.700 1.200 4.700 3 1-1.800 2.700-3 4.700-3C19 4.500 21 6 21 8.800c0 3.200-2 6.700-9 11.200z',
  seat: 'M7 3h10v10H7zM4 10v7h16v-7M6 17v4M18 17v4',
  folder: 'M3 5h6l2 3h10v11H3z',
  box: 'M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10',
  browser: 'M3 4h18v16H3zM3 9h18M6 6.500h.01M9 6.500h.01',
  split: 'M12 21v-8M12 13 5 5M12 13l7-8M5 10V5h5M14 5h5v5',
  server: 'M3 4h18v7H3zM3 13h18v7H3zM7 7.500h.01M7 16.500h.01M12 7.500h5M12 16.500h5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 4l-3 16',
  check: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.500l2.700 2.700L16 9.500',
  stop: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6',
  repeat: 'M4 11a8 8 0 0 1 14-4.500L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.500L4 15M4 20v-5h5',
  chat: 'M4 4h16v12h-9l-5 4v-4H4z',
  calculator: 'M5 3h14v18H5zM8.500 7h7M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
};

interface Rule {
  matches: RegExp;
  color: string;
  icon: keyof typeof SHAPES;
}

const RULES: Rule[] = [
  { matches: /^weights in memory$/i, color: '#0369a1', icon: 'chip' },
  { matches: /^other programs$/i, color: '#4f46e5', icon: 'browser' },
  { matches: /^(attacker|bad site|fake site)/i, color: '#b91c1c', icon: 'bug' },
  { matches: /^(LLM|model|embedding model|next word|old prompt|new prompt|“it”)$/i, color: '#7c3aed', icon: 'spark' },
  {
    matches: /^(password|passkey|secrets manager|salt|https|session cookie|proof)|passkey|slow hash|short-lived key/i,
    color: '#0f766e',
    icon: 'key',
  },
  { matches: /firewall|stop rules|protection|rate limit/i, color: '#0f766e', icon: 'shield' },
  { matches: /^(question|100 test cases|goal|task)$/i, color: '#4f46e5', icon: 'list' },
  {
    matches: /^(your text|email text|refund rules|shipping times|our history|answer|documents|pages|job letters)/i,
    color: '#a16207',
    icon: 'page',
  },
  { matches: /^(score|threats|biggest risk)/i, color: '#c2410c', icon: 'chart' },
  { matches: /^(tools|send tool)$/i, color: '#0369a1', icon: 'chip' },
  { matches: /^google/i, color: '#4f46e5', icon: 'key' },
  { matches: /^(ben|singer)\b|^(shopper|buyer|customer) b$/i, color: '#be185d', icon: 'person' },
  { matches: /^(shopper|buyer|customer) c$/i, color: '#c2410c', icon: 'person' },
  {
    matches: /^(ana|shopper|buyer|customer|person|someone|viewers|users?|agent|staff)\b/i,
    color: '#7c3aed',
    icon: 'person',
  },
  { matches: /postgres|database|replica|mongo|\btable|\brow$/i, color: '#0f766e', icon: 'database' },
  { matches: /redis|cache/i, color: '#c2410c', icon: 'bolt' },
  { matches: /e-?mail/i, color: '#be185d', icon: 'mail' },
  { matches: /\bAI\b/, color: '#7c3aed', icon: 'spark' },
  { matches: /search|query/i, color: '#4f46e5', icon: 'search' },
  { matches: /video/i, color: '#be185d', icon: 'video' },
  { matches: /cdn|region/i, color: '#0369a1', icon: 'globe' },
  { matches: /queue|outbox/i, color: '#a16207', icon: 'stack' },
  { matches: /worker/i, color: '#7c3aed', icon: 'chip' },
  { matches: /index/i, color: '#a16207', icon: 'list' },
  { matches: /checkout|cart|^orders,/i, color: '#be185d', icon: 'cart' },
  { matches: /pay|provider|balance|charge/i, color: '#be185d', icon: 'card' },
  { matches: /deliver/i, color: '#c2410c', icon: 'truck' },
  { matches: /dashboard|report/i, color: '#7c3aed', icon: 'chart' },
  { matches: /feeds/i, color: '#be185d', icon: 'heart' },
  { matches: /seat/i, color: '#c2410c', icon: 'seat' },
  { matches: /backup|storage|^disk$/i, color: '#475569', icon: 'folder' },
  { matches: /stock|product|order/i, color: '#c2410c', icon: 'box' },
  { matches: /browser|^request/i, color: '#4f46e5', icon: 'browser' },
  { matches: /split/i, color: '#c2410c', icon: 'split' },
  { matches: /node|api|server|service|\bapp\b/i, color: '#0369a1', icon: 'server' },
  { matches: /÷/, color: '#4f46e5', icon: 'calculator' },
  { matches: /second/i, color: '#0f766e', icon: 'chart' },
  { matches: /million/i, color: '#7c3aed', icon: 'person' },
  { matches: /^(people|visitor|you\b|your users|famous|who is it)/i, color: '#7c3aed', icon: 'person' },
  { matches: /leak|^tries to|^many tries|scrambled/i, color: '#b91c1c', icon: 'bug' },
  { matches: /fail|refuse|broken|busy|^over:|^stops?\b|cancel|crash|confident guess/i, color: '#b91c1c', icon: 'stop' },
  { matches: /log ?in|sign-?out|session|password|token(?!iz)|same key/i, color: '#0f766e', icon: 'key' },
  { matches: /permission|may they|check|alert|default settings|only what you need/i, color: '#0f766e', icon: 'shield' },
  { matches: /again|repeat|retry|twice|every (call|request)/i, color: '#c2410c', icon: 'repeat' },
  { matches: /\bwait|typing|\d+ s\b|time limits|calendar/i, color: '#a16207', icon: 'clock' },
  { matches: /code|npm|build|JSON|SQL|^(begin|commit)|version|project files/i, color: '#0369a1', icon: 'code' },
  {
    matches: /thinking|model|tuning|tokenizer|reranker|rerank|same sentence|looks at/i,
    color: '#7c3aed',
    icon: 'spark',
  },
  { matches: /chat|webhook|feedback|\bask|“|post$|typing|instructions/i, color: '#be185d', icon: 'chat' },
  { matches: /internet|region|site|real page|your page|new page|network/i, color: '#0369a1', icon: 'globe' },
  {
    matches: /photo|image|pdf|text|notes|example|language|english|file|docs?\b|summary|history/i,
    color: '#a16207',
    icon: 'page',
  },
  { matches: /test|question|must-haves|answers|grades|rules|steps?\b|places?\b/i, color: '#4f46e5', icon: 'list' },
  { matches: /compare|estimate|numbers|score|scale|\d+%|sample|best|good/i, color: '#c2410c', icon: 'chart' },
  { matches: /find|look|search|RAG|closest|learn/i, color: '#4f46e5', icon: 'search' },
  { matches: /data|rows|storage|stores|pool|assets|\bsave|restore/i, color: '#0f766e', icon: 'database' },
  { matches: /context|stream|changes|background|logs?\b|copies/i, color: '#a16207', icon: 'stack' },
  { matches: /thread|heavy work|tool|coordinator|weights|memory|process/i, color: '#0369a1', icon: 'chip' },
  { matches: /requests?\b|websocket|download|update/i, color: '#4f46e5', icon: 'browser' },
  { matches: /result|fix|design|now 6|everyone|goes on|OK$/i, color: '#0f766e', icon: 'check' },
  { matches: /^(river|walked|format)$/i, color: '#a16207', icon: 'page' },
  { matches: /likely word|surprise|prompt|LLM/i, color: '#7c3aed', icon: 'spark' },
  { matches: /plan b|breaker|no facts/i, color: '#c2410c', icon: 'split' },
  { matches: /change it/i, color: '#0369a1', icon: 'code' },
  { matches: /transfer|refund/i, color: '#be185d', icon: 'card' },
];

const FALLBACK: Rule = { matches: /./, color: '#475569', icon: 'box' };

export function lookOf(label: string) {
  const { color, icon } = RULES.find(({ matches }) => matches.test(label)) ?? FALLBACK;
  return { color, shape: SHAPES[icon], isPerson: icon === 'person' };
}
