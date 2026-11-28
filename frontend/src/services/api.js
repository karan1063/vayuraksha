const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function fetchHealth() {
  const resp = await fetch(`${API_URL}/api/health`);
  if (!resp.ok) throw new Error(`Health check failed: ${resp.status}`);
  return resp.json();
}

export async function fetchLiveAqi({ lat, lng, city, signal }) {
  const params = new URLSearchParams();
  if (lat !== undefined && lat !== null && lng !== undefined && lng !== null) {
    params.set('lat', lat);
    params.set('lng', lng);
  } else if (city) {
    params.set('city', city.trim());
  } else {
    throw new Error('Either coordinates (lat, lng) or city must be specified.');
  }

  const resp = await fetch(`${API_URL}/api/aqi?${params.toString()}`, { signal });
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || `Error fetching AQI (${resp.status})`);
  }
  return data;
}

export async function requestAdvice({ lat, lng, city, persona, language, deviceId, signal }) {
  const body = {
    persona: persona || 'daily_commuter',
    language: language || 'en',
    device_id: deviceId
  };

  if (lat !== undefined && lat !== null && lng !== undefined && lng !== null) {
    body.lat = lat;
    body.lng = lng;
  } else if (city) {
    body.city = city.trim();
  } else {
    throw new Error('Location is required for advice.');
  }

  const resp = await fetch(`${API_URL}/api/advice`, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'X-Device-Id': deviceId || ''
    },
    body: JSON.stringify(body)
  });

  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || `Failed to generate recommendations (${resp.status})`);
  }
  return data;
}

export async function saveProfile({ deviceId, persona, city, language }) {
  try {
    const resp = await fetch(`${API_URL}/api/profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        device_id: deviceId,
        persona,
        city,
        language
      })
    });
    return resp.json();
  } catch (err) {
    console.warn('Silent failure saving remote profile:', err);
    return null;
  }
}

export async function fetchProfile(deviceId) {
  try {
    const resp = await fetch(`${API_URL}/api/profile/${deviceId}`);
    if (!resp.ok) return null;
    return resp.json();
  } catch {
    return null;
  }
}

export async function fetchHistory(deviceId) {
  try {
    const resp = await fetch(`${API_URL}/api/history?device_id=${encodeURIComponent(deviceId)}`);
    if (!resp.ok) return [];
    return resp.json();
  } catch (err) {
    console.warn('Could not load history:', err);
    return [];
  }
}
