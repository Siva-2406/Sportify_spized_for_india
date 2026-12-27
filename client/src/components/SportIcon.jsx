import { INTRO_SPORT_ICONS } from "../features/Intro/components/SportIcons15";

const ICON_BY_SLUG = Object.fromEntries(
  INTRO_SPORT_ICONS.map((entry) => [entry.id, entry])
);

/**
 * Reusable sport icon component for all 15 sports.
 * Reuses the exact bespoke vector sport icons from SportIcons15.jsx
 * so every sport has a unique, consistent pictogram across cards, nav, and filters.
 */
export function SportIcon({ slug, size = 20, className = "" }) {
  const key = String(slug || "").toLowerCase();
  const entry = ICON_BY_SLUG[key];
  if (!entry) return null;

  return (
    <span
      className={className}
      aria-hidden="true"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        flexShrink: 0
      }}
    >
      <span
        style={{
          display: "inline-flex",
          width: 28,
          height: 28,
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${size / 28})`,
          transformOrigin: "center"
        }}
      >
        {entry.render()}
      </span>
    </span>
  );
}
