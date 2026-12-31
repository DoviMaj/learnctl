// The address and the back button of the browser follow the screens. A quiz is one entry, whatever question is open: so
// back leaves it, forward goes on with it, and neither can answer or skip a question.
import { addressOf, readAddress } from './address.ts';
import { openTarget, targetOf, useSession } from './session.ts';
import { closeDialog } from './ui.ts';

/** A browser can refuse to travel, for example after very many steps in a short time. Then the entry changes instead. */
const TRAVEL_LIMIT_MS = 1000;

/** The addresses of the entries before this one, up to the path that all of them were opened from. */
type Trail = string[];

function trailHere(): Trail {
  const trail = (history.state as { trail?: unknown } | null)?.trail;
  return Array.isArray(trail) ? trail.map(String) : [];
}
const openAddress = () => addressOf(targetOf(useSession.getState()));
const isStartOpen = () => useSession.getState().view === 'start';

let last = { address: '', trail: [] as Trail };
/** Set while the browser is on its way to an earlier entry. */
let travelTimer: number | undefined;

function write(how: 'pushState' | 'replaceState', address: string, trail: Trail) {
  try {
    history[how]({ trail }, '', address);
  } catch {
    // Safari refuses more than 100 in 30 seconds. The app goes on without them.
  }
  last = { address: location.hash, trail };
}
const replace = () => write('replaceState', openAddress(), isStartOpen() ? [] : trailHere());

function travelBack(steps: number) {
  travelTimer = window.setTimeout(() => {
    travelTimer = undefined;
    replace();
  }, TRAVEL_LIMIT_MS);
  // The browser keeps only the newest entries
  history.go(-Math.min(steps, Math.max(1, history.length - 1)));
}

/** Where in the trail the open screen already is, if the way there is back. */
function placeInTrail(address: string, trail: Trail) {
  const { view, place } = useSession.getState();
  // Closing something goes back to its path, so nothing leads into it again
  if (view === 'start') return trail.length > 0 ? 0 : -1;
  if (view === 'quiz') return trail.lastIndexOf(address);
  // The way to the lesson of a question starts at the quiz, also if that lesson was open before the quiz
  if (place?.isFromQuiz && readAddress(location.hash)?.view === 'quiz') return -1;
  return trail.at(-1) === address ? trail.length - 1 : -1;
}

/** Brings the address to the open screen: a step back if it is behind this one, or else a new entry. */
function follow() {
  if (travelTimer !== undefined) return;
  const address = openAddress();
  if (address === location.hash) return;
  const trail = trailHere();
  const place = placeInTrail(address, trail);
  if (place >= 0) {
    travelBack(trail.length - place);
    return;
  }
  const here = readAddress(location.hash);
  const isQuizDone = useSession.getState().view === 'result' && here?.view === 'quiz';
  if (isQuizDone || (isStartOpen() && here?.view !== 'start')) replace();
  else write('pushState', address, isStartOpen() ? [] : [...trail, location.hash]);
}

/** Opens the screen that the address names, or the path if there is none. */
function openHere(direction: 1 | -1) {
  const target = readAddress(location.hash);
  if (target && location.hash === openAddress()) return;
  openTarget(target ?? { view: 'start', path: targetOf(useSession.getState()).path }, direction, trailHere());
}

function onPop() {
  if (travelTimer !== undefined) {
    clearTimeout(travelTimer);
    travelTimer = undefined;
    follow();
    return;
  }
  // Someone changed the address by hand: a new entry, without a trail yet
  if (!history.state) write('replaceState', location.hash || '#', [...last.trail, last.address]);
  closeDialog();
  const isBack = trailHere().length < last.trail.length;
  last = { address: location.hash, trail: trailHere() };
  // The entry is already the right one, so nothing follows this change
  unfollow();
  openHere(isBack ? -1 : 1);
  if (location.hash !== openAddress()) replace();
  unfollow = useSession.subscribe(follow);
}

let unfollow = () => {};

/** Before the first screen is drawn. */
export function connectHistory() {
  if (location.hash) {
    openHere(1);
  } else if (!isStartOpen()) {
    // The app goes on where the person was, and the path is behind it
    const { path } = targetOf(useSession.getState());
    write('replaceState', addressOf({ view: 'start', path }), []);
    write('pushState', openAddress(), [location.hash]);
  }
  if (location.hash !== openAddress()) replace();
  last = { address: location.hash, trail: trailHere() };
  useSession.setState({ hasActed: false });
  unfollow = useSession.subscribe(follow);
  addEventListener('popstate', onPop);
}
