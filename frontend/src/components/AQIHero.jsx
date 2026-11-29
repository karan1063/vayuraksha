import React, { useMemo, useState, useEffect, useRef } from 'react';
import { IllustratedHeroScene } from './scenes/IllustratedHeroScene';
import {
  formatISTDateTime
} from '../utils/aqiUtils';
import {
  getIndianAqiTier,
  calculateNaqiMarkerPercent,
  formatTimeAgo
} from '../services/dataAdapter';
import {
  MapPinIcon,
  CrosshairIcon,
  HeartIcon,
  Share2Icon,
  ExternalLinkIcon
} from './Icons';

/**
 * Animated Number Counter for Smooth AQI Transition
 */
function AnimatedAqiNumber({ value, duration = 800 }) {
  const [displayValue, setDisplayValue] = useState(() => (value !== null && value !== undefined ? Number(value) : null));
  const prevValue = useRef(value !== null && value !== undefined ? Number(value) : 0);

  useEffect(() => {
    if (value === null || value === undefined || isNaN(value)) {
      setDisplayValue(null);
      return;
    }

    const startVal = prevValue.current || 0;
    const endVal = Number(value);
    prevValue.current = endVal;

    if (startVal === endVal) {
      setDisplayValue(endVal);
      return;
    }

    let startTimestamp = null;
    let animationFrameId = null;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (endVal - startVal) * ease);
      setDisplayValue(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [value, duration]);

  if (displayValue === null || isNaN(displayValue)) {
    return <span>--</span>;
  }

  return <span>{displayValue}</span>;
}

export function AQIHero({
  aqiData,
  location, // Single source of truth location object: { name, lat, lon, source }
  sourceInfo,
  language,
  onUseCurrentLocation,
  isDetectingLocation
}) {
  if (!aqiData) return null;

  const isHi = language === 'hi';
  const aqi = aqiData.aqi;
  const pm25 = aqiData.pm25;
  const pm10 = aqiData.pm10;

  // Single shared source of truth for Indian NAQI category & colors
  const tier = useMemo(() => getIndianAqiTier(aqi), [aqi]);

  // Marker percentage on scale bar using Indian NAQI scale
  const markerPercent = useMemo(() => calculateNaqiMarkerPercent(aqi), [aqi]);

  // Timestamp formatting
  const updatedAt = sourceInfo?.updatedAt || aqiData.updated_at;
  const istTimeStr = useMemo(() => formatISTDateTime(updatedAt), [updatedAt]);
  const relativeTimeStr = useMemo(() => formatTimeAgo(updatedAt), [updatedAt]);

  const [isCopied, setIsCopied] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);

  // Clean location label derived from single source location
  const displayLocation = useMemo(() => {
    if (location?.name) {
      return location.name
        .replace(/\s*\([^)]*Open-Meteo[^)]*\)/gi, '')
        .replace(/\s*\([^)]*Station[^)]*\)/gi, '')
        .replace(/(,\s*India)+/gi, '')
        .trim();
    }
    let name = aqiData.station_name || (isHi ? "वर्तमान स्थान, भारत" : "Delhi NCR, India");
    name = name.replace(/\s*\([^)]*Open-Meteo[^)]*\)/gi, '').replace(/\s*\([^)]*Station[^)]*\)/gi, '');
    name = name.replace(/(,\s*India)+/gi, '');
    return name.trim();
  }, [location?.name, aqiData.station_name, isHi]);

  const handleShareClick = () => {
    if (typeof window !== 'undefined') {
      const shareUrl = window.location.href;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(shareUrl).then(() => {
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
        });
      }
    }
  };

  const handleFavoriteClick = () => {
    setIsFavorited(!isFavorited);
  };

  // Honest source information
  const isModelled = sourceInfo?.isModelled ?? (aqiData.data_type === 'model' || aqiData.data_type === 'modelled');
  const dataTypeLabel = isModelled
    ? (isHi ? "मॉडल अनुमान" : "MODELLED ESTIMATE")
    : (isHi ? "लाइव स्टेशन" : "LIVE STATION");

  const sourceName = sourceInfo?.name || aqiData.source_name || (isModelled ? "Copernicus Atmosphere (CAMS) / Open-Meteo" : "Central Pollution Control Board (CPCB)");

  return (
    <section className="aqi-hero-banner" aria-label="Real-time Air Quality Hero Banner">
      {/* City-aware atmospheric illustration (India Gate only for Delhi NCR, generic skyline otherwise) */}
      <IllustratedHeroScene aqi={aqi} city={displayLocation} />

      {/* Floating Action Buttons */}
      <div className="banner-floating-actions">
        <button
          type="button"
          className={`banner-action-btn ${isDetectingLocation ? 'loading' : ''}`}
          onClick={onUseCurrentLocation}
          title={isHi ? "ब्राउज़र जीपीएस से स्थान ट्रैक करें" : "Detect Location via GPS"}
          aria-label="Use Current Location"
          disabled={isDetectingLocation}
        >
          <CrosshairIcon size={16} />
          <span>{isDetectingLocation ? (isHi ? "जीपीएस ट्रैक हो रहा है..." : "Locating...") : (isHi ? "स्थान" : "Location")}</span>
        </button>

        <button
          type="button"
          className={`banner-action-btn banner-action-icon ${isFavorited ? 'favorited' : ''}`}
          onClick={handleFavoriteClick}
          title={isFavorited ? "Saved to favorites" : "Favorite this city"}
          aria-label="Favorite"
        >
          <HeartIcon size={16} fill={isFavorited ? "currentColor" : "none"} />
        </button>

        <button
          type="button"
          className="banner-action-btn banner-action-icon"
          onClick={handleShareClick}
          title={isCopied ? "Link Copied!" : "Share Link"}
          aria-label="Share"
        >
          <Share2Icon size={16} />
        </button>
      </div>

      {/* Frosted Glass Card on the Left */}
      <div className="banner-frosted-card">
        {/* Card Header Row */}
        <div className="card-header-row">
          <div className="card-header-title-wrap">
            <span
              className="card-live-dot"
              style={{ backgroundColor: tier.color }}
            />
            <h1 className="card-header-title">
              {isHi ? "राष्ट्रीय वायु गुणवत्ता सूचकांक (NAQI)" : "National Air Quality Index (NAQI)"}
            </h1>
          </div>
          <div
            className="card-scene-pill"
            style={{
              borderColor: tier.color,
              color: tier.color
            }}
          >
            {isHi ? tier.labelHi : tier.labelEn}
          </div>
        </div>

        {/* Location Station & Timestamp */}
        <div className="card-station-row">
          <a
            href={aqiData.source_url || "https://cpcb.nic.in"}
            target="_blank"
            rel="noopener noreferrer"
            className="card-station-link"
            title="View monitoring station source"
          >
            <MapPinIcon size={15} />
            <span>{displayLocation}</span>
            <ExternalLinkIcon size={12} />
          </a>
          <div className="card-timestamp-text">
            {isHi ? "अंतिम अपडेट:" : "Last Updated:"} {istTimeStr} {relativeTimeStr ? `(${relativeTimeStr})` : ''}
          </div>
        </div>

        {/* Inner Recessed Stats Card */}
        <div className="card-inner-recessed">
          <div className="inner-metrics-split">
            {/* Left: Live AQI stat & status pill */}
            <div className="inner-aqi-stat-col">
              <div className="inner-live-tag">
                <span
                  className="inner-live-dot"
                  style={{ backgroundColor: tier.color }}
                />
                <span>LIVE AQI</span>
              </div>
              <div
                className="inner-huge-number"
                style={{ color: tier.color }}
              >
                <AnimatedAqiNumber value={aqi} duration={800} />
              </div>
              <div className="inner-sub-label">NAQI (CPCB Scale)</div>
              <div
                className="inner-status-chip"
                style={{
                  borderColor: tier.color,
                  color: tier.color,
                  backgroundColor: tier.bgColor
                }}
              >
                {isHi ? `हवा की गुणवत्ता ${tier.labelHi} है` : `Air Quality is ${tier.labelEn}`}
              </div>
            </div>

            {/* Right: PM2.5 & PM10 stat boxes */}
            <div className="inner-pm-boxes-col">
              <div className="pm-metric-box">
                <div className="pm-metric-label">PM2.5</div>
                <div className="pm-metric-val">
                  {pm25 !== null && pm25 !== undefined ? pm25 : "--"}
                </div>
                <div className="pm-metric-unit">µg/m³</div>
              </div>

              <div className="pm-metric-box">
                <div className="pm-metric-label">PM10</div>
                <div className="pm-metric-val">
                  {pm10 !== null && pm10 !== undefined ? pm10 : "--"}
                </div>
                <div className="pm-metric-unit">µg/m³</div>
              </div>
            </div>
          </div>

          {/* Indian NAQI Color Scale Bar */}
          <div className="card-scale-bar-section">
            <div className="scale-category-labels">
              <span style={{ color: '#2E9E6B' }}>{isHi ? "अच्छा" : "GOOD"}</span>
              <span style={{ color: '#68BB59' }}>{isHi ? "संतोषजनक" : "SATISFACTORY"}</span>
              <span style={{ color: '#F4B400' }}>{isHi ? "मध्यम" : "MODERATE"}</span>
              <span style={{ color: '#FF7E00' }}>{isHi ? "खराब" : "POOR"}</span>
              <span style={{ color: '#D9383A' }}>{isHi ? "बहुत खराब" : "VERY POOR"}</span>
              <span style={{ color: '#7E0023' }}>{isHi ? "गंभीर" : "SEVERE"}</span>
            </div>

            <div className="scale-track-container">
              <div
                className="scale-marker-pin"
                style={{ left: `${markerPercent}%` }}
                title={`Live NAQI: ${aqi ?? '--'} (${isHi ? tier.labelHi : tier.labelEn})`}
              >
                <div
                  className="pin-core"
                  style={{ backgroundColor: tier.color }}
                />
              </div>
            </div>

            <div className="scale-tick-labels">
              <span>0</span>
              <span>50</span>
              <span>100</span>
              <span>200</span>
              <span>300</span>
              <span>400</span>
              <span>401+</span>
            </div>
          </div>
        </div>

        {/* Card Footer: Data Type & Source */}
        <div className="card-footer-meta">
          <div className={`card-data-type-chip ${isModelled ? 'model' : 'station'}`}>
            {dataTypeLabel}
          </div>
          <div className="card-source-text">
            Source: {sourceName}
          </div>
        </div>
      </div>
    </section>
  );
}
