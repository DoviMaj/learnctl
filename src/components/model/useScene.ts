import { useLayoutEffect, useRef, useState } from 'react';
import { SCENE_MS } from '../../motion/carry.ts';
import { hasReducedMotion } from '../../motion/motion.ts';
import { between, type Scene } from '../../motion/scene.ts';

const slowAtBothEnds = (share: number) => share * share * (3 - 2 * share);

/** The scene as it is right now: a new one is reached step by step. After a change of size it's there at once. */
export function useScene(target: Scene, stageWidth: number): Scene {
  const [shown, setShown] = useState(target);
  const current = useRef({ scene: target, stageWidth });
  useLayoutEffect(() => {
    const show = (scene: Scene) => {
      current.current = { scene, stageWidth };
      setShown(scene);
    };
    const { scene: before, stageWidth: widthBefore } = current.current;
    if (before === target) return;
    if (hasReducedMotion() || widthBefore !== stageWidth) {
      show(target);
      return;
    }
    const startedAt = performance.now();
    let request = 0;
    const draw = () => {
      const share = Math.min(1, (performance.now() - startedAt) / SCENE_MS);
      show(share === 1 ? target : between(before, target, slowAtBothEnds(share)));
      if (share < 1) request = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(request);
  }, [target, stageWidth]);
  return shown;
}
