// The buttons of an animation: a step back, play or pause, and one step on.
import { shortcut } from '../shortcuts.ts';
import { InBottomBar } from './bottom-bar.tsx';
import { PlayerIcon } from './PlayerIcon.tsx';

interface PlayerControlsProps {
  frame: number;
  count: number;
  isRunning: boolean;
  /** Nothing comes any more, so Play starts from the beginning. */
  isOver: boolean;
  /** Step is what most people press here, so it stands out. */
  isStepMain?: boolean;
  onBack: () => void;
  onPlay: () => void;
  onStep: () => void;
}
export function PlayerControls(props: PlayerControlsProps) {
  const { frame, count, isRunning, isOver, isStepMain, onBack, onPlay, onStep } = props;
  const playLabel = isRunning ? 'Pause' : isOver ? 'Play again' : 'Play';
  return (
    <InBottomBar>
      <div className="player-controls">
        <button
          type="button"
          className="button-side"
          aria-label="Previous step"
          disabled={frame === 0}
          onClick={onBack}
          {...shortcut(',')}
        >
          <PlayerIcon name="back" />
          <b>Back</b>
        </button>
        <button type="button" className="button-side" aria-label={playLabel} onClick={onPlay} {...shortcut('Space')}>
          <PlayerIcon name={isRunning ? 'pause' : isOver ? 'again' : 'play'} />
          <b>{playLabel}</b>
        </button>
        <button
          type="button"
          className={isStepMain ? 'button-main' : 'button-side'}
          aria-label="Next step"
          disabled={frame === count - 1}
          onClick={onStep}
          {...shortcut('.')}
        >
          <PlayerIcon name="step" />
          <b>Step</b>
        </button>
        <span>{`${frame + 1} of ${count}`}</span>
      </div>
    </InBottomBar>
  );
}
