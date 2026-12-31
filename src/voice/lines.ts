// What can be read aloud on the screen. A component says it next to the text it shows: <p ref={speaks(text)}>.
// An animation says what each of its frames tells: <div ref={narrates(narration)}>.

/** How the voice leads an animation. AnimationPlayer implements it, voice/reader.ts uses it. */
export interface Narration {
  /** What the voice says at each frame. */
  captions: string[];
  /** Stay on the first frame until the voice gets there. */
  waitAtStart: () => void;
  /** Plays one frame. Ends when its moves have arrived, or when the signal stops it. */
  playFrame: (frame: number, signal: AbortSignal) => Promise<void>;
  /** The voice has read every caption. */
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
  /** For the caption of an animation. */
  frame?: { narration: Narration; index: number };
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
};

const spokenElements = () => [...document.querySelectorAll<HTMLElement>('#app [data-spoken]')];

export const narrationsOnScreen = () => spokenElements().flatMap((element) => narrationOf.get(element) ?? []);

export function linesOnScreen({ isNarrated }: { isNarrated: boolean }): Line[] {
  const hasNarration = isNarrated && narrationsOnScreen().length > 0;
  return spokenElements().flatMap((element): Line[] => {
    const narration = narrationOf.get(element);
    if (narration) {
      if (!isNarrated) return [];
      return narration.captions.map((caption, index) => ({ element, parts: [caption], frame: { narration, index } }));
    }
    const spoken = spokenOf.get(element);
    if (!spoken || spoken.parts.length === 0 || (hasNarration && spoken.isInAnimation)) return [];
    return [{ element, parts: spoken.parts }];
  });
}
