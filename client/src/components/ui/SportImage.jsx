import { useState } from "react";
import { Trophy } from "lucide-react";

const SPORT_GRADIENTS = {
  cricket: "linear-gradient(135deg, #0D1B2A 0%, #06038D 55%, #D94D0C 100%)",
  football: "linear-gradient(135deg, #0D1B2A 0%, #046A38 100%)",
  kabaddi: "linear-gradient(135deg, #1E1B4B 0%, #D94D0C 100%)",
  badminton: "linear-gradient(135deg, #0F172A 0%, #0E7490 100%)",
  basketball: "linear-gradient(135deg, #0D1B2A 0%, #1D4ED8 60%, #EA580C 100%)",
  volleyball: "linear-gradient(135deg, #0F172A 0%, #0369A1 100%)",
  hockey: "linear-gradient(135deg, #0D1B2A 0%, #046A38 70%, #0284C7 100%)",
  tennis: "linear-gradient(135deg, #0F172A 0%, #15803D 100%)",
  athletics: "linear-gradient(135deg, #1E293B 0%, #B91C1C 100%)",
  archery: "linear-gradient(135deg, #0F172A 0%, #065F46 100%)",
  boxing: "linear-gradient(135deg, #111827 0%, #991B1B 100%)",
  chess: "linear-gradient(135deg, #0F172A 0%, #334155 100%)",
  handball: "linear-gradient(135deg, #0D1B2A 0%, #4338CA 100%)",
  "kho-kho": "linear-gradient(135deg, #0F172A 0%, #D97706 100%)",
  swimming: "linear-gradient(135deg, #082F49 0%, #0284C7 100%)"
};

export function SportImage({
  sportSlug,
  sportName,
  src,
  alt,
  aspectRatio = "4 / 3",
  priority = false,
  className = "",
  objectPosition = "center"
}) {
  const [failed, setFailed] = useState(false);
  const slugKey = String(sportSlug || "").toLowerCase();
  const fallbackBg =
    SPORT_GRADIENTS[slugKey] || "linear-gradient(135deg, #0D1B2A 0%, #1E293B 100%)";

  if (!src || failed) {
    return (
      <div
        className={className}
        role="img"
        aria-label={alt || `${sportName || "Sport"} artwork`}
        style={{
          aspectRatio,
          width: "100%",
          background: fallbackBg,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          color: "#FFFFFF",
          padding: 16,
          textAlign: "center"
        }}
      >
        <Trophy size={28} aria-hidden="true" style={{ opacity: 0.9 }} />
        <strong style={{ fontFamily: "var(--font-display)", fontSize: 20, letterSpacing: "0.04em" }}>
          {sportName || "SPORTIFY SPORT"}
        </strong>
        <span style={{ fontSize: 11, opacity: 0.8 }}>Custom Sportswear</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || `${sportName || "Sport"} custom teamwear`}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      onError={() => setFailed(true)}
      style={{
        width: "100%",
        aspectRatio,
        objectFit: "cover",
        objectPosition,
        display: "block"
      }}
    />
  );
}
