import { useSyncExternalStore } from 'react';

/** The same width as in the styles: from here on, pictures and text stand next to each other. */
const WIDE = matchMedia('(min-width: 1100px)');

function subscribe(onChange: () => void) {
  WIDE.addEventListener('change', onChange);
  return () => WIDE.removeEventListener('change', onChange);
}
export const useIsWide = () => useSyncExternalStore(subscribe, () => WIDE.matches);
