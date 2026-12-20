
import { useState } from "react";
import {
  ArrowLeft,
  MapPin,
  CreditCard,
  ShieldCheck
} from "lucide-react";

export default function Checkout({
  items,
  onBack,
  onPlaceOrder
}) {
  const [details, setDetails] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: ""
  });

  const [payment, setPayment] = useState("cod");

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const shipping =
    subtotal === 0 || subtotal >= 2000 ? 0 : 99;

  const total = subtotal + shipping;

  function handleChange(e) {
    setDetails((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (items.length === 0) return;

    const order = {
      orderId: "SS-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
      date: new Date().toISOString(),
      customer: details,
      items: items,
      subtotal,
      shipping,
      total,
      payment,
      paymentStatus: "Not paid",
      status: "Order Placed"
    };

    onPlaceOrder(order);
  }

  return (
    <section className="checkout-page">

      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={20} />
        Back to Cart
      </button>

      <span className="section-label">
        ALMOST YOURS
      </span>

      <h1>CHECKOUT</h1>

      <form
        className="checkout-layout"
        onSubmit={handleSubmit}
      >

        <div className="checkout-details">

          <div className="checkout-panel">

            <h2>
              <MapPin size={24} />
              Delivery Details
            </h2>

            <div className="checkout-fields">

              <label>
                Full Name
                <input
                  name="fullName"
                  placeholder="Enter full name"
                  value={details.fullName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  placeholder="Enter email"
                  value={details.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Phone Number
                <input
                  type="tel"
                  name="phone"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={details.phone}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="full-width">
                Delivery Address
                <textarea
                  name="address"
                  placeholder="House number, street, area"
                  value={details.address}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                City
                <input
                  name="city"
                  placeholder="Enter city"
                  value={details.city}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                State
                <input
                  name="state"
                  placeholder="Enter state"
                  value={details.state}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                PIN Code
                <input
                  name="pincode"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="6-digit PIN code"
                  value={details.pincode}
                  onChange={handleChange}
                  required
                />
              </label>

            </div>
          </div>

          <div className="checkout-panel">

            <h2>
              <CreditCard size={24} />
              Payment Method
            </h2>

            <label className="payment-option">
              <input
                type="radio"
                name="payment"
                value="cod"
                checked={payment === "cod"}
                onChange={() => setPayment("cod")}
              />

              <div>
                <strong>Cash on Delivery</strong>
                <p>Demo cash on delivery option</p>
              </div>
            </label>

            <label className="payment-option">
              <input
                type="radio"
                name="payment"
                value="demo"
                checked={payment === "demo"}
                onChange={() => setPayment("demo")}
              />

              <div>
                <strong>Demo Online Payment</strong>
                <p>Simulated payment for project testing</p>
              </div>
            </label>

            <p className="demo-notice">
              This is a demonstration website.
              No real payment will be collected.
            </p>

          </div>

        </div>

        <aside className="order-summary">

          <h2>Order Summary</h2>

          {items.map((item) => (
            <div
              className="checkout-product"
              key={item.cartId}
            >
              <div>
                <strong>{item.productName}</strong>
                <p>
                  Size: {item.size} |
                  Qty: {item.quantity}
                </p>
              </div>

              <strong>
                ₹{(item.unitPrice * item.quantity)
                  .toLocaleString("en-IN")}
              </strong>
            </div>
          ))}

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
            type="submit"
            className="add-cart-btn"
            disabled={items.length === 0}
          >
            <ShieldCheck size={22} />
            Place Demo Order
          </button>

          <p className="shipping-note">
            Demo checkout — no actual transaction.
          </p>

        </aside>

      </form>
    </section>
  );
}
