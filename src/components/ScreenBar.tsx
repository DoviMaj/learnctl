// The row on top of a screen: leave, how far you are, and the buttons for reading aloud.
import { useProgress } from '../progress/progress.ts';
import { openStart } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { openDialog } from '../ui.ts';
import { hasDeviceVoice } from '../voice/device-player.ts';
import { RATES, setReadingRate, toggleReading, useReader } from '../voice/reader.ts';
import { useVoices } from '../voice/voices.ts';
import { classes } from './style.ts';

function ListenButton() {
  const isReading = useReader((reader) => reader.isReading);
  return (
    <button
      type="button"
      className={classes('voice-button', isReading && 'is-on')}
      aria-pressed={isReading}
      aria-label={isReading ? 'Stop reading aloud' : 'Read aloud'}
      onClick={toggleReading}
      {...shortcut('L')}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
        <path className="wave" d="M15.5 9.2a4 4 0 0 1 0 5.6" />
        <path className="wave" d="M18 6.5a8 8 0 0 1 0 11" />
      </svg>
      <b>{isReading ? 'Stop' : 'Listen'}</b>
    </button>
  );
}

function SpeedSelect() {
  const rate = useProgress((progress) => progress.readingRate);
  return (
    <select
      className="voice-button speed-select"
      aria-label="Reading speed"
      title="Slower: −   Faster: +"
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

function VoiceButtons() {
  const { voices, current } = useVoices();
  const isReading = useReader((reader) => reader.isReading);
  if (!current && !hasDeviceVoice) return null;
  return (
    <>
      {current && voices.length > 1 && (
        <button
          type="button"
          className="voice-button"
          aria-label={`Voice: ${current.name}. Choose another`}
          onClick={() => openDialog('voices')}
          {...shortcut('C')}
        >
          <b>{current.name}</b>
        </button>
      )}
      {isReading && <SpeedSelect />}
      <ListenButton />
    </>
  );
}

interface Track {
  label: string;
  value: number;
  max: number;
  note: string;
}

export function ScreenBar({ track }: { track?: Track }) {
  const note = useReader((reader) => reader.note);
  return (
    <>
      <div className={classes('screen-bar', !track && 'is-alone')}>
        {track && (
          <>
            <button
              className="close-button"
              type="button"
              aria-label="Back to the path"
              onClick={openStart}
              {...shortcut('Escape')}
            >
              ✕
            </button>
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
            <span className="run-note">{track.note}</span>
          </>
        )}
        <VoiceButtons />
      </div>
      {note && (
        <p className="status-note" role="status">
          {note}
        </p>
      )}
    </>
  );
}
