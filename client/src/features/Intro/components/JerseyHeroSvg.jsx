// Smooth, realistic contoured athletic jersey / T-shirt SVG (non-boxy, natural shoulders & hem)
export function JerseyHeroSvg({ className = "" }) {
  return (
    <svg
      viewBox="0 0 220 230"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="DISEK – Spized for India custom athletic jersey silhouette"
    >
      <defs>
        <linearGradient id="siJerseyBodyGrad" x1="25" y1="24" x2="195" y2="215" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#132544" />
          <stop offset="55%" stopColor="#0D1B2A" />
          <stop offset="100%" stopColor="#08121E" />
        </linearGradient>
        <linearGradient id="siJerseySheen" x1="110" y1="25" x2="110" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="110" cy="216" rx="64" ry="8" fill="#0F172A" fillOpacity="0.14" />

      {/* Contoured sports jersey outer cut */}
      <path
        d="M80 28C88 37 132 37 140 28L169 38C178 42 187 52 199 78L173 95C166 86 162 80 158 76C155 112 155 162 159 201C142 208 78 208 61 201C65 162 65 112 62 76C58 80 54 86 47 95L21 78C33 52 42 42 51 38L80 28Z"
        fill="url(#siJerseyBodyGrad)"
        stroke="#1E3A5F"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Raglan shoulder accent panels */}
      <path
        d="M51 38C60 49 63 63 62 76C58 80 54 86 47 95L21 78C33 52 42 42 51 38Z"
        fill="#FF671F"
        fillOpacity="0.92"
      />
      <path
        d="M169 38C160 49 157 63 158 76C162 80 166 86 173 95L199 78C187 52 178 42 169 38Z"
        fill="#046A38"
        fillOpacity="0.92"
      />

      {/* Athletic chest chevron stripe */}
      <path
        d="M64 102L110 119L156 102V112L110 129L64 112V102Z"
        fill="#FFFFFF"
        fillOpacity="0.9"
      />
      <path
        d="M64 114L110 131L156 114V119L110 136L64 119V114Z"
        fill="#FF671F"
      />

      {/* Contoured athletic crew neck collar */}
      <path
        d="M78 28C89 44 131 44 142 28C136 23 124 21 110 21C96 21 84 23 78 28Z"
        fill="#08121E"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M84 31C95 41 125 41 136 31"
        stroke="#FF671F"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Subtle fabric drape highlight */}
      <path
        d="M80 28C88 37 132 37 140 28L169 38C178 42 187 52 199 78L173 95C166 86 162 80 158 76C155 112 155 162 159 201C142 208 78 208 61 201C65 162 65 112 62 76C58 80 54 86 47 95L21 78C33 52 42 42 51 38L80 28Z"
        fill="url(#siJerseySheen)"
      />

      {/* Chest crest badge */}
      <circle cx="136" cy="79" r="9.5" fill="#FFFFFF" fillOpacity="0.14" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.4" />
      <circle cx="136" cy="79" r="4" fill="#FF671F" />
    </svg>
  );
}
