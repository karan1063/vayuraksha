import React from 'react';
import { MaskIcon } from './Icons';

export function MaskGuideCard({ maskGuide, language }) {
  if (!maskGuide) return null;

  const isHi = language === 'hi';
  const rec = maskGuide.recommended;
  const isRecommended = typeof rec === 'boolean' ? rec : (rec && !rec.toLowerCase().includes('not'));

  return (
    <div className="mask-guide-card glass-panel">
      <div className="mask-icon-box">
        <MaskIcon size={28} />
      </div>
      <div className="mask-content">
        <h4>
          <span>{isHi ? "मास्क और श्वास सुरक्षा निर्देशिका" : "Respiratory Mask Advisory"}</span>
          <span className="mask-recommendation-badge">
            {typeof rec === 'boolean'
              ? (rec ? (isHi ? "अनुशंसित" : "Recommended") : (isHi ? "वैकल्पिक" : "Optional"))
              : rec}
          </span>
        </h4>
        <div className="mask-why">
          {maskGuide.why}
        </div>
      </div>
    </div>
  );
}
