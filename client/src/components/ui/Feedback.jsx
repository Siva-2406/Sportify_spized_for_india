import { AlertTriangle, Inbox, Loader2 } from "lucide-react";

export function Skeleton({ height = 16, width = "100%", borderRadius, className = "" }) {
  return (
    <span
      className={`si-skeleton ${className}`.trim()}
      style={{ height, width, ...(borderRadius !== undefined ? { borderRadius } : {}) }}
      aria-hidden="true"
    />
  );
}

export function Spinner({ size = 20, label = "Loading..." }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }} role="status" aria-live="polite">
      <Loader2 size={size} className="si-spin" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function EmptyState({ icon: Icon = Inbox, title = "Nothing here yet", description, action }) {
  return (
    <div className="si-state-panel" role="status">
      <Icon size={28} aria-hidden="true" style={{ color: "var(--ink-muted)" }} />
      <h3 style={{ margin: 0, color: "var(--ink-primary)" }}>{title}</h3>
      {description && <p style={{ margin: 0, maxWidth: 420, fontSize: 14 }}>{description}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", message, onRetry }) {
  return (
    <div className="si-state-panel" role="alert" style={{ borderColor: "var(--status-error)" }}>
      <AlertTriangle size={28} aria-hidden="true" style={{ color: "var(--status-error)" }} />
      <h3 style={{ margin: 0, color: "var(--ink-primary)" }}>{title}</h3>
      {message && <p style={{ margin: 0, maxWidth: 440, fontSize: 14 }}>{message}</p>}
      {onRetry && (
        <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}
