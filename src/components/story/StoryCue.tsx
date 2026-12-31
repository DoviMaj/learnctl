import { useEffect, useRef, useState } from 'react';
import { scrollBehavior } from '../../motion/motion.ts';
import { classes } from '../style.ts';

/** Who stops in the middle for so long may not know that more follows. */
const WAITING_MS = 4000;
const AT_TOP_PX = 4;

/** False at the top of the page and once nobody has scrolled for a while. */
function useIsScrolling() {
  const [isScrolling, setScrolling] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const notice = () => {
      clearTimeout(timer);
      setScrolling(scrollY > AT_TOP_PX);
      timer = setTimeout(() => setScrolling(false), WAITING_MS);
    };
    addEventListener('scroll', notice, { passive: true });
    return () => {
      clearTimeout(timer);
      removeEventListener('scroll', notice);
    };
  }, []);
  return isScrolling;
}

const detailsBelow = (cue: HTMLElement | null) =>
  cue?.closest('.lesson-how')?.querySelector<HTMLElement>('.lesson-details');

/** If what follows the story begins behind the bar at the bottom. */
function useAreDetailsHidden(isOver: boolean) {
  const cue = useRef<HTMLDivElement>(null);
  const [areHidden, setHidden] = useState(false);
  useEffect(() => {
    if (!isOver) return;
    const look = () => {
      const details = detailsBelow(cue.current)?.querySelector('h3');
      if (!details || !cue.current) return;
      setHidden(details.getBoundingClientRect().bottom > cue.current.getBoundingClientRect().bottom);
    };
    const request = requestAnimationFrame(look);
    addEventListener('scroll', look, { passive: true });
    return () => {
      cancelAnimationFrame(request);
      removeEventListener('scroll', look);
    };
  }, [isOver]);
  return { cue, areHidden: isOver && areHidden };
}

const DOWN = 'M12 4.5v14M5.5 12.5l6.5 6.5 6.5-6.5';
const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={DOWN} />
  </svg>
);

interface StoryCueProps {
  isRunning: boolean;
  isOver: boolean;
  onGoOn: () => void;
}
/** Says at the lower edge of the sentences that more follows. Pressing it goes one step on, or to what follows the story. */
export function StoryCue({ isRunning, isOver, onGoOn }: StoryCueProps) {
  const isScrolling = useIsScrolling();
  const { cue, areHidden } = useAreDetailsHidden(isOver);
  const showDetails = () => detailsBelow(cue.current)?.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
  return (
    <div
      className={classes('story-cue', isOver ? 'is-about-details' : (isScrolling || isRunning) && 'is-quiet')}
      ref={cue}
    >
      {!isOver && (
        <button type="button" onClick={onGoOn}>
          <span className="with-mouse">Scroll to go on</span>
          <span className="with-touch">Swipe up to go on</span>
          <Arrow />
        </button>
      )}
      {areHidden && (
        <button type="button" onClick={showDetails}>
          <span>In more detail</span>
          <Arrow />
        </button>
      )}
    </div>
  );
}
