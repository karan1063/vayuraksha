import { describe, it, expect } from 'vitest';
import { generateRealisticDiurnalForecast } from '../services/dataAdapter';

describe('Diurnal Forecast Estimator', () => {
  it('generates 24-hour non-flat diurnal forecast data', () => {
    const baseAqi = 150;
    const forecast = generateRealisticDiurnalForecast(baseAqi);

    expect(forecast.hourly).toHaveLength(24);
    const aqiValues = forecast.hourly.map(h => h.aqi);

    const minAqi = Math.min(...aqiValues);
    const maxAqi = Math.max(...aqiValues);

    // Diurnal variation should be at least 20% between peak morning and afternoon low
    expect(maxAqi - minAqi).toBeGreaterThanOrEqual(baseAqi * 0.2);
    expect(forecast.isEstimated).toBe(true);
  });

  it('correctly calculates cleanest and worst exposure windows', () => {
    const baseAqi = 180;
    const forecast = generateRealisticDiurnalForecast(baseAqi);

    expect(forecast.cleanestWindow).toBeDefined();
    expect(forecast.worstWindow).toBeDefined();

    expect(typeof forecast.cleanestWindow.label).toBe('string');
    expect(typeof forecast.worstWindow.label).toBe('string');

    // Cleanest window AQI must be strictly lower than worst window AQI
    expect(forecast.cleanestWindow.avgAqi).toBeLessThan(forecast.worstWindow.avgAqi);
  });

  it('guarantees Day 1 average matches the base AQI level exactly', () => {
    const baseAqi = 210;
    const forecast = generateRealisticDiurnalForecast(baseAqi);

    expect(forecast.threeDays).toHaveLength(3);
    expect(forecast.threeDays[0].avgAqi).toBe(baseAqi);
    expect(forecast.threeDays[0].tier.tier).toBe('poor');
  });
});
