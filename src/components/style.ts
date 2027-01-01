import type { CSSProperties } from 'react';

/** --c is the colour of one icon, line or label (styles/animation.css). */
export const withColor = (color: string) => ({ '--c': color }) as CSSProperties;

export const classes = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');
