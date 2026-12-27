import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Box, ChevronLeft, ChevronRight } from "lucide-react";
import { MEDIA_ASSETS } from "../../../constants/mediaAssets";

const SLIDE_DURATION_MS = 5500;

const HERO_SLIDES = [
  {
    id: "slide-identity",
    image: MEDIA_ASSETS.heroDisekAthletes,
    alt: "Diverse multi-sport athletes wearing custom deep navy, white, and sporty yellow DISEK team kits under stadium lights",
    position: "center 18%",
    kickerKey: "hero.kicker",
    kickerDefault: "DISEK · CUSTOM 3D TEAMWEAR",
    titleKey: "hero.title",
    titleDefault: "DESIGN YOUR TEAM. WEAR YOUR IDENTITY.",
    subtitleKey: "hero.subtitle",
    subtitleDefault:
      "Custom athletic jerseys, singlets, polos, skirts, swimsuits, and squad tracksuits designed live in interactive 3D for schools, clubs, academies, and tournament teams.",
    primaryCta: { labelKey: "hero.ctaStudio", defaultLabel: "Launch 3D Customizer", to: "/customize/cricket", icon: Box },
    secondaryCta: { labelKey: "hero.ctaSports", defaultLabel: "Explore All 15 Sports", to: "/sports" }
  },
  {
    id: "slide-studio-showcase",
    image: MEDIA_ASSETS.heroDisekStudio,
    alt: "Custom navy, white, and sporty yellow micro-mesh DISEK team jerseys in studio lighting",
    position: "right center",
    kickerKey: "heroSlider.slide2Kicker",
    kickerDefault: "INTERACTIVE 360° 3D GARMENT STUDIO",
    titleKey: "heroSlider.slide2Title",
    titleDefault: "Sculpted Panel-by-Panel. Ready in 3D.",
    subtitleKey: "heroSlider.slide2Subtitle",
    subtitleDefault:
      "Switch collars, sleeves, 20 patterns, 11 breathable fabrics, custom crest uploads, and player lettering in real time.",
    primaryCta: { labelKey: "heroSlider.slide2Primary", defaultLabel: "Launch Football Studio", to: "/customize/football", icon: Box },
    secondaryCta: { labelKey: "heroSlider.slide2Secondary", defaultLabel: "Browse Kits", to: "/products" }
  },
  {
    id: "slide-cuts",
    image: MEDIA_ASSETS.cricketEditorial,
    alt: "Custom cricket team match jersey engineered for Men, Women, and Junior athletes",
    position: "center 22%",
    kickerKey: "heroSlider.slide3Kicker",
    kickerDefault: "MEN · WOMEN · KIDS SILHOUETTES",
    titleKey: "heroSlider.slide3Title",
    titleDefault: "Dedicated Cuts for Men, Women & Kids.",
    subtitleKey: "heroSlider.slide3Subtitle",
    subtitleDefault:
      "Distinct anatomical 3D proportions and cm size charts covering Men XS–3XL, Women contoured XS–XXL, and Junior age sizing 4–15Y.",
    primaryCta: { labelKey: "heroSlider.slide3Primary", defaultLabel: "Shop Men & Women Kits", to: "/products?category=women", icon: Box },
    secondaryCta: { labelKey: "heroSlider.slide3Secondary", defaultLabel: "Kids Junior Kits", to: "/products?category=kids" }
  },
  {
    id: "slide-15-sports",
    image: MEDIA_ASSETS.studioBanner,
    alt: "DISEK interactive 3D kit customization studio workbench",
    position: "center center",
    kickerKey: "heroSlider.slide4Kicker",
    kickerDefault: "15 DEDICATED SPORTS DIVISIONS",
    titleKey: "heroSlider.slide4Title",
    titleDefault: "Built for Every Court, Pitch & Track.",
    subtitleKey: "heroSlider.slide4Subtitle",
    subtitleDefault:
      "Dedicated sport apparel for Cricket, Kabaddi, Kho-Kho, Badminton, Football, Hockey, Volleyball, Swimming, Athletics, Archery, Boxing, Chess, Basketball, Handball & Tennis.",
    primaryCta: { labelKey: "heroSlider.slide4Primary", defaultLabel: "Explore All 15 Sports", to: "/sports", icon: Box },
    secondaryCta: { labelKey: "heroSlider.slide4Secondary", defaultLabel: "Size Guide (cm)", to: "/size-guide" }
  },
  {
    id: "slide-teams",
    image: MEDIA_ASSETS.teamKitsEditorial,
    alt: "Matched school, college, and club team jersey kits lined up for squad delivery",
    position: "center 30%",
    kickerKey: "heroSlider.slide5Kicker",
    kickerDefault: "SCHOOLS · COLLEGES · CLUBS · ACADEMIES",
    titleKey: "heroSlider.slide5Title",
    titleDefault: "Complete Team Roster Ordering.",
    subtitleKey: "heroSlider.slide5Subtitle",
    subtitleDefault:
      "Assign individual player names, unique jersey numbers, and Captain badges in one streamlined team order.",
    primaryCta: { labelKey: "heroSlider.slide5Primary", defaultLabel: "Build Team Roster", to: "/team", icon: Box },
    secondaryCta: { labelKey: "heroSlider.slide5Secondary", defaultLabel: "Request Bulk Quote", to: "/contact" }
  }
];

export function HeroSlider() {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(null);

  const totalSlides = HERO_SLIDES.length;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (isPaused) return undefined;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      return undefined;
    }
    const timer = setInterval(goNext, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [isPaused, goNext]);

  const activeSlide = HERO_SLIDES[activeIndex];
  const PrimaryIcon = activeSlide.primaryCta.icon || Box;

  return (
    <section
      className={`si-hero si-hero-slider ${isPaused ? "is-paused" : ""}`}
      aria-roledescription="carousel"
      aria-label="DISEK Highlights"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches?.[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches?.[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 40) {
          if (delta < 0) goNext();
          else goPrev();
        }
      }}
    >
      {HERO_SLIDES.map((slide, idx) => (
        <img
          key={slide.id}
          src={slide.image}
          alt={slide.alt}
          className={`si-hero-bg si-hero-slide-img ${idx === activeIndex ? "active" : ""}`}
          loading={idx === 0 ? "eager" : "lazy"}
          style={{ objectFit: "cover", objectPosition: slide.position || "center center" }}
        />
      ))}
      <div className="si-hero-scrim" aria-hidden="true" />

      <div className="si-container si-hero-content">
        <div key={activeSlide.id} className="si-hero-slide-copy">
          <span className="si-hero-kicker si-hero-anim si-anim-1">
            {t(activeSlide.kickerKey, { defaultValue: activeSlide.kickerDefault })}
          </span>
          <h1 className="si-hero-anim si-anim-2">
            {t(activeSlide.titleKey, { defaultValue: activeSlide.titleDefault })}
          </h1>
          <p className="si-hero-anim si-anim-3">
            {t(activeSlide.subtitleKey, { defaultValue: activeSlide.subtitleDefault })}
          </p>

          <div className="si-hero-actions si-hero-anim si-anim-4">
            <Link to={activeSlide.primaryCta.to} className="si-btn si-btn-primary">
              <PrimaryIcon size={17} />
              {t(activeSlide.primaryCta.labelKey, { defaultValue: activeSlide.primaryCta.defaultLabel })}
            </Link>
            <Link to={activeSlide.secondaryCta.to} className="si-btn si-hero-btn-ghost">
              {t(activeSlide.secondaryCta.labelKey, { defaultValue: activeSlide.secondaryCta.defaultLabel })}
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div className="si-hero-footer-bar">
          <div className="si-hero-slider-controls">
            <div className="si-hero-arrows">
              <button
                type="button"
                className="si-hero-nav-btn"
                onClick={goPrev}
                aria-label="Previous hero slide"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                className="si-hero-nav-btn"
                onClick={goNext}
                aria-label="Next hero slide"
              >
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="si-hero-dots" role="tablist" aria-label="Choose slide">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Slide ${idx + 1} of ${totalSlides}`}
                  className={`si-hero-dot ${idx === activeIndex ? "active" : ""}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  {idx === activeIndex && (
                    <span
                      key={`${activeIndex}-prog`}
                      className="si-hero-dot-fill"
                      style={{ animationDuration: `${SLIDE_DURATION_MS}ms` }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="si-hero-metrics">
            <div>
              <strong className="tabular-nums">15</strong>
              <span>{t("hero.metricSportsLabel")}</span>
            </div>
            <div>
              <strong className="tabular-nums">75</strong>
              <span>{t("hero.metricTemplatesLabel")}</span>
            </div>
            <div>
              <strong className="tabular-nums">360°</strong>
              <span>{t("hero.metricPreviewLabel")}</span>
            </div>
            <div>
              <strong className="tabular-nums">INR ₹</strong>
              <span>{t("hero.metricCurrencyLabel")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
