import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/base.css';
import './styles/header.css';
import './styles/drawing.css';
import './styles/things.css';
import './styles/diagram.css';
import './styles/path-page.css';
import './styles/screen.css';
import './styles/question.css';
import './styles/explanation.css';
import './styles/animation.css';
import './styles/model.css';
import './styles/scene.css';
import './styles/voice.css';
import './styles/switches.css';
import './styles/dialogs.css';
import './styles/shortcuts.css';
import './styles/motion.css';
import './styles/lesson.css';
import './styles/story.css';
import { App } from './App.tsx';
import { connectHistory } from './history.ts';
import { markKeyHints } from './key-hints.ts';
import { connectAccount } from './progress/account.ts';
import { listenForShortcuts } from './shortcuts.ts';
import { showSavedTheme } from './theme.ts';
import { loadVoices } from './voice/voices.ts';

showSavedTheme();
markKeyHints();
// First, because it reads from the address if a sign-in failed
void connectAccount();
connectHistory();

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

listenForShortcuts();
void loadVoices();
