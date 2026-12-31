// Runs in the page of app.test.ts and gives it the app's own functions. The real app never loads this file.
import * as content from '../../src/content/index.ts';
import type { OpenQuestion } from '../../src/quiz/question.ts';
import type { QuizKind } from '../../src/quiz/quiz.ts';
import { useAccount } from '../../src/progress/account.ts';
import { replaceProgress } from '../../src/progress/progress.ts';
import { EMPTY_PROGRESS } from '../../src/progress/types.ts';
import { useSession } from '../../src/session.ts';
import * as session from '../../src/session.ts';
import { linesOnScreen } from '../../src/voice/lines.ts';
import { currentLine, readScreen, useReader } from '../../src/voice/reader.ts';
import { isPlayingRecording } from '../../src/voice/recording-player.ts';
import { clipOf, useVoices } from '../../src/voice/voices.ts';
import { sceneOf } from '../../src/worlds/index.ts';
import { doCover, layout } from './layout.ts';

const wasDrawn = () => new Promise((resolve) => setTimeout(resolve));

/** Less than a pixel apart. */
const near = (first: number, second: number) => Math.abs(first - second) < 1;

const OWNER = '.cell, .model-label, .cargo';
const NEARLY_UNSEEN = 0.15;
const canBeSeen = (part: Element) => {
  const cargo = part.closest('.cargo');
  return !part.closest('.is-gone') && (!cargo || Number(getComputedStyle(cargo).opacity) > NEARLY_UNSEEN);
};
/** A crate that leaves or arrives is there twice for a moment, at the same place. */
const isSameCrate = (front: Element, word: Element) =>
  !front.closest('.search-sign') && front.closest('.cargo')?.textContent === word.textContent;
/** Words of a model with something else in front of them. Indexes don't count: a crate goes in over them. */
function coveredWords() {
  const words = [...document.querySelectorAll('.model .value, .model-label:not(.is-index)')].filter(
    (word) => word.textContent && canBeSeen(word),
  );
  return words.flatMap((word) => {
    const { left, right, top, bottom } = word.getBoundingClientRect();
    const middle = (top + bottom) / 2;
    const owner = word.closest(OWNER);
    const covering = [left + 2, (left + right) / 2, right - 2].flatMap((x) => {
      const front = document.elementsFromPoint(x, middle).find((part) => part.tagName !== 'svg' && canBeSeen(part));
      return front && front.closest('.model') && front.closest(OWNER) && front.closest(OWNER) !== owner ? [front] : [];
    });
    return covering
      .filter((front) => !isSameCrate(front, word))
      .map((front) => `${front.closest(OWNER)?.textContent || 'something'} covers ${word.textContent}`);
  });
}

const widthOf = (parts: Element[]) => {
  const boxes = parts.map((part) => part.getBoundingClientRect()).filter(({ width }) => width > 0);
  return Math.max(...boxes.map(({ right }) => right)) - Math.min(...boxes.map(({ left }) => left));
};

const inside = {
  content,
  session,
  voice: () => useVoices.getState().current?.id,
  isReady: () => useVoices.getState().recordings !== null,
  currentLine,
  isReading: () => useReader.getState().isReading && isPlayingRecording(),
  question: () => useSession.getState().question as OpenQuestion,
  openScreen: () => session.screenKey(useSession.getState(), 0),
  /** Reads only the last line of the screen, so that what follows it comes soon. */
  readFromLastLine() {
    useReader.setState({ isReading: true, note: '' });
    void readScreen(linesOnScreen({ isNarrated: true }).length - 1);
  },
  quizPosition: () => useSession.getState().quiz?.position,

  async spokenParts() {
    await wasDrawn();
    return [true, false].flatMap((isNarrated) => linesOnScreen({ isNarrated })).flatMap(({ parts }) => parts);
  },
  /** What the voice says on this screen, with or without leading the animation. */
  spokenLines: (isNarrated: boolean) =>
    linesOnScreen({ isNarrated }).map(({ parts, frame }) => ({ text: parts.join(' '), frame: frame?.index })),
  hasClip: (part: string) => clipOf(part) !== undefined,

  /** Boxes and texts of the animation that cover each other or stick out of the stage. */
  crowdedNodes() {
    const stage = document.querySelector('.stage')?.getBoundingClientRect();
    if (!stage) return ['there is no stage'];
    const parts = [...document.querySelectorAll<HTMLElement>('.stage .node')].flatMap((node) =>
      [...node.children].map((part) => ({
        node: node.dataset.node ?? '',
        name: part.textContent || `the icon of ${node.dataset.node}`,
        box: part.getBoundingClientRect(),
      })),
    );
    const shown = parts.filter(({ box }) => box.width > 0 && box.height > 0);
    const outside = shown.filter(({ box }) => box.left < stage.left - 1 || box.right > stage.right + 1);
    const covering = shown.flatMap((first) =>
      shown
        .filter(({ node, box }) => {
          const width = Math.min(first.box.right, box.right) - Math.max(first.box.left, box.left);
          const height = Math.min(first.box.bottom, box.bottom) - Math.max(first.box.top, box.top);
          return first.node < node && width > 1 && height > 1;
        })
        .map(({ name }) => `${first.name} covers ${name}`),
    );
    return [...outside.map(({ name }) => `${name} sticks out`), ...covering];
  },

  /** In a model: signs that cover a value or another sign, or stick out, and values with something in front of them. */
  crowdedModel() {
    const stage = document.querySelector('.stage.model');
    if (!stage) return ['there is no model'];
    const edge = stage.getBoundingClientRect();
    const shown = (selector: string) =>
      [...stage.querySelectorAll(selector)]
        .filter((part) => !part.closest('.is-gone, .cargo'))
        .map((part) => ({ part, name: part.textContent ?? '', box: part.getBoundingClientRect() }));
    const signs = shown('.model-label');
    const values = shown('.value').filter(({ name }) => name);
    const covering = signs.flatMap((sign, index) =>
      [...signs.slice(index + 1), ...values]
        .filter(({ box }) => doCover(sign.box, box))
        .map(({ name }) => `the sign ${sign.name} covers ${name}`),
    );
    const outside = [...signs, ...values].filter(
      ({ box }) => box.left < edge.left || box.right > edge.right || box.top < edge.top || box.bottom > edge.bottom,
    );
    const hidden = values.filter(({ part, box }) => {
      const inFront = document.elementFromPoint((box.left + box.right) / 2, (box.top + box.bottom) / 2);
      return inFront?.closest('.cell') !== part.closest('.cell');
    });
    return [
      ...covering,
      ...outside.map(({ name }) => `${name} sticks out`),
      ...hidden.map(({ name }) => `something stands in front of ${name}`),
    ];
  },

  /** Drawn with icons and flying labels: no scene and no model. */
  isFlat(name: string) {
    const animation = content.animationByName(name);
    return !animation.model && !sceneOf(animation);
  },
  lessonsWithScene: () =>
    content.LEVELS.flatMap((level) => level.lessons)
      .filter(({ animation }) => animation && sceneOf(content.animationByName(animation)))
      .map(({ id }) => id),
  /** Names in a scene that cover each other or stick out of the screen, and covered texts, at any moment of this time. */
  async watchScene(durationMs: number) {
    const found = new Set<string>();
    const end = performance.now() + durationMs;
    // To look for covered texts takes much longer than to compare names
    const LOOKS_BETWEEN = 10;
    for (let look = 0; performance.now() < end; look++) {
      if (look % LOOKS_BETWEEN === 0) for (const problem of layout.coveredTexts()) found.add(problem);
      const names = [...document.querySelectorAll('.scene-label, .van-name')]
        .filter((name) => getComputedStyle(name).opacity !== '0')
        .map((name) => ({ text: name.textContent, box: name.getBoundingClientRect() }));
      names.forEach(({ text, box }, index) => {
        if (box.left < 0 || box.right > innerWidth) found.add(`${text} sticks out`);
        for (const other of names.slice(index + 1)) {
          if (doCover(box, other.box)) found.add(`${text} covers ${other.text}`);
        }
      });
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return [...found];
  },

  ...layout,
  /** As with larger text in the settings of the device. */
  enlargeText(factor: number) {
    const elements = [...document.querySelectorAll<HTMLElement>('#app *')];
    const sizes = elements.map((element) => parseFloat(getComputedStyle(element).fontSize) * factor);
    elements.forEach((element, index) => (element.style.fontSize = `${sizes[index]}px`));
  },

  /** As after reading, passing quizzes and building: whole levels of the first path, then some lessons of the next one. */
  learn(levelCount: number, lessonCount: number) {
    const levels = content.levelsOfPath(0);
    const learned = levels.slice(0, levelCount);
    const lessons = [
      ...learned.flatMap((level) => level.lessons),
      ...(levels[levelCount]?.lessons ?? []).slice(0, lessonCount),
    ];
    replaceProgress({
      ...EMPTY_PROGRESS,
      readLessons: Object.fromEntries(lessons.map(({ id }) => [id, 1])),
      levelScores: Object.fromEntries(learned.map(({ id }) => [id, { best: 9, times: 1 }])),
      projects: Object.fromEntries(learned.map(({ id }) => [id, { isDone: true, changedAt: 1 }])),
    });
    session.openStart();
  },

  /** Every animation, also those that only explain an answer. */
  animationNames: () => content.PATHS.flatMap(({ animations }) => Object.keys(animations)),
  showAnimation(name: string) {
    const lesson = content.lessonById(0);
    lesson.animation = name;
    inside.showLesson(0, 0);
  },

  signIn: (email: string) => useAccount.setState({ email }),
  warn: (message: string) => useAccount.setState({ message, isWarning: message !== '' }),
  tellReader: (note: string) => useReader.setState({ note }),

  /** The page with the diagram, also for a lesson that shows its animation there. */
  showDiagram(id: number) {
    const lesson = content.lessonById(id);
    lesson.animation = undefined;
    inside.showLesson(id, 1);
  },
  /** Parts of the diagram that are cut off, cover each other or don't line up. */
  crookedDiagram() {
    const isWide = innerWidth >= 700;
    const rows = [...document.querySelectorAll('.diagram ol')];
    if (rows.length === 0) return ['there is no diagram'];
    return rows.flatMap((row) => {
      const parts = [...row.querySelectorAll('.part')].map((part) => ({
        name: part.textContent,
        piece: part.querySelector('.part-piece')?.getBoundingClientRect() ?? new DOMRect(),
        label: part.querySelector('.part-label') ?? part,
      }));
      const [first] = parts;
      const boxes = parts.flatMap(({ piece, label }) => [piece, label.getBoundingClientRect()]);
      return parts
        .filter(({ piece, label }) => {
          const words = label.getBoundingClientRect();
          const isCut = label.scrollWidth > label.clientWidth + 1 && getComputedStyle(label).display !== 'inline';
          const isOutside = words.left < 0 || words.right > innerWidth || piece.right > innerWidth;
          const isInLine = isWide
            ? near(piece.top, first.piece.top)
            : near(piece.left, first.piece.left) && near(words.left, first.label.getBoundingClientRect().left);
          const isCovered = boxes.some((box) => box !== piece && doCover(box, words) && !near(box.top, words.top));
          return isCut || isOutside || !isInLine || isCovered;
        })
        .map(({ name }) => `${name} is crooked, cut off or covered`);
    });
  },

  /** From now on notes every word that something covers, also while things move. Returns what it has seen until then. */
  watchWords() {
    const seen = new Set<string>();
    let moments = 0;
    // Things that move let taps through, so without this they couldn't be found at a point
    const style = document.createElement('style');
    style.textContent = '.model * { pointer-events: auto !important }';
    document.head.append(style);
    const timer = setInterval(() => {
      if (document.querySelector('[data-move]')?.getAnimations().length) moments++;
      for (const problem of coveredWords()) seen.add(problem);
    }, 60);
    inside.stopWatching = () => {
      clearInterval(timer);
      style.remove();
      return { covered: [...seen], moments };
    };
  },
  stopWatching: () => ({ covered: [] as string[], moments: 0 }),

  /** How much of the width of the board the things of this step take. */
  usedWidth() {
    const cells = [...document.querySelectorAll('.model-row:not(.is-gone) .cell')];
    return widthOf(cells) / widthOf([...document.querySelectorAll('.model .board')]);
  },

  showLesson: (lesson: number, screen: number) =>
    useSession.setState({ view: 'lesson', place: { lesson, screen, isFromQuiz: false }, waitingQuiz: null }),

  /** A quiz with only this question. */
  ask(id: string) {
    session.startQuiz({ kind: 'mixed' });
    const { quiz } = useSession.getState();
    if (quiz) useSession.setState({ waitingQuiz: { ...quiz, questions: [id], count: 1, position: 0 }, view: 'start' });
    session.resumeQuiz();
  },
  /** Answers the open question, right or wrong. */
  answer(isRight: boolean) {
    const open = inside.question();
    const { question } = open;
    if (question.type === 'type') session.typeAnswer(isRight ? question.accepted[0] : 'something else');
    for (const position of inside.positions(open, isRight)) session.pick(position);
    session.checkAnswer();
  },
  positions({ question, options }: OpenQuestion, isRight: boolean): number[] {
    const placeOf = (text: string) => options.findIndex((option) => option.text === text);
    const all = options.map((_, index) => index);
    if (question.type === 'match') {
      const pairOf = (pair: number) => all.filter((index) => options[index].pair === pair);
      const left = all.filter((index) => options[index].side === 'left');
      const other = all.find(
        (index) => options[index].side === 'right' && options[index].pair !== options[left[0]].pair,
      );
      const mistakes = isRight ? [] : [left[0], other ?? 0, left[0], other ?? 0];
      return [...mistakes, ...question.pairs.flatMap((_, pair) => pairOf(pair))];
    }
    const right: number[] = {
      choice: () => (question.type === 'choice' ? [placeOf(question.right)] : []),
      'true-false': () => (question.type === 'true-false' ? [question.isTrue ? 0 : 1] : []),
      pick: () => (question.type === 'pick' ? question.right.map(placeOf) : []),
      order: () => (question.type === 'order' ? question.steps.map(placeOf) : []),
      fill: () =>
        question.type === 'fill' ? [...question.sentence.matchAll(/\{(.+?)\}/g)].map(([, word]) => placeOf(word)) : [],
      type: () => [],
    }[question.type]();
    if (isRight) return right;
    if (question.type === 'order') return right.toReversed();
    if (question.type === 'fill') return all.filter((index) => index !== right[0]).slice(0, right.length);
    return [all.find((index) => !right.includes(index)) ?? 0];
  },
  /** The result of a quiz with this many mistakes. */
  finish(about: QuizKind, mistakes: number) {
    session.startQuiz(about);
    const { quiz } = useSession.getState();
    if (!quiz) return;
    const missed = quiz.questions.slice(0, mistakes);
    useSession.setState({ quiz: { ...quiz, missed, position: quiz.questions.length } });
    session.continueQuiz();
  },
};

declare global {
  interface Window {
    inside: typeof inside;
  }
}
window.inside = inside;
