import { lookOf } from '../content/icons.ts';
import { withColor } from './style.ts';

export function IconTile({ label }: { label: string }) {
  const { color, shape, isPerson } = lookOf(label);
  return (
    <em className={`icon-tile ${isPerson ? 'is-person' : ''}`} style={withColor(color)} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={shape} />
      </svg>
    </em>
  );
}
