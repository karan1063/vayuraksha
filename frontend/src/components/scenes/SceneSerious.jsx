import React from 'react';

export function SceneSerious() {
  return (
    <svg
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid slice"
      className="scene-svg scene-serious-svg"
      role="img"
      aria-label="Serious air quality scene: dark smoky sky outside, child resting indoors in bed with a cold compress"
    >
      <defs>
        {/* Dark smoky sky */}
        <linearGradient id="seriousSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090d16" />
          <stop offset="40%" stopColor="#2b0a0d" />
          <stop offset="75%" stopColor="#450a0a" />
          <stop offset="100%" stopColor="#1f1315" />
        </linearGradient>

        {/* Dim blood-red sun glow */}
        <radialGradient id="redSunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.85" />
          <stop offset="40%" stopColor="#b91c1c" stopOpacity="0.5" />
          <stop offset="70%" stopColor="#7f1d1d" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#090d16" stopOpacity="0" />
        </radialGradient>

        {/* Heavy smog cloud gradient */}
        <linearGradient id="smogCloud" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#18181b" stopOpacity="0.2" />
          <stop offset="30%" stopColor="#09090b" stopOpacity="0.85" />
          <stop offset="70%" stopColor="#1c1917" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#18181b" stopOpacity="0.1" />
        </linearGradient>

        {/* Indoor wall wallpaper gradient */}
        <linearGradient id="indoorWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        {/* Warm lamp glow */}
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.85" />
          <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.45" />
          <stop offset="85%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* OUTSIDE: Dark Smoky Sky */}
      <rect x="0" y="0" width="1200" height="520" fill="url(#seriousSky)" />

      {/* Dim blood-red sun peering through heavy smog */}
      <g transform="translate(1000, 105)">
        <circle cx="0" cy="0" r="90" fill="url(#redSunGlow)" />
        <circle cx="0" cy="0" r="30" fill="#dc2626" opacity="0.9" />
        {/* Smog stripe crossing the sun */}
        <path d="M -50,6 Q 0,-4 50,2" stroke="#1c1917" strokeWidth="8" opacity="0.85" strokeLinecap="round" />
        <path d="M -40,-12 Q 10,-18 45,-10" stroke="#1c1917" strokeWidth="6" opacity="0.75" strokeLinecap="round" />
      </g>

      {/* Heavy Black Smog Cloud Layers drifting */}
      <g className="smog-drift smog-1">
        <path
          d="M 200,40 Q 320,15 450,35 Q 580,55 720,30 Q 860,10 1020,45 Q 1150,25 1250,50 L 1250,140 L 200,140 Z"
          fill="url(#smogCloud)"
        />
      </g>
      <g className="smog-drift smog-2">
        <path
          d="M 350,100 Q 500,70 680,105 Q 850,135 1050,90 Q 1180,110 1300,85 L 1300,180 L 350,180 Z"
          fill="url(#smogCloud)"
          opacity="0.8"
        />
      </g>

      {/* Dark City Skyline with Factory Stacks spewing smoke */}
      <g fill="#09090b" opacity="0.95">
        <rect x="520" y="210" width="35" height="150" />
        <rect x="565" y="170" width="45" height="190" />
        {/* Factory Chimney 1 */}
        <rect x="630" y="160" width="22" height="200" />
        <rect x="626" y="155" width="30" height="7" />
        {/* Smoke from Chimney 1 */}
        <path
          d="M 641,155 Q 655,130 645,110 Q 665,90 685,75 Q 710,65 740,60"
          stroke="#27272a"
          strokeWidth="14"
          fill="none"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* City buildings */}
        <rect x="670" y="220" width="55" height="140" />
        <rect x="735" y="190" width="40" height="170" />
        {/* Factory Chimney 2 */}
        <rect x="790" y="145" width="24" height="215" />
        <rect x="786" y="140" width="32" height="7" />
        {/* Smoke from Chimney 2 */}
        <path
          d="M 802,140 Q 815,115 805,95 Q 825,75 855,60"
          stroke="#27272a"
          strokeWidth="16"
          fill="none"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>

      {/* Faint Ash and Soot Particles in the air */}
      <g className="ash-particles" fill="#ef4444" opacity="0.75">
        <circle cx="580" cy="120" r="1.8" />
        <circle cx="690" cy="95" r="2.2" />
        <circle cx="760" cy="140" r="1.5" />
        <circle cx="850" cy="110" r="2.4" />
        <circle cx="940" cy="80" r="1.8" />
        <circle cx="1060" cy="130" r="2.5" />
        <circle cx="1120" cy="90" r="1.6" />
      </g>
      <g className="ash-particles-dark" fill="#71717a" opacity="0.7">
        <circle cx="620" cy="80" r="2.2" />
        <circle cx="720" cy="65" r="2.8" />
        <circle cx="880" cy="90" r="2.0" />
        <circle cx="980" cy="70" r="2.5" />
      </g>

      {/* FOREGROUND: INDOOR BEDROOM CUTAWAY */}
      <g id="indoor-room">
        {/* Room Wall & Floor Mask */}
        <path
          d="M 520,290 L 1200,290 L 1200,520 L 520,520 Z"
          fill="url(#indoorWall)"
        />

        {/* Bedroom Window looking outside at the smog */}
        <g transform="translate(560, 160)">
          {/* Window Frame */}
          <rect x="0" y="0" width="180" height="150" fill="none" stroke="#334155" strokeWidth="8" rx="4" />
          {/* Glass Pane Divider */}
          <line x1="90" y1="0" x2="90" y2="150" stroke="#334155" strokeWidth="5" />
          <line x1="0" y1="75" x2="180" y2="75" stroke="#334155" strokeWidth="5" />
          {/* Window Sill */}
          <rect x="-10" y="148" width="200" height="14" fill="#1e293b" stroke="#475569" strokeWidth="2" rx="2" />
          {/* Indoor Potted Plant on Sill (air purifying snake plant) */}
          <g transform="translate(20, 126)">
            <path d="M 4,22 L 20,22 L 18,34 L 6,34 Z" fill="#b45309" />
            <path d="M 12,22 Q 6,10 8,-2" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M 12,22 Q 18,12 16,3" stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M 10,22 Q 4,16 2,8" stroke="#15803d" strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
          {/* Curtain Drape on Side */}
          <path d="M 160,0 C 160,50 170,100 175,148 L 180,148 L 180,0 Z" fill="#475569" opacity="0.6" />
        </g>

        {/* Wooden Flooring */}
        <rect x="520" y="440" width="680" height="80" fill="#2d1b13" />
        {/* Floor Planks */}
        <line x1="520" y1="465" x2="1200" y2="465" stroke="#1a0f0b" strokeWidth="1.5" />
        <line x1="520" y1="490" x2="1200" y2="490" stroke="#1a0f0b" strokeWidth="1.5" />

        {/* Cozy Bed with Child Resting & Cold Compress */}
        <g id="child-bed" transform="translate(770, 310)">
          {/* Bed Headboard */}
          <rect x="0" y="10" width="24" height="135" rx="4" fill="#3b2416" />
          <rect x="6" y="20" width="12" height="115" rx="2" fill="#52311f" />

          {/* Bed Base */}
          <rect x="18" y="70" width="280" height="65" rx="4" fill="#2b1a10" />
          {/* Bed Legs */}
          <rect x="20" y="135" width="14" height="25" rx="2" fill="#1f130b" />
          <rect x="275" y="135" width="14" height="25" rx="2" fill="#1f130b" />

          {/* Soft White Pillows */}
          <rect x="24" y="38" width="55" height="35" rx="8" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="22" y="46" width="58" height="30" rx="8" fill="#e2e8f0" />

          {/* CHILD IN BED */}
          {/* Child's Head resting on pillow */}
          <circle cx="58" cy="56" r="16" fill="#fed7aa" />
          {/* Soft dark hair */}
          <path d="M 44,52 C 44,40 70,38 72,50 C 66,45 54,44 48,56 Z" fill="#1e293b" />
          {/* Closed peaceful eye */}
          <path d="M 58,56 Q 63,59 67,56" stroke="#451a03" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Little nose and soft mouth */}
          <circle cx="68" cy="60" r="1.5" fill="#fca5a5" />
          <path d="M 64,65 Q 67,67 70,65" stroke="#b91c1c" strokeWidth="1.2" fill="none" />

          {/* COLD COMPRESS CLOTH ON FOREHEAD */}
          <g transform="translate(50, 42)">
            {/* Folded ice compress cloth */}
            <rect x="0" y="0" width="22" height="8" rx="3" fill="#bae6fd" stroke="#38bdf8" strokeWidth="1.2" />
            <line x1="4" y1="4" x2="18" y2="4" stroke="#7dd3fc" strokeWidth="1" />
          </g>

          {/* Warm Blue / Indigo Blanket tucked over child */}
          <path
            d="M 66,66 C 85,60 140,58 280,68 L 280,125 L 64,125 Z"
            fill="#3b82f6"
            rx="6"
          />
          {/* Folded sheet border */}
          <path
            d="M 66,66 C 85,60 140,58 280,68 L 280,78 C 140,68 85,70 66,76 Z"
            fill="#e0e7ff"
          />
        </g>

        {/* BEDSIDE NIGHTSTAND & AIR PURIFIER / LAMP */}
        <g id="nightstand" transform="translate(1085, 360)">
          {/* Nightstand Table */}
          <rect x="0" y="30" width="75" height="95" rx="4" fill="#3b2416" />
          <rect x="6" y="42" width="63" height="24" rx="2" fill="#52311f" />
          <rect x="6" y="74" width="63" height="42" rx="2" fill="#52311f" />
          {/* Drawer knobs */}
          <circle cx="37" cy="54" r="3" fill="#fbbf24" />
          <circle cx="37" cy="95" r="3" fill="#fbbf24" />

          {/* Glass of Water */}
          <path d="M 12,14 L 22,14 L 20,28 L 14,28 Z" fill="#93c5fd" opacity="0.8" stroke="#60a5fa" strokeWidth="1" />

          {/* Bedside Warm Lamp with Glow */}
          <g transform="translate(48, 2)">
            <ellipse cx="0" cy="-12" rx="40" ry="40" fill="url(#lampGlow)" />
            {/* Lamp Base */}
            <rect x="-10" y="24" width="20" height="5" rx="2" fill="#d97706" />
            <line x1="0" y1="24" x2="0" y2="6" stroke="#d97706" strokeWidth="3" />
            {/* Lamp Shade */}
            <path d="M -16,6 L 16,6 L 10,-12 L -10,-12 Z" fill="#fef3c7" stroke="#fbbf24" strokeWidth="1.5" />
          </g>

          {/* Compact HEPA Air Purifier on floor next to nightstand */}
          <g transform="translate(-40, 60)">
            <rect x="0" y="0" width="30" height="55" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            {/* Air intake grill slots */}
            <line x1="6" y1="22" x2="24" y2="22" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="6" y1="28" x2="24" y2="28" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="6" y1="34" x2="24" y2="34" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="6" y1="40" x2="24" y2="40" stroke="#94a3b8" strokeWidth="1.5" />
            {/* Clean air LED indicator (Glowing Green Ring) */}
            <circle cx="15" cy="10" r="3.5" fill="#22c55e" />
            <circle cx="15" cy="10" r="6" fill="none" stroke="#22c55e" strokeWidth="1" opacity="0.6" />
          </g>
        </g>
      </g>
    </svg>
  );
}
