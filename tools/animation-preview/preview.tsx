// A page to look at new animations before their lessons exist. Not part of the app. How to open it: README.md.
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/geist/index.css';
import '../../src/styles/base.css';
import '../../src/styles/question.css';
import '../../src/styles/screen.css';
import '../../src/styles/animation.css';
import '../../src/styles/model.css';
import '../../src/styles/voice.css';
import '../../src/styles/shortcuts.css';
import '../../src/styles/motion.css';
import { AnimationPlayer } from '../../src/components/AnimationPlayer.tsx';
import { ScreenBar } from '../../src/components/ScreenBar.tsx';
import { useSession } from '../../src/session.ts';
import { listenForShortcuts } from '../../src/shortcuts.ts';
import { speaks } from '../../src/voice/lines.ts';
import { stopReading } from '../../src/voice/reader.ts';
import { loadVoices } from '../../src/voice/voices.ts';
import { animationOf, SAMPLES } from './samples.ts';
import './preview.css';

const setTheme = (theme: string) => {
  document.documentElement.dataset.theme = theme;
};

const nameInAddress = () => location.hash.slice(1);

function Preview() {
  const [name, setName] = useState(nameInAddress() || SAMPLES[0].name);
  const [isPhone, setIsPhone] = useState(false);
  const [round, setRound] = useState(0);
  const sample = SAMPLES.find((each) => each.name === name) ?? SAMPLES[0];
  const show = (next: string) => {
    stopReading();
    useSession.setState({ guesses: {} });
    history.replaceState(null, '', `#${next}`);
    setName(next);
    setRound(round + 1);
  };
  return (
    <main id="app" className={isPhone ? 'preview is-phone' : 'preview'}>
      <div className="preview-bar">
        {SAMPLES.map(({ name: other, title }) => (
          <button
            key={other}
            className={other === sample.name ? 'button-main' : 'button-side'}
            type="button"
            onClick={() => show(other)}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="preview-bar">
        <button className="button-side" type="button" onClick={() => show(sample.name)}>
          Start again
        </button>
        <button className="button-side" type="button" onClick={() => setIsPhone(!isPhone)}>
          {isPhone ? 'Computer width' : 'Phone width'}
        </button>
        <button className="button-side" type="button" onClick={() => setTheme('light')}>
          Day
        </button>
        <button className="button-side" type="button" onClick={() => setTheme('dark')}>
          Night
        </button>
      </div>
      <ScreenBar />
      <section key={`${sample.name} ${round}`} id={sample.name}>
        <h2 ref={speaks(sample.title)}>{sample.title}</h2>
        <p ref={speaks(sample.about)}>{sample.about}</p>
        <AnimationPlayer animation={animationOf(sample)} lesson={sample.lesson} />
      </section>
    </main>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');
createRoot(root).render(<Preview />);
listenForShortcuts();
void loadVoices();
