// The page around a story: its scene and its sentences, and where both are for each scroll position.
import { useCallback, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { marksOf, passedAt, stepAt, type StepPace, type StoryPlace } from '../../motion/story-pace.ts';
import type { StoryPage } from '../../motion/story.ts';
import { useSizeOf } from '../useSizeOf.ts';

/** Under the scene, for a long sentence on a small phone. */
const MIN_SENTENCE_PX = 130;
/** For that, the next one and the words that say how to go on. */
const WIDE_SENTENCE_PX = 240;

/** none: the scene can't stay in sight, so scrolling doesn't move it. */
export type Room = 'none' | 'tight' | 'wide';

/** Where it stays while the page scrolls. top itself has no value that can be read when it doesn't stay. */
const topWhenStuck = (element: Element) => parseFloat(getComputedStyle(element).scrollMarginTop);

function roomFor(stage: HTMLElement, view: Element, barHeight: number): Room {
  const bottom = innerHeight - barHeight;
  const sentencePx = bottom - topWhenStuck(view);
  if (topWhenStuck(stage) + stage.offsetHeight > bottom || sentencePx < MIN_SENTENCE_PX) return 'none';
  return sentencePx < WIDE_SENTENCE_PX ? 'tight' : 'wide';
}

/** The list stands in its view, which stays in sight, and that in the stretch of the whole story. */
function partsAround(list: HTMLElement | null) {
  const view = list?.parentElement;
  const stretch = view?.parentElement;
  const page = list?.closest<HTMLElement>('.lesson-how');
  if (!list || !view || !stretch || !page) return null;
  return { list, view, stretch, page, details: page.querySelector<HTMLElement>('.lesson-details') };
}
type Parts = NonNullable<ReturnType<typeof partsAround>>;

/** Sentences go up together with what stands below them, although the page is still far above that. */
function pass({ list, view, stretch, details }: Parts, paces: StepPace[], place: StoryPlace) {
  const steps = [...list.children] as HTMLElement[];
  const present = steps[stepAt(place)];
  const passed = present.offsetTop + passedAt(paces, place) * present.offsetHeight;
  list.style.transform = `translateY(${-passed}px)`;
  if (!details) return;
  const endOfSentences = view.getBoundingClientRect().top + list.offsetHeight - passed;
  const lift = Math.min(0, endOfSentences - stretch.getBoundingClientRect().bottom);
  details.style.transform = `translateY(${lift}px)`;
}
function putBack({ list, details }: Parts) {
  list.style.transform = '';
  if (details) details.style.transform = '';
}

export function useStoryPage(
  stage: RefObject<HTMLElement | null>,
  sentences: RefObject<HTMLElement | null>,
  paces: StepPace[],
) {
  const [room, setRoom] = useState<Room>('none');
  const isLeading = useRef(false);
  const size = useSizeOf(stage);
  // Another size of the text puts everything in its place again
  useSizeOf(sentences);

  useLayoutEffect(() => {
    const look = () => {
      const parts = partsAround(sentences.current);
      const last = sentences.current?.lastElementChild;
      if (!stage.current || !parts || !(last instanceof HTMLElement)) return;
      const barHeight = document.querySelector<HTMLElement>('.action-bar')?.offsetHeight ?? 0;
      // See styles/story.css
      parts.page.style.setProperty('--stage-height', `${stage.current.offsetHeight}px`);
      parts.page.style.setProperty('--last-height', `${last.offsetHeight}px`);
      parts.page.style.setProperty('--bar-height', `${barHeight}px`);
      const found = roomFor(stage.current, parts.view, barHeight);
      isLeading.current = found !== 'none';
      setRoom(found);
    };
    look();
    const observer = new ResizeObserver(look);
    for (const element of [stage.current, sentences.current]) if (element) observer.observe(element);
    addEventListener('resize', look);
    return () => {
      observer.disconnect();
      removeEventListener('resize', look);
    };
  }, [stage, sentences]);

  const page = useMemo((): StoryPage => {
    const marks = () => {
      const parts = partsAround(sentences.current);
      if (!isLeading.current || !parts) return null;
      const edges = [parts.stretch.getBoundingClientRect().top + scrollY];
      for (const { distance } of paces) edges.push(edges[edges.length - 1] + distance);
      return marksOf(edges, topWhenStuck(parts.view), document.documentElement.scrollHeight - innerHeight);
    };
    return { marks, scroll: () => scrollY, scrollTo: (top) => scrollTo({ top, behavior: 'instant' }) };
  }, [sentences, paces]);

  const passSentences = useCallback(
    (place: StoryPlace) => {
      const parts = partsAround(sentences.current);
      if (!parts) return;
      if (isLeading.current) pass(parts, paces, place);
      else putBack(parts);
    },
    [sentences, paces],
  );
  return { page, room, size, passSentences };
}
