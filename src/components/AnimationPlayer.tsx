import { useEffect, useLayoutEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { Animation, AnimationMove } from '../content/types.ts';
import { carry, clearCargo, timeMoves } from '../motion/carry.ts';
import { clearStage, sendMove } from '../motion/flight.ts';
import { animate, hasReducedMotion } from '../motion/motion.ts';
import { goalsReached, scheduleMoves } from '../motion/schedule.ts';
import { narrates, type Narration } from '../voice/lines.ts';
import { continueReading, pauseReading, readFrame } from '../voice/reader.ts';
import { sceneOf } from '../worlds/index.ts';
import { ModelStage } from './model/ModelStage.tsx';
import { PlayerControls } from './PlayerControls.tsx';
import { clearRoads, drive, wayOf } from './scene/drive.ts';
import { isGoneAfter, SceneStage } from './scene/SceneStage.tsx';
import { scheduleDrives } from './scene/timing.ts';
import { Sentences } from './Sentences.tsx';
import { Stage } from './Stage.tsx';
import { classes } from './style.ts';
import { Transcript } from './Transcript.tsx';

const MOVE_MS = 1100;
const MIN_REST_MS = 2400;
const REST_MS_PER_LETTER = 48;
const STILL_FRAME_MS = 150;

interface Step {
  frame: number;
  /**
   * arriving: the nodes appear. playing: frame after frame by itself. stepped: this frame moves, then waits for the
   * person. waiting: the voice reads what stands above. narrated: this frame moves while the voice reads its caption.
   */
  mode: 'arriving' | 'playing' | 'stepped' | 'paused' | 'finished' | 'waiting' | 'narrated';
  /** For "paused": the voice waits too, and goes on with the animation. */
  isVoiceWaiting?: boolean;
  whenArrived?: () => void;
}

const APPEAR = [
  { opacity: 0, transform: 'translateY(7px)' },
  { opacity: 1, transform: 'none' },
];

/** Lets the voice lead the animation, as long as Listen is on. */
function narrationFor(animation: Animation, setStep: Dispatch<SetStateAction<Step>>): Narration {
  const last = animation.frames.length - 1;
  return {
    captions: animation.frames.map(({ caption }) => caption),
    waitAtStart: () => setStep({ frame: 0, mode: 'waiting' }),
    playFrame: (frame, signal) =>
      new Promise((resolve) => {
        signal.addEventListener('abort', () => resolve());
        setStep({ frame, mode: 'narrated', whenArrived: resolve });
      }),
    finish: () => setStep({ frame: last, mode: 'finished' }),
    release: () =>
      setStep((step) => {
        if (step.mode === 'waiting') return { frame: 0, mode: 'playing' };
        return step.mode === 'narrated' || step.isVoiceWaiting ? { frame: step.frame, mode: 'paused' } : step;
      }),
  };
}

/** For everything but a model. */
export function scheduleOf(animation: Animation, frame: number) {
  const scene = sceneOf(animation);
  const { moves } = animation.frames[frame];
  return scene ? scheduleDrives(scene, moves) : scheduleMoves(moves, MOVE_MS);
}

/** When each move starts and ends. In a model that depends on what moves and on the scene that was there before. */
function timesOf(animation: Animation, frame: number, frameBefore: number) {
  if (animation.model) return timeMoves(animation, frame, frameBefore);
  const { moves, end } = scheduleOf(animation, frame);
  return { moves: moves.map(({ move, start, moveMs }) => ({ move, start, end: start + moveMs })), end };
}

export function AnimationPlayer({ animation }: { animation: Animation }) {
  const lastFrame = animation.frames.length - 1;
  const stage = useRef<HTMLDivElement>(null);
  const timeline = useRef<HTMLElement>(null);
  const captionLine = useRef<HTMLParagraphElement>(null);
  const { model } = animation;
  const scene = sceneOf(animation);
  const [step, setStep] = useState<Step>(() => ({ frame: 0, mode: hasReducedMotion() ? 'stepped' : 'arriving' }));
  const narration = useMemo(() => narrationFor(animation, setStep), [animation]);
  // The step whose moves have all arrived. Until then the results of the frame before stand under the nodes.
  const [settled, setSettled] = useState<Step | null>(null);
  const [progress, setProgress] = useState<{ step: Step; started: number; landed: number } | null>(null);
  const frameBefore = useRef(0);
  const { frame, mode } = step;
  const isSettled = settled === step || mode === 'paused' || mode === 'finished';
  const { caption } = animation.frames[frame];

  useLayoutEffect(() => {
    if (frame > 0) animate(captionLine.current, APPEAR, 420);
  }, [frame]);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const timers: (number | undefined)[] = [];
    const later = (work: () => void, delayMs: number) => timers.push(window.setTimeout(work, delayMs));

    if (mode === 'arriving') {
      const arrivalMs = Object.keys(animation.nodes).length * 70 + 350;
      later(() => setStep({ frame: 0, mode: 'playing' }), arrivalMs);
    } else if (mode === 'playing' || mode === 'stepped' || mode === 'narrated') {
      const { moves, end } = timesOf(animation, frame, frameBefore.current);
      const isStill = hasReducedMotion();
      const send = (move: AnimationMove, index: number, durationMs: number) => {
        const way = scene && wayOf(scene, move.from, move.to);
        if (animation.model) carry(element, animation, frame, index, durationMs);
        else if (way) {
          const goesIn = isGoneAfter(animation.frames[frame].moves, index);
          drive(element, { scene, move: index, way, isLost: move.isLost === true, goesIn, durationMs });
        } else sendMove(element, animation, move);
      };
      if (!isStill)
        moves.forEach(({ move, start, end: arrival }, index) => {
          later(() => {
            setProgress({ step, started: index + 1, landed: index });
            send(move, index, arrival - start);
          }, start);
          later(() => setProgress({ step, started: index + 1, landed: index + 1 }), arrival);
        });
      const arrive = () => {
        frameBefore.current = frame;
        setSettled(step);
        step.whenArrived?.();
      };
      later(arrive, isStill || moves.length === 0 ? STILL_FRAME_MS : end);
      if (mode === 'playing') {
        const restMs = end + Math.max(MIN_REST_MS, animation.frames[frame].caption.length * REST_MS_PER_LETTER);
        if (!isStill) {
          const grow = [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }];
          timeline.current?.animate(grow, { duration: restMs, fill: 'forwards' });
        }
        later(() => setStep(frame < lastFrame ? { frame: frame + 1, mode } : { frame, mode: 'finished' }), restMs);
      }
    }
    const bar = timeline.current;
    return () => {
      timers.forEach(clearTimeout);
      clearStage(element);
      clearCargo(element);
      clearRoads(element);
      for (const running of bar?.getAnimations() ?? []) running.cancel();
    };
  }, [animation, scene, step, frame, mode, lastFrame]);

  const isWithVoice = mode === 'waiting' || mode === 'narrated';
  const isLedByVoice = isWithVoice || step.isVoiceWaiting;
  const isRunning = mode === 'playing' || mode === 'arriving' || isWithVoice;
  const isAtEnd = frame === lastFrame;
  const [requests, setRequests] = useState(0);
  const countRequest = () => setRequests((count) => count + 1);
  const togglePlay = () => {
    countRequest();
    if (isRunning) {
      if (isWithVoice) pauseReading();
      setStep({ frame, mode: 'paused', isVoiceWaiting: isWithVoice });
    } else if (step.isVoiceWaiting) {
      continueReading();
    } else {
      setStep({ frame: isAtEnd ? 0 : frame, mode: 'playing' });
    }
  };
  const moveTo = (next: number) => {
    countRequest();
    if (isLedByVoice) readFrame(narration, next);
    else setStep({ frame: next, mode: 'stepped' });
  };
  // Nobody knows how long the voice takes for a frame, so the line then shows how many are done
  const lineLength = mode === 'finished' ? 1 : isLedByVoice ? frame / animation.frames.length : undefined;
  return (
    <div
      className={classes('animation', model && 'is-model', scene && 'is-scene')}
      data-world={model?.world}
      role="group"
      aria-label="Step-by-step animation"
      ref={narrates(narration)}
    >
      {model ? (
        <ModelStage
          animation={animation}
          model={model}
          frame={frame}
          isSettled={isSettled}
          started={progress?.step === step ? progress.started : 0}
          landed={progress?.step === step ? progress.landed : 0}
          root={stage}
        />
      ) : scene ? (
        <SceneStage
          animation={animation}
          scene={scene}
          frame={frame}
          isSettled={isSettled}
          landed={goalsReached(animation.frames[frame].moves, progress?.step === step ? progress.landed : 0)}
          root={stage}
        />
      ) : (
        <Stage animation={animation} frame={frame} isSettled={isSettled} root={stage} />
      )}
      <div className="timeline" aria-hidden="true">
        <i ref={timeline} style={lineLength === undefined ? undefined : { transform: `scaleX(${lineLength})` }} />
      </div>
      {model ? (
        <Sentences
          animation={animation}
          frame={frame}
          requests={requests}
          isVoice={mode === 'narrated'}
          onGoTo={moveTo}
        />
      ) : scene ? (
        <Transcript animation={animation} frame={frame} onGoTo={moveTo} />
      ) : (
        <p className="caption" aria-live="polite" ref={captionLine}>
          {caption}
        </p>
      )}
      <PlayerControls
        frame={frame}
        count={animation.frames.length}
        isRunning={isRunning}
        isOver={isAtEnd}
        onBack={() => moveTo(frame - 1)}
        onPlay={togglePlay}
        onStep={() => moveTo(frame + 1)}
      />
    </div>
  );
}
