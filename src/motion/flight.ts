// Sends one label from node to node in an animation: the packet, the line that lights up, and the ring on arrival.
import { lookOf } from '../components/icons.ts';
import type { Animation, AnimationMove, StagePlace } from '../content/types.ts';
import { SOFT_LANDING } from './motion.ts';
import { centreOf, readPlace } from './stage.ts';

const GLIDE = 'cubic-bezier(.55,.06,.2,1)';
const FLIGHT_MS = 1020;
const LOST_FLIGHT_MS = 1450;
const ARRIVAL_MS = 880;
const LINE_FADE_MS = 450;
/** A lost message falls before it arrives. */
const LOST_AT = 0.55;
const ROW_COLOR = 'var(--ink)';

export const lineName = (first: string, second: string) => [first, second].toSorted().join('>');

const pulse = (scale: number) => [
  { transform: 'scale(1)' },
  { transform: `scale(${scale})` },
  { transform: 'scale(1)' },
];

/** What a label leaves from or arrives at: the icon of a node, a cell or a row. */
const boxOf = (stage: HTMLElement, place: StagePlace) =>
  stage.querySelector(`[data-node="${place}"] .icon-tile, [data-cell="${place}"], [data-row="${place}"]`);

const placeOf = (left: number, top: number, scale: number) =>
  `translate(-50%,-50%) translate(${left}px,${top}px) scale(${scale})`;

function flyPacket(packet: HTMLElement, x: number, y: number, isLost: boolean) {
  const lostWay = [
    { transform: placeOf(0, 0, 0.3), opacity: 0 },
    { transform: placeOf(x * 0.12, y * 0.12, 1), opacity: 1, offset: 0.16 },
    { transform: placeOf(x, y, 1), opacity: 1, offset: 0.62 },
    { transform: placeOf(x, y + 4, 1.06), opacity: 1, offset: 0.7 },
    { transform: placeOf(x, y + 46, 0.8), opacity: 0 },
  ];
  const way = [
    { transform: placeOf(0, 0, 0.3), opacity: 0 },
    { transform: placeOf(x * 0.1, y * 0.1, 1), opacity: 1, offset: 0.18 },
    { transform: placeOf(x * 0.9, y * 0.9, 1), opacity: 1, offset: 0.84 },
    { transform: placeOf(x, y, 0.35), opacity: 0 },
  ];
  const timing = { duration: isLost ? LOST_FLIGHT_MS : FLIGHT_MS, easing: isLost ? 'ease-out' : GLIDE };
  return packet.animate(isLost ? lostWay : way, { ...timing, fill: 'both' });
}

function lightLine(line: SVGLineElement, isBackwards: boolean, share: number, isLost: boolean) {
  const start = isBackwards ? -1 : 1;
  const end = start * (1 - share);
  const lightMs = isLost ? 900 : 960;
  const duration = lightMs + LINE_FADE_MS;
  const keyframes = [
    { strokeDashoffset: start, opacity: 0.85, easing: isLost ? 'ease-out' : GLIDE },
    { strokeDashoffset: end, opacity: 0.85, offset: lightMs / duration, easing: 'ease-out' },
    { strokeDashoffset: end, opacity: 0 },
  ];
  return line.animate(keyframes, { duration });
}

function arrive(box: Element) {
  const ring = document.createElement('em');
  ring.className = 'ring';
  box.append(ring);
  const spread = [
    { transform: 'scale(1)', opacity: 0.7 },
    { transform: 'scale(1.7)', opacity: 0 },
  ];
  const running = [ring.animate(spread, { duration: 720, delay: ARRIVAL_MS, easing: SOFT_LANDING })];
  // A row stands in its place with a transform, so only the others can pulse
  if (!box.matches('.cell-row'))
    running.push(box.animate(pulse(1.13), { duration: 520, delay: ARRIVAL_MS, easing: SOFT_LANDING }));
  return running;
}

const FLIGHT = 'flight';

/** Starts everything that belongs to the move, also what comes later in it. So all of it can be wound to any moment. */
export function sendMove(stage: HTMLElement, animation: Animation, move: AnimationMove): globalThis.Animation[] {
  const from = centreOf(animation, move.from);
  const to = centreOf(animation, move.to);
  const isLost = move.isLost ?? false;
  const share = isLost ? LOST_AT : 1;
  const sender = animation.nodes[readPlace(move.from).name];
  const color = isLost ? 'var(--no)' : sender ? lookOf(sender.label).color : ROW_COLOR;

  const packet = document.createElement('i');
  packet.className = 'packet';
  packet.textContent = move.label;
  // The sentence says it
  packet.ariaHidden = 'true';
  packet.style.left = `${from.x}%`;
  packet.style.top = `${from.y}%`;
  packet.style.setProperty('--c', color);
  stage.append(packet);
  const x = ((to.x - from.x) / 100) * stage.clientWidth * share;
  const y = ((to.y - from.y) / 100) * stage.clientHeight * share;
  const running = [flyPacket(packet, x, y, isLost)];

  const name = lineName(move.from, move.to);
  const line = stage.querySelector<SVGLineElement>(`.flow[data-line="${name}"]`);
  if (line) {
    line.style.setProperty('--c', color);
    running.push(lightLine(line, name !== `${move.from}>${move.to}`, share, isLost));
  }
  const [start, goal] = [boxOf(stage, move.from), boxOf(stage, move.to)];
  // Only a node pulses when something leaves it
  if (sender && start) running.push(start.animate(pulse(0.92), { duration: 340, easing: SOFT_LANDING }));
  if (goal && !isLost) running.push(...arrive(goal));
  for (const each of running) each.id = FLIGHT;
  return running;
}

export function clearStage(stage: HTMLElement) {
  for (const running of stage.getAnimations({ subtree: true })) if (running.id === FLIGHT) running.cancel();
  for (const extra of stage.querySelectorAll('.packet, .ring')) extra.remove();
}
