import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { AccountDialog } from './components/AccountDialog.tsx';
import { LessonScreen } from './components/LessonScreen.tsx';
import { Menu } from './components/Menu.tsx';
import { PathPage } from './components/PathPage.tsx';
import { ProjectScreen } from './components/ProjectScreen.tsx';
import { QuizScreen } from './components/QuizScreen.tsx';
import { ResultScreen } from './components/ResultScreen.tsx';
import { SampleScreen } from './components/SampleScreen.tsx';
import { ShortcutsDialog } from './components/ShortcutsDialog.tsx';
import { VoiceDialog } from './components/VoiceDialog.tsx';
import { enterScreen } from './motion/enter-screen.ts';
import { useProgress } from './progress/progress.ts';
import { screenKey, useSession } from './session.ts';
import { setMenuOpen, useUi } from './ui.ts';
import { readScreen, stopReading, useReader } from './voice/reader.ts';

const DIALOGS = { shortcuts: ShortcutsDialog, voices: VoiceDialog, account: AccountDialog };

function OpenView() {
  const { view, place, project, sample, quiz, question } = useSession();
  if (view === 'lesson' && place) return <LessonScreen place={place} />;
  if (view === 'project' && project !== null) return <ProjectScreen level={project} />;
  if (view === 'sample' && sample !== null) return <SampleScreen place={sample} />;
  if (view === 'quiz' && quiz) return <QuizScreen quiz={quiz} open={question} />;
  if (view === 'result' && quiz) return <ResultScreen quiz={quiz} />;
  return <PathPage />;
}

/** A new screen has a new key, so what runs here once runs for each: it moves in, gets the focus and is read aloud. */
function Screen({ app }: { app: RefObject<HTMLElement | null> }) {
  useLayoutEffect(() => {
    if (!app.current) return;
    const { direction, view, hasActed } = useSession.getState();
    scrollTo(0, 0);
    setMenuOpen(false);
    enterScreen(app.current, view === 'lesson' ? direction : 0);
    const heading = app.current.querySelector<HTMLElement>('h1, h2');
    if (!heading || !hasActed || document.activeElement instanceof HTMLInputElement) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, [app]);
  useEffect(() => {
    if (useSession.getState().view === 'start') stopReading();
    else if (useReader.getState().isReading) void readScreen();
  }, []);
  return <OpenView />;
}

export function App() {
  const path = useProgress((progress) => progress.path);
  const key = useSession((session) => screenKey(session, path));
  const { isMenuOpen, dialog } = useUi();
  const app = useRef<HTMLElement>(null);
  const OpenDialog = dialog && DIALOGS[dialog];
  return (
    <div className={isMenuOpen ? 'menu-open' : ''}>
      <main id="app" ref={app} inert={isMenuOpen}>
        <Screen key={key} app={app} />
      </main>
      <button id="shade" type="button" aria-label="Close the menu" tabIndex={-1} onClick={() => setMenuOpen(false)} />
      <Menu />
      {OpenDialog && <OpenDialog />}
    </div>
  );
}
