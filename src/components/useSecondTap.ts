import { useState } from 'react';

/** Right after a new screen of a quiz appears, a tap or key may still be meant for the one before it. */
export const SECOND_TAP_MS = 400;

export function useSecondTap() {
  const [shownAt] = useState(() => performance.now());
  return () => performance.now() - shownAt < SECOND_TAP_MS;
}
