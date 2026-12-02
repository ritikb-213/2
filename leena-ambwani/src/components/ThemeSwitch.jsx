import { Ico } from './icons';
import { faMoon, faSun } from './icons';
import { useTheme } from '../lib/theme';

/**
 * Compact floating side sticky bar for switching between Light and Dark themes.
 */
export default function ThemeSwitch() {
  const { theme, setTheme } = useTheme();

  return (
    <aside className="theme-dock" aria-label="Color theme">
      <button
        type="button"
        className={`theme-dock__btn ${theme === 'light' ? 'is-active' : ''}`}
        onClick={() => setTheme('light')}
        aria-pressed={theme === 'light'}
        aria-label="Light mode"
        title="Light mode"
      >
        <Ico icon={faSun} />
      </button>
      <button
        type="button"
        className={`theme-dock__btn ${theme === 'dark' ? 'is-active' : ''}`}
        onClick={() => setTheme('dark')}
        aria-pressed={theme === 'dark'}
        aria-label="Dark mode"
        title="Dark mode"
      >
        <Ico icon={faMoon} />
      </button>
    </aside>
  );
}
