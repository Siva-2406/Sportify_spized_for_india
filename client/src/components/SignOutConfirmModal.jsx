import { LogOut, Sparkles } from "lucide-react";

export function SignOutConfirmModal({ open, onCancel, onConfirm, busy = false }) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="signout-confirm-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--z-modal, 500)",
        background: "rgba(15, 23, 42, 0.58)",
        display: "grid",
        placeItems: "center",
        padding: 16
      }}
      onClick={onCancel}
    >
      <div
        className="si-card"
        style={{ width: "min(440px, 100%)", padding: 24, display: "grid", gap: 14 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LogOut size={22} style={{ color: "var(--tricolour-saffron-btn)" }} aria-hidden="true" />
          <h2 id="signout-confirm-title" style={{ margin: 0, fontSize: 20 }}>
            Are you sure you want to sign out?
          </h2>
        </div>
        <p style={{ margin: 0, fontSize: 14, color: "var(--ink-secondary)", lineHeight: 1.55 }}>
          Your sportswear designs and customization work are waiting for you. Sign in again to continue creating your perfect team uniform.
        </p>
        <p
          style={{
            margin: 0,
            padding: "8px 12px",
            borderRadius: 8,
            background: "var(--brand-blue-soft)",
            color: "var(--ink-primary)",
            fontSize: 12.5,
            display: "flex",
            alignItems: "center",
            gap: 6
          }}
        >
          <Sparkles size={14} style={{ color: "var(--tricolour-chakra)", flexShrink: 0 }} aria-hidden="true" />
          More designs. More customization. More possibilities with Sportify Team Pro.
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
          <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={onCancel} disabled={busy}>
            Stay Signed In
          </button>
          <button type="button" className="si-btn si-btn-primary si-btn-sm" onClick={onConfirm} disabled={busy}>
            {busy ? "Signing out..." : "Yes, Sign Out"}
          </button>
        </div>
      </div>
    </div>
  );
}
