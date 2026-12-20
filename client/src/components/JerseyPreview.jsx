
import { useId } from "react";

export default function JerseyPreview({
  colour = "#b5ff00",
  secondary = "#111111",
  name = "SPORTIFY",
  number = "10",
  pattern = "diagonal",
  sport = "Football"
}) {
  const id = useId();
  const sleeveless = ["Basketball", "Running"].includes(sport);

  const shape = sleeveless
    ? `M135 45 L95 65 L105 150
       L105 385 L295 385 L295 150
       L305 65 L265 45 Q200 100 135 45 Z`
    : `M135 45 L55 80 L12 160 L80 200
       L105 155 L105 385 L295 385
       L295 155 L320 200 L388 160
       L345 80 L265 45 Q200 100 135 45 Z`;

  return (
    <svg
      viewBox="0 0 400 420"
      style={{ width: "100%", maxWidth: "420px" }}
      role="img"
      aria-label={`${sport} jersey preview`}
    >
      <defs>
        <linearGradient id={`${id}-shade`}>
          <stop
            offset="0%"
            stopColor="white"
            stopOpacity=".18"
          />
          <stop
            offset="100%"
            stopColor="black"
            stopOpacity=".3"
          />
        </linearGradient>

        <clipPath id={`${id}-clip`}>
          <path d={shape} />
        </clipPath>
      </defs>

      <path
        d={shape}
        fill={colour}
        stroke="#333"
        strokeWidth="3"
      />

      <g clipPath={`url(#${id}-clip)`}>
        {pattern === "diagonal" && (
          <>
            <path
              d="M0 150 L400 350 L400 395 L0 195 Z"
              fill={secondary}
            />
            <path
              d="M0 210 L400 410 L400 430 L0 230 Z"
              fill={secondary}
              opacity=".6"
            />
          </>
        )}

        {pattern === "stripes" && (
          <>
            <rect x="125" y="0" width="30"
              height="420" fill={secondary} />
            <rect x="185" y="0" width="30"
              height="420" fill={secondary} />
            <rect x="245" y="0" width="30"
              height="420" fill={secondary} />
          </>
        )}

        <path d={shape} fill={`url(#${id}-shade)`} />
      </g>

      <path
        d="M135 45 Q200 100 265 45
           L250 65 Q200 120 150 65 Z"
        fill={secondary}
      />

      <text
        x="200"
        y="145"
        textAnchor="middle"
        fontSize="18"
        fontWeight="bold"
        fill="white"
        stroke="#111"
        strokeWidth=".7"
      >
        {name.toUpperCase().slice(0, 15)}
      </text>

      <text
        x="200"
        y="245"
        textAnchor="middle"
        fontSize="85"
        fontWeight="900"
        fill="white"
        stroke="#111"
        strokeWidth="1"
      >
        {number}
      </text>
    </svg>
  );
}
