import { useState } from "react";
import { Check, Crown, ShieldCheck, X } from "lucide-react";
import { subscriptionApi } from "../services";
import { useToast } from "../hooks";

const BENEFITS = [
  "Create and manage sports teams.",
  "Customize uniforms for every team member.",
  "Upload player lists using CSV.",
  "Access advanced 3D customization.",
  "Unlock premium sportswear designs.",
  "Generate bulk order quotations.",
  "Manage team orders in one place."
];

export function TeamProPaywallModal({
  open,
  plan = { priceInr: 10, durationDays: 30, name: "Sportify Team Pro" },
  paymentProviders = {},
  onClose,
  onActivated
}) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  if (!open) return null;

  const priceLabel = `₹${Number(plan?.priceInr || 10)} / ${Number(plan?.durationDays || 30)} Days`;

  const handleSubscribe = async () => {
    setBusy(true);
    setStatusMessage("");
    try {
      const provider = paymentProviders?.razorpayEnabled
        ? "razorpay"
        : paymentProviders?.devTestEnabled
          ? "test_only"
          : "razorpay";

      const order = await subscriptionApi.createOrder(provider);

      if (order.provider === "test_only" && order.status === "active") {
        showToast("Team Pro activated (TEST ONLY dev mode).", "success");
        onActivated?.();
        return;
      }

      if (order.provider === "razorpay" && order.providerOrderId && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amountPaise,
          currency: order.currency,
          name: "Sportify Team Pro",
          description: `One-time ${plan?.durationDays || 30}-day Team Builder access`,
          order_id: order.providerOrderId,
          handler: async (response) => {
            try {
              await subscriptionApi.verifyRazorpay(response);
              showToast("Subscription activated!", "success");
              onActivated?.();
            } catch (err) {
              setStatusMessage(err.message || "Payment verification failed.");
            }
          }
        });
        rzp.open();
      } else {
        setStatusMessage(
          "Payment order created. Configure Razorpay Checkout script/keys in production to complete online payment."
        );
      }
    } catch (err) {
      setStatusMessage(
        err.message ||
          "Razorpay is not configured on the server yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Railway."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-pro-modal-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--z-modal, 500)",
        background: "rgba(15, 23, 42, 0.62)",
        display: "grid",
        placeItems: "center",
        padding: 16
      }}
      onClick={onClose}
    >
      <div
        className="si-card"
        style={{ width: "min(500px, 100%)", padding: 26, display: "grid", gap: 14, position: "relative" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close popup"
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "var(--ink-muted)"
          }}
        >
          <X size={20} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Crown size={24} style={{ color: "var(--tricolour-saffron)" }} aria-hidden="true" />
          <h2 id="team-pro-modal-title" style={{ margin: 0, fontSize: 22 }}>
            Unlock Sportify Team Pro
          </h2>
        </div>

        <p style={{ margin: 0, fontSize: 14, color: "var(--ink-secondary)", lineHeight: 1.55 }}>
          Take your team&apos;s sportswear customization to the next level. Subscribe to access Team Builder, Bulk Orders and premium customization features.
        </p>

        <div
          style={{
            padding: "12px 16px",
            borderRadius: 10,
            background: "var(--tricolour-saffron-soft)",
            border: "1px solid var(--tricolour-saffron)",
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 8,
            flexWrap: "wrap"
          }}
        >
          <strong style={{ fontSize: 22, color: "var(--ink-primary)" }}>{priceLabel}</strong>
          <span style={{ fontSize: 12, color: "var(--ink-secondary)" }}>
            One-time payment · Manual renewal
          </span>
        </div>

        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 7, fontSize: 13.5 }}>
          {BENEFITS.map((b) => (
            <li key={b} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Check size={15} style={{ color: "var(--tricolour-green)", flexShrink: 0 }} aria-hidden="true" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <p style={{ margin: 0, fontSize: 12, color: "var(--ink-muted)", display: "flex", gap: 6, alignItems: "flex-start" }}>
          <ShieldCheck size={14} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
          <span>
            This subscription unlocks platform tools only. Actual garment manufacturing, shipping, and delivery are billed separately during order checkout. No automatic charges.
          </span>
        </p>

        {statusMessage && (
          <div
            role="status"
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              background: "var(--status-warning-soft)",
              color: "var(--status-warning)",
              fontSize: 12.5
            }}
          >
            {statusMessage}
          </div>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
          <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={onClose} disabled={busy}>
            Maybe Later
          </button>
          <button type="button" className="si-btn si-btn-primary" onClick={handleSubscribe} disabled={busy}>
            {busy ? "Processing..." : `Subscribe Now – ₹${Number(plan?.priceInr || 10)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
