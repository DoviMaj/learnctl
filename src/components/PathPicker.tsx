import { PATHS } from '../content/index.ts';
import { useProgress } from '../progress/progress.ts';
import { choosePath, useSession } from '../session.ts';
import { shortcut } from '../shortcuts.ts';

export function PathPicker() {
  const path = useProgress((progress) => progress.path);
  // Elsewhere the numbers belong to the answers
  const hasKeys = useSession((session) => session.view === 'start');
  return (
    <div className="path-picker" role="group" aria-label="Choose a path">
      {PATHS.map(({ name }, index) => (
        <button
          key={name}
          type="button"
          aria-pressed={index === path}
          onClick={() => choosePath(index)}
          {...(hasKeys ? shortcut(String(index + 1)) : {})}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
