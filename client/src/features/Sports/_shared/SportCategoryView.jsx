import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Box, Heart, Search, SlidersHorizontal } from "lucide-react";
import { GarmentIllustration2D } from "../../Customizer";
import {
  CATEGORY_LIST,
  isGarmentPrimaryForCategory,
  normalizeCustomerCategory
} from "../../../constants/customerCategories";
import { SPORT_EDITORIAL_GALLERY } from "../../../constants/mediaAssets";
import { SportImage } from "../../../components/ui";
import { useUserLibrary, useCatalogue } from "../../../hooks";
import { formatINR } from "../../../utils/formatters";
import "../styles/sports.css";

export function SportCategoryView({ sportConfig: staticSportConfig }) {
  const { t } = useTranslation();

  const {
    getSportBySlug,
    loading,
    error,
    refreshCatalogue
  } = useCatalogue();

  const sportConfig =
    getSportBySlug(staticSportConfig.slug) || {
      ...staticSportConfig,
      products: []
    };
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCat = searchParams.get("category");
  const [selectedCategory, setSelectedCategory] = useState(
    rawCat && ["men", "women", "kids"].includes(rawCat.toLowerCase())
      ? normalizeCustomerCategory(rawCat)
      : "all"
  );
  const [garmentFilter, setGarmentFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const { wishlist, toggleWishlist } = useUserLibrary();
  const sportDisplayName = t(`sports.names.${sportConfig.slug}`, {
    defaultValue: sportConfig.name
  });

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === "all") {
      next.delete("category");
    } else {
      next.set("category", catId);
    }
    setSearchParams(next, { replace: true });
  };

  const garmentCategories = useMemo(() => {
    const labels = Array.from(new Set(sportConfig.products.map((p) => p.garmentLabel)));
    return ["All", ...labels];
  }, [sportConfig.products]);

  const filteredProducts = useMemo(() => {
    return sportConfig.products
      .filter((p) =>
        selectedCategory === "all"
          ? true
          : isGarmentPrimaryForCategory(p.garmentType, selectedCategory)
      )
      .filter((p) => garmentFilter === "All" || p.garmentLabel === garmentFilter)
      .filter((p) =>
        `${p.name} ${p.garmentLabel} ${p.description}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
      .sort((a, b) => {
        if (sort === "low") return a.price - b.price;
        if (sort === "high") return b.price - a.price;
        return 0;
      });
  }, [sportConfig.products, selectedCategory, garmentFilter, search, sort]);

  const activeCategoryParam = selectedCategory === "all" ? "" : `?category=${selectedCategory}`;
  const visualCategory = selectedCategory === "all" ? "men" : selectedCategory;
  const heroActionImg = SPORT_EDITORIAL_GALLERY[sportConfig.slug]?.[0] || "";
    if (loading || error || sportConfig.products.length === 0) {
    return (
      <div className="si-container si-section">
        <div className="si-card si-empty-box">
          <h2>{sportDisplayName}</h2>

          <p role={error ? "alert" : "status"}>
            {error ||
              (loading
                ? "Loading live sports catalogue..."
                : "No products are currently available for this sport.")}
          </p>

          {error && (
            <button
              type="button"
              className="si-btn si-btn-primary"
              onClick={refreshCatalogue}
            >
              Retry
            </button>
          )}

          <Link
            to="/sports"
            className="si-btn si-btn-outline"
          >
            Browse Sports
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className={`sport-page sport-theme-${sportConfig.slug}`}>
      {/* Sport Hero Banner */}
      <section
        className="sport-hero"
        style={{
          background: `linear-gradient(125deg, ${sportConfig.bannerAccent} 0%, #0D1B2A 72%)`
        }}
      >
        <div className="si-container sport-hero-grid">
          <div className="sport-hero-copy">
            <span className="sport-hero-kicker">
              DISEK – Spized for India · {sportConfig.categoryTag}
            </span>
            <h1>{t("sports.customSportswearTitle", { name: sportDisplayName })}</h1>
            <p>{sportConfig.heroDescription}</p>
            <div className="sport-hero-actions">
              <Link
                to={`/customize/${sportConfig.slug}/${sportConfig.products[0].id}${activeCategoryParam}`}
                className="si-btn si-btn-primary"
              >
                <Box size={16} />
                {t("sports.openSportStudio", { name: sportDisplayName })}
              </Link>
              <a href="#sport-templates" className="si-btn si-btn-outline">
                {t("sports.exploreTemplates", { count: sportConfig.templates.length })}
              </a>
            </div>
          </div>

          <div className="sport-hero-visual">
            <SportImage
              sportSlug={sportConfig.slug}
              sportName={sportDisplayName}
              src={heroActionImg}
              alt={`${sportDisplayName} custom sportswear showcase`}
              aspectRatio="16 / 9"
              priority
              className="sport-hero-photo"
            />
            <GarmentIllustration2D
              garmentType={sportConfig.products[0].garmentType}
              customerCategory={visualCategory}
              colour={sportConfig.templates[0].colours.body}
              secondary={sportConfig.templates[0].colours.secondary}
              accent={sportConfig.templates[0].colours.trim || "#FFFFFF"}
              sleeveStyle={sportConfig.products[0].sleeveOptions?.[0] || "half"}
              collarStyle={sportConfig.products[0].collarOptions?.[0] || "round"}
              pattern={sportConfig.templates[0].patternId}
              name={sportConfig.templates[0].sampleTeam}
              number="10"
              size={220}
            />
          </div>
        </div>
      </section>

      {/* 5 Sport-Specific Editable Templates */}
      <section className="si-container sport-section" id="sport-templates">
        <div className="sport-section-head">
          <div>
            <span className="si-kicker">{t("sports.readyBlueprints")}</span>
            <h2 className="si-section-title">
              {t("sports.designTemplatesTitle", { name: sportDisplayName })}
            </h2>
          </div>
          <Link
            to={`/customize/${sportConfig.slug}/${sportConfig.products[0].id}${activeCategoryParam}`}
            className="si-btn si-btn-outline si-btn-sm"
          >
            {t("sports.startBlank")}
          </Link>
        </div>

        <div className="sport-template-grid">
          {sportConfig.templates.map((tpl) => (
            <Link
              key={tpl.id}
              to={`/customize/${sportConfig.slug}/${sportConfig.products[0].id}?template=${tpl.id}${selectedCategory !== "all" ? `&category=${selectedCategory}` : ""}`}
              className="sport-template-card si-card"
            >
              <div className="sport-template-preview">
                <GarmentIllustration2D
                  garmentType={sportConfig.products[0].garmentType}
                  customerCategory={visualCategory}
                  colour={tpl.colours.body}
                  secondary={tpl.colours.secondary}
                  accent={tpl.colours.trim || "#FFFFFF"}
                  sleeveStyle={sportConfig.products[0].sleeveOptions?.[0] || "half"}
                  collarStyle={sportConfig.products[0].collarOptions?.[0] || "round"}
                  pattern={tpl.patternId}
                  name={tpl.sampleTeam}
                  number="07"
                  size={150}
                />
              </div>
              <div className="sport-template-body">
                <h3>{tpl.name}</h3>
                <p>{tpl.patternId} · {t("sports.editableIn3d")}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Sport Apparel Catalog */}
      <section className="si-container sport-section">
        <div className="sport-section-head">
          <div>
            <span className="si-kicker">{t("sports.apparelLineup")}</span>
            <h2 className="si-section-title">{t("sports.gearAndKits", { name: sportDisplayName })}</h2>
          </div>

          <div className="sport-tabs" role="tablist" aria-label="Customer Category">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              className={`sport-tab-btn ${selectedCategory === "all" ? "active" : ""}`}
              onClick={() => handleCategoryChange("all")}
            >
              {t("categories.allLabel", { defaultValue: "All Categories" })}
            </button>
            {CATEGORY_LIST.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.id}
                className={`sport-tab-btn ${selectedCategory === cat.id ? "active" : ""}`}
                onClick={() => handleCategoryChange(cat.id)}
              >
                {t(`categories.${cat.id}.shortLabel`, { defaultValue: cat.label })}
              </button>
            ))}
          </div>
        </div>

        <div className="sport-filter-bar">
          <div className="sport-tabs" role="tablist">
            {garmentCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`sport-tab-btn ${garmentFilter === cat ? "active" : ""}`}
                onClick={() => setGarmentFilter(cat)}
              >
                {cat === "All" ? t("sports.allGroup") : cat}
              </button>
            ))}
          </div>

          <div className="sport-filter-controls">
            <div className="sport-search-wrap">
              <Search size={15} />
              <input
                type="search"
                placeholder={`${t("common.search")} ${sportDisplayName}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="sport-sort-wrap">
              <SlidersHorizontal size={15} />
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">{t("sports.sortFeatured")}</option>
                <option value="low">{t("sports.sortLow")}</option>
                <option value="high">{t("sports.sortHigh")}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="sport-product-grid">
          {filteredProducts.map((product) => {
            const isWished = wishlist.includes(product.id);
            const effCat =
              selectedCategory === "all" &&
              ["skirt", "dress", "swimsuit"].includes(product.garmentType)
                ? "women"
                : visualCategory;

            return (
              <article key={product.id} className="sport-product-card si-card">
                <div className="sport-product-media">
                  <button
                    type="button"
                    aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
                    className={`sport-wish-btn ${isWished ? "active" : ""}`}
                    onClick={() => toggleWishlist(product.id)}
                  >
                    <Heart size={16} fill={isWished ? "currentColor" : "none"} />
                  </button>
                  <GarmentIllustration2D
                    garmentType={product.garmentType}
                    customerCategory={effCat}
                    colour={product.colour}
                    secondary={product.secondary || sportConfig.modelConfig.defaultColours.secondary}
                    accent={sportConfig.modelConfig.defaultColours.trim || "#FFFFFF"}
                    sleeveStyle={product.sleeveOptions?.[0] || "half"}
                    collarStyle={product.collarOptions?.[0] || "round"}
                    pattern={product.pattern}
                    name={sportConfig.name}
                    number="10"
                    size={185}
                  />
                </div>

                <div className="sport-product-info">
                  <div className="sport-product-meta">
                    <span>{product.garmentLabel}</span>
                    <span>·</span>
                    <span>{t("common.sizesCount", { count: product.sizes.length })}</span>
                  </div>
                  <h3>
                    <Link to={`/products/${product.id}${activeCategoryParam}`}>{product.name}</Link>
                  </h3>
                  <p className="sport-product-desc">{product.description}</p>
                  <div className="sport-product-foot">
                    <strong className="tabular-nums">{formatINR(product.price)}</strong>
                    <div className="sport-card-actions">
                      <Link
                        to={`/products/${product.id}${activeCategoryParam}`}
                        className="si-btn si-btn-outline si-btn-sm"
                      >
                        {t("common.details")}
                      </Link>
                      <Link
                        to={`/customize/${sportConfig.slug}/${product.id}${activeCategoryParam}`}
                        className="si-btn si-btn-primary si-btn-sm"
                      >
                        {t("common.studio3d")}
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
