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
import type { AskingLesson } from '../../src/content/types.ts';
import { useSession } from '../../src/session.ts';
import './preview.css';

const SHOWN: { name: string; title: string; about: string; lesson: AskingLesson }[] = [
  {
    name: 'cs-binary',
    title: 'Binary and bytes',
    about: 'Shows cells that change their value.',
    lesson: {
      id: 200,
      whatNext: {
        frame: 3,
        question: 'We have 12 and want 13. Which bit becomes 1 next?',
        right: 'The one worth 1',
        wrong: ['The one worth 2', 'The one worth 16'],
        why: '12 plus 2 would be 14, and that’s too much. Only 1 is missing.',
      },
    },
  },
  {
    name: 'cs-stack',
    title: 'The stack',
    about: 'Shows boxes and arrows that come and go.',
    lesson: {
      id: 206,
      whatNext: {
        frame: 3,
        question: 'The call sum(1) now has its result, 1. What happens next?',
        right: 'It returns 1 to sum(2)',
        wrong: ['Your program gets 1 and is done', 'It calls sum(0) again'],
        why: 'Each call returns to the one below it, and sum(2) is still waiting to add its own number.',
      },
    },
  },
  {
    name: 'cs-collisions',
    title: 'Collisions and growing',
    about: 'Shows an arrow that turns, signs under the cells, and a row that takes the place of another.',
    lesson: {
      id: 214,
      whatNext: {
        frame: 1,
        question: 'Slot 2 is already taken. What does this table do with “bird”?',
        right: 'It puts it in the next free slot',
        wrong: ['It replaces “cat” with it', 'It refuses it'],
        why: 'Both keys must be kept, so the table looks for another place.',
      },
    },
  },
];

const setTheme = (theme: string) => {
  document.documentElement.dataset.theme = theme;
};

function Preview() {
  const [isPhone, setIsPhone] = useState(false);
  const [round, setRound] = useState(0);
  const startAgain = () => {
    useSession.setState({ guesses: {} });
    setRound(round + 1);
  };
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
      {SHOWN.map(({ name, title, about, lesson }) => (
        <section key={`${name} ${round}`} id={name}>
          <h2>{title}</h2>
          <p>{about}</p>
          <AnimationPlayer animation={animations[name]} lesson={lesson} />
        </section>
      ))}
    </main>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');
createRoot(root).render(<Preview />);
