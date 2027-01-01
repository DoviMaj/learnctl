// The buttons for reading aloud: on or off, whose voice, and how fast.
import { useKeyHints } from '../key-hints.ts';
import { useProgress } from '../progress/progress.ts';
import { shortcut, silentShortcut } from '../shortcuts.ts';
import { openDialog } from '../ui.ts';
import { hasDeviceVoice } from '../voice/device-player.ts';
import { RATES, setReadingRate, toggleReading, useReader } from '../voice/reader.ts';
import { useVoices } from '../voice/voices.ts';

const WAVES = 'M15 9a4.2 4.2 0 010 6M17.8 6.2a8.2 8.2 0 010 11.6';
const CROSS = 'M15.5 9.2l5.6 5.6M21.1 9.2l-5.6 5.6';

function VoiceSwitch() {
  const isReading = useReader((reader) => reader.isReading);
  const key = useKeyHints() ? ' (L)' : '';
  return (
    <button
      type="button"
      className="voice-switch"
      role="switch"
      aria-checked={isReading}
      aria-label="Read aloud"
      title={`Read aloud${key}`}
      onClick={toggleReading}
      {...silentShortcut('L')}
    >
      <span className="voice-sign">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path className="speaker" d="M3 9.5v5h3.8L11.5 19V5L6.8 9.5z" />
          <path d={isReading ? WAVES : CROSS} />
        </svg>
      </span>
    </button>
  );
}

export function SpeedSelect() {
  const rate = useProgress((progress) => progress.readingRate);
  const hasKeyHints = useKeyHints();
  return (
    <select
      className="speed-select"
      aria-label="Reading speed"
      title={hasKeyHints ? 'Slower: −   Faster: +' : undefined}
      value={rate}
      onChange={({ target }) => {
        setReadingRate(Number(target.value));
        // So that the keys work again
        target.blur();
      }}
    >
      {RATES.map((option) => (
        <option key={option} value={option}>
          {option}×
        </option>
      ))}
    </select>
  );
}

/** Whose voice and how fast only matters while it reads. Both are also in the menu. */
export function VoiceBox() {
  const { voices, current } = useVoices();
  const isReading = useReader((reader) => reader.isReading);
  if (!current && !hasDeviceVoice) return null;
  return (
    <div className="voice-box">
      <VoiceSwitch />
      {isReading && current && voices.length > 1 && (
        <button
          type="button"
          className="voice-name"
          aria-label={`Voice: ${current.name}. Choose another`}
          onClick={() => openDialog('voices')}
          {...shortcut('C')}
        >
          {current.name}
          <svg viewBox="0 0 12 8" aria-hidden="true">
            <path d="M1 1.5l5 5 5-5" />
          </svg>
        </button>
      )}
      {isReading && <SpeedSelect />}
    </div>
  );
}

/** Why the voice doesn't read, or that another one does. */
export function VoiceNote() {
  const note = useReader((reader) => reader.note);
  if (!note) return null;
  return (
    <p className="status-note" role="status">
      {note}
    </p>
  );
}
