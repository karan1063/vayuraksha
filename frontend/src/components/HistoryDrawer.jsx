import React from 'react';
import { XIcon, HistoryIcon } from './Icons';
import { getAqiBand, formatTimeAgo } from '../utils/aqiUtils';

export function HistoryDrawer({ isOpen, onClose, history = [], onSelectEntry, language }) {
  if (!isOpen) return null;

  const isHi = language === 'hi';

  return (
    <div className="history-drawer-overlay" onClick={onClose}>
      <div className="history-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="history-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <HistoryIcon size={20} style={{ color: 'var(--accent-color)' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              {isHi ? "हालिया योजना इतिहास" : "Recent Advice History"}
            </h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <XIcon size={20} />
          </button>
        </div>

        {history.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-dim)' }}>
            <HistoryIcon size={40} style={{ margin: '0 auto 1rem auto', opacity: 0.3 }} />
            <p>{isHi ? "अभी तक कोई इतिहास रिकॉर्ड नहीं है।" : "No previous advice records on this device."}</p>
          </div>
        ) : (
          <div className="history-list">
            {history.map((entry, idx) => {
              const band = getAqiBand(entry.aqi);
              const timeAgo = formatTimeAgo(entry.timestamp, language);
              return (
                <div
                  key={idx}
                  className="history-item"
                  onClick={() => {
                    onSelectEntry(entry);
                    onClose();
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="history-item-top">
                    <span className="history-station">{entry.station || "Station"}</span>
                    <span
                      className="history-aqi-pill"
                      style={{
                        backgroundColor: band.bgColor,
                        color: band.color,
                        border: `1px solid ${band.borderColor}`
                      }}
                    >
                      AQI {entry.aqi}
                    </span>
                  </div>
                  <div className="history-meta">
                    <span>{entry.persona?.replace('_', ' ')}</span>
                    <span>{timeAgo}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
