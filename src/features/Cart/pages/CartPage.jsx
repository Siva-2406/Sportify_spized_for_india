import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Box, ShoppingBag, Trash2 } from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { GarmentIllustration2D } from "../../Customizer";
import { useAuth, useCart } from "../../../hooks";
import { BRAND } from "../../../constants/brand";
import { formatINR } from "../../../utils/formatters";
import "../styles/cart.css";

export function CartPage() {
  const { items, count, subtotal, shipping, total, updateQuantity, removeItem, clearCart } =
    useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const freeShippingRemaining = Math.max(0, BRAND.freeShippingThreshold - subtotal);

  return (
    <div className="si-cart-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "Shopping Cart" }]} />

        <div className="si-cart-head">
          <div>
            <span className="si-kicker">Your Kit Bag</span>
            <h1 className="tabular-nums">Shopping Cart ({count} {count === 1 ? "item" : "items"})</h1>
          </div>
          {items.length > 0 && (
            <button type="button" className="si-btn si-btn-ghost si-btn-sm" onClick={clearCart}>
              Clear Bag
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="si-card si-empty-box">
            <ShoppingBag size={36} style={{ color: "var(--tricolour-saffron)", marginBottom: 12 }} />
            <h3>Your cart is empty</h3>
            <p>Browse our 15 sports or customize your team's jersey in the live 3D Studio.</p>
            <div className="si-hero-actions" style={{ justifyContent: "center" }}>
              <Link to="/customize/cricket" className="si-btn si-btn-primary">
                <Box size={16} />
                Launch 3D Studio
              </Link>
              <Link to="/products" className="si-btn si-btn-outline">
                Shop Sportswear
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
                      <span>Size: <strong>{item.size}</strong></span>
                      {item.pattern && (
                        <span>Pattern: <strong style={{ textTransform: "capitalize" }}>{item.pattern}</strong></span>
                      )}
                      {item.fabric && (
                        <span>Fabric: <strong style={{ textTransform: "capitalize" }}>{item.fabric}</strong></span>
                      )}
                      {item.colour && (
                        <span className="si-swatch-inline">
                          Colour:
                          <i style={{ backgroundColor: item.colour }} aria-hidden="true" />
                        </span>
                      )}
                      {item.name && <span>Player Name: <strong>{item.name}</strong></span>}
                      {item.number && <span>Number: <strong>#{item.number}</strong></span>}
                      {item.teamName && <span>Team: <strong>{item.teamName}</strong></span>}
                      {item.logoCount > 0 && <span>Logos: <strong>{item.logoCount} uploaded</strong></span>}
                    </div>

                    {Array.isArray(item.teamRoster) && item.teamRoster.length > 0 && (
                      <div className="si-cart-roster">
                        <strong>Team Roster ({item.teamRoster.length} players):</strong>
                        <div>
                          {item.teamRoster.slice(0, 6).map((row, i) => (
                            <span key={`${row.name}-${i}`}>
                              {row.name || `Player ${i + 1}`} #{row.number || "—"} ({row.size})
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
                          className="tabular-nums"
                          onChange={(e) => updateQuantity(item.cartId, e.target.value)}
                        />
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>

                      <div className="si-cart-price tabular-nums">
                        <small>{formatINR(item.unitPrice)} each</small>
                        <strong>{formatINR(item.unitPrice * item.quantity)}</strong>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="si-card si-cart-summary">
              <h2>Order Summary</h2>

              {freeShippingRemaining > 0 ? (
                <p className="si-ship-hint tabular-nums">
                  Add {formatINR(freeShippingRemaining)} more to unlock free Pan-India standard shipping.
                </p>
              ) : (
                <p className="si-ship-free">You qualify for FREE standard India delivery.</p>
              )}

              <div className="si-summary-row tabular-nums">
                <span>Subtotal ({count} items)</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="si-summary-row tabular-nums">
                <span>Standard Shipping</span>
                <span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span>
              </div>
              <div className="si-summary-row si-summary-total tabular-nums">
                <strong>Total (INR)</strong>
                <strong>{formatINR(total)}</strong>
              </div>

              <button
                type="button"
                className="si-btn si-btn-primary si-btn-full"
                onClick={() => navigate(user ? "/checkout" : "/login?redirect=/checkout")}
              >
                {user ? "Proceed to Indian Checkout" : "Sign In to Checkout"}
                <ArrowRight size={16} />
              </button>

              <Link to="/products" className="si-btn si-btn-outline si-btn-full">
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
