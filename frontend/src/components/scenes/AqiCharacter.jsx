import React from 'react';

/**
 * Cartoon character that stands in the center of the AQI banner,
 * reflecting the air quality state (matching the user's reference art):
 * - SERIOUS (151+): Indian boy in pink kurta with white mask, wincing eyes (uncomfortable/smoggy)
 * - AVERAGE (51-150): Indian boy with jacket & protective mask walking outdoors
 * - GOOD (0-50): Cheerful smiling boy breathing fresh clean air with open arms
 */
export function AqiCharacter({ sceneKey = 'serious' }) {
  if (sceneKey === 'good') {
    return (
      <svg
        viewBox="0 0 160 260"
        className="aqi-character-svg character-good"
        role="img"
        aria-label="Cheerful kid breathing clean air"
      >
        <g transform="translate(10, 10)">
          {/* Shadow */}
          <ellipse cx="70" cy="245" rx="42" ry="9" fill="#0f172a" opacity="0.35" />

          {/* Legs & Sneakers */}
          <path d="M 54,165 L 50,230" stroke="#1e293b" strokeWidth="13" strokeLinecap="round" />
          <path d="M 40,225 L 58,225 L 56,238 L 38,238 Z" fill="#0284c7" rx="3" />
          <rect x="39" y="234" width="18" height="4" fill="#ffffff" rx="1.5" />

          <path d="M 86,165 L 90,230" stroke="#1e293b" strokeWidth="13" strokeLinecap="round" />
          <path d="M 82,225 L 100,225 L 98,238 L 80,238 Z" fill="#0284c7" rx="3" />
          <rect x="81" y="234" width="18" height="4" fill="#ffffff" rx="1.5" />

          {/* Kurta / Shirt: Bright Fresh Mint/Emerald Green */}
          <path
            d="M 40,95 C 40,90 100,90 100,95 L 98,172 L 42,172 Z"
            fill="#10b981"
            rx="6"
          />
          <line x1="70" y1="95" x2="70" y2="140" stroke="#047857" strokeWidth="2.5" />
          <circle cx="70" cy="110" r="2" fill="#ffffff" />
          <circle cx="70" cy="125" r="2" fill="#ffffff" />

          {/* Cheerful Arms: Open wide / Thumbs up */}
          <path
            d="M 42,105 Q 22,88 12,78"
            stroke="#10b981"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <circle cx="10" cy="74" r="6" fill="#fed7aa" />

          <path
            d="M 98,105 Q 118,88 128,78"
            stroke="#10b981"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <circle cx="130" cy="74" r="6" fill="#fed7aa" />

          {/* Head & Neck */}
          <rect x="62" y="80" width="16" height="18" fill="#fed7aa" rx="2" />
          <circle cx="70" cy="55" r="32" fill="#fed7aa" />

          {/* Big Cheerful Smile */}
          <path
            d="M 56,60 Q 70,76 84,60 Z"
            fill="#be123c"
            stroke="#881337"
            strokeWidth="1.5"
          />
          {/* Teeth */}
          <path d="M 60,60 Q 70,68 80,60 Z" fill="#ffffff" />

          {/* Rosy Cheeks */}
          <ellipse cx="48" cy="62" rx="6" ry="4" fill="#fda4af" opacity="0.8" />
          <ellipse cx="92" cy="62" rx="6" ry="4" fill="#fda4af" opacity="0.8" />

          {/* Happy Open Eyes */}
          <ellipse cx="58" cy="48" rx="4" ry="5.5" fill="#1e293b" />
          <circle cx="56.5" cy="46" r="1.5" fill="#ffffff" />
          <ellipse cx="82" cy="48" rx="4" ry="5.5" fill="#1e293b" />
          <circle cx="80.5" cy="46" r="1.5" fill="#ffffff" />

          {/* Eyebrows */}
          <path d="M 52,38 Q 58,34 64,38" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M 76,38 Q 82,34 88,38" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" fill="none" />

          {/* Stylized Thick Black Hair with Side Sweep */}
          <path
            d="M 38,50 C 38,18 102,18 102,50 C 95,25 75,22 60,35 C 50,22 42,32 38,50 Z"
            fill="#1e293b"
          />
          <path d="M 40,32 Q 52,18 72,25" stroke="#334155" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (sceneKey === 'average') {
    return (
      <svg
        viewBox="0 0 160 260"
        className="aqi-character-svg character-average"
        role="img"
        aria-label="Kid with face mask in moderate hazy air"
      >
        <g transform="translate(10, 10)">
          {/* Shadow */}
          <ellipse cx="70" cy="245" rx="40" ry="8.5" fill="#0f172a" opacity="0.38" />

          {/* Legs & Shoes */}
          <path d="M 56,165 L 52,230" stroke="#334155" strokeWidth="12" strokeLinecap="round" />
          <path d="M 42,226 L 58,226 L 56,238 L 40,238 Z" fill="#475569" rx="3" />

          <path d="M 84,165 L 88,230" stroke="#334155" strokeWidth="12" strokeLinecap="round" />
          <path d="M 80,226 L 96,226 L 94,238 L 78,238 Z" fill="#475569" rx="3" />

          {/* Kurta / Jacket: Mustard Amber tone */}
          <path
            d="M 42,95 C 42,90 98,90 98,95 L 95,172 L 45,172 Z"
            fill="#d97706"
            rx="6"
          />
          <line x1="70" y1="95" x2="70" y2="140" stroke="#b45309" strokeWidth="2.5" />

          {/* Arms hanging naturally */}
          <path
            d="M 44,105 Q 38,135 42,160"
            stroke="#d97706"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <circle cx="43" cy="164" r="5" fill="#fed7aa" />

          <path
            d="M 96,105 Q 102,135 98,160"
            stroke="#d97706"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <circle cx="97" cy="164" r="5" fill="#fed7aa" />

          {/* Head & Neck */}
          <rect x="62" y="80" width="16" height="18" fill="#fed7aa" rx="2" />
          <circle cx="70" cy="55" r="32" fill="#fed7aa" />

          {/* Neutral / Concerned Eyes */}
          <ellipse cx="58" cy="48" rx="3.5" ry="4.5" fill="#1e293b" />
          <circle cx="56.8" cy="46" r="1.2" fill="#ffffff" />
          <ellipse cx="82" cy="48" rx="3.5" ry="4.5" fill="#1e293b" />
          <circle cx="80.8" cy="46" r="1.2" fill="#ffffff" />

          {/* Flat slightly concerned eyebrows */}
          <line x1="53" y1="40" x2="64" y2="40" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="76" y1="40" x2="87" y2="40" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />

          {/* White Protective N95 Face Mask */}
          <path
            d="M 50,56 Q 70,52 90,56 L 86,76 Q 70,82 54,76 Z"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth="1.2"
          />
          {/* Mask pleat & ear strap */}
          <line x1="52" y1="64" x2="88" y2="64" stroke="#e2e8f0" strokeWidth="1" />
          <path d="M 50,58 Q 42,54 44,68" stroke="#cbd5e1" strokeWidth="1" fill="none" />
          <path d="M 90,58 Q 98,54 96,68" stroke="#cbd5e1" strokeWidth="1" fill="none" />

          {/* Black Hair with Side Swept Fringe */}
          <path
            d="M 38,50 C 38,18 102,18 102,50 C 95,25 75,22 60,35 C 50,22 42,32 38,50 Z"
            fill="#1e293b"
          />
        </g>
      </svg>
    );
  }

  // SERIOUS (AQI 151+) - EXACT MATCH TO USER'S REFERENCE IMAGE
  return (
    <svg
      viewBox="0 0 160 260"
      className="aqi-character-svg character-serious"
      role="img"
      aria-label="Indian boy in pink kurta with white mask and wincing eyes in smog"
    >
      <g transform="translate(10, 10)">
        {/* Soft Ground Contact Shadow */}
        <ellipse cx="70" cy="245" rx="38" ry="8" fill="#0f172a" opacity="0.45" />

        {/* Slender Dark Grey Trousers & Shoes */}
        <path d="M 57,170 L 55,232" stroke="#1f2937" strokeWidth="11" strokeLinecap="round" />
        <path d="M 44,228 L 59,228 L 58,238 L 43,238 Z" fill="#374151" rx="2.5" />

        <path d="M 83,170 L 85,232" stroke="#1f2937" strokeWidth="11" strokeLinecap="round" />
        <path d="M 81,228 L 96,228 L 95,238 L 80,238 Z" fill="#374151" rx="2.5" />

        {/* Traditional Indian Pink Kurta (As in reference image!) */}
        <path
          d="M 44,95 C 44,90 96,90 96,95 L 94,175 C 80,178 60,178 46,175 Z"
          fill="#ec4899"
          rx="5"
        />
        {/* Kurta placket and side slit */}
        <line x1="70" y1="95" x2="70" y2="142" stroke="#be185d" strokeWidth="2" />
        <circle cx="70" cy="112" r="1.8" fill="#fdf2f8" />
        <circle cx="70" cy="128" r="1.8" fill="#fdf2f8" />
        <path d="M 47,162 L 47,175" stroke="#be185d" strokeWidth="1.5" />
        <path d="M 93,162 L 93,175" stroke="#be185d" strokeWidth="1.5" />

        {/* Arms hanging slightly hunched / protective */}
        <path
          d="M 46,104 Q 40,132 44,158"
          stroke="#ec4899"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle cx="45" cy="162" r="5" fill="#fed7aa" />

        <path
          d="M 94,104 Q 100,132 96,158"
          stroke="#ec4899"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle cx="95" cy="162" r="5" fill="#fed7aa" />

        {/* Neck */}
        <rect x="63" y="80" width="14" height="18" fill="#fed7aa" rx="2" />

        {/* Head tilted slightly down */}
        <circle cx="70" cy="56" r="31" fill="#fed7aa" />

        {/* Wincing / Squinting Eyes (as in reference image!) */}
        {/* Left Wincing Eye: > shape */}
        <path
          d="M 52,48 L 59,52 L 52,56"
          stroke="#374151"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Right Wincing Eye: < shape */}
        <path
          d="M 88,48 L 81,52 L 88,56"
          stroke="#374151"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Furrowed / Stressed Eyebrows slanted inward */}
        <path d="M 50,42 L 62,46" stroke="#451a03" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M 90,42 L 78,46" stroke="#451a03" strokeWidth="2.8" strokeLinecap="round" />

        {/* White Protective Face Mask (clean, prominent, covering mouth & nose) */}
        <path
          d="M 50,56 Q 70,52 90,56 L 86,78 Q 70,84 54,78 Z"
          fill="#ffffff"
          stroke="#cbd5e1"
          strokeWidth="1.2"
        />
        {/* Mask contour line */}
        <path d="M 53,65 Q 70,62 87,65" stroke="#e2e8f0" strokeWidth="1.2" fill="none" />
        {/* Ear straps */}
        <path d="M 50,58 Q 42,54 44,68" stroke="#cbd5e1" strokeWidth="1.2" fill="none" />
        <path d="M 90,58 Q 98,54 96,68" stroke="#cbd5e1" strokeWidth="1.2" fill="none" />

        {/* Thick Black Hair Styled with Side Parting / Tuft (as in reference!) */}
        <path
          d="M 38,50 C 38,16 102,16 102,50 C 94,22 74,18 58,32 C 48,22 42,32 38,50 Z"
          fill="#261b17"
        />
        {/* Hair strand highlight */}
        <path
          d="M 44,30 Q 56,16 75,22"
          stroke="#451a03"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
