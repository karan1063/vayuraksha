import React from 'react';
import { ShieldAlertIcon } from './Icons';

export function RiskBanner({ advice, language }) {
  if (!advice || !advice.risk_summary) return null;

  const isHazardous = advice.risk_level === 'hazardous' || advice.risk_level === 'very_unhealthy';
  const isHi = language === 'hi';

  return (
    <div className={`risk-summary-card glass-panel ${isHazardous ? 'hazardous' : ''}`}>
      <div className="risk-icon-wrap">
        <ShieldAlertIcon size={26} />
      </div>
      <div className="risk-text-wrap">
        <h3>{isHi ? "जोखिम विश्लेषण" : "Targeted Risk Assessment"}</h3>
        <p>{advice.risk_summary}</p>
      </div>
    </div>
  );
}
