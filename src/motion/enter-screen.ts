// How a new screen comes in: its parts rise one after the other. Lesson screens move sideways.
import { animate, hasReducedMotion } from './motion.ts';

const RISE_PX = 14;
const SIDEWAYS_PX = 26;
let lastHeading = '';
let lastTrackWidth = 0;

const invisible = (transform: string): Keyframe => ({ opacity: 0, transform });
const VISIBLE: Keyframe = { opacity: 1, transform: 'none' };

/** The progress line grows from where it was on the screen before. */
function growTrack(app: HTMLElement) {
  const track = app.querySelector<HTMLElement>('.progress-track i');
  const width = track ? parseFloat(track.style.width) : 0;
  if (track && width !== lastTrackWidth) {
    animate(track, [{ width: `${lastTrackWidth}%` }, { width: `${width}%` }], 650);
  }
  lastTrackWidth = width;
}

const mainParts = (app: HTMLElement) =>
  app.querySelector('.path-levels')
    ? app.querySelectorAll('.start-header > div, .stats > div, .path-levels h2, .path-levels section > p, .level-card')
    : app.querySelectorAll('.screen > :not(.screen-bar):not(.quiz-end), .quiz-end > *');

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
  const heading = `${app.querySelector('.kicker')?.textContent ?? ''}${app.querySelector('h1, h2')?.textContent}`;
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
  app.querySelectorAll('.diagram > *').forEach((item, index) => {
    const from = item.tagName === 'SPAN' ? 'scale(.6)' : 'translateX(-8px)';
    animate(item, [invisible(from), VISIBLE], 480, 120 + index * 75);
  });
  app.querySelectorAll<HTMLElement>('.meter i').forEach((bar, index) => {
    animate(bar, [{ width: '0%' }, { width: bar.style.width }], 750, 200 + index * 60);
  });
  drawMark(app);
}
