import React, { useState, useEffect, useRef } from 'react';
import { SearchIcon, CrosshairIcon, ChevronDownIcon } from './Icons';
import { TOP_6_CITIES, MORE_CITIES, findCityInfo } from '../utils/cities';
import { sanitizeLocationInput, validateLocationInput } from '../utils/sanitizer';

export function LocationSelector({
  location, // { name, lat, lon, source: 'gps' | 'manual' | 'search' }
  onLocationChange,
  onUseCurrentLocation,
  onSwitchToManual,
  isDetectingLocation,
  language
}) {
  const [inputVal, setInputVal] = useState(location?.name || "");
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const moreRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const isHi = language === 'hi';

  // Synchronize input text with current location name
  useEffect(() => {
    if (location?.name) {
      const cleaned = location.name
        .replace(/\s*\([^)]*Open-Meteo[^)]*\)/gi, '')
        .replace(/\s*\([^)]*Station[^)]*\)/gi, '')
        .replace(/(,\s*India)+/gi, '')
        .trim();
      setInputVal(cleaned);
      setValidationError(null);
    }
  }, [location?.name]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const handleInputChange = (e) => {
    const rawVal = e.target.value;
    setInputVal(rawVal);

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      if (rawVal.trim().length > 0) {
        const check = validateLocationInput(rawVal);
        if (!check.isValid) {
          setValidationError(check.error);
        } else {
          setValidationError(null);
        }
      } else {
        setValidationError(null);
      }
    }, 400);
  };

  // Click outside to close + More popover
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setIsMoreOpen(false);
      }
    };
    if (isMoreOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isMoreOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    const check = validateLocationInput(inputVal);
    if (!check.isValid) {
      setValidationError(check.error || 'Invalid location input');
      return;
    }
    setValidationError(null);

    const clean = sanitizeLocationInput(inputVal);
    if (clean) {
      const matched = findCityInfo(clean);
      if (matched) {
        onLocationChange({
          name: matched.labelEn,
          lat: matched.lat,
          lon: matched.lon,
          source: 'manual'
        });
      } else {
        onLocationChange({
          name: clean,
          lat: null,
          lon: null,
          source: 'search'
        });
      }
    }
  };

  const handleChipClick = (cityObj) => {
    setInputVal(cityObj.labelEn);
    onLocationChange({
      name: cityObj.labelEn,
      lat: cityObj.lat,
      lon: cityObj.lon,
      source: 'manual'
    });
    setIsMoreOpen(false);
  };

  const isGpsActive = location?.source === 'gps';

  // Clean location display title for the banner
  const bannerCityTitle = (() => {
    if (!location?.name) return isHi ? "वर्तमान स्थान" : "Your location";
    let name = location.name
      .replace(/\s*\([^)]*Open-Meteo[^)]*\)/gi, '')
      .replace(/\s*\([^)]*Station[^)]*\)/gi, '')
      .replace(/(,\s*India)+/gi, '')
      .trim();
    if (name.toLowerCase().includes('current location') || name.toLowerCase().includes('वर्तमान')) {
      return isHi ? "आपका स्थान" : "Your location";
    }
    return name;
  })();

  const isMoreCityActive = !isGpsActive && MORE_CITIES.some(
    c => inputVal.toLowerCase() === c.id || inputVal.toLowerCase().includes(c.id) || location?.name?.toLowerCase().includes(c.id)
  );

  return (
    <div className="location-section">
      <div className="control-title">
        <span className="step-badge">1</span>
        <span>{isHi ? "स्थान चुनें (लाइव प्रदूषण डेटा)" : "Choose Location"}</span>
      </div>

      <form onSubmit={handleSubmit} className="location-input-group">
        <div className="search-box-wrapper">
          <SearchIcon size={18} />
          <input
            type="text"
            className="search-input"
            placeholder={isHi ? "शहर, इलाका या स्टेशन खोजें (उदा. Delhi, Bandra, Indirapuram)..." : "Search city, colony or station (e.g. Delhi, Bandra, Indirapuram)..."}
            value={inputVal}
            onChange={handleInputChange}
            maxLength={80}
            aria-label={isHi ? "स्थान खोजें" : "Search location"}
          />
        </div>

        <button type="submit" className="btn-search-primary" aria-label={isHi ? "खोजें" : "Search"}>
          {isHi ? "खोजें" : "Search"}
        </button>

        <button
          type="button"
          onClick={onUseCurrentLocation}
          disabled={isDetectingLocation}
          className={`btn-gps-secondary ${isGpsActive ? 'active' : ''}`}
          title={isHi ? "ब्राउज़र जीपीएस से सटीक स्थान ट्रैक करें" : "Detect exact GPS location"}
          aria-label={isHi ? "ब्राउज़र जीपीएस से स्थान ट्रैक करें" : "Detect GPS location"}
        >
          <CrosshairIcon size={18} />
          {isGpsActive && <span className="gps-active-dot" aria-hidden="true" />}
          <span>
            {isDetectingLocation
              ? (isHi ? "जीपीएस खोज रहे हैं..." : "Locating GPS...")
              : isGpsActive
              ? (isHi ? "GPS Active" : "GPS Active")
              : (isHi ? "मेरा स्थान" : "Use GPS")}
          </span>
        </button>
      </form>

      {validationError && (
        <div className="analyze-helper-text" role="alert" style={{ textAlign: 'left', marginTop: '4px' }}>
          ⚠️ {validationError}
        </div>
      )}

      {/* Location Banner (Honest representation by source) */}
      {location?.lat && location?.lon && (
        <div className="gps-banner-slimmer">
          <div className="gps-banner-content">
            <span className="gps-friendly-text">
              📍 {bannerCityTitle} {isGpsActive ? (isHi ? "(जीपीएस द्वारा)" : "(via GPS)") : ""}
            </span>
            <span className="gps-coords-muted">
              ({location.lat.toFixed(4)}° N, {location.lon.toFixed(4)}° E)
            </span>
          </div>

          {isGpsActive && (
            <button
              type="button"
              onClick={onSwitchToManual}
              className="gps-switch-manual-btn"
            >
              {isHi ? "मैन्युअल शहर चुनें" : "Switch to manual city"}
            </button>
          )}
        </div>
      )}

      {/* Quick Picks */}
      <div className="city-chips">
        <span className="chip-label">{isHi ? "लोकप्रिय शहर:" : "Quick picks:"}</span>
        {TOP_6_CITIES.map((c) => {
          const isActive = !isGpsActive && (
            inputVal.toLowerCase() === c.id ||
            inputVal.toLowerCase().includes(c.id) ||
            location?.name?.toLowerCase().includes(c.id)
          );
          return (
            <button
              key={c.id}
              type="button"
              className={`city-chip ${isActive ? 'active' : ''}`}
              onClick={() => handleChipClick(c)}
            >
              {isHi ? c.labelHi : c.labelEn}
            </button>
          );
        })}

        {/* More Cities Popover */}
        <div className="city-chip-more-wrap" ref={moreRef}>
          <button
            type="button"
            className={`city-chip ${isMoreOpen || isMoreCityActive ? 'active' : ''}`}
            onClick={() => setIsMoreOpen(!isMoreOpen)}
            aria-expanded={isMoreOpen}
            aria-label={isHi ? "अन्य भारतीय शहर" : "More Indian cities"}
          >
            <span>+ {isHi ? "अन्य शहर" : "More"}</span>
            <ChevronDownIcon
              size={14}
              style={{
                transform: isMoreOpen ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.2s ease'
              }}
            />
          </button>

          {isMoreOpen && (
            <div className="city-more-popover" role="menu">
              {MORE_CITIES.map((c) => {
                const isActive = !isGpsActive && (
                  inputVal.toLowerCase() === c.id ||
                  inputVal.toLowerCase().includes(c.id) ||
                  location?.name?.toLowerCase().includes(c.id)
                );
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`city-popover-item ${isActive ? 'active' : ''}`}
                    onClick={() => handleChipClick(c)}
                  >
                    {isHi ? c.labelHi : c.labelEn}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
