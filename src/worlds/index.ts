// Which path has which world. To add one: make it like town/town.tsx and name it here by the name of its path.
import { PATHS } from '../content/index.ts';
import type { Animation } from '../content/types.ts';
import { quiet } from './quiet.tsx';
import { town } from './town/town.tsx';
import type { Scene, World } from './world.ts';

const WORLDS: Record<string, World> = { 'System design': town };

export const worldOfPath = (path: number): World => WORLDS[PATHS[path].name] ?? quiet;

const sceneOfAnimation = new Map<Animation, Scene>();
PATHS.forEach(({ animations }, path) => {
  for (const [name, scene] of Object.entries(worldOfPath(path).scenes)) sceneOfAnimation.set(animations[name], scene);
});
/** undefined: it has no stage in the world of its path, so it's drawn flat. */
export const sceneOf = (animation: Animation) => sceneOfAnimation.get(animation);
