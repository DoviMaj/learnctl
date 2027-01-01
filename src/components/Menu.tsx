// Everything besides learning: other paths, review, and settings. A panel on wide screens, a sheet on phones. It is on
// the page all the time, so that its keys work while it's closed.
import { useEffect, useRef } from 'react';
import { lessonsOfPath, PATH_ORDER, PATHS } from '../content/index.ts';
import { useKeyHints } from '../key-hints.ts';
import { useAccount } from '../progress/account.ts';
import { updateProgress, useProgress } from '../progress/progress.ts';
import { daysInARow, isRead, missedInPath, quizCount } from '../progress/status.ts';
import { choosePath, startQuiz, useSession } from '../session.ts';
import { shortcut, silentShortcut } from '../shortcuts.ts';
import { openDialog, setMenuOpen, useUi } from '../ui.ts';
import { canListen } from '../voice/reader.ts';
import { playTone } from '../voice/tone.ts';
import { useVoices } from '../voice/voices.ts';
import { AccountButton } from './AccountButton.tsx';
import { ThemeSwitch } from './ThemeSwitch.tsx';
import { SpeedSelect } from './VoiceBox.tsx';

function PathPicker() {
  const progress = useProgress();
  // Elsewhere the numbers belong to the answers
  const hasKeys = useSession((session) => session.view === 'start');
  return (
    <div className="path-picker" role="group" aria-label="Choose a path">
      {PATH_ORDER.map((path, place) => {
        const { name, samples } = PATHS[path];
        const lessons = lessonsOfPath(path);
        const readCount = lessons.filter((lesson) => isRead(progress, lesson)).length;
        return (
          <button
            key={name}
            type="button"
            aria-pressed={path === progress.path}
            onClick={() => {
              choosePath(path);
              setMenuOpen(false);
            }}
            {...(hasKeys ? shortcut(String(place + 1)) : {})}
          >
            <span>
              <b>{name}</b>
              <small>{samples ? `${samples.length} samples` : `${readCount} of ${lessons.length} parts read`}</small>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Stats() {
  const progress = useProgress();
  const { taken, count } = quizCount(progress);
  const days = daysInARow(progress);
  if (count === 0) return null;
  return (
    <p className="stats">
      <b>{`${taken} of ${count}`}</b> quizzes taken, <b>{days}</b> {days === 1 ? 'day' : 'days'} in a row
    </p>
  );
}

function toggleSound() {
  updateProgress({ isSoundOn: !useProgress.getState().isSoundOn });
  playTone(true);
}

function Tools() {
  const hasKeyHints = useKeyHints();
  const progress = useProgress();
  const voice = useVoices((voices) => voices.current);
  const missedCount = missedInPath(progress).length;
  const hasLessons = lessonsOfPath(progress.path).length > 0;
  return (
    <div className="tools">
      {missedCount > 0 && (
        <button type="button" onClick={() => startQuiz({ kind: 'review' })} {...shortcut('V')}>
          Review mistakes ({missedCount})
        </button>
      )}
      {hasLessons && (
        <button type="button" onClick={() => startQuiz({ kind: 'mixed' })} {...shortcut('M')}>
          Mixed test
        </button>
      )}
      <div className="tool-row">
        Day or night
        <ThemeSwitch />
      </div>
      <button type="button" aria-pressed={progress.isSoundOn} onClick={toggleSound} {...shortcut('T')}>
        Sound: {progress.isSoundOn ? 'on' : 'off'}
      </button>
      {voice && (
        <button type="button" onClick={() => openDialog('voices')} {...shortcut('C')}>
          Voice: {voice.name}
        </button>
      )}
      {canListen() && (
        <div className="tool-row">
          Reading speed
          <SpeedSelect />
        </div>
      )}
      {hasKeyHints && (
        <button type="button" onClick={() => openDialog('shortcuts')} {...shortcut('?')}>
          Keyboard shortcuts
        </button>
      )}
      <AccountButton className="account-link" />
    </div>
  );
}

export function Menu() {
  const panel = useRef<HTMLElement>(null);
  const isOpen = useUi((ui) => ui.isMenuOpen);
  const message = useAccount((account) => account.message);
  useEffect(() => {
    if (isOpen) panel.current?.querySelector<HTMLElement>('[aria-pressed=true]')?.focus();
  }, [isOpen]);
  return (
    <nav id="menu-panel" aria-label="Menu" ref={panel}>
      <div className="menu-content">
        <h2>Paths</h2>
        <PathPicker />
        <Stats />
        <Tools />
        <p id="sync" className="status-note" role="status">
          {message}
        </p>
      </div>
      <button type="button" className="button-side" onClick={() => setMenuOpen(false)}>
        Close
      </button>
    </nav>
  );
}

export function MenuButton() {
  const isOpen = useUi((ui) => ui.isMenuOpen);
  return (
    <button
      id="menu"
      type="button"
      aria-expanded={isOpen}
      aria-controls="menu-panel"
      onClick={() => setMenuOpen(!isOpen)}
      {...silentShortcut('B')}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 7h16M4 12h16M4 17h16" />
      </svg>
      Menu
    </button>
  );
}
