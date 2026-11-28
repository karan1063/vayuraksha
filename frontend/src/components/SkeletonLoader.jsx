import React from 'react';

export function SkeletonLoader() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1.5rem' }}>
      {/* Hero Skeleton */}
      <div className="glass-panel skeleton" style={{ height: '220px', width: '100%' }} />

      {/* Gauges Skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        <div className="glass-panel skeleton" style={{ height: '140px' }} />
        <div className="glass-panel skeleton" style={{ height: '140px' }} />
      </div>

      {/* Advice Cards Skeleton */}
      <div className="glass-panel skeleton" style={{ height: '70px', width: '100%' }} />
      <div className="glass-panel skeleton" style={{ height: '70px', width: '100%' }} />
      <div className="glass-panel skeleton" style={{ height: '70px', width: '100%' }} />
    </div>
  );
}
