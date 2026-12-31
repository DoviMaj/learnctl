import { useSession } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { switchTheme } from '../theme.ts';

export function ThemeButton() {
  // There, the D marks the project as done
  const hasKey = useSession((session) => session.view !== 'project');
  return (
    <button type="button" className="theme-button" onClick={switchTheme} {...(hasKey ? shortcut('D') : {})}>
      Day or night
    </button>
  );
}
