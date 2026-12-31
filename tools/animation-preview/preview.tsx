// A page to look at new animations before their lessons exist. Not part of the app. How to open it: README.md.
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/geist/index.css';
import '../../src/styles/base.css';
import '../../src/styles/question.css';
import '../../src/styles/screen.css';
import '../../src/styles/animation.css';
import '../../src/styles/motion.css';
import { AnimationPlayer } from '../../src/components/AnimationPlayer.tsx';
import { animations } from '../../src/content/computer-science/animations.ts';
import './preview.css';

const SHOWN: { name: string; title: string; about: string }[] = [
  {
    name: 'cs-binary',
    title: 'Binary and bytes',
    about: 'Shows cells that change their value.',
  },
  {
    name: 'cs-stack',
    title: 'The stack',
    about: 'Shows boxes and arrows that come and go.',
  },
  {
    name: 'cs-collisions',
    title: 'Collisions and growing',
    about: 'Shows an arrow that turns, signs under the cells, and a row that takes the place of another.',
  },
];

const setTheme = (theme: string) => {
  document.documentElement.dataset.theme = theme;
};

function Preview() {
  const [isPhone, setIsPhone] = useState(false);
  const [round, setRound] = useState(0);
  const startAgain = () => setRound(round + 1);
  return (
    <main className={isPhone ? 'preview is-phone' : 'preview'}>
      <h1>Animations to look at</h1>
      <div className="preview-bar">
        <button className="button-side" type="button" onClick={startAgain}>
          Start all again
        </button>
        <button className="button-side" type="button" onClick={() => setIsPhone(!isPhone)}>
          {isPhone ? 'Computer width' : 'Phone width'}
        </button>
        <button className="button-side" type="button" onClick={() => setTheme('light')}>
          Light
        </button>
        <button className="button-side" type="button" onClick={() => setTheme('dark')}>
          Dark
        </button>
      </div>
      {SHOWN.map(({ name, title, about }) => (
        <section key={`${name} ${round}`} id={name}>
          <h2>{title}</h2>
          <p>{about}</p>
          <AnimationPlayer animation={animations[name]} />
        </section>
      ))}
    </main>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');
createRoot(root).render(<Preview />);
