import { describe, it, expect } from 'vitest';
import { findCityInfo, TOP_6_CITIES } from '../utils/cities';
import { getAdapterCacheKey, ADAPTER_CACHE } from '../services/dataAdapter';

describe('Location State & City Resolution', () => {
  it('resolves city coordinates correctly for major Indian cities', () => {
    const delhi = findCityInfo('Delhi NCR');
    expect(delhi.name).toBe('Delhi NCR');
    expect(delhi.lat).toBeCloseTo(28.6139, 3);
    expect(delhi.lon).toBeCloseTo(77.2090, 3);

    const mumbai = findCityInfo('Mumbai');
    expect(mumbai.name).toBe('Mumbai');
    expect(mumbai.lat).toBeCloseTo(19.0760, 3);
    expect(mumbai.lon).toBeCloseTo(72.8777, 3);
  });

  it('provides safe fallback coordinates for unrecognized searched cities', () => {
    const unknown = findCityInfo('Unknown Hill Town');
    expect(unknown).toBeDefined();
    expect(unknown.name).toBe('Unknown Hill Town');
    expect(unknown.lat).toBe(28.6139); // Safe central default
  });

  it('generates consistent cache keys for coordinates vs city names', () => {
    const coordKey = getAdapterCacheKey(28.6139, 77.2090, null);
    expect(coordKey).toBe('coords_28.614_77.209');

    const cityKey = getAdapterCacheKey(null, null, 'Bengaluru');
    expect(cityKey).toBe('city_bengaluru');
  });
});
