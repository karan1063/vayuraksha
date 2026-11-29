import React from 'react';
import { Brand } from './Brand';
import { HistoryIcon, SunIcon, MoonIcon } from './Icons';

export function Header({
  language,
  onSetLanguage,
  theme = 'light',
  onToggleTheme,
  onOpenHistory,
  historyCount
}) {
  const isHi = language === 'hi';
  const isDark = theme === 'dark';

  return (
    <header className="app-header glass-panel">
      <Brand language={language} />

      <div className="header-actions">
        {/* Segmented EN | हिन्दी Language Toggle */}
        <div className="lang-segmented-control" role="radiogroup" aria-label="Language selection">
          <button
            type="button"
            role="radio"
            aria-checked={!isHi}
            className={`lang-segment-btn ${!isHi ? 'active' : ''}`}
            onClick={() => onSetLanguage('en')}
          >
            EN
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={isHi}
            className={`lang-segment-btn ${isHi ? 'active' : ''}`}
            onClick={() => onSetLanguage('hi')}
          >
            हिन्दी
          </button>
        </div>

        {/* Theme Dark / Light Toggle */}
        <button
          type="button"
          className="icon-btn theme-toggle-btn"
          onClick={onToggleTheme}
          aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
        </button>

        {/* History Drawer Trigger */}
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenHistory}
          title={isHi ? "इतिहास देखें" : "View History"}
          aria-label={isHi ? "इतिहास देखें" : "View History"}
        >
          <HistoryIcon size={18} />
          {historyCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-3px',
              right: '-3px',
              background: 'var(--rose-strong)',
              color: '#ffffff',
              fontSize: '10px',
              fontWeight: 800,
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {historyCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
