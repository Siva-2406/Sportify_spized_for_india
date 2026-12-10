import { useId } from "react";

export function GarmentIllustration2D({
  garmentType = "jersey",
  customerCategory = "men",
  colour = "#06038D",
  secondary = "#FF671F",
  accent = "#046A38",
  sleeveStyle = "half",
  collarStyle = "round",
  pattern = "diagonal",
  name = "",
  number = "",
  side = "front",
  size = 240
}) {
  const id = useId();
  const isSleeveless = garmentType === "singlet" || sleeveStyle === "sleeveless";
  const isFullSleeve = garmentType === "tracksuit" || sleeveStyle === "full";
  const isPolo = garmentType === "polo" || collarStyle === "polo";
  const isWomen = customerCategory === "women";
  const isKids = customerCategory === "kids";

  let silhouette = "";
  if (garmentType === "shorts" || garmentType === "jammers") {
    silhouette = isWomen
      ? "M108 75 L292 75 L318 310 L215 310 L200 205 L185 310 L82 310 Z"
      : "M100 70 L300 70 L325 340 L215 340 L200 220 L185 340 L75 340 Z";
  } else if (garmentType === "trousers") {
    silhouette = isWomen
      ? "M118 44 L282 44 L302 385 L224 385 L200 185 L176 385 L98 385 Z"
      : "M110 40 L290 40 L305 390 L225 390 L200 185 L175 390 L95 390 Z";
  } else if (garmentType === "skirt") {
    silhouette = "M120 95 L280 95 L340 320 L60 320 Z";
  } else if (garmentType === "dress") {
    silhouette =
      "M148 48 L170 48 L176 92 Q200 112 224 92 L230 48 L252 48 L272 150 L256 205 L322 365 L78 365 L144 205 L128 150 Z";
  } else if (garmentType === "swimsuit") {
    silhouette =
      "M145 55 L170 55 L175 115 Q200 135 225 115 L230 55 L255 55 L268 155 L275 260 Q255 340 200 370 Q145 340 125 260 L132 155 Z";
  } else if (isSleeveless) {
    silhouette = isWomen
      ? "M145 48 L108 74 L120 158 Q134 250 116 376 L284 376 Q266 250 280 158 L292 74 L255 48 Q200 108 145 48 Z"
      : "M138 45 L95 72 L108 160 L108 380 L292 380 L292 160 L305 72 L262 45 Q200 100 138 45 Z";
  } else if (isFullSleeve) {
    silhouette = isWomen
      ? "M144 48 L72 82 L30 274 L74 285 L112 158 Q128 248 110 376 L290 376 Q272 248 288 158 L326 285 L370 274 L328 82 L256 48 Q200 102 144 48 Z"
      : "M135 45 L55 82 L15 280 L65 292 L105 160 L105 380 L295 380 L295 160 L335 292 L385 280 L345 82 L265 45 Q200 95 135 45 Z";
  } else {
    silhouette = isWomen
      ? "M144 48 L72 80 L34 156 L92 192 L114 155 Q130 245 112 376 L288 376 Q270 245 286 155 L308 192 L366 156 L328 80 L256 48 Q200 104 144 48 Z"
      : "M135 45 L55 80 L16 160 L80 198 L105 155 L105 380 L295 380 L295 155 L320 198 L384 160 L345 80 L265 45 Q200 98 135 45 Z";
  }

  const groupTransform = isKids ? "translate(36 38) scale(0.82)" : undefined;

  return (
    <svg
      viewBox="0 0 400 420"
      width={size}
      height={size}
      style={{ maxWidth: "100%", height: "auto" }}
      role="img"
      aria-label={`${customerCategory} ${garmentType} ${side} preview`}
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={silhouette} />
        </clipPath>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.22" />
        </linearGradient>
      </defs>

      <g transform={groupTransform}>
        <path d={silhouette} fill={colour} stroke="#1E293B" strokeWidth="3" />

        <g clipPath={`url(#${id}-clip)`}>
          {pattern === "stripes" && (
            <>
              <rect x="122" y="0" width="26" height="420" fill={secondary} opacity="0.9" />
              <rect x="187" y="0" width="26" height="420" fill={secondary} opacity="0.9" />
              <rect x="252" y="0" width="26" height="420" fill={secondary} opacity="0.9" />
            </>
          )}
          {pattern === "horizontal" && (
            <>
              <rect x="0" y="135" width="400" height="58" fill={secondary} />
              <rect x="0" y="198" width="400" height="14" fill={accent} />
            </>
          )}
          {(pattern === "diagonal" || pattern === "speedlines") && (
            <>
              <path d="M0 165 L400 315 L400 365 L0 215 Z" fill={secondary} />
              <path d="M0 225 L400 375 L400 398 L0 248 Z" fill={accent} opacity="0.85" />
            </>
          )}
          {pattern === "tricolour" && (
            <>
              <path d="M0 155 L400 250 L400 282 L0 187 Z" fill="#FF671F" />
              <path d="M0 187 L400 282 L400 314 L0 219 Z" fill="#FFFFFF" />
              <path d="M0 219 L400 314 L400 346 L0 251 Z" fill="#046A38" />
            </>
          )}
          {pattern === "wave" && (
            <path
              d="M0 220 Q100 175 200 220 T400 220 L400 420 L0 420 Z"
              fill={secondary}
              opacity="0.72"
            />
          )}
          {pattern === "chessboard" && (
            <>
              <rect x="100" y="120" width="50" height="50" fill={secondary} opacity="0.55" />
              <rect x="200" y="120" width="50" height="50" fill={secondary} opacity="0.55" />
              <rect x="150" y="170" width="50" height="50" fill={secondary} opacity="0.55" />
              <rect x="250" y="170" width="50" height="50" fill={secondary} opacity="0.55" />
              <rect x="100" y="220" width="50" height="50" fill={secondary} opacity="0.55" />
              <rect x="200" y="220" width="50" height="50" fill={secondary} opacity="0.55" />
            </>
          )}
          {pattern === "target" && (
            <>
              <circle cx="200" cy="210" r="88" fill="none" stroke={secondary} strokeWidth="14" opacity="0.5" />
              <circle cx="200" cy="210" r="52" fill="none" stroke={accent} strokeWidth="12" opacity="0.6" />
            </>
          )}
          {pattern === "lightning" && (
            <path d="M235 60 L145 210 L205 210 L165 365 L265 185 L205 185 Z" fill={secondary} opacity="0.78" />
          )}
          {pattern === "honeycomb" && (
            <g stroke={secondary} strokeWidth="3" fill="none" opacity="0.55">
              <polygon points="150,115 172,102 194,115 194,140 172,153 150,140" />
              <polygon points="194,115 216,102 238,115 238,140 216,153 194,140" />
              <polygon points="172,153 194,140 216,153 216,178 194,191 172,178" fill={accent} fillOpacity="0.22" />
              <polygon points="150,191 172,178 194,191 194,216 172,229 150,216" />
              <polygon points="194,191 216,178 238,191 238,216 216,229 194,216" />
              <polygon points="172,229 194,216 216,229 216,254 194,267 172,254" fill={accent} fillOpacity="0.22" />
            </g>
          )}
          {(pattern === "geometric" || pattern === "gradient" || pattern === "abstract" || pattern === "grid" || pattern === "dotted" || pattern === "camo") && (
            <>
              <polygon points="0,255 200,195 400,255 400,420 0,420" fill={secondary} opacity="0.45" />
              <polygon points="0,310 200,255 400,310 400,335 200,280 0,335" fill={accent} opacity="0.75" />
            </>
          )}

          <rect x="100" y="140" width="18" height="250" fill={accent} opacity="0.6" />
          <rect x="282" y="140" width="18" height="250" fill={accent} opacity="0.6" />

          <path d={silhouette} fill={`url(#${id}-shade)`} />
        </g>

        {["shorts", "trousers", "skirt", "jammers"].includes(garmentType) ? (
          <rect
            x={garmentType === "skirt" ? 120 : 102}
            y={garmentType === "trousers" ? 40 : garmentType === "skirt" ? 95 : 70}
            width={garmentType === "skirt" ? 160 : 196}
            height="24"
            fill={secondary}
          />
        ) : garmentType !== "swimsuit" ? (
          <>
            <path d="M135 45 Q200 100 265 45 L252 64 Q200 118 148 64 Z" fill={secondary} />
            {isPolo && (
              <path
                d="M138 44 L178 96 L195 82 L152 40 Z M262 44 L222 96 L205 82 L248 40 Z"
                fill={secondary}
                stroke="#1E293B"
                strokeWidth="1.5"
              />
            )}
          </>
        ) : null}

        {name && !["shorts", "trousers", "skirt", "jammers"].includes(garmentType) && (
          <text
            x="200"
            y={side === "back" ? 140 : 152}
            textAnchor="middle"
            fontSize="20"
            fontWeight="800"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="1"
            fontFamily="Barlow Condensed, sans-serif"
          >
            {name.toUpperCase().slice(0, 16)}
          </text>
        )}

        {number && !["skirt", "trousers"].includes(garmentType) && (
          <text
            x={garmentType === "shorts" || garmentType === "jammers" ? 265 : 200}
            y={garmentType === "shorts" || garmentType === "jammers" ? 285 : 246}
            textAnchor="middle"
            fontSize={garmentType === "shorts" || garmentType === "jammers" ? 46 : 86}
            fontWeight="800"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="2"
            fontFamily="Barlow Condensed, sans-serif"
          >
            {String(number).slice(0, 3)}
          </text>
        )}
      </g>
    </svg>
  );
}
