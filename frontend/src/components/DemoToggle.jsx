import React, { useState, useEffect } from 'react';

/**
 * Dev-only toggle (hidden unless ?demo=1 in the URL)
 * Allows previewing the 3 illustrated scenes with fake values clearly labeled "DEMO".
 */
export function DemoToggle({ onSelectDemo, onReset, activeDemoKey }) {
  const [isDemoEnabled, setIsDemoEnabled] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      setIsDemoEnabled(params.get('demo') === '1');
    } catch {
      setIsDemoEnabled(false);
    }
  }, []);

  if (!isDemoEnabled) return null;

  const DEMO_PRESETS = {
    good: {
      key: 'good',
      label: 'DEMO: GOOD (AQI 35)',
      data: {
        station_name: 'Lodhi Garden Station, Delhi (DEMO)',
        aqi: 35,
        dominant_pollutant: 'pm25',
        pm25: 8.5,
        pm10: 18.2,
        no2: 12.0,
        o3: 24.0,
        so2: 4.5,
        co: 1.8,
        temperature: 24.0,
        humidity: 50.0,
        wind: 3.5,
        updated_at: new Date().toISOString(),
        source_name: 'Central Pollution Control Board (DEMO)',
        source_url: 'https://cpcb.nic.in',
        data_type: 'Station reading'
      }
    },
    average: {
      key: 'average',
      label: 'DEMO: AVERAGE (AQI 120)',
      data: {
        station_name: 'India Gate Station, Delhi (DEMO)',
        aqi: 120,
        dominant_pollutant: 'pm10',
        pm25: 42.0,
        pm10: 95.0,
        no2: 36.5,
        o3: 28.0,
        so2: 9.0,
        co: 4.8,
        temperature: 22.0,
        humidity: 62.0,
        wind: 2.1,
        updated_at: new Date().toISOString(),
        source_name: 'CPCB / Delhi Pollution Control (DEMO)',
        source_url: 'https://cpcb.nic.in',
        data_type: 'Station reading'
      }
    },
    serious: {
      key: 'serious',
      label: 'DEMO: SERIOUS (AQI 251)',
      data: {
        station_name: 'Anand Vihar Smog Hub, Delhi (DEMO)',
        aqi: 251,
        dominant_pollutant: 'pm25',
        pm25: 198.0,
        pm10: 310.0,
        no2: 68.0,
        o3: 19.5,
        so2: 18.0,
        co: 11.2,
        temperature: 18.5,
        humidity: 75.0,
        wind: 1.1,
        updated_at: new Date().toISOString(),
        source_name: 'CPCB Severe Air Quality Monitor (DEMO)',
        source_url: 'https://cpcb.nic.in',
        data_type: 'Station reading'
      }
    }
  };

  return (
    <div className="demo-toggle-banner" role="region" aria-label="Demo Scene Selector">
      <div className="demo-badge">🧪 DEMO MODE</div>
      <div className="demo-preset-group">
        <button
          type="button"
          className={`demo-btn demo-btn-good ${activeDemoKey === 'good' ? 'active' : ''}`}
          onClick={() => onSelectDemo(DEMO_PRESETS.good.data, 'good')}
          title="Preview Scene 1: Good (AQI 0-50)"
        >
          {DEMO_PRESETS.good.label}
        </button>

        <button
          type="button"
          className={`demo-btn demo-btn-avg ${activeDemoKey === 'average' ? 'active' : ''}`}
          onClick={() => onSelectDemo(DEMO_PRESETS.average.data, 'average')}
          title="Preview Scene 2: Average (AQI 51-150)"
        >
          {DEMO_PRESETS.average.label}
        </button>

        <button
          type="button"
          className={`demo-btn demo-btn-serious ${activeDemoKey === 'serious' ? 'active' : ''}`}
          onClick={() => onSelectDemo(DEMO_PRESETS.serious.data, 'serious')}
          title="Preview Scene 3: Serious (AQI 151+)"
        >
          {DEMO_PRESETS.serious.label}
        </button>

        {activeDemoKey && (
          <button
            type="button"
            className="demo-btn demo-btn-reset"
            onClick={onReset}
            title="Restore live API data"
          >
            ↺ RESET TO LIVE DATA
          </button>
        )}
      </div>
    </div>
  );
}
