import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Box,
  Layers,
  Palette,
  ShieldCheck,
  Sparkles,
  Users
} from "lucide-react";
import { MEDIA_ASSETS, SPORT_EDITORIAL_GALLERY, getCategoryPreviewImage } from "../../../constants/mediaAssets";
import { CATEGORY_LIST } from "../../../constants/customerCategories";
import { formatINR } from "../../../utils/formatters";
import { useCatalogue } from "../../../hooks";
import { SportImage } from "../../../components/ui";
import { SportIcon } from "../../../components/SportIcon";
import { GarmentIllustration2D } from "../../Customizer";
import { HeroSlider } from "../components/HeroSlider";
import { DedicatedSportDivisions } from "../components/DedicatedSportDivisions";
import "../styles/home.css";

const HOME_FAQS = [
  {
    q: "How do I design a custom jersey?",
    a: "Choose any of our 15 sports, select a garment, and open the 3D Studio to customize zone colours, 20 procedural patterns, team text, player numbers, and logos. Garments without a 3D mesh automatically use our 2D customizer fallback."
  },
  {
    q: "Can teams and clubs place bulk kit orders?",
    a: "Yes. Use the Team & Club Portal (/team) to create your team profile, add a player roster (with duplicate jersey number protection), and submit bulk quotation requests starting from 5 kits."
  },
  {
    q: "Which payment methods are supported?",
    a: "Cash on Delivery (COD) is always available. Razorpay test-mode online payments activate automatically when configured on the server; all order totals are computed server-side in INR."
  },
  {
    q: "How do I track an order or get help?",
    a: "Sign in to view your order history and tracking timeline under Orders, or open the Disek assistant to escalate a ticket directly to our Customer Support Portal."
  }
];

const FEATURED_PRODUCT_IDS = [
  "cricket-match-jersey",
  "kabaddi-pro-jersey",
  "football-home-jersey",
  "basketball-sleeveless-jersey",
  "swimming-womens-swimsuit",
  "tennis-club-polo",
  "badminton-sports-skirt",
  "chess-club-polo"
];

const REVEAL_PROPS = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
};

export function HomePage() {
  const { t } = useTranslation();
    const {
    products: ALL_CATALOG_PRODUCTS,
    sports: ALL_SPORTS,
    loading,
    error,
    refreshCatalogue
  } = useCatalogue();
  const featuredProducts = FEATURED_PRODUCT_IDS.map((id) =>
    ALL_CATALOG_PRODUCTS.find((p) => p.id === id)
  ).filter(Boolean);

  return (
    <div className="si-home">
      {/* 1. Dynamic 5-Slide Hero Carousel */}
      <HeroSlider />
      {/* 1A. Dedicated Sport Divisions — Bento Grid + Seamless L->R Showcase */}
      <DedicatedSportDivisions />
      {loading && (
        <p className="si-container" role="status">
          Loading live catalogue...
        </p>
      )}

      {error && (
        <div className="si-container" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="si-btn si-btn-outline"
            onClick={refreshCatalogue}
          >
            Retry
          </button>
        </div>
      )}

      {/* 1B. Men, Women & Kids Customer Categories Showcase */}
      <section className="si-container si-section si-categories-section">
        <div className="si-section-header">
          <div>
            <span className="si-kicker">
              {t("categories.kicker", { defaultValue: "CUSTOMIZED FOR EVERY ATHLETE" })}
            </span>
            <h2 className="si-section-title">
              {t("categories.homeTitle", { defaultValue: "Shop & Customize by Category" })}
            </h2>
            <p className="si-section-subtitle">
              {t("categories.homeSubtitle", {
                defaultValue:
                  "Dedicated anatomical 3D silhouettes and cm size charts across Men, Women, and Kids."
              })}
            </p>
          </div>
          <Link to="/size-guide" className="si-btn si-btn-outline">
            {t("nav.sizeGuide")}
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="si-category-cards-grid">
          {CATEGORY_LIST.map((cat) => (
            <article key={cat.id} className="si-category-card si-card">
              <div className="si-category-card-media">
                <img
                  src={getCategoryPreviewImage(cat.id)}
                  alt={`${cat.label} custom sportswear collection`}
                  loading="lazy"
                />
              </div>
              <div className="si-category-card-body">
                <div className="si-category-card-meta">
                  <span>{cat.badgeNote}</span>
                  <span>·</span>
                  <span className="tabular-nums">{cat.chestRangeCm}</span>
                </div>
                <h3>{cat.label}</h3>
                <p>{cat.description}</p>
                <div className="si-category-card-actions">
                  <Link
                    to={`/products?category=${cat.id}`}
                    className="si-btn si-btn-outline si-btn-sm"
                  >
                    {t("categories.browseKits", { defaultValue: "Browse Kits" })}
                  </Link>
                  <Link
                    to={`/customize/cricket?category=${cat.id}`}
                    className="si-btn si-btn-primary si-btn-sm"
                  >
                    <Box size={14} />
                    {t("common.studio3d")}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 2. 15-Sport Modular Explorer */}
      <motion.section {...REVEAL_PROPS} className="si-container si-section">
        <div className="si-section-header">
          <div>
            <span className="si-kicker">{t("home.sportsKicker")}</span>
            <h2 className="si-section-title">{t("home.sportsTitle")}</h2>
            <p className="si-section-subtitle">{t("home.sportsSubtitle")}</p>
          </div>
          <Link to="/sports" className="si-btn si-btn-outline">
            {t("home.viewDirectory")}
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="si-home-sports-grid">
          {ALL_SPORTS.filter(
            (sport) => sport.products.length > 0
          ).map((sport) => {
            const sportDisplayName = t(`sports.names.${sport.slug}`, { defaultValue: sport.name });
            const heroSrc = SPORT_EDITORIAL_GALLERY[sport.slug]?.[0] || null;
            return (
              <Link
                key={sport.id}
                to={`/sports/${sport.slug}`}
                className="si-home-sport-tile si-card"
                style={{ overflow: "hidden" }}
              >
                <div className="si-home-sport-art" style={{ padding: 0 }}>
                  <SportImage
                    sportSlug={sport.slug}
                    sportName={sportDisplayName}
                    src={heroSrc}
                    alt={`${sportDisplayName} custom sportswear kits`}
                    aspectRatio="4 / 3"
                  />
                </div>
                <div className="si-home-sport-copy">
                  <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <SportIcon slug={sport.slug} size={22} />
                    <span>{sportDisplayName}</span>
                  </h3>
                  <span>
                    {sport.categoryTag} · {t("common.kitsCount", { count: sport.products.length })}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </motion.section>

      {/* 3. How It Works (4-Step Flow) */}
      <section className="si-steps-band">
        <div className="si-container">
          <span className="si-kicker">{t("home.stepsKicker")}</span>
          <h2 className="si-section-title">{t("home.stepsTitle")}</h2>

          <div className="si-steps-grid">
            <div className="si-step-card si-card">
              <span className="si-step-num tabular-nums">01</span>
              <h3>{t("home.step1Title")}</h3>
              <p>{t("home.step1Desc")}</p>
            </div>
            <div className="si-step-card si-card">
              <span className="si-step-num tabular-nums">02</span>
              <h3>{t("home.step2Title")}</h3>
              <p>{t("home.step2Desc")}</p>
            </div>
            <div className="si-step-card si-card">
              <span className="si-step-num tabular-nums">03</span>
              <h3>{t("home.step3Title")}</h3>
              <p>{t("home.step3Desc")}</p>
            </div>
            <div className="si-step-card si-card">
              <span className="si-step-num tabular-nums">04</span>
              <h3>{t("home.step4Title")}</h3>
              <p>{t("home.step4Desc")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 3D Studio Showcase Banner */}
      <section className="si-container si-section">
        <div className="si-studio-promo si-card">
          <div className="si-studio-promo-copy">
            <span className="si-kicker">{t("home.promoKicker")}</span>
            <h2>{t("home.promoTitle")}</h2>
            <p>{t("home.promoDesc")}</p>
            <ul className="si-studio-bullets">
              <li><Palette size={16} /> {t("home.promoBullet1")}</li>
              <li><Layers size={16} /> {t("home.promoBullet2")}</li>
              <li><Sparkles size={16} /> {t("home.promoBullet3")}</li>
            </ul>
            <div className="si-hero-actions">
              <Link to="/customize/cricket/cricket-match-jersey" className="si-btn si-btn-primary">
                {t("home.promoBtnCricket")}
              </Link>
              <Link to="/customize/kabaddi/kabaddi-pro-jersey" className="si-btn si-btn-outline">
                {t("home.promoBtnKabaddi")}
              </Link>
            </div>
          </div>

          <div className="si-studio-promo-media">
            <img
              src={MEDIA_ASSETS.heroDisekStudio}
              alt="DISEK 3D jersey studio showcase in navy, white, and sporty yellow"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* 5. Featured Products Across Sports */}
      <section className="si-container si-section">
        <div className="si-section-header">
          <div>
            <span className="si-kicker">{t("home.featuredKicker")}</span>
            <h2 className="si-section-title">{t("home.featuredTitle")}</h2>
          </div>
          <Link to="/products" className="si-btn si-btn-outline">
            {t("home.browseAllProducts", { count: ALL_CATALOG_PRODUCTS.length })}
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="si-featured-grid">
          {featuredProducts.map((product) => (
            <article key={product.id} className="si-featured-card si-card">
              <div className="si-featured-visual">
                <GarmentIllustration2D
                  garmentType={product.garmentType}
                  customerCategory={
                    ["skirt", "dress", "swimsuit"].includes(product.garmentType) ? "women" : "men"
                  }
                  colour={product.colour}
                  secondary={product.secondary || "#FFFFFF"}
                  accent="#FFD629"
                  sleeveStyle={product.sleeveOptions?.[0] || "half"}
                  collarStyle={product.collarOptions?.[0] || "round"}
                  pattern={product.pattern}
                  name={product.sportName}
                  number="07"
                  size={165}
                />
              </div>
              <div className="si-featured-body">
                <div className="sport-product-meta">
                  <span>{t(`sports.names.${product.sportSlug}`, { defaultValue: product.sportName })}</span>
                  <span>·</span>
                  <span>{product.garmentLabel}</span>
                </div>
                <h3>
                  <Link to={`/products/${product.id}`}>{product.name}</Link>
                </h3>
                <div className="si-featured-foot">
                  <strong className="tabular-nums">{formatINR(product.price)}</strong>
                  <Link
                    to={`/customize/${product.sportSlug}/${product.id}`}
                    className="si-btn si-btn-primary si-btn-sm"
                  >
                    {t("home.customize3d")}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Editorial Split: Cricket Spotlight + Bulk Team Orders */}
      <section className="si-container si-section">
        <div className="si-editorial-grid">
          <div className="si-editorial-card si-card">
            <img
              src={MEDIA_ASSETS.cricketEditorial}
              alt="Custom cricket team match jersey"
              loading="lazy"
            />
            <div className="si-editorial-body">
              <span className="si-kicker">{t("home.editorialCricketKicker")}</span>
              <h3>{t("home.editorialCricketTitle")}</h3>
              <p>{t("home.editorialCricketDesc")}</p>
              <Link to="/sports/cricket" className="si-btn si-btn-navy si-btn-sm">
                {t("home.editorialCricketBtn")}
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="si-editorial-card si-card">
            <img
              src={MEDIA_ASSETS.teamKitsEditorial}
              alt="Multi-sport team kits lineup"
              loading="lazy"
            />
            <div className="si-editorial-body">
              <span className="si-kicker">{t("home.editorialBulkKicker")}</span>
              <h3>{t("home.editorialBulkTitle")}</h3>
              <p>{t("home.editorialBulkDesc")}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <Link to="/team" className="si-btn si-btn-green si-btn-sm">
                  <Users size={15} />
                  {t("home.editorialBulkBtn")}
                </Link>
                <Link to="/contact" className="si-btn si-btn-outline si-btn-sm">
                  Contact Sales
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6B. Try the AI Design Assistant Teaser */}
      <section className="si-container si-section">
        <div
          className="si-card"
          style={{
            padding: "28px clamp(20px, 4vw, 40px)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
            background: "linear-gradient(135deg, var(--bg-subtle) 0%, var(--tricolour-saffron-soft) 100%)"
          }}
        >
          <div style={{ maxWidth: 620 }}>
            <span className="si-kicker">AI-ASSISTED DESIGN</span>
            <h2 className="si-section-title" style={{ marginTop: 6, marginBottom: 8 }}>
              Describe your kit, preview it in seconds
            </h2>
            <p className="si-section-subtitle" style={{ margin: 0 }}>
              Open the 3D Studio and try prompts like &ldquo;Navy and yellow cricket jersey with chevron pattern, number 18&rdquo;.
              All colour and pattern outputs are strictly validated before applying to your kit.
            </p>
          </div>
          <Link to="/customize/cricket" className="si-btn si-btn-primary">
            <Sparkles size={16} aria-hidden="true" />
            Try AI Designer in Studio
          </Link>
        </div>
      </section>

      {/* 6C. Frequently Asked Questions */}
      <section className="si-container si-section">
        <div className="si-section-header">
          <div>
            <span className="si-kicker">COMMON QUESTIONS</span>
            <h2 className="si-section-title">Frequently Asked Questions</h2>
          </div>
          <Link to="/faq" className="si-btn si-btn-outline si-btn-sm">
            Full FAQ <ArrowRight size={14} />
          </Link>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {HOME_FAQS.map((item) => (
            <details
              key={item.q}
              className="si-card"
              style={{ padding: "14px 18px" }}
            >
              <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 15 }}>
                {item.q}
              </summary>
              <p style={{ margin: "10px 0 0", fontSize: 14, color: "var(--ink-secondary)", lineHeight: 1.6 }}>
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>
      {/* 7. Why DISEK */}
      <section className="si-trust-band">
        <div className="si-container si-trust-grid">
          <div>
            <ShieldCheck size={22} />
            <h4>{t("home.trust1Title")}</h4>
            <p>{t("home.trust1Desc")}</p>
          </div>
          <div>
            <Box size={22} />
            <h4>{t("home.trust2Title")}</h4>
            <p>{t("home.trust2Desc")}</p>
          </div>
          <div>
            <Users size={22} />
            <h4>{t("home.trust3Title")}</h4>
            <p>{t("home.trust3Desc")}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
