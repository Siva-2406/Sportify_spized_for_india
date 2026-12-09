import { Link } from "react-router-dom";
import { Box, Eye } from "lucide-react";
import { GarmentIllustration2D } from "../../Customizer";
import { formatINR } from "../../../utils/formatters";

export function ProductRecommendationCard({ product, onNavigate }) {
  if (!product) return null;

  const sizesText = Array.isArray(product.sizes) && product.sizes.length > 0
    ? product.sizes.join(", ")
    : "XS–XXL";

  const productHref = `/products/${product.id}`;
  const customizeHref = `/customize/${product.sportSlug}/${product.id}`;

  return (
    <article className="dk-prod-card">
      <div className="dk-prod-thumb">
        <GarmentIllustration2D
          garmentType={product.garmentType || "jersey"}
          colour={product.colour || "#06038D"}
          secondary={product.secondary || "#FF671F"}
          accent="#FFFFFF"
          sleeveStyle={product.sleeveOptions?.[0] || "half"}
          collarStyle={product.collarOptions?.[0] || "round"}
          pattern={product.pattern || "diagonal"}
          name={product.sportName || product.sport || "SPORTIFY"}
          number="10"
          size={72}
        />
      </div>

      <div className="dk-prod-body">
        <div className="dk-prod-meta">
          <span>{product.sportName || product.sport}</span>
          <span aria-hidden="true">·</span>
          <span>{product.garmentLabel || product.garmentType}</span>
        </div>
        <h4 className="dk-prod-title">{product.name}</h4>
        <div className="dk-prod-price-row">
          <strong className="tabular-nums">{formatINR(product.price)}</strong>
          <span className="dk-prod-sizes">Sizes: {sizesText}</span>
        </div>
        {product.description && (
          <p className="dk-prod-desc">{product.description}</p>
        )}
        <div className="dk-prod-actions">
          <Link
            to={productHref}
            className="dk-prod-btn dk-prod-btn-outline"
            onClick={() => onNavigate?.(productHref)}
          >
            <Eye size={13} />
            View Product
          </Link>
          <Link
            to={customizeHref}
            className="dk-prod-btn dk-prod-btn-primary"
            onClick={() => onNavigate?.(customizeHref)}
          >
            <Box size={13} />
            Customize Now
          </Link>
        </div>
      </div>
    </article>
  );
}
