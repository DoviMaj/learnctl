import type { Animation } from '../content/types.ts';
import { classes } from './style.ts';

interface SentencesProps {
  animation: Animation;
  frame: number;
  onGoTo: (frame: number) => void;
}
/** All sentences of a model. The place is as high as its highest step, so nothing on the page jumps. */
export function Sentences({ animation: { frames }, frame, onGoTo }: SentencesProps) {
  return (
    <div className="sentences">
      {frames.map((_, current) => (
        // The current sentence is bigger, so each step can need another height
        <div key={current} className="space" aria-hidden="true" inert>
          {frames.map(({ caption }, index) => (
            <span key={index} className={classes('sentence-link', index === current && 'is-current')}>
              {caption}
            </span>
          ))}
        </div>
      ))}
      <div>
        {frames.map(({ caption }, index) => (
          <button
            key={index}
            type="button"
            className={classes('sentence-link', index === frame && 'is-current')}
            aria-current={index === frame ? 'step' : undefined}
            onClick={() => onGoTo(index)}
          >
            {caption}
          </button>
        ))}
      </div>
      <p className="only-heard" aria-live="polite">
        {frames[frame].caption}
      </p>
    </div>
  );
}
