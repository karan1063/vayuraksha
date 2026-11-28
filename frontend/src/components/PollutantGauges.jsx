import React from 'react';
import { WHO_LIMITS } from '../utils/aqiUtils';

export function PollutantGauges({ aqiData, language }) {
  if (!aqiData) return null;

  const isHi = language === 'hi';
  const pm25 = aqiData.pm25;
  const pm10 = aqiData.pm10;

  // Multiplier calculations against WHO limits
  const pm25Multiplier = pm25 !== null ? (pm25 / WHO_LIMITS.pm25).toFixed(1) : null;
  const pm10Multiplier = pm10 !== null ? (pm10 / WHO_LIMITS.pm10).toFixed(1) : null;

  // Percentage for progress bar (capped at 100% for visual sanity)
  const pm25Progress = pm25 !== null ? Math.min((pm25 / 150) * 100, 100) : 0;
  const pm10Progress = pm10 !== null ? Math.min((pm10 / 300) * 100, 100) : 0;

  // Severity-based fill colors: green #2E9E6B / amber #E0A526 / rose #DB5461 / dark red #C62E3D
  const getBarFillColor = (val, lowLimit, highLimit) => {
    if (val === null || val === undefined) return '#2E9E6B';
    if (val <= lowLimit) return '#2E9E6B';
    if (val <= highLimit) return '#E0A526';
    if (val <= highLimit * 1.8) return '#DB5461';
    return '#C62E3D';
  };

  const getMultiplierPillBg = (multiplier) => {
    if (!multiplier) return '#4A6662';
    const val = parseFloat(multiplier);
    if (val <= 1.0) return '#196C42';
    if (val <= 2.5) return '#8A5300';
    if (val <= 5.0) return '#B93A47';
    return '#C62E3D';
  };

  return (
    <div className="gauges-section">
      <div className="gauges-grid">
        {/* PM2.5 Gauge */}
        <div className="gauge-card glass-panel">
          <div className="gauge-header">
            <div>
              <div className="gauge-title">PM2.5 (Fine Particulates)</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {isHi ? "फेफड़ों में गहराई तक जाने वाले अति-सूक्ष्म कण" : "Inhalable fine particles (< 2.5 µm)"}
              </div>
            </div>
            <div className="gauge-value">
              {pm25 !== null ? pm25 : "--"}{" "}
              <span className="gauge-unit">µg/m³</span>
            </div>
          </div>

          <div className="who-comparison-bar">
            <div
              className="who-bar-fill"
              style={{
                width: `${pm25Progress}%`,
                backgroundColor: getBarFillColor(pm25, 15, 60)
              }}
            />
          </div>

          <div className="who-meta">
            <span>
              {isHi ? "WHO 24-घंटे सीमा:" : "WHO 24h Guide:"} <strong>15 µg/m³</strong>
            </span>
            {pm25Multiplier && (
              <span
                className="who-multiplier"
                style={{ backgroundColor: getMultiplierPillBg(pm25Multiplier) }}
              >
                {pm25Multiplier}x {isHi ? "अधिक" : "WHO Limit"}
              </span>
            )}
          </div>
        </div>

        {/* PM10 Gauge */}
        <div className="gauge-card glass-panel">
          <div className="gauge-header">
            <div>
              <div className="gauge-title">PM10 (Coarse Particulates)</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {isHi ? "धूल, पराग और सड़क के मोटे कण" : "Inhalable dust and coarse particles (< 10 µm)"}
              </div>
            </div>
            <div className="gauge-value">
              {pm10 !== null ? pm10 : "--"}{" "}
              <span className="gauge-unit">µg/m³</span>
            </div>
          </div>

          <div className="who-comparison-bar">
            <div
              className="who-bar-fill"
              style={{
                width: `${pm10Progress}%`,
                backgroundColor: getBarFillColor(pm10, 45, 100)
              }}
            />
          </div>

          <div className="who-meta">
            <span>
              {isHi ? "WHO 24-घंटे सीमा:" : "WHO 24h Guide:"} <strong>45 µg/m³</strong>
            </span>
            {pm10Multiplier && (
              <span
                className="who-multiplier"
                style={{ backgroundColor: getMultiplierPillBg(pm10Multiplier) }}
              >
                {pm10Multiplier}x {isHi ? "अधिक" : "WHO Limit"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Secondary Pollutants Row */}
      <div className="secondary-pollutants">
        {aqiData.no2 !== null && (
          <div className="pollutant-pill">
            <span className="pill-name">NO₂:</span>
            <span className="pill-val">{aqiData.no2} µg/m³</span>
          </div>
        )}
        {aqiData.o3 !== null && (
          <div className="pollutant-pill">
            <span className="pill-name">O₃:</span>
            <span className="pill-val">{aqiData.o3} µg/m³</span>
          </div>
        )}
        {aqiData.so2 !== null && (
          <div className="pollutant-pill">
            <span className="pill-name">SO₂:</span>
            <span className="pill-val">{aqiData.so2} µg/m³</span>
          </div>
        )}
        {aqiData.co !== null && (
          <div className="pollutant-pill">
            <span className="pill-name">CO:</span>
            <span className="pill-val">{aqiData.co} mg/m³</span>
          </div>
        )}
      </div>
    </div>
  );
}
