// The row on top of a screen: leave, how far you are, and the buttons for reading aloud.
import type { ReactNode } from 'react';
import { openStart } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { ThemeSwitch } from './ThemeSwitch.tsx';
import { VoiceBox, VoiceNote } from './VoiceBox.tsx';

interface Track {
  label: string;
  value: number;
  max: number;
  note: string;
}

interface ScreenBarProps {
  track?: Track;
  /** Stands at the right, such as "Page 2 of 4". */
  children?: ReactNode;
  /** A lesson has the voice at the bottom, next to the buttons of its animation. */
  hasVoice?: boolean;
}
export function ScreenBar({ track, children, hasVoice = true }: ScreenBarProps) {
  return (
    <>
      <header className="screen-bar">
        <button
          className="leave-button"
          type="button"
          aria-label="Back to the path"
          onClick={openStart}
          {...shortcut('Escape', 'P')}
        >
          <span className="on-wide">Back to the path</span>
          <span className="on-phone">Close</span>
        </button>
        {track && (
          <div
            className="progress-track"
            role="progressbar"
            aria-label={track.label}
            aria-valuemin={0}
            aria-valuemax={track.max}
            aria-valuenow={track.value}
          >
            <i style={{ width: `${(100 * track.value) / track.max}%` }} />
          </div>
        )}
        {track?.note && <span className="run-note">{track.note}</span>}
        {children}
        {hasVoice && <VoiceBox />}
        <ThemeSwitch />
      </header>
      <VoiceNote />
    </>
  );
}
