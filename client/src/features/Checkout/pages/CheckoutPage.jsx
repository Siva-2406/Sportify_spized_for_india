import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, CreditCard, Edit3, MapPin, Plus, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import {
  AddressFormFields,
  MiniLocationMap,
  formatIndianAddressLine
} from "../../../components/location";
import { useAuth, useCart, useToast, useCatalogue } from "../../../hooks";
import { customerApi, orderApi } from "../../../services";
import { formatINR } from "../../../utils/formatters";
import { isValidEmail, isValidIndianMobile, isValidIndianPincode } from "../../../utils/validators";
import "../styles/checkout.css";
import { useTranslation } from "react-i18next";

function makeEmptyAddress(user) {
  return {
    addressLabel: "Home",
    recipientName: user?.name || "",
    mobileNumber: user?.mobileNumber || "",
    houseBuilding: "",
    streetArea: "",
    localityVillage: "",
    landmark: "",
    state: user?.state || "",
    district: user?.district || "",
    cityTown: "",
    pincode: "",
    latitude: null,
    longitude: null,
    formattedAddress: "",
    mapProvider: null,
    locationAccuracy: null,
    isDefault: false
  };
}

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
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { refreshCatalogue } = useCatalogue();

  useEffect(() => {
    refreshCatalogue();
  }, [refreshCatalogue]);

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [email, setEmail] = useState(user?.email || "");
  const [addressDraft, setAddressDraft] = useState(() => makeEmptyAddress(user));
  const [saveToBook, setSaveToBook] = useState(true);
  const [payment, setPayment] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return undefined;
    setEmail(user.email || "");
    const controller = new AbortController();
    setAddressesLoading(true);
    customerApi
      .getAddresses(controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        const list = res?.addresses || [];
        setSavedAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(def.id);
          setShowNewForm(false);
        } else {
          setShowNewForm(true);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setShowNewForm(true);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setAddressesLoading(false);
      });
    return () => controller.abort();
  }, [user]);

  if (!user) {
    return (
      <div className="si-container si-checkout-gate">
        <h1>Sign In Required for Checkout</h1>
        <p>Please sign in or create an account so your DISEK order is linked to your profile.</p>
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

  const selectedSaved = savedAddresses.find((a) => a.id === selectedAddressId) || null;
  const activeAddress = showNewForm ? addressDraft : selectedSaved;

  const hasActiveCoords =
    activeAddress &&
    activeAddress.latitude !== null &&
    activeAddress.latitude !== undefined &&
    activeAddress.longitude !== null &&
    activeAddress.longitude !== undefined &&
    Number.isFinite(Number(activeAddress.latitude)) &&
    Number.isFinite(Number(activeAddress.longitude));

  const handleOpenEditSaved = (addr) => {
    setEditingAddressId(addr.id);
    setAddressDraft({
      addressLabel: addr.addressLabel || "Home",
      recipientName: addr.recipientName || "",
      mobileNumber: addr.mobileNumber || "",
      houseBuilding: addr.houseBuilding || "",
      streetArea: addr.streetArea || "",
      localityVillage: addr.localityVillage || "",
      landmark: addr.landmark || "",
      state: addr.state || "",
      district: addr.district || "",
      cityTown: addr.cityTown || "",
      pincode: addr.pincode || "",
      latitude: addr.latitude,
      longitude: addr.longitude,
      formattedAddress: addr.formattedAddress || "",
      mapProvider: addr.mapProvider || null,
      locationAccuracy: addr.locationAccuracy || null,
      isDefault: Boolean(addr.isDefault)
    });
    setShowNewForm(true);
    setError("");
  };

  const handleSaveAddressInline = async () => {
    setError("");
    if (
      !addressDraft.recipientName.trim() ||
      !isValidIndianMobile(addressDraft.mobileNumber) ||
      !addressDraft.houseBuilding.trim() ||
      !addressDraft.streetArea.trim() ||
      !addressDraft.localityVillage.trim() ||
      !addressDraft.state ||
      !addressDraft.district ||
      !addressDraft.cityTown.trim() ||
      !isValidIndianPincode(addressDraft.pincode)
    ) {
      setError("Please complete all required delivery address fields with valid mobile and 6-digit PIN code.");
      return;
    }

    try {
      let saved;
      if (editingAddressId) {
        const res = await customerApi.updateAddress(editingAddressId, addressDraft);
        saved = res?.address;
        showToast("Address updated.", "success");
      } else {
        const res = await customerApi.createAddress(addressDraft);
        saved = res?.address;
        showToast("Address saved to your address book.", "success");
      }
      const listRes = await customerApi.getAddresses();
      const nextList = listRes?.addresses || [];
      setSavedAddresses(nextList);
      if (saved?.id) setSelectedAddressId(saved.id);
      setEditingAddressId(null);
      setShowNewForm(false);
    } catch (err) {
      setError(err.message || "Unable to save address.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;
    setError("");

    if (!catalogueReady || hasUnavailableItems) {
      setError("Please review your cart before placing an order.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid contact email address.");
      return;
    }
    if (!activeAddress) {
      setError("Please select or enter a delivery address.");
      return;
    }
    if (!activeAddress.recipientName?.trim()) {
      setError("Recipient name is required.");
      return;
    }
    if (!isValidIndianMobile(activeAddress.mobileNumber)) {
      setError("Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.");
      return;
    }
    if (
      !activeAddress.houseBuilding?.trim() ||
      !activeAddress.streetArea?.trim() ||
      !activeAddress.localityVillage?.trim() ||
      !activeAddress.cityTown?.trim() ||
      !activeAddress.state ||
      !activeAddress.district
    ) {
      setError("Please complete house/building, street, locality, state, district, and city/town.");
      return;
    }
    if (!isValidIndianPincode(activeAddress.pincode)) {
      setError("Enter a valid 6-digit Indian PIN code (cannot start with 0).");
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      // Save new/edited address to DB if requested while inline form is open
      if (showNewForm && saveToBook) {
        try {
          if (editingAddressId) {
            await customerApi.updateAddress(editingAddressId, activeAddress);
          } else {
            await customerApi.createAddress(activeAddress);
          }
        } catch {
          // Do not block order placement if address book sync fails transiently
        }
      }

      const fullAddressText = formatIndianAddressLine(activeAddress);
      const customerSnapshot = {
        fullName: activeAddress.recipientName.trim(),
        email: email.trim().toLowerCase(),
        phone: String(activeAddress.mobileNumber).replace(/\D/g, "").slice(-10),
        address: fullAddressText,
        addressLabel: activeAddress.addressLabel || "Home",
        houseBuilding: activeAddress.houseBuilding.trim(),
        streetArea: activeAddress.streetArea.trim(),
        localityVillage: activeAddress.localityVillage.trim(),
        landmark: String(activeAddress.landmark || "").trim(),
        city: activeAddress.cityTown.trim(),
        district: activeAddress.district,
        state: activeAddress.state,
        pincode: activeAddress.pincode.trim(),
        latitude: hasActiveCoords ? Number(activeAddress.latitude) : null,
        longitude: hasActiveCoords ? Number(activeAddress.longitude) : null,
        formattedAddress: activeAddress.formattedAddress || fullAddressText,
        mapProvider: hasActiveCoords ? activeAddress.mapProvider || "openstreetmap" : null
      };

      const payloadItems = items.map((item) => ({
        id: item.id,
        catalogProductId: item.catalogProductId,
        designSnapshot: item.designSnapshot,
        customerCategory: item.designSnapshot?.customerCategory ?? item.customerCategory,
        fit: item.designSnapshot?.fit ?? item.fit,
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

      const payload = { customer: customerSnapshot, items: payloadItems, payment };
      const key = `sportify-pending-checkout-${user.id}`;
      const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(JSON.stringify(payload))
      );
      const fingerprint = Array.from(new Uint8Array(digest), (b) =>
        b.toString(16).padStart(2, "0")
      ).join("");
      let pending;
      try {
        pending = JSON.parse(sessionStorage.getItem(key));
      } catch {
        pending = null;
      }
      const requestId = pending?.fingerprint === fingerprint ? pending.id : crypto.randomUUID();
      sessionStorage.setItem(key, JSON.stringify({ id: requestId, fingerprint }));

      const data = await orderApi.placeOrder({ ...payload, requestId });
      if (!data?.order) throw new Error("Order confirmation missing. Please retry.");

      prependOrder(data.order);
      clearCart();
      sessionStorage.removeItem(key);
      showToast("Order placed successfully!", "success");
      navigate("/order-success", { state: { order: data.order } });
    } catch (err) {
      if (err.status === 409) {
        refreshCatalogue();
      }
      setError(err.message || "Could not place order. Please check your details and try again.");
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
            { label: "Checkout" }
          ]}
        />

        <span className="si-kicker">Express Delivery · INR Checkout</span>
        <h1>{t("checkout.title")}</h1>

        <form className="si-checkout-layout" onSubmit={handleSubmit}>
          <div className="si-checkout-main">
            {error && <div className="si-form-error" role="alert">{error}</div>}
            {!catalogueReady && (
              <div className="si-form-error" role="status">
                Checking latest product prices and availability...
              </div>
            )}
            {catalogueReady && hasUnavailableItems && (
              <div className="si-form-error" role="alert">
                One or more items in your cart are no longer available. Please review your cart.
              </div>
            )}
            {catalogueReady && hasPriceChanges && !hasUnavailableItems && (
              <div className="si-form-error" role="status">
                Prices have been updated from the live catalogue. Please review the new total below.
              </div>
            )}

            {/* Step 1: Delivery Address */}
            <section className="si-card si-checkout-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
                <h2 style={{ margin: 0, display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <MapPin size={19} />
                  1. Delivery Address
                </h2>
                {savedAddresses.length > 0 && !showNewForm && (
                  <button
                    type="button"
                    className="si-btn si-btn-outline si-btn-sm"
                    onClick={() => {
                      setEditingAddressId(null);
                      setAddressDraft(makeEmptyAddress(user));
                      setShowNewForm(true);
                    }}
                  >
                    <Plus size={14} /> Add New Address
                  </button>
                )}
              </div>

              <label style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14, fontSize: 13, fontWeight: 600 }}>
                Order Confirmation Email *
                <input
                  type="email"
                  className="si-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </label>

              {addressesLoading ? (
                <p style={{ color: "var(--ink-secondary)" }}>Loading saved addresses...</p>
              ) : !showNewForm && savedAddresses.length > 0 ? (
                <div className="dk-addr-grid">
                  {savedAddresses.map((addr) => {
                    const isSelected = addr.id === selectedAddressId;
                    return (
                      <div
                        key={addr.id}
                        role="radio"
                        tabIndex={0}
                        aria-checked={isSelected}
                        onClick={() => setSelectedAddressId(addr.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedAddressId(addr.id);
                          }
                        }}
                        className="si-card"
                        style={{
                          padding: 14,
                          cursor: "pointer",
                          borderColor: isSelected ? "#FFD629" : "var(--border-hairline)",
                          borderWidth: isSelected ? 2 : 1,
                          background: isSelected ? "var(--tricolour-saffron-soft)" : "var(--bg-surface)"
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                          <div style={{ display: "inline-flex", gap: 6 }}>
                            <span className="si-badge si-badge-neutral">{addr.addressLabel}</span>
                            {addr.isDefault && <span className="si-badge si-badge-success">Default</span>}
                          </div>
                          <button
                            type="button"
                            className="si-icon-btn"
                            aria-label="Edit address"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEditSaved(addr);
                            }}
                          >
                            <Edit3 size={13} />
                          </button>
                        </div>
                        <strong style={{ display: "block", fontSize: 14 }}>{addr.recipientName}</strong>
                        <span style={{ fontSize: 12.5, color: "var(--ink-secondary)" }}>+91 {addr.mobileNumber}</span>
                        <p style={{ margin: "6px 0 0", fontSize: 12.5, color: "var(--ink-secondary)", lineHeight: 1.45 }}>
                          {formatIndianAddressLine(addr)}
                        </p>
                        {addr.latitude !== null && addr.longitude !== null && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 6, fontSize: 11.5, fontWeight: 600, color: "var(--status-success)" }}>
                            <CheckCircle2 size={12} aria-hidden="true" /> Exact map pin attached
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <>
                  <AddressFormFields
                    value={addressDraft}
                    onChange={setAddressDraft}
                    showLabelPicker
                    showDefaultCheckbox={savedAddresses.length === 0}
                    idPrefix="co-addr"
                  />
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
                    <label className="dk-check-row">
                      <input
                        type="checkbox"
                        checked={saveToBook}
                        onChange={(e) => setSaveToBook(e.target.checked)}
                      />
                      <span>Save this address to my DISEK account</span>
                    </label>
                    {savedAddresses.length > 0 && (
                      <div style={{ display: "inline-flex", gap: 8 }}>
                        <button
                          type="button"
                          className="si-btn si-btn-outline si-btn-sm"
                          onClick={() => {
                            setShowNewForm(false);
                            setEditingAddressId(null);
                          }}
                        >
                          Use Saved Address
                        </button>
                        <button
                          type="button"
                          className="si-btn si-btn-navy si-btn-sm"
                          onClick={handleSaveAddressInline}
                        >
                          {editingAddressId ? "Save Changes" : "Save & Select"}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>

            {/* Step 2: Delivery Location Confirmation */}
            {activeAddress && activeAddress.pincode && (
              <section className="si-card si-checkout-card">
                <h2 style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <CheckCircle2 size={19} style={{ color: "var(--status-success)" }} />
                  2. Delivery Location Confirmation
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: hasActiveCoords ? "1fr 260px" : "1fr", gap: 16, alignItems: "start" }}>
                  <div style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--ink-secondary)" }}>
                    <strong style={{ color: "var(--ink-primary)", display: "block", fontSize: 15 }}>
                      {activeAddress.recipientName || user.name}
                    </strong>
                    <span>+91 {activeAddress.mobileNumber}</span>
                    <p style={{ margin: "6px 0" }}>{formatIndianAddressLine(activeAddress)}</p>
                    <p style={{ margin: 0, fontWeight: 600, color: hasActiveCoords ? "var(--status-success)" : "var(--ink-secondary)" }}>
                      {hasActiveCoords
                        ? "Map pin attached — coordinates will be saved immutably with this order."
                        : "Manual address only (no map pin attached)."}
                    </p>
                  </div>
                  {hasActiveCoords && (
                    <MiniLocationMap
                      latitude={activeAddress.latitude}
                      longitude={activeAddress.longitude}
                      height={150}
                    />
                  )}
                </div>
              </section>
            )}

            {/* Step 3: Payment Method */}
            <section className="si-card si-checkout-card">
              <h2>
                <CreditCard size={19} />
                3. {t("checkout.paymentTitle")}
              </h2>

              <div className="si-pay-options">
                <label className={`si-pay-card ${payment === "cod" ? "active" : ""}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={payment === "cod"}
                    onChange={() => setPayment("cod")}
                  />
                  <div>
                    <strong>{t("checkout.codTitle")}</strong>
                    <span>Pay in cash or UPI when your custom teamwear parcel arrives.</span>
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
                    <strong>{t("checkout.demoTitle")}</strong>
                    <span>Simulated online payment for testing order placement end-to-end. No card details collected.</span>
                  </div>
                </label>
              </div>
            </section>
          </div>

          <aside className="si-card si-checkout-summary">
            <h2>{t("checkout.orderSummary")}</h2>
            <div className="si-co-items tabular-nums">
              {items.map((item) => (
                <div key={item.id} className="si-co-item">
                  <div>
                    <strong>{item.productName}</strong>
                    <span>
                      {item.size} × {item.quantity}
                      {item.name ? ` · ${item.name}` : ""}
                      {item.number ? ` #${item.number}` : ""}
                    </span>
                  </div>
                  <strong>{formatINR(item.unitPrice * item.quantity)}</strong>
                </div>
              ))}
            </div>

            <div className="si-summary-row tabular-nums">
              <span>Subtotal</span>
              <strong>{formatINR(subtotal)}</strong>
            </div>
            <div className="si-summary-row tabular-nums">
              <span>Shipping</span>
              <strong>{shipping === 0 ? "FREE" : formatINR(shipping)}</strong>
            </div>
            <div className="si-summary-row si-summary-total tabular-nums">
              <span>Total Payable</span>
              <strong>{formatINR(total)}</strong>
            </div>

            <button
              type="submit"
              className="si-btn si-btn-primary si-btn-full"
              disabled={submitting || !catalogueReady || hasUnavailableItems}
            >
              <ShieldCheck size={16} />
              {submitting ? t("checkout.placingOrder") : `${t("checkout.placeOrder")} · ${formatINR(total)}`}
            </button>
            <p className="si-co-note">
              Your selected delivery address and map pin are saved as an immutable snapshot with this order.
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}
