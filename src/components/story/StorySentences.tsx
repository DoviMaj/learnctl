import { useRef } from 'react';
import type { Animation } from '../../content/types.ts';
import { useInSight } from '../useInSight.ts';

interface StorySentencesProps {
  animation: Animation;
  frame: number;
  /** How often somebody has pressed something that moves the story. */
  requests: number;
  isVoice: boolean;
  onShow: (step: number) => void;
}
/** What a story tells: ordinary text, one sentence for each step, all of it there from the start. Pressing one shows its step. */
export function StorySentences({ animation: { frames }, frame, requests, isVoice, onShow }: StorySentencesProps) {
  const present = useRef<HTMLButtonElement>(null);
  useInSight(present, frame, requests, isVoice);
  return (
    <ol className="story">
      {frames.map(({ caption }, step) => (
        <li key={caption}>
          <button
            ref={step === frame ? present : undefined}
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
  );
}
