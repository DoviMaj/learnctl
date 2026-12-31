import { useEffect, useState, type RefObject } from 'react';

/** Where the big title of a page is: in full view, partly under the bar at the top, or gone behind it. */
export type TitlePlace = 'in-view' | 'under-bar' | 'gone';

export function useTitlePlace(title: RefObject<HTMLElement | null>, bar: RefObject<HTMLElement | null>) {
  const [place, setPlace] = useState<TitlePlace>('in-view');
  useEffect(() => {
    if (!title.current || !bar.current) return;
    const observer = new IntersectionObserver(
      ([{ isIntersecting, intersectionRatio }]) => {
        if (!isIntersecting) setPlace('gone');
        else setPlace(intersectionRatio < 1 ? 'under-bar' : 'in-view');
      },
      { rootMargin: `-${bar.current.offsetHeight}px 0px 0px`, threshold: [0, 1] },
    );
    observer.observe(title.current);
    return () => observer.disconnect();
  }, [title, bar]);
  return place;
}
