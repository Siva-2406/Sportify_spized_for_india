import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Box, Check, Heart, ShoppingBag } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Breadcrumbs } from "../../Navigation";
import { getProductById, getSportBySlug } from "../../Sports";
import { GarmentIllustration2D, FABRIC_PROFILES } from "../../Customizer";
import { ProductReviewsSection } from "../../Reviews";
import { getSizeChartForGarment } from "../../../constants/sizeCharts";
import { useCart, useToast, useUserLibrary } from "../../../hooks";
import { formatINR } from "../../../utils/formatters";
import "../styles/product-details.css";

export function ProductDetailsPage() {
  const { t } = useTranslation();
  const { productId } = useParams();
  const navigate = useNavigate();
  const product = getProductById(productId);
  const { addItem } = useCart();
  const { wishlist, toggleWishlist } = useUserLibrary();
  const { showToast } = useToast();

  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[2] || product?.sizes?.[0] || "M");
  const [quantity, setQuantity] = useState(1);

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
  const sizeChart = getSizeChartForGarment(product.garmentType);
  const fabricInfo = FABRIC_PROFILES[product.defaultFabric] || FABRIC_PROFILES.mesh;
  const isWished = wishlist.includes(product.id);
  const related = (sport?.products || []).filter((p) => p.id !== product.id).slice(0, 3);

  const handleQuickAdd = () => {
    addItem({
      id: product.backendProductId,
      catalogProductId: product.id,
      productName: `${product.name} (${product.sportName})`,
      sport: product.sportName,
      sportSlug: product.sportSlug,
      garmentType: product.garmentType,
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
    showToast(`Added ${product.name} (${selectedSize}) to cart`, "success");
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
          <div className="si-card si-pdp-gallery">
            <GarmentIllustration2D
              garmentType={product.garmentType}
              colour={product.colour}
              secondary={product.secondary || "#FFFFFF"}
              accent="#FF671F"
              sleeveStyle={product.sleeveOptions?.[0] || "half"}
              collarStyle={product.collarOptions?.[0] || "round"}
              pattern={product.pattern}
              name={product.sportName}
              number="10"
              size={310}
            />
            <div className="si-pdp-gallery-caption">
              <span>{t("pdp.previewCaption")}</span>
            </div>
          </div>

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
                <strong>{(product.fits || ["Athletic Fit"]).join(" / ")}</strong>
              </div>
              <div>
                <span>{t("pdp.pattern")}</span>
                <strong style={{ textTransform: "capitalize" }}>{product.pattern}</strong>
              </div>
            </div>

            <div className="si-pdp-option-block">
              <div className="si-pdp-option-head">
                <label>{t("pdp.selectSize")}</label>
                <a href="#pdp-size-chart">{t("pdp.viewSizeChart")}</a>
              </div>
              <div className="si-pdp-sizes">
                {product.sizes.map((sz) => (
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
                to={`/customize/${product.sportSlug}/${product.id}`}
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
          <h2>{sizeChart.label}</h2>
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

        <ProductReviewsSection product={product} />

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
                      <Link to={`/products/${item.id}`}>{item.name}</Link>
                    </h3>
                    <div className="sport-product-foot">
                      <strong className="tabular-nums">{formatINR(item.price)}</strong>
                      <Link
                        to={`/customize/${product.sportSlug}/${item.id}`}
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
