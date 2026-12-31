import { useEffect, useRef, useState } from 'react';
import { closeDialog } from '../ui.ts';
import { mediaAddress } from '../voice/media.ts';
import { continueReading, pauseReading } from '../voice/reader.ts';
import { chooseVoice, useVoices, type Voice } from '../voice/voices.ts';
import { Dialog } from './Dialog.tsx';
import { PlayerIcon } from './PlayerIcon.tsx';

/** Plays the sample of one voice at a time. */
function useSample(onProblem: () => void) {
  const [playing, setPlaying] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const stop = () => {
    audio.current?.pause();
    audio.current = null;
    setPlaying(null);
  };
  const play = (voice: Voice) => {
    stop();
    const sample = new Audio(mediaAddress(`${voice.id}/sample.mp3`));
    audio.current = sample;
    setPlaying(voice.id);
    // Another sample or a stop also ends in these, and neither is a problem
    const fail = () => {
      if (audio.current !== sample) return;
      stop();
      onProblem();
    };
    sample.addEventListener('ended', stop);
    sample.addEventListener('error', fail);
    sample.play().catch(fail);
  };
  useEffect(() => () => audio.current?.pause(), []);
  return { playing, play, stop };
}

export function VoiceDialog() {
  const { voices, current } = useVoices();
  const [chosen, setChosen] = useState(current?.id);
  const [problem, setProblem] = useState('');
  const sample = useSample(() => setProblem('This sample didn’t load. Check your connection and try again.'));

  // Reading waits meanwhile and goes on at the same sentence
  useEffect(pauseReading, []);

  const choose = async (voice: Voice) => {
    setProblem('');
    setChosen(voice.id);
    if (sample.playing !== voice.id) sample.play(voice);
    try {
      await chooseVoice(voice);
    } catch {
      const { current: kept } = useVoices.getState();
      sample.stop();
      setChosen(kept?.id);
      setProblem(`${voice.name} didn’t load, so ${kept?.name} stays. Check your connection and try again.`);
    }
  };

  return (
    <Dialog
      id="voices"
      title="Choose a voice"
      onClosed={continueReading}
      actions={
        <button className="button-main" type="button" onClick={closeDialog}>
          Done
        </button>
      }
    >
      <fieldset className="voice-list" aria-labelledby="voices-title">
        {voices.map((voice) => {
          const isPlaying = sample.playing === voice.id;
          return (
            <div className="voice-row" key={voice.id}>
              <label>
                <input
                  type="radio"
                  name="voice"
                  value={voice.id}
                  checked={voice.id === chosen}
                  onChange={() => choose(voice)}
                  {...(voice.id === current?.id ? { 'data-first-focus': true } : {})}
                />
                <span>
                  <b>{voice.name}</b>
                  <small>{voice.about}</small>
                </span>
              </label>
              <button
                className="sample-button"
                type="button"
                aria-label={`${isPlaying ? 'Stop' : 'Hear'} ${voice.name}`}
                onClick={() => (isPlaying ? sample.stop() : sample.play(voice))}
              >
                <PlayerIcon name={isPlaying ? 'stop' : 'play'} />
              </button>
            </div>
          );
        })}
      </fieldset>
      <p className="status-note" role="status">
        {problem}
      </p>
    </Dialog>
  );
}
