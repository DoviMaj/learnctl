import { useEffect, useState, type RefObject } from 'react';

/** Where the big title of a page is: in full view, partly under the bar at the top, or gone behind it. */
export type TitlePlace = 'in-view' | 'under-bar' | 'gone';

/**
 * Never wait for all of it: while the page moves in, the browser may round the share to a little less, and may not look
 * again when the title stands still.
 */
const NEARLY_ALL = 0.95;

export function useTitlePlace(title: RefObject<HTMLElement | null>, bar: RefObject<HTMLElement | null>) {
  const [place, setPlace] = useState<TitlePlace>('in-view');
  useEffect(() => {
    if (!title.current || !bar.current) return;
    const observer = new IntersectionObserver(
      ([{ isIntersecting, intersectionRatio }]) => {
        if (!isIntersecting) setPlace('gone');
        else setPlace(intersectionRatio < NEARLY_ALL ? 'under-bar' : 'in-view');
      },
      { rootMargin: `-${bar.current.offsetHeight}px 0px 0px`, threshold: [0, NEARLY_ALL] },
    );
    observer.observe(title.current);
    return () => observer.disconnect();
  }, [title, bar]);
  return place;
}
