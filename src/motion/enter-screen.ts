// How a new screen comes in: its parts rise one after the other. Lesson screens move sideways.
import { animate, hasReducedMotion } from './motion.ts';

const RISE_PX = 14;
const SIDEWAYS_PX = 26;
let lastHeading = '';
let lastWidths: number[] = [];

const invisible = (transform: string): Keyframe => ({ opacity: 0, transform });
const VISIBLE: Keyframe = { opacity: 1, transform: 'none' };

/** The progress line grows from where it was on the screen before. */
function growTrack(app: HTMLElement) {
  const pieces = [...app.querySelectorAll<HTMLElement>('.progress-track i')];
  const widths = pieces.map((piece) => parseFloat(piece.style.width));
  if (widths.length === lastWidths.length) {
    pieces.forEach((piece, place) => {
      if (widths[place] !== lastWidths[place]) animate(piece, [{ width: `${lastWidths[place]}%` }], 650);
    });
  }
  lastWidths = widths;
}

const PATH_PARTS = '.path-title, .path-overview, .path-picture, .level-sheet, .level-list > section';
// The picture beside the text stays the same on every page of a lesson, so it doesn't move
const LESSON_PARTS = '.lesson-title, .lesson-text > *, .steps-title';
const SCREEN_PARTS = '.screen > :not(.quiz-end), .quiz-end > *';
const mainParts = (app: HTMLElement) => app.querySelectorAll(`${PATH_PARTS}, ${LESSON_PARTS}, ${SCREEN_PARTS}`);

function drawMark(app: HTMLElement) {
  app.querySelectorAll<SVGPathElement>('.result-mark path').forEach((path, index) => {
    const length = path.getTotalLength();
    const dash = { strokeDasharray: `${length} ${length}` };
    const frames = [
      { ...dash, strokeDashoffset: length },
      { ...dash, strokeDashoffset: 0 },
    ];
    animate(path, frames, 420, 120 + index * 220);
  });
}

export function enterScreen(app: HTMLElement, sideways: 1 | -1 | 0) {
  growTrack(app);
  const heading = [...app.querySelectorAll('.kicker, .page-number, h1, h2')].map((part) => part.textContent).join();
  const isSameHeading = heading === lastHeading;
  lastHeading = heading;
  if (isSameHeading || hasReducedMotion()) return;

  const start = sideways ? `translateX(${sideways * SIDEWAYS_PX}px)` : `translateY(${RISE_PX}px)`;
  [...mainParts(app)]
    .filter((part) => part.getBoundingClientRect().top < innerHeight + 80)
    .forEach((part, index) => animate(part, [invisible(start), VISIBLE], 520, Math.min(index, 9) * 45));
  const items = app.querySelectorAll('.options > *, .word-bank > *, .order-slots > *, .steps > li, .lesson-links > *');
  items.forEach((item, index) =>
    animate(item, [invisible('translateY(10px)'), VISIBLE], 420, 110 + Math.min(index, 8) * 45),
  );
  app.querySelectorAll('.part').forEach((part, index) => {
    animate(part, [invisible('translateY(8px)'), VISIBLE], 480, 120 + index * 75);
  });
  app.querySelectorAll<HTMLElement>('.meter i').forEach((bar, index) => {
    animate(bar, [{ width: '0%' }, { width: bar.style.width }], 750, 200 + index * 60);
  });
  drawMark(app);
}
