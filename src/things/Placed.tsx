// Puts a thing somewhere. All things of things.tsx are drawn around 0, 0 on the ground, so that they fit any scene.
import type { ReactNode } from 'react';
import { toScreen, type Point } from '../drawing/projection.ts';

interface PlacedProps {
  at: Point;
  size?: number;
  children: ReactNode;
}
export function Placed({ at, size = 1, children }: PlacedProps) {
  const { left, top } = toScreen(at);
  return <g transform={`translate(${left} ${top}) scale(${size})`}>{children}</g>;
}
