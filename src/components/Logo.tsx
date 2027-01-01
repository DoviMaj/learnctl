import { Box } from '../drawing/shapes.tsx';

/** Four blocks of the town. public/icon.svg shows the same. */
export const Logo = () => (
  <span className="logo">
    <svg viewBox="-49 -51 100 100" aria-hidden="true">
      <g className="is-on blue">
        <Box x={0} y={0} width={1} depth={1} height={1} />
        <Box x={1.2} y={0} width={1} depth={1} height={1.9} />
        <Box x={0} y={1.2} width={1} depth={1} height={0.5} />
        <Box x={1.2} y={1.2} width={1} depth={1} height={1} />
      </g>
    </svg>
    learnctl
  </span>
);
