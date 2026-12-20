import { Link } from "react-router-dom";
import { Box, Heart, Trash2 } from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { GarmentIllustration2D } from "../../Customizer";
import { useUserLibrary, useCatalogue } from "../../../hooks";
import { formatINR } from "../../../utils/formatters";
import "../styles/wishlist.css";

export function WishlistPage() {
  const { wishlist, toggleWishlist } = useUserLibrary();

  const {
    products: ALL_CATALOG_PRODUCTS,
    loading,
    error,
    refreshCatalogue
  } = useCatalogue();

  const savedProducts = wishlist
    .map((id) =>
      ALL_CATALOG_PRODUCTS.find((p) => p.id === id)
    )
    .filter(Boolean);

  if (loading || error) {
    return (
      <div className="si-container si-section">
        <div className="si-card si-empty-box">
          <p role={error ? "alert" : "status"}>
            {error || "Loading wishlist..."}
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
      </div>
    );
  }

  return (
    <div className="si-wishlist-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "Wishlist" }]} />

        <div className="si-page-head">
          <span className="si-kicker">Saved Locally in Browser</span>
          <h1>My Wishlist ({savedProducts.length})</h1>
          <p>
            Shortlisted jerseys and gear are stored locally in this browser so you can jump straight
            into the 3D Customizer Studio anytime.
          </p>
        </div>

        {savedProducts.length === 0 ? (
          <div className="si-card si-empty-box">
            <Heart size={32} style={{ color: "var(--tricolour-saffron)", marginBottom: 10 }} />
            <h3>Your wishlist is empty</h3>
            <p>Tap the heart icon on any sport kit to shortlist it here.</p>
            <Link to="/products" className="si-btn si-btn-primary">
              Browse Sportswear Catalog
            </Link>
          </div>
        ) : (
          <div className="sport-product-grid">
            {savedProducts.map((product) => (
              <article key={product.id} className="sport-product-card si-card">
                <div className="sport-product-media">
                  <button
                    type="button"
                    className="sport-wish-btn active"
                    aria-label="Remove from wishlist"
                    onClick={() => toggleWishlist(product.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                  <GarmentIllustration2D
                    garmentType={product.garmentType}
                    colour={product.colour}
                    secondary={product.secondary || "#FFFFFF"}
                    accent="#FF671F"
                    pattern={product.pattern}
                    name={product.sportName}
                    number="10"
                    size={170}
                  />
                </div>
                <div className="sport-product-info">
                  <div className="sport-product-meta">
                    <span>{product.sportName}</span>
                    <span>·</span>
                    <span>{product.garmentLabel}</span>
                  </div>
                  <h3>
                    <Link to={`/products/${product.id}`}>{product.name}</Link>
                  </h3>
                  <div className="sport-product-foot">
                    <strong className="tabular-nums">{formatINR(product.price)}</strong>
                    <Link
                      to={`/customize/${product.sportSlug}/${product.id}`}
                      className="si-btn si-btn-primary si-btn-sm"
                    >
                      <Box size={14} />
                      Customize 3D
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
