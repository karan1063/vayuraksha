import React, { useState, useEffect, useMemo, Component } from 'react';
import './advice-cards-v2.css';
import { AdviceTabs } from './AdviceTabs';
import { MaskGuideCard } from './MaskGuideCard';

/**
 * Timeline comparison helper:
 * Parses a "when" window (e.g. "11:30 AM - 4 PM" or "2-4 PM"),
 * averages real PM2.5 values in that window from timelineHourly,
 * compares against morning 7 AM or peak hour, and returns:
 * "PM2.5 ~34 in this window vs ~58 at 7 AM (modelled)"
 * Returns null if data is missing or cannot be computed.
 */
export function getTimelineComparison(whenStr, timelineHourly) {
  if (!whenStr || !Array.isArray(timelineHourly) || timelineHourly.length === 0) {
    return null;
  }

  try {
    // Regex matching e.g. "11:30 AM - 4 PM" or "2-4 PM" or "2:00 PM to 5:00 PM"
    const match = whenStr.match(/(\d{1,2})(?::\d{2})?\s*(AM|PM)?\s*(?:-|–|to)\s*(\d{1,2})(?::\d{2})?\s*(AM|PM)/i);
    if (!match) return null;

    let startH = parseInt(match[1], 10);
    const startAmPm = match[2] ? match[2].toUpperCase() : match[4].toUpperCase();
    let endH = parseInt(match[3], 10);
    const endAmPm = match[4].toUpperCase();

    if (startAmPm === 'PM' && startH < 12) startH += 12;
    if (startAmPm === 'AM' && startH === 12) startH = 0;
    if (endAmPm === 'PM' && endH < 12) endH += 12;
    if (endAmPm === 'AM' && endH === 12) endH = 0;

    // Filter timeline hourly values in this window
    const windowItems = timelineHourly.filter(
      h => h.hour_ist >= startH && h.hour_ist <= endH && h.pm25 !== null && h.pm25 !== undefined
    );
    if (windowItems.length === 0) return null;

    const avgPm25 = Math.round(
      windowItems.reduce((sum, h) => sum + Number(h.pm25), 0) / windowItems.length
    );

    // Reference comparison: 7 AM morning rush hour or hour with max PM2.5
    const ref7am = timelineHourly.find(h => h.hour_ist === 7 && h.pm25 !== null && h.pm25 !== undefined);
    let refLabel = '7 AM';
    let refVal = ref7am ? Math.round(ref7am.pm25) : null;

    if (refVal === null) {
      const maxItem = timelineHourly
        .filter(h => h.pm25 !== null && h.pm25 !== undefined)
        .sort((a, b) => Number(b.pm25) - Number(a.pm25))[0];
      if (maxItem) {
        refLabel = maxItem.hour_ist === 0 ? '12 AM' : maxItem.hour_ist < 12 ? `${maxItem.hour_ist} AM` : `${maxItem.hour_ist - 12} PM`;
        refVal = Math.round(maxItem.pm25);
      }
    }

    if (refVal !== null && Math.abs(avgPm25 - refVal) >= 3) {
      return `PM2.5 ~${avgPm25} in this window vs ~${refVal} at ${refLabel} (modelled)`;
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Returns icon symbol/emoji for item
 */
function getIconComponent(iconName, index) {
  const map = {
    clock: '⏰',
    bus: '🚌',
    home: '🏠',
    wind: '💨',
    filter: '🛡️',
    plant: '🌿',
    mask: '😷',
    sun: '☀️',
    leaf: '🍃'
  };
  if (iconName && map[iconName.toLowerCase()]) {
    return map[iconName.toLowerCase()];
  }
  const defaultList = ['⏰', '🛡️', '🚌', '🏠', '💨', '🌿'];
  return defaultList[index % defaultList.length];
}

class AdviceCardsV2ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.warn("AdviceCardsV2 render error, falling back to original cards:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <>
          <AdviceTabs advice={this.props.advice} language={this.props.language} />
          {this.props.advice?.mask_guide && (
            <MaskGuideCard maskGuide={this.props.advice.mask_guide} language={this.props.language} />
          )}
        </>
      );
    }
    return this.props.children;
  }
}

export function AdviceCardsV2Inner({
  advice,
  aqiData,
  persona,
  language,
  city,
  coords
}) {
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState('routine');
  const [plannedActions, setPlannedActions] = useState(() => new Set());
  const [timelineHourly, setTimelineHourly] = useState(null);

  // Reset planned checkboxes on location change
  const locKey = `${city || ''}-${coords?.lat || ''}-${coords?.lng || ''}`;
  useEffect(() => {
    setPlannedActions(new Set());
  }, [locKey]);

  // Fetch /api/timeline independently to power real "when" comparisons
  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    let q = '';
    if (coords?.lat !== null && coords?.lat !== undefined && coords?.lng !== null && coords?.lng !== undefined) {
      q = `lat=${coords.lat}&lng=${coords.lng}`;
    } else if (city) {
      q = `city=${encodeURIComponent(city)}`;
    } else {
      q = `city=Bhopal`;
    }

    fetch(`${apiUrl}/api/timeline?${q}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && Array.isArray(data.hourly)) {
          setTimelineHourly(data.hourly);
        }
      })
      .catch(() => {});
  }, [locKey]);

  if (!advice) return null;

  const routineItems = advice.daily_routine || [];
  const indoorItems = advice.indoor_air || [];
  const sustainableItems = advice.sustainable_alternatives || [];
  const totalActionsCount = routineItems.length + indoorItems.length + sustainableItems.length;

  const activeItems = activeTab === 'routine'
    ? routineItems
    : activeTab === 'indoor'
    ? indoorItems
    : sustainableItems;

  const toggleAction = (actionKey) => {
    setPlannedActions(prev => {
      const next = new Set(prev);
      if (next.has(actionKey)) {
        next.delete(actionKey);
      } else {
        next.add(actionKey);
      }
      return next;
    });
  };

  // Live AQI state data chips
  const pm25Val = aqiData?.pm25 !== null && aqiData?.pm25 !== undefined ? Number(aqiData.pm25) : null;
  const whoRatio = pm25Val !== null ? (pm25Val / 15.0).toFixed(1) : null;
  const domPollutant = aqiData?.dominant_pollutant ? aqiData.dominant_pollutant.toUpperCase() : null;

  // Mask Advisory determination
  const maskGuide = advice.mask_guide;
  let maskTier = 'teal'; // teal = optional, amber = recommended, red = N95 strongly recommended
  if (maskGuide) {
    const recStr = String(maskGuide.recommended || '').toLowerCase();
    if (recStr.includes('n95') || recStr.includes('required') || recStr.includes('अनिवार्य') || recStr.includes('ffp2')) {
      maskTier = 'red';
    } else if (recStr.includes('recommend') || recStr.includes('अनुशंसित')) {
      maskTier = 'amber';
    } else {
      maskTier = 'teal';
    }
  }

  const personaLabelMap = {
    daily_commuter: isHi ? 'दैनिक यात्री' : 'Daily Commuter',
    outdoor_worker: isHi ? 'फील्ड वर्कर' : 'Outdoor Worker',
    parent: isHi ? 'अभिभावक व बच्चे' : 'Parent with Kids',
    senior_citizen: isHi ? 'वरिष्ठ नागरिक' : 'Senior Citizen',
    fitness_enthusiast: isHi ? 'फिटनेस प्रेमी' : 'Fitness Enthusiast'
  };
  const displayPersona = personaLabelMap[persona] || persona;

  return (
    <div className="ac2-wrapper" aria-label="Actionable Air Quality Recommendations">
      {/* Top Bar above Tabs: Progress & Persona */}
      <div className="ac2-top-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          {advice.advice_source === 'ai' && (
            <span className="ac2-provenance-tag">
              ✨ {isHi ? "लाइव AQI द्वारा AI-जनरेटेड" : "AI-generated using live AQI data"}
            </span>
          )}
          <span className="ac2-persona-badge">
            {isHi ? `${displayPersona} के लिए व्यक्तिगत` : `Personalized for: ${displayPersona}`}
          </span>
        </div>

        <div className="ac2-meta-pills">
          <span className="ac2-progress-badge">
            {isHi
              ? `${totalActionsCount} में से ${plannedActions.size} कार्य नियोजित`
              : `${plannedActions.size} of ${totalActionsCount} actions planned`}
          </span>
        </div>
      </div>

      {/* Tabs navigation with Neutral Teal Badges */}
      <div className="tabs-nav" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'routine'}
          className={`tab-btn ${activeTab === 'routine' ? 'active' : ''}`}
          onClick={() => setActiveTab('routine')}
        >
          <span>{isHi ? "दैनिक दिनचर्या और आवागमन" : "Low-Emission Daily Routine"}</span>
          <span className="ac2-tab-count">{routineItems.length}</span>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'indoor'}
          className={`tab-btn ${activeTab === 'indoor' ? 'active' : ''}`}
          onClick={() => setActiveTab('indoor')}
        >
          <span>{isHi ? "घरेलू वायु सुरक्षा (इनडोर हैक्स)" : "Indoor Air Hacks"}</span>
          <span className="ac2-tab-count">{indoorItems.length}</span>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'sustainable'}
          className={`tab-btn ${activeTab === 'sustainable' ? 'active' : ''}`}
          onClick={() => setActiveTab('sustainable')}
        >
          <span>{isHi ? "टिकाऊ पर्यावरण विकल्प" : "Sustainable Alternatives"}</span>
          <span className="ac2-tab-count">{sustainableItems.length}</span>
        </button>
      </div>

      {/* 3-Column Recommendations Grid (Option A, horizontal) */}
      <div className="ac2-grid" role="tabpanel">
        {activeItems.map((item, idx) => {
          const actionKey = `${activeTab}-${idx}-${item.title}`;
          const isPlanned = plannedActions.has(actionKey);
          const iconSymbol = getIconComponent(item.icon, idx);

          // Impact level determination (low / medium / high, default medium)
          const rawLvl = (item.impact_level || 'medium').toLowerCase();
          const impactLevel = ['low', 'medium', 'high'].includes(rawLvl) ? rawLvl : 'medium';

          // Real timeline comparison if "when" window is present
          const timelineComparison = getTimelineComparison(item.when, timelineHourly);

          return (
            <div key={actionKey} className="ac2-card glass-panel">
              <div className="ac2-card-body">
                {/* Header: Icon, Title & Start Here badge */}
                <div className="ac2-card-header">
                  <div className="ac2-icon-title-wrap">
                    <span className="ac2-card-icon" aria-hidden="true">{iconSymbol}</span>
                    <h3 className="ac2-card-title">{item.title}</h3>
                  </div>
                  {idx === 0 && (
                    <span className="ac2-start-badge">
                      {isHi ? "यहाँ से शुरू करें" : "Start here"}
                    </span>
                  )}
                </div>

                {/* "When" Timing Chip (if present) */}
                {item.when && (
                  <div className="ac2-when-chip">
                    <span>⏰</span>
                    <span>{item.when}</span>
                  </div>
                )}

                {/* Bullet Points with Bold Letters */}
                <ul className="ac2-bullet-list">
                  {/* Bullet 1: ACTION */}
                  <li className="ac2-bullet-item ac2-bullet-action">
                    <span className="ac2-bullet-dot" aria-hidden="true">•</span>
                    <div className="ac2-bullet-body">
                      <div>
                        <strong className="ac2-bullet-label">{isHi ? "कार्यवाही (Action):" : "Action:"}</strong>{' '}
                        <span className="ac2-bullet-text">{item.action}</span>
                      </div>
                    </div>
                  </li>

                  {/* Bullet 2: WHY + live data chips */}
                  <li className="ac2-bullet-item ac2-bullet-why">
                    <span className="ac2-bullet-dot" aria-hidden="true">•</span>
                    <div className="ac2-bullet-body">
                      <div>
                        <strong className="ac2-bullet-label">{isHi ? "डेटा व कारण (Why):" : "Why:"}</strong>{' '}
                        <span className="ac2-bullet-text">{item.why}</span>
                      </div>
                      <div className="ac2-chips-row">
                        {pm25Val !== null && (
                          <span className="ac2-data-chip">PM2.5 {pm25Val} µg/m³</span>
                        )}
                        {whoRatio !== null && (
                          <span className="ac2-data-chip">{whoRatio}x WHO</span>
                        )}
                        {domPollutant && (
                          <span className="ac2-data-chip">Dominant: {domPollutant}</span>
                        )}
                      </div>
                    </div>
                  </li>

                  {/* Bullet 3: IMPACT + 3-segment meter */}
                  <li className="ac2-bullet-item ac2-bullet-impact">
                    <span className="ac2-bullet-dot" aria-hidden="true">•</span>
                    <div className="ac2-bullet-body">
                      <div className="ac2-impact-header">
                        <strong className="ac2-bullet-label">{isHi ? "स्वास्थ्य प्रभाव (Impact):" : "Impact:"}</strong>
                        <div className="ac2-impact-meter" aria-label={`Impact level: ${impactLevel}`}>
                          <span className="ac2-meter-label">{impactLevel}</span>
                          <span className={`ac2-meter-seg active`} />
                          <span className={`ac2-meter-seg ${impactLevel === 'medium' || impactLevel === 'high' ? 'active' : ''}`} />
                          <span className={`ac2-meter-seg ${impactLevel === 'high' ? 'active high' : ''}`} />
                        </div>
                      </div>
                      <span className="ac2-bullet-text">{item.impact}</span>
                      {timelineComparison && (
                        <div className="ac2-timeline-comp">
                          📊 {timelineComparison}
                        </div>
                      )}
                    </div>
                  </li>
                </ul>
              </div>

              {/* Card Footer: "I'll do this" Checkbox (44px touch target) */}
              <div className="ac2-card-footer">
                <label className="ac2-checkbox-label">
                  <input
                    type="checkbox"
                    className="ac2-checkbox-input"
                    checked={isPlanned}
                    onChange={() => toggleAction(actionKey)}
                  />
                  <span className={isPlanned ? "ac2-checkbox-checked" : ""}>
                    {isPlanned
                      ? (isHi ? "✓ योजना में शामिल" : "✓ Planned to do this")
                      : (isHi ? "मैं यह करूँगा/करूँगी" : "I'll do this")}
                  </span>
                </label>
              </div>
            </div>
          );
        })}
      </div>

      {/* MASK ADVISORY: Slim Full-Width Strip under the cards */}
      {maskGuide && (
        <div className="ac2-mask-strip glass-panel">
          <div className="ac2-mask-left">
            <span style={{ fontSize: '1.25rem' }}>😷</span>
            <span className={`ac2-mask-badge ${maskTier}`}>
              {maskGuide.recommended}
            </span>
          </div>
          <div className="ac2-mask-text">
            {maskGuide.why}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdviceCardsV2(props) {
  const isCardsV2Enabled = import.meta.env.VITE_FEATURE_CARDS_V2 === 'true' || import.meta.env.VITE_FEATURE_CARDS_V2 === true;

  // Fallback to old cards if feature flag is false
  if (!isCardsV2Enabled) {
    return (
      <>
        <AdviceTabs advice={props.advice} language={props.language} />
        {props.advice?.mask_guide && (
          <MaskGuideCard maskGuide={props.advice.mask_guide} language={props.language} />
        )}
      </>
    );
  }

  return (
    <AdviceCardsV2ErrorBoundary advice={props.advice} language={props.language}>
      <AdviceCardsV2Inner {...props} />
    </AdviceCardsV2ErrorBoundary>
  );
}
