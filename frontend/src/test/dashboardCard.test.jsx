import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AqiDashboardCard } from '../components/results/AqiDashboardCard';
import { getIndianAqiTier } from '../services/dataAdapter';

describe('AqiDashboardCard Render Test', () => {
  const mockData = {
    aqi: 145,
    tier: getIndianAqiTier(145),
    locationName: 'Bhopal, India',
    dominantPollutant: 'PM2.5',
    updatedAt: new Date().toISOString(),
    pollutants: [
      { name: 'PM2.5', label: 'PM2.5', value: 42.5, unit: 'µg/m³', safeLimit: 60, pctOfLimit: 71, color: '#68BB59' },
      { name: 'PM10', label: 'PM10', value: 68.0, unit: 'µg/m³', safeLimit: 100, pctOfLimit: 68, color: '#68BB59' },
      { name: 'NO2', label: 'NO₂', value: 18.5, unit: 'µg/m³', safeLimit: 80, pctOfLimit: 23, color: '#2E9E6B' },
      { name: 'O3', label: 'O₃', value: 35.0, unit: 'µg/m³', safeLimit: 100, pctOfLimit: 35, color: '#2E9E6B' }
    ]
  };

  it('renders large AQI number, location name, and Indian NAQI category badge for manual location', () => {
    render(
      <AqiDashboardCard
        data={mockData}
        location={{ name: 'Bhopal', source: 'manual' }}
        language="en"
        onRefresh={vi.fn()}
        isRefreshing={false}
      />
    );

    // Large AQI value
    expect(screen.getByText('145')).toBeInTheDocument();

    // Category badge
    expect(screen.getByText('Moderate')).toBeInTheDocument();

    // Location name formatted as "{city}, India" for manual
    expect(screen.getByText('Bhopal, India')).toBeInTheDocument();

    // Dominant pollutant and pollutant name
    const pm25Elements = screen.getAllByText('PM2.5');
    expect(pm25Elements.length).toBeGreaterThanOrEqual(1);

    // Safe limits and units
    expect(screen.getByText('42.5')).toBeInTheDocument();
    expect(screen.getAllByText('µg/m³').length).toBeGreaterThanOrEqual(1);
  });

  it('renders "Current location ({city}-area, India)" when source is GPS', () => {
    render(
      <AqiDashboardCard
        data={mockData}
        location={{ name: 'Bhopal', source: 'gps' }}
        language="en"
        onRefresh={vi.fn()}
        isRefreshing={false}
      />
    );

    expect(screen.getByText('Current location (Bhopal-area, India)')).toBeInTheDocument();
  });

  it('renders refresh icon button with accessible aria-label', () => {
    const handleRefresh = vi.fn();
    render(
      <AqiDashboardCard
        data={mockData}
        language="en"
        onRefresh={handleRefresh}
        isRefreshing={false}
      />
    );

    const refreshBtn = screen.getByRole('button', { name: /Refresh/i });
    expect(refreshBtn).toBeInTheDocument();
  });
});
