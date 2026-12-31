import { useEffect, useLayoutEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { Animation, AskingLesson } from '../content/types.ts';
import { carry, clearCargo } from '../motion/carry.ts';
import { clearStage, sendMove } from '../motion/flight.ts';
import { animate, hasReducedMotion } from '../motion/motion.ts';
import { scheduleMoves, type ScheduledMove } from '../motion/schedule.ts';
import { readPlace } from '../motion/stage.ts';
import { SKIPPED, spokenGuess } from '../quiz/guess.ts';
import { answerGuess, useSession, whatNextKey } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { narrates, type NarratedLine, type Narration } from '../voice/lines.ts';
import { continueReading, pauseReading, readFrame } from '../voice/reader.ts';
import { sceneOf } from '../worlds/index.ts';
import { InBottomBar } from './bottom-bar.tsx';
import { ModelStage } from './model/ModelStage.tsx';
import { PlayerIcon } from './PlayerIcon.tsx';
import { clearRoads, drive, wayOf } from './scene/drive.ts';
import { isGoneAfter, SceneStage } from './scene/SceneStage.tsx';
import { scheduleDrives } from './scene/timing.ts';
import { Sentences } from './Sentences.tsx';
import { Stage } from './Stage.tsx';
import { classes } from './style.ts';
import { Transcript } from './Transcript.tsx';
import { WhatNextAnswer, WhatNextQuestion } from './WhatNext.tsx';

const MOVE_MS = 1100;
const MIN_REST_MS = 2400;
const REST_MS_PER_LETTER = 48;
const STILL_FRAME_MS = 150;

interface Step {
  frame: number;
  /**
   * arriving: the nodes appear. playing: frame after frame by itself. stepped: this frame moves, then waits for the
   * person. waiting: the voice reads what stands above. narrated: this frame moves while the voice reads its caption.
   * asking: the question about the next frame is open.
   */
  mode: 'arriving' | 'playing' | 'stepped' | 'paused' | 'finished' | 'waiting' | 'narrated' | 'asking';
  /** For "asking": how the next frame starts. */
  goesOnAs?: 'playing' | 'stepped' | 'narrated';
  /** For "paused": the voice waits too, and goes on with the animation. */
  isVoiceWaiting?: boolean;
  whenArrived?: () => void;
}

/** The step that shows a frame, or the open question before it. */
function enter(frame: number, mode: 'playing' | 'stepped', stop: Stop | undefined): Step {
  const isAsked = stop?.frame === frame && stop.isOpen();
  return isAsked ? { frame: frame - 1, mode: 'asking', goesOnAs: mode } : { frame, mode };
}

function scheduleOf(animation: Animation, frame: number) {
  const scene = sceneOf(animation);
  const { moves } = animation.frames[frame];
  return scene ? scheduleDrives(scene, moves) : scheduleMoves(moves, MOVE_MS);
}

const APPEAR = [
  { opacity: 0, transform: 'translateY(7px)' },
  { opacity: 1, transform: 'none' },
];

/** The question that stops the animation of a lesson, until it's answered or skipped. */
interface Stop {
  frame: number;
  isOpen: () => boolean;
  skip: () => void;
}

function stopOf(lesson: AskingLesson | undefined): Stop | undefined {
  if (!lesson?.whatNext) return undefined;
  const { id, whatNext } = lesson;
  const key = whatNextKey(id);
  return {
    frame: whatNext.frame,
    isOpen: () => useSession.getState().guesses[key] === undefined,
    skip: () => answerGuess(key, whatNext, SKIPPED),
  };
}

function narratedLines({ frames }: Animation, lesson?: AskingLesson): NarratedLine[] {
  const whatNext = lesson?.whatNext;
  return frames.flatMap(({ caption }, frame): NarratedLine[] => {
    const line: NarratedLine = { parts: [caption], frame, kind: 'caption' };
    if (!whatNext || whatNext.frame !== frame) return [line];
    return [
      { parts: spokenGuess(whatNext), frame, kind: 'question' },
      line,
      { parts: [whatNext.why], frame, kind: 'answer' },
    ];
  });
}

/** Lets the voice lead the animation, as long as Listen is on. */
function narrationFor(
  animation: Animation,
  lesson: AskingLesson | undefined,
  setStep: Dispatch<SetStateAction<Step>>,
): Narration {
  const last = animation.frames.length - 1;
  const stop = stopOf(lesson);
  return {
    lines: narratedLines(animation, lesson),
    waitAtStart: () => setStep({ frame: 0, mode: 'waiting' }),
    playFrame: (frame, signal) =>
      new Promise((resolve) => {
        signal.addEventListener('abort', () => resolve());
        setStep({ frame, mode: 'narrated', whenArrived: resolve });
      }),
    ask: () => stop && setStep({ frame: stop.frame - 1, mode: 'asking', goesOnAs: 'narrated' }),
    isQuestionOpen: () => stop?.isOpen() ?? false,
    skipQuestion: () => stop?.skip(),
    finish: () => setStep({ frame: last, mode: 'finished' }),
    release: () =>
      setStep((step) => {
        if (step.mode === 'waiting') return { frame: 0, mode: 'playing' };
        if (step.goesOnAs === 'narrated') return { ...step, goesOnAs: 'playing' };
        return step.mode === 'narrated' || step.isVoiceWaiting ? { frame: step.frame, mode: 'paused' } : step;
      }),
  };
}

const nameOf = (place: string) => readPlace(place).name;
/** Rows whose last delivery of this frame has come in by a certain time. */
function rowsReachedBy(moves: ScheduledMove[], time: number) {
  const isComplete = (name: string) =>
    moves.every(({ move, start, moveMs }) => nameOf(move.to) !== name || start + moveMs <= time);
  return new Set(moves.map(({ move }) => nameOf(move.to)).filter(isComplete));
}

const NO_ROWS: ReadonlySet<string> = new Set();

/** With a lesson, its question "what happens next?" stops the animation once. */
export function AnimationPlayer({ animation, lesson }: { animation: Animation; lesson?: AskingLesson }) {
  const lastFrame = animation.frames.length - 1;
  const stage = useRef<HTMLDivElement>(null);
  const timeline = useRef<HTMLElement>(null);
  const captionLine = useRef<HTMLParagraphElement>(null);
  const { model } = animation;
  const scene = sceneOf(animation);
  // A model goes on with one tap for each step. Play shows all of it.
  const [step, setStep] = useState<Step>(() => ({
    frame: 0,
    mode: model || hasReducedMotion() ? 'stepped' : 'arriving',
  }));
  const narration = useMemo(() => narrationFor(animation, lesson, setStep), [animation, lesson]);
  const stop = useMemo(() => stopOf(lesson), [lesson]);
  // The step whose moves have all arrived. Until then the results of the frame before stand under the nodes.
  const [settled, setSettled] = useState<Step | null>(null);
  const [landing, setLanding] = useState<{ step: Step; rows: ReadonlySet<string> } | null>(null);
  const { frame, mode } = step;
  const isSettled = settled === step || mode === 'paused' || mode === 'finished' || mode === 'asking';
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
      const { moves, end } = scheduleOf(animation, frame);
      const isStill = hasReducedMotion();
      const send = ({ move, moveMs }: ScheduledMove, index: number) => {
        const way = scene && wayOf(scene, move.from, move.to);
        if (animation.model) carry(element, animation, frame, index, MOVE_MS);
        else if (way) {
          const goesIn = isGoneAfter(animation.frames[frame].moves, index);
          drive(element, { scene, move: index, way, isLost: move.isLost === true, goesIn, durationMs: moveMs });
        } else timers.push(sendMove(element, animation, move));
      };
      if (!isStill)
        moves.forEach((scheduled, index) => {
          const { start, moveMs } = scheduled;
          later(() => send(scheduled, index), start);
          later(() => setLanding({ step, rows: rowsReachedBy(moves, start + moveMs) }), start + moveMs);
        });
      const arrive = () => {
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
        later(() => setStep(frame < lastFrame ? enter(frame + 1, mode, stop) : { frame, mode: 'finished' }), restMs);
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
  }, [animation, scene, stop, step, frame, mode, lastFrame]);

  const isWithVoice = mode === 'waiting' || mode === 'narrated';
  const isLedByVoice = isWithVoice || step.isVoiceWaiting || step.goesOnAs === 'narrated';
  const isRunning = mode === 'playing' || mode === 'arriving' || isWithVoice;
  const isAtEnd = frame === lastFrame;
  /** From the question to the frame that answers it. */
  const goOn = () => {
    if (!stop) return;
    if (step.goesOnAs === 'narrated') readFrame(narration, stop.frame);
    else setStep({ frame: stop.frame, mode: step.goesOnAs ?? 'playing' });
  };
  const skipQuestion = () => {
    stop?.skip();
    goOn();
  };
  const togglePlay = () => {
    if (mode === 'asking') {
      skipQuestion();
      return;
    }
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
    if (mode === 'asking' && next > frame) skipQuestion();
    else if (isLedByVoice) readFrame(narration, next);
    else setStep(enter(next, 'stepped', stop));
  };
  // Nobody knows how long the voice takes for a frame, so the line then shows how many are done
  const lineLength = mode === 'finished' ? 1 : isLedByVoice ? frame / animation.frames.length : undefined;
  const playLabel = isRunning ? 'Pause' : isAtEnd ? 'Play again' : 'Play';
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
          landed={landing?.step === step ? landing.rows : NO_ROWS}
          root={stage}
        />
      ) : scene ? (
        <SceneStage
          animation={animation}
          scene={scene}
          frame={frame}
          isSettled={isSettled}
          landed={landing?.step === step ? landing.rows : NO_ROWS}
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
          lesson={lesson}
          isAsking={mode === 'asking'}
          onAnswer={goOn}
          onGoTo={moveTo}
        />
      ) : scene ? (
        <Transcript animation={animation} frame={frame} onGoTo={moveTo} />
      ) : (
        <>
          {lesson?.whatNext && mode === 'asking' ? (
            <WhatNextQuestion lesson={lesson} onAnswer={goOn} />
          ) : (
            <p className="caption" aria-live="polite" ref={captionLine}>
              {caption}
            </p>
          )}
          {lesson?.whatNext && frame === lesson.whatNext.frame && <WhatNextAnswer lesson={lesson} />}
        </>
      )}
      <InBottomBar>
        <div className="player-controls">
          <button
            type="button"
            className="button-side"
            aria-label="Previous step"
            disabled={frame === 0}
            onClick={() => moveTo(frame - 1)}
            {...shortcut(',')}
          >
            <PlayerIcon name="back" />
            <b>Back</b>
          </button>
          <button
            type="button"
            className="button-side"
            aria-label={playLabel}
            onClick={togglePlay}
            {...shortcut('Space')}
          >
            <PlayerIcon name={isRunning ? 'pause' : isAtEnd ? 'again' : 'play'} />
            <b>{playLabel}</b>
          </button>
          <button
            type="button"
            className={model ? 'button-main' : 'button-side'}
            aria-label="Next step"
            disabled={isAtEnd}
            onClick={() => moveTo(frame + 1)}
            {...shortcut('.')}
          >
            <PlayerIcon name="step" />
            <b>Step</b>
          </button>
          <span>{`${frame + 1} of ${animation.frames.length}`}</span>
        </div>
      </InBottomBar>
    </div>
  );
}
