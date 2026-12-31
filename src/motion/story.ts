// Who moves a story, and where it is. By hand, the page leads: scrolling moves the scene. With Play, Step or the voice
// the story leads and the page scrolls along, until someone touches it.
import {
  arrivalOf,
  followScroll,
  followStory,
  placeAtScroll,
  scrollAtPlace,
  speedBack,
  speedOf,
  stepAt,
  stopOf,
  type StepPace,
  type StoryPlace,
} from './story-pace.ts';

export interface StoryPage {
  /** See marksOf. null: the scene can't stay in sight, so scrolling and the story have nothing to do with each other. */
  marks: () => number[] | null;
  scroll: () => number;
  scrollTo: (scroll: number) => void;
}

export type Lead = 'hand' | 'play' | 'step' | 'voice';
/** The next sentence takes the page along again, but not away from somebody who scrolled a moment ago. */
const HANDS_OFF_MS = 2000;
/** By more than rounding: something else scrolled, such as the scrollbar or the focus. */
const OWN_SCROLL_PX = 3;

/** Far enough into a step that rounding doesn't lead to the one before it. */
const JUST_INSIDE = 0.01;

export class Story {
  place: StoryPlace = 0;
  lead: Lead = 'hand';
  /** Where the story stops by itself, unless the page leads. */
  private goal: StoryPlace = 0;
  private backSpeed = 0;
  private isPageAlong = true;
  /** Where this story wants the page, and where the page then was. null: it hasn't moved the page yet. */
  private moved: { to: number; at: number } | null = null;
  private touchedAt = -Infinity;
  private whenArrived: (() => void)[] = [];
  private readonly paces: StepPace[];
  private readonly page: StoryPage;
  /** Without motion: from step to step, and never something in between. */
  private readonly isStill: boolean;
  private readonly now: () => number;

  constructor(paces: StepPace[], page: StoryPage, isStill = false, now = () => performance.now()) {
    this.paces = paces;
    this.page = page;
    this.isStill = isStill;
    this.now = now;
  }

  get step() {
    return stepAt(this.place);
  }
  /** Everything has arrived, also in the last step. */
  get isOver() {
    return this.place >= arrivalOf(this.paces, this.lastStep);
  }
  private get lastStep() {
    return this.paces.length - 1;
  }
  /** The step that is open, or on its way to be. */
  private get wantedStep() {
    return this.lead === 'step' ? stepAt(this.goal) : this.step;
  }

  private go(lead: Lead, goal: StoryPlace) {
    this.lead = lead;
    this.goal = goal;
    this.backSpeed = 0;
    this.moved = null;
    this.isPageAlong = lead !== 'voice' || this.now() - this.touchedAt > HANDS_OFF_MS;
    // Whoever waited for a step has nothing to wait for once something else leads
    if (lead !== 'voice') this.tellArrival();
  }

  play() {
    if (this.isOver) this.place = 0;
    this.go('play', stopOf(this.paces, this.lastStep));
  }
  pause() {
    this.go('hand', this.place);
  }
  /** Shows one step from its start, then waits. */
  show(step: number) {
    // Asked for, so the page may go there, whoever just touched it
    this.touchedAt = -Infinity;
    this.place = step;
    this.go('step', stopOf(this.paces, step));
  }
  next() {
    const hasSeenStep = this.lead === 'step' || this.isStill || this.place >= arrivalOf(this.paces, this.step);
    // Whoever just came hasn't seen this step yet, so it comes first
    if (hasSeenStep) this.show(Math.min(this.lastStep, this.wantedStep + 1));
    else this.go('step', stopOf(this.paces, this.step));
  }
  /** What moved goes back the way it came. */
  back() {
    this.go('step', stopOf(this.paces, Math.max(0, this.wantedStep - 1)));
    this.backSpeed = speedBack(this.place - this.goal);
  }

  /** The keyboard is on the sentence of a step: the page goes there at once. */
  reach(step: number) {
    const marks = this.page.marks();
    if (!marks || step === this.step) return;
    this.place = step + JUST_INSIDE;
    this.go('hand', this.place);
    this.page.scrollTo(scrollAtPlace(marks, this.place));
  }

  /** The page has another shape now. It scrolls to where the story is, unless that's over and something else is read. */
  keepPlace() {
    if (this.lead === 'hand' && !this.isOver) this.go('step', this.place);
  }

  /** The voice says something before the story. */
  waitAtStart() {
    this.place = 0;
    this.go('voice', 0);
  }
  /** The voice reads the sentence of a step. If that step is open, it goes on from where it is. Ends when all has arrived. */
  tell(step: number, signal: AbortSignal) {
    if (this.step !== step) this.place = step;
    this.go('voice', Math.max(this.place, stopOf(this.paces, step)));
    return new Promise<void>((resolve) => {
      this.whenArrived.push(resolve);
      signal.addEventListener('abort', () => resolve(), { once: true });
    });
  }
  /** The voice has read the story, or it stopped. */
  release() {
    if (this.lead === 'voice') this.pause();
  }

  /** Somebody scrolls. Play and Step end at once. The voice goes on, but leaves the page alone. */
  touch() {
    this.touchedAt = this.now();
    if (this.lead === 'voice') this.isPageAlong = false;
    else if (this.lead !== 'hand') this.pause();
  }

  private tellArrival() {
    for (const tell of this.whenArrived) tell();
    this.whenArrived = [];
  }

  /** Time goes by. False: nothing happens any more until somebody does something. */
  tick(elapsedMs: number): boolean {
    const marks = this.page.marks();
    if (this.lead === 'hand') return marks !== null && this.followPage(marks, elapsedMs);
    this.goOn(elapsedMs);
    if (this.place >= Math.min(this.goal, arrivalOf(this.paces, this.step))) this.tellArrival();
    const isPageMoving = marks !== null && this.isPageAlong && this.takePageAlong(marks, elapsedMs);
    if (isPageMoving || this.place !== this.goal) return true;
    if (this.lead !== 'voice') this.lead = 'hand';
    return false;
  }

  private followPage(marks: number[], elapsedMs: number) {
    const scroll = this.page.scroll();
    const shown = this.isStill ? scroll : followScroll(scrollAtPlace(marks, this.place), scroll, elapsedMs);
    this.place = placeAtScroll(marks, shown);
    return shown !== scroll;
  }

  private goOn(elapsedMs: number) {
    if (this.isStill && this.lead !== 'play') this.place = this.goal;
    else if (this.goal < this.place) this.place = Math.max(this.goal, this.place - this.backSpeed * elapsedMs);
    else {
      const speed = speedOf(this.paces, this.place, this.lead === 'play');
      this.place = Math.min(this.goal, this.place + speed * elapsedMs);
    }
  }

  /** True while the page is still on its way. */
  private takePageAlong(marks: number[], elapsedMs: number) {
    const scroll = this.page.scroll();
    if (this.moved && Math.abs(scroll - this.moved.at) > OWN_SCROLL_PX) {
      this.touch();
      return this.lead === 'hand';
    }
    const wanted = scrollAtPlace(marks, this.place);
    const isStepShown = stepAt(placeAtScroll(marks, scroll)) === this.step;
    // Without motion, only a new step moves the page
    if (this.isStill && isStepShown) return false;
    const to = this.isStill ? wanted : followStory(this.moved?.to ?? scroll, wanted, elapsedMs);
    this.page.scrollTo(to);
    this.moved = { to, at: this.page.scroll() };
    return to !== wanted;
  }
}
