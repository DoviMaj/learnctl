// Which piece stands for which part of a diagram, by what its label says. The first rule that fits counts, so the
// special ones come first. test/unit/diagram.test.ts finds a label without a piece, and a piece that means two things
// in one diagram.
import type { PieceName } from './pieces.tsx';

const RULES: [piece: PieceName, matches: RegExp][] = [
  // Building agents
  ['papers', /^(rules \+ tools|same start$|helper reads)/i],
  ['wrench', /^tool call$|^unclear tool$/i],
  ['repeat', /^(same call again|3 runs|again, 40 times)$/i],
  ['pencil', /^“write 2027/i],
  ['check', /^right call$/i],
  ['bars', /^2 of 3$/i],
  ['cross', /^failed run$/i],
  ['warning', /^(“error 7”|first wrong step)$/i],
  ['turn', /^test again$/i],
  ['safe', /^sandbox/i],
  ['code', /^program$/i],
  ['list', /^(2 results|task \+ limits)$/i],
  ['page', /^short report$/i],
  ['chip', /^(ai agent|main agent)$/i],

  // Attacks, and what stops them
  ['bug', /^(attacker|bad site|threats$|tries to leak)/i],
  ['warning', /^(biggest risk|still failing|check crashes|now 6|failures$|1,000 may fail)/i],
  ['wall', /^(firewall|rate limit)/i],
  ['shield', /^(protection|server checks|your check|signature check)/i],
  ['safe', /^(secrets manager|assets$)/i],
  ['password', /^(password|new password)$/i],
  ['key', /passkey|short-lived key|same key/i],
  ['door', /^(login|google login)$/i],
  ['cookie', /cookie/i],
  ['badge', /session id|request id|who is it|role check|^code$/i],
  ['lock', /holds row|scrambled|may they see|hides them|refuse$/i],
  ['hash', /slow hash|^hash$/i],
  ['phone', /code from app/i],

  // What goes wrong
  ['broken', /connection b/i],
  ['switch', /breaker/i],
  ['cross', /^(fail|stops|stop it|over: 429|cancel the old one|ai provider is down|no facts)$|no changes/i],
  ['bin', /^(remove the item|data deleted)/i],

  // Questions, messages and people
  ['questions', /^hard question/i],
  ['question', /^(ask|question|easy question|forgot password|“bank”)$|can you save this|refuse or risk/i],
  ['papers', /^(copies to|documents|background|same 50 answers|huge amount|long history|old and new prompt)/i],
  ['papers', /pages \+ question|copies to followers/i],
  ['chat', /^(answer|“river”|“got it”|new post|chat so far|feedback|next word|same sentence|llm answers)$/i],
  ['bell', /^alert$|webhook/i],
  ['mail', /e-?mail(?!.*code)/i],
  ['friend', /^ben$/i],
  ['people', /^(users|your users|many users|everyone, or back|1 million per day|group of 3|50,000 views)/i],
  ['person', /^(ana$|user in|customer|famous|coordinator|5% of users)/i],

  // Requests and what comes back
  ['vans', /^(many requests|every request|same request twice|1 million requests|many tries)/i],
  ['van', /^(request$|one request|get \/|every call|book delivery)/i],
  ['check', /^(200 ok|under the limit|commit$|all say yes|only what you need|result$|run the tests|cheapest good)/i],
  ['target', /^(goal|low: the likely word)|99\.9%/i],
  ['dice', /more surprise|confident guess/i],
  ['repeat', /^(again|repeat|try again)$/i],
  ['turn', /^(301 or 302|return stock|plan b|sign-out|begin$|model goes on)/i],
  ['signpost', /^(old address|method \+ address|choose a step)/i],
  ['link', /asks node for a link/i],
  ['download', /^download$/i],

  // Numbers, time and money
  ['calculator', /^÷|× 1 kb|^estimate$/i],
  ['calendar', /365 days|by month|calendar/i],
  ['clock', /\bwait|about 12 per second|time limits/i],
  ['manyCoins', /18 tokens/i],
  ['coins', /[0-9] tokens$|^refund$/i],
  ['card', /payment|charge card/i],
  ['bars', /^(numbers|score|scale|rerank|reports read here)$/i],
  ['scales', /^compare$/i],
  ['star', /judge’s grades|^(best 5|good examples|new version)/i],

  // Computers
  ['bigChip', /^large model$/i],
  ['chip', /^(llm|model|ai model|small model|finished model|ai app|llm asks|llm reads it|model is busy)$|in memory/i],
  ['tower', /^(one bigger server|one well-organized app|service|internal service)$/i],
  ['servers', /node 1, node 2|server 1, server 2/i],
  ['balancer', /load balancer/i],
  ['antenna', /^cdn|sse or websocket/i],
  ['plug', /mcp server/i],
  ['globe', /^(internet|region a)$/i],
  ['browser', /browser|your app$|^app$|when you open the app|without internet/i],
  ['copies', /replica|stores 1–100/i],
  ['cache', /redis|cache/i],
  ['papers', /worker copies/i],
  ['database', /^waits for databases$|postgres|database|^data$|someone else’s data/i],
  ['papers', /mongodb/i],
  ['pool', /^pool of/i],
  ['queue', /queue|event stream/i],
  ['gear', /worker|^thinking$|^service$/i],
  ['loop', /main thread/i],
  ['server', /server|node|\bapi\b|orders service|old version/i],

  // Things
  ['drawers', /^index/i],
  ['rows', /rows read/i],
  ['ring', /ring/i],
  ['receipt', /order/i],
  ['basket', /^carts/i],
  ['box', /stock|npm package|new item|1 gb per day/i],
  ['storage', /storage|backup|365 gb/i],
  ['save', /save|^“commit”$|one update/i],
  ['weight', /heavy work/i],
  ['smallWeight', /weights/i],
  ['apart', /split off/i],
  ['blocks', /simple design/i],
  ['video', /video/i],
  ['picture', /photo/i],
  ['keyboard', /typing/i],
  ['crane', /your build/i],
  ['sliders', /default settings|fine-tuning/i],

  // Work on texts and code
  ['pencil', /^(changes|change it|better prompt|“?user’s text)/i],
  ['split', /tokenizer|^tokens$/i],
  ['wrench', /\btool$|^fix$/i],
  ['book', /^learn$/i],
  ['table', /field check|^format$/i],
  ['list', /^(logs?|instructions|task|must-haves|test (cases|questions)|clearer rules)$/i],
  ['code', /code|sql|json/i],
  ['magnifier', /search|find|look|check|orders of store|^rag$/i],
  ['page', /text|file|version|example|notes|test cases|page/i],
];

export const pieceFor = (label: string): PieceName | undefined => RULES.find(([, matches]) => matches.test(label))?.[0];
