import { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";

const QUICK_REASONS = [
  "Need to change jersey size or player number",
  "Ordered by mistake / duplicate order",
  "Changing delivery address",
  "Team tournament postponed"
];

export function CancelOrderModal({ order, isSubmitting, onClose, onConfirm }) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!order) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [order, isSubmitting, onClose]);

  if (!order) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(order, reason.trim() || "Cancelled by customer");
  };

  return (
    <div
      className="si-order-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        className="si-card si-order-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-order-title"
      >
        <div className="si-order-modal-head">
          <div className="si-order-modal-title-wrap">
            <AlertTriangle size={20} className="si-order-modal-warn-icon" aria-hidden="true" />
            <div>
              <h2 id="cancel-order-title">Cancel Order #{order.orderId}</h2>
              <p>Only orders not yet in production can be cancelled directly.</p>
            </div>
          </div>
          <button
            type="button"
            className="si-order-modal-close"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="si-order-modal-body">
          <div className="si-cancel-reason-chips" role="group" aria-label="Common reasons">
            {QUICK_REASONS.map((preset) => (
              <button
                key={preset}
                type="button"
                className={`si-cancel-preset-btn ${reason === preset ? "active" : ""}`}
                onClick={() => setReason(preset)}
              >
                {preset}
              </button>
            ))}
          </div>

          <label htmlFor="cancel-reason-input" className="si-cancel-label">
            Reason for cancellation (optional)
          </label>
          <textarea
            id="cancel-reason-input"
            rows={3}
            maxLength={240}
            className="si-cancel-textarea"
            placeholder="Share why you are cancelling this order..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={isSubmitting}
          />

          <div className="si-order-modal-actions">
            <button
              type="button"
              className="si-btn si-btn-outline si-btn-sm"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Keep Order
            </button>
            <button
              type="submit"
              className="si-btn si-btn-danger si-btn-sm"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Cancelling..." : "Confirm Cancellation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
