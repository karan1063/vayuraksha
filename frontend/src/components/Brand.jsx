import React from 'react';
import './brand.css';

export function Brand({ language }) {
  const isHi = language === 'hi';

  const handleScrollToTop = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <a
      href="#top"
      className="br-brand-link"
      onClick={handleScrollToTop}
      onKeyDown={handleKeyDown}
      aria-label="VayuRaksha home"
      tabIndex={0}
    >
      <div className="br-logo-wrap">
        <svg
          className="br-logo-svg"
          viewBox="0 0 44 44"
          width="44"
          height="44"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="br-shield-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--teal-deep, #2F6F68)" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>

          {/* Shield Base */}
          <path
            className="br-shield-base"
            d="M 22,4.5 C 33,4.5 39,8 39,18 C 39,29.5 29,37 22,40.5 C 15,37 5,29.5 5,18 C 5,8 11,4.5 22,4.5 Z"
            fill="url(#br-shield-grad)"
          />

          {/* Inner Highlight Ring */}
          <path
            className="br-shield-highlight"
            d="M 22,5.8 C 32,5.8 37.5,9 37.5,18 C 37.5,28.5 28.5,35.5 22,39 C 15.5,35.5 6.5,28.5 6.5,18 C 6.5,9 12,5.8 22,5.8 Z"
            fill="none"
            stroke="rgba(255, 255, 255, 0.4)"
            strokeWidth="1.2"
          />

          {/* Curved Wind Line 1 (top - longest) */}
          <path
            className="br-wind-line br-wind-1"
            d="M 12.5,15.5 C 17.5,12.5 23.5,18.5 31.5,15.5"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Curved Wind Line 2 (middle - medium) */}
          <path
            className="br-wind-line br-wind-2"
            d="M 14.5,22 C 18.5,19.5 23.5,24.5 28.5,22"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Curved Wind Line 3 (bottom - shortest) */}
          <path
            className="br-wind-line br-wind-3"
            d="M 16.5,28.5 C 19,26.5 22,29.5 24.5,28.5"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Filtered Particle Dot */}
          <circle
            className="br-wind-dot"
            cx="28"
            cy="28.5"
            r="1.6"
            fill="#ffffff"
          />
        </svg>
      </div>

      <div className="br-text-block">
        <div className="br-name-row">
          <span className="br-name-vayu">Vayu</span>
          <span className="br-name-raksha">Raksha</span>
          <span className="br-tagline">
            {isHi ? "हर साँस, सुरक्षित" : "Breathe smarter, every day"}
          </span>
        </div>
        <div className="br-devanagari">वायु रक्षा</div>
      </div>
    </a>
  );
}

export default Brand;
