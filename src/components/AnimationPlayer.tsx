import { useEffect, useLayoutEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { animationByName } from '../content/index.ts';
import type { Animation, NodeState } from '../content/types.ts';
import { clearStage, lineName, nodeTop, sendMove } from '../motion/flight.ts';
import { animate, hasReducedMotion } from '../motion/motion.ts';
import { shortcut } from '../shortcuts.ts';
import { narrates, type Narration } from '../voice/lines.ts';
import { continueReading, pauseReading, readFrame } from '../voice/reader.ts';
import { IconTile } from './IconTile.tsx';
import { classes } from './style.ts';

const MOVE_MS = 1100;
/** The next move starts after the one before it, if it leaves from where that one arrived. */
const NEXT_MOVE_MS = 1150;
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

function linesOf({ frames }: Animation) {
  const names = frames.flatMap(({ moves }) => moves.map(({ from, to }) => lineName(from, to)));
  return [...new Set(names)].map((name) => ({ name, ends: name.split('>') }));
}

/** What stands under each node after this frame. -1: before the first one. */
function statesAfter({ frames }: Animation, frame: number): Record<string, NodeState> {
  return Object.assign({}, ...frames.slice(0, frame + 1).map(({ states }) => states));
}

/** When each move of a frame starts, and when the last one has arrived. */
function schedule({ frames }: Animation, frame: number) {
  let start = 0;
  let arrivedAt: string | null = null;
  let end = 0;
  const moves = frames[frame].moves.map((move) => {
    if (arrivedAt === move.from) start += NEXT_MOVE_MS;
    arrivedAt = move.to;
    end = start + MOVE_MS;
    return { move, start };
  });
  return { moves, end };
}

function StageNode({ name, node, state }: { name: string; node: Animation['nodes'][string]; state?: NodeState }) {
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef<NodeState | undefined>(undefined);
  useLayoutEffect(() => {
    const isSame = shown.current?.text === state?.text && shown.current?.tone === state?.tone;
    shown.current = state;
    if (isSame || !state?.text) return;
    const appear = [
      { opacity: 0, transform: 'translateY(-5px) scale(.85)' },
      { opacity: 1, transform: 'none' },
    ];
    animate(root.current?.querySelector(':scope > span'), appear, 420);
    if (!state.tone) return;
    const pulse = [
      { transform: 'scale(1)' },
      { transform: state.tone === 'good' ? 'scale(1.1)' : 'scale(.93)' },
      { transform: 'scale(1)' },
    ];
    animate(root.current?.querySelector('.icon-tile'), pulse, 460);
  });
  return (
    <div
      ref={root}
      className={classes('node', state?.tone)}
      data-node={name}
      style={{ left: `${node.x}%`, top: `${nodeTop(node.y)}%` }}
    >
      <IconTile label={node.label} />
      <b>{node.label}</b>
      <span>{state?.text}</span>
    </div>
  );
}

function enterStage(stage: HTMLElement) {
  stage.querySelectorAll('.node').forEach((node, index) => {
    const icon = [
      { opacity: 0, transform: 'scale(.4)' },
      { opacity: 1, transform: 'scale(1.06)', offset: 0.65 },
      { opacity: 1, transform: 'none' },
    ];
    animate(node.querySelector('.icon-tile'), icon, 560, index * 70);
    animate(node.querySelector('b'), [{ opacity: 0 }, { opacity: 1 }], 400, index * 70 + 160);
  });
  stage.querySelectorAll('line:not(.flow)').forEach((line, index) => {
    animate(line, [{ opacity: 0 }, { opacity: 0.6 }], 700, 250 + index * 60);
  });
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

export function AnimationPlayer({ name }: { name: string }) {
  const animation = animationByName(name);
  const lastFrame = animation.frames.length - 1;
  const stage = useRef<HTMLDivElement>(null);
  const timeline = useRef<HTMLElement>(null);
  const captionLine = useRef<HTMLParagraphElement>(null);
  const [step, setStep] = useState<Step>(() => ({ frame: 0, mode: hasReducedMotion() ? 'stepped' : 'arriving' }));
  const narration = useMemo(() => narrationFor(animation, setStep), [animation]);
  // The step whose moves have all arrived. Until then the results of the frame before stand under the nodes.
  const [settled, setSettled] = useState<Step | null>(null);
  const { frame, mode } = step;
  const isSettled = settled === step || mode === 'paused' || mode === 'finished';
  const { caption } = animation.frames[frame];

  useLayoutEffect(() => {
    if (stage.current) enterStage(stage.current);
  }, []);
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
      const { moves, end } = schedule(animation, frame);
      const isStill = hasReducedMotion();
      if (!isStill)
        for (const { move, start } of moves) later(() => timers.push(sendMove(element, animation, move)), start);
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
        later(() => setStep(frame < lastFrame ? { frame: frame + 1, mode } : { frame, mode: 'finished' }), restMs);
      }
    }
    const bar = timeline.current;
    return () => {
      timers.forEach(clearTimeout);
      clearStage(element);
      for (const running of bar?.getAnimations() ?? []) running.cancel();
    };
  }, [animation, step, frame, mode, lastFrame]);

  const isWithVoice = mode === 'waiting' || mode === 'narrated';
  const isLedByVoice = isWithVoice || step.isVoiceWaiting;
  const isRunning = mode === 'playing' || mode === 'arriving' || isWithVoice;
  const isAtEnd = frame === lastFrame;
  const togglePlay = () => {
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
    if (isLedByVoice) readFrame(narration, next);
    else setStep({ frame: next, mode: 'stepped' });
  };
  // Nobody knows how long the voice takes for a frame, so the line then shows how many are done
  const lineLength = mode === 'finished' ? 1 : isLedByVoice ? frame / animation.frames.length : undefined;
  const states = statesAfter(animation, isSettled ? frame : frame - 1);
  return (
    <div className="animation" role="group" aria-label="Step-by-step animation" ref={narrates(narration)}>
      <div className="stage" ref={stage}>
        <svg aria-hidden="true">
          {linesOf(animation).map(({ name: line, ends }) => {
            const [start, end] = ends.map((node) => animation.nodes[node]);
            const place = {
              x1: `${start.x}%`,
              y1: `${nodeTop(start.y)}%`,
              x2: `${end.x}%`,
              y2: `${nodeTop(end.y)}%`,
            };
            return (
              <g key={line}>
                <line {...place} />
                <line {...place} className="flow" pathLength={1} data-line={line} />
              </g>
            );
          })}
        </svg>
        {Object.entries(animation.nodes).map(([node, place]) => (
          <StageNode key={node} name={node} node={place} state={states[node]} />
        ))}
      </div>
      <div className="timeline" aria-hidden="true">
        <i ref={timeline} style={lineLength === undefined ? undefined : { transform: `scaleX(${lineLength})` }} />
      </div>
      <p className="caption" aria-live="polite" ref={captionLine}>
        {caption}
      </p>
      <div className="player-controls">
        <button
          type="button"
          className="button-side"
          aria-label="Previous step"
          disabled={frame === 0}
          onClick={() => moveTo(frame - 1)}
          {...shortcut(',')}
        >
          Back
        </button>
        <button type="button" className="button-side" onClick={togglePlay} {...shortcut('Space')}>
          {isRunning ? 'Pause' : isAtEnd ? 'Play again' : 'Play'}
        </button>
        <button
          type="button"
          className="button-side"
          aria-label="Next step"
          disabled={isAtEnd}
          onClick={() => moveTo(frame + 1)}
          {...shortcut('.')}
        >
          Step
        </button>
        <span>{`${frame + 1} of ${animation.frames.length}`}</span>
      </div>
    </div>
  );
}
