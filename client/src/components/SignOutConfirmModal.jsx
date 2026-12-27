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
        background: "rgba(12, 20, 36, 0.68)",
        backdropFilter: "blur(4px)",
        display: "grid",
        placeItems: "center",
        padding: 16
      }}
      onClick={onCancel}
    >
      <div
        className="si-card"
        style={{
          position: "relative",
          width: "min(450px, 100%)",
          padding: 0,
          overflow: "hidden",
          borderRadius: "var(--radius-xl)"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ height: 4, background: "#FFD629" }} aria-hidden="true" />
        <div style={{ padding: "24px 26px 26px", display: "grid", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
              <span
                aria-hidden="true"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: "#101D35",
                  color: "#FFD629",
                  fontFamily: "var(--font-display)",
                  fontSize: 16,
                  fontWeight: 800,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                D
              </span>
              <strong style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 800, letterSpacing: "0.04em" }}>
                DISEK
              </strong>
            </div>
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                background: "var(--tricolour-saffron-soft)",
                color: "var(--ink-primary)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center"
              }}
              aria-hidden="true"
            >
              <LogOut size={17} />
            </span>
          </div>

          <h2 id="signout-confirm-title" style={{ margin: 0, fontSize: 21, fontWeight: 700, lineHeight: 1.25 }}>
            Sign out of your DISEK account?
          </h2>

          <p style={{ margin: 0, fontSize: 14, color: "var(--ink-secondary)", lineHeight: 1.55 }}>
            Your custom 3D sportswear designs, team rosters, and cart are safely stored. Sign back in anytime to continue building your team kit.
          </p>

          <p
            style={{
              margin: 0,
              padding: "10px 12px",
              borderRadius: 10,
              background: "var(--bg-subtle)",
              border: "1px solid var(--border-hairline)",
              color: "var(--ink-primary)",
              fontSize: 12.5,
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              gap: 8
            }}
          >
            <Sparkles size={14} style={{ color: "#EAB900", flexShrink: 0 }} aria-hidden="true" />
            More designs. More customization. Powered by DISEK.
          </p>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 4 }}>
            <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={onCancel} disabled={busy}>
              Stay Signed In
            </button>
            <button type="button" className="si-btn si-btn-primary si-btn-sm" onClick={onConfirm} disabled={busy}>
              {busy ? "Signing out..." : "Yes, Sign Out"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
