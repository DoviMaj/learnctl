// The animation of a lesson, told in steps. The scene stays in sight while the page scrolls, and scrolling moves it
// forwards and backwards: each sentence has a stretch of the page. Play, Step and the voice move the same story, and the
// page goes along. A new animation gets all of this from its steps and sentences alone.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Animation } from '../../content/types.ts';
import { hasReducedMotion } from '../../motion/motion.ts';
import { goalsReached } from '../../motion/schedule.ts';
import { clockAt, paceOf } from '../../motion/story-pace.ts';
import { Story, type Lead } from '../../motion/story.ts';
import { narrates, type Narration } from '../../voice/lines.ts';
import { continueReading, pauseReading, readFrame, useReader } from '../../voice/reader.ts';
import { sceneOf } from '../../worlds/index.ts';
import { scheduleOf } from '../AnimationPlayer.tsx';
import { PlayerControls } from '../PlayerControls.tsx';
import { SceneStage } from '../scene/SceneStage.tsx';
import { Stage } from '../Stage.tsx';
import { classes } from '../style.ts';
import { StoryCue } from './StoryCue.tsx';
import { StorySentences } from './StorySentences.tsx';
import { useStoryPage } from './useStoryPage.ts';
import { unwind, windStep } from './wind.ts';

/** Models have a player of their own. */
export const isStory = (animation: Animation) => !animation.model;

const FIRST_TICK_MS = 16;
/** While nobody sees the page, only the voice goes on. */
const HIDDEN_TICK_MS = 250;
const SCROLLING_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);
/** Nobody scrolls with these. */
const BARS = '.action-bar, .screen-bar';
/** Closer than this, nobody has scrolled since the voice was paused. */
const SAME_PLACE = 0.03;

/** Calls tick for every picture of the screen until it returns false. Returns what starts it again. */
function useTicking(tick: (elapsedMs: number) => boolean) {
  const wake = useRef(() => {});
  useEffect(() => {
    let stop: (() => void) | undefined;
    let last: number | undefined;
    const plan = () => {
      if (document.hidden) {
        const timer = setTimeout(() => run(performance.now()), HIDDEN_TICK_MS);
        stop = () => clearTimeout(timer);
      } else {
        const request = requestAnimationFrame(run);
        stop = () => cancelAnimationFrame(request);
      }
    };
    const run = (now: number) => {
      const elapsedMs = last === undefined ? FIRST_TICK_MS : Math.max(0, now - last);
      const goesOn = tick(elapsedMs);
      last = goesOn ? now : undefined;
      stop = undefined;
      if (goesOn) plan();
    };
    const planAgain = () => {
      if (!stop) return;
      stop();
      plan();
    };
    wake.current = () => {
      if (!stop) plan();
    };
    wake.current();
    document.addEventListener('visibilitychange', planAgain);
    return () => {
      document.removeEventListener('visibilitychange', planAgain);
      stop?.();
      wake.current = () => {};
    };
  }, [tick]);
  return useCallback(() => wake.current(), []);
}

/** Tells who scrolls by hand, before the page has moved. */
function useTouch(onTouch: () => void, onScroll: () => void) {
  useEffect(() => {
    const listening = new AbortController();
    const options = { passive: true, signal: listening.signal };
    addEventListener('wheel', onTouch, options);
    addEventListener(
      'touchstart',
      ({ target }) => {
        if (!(target instanceof Element && target.closest(BARS))) onTouch();
      },
      options,
    );
    addEventListener(
      'keydown',
      ({ key }) => {
        if (SCROLLING_KEYS.has(key)) onTouch();
      },
      options,
    );
    addEventListener('scroll', onScroll, options);
    return () => listening.abort();
  }, [onTouch, onScroll]);
}

function narrationFor({ frames }: Animation, story: Story, wake: () => void): Narration {
  const change = (work: () => void) => () => {
    work();
    wake();
  };
  return {
    captions: frames.map(({ caption }) => caption),
    waitAtStart: change(() => story.waitAtStart()),
    playFrame: (frame, signal) => {
      const arrival = story.tell(frame, signal);
      wake();
      return arrival;
    },
    finish: change(() => story.release()),
    release: change(() => story.release()),
    frameToStart: () => {
      if (story.place === 0) return undefined;
      return story.isOver ? frames.length : story.step;
    },
  };
}

interface View {
  frame: number;
  isArrived: boolean;
  /** How many moves of the step have arrived. */
  landed: number;
  lead: Lead;
  isOver: boolean;
  announced?: number;
}
const isSameView = (first: View, second: View) =>
  (Object.keys(second) as (keyof View)[]).every((name) => first[name] === second[name]);

const landedAt = (animation: Animation, frame: number, ms: number) =>
  scheduleOf(animation, frame).moves.filter(({ start, moveMs }) => start + moveMs <= ms).length;

const isReading = () => useReader.getState().isReading;

export function StoryPlayer({ animation }: { animation: Animation }) {
  const { frames } = animation;
  const stage = useRef<HTMLDivElement>(null);
  const sentences = useRef<HTMLOListElement>(null);
  const [isStill] = useState(hasReducedMotion);
  const paces = useMemo(
    () => frames.map(({ caption }, frame) => paceOf(caption.length, scheduleOf(animation, frame).end)),
    [animation, frames],
  );
  const { page, room, size, passSentences } = useStoryPage(stage, sentences, paces);
  const story = useMemo(() => new Story(paces, page, isStill), [paces, page, isStill]);
  const [view, setView] = useState<View>({ frame: 0, isArrived: isStill, landed: 0, lead: 'hand', isOver: false });
  const windTo = useRef<(ms: number) => void>(() => {});
  const { frame, isArrived, lead } = view;

  const tick = useCallback(
    (elapsedMs: number) => {
      const goesOn = story.tick(elapsedMs);
      const clock = clockAt(paces, story.place);
      const isAnnounced = story.lead === 'play' || story.lead === 'step';
      // At once: what moves has to belong to the step that stands on the page
      flushSync(() =>
        setView((shown) => {
          const next: View = {
            frame: clock.step,
            isArrived: isStill || clock.isArrived,
            landed: landedAt(animation, clock.step, clock.ms),
            lead: story.lead,
            isOver: story.isOver,
            announced: isAnnounced ? clock.step : shown.announced,
          };
          return isSameView(shown, next) ? shown : next;
        }),
      );
      windTo.current(clock.ms);
      passSentences(story.place);
      return goesOn;
    },
    [animation, story, paces, isStill, passSentences],
  );
  const wake = useTicking(tick);
  const touch = useCallback(() => {
    story.touch();
    wake();
  }, [story, wake]);
  useTouch(touch, wake);

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element || isStill || size.width === 0) return;
    const { moves, end } = scheduleOf(animation, frame);
    windTo.current = windStep(element, animation, frame, moves, end);
    const clock = clockAt(paces, story.place);
    windTo.current(clock.step === frame ? clock.ms : 0);
    return () => {
      windTo.current = () => {};
      unwind(element);
    };
  }, [animation, frame, isStill, paces, size, story]);
  // Also before anything has moved, and after every render, because then the text may have another size
  useLayoutEffect(() => passSentences(story.place));

  // A phone that was turned, or another window size
  const widthBefore = useRef(0);
  useEffect(() => {
    if (widthBefore.current > 0 && widthBefore.current !== size.width) {
      story.keepPlace();
      wake();
    }
    widthBefore.current = size.width;
  }, [size, story, wake]);

  const narration = useMemo(() => narrationFor(animation, story, wake), [animation, story, wake]);
  const pausedAt = useRef<number | null>(null);
  const show = (step: number) => {
    story.show(step);
    if (isReading()) readFrame(narration, step);
    wake();
  };
  const goBack = () => {
    if (isReading()) show(Math.max(0, story.step - 1));
    else story.back();
    wake();
  };
  const goOn = () => {
    if (isReading()) show(Math.min(frames.length - 1, story.step + 1));
    else story.next();
    wake();
  };
  const reach = (step: number) => {
    if (isReading()) return;
    story.reach(step);
    tick(0);
    wake();
  };
  const isRunning = lead === 'play' || lead === 'voice';
  const togglePlay = () => {
    if (isRunning) {
      if (lead === 'voice') pauseReading();
      story.pause();
      pausedAt.current = lead === 'voice' ? story.place : null;
    } else if (isReading()) {
      const isSamePlace = pausedAt.current !== null && Math.abs(story.place - pausedAt.current) < SAME_PLACE;
      if (isSamePlace) continueReading();
      else show(story.isOver ? 0 : story.step);
    } else {
      story.play();
    }
    wake();
  };

  const scene = sceneOf(animation);
  const stageProps = { animation, frame, isSettled: isArrived, root: stage };
  return (
    <div
      className={classes('animation is-story', room !== 'none' && 'is-scrolled', room === 'tight' && 'is-tight')}
      role="group"
      aria-label="Step-by-step animation"
      ref={narrates(narration)}
    >
      {scene ? (
        <SceneStage {...stageProps} scene={scene} landed={goalsReached(frames[frame].moves, view.landed)} />
      ) : (
        <Stage {...stageProps} />
      )}
      <StorySentences
        animation={animation}
        paces={paces}
        frame={frame}
        announced={view.announced}
        root={sentences}
        onShow={show}
        onReach={reach}
      />
      {room !== 'none' && <StoryCue isRunning={isRunning} isOver={view.isOver} onGoOn={goOn} />}
      <PlayerControls
        frame={frame}
        count={frames.length}
        isRunning={isRunning}
        isOver={view.isOver}
        onBack={goBack}
        onPlay={togglePlay}
        onStep={goOn}
      />
    </div>
  );
}
