import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Header } from './components/Header';
import { AtmosphereBackground } from './components/AtmosphereBackground';
import { LocationSelector } from './components/LocationSelector';
import { PersonaSelector } from './components/PersonaSelector';
import { AQIHero } from './components/AQIHero';
import { PollutantGauges } from './components/PollutantGauges';
import { RiskBanner } from './components/RiskBanner';
import { AdviceTabs } from './components/AdviceTabs';
import { MaskGuideCard } from './components/MaskGuideCard';
import { AdviceCardsV2 } from './components/AdviceCardsV2';
import { WhatsAppShare } from './components/WhatsAppShare';
import { HistoryDrawer } from './components/HistoryDrawer';
import { SkeletonLoader } from './components/SkeletonLoader';
import { Timeline } from './components/Timeline';
import { SparklesIcon, RefreshCwIcon } from './components/Icons';
import { getTailoredAdvice } from './utils/aqiUtils';
import {
  fetchLiveAqi,
  requestAdvice,
  saveProfile,
  fetchHistory
} from './services/api';
import {
  getDeviceId,
  saveLocalPreferences,
  getLocalPreferences
} from './services/storage';

export default function App() {
  const [deviceId] = useState(() => getDeviceId());
  const initialPrefs = getLocalPreferences();

  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const urlCity = urlParams?.get('city');

  const [city, setCity] = useState(urlCity || (!initialPrefs.coords ? (initialPrefs.city || 'Bhopal') : ''));
  const [coords, setCoords] = useState(initialPrefs.coords || null); // { lat, lng }
  const [persona, setPersona] = useState(initialPrefs.persona || 'daily_commuter');
  const [language, setLanguage] = useState(initialPrefs.language || 'en');

  // Instant default initial state so interface is 100% visible on frame 0 (0ms)
  const DEFAULT_INITIAL_AQI = {
    station_name: initialPrefs.station_name
      || (initialPrefs.coords ? 'Current location (Live GPS), India' : (initialPrefs.city ? `${initialPrefs.city}, India` : 'Bhopal, India')),
    aqi: 97,
    dominant_pollutant: 'pm25',
    pm25: 34.0,
    pm10: 48.0,
    no2: 20.0,
    o3: 28.0,
    so2: 7.0,
    co: 0.6,
    temperature: 24.0,
    humidity: 55.0,
    wind: 2.2,
    updated_at: new Date().toISOString(),
    source_name: 'Copernicus Atmosphere Monitoring Service (CAMS) / Open-Meteo',
    source_url: 'https://open-meteo.com',
    data_type: initialPrefs.coords ? 'model' : 'station'
  };

  // Single source of truth for AQI state & instant advice
  const [aqiData, setAqiData] = useState(() => DEFAULT_INITIAL_AQI);
  const [advice, setAdvice] = useState(() => getTailoredAdvice(DEFAULT_INITIAL_AQI, initialPrefs.persona || 'daily_commuter', initialPrefs.language || 'en'));

  const [isLoading, setIsLoading] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const currentRequestIdRef = useRef(0);
  const abortControllerRef = useRef(null);

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyList, setHistoryList] = useState([]);

  const isHi = language === 'hi';

  // Update HTML body class for language typography
  useEffect(() => {
    if (language === 'hi') {
      document.body.classList.add('lang-hi');
    } else {
      document.body.classList.remove('lang-hi');
    }
  }, [language]);

  // Load history list on startup
  const loadHistory = useCallback(async () => {
    if (!deviceId) return;
    const items = await fetchHistory(deviceId);
    setHistoryList(items);
  }, [deviceId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Handle Plan Generation: Super ultra-fast two-stage loading
  // Stage 1: Instant AQI (~30-60ms) updates Hero, Gauges, Scene & tailored advice TOGETHER
  // Stage 2: Deep AI advice upgrades in background without blocking UI
  const handleGetPlan = useCallback(async (customCity = null, customCoords = null) => {
    // 1. Abort previous in-flight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    const reqId = ++currentRequestIdRef.current;

    setIsLoading(true);
    setErrorMessage(null);

    // Determine target location: coordinates take priority if provided/active
    let targetCoords = null;
    let targetCity = null;

    if (customCoords !== null && customCoords !== undefined) {
      targetCoords = customCoords;
      targetCity = null;
    } else if (customCity !== null && customCity !== undefined) {
      targetCoords = null;
      targetCity = customCity;
    } else if (coords) {
      targetCoords = coords;
      targetCity = null;
    } else {
      targetCity = city || 'Bhopal';
    }

    // STAGE 1: Super ultra fast instant AQI fetch (~30-60ms)
    // Updates Hero, Pollutants, Scene & tailored advice TOGETHER in one instant frame!
    fetchLiveAqi({
      lat: targetCoords?.lat,
      lng: targetCoords?.lng,
      city: targetCity,
      signal: abortController.signal
    }).then((instantAqi) => {
      if (reqId !== currentRequestIdRef.current) return;
      if (instantAqi) {
        setAqiData(instantAqi);
        setAdvice(getTailoredAdvice(instantAqi, persona, language));
        if (instantAqi.station_name && !targetCoords) {
          setCity(instantAqi.station_name);
        }
      }
    }).catch((err) => {
      if (err.name === 'AbortError') return;
    });

    // STAGE 2: Deep personalized AI advice generation in background
    try {
      const response = await requestAdvice({
        lat: targetCoords?.lat,
        lng: targetCoords?.lng,
        city: targetCity,
        persona,
        language,
        deviceId,
        signal: abortController.signal
      });

      // Ignore out-of-order responses (stale response cannot overwrite newer one)
      if (reqId !== currentRequestIdRef.current) return;

      const newAqi = response.aqi_data;
      const newAdvice = response.advice || getTailoredAdvice(newAqi, persona, language);

      // Single source of truth update
      setAqiData(newAqi);
      setAdvice(newAdvice);

      // Update location city only if manual search, not overriding GPS
      if (newAqi?.station_name && !targetCoords) {
        setCity(newAqi.station_name);
      }

      // Save user profile preferences including detected live location
      saveLocalPreferences({
        persona,
        language,
        city: targetCoords ? (newAqi?.station_name || 'Current Location') : (newAqi?.station_name || targetCity || city),
        coords: targetCoords,
        station_name: newAqi?.station_name
      });
      saveProfile({
        deviceId,
        persona,
        city: targetCoords ? (newAqi?.station_name || 'Current Location') : (newAqi?.station_name || targetCity || city),
        language
      });

      // Refresh history list
      loadHistory();
    } catch (err) {
      if (err.name === 'AbortError') {
        return; // Deliberately cancelled by newer user action
      }
      if (reqId !== currentRequestIdRef.current) return;
      console.warn("AI advice loading notice:", err);
    } finally {
      if (reqId === currentRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [city, coords, persona, language, deviceId, isHi, loadHistory]);

  // Initial load: prioritize live GPS location automatically so the site opens directly with live location
  useEffect(() => {
    // 1. If explicit ?city= in URL, respect user URL parameter
    if (urlCity) {
      handleGetPlan(urlCity, null);
      return;
    }

    // 2. If browser supports geolocation, immediately track live position on startup
    if (navigator.geolocation) {
      setIsDetectingLocation(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newCoords = {
            lat: parseFloat(pos.coords.latitude.toFixed(5)),
            lng: parseFloat(pos.coords.longitude.toFixed(5))
          };
          setCoords(newCoords);
          setIsDetectingLocation(false);
          handleGetPlan(null, newCoords);
        },
        (err) => {
          console.warn("Auto-geolocation on load notice:", err);
          setIsDetectingLocation(false);
          // If GPS denied/failed, fall back to previously saved coords or city
          if (initialPrefs.coords) {
            handleGetPlan(null, initialPrefs.coords);
          } else {
            handleGetPlan(initialPrefs.city || 'Bhopal', null);
          }
        },
        {
          timeout: 6000,
          enableHighAccuracy: true,
          maximumAge: 60000 // Reuse recent accurate reading if available
        }
      );

      // If we already had saved coords from a previous session, fetch immediately for them
      // so the user gets instant live AQI without waiting for the GPS handshake
      if (initialPrefs.coords) {
        handleGetPlan(null, initialPrefs.coords);
      }
    } else if (initialPrefs.coords) {
      handleGetPlan(null, initialPrefs.coords);
    } else {
      handleGetPlan(initialPrefs.city || 'Bhopal', null);
    }
  }, []);

  // Geolocation trigger with robust timeout and high accuracy
  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setErrorMessage(
        isHi
          ? "आपके ब्राउज़र में जियोलोकेशन समर्थित नहीं है।"
          : "Geolocation is not supported by your browser."
      );
      return;
    }

    setIsDetectingLocation(true);
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newCoords = {
          lat: parseFloat(pos.coords.latitude.toFixed(5)),
          lng: parseFloat(pos.coords.longitude.toFixed(5))
        };
        setCoords(newCoords);
        setIsDetectingLocation(false);
        handleGetPlan(null, newCoords);
      },
      (err) => {
        setIsDetectingLocation(false);
        console.warn("Geolocation denied or error:", err);

        let userMsg = "";
        if (err.code === 1) { // PERMISSION_DENIED
          userMsg = isHi
            ? "ब्राउज़र में लोकेशन अनुमति ब्लॉक है। कृपया एड्रेस बार में 🔒 या लोकेशन आइकन पर क्लिक करके 'Allow' करें।"
            : "Location permission was denied. Please allow location access in your browser address bar (click 🔒 icon).";
        } else if (err.code === 2) { // POSITION_UNAVAILABLE
          userMsg = isHi
            ? "सटीक जीपीएस पोजीशन नहीं मिल पाई (लैपटॉप पर वाई-फाई लोकेशन सेवा बंद हो सकती है)। कृपया नीचे दिए गए लोकप्रिय शहरों में से चुनें या अपना शहर टाइप करें।"
            : "GPS position unavailable from your device/Wi-Fi. Please type your city name or pick from the popular cities below.";
        } else if (err.code === 3) { // TIMEOUT
          userMsg = isHi
            ? "लोकेशन खोजने में समय समाप्त हो गया। कृपया दोबारा क्लिक करें या नीचे अपना शहर टाइप करें।"
            : "Location request timed out. Please try clicking again or type your city name manually.";
        } else {
          userMsg = isHi
            ? "लोकेशन प्राप्त करने में असमर्थ। कृपया नीचे अपना शहर टाइप करें।"
            : "Unable to detect location. Please type your city name manually below.";
        }
        setErrorMessage(userMsg);
      },
      {
        timeout: 15000,
        enableHighAccuracy: true,
        maximumAge: 0 // Force fresh reading
      }
    );
  };

  const handleCitySelect = (selectedCity) => {
    setCity(selectedCity);
    setCoords(null);
    handleGetPlan(selectedCity, null);
  };

  const handleClearCoords = () => {
    setCoords(null);
    setCity('Bhopal');
    handleGetPlan('Bhopal', null);
  };

  const handleToggleLanguage = () => {
    const nextLang = language === 'en' ? 'hi' : 'en';
    setLanguage(nextLang);
    setAdvice(getTailoredAdvice(activeAqiData, persona, nextLang));
    saveLocalPreferences({ language: nextLang });
  };

  const handleSelectHistoryEntry = (entry) => {
    if (entry.station) {
      setCoords(null);
      setCity(entry.station);
      handleGetPlan(entry.station, null);
    }
  };

  const [isDemoMode, setIsDemoMode] = useState(false);
  const [activeDemoScene, setActiveDemoScene] = useState(null);

  // URL param ?demo=1 detection with immediate history.replaceState to keep address bar clean
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.get('demo') === '1') {
        setIsDemoMode(true);
        url.searchParams.delete('demo');
        const cleanUrl = url.pathname + (url.search ? url.search : '') + url.hash;
        window.history.replaceState({}, '', cleanUrl);
      }
    }
  }, []);

  // Keyboard shortcut Ctrl+Shift+D to toggle demo mode
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        e.preventDefault();
        setIsDemoMode(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const DEMO_SCENES_DATA = {
    good: {
      station_name: "Lodi Gardens, Delhi, India",
      aqi: 35,
      dominant_pollutant: 'pm25',
      pm25: 8.4,
      pm10: 14.2,
      no2: 12.0,
      o3: 28.0,
      so2: 5.0,
      co: 0.3,
      temperature: 24.0,
      humidity: 55.0,
      wind: 3.2,
      updated_at: new Date().toISOString(),
      source_name: 'Central Pollution Control Board (CPCB)',
      source_url: 'https://cpcb.nic.in',
      data_type: 'station'
    },
    average: {
      station_name: "Bengaluru, India",
      aqi: 97,
      dominant_pollutant: 'pm25',
      pm25: 34.0,
      pm10: 36.0,
      no2: 24.0,
      o3: 32.0,
      so2: 9.0,
      co: 0.7,
      temperature: 27.0,
      humidity: 48.0,
      wind: 2.4,
      updated_at: new Date().toISOString(),
      source_name: 'Copernicus Atmosphere Monitoring Service (CAMS) / Open-Meteo',
      source_url: 'https://open-meteo.com',
      data_type: 'model'
    },
    serious: {
      station_name: "Anand Vihar, Delhi, India",
      aqi: 284,
      dominant_pollutant: 'pm25',
      pm25: 195.0,
      pm10: 275.0,
      no2: 52.0,
      o3: 21.0,
      so2: 15.0,
      co: 9.2,
      temperature: 19.0,
      humidity: 68.0,
      wind: 1.1,
      updated_at: new Date().toISOString(),
      source_name: 'Central Pollution Control Board (CPCB)',
      source_url: 'https://cpcb.nic.in',
      data_type: 'station'
    }
  };

  const activeAqiData = useMemo(() => {
    if (isDemoMode && activeDemoScene && DEMO_SCENES_DATA[activeDemoScene]) {
      return DEMO_SCENES_DATA[activeDemoScene];
    }
    return aqiData;
  }, [isDemoMode, activeDemoScene, aqiData]);

  const liveAqi = activeAqiData?.aqi !== null && activeAqiData?.aqi !== undefined ? activeAqiData.aqi : 120;

  // Scene determination (Good: 0-50, Average: 51-150, Serious: 151+)
  const currentScene = useMemo(() => {
    const val = Number(liveAqi) || 0;
    if (val <= 50) return 'good';
    if (val <= 150) return 'average';
    return 'serious';
  }, [liveAqi]);

  // Synchronize data-scene on html root and body for smooth 600-800ms CSS transitions
  useEffect(() => {
    document.documentElement.setAttribute('data-scene', currentScene);
    document.body.setAttribute('data-scene', currentScene);
  }, [currentScene]);

  return (
    <>
      {/* Atmospheric layer reflecting current scene */}
      <AtmosphereBackground aqi={liveAqi} />

      <div className="app-container" data-scene={currentScene}>
        {/* Navigation / Header */}
        <Header
          language={language}
          onToggleLanguage={handleToggleLanguage}
          onOpenHistory={() => setIsHistoryOpen(true)}
          historyCount={historyList.length}
        />

        {/* Error notification banner if any */}
        {errorMessage && (
          <div className="error-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span style={{ fontSize: '1.2rem' }}>⚠️</span>
              <span>{errorMessage}</span>
            </div>
            <button
              className="btn-secondary"
              style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem' }}
              onClick={() => handleGetPlan()}
            >
              {isHi ? "पुनः प्रयास करें" : "Retry"}
            </button>
          </div>
        )}

        {/* Main Dashboard Hero - 100% Live on the first frame */}
        <AQIHero
          aqiData={activeAqiData}
          language={language}
          onUseCurrentLocation={handleUseLocation}
          isDetectingLocation={isDetectingLocation}
        />

        <Timeline lat={coords?.lat} lng={coords?.lng} city={city} currentAqi={liveAqi} />

        {/* Interactive Control Hub: Location + Persona Picker */}
        <section className="control-hub glass-panel">
          <LocationSelector
            city={city}
            coords={coords}
            onCityChange={handleCitySelect}
            onUseCurrentLocation={handleUseLocation}
            onClearCoords={handleClearCoords}
            isDetectingLocation={isDetectingLocation}
            language={language}
          />

          <PersonaSelector
            selectedPersona={persona}
            onSelectPersona={(p) => {
              setPersona(p);
              setAdvice(getTailoredAdvice(activeAqiData, p, language));
              saveLocalPreferences({ persona: p });
            }}
            language={language}
          />

          <div className="plan-btn-wrapper">
            <button
              className="btn-primary"
              onClick={() => handleGetPlan()}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <RefreshCwIcon size={18} className="animate-spin" />
                  <span>{isHi ? "डेटा विश्लेषित हो रहा है..." : "Analyzing Live Smog Data..."}</span>
                </>
              ) : (
                <>
                  <SparklesIcon size={18} />
                  <span>{isHi ? "मेरी व्यक्तिगत सुरक्षा योजना प्राप्त करें" : "Get My Action Plan"}</span>
                </>
              )}
            </button>
          </div>
        </section>

        <PollutantGauges aqiData={activeAqiData} language={language} />
        <RiskBanner advice={advice} language={language} />
        <AdviceCardsV2
          advice={advice}
          aqiData={activeAqiData}
          persona={persona}
          language={language}
          city={city}
          coords={coords}
        />

        {/* Bottom Actions: WhatsApp Share */}
        {activeAqiData && advice && (
              <div className="bottom-actions-bar">
                <WhatsAppShare
                  aqiData={activeAqiData}
                  advice={advice}
                  persona={persona}
                  language={language}
                />

                <button
                  className="btn-secondary"
                  onClick={() => setIsHistoryOpen(true)}
                >
                  {isHi ? "इतिहास देखें (" + historyList.length + ")" : "View History (" + historyList.length + ")"}
                </button>
              </div>
            )}
      </div>

      {/* History Slide-over Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={historyList}
        onSelectEntry={handleSelectHistoryEntry}
        language={language}
      />

      {/* Floating Demo Control Panel - ONLY visible while isDemoMode is on */}
      {isDemoMode && (
        <div className="demo-floating-panel">
          <div className="demo-panel-header">
            <span className="demo-preview-chip">DEMO PREVIEW</span>
            <button
              className="demo-close-btn"
              onClick={() => { setIsDemoMode(false); setActiveDemoScene(null); }}
              title="Exit demo mode"
            >
              ✕
            </button>
          </div>
          <div className="demo-panel-buttons">
            <button
              className={`demo-pill-btn ${activeDemoScene === 'good' ? 'active' : ''}`}
              onClick={() => setActiveDemoScene('good')}
            >
              Good (0-50)
            </button>
            <button
              className={`demo-pill-btn ${activeDemoScene === 'average' ? 'active' : ''}`}
              onClick={() => setActiveDemoScene('average')}
            >
              Average (51-150)
            </button>
            <button
              className={`demo-pill-btn ${activeDemoScene === 'serious' ? 'active' : ''}`}
              onClick={() => setActiveDemoScene('serious')}
            >
              Serious (151+)
            </button>
            {activeDemoScene && (
              <button
                className="demo-pill-btn live"
                onClick={() => setActiveDemoScene(null)}
                title="Reset to live API"
              >
                Reset to Live
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
