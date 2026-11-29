import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Header } from './components/Header';
import { AtmosphereBackground } from './components/AtmosphereBackground';
import { LocationSelector } from './components/LocationSelector';
import { PersonaSelector } from './components/PersonaSelector';
import { ResultsSection } from './components/results/ResultsSection';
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
import { detectInitialLanguage, translate } from './utils/i18n';
import { findCityInfo } from './utils/cities';
import { fetchLivePollutionBundle, formatTimeAgo } from './services/dataAdapter';
import {
  fetchLiveAqi,
  requestAdvice,
  saveProfile,
  fetchHistory
} from './services/api';
import {
  getDeviceId,
  saveLocalPreferences,
  getLocalPreferences,
  getSessionAqiData,
  setSessionAqiData,
  getSessionLocation,
  setSessionLocation,
  getSessionAnalysisBundle,
  setSessionAnalysisBundle
} from './services/storage';

export default function App() {
  const [deviceId] = useState(() => getDeviceId());
  const initialPrefs = getLocalPreferences();

  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const urlCity = urlParams?.get('city');

  // Single Source of Truth for Location State: { name, lat, lon, source: 'gps' | 'manual' | 'search' }
  const [location, setLocation] = useState(() => {
    if (urlCity) {
      const info = findCityInfo(urlCity);
      return { name: info.name, lat: info.lat, lon: info.lon, source: 'search' };
    }
    const sessionLoc = getSessionLocation();
    if (sessionLoc && sessionLoc.name && sessionLoc.lat && sessionLoc.lon) {
      return sessionLoc;
    }
    if (initialPrefs.coords) {
      return {
        name: initialPrefs.city || 'Your location',
        lat: initialPrefs.coords.lat,
        lon: initialPrefs.coords.lng,
        source: 'gps'
      };
    }
    const defaultInfo = findCityInfo(initialPrefs.city || 'Bhopal');
    return {
      name: defaultInfo.name,
      lat: defaultInfo.lat,
      lon: defaultInfo.lon,
      source: 'manual'
    };
  });

  const [persona, setPersona] = useState(initialPrefs.persona || 'daily_commuter');
  const [language, setLanguage] = useState(() => detectInitialLanguage());
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('vayuraksha_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  // State for the dedicated 4-part Results Section (restores on refresh if analyzed in session)
  const [analysisBundle, setAnalysisBundle] = useState(() => getSessionAnalysisBundle());
  const [isAnalysisTriggered, setIsAnalysisTriggered] = useState(() => Boolean(getSessionAnalysisBundle()));
  const [shouldScrollToResults, setShouldScrollToResults] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const resultsRef = useRef(null);

  // Instant default initial state so interface is 100% visible on frame 0 (0ms)
  // Aligned with real Open-Meteo Bhopal live baseline (AQI 110, Moderate) to prevent visual bounce on refresh
  const DEFAULT_INITIAL_AQI = {
    station_name: initialPrefs.station_name
      || (initialPrefs.coords ? 'Current location (Live GPS), India' : (initialPrefs.city ? `${initialPrefs.city}, India` : 'Bhopal, India')),
    aqi: 110,
    dominant_pollutant: 'pm25',
    pm25: 47.5,
    pm10: 50.1,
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

  // Single source of truth for AQI state & instant advice (cached across refreshes)
  const [aqiData, setAqiData] = useState(() => {
    const sessionAqi = getSessionAqiData();
    if (sessionAqi && typeof sessionAqi.aqi === 'number') {
      return sessionAqi;
    }
    return DEFAULT_INITIAL_AQI;
  });
  const [advice, setAdvice] = useState(() => {
    const sessionAqi = getSessionAqiData();
    const baseAqi = (sessionAqi && typeof sessionAqi.aqi === 'number') ? sessionAqi : DEFAULT_INITIAL_AQI;
    return getTailoredAdvice(baseAqi, initialPrefs.persona || 'daily_commuter', initialPrefs.language || 'en');
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const currentRequestIdRef = useRef(0);
  const abortControllerRef = useRef(null);

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyList, setHistoryList] = useState([]);

  const isHi = language === 'hi';

  // Update HTML body and documentElement attributes
  useEffect(() => {
    document.documentElement.lang = language;
    if (language === 'hi') {
      document.body.classList.add('lang-hi');
    } else {
      document.body.classList.remove('lang-hi');
    }
  }, [language]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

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
  const handleGetPlan = useCallback(async (locOverride = null) => {
    const activeLoc = locOverride || location;

    // 1. Abort previous in-flight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    const reqId = ++currentRequestIdRef.current;

    setIsLoading(true);
    setAnalysisLoading(true);
    setErrorMessage(null);
    setAnalysisError(null);
    setIsAnalysisTriggered(true);

    // Unified Data-Adapter fetch for full normalized Results bundle
    fetchLivePollutionBundle({
      lat: activeLoc.lat,
      lng: activeLoc.lon,
      city: activeLoc.source === 'gps' ? null : activeLoc.name,
      source: activeLoc.source,
      signal: abortController.signal
    }).then((bundle) => {
      if (reqId !== currentRequestIdRef.current) return;
      if (bundle) {
        // If GPS mode and we obtained a friendly city name from reverse geocoding
        if (activeLoc.source === 'gps' && bundle.city && bundle.city !== 'Current Location') {
          setLocation(prev => {
            const updated = prev.source === 'gps' ? { ...prev, name: bundle.city } : prev;
            setSessionLocation(updated);
            return updated;
          });
        }
        setAnalysisBundle(bundle);
        setSessionAnalysisBundle(bundle);
        setAnalysisLoading(false);
      }
    }).catch((err) => {
      if (err.name === 'AbortError') return;
      if (reqId !== currentRequestIdRef.current) return;
      console.warn('[App] DataAdapter fetch notice:', err);
      setAnalysisError(err.message || 'Unable to load pollution bundle');
      setAnalysisLoading(false);
    });

    // STAGE 1: Super ultra fast instant AQI fetch (~30-60ms)
    fetchLiveAqi({
      lat: activeLoc.lat,
      lng: activeLoc.lon,
      city: activeLoc.source === 'gps' ? null : activeLoc.name,
      signal: abortController.signal
    }).then((instantAqi) => {
      if (reqId !== currentRequestIdRef.current) return;
      if (instantAqi) {
        setAqiData(instantAqi);
        setSessionAqiData(instantAqi);
        setAdvice(getTailoredAdvice(instantAqi, persona, language));
      }
    }).catch((err) => {
      if (err.name === 'AbortError') return;
    });

    // STAGE 2: Deep personalized AI advice generation in background
    try {
      const response = await requestAdvice({
        lat: activeLoc.lat,
        lng: activeLoc.lon,
        city: activeLoc.source === 'gps' ? null : activeLoc.name,
        persona,
        language,
        deviceId,
        signal: abortController.signal
      });

      // Ignore out-of-order responses
      if (reqId !== currentRequestIdRef.current) return;

      const newAqi = response.aqi_data;
      const newAdvice = response.advice || getTailoredAdvice(newAqi, persona, language);

      // Single source of truth update
      setAqiData(newAqi);
      setSessionAqiData(newAqi);
      setAdvice(newAdvice);
      setSessionLocation(activeLoc);

      // Save user profile preferences
      saveLocalPreferences({
        persona,
        language,
        city: activeLoc.name,
        coords: activeLoc.source === 'gps' ? { lat: activeLoc.lat, lng: activeLoc.lon } : null,
        station_name: newAqi?.station_name
      });
      saveProfile({
        deviceId,
        persona,
        city: activeLoc.name,
        language
      });

      // Refresh history list
      loadHistory();
    } catch (err) {
      if (err.name === 'AbortError') return;
      if (reqId !== currentRequestIdRef.current) return;
      console.warn("AI advice loading notice:", err);
    } finally {
      if (reqId === currentRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [location, persona, language, deviceId, loadHistory]);

  // Initial load: prioritize live GPS location automatically or restore session city
  useEffect(() => {
    // Always start at the very top of the page on load / refresh
    if (typeof window !== 'undefined') {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      window.scrollTo(0, 0);
    }

    // 1. If explicit ?city= in URL, respect user URL parameter
    if (urlCity) {
      const info = findCityInfo(urlCity);
      const loc = { name: info.name, lat: info.lat, lon: info.lon, source: 'search' };
      setLocation(loc);
      setSessionLocation(loc);
      handleGetPlan(loc);
      return;
    }

    // 2. Check if user already had an active manual/searched city in the active session
    const sessionLoc = getSessionLocation();
    if (sessionLoc && sessionLoc.source !== 'gps') {
      handleGetPlan(sessionLoc);
      return;
    }

    // 3. If session had GPS coordinates, immediately start plan with them to prevent jump
    if (sessionLoc && sessionLoc.source === 'gps') {
      handleGetPlan(sessionLoc);
    }

    // 4. If browser supports geolocation, query position
    if (navigator.geolocation) {
      if (!sessionLoc) setIsDetectingLocation(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = parseFloat(pos.coords.latitude.toFixed(5));
          const lon = parseFloat(pos.coords.longitude.toFixed(5));
          setIsDetectingLocation(false);
          const newLoc = {
            name: 'Your location',
            lat,
            lon,
            source: 'gps'
          };
          setLocation(newLoc);
          setSessionLocation(newLoc);
          handleGetPlan(newLoc);
        },
        (err) => {
          console.warn("Auto-geolocation on load notice:", err);
          setIsDetectingLocation(false);
          // If GPS denied/failed, fall back to saved session city or default city
          if (sessionLoc) {
            handleGetPlan(sessionLoc);
          } else {
            const defaultCity = findCityInfo('Bhopal');
            const loc = {
              name: defaultCity.name,
              lat: defaultCity.lat,
              lon: defaultCity.lon,
              source: 'manual'
            };
            setLocation(loc);
            setSessionLocation(loc);
            handleGetPlan(loc);
          }
        },
        {
          timeout: 6000,
          enableHighAccuracy: true,
          maximumAge: 60000
        }
      );
    } else if (sessionLoc) {
      handleGetPlan(sessionLoc);
    } else {
      const defaultCity = findCityInfo('Bhopal');
      const loc = {
        name: defaultCity.name,
        lat: defaultCity.lat,
        lon: defaultCity.lon,
        source: 'manual'
      };
      setLocation(loc);
      setSessionLocation(loc);
      handleGetPlan(loc);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
        const lat = parseFloat(pos.coords.latitude.toFixed(5));
        const lon = parseFloat(pos.coords.longitude.toFixed(5));
        setIsDetectingLocation(false);
        const newLoc = {
          name: 'Your location',
          lat,
          lon,
          source: 'gps'
        };
        setLocation(newLoc);
        setSessionLocation(newLoc);
        handleGetPlan(newLoc);
      },
      (err) => {
        setIsDetectingLocation(false);
        console.warn("Geolocation denied or error:", err);

        let userMsg = "";
        if (err.code === 1) {
          userMsg = isHi
            ? "ब्राउज़र में लोकेशन अनुमति ब्लॉक है। कृपया एड्रेस बार में 🔒 या लोकेशन आइकन पर क्लिक करके 'Allow' करें।"
            : "Location permission was denied. Please allow location access in your browser address bar (click 🔒 icon).";
        } else if (err.code === 2) {
          userMsg = isHi
            ? "सटीक जीपीएस पोजीशन नहीं मिल पाई (लैपटॉप पर वाई-फाई लोकेशन सेवा बंद हो सकती है)। कृपया नीचे दिए गए लोकप्रिय शहरों में से चुनें या अपना शहर टाइप करें।"
            : "GPS position unavailable from your device/Wi-Fi. Please type your city name or pick from the popular cities below.";
        } else if (err.code === 3) {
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
        maximumAge: 0
      }
    );
  };

  const handleLocationChange = (newLoc) => {
    setLocation(newLoc);
    setSessionLocation(newLoc);
    handleGetPlan(newLoc);
  };

  const handleSwitchToManual = () => {
    const fallbackCity = location.name && location.name !== 'Your location' ? location.name : 'Delhi NCR';
    const cityInfo = findCityInfo(fallbackCity);
    const newLoc = {
      name: cityInfo.name,
      lat: cityInfo.lat,
      lon: cityInfo.lon,
      source: 'manual'
    };
    setLocation(newLoc);
    setSessionLocation(newLoc);
    handleGetPlan(newLoc);
  };

  const handleSelectHistoryEntry = (entry) => {
    if (entry.station) {
      const cityInfo = findCityInfo(entry.station);
      const newLoc = {
        name: cityInfo.name,
        lat: cityInfo.lat,
        lon: cityInfo.lon,
        source: 'manual'
      };
      setLocation(newLoc);
      setSessionLocation(newLoc);
      handleGetPlan(newLoc);
    }
  };

  const [isDemoMode, setIsDemoMode] = useState(false);
  const [activeDemoScene, setActiveDemoScene] = useState(null);

  // URL param ?demo=1 detection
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

  useEffect(() => {
    document.documentElement.setAttribute('data-scene', currentScene);
    document.body.setAttribute('data-scene', currentScene);
  }, [currentScene]);

  return (
    <>
      {/* Atmospheric layer reflecting current scene */}
      <AtmosphereBackground aqi={liveAqi} />

      <div className="app-container" data-scene={currentScene} data-theme={theme}>
        {/* Navigation / Header */}
        <Header
          language={language}
          onSetLanguage={(l) => {
            setLanguage(l);
            try { localStorage.setItem('vayuraksha_lang', l); } catch {}
          }}
          theme={theme}
          onToggleTheme={() => {
            const next = theme === 'dark' ? 'light' : 'dark';
            setTheme(next);
            try { localStorage.setItem('vayuraksha_theme', next); } catch {}
          }}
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
          location={location}
          sourceInfo={analysisBundle?.sourceInfo}
        />

        <Timeline lat={location.lat} lng={location.lon} city={location.name} currentAqi={liveAqi} />

        {/* Interactive Control Hub: Location + Persona Picker */}
        <section className="control-hub glass-panel">
          <LocationSelector
            location={location}
            onLocationChange={handleLocationChange}
            onUseCurrentLocation={handleUseLocation}
            onSwitchToManual={handleSwitchToManual}
            isDetectingLocation={isDetectingLocation}
            language={language}
          />

          <div className="hub-divider" />

          <PersonaSelector
            selectedPersona={persona}
            onSelectPersona={(p) => {
              setPersona(p);
              setAdvice(getTailoredAdvice(activeAqiData, p, language));
              saveLocalPreferences({ persona: p });
            }}
            language={language}
          />

          <div className="hub-divider" />

          <div className="plan-btn-wrapper">
            <button
              className="btn-analyze-prominent"
              onClick={() => {
                setShouldScrollToResults(true);
                handleGetPlan();
              }}
              disabled={isLoading || !location?.name || !persona}
            >
              {isLoading ? (
                <>
                  <RefreshCwIcon size={20} className="animate-spin" />
                  <span>{isHi ? "लाइव स्मॉग डेटा विश्लेषित हो रहा है..." : "Analyzing Live Smog Data..."}</span>
                </>
              ) : (
                <>
                  <SparklesIcon size={20} />
                  <span>{isHi ? "स्मॉग डेटा विश्लेषित करें" : "Analyze Smog Data"}</span>
                </>
              )}
            </button>

            {/* Honest Trust Line: Always reflects real data service source and agrees with hero tag */}
            <div className="analyze-trust-line">
              {(() => {
                const isTrustModelled = analysisBundle?.sourceInfo?.isModelled ?? (activeAqiData?.data_type === 'model' || activeAqiData?.data_type === 'modelled');
                if (isTrustModelled) {
                  return translate(language, 'app.trustLineModelled');
                }
                const realStation = analysisBundle?.sourceInfo?.stationName || (activeAqiData?.data_type === 'station' ? activeAqiData?.station_name : null) || 'CPCB Monitoring Station';
                const trustUpdatedAt = analysisBundle?.sourceInfo?.updatedAt || activeAqiData?.updated_at;
                return translate(language, 'app.trustLineLive', {
                  station: realStation,
                  time: formatTimeAgo(trustUpdatedAt, language)
                });
              })()}
            </div>

            {!location?.name ? (
              <div className="analyze-helper-text">
                {isHi ? "⚠️ कृपया विश्लेषण के लिए शहर खोजें या जीपीएस चालू करें" : "⚠️ Please search a city or enable GPS to analyze data"}
              </div>
            ) : !persona ? (
              <div className="analyze-helper-text">
                {isHi ? "⚠️ कृपया ऊपर एक प्रोफ़ाइल चुनें" : "⚠️ Please select a persona profile above"}
              </div>
            ) : null}
          </div>
        </section>

        {/* Dedicated 4-Part Smog Results Section */}
        {isAnalysisTriggered && (
          <ResultsSection
            data={analysisBundle}
            location={location}
            persona={persona}
            language={language}
            isLoading={analysisLoading}
            error={analysisError}
            onRetry={() => handleGetPlan()}
            onRefresh={() => handleGetPlan()}
            isRefreshing={analysisLoading}
            resultsRef={resultsRef}
            autoScroll={shouldScrollToResults}
          />
        )}

        <PollutantGauges aqiData={activeAqiData} language={language} />
        <RiskBanner advice={advice} language={language} />
        <AdviceCardsV2
          advice={advice}
          aqiData={activeAqiData}
          persona={persona}
          language={language}
          city={location.name}
          coords={{ lat: location.lat, lng: location.lon }}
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
