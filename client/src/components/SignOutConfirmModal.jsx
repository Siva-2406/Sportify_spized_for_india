import { useEffect } from "react";
import { LogOut, Sparkles } from "lucide-react";
import "./feedback/feedback.css";

export function SignOutConfirmModal({ open, onCancel, onConfirm, busy = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onCancel?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="dk-feedback-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signout-confirm-title"
      onClick={() => !busy && onCancel?.()}
    >
      <div
        className="dk-celebrate-modal"
        style={{ width: "min(430px, 100%)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dk-celebrate-top-bar" aria-hidden="true" />
        <div className="dk-celebrate-body" style={{ padding: "28px 26px 26px" }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 4 }}>
            <span
              aria-hidden="true"
              style={{
                width: 26,
                height: 26,
                borderRadius: 7,
                background: "#101D35",
                color: "#FFD629",
                fontFamily: "var(--font-display)",
                fontSize: 14,
                fontWeight: 800,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              D
            </span>
            <strong style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 800, letterSpacing: "0.04em" }}>
              DISEK
            </strong>
          </div>

          <div className={`dk-logout-icon-wrap ${busy ? "is-leaving" : ""}`} aria-hidden="true">
            <LogOut size={26} />
          </div>

          <h2 id="signout-confirm-title">READY TO LEAVE?</h2>

          <p className="dk-celebrate-subtitle">
            Are you sure you want to log out of DISEK?
          </p>

          <p
            style={{
              margin: 0,
              padding: "9px 12px",
              borderRadius: 10,
              background: "var(--bg-subtle)",
              border: "1px solid var(--border-hairline)",
              color: "var(--ink-secondary)",
              fontSize: 12.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6
            }}
          >
            <Sparkles size={14} style={{ color: "#EAB900", flexShrink: 0 }} aria-hidden="true" />
            Your saved 3D designs &amp; orders stay safely stored.
          </p>

          <div className="dk-celebrate-actions">
            <button type="button" className="si-btn si-btn-outline" onClick={onCancel} disabled={busy}>
              CANCEL
            </button>
            <button type="button" className="si-btn si-btn-primary" onClick={onConfirm} disabled={busy}>
              {busy ? "LOGGING OUT..." : "YES, LOG OUT"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
