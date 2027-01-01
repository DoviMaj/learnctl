// The bar at the bottom of a lesson. The buttons of its animation go in there too, so that the thumb reaches them.
import { createContext, useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** The place for the buttons of an animation. null: there is none on this screen, so they stay with the animation. */
export const PlayerPlace = createContext<HTMLElement | null>(null);

export function InBottomBar({ children }: { children: ReactNode }) {
  const place = useContext(PlayerPlace);
  return place ? createPortal(children, place) : children;
}
