import { Link } from "react-router-dom";
import { ArrowRight, Layers } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SportIcon } from "../../../components/SportIcon";
import { SPORT_EDITORIAL_GALLERY } from "../../../constants/mediaAssets";
import "./dedicated-sports.css";

function getSportSwatches(sport) {
  const firstTemplate = sport.templates?.[0];
  const c = firstTemplate?.colours || {};
  const list = [c.body, c.secondary, c.trim || c.sidePanels].filter(Boolean);
  if (list.length > 0) return list.slice(0, 3);
  return ["#101D35", "#FFD629", "#FFFFFF"];
}

export function SportDivisionCard({ sport, variant = "marquee" }) {
  const { t } = useTranslation();
  const displayName = t(`sports.names.${sport.slug}`, { defaultValue: sport.name });
  const description = t(`sports.descriptions.${sport.slug}`, {
    defaultValue: sport.shortDescription || `${displayName} custom teamwear in 3D.`
  });
  const imageSrc = SPORT_EDITORIAL_GALLERY[sport.slug]?.[0] || null;
  const swatches = getSportSwatches(sport);
  const templateCount = sport.templates?.length || 5;

  return (
    <Link
      to={`/customize/${sport.slug}`}
      className={`dk-sd-card dk-sd-${variant}`}
      aria-label={`Explore ${displayName} 3D Studio`}
    >
      <div className="dk-sd-media">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={`${displayName} custom sportswear`}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="dk-sd-fallback" aria-hidden="true">
            <SportIcon slug={sport.slug} size={42} />
          </div>
        )}
        <div className="dk-sd-scrim" aria-hidden="true" />
      </div>

      <div className="dk-sd-top-row">
        <span className="dk-sd-icon-pill">
          <SportIcon slug={sport.slug} size={18} />
        </span>
        <span className="dk-sd-badge">
          <Layers size={11} aria-hidden="true" />
          {templateCount} Templates
        </span>
      </div>

      <div className="dk-sd-content">
        <h3>{displayName}</h3>
        <p className="dk-sd-desc">{description}</p>
        <div className="dk-sd-foot">
          <span className="dk-sd-swatches" aria-hidden="true">
            {swatches.map((hex, i) => (
              <span key={`${hex}-${i}`} style={{ backgroundColor: hex }} />
            ))}
          </span>
          <span className="dk-sd-cta">
            EXPLORE 3D STUDIO <ArrowRight size={14} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
