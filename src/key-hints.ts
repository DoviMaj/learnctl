// Whether the app shows its keyboard shortcuts at all: only on a wide screen that is used with a mouse. Decided here and
// nowhere else. Styles ask for [data-shows-keys] on the page, components for useKeyHints. The keys work either way.
import { useSyncExternalStore } from 'react';

const MOUSE_AND_ROOM = matchMedia('(min-width: 1100px) and (hover: hover) and (pointer: fine)');

const areKeysShown = () => MOUSE_AND_ROOM.matches;

function subscribe(onChange: () => void) {
  MOUSE_AND_ROOM.addEventListener('change', onChange);
  return () => MOUSE_AND_ROOM.removeEventListener('change', onChange);
}
export const useKeyHints = () => useSyncExternalStore(subscribe, areKeysShown);

const markPage = () => document.documentElement.toggleAttribute('data-shows-keys', areKeysShown());
export function markKeyHints() {
  subscribe(markPage);
  markPage();
}
