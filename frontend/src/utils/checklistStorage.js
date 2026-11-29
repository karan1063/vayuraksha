/**
 * Checklist State Storage with Daily Reset
 * Persists user ticks for the day, automatically resets when the date changes.
 */

export function getTodayDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function getChecklistStorageKey(dateStr, persona, tierKey) {
  const p = persona || 'daily_commuter';
  const t = typeof tierKey === 'object' ? tierKey.tier || 'moderate' : tierKey || 'moderate';
  return `vayuraksha_chk_${dateStr}_${p}_${t}`;
}

export function loadChecklistState(storageKey) {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    console.warn('[Checklist] Failed to read localStorage:', err);
    return {};
  }
}

export function saveChecklistState(storageKey, state) {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(storageKey, JSON.stringify(state || {}));
    return true;
  } catch (err) {
    console.warn('[Checklist] Failed to write localStorage:', err);
    return false;
  }
}

/**
 * Checks if a stored checklist is from an earlier day (requires reset).
 */
export function isChecklistExpired(savedDateKey, currentDateKey) {
  if (!savedDateKey || !currentDateKey) return true;
  return savedDateKey !== currentDateKey;
}
