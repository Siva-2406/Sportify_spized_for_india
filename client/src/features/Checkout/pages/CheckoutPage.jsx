import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CreditCard, MapPin, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { INDIAN_STATES_AND_UTS } from "../../../constants/indianStates";
import { useAuth, useCart, useToast, useUserLibrary, useCatalogue } from "../../../hooks";
import { orderApi } from "../../../services";
import { formatINR } from "../../../utils/formatters";
import { isValidEmail, isValidIndianMobile, isValidIndianPincode } from "../../../utils/validators";
import "../styles/checkout.css";
import { useTranslation } from "react-i18next";
export function CheckoutPage() {
  const { t } = useTranslation();
  const { user, prependOrder } = useAuth();
  const {
    items,
    subtotal,
    shipping,
    total,
    clearCart,
    catalogueReady,
    hasUnavailableItems,
    hasPriceChanges
  } = useCart();
  const { savedAddresses, addAddress } = useUserLibrary();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { refreshCatalogue } = useCatalogue();

  useEffect(() => {
    refreshCatalogue();
  }, [refreshCatalogue]);
  const [details, setDetails] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    state: "Karnataka",
    pincode: ""
  });
  const [saveAddressLocally, setSaveAddressLocally] = useState(true);
  const [payment, setPayment] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [error, setError] = useState("");

  if (!user) {
    return (
      <div className="si-container si-checkout-gate">
        <h1>Sign In Required for Checkout</h1>
        <p>Please sign in or create an account so your DISEK – Spized for India order is linked to your profile.</p>
        <Link to="/login?redirect=/checkout" className="si-btn si-btn-primary">
          Sign In / Register
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="si-container si-checkout-gate">
        <h1>Your Cart Is Empty</h1>
        <p>Add a custom jersey or athletic kit before checking out.</p>
        <Link to="/products" className="si-btn si-btn-primary">
          Browse Sportswear
        </Link>
      </div>
    );
  }

  const applySavedAddress = (addr) => {
    setDetails((prev) => ({
      ...prev,
      fullName: addr.fullName || prev.fullName,
      phone: addr.phone || prev.phone,
      address: addr.address || "",
      city: addr.city || "",
      state: addr.state || "Karnataka",
      pincode: addr.pincode || ""
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;
    setError("");
    if (!catalogueReady || hasUnavailableItems) {
      setError(
        "Please review your cart before placing an order."
      );
      return;
    }
    if (!details.fullName.trim() || !isValidEmail(details.email)) {
      setError("Please enter a valid full name and email address.");
      return;
    }
    if (!isValidIndianMobile(details.phone)) {
      setError("Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.");
      return;
    }
    if (!details.address.trim() || !details.city.trim() || !details.state) {
      setError("Please complete your delivery address, city, and Indian state/UT.");
      return;
    }
    if (!isValidIndianPincode(details.pincode)) {
      setError("Enter a valid 6-digit Indian PIN code (cannot start with 0).");
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const payloadItems = items.map((item) => ({
        id: item.id,
        catalogProductId: item.catalogProductId,
        designSnapshot: item.designSnapshot,
        customerCategory:
          item.designSnapshot?.customerCategory ??
          item.customerCategory,
        fit:
          item.designSnapshot?.fit ??
          item.fit,
        secondary: item.secondary || "#111111",
        productName: item.productName,
        sport: item.sport,
        size: item.size,
        quantity: item.quantity,
        name: item.name || "",
        number: item.number || "",
        colour: item.colour || "#06038D",
        pattern: item.pattern || "solid",
        fabric: item.fabric || "mesh",
        teamName: item.teamName || "",
        unitPrice: item.unitPrice
      }));

      const payload = { customer: details, items: payloadItems, payment };
      const key = `sportify-pending-checkout-${user.id}`;
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(payload)));
      const fingerprint = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
      let pending;
      try { pending = JSON.parse(sessionStorage.getItem(key)); } catch { pending = null; }
      const requestId = pending?.fingerprint === fingerprint ? pending.id : crypto.randomUUID();
      sessionStorage.setItem(key, JSON.stringify({ id: requestId, fingerprint }));
      const data = await orderApi.placeOrder({ ...payload, requestId });
      if (!data?.order) throw new Error("Order confirmation missing. Please retry.");

      if (saveAddressLocally) {
        addAddress({
          label: `${details.city} (${details.pincode})`,
          fullName: details.fullName,
          phone: details.phone,
          address: details.address,
          city: details.city,
          state: details.state,
          pincode: details.pincode
        });
      }

      if (data?.order) {
        prependOrder(data.order);
      }
      clearCart();
      sessionStorage.removeItem(key);
      showToast("Order placed successfully!", "success");
      navigate("/order-success", { state: { order: data?.order } });
    } catch (err) {
      if (err.status === 409) {
        refreshCatalogue();
      }

      setError(
        err.message ||
        "Could not place order. Please check your details and try again."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="si-checkout-page">
      <div className="si-container">
        <Breadcrumbs
          items={[
            { label: "Cart", to: "/cart" },
            { label: "Indian Checkout" }
          ]}
        />

        <div className="si-page-head">
          <span className="si-kicker">Pan-India Delivery · INR Checkout</span>
          <h1>{t("checkout.title")}</h1>
        </div>

        <form className="si-checkout-layout" onSubmit={handleSubmit}>
          <div className="si-checkout-forms">
            {savedAddresses.length > 0 && (
              <section className="si-card si-checkout-panel">
                <h2>Saved Local Addresses</h2>
                <div className="si-saved-addr-list">
                  {savedAddresses.slice(0, 3).map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      className="si-saved-addr-btn"
                      onClick={() => applySavedAddress(addr)}
                    >
                      <strong>{addr.fullName}</strong>
                      <span>
                        {addr.address}, {addr.city}, {addr.state} – {addr.pincode}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section className="si-card si-checkout-panel">
              <h2>
                <MapPin size={18} />
                {t("checkout.shippingAddress")}
              </h2>

              {error && <div className="si-form-error">{error}</div>}

              <div className="si-form-row">
                <label>
                  {t("checkout.fullName")} *
                  <input
                    type="text"
                    value={details.fullName}
                    onChange={(e) => setDetails({ ...details, fullName: e.target.value })}
                    required
                  />
                </label>
                <label>
                  {t("checkout.email")} *
                  <input
                    type="email"
                    value={details.email}
                    onChange={(e) => setDetails({ ...details, email: e.target.value })}
                    required
                  />
                </label>
              </div>

              <div className="si-form-row">
                <label>
                  {t("checkout.phone")} *
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="9876543210"
                    value={details.phone}
                    onChange={(e) =>
                      setDetails({ ...details, phone: e.target.value.replace(/\D/g, "") })
                    }
                    required
                  />
                </label>
                <label>
                  {t("checkout.pincode")} *
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="560001"
                    value={details.pincode}
                    onChange={(e) =>
                      setDetails({ ...details, pincode: e.target.value.replace(/\D/g, "") })
                    }
                    required
                  />
                </label>
              </div>

              <label>
                {t("checkout.pincode")} *
                <textarea
                  rows={3}
                  placeholder="House/Flat No., Street, Landmark"
                  value={details.address}
                  onChange={(e) => setDetails({ ...details, address: e.target.value })}
                  required
                />
              </label>

              <div className="si-form-row">
                <label>
                  {t("checkout.city")} *
                  <input
                    type="text"
                    placeholder="Bengaluru"
                    value={details.city}
                    onChange={(e) => setDetails({ ...details, city: e.target.value })}
                    required
                  />
                </label>
                <label>
                  {t("checkout.state")} *
                  <select
                    value={details.state}
                    onChange={(e) => setDetails({ ...details, state: e.target.value })}
                    required
                  >
                    {INDIAN_STATES_AND_UTS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="si-check-inline">
                <input
                  type="checkbox"
                  checked={saveAddressLocally}
                  onChange={(e) => setSaveAddressLocally(e.target.checked)}
                />
                <span>Save this delivery address locally in this browser for faster checkout</span>
              </label>
            </section>

            <section className="si-card si-checkout-panel">
              <h2>
                <CreditCard size={18} />
                {t("checkout.paymentMethod")}
              </h2>

              <label className={`si-pay-card ${payment === "cod" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={payment === "cod"}
                  onChange={() => setPayment("cod")}
                />
                <div>
                  <strong>Cash on Delivery (Demo)</strong>
                  <span>Pay upon delivery — no online card or UPI transaction is charged here.</span>
                </div>
              </label>

              <label className={`si-pay-card ${payment === "demo" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="demo"
                  checked={payment === "demo"}
                  onChange={() => setPayment("demo")}
                />
                <div>
                  <strong>Simulated Online / UPI Checkout (Demo)</strong>
                  <span>Records a test order through the Sportify backend API with no real payment.</span>
                </div>
              </label>
            </section>
          </div>

          <aside className="si-card si-cart-summary">
            <h2>{t("checkout.orderSummary")}</h2>

            {hasPriceChanges && (
              <p role="status">
                Prices have been updated.
                Please review the total before placing your order.
              </p>
            )}

            {(!catalogueReady || hasUnavailableItems) && (
              <div className="si-form-error">
                Catalogue verification required.
                <Link to="/cart">
                  Return to Cart
                </Link>
              </div>
            )}

            <div className="si-checkout-mini-list">
              {items.map((item) => (
                <div key={item.cartId} className="si-checkout-mini-item">
                  <div>
                    <strong>{item.productName}</strong>
                    <span>
                      Size {item.size} · Qty {item.quantity}
                      {item.name ? ` · ${item.name}` : ""}
                    </span>
                  </div>
                  <strong className="tabular-nums">
                    {formatINR(
                      Math.round(item.unitPrice * item.quantity * 100) / 100
                    )}
                  </strong>
                </div>
              ))}
            </div>

            <div className="si-summary-row tabular-nums">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="si-summary-row tabular-nums">
              <span>Shipping</span>
              <span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span>
            </div>
            <div className="si-summary-row si-summary-total tabular-nums">
              <strong>Total</strong>
              <strong>{formatINR(total)}</strong>
            </div>

            <button
              type="submit"
              className="si-btn si-btn-green si-btn-full"
              disabled={
                submitting ||
                !catalogueReady ||
                hasUnavailableItems
              }
            >
              <ShieldCheck size={17} />
              {submitting ? t("common.submitting") : t("checkout.placeOrder")}
            </button>
          </aside>
        </form>
      </div>
    </div>
  );
}
