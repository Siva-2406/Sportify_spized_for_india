import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Box, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { MEDIA_ASSETS } from "../../../constants/mediaAssets";

const HERO_SLIDES = [
  {
    id: "slide-identity",
    image: MEDIA_ASSETS.heroTricolourTeam,
    alt: "Indian athletes in custom saffron, navy, and green DISEK – Spized for India team jerseys under stadium floodlights",
    kickerKey: "hero.kicker",
    kickerDefault: "DISEK INDIA · TRICOLOUR CUSTOM TEAMWEAR",
    titleKey: "hero.title",
    titleDefault: "Design Your Team. Wear Your Identity.",
    subtitleKey: "hero.subtitle",
    subtitleDefault:
      "Customize match-grade Indian sportswear across 15 sports with live 360° sculpted 3D previews, tricolour palettes, and direct squad roster ordering.",
    primaryCta: { labelKey: "hero.ctaStudio", defaultLabel: "Start 3D Customization", to: "/customize/cricket", icon: Box },
    secondaryCta: { labelKey: "hero.ctaSports", defaultLabel: "Explore 15 Sports", to: "/sports" }
  },
  {
    id: "slide-studio",
    image: MEDIA_ASSETS.heroCustomStudio,
    alt: "Tailored breathable mesh Indian sports jerseys displayed in the Sportify custom design studio",
    kickerKey: "heroSlider.slide2Kicker",
    kickerDefault: "INTERACTIVE 360° 3D GARMENT STUDIO",
    titleKey: "heroSlider.slide2Title",
    titleDefault: "Sculpted Panel-by-Panel. Ready in 3D.",
    subtitleKey: "heroSlider.slide2Subtitle",
    subtitleDefault:
      "Switch collars, sleeves, 17 patterns, 11 breathable fabrics, custom crest uploads, and Indian player lettering in real time.",
    primaryCta: { labelKey: "heroSlider.slide2Primary", defaultLabel: "Launch Football Studio", to: "/customize/football", icon: Box },
    secondaryCta: { labelKey: "heroSlider.slide2Secondary", defaultLabel: "Browse 86 Kits", to: "/products" }
  },
  {
    id: "slide-categories",
    image: MEDIA_ASSETS.cricketEditorial,
    alt: "Custom cricket team match jersey engineered for Indian Men, Women, and Junior athletes",
    kickerKey: "heroSlider.slide3Kicker",
    kickerDefault: "MEN · WOMEN · KIDS SILHOUETTES",
    titleKey: "heroSlider.slide3Title",
    titleDefault: "Dedicated Cuts for Men, Women & Kids.",
    subtitleKey: "heroSlider.slide3Subtitle",
    subtitleDefault:
      "Distinct anatomical 3D proportions and Indian cm size charts covering Gents XS–3XL, Ladies contoured XS–XXL, and Junior age sizing 4–15Y.",
    primaryCta: { labelKey: "heroSlider.slide3Primary", defaultLabel: "Shop Men & Women Kits", to: "/products?category=women", icon: Box },
    secondaryCta: { labelKey: "heroSlider.slide3Secondary", defaultLabel: "Kids Junior Kits", to: "/products?category=kids" }
  },
  {
    id: "slide-15-sports",
    image: MEDIA_ASSETS.sportMultiAction,
    alt: "Multi-sport Indian athletes competing in custom Badminton, Athletics, and Basketball uniforms",
    kickerKey: "heroSlider.slide4Kicker",
    kickerDefault: "15 DEDICATED INDIAN SPORTS DIVISIONS",
    titleKey: "heroSlider.slide4Title",
    titleDefault: "Built for Every Court, Pitch & Track.",
    subtitleKey: "heroSlider.slide4Subtitle",
    subtitleDefault:
      "Dedicated sport apparel for Cricket, Kabaddi, Kho-Kho, Badminton, Football, Hockey, Volleyball, Swimming, Athletics, Archery, Boxing, Chess, Basketball, Handball & Tennis.",
    primaryCta: { labelKey: "heroSlider.slide4Primary", defaultLabel: "Explore All 15 Sports", to: "/sports", icon: Box },
    secondaryCta: { labelKey: "heroSlider.slide4Secondary", defaultLabel: "Indian Size Guide (cm)", to: "/size-guide" }
  },
  {
    id: "slide-teams",
    image: MEDIA_ASSETS.teamKitsEditorial,
    alt: "Matched Indian school, college, and club team jersey kits lined up for squad delivery",
    kickerKey: "heroSlider.slide5Kicker",
    kickerDefault: "SCHOOLS · COLLEGES · CLUBS · ACADEMIES",
    titleKey: "heroSlider.slide5Title",
    titleDefault: "Complete Team Roster Ordering Across India.",
    subtitleKey: "heroSlider.slide5Subtitle",
    subtitleDefault:
      "Assign individual player names, unique jersey numbers, and Captain badges in one checkout with pan-India PIN code delivery.",
    primaryCta: { labelKey: "heroSlider.slide5Primary", defaultLabel: "Build Team Roster", to: "/customize/kabaddi", icon: Box },
    secondaryCta: { labelKey: "heroSlider.slide5Secondary", defaultLabel: "Request Bulk Quote", to: "/contact" }
  }
];

export function HeroSlider() {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [userStopped, setUserStopped] = useState(false);
  const touchStartX = useRef(null);

  const totalSlides = HERO_SLIDES.length;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (isPaused || userStopped) return undefined;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      return undefined;
    }
    const timer = setInterval(goNext, 5000);
    return () => clearInterval(timer);
  }, [isPaused, userStopped, goNext]);

  const activeSlide = HERO_SLIDES[activeIndex];
  const PrimaryIcon = activeSlide.primaryCta.icon || Box;

  return (
    <section
      className="si-hero si-hero-slider"
      aria-roledescription="carousel"
      aria-label="DISEK – Spized for India Highlights"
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
        />
      ))}
      <div className="si-hero-scrim" aria-hidden="true" />

      <div className="si-container si-hero-content">
        <span className="si-hero-kicker">
          {t(activeSlide.kickerKey, { defaultValue: activeSlide.kickerDefault })}
        </span>
        <h1>{t(activeSlide.titleKey, { defaultValue: activeSlide.titleDefault })}</h1>
        <p>{t(activeSlide.subtitleKey, { defaultValue: activeSlide.subtitleDefault })}</p>

        <div className="si-hero-actions">
          <Link to={activeSlide.primaryCta.to} className="si-btn si-btn-primary">
            <PrimaryIcon size={17} />
            {t(activeSlide.primaryCta.labelKey, { defaultValue: activeSlide.primaryCta.defaultLabel })}
          </Link>
          <Link to={activeSlide.secondaryCta.to} className="si-btn si-btn-green">
            {t(activeSlide.secondaryCta.labelKey, { defaultValue: activeSlide.secondaryCta.defaultLabel })}
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="si-hero-slider-controls">
          <div className="si-hero-arrows">
            <button
              type="button"
              className="si-hero-nav-btn"
              onClick={goPrev}
              aria-label="Previous hero slide"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="si-hero-nav-btn"
              onClick={goNext}
              aria-label="Next hero slide"
            >
              <ChevronRight size={18} />
            </button>
            <button
              type="button"
              className="si-hero-nav-btn"
              onClick={() => setUserStopped((s) => !s)}
              aria-label={userStopped ? "Resume hero slideshow" : "Pause hero slideshow"}
              title={userStopped ? "Resume slideshow" : "Pause slideshow"}
            >
              {userStopped ? <Play size={15} /> : <Pause size={15} />}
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
              />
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
    </section>
  );
}
