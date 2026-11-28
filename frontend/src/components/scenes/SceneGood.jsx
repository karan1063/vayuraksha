import React from 'react';

/**
 * Scene 1: GOOD (AQI 0-50)
 * Vibrant, professional vector illustration:
 * - Lush sky blue with bright radiant sun and soft cloud shadows
 * - Multi-tiered rolling green hills with trees and wildflowers
 * - Dynamic kids: soccer player mid-kick with motion trail, friend cheering, child flying an Indian patang kite
 */
export function SceneGood() {
  return (
    <svg
      viewBox="0 0 1440 560"
      preserveAspectRatio="xMidYMid slice"
      className="scene-svg scene-good-svg"
      role="img"
      aria-label="Good air quality: sunny sky over green hills with kids playing football and flying a kite"
    >
      <defs>
        {/* Sky Gradient */}
        <linearGradient id="goodSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="35%" stopColor="#38bdf8" />
          <stop offset="70%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#cffafe" />
        </linearGradient>

        {/* Radiant Sun Glow */}
        <radialGradient id="goodSunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbeb" stopOpacity="1" />
          <stop offset="25%" stopColor="#fef08a" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#facc15" stopOpacity="0.45" />
          <stop offset="85%" stopColor="#f59e0b" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>

        {/* Hill Gradients */}
        <linearGradient id="hillDistant" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        <linearGradient id="hillMidGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
        <linearGradient id="hillForeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="40%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>

        {/* Traditional Indian Patang Kite Gradient */}
        <linearGradient id="kiteGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>

      {/* Sky Background */}
      <rect x="0" y="0" width="1440" height="560" fill="url(#goodSkyGrad)" />

      {/* Glowing Radiant Sun */}
      <g className="sun-pulse" transform="translate(1180, 130)">
        <circle cx="0" cy="0" r="140" fill="url(#goodSunGlow)" />
        <circle cx="0" cy="0" r="50" fill="#fef08a" />
        {/* Sunbeam Accents */}
        <g stroke="#fef08a" strokeWidth="3" strokeLinecap="round" opacity="0.75">
          <line x1="0" y1="-68" x2="0" y2="-85" />
          <line x1="48" y1="-48" x2="60" y2="-60" />
          <line x1="68" y1="0" x2="85" y2="0" />
          <line x1="48" y1="48" x2="60" y2="60" />
          <line x1="0" y1="68" x2="0" y2="85" />
          <line x1="-48" y1="48" x2="-60" y2="60" />
          <line x1="-68" y1="0" x2="-85" y2="0" />
          <line x1="-48" y1="-48" x2="-60" y2="-60" />
        </g>
      </g>

      {/* Gliding Birds */}
      <g opacity="0.65" stroke="#0369a1" strokeWidth="2.2" fill="none">
        <path d="M 720,110 Q 732,98 744,110 Q 756,98 768,110" />
        <path d="M 790,130 Q 800,120 810,130 Q 820,120 830,130" />
        <path d="M 870,95 Q 884,82 898,95 Q 912,82 926,95" />
      </g>

      {/* Fluffy Organic Drifting Clouds */}
      <g className="cloud-drift cloud-1" opacity="0.9">
        <path
          d="M 220,130 C 220,105 245,85 275,90 C 290,70 330,70 350,90 C 375,85 400,105 400,130 C 415,140 415,165 395,175 C 385,185 230,185 220,175 C 205,160 205,140 220,130 Z"
          fill="#ffffff"
        />
        {/* Soft Cloud Shadow */}
        <path
          d="M 230,170 C 270,182 360,182 390,170 C 380,180 240,180 230,170 Z"
          fill="#e2e8f0"
          opacity="0.8"
        />
      </g>
      <g className="cloud-drift cloud-2" opacity="0.85">
        <path
          d="M 640,80 C 640,60 660,45 685,48 C 700,32 735,32 750,48 C 770,44 790,60 790,80 C 802,88 802,108 785,115 C 775,122 650,122 640,115 C 628,104 628,88 640,80 Z"
          fill="#ffffff"
        />
      </g>
      <g className="cloud-drift cloud-3" opacity="0.8">
        <path
          d="M 1020,160 C 1020,140 1040,125 1060,128 C 1075,112 1105,112 1120,128 C 1138,124 1155,140 1155,160 C 1165,168 1165,185 1150,192 C 1140,198 1030,198 1020,192 C 1010,182 1010,168 1020,160 Z"
          fill="#ffffff"
        />
      </g>

      {/* Layer 1: Distant Rolling Hills */}
      <path
        d="M 0,400 C 350,330 650,380 950,340 C 1150,315 1300,350 1440,360 L 1440,560 L 0,560 Z"
        fill="url(#hillDistant)"
        opacity="0.75"
      />

      {/* Layer 2: Midground Lush Hills */}
      <path
        d="M 0,440 C 400,360 800,420 1180,390 C 1320,380 1400,400 1440,410 L 1440,560 L 0,560 Z"
        fill="url(#hillMidGrad)"
      />

      {/* Layer 3: Foreground Hill with Vibrant Grass */}
      <path
        d="M 0,480 C 500,420 1000,465 1440,445 L 1440,560 L 0,560 Z"
        fill="url(#hillForeGrad)"
      />

      {/* Stylized Hillside Pine & Shrub Trees */}
      <g fill="#14532d">
        {/* Tree 1 */}
        <g transform="translate(680, 360)">
          <path d="M 0,45 C -15,25 5,15 0,-5 C 20,5 30,25 15,45 Z" />
          <rect x="5" y="45" width="5" height="15" fill="#78350f" />
        </g>
        {/* Tree 2 */}
        <g transform="translate(735, 385)">
          <path d="M 0,38 C -12,20 4,12 0,-4 C 16,4 24,20 12,38 Z" />
          <rect x="4" y="38" width="4" height="12" fill="#78350f" />
        </g>
        {/* Tree 3 */}
        <g transform="translate(1320, 390)">
          <path d="M 0,50 C -18,28 6,18 0,-6 C 24,6 36,28 18,50 Z" />
          <rect x="6" y="50" width="6" height="18" fill="#78350f" />
        </g>
      </g>

      {/* Wildflower Clusters */}
      <g>
        <circle cx="620" cy="480" r="4" fill="#fef08a" />
        <circle cx="620" cy="480" r="1.8" fill="#f97316" />
        <circle cx="675" cy="505" r="4.5" fill="#fda4af" />
        <circle cx="675" cy="505" r="2" fill="#e11d48" />
        <circle cx="850" cy="490" r="4" fill="#ffffff" />
        <circle cx="850" cy="490" r="1.6" fill="#facc15" />
        <circle cx="1020" cy="510" r="4.5" fill="#fef08a" />
        <circle cx="1210" cy="495" r="4" fill="#67e8f9" />
      </g>

      {/* CHARACTERS: Professional, Athletic, Expressive Flat-Vector Children */}
      <g id="good-scene-kids">
        {/* --- CHILD 1: Kicking Soccer Ball with Athletic Stride --- */}
        <g id="soccer-striker" transform="translate(770, 380)">
          {/* Contact Shadow */}
          <ellipse cx="28" cy="98" rx="26" ry="6" fill="#0f172a" opacity="0.38" />

          {/* Plant Leg (Support) */}
          <path
            d="M 22,54 Q 14,75 10,95"
            stroke="#0284c7"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          {/* Black Sneaker */}
          <path d="M 4,92 L 18,92 L 16,98 L 4,98 Z" fill="#1e293b" />

          {/* Kicking Leg (Extended forward) */}
          <path
            d="M 30,52 Q 44,65 60,60"
            stroke="#0284c7"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          {/* Red Kicking Cleat */}
          <path d="M 58,56 L 72,52 L 70,64 L 56,66 Z" fill="#ef4444" rx="2" />

          {/* Torso: Sporty Gold Jersey with Blue Trim */}
          <path
            d="M 16,22 L 38,20 L 34,56 L 18,56 Z"
            fill="#facc15"
            rx="4"
          />
          {/* Team Jersey Stripe */}
          <rect x="25" y="21" width="4" height="35" fill="#0284c7" />

          {/* Athletic Arms Balancing */}
          <path
            d="M 18,26 Q 6,36 2,46"
            stroke="#facc15"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="2" cy="48" r="4" fill="#fed7aa" />

          <path
            d="M 36,24 Q 48,22 56,16"
            stroke="#facc15"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="58" cy="15" r="4" fill="#fed7aa" />

          {/* Head & Hair */}
          <circle cx="28" cy="11" r="11" fill="#fed7aa" />
          {/* Stylish Hair */}
          <path d="M 18,10 C 18,1 38,1 38,10 C 34,4 24,4 20,12 Z" fill="#451a03" />
          {/* Smiling Face */}
          <path d="M 28,12 Q 33,16 36,12" stroke="#451a03" strokeWidth="1.5" fill="none" />
        </g>

        {/* Dynamic Soccer Ball with Speed Arc */}
        <g className="football-motion" transform="translate(875, 420)">
          {/* Motion Swoosh */}
          <path
            d="M -30,25 Q -10,0 15,5"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeDasharray="4,4"
            fill="none"
            opacity="0.9"
          />
          {/* Soccer Ball */}
          <circle cx="16" cy="6" r="13" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <polygon points="16,0 20,4 18,9 14,9 12,4" fill="#1e293b" />
          <line x1="20" y1="4" x2="26" y2="3" stroke="#1e293b" strokeWidth="1.4" />
          <line x1="18" y1="9" x2="22" y2="15" stroke="#1e293b" strokeWidth="1.4" />
          <line x1="14" y1="9" x2="10" y2="15" stroke="#1e293b" strokeWidth="1.4" />
          <line x1="12" y1="4" x2="6" y2="3" stroke="#1e293b" strokeWidth="1.4" />
          <line x1="16" y1="0" x2="16" y2="-6" stroke="#1e293b" strokeWidth="1.4" />
        </g>

        {/* --- CHILD 2: Friend Cheering & Waving --- */}
        <g id="cheering-friend" transform="translate(965, 385)">
          {/* Contact Shadow */}
          <ellipse cx="22" cy="98" rx="22" ry="5.5" fill="#0f172a" opacity="0.38" />

          {/* Running/Jumping Legs */}
          <path
            d="M 16,54 L 10,95"
            stroke="#1e293b"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path d="M 4,92 L 16,92 L 14,97 L 4,97 Z" fill="#3b82f6" />

          <path
            d="M 28,54 L 34,95"
            stroke="#1e293b"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path d="M 28,92 L 40,92 L 38,97 L 28,97 Z" fill="#3b82f6" />

          {/* Teal Sport Shirt */}
          <path
            d="M 12,20 L 34,20 L 32,56 L 14,56 Z"
            fill="#06b6d4"
            rx="4"
          />

          {/* Raised Arms Cheering */}
          <path
            d="M 14,24 Q 2,12 -2,4"
            stroke="#06b6d4"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="-3" cy="2" r="4" fill="#fed7aa" />

          <path
            d="M 32,24 Q 44,12 48,4"
            stroke="#06b6d4"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="49" cy="2" r="4" fill="#fed7aa" />

          {/* Head & Red Cap */}
          <circle cx="23" cy="9" r="10.5" fill="#fed7aa" />
          <path d="M 13,7 C 13,0 33,0 33,7" fill="#ef4444" />
          <path d="M 33,7 L 41,5" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* --- CHILD 3: Running with Kite Spool --- */}
        <g id="kite-runner" transform="translate(1120, 375)">
          {/* Contact Shadow */}
          <ellipse cx="24" cy="108" rx="24" ry="6" fill="#0f172a" opacity="0.38" />

          {/* Running Stride Legs */}
          <path
            d="M 18,58 Q 8,82 4,105"
            stroke="#334155"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path d="M -2,102 L 10,102 L 8,108 L -2,108 Z" fill="#f97316" />

          <path
            d="M 28,58 Q 38,82 48,104"
            stroke="#334155"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path d="M 42,101 L 54,101 L 52,107 L 42,107 Z" fill="#f97316" />

          {/* Bright Orange Hoodie */}
          <path
            d="M 14,22 L 36,22 L 33,60 L 16,60 Z"
            fill="#f97316"
            rx="4"
          />

          {/* Hands holding Kite Spool (Charkhi) */}
          <path
            d="M 16,28 Q 28,34 34,36"
            stroke="#fed7aa"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Traditional Wooden Charkhi (Spool) */}
          <rect x="30" y="30" width="12" height="15" rx="3" fill="#b45309" stroke="#78350f" strokeWidth="1" />
          <line x1="28" y1="37" x2="44" y2="37" stroke="#fbbf24" strokeWidth="3" />

          {/* Head & Ponytail Hair */}
          <circle cx="25" cy="11" r="11" fill="#fed7aa" />
          <path d="M 15,9 C 15,0 35,0 35,9 Z" fill="#1e293b" />
          {/* Fluttering Ponytail in wind */}
          <path d="M 15,9 Q 5,6 0,16" stroke="#1e293b" strokeWidth="5.5" strokeLinecap="round" fill="none" />
        </g>

        {/* Kite String & Soaring Indian Patang Kite */}
        <g className="kite-rig">
          {/* Curved dynamic string from child's hand (x:1156, y:412) to kite (x:1280, y:95) */}
          <path
            d="M 1156,412 C 1220,300 1250,210 1280,95"
            stroke="#ffffff"
            strokeWidth="1.4"
            fill="none"
            opacity="0.85"
          />

          {/* Fluttering Indian Patang Kite */}
          <g className="kite-sway" transform="translate(1280, 95)">
            {/* Diamond Body */}
            <polygon points="0,-40 30,0 0,40 -30,0" fill="url(#kiteGradient)" stroke="#ffffff" strokeWidth="1.8" />
            {/* Spine & Bow Bamboo Spars */}
            <line x1="0" y1="-40" x2="0" y2="40" stroke="#ffffff" strokeWidth="1.2" opacity="0.8" />
            <path d="M -30,0 Q 0,-25 30,0" stroke="#ffffff" strokeWidth="1.2" fill="none" opacity="0.8" />

            {/* Fluttering Ribbon Tail */}
            <path
              d="M 0,40 Q 18,65 -8,90 T 18,135 T -8,170"
              stroke="#fbbf24"
              strokeWidth="2.5"
              fill="none"
            />
            {/* Colorful Tail Bows */}
            <polygon points="-4,60 6,62 0,68" fill="#ef4444" />
            <polygon points="10,85 20,87 14,93" fill="#3b82f6" />
            <polygon points="-6,112 4,114 -2,120" fill="#10b981" />
            <polygon points="12,145 22,147 16,153" fill="#ec4899" />
          </g>
        </g>
      </g>
    </svg>
  );
}
