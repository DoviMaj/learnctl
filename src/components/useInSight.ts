import { useEffect, useRef, type RefObject } from 'react';
import { scrollBehavior } from '../motion/motion.ts';

/** Scrolls only if a part of the element is out of the page or behind a bar, and then all of it shows. */
function bringInSight(element: HTMLElement) {
  const { top, bottom } = element.getBoundingClientRect();
  const highest = document.querySelector('.screen-bar')?.getBoundingClientRect().bottom ?? 0;
  const lowest = document.querySelector('.action-bar')?.getBoundingClientRect().top ?? innerHeight;
  if (top >= highest && bottom <= lowest) return;
  element.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() });
}

/**
 * Keeps the present sentence of an animation in sight, but only for who asked for it: requests counts the presses.
 * While it plays by itself, somebody may be reading another part of the page.
 */
export function useInSight(present: RefObject<HTMLElement | null>, frame: number, requests: number, isVoice: boolean) {
  const lookedAt = useRef('');
  useEffect(() => {
    const now = `${frame}, ${requests}`;
    if (lookedAt.current === now) return;
    lookedAt.current = now;
    if (present.current && (requests > 0 || isVoice)) bringInSight(present.current);
  }, [present, frame, requests, isVoice]);
}
