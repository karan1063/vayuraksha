// Anonymous device_id generation and localStorage caching
const DEVICE_KEY = 'vayu_device_id';
const PROFILE_KEY = 'vayu_profile_pref';

export function getDeviceId() {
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
}

export function saveLocalPreferences(pref) {
  try {
    const existing = getLocalPreferences();
    const updated = { ...existing, ...pref };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Could not save to localStorage', e);
  }
}

export function getLocalPreferences() {
  try {
    const item = localStorage.getItem(PROFILE_KEY);
    return item ? JSON.parse(item) : { persona: 'daily_commuter', language: 'en', city: 'Bhopal' };
  } catch {
    return { persona: 'daily_commuter', language: 'en', city: 'Bhopal' };
  }
}
