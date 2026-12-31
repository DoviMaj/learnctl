// The signs on the buttons that play something. For an animation, wide screens show words instead (styles/lesson.css).
const SHAPES = {
  back: 'M17 5L8 12L17 19ZM6 5V19',
  play: 'M7 4.5L19 12L7 19.5Z',
  pause: 'M8 5V19M16 5V19',
  stop: 'M6.5 6.5H17.5V17.5H6.5Z',
  again: 'M5 12A7 7 0 1 0 7.5 6.6M8 2.5V7H12.5',
  step: 'M7 5L16 12L7 19ZM18 5V19',
};
const FILLED = new Set(['back', 'play', 'stop', 'step']);

export const PlayerIcon = ({ name }: { name: keyof typeof SHAPES }) => (
  <svg className={FILLED.has(name) ? 'player-icon is-filled' : 'player-icon'} viewBox="0 0 24 24" aria-hidden="true">
    <path d={SHAPES[name]} />
  </svg>
);
