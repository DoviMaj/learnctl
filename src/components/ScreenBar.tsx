// The row on top of a screen: leave on the left, how far you are in the middle, and the switches on the right.
import type { ReactNode } from 'react';
import { openStart } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { ThemeSwitch } from './ThemeSwitch.tsx';
import { VoiceBox, VoiceNote } from './VoiceBox.tsx';

interface ScreenBarProps {
  /** What the cross closes. */
  closes: 'lesson' | 'quiz' | 'project' | 'sample';
  /** Stands in the middle of the screen: see ProgressPieces.tsx. */
  progress?: ReactNode;
  /** Stands below the progress, such as "3 in a row". */
  note?: string;
  /** Stands at the right, such as "Sample 2 of 4". */
  children?: ReactNode;
  /** A lesson has the voice at the bottom, next to the buttons of its animation. */
  hasVoice?: boolean;
}
export function ScreenBar({ closes, progress, note, children, hasVoice = true }: ScreenBarProps) {
  return (
    <>
      <header className="screen-bar">
        <button
          className="leave-button"
          type="button"
          aria-label={`Close ${closes}`}
          onClick={openStart}
          {...shortcut('Escape', 'P')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
          Close
        </button>
        <div className="bar-middle">
          {progress}
          {note && <span className="run-note">{note}</span>}
        </div>
        <div className="bar-end">
          {children}
          {hasVoice && <VoiceBox />}
          <ThemeSwitch />
        </div>
      </header>
      <VoiceNote />
    </>
  );
}
