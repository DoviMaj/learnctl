// The buttons of an animation: a step back, play or pause, and one step on. Signs, so that no word is like "Previous".
import { shortcut } from '../shortcuts.ts';
import { InBottomBar } from './bottom-bar.tsx';
import { PlayerIcon } from './PlayerIcon.tsx';

interface PlayerControlsProps {
  frame: number;
  count: number;
  isRunning: boolean;
  /** Nothing comes any more, so Play starts from the beginning. */
  isOver: boolean;
  onBack: () => void;
  onPlay: () => void;
  onStep: () => void;
}
export function PlayerControls(props: PlayerControlsProps) {
  const { frame, count, isRunning, isOver, onBack, onPlay, onStep } = props;
  const playLabel = isRunning ? 'Pause' : isOver ? 'Play again' : 'Play';
  return (
    <InBottomBar>
      <div className="player-controls" role="group" aria-label="Animation">
        <button
          type="button"
          className="button-side"
          aria-label="Step back"
          title="Step back"
          disabled={frame === 0}
          onClick={onBack}
          {...shortcut(',')}
        >
          <PlayerIcon name="back" />
        </button>
        <button
          type="button"
          className="button-side"
          aria-label={playLabel}
          title={playLabel}
          onClick={onPlay}
          {...shortcut('Space')}
        >
          <PlayerIcon name={isRunning ? 'pause' : isOver ? 'again' : 'play'} />
        </button>
        <button
          type="button"
          className="button-side"
          aria-label="Step on"
          title="Step on"
          disabled={frame === count - 1}
          onClick={onStep}
          {...shortcut('.')}
        >
          <PlayerIcon name="step" />
        </button>
        <span>{`${frame + 1} of ${count}`}</span>
      </div>
    </InBottomBar>
  );
}
