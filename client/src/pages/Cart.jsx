
import {
  ArrowLeft,
  ShoppingBag,
  Trash2,
  ArrowRight
} from "lucide-react";

import JerseyPreview from "../components/JerseyPreview";

export default function Cart({
  items,
  onBack,
  onRemove,
  onUpdateQuantity,
  onCheckout
}) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const shipping = subtotal === 0 || subtotal >= 2000
    ? 0
    : 99;

  const total = subtotal + shipping;

  return (
    <section className="cart-page">

      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={20} />
        Continue Shopping
      </button>

      <span className="section-label">
        YOUR PERSONALISED COLLECTION
      </span>

      <h1>SHOPPING CART</h1>

      {items.length === 0 ? (
        <div className="empty-cart">
          <ShoppingBag size={65} />
          <h2>Your cart is empty</h2>
          <p>Design your favourite jersey and add it here.</p>

          <button className="primary-btn" onClick={onBack}>
            Explore Collection
          </button>
        </div>
      ) : (
        <div className="cart-layout">

          <div className="cart-items">

            {items.map((item) => (
              <article className="cart-item" key={item.cartId}>

                <div className="cart-image">
                  <JerseyPreview
                    colour={item.colour}
                    secondary={item.secondary}
                    name={item.name}
                    number={item.number}
                    pattern={item.pattern}
                    sport={item.sport}
                  />
                </div>

                <div className="cart-details">

                  <span className="product-category">
                    {item.sport}
                  </span>

                  <h2>{item.productName}</h2>

                  <p>Player: {item.name || "Not selected"}</p>
                  <p>Number: {item.number || "Not selected"}</p>
                  <p>Size: {item.size}</p>
                  <p>Pattern: {item.pattern}</p>

                  <div className="quantity-control">

                    <button
                      aria-label="Decrease quantity"
                      onClick={() =>
                        onUpdateQuantity(
                          item.cartId,
                          Math.max(1, item.quantity - 1)
                        )
                      }
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      aria-label="Increase quantity"
                      onClick={() =>
                        onUpdateQuantity(
                          item.cartId,
                          Math.min(100, item.quantity + 1)
                        )
                      }
                    >
                      +
                    </button>

                  </div>
                </div>

                <div className="cart-item-price">

                  <h2>
                    ₹{(item.unitPrice * item.quantity)
                      .toLocaleString("en-IN")}
                  </h2>

                  <button
                    className="remove-btn"
                    onClick={() => onRemove(item.cartId)}
                  >
                    <Trash2 size={18} />
                    Remove
                  </button>

                </div>

              </article>
            ))}

          </div>

          <aside className="order-summary">

            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>

            <div className="summary-row">
              <span>Shipping</span>
              <span>
                {shipping === 0 ? "FREE" : `₹${shipping}`}
              </span>
            </div>

            <div className="summary-row summary-total">
              <strong>Total</strong>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>

            <button
              className="add-cart-btn"
              onClick={onCheckout}
            >
              Proceed to Checkout
              <ArrowRight size={20} />
            </button>

            <p className="shipping-note">
              Free shipping on orders of ₹2,000 or more.
            </p>

          </aside>
        </div>
      )}

    </section>
  );
}
