import { useState } from 'react';
import { animationByName, PATHS } from '../content/index.ts';
import { useProgress } from '../progress/progress.ts';
import { openSample, openStart } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { speaks } from '../voice/lines.ts';
import { AnimationPlayer } from './AnimationPlayer.tsx';
import { PlayerPlace } from './bottom-bar.tsx';
import { ScreenBar } from './ScreenBar.tsx';
import { VoiceBox } from './VoiceBox.tsx';

/** An animation of a path that has no lessons yet. It looks like the second page of a lesson. */
export function SampleScreen({ place }: { place: number }) {
  const samples = useProgress((progress) => PATHS[progress.path].samples) ?? [];
  const [playerPlace, setPlayerPlace] = useState<HTMLElement | null>(null);
  const sample = samples[place];
  if (!sample) return null;
  const isLast = place === samples.length - 1;
  return (
    <>
      <ScreenBar closes="sample" hasVoice={false}>
        <span className="page-number">
          Sample {place + 1} of {samples.length}
        </span>
      </ScreenBar>
      <div className="lesson">
        <PlayerPlace value={playerPlace}>
          <div className="lesson-how is-sample">
            <div className="lesson-title">
              <h2 ref={speaks(sample.name)}>{sample.name}</h2>
              <p className="lesson-place" ref={speaks(sample.about)}>
                {sample.about}
              </p>
            </div>
            <AnimationPlayer animation={animationByName(sample.animation)} />
          </div>
        </PlayerPlace>
      </div>
      <div className="action-bar is-lesson">
        <VoiceBox />
        <div className="player-place" ref={setPlayerPlace} />
        <div className="next-buttons">
          <button
            className="button-main"
            type="button"
            aria-label={isLast ? 'Back to the path' : undefined}
            onClick={() => (isLast ? openStart() : openSample(place + 1))}
            {...shortcut('Enter', 'ArrowRight')}
          >
            {isLast ? (
              <>
                <span className="on-wide">Back to the path</span>
                <span className="on-phone">Path</span>
              </>
            ) : (
              'Next sample'
            )}
          </button>
        </div>
      </div>
    </>
  );
}
