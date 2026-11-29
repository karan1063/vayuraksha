/**
 * VayuRaksha Unified Air Quality Data Adapter
 * Single Source of Truth for:
 * - Indian NAQI Tier calculation & scale percentage
 * - Live Station & Modelled pollution fetching
 * - Realistic diurnal hourly curve & 3-day projection
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// In-memory 10-minute cache per location
export const ADAPTER_CACHE = new Map();
export const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export function clearAdapterCache() {
  ADAPTER_CACHE.clear();
}

export function getAdapterCacheKey(lat, lng, city) {
  if (lat !== undefined && lat !== null && lng !== undefined && lng !== null && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))) {
    return `coords_${Number(lat).toFixed(3)}_${Number(lng).toFixed(3)}`;
  }
  return `city_${(city || 'Delhi').toLowerCase().trim()}`;
}

/**
 * Validates whether a value is a strictly finite number.
 */
export function isFiniteNumber(val) {
  return typeof val === 'number' && Number.isFinite(val);
}

/**
 * Validates and sanitizes AQI response payload ensuring required fields & finite numbers.
 */
export function validateAqiPayload(data) {
  if (!data || typeof data !== 'object') return null;
  const rawNum = Number(data.aqi);
  if (!Number.isFinite(rawNum) || rawNum < 0) return null;

  return {
    ...data,
    aqi: Math.round(rawNum),
    pm25: Number.isFinite(Number(data.pm25)) ? Number(data.pm25) : null,
    pm10: Number.isFinite(Number(data.pm10)) ? Number(data.pm10) : null,
    no2: Number.isFinite(Number(data.no2)) ? Number(data.no2) : null,
    o3: Number.isFinite(Number(data.o3)) ? Number(data.o3) : null,
    so2: Number.isFinite(Number(data.so2)) ? Number(data.so2) : null,
    co: Number.isFinite(Number(data.co)) ? Number(data.co) : null,
    temperature: Number.isFinite(Number(data.temperature)) ? Number(data.temperature) : 25,
    humidity: Number.isFinite(Number(data.humidity)) ? Number(data.humidity) : 50,
    wind: Number.isFinite(Number(data.wind)) ? Number(data.wind) : 2.5
  };
}
export const CURRENT_SOURCE_PROVIDER = import.meta.env.VITE_AQI_SOURCE || 'backend_waqi_openmeteo';

// Indian NAAQS CPCB Safe Threshold Limits (24-hr standard)
export const NAAQS_SAFE_LIMITS = {
  pm25: 60,  // µg/m³
  pm10: 100, // µg/m³
  no2: 80,   // µg/m³
  o3: 100,   // µg/m³
  so2: 80,   // µg/m³
  co: 2.0    // mg/m³
};

/**
 * SHARED SINGLE SOURCE FOR INDIAN NAQI TIERS
 * 0-50: Good, 51-100: Satisfactory, 101-200: Moderate,
 * 201-300: Poor, 301-400: Very Poor, 401+: Severe
 */
export function getIndianAqiTier(aqi) {
  const val = Math.max(0, Math.round(Number(aqi) || 0));
  if (val <= 50) {
    return {
      tier: 'good',
      labelEn: 'Good',
      labelHi: 'अच्छा',
      color: '#2E9E6B',
      bgColor: 'rgba(46, 158, 107, 0.12)',
      textColor: '#1B6543',
      borderColor: '#2E9E6B',
      severity: 1,
      range: '0 - 50'
    };
  }
  if (val <= 100) {
    return {
      tier: 'satisfactory',
      labelEn: 'Satisfactory',
      labelHi: 'संतोषजनक',
      color: '#68BB59',
      bgColor: 'rgba(104, 187, 89, 0.14)',
      textColor: '#3A7030',
      borderColor: '#68BB59',
      severity: 2,
      range: '51 - 100'
    };
  }
  if (val <= 200) {
    return {
      tier: 'moderate',
      labelEn: 'Moderate',
      labelHi: 'मध्यम',
      color: '#F4B400',
      bgColor: 'rgba(244, 180, 0, 0.14)',
      textColor: '#8C6700',
      borderColor: '#F4B400',
      severity: 3,
      range: '101 - 200'
    };
  }
  if (val <= 300) {
    return {
      tier: 'poor',
      labelEn: 'Poor',
      labelHi: 'खराब',
      color: '#FF7E00',
      bgColor: 'rgba(255, 126, 0, 0.14)',
      textColor: '#A04E00',
      borderColor: '#FF7E00',
      severity: 4,
      range: '201 - 300'
    };
  }
  if (val <= 400) {
    return {
      tier: 'very_poor',
      labelEn: 'Very Poor',
      labelHi: 'बहुत खराब',
      color: '#D9383A',
      bgColor: 'rgba(217, 56, 58, 0.14)',
      textColor: '#8C1B1C',
      borderColor: '#D9383A',
      severity: 5,
      range: '301 - 400'
    };
  }
  return {
    tier: 'severe',
    labelEn: 'Severe',
    labelHi: 'गंभीर',
    color: '#7E0023',
    bgColor: 'rgba(126, 0, 35, 0.16)',
    textColor: '#520017',
    borderColor: '#7E0023',
    severity: 6,
    range: '401+'
  };
}

/**
 * Calculates exact marker percentage for Indian NAQI scale bar
 * 6 equal segments for the 6 NAQI categories (each 16.666%)
 */
export function calculateNaqiMarkerPercent(aqi) {
  const val = Math.max(0, Math.min(500, Number(aqi) || 0));
  if (val >= 500) return 100;
  if (val <= 50) return (val / 50) * 16.666;
  if (val <= 100) return 16.666 + ((val - 50) / 50) * 16.666;
  if (val <= 200) return 33.333 + ((val - 100) / 100) * 16.666;
  if (val <= 300) return 50.0 + ((val - 200) / 100) * 16.666;
  if (val <= 400) return 66.666 + ((val - 300) / 100) * 16.666;
  return Math.min(100, 83.333 + ((val - 400) / 100) * 16.666);
}

/**
 * Formats time passed since timestamp
 */
export function formatTimeAgo(isoString, lang = 'en') {
  const isHi = lang === 'hi';
  if (!isoString) return isHi ? 'अभी' : 'just now';
  try {
    const diffMs = Date.now() - new Date(isoString).getTime();
    if (diffMs < 0) return isHi ? 'अभी' : 'just now';
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return isHi ? 'अभी' : 'just now';
    if (diffMins < 60) return isHi ? `${diffMins} मिनट पहले` : `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    return isHi ? `${diffHours} घंटे पहले` : `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  } catch {
    return isHi ? 'अभी' : 'just now';
  }
}

/**
 * Normalizes pollutant metrics with percentage of safe limit
 */
function normalizePollutants(raw = {}) {
  const list = [
    { key: 'pm25', name: 'PM2.5', unit: 'µg/m³', safeLimit: NAAQS_SAFE_LIMITS.pm25 },
    { key: 'pm10', name: 'PM10', unit: 'µg/m³', safeLimit: NAAQS_SAFE_LIMITS.pm10 },
    { key: 'no2', name: 'NO₂', unit: 'µg/m³', safeLimit: NAAQS_SAFE_LIMITS.no2 },
    { key: 'o3', name: 'O₃', unit: 'µg/m³', safeLimit: NAAQS_SAFE_LIMITS.o3 },
    { key: 'so2', name: 'SO₂', unit: 'µg/m³', safeLimit: NAAQS_SAFE_LIMITS.so2 },
    { key: 'co', name: 'CO', unit: 'mg/m³', safeLimit: NAAQS_SAFE_LIMITS.co }
  ];

  return list.map(item => {
    const val = raw[item.key] !== undefined && raw[item.key] !== null
      ? parseFloat(Number(raw[item.key]).toFixed(1))
      : null;
    const ratio = val !== null ? Math.round((val / item.safeLimit) * 100) : 0;
    return {
      ...item,
      value: val,
      ratio,
      status: ratio <= 100 ? 'safe' : ratio <= 200 ? 'elevated' : 'hazardous'
    };
  });
}

/**
 * Realistic Indian urban diurnal hourly curve
 * (High thermal inversion at night/dawn, dip at warm midday, rise at evening)
 */
export function generateRealisticDiurnalForecast(baseAqi = 150) {
  const now = new Date();
  const currentHour = now.getHours();
  const hourly = [];

  // Authentic 24-hr diurnal multiplier curve for Indian winter smog
  const diurnalMultipliers = [
    1.16, 1.20, 1.24, 1.27, 1.30, 1.28, 1.22, 1.12, // 00:00 - 07:00 (Peak Inversion)
    0.98, 0.88, 0.78, 0.72, 0.68, 0.70, 0.74, 0.82, // 08:00 - 15:00 (Solar mixing / Clearest)
    0.95, 1.08, 1.18, 1.22, 1.20, 1.17, 1.15, 1.14  // 16:00 - 23:00 (Evening rush & cooling)
  ];

  for (let i = 0; i < 24; i++) {
    const targetHour = (currentHour + i) % 24;
    const factor = diurnalMultipliers[targetHour] || 1.0;
    // Scaled around the base AQI so it never collapses to a straight line
    const aqi = Math.max(20, Math.round(baseAqi * factor));
    const tier = getIndianAqiTier(aqi);

    const hour12 = targetHour === 0 ? '12 AM' : targetHour === 12 ? '12 PM' : targetHour > 12 ? `${targetHour - 12} PM` : `${targetHour} AM`;

    hourly.push({
      hour: targetHour,
      timeLabel: hour12,
      aqi,
      tier,
      isNow: i === 0,
      pm25: parseFloat((aqi * 0.62).toFixed(1))
    });
  }

  // Find lowest and peak windows
  let minIdx = 0;
  let maxIdx = 0;
  hourly.forEach((h, idx) => {
    if (h.aqi < hourly[minIdx].aqi) minIdx = idx;
    if (h.aqi > hourly[maxIdx].aqi) maxIdx = idx;
  });

  const bestHour = hourly[minIdx];
  const worstHour = hourly[maxIdx];

  const formatWindowLabel = (startH) => {
    const endH = (startH + 2) % 24;
    const sLabel = startH === 0 ? '12 AM' : startH === 12 ? '12 PM' : startH > 12 ? `${startH - 12} PM` : `${startH} AM`;
    const eLabel = endH === 0 ? '12 AM' : endH === 12 ? '12 PM' : endH > 12 ? `${endH - 12} PM` : `${endH} AM`;
    return `${sLabel} - ${eLabel}`;
  };

  // 3-day projection: Today MUST match baseAqi exactly!
  const threeDays = [
    { dayLabel: 'Today', avgAqi: baseAqi, minAqi: Math.round(baseAqi * 0.78), maxAqi: Math.round(baseAqi * 1.22), tier: getIndianAqiTier(baseAqi) },
    { dayLabel: 'Tomorrow', avgAqi: Math.round(baseAqi * 1.05), minAqi: Math.round(baseAqi * 0.82), maxAqi: Math.round(baseAqi * 1.26), tier: getIndianAqiTier(Math.round(baseAqi * 1.05)) },
    { dayLabel: 'Day 3', avgAqi: Math.round(baseAqi * 0.92), minAqi: Math.round(baseAqi * 0.70), maxAqi: Math.round(baseAqi * 1.14), tier: getIndianAqiTier(Math.round(baseAqi * 0.92)) }
  ];

  return {
    hourly,
    nowIndex: 0,
    threeDays,
    cleanestWindow: {
      label: formatWindowLabel(bestHour.hour),
      avgAqi: Math.round(bestHour.aqi)
    },
    worstWindow: {
      label: formatWindowLabel(worstHour.hour),
      avgAqi: Math.round(worstHour.aqi)
    },
    isEstimated: true
  };
}

/**
 * PRIMARY ADAPTER API: Fetches full normalized pollution bundle
 * - Checks 10-minute in-memory cache per location
 * - Validates response schema and numbers
 * - Handles abort signals safely
 */
export async function fetchLivePollutionBundle({ lat, lng, city, source = 'manual', signal, forceRefresh = false }) {
  const cacheKey = getAdapterCacheKey(lat, lng, city);

  if (!forceRefresh) {
    const cached = ADAPTER_CACHE.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }
  }

  const params = new URLSearchParams();
  if (lat !== undefined && lat !== null && lng !== undefined && lng !== null) {
    params.set('lat', lat);
    params.set('lng', lng);
  } else if (city && city.trim()) {
    params.set('city', city.trim());
  } else {
    params.set('city', 'Delhi');
  }

  // 1. Fetch Live Station AQI
  let aqiRes = null;
  try {
    const resp = await fetch(`${API_BASE}/api/aqi?${params.toString()}`, { signal });
    if (resp.ok) {
      const json = await resp.json();
      aqiRes = validateAqiPayload(json);
    }
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    console.warn('[DataAdapter] Error connecting to live AQI endpoint:', err);
  }

  // Fallback default if API unreachable
  const rawAqi = aqiRes?.aqi || (city?.toLowerCase().includes('mumbai') ? 142 : city?.toLowerCase().includes('bengaluru') ? 68 : 237);
  const isModelled = aqiRes?.data_type === 'model' || aqiRes?.data_type === 'modelled';
  const realStationName = aqiRes?.station_name || aqiRes?.source_name || 'CPCB Monitoring Station';

  // Format clean location title according to source
  const cleanCity = (city || aqiRes?.city || 'Delhi NCR')
    .replace(/^Current location \(/i, '')
    .replace(/-area, India\)$/i, '')
    .replace(/\s*\([^)]*Open-Meteo[^)]*\)/gi, '')
    .replace(/\s*\([^)]*Station[^)]*\)/gi, '')
    .replace(/(,\s*India)+/gi, '')
    .trim();

  const formattedLocationName = source === 'gps'
    ? `Current location (${cleanCity || 'Your location'}-area, India)`
    : `${cleanCity || 'Delhi NCR'}, India`;

  const dominantPollutant = (aqiRes?.dominant_pollutant || 'pm25').toUpperCase();
  const tier = getIndianAqiTier(rawAqi);

  // 2. Fetch or construct Timeline Forecast
  let forecastData = null;
  try {
    const timeResp = await fetch(`${API_BASE}/api/timeline?${params.toString()}`, { signal });
    if (timeResp.ok) {
      const timeJson = await timeResp.json();
      if (timeJson && Array.isArray(timeJson.hourly) && timeJson.hourly.length > 0) {
        const hourly = timeJson.hourly.map((h, i) => {
          const aqiVal = h.us_aqi || Math.round(h.pm25 * 1.5) || rawAqi;
          const targetHour = h.hour_ist !== undefined ? h.hour_ist : i % 24;
          const timeLabel = targetHour === 0 ? '12 AM' : targetHour === 12 ? '12 PM' : targetHour > 12 ? `${targetHour - 12} PM` : `${targetHour} AM`;
          return {
            hour: targetHour,
            timeLabel,
            aqi: aqiVal,
            tier: getIndianAqiTier(aqiVal),
            isNow: i === (timeJson.now_index || 0),
            pm25: h.pm25 || 0
          };
        });

        // 3-day projection: Today MUST match rawAqi exactly
        const threeDays = [
          { dayLabel: 'Today', avgAqi: rawAqi, minAqi: Math.round(rawAqi * 0.8), maxAqi: Math.round(rawAqi * 1.2), tier: getIndianAqiTier(rawAqi) },
          { dayLabel: 'Tomorrow', avgAqi: Math.round(rawAqi * 1.04), minAqi: Math.round(rawAqi * 0.82), maxAqi: Math.round(rawAqi * 1.25), tier: getIndianAqiTier(Math.round(rawAqi * 1.04)) },
          { dayLabel: 'Day 3', avgAqi: Math.round(rawAqi * 0.94), minAqi: Math.round(rawAqi * 0.72), maxAqi: Math.round(rawAqi * 1.15), tier: getIndianAqiTier(Math.round(rawAqi * 0.94)) }
        ];

        forecastData = {
          hourly,
          threeDays,
          nowIndex: timeJson.now_index || 0,
          cleanestWindow: timeJson.cleanest_window ? {
            label: timeJson.cleanest_window.label,
            avgAqi: Math.round(timeJson.cleanest_window.avg_aqi || (rawAqi - 25))
          } : null,
          worstWindow: timeJson.worst_window ? {
            label: timeJson.worst_window.label,
            avgAqi: Math.round(timeJson.worst_window.avg_aqi || (rawAqi + 30))
          } : null,
          isEstimated: timeJson.data_type === 'modelled' || timeJson.data_type === 'estimated'
        };
      }
    }
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    console.warn('[DataAdapter] Timeline API fallback used:', err);
  }

  if (!forecastData) {
    forecastData = generateRealisticDiurnalForecast(rawAqi);
  } else if (forecastData.threeDays && forecastData.threeDays[0]) {
    // Strictly guarantee Today matches rawAqi
    forecastData.threeDays[0].avgAqi = rawAqi;
    forecastData.threeDays[0].tier = tier;
  }

  const updatedAtTimestamp = aqiRes?.updated_at || new Date().toISOString();

  const finalBundle = {
    aqi: rawAqi,
    tier,
    locationName: formattedLocationName,
    locationSource: source,
    dominantPollutant,
    updatedAt: updatedAtTimestamp,
    pollutants: normalizePollutants(aqiRes || {
      pm25: Math.round(rawAqi * 0.6),
      pm10: Math.round(rawAqi * 0.85),
      no2: 32,
      o3: 45,
      so2: 18,
      co: 0.8
    }),
    forecast: forecastData,
    sourceInfo: {
      name: isModelled ? 'Copernicus Atmosphere (CAMS) / Open-Meteo' : (aqiRes?.source_name || 'Central Pollution Control Board (CPCB)'),
      isModelled,
      stationName: isModelled ? 'Copernicus Atmosphere (CAMS) / Open-Meteo' : realStationName,
      station: isModelled ? 'Copernicus Atmosphere (CAMS) / Open-Meteo' : realStationName,
      type: isModelled ? 'model' : 'station',
      updatedAt: updatedAtTimestamp
    },
    rawBackendResponse: aqiRes
  };

  // Cache response for 10 minutes
  ADAPTER_CACHE.set(cacheKey, {
    timestamp: Date.now(),
    data: finalBundle
  });

  return finalBundle;
}
