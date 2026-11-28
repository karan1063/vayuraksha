import React, { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from './Icons';

export function RecommendationCard({ item, index, defaultOpen = false, language }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const isHi = language === 'hi';

  return (
    <div
      className="rec-card glass-panel"
      onClick={() => setIsOpen(!isOpen)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsOpen(!isOpen); }}
    >
      <div className="rec-card-header">
        <div className="rec-title-wrap">
          <div className="rec-index-badge">{index + 1}</div>
          <div className="rec-title">{item.title}</div>
        </div>
        <div>
          {isOpen ? <ChevronUpIcon size={20} /> : <ChevronDownIcon size={20} />}
        </div>
      </div>

      {isOpen && (
        <div className="rec-body" onClick={(e) => e.stopPropagation()}>
          {/* Action text */}
          <div className="rec-action-text">
            <strong>{isHi ? "कार्यवाही: " : "Action: "}</strong>
            {item.action}
          </div>

          {/* Why block citing live metrics & WHO guideline */}
          <div className="rec-highlight-block block-why">
            <strong>{isHi ? "यह क्यों जरूरी है (डेटा संदर्भ)" : "Why This Matters (Live Data & WHO Context)"}</strong>
            <div>{item.why}</div>
          </div>

          {/* Impact block */}
          <div className="rec-highlight-block block-impact">
            <strong>{isHi ? "प्रमाणित प्रभाव / लाभ" : "Quantified Outcome & Health Impact"}</strong>
            <div>{item.impact}</div>
          </div>
        </div>
      )}
    </div>
  );
}
