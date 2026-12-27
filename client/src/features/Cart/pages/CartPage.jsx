import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Box, ShoppingBag, Trash2 } from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { GarmentIllustration2D } from "../../Customizer";
import { useAuth, useCart, useCatalogue } from "../../../hooks";
import { BRAND } from "../../../constants/brand";
import { formatINR } from "../../../utils/formatters";
import "../styles/cart.css";
import { useEffect } from "react";
export function CartPage() {
  const { t } = useTranslation();
  const {
    items,
    count,
    subtotal,
    shipping,
    total,
    updateQuantity,
    removeItem,
    clearCart,
    catalogueReady,
    hasUnavailableItems,
    hasPriceChanges,
    catalogueError
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { refreshCatalogue } = useCatalogue();

  useEffect(() => {
    refreshCatalogue();
  }, [refreshCatalogue]);
  const freeShippingRemaining = Math.max(0, BRAND.freeShippingThreshold - subtotal);

  return (
    <div className="si-cart-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: t("cart.title") }]} />

        <div className="si-cart-head">
          <div>
            <span className="si-kicker">{t("cart.kicker")}</span>
            <h1 className="tabular-nums">
              {t("cart.title")} ({t("common.itemCount", { count })})
            </h1>
          </div>
          {items.length > 0 && (
            <button type="button" className="si-btn si-btn-ghost si-btn-sm" onClick={clearCart}>
              {t("cart.clearBag")}
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="si-card si-cart-empty-box">
            <div className="si-cart-empty-icon" aria-hidden="true">
              <ShoppingBag size={30} />
            </div>
            <h3>{t("cart.emptyTitle")}</h3>
            <p>{t("cart.emptyDesc")}</p>
            <div className="si-hero-actions" style={{ justifyContent: "center" }}>
              <Link to="/customize/cricket" className="si-btn si-btn-primary">
                <Box size={16} />
                {t("cart.launchStudio")}
              </Link>
              <Link to="/products" className="si-btn si-btn-outline">
                {t("cart.shopSportswear")}
              </Link>
            </div>
          </div>
        ) : (
          <div className="si-cart-layout">
            <div className="si-cart-items">
              {items.map((item) => (
                <article key={item.cartId} className="si-card si-cart-item">
                  <div className="si-cart-thumb">
                    {item.previewDataUrl ? (
                      <img src={item.previewDataUrl} alt={item.productName} />
                    ) : (
                      <GarmentIllustration2D
                        garmentType={item.garmentType || "jersey"}
                        colour={item.colour || "#06038D"}
                        secondary={item.secondary || "#FF671F"}
                        accent={item.accent || "#046A38"}
                        sleeveStyle={item.sleeveStyle || "half"}
                        collarStyle={item.collarStyle || "round"}
                        pattern={item.pattern || "solid"}
                        name={item.name || item.teamName || item.sport || ""}
                        number={item.number || ""}
                        size={112}
                      />
                    )}
                  </div>

                  <div className="si-cart-item-body">
                    <div className="si-cart-item-top">
                      <div>
                        <span className="si-cart-sport">{item.sport || "Custom Sportswear"}</span>
                        <h2>{item.productName}</h2>
                        {item.unavailable && (
                          <p className="si-form-error">
                            This product is unavailable.
                            Please remove it from your cart.
                          </p>
                        )}

                        {item.priceChanged && (
                          <small role="status">
                            Price updated to the latest catalogue price.
                          </small>
                        )}
                      </div>
                      <button
                        type="button"
                        className="si-cart-remove"
                        aria-label={`Remove ${item.productName}`}
                        onClick={() => removeItem(item.cartId)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="si-cart-specs">
                      <span>{t("cart.size")}: <strong>{item.size}</strong></span>
                      {item.pattern && (
                        <span>{t("cart.pattern")}: <strong style={{ textTransform: "capitalize" }}>{item.pattern}</strong></span>
                      )}
                      {item.fabric && (
                        <span>{t("cart.fabric")}: <strong style={{ textTransform: "capitalize" }}>{item.fabric}</strong></span>
                      )}
                      {item.colour && (
                        <span className="si-swatch-inline">
                          {t("cart.colour")}:
                          <i style={{ backgroundColor: item.colour }} aria-hidden="true" />
                        </span>
                      )}
                      {item.name && <span>{t("cart.playerName")}: <strong>{item.name}</strong></span>}
                      {item.number && <span>{t("cart.number")}: <strong>#{item.number}</strong></span>}
                      {item.teamName && <span>{t("cart.team")}: <strong>{item.teamName}</strong></span>}
                      {item.logoCount > 0 && (
                        <span>Logos: <strong>{t("cart.logosUploaded", { count: item.logoCount })}</strong></span>
                      )}
                    </div>

                    {Array.isArray(item.teamRoster) && item.teamRoster.length > 0 && (
                      <div className="si-cart-roster">
                        <strong>{t("cart.teamRoster", { count: item.teamRoster.length })}</strong>
                        <div>
                          {item.teamRoster.slice(0, 6).map((row, i) => (
                            <span key={`${row.name}-${i}`}>
                              {row.name || `Player ${i + 1}`} #{row.number || "—"} ({row.size})
                              {row.isCaptain ? " (C)" : ""}
                            </span>
                          ))}
                          {item.teamRoster.length > 6 && (
                            <span>+{item.teamRoster.length - 6} more</span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="si-cart-item-foot">
                      <div className="si-qty-control">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={Boolean(item.teamRoster?.length) || item.quantity <= 1}
                          onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={item.quantity}
                          aria-label="Quantity"
                          disabled={Boolean(item.teamRoster?.length)}
                          className="tabular-nums"
                          onChange={(e) => updateQuantity(item.cartId, e.target.value)}
                        />
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={Boolean(item.teamRoster?.length) || item.quantity >= 100}
                          onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      {item.teamRoster?.length > 0 && (
                        <small style={{ opacity: 0.75 }}>
                          Quantity determined by team roster
                        </small>
                      )}
                      <div className="si-cart-price tabular-nums">
                        <small>
                          {formatINR(item.unitPrice)}{" "}
                          {item.teamRoster?.length > 0
                            ? "avg. per player"
                            : t("cart.each")}
                        </small>
                        <strong>
                          {formatINR(
                            Math.round(item.unitPrice * item.quantity * 100) / 100
                          )}</strong>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="si-card si-cart-summary">
              <h2>{t("cart.orderSummary")}</h2>
              {!catalogueReady && (
                <p role="status">
                  {catalogueError || "Checking latest catalogue prices..."}
                </p>
              )}

              {hasUnavailableItems && (
                <p className="si-form-error">
                  Remove unavailable products before checkout.
                </p>
              )}

              {hasPriceChanges && (
                <p role="status">
                  Product prices have changed.
                  Please review your updated total.
                </p>
              )}

              {freeShippingRemaining > 0 ? (
                <p className="si-ship-hint tabular-nums">
                  {t("cart.freeShipHint", { amount: formatINR(freeShippingRemaining) })}
                </p>
              ) : (
                <p className="si-ship-free">{t("cart.freeShipQualified")}</p>
              )}

              <div className="si-summary-row tabular-nums">
                <span>{t("cart.subtotal", { count })}</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="si-summary-row tabular-nums">
                <span>{t("cart.shipping")}</span>
                <span>{shipping === 0 ? t("cart.free") : formatINR(shipping)}</span>
              </div>
              <div className="si-summary-row si-summary-total tabular-nums">
                <strong>{t("cart.totalInr")}</strong>
                <strong>{formatINR(total)}</strong>
              </div>

              <button
                type="button"
                className="si-btn si-btn-primary si-btn-full"
                disabled={!catalogueReady || hasUnavailableItems}
                onClick={() => navigate(user ? "/checkout" : "/login?redirect=/checkout")}
              >
                {user ? t("cart.proceedCheckout") : t("cart.signInCheckout")}
                <ArrowRight size={16} />
              </button>

              <Link to="/products" className="si-btn si-btn-outline si-btn-full">
                {t("cart.continueShopping")}
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
