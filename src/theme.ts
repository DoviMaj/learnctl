// Day or night. Until someone chooses, it follows the device.
import { create } from 'zustand';
import { readSaved, writeSaved } from './saved.ts';

const THEME_KEY = 'learnctl-theme';
type Theme = 'light' | 'dark';
const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark';

const DEVICE_AT_NIGHT = matchMedia('(prefers-color-scheme: dark)');
export const useTheme = create(() => ({ isNight: DEVICE_AT_NIGHT.matches }));

function showTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  useTheme.setState({ isNight: theme === 'dark' });
}

export function showSavedTheme() {
  const saved = readSaved(THEME_KEY);
  if (isTheme(saved)) showTheme(saved);
  DEVICE_AT_NIGHT.addEventListener('change', ({ matches }) => {
    const isChosen = document.documentElement.dataset.theme !== undefined;
    if (!isChosen) useTheme.setState({ isNight: matches });
  });
}

export function switchTheme() {
  const theme: Theme = useTheme.getState().isNight ? 'light' : 'dark';
  showTheme(theme);
  writeSaved(THEME_KEY, theme);
}
