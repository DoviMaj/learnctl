// How far you are, in the middle of the bar on top: one piece for each page of a lesson, or a single one for a quiz.
import { classes } from './style.ts';

const widthOf = (share: number) => ({ width: `${100 * share}%` });

interface ProgressPartProps {
  label: string;
  /** From 0 to 1. */
  share: number;
}
export const ProgressPart = ({ label, share }: ProgressPartProps) => (
  <div
    className="progress-track"
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(100 * share)}
  >
    <i style={widthOf(share)} />
  </div>
);

interface ProgressPagesProps {
  page: number;
  count: number;
  onOpen: (page: number) => void;
}
/** Pages start at 0. Every page up to the open one is filled, and each piece opens its page. */
export function ProgressPages({ page, count, onOpen }: ProgressPagesProps) {
  return (
    <div className="progress-track" role="group" aria-label="Pages of this lesson">
      {Array.from({ length: count }, (_, place) => {
        const share = place <= page ? 1 : 0;
        return (
          <button
            key={place}
            className={classes('progress-piece', place === page && 'is-open')}
            type="button"
            aria-label={`Page ${place + 1}`}
            aria-current={place === page ? 'step' : undefined}
            title={`Page ${place + 1}`}
            onClick={() => onOpen(place)}
          >
            <span>
              <i style={widthOf(share)} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
