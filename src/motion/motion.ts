export const hasReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const scrollBehavior = (): ScrollBehavior => (hasReducedMotion() ? 'auto' : 'smooth');

export const SOFT_LANDING = 'cubic-bezier(.22,1,.36,1)';

export function animate(element: Element | null | undefined, keyframes: Keyframe[], durationMs = 400, delayMs = 0) {
  if (!element || hasReducedMotion()) return;
  element.animate(keyframes, { duration: durationMs, delay: delayMs, easing: SOFT_LANDING, fill: 'backwards' });
}
