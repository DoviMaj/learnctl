// Day or night. Until someone chooses, it follows the device.
import { readSaved, writeSaved } from './saved.ts';

const THEME_KEY = 'learnctl-theme';
type Theme = 'light' | 'dark';
const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark';

export function showSavedTheme() {
  const saved = readSaved(THEME_KEY);
  if (isTheme(saved)) document.documentElement.dataset.theme = saved;
}

export function switchTheme() {
  const { dataset } = document.documentElement;
  const isDark = dataset.theme ? dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const theme: Theme = isDark ? 'light' : 'dark';
  dataset.theme = theme;
  writeSaved(THEME_KEY, theme);
}
