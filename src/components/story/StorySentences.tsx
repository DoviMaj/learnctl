import type { CSSProperties, RefObject } from 'react';
import type { Animation } from '../../content/types.ts';
import type { StepPace } from '../../motion/story-pace.ts';

interface StorySentencesProps {
  animation: Animation;
  paces: StepPace[];
  frame: number;
  /** The step to say to a screen reader: only what Play and Step show. Who scrolls reads the text itself. */
  announced?: number;
  root: RefObject<HTMLOListElement | null>;
  onShow: (step: number) => void;
}
/**
 * What a story tells: ordinary text, one sentence for each step. Each has as much of the page as its step takes, and
 * stays beside the scene for that long. Pressing one shows its step.
 */
export function StorySentences({ animation: { frames }, paces, frame, announced, root, onShow }: StorySentencesProps) {
  return (
    <>
      <ol className="transcript story" ref={root}>
        {frames.map(({ caption }, step) => (
          <li key={caption} style={{ '--distance': `${paces[step].distance}px` } as CSSProperties}>
            <button
              type="button"
              className="told"
              aria-current={step === frame ? 'step' : undefined}
              onClick={() => onShow(step)}
            >
              {caption}
            </button>
          </li>
        ))}
      </ol>
      <p className="only-heard" aria-live="polite">
        {announced === undefined ? '' : frames[announced].caption}
      </p>
    </>
  );
}
