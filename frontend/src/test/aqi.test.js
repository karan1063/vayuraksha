import { describe, it, expect } from 'vitest';
import {
  getIndianAqiTier,
  calculateNaqiMarkerPercent,
  formatTimeAgo,
  validateAqiPayload
} from '../services/dataAdapter';

describe('Indian NAQI Category Boundaries', () => {
  it('correctly categorizes Good AQI (0 - 50)', () => {
    expect(getIndianAqiTier(0).tier).toBe('good');
    expect(getIndianAqiTier(25).tier).toBe('good');
    expect(getIndianAqiTier(50).tier).toBe('good');
    expect(getIndianAqiTier(50).color).toBe('#2E9E6B');
  });

  it('correctly categorizes Satisfactory AQI (51 - 100)', () => {
    expect(getIndianAqiTier(51).tier).toBe('satisfactory');
    expect(getIndianAqiTier(75).tier).toBe('satisfactory');
    expect(getIndianAqiTier(100).tier).toBe('satisfactory');
    expect(getIndianAqiTier(100).color).toBe('#68BB59');
  });

  it('correctly categorizes Moderate AQI (101 - 200)', () => {
    expect(getIndianAqiTier(101).tier).toBe('moderate');
    expect(getIndianAqiTier(150).tier).toBe('moderate');
    expect(getIndianAqiTier(200).tier).toBe('moderate');
    expect(getIndianAqiTier(200).color).toBe('#F4B400');
  });

  it('correctly categorizes Poor AQI (201 - 300)', () => {
    expect(getIndianAqiTier(201).tier).toBe('poor');
    expect(getIndianAqiTier(250).tier).toBe('poor');
    expect(getIndianAqiTier(300).tier).toBe('poor');
    expect(getIndianAqiTier(300).color).toBe('#FF7E00');
  });

  it('correctly categorizes Very Poor AQI (301 - 400)', () => {
    expect(getIndianAqiTier(301).tier).toBe('very_poor');
    expect(getIndianAqiTier(350).tier).toBe('very_poor');
    expect(getIndianAqiTier(400).tier).toBe('very_poor');
    expect(getIndianAqiTier(400).color).toBe('#D9383A');
  });

  it('correctly categorizes Severe AQI (401+)', () => {
    expect(getIndianAqiTier(401).tier).toBe('severe');
    expect(getIndianAqiTier(450).tier).toBe('severe');
    expect(getIndianAqiTier(500).tier).toBe('severe');
    expect(getIndianAqiTier(500).color).toBe('#7E0023');
  });

  it('handles negative or invalid values safely', () => {
    expect(getIndianAqiTier(-10).tier).toBe('good');
    expect(getIndianAqiTier(null).tier).toBe('good');
    expect(getIndianAqiTier(undefined).tier).toBe('good');
  });
});

describe('NAQI Marker Percentage Calculation', () => {
  it('maps boundary values accurately to [0, 100]% range', () => {
    expect(calculateNaqiMarkerPercent(0)).toBe(0);
    expect(calculateNaqiMarkerPercent(50)).toBeCloseTo(16.66, 1);
    expect(calculateNaqiMarkerPercent(100)).toBeCloseTo(33.33, 1);
    expect(calculateNaqiMarkerPercent(200)).toBeCloseTo(50.0, 1);
    expect(calculateNaqiMarkerPercent(300)).toBeCloseTo(66.66, 1);
    expect(calculateNaqiMarkerPercent(400)).toBeCloseTo(83.33, 1);
    expect(calculateNaqiMarkerPercent(500)).toBe(100);
    expect(calculateNaqiMarkerPercent(999)).toBe(100);
  });
});

describe('AQI Response Schema Validation', () => {
  it('validates and sanitizes finite numbers in AQI payload', () => {
    const raw = {
      aqi: '145',
      pm25: '35.4',
      pm10: '78.2',
      no2: '21.0',
      o3: '15.5',
      so2: '8.1',
      co: '0.9',
      temperature: '26.5',
      humidity: '60',
      wind: '3.1'
    };
    const validated = validateAqiPayload(raw);
    expect(validated).not.toBeNull();
    expect(validated.aqi).toBe(145);
    expect(validated.pm25).toBe(35.4);
    expect(validated.pm10).toBe(78.2);
    expect(validated.temperature).toBe(26.5);
  });

  it('rejects invalid or non-finite AQI payload', () => {
    expect(validateAqiPayload(null)).toBeNull();
    expect(validateAqiPayload({ aqi: 'NaN' })).toBeNull();
    expect(validateAqiPayload({ aqi: -5 })).toBeNull();
  });
});
