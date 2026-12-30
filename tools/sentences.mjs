// Every sentence the page can read aloud, taken from the page itself, so a changed lesson is found by itself.
// The page looks a recording up by keyOf(stop(spoken(sentence))): those three functions come from the page too.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const page = new URL('../index.html', import.meta.url);

const lineWith = (lines, start) => {
  const line = lines.find((candidate) => candidate.startsWith(start));
  if (!line) throw new Error(`The page has no line that starts with: ${start}`);
  return line;
};

function readPage() {
  const html = readFileSync(page, 'utf8');
  const lines = html.split('\n');
  const script = html.slice(html.indexOf('<script>\n{') + '<script>'.length);
  // Everything before this line is lessons and questions, without anything that needs a browser
  const lessons = script.slice(0, script.indexOf('\nconst $='));
  const keyOf = lineWith(lines, 'let VM=').match(/keyOf=(s=>\{.*?toString\(36\)\})/)[1];
  const code = `${lessons}
    ${lineWith(lines, 'const spoken=')}
    ${lineWith(lines, 'const stop=')}
    ${lineWith(lines, 'const KIND=')}
    const keyOf=${keyOf};
    result={U,T,DEEP,LEVELS,STAGE,PATHS,CON,KIND,no,big,spoken,stop,keyOf};
  }`;
  const context = { result: null };
  vm.runInNewContext(code, context);
  return context.result;
}

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity]);

const FIXED = [
  'In short', 'An everyday example', 'How it works', 'When to use it', 'Use it', 'Avoid it', 'What it costs',
  'Say it in the interview', 'Short answer', 'Go deeper', 'Complete the sentence', 'Try this one again',
  'True', 'False', 'On the left:', 'On the right:', 'The steps are:', 'Your words are:', 'You answered:',
  'Correct', 'Here’s why.', 'Not quite', 'Some pairs didn’t match at first.',
  'You’ll see it again at the end of the quiz.', 'Lessons to read again', 'All correct.',
  'The quiz has 10 questions on the five lessons you just read. It takes about 5 minutes.',
  '10 questions, two for each lesson. Every answer is explained. If you miss one, it comes back at the end.',
  'The questions you missed are saved for review.',
  'Read the lessons below again, then retake the quiz.', 'You’ll get different questions where possible.',
  'Good work.', 'You know this level well.', 'You know this whole path well.', 'You’ve finished all three levels.',
  'One bigger quiz covers them all.', 'You haven’t read these lessons yet.',
  'You can read them first or go straight to the quiz.', 'You can read it first or go straight to the quiz.',
];

function answerParts([type, , answers]) {
  if (type === 'match') return answers.flatMap(([left, right]) => [left, right, `${left}: ${right}`]);
  return [];
}

function questionSentences(question, [scenario, deeper]) {
  const [type, text, answers] = question;
  const why = question.at(-1);
  const sentences = [scenario, ...deeper.split('|'), why, ...answerParts(question)];
  if (type === 'fill') {
    const words = [...text.matchAll(/\{(.+?)\}/g)].map((match) => match[1]);
    sentences.push(text.split(/\{.+?\}/).join(' blank '), text.replace(/\{(.+?)\}/g, '$1'), ...words, ...answers);
  } else {
    sentences.push(text);
  }
  if (type === 'mc' || type === 'order') sentences.push(...answers);
  if (type === 'pick') sentences.push(...answers, ...question[3]);
  if (type === 'type') sentences.push(answers[0]);
  return sentences;
}

const lessonSentences = (lesson) => [lesson.s, lesson.e, lesson.y, lesson.x, lesson.c, ...lesson.h, lesson.say];

function levelSentences({ T, LEVELS, no }) {
  return LEVELS.flatMap((level, index) => {
    const number = no(index);
    const lessons = level.c.map((lesson) => T[lesson].n).join(', ');
    return [
      `Level ${number} quiz: ${level.n}`, `Level ${number}: ${level.n}`, lessons,
      `You’ve reached the end of level ${number}`, `You’re ready for level ${number}.`,
    ];
  });
}

function bigQuizSentences({ LEVELS, STAGE, PATHS, big }) {
  return STAGE.flatMap((stage, index) => {
    const path = LEVELS[stage.lv[0]].p;
    const count = big(index);
    const isShort = count === 15;
    return [
      path > 0 ? `Final quiz: the whole ${PATHS[path].h}` : `${stage.n} quiz: everything in ${stage.n}`,
      `${count} questions, ${isShort ? 'one' : 'two'} for each lesson, in mixed order. It starts with questions you’ve seen least. It takes about ${isShort ? 8 : 10} minutes, and you can leave and come back.`,
      `You know ${stage.n} well.`, `You’ve finished the ${stage.n} levels.`,
    ];
  });
}

function resultSentences() {
  // A review has as many questions as you missed, at most 10
  const quizLengths = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20];
  return quizLengths.flatMap((count) =>
    Array.from({ length: count + 1 }, (_, right) => `${right} of ${count} right the first time`));
}

/** Sentences by the file they are recorded in: "ui" is always needed, the others belong to one lesson. */
function sentencesByFile(content) {
  const { U, T, DEEP, CON, KIND } = content;
  const options = [1, 2, 3, 4, 5, 6].map((number) => `Option ${number}:`);
  const names = T.flatMap((lesson) => [lesson.n, `Next: ${lesson.n}`]);
  const files = [
    ['ui', [...FIXED, ...Object.values(KIND), ...options, ...names]],
    ['results', [...levelSentences(content), ...bigQuizSentences(content), ...resultSentences()]],
    ...T.map((lesson, index) => [`lesson-${index + 1}`, lessonSentences(lesson)]),
  ];
  const lessonFiles = files.slice(2);
  for (const [id, lesson] of Object.entries(CON)) {
    const [unit, position] = id.split('-').map(Number);
    lessonFiles[lesson][1].push(...questionSentences(U[unit].x[position], DEEP[unit][position]));
  }
  return files;
}

/** Every sentence once: {key, text, file}. */
export function sentencesOfPage() {
  const content = readPage();
  const found = new Map();
  for (const [file, sentences] of sentencesByFile(content)) {
    for (const sentence of sentences.filter(Boolean)) {
      const text = content.stop(content.spoken(plain(String(sentence))));
      const key = content.keyOf(text);
      if (!found.has(key)) found.set(key, { key, text, file });
    }
  }
  return [...found.values()];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify(sentencesOfPage()));
