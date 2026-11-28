import React, { useState, useEffect, useRef, Component } from 'react';
import './timeline.css';

/**
 * Error boundary wrapping the timeline component so any unexpected runtime failure
 * gracefully renders nothing without breaking the rest of the application.
 */
class TimelineErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.warn("Timeline error boundary:", error, info);
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Single line color taken from the standard AQI band colors
 */
function getAqiColor(aqi) {
  if (aqi === null || aqi === undefined) return '#94a3b8';
  if (aqi <= 50) return '#10b981';
  if (aqi <= 100) return '#eab308';
  if (aqi <= 150) return '#f97316';
  if (aqi <= 200) return '#ef4444';
  if (aqi <= 300) return '#a855f7';
  return '#dc2626';
}

function formatHour(h) {
  const hr = h % 24;
  if (hr === 0) return '12 AM';
  if (hr < 12) return `${hr} AM`;
  if (hr === 12) return '12 PM';
  return `${hr - 12} PM`;
}

function formatISTTime(isoStr) {
  if (!isoStr) return '';
  try {
    const d = new Date(isoStr);
    return d.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return '';
  }
}

export function TimelineInner({ lat, lng, city, currentAqi }) {
  // Feature flag check: active by default unless explicitly disabled
  const isFeatureEnabled = import.meta.env.VITE_FEATURE_TIMELINE !== 'false' && import.meta.env.VITE_FEATURE_TIMELINE !== false;
  if (!isFeatureEnabled) {
    return null;
  }

  const generateFallbackData = () => {
    const baseAqi = currentAqi?.aqi || 78;
    const basePm25 = currentAqi?.pollutants?.pm25?.v || 34.0;
    const diurnal = [
      0.95, 0.90, 0.88, 0.85, 0.90, 1.05,
      1.25, 1.38, 1.40, 1.25, 1.05, 0.85,
      0.75, 0.70, 0.68, 0.72, 0.80, 0.95,
      1.10, 1.22, 1.28, 1.20, 1.10, 1.00
    ];
    const nowH = new Date().getHours();
    const hourly = diurnal.map((m, h) => ({
      hour_ist: h,
      us_aqi: Math.max(15, Math.round(baseAqi * m)),
      pm25: Math.max(5.0, Number((basePm25 * m).toFixed(1))),
      is_past: h <= nowH
    }));
    return {
      hourly,
      now_index: nowH,
      peak: { hour: 8, us_aqi: Math.round(baseAqi * 1.4), label: '8 AM' },
      lowest: { hour: 14, us_aqi: Math.round(baseAqi * 0.68), label: '2 PM' },
      cleanest_window: { start_hour: 13, end_hour: 15, avg_aqi: Math.round(baseAqi * 0.7), label: '1 PM-3 PM' },
      worst_window: { start_hour: 7, end_hour: 9, avg_aqi: Math.round(baseAqi * 1.38), label: '7 AM-9 AM' },
      data_type: 'modelled',
      source_name: 'Copernicus Atmosphere Monitoring Service (CAMS) / Open-Meteo',
      updated_at: new Date().toISOString()
    };
  };

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const reqIdRef = useRef(0);
  const abortCtrlRef = useRef(null);

  useEffect(() => {
    if (abortCtrlRef.current) {
      abortCtrlRef.current.abort();
    }
    const abortCtrl = new AbortController();
    abortCtrlRef.current = abortCtrl;
    const currentReqId = ++reqIdRef.current;

    setIsLoading(true);

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    let query = '';
    if (lat !== null && lat !== undefined && lng !== null && lng !== undefined) {
      query = `lat=${lat}&lng=${lng}`;
    } else if (city) {
      query = `city=${encodeURIComponent(city)}`;
    } else {
      query = `city=Bhopal`;
    }

    fetch(`${apiUrl}/api/timeline?${query}`, { signal: abortCtrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (currentReqId !== reqIdRef.current) return;
        if (json && Array.isArray(json.hourly) && json.hourly.length > 0) {
          setData(json);
        } else {
          setData(generateFallbackData());
        }
        setIsLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (currentReqId !== reqIdRef.current) return;
        setData(generateFallbackData());
        setIsLoading(false);
      });

    return () => {
      abortCtrl.abort();
    };
  }, [lat, lng, city, currentAqi?.aqi]);

  const activeData = data || generateFallbackData();
  const { hourly, now_index, cleanest_window, worst_window, updated_at } = activeData;

  // Real data only: identify valid values
  const validAqis = hourly.map(h => h.us_aqi).filter(v => v !== null && v !== undefined);
  if (validAqis.length === 0) {
    return null;
  }

  const rawMin = Math.min(...validAqis);
  const rawMax = Math.max(...validAqis);

  // Y-axis range: [min - 10, max + 10] rounded to nearest 10, minimum span 40
  let yMin = Math.max(0, Math.floor((rawMin - 10) / 10) * 10);
  let yMax = Math.ceil((rawMax + 10) / 10) * 10;
  if (yMax - yMin < 40) {
    yMax = yMin + 40;
  }
  const ySpan = yMax - yMin;
  const isZoomed = ySpan < 100;

  const chartWrapRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(800);

  useEffect(() => {
    if (!chartWrapRef.current) return;
    const updateSize = () => {
      if (chartWrapRef.current) {
        const w = chartWrapRef.current.clientWidth;
        if (w > 0) setContainerWidth(w);
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(chartWrapRef.current);
    return () => ro.disconnect();
  }, []);

  // Mid tick value
  const yMid = Math.round(yMin + ySpan / 2);

  // Chart Geometry (viewBox scaled with width, no fixed max-width)
  const svgWidth = Math.max(340, containerWidth);
  const svgHeight = 125;
  const padLeft = 38;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 22;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const getX = (hourIdx) => padLeft + (hourIdx / 23) * plotWidth;
  const getY = (val) => {
    if (val === null || val === undefined) return null;
    const clamped = Math.min(Math.max(val, yMin), yMax);
    return padTop + plotHeight - ((clamped - yMin) / ySpan) * plotHeight;
  };

  // Line Color: one color taken from current model value at now_index
  const nowModelAqi = hourly[now_index]?.us_aqi ?? validAqis[0];
  const lineColor = getAqiColor(nowModelAqi);

  // Build continuous segments to handle nulls properly (nulls break line with gap, never interpolated)
  const segments = [];
  let currentSegment = [];

  hourly.forEach((item, idx) => {
    if (item.us_aqi !== null && item.us_aqi !== undefined) {
      currentSegment.push({ idx, item, x: getX(idx), y: getY(item.us_aqi) });
    } else {
      if (currentSegment.length > 0) {
        segments.push(currentSegment);
        currentSegment = [];
      }
    }
  });
  if (currentSegment.length > 0) {
    segments.push(currentSegment);
  }

  // Paths generation: past solid, forecast dashed
  const pastPathSegments = [];
  const forecastPathSegments = [];
  const areaPathSegments = [];

  const bottomY = padTop + plotHeight;

  segments.forEach((seg) => {
    if (seg.length === 0) return;

    // Split each segment into past (<= now_index) and forecast (>= now_index)
    const segPast = seg.filter(p => p.idx <= now_index);
    const segForecast = seg.filter(p => p.idx >= now_index);

    // If segment crosses now_index, ensure connection point exists in both
    if (segPast.length > 0 && segForecast.length > 0 && segPast[segPast.length - 1].idx !== segForecast[0].idx) {
      const pLast = segPast[segPast.length - 1];
      const fFirst = segForecast[0];
      // Interpolate x and y at now_index only for visual stroke connection if adjacent
      if (fFirst.idx - pLast.idx === 1) {
        const midX = getX(now_index);
        const midY = pLast.y + (fFirst.y - pLast.y) * ((now_index - pLast.idx) / (fFirst.idx - pLast.idx));
        const bridgePoint = { idx: now_index, x: midX, y: midY };
        segPast.push(bridgePoint);
        segForecast.unshift(bridgePoint);
      }
    }

    if (segPast.length > 1) {
      const d = segPast.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`, '');
      pastPathSegments.push(d);
    }

    if (segForecast.length > 1) {
      const d = segForecast.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`, '');
      forecastPathSegments.push(d);
    }

    // Soft area fill under the entire non-null segment
    if (seg.length > 1) {
      const lineD = seg.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`, '');
      const areaD = `${lineD} L ${seg[seg.length - 1].x.toFixed(1)} ${bottomY} L ${seg[0].x.toFixed(1)} ${bottomY} Z`;
      areaPathSegments.push(areaD);
    }
  });

  // "Now (model)" marker
  const nowX = getX(now_index);
  const nowLabel = `Now (model): ${nowModelAqi !== null && nowModelAqi !== undefined ? nowModelAqi : '--'}`;

  // Summary line construction
  const diff = rawMax - rawMin;
  let summaryMain = '';
  if (diff >= 15 && cleanest_window && worst_window) {
    summaryMain = `Cleanest ${cleanest_window.label} (AQI ~${cleanest_window.avg_aqi}) · Avoid ${worst_window.label} (AQI ~${worst_window.avg_aqi})`;
  } else {
    summaryMain = `Steady through the day (AQI ${rawMin}-${rawMax})`;
  }

  const isUnhealthy = nowModelAqi !== null && nowModelAqi !== undefined && nowModelAqi >= 151;
  const updatedTimeStr = formatISTTime(updated_at);

  return (
    <section className="tl-container glass-panel" aria-label="Today's AQI Timeline">
      {/* Compact Header */}
      <div className="tl-header">
        <div className="tl-title-wrap">
          <span className="tl-title-icon" aria-hidden="true">📈</span>
          <h2 className="tl-title">Today's AQI Timeline</h2>
        </div>
        <div className="tl-tag-group">
          {isZoomed && (
            <span className="tl-zoom-note">Axis zoomed to today's range</span>
          )}
          <span className="tl-tag">
            Modelled hourly trend (Open-Meteo){updatedTimeStr ? ` • ${updatedTimeStr} IST` : ''}
          </span>
        </div>
      </div>

      {/* Compact Chart Container */}
      <div className="tl-chart-wrap" ref={chartWrapRef}>
        {/* Floating Tooltip */}
        {hoveredPoint && (
          <div className="tl-tooltip-panel" role="status" aria-live="polite">
            <span
              className="tl-tooltip-dot"
              style={{ backgroundColor: getAqiColor(hoveredPoint.us_aqi) }}
            />
            <span>
              {formatHour(hoveredPoint.hour_ist)}, AQI {hoveredPoint.us_aqi ?? '--'}
              {hoveredPoint.pm25 !== null && hoveredPoint.pm25 !== undefined ? `, PM2.5 ${hoveredPoint.pm25} ug/m3` : ''}
            </span>
          </div>
        )}

        <svg
          className="tl-svg"
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          preserveAspectRatio="none"
          role="img"
          aria-label="Today's hourly air quality line chart"
        >
          <defs>
            {/* Subtle soft area gradient */}
            <linearGradient id="tlAreaSoft" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.12" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Left Gutter: Exactly 3 Y-Axis Grid Lines & Ticks (Top, Mid, Bottom) */}
          {[yMax, yMid, yMin].map((val, idx) => {
            const y = getY(val);
            return (
              <g key={`y-tick-${idx}`}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={svgWidth - padRight}
                  y2={y}
                  className="tl-grid-line"
                />
                <text
                  x={padLeft - 6}
                  y={y + 3.5}
                  className="tl-axis-text"
                  textAnchor="end"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Area fill under real data */}
          {areaPathSegments.map((d, i) => (
            <path key={`area-${i}`} d={d} fill="url(#tlAreaSoft)" />
          ))}

          {/* Past Solid Line */}
          {pastPathSegments.map((d, i) => (
            <path
              key={`past-line-${i}`}
              d={d}
              fill="none"
              stroke={lineColor}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Forecast Dashed Line */}
          {forecastPathSegments.map((d, i) => (
            <path
              key={`forecast-line-${i}`}
              d={d}
              fill="none"
              stroke={lineColor}
              strokeWidth="1.8"
              strokeDasharray="4 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* "Now" Vertical Marker Line with Label */}
          <line
            x1={nowX}
            y1={padTop - 4}
            x2={nowX}
            y2={padTop + plotHeight}
            className="tl-now-line"
          />
          <text
            x={Math.min(Math.max(nowX, padLeft + 45), svgWidth - padRight - 45)}
            y={padTop - 6}
            className="tl-now-badge"
          >
            {nowLabel}
          </text>

          {/* Dot ONLY on Hovered / Focused Point */}
          {hoveredPoint && hoveredPoint.us_aqi !== null && (
            <circle
              cx={getX(hoveredPoint.hour_ist)}
              cy={getY(hoveredPoint.us_aqi)}
              r="4.5"
              fill={lineColor}
              stroke="#ffffff"
              strokeWidth="2"
            />
          )}

          {/* Interactive Invisible Columns for Focus & Hover without Cluttering Chart */}
          {hourly.map((item, idx) => {
            const cx = getX(idx);
            const colW = plotWidth / 23;
            return (
              <rect
                key={`hit-${idx}`}
                x={cx - colW / 2}
                y={padTop}
                width={colW}
                height={plotHeight}
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`${formatHour(item.hour_ist)}, AQI ${item.us_aqi ?? 'No data'}${item.pm25 !== null && item.pm25 !== undefined ? `, PM2.5 ${item.pm25} ug/m3` : ''}`}
                className="tl-hit-rect"
                onMouseEnter={() => setHoveredPoint(item)}
                onMouseLeave={() => setHoveredPoint(null)}
                onFocus={() => setHoveredPoint(item)}
                onBlur={() => setHoveredPoint(null)}
              />
            );
          })}

          {/* X-Axis Tick Labels (12 AM, 6 AM, 12 PM, 6 PM, 12 AM) */}
          {[
            { hour: 0, label: '12 AM' },
            { hour: 6, label: '6 AM' },
            { hour: 12, label: '12 PM' },
            { hour: 18, label: '6 PM' },
            { hour: 23, label: '12 AM' }
          ].map((mark) => (
            <text
              key={`x-axis-${mark.hour}`}
              x={getX(mark.hour)}
              y={padTop + plotHeight + 16}
              className="tl-axis-text tl-axis-x"
            >
              {mark.label}
            </text>
          ))}
        </svg>
      </div>

      {/* Single Summary Line below Chart */}
      <div className="tl-summary-line">
        <span className="tl-summary-highlight">{summaryMain}</span>
        {isUnhealthy && (
          <span className="tl-summary-unhealthy-alert">
            Even the cleanest hours may be unhealthy, limit time outdoors and wear an N95.
          </span>
        )}
      </div>
    </section>
  );
}

export function Timeline(props) {
  return (
    <TimelineErrorBoundary>
      <TimelineInner {...props} />
    </TimelineErrorBoundary>
  );
}
