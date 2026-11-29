/**
 * Safe LocalStorage Wrapper:
 * Stores ONLY theme, language, and anonymous device identifier.
 * Never stores raw GPS coordinates or location history in localStorage.
 * Every operation is protected with try/catch to avoid crashes in private/incognito modes.
 */

const THEME_KEY = 'vayuraksha_theme';
const LANG_KEY = 'vayuraksha_lang';
const DEVICE_KEY = 'vayu_device_id';

export function getStoredTheme() {
  try {
    if (typeof window === 'undefined') return 'light';
    const val = localStorage.getItem(THEME_KEY);
    return val === 'dark' || val === 'light' ? val : null;
  } catch {
    return null;
  }
}

export function setStoredTheme(theme) {
  try {
    if (typeof window === 'undefined') return;
    if (theme === 'dark' || theme === 'light') {
      localStorage.setItem(THEME_KEY, theme);
    }
  } catch (err) {
    console.warn('[Storage] Could not save theme:', err);
  }
}

export function getStoredLanguage() {
  try {
    if (typeof window === 'undefined') return 'en';
    const val = localStorage.getItem(LANG_KEY);
    return val === 'en' || val === 'hi' ? val : null;
  } catch {
    return null;
  }
}

export function setStoredLanguage(lang) {
  try {
    if (typeof window === 'undefined') return;
    if (lang === 'en' || lang === 'hi') {
      localStorage.setItem(LANG_KEY, lang);
    }
  } catch (err) {
    console.warn('[Storage] Could not save language:', err);
  }
}

export function getDeviceId() {
  try {
    if (typeof window === 'undefined') return 'dev_temp';
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        id = 'dev_' + crypto.randomUUID().slice(0, 16);
      } else {
        id = 'dev_' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
      }
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return 'dev_fallback';
  }
}

/**
 * Backward compatibility helpers (strictly restricted to theme/lang)
 */
export function saveLocalPreferences(pref) {
  if (!pref || typeof pref !== 'object') return;
  if (pref.theme) setStoredTheme(pref.theme);
  if (pref.language) setStoredLanguage(pref.language);
}

export function getLocalPreferences() {
  return {
    language: getStoredLanguage() || 'en',
    theme: getStoredTheme() || 'light',
    persona: 'daily_commuter'
  };
}

/**
 * Session State Caching:
 * Preserves the user's active AQI readings, location, and analysis across page refreshes
 * within the active browser session so the AQI meter never violently flashes to an arbitrary
 * default number on page refresh or reload.
 */
const SESSION_AQI_KEY = 'vayu_session_aqi';
const SESSION_LOC_KEY = 'vayu_session_loc';
const SESSION_BUNDLE_KEY = 'vayu_session_bundle';

export function getSessionAqiData() {
  try {
    if (typeof window === 'undefined') return null;
    const str = sessionStorage.getItem(SESSION_AQI_KEY);
    return str ? JSON.parse(str) : null;
  } catch {
    return null;
  }
}

export function setSessionAqiData(data) {
  try {
    if (typeof window === 'undefined' || !data) return;
    sessionStorage.setItem(SESSION_AQI_KEY, JSON.stringify(data));
  } catch {}
}

export function getSessionLocation() {
  try {
    if (typeof window === 'undefined') return null;
    const str = sessionStorage.getItem(SESSION_LOC_KEY);
    return str ? JSON.parse(str) : null;
  } catch {
    return null;
  }
}

export function setSessionLocation(loc) {
  try {
    if (typeof window === 'undefined' || !loc) return;
    sessionStorage.setItem(SESSION_LOC_KEY, JSON.stringify(loc));
  } catch {}
}

export function getSessionAnalysisBundle() {
  try {
    if (typeof window === 'undefined') return null;
    const str = sessionStorage.getItem(SESSION_BUNDLE_KEY);
    return str ? JSON.parse(str) : null;
  } catch {
    return null;
  }
}

export function setSessionAnalysisBundle(bundle) {
  try {
    if (typeof window === 'undefined' || !bundle) return;
    sessionStorage.setItem(SESSION_BUNDLE_KEY, JSON.stringify(bundle));
  } catch {}
}
