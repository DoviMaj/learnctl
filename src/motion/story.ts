// Where a story is, and who moves it: Play, a single step, or the voice.
import { arrivalOf, speedBack, speedOf, stepAt, stopOf, type StepPace, type StoryPlace } from './story-pace.ts';

export type Lead = 'nobody' | 'play' | 'step' | 'voice';

export class Story {
  place: StoryPlace = 0;
  lead: Lead = 'nobody';
  /** Where the story stops by itself. */
  private goal: StoryPlace = 0;
  private backSpeed = 0;
  private delayMs = 0;
  private whenArrived: (() => void)[] = [];
  private readonly paces: StepPace[];
  /** Without motion: from step to step, and never something in between. It starts with the whole picture. */
  private readonly isStill: boolean;

  constructor(paces: StepPace[], isStill = false) {
    this.paces = paces;
    this.isStill = isStill;
    if (isStill) this.place = this.end;
  }

  get step() {
    return stepAt(this.place);
  }
  /** Everything has arrived, also in the last step. */
  get isOver() {
    return this.place >= arrivalOf(this.lastStep);
  }
  private get lastStep() {
    return this.paces.length - 1;
  }
  private get end() {
    return stopOf(this.lastStep);
  }
  /** The step that is open, or on its way to be. */
  private get wantedStep() {
    return this.lead === 'step' ? stepAt(this.goal) : this.step;
  }

  private go(lead: Lead, goal: StoryPlace) {
    this.lead = lead;
    this.goal = goal;
    this.backSpeed = 0;
    this.delayMs = 0;
    // Whoever waited for a step has nothing to wait for once something else leads
    if (lead !== 'voice') this.tellArrival();
  }

  play(delayMs = 0) {
    if (this.isOver) this.place = 0;
    this.go('play', this.end);
    this.delayMs = delayMs;
  }
  pause() {
    this.go('nobody', this.place);
  }
  /** Shows one step from its start, then waits. */
  show(step: number) {
    this.place = step;
    this.go('step', stopOf(step));
  }
  next() {
    this.show(Math.min(this.lastStep, this.wantedStep + 1));
  }
  /** What moved goes back the way it came. */
  back() {
    this.go('step', stopOf(Math.max(0, this.wantedStep - 1)));
    this.backSpeed = speedBack(this.place - this.goal);
  }

  /** The voice says something before the story. */
  waitAtStart() {
    this.place = 0;
    this.go('voice', 0);
  }
  /** The voice reads the sentence of a step. If that step is open, it goes on from where it is. Ends when all has arrived. */
  tell(step: number, signal: AbortSignal) {
    if (this.step !== step) this.place = step;
    this.go('voice', Math.max(this.place, stopOf(step)));
    return new Promise<void>((resolve) => {
      this.whenArrived.push(resolve);
      signal.addEventListener('abort', () => resolve(), { once: true });
    });
  }
  /** The voice has read the story, or it stopped. */
  release() {
    if (this.lead === 'voice') this.pause();
  }

  private tellArrival() {
    for (const tell of this.whenArrived) tell();
    this.whenArrived = [];
  }

  /** Time goes by. False: nothing happens any more until somebody does something. */
  tick(elapsedMs: number): boolean {
    if (this.lead === 'nobody') return false;
    this.goOn(elapsedMs);
    if (this.place >= Math.min(this.goal, arrivalOf(this.step))) this.tellArrival();
    if (this.place !== this.goal) return true;
    if (this.lead !== 'voice') this.lead = 'nobody';
    return false;
  }

  private goOn(elapsedMs: number) {
    if (this.delayMs > 0) this.delayMs -= elapsedMs;
    else if (this.isStill && this.lead !== 'play') this.place = this.goal;
    else if (this.goal < this.place) this.place = Math.max(this.goal, this.place - this.backSpeed * elapsedMs);
    else {
      const speed = speedOf(this.paces, this.place, this.lead === 'play');
      this.place = Math.min(this.goal, this.place + speed * elapsedMs);
    }
  }
}
