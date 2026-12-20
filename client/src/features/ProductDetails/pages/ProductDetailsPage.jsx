import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Box, Check, Heart, ShoppingBag } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Breadcrumbs } from "../../Navigation";
import { ProductReviewsSection } from "../../Reviews";
import {
  GarmentIllustration2D,
  FABRIC_PROFILES,
  createInitialDesign
} from "../../Customizer";
import { ProductImageGallery } from "../components/ProductImageGallery";
import { getSizeChartForGarment } from "../../../constants/sizeCharts";
import {
  CATEGORY_LIST,
  getCustomerCategoryMeta,
  getFitsForProductAndCategory,
  getSizesForProductAndCategory,
  mapCompatibleSize,
  normalizeCustomerCategory
} from "../../../constants/customerCategories";
import {
  useCart,
  useToast,
  useUserLibrary,
  useCatalogue
} from "../../../hooks";
import { formatINR } from "../../../utils/formatters";
import "../styles/product-details.css";

export function ProductDetailsPage() {
  const { t } = useTranslation();
  const { productId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    getProductById,
    getSportBySlug,
    loading,
    error,
    refreshCatalogue
  } = useCatalogue();

  const product = getProductById(productId);
  const { addItem } = useCart();
  const { wishlist, toggleWishlist } = useUserLibrary();
  const { showToast } = useToast();

  const defaultCategoryForProduct = useMemo(() => {
    const paramCat = searchParams.get("category");
    if (paramCat) return normalizeCustomerCategory(paramCat);
    if (product && ["skirt", "dress", "swimsuit"].includes(product.garmentType)) {
      return "women";
    }
    return "men";
  }, [searchParams, product]);

  const [selectedCategory, setSelectedCategory] = useState(defaultCategoryForProduct);

  useEffect(() => {
    setSelectedCategory(defaultCategoryForProduct);
  }, [defaultCategoryForProduct]);

  const categorySizes = useMemo(
    () => (product ? getSizesForProductAndCategory(product, selectedCategory) : ["M"]),
    [product, selectedCategory]
  );
  const categoryFits = useMemo(
    () => (product ? getFitsForProductAndCategory(product, selectedCategory) : ["Athletic Fit"]),
    [product, selectedCategory]
  );

  const [selectedSize, setSelectedSize] = useState(() =>
    mapCompatibleSize(searchParams.get("size") || "M", categorySizes, defaultCategoryForProduct)
  );
  const [selectedFit, setSelectedFit] = useState(() => categoryFits[0] || "Athletic Fit");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedSize((prev) => mapCompatibleSize(prev, categorySizes, selectedCategory));
    setSelectedFit((prev) => (categoryFits.includes(prev) ? prev : categoryFits[0] || "Athletic Fit"));
  }, [categorySizes, categoryFits, selectedCategory]);
  if (loading || error) {
    return (
      <div className="si-container si-pdp-missing">
        <p role={error ? "alert" : "status"}>
          {error || "Loading product details..."}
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
      </div>
    );
  }
  if (!product) {
    return (
      <div className="si-container si-pdp-missing">
        <h1>{t("pdp.notFoundTitle")}</h1>
        <p>{t("pdp.notFoundDesc")}</p>
        <Link to="/products" className="si-btn si-btn-primary">
          {t("pdp.backCatalog")}
        </Link>
      </div>
    );
  }

  const sport = getSportBySlug(product.sportSlug);
  const sizeChart = getSizeChartForGarment(product.garmentType, selectedCategory);
  const fabricInfo = FABRIC_PROFILES[product.defaultFabric] || FABRIC_PROFILES.mesh;
  const categoryMeta = getCustomerCategoryMeta(selectedCategory);
  const isWished = wishlist.includes(product.id);
  const related = (sport?.products || []).filter((p) => p.id !== product.id).slice(0, 3);

  const handleCategoryChange = (nextCat) => {
    const clean = normalizeCustomerCategory(nextCat);
    setSelectedCategory(clean);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("category", clean);
    setSearchParams(nextParams, { replace: true });
  };

  const handleQuickAdd = () => {
        const initialDesign = createInitialDesign(
      sport,
      product,
      sport.templates?.[0],
      selectedCategory,
      selectedSize
    );

    const designSnapshot = {
      ...initialDesign,
      customerCategory: selectedCategory,
      fit: selectedFit,
      size: selectedSize,
      quantity,
      patternId: product.pattern,
      text: {
        ...initialDesign.text,
        playerName: "",
        playerNumber: "",
        teamName: "",
        clubName: ""
      },
      logos: [],
      teamRoster: []
    };
    addItem({
      id: product.backendProductId,
      catalogProductId: product.id,
      designSnapshot,
      productName: `${product.name} (${product.sportName})`,
      sport: product.sportName,
      sportSlug: product.sportSlug,
      garmentType: product.garmentType,
      customerCategory: selectedCategory,
      fit: selectedFit,
      sleeveStyle: product.sleeveOptions?.[0] || "half",
      collarStyle: product.collarOptions?.[0] || "round",
      fabric: product.defaultFabric,
      colour: product.colour,
      secondary: product.secondary || "#FFFFFF",
      accent: "#FF671F",
      pattern: product.pattern,
      size: selectedSize,
      name: "",
      number: "",
      teamName: "",
      clubName: "",
      logoCount: 0,
      teamRoster: [],
      previewDataUrl: null,
      quantity,
      unitPrice: product.price,
      totalPrice: product.price * quantity
    });
    showToast(`Added ${product.name} (${categoryMeta.shortLabel} · ${selectedSize}) to cart`, "success");
    navigate("/cart");
  };

  return (
    <div className="si-pdp-page">
      <div className="si-container">
        <Breadcrumbs
          items={[
            { label: "Sports", to: "/sports" },
            { label: product.sportName, to: `/sports/${product.sportSlug}` },
            { label: product.name }
          ]}
        />

        <div className="si-pdp-grid">
          <ProductImageGallery
            product={product}
            customerCategory={selectedCategory}
            selectedSize={selectedSize}
          />

          <div className="si-pdp-info">
            <span className="si-kicker">
              {t(`sports.names.${product.sportSlug}`, { defaultValue: product.sportName })} · {product.garmentLabel}
            </span>
            <h1>{product.name}</h1>
            <p className="si-pdp-price tabular-nums">{formatINR(product.price)}</p>
            <p className="si-pdp-desc">{product.description}</p>

            <div className="si-pdp-specs">
              <div>
                <span>{t("pdp.defaultFabric")}</span>
                <strong>{fabricInfo.label}</strong>
              </div>
              <div>
                <span>{t("pdp.fitProfile")}</span>
                <strong>{selectedFit}</strong>
              </div>
              <div>
                <span>{t("pdp.pattern")}</span>
                <strong style={{ textTransform: "capitalize" }}>{product.pattern}</strong>
              </div>
            </div>

            <div className="si-pdp-option-block">
              <div className="si-pdp-option-head">
                <label>{t("pdp.categoryFitLabel", { defaultValue: "Customer Category & Silhouette" })}</label>
                <span className="si-pdp-cat-note">{categoryMeta.chestRangeCm}</span>
              </div>
              <div className="si-pdp-category-row" role="group" aria-label="Customer Category">
                {CATEGORY_LIST.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`si-size-btn ${selectedCategory === cat.id ? "active" : ""}`}
                    onClick={() => handleCategoryChange(cat.id)}
                  >
                    {t(`categories.${cat.id}.shortLabel`, { defaultValue: cat.label })}
                  </button>
                ))}
              </div>
              <p className="si-pdp-cat-desc">{categoryMeta.description}</p>
            </div>

            <div className="si-pdp-option-block">
              <div className="si-pdp-option-head">
                <label>{t("pdp.selectSize")}</label>
                <a href="#pdp-size-chart">{t("pdp.viewSizeChart")}</a>
              </div>
              <div className="si-pdp-sizes">
                {categorySizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`si-size-btn ${selectedSize === sz ? "active" : ""}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="si-pdp-option-block">
              <label htmlFor="pdp-fit">{t("pdp.fitProfile")}</label>
              <select
                id="pdp-fit"
                className="si-pdp-fit-select"
                value={selectedFit}
                onChange={(e) => setSelectedFit(e.target.value)}
              >
                {categoryFits.map((fit) => (
                  <option key={fit} value={fit}>
                    {fit}
                  </option>
                ))}
              </select>
            </div>

            <div className="si-pdp-option-block">
              <label htmlFor="pdp-qty">{t("pdp.quantity")}</label>
              <div className="si-qty-control">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                  −
                </button>
                <input
                  id="pdp-qty"
                  type="number"
                  min={1}
                  max={100}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
                  className="tabular-nums"
                />
                <button type="button" onClick={() => setQuantity((q) => Math.min(100, q + 1))}>
                  +
                </button>
              </div>
            </div>

            <div className="si-pdp-actions">
              <Link
                to={`/customize/${product.sportSlug}/${product.id}?category=${selectedCategory}&size=${encodeURIComponent(selectedSize)}`}
                className="si-btn si-btn-primary"
              >
                <Box size={16} />
                {t("pdp.customizeIn3d")}
              </Link>
              <button type="button" className="si-btn si-btn-green" onClick={handleQuickAdd}>
                <ShoppingBag size={16} />
                {t("pdp.addStandardCart")}
              </button>
              <button
                type="button"
                className="si-btn si-btn-outline"
                onClick={() => toggleWishlist(product.id)}
              >
                <Heart size={16} fill={isWished ? "currentColor" : "none"} />
                {isWished ? t("pdp.savedWishlist") : t("pdp.addWishlist")}
              </button>
            </div>

            <ul className="si-pdp-checks">
              <li><Check size={15} /> {t("pdp.check1")}</li>
              <li><Check size={15} /> {t("pdp.check2")}</li>
              <li><Check size={15} /> {t("pdp.check3")}</li>
            </ul>
          </div>
        </div>

        <section id="pdp-size-chart" className="si-card si-pdp-chart">
          <div className="si-pdp-chart-head">
            <h2>{sizeChart.label}</h2>
            <div className="si-pdp-chart-tabs" role="tablist" aria-label="Size chart category">
              {CATEGORY_LIST.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  className={`si-size-btn ${selectedCategory === cat.id ? "active" : ""}`}
                  onClick={() => handleCategoryChange(cat.id)}
                >
                  {cat.shortLabel}
                </button>
              ))}
            </div>
          </div>
          <div className="si-table-wrap">
            <table className="si-size-table tabular-nums">
              <thead>
                <tr>
                  {sizeChart.columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sizeChart.rows.map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell, idx) => (
                      <td key={`${row[0]}-${idx}`}>{idx === 0 ? <strong>{cell}</strong> : cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <ProductReviewsSection key={product.id} product={product} />
        {related.length > 0 && (

          <section className="si-pdp-related">
            <div className="sport-section-head">
              <div>
                <span className="si-kicker">
                  {t("pdp.moreGear", { name: t(`sports.names.${product.sportSlug}`, { defaultValue: product.sportName }) })}
                </span>
                <h2 className="si-section-title">{t("pdp.completeSquad")}</h2>
              </div>
              <Link to={`/sports/${product.sportSlug}`} className="si-btn si-btn-outline si-btn-sm">
                {t("pdp.allSportKits", { name: t(`sports.names.${product.sportSlug}`, { defaultValue: product.sportName }) })}
                <ArrowRight size={14} />
              </Link>
            </div>
            <div className="sport-product-grid">
              {related.map((item) => (
                <article key={item.id} className="sport-product-card si-card">
                  <div className="sport-product-media">
                    <GarmentIllustration2D
                      garmentType={item.garmentType}
                      customerCategory={selectedCategory}
                      colour={item.colour}
                      secondary={item.secondary || "#FFFFFF"}
                      accent="#FF671F"
                      pattern={item.pattern}
                      name={product.sportName}
                      number="10"
                      size={160}
                    />
                  </div>
                  <div className="sport-product-info">
                    <div className="sport-product-meta">
                      <span>{item.garmentLabel}</span>
                    </div>
                    <h3>
                      <Link to={`/products/${item.id}?category=${selectedCategory}`}>{item.name}</Link>
                    </h3>
                    <div className="sport-product-foot">
                      <strong className="tabular-nums">{formatINR(item.price)}</strong>
                      <Link
                        to={`/customize/${product.sportSlug}/${item.id}?category=${selectedCategory}`}
                        className="si-btn si-btn-primary si-btn-sm"
                      >
                        {t("common.studio3d")}
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
