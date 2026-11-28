import React from 'react';
import { Brand } from './Brand';
import { HistoryIcon } from './Icons';

export function Header({ language, onToggleLanguage, onOpenHistory, historyCount }) {
  const isHi = language === 'hi';

  return (
    <header className="app-header glass-panel">
      <Brand language={language} />

      <div className="header-actions">
        <button
          className="lang-toggle"
          onClick={onToggleLanguage}
          title={isHi ? "Switch to English" : "हिन्दी में बदलें"}
        >
          <span>{isHi ? "English" : "हिन्दी"}</span>
        </button>

        <button
          className="icon-btn"
          onClick={onOpenHistory}
          title={isHi ? "इतिहास देखें" : "View History"}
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
