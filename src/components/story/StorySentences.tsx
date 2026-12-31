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
  /** The keyboard has come to a sentence, which may be out of sight. */
  onReach: (step: number) => void;
}
/**
 * What a story tells: ordinary text, one sentence for each step. The stretch is as much of the page as all steps
 * take. While it passes, the sentences stay beside the scene and go up one by one: see useStoryPage.ts. Pressing one
 * shows its step.
 */
export function StorySentences(props: StorySentencesProps) {
  const { animation, paces, frame, announced, root, onShow, onReach } = props;
  const { frames } = animation;
  const length = paces.reduce((sum, { distance }) => sum + distance, 0);
  return (
    <>
      <div className="transcript story" style={{ '--length': `${length}px` } as CSSProperties}>
        <div className="story-view">
          <span className="story-marks" aria-hidden="true">
            {frames.map(({ caption }, step) => (
              <i key={caption} className={step < frame ? 'is-done' : step === frame ? 'is-now' : ''} />
            ))}
          </span>
          <ol ref={root}>
            {frames.map(({ caption }, step) => (
              <li key={caption}>
                <button
                  type="button"
                  className="told"
                  aria-current={step === frame ? 'step' : undefined}
                  onClick={() => onShow(step)}
                  onFocus={({ target }) => {
                    if (target.matches(':focus-visible')) onReach(step);
                  }}
                >
                  {caption}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="only-heard" aria-live="polite">
        {announced === undefined ? '' : frames[announced].caption}
      </p>
    </>
  );
}
