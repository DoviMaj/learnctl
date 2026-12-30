// Sends one label from node to node in an animation: the packet, the line that lights up, and the ring on arrival.
import { lookOf } from '../components/icons.ts';
import type { Animation, AnimationMove, StagePlace } from '../content/types.ts';
import { animate, SOFT_LANDING } from './motion.ts';
import { centreOf, readPlace } from './stage.ts';

const GLIDE = 'cubic-bezier(.55,.06,.2,1)';
const FLIGHT_MS = 1020;
const LOST_FLIGHT_MS = 1450;
const ARRIVAL_MS = 880;
/** A lost message falls before it arrives. */
const LOST_AT = 0.55;

const CELL_COLOR = 'var(--blue)';

export const lineName = (first: string, second: string) => [first, second].toSorted().join('>');

const pulse = (scale: number) => [
  { transform: 'scale(1)' },
  { transform: `scale(${scale})` },
  { transform: 'scale(1)' },
];

/** What a label leaves from or arrives at: the icon of a node, a cell or a row. */
function boxOf(stage: HTMLElement, place: StagePlace) {
  return stage.querySelector(`[data-node="${place}"] .icon-tile, [data-cell="${place}"], [data-row="${place}"]`);
}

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
  packet.animate(isLost ? lostWay : way, { ...timing, fill: 'both' }).onfinish = () => packet.remove();
}

function lightLine(line: SVGLineElement, isBackwards: boolean, share: number, isLost: boolean) {
  const start = isBackwards ? -1 : 1;
  const end = start * (1 - share);
  const timing = { duration: isLost ? 900 : 960, easing: isLost ? 'ease-out' : GLIDE };
  const lit = [
    { strokeDashoffset: start, opacity: 0.85 },
    { strokeDashoffset: end, opacity: 0.85 },
  ];
  const fading = [
    { strokeDashoffset: end, opacity: 0.85 },
    { strokeDashoffset: end, opacity: 0 },
  ];
  line.animate(lit, timing).onfinish = () => line.animate(fading, { duration: 450, easing: 'ease-out' });
}

function arrive(box: Element | null) {
  if (!box) return;
  const ring = document.createElement('em');
  ring.className = 'ring';
  box.append(ring);
  // A row is moved to its place with a transform, so only the others can pulse
  if (!box.matches('.cell-row')) animate(box, pulse(1.13), 520);
  const spread = [
    { transform: 'scale(1)', opacity: 0.7 },
    { transform: 'scale(1.7)', opacity: 0 },
  ];
  ring.animate(spread, { duration: 720, easing: SOFT_LANDING }).onfinish = () => ring.remove();
}

/** Returns the timer of the arrival, so the caller can stop it. */
export function sendMove(stage: HTMLElement, animation: Animation, move: AnimationMove): number | undefined {
  const from = centreOf(animation, move.from);
  const to = centreOf(animation, move.to);
  const isLost = move.isLost ?? false;
  const share = isLost ? LOST_AT : 1;
  const sender = animation.nodes[readPlace(move.from).name];
  const color = isLost ? 'var(--no)' : sender ? lookOf(sender.label).color : CELL_COLOR;

  const packet = document.createElement('i');
  packet.className = 'packet';
  packet.textContent = move.label;
  packet.style.left = `${from.x}%`;
  packet.style.top = `${from.y}%`;
  packet.style.setProperty('--c', color);
  stage.append(packet);
  const x = ((to.x - from.x) / 100) * stage.clientWidth * share;
  const y = ((to.y - from.y) / 100) * stage.clientHeight * share;
  flyPacket(packet, x, y, isLost);

  const name = lineName(move.from, move.to);
  const line = stage.querySelector<SVGLineElement>(`.flow[data-line="${name}"]`);
  if (line) {
    line.style.setProperty('--c', color);
    lightLine(line, name !== `${move.from}>${move.to}`, share, isLost);
  }
  if (sender) animate(boxOf(stage, move.from), pulse(0.92), 340);
  return isLost ? undefined : window.setTimeout(() => arrive(boxOf(stage, move.to)), ARRIVAL_MS);
}

export function clearStage(stage: HTMLElement) {
  for (const extra of stage.querySelectorAll('.packet, .ring')) extra.remove();
  for (const line of stage.querySelectorAll('.flow')) {
    for (const running of line.getAnimations()) running.cancel();
  }
}
