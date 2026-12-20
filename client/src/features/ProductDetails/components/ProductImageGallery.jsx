import { useCallback, useEffect, useMemo, useState } from "react";
import { Box, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  FABRIC_PROFILES,
  GarmentIllustration2D,
  ModelViewer,
  createInitialDesign
} from "../../Customizer";
import { getSportBySlug } from "../../Sports";
import { MEDIA_ASSETS, SPORT_EDITORIAL_GALLERY } from "../../../constants/mediaAssets";
import { getCustomerCategoryMeta } from "../../../constants/customerCategories";

const GALLERY_ANGLES = [
  { id: "front", labelKey: "gallery.front", fallback: "Front" },
  { id: "back", labelKey: "gallery.back", fallback: "Back" },
  { id: "side", labelKey: "gallery.side", fallback: "Side & Cut" },
  { id: "fabric", labelKey: "gallery.fabric", fallback: "Fabric Detail" },
  { id: "action", labelKey: "gallery.teamAction", fallback: "Team Action" },
  { id: "3d", labelKey: "gallery.live3d", fallback: "Live 3D Preview" }
];

export function ProductImageGallery({
  product,
  customerCategory = "men",
  selectedSize = "M"
}) {
  const { t } = useTranslation();
  const [activeAngle, setActiveAngle] = useState("front");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [actionImgError, setActionImgError] = useState(false);

  const sportConfig = useMemo(() => getSportBySlug(product.sportSlug), [product.sportSlug]);
  const fabricInfo = FABRIC_PROFILES[product.defaultFabric] || FABRIC_PROFILES.mesh;
  const categoryMeta = getCustomerCategoryMeta(customerCategory);

  const actionImage = useMemo(() => {
    const gallery = SPORT_EDITORIAL_GALLERY[product.sportSlug];
    if (Array.isArray(gallery) && gallery.length > 0) {
      return gallery[0];
    }
    return MEDIA_ASSETS.heroTricolourTeam;
  }, [product.sportSlug]);

  const previewDesign = useMemo(() => {
    if (!sportConfig) return null;
    return createInitialDesign(
      sportConfig,
      product,
      sportConfig.templates?.[0],
      customerCategory,
      selectedSize
    );
  }, [sportConfig, product, customerCategory, selectedSize]);

  const activeIdx = GALLERY_ANGLES.findIndex((a) => a.id === activeAngle);

  const stepAngle = useCallback(
    (delta) => {
      const next =
        (activeIdx + delta + GALLERY_ANGLES.length) % GALLERY_ANGLES.length;
      setActiveAngle(GALLERY_ANGLES[next].id);
    },
    [activeIdx]
  );

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") stepAngle(1);
      if (e.key === "ArrowLeft") stepAngle(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, stepAngle]);

  const handleStageKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepAngle(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepAngle(-1);
    }
  };

  const renderStageBody = (large = false) => {
    const svgSize = large ? 420 : 300;
    const sleeveStyle = product.sleeveOptions?.[0] || "half";
    const collarStyle = product.collarOptions?.[0] || "round";
    const secondary = product.secondary || "#FFFFFF";
    const accent = "#FF671F";

    if (activeAngle === "3d" && !large) {
      if (!previewDesign) {
        return (
          <GarmentIllustration2D
            garmentType={product.garmentType}
            customerCategory={customerCategory}
            colour={product.colour}
            secondary={secondary}
            accent={accent}
            sleeveStyle={sleeveStyle}
            collarStyle={collarStyle}
            pattern={product.pattern}
            name={product.sportName}
            number="10"
            size={svgSize}
          />
        );
      }
      return (
        <div className="si-pdp-3d-stage">
          <ModelViewer
            design={previewDesign}
            cameraView="angle"
            lightingPreset="studio"
            autoRotate
            mode="3d"
          />
          <span className="si-pdp-3d-hint">
            <Box size={13} />
            {categoryMeta.label} · Drag to rotate
          </span>
        </div>
      );
    }

    if (activeAngle === "back") {
      return (
        <div className="si-pdp-view-frame">
          <GarmentIllustration2D
            garmentType={product.garmentType}
            customerCategory={customerCategory}
            colour={product.colour}
            secondary={secondary}
            accent={accent}
            sleeveStyle={sleeveStyle}
            collarStyle={collarStyle}
            pattern={product.pattern}
            name="INDIA XI"
            number="07"
            side="back"
            size={svgSize}
          />
        </div>
      );
    }

    if (activeAngle === "side") {
      return (
        <div className="si-pdp-side-view">
          <div className="si-pdp-side-silhouette">
            <GarmentIllustration2D
              garmentType={product.garmentType}
              customerCategory={customerCategory}
              colour={product.colour}
              secondary={secondary}
              accent={accent}
              sleeveStyle={sleeveStyle}
              collarStyle={collarStyle}
              pattern={product.pattern}
              name={categoryMeta.shortLabel.toUpperCase()}
              number="10"
              size={large ? 320 : 230}
            />
          </div>
          <div className="si-pdp-side-specs">
            <span className="si-kicker">{categoryMeta.label} Profile</span>
            <h4>Tailored Cut & Panel Trim</h4>
            <ul>
              <li>Silhouette: {categoryMeta.badgeNote}</li>
              <li>Collar Cut: {collarStyle}</li>
              <li>Sleeve Cut: {sleeveStyle}</li>
              <li>Pattern System: {product.pattern}</li>
            </ul>
            <div className="si-pdp-swatch-row">
              <span title="Primary Body" style={{ background: product.colour }} />
              <span title="Secondary Trim" style={{ background: secondary }} />
              <span title="India Kesari Accent" style={{ background: "#FF671F" }} />
              <span title="India Green Accent" style={{ background: "#046A38" }} />
            </div>
          </div>
        </div>
      );
    }

    if (activeAngle === "fabric") {
      return (
        <div className="si-pdp-fabric-card">
          <div
            className="si-pdp-fabric-macro"
            style={{
              backgroundColor: product.colour,
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 2px, transparent 2px, transparent 8px), repeating-linear-gradient(-45deg, rgba(15,23,42,0.16) 0px, rgba(15,23,42,0.16) 2px, transparent 2px, transparent 8px)"
            }}
          >
            <div className="si-pdp-fabric-chip">
              <span>{fabricInfo.label}</span>
              <small>Sublimation-Ready Athletic Weave</small>
            </div>
          </div>
          <div className="si-pdp-fabric-details">
            <h4>{fabricInfo.label} Textile Specification</h4>
            <p>{fabricInfo.description || "Moisture-wicking micro-perforated Indian match knit engineered for humid conditions and crisp sublimation printing."}</p>
            <div className="si-pdp-swatch-row">
              <span title="Primary Body" style={{ background: product.colour }} />
              <span title="Secondary Trim" style={{ background: secondary }} />
              <span title="Tricolour Kesari" style={{ background: "#FF671F" }} />
              <span title="Tricolour Green" style={{ background: "#046A38" }} />
            </div>
          </div>
        </div>
      );
    }

    if (activeAngle === "action") {
      return (
        <div className="si-pdp-action-media">
          {!actionImgError ? (
            <img
              src={actionImage}
              alt={`${product.sportName} Indian athletes wearing custom ${product.garmentLabel} in match action`}
              loading="lazy"
              onError={() => setActionImgError(true)}
            />
          ) : (
            <div className="si-pdp-action-fallback">
              <GarmentIllustration2D
                garmentType={product.garmentType}
                customerCategory={customerCategory}
                colour={product.colour}
                secondary={secondary}
                accent={accent}
                pattern={product.pattern}
                name={product.sportName}
                number="10"
                size={240}
              />
            </div>
          )}
          <div className="si-pdp-action-caption">
            <strong>{product.sportName} Squad Reference</strong>
            <span>{categoryMeta.label} · {selectedSize} Fit</span>
          </div>
        </div>
      );
    }

    return (
      <div className="si-pdp-view-frame">
        <GarmentIllustration2D
          garmentType={product.garmentType}
          customerCategory={customerCategory}
          colour={product.colour}
          secondary={secondary}
          accent={accent}
          sleeveStyle={sleeveStyle}
          collarStyle={collarStyle}
          pattern={product.pattern}
          name={product.sportName}
          number="10"
          side="front"
          size={svgSize}
        />
      </div>
    );
  };

  return (
    <div
      className="si-card si-pdp-gallery"
      tabIndex={0}
      onKeyDown={handleStageKeyDown}
      aria-label={`${product.name} product views`}
    >
      <div className="si-pdp-stage-wrap">
        <div className="si-pdp-stage-top">
          <span className="si-pdp-cat-tag">{categoryMeta.label}</span>
          {activeAngle !== "3d" && (
            <button
              type="button"
              className="si-pdp-zoom-btn"
              onClick={() => setLightboxOpen(true)}
              aria-label={t("gallery.zoomPreview", { defaultValue: "Zoom product view" })}
            >
              <Expand size={15} />
              <span>{t("gallery.zoom", { defaultValue: "Zoom" })}</span>
            </button>
          )}
        </div>

        <div
          className={`si-pdp-stage ${activeAngle !== "3d" ? "zoomable" : ""}`}
          onClick={() => {
            if (activeAngle !== "3d") setLightboxOpen(true);
          }}
        >
          {renderStageBody(false)}
        </div>
      </div>

      <div className="si-pdp-thumbs" role="tablist" aria-label="Product angle selector">
        {GALLERY_ANGLES.map((angle) => {
          const isActive = activeAngle === angle.id;
          return (
            <button
              key={angle.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`si-pdp-thumb-btn ${isActive ? "active" : ""}`}
              onClick={() => setActiveAngle(angle.id)}
            >
              {angle.id === "3d" && <Box size={13} />}
              <span>{t(angle.labelKey, { defaultValue: angle.fallback })}</span>
            </button>
          );
        })}
      </div>

      <div className="si-pdp-gallery-caption">
        <span>
          {t("pdp.previewCaption")} · {categoryMeta.badgeNote}
        </span>
      </div>

      {lightboxOpen && (
        <div
          className="si-pdp-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} zoomed preview`}
          onClick={() => setLightboxOpen(false)}
        >
          <div className="si-pdp-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <div className="si-pdp-lightbox-head">
              <div>
                <strong>{product.name}</strong>
                <span>
                  {t(GALLERY_ANGLES[activeIdx]?.labelKey || "gallery.front", {
                    defaultValue: GALLERY_ANGLES[activeIdx]?.fallback || "Front"
                  })}{" "}
                  · {categoryMeta.label}
                </span>
              </div>
              <button
                type="button"
                className="si-icon-btn"
                aria-label={t("common.close")}
                onClick={() => setLightboxOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="si-pdp-lightbox-body">
              <button
                type="button"
                className="si-pdp-lb-nav"
                aria-label="Previous view"
                onClick={() => stepAngle(-1)}
              >
                <ChevronLeft size={20} />
              </button>
              <div className="si-pdp-lightbox-stage">
                {activeAngle === "3d" ? renderStageBody(false) : renderStageBody(true)}
              </div>
              <button
                type="button"
                className="si-pdp-lb-nav"
                aria-label="Next view"
                onClick={() => stepAngle(1)}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
