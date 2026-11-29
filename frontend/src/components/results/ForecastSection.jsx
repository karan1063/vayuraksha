import React, { useState } from 'react';
import { translate } from '../../utils/i18n';
import { AlertTriangleIcon, CheckCircleIcon, SparklesIcon } from '../Icons';
import { getIndianAqiTier } from '../../services/dataAdapter';

export function ForecastSection({
  forecast,
  persona,
  language
}) {
  const [activeTab, setActiveTab] = useState('24h');
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const isHi = language === 'hi';
  const t = (k, p) => translate(language, k, p);

  if (!forecast) return null;

  const { hourly = [], threeDays = [], cleanestWindow, worstWindow, isEstimated } = forecast;

  // Hourly variation analysis
  const hourlyVals = hourly.map(h => Number(h.aqi) || 0);
  const minHourly = hourlyVals.length > 0 ? Math.min(...hourlyVals) : 0;
  const maxHourly = hourlyVals.length > 0 ? Math.max(...hourlyVals) : 0;
  const avgHourly = hourlyVals.length > 0 ? Math.round(hourlyVals.reduce((a, b) => a + b, 0) / hourlyVals.length) : 0;
  const hourlyRange = maxHourly - minHourly;
  const isFlatHourly = avgHourly > 0 && hourlyRange < (0.10 * avgHourly);

  // 3-Day variation analysis
  const sortedDays = [...threeDays].sort((a, b) => a.avgAqi - b.avgAqi);
  const bestDay = sortedDays[0];
  const worstDay = sortedDays[sortedDays.length - 1];
  const isFlat3Days = bestDay && worstDay && (worstDay.avgAqi - bestDay.avgAqi < Math.max(8, bestDay.avgAqi * 0.06));

  const currentCategory = getIndianAqiTier(avgHourly);
  const currentCategoryLabel = isHi ? currentCategory.labelHi : currentCategory.labelEn;

  // Safe AQI number formatter (no "AQI -" or "AQI ~" ever)
  const formatAqiVal = (val) => {
    if (val !== null && val !== undefined && !isNaN(val) && Number(val) > 0) {
      return ` (AQI ${Math.round(Number(val))})`;
    }
    return '';
  };

  // Persona-specific routine insights based on forecast windows
  const getPersonaRecommendation = () => {
    const best = cleanestWindow?.label || '12 PM - 2 PM';
    const worst = worstWindow?.label || '6 AM - 8 AM';

    if (isFlatHourly) {
      return isHi
        ? `दिन भर प्रदूषण स्तर स्थिर (${currentCategoryLabel}) रहेगा। दिन भर बाहर शारीरिक परिश्रम सीमित रखें।`
        : `Air quality remains steady in ${currentCategoryLabel} range all day. Maintain protective measures throughout.`;
    }

    switch (persona) {
      case 'student':
        return isHi
          ? `खेलकूद व कैंपस आवागमन के लिए सुरक्षित समय: ${best}। ${worst} के दौरान बाहर न दौड़ें।`
          : `Best window for campus commute & sports: ${best}. Limit exposure during ${worst}.`;
      case 'daily_commuter':
        return isHi
          ? `न्यूनतम स्मॉग वाला यात्रा समय: ${best}। ${worst} के दौरान खिड़कियाँ बंद रखें और N95 लगाएं।`
          : `Least-polluted transit slot: ${best}. Heavy smog expected during ${worst} (keep windows sealed).`;
      case 'family_with_toddlers':
        return isHi
          ? `बच्चों के पार्क में खेलने का सुरक्षित समय: ${best}। ${worst} के दौरान खिड़कियाँ बंद रखें।`
          : `Safe outdoor play & stroller time: ${best}. Keep nursery sealed during ${worst}.`;
      case 'elderly_at_home':
        return isHi
          ? `हल्की सैर व कमरे के वेंटिलेशन का समय: ${best}। ${worst} के दौरान भोर की सैर टालें।`
          : `Safe walk & room aeration time: ${best}. Strictly avoid dawn walks during ${worst}.`;
      case 'outdoor_worker':
        return isHi
          ? `कम जोखिम वाला कार्य समय: ${best}। ${worst} के दौरान अनिवार्य रूप से N95 रेस्पिरेटर पहनें।`
          : `Heaviest-exposure hours (${worst}): wear tight N95 mask. Lighter exposure during ${best}.`;
      default:
        return isHi
          ? `बाहर जाने के लिए सबसे सुरक्षित समय: ${best} | स्मॉग से बचने का समय: ${worst}`
          : `Best outdoor window: ${best} | Avoid outdoor exertion during: ${worst}`;
    }
  };

  // Adaptive Y-Axis so small variations are clearly visible instead of flat lines
  const chartWidth = 720;
  const chartHeight = 220;
  const paddingLeft = 45;
  const paddingRight = 25;
  const paddingTop = 25;
  const paddingBottom = 40;
  const plotWidth = chartWidth - paddingLeft - paddingRight;
  const plotHeight = chartHeight - paddingTop - paddingBottom;

  const yPadding = Math.max(25, hourlyRange * 0.35);
  const minVal = Math.max(0, Math.floor((minHourly - yPadding) / 10) * 10);
  const maxVal = Math.max(minVal + 60, Math.ceil((maxHourly + yPadding) / 10) * 10);

  // Coordinate mapper
  const getX = (index) => paddingLeft + (index / (hourly.length - 1 || 1)) * plotWidth;
  const getY = (val) => paddingTop + plotHeight - ((val - minVal) / (maxVal - minVal)) * plotHeight;

  // Build SVG path
  const points = hourly.map((h, i) => `${getX(i)},${getY(h.aqi)}`).join(' ');
  const areaPath = hourly.length > 0
    ? `M ${getX(0)},${getY(hourly[0].aqi)} L ${points} L ${getX(hourly.length - 1)},${paddingTop + plotHeight} L ${getX(0)},${paddingTop + plotHeight} Z`
    : '';

  // Background AQI bands matching Indian NAQI scale within current y-range
  const bands = [
    { from: 0, to: 50, color: 'rgba(46, 158, 107, 0.08)' },
    { from: 50, to: 100, color: 'rgba(104, 187, 89, 0.08)' },
    { from: 100, to: 200, color: 'rgba(244, 180, 0, 0.07)' },
    { from: 200, to: 300, color: 'rgba(255, 126, 0, 0.08)' },
    { from: 300, to: 400, color: 'rgba(217, 56, 58, 0.09)' },
    { from: 400, to: 500, color: 'rgba(126, 0, 35, 0.1)' }
  ];

  // Grid tick numbers
  const yTicks = [];
  const step = Math.ceil((maxVal - minVal) / 4 / 10) * 10 || 50;
  for (let val = minVal; val <= maxVal; val += step) {
    yTicks.push(val);
  }

  return (
    <div className="results-card forecast-section">
      {/* Header with Title & Forecast Tabs */}
      <div className="forecast-header">
        <div className="forecast-title-group">
          <h3 className="section-subtitle">{t('forecast.title')}</h3>
          {isEstimated && (
            <span className="estimated-pill" title={t('forecast.estimatedNotice')}>
              ℹ️ {isHi ? "अनुमानित" : "Estimated"}
            </span>
          )}
        </div>

        <div className="forecast-tabs-group" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === '24h'}
            className={`forecast-tab-btn ${activeTab === '24h' ? 'active' : ''}`}
            onClick={() => setActiveTab('24h')}
          >
            {t('forecast.next24Hours')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === '3d'}
            className={`forecast-tab-btn ${activeTab === '3d' ? 'active' : ''}`}
            onClick={() => setActiveTab('3d')}
          >
            {t('forecast.threeDays')}
          </button>
        </div>
      </div>

      {/* Badges for 24-Hours Tab */}
      {activeTab === '24h' && (
        <>
          {isFlatHourly ? (
            <div className="flat-exposure-notice">
              ℹ️ {isHi
                ? `एक्यूआई पूरे दिन ${currentCategoryLabel} बना रहेगा। पूरे दिन सावधानी बरतें।`
                : `AQI stays ${currentCategoryLabel} all day. Limit exposure throughout.`}
            </div>
          ) : (
            <div className="exposure-windows-banner">
              {cleanestWindow && (
                <div className="window-badge best">
                  <CheckCircleIcon size={16} />
                  <span>
                    <strong>{isHi ? "सर्वश्रेष्ठ:" : "Best:"}</strong> {cleanestWindow.label}{formatAqiVal(cleanestWindow.avgAqi)}
                  </span>
                </div>
              )}
              {worstWindow && (
                <div className="window-badge avoid">
                  <AlertTriangleIcon size={16} />
                  <span>
                    <strong>{isHi ? "बचें:" : "Avoid:"}</strong> {worstWindow.label}{formatAqiVal(worstWindow.avgAqi)}
                  </span>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Badges for 3-Days Tab */}
      {activeTab === '3d' && (
        <>
          {isFlat3Days ? (
            <div className="flat-exposure-notice">
              ℹ️ {isHi
                ? `अगले 3 दिनों तक वायु गुणवत्ता स्थिर रहेगी।`
                : `Air quality remains steady over the next 3 days.`}
            </div>
          ) : (
            <div className="exposure-windows-banner">
              {bestDay && (
                <div className="window-badge best">
                  <CheckCircleIcon size={16} />
                  <span>
                    <strong>{isHi ? "सर्वश्रेष्ठ दिन:" : "Best day:"}</strong> {bestDay.dayLabel}{formatAqiVal(bestDay.avgAqi)}
                  </span>
                </div>
              )}
              {worstDay && (
                <div className="window-badge avoid">
                  <AlertTriangleIcon size={16} />
                  <span>
                    <strong>{isHi ? "सबसे प्रदूषित दिन:" : "Worst day:"}</strong> {worstDay.dayLabel}{formatAqiVal(worstDay.avgAqi)}
                  </span>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Tab 1: 24-Hour SVG Hourly Chart */}
      {activeTab === '24h' && (
        <div className="hourly-chart-container">
          <svg
            className="hourly-aqi-svg"
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="aqiAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--teal-deep)" stopOpacity="0.38" />
                <stop offset="100%" stopColor="var(--teal-deep)" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Background AQI Category Bands */}
            {bands.map((b, idx) => {
              if (b.to <= minVal || b.from >= maxVal) return null;
              const yTop = Math.max(paddingTop, getY(Math.min(b.to, maxVal)));
              const yBottom = Math.min(paddingTop + plotHeight, getY(Math.max(b.from, minVal)));
              const bandHeight = yBottom - yTop;
              if (bandHeight <= 0) return null;

              return (
                <rect
                  key={idx}
                  x={paddingLeft}
                  y={yTop}
                  width={plotWidth}
                  height={bandHeight}
                  fill={b.color}
                />
              );
            })}

            {/* Adaptive Horizontal Grid lines */}
            {yTicks.map((gridVal) => {
              const y = getY(gridVal);
              return (
                <g key={gridVal}>
                  <line
                    x1={paddingLeft}
                    y1={y}
                    x2={chartWidth - paddingRight}
                    y2={y}
                    stroke="var(--panel-border)"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <text
                    x={paddingLeft - 6}
                    y={y + 3}
                    textAnchor="end"
                    fill="var(--text-secondary)"
                    fontSize="10"
                    fontFamily="inherit"
                  >
                    {gridVal}
                  </text>
                </g>
              );
            })}

            {/* Filled Area Gradient */}
            <path d={areaPath} fill="url(#aqiAreaGradient)" />

            {/* Main AQI Trend Line */}
            <polyline
              fill="none"
              stroke="var(--teal-deep)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />

            {/* Data points & "Now" marker */}
            {hourly.map((h, i) => {
              const cx = getX(i);
              const cy = getY(h.aqi);
              const isHovered = hoveredPoint?.hour === h.hour;

              return (
                <g
                  key={i}
                  onMouseEnter={() => setHoveredPoint(h)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={cx - 12}
                    y={paddingTop}
                    width={24}
                    height={plotHeight}
                    fill="transparent"
                  />

                  {h.isNow && (
                    <line
                      x1={cx}
                      y1={paddingTop}
                      x2={cx}
                      y2={paddingTop + plotHeight}
                      stroke="var(--teal-deep)"
                      strokeWidth="1.5"
                      strokeDasharray="2 2"
                    />
                  )}

                  <circle
                    cx={cx}
                    cy={cy}
                    r={h.isNow ? 5 : isHovered ? 5.5 : 3}
                    fill={h.tier.color}
                    stroke="#ffffff"
                    strokeWidth={h.isNow || isHovered ? "2.5" : "1"}
                  />

                  {(i % 3 === 0 || h.isNow) && (
                    <text
                      x={cx}
                      y={chartHeight - 12}
                      textAnchor="middle"
                      fill={h.isNow ? "var(--teal-deep)" : "var(--text-secondary)"}
                      fontSize={h.isNow ? "11" : "10"}
                      fontWeight={h.isNow ? "700" : "500"}
                      fontFamily="inherit"
                    >
                      {h.isNow ? (isHi ? "अभी" : "Now") : h.timeLabel}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Interactive Tooltip on Hover */}
          {hoveredPoint && (
            <div className="chart-hover-tooltip" style={{ borderColor: hoveredPoint.tier.color }}>
              <span className="tooltip-time">{hoveredPoint.timeLabel}</span>
              <span className="tooltip-aqi" style={{ color: hoveredPoint.tier.color }}>
                AQI {hoveredPoint.aqi} • {isHi ? hoveredPoint.tier.labelHi : hoveredPoint.tier.labelEn}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: 3-Day Daily Overview Cards */}
      {activeTab === '3d' && (
        <div className="three-day-grid">
          {threeDays.map((d, idx) => (
            <div
              key={idx}
              className="day-forecast-card"
              style={{
                backgroundColor: d.tier.bgColor,
                borderColor: d.tier.borderColor
              }}
            >
              <span className="day-forecast-title">{d.dayLabel}</span>
              <div className="day-aqi-metric">
                <span className="day-avg-num" style={{ color: d.tier.color }}>
                  {d.avgAqi}
                </span>
                <span
                  className="day-tier-badge"
                  style={{ backgroundColor: d.tier.color, color: '#ffffff' }}
                >
                  {isHi ? d.tier.labelHi : d.tier.labelEn}
                </span>
              </div>
              <div className="day-range-text">
                {isHi ? `अनुमानित दायरा: ${d.minAqi} - ${d.maxAqi}` : `Range: ${d.minAqi} - ${d.maxAqi} AQI`}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Persona-Aware Recommendation Line */}
      <div className="persona-forecast-recommendation">
        <SparklesIcon size={16} style={{ color: 'var(--teal-deep)', flexShrink: 0 }} />
        <span>
          <strong>{t('forecast.personaAdvicePrefix')}</strong> {getPersonaRecommendation()}
        </span>
      </div>
    </div>
  );
}
