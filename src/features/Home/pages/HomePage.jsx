import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Box,
  Layers,
  MessageSquareHeart,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
  Users
} from "lucide-react";
import { MEDIA_ASSETS, getCategoryPreviewImage } from "../../../constants/mediaAssets";
import { CATEGORY_LIST } from "../../../constants/customerCategories";
import { reviewApi } from "../../../services";
import { formatINR } from "../../../utils/formatters";
import { ALL_CATALOG_PRODUCTS, ALL_SPORTS } from "../../Sports";
import { GarmentIllustration2D } from "../../Customizer";
import { HeroSlider } from "../components/HeroSlider";
import "../styles/home.css";

const FEATURED_PRODUCT_IDS = [
  "cricket-match-jersey",
  "kabaddi-comp-jersey",
  "football-home-jersey",
  "basketball-sleeveless-jersey",
  "swimming-womens-swimsuit",
  "tennis-club-polo",
  "badminton-sports-skirt",
  "chess-club-polo"
];

export function HomePage() {
  const { t } = useTranslation();
  const [recentReviews, setRecentReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [reviewsLoaded, setReviewsLoaded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    reviewApi
      .getReviews({ limit: 4, sort: "highest" }, controller.signal)
      .then((res) => {
        setRecentReviews(Array.isArray(res?.reviews) ? res.reviews : []);
        setReviewSummary(res?.summary || null);
        setReviewsLoaded(true);
      })
      .catch(() => {
        setReviewsLoaded(true);
      });
    return () => controller.abort();
  }, []);

  const featuredProducts = FEATURED_PRODUCT_IDS.map((id) =>
    ALL_CATALOG_PRODUCTS.find((p) => p.id === id)
  ).filter(Boolean);

  return (
    <div className="si-home">
      {/* 1. Dynamic 5-Slide Indian Tricolour Hero Carousel */}
      <HeroSlider />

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
                  "Dedicated anatomical 3D silhouettes and Indian cm size charts across Men / Gents, Women / Ladies, and Kids / Junior."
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
                  alt={`${cat.label} custom Indian sportswear collection`}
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
      <section className="si-container si-section">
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
          {ALL_SPORTS.map((sport) => {
            const lead = sport.products[0];
            const tpl = sport.templates[0];
            const sportDisplayName = t(`sports.names.${sport.slug}`, { defaultValue: sport.name });
            return (
              <Link
                key={sport.id}
                to={`/sports/${sport.slug}`}
                className="si-home-sport-tile si-card"
              >
                <div className="si-home-sport-art">
                  <GarmentIllustration2D
                    garmentType={lead.garmentType}
                    colour={tpl.colours.body}
                    secondary={tpl.colours.secondary}
                    accent={tpl.colours.trim || "#FFFFFF"}
                    sleeveStyle={lead.sleeveOptions?.[0] || "half"}
                    collarStyle={lead.collarOptions?.[0] || "round"}
                    pattern={tpl.patternId}
                    name={sport.name}
                    number="10"
                    size={112}
                  />
                </div>
                <div className="si-home-sport-copy">
                  <h3>{sportDisplayName}</h3>
                  <span>
                    {sport.categoryTag} · {t("common.kitsCount", { count: sport.products.length })}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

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
              <Link to="/customize/kabaddi/kabaddi-comp-jersey" className="si-btn si-btn-outline">
                {t("home.promoBtnKabaddi")}
              </Link>
            </div>
          </div>

          <div className="si-studio-promo-media">
            <img
              src={MEDIA_ASSETS.studioBanner}
              alt="Sportify India 3D jersey studio workbench"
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
                  accent="#FF671F"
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
              alt="Custom Indian cricket team match jersey"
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
              alt="Multi-sport Indian team kits lineup"
            />
            <div className="si-editorial-body">
              <span className="si-kicker">{t("home.editorialBulkKicker")}</span>
              <h3>{t("home.editorialBulkTitle")}</h3>
              <p>{t("home.editorialBulkDesc")}</p>
              <Link to="/contact" className="si-btn si-btn-green si-btn-sm">
                <Users size={15} />
                {t("home.editorialBulkBtn")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6B. Customer Reviews Highlights (Real Backend Reviews Only) */}
      <section className="si-container si-section si-home-reviews-section">
        <div className="si-section-header">
          <div>
            <span className="si-kicker">
              {t("reviews.verifiedHighlightsKicker", { defaultValue: "VERIFIED ATHLETE FEEDBACK" })}
            </span>
            <h2 className="si-section-title">
              {t("reviews.homeTitle", { defaultValue: "Customer Kit Reviews" })}
            </h2>
            <p className="si-section-subtitle">
              {reviewSummary?.totalCount > 0
                ? `${reviewSummary.averageRating.toFixed(1)} / 5 average across ${reviewSummary.totalCount} verified Sportify India reviews`
                : t("reviews.homeEmptySub", {
                    defaultValue: "Real feedback published directly by Sportify India customers and team captains."
                  })}
            </p>
          </div>
          <Link to="/reviews" className="si-btn si-btn-outline">
            {t("reviews.viewAllReviews", { defaultValue: "All Customer Reviews" })}
            <ArrowRight size={15} />
          </Link>
        </div>

        {reviewsLoaded && recentReviews.length === 0 ? (
          <div className="si-card si-home-reviews-empty">
            <MessageSquareHeart size={28} />
            <div>
              <h3>{t("reviews.noReviewsYetTitle", { defaultValue: "No published customer reviews yet" })}</h3>
              <p>
                {t("reviews.noReviewsYetDesc", {
                  defaultValue:
                    "Once squads receive their custom orders, verified ratings and kit photos appear here automatically."
                })}
              </p>
            </div>
            <Link to="/orders" className="si-btn si-btn-primary si-btn-sm">
              {t("reviews.reviewFromOrders", { defaultValue: "Review a Delivered Order" })}
            </Link>
          </div>
        ) : (
          <div className="si-home-reviews-grid">
            {recentReviews.map((rev) => (
              <article key={rev.id} className="si-home-review-card si-card">
                <div className="si-home-review-top">
                  <div className="si-home-review-stars" aria-label={`${rev.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={14}
                        fill={n <= rev.rating ? "currentColor" : "none"}
                      />
                    ))}
                  </div>
                  {rev.verifiedPurchase && (
                    <span className="si-verified-text">
                      <ShieldCheck size={13} /> Verified Buyer
                    </span>
                  )}
                </div>
                <h3>{rev.title}</h3>
                <p>{rev.comment}</p>
                <div className="si-home-review-meta">
                  <strong>{rev.customerName || "Indian Athlete"}</strong>
                  <span>·</span>
                  <span>{rev.productName || rev.sportName}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 7. Why Sportify India */}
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
