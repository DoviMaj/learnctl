import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/geist/index.css';
import '@fontsource-variable/geist-mono/index.css';
import './styles/base.css';
import './styles/navigation.css';
import './styles/start-page.css';
import './styles/screen.css';
import './styles/question.css';
import './styles/explanation.css';
import './styles/animation.css';
import './styles/model.css';
import './styles/voice.css';
import './styles/dialogs.css';
import './styles/shortcuts.css';
import './styles/motion.css';
import { App } from './App.tsx';
import { connectAccount } from './progress/account.ts';
import { listenForShortcuts } from './shortcuts.ts';
import { loadVoices } from './voice/voices.ts';

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

listenForShortcuts();
void loadVoices();
void connectAccount();
