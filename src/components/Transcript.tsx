import { useEffect, useRef } from 'react';
import type { Animation } from '../content/types.ts';
import { scrollBehavior } from '../motion/motion.ts';

interface TranscriptProps {
  animation: Animation;
  frame: number;
  onGoTo: (frame: number) => void;
}
/** What the animation tells, as text to press: each sentence goes to its step. The open one stands out. */
export function Transcript({ animation: { frames }, frame, onGoTo }: TranscriptProps) {
  const current = useRef<HTMLSpanElement>(null);
  const firstFrame = useRef(frame);

  useEffect(() => {
    if (frame === firstFrame.current) return;
    firstFrame.current = -1;
    current.current?.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() });
  }, [frame]);

  return (
    <div className="transcript">
      <p>
        {frames.map(({ caption }, index) => {
          const isCurrent = index === frame;
          return (
            // A real button can't break into lines in the middle of a text
            <span key={index}>
              <span
                ref={isCurrent ? current : undefined}
                className="told"
                role="button"
                tabIndex={0}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => onGoTo(index)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return;
                  event.preventDefault();
                  event.stopPropagation();
                  onGoTo(index);
                }}
              >
                {caption}
              </span>{' '}
            </span>
          );
        })}
      </p>
      <p className="only-heard" aria-live="polite">
        {frames[frame].caption}
      </p>
    </div>
  );
}
