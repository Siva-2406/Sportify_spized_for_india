import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CreditCard, MapPin, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { INDIAN_STATES_AND_UTS } from "../../../constants/indianStates";
import { getCustomerCategoryMeta } from "../../../constants/customerCategories";
import { useAuth, useCart, useToast, useUserLibrary } from "../../../hooks";
import { orderApi } from "../../../services";
import { formatINR } from "../../../utils/formatters";
import { isValidEmail, isValidIndianMobile, isValidIndianPincode } from "../../../utils/validators";
import "../styles/checkout.css";

export function CheckoutPage() {
  const { t } = useTranslation();
  const { user, prependOrder } = useAuth();
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const { savedAddresses, addAddress } = useUserLibrary();
  const { showToast } = useToast();
  const navigate = useNavigate();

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
  const [error, setError] = useState("");

  if (!user) {
    return (
      <div className="si-container si-checkout-gate">
        <h1>Sign In Required for Checkout</h1>
        <p>Please sign in or create an account so your Sportify India order is linked to your profile.</p>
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
    setError("");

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

    setSubmitting(true);
    try {
      const payloadItems = items.map((item) => ({
        id: item.id,
        catalogProductId: item.catalogProductId || item.id,
        productName: item.productName,
        sport: item.sport,
        sportSlug: item.sportSlug,
        garmentType: item.garmentType || "jersey",
        customerCategory: item.customerCategory || "men",
        fit: item.fit || "Athletic Fit",
        sleeveStyle: item.sleeveStyle || "half",
        collarStyle: item.collarStyle || "round",
        size: item.size,
        quantity: item.quantity,
        name: item.name || "",
        number: item.number || "",
        colour: item.colour || "#06038D",
        secondary: item.secondary || "#FF671F",
        accent: item.accent || "#046A38",
        pattern: item.pattern || "solid",
        fabric: item.fabric || "mesh",
        teamName: item.teamName || "",
        clubName: item.clubName || "",
        logoCount: item.logoCount || 0,
        savedDesignId: item.savedDesignId || null,
        previewDataUrl: item.previewDataUrl || null,
        unitPrice: item.unitPrice
      }));

      const data = await orderApi.placeOrder({
        customer: details,
        items: payloadItems,
        payment
      });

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
      showToast("Order placed successfully!", "success");
      navigate("/order-success", { state: { order: data?.order } });
    } catch (err) {
      setError(err.message || "Could not place order. Please check your details and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="si-checkout-page">
      <div className="si-container">
        <Breadcrumbs
          items={[
            { label: t("cart.title"), to: "/cart" },
            { label: t("checkout.title") }
          ]}
        />

        <div className="si-page-head">
          <span className="si-kicker">{t("checkout.kicker")}</span>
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
                {t("checkout.address")} *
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
                <span>{t("checkout.saveAddress")}</span>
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
            <div className="si-checkout-mini-list">
              {items.map((item) => (
                <div key={item.cartId} className="si-checkout-mini-item">
                  <div>
                    <strong>{item.productName}</strong>
                    <span>
                      {getCustomerCategoryMeta(item.customerCategory || "men").shortLabel} ·{" "}
                      {t("cart.size")} {item.size} · Qty {item.quantity}
                      {item.name ? ` · ${item.name}` : ""}
                    </span>
                  </div>
                  <strong className="tabular-nums">
                    {formatINR(item.unitPrice * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="si-summary-row tabular-nums">
              <span>{t("cart.subtotal", { count: items.length })}</span>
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
              type="submit"
              className="si-btn si-btn-green si-btn-full"
              disabled={submitting}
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
