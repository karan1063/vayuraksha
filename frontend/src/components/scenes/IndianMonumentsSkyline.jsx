import React from 'react';

/**
 * Panoramic silhouette of iconic Indian monuments lining the bottom horizon of the banner:
 * - India Gate / Gateway of India
 * - Taj Mahal (Dome, Finial, Arch, Minarets)
 * - Lotus Temple (Layered Petals)
 * - Charminar (4 Pillars, Balconies, Central Arches)
 * - Qutub Minar (Fluted Tapering Column)
 */
export function IndianMonumentsSkyline({ tintColor = '#ffffff', opacity = 0.28 }) {
  return (
    <svg
      viewBox="0 0 1200 100"
      preserveAspectRatio="none"
      className="indian-monuments-skyline-svg"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="monumentsFadeUp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tintColor} stopOpacity={opacity * 0.3} />
          <stop offset="60%" stopColor={tintColor} stopOpacity={opacity * 0.8} />
          <stop offset="100%" stopColor={tintColor} stopOpacity={opacity} />
        </linearGradient>
      </defs>

      <g fill="url(#monumentsFadeUp)">
        {/* --- 1. India Gate (Left side, x: 0 to 140) --- */}
        <g transform="translate(20, 20)">
          {/* Base */}
          <rect x="0" y="70" width="100" height="10" rx="1" />
          <rect x="4" y="65" width="92" height="5" />
          {/* Main Pillars */}
          <rect x="10" y="25" width="24" height="40" />
          <rect x="66" y="25" width="24" height="40" />
          {/* Arch Vault */}
          <path d="M 34,42 C 34,26 66,26 66,42 L 66,65 L 34,65 Z" />
          {/* Entablature */}
          <rect x="6" y="18" width="88" height="7" />
          <rect x="2" y="14" width="96" height="4" />
          {/* Attic */}
          <rect x="12" y="5" width="76" height="9" rx="1" />
          <rect x="24" y="1" width="52" height="4" />
        </g>

        {/* --- 2. Taj Mahal (x: 160 to 320) --- */}
        <g transform="translate(180, 15)">
          {/* Left Minaret */}
          <rect x="0" y="12" width="6" height="73" rx="1" />
          <circle cx="3" cy="10" r="2.5" />
          <rect x="-1" y="28" width="8" height="2" />
          <rect x="-1" y="50" width="8" height="2" />

          {/* Right Minaret */}
          <rect x="134" y="12" width="6" height="73" rx="1" />
          <circle cx="137" cy="10" r="2.5" />
          <rect x="133" y="28" width="8" height="2" />
          <rect x="133" y="50" width="8" height="2" />

          {/* Taj Base Plinth */}
          <rect x="15" y="75" width="110" height="10" rx="1" />

          {/* Main Central Block */}
          <rect x="25" y="42" width="90" height="33" />
          {/* Central Iwan Arch */}
          <path d="M 52,50 C 52,42 88,42 88,50 L 88,75 L 52,75 Z" fill="#1e293b" opacity="0.3" />

          {/* Left & Right Small Domes (Chhatris) */}
          <path d="M 35,35 C 35,26 47,26 47,35 Z" />
          <line x1="41" y1="23" x2="41" y2="26" stroke={tintColor} strokeWidth="1.2" />
          <path d="M 93,35 C 93,26 105,26 105,35 Z" />
          <line x1="99" y1="23" x2="99" y2="26" stroke={tintColor} strokeWidth="1.2" />

          {/* Main Bulbous Dome & Finial */}
          <path d="M 50,42 C 45,20 60,8 70,8 C 80,8 95,20 90,42 Z" />
          <line x1="70" y1="0" x2="70" y2="8" stroke={tintColor} strokeWidth="1.5" />
          <circle cx="70" cy="0" r="1.5" />
        </g>

        {/* --- 3. Lotus Temple (x: 350 to 480) --- */}
        <g transform="translate(370, 32)">
          {/* Base */}
          <rect x="0" y="58" width="110" height="10" rx="1" />
          {/* Outer Petals */}
          <path d="M 10,58 C 25,40 38,32 55,20 C 72,32 85,40 100,58 Z" />
          {/* Inner Petals */}
          <path d="M 28,58 C 40,30 48,15 55,6 C 62,15 70,30 82,58 Z" />
          {/* Core Crest */}
          <path d="M 44,58 C 50,22 55,10 55,2 C 55,10 60,22 66,58 Z" />
        </g>

        {/* --- 4. Charminar (Center-Right, x: 520 to 660) --- */}
        <g transform="translate(540, 10)">
          {/* Main Arch Base */}
          <rect x="18" y="55" width="84" height="35" />
          <path d="M 38,62 C 38,48 82,48 82,62 L 82,90 L 38,90 Z" fill="#1e293b" opacity="0.3" />
          {/* Balconies */}
          <rect x="14" y="50" width="92" height="5" />
          <rect x="16" y="32" width="88" height="4" />

          {/* 4 Corner Minarets */}
          {/* Minaret 1 */}
          <rect x="6" y="8" width="10" height="82" rx="1" />
          <path d="M 6,8 C 6,0 16,0 16,8 Z" />
          {/* Minaret 2 */}
          <rect x="22" y="14" width="8" height="76" rx="1" />
          <path d="M 22,14 C 22,8 30,8 30,14 Z" />
          {/* Minaret 3 */}
          <rect x="90" y="14" width="8" height="76" rx="1" />
          <path d="M 90,14 C 90,8 98,8 98,14 Z" />
          {/* Minaret 4 */}
          <rect x="104" y="8" width="10" height="82" rx="1" />
          <path d="M 104,8 C 104,0 114,0 114,8 Z" />
        </g>

        {/* --- 5. Qutub Minar (x: 700 to 760) --- */}
        <g transform="translate(710, 10)">
          {/* Tapering Fluted Minar Body */}
          <polygon points="12,90 28,90 22,10 18,10" />
          {/* Balconies */}
          <rect x="14" y="68" width="12" height="3" rx="1" />
          <rect x="16" y="48" width="8" height="3" rx="1" />
          <rect x="17" y="28" width="6" height="2" rx="1" />
          {/* Cupola / Finial */}
          <path d="M 18,10 C 18,4 22,4 22,10 Z" />
        </g>

        {/* --- 6. Hawa Mahal / Jaipur Heritage Palace Facade (x: 780 to 920) --- */}
        <g transform="translate(790, 25)">
          <rect x="0" y="55" width="120" height="20" rx="1" />
          {/* Pyramidal stepped jharokhas */}
          <rect x="15" y="42" width="90" height="15" />
          <rect x="30" y="28" width="60" height="15" />
          <rect x="45" y="16" width="30" height="14" />
          {/* Domes */}
          <path d="M 50,16 C 50,8 70,8 70,16 Z" />
        </g>

        {/* --- 7. Modern Delhi Skyline (x: 940 to 1200) --- */}
        <g transform="translate(950, 20)">
          <rect x="10" y="35" width="32" height="45" rx="1" />
          <rect x="50" y="15" width="40" height="65" rx="1" />
          <line x1="70" y1="0" x2="70" y2="15" stroke={tintColor} strokeWidth="1.5" />
          <rect x="100" y="28" width="35" height="52" rx="1" />
          <rect x="145" y="40" width="42" height="40" rx="1" />
          <rect x="195" y="20" width="48" height="60" rx="1" />
        </g>
      </g>
    </svg>
  );
}
