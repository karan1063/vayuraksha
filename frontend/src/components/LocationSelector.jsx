import React, { useState, useEffect } from 'react';
import { SearchIcon, CrosshairIcon, SparklesIcon, CheckCircleIcon, MapPinIcon } from './Icons';

const POPULAR_INDIAN_CITIES = [
  { id: "delhi", labelEn: "Delhi NCR", labelHi: "दिल्ली NCR" },
  { id: "bengaluru", labelEn: "Bengaluru", labelHi: "बेंगलुरु" },
  { id: "kochi", labelEn: "Kochi", labelHi: "कोच्चि" },
  { id: "mumbai", labelEn: "Mumbai", labelHi: "मुंबई" },
  { id: "lucknow", labelEn: "Lucknow", labelHi: "लखनऊ" },
  { id: "kolkata", labelEn: "Kolkata", labelHi: "कोलकाता" },
  { id: "kanpur", labelEn: "Kanpur", labelHi: "कानपुर" },
  { id: "gurgaon", labelEn: "Gurgaon", labelHi: "गुरुग्राम" },
  { id: "jaipur", labelEn: "Jaipur", labelHi: "जयपुर" },
  { id: "patna", labelEn: "Patna", labelHi: "पटना" }
];

export function LocationSelector({
  city,
  coords,
  onCityChange,
  onUseCurrentLocation,
  onClearCoords,
  isDetectingLocation,
  language
}) {
  const [inputVal, setInputVal] = useState(city || "");
  const isHi = language === 'hi';

  // Synchronize inputVal when city prop changes, removing duplicates and residual '(Open-Meteo Station)'
  useEffect(() => {
    if (city) {
      let cleaned = city.replace(/\s*\([^)]*\)/g, '').replace(/(,\s*India)+/gi, ', India').trim();
      const parts = cleaned.split(',').map(s => s.trim()).filter(Boolean);
      const uniqueParts = [];
      for (const p of parts) {
        if (!uniqueParts.some(u => u.toLowerCase() === p.toLowerCase())) {
          uniqueParts.push(p);
        }
      }
      setInputVal(uniqueParts.join(', '));
    }
  }, [city]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputVal.trim()) {
      onCityChange(inputVal.trim());
    }
  };

  const handleChipClick = (cityId) => {
    setInputVal(cityId);
    onCityChange(cityId);
  };

  return (
    <div>
      <div className="control-title">
        <SparklesIcon size={18} style={{ color: 'var(--accent-color)' }} />
        <span>{isHi ? "स्थान चुनें (लाइव प्रदूषण डेटा)" : "Choose Location (Live Pollution Data)"}</span>
      </div>

      <form onSubmit={handleSubmit} className="location-input-group">
        <div className="search-box-wrapper">
          <SearchIcon size={18} />
          <input
            type="text"
            className="search-input"
            placeholder={isHi ? "शहर, इलाका या स्टेशन खोजें (उदा. Delhi, Bandra, Indirapuram)..." : "Search city, colony or station (e.g. Delhi, Bandra, Indirapuram)..."}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-secondary">
          {isHi ? "खोजें" : "Search"}
        </button>

        <button
          type="button"
          onClick={onUseCurrentLocation}
          disabled={isDetectingLocation}
          className="btn-secondary"
          style={coords ? { borderColor: 'var(--teal-deep)', color: 'var(--teal-deep)' } : {}}
          title={isHi ? "ब्राउज़र जीपीएस से सटीक स्थान ट्रैक करें" : "Detect exact GPS location"}
        >
          <CrosshairIcon size={18} />
          <span>
            {isDetectingLocation
              ? (isHi ? "जीपीएस ट्रैक हो रहा है..." : "Locating GPS...")
              : coords
              ? (isHi ? "✓ जीपीएस सक्रिय" : "✓ GPS Active")
              : (isHi ? "मेरा स्थान खोजें" : "Use My Location")}
          </span>
        </button>
      </form>

      {/* GPS Active Badge */}
      {coords && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'var(--impact-bg)',
          border: '1px solid var(--impact-border)',
          color: 'var(--impact-title)',
          padding: '0.4rem 0.85rem',
          borderRadius: '1.2vh',
          fontSize: '0.82rem',
          marginBottom: '0.75rem'
        }}>
          <CheckCircleIcon size={16} />
          <span>
            {isHi ? "सटीक जीपीएस निर्देशांक:" : "Live GPS Coordinates:"}{" "}
            <strong>{coords.lat.toFixed(4)}° N, {coords.lng.toFixed(4)}° E</strong>
          </span>
          <button
            type="button"
            onClick={onClearCoords}
            style={{
              marginLeft: 'auto',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontSize: '0.78rem'
            }}
          >
            {isHi ? "मैन्युअल शहर चुनें" : "Switch to manual city"}
          </button>
        </div>
      )}

      {/* Quick Picks */}
      <div className="city-chips">
        <span className="chip-label">{isHi ? "लोकप्रिय शहर:" : "Quick picks:"}</span>
        {POPULAR_INDIAN_CITIES.map((c) => {
          const isActive = !coords && (inputVal.toLowerCase() === c.id || inputVal.toLowerCase().includes(c.id));
          return (
            <button
              key={c.id}
              type="button"
              className={`city-chip ${isActive ? 'active' : ''}`}
              onClick={() => handleChipClick(c.id)}
            >
              {isHi ? c.labelHi : c.labelEn}
            </button>
          );
        })}
      </div>
    </div>
  );
}
