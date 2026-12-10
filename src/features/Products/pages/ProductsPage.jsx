import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Box, Heart, Search, SlidersHorizontal, Star, X } from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { ALL_CATALOG_PRODUCTS, ALL_SPORTS } from "../../Sports";
import { GarmentIllustration2D } from "../../Customizer";
import {
  CATEGORY_LIST,
  CUSTOMER_CATEGORIES,
  getSizesForProductAndCategory,
  isGarmentPrimaryForCategory,
  normalizeCustomerCategory
} from "../../../constants/customerCategories";
import { reviewApi } from "../../../services";
import { useUserLibrary } from "../../../hooks";
import { formatINR } from "../../../utils/formatters";
import "../styles/products.css";

const PAGE_SIZE = 12;

export function ProductsPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const initialSport = searchParams.get("sport") || "All";
  const rawCat = searchParams.get("category");
  const initialCat =
    rawCat && ["men", "women", "kids"].includes(rawCat.toLowerCase())
      ? normalizeCustomerCategory(rawCat)
      : "all";

  const [search, setSearch] = useState(initialQ);
  const [selectedSport, setSelectedSport] = useState(initialSport);
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [garmentType, setGarmentType] = useState("All");
  const [sizeFilter, setSizeFilter] = useState("All");
  const [maxPrice, setMaxPrice] = useState(2000);
  const [sort, setSort] = useState("featured");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [reviewMap, setReviewMap] = useState({});

  const { wishlist, toggleWishlist } = useUserLibrary();

  useEffect(() => {
    const paramCat = searchParams.get("category");
    const clean =
      paramCat && ["men", "women", "kids"].includes(paramCat.toLowerCase())
        ? normalizeCustomerCategory(paramCat)
        : "all";
    setSelectedCategory(clean);
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    reviewApi
      .getReviews({ limit: 100 }, controller.signal)
      .then((res) => {
        const list = Array.isArray(res?.reviews) ? res.reviews : [];
        const grouped = {};
        for (const rev of list) {
          if (!rev?.productId) continue;
          if (!grouped[rev.productId]) {
            grouped[rev.productId] = { sum: 0, count: 0 };
          }
          grouped[rev.productId].sum += Number(rev.rating) || 0;
          grouped[rev.productId].count += 1;
        }
        setReviewMap(grouped);
      })
      .catch(() => {
        // Real backend unavailable or aborted; keep empty without fake ratings
      });
    return () => controller.abort();
  }, []);

  const garmentTypes = useMemo(() => {
    const types = Array.from(new Set(ALL_CATALOG_PRODUCTS.map((p) => p.garmentType)));
    return ["All", ...types];
  }, []);

  const availableSizes = useMemo(() => {
    if (selectedCategory === "kids") {
      return ["All", ...CUSTOMER_CATEGORIES.kids.sizes];
    }
    if (selectedCategory === "women") {
      return ["All", ...CUSTOMER_CATEGORIES.women.sizes];
    }
    return ["All", "XS", "S", "M", "L", "XL", "XXL", "3XL"];
  }, [selectedCategory]);

  useEffect(() => {
    if (sizeFilter !== "All" && !availableSizes.includes(sizeFilter)) {
      setSizeFilter("All");
    }
  }, [availableSizes, sizeFilter]);

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    setVisibleCount(PAGE_SIZE);
    const next = new URLSearchParams(searchParams);
    if (catId === "all") {
      next.delete("category");
    } else {
      next.set("category", catId);
    }
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    return ALL_CATALOG_PRODUCTS.filter((p) =>
      selectedSport === "All" ? true : p.sportSlug === selectedSport
    )
      .filter((p) =>
        selectedCategory === "all"
          ? true
          : isGarmentPrimaryForCategory(p.garmentType, selectedCategory)
      )
      .filter((p) => (garmentType === "All" ? true : p.garmentType === garmentType))
      .filter((p) => {
        if (sizeFilter === "All") return true;
        const cat = selectedCategory === "all" ? "men" : selectedCategory;
        return getSizesForProductAndCategory(p, cat).includes(sizeFilter);
      })
      .filter((p) => p.price <= maxPrice)
      .filter((p) => {
        if (!search.trim()) return true;
        return `${p.name} ${p.sportName} ${p.garmentLabel} ${p.description}`
          .toLowerCase()
          .includes(search.toLowerCase());
      })
      .sort((a, b) => {
        if (sort === "low") return a.price - b.price;
        if (sort === "high") return b.price - a.price;
        if (sort === "name") return a.name.localeCompare(b.name);
        return 0;
      });
  }, [selectedSport, selectedCategory, garmentType, sizeFilter, maxPrice, search, sort]);

  const visibleProducts = filtered.slice(0, visibleCount);

  const resetFilters = () => {
    setSearch("");
    setSelectedSport("All");
    setSelectedCategory("all");
    setGarmentType("All");
    setSizeFilter("All");
    setMaxPrice(2000);
    setSort("featured");
    setVisibleCount(PAGE_SIZE);
    setSearchParams({});
  };

  const linkCategory = selectedCategory === "all" ? "" : `?category=${selectedCategory}`;
  const cardVisualCategory = selectedCategory === "all" ? "men" : selectedCategory;

  return (
    <div className="si-products-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: t("nav.shopCatalog") }]} />

        <div className="si-products-head">
          <div>
            <span className="si-kicker">{t("products.catalogKicker")}</span>
            <h1>{t("products.catalogTitle")}</h1>
            <p className="tabular-nums">
              {t("products.showingCount", {
                shown: visibleProducts.length,
                total: filtered.length
              })}
            </p>
          </div>
          <div className="si-products-head-actions">
            <div className="si-cat-filter-pills" role="tablist" aria-label="Customer Category">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "all"}
                className={`si-cat-tab ${selectedCategory === "all" ? "active" : ""}`}
                onClick={() => handleCategorySelect("all")}
              >
                {t("categories.allLabel", { defaultValue: "All Categories" })}
              </button>
              {CATEGORY_LIST.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  className={`si-cat-tab ${selectedCategory === cat.id ? "active" : ""}`}
                  onClick={() => handleCategorySelect(cat.id)}
                >
                  {t(`categories.${cat.id}.shortLabel`, { defaultValue: cat.label })}
                </button>
              ))}
            </div>

            <div className="si-products-sort">
              <SlidersHorizontal size={15} />
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
                <option value="featured">{t("products.sortFeatured")}</option>
                <option value="low">{t("products.sortLow")}</option>
                <option value="high">{t("products.sortHigh")}</option>
                <option value="name">{t("products.sortName")}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="si-products-layout">
          <aside className="si-card si-filter-sidebar" aria-label="Product Filters">
            <div className="si-filter-head">
              <h2>{t("products.filters")}</h2>
              <button type="button" className="si-link-reset" onClick={resetFilters}>
                <X size={13} /> {t("common.clear")}
              </button>
            </div>

            <div className="si-filter-group">
              <label htmlFor="catalog-search">{t("products.searchLabel")}</label>
              <div className="si-input-icon">
                <Search size={14} />
                <input
                  id="catalog-search"
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder={t("products.searchPlaceholder")}
                />
              </div>
            </div>

            <div className="si-filter-group">
              <label htmlFor="catalog-category">
                {t("categories.filterLabel", { defaultValue: "Customer Category" })}
              </label>
              <select
                id="catalog-category"
                value={selectedCategory}
                onChange={(e) => handleCategorySelect(e.target.value)}
              >
                <option value="all">{t("categories.allLabel", { defaultValue: "All Categories" })}</option>
                {CATEGORY_LIST.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {t(`categories.${cat.id}.shortLabel`, { defaultValue: cat.label })}
                  </option>
                ))}
              </select>
            </div>

            <div className="si-filter-group">
              <label htmlFor="catalog-sport">{t("products.sportLabel")}</label>
              <select
                id="catalog-sport"
                value={selectedSport}
                onChange={(e) => {
                  setSelectedSport(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                <option value="All">{t("products.all15Sports")}</option>
                {ALL_SPORTS.map((sport) => (
                  <option key={sport.id} value={sport.slug}>
                    {t(`sports.names.${sport.slug}`, { defaultValue: sport.name })}
                  </option>
                ))}
              </select>
            </div>

            <div className="si-filter-group">
              <label htmlFor="catalog-garment">{t("products.garmentTypeLabel")}</label>
              <select
                id="catalog-garment"
                value={garmentType}
                onChange={(e) => {
                  setGarmentType(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {garmentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type === "All"
                      ? t("products.allGarments")
                      : type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="si-filter-group">
              <label>{t("products.sizeLabel")}</label>
              <div className="si-size-filter-grid">
                {availableSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`si-size-btn ${sizeFilter === sz ? "active" : ""}`}
                    onClick={() => {
                      setSizeFilter(sz);
                      setVisibleCount(PAGE_SIZE);
                    }}
                  >
                    {sz === "All" ? t("sports.allGroup") : sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="si-filter-group">
              <label htmlFor="catalog-price" className="tabular-nums">
                {t("products.maxPrice", { price: formatINR(maxPrice) })}
              </label>
              <input
                id="catalog-price"
                type="range"
                min={500}
                max={2000}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
            </div>
          </aside>

          <section>
            {visibleProducts.length === 0 ? (
              <div className="si-card si-empty-box">
                <h3>{t("products.emptyTitle")}</h3>
                <p>{t("products.emptySubtitle")}</p>
                <button type="button" className="si-btn si-btn-primary si-btn-sm" onClick={resetFilters}>
                  {t("products.resetFilters")}
                </button>
              </div>
            ) : (
              <>
                <div className="si-catalog-grid">
                  {visibleProducts.map((product) => {
                    const isWished = wishlist.includes(product.id);
                    const effectiveCat =
                      selectedCategory === "all" &&
                      ["skirt", "dress", "swimsuit"].includes(product.garmentType)
                        ? "women"
                        : cardVisualCategory;
                    const ratingStats = reviewMap[product.id];
                    const avgRating =
                      ratingStats && ratingStats.count > 0
                        ? (ratingStats.sum / ratingStats.count).toFixed(1)
                        : null;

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
                            customerCategory={effectiveCat}
                            colour={product.colour}
                            secondary={product.secondary || "#FFFFFF"}
                            accent="#FF671F"
                            sleeveStyle={product.sleeveOptions?.[0] || "half"}
                            collarStyle={product.collarOptions?.[0] || "round"}
                            pattern={product.pattern}
                            name={product.sportName}
                            number="10"
                            size={175}
                          />
                        </div>
                        <div className="sport-product-info">
                          <div className="sport-product-meta">
                            <span>{t(`sports.names.${product.sportSlug}`, { defaultValue: product.sportName })}</span>
                            <span>·</span>
                            <span>{product.garmentLabel}</span>
                            {avgRating && (
                              <>
                                <span>·</span>
                                <span className="si-card-rating tabular-nums">
                                  <Star size={12} fill="currentColor" />
                                  {avgRating} ({ratingStats.count})
                                </span>
                              </>
                            )}
                          </div>
                          <h3>
                            <Link to={`/products/${product.id}${linkCategory}`}>{product.name}</Link>
                          </h3>
                          <p className="sport-product-desc">{product.description}</p>
                          <div className="sport-product-foot">
                            <strong className="tabular-nums">{formatINR(product.price)}</strong>
                            <div className="sport-card-actions">
                              <Link
                                to={`/products/${product.id}${linkCategory}`}
                                className="si-btn si-btn-outline si-btn-sm"
                              >
                                {t("common.details")}
                              </Link>
                              <Link
                                to={`/customize/${product.sportSlug}/${product.id}${linkCategory}`}
                                className="si-btn si-btn-primary si-btn-sm"
                              >
                                <Box size={13} />
                                3D
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {visibleCount < filtered.length && (
                  <div className="si-load-more">
                    <button
                      type="button"
                      className="si-btn si-btn-outline"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    >
                      {t("products.loadMore", { remaining: filtered.length - visibleCount })}
                      <ArrowRight size={15} />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
