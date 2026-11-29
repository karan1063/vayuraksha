import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AqiDashboardCard } from './AqiDashboardCard';
import { PersonaChecklistCard } from './PersonaChecklistCard';
import { Share2Icon, AlertTriangleIcon, RefreshCwIcon } from '../Icons';
import { translate } from '../../utils/i18n';

// Lazy-load heavier visual modules (Forecast SVG charts & Share canvas modal)
const ForecastSection = lazy(() => import('./ForecastSection').then(m => ({ default: m.ForecastSection })));
const ShareCardModal = lazy(() => import('./ShareCardModal').then(m => ({ default: m.ShareCardModal })));

export function ResultsSection({
  data,
  location,
  persona,
  language,
  isLoading,
  error,
  onRetry,
  onRefresh,
  isRefreshing,
  resultsRef,
  autoScroll = false
}) {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const t = (k, p) => translate(language, k, p);

  // Clean location title: "Current location ({city}-area, India)" only for GPS, else "{city}, India"
  const displayLocationTitle = (() => {
    const isGps = location?.source === 'gps' || data?.locationSource === 'gps';
    const rawCity = location?.name || data?.locationName || 'Delhi NCR';
    const cleanCity = rawCity
      .replace(/^Current location \(/i, '')
      .replace(/-area, India\)$/i, '')
      .replace(/\s*\([^)]*Open-Meteo[^)]*\)/gi, '')
      .replace(/\s*\([^)]*Station[^)]*\)/gi, '')
      .replace(/(,\s*India)+/gi, '')
      .trim();

    if (isGps) {
      return `Current location (${cleanCity || 'Your location'}-area, India)`;
    }
    return `${cleanCity || 'Delhi NCR'}, India`;
  })();

  // Auto-scroll to results ONLY when user explicitly triggers analysis CTA, never on refresh/mount
  useEffect(() => {
    if (autoScroll && (isLoading || data)) {
      if (resultsRef?.current) {
        resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [autoScroll, isLoading, Boolean(data), resultsRef]);

  // Loading Skeleton State
  if (isLoading) {
    return (
      <section ref={resultsRef} className="results-container animate-fade-in" aria-live="polite">
        <div className="results-header-bar">
          <div className="skeleton-line shimmer" style={{ width: '220px', height: '28px' }} />
        </div>

        {/* 1. Dashboard Skeleton */}
        <div className="results-card skeleton-card shimmer" style={{ height: '220px' }}>
          <div className="skeleton-line shimmer" style={{ width: '40%', height: '24px', marginBottom: '16px' }} />
          <div className="skeleton-line shimmer" style={{ width: '60%', height: '60px', marginBottom: '24px' }} />
          <div className="skeleton-grid-row">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="skeleton-box shimmer" style={{ height: '70px', borderRadius: '8px' }} />
            ))}
          </div>
        </div>

        {/* 2. Forecast Skeleton */}
        <div className="results-card skeleton-card shimmer" style={{ height: '260px' }}>
          <div className="skeleton-line shimmer" style={{ width: '30%', height: '20px', marginBottom: '16px' }} />
          <div className="skeleton-box shimmer" style={{ width: '100%', height: '180px', borderRadius: '12px' }} />
        </div>

        {/* 3. Checklist Skeleton */}
        <div className="results-card skeleton-card shimmer" style={{ height: '240px' }}>
          <div className="skeleton-line shimmer" style={{ width: '45%', height: '24px', marginBottom: '16px' }} />
          <div className="skeleton-grid-row">
            <div className="skeleton-box shimmer" style={{ flex: 1, height: '140px' }} />
            <div className="skeleton-box shimmer" style={{ flex: 1, height: '140px' }} />
          </div>
        </div>
      </section>
    );
  }

  // Error State with Retry
  if (error) {
    return (
      <section ref={resultsRef} className="results-container animate-fade-in">
        <div className="results-error-card">
          <AlertTriangleIcon size={36} style={{ color: '#D9383A' }} />
          <h3 className="error-card-title">{t('common.errorTitle')}</h3>
          <p className="error-card-desc">{error || t('common.errorDesc')}</p>
          <button
            type="button"
            className="btn-primary"
            onClick={onRetry}
            style={{ marginTop: '12px', minWidth: '160px' }}
          >
            <RefreshCwIcon size={18} />
            <span>{t('common.retry')}</span>
          </button>
        </div>
      </section>
    );
  }

  if (!data) return null;

  return (
    <section
      ref={resultsRef}
      className="results-container animate-slide-up"
      aria-label="Analysis Results"
    >
      {/* Results Header with Share Button */}
      <div className="results-header-bar">
        <div>
          <h2 className="results-main-title">
            {language === 'hi' ? "स्मॉग विश्लेषण परिणाम" : "Live Smog Analysis"}
          </h2>
          <span className="results-subtitle-tag">
            {displayLocationTitle}
          </span>
        </div>

        <button
          type="button"
          className="btn-share-trigger"
          onClick={() => setIsShareOpen(true)}
          aria-label={t('share.button')}
        >
          <Share2Icon size={18} />
          <span>{t('share.button')}</span>
        </button>
      </div>

      {/* 1. AQI DASHBOARD CARD */}
      <AqiDashboardCard
        data={data}
        location={location}
        language={language}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
      />

      {/* 2. FORECAST SECTION (Lazy-loaded) */}
      <Suspense fallback={<div className="results-card skeleton-card shimmer" style={{ height: '260px' }} />}>
        <ForecastSection
          forecast={data.forecast}
          persona={persona}
          language={language}
        />
      </Suspense>

      {/* 3. PERSONA ACTION CHECKLIST */}
      <PersonaChecklistCard
        persona={persona}
        aqiTier={data.tier}
        language={language}
      />

      {/* 4. SHARE CARD MODAL (Lazy-loaded) */}
      {isShareOpen && (
        <Suspense fallback={null}>
          <ShareCardModal
            isOpen={isShareOpen}
            onClose={() => setIsShareOpen(false)}
            aqiData={data}
            persona={persona}
            language={language}
          />
        </Suspense>
      )}
    </section>
  );
}
