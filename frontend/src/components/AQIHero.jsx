import React, { useMemo, useState, useEffect, useRef } from 'react';
import { IllustratedHeroScene } from './scenes/IllustratedHeroScene';
import {
  getSceneConfig,
  formatISTDateTime,
  getRelativeTimeMinutes,
  calculateMarkerPercent
} from '../utils/aqiUtils';
import { ExternalLinkIcon, LocateIcon, Share2Icon, HeartIcon, MapPinIcon } from './Icons';

/**
 * Animated count-up component for the big AQI number
 */
function AnimatedAqiNumber({ value, duration = 800 }) {
  const [displayValue, setDisplayValue] = useState(() => (value !== null && value !== undefined ? Number(value) : null));
  const prevValue = useRef(value !== null && value !== undefined ? Number(value) : 0);

  useEffect(() => {
    if (value === null || value === undefined || isNaN(value)) {
      setDisplayValue(null);
      return;
    }

    const startVal = prevValue.current ?? 0;
    const endVal = Number(value);
    if (startVal === endVal) {
      setDisplayValue(endVal);
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(endVal);
      prevValue.current = endVal;
      return;
    }

    let startTime = null;
    let frameId;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (endVal - startVal) * ease);
      setDisplayValue(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        prevValue.current = endVal;
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  if (displayValue === null || displayValue === undefined) {
    return <span>--</span>;
  }
  return <span>{displayValue}</span>;
}

export function AQIHero({
  aqiData,
  language,
  onUseCurrentLocation,
  isDetectingLocation
}) {
  if (!aqiData) return null;

  const isHi = language === 'hi';
  const aqi = aqiData.aqi;
  const pm25 = aqiData.pm25;
  const pm10 = aqiData.pm10;

  // Scene configuration: Good (0-50), Average (51-150), Serious (151+)
  const sceneConfig = useMemo(() => getSceneConfig(aqi), [aqi]);

  // Marker percentage on scale bar
  const markerPercent = useMemo(() => calculateMarkerPercent(aqi), [aqi]);

  // IST formatted timestamp and relative time
  const istTimeStr = useMemo(() => formatISTDateTime(aqiData.updated_at), [aqiData.updated_at]);
  const relativeTimeStr = useMemo(() => getRelativeTimeMinutes(aqiData.updated_at), [aqiData.updated_at]);

  const [isCopied, setIsCopied] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);

  // Clean location label: preserve "Current location (Bhopal-area, India)" or "<Place name>, India"
  const displayLocation = useMemo(() => {
    let name = aqiData.station_name || (isHi ? "वर्तमान स्थान, भारत" : "Current Location, India");
    if (name.startsWith("Current location (") || name.startsWith("Current Location (")) {
      return name;
    }
    name = name.replace(/\s*\([^)]*Open-Meteo[^)]*\)/gi, '').replace(/\s*\([^)]*Station[^)]*\)/gi, '');
    if (aqiData.data_type === 'station' && !name.toLowerCase().includes('station')) {
      name = `${name} (Station)`;
    }
    name = name.replace(/(,\s*India)+/gi, ', India');
    return name.trim();
  }, [aqiData.station_name, aqiData.data_type, isHi]);

  const handleShareClick = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const dataTypeLabel = aqiData.data_type === 'sensor' || aqiData.data_type === 'station'
    ? (isHi ? 'स्टेशन रीडिंग' : 'STATION READING')
    : (isHi ? 'मॉडल अनुमान' : 'MODELLED ESTIMATE');

  const sourceName = aqiData.source_name || "Copernicus Atmosphere Monitoring Service (CAMS) / Open-Meteo";

  return (
    <section
      className={`aqi-hero-banner scene-${sceneConfig.sceneKey}`}
      aria-label="Real-time Air Quality Hero Banner"
    >
      {/* Dynamic Animated Scene in background (SceneGood / SceneAverage / SceneSerious) */}
      <IllustratedHeroScene aqi={aqi} />

      {/* Floating Top-Right Actions */}
      <div className="banner-floating-actions">
        {onUseCurrentLocation && (
          <button
            type="button"
            className="banner-action-btn banner-action-locate"
            onClick={onUseCurrentLocation}
            disabled={isDetectingLocation}
            title={isHi ? "ब्राउज़र जीपीएस से स्थान खोजें" : "Locate my position"}
          >
            <LocateIcon size={14} className={isDetectingLocation ? "animate-spin" : ""} />
            <span>{isDetectingLocation ? (isHi ? "खोज रहे हैं..." : "Locating...") : (isHi ? "मेरी लोकेशन" : "Locate me")}</span>
          </button>
        )}

        <button
          type="button"
          className={`banner-action-btn banner-action-icon ${isFavorited ? 'active' : ''}`}
          onClick={() => setIsFavorited(!isFavorited)}
          title={isFavorited ? "Saved to Favorites" : "Add to Favorites"}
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

      {/* Frosted Glass Card on the Left (EXACT layout of reference image) */}
      <div className="banner-frosted-card">
        {/* Card Header Row */}
        <div className="card-header-row">
          <div className="card-header-title-wrap">
            <span
              className="card-live-dot"
              style={{ backgroundColor: sceneConfig.numberColor }}
            />
            <h1 className="card-header-title">
              {isHi ? "रीयल-टाइम वायु गुणवत्ता सूचकांक (AQI)" : "Real-time Air Quality Index (AQI)"}
            </h1>
          </div>
          <div
            className="card-scene-pill"
            style={{
              borderColor: sceneConfig.numberColor,
              color: sceneConfig.numberColor
            }}
          >
            {sceneConfig.sceneLabel}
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
            {isHi ? "अंतिम अपडेट:" : "Last Updated:"} {istTimeStr} (Local Time){relativeTimeStr ? ` (${relativeTimeStr})` : ''}
          </div>
        </div>

        {/* Inner Recessed Dark Stats Card */}
        <div className="card-inner-recessed">
          <div className="inner-metrics-split">
            {/* Left: Live AQI stat & status pill */}
            <div className="inner-aqi-stat-col">
              <div className="inner-live-tag">
                <span
                  className="inner-live-dot"
                  style={{ backgroundColor: sceneConfig.numberColor }}
                />
                <span>LIVE AQI</span>
              </div>
              <div
                className="inner-huge-number"
                style={{ color: sceneConfig.numberColor }}
              >
                <AnimatedAqiNumber value={aqi} duration={800} />
              </div>
              <div className="inner-sub-label">AQI (US)</div>
              <div
                className="inner-status-chip"
                style={{
                  borderColor: sceneConfig.numberColor,
                  color: sceneConfig.numberColor
                }}
              >
                {isHi ? `वायु गुणवत्ता ${sceneConfig.statusText} है` : `Air Quality is ${sceneConfig.statusText}`}
              </div>
            </div>

            {/* Right: PM2.5 & PM10 square stat boxes */}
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

          {/* Color Scale Bar */}
          <div className="card-scale-bar-section">
            <div className="scale-category-labels">
              <span style={{ color: '#10b981' }}>GOOD</span>
              <span style={{ color: '#eab308' }}>MODERATE</span>
              <span style={{ color: '#f97316' }}>POOR</span>
              <span style={{ color: '#ef4444' }}>UNHEALTHY</span>
              <span style={{ color: '#dc2626' }}>HAZARDOUS</span>
            </div>

            <div className="scale-track-container">
              <div
                className="scale-marker-pin"
                style={{ left: `${markerPercent}%` }}
                title={`Live AQI: ${aqi ?? '--'}`}
              >
                <div
                  className="pin-core"
                  style={{ backgroundColor: sceneConfig.numberColor }}
                />
              </div>
            </div>

            <div className="scale-tick-labels">
              <span>0</span>
              <span>50</span>
              <span>100</span>
              <span>150</span>
              <span>200</span>
              <span>301+</span>
            </div>
          </div>
        </div>

        {/* Card Footer: Data Type & Source */}
        <div className="card-footer-meta">
          <div className="card-data-type-chip">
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
