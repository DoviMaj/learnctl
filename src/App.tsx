import { useEffect, useLayoutEffect, useRef } from 'react';
import { AccountDialog } from './components/AccountDialog.tsx';
import { LessonScreen } from './components/LessonScreen.tsx';
import { Sidebar, TopBar } from './components/Navigation.tsx';
import { QuizScreen } from './components/QuizScreen.tsx';
import { ResultScreen } from './components/ResultScreen.tsx';
import { ShortcutsDialog } from './components/ShortcutsDialog.tsx';
import { StartPage } from './components/StartPage.tsx';
import { VoiceDialog } from './components/VoiceDialog.tsx';
import { enterScreen } from './motion/enter-screen.ts';
import { useProgress } from './progress/progress.ts';
import { screenKey, useSession } from './session.ts';
import { setMenuOpen, useUi } from './ui.ts';
import { readScreen, stopReading, useReader } from './voice/reader.ts';

const DIALOGS = { shortcuts: ShortcutsDialog, voices: VoiceDialog, account: AccountDialog };

function Screen() {
  const { view, place, quiz, question } = useSession();
  if (view === 'lesson' && place) return <LessonScreen place={place} />;
  if (view === 'quiz' && quiz) return <QuizScreen quiz={quiz} open={question} />;
  if (view === 'result' && quiz) return <ResultScreen quiz={quiz} />;
  return <StartPage />;
}

/** What happens each time another screen opens: it moves in, gets the focus and is read aloud. */
function useScreenChange(key: string) {
  const app = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const { direction, view, hasActed } = useSession.getState();
    if (!app.current) return;
    scrollTo(0, 0);
    setMenuOpen(false);
    enterScreen(app.current, view === 'lesson' ? direction : 0);
    const heading = app.current.querySelector<HTMLElement>('h1, h2');
    const isTyping = document.activeElement instanceof HTMLInputElement;
    if (!heading || !hasActed || isTyping) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, [key]);
  useEffect(() => {
    if (useSession.getState().view === 'start') stopReading();
    else if (useReader.getState().isReading) void readScreen();
  }, [key]);
  return app;
}

export function App() {
  const path = useProgress((progress) => progress.path);
  const key = useSession((session) => screenKey(session, path));
  const { isMenuOpen, dialog } = useUi();
  const app = useScreenChange(key);
  const OpenDialog = dialog && DIALOGS[dialog];
  return (
    <div className={isMenuOpen ? 'menu-open' : ''}>
      <TopBar />
      <Sidebar />
      <div id="shade" onClick={() => setMenuOpen(false)} />
      <main id="app" ref={app} inert={isMenuOpen}>
        <Screen key={key} />
      </main>
      {OpenDialog && <OpenDialog />}
    </div>
  );
}
