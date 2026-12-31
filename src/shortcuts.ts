// A key for every button. A button names its keys, <button {...shortcut('L')}>, and pressing one clicks the button.
import { scrollBehavior } from './motion/motion.ts';
import { useProgress } from './progress/progress.ts';
import { setMenuOpen, useUi } from './ui.ts';
import { setReadingRate, useReader } from './voice/reader.ts';

const HINTS: Record<string, string> = { Enter: '↵', ArrowLeft: '←', ArrowRight: '→', Escape: 'Esc' };

/** The first key is shown on the button, where keys are shown at all (key-hints.ts). */
export const shortcut = (...keys: string[]) => ({
  'data-keys': keys.join(' '),
  'data-hint': HINTS[keys[0]] ?? keys[0],
});
/** For a button that shows its key in another way, or has nothing to show it on. */
export const silentShortcut = (...keys: string[]) => ({ 'data-keys': keys.join(' ') });

const REPEATING = new Set(['Backspace', 'J', 'K', '-', '_', '+', '=']);
const RATE_STEP = 0.1;

function nameOf(key: string) {
  if (key === ' ') return 'Space';
  return key.length === 1 ? key.toUpperCase() : key;
}

function buttonFor(key: string) {
  const buttons = document.querySelectorAll<HTMLButtonElement>('button[data-keys]:not(:disabled)');
  return [...buttons].find(({ dataset }) => dataset.keys?.split(' ').includes(key));
}

function moveInList(step: 1 | -1) {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('.path-levels button')];
  if (buttons.length === 0) return false;
  const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
  const next = current < 0 ? 0 : Math.min(buttons.length - 1, Math.max(0, current + step));
  buttons[next].focus();
  buttons[next].scrollIntoView({ block: 'center', behavior: scrollBehavior() });
  return true;
}

/** From answer to answer. It never gives one. */
function moveInAnswers(step: 1 | -1) {
  const answers = [...document.querySelectorAll<HTMLButtonElement>('.option:not(:disabled), .word:not(.is-used)')];
  const current = answers.indexOf(document.activeElement as HTMLButtonElement);
  if (current < 0) return false;
  answers[current + step]?.focus();
  return true;
}

function changeRate(key: string) {
  if (!useReader.getState().isReading) return false;
  const step = key === '-' || key === '_' ? -RATE_STEP : RATE_STEP;
  setReadingRate(useProgress.getState().readingRate + step);
  return true;
}

/** Keys that the focused element answers itself. */
function belongsToFocus(key: string, focus: Element | null) {
  if (focus instanceof HTMLInputElement && key !== 'Enter' && key !== 'Escape') return true;
  if (key === 'Space') return focus?.matches('button, summary') ?? false;
  if (key === 'ArrowLeft' || key === 'ArrowRight') return Boolean(focus?.closest('nav'));
  if (key !== 'Enter') return false;
  // Enter on one of several answers checks them all. On any other button it presses that button.
  return focus?.matches('summary, button:not([data-option]), button[data-answers]') ?? false;
}

function handleKey(key: string) {
  if (key === 'J') return moveInList(1);
  if (key === 'K') return moveInList(-1);
  if (key === 'ArrowDown') return moveInAnswers(1);
  if (key === 'ArrowUp') return moveInAnswers(-1);
  if ('-_+='.includes(key)) return changeRate(key);
  const button = buttonFor(key);
  button?.click();
  return button !== undefined;
}

export function listenForShortcuts() {
  addEventListener('keydown', (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.isComposing) return;
    if (useUi.getState().dialog) return;
    const key = nameOf(event.key);
    const focus = document.activeElement;
    if (useUi.getState().isMenuOpen) {
      if (key === 'Escape') setMenuOpen(false);
      return;
    }
    if (focus instanceof HTMLSelectElement || belongsToFocus(key, focus)) return;
    if (event.repeat && !REPEATING.has(key)) {
      // Holding Enter must not run through the quiz
      if (key === 'Enter') event.preventDefault();
      return;
    }
    if (handleKey(key)) event.preventDefault();
  });
}
