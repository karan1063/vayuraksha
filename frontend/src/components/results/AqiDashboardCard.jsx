import React from 'react';
import { RefreshCwIcon, MapPinIcon } from '../Icons';
import { formatTimeAgo } from '../../services/dataAdapter';
import { translate } from '../../utils/i18n';

export function AqiDashboardCard({
  data,
  location,
  language,
  onRefresh,
  isRefreshing
}) {
  const isHi = language === 'hi';
  const t = (k, p) => translate(language, k, p);

  if (!data) return null;

  const { aqi, tier, dominantPollutant, updatedAt, pollutants } = data;
  const categoryLabel = isHi ? tier.labelHi : tier.labelEn;

  // Title rule: "Current location ({city}-area, India)" only for GPS, else "{city}, India"
  const displayLocationTitle = (() => {
    const isGps = location?.source === 'gps' || data?.locationSource === 'gps';
    const rawCity = location?.name || data?.locationName || 'Delhi NCR';
    const cleanCity = rawCity
      .replace(/^Current location \(/i, '')
      .replace(/-area, India\)$/i, '')
      .replace(/\s*\([^)]*Open-Meteo[^)]*\)/gi, '')
      .replace(/\s*\([^)]*Station[^)]*\)/gi, '')
      .replace(/(,\s*India)+/gi, '')
      .trim();

    if (isGps) {
      return `Current location (${cleanCity || 'Your location'}-area, India)`;
    }
    return `${cleanCity || 'Delhi NCR'}, India`;
  })();

  return (
    <div
      className="results-card aqi-dashboard-card"
      style={{
        backgroundColor: tier.bgColor,
        borderColor: tier.color
      }}
    >
      {/* Top Header: Location, Updated Ago & Refresh Button */}
      <div className="aqi-card-top-bar">
        <div className="aqi-card-location">
          <MapPinIcon size={18} style={{ color: tier.color }} />
          <span className="aqi-location-text" title={displayLocationTitle}>
            {displayLocationTitle}
          </span>
        </div>

        <div className="aqi-card-meta">
          <span className="aqi-meta-time">
            {t('aqi.lastUpdated')}: {formatTimeAgo(updatedAt)}
          </span>
          <button
            type="button"
            className="icon-btn-compact"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label={t('aqi.refresh')}
            title={t('aqi.refresh')}
          >
            <RefreshCwIcon size={16} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Main Metric Section: Large AQI Number + Indian AQI Scale Badge */}
      <div className="aqi-hero-metric-row">
        <div className="aqi-number-wrap">
          <span className="aqi-main-number" style={{ color: tier.color }}>
            {aqi}
          </span>
          <div className="aqi-number-subtext">
            <span className="aqi-scale-tag">AQI</span>
            <span
              className="aqi-category-badge"
              style={{
                backgroundColor: tier.color,
                color: '#ffffff'
              }}
            >
              {categoryLabel}
            </span>
          </div>
        </div>

        <div className="aqi-dominant-wrap">
          <span className="dominant-label">{t('aqi.dominant')}:</span>
          <span className="dominant-badge" style={{ borderColor: tier.color }}>
            {dominantPollutant || 'PM2.5'}
          </span>
          <span className="aqi-standard-note">{t('aqi.scale')}</span>
        </div>
      </div>

      {/* Breakdown Grid for Pollutants vs. NAAQS Safe Limits */}
      <div className="pollutants-breakdown-section">
        <div className="breakdown-grid">
          {pollutants.map((p) => {
            if (p.value === null || p.value === undefined) return null;
            const ratioVal = Number.isFinite(p.ratio) ? p.ratio : (Number.isFinite(p.pctOfLimit) ? p.pctOfLimit : 0);
            const isExceeded = ratioVal > 100;
            const barWidth = Math.min(100, Math.max(5, ratioVal));
            const barColor = isExceeded
              ? (ratioVal > 200 ? '#D9383A' : '#FF7E00')
              : '#2E9E6B';

            return (
              <div key={p.key || p.name} className="pollutant-mini-card">
                <div className="pollutant-mini-head">
                  <span className="pollutant-mini-name">{p.name}</span>
                  <span className="pollutant-mini-val">
                    <strong>{p.value}</strong> <small>{p.unit}</small>
                  </span>
                </div>

                {/* Progress bar vs safe limit */}
                <div className="pollutant-bar-track" title={`${ratioVal}% of safe limit (${p.safeLimit} ${p.unit})`}>
                  <div
                    className="pollutant-bar-fill"
                    style={{
                      width: `${barWidth}%`,
                      backgroundColor: barColor
                    }}
                  />
                </div>

                <div className="pollutant-mini-meta">
                  <span className="safe-limit-text">
                    {t('aqi.safeLimit')}: {p.safeLimit} {p.unit}
                  </span>
                  <span className={`ratio-badge ${isExceeded ? 'danger' : 'safe'}`}>
                    {ratioVal}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
