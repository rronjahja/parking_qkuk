import { useApp } from '../store';
import type { AppMode } from '../store/uiSlice';
import { LedCounter } from './LedCounter';
import { T } from '../i18n/sq';

const MODES: Array<{ id: AppMode; label: string }> = [
  { id: 'visitor', label: T.tabVisitor },
  { id: 'monitor', label: T.tabMonitor },
  { id: 'designer', label: T.tabDesigner },
];

export function TopBar() {
  const mode = useApp((s) => s.mode);
  const setMode = useApp((s) => s.setMode);
  const theme = useApp((s) => s.theme);
  const toggleTheme = useApp((s) => s.toggleTheme);
  const wsConnected = useApp((s) => s.wsConnected);

  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark">P</div>
        <div>
          <div className="brand-title">{T.brandTitle}</div>
          <div className="brand-sub">{T.brandSub}</div>
        </div>
      </div>
      <LedCounter />
      <nav className="mode-tabs" aria-label="Modaliteti">
        {MODES.map((m) => (
          <button
            key={m.id}
            className={`mode-tab ${mode === m.id ? 'active' : ''}`}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </nav>
      <button
        className="mode-tab theme-toggle"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? T.themeToLight : T.themeToDark}
        title={theme === 'dark' ? T.themeToLight : T.themeToDark}
      >
        {theme === 'dark' ? '☀' : '☾'}
      </button>
      <span
        className={`ws-dot ${wsConnected ? 'up' : ''}`}
        title={wsConnected ? T.wsOn : T.wsOff}
      />
    </header>
  );
}
