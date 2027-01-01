// Runs in the page. Finds what is broken on the open screen by measuring it.

const MIN_TARGET_PX = 44;
const MAX_OFF_CENTRE_PX = 2;
const WIDE_PX = 1100;

/** By more than a pixel in both directions. */
export const doCover = (first: DOMRect, second: DOMRect) =>
  Math.min(first.right, second.right) - Math.max(first.left, second.left) > 1 &&
  Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top) > 1;

const nameOf = (element: Element) =>
  element.textContent?.trim().slice(0, 40) || element.getAttribute('aria-label') || element.className;

const isShown = (element: Element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true });

/** Everything to see on the open screen, dialog or menu. Pictures check themselves. */
function shownElements() {
  return [...(openLayer()?.querySelectorAll<HTMLElement>('*') ?? [])].filter((element) => {
    const { width, height } = element.getBoundingClientRect();
    return (
      width > 1 &&
      height > 1 &&
      isShown(element) &&
      !element.closest('svg, .stage, .only-heard, .space, option') &&
      !element.matches('.animation')
    );
  });
}

const BARS = '.screen-bar, .path-header, .action-bar, .path-action, .path-picture, .dialog-content, .dialog-actions';
const barOf = (element: Element) => element.closest(BARS);
const openLayer = () =>
  document.querySelector('dialog[open], .menu-open #menu-panel') ?? document.querySelector('#app');
const isTarget = (element: Element) => element.matches('button, select, summary, input:not([type=radio]), label');

function sticksOut(elements: HTMLElement[]) {
  const problems: string[] = [];
  if (document.documentElement.scrollWidth > innerWidth) problems.push('the page scrolls sideways');
  for (const element of elements) {
    const { left, right } = element.getBoundingClientRect();
    if (left < -0.5 || right > innerWidth + 0.5) problems.push(`${nameOf(element)} sticks out of the screen`);
    const isInline = getComputedStyle(element).display === 'inline';
    const isShortened = getComputedStyle(element).textOverflow === 'ellipsis';
    if (!isInline && !isShortened && element.scrollWidth > element.clientWidth + 1)
      problems.push(`${nameOf(element)} is cut off`);
  }
  return problems;
}

function hasEdges(element: HTMLElement) {
  const { backgroundColor, borderTopWidth } = getComputedStyle(element);
  return backgroundColor !== 'rgba(0, 0, 0, 0)' || borderTopWidth !== '0px';
}
/** The box around the words and signs in a button. */
function labelBox(button: HTMLElement) {
  const range = document.createRange();
  const words = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
  const boxes = [...button.querySelectorAll('svg')].map((sign) => sign.getBoundingClientRect());
  while (words.nextNode()) {
    range.selectNodeContents(words.currentNode);
    boxes.push(...range.getClientRects());
  }
  const shown = boxes.filter(({ width, height }) => width > 0 && height > 0);
  if (shown.length === 0) return undefined;
  const left = Math.min(...shown.map((box) => box.left));
  const top = Math.min(...shown.map((box) => box.top));
  const right = Math.max(...shown.map((box) => box.right));
  const bottom = Math.max(...shown.map((box) => box.bottom));
  return new DOMRect(left, top, right - left, bottom - top);
}
const visibleBox = (element: HTMLElement) =>
  (hasEdges(element) ? undefined : labelBox(element)) ?? element.getBoundingClientRect();

/** Where the element can be seen. A list that scrolls, such as the menu, cuts off its rows, but not for each other. */
function seenBox(element: HTMLElement, other: HTMLElement) {
  let { left, top, right, bottom } = visibleBox(element);
  for (let list = element.parentElement; list && !list.contains(other); list = list.parentElement) {
    if (getComputedStyle(list).overflowY === 'visible') continue;
    const edge = list.getBoundingClientRect();
    left = Math.max(left, edge.left);
    top = Math.max(top, edge.top);
    right = Math.min(right, edge.right);
    bottom = Math.min(bottom, edge.bottom);
  }
  return new DOMRect(left, top, Math.max(0, right - left), Math.max(0, bottom - top));
}

/** What lies on something else. The text that scrolls behind a bar may, and only that. */
function covering(elements: HTMLElement[]) {
  const pieces = elements.filter((element) => isTarget(element) || element.matches('.page-number, .run-note, h1, h2'));
  return pieces.flatMap((first, index) =>
    pieces
      .slice(index + 1)
      .filter(
        (second) =>
          !first.contains(second) &&
          !second.contains(first) &&
          barOf(first) === barOf(second) &&
          doCover(seenBox(first, second), seenBox(second, first)),
      )
      .map((second) => `${nameOf(first)} covers ${nameOf(second)}`),
  );
}

const showsHint = (element: HTMLElement) =>
  element.dataset.hint !== undefined && getComputedStyle(element, '::after').content !== 'none';

const NAMES_A_KEY = /\bpress (enter|space|[0-9]|the numbers)|\bbackspace\b|keyboard shortcuts/i;
const NAMES_A_KEY_IN_TOOLTIP = /\([A-Z]\)|[−+]/;

/** Keys on a phone or tablet, where nobody can press them. */
function hintsWithoutKeys(elements: HTMLElement[]) {
  const hasKeys = innerWidth >= WIDE_PX && matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hasKeys) return [];
  return elements
    .filter((element) => {
      const ownText = [...element.childNodes].map((node) => (node instanceof Text ? node.data : '')).join('');
      const isKeycap = element.matches('kbd') && getComputedStyle(element).borderTopWidth !== '0px';
      return showsHint(element) || isKeycap || NAMES_A_KEY.test(ownText) || NAMES_A_KEY_IN_TOOLTIP.test(element.title);
    })
    .map((element) => `${nameOf(element)} shows a key`);
}

/** They have a background, but they are rows of a list. */
const ROWS = '.option, .told, .path-picker button, .order-slots button, .level-name, .deeper > summary';

function offCentre(elements: HTMLElement[]) {
  return elements
    .filter((element) => {
      if (!element.matches('button') || element.matches(ROWS) || showsHint(element)) return false;
      if (!hasEdges(element)) return false;
      const label = labelBox(element);
      if (!label) return false;
      const box = element.getBoundingClientRect();
      const across = (label.left + label.right - box.left - box.right) / 2;
      const down = (label.top + label.bottom - box.top - box.bottom) / 2;
      return Math.max(Math.abs(across), Math.abs(down)) > MAX_OFF_CENTRE_PX;
    })
    .map((element) => `the label of ${nameOf(element)} is not in the middle`);
}

function tooSmall(elements: HTMLElement[]) {
  const isTouched = innerWidth < WIDE_PX || matchMedia('(pointer: coarse)').matches;
  if (!isTouched) return [];
  return elements
    .filter((element) => {
      const { width, height } = element.getBoundingClientRect();
      // The pieces of the progress share the width that is left. They are as high as other buttons.
      const size = element.matches('.progress-piece') ? height : Math.min(width, height);
      return isTarget(element) && size < MIN_TARGET_PX - 0.5;
    })
    .map((element) => {
      const { width, height } = element.getBoundingClientRect();
      return `${nameOf(element)} is only ${Math.round(width)} by ${Math.round(height)} px`;
    });
}

const SAMPLE_PX = 2;
/** How much of a thing in a drawing nothing else stands in front of, from 0 to 1. A node of a scene has things in it. */
/** How much of the letters may lie under something. */
const MAX_COVERED = 0.04;
/** Letters of a drawing with something in front of them, such as a number in a table. */
function coveredText(text: SVGTextElement) {
  const toScreen = text.getScreenCTM();
  if (!toScreen || !text.checkVisibility({ opacityProperty: true })) return 0;
  const { x: left, width } = text.getBBox();
  const letterHeight = parseFloat(getComputedStyle(text).fontSize) * 0.7;
  const parts = Array.from({ length: 21 }, (_, part) => part / 20);
  const inFront = parts.flatMap((across) =>
    parts.map((up) => {
      const point = new DOMPoint(left + across * width, -up * letterHeight).matrixTransform(toScreen);
      const front = document.elementFromPoint(point.x, point.y);
      // The light of a van shines on a text and leaves it readable
      if (!front || front === text || front.matches('.beam')) return false;
      return (text.compareDocumentPosition(front) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    }),
  );
  return inFront.filter(Boolean).length / inFront.length;
}

function visiblePart(thing: SVGGElement) {
  // Parts of a thing can be moved or turned, so each shape has its own way from the screen
  const shapes = [...thing.querySelectorAll<SVGGeometryElement>('polygon, path, circle, ellipse, rect')]
    .filter((shape) => getComputedStyle(shape).fill !== 'none' && shape.checkVisibility({ opacityProperty: true }))
    .map((shape) => ({ shape, toShape: shape.getScreenCTM()?.inverse() }));
  const { left, top, right, bottom } = thing.getBoundingClientRect();
  let ownCount = 0;
  let seenCount = 0;
  for (let x = left; x < right; x += SAMPLE_PX) {
    for (let y = top; y < bottom; y += SAMPLE_PX) {
      const point = new DOMPoint(x, y);
      if (!shapes.some(({ shape, toShape }) => shape.isPointInFill(point.matrixTransform(toShape)))) continue;
      ownCount += 1;
      if (thing.contains(document.elementFromPoint(x, y))) seenCount += 1;
    }
  }
  return ownCount === 0 ? 0 : seenCount / ownCount;
}

const MAX_LETTERS_IN_LINE = 82;
/** Lines that are too long to find the next one easily. */
function longLines(elements: HTMLElement[]) {
  return elements
    .filter((element) => {
      const hasOwnText = [...element.childNodes].some((node) => node instanceof Text && node.data.trim());
      if (!hasOwnText) return false;
      const range = document.createRange();
      range.selectNodeContents(element);
      const lines = [...range.getClientRects()];
      const lineCount = new Set(lines.map(({ top }) => Math.round(top))).size;
      if (lineCount < 2) return false;
      const letterWidth = lines.reduce((sum, { width }) => sum + width, 0) / (element.textContent ?? '').length;
      return Math.max(...lines.map(({ width }) => width)) / letterWidth > MAX_LETTERS_IN_LINE;
    })
    .map((element) => `${nameOf(element)} has lines that are too long`);
}

const MIN_FILLED = 0.5;
const isFilled = (box: DOMRect, parts: Element[], isWidthCounted: boolean) => {
  const rects = parts.map((part) => part.getBoundingClientRect());
  const width = Math.max(...rects.map(({ right }) => right)) - Math.min(...rects.map(({ left }) => left));
  const height = Math.max(...rects.map(({ bottom }) => bottom)) - Math.min(...rects.map(({ top }) => top));
  return height / box.height >= MIN_FILLED && (!isWidthCounted || width / box.width >= MIN_FILLED);
};
/** Little things in a big box. The box of a picture is as wide as the screen and shows no edge, so only its height counts. */
function emptyBoxes() {
  const diagrams = [...document.querySelectorAll('.diagram')].filter(
    (diagram) =>
      !isFilled(diagram.getBoundingClientRect(), [...diagram.querySelectorAll('.part-piece, .part-label')], true),
  );
  const pictures = [...document.querySelectorAll('.picture')].filter(
    (picture) => !isFilled(picture.getBoundingClientRect(), [...picture.children], false),
  );
  return [...diagrams, ...pictures].map((drawing) => `the ${drawing.classList[0]} is small in a big box`);
}

/** On a laptop, how a lesson works and the button to go on are there without scrolling. */
function belowTheFold() {
  if (innerWidth < WIDE_PX || innerHeight < 800) return [];
  return [...document.querySelectorAll('.stage.scene, .diagram, .action-bar .button-main')]
    .filter((element) => element.getBoundingClientRect().bottom > innerHeight + 1)
    .map((element) => `${element.className} is below the fold`);
}

const MAX_OFF_MIDDLE_PX = 1;
/** The progress on top is in the middle of the screen, whatever stands beside it. */
function progressBesideMiddle() {
  return [...document.querySelectorAll('.progress-track')]
    .map((track) => track.getBoundingClientRect())
    .filter(
      ({ left, right }) => Math.abs((left + right - document.documentElement.clientWidth) / 2) > MAX_OFF_MIDDLE_PX,
    )
    .map(() => 'the progress is not in the middle');
}

/** Rows of a list with a button in some of them. */
function unevenRows() {
  const rows = [...document.querySelectorAll('.quiz-lessons li')];
  const heights = rows
    .filter((row) => (row.querySelector('span')?.getBoundingClientRect().height ?? 0) < 40)
    .map((row) => row.getBoundingClientRect().height);
  return heights.length > 0 && Math.max(...heights) - Math.min(...heights) > 1 ? ['the rows are not even'] : [];
}

/** Room between the things of a drawing and the upper edge of its card. */
function thingsAtUpperEdge() {
  return [...document.querySelectorAll('.stage:not(.scene, .model)')]
    .filter((stage) => {
      const { top } = stage.getBoundingClientRect();
      return [...stage.querySelectorAll('.icon-tile')].some((icon) => icon.getBoundingClientRect().top - top < 8);
    })
    .map(() => 'a thing touches the upper edge of its drawing');
}

const END_PX = 40;
const END_OF_BAR_PX = 10;
/** The last thing on a page keeps its distance from the end. On a phone, the bar at the bottom does it in its own way. */
function tooCloseToEnd(elements: HTMLElement[]) {
  if (document.querySelector('dialog[open], .menu-open')) return [];
  const pageEnd = document.documentElement.scrollHeight - scrollY;
  const min = innerWidth < WIDE_PX ? END_OF_BAR_PX : END_PX;
  return elements
    .filter((element) => {
      const isThing = isTarget(element) || element.matches('p, h1, h2, h3, li, .level-sheet');
      return isThing && pageEnd - element.getBoundingClientRect().bottom < min - 0.5;
    })
    .map((element) => `${nameOf(element)} is too close to the end of the page`);
}

const coveredTexts = () =>
  [...document.querySelectorAll<SVGTextElement>('.stage svg text')]
    .map((text) => ({ text, part: coveredText(text) }))
    .filter(({ part }) => part > MAX_COVERED)
    .map(({ text, part }) => `something covers ${Math.round(part * 100)}% of “${text.textContent}” in the drawing`);

/** Only the title of a piece of land may lie on the ground. */
const slantedTexts = () =>
  [...document.querySelectorAll<SVGTextElement>('.stage svg text:not(.ground-sign)')]
    .filter((text) => {
      const slant = text.getScreenCTM();
      return !slant || Math.abs(slant.b) > 0.001 || Math.abs(slant.c) > 0.001;
    })
    .map((text) => `“${text.textContent}” in the drawing doesn’t stand straight`);

export const layout = {
  coveredTexts,
  slantedTexts,

  /** What stands behind something else in the drawings on this screen, with how much of it there is to see. */
  hiddenThings() {
    const things = document.querySelectorAll<SVGGElement>(
      '.picture [data-thing], .path-overview [data-thing], .stage [data-thing]',
    );
    const hidden = [...things]
      .map((thing) => ({ name: thing.dataset.thing ?? '', part: visiblePart(thing) }))
      .filter(({ name, part }) => part < (name === 'tree' ? 0.98 : 0.75))
      .map(({ name, part }) => `only ${Math.round(part * 100)}% of the ${name} can be seen`);
    return [...hidden, ...coveredTexts()];
  },

  brokenLayout() {
    const elements = shownElements();
    if (elements.length === 0) return ['there is nothing on the screen'];
    const checks = [
      sticksOut,
      covering,
      hintsWithoutKeys,
      offCentre,
      tooSmall,
      longLines,
      emptyBoxes,
      belowTheFold,
      tooCloseToEnd,
      progressBesideMiddle,
      unevenRows,
      thingsAtUpperEdge,
    ];
    return checks.flatMap((check) => check(elements));
  },

  /** Moves the focus through the screen, as with Tab, and finds what ends up behind a bar. */
  hiddenFocus() {
    const scrolledTo = scrollY;
    const allBars = [...(openLayer()?.querySelectorAll(BARS) ?? [])];
    const hidden = shownElements()
      .filter((element) => element.matches('button:not(:disabled), select, summary, input, [tabindex="0"]'))
      .filter((element) => {
        element.focus();
        const box = element.getBoundingClientRect();
        const bars = allBars.filter(
          (bar) => !bar.contains(element) && isShown(bar) && getComputedStyle(bar).position === 'sticky',
        );
        const isOutside = box.top < -1 || box.bottom > innerHeight + 1;
        return isOutside || bars.some((bar) => doCover(bar.getBoundingClientRect(), box));
      })
      .map((element) => `${nameOf(element)} has the focus behind a bar`);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    scrollTo(0, scrolledTo);
    return hidden;
  },
};
