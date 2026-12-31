import { useLayoutEffect, type RefObject } from 'react';
import type { Animation, AnimationMove, NodeState } from '../../content/types.ts';
import { placeInView, viewBoxOf, type Point } from '../../drawing/projection.ts';
import { animate } from '../../motion/motion.ts';
import { pictureAt } from '../../motion/stage.ts';
import type { Tone } from '../../worlds/town/buildings.tsx';
import { Van } from '../../worlds/town/street.tsx';
import type { Scene } from '../../worlds/world.ts';
import { classes } from '../style.ts';
import { headingsOf, nameSpot, vanSpot, wayOf } from './drive.ts';

const VAN_SIZE = 1.9;

interface Trip {
  move: AnimationMove;
  way: Point[];
  tone: Tone;
}
function tripsOf(scene: Scene, moves: AnimationMove[]): Trip[] {
  return moves.map((move) => {
    const way = wayOf(scene, move.from, move.to);
    if (!way) throw new Error(`The scene has no road from ${move.from} to ${move.to}`);
    return { move, way, tone: scene.nodes[move.from].tone as Tone };
  });
}

/** What a step is about: where its last move goes, or whatever changes. */
function nodesInFocus({ frames }: Animation, frame: number) {
  const { moves, states } = frames[frame];
  const goal = moves.at(-1)?.to;
  return new Set(goal ? [goal] : Object.keys(states));
}

/** Once nothing moves, a van stands at the end of its way until the next step. One that went in or got lost is gone. */
export const isGoneAfter = (moves: AnimationMove[], index: number) =>
  moves[index].isLost === true || moves.slice(index + 1).some(({ from }) => from === moves[index].to);

const Name = ({ label, state }: { label: string; state?: NodeState }) => (
  <>
    <b>{label}</b>
    {state?.text && <span className={state.tone}>{state.text}</span>}
  </>
);

interface SceneStageProps {
  animation: Animation;
  scene: Scene;
  frame: number;
  /** The moves of this frame have arrived, so its results show. */
  isSettled: boolean;
  root: RefObject<HTMLDivElement | null>;
}
/** An animation in the world of its path: the names are upright text over a drawing. */
export function SceneStage({ animation, scene, frame, isSettled, root }: SceneStageProps) {
  const { Ground, nodes, view } = scene;
  const { states, hidden } = pictureAt(animation, frame, isSettled);
  const focus = nodesInFocus(animation, frame);
  const { moves } = animation.frames[frame];
  const trips = tripsOf(scene, moves);
  const stands = (index: number) => isSettled && !isGoneAfter(moves, index);
  const shownNodes = Object.entries(nodes).filter(([name]) => !hidden.has(name));

  useLayoutEffect(() => {
    animate(root.current, [{ opacity: 0 }, { opacity: 1 }], 500);
  }, [root]);

  return (
    <div className="stage scene" ref={root}>
      <svg viewBox={viewBoxOf(view)} aria-hidden="true">
        <Ground />
        {shownNodes.map(([name, { Drawing, tone }]) => (
          <g
            key={name}
            data-thing={name}
            className={classes('scene-node is-on', tone, focus.has(name) ? 'is-now' : 'is-back')}
          >
            <Drawing />
          </g>
        ))}
        {trips.map(({ way, tone }, index) => (
          <g
            key={`${frame} ${index}`}
            className={classes('van', stands(index) && 'is-there')}
            data-van={index}
            style={{ transform: vanSpot(way[way.length - 1]) }}
          >
            {headingsOf(way).map((heading, stretch, all) => (
              <g key={stretch} data-stretch={stretch} className={stretch === all.length - 1 ? '' : 'is-turned'}>
                <Van heading={heading} tone={tone} size={VAN_SIZE} />
              </g>
            ))}
          </g>
        ))}
      </svg>
      {shownNodes.map(([name, { label }]) => (
        <p key={name} className="scene-label" data-node={name} style={placeInView(view, label)}>
          <Name label={animation.nodes[name].label} state={states[name]} />
        </p>
      ))}
      {trips.map(({ move, way }, index) => (
        <p
          key={`${frame} ${index}`}
          className={classes('van-name', stands(index) && 'is-there')}
          data-van-name={index}
          style={nameSpot(scene, way[way.length - 1])}
        >
          {move.label}
        </p>
      ))}
    </div>
  );
}
