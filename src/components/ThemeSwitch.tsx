import { useKeyHints } from '../key-hints.ts';
import { useSession } from '../session.ts';
import { silentShortcut } from '../shortcuts.ts';
import { switchTheme, useTheme } from '../theme.ts';

const SUN =
  'M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4';
const MOON = 'M20 14.2A8.4 8.4 0 019.8 4a8.4 8.4 0 1010.2 10.2z';

/** A short track with a sun and a moon. The knob lies under the one that is on. */
export function ThemeSwitch() {
  const isNight = useTheme((theme) => theme.isNight);
  // In a project, the D marks it as done
  const hasKey = useSession((session) => session.view !== 'project');
  const isKeyShown = useKeyHints() && hasKey;
  return (
    <button
      type="button"
      className="theme-switch"
      role="switch"
      aria-checked={isNight}
      aria-label="Night mode"
      title={`Night mode${isKeyShown ? ' (D)' : ''}`}
      onClick={switchTheme}
      {...(hasKey ? silentShortcut('D') : {})}
    >
      <span className="theme-track">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" />
          <path d={SUN} />
        </svg>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={MOON} />
        </svg>
      </span>
    </button>
  );
}
