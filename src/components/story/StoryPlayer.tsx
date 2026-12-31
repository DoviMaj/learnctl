// The animation of a lesson, told in steps. All its sentences stand beside it from the start. It plays by itself once and
// marks the sentence of each step. Play, Step and the voice move the same story, and pressing a sentence shows its step.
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
import { StorySentences } from './StorySentences.tsx';
import { useSizeOf } from '../useSizeOf.ts';
import { unwind, windStep } from './wind.ts';

/** Models have a player of their own. */
export const isStory = (animation: Animation) => !animation.model;

const FIRST_TICK_MS = 16;
/** While nobody sees the page, only the voice goes on. */
const HIDDEN_TICK_MS = 250;
/** The page has come in and the eyes have found the drawing. */
const BEFORE_PLAYING_MS = 700;
/** Closer than this, nobody has moved the story since the voice was paused. */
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
    frameToStart: () => (story.place === 0 || story.isOver ? undefined : story.step),
  };
}

interface View {
  frame: number;
  isArrived: boolean;
  /** How many moves of the step have arrived. */
  landed: number;
  lead: Lead;
  isOver: boolean;
}
const isSameView = (first: View, second: View) =>
  (Object.keys(second) as (keyof View)[]).every((name) => first[name] === second[name]);

const landedAt = (animation: Animation, frame: number, ms: number) =>
  scheduleOf(animation, frame).moves.filter(({ start, moveMs }) => start + moveMs <= ms).length;

const isReading = () => useReader.getState().isReading;

export function StoryPlayer({ animation }: { animation: Animation }) {
  const { frames } = animation;
  const stage = useRef<HTMLDivElement>(null);
  const size = useSizeOf(stage);
  const [isStill] = useState(hasReducedMotion);
  const paces = useMemo(
    () => frames.map(({ caption }, frame) => paceOf(caption.length, scheduleOf(animation, frame).end)),
    [animation, frames],
  );
  const story = useMemo(() => new Story(paces, isStill), [paces, isStill]);
  const [view, setView] = useState<View>(() => ({
    frame: story.step,
    isArrived: isStill,
    landed: 0,
    lead: 'nobody',
    isOver: story.isOver,
  }));
  const windTo = useRef<(ms: number) => void>(() => {});
  const { frame, isArrived, lead } = view;
  const [requests, setRequests] = useState(0);
  const countRequest = () => setRequests((count) => count + 1);

  const tick = useCallback(
    (elapsedMs: number) => {
      const goesOn = story.tick(elapsedMs);
      const clock = clockAt(paces, story.place);
      // At once: what moves has to belong to the step that stands on the page
      flushSync(() =>
        setView((shown) => {
          const next: View = {
            frame: clock.step,
            isArrived: isStill || clock.isArrived,
            landed: landedAt(animation, clock.step, clock.ms),
            lead: story.lead,
            isOver: story.isOver,
          };
          return isSameView(shown, next) ? shown : next;
        }),
      );
      windTo.current(clock.ms);
      return goesOn;
    },
    [animation, story, paces, isStill],
  );
  const wake = useTicking(tick);

  useEffect(() => {
    if (isStill || isReading()) return;
    story.play(BEFORE_PLAYING_MS);
    wake();
    return () => story.pause();
  }, [story, isStill, wake]);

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

  const narration = useMemo(() => narrationFor(animation, story, wake), [animation, story, wake]);
  const pausedAt = useRef<number | null>(null);
  const show = (step: number) => {
    countRequest();
    story.show(step);
    if (isReading()) readFrame(narration, step);
    wake();
  };
  const goBack = () => {
    countRequest();
    if (isReading()) show(Math.max(0, story.step - 1));
    else story.back();
    wake();
  };
  const goOn = () => {
    countRequest();
    if (isReading()) show(Math.min(frames.length - 1, story.step + 1));
    else story.next();
    wake();
  };
  const isRunning = lead === 'play' || lead === 'voice';
  const togglePlay = () => {
    countRequest();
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
    <div className="animation is-story" role="group" aria-label="Step-by-step animation" ref={narrates(narration)}>
      {scene ? (
        <SceneStage {...stageProps} scene={scene} landed={goalsReached(frames[frame].moves, view.landed)} />
      ) : (
        <Stage {...stageProps} />
      )}
      <StorySentences
        animation={animation}
        frame={frame}
        requests={requests}
        isVoice={lead === 'voice'}
        onShow={show}
      />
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
