// 15 custom vector SVG sport icons — one per DISEK – Spized for India discipline (zero emojis)
export const INTRO_SPORT_ICONS = [
  {
    id: "cricket",
    label: "Cricket",
    fromX: -360,
    fromY: -180,
    targetX: -220,
    targetY: -120,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M16 44L38 14L44 19L22 49L16 44Z"
          fill="#FFF3EC"
          stroke="#FF671F"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M18 46L11 55"
          stroke="#0F172A"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="46" cy="42" r="7" fill="#046A38" stroke="#FFFFFF" strokeWidth="1.8" />
        <path d="M41.5 38.5C44.5 41 44.5 43.5 41.5 45.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: "kabaddi",
    label: "Kabaddi",
    fromX: 0,
    fromY: -260,
    targetX: -115,
    targetY: -145,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="14" r="5.5" fill="#FF671F" />
        <path
          d="M22 25L32 21L44 26L49 20M32 21L30 37L20 49M30 37L42 46L46 53"
          stroke="#06038D"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M12 53H52" stroke="#046A38" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="4 4" />
      </svg>
    )
  },
  {
    id: "kho-kho",
    label: "Kho-Kho",
    fromX: 350,
    fromY: -200,
    targetX: 0,
    targetY: -155,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="47" y="13" width="4.5" height="39" rx="2.2" fill="#046A38" />
        <circle cx="24" cy="16" r="5" fill="#FF671F" />
        <path
          d="M14 28L25 24L35 28L43 24M25 24L22 39L12 50M22 39L35 44L38 53"
          stroke="#0F172A"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  },
  {
    id: "badminton",
    label: "Badminton",
    fromX: 380,
    fromY: -80,
    targetX: 115,
    targetY: -145,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <ellipse
          cx="25"
          cy="23"
          rx="10"
          ry="13"
          transform="rotate(-35 25 23)"
          stroke="#06038D"
          strokeWidth="2.6"
          fill="#EEF0FF"
        />
        <path d="M33 33L46 49" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M44 17L53 13L50 22L44 17Z"
          fill="#FF671F"
          stroke="#FF671F"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="44" cy="21" r="2.8" fill="#0F172A" />
      </svg>
    )
  },
  {
    id: "football",
    label: "Football",
    fromX: 400,
    fromY: 40,
    targetX: 220,
    targetY: -120,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="19" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.8" />
        <polygon points="32,23 39,28 36,37 28,37 25,28" fill="#0F172A" />
        <path
          d="M32 23V13M39 28L49 25M36 37L43 46M28 37L21 46M25 28L15 25"
          stroke="#0F172A"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    )
  },
  {
    id: "archery",
    label: "Archery",
    fromX: -400,
    fromY: -60,
    targetX: -275,
    targetY: -25,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="38" cy="32" r="16" stroke="#06038D" strokeWidth="2.4" fill="#FFFFFF" />
        <circle cx="38" cy="32" r="10" stroke="#046A38" strokeWidth="2.4" fill="#EAF5EF" />
        <circle cx="38" cy="32" r="4" fill="#FF671F" />
        <path d="M12 32H37M31 27L38 32L31 37" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  },
  {
    id: "boxing",
    label: "Boxing",
    fromX: -390,
    fromY: 110,
    targetX: -245,
    targetY: 85,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M19 25C19 17 25 13 33 13C41 13 46 18 46 26V36C46 40 43 43 38 43H25C20 43 17 39 17 34V29C17 26.5 18 25 19 25Z"
          fill="#FF671F"
          stroke="#0F172A"
          strokeWidth="2.4"
        />
        <rect x="22" y="43" width="19" height="8" rx="2.5" fill="#06038D" />
        <path d="M23 26H35" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: "athletics",
    label: "Athletics",
    fromX: 390,
    fromY: 140,
    targetX: 275,
    targetY: -25,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="37" cy="14" r="5" fill="#FF671F" />
        <path
          d="M17 28L28 24L38 26L48 22M28 24L25 38L14 50M25 38L37 42L43 52"
          stroke="#046A38"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M12 54H52" stroke="#06038D" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: "hockey",
    label: "Hockey",
    fromX: -310,
    fromY: 230,
    targetX: -145,
    targetY: 138,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M44 12L25 47C23 51 17 51 15 47C13.5 44 15.5 40 19 40"
          stroke="#06038D"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="46" cy="46" r="5.5" fill="#FF671F" />
      </svg>
    )
  },
  {
    id: "volleyball",
    label: "Volleyball",
    fromX: -140,
    fromY: 270,
    targetX: -48,
    targetY: 160,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="19" fill="#FFF3EC" stroke="#06038D" strokeWidth="2.6" />
        <path
          d="M15 26C25 22 38 24 49 34M26 14C29 24 27 38 19 47M39 49C37 38 41 26 48 20"
          stroke="#FF671F"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    )
  },
  {
    id: "chess",
    label: "Chess",
    fromX: 0,
    fromY: 280,
    targetX: 48,
    targetY: 160,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M21 51H43V46H21V51ZM24 46C24 38 29 34 31 30C27 30 22 31 20 27C19 24 23 16 32 13L35 17C40 18 43 24 42 32C41 38 39 42 39 46H24Z"
          fill="#0F172A"
          stroke="#FF671F"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="29" cy="21" r="1.8" fill="#FFFFFF" />
      </svg>
    )
  },
  {
    id: "swimming",
    label: "Swimming",
    fromX: 160,
    fromY: 270,
    targetX: 145,
    targetY: 138,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="41" cy="21" r="5" fill="#FF671F" />
        <path d="M16 32L29 25L39 30L49 27" stroke="#06038D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path
          d="M10 42C15 38 20 38 25 42C30 46 35 46 40 42C45 38 50 38 54 42"
          stroke="#06038D"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M12 50C17 47 21 47 26 50C31 53 35 53 40 50C45 47 49 47 52 50"
          stroke="#046A38"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    )
  },
  {
    id: "basketball",
    label: "Basketball",
    fromX: 330,
    fromY: 230,
    targetX: 245,
    targetY: 85,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="19" fill="#FF671F" stroke="#0F172A" strokeWidth="2.4" />
        <path d="M13 32H51M32 13V51" stroke="#0F172A" strokeWidth="2.1" />
        <path
          d="M19 18C26 26 26 38 19 46M45 18C38 26 38 38 45 46"
          stroke="#0F172A"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    )
  },
  {
    id: "handball",
    label: "Handball",
    fromX: -240,
    fromY: -240,
    targetX: -190,
    targetY: -195,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="29" cy="14" r="4.8" fill="#06038D" />
        <path
          d="M16 25L28 21L38 25L45 17M28 21L26 36L16 48M26 36L37 41L42 51"
          stroke="#046A38"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="48" cy="14" r="4.5" fill="#FF671F" />
      </svg>
    )
  },
  {
    id: "tennis",
    label: "Tennis",
    fromX: 240,
    fromY: -240,
    targetX: 190,
    targetY: -195,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <ellipse
          cx="26"
          cy="24"
          rx="11"
          ry="14"
          transform="rotate(-35 26 24)"
          fill="#EAF5EF"
          stroke="#046A38"
          strokeWidth="2.8"
        />
        <path d="M35 34L48 50" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="46" cy="22" r="6" fill="#BEF264" stroke="#046A38" strokeWidth="2" />
      </svg>
    )
  }
];
