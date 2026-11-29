import React from 'react';

/**
 * Scene 2: AVERAGE (AQI 51-150)
 * Rich atmospheric vector art:
 * - Hazy grey-beige sky with diffused warm golden sun
 * - Iconic Indian Monuments silhouette (India Gate, Rashtrapati Bhavan Dome, Delhi Skyline)
 * - Detailed character silhouettes: children walking & playing in park
 * - Organic drifting haze layers
 */
export function SceneAverage({ isDelhi = false }) {
  return (
    <svg
      viewBox="0 0 1440 560"
      preserveAspectRatio="xMidYMid slice"
      className="scene-svg scene-average-svg"
      role="img"
      aria-label="Moderate air quality: hazy sky over city skyline silhouette"
    >
      <defs>
        {/* Sky Haze Gradient */}
        <linearGradient id="avgSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="25%" stopColor="#64748b" />
          <stop offset="60%" stopColor="#94a3b8" />
          <stop offset="85%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>

        {/* Diffused Warm Sun Glow (Natural, no rings) */}
        <radialGradient id="hazySunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.9" />
          <stop offset="20%" stopColor="#fef08a" stopOpacity="0.75" />
          <stop offset="50%" stopColor="#fde047" stopOpacity="0.35" />
          <stop offset="80%" stopColor="#eab308" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0" />
        </radialGradient>

        {/* Distant Skyline Layer (Faded in Haze) */}
        <linearGradient id="monumentsDistant" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748b" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#475569" stopOpacity="0.65" />
        </linearGradient>

        {/* Midground Monuments (India Gate & Domes) */}
        <linearGradient id="monumentsMain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#475569" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#334155" stopOpacity="0.98" />
        </linearGradient>

        {/* Foreground Ground Gradient */}
        <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="30%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>

        {/* Soft Haze Streamer 1 */}
        <linearGradient id="hazeStreamer1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0" />
          <stop offset="30%" stopColor="#f8fafc" stopOpacity="0.4" />
          <stop offset="70%" stopColor="#e2e8f0" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Sky Background */}
      <rect x="0" y="0" width="1440" height="560" fill="url(#avgSkyGrad)" />

      {/* Diffused Hazy Sun with Atmospheric Aura Ring as in reference */}
      <g transform="translate(1120, 140)">
        <circle cx="0" cy="0" r="130" fill="url(#hazySunGlow)" />
        {/* Soft atmospheric aura ring */}
        <ellipse cx="0" cy="0" rx="96" ry="26" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" transform="rotate(-6)" />
        <circle cx="0" cy="0" r="44" fill="#fef08a" opacity="0.9" />
      </g>

      {/* Far Distant City Skyline Silhouettes (High-rises & Transmission Towers) */}
      <g fill="url(#monumentsDistant)">
        {/* Modern Skyline blocks */}
        <rect x="520" y="240" width="38" height="190" rx="3" />
        <rect x="565" y="210" width="46" height="220" rx="3" />
        <line x1="588" y1="180" x2="588" y2="210" stroke="#64748b" strokeWidth="2" opacity="0.6" />
        <rect x="620" y="255" width="35" height="175" rx="3" />
        <rect x="665" y="230" width="52" height="200" rx="3" />

        {/* Far Rashtrapati Bhavan style dome & chhatri */}
        <path d="M 740,290 C 740,240 780,240 780,290 Z" />
        <rect x="735" y="290" width="50" height="140" />
        <line x1="760" y1="225" x2="760" y2="240" stroke="#64748b" strokeWidth="2.5" />
        <circle cx="760" cy="222" r="3.5" />

        {/* Commercial towers on the right */}
        <rect x="1140" y="260" width="45" height="170" rx="2" />
        <rect x="1195" y="235" width="58" height="195" rx="2" />
        <rect x="1265" y="270" width="48" height="160" rx="2" />
        <rect x="1325" y="250" width="60" height="180" rx="2" />
      </g>

      {/* Soft Haze Ribbon 1 (Far) */}
      <g className="haze-drift haze-1">
        <path
          d="M 400,280 C 650,250 900,310 1200,270 C 1350,250 1440,270 1500,280 L 1500,340 C 1300,360 900,320 400,340 Z"
          fill="url(#hazeStreamer1)"
        />
      </g>

      {/* MIDGROUND: Authentic Indian Monument Silhouettes (India Gate + Domes + Delhi Heritage) */}
      <g fill="url(#monumentsMain)">
        {/* Left heritage column/minaret */}
        <path d="M 795,210 L 800,430 L 790,430 Z" />
        <circle cx="795" cy="205" r="4.5" />
        <rect x="788" y="215" width="14" height="6" rx="1" />

        {/* Midground Skyline: India Gate strictly for Delhi, generic urban skyline for other cities */}
        {isDelhi ? (
          <>
            {/* ICONIC INDIA GATE SILHOUETTE (Delhi NCR) */}
            <g id="india-gate-accurate" transform="translate(830, 185)">
              {/* Base Plinth */}
              <rect x="-10" y="225" width="160" height="20" rx="2" />
              <rect x="-4" y="215" width="148" height="10" rx="1" />

              {/* Left Main Pier */}
              <rect x="6" y="55" width="38" height="160" />
              <rect x="3" y="65" width="44" height="5" />
              <rect x="3" y="145" width="44" height="5" />

              {/* Right Main Pier */}
              <rect x="96" y="55" width="38" height="160" />
              <rect x="93" y="65" width="44" height="5" />
              <rect x="93" y="145" width="44" height="5" />

              {/* Center Archway with inner depth */}
              <path d="M 44,130 C 44,95 96,95 96,130 L 96,215 L 44,215 Z" fill="#2d3748" />
              <path d="M 50,135 C 50,105 90,105 90,135 L 90,215 L 50,215 Z" fill="#1a202c" />

              {/* Side Small Arches on Piers */}
              <path d="M 18,150 C 18,135 32,135 32,150 L 32,185 L 18,185 Z" fill="#2d3748" />
              <path d="M 108,150 C 108,135 122,135 122,150 L 122,185 L 108,185 Z" fill="#2d3748" />

              {/* Main Arch Vault Spandrel & Frieze */}
              <rect x="0" y="40" width="140" height="18" />

              {/* Entablature & Cornice */}
              <rect x="-8" y="26" width="156" height="14" rx="1" />
              <rect x="-14" y="20" width="168" height="8" rx="1" />

              {/* Stepped Attic with 'INDIA' inscription band */}
              <rect x="4" y="6" width="132" height="15" rx="1" />
              <rect x="18" y="-4" width="104" height="11" rx="1" />

              {/* Top Cenotaph Urn / Bowl */}
              <path d="M 58,-4 C 58,-12 82,-12 82,-4 Z" />
            </g>

            {/* Classic Heritage Chhatri Dome beside India Gate */}
            <g transform="translate(1015, 230)">
              <path d="M 0,40 C 0,15 30,15 30,40 Z" />
              <line x1="15" y1="5" x2="15" y2="15" stroke="#334155" strokeWidth="2" />
              <circle cx="15" cy="4" r="2.5" />
              <rect x="2" y="40" width="4" height="45" />
              <rect x="13" y="40" width="4" height="45" />
              <rect x="24" y="40" width="4" height="45" />
              <rect x="-4" y="85" width="38" height="120" />
            </g>
          </>
        ) : (
          /* GENERIC MODERN CITY SKYLINE (For all non-Delhi cities like Bhopal, Mumbai, Bengaluru, etc.) */
          <g id="generic-city-skyline" transform="translate(800, 175)">
            {/* Building 1: Tall Commercial Tower with Antennas */}
            <rect x="15" y="45" width="48" height="210" rx="2" />
            <line x1="39" y1="15" x2="39" y2="45" stroke="#334155" strokeWidth="2.5" />
            <circle cx="39" cy="12" r="3" fill="#e2e8f0" />
            <rect x="22" y="60" width="12" height="15" fill="#f8fafc" opacity="0.4" />
            <rect x="42" y="60" width="12" height="15" fill="#f8fafc" opacity="0.4" />
            <rect x="22" y="85" width="12" height="15" fill="#f8fafc" opacity="0.4" />
            <rect x="42" y="85" width="12" height="15" fill="#f8fafc" opacity="0.4" />
            <rect x="22" y="110" width="12" height="15" fill="#f8fafc" opacity="0.4" />
            <rect x="42" y="110" width="12" height="15" fill="#f8fafc" opacity="0.4" />

            {/* Building 2: Tiered High-rise */}
            <rect x="75" y="85" width="60" height="170" rx="2" />
            <rect x="85" y="65" width="40" height="20" rx="1" />
            <line x1="105" y1="40" x2="105" y2="65" stroke="#334155" strokeWidth="2" />

            {/* Building 3: Modern Glass Facade Block */}
            <rect x="145" y="115" width="55" height="140" rx="2" />
            <rect x="152" y="125" width="40" height="10" fill="#f8fafc" opacity="0.35" />
            <rect x="152" y="145" width="40" height="10" fill="#f8fafc" opacity="0.35" />
            <rect x="152" y="165" width="40" height="10" fill="#f8fafc" opacity="0.35" />

            {/* Building 4: Telecom Tower & Office */}
            <rect x="210" y="145" width="45" height="110" rx="2" />
            <line x1="232" y1="85" x2="232" y2="145" stroke="#334155" strokeWidth="2" />
            <circle cx="232" cy="80" r="4" fill="#cbd5e1" />
          </g>
        )}
      </g>

      {/* Atmospheric Midground Haze Streamer */}
      <g className="haze-drift haze-2">
        <path
          d="M 300,340 C 600,310 950,370 1250,330 C 1380,310 1440,330 1500,340 L 1500,420 C 1200,440 700,390 300,420 Z"
          fill="url(#hazeStreamer1)"
          opacity="0.75"
        />
      </g>

      {/* FOREGROUND: City Park Promenade & Ground */}
      <path
        d="M 0,440 C 450,420 850,445 1440,430 L 1440,560 L 0,560 Z"
        fill="url(#groundGrad)"
      />

      {/* Park Elements: Detailed Trees and Park Lamp */}
      {/* Victorian Delhi Park Streetlamp */}
      <g transform="translate(710, 340)">
        <line x1="0" y1="0" x2="0" y2="115" stroke="#1e293b" strokeWidth="3.5" />
        {/* Lamp Head */}
        <polygon points="-8,0 8,0 5,-14 -5,-14" fill="#1e293b" />
        <circle cx="0" cy="-6" r="6.5" fill="#fef08a" opacity="0.8" />
        {/* Lamp Base */}
        <rect x="-6" y="110" width="12" height="6" fill="#1e293b" rx="2" />
      </g>

      {/* Detailed Park Peepal/Neem Tree Silhouette */}
      <g transform="translate(1090, 310)">
        {/* Tree Trunk & Branches */}
        <path
          d="M 18,140 L 22,80 C 22,60 10,45 -5,30 C 15,35 25,50 26,75 C 30,55 45,40 60,32 C 45,45 35,62 30,82 L 32,140 Z"
          fill="#1e293b"
        />
        {/* Foliage Clusters with depth */}
        <ellipse cx="0" cy="25" rx="34" ry="24" fill="#334155" opacity="0.9" />
        <ellipse cx="45" cy="28" rx="38" ry="26" fill="#334155" opacity="0.9" />
        <ellipse cx="22" cy="0" rx="42" ry="28" fill="#475569" opacity="0.95" />
        <ellipse cx="-15" cy="10" rx="26" ry="18" fill="#334155" opacity="0.85" />
        <ellipse cx="60" cy="15" rx="28" ry="20" fill="#334155" opacity="0.85" />
      </g>

      {/* CHARACTERS: Professional, Charming Flat Vector Human Figures */}
      <g id="average-scene-people">
        {/* --- CHILD 1: Student walking outdoors in Delhi winter with backpack & protective mask --- */}
        <g id="walking-student" transform="translate(760, 365)">
          {/* Ground Contact Shadow */}
          <ellipse cx="26" cy="108" rx="24" ry="6" fill="#0f172a" opacity="0.45" />

          {/* Back Leg (stride backwards) */}
          <path
            d="M 22,58 Q 12,80 8,104"
            stroke="#1e293b"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Back Sneaker */}
          <path d="M 2,102 L 14,102 Q 16,108 8,108 L 2,108 Z" fill="#475569" />

          {/* Front Leg (stride forward) */}
          <path
            d="M 28,58 Q 36,82 44,102"
            stroke="#1e293b"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Front Sneaker with White Trim */}
          <path d="M 38,100 L 52,100 Q 56,107 46,107 L 38,107 Z" fill="#475569" />
          <rect x="39" y="105" width="14" height="2" fill="#ffffff" rx="1" />

          {/* Backpack on Child's Back */}
          <rect x="6" y="24" width="14" height="30" rx="5" fill="#0284c7" />
          <path d="M 6,32 L 2,32 L 2,46 L 6,46" stroke="#0369a1" strokeWidth="2" fill="none" />

          {/* Winter Jacket / Parka (Warm Mustard Amber with Zipper) */}
          <path
            d="M 16,20 C 16,16 38,16 38,20 L 36,60 L 18,60 Z"
            fill="#d97706"
            rx="4"
          />
          {/* Jacket Zipper Line & Pocket */}
          <line x1="27" y1="20" x2="27" y2="60" stroke="#b45309" strokeWidth="1.5" />
          <line x1="31" y1="38" x2="35" y2="38" stroke="#b45309" strokeWidth="2" />

          {/* Swinging Arm */}
          <path
            d="M 24,24 Q 35,38 42,48"
            stroke="#d97706"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {/* Hand */}
          <circle cx="43" cy="50" r="4" fill="#fed7aa" />

          {/* Head & Neck */}
          <rect x="23" y="14" width="8" height="8" fill="#fed7aa" />
          <circle cx="27" cy="11" r="11" fill="#fed7aa" />

          {/* Hair & Woolen Beanie with Pom-pom */}
          <path d="M 16,9 C 16,0 38,0 38,9 Z" fill="#0284c7" />
          <rect x="15" y="7" width="24" height="4" rx="2" fill="#0369a1" />
          <circle cx="27" cy="-2" r="3.5" fill="#fef08a" />

          {/* White Protective Face Mask (Clean N95 shape with ear loop) */}
          <path
            d="M 24,10 L 34,10 Q 37,16 33,20 L 25,20 Z"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth="0.8"
          />
          <path d="M 33,12 Q 38,11 36,7" stroke="#ffffff" strokeWidth="1" fill="none" />
        </g>

        {/* --- CHILD 2: Playing with a basketball / ball in park --- */}
        <g id="playing-child" transform="translate(900, 375)">
          {/* Ground Contact Shadow */}
          <ellipse cx="24" cy="98" rx="22" ry="5.5" fill="#0f172a" opacity="0.45" />

          {/* Athletic Stance Legs (bent knees) */}
          <path
            d="M 18,50 L 10,74 L 14,95"
            stroke="#1e293b"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M 8,92 L 20,92 L 18,97 L 8,97 Z" fill="#ef4444" />

          <path
            d="M 28,50 L 34,72 L 30,95"
            stroke="#1e293b"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M 24,92 L 36,92 L 34,97 L 24,97 Z" fill="#ef4444" />

          {/* Torso: Sporty Emerald Hoodie */}
          <path
            d="M 14,18 L 34,18 L 32,54 L 16,54 Z"
            fill="#059669"
            rx="4"
          />
          <path d="M 18,34 Q 24,40 30,34" stroke="#047857" strokeWidth="2" fill="none" />

          {/* Arm holding hoop guide stick */}
          <path
            d="M 28,24 Q 40,32 46,45"
            stroke="#059669"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <circle cx="47" cy="46" r="4" fill="#fed7aa" />
          {/* Guide stick */}
          <line x1="47" y1="46" x2="62" y2="72" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />

          {/* Head & Cap */}
          <circle cx="24" cy="9" r="10" fill="#fed7aa" />
          {/* Cap turned backwards */}
          <path d="M 14,7 C 14,-1 34,-1 34,7" fill="#ea580c" />
          <path d="M 14,5 L 8,4" stroke="#ea580c" strokeWidth="3" strokeLinecap="round" />

          {/* Rolling Golden Hoop as in reference image */}
          <g transform="translate(68, 76)">
            <circle cx="0" cy="0" r="18" fill="none" stroke="#f59e0b" strokeWidth="3" opacity="0.9" />
          </g>
        </g>
      </g>
    </svg>
  );
}
