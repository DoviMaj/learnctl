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
  /** The frame where the voice begins if someone turns it on now. undefined: at the top of the page. */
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

const spokenOf = new WeakMap<HTMLElement, string[]>();
const narrationOf = new WeakMap<HTMLElement, Narration>();

export const speaks =
  (...parts: string[]) =>
  (element: HTMLElement | null) => {
    if (!element) return;
    spokenOf.set(element, parts.filter(Boolean));
    element.dataset.spoken = '';
  };

export const narrates = (narration: Narration) => (element: HTMLElement | null) => {
  if (!element) return;
  narrationOf.set(element, narration);
  element.dataset.spoken = '';
};

const spokenElements = () => [...document.querySelectorAll<HTMLElement>('#app [data-spoken]')];

export const narrationsOnScreen = () => spokenElements().flatMap((element) => narrationOf.get(element) ?? []);

export function linesOnScreen({ isNarrated }: { isNarrated: boolean }): Line[] {
  return spokenElements().flatMap((element): Line[] => {
    const narration = narrationOf.get(element);
    if (narration) {
      if (!isNarrated) return [];
      return narration.captions.map((caption, index) => ({ element, parts: [caption], frame: { narration, index } }));
    }
    const parts = spokenOf.get(element);
    return parts?.length ? [{ element, parts }] : [];
  });
}
