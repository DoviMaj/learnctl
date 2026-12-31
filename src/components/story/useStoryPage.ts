// The page around a story: where its sentences and its scene are, and if the scene can stay in sight at all.
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { marksOf } from '../../motion/story-pace.ts';
import type { StoryPage } from '../../motion/story.ts';
import { useSizeOf } from '../useSizeOf.ts';

/** Under the scene, for a long sentence on a small phone. */
const MIN_SENTENCE_PX = 130;

/** Where it stays while the page scrolls. top itself has no value that can be read when it doesn't stay. */
const topWhenStuck = (element: Element) => parseFloat(getComputedStyle(element).scrollMarginTop);
const firstSentence = (list: HTMLElement | null) => list?.querySelector('.told') ?? null;

function hasRoom(stage: HTMLElement, sentence: Element) {
  const bar = document.querySelector<HTMLElement>('.action-bar')?.offsetHeight ?? 0;
  const bottom = innerHeight - bar;
  const stageBottom = topWhenStuck(stage) + stage.offsetHeight;
  return stageBottom <= bottom && topWhenStuck(sentence) + MIN_SENTENCE_PX <= bottom;
}

export function useStoryPage(stage: RefObject<HTMLElement | null>, sentences: RefObject<HTMLElement | null>) {
  const [isRoomy, setRoomy] = useState(false);
  const isLeading = useRef(false);
  const size = useSizeOf(stage);

  useLayoutEffect(() => {
    const look = () => {
      const sentence = firstSentence(sentences.current);
      const page = sentence?.closest<HTMLElement>('.lesson-how');
      if (!stage.current || !page || !sentence) return;
      // Where the sentences stay depends on it: see styles/story.css
      page.style.setProperty('--stage-height', `${stage.current.offsetHeight}px`);
      isLeading.current = hasRoom(stage.current, sentence);
      setRoomy(isLeading.current);
    };
    look();
    const observer = new ResizeObserver(look);
    if (stage.current) observer.observe(stage.current);
    addEventListener('resize', look);
    return () => {
      observer.disconnect();
      removeEventListener('resize', look);
    };
  }, [stage, sentences]);

  const [page] = useState((): StoryPage => {
    const marks = () => {
      const sentence = firstSentence(sentences.current);
      if (!isLeading.current || !sentence) return null;
      const boxes = [...(sentences.current?.children ?? [])].map((step) => step.getBoundingClientRect());
      const edges = [...boxes.map(({ top }) => top), boxes[boxes.length - 1].bottom].map((edge) => edge + scrollY);
      return marksOf(edges, topWhenStuck(sentence), document.documentElement.scrollHeight - innerHeight);
    };
    return { marks, scroll: () => scrollY, scrollTo: (top) => scrollTo({ top, behavior: 'instant' }) };
  });
  return { page, isRoomy, size };
}
