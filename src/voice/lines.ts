// What can be read aloud on the screen. A component says it next to the text it shows: <p ref={speaks(text)}>.
// An animation says what each of its frames tells: <div ref={narrates(narration)}>.

export interface NarratedLine {
  parts: string[];
  /** The frame it belongs to. A question belongs to the frame that answers it. */
  frame: number;
  kind: 'caption' | 'question' | 'answer';
}

/** How the voice leads an animation. AnimationPlayer implements it, voice/reader.ts uses it. */
export interface Narration {
  /** What the voice says, in order. */
  lines: NarratedLine[];
  /** Stay on the first frame until the voice gets there. */
  waitAtStart: () => void;
  /** Plays one frame. Ends when its moves have arrived, or when the signal stops it. */
  playFrame: (frame: number, signal: AbortSignal) => Promise<void>;
  /** Stops at the frame before the question and shows it. */
  ask: () => void;
  isQuestionOpen: () => boolean;
  /** Nobody answered in time. */
  skipQuestion: () => void;
  /** The voice has read every line. */
  finish: () => void;
  /** Where the voice begins if someone turns it on now. After the last frame: with what comes next. undefined: at the top. */
  frameToStart?: () => number | undefined;
  /** The voice stopped for good: the animation belongs to the person again. */
  release: () => void;
}

export interface Line {
  element: HTMLElement;
  /** Each part has its own recording, such as "Option 1:" and the option itself. */
  parts: string[];
  /** For what is said during an animation. */
  narrated?: { narration: Narration; line: NarratedLine };
}

interface Spoken {
  parts: string[];
  isInAnimation: boolean;
}

const spokenOf = new WeakMap<HTMLElement, Spoken>();
const narrationOf = new WeakMap<HTMLElement, Narration>();

const register = (spoken: Spoken) => (element: HTMLElement | null) => {
  if (!element) return;
  spokenOf.set(element, spoken);
  element.dataset.spoken = '';
};

export const speaks = (...parts: string[]) => register({ parts: parts.filter(Boolean), isInAnimation: false });
/** For what the captions of the animation say too: it is only read when they aren't. */
export const speaksWithoutNarration = (...parts: string[]) => register({ parts, isInAnimation: true });

export const narrates = (narration: Narration) => (element: HTMLElement | null) => {
  if (!element) return;
  narrationOf.set(element, narration);
  element.dataset.spoken = '';
  element.dataset.narrated = '';
};

const spokenElements = () => [...document.querySelectorAll<HTMLElement>('#app [data-spoken]')];

export const narrationsOnScreen = () => spokenElements().flatMap((element) => narrationOf.get(element) ?? []);

export function linesOnScreen({ isNarrated }: { isNarrated: boolean }): Line[] {
  const hasNarration = isNarrated && narrationsOnScreen().length > 0;
  return spokenElements().flatMap((element): Line[] => {
    const narration = narrationOf.get(element);
    if (narration) {
      if (!isNarrated) return [];
      return narration.lines.map((line) => ({ element, parts: line.parts, narrated: { narration, line } }));
    }
    // What stands in an animation is said by its narration, or not at all
    if (element.closest('[data-narrated]')) return [];
    const spoken = spokenOf.get(element);
    if (!spoken || spoken.parts.length === 0 || (hasNarration && spoken.isInAnimation)) return [];
    return [{ element, parts: spoken.parts }];
  });
}
