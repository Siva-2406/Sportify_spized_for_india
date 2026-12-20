import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  ChevronUp,
  Eye,
  FileDown,
  HelpCircle,
  MapPin,
  RotateCcw,
  Share2,
  Star,
  XCircle
} from "lucide-react";
import { GarmentIllustration2D } from "../../Customizer";
import { getCustomerCategoryMeta } from "../../../constants/customerCategories";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import { orderApi } from "../../../services";
import {
  canCancelCustomerOrder,
  extractOrderBreakdown,
  formatSafePaymentSummary,
  normalizeOrderFilterKey
} from "../utils/orderLogic";
import { OrderTrackingTimeline } from "./OrderTrackingTimeline";

function formatOrderTimestamp(dateInput) {
  if (!dateInput) return "—";
  try {
    return new Date(dateInput).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return formatDateIN(dateInput);
  }
}

export function OrderCard({
  order,
  onShareImage,
  onDownloadPdf,
  onReorder,
  onRequestCancel,
  onWriteReview,
  busyActionId
}) {
  const [previewSide, setPreviewSide] = useState("front");
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [trackingHistory, setTrackingHistory] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  const items = Array.isArray(order.items) ? order.items : [];
  const primaryItem = items[0] || {};
  const extraItemsCount = Math.max(0, items.length - 1);
  const breakdown = extractOrderBreakdown(order);
  const payInfo = formatSafePaymentSummary(order);
  const statusKey = normalizeOrderFilterKey(order.status);
  const isCancellable = canCancelCustomerOrder(order);

  const activePreviewUrl =
    previewSide === "back" ? primaryItem.backPreviewDataUrl : primaryItem.previewDataUrl;

  const handleToggleTracking = async () => {
    const nextState = !trackingOpen;
    setTrackingOpen(nextState);
    if (nextState && !trackingHistory) {
      setTrackingLoading(true);
      try {
        const res = await orderApi.getOrderTracking(order.orderId);
        const list = Array.isArray(res?.history)
          ? res.history
          : Array.isArray(res?.statusHistory)
            ? res.statusHistory
            : null;
        if (list) {
          setTrackingHistory(list);
        }
      } catch {
        // Fallback to order.statusHistory already present
      } finally {
        setTrackingLoading(false);
      }
    }
  };

  const isSharing = busyActionId === `share:${order.orderId}`;
  const isPdfLoading = busyActionId === `pdf:${order.orderId}`;
  const isReordering = busyActionId === `reorder:${order.orderId}`;

  return (
    <article className="si-card si-order-card-v2">
      {/* Header Row */}
      <div className="si-order-card-head">
        <div className="si-order-id-block">
          <div className="si-order-id-line">
            <Link to={`/orders/${order.orderId}`} className="si-order-id-link">
              #{order.orderId}
            </Link>
            {order.orderReference && order.orderReference !== order.orderId && (
              <span className="si-order-ref-text">Ref: {order.orderReference}</span>
            )}
          </div>
          <div className="si-order-meta-line">
            <span>Placed {formatOrderTimestamp(order.date)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {items.length} {items.length === 1 ? "item" : "items"}
            </span>
            {order.expectedDeliveryDate && statusKey !== "cancelled" && (
              <>
                <span aria-hidden="true">·</span>
                <span>Est. Delivery {formatDateIN(order.expectedDeliveryDate)}</span>
              </>
            )}
          </div>
        </div>

        <div className="si-order-status-total">
          <span className={`si-order-status-text is-${statusKey}`}>
            {order.status || "Order Placed"}
          </span>
          <strong className="si-order-total-amount tabular-nums">
            {formatINR(breakdown.total)}
          </strong>
        </div>
      </div>

      {/* Main Content Split: Visual Kit Preview + Specs & Price */}
      <div className="si-order-card-body">
        <div className="si-order-visual-col">
          <div className="si-order-preview-box">
            {activePreviewUrl ? (
              <img
                src={activePreviewUrl}
                alt={`${primaryItem.productName || "Custom kit"} ${previewSide} design`}
                className="si-order-preview-img"
              />
            ) : (
              <GarmentIllustration2D
                garmentType={primaryItem.garmentType || "jersey"}
                customerCategory={primaryItem.customerCategory || "men"}
                colour={primaryItem.colour || "#06038D"}
                secondary={primaryItem.secondary || "#FF671F"}
                accent={primaryItem.accent || "#046A38"}
                sleeveStyle={primaryItem.sleeveStyle || "half"}
                collarStyle={primaryItem.collarStyle || "round"}
                pattern={primaryItem.pattern || "diagonal"}
                name={
                  previewSide === "back"
                    ? primaryItem.name || primaryItem.teamName || ""
                    : primaryItem.teamName || primaryItem.name || ""
                }
                number={primaryItem.number || ""}
                side={previewSide}
                size={152}
              />
            )}
          </div>

          <div className="si-order-side-switch" role="group" aria-label="Preview side">
            <button
              type="button"
              className={`si-order-side-btn ${previewSide === "front" ? "active" : ""}`}
              onClick={() => setPreviewSide("front")}
            >
              Front
            </button>
            <button
              type="button"
              className={`si-order-side-btn ${previewSide === "back" ? "active" : ""}`}
              onClick={() => setPreviewSide("back")}
            >
              Back
            </button>
          </div>
        </div>

        <div className="si-order-details-col">
          <div className="si-order-item-headline">
            <div>
              <span className="si-order-sport-kicker">
                {primaryItem.sport || "Custom Sportswear"}
                {extraItemsCount > 0 ? ` · +${extraItemsCount} more` : ""}
              </span>
              <h3>{primaryItem.productName || "Custom Sportswear Kit"}</h3>
            </div>
            <div className="si-order-swatch-group" aria-label="Selected kit colours">
              <span
                className="si-order-colour-dot"
                style={{ backgroundColor: primaryItem.colour || "#06038D" }}
                title={`Primary: ${primaryItem.colour || "#06038D"}`}
              />
              {primaryItem.secondary && (
                <span
                  className="si-order-colour-dot"
                  style={{ backgroundColor: primaryItem.secondary }}
                  title={`Secondary: ${primaryItem.secondary}`}
                />
              )}
              {primaryItem.accent && (
                <span
                  className="si-order-colour-dot"
                  style={{ backgroundColor: primaryItem.accent }}
                  title={`Accent: ${primaryItem.accent}`}
                />
              )}
            </div>
          </div>

          <div className="si-order-spec-grid">
            <div>
              <span>Category, Size &amp; Qty</span>
              <strong className="tabular-nums">
                {getCustomerCategoryMeta(primaryItem.customerCategory || "men").shortLabel} ·{" "}
                {primaryItem.size || "M"} × {primaryItem.quantity || 1}
              </strong>
            </div>
            <div>
              <span>Pattern &amp; Fabric</span>
              <strong>
                {primaryItem.pattern || "Custom"} / {primaryItem.fabric || "Standard"}
              </strong>
            </div>
            <div>
              <span>Team / Player</span>
              <strong>
                {[
                  primaryItem.teamName ? primaryItem.teamName : null,
                  primaryItem.name ? primaryItem.name : null,
                  primaryItem.number ? `#${primaryItem.number}` : null
                ]
                  .filter(Boolean)
                  .join(" · ") || "Standard kit"}
              </strong>
            </div>
            <div>
              <span>Logos &amp; Design Ref</span>
              <strong>
                {primaryItem.logoCount ? `${primaryItem.logoCount} logo(s)` : "No custom logo"}
                {primaryItem.savedDesignId ? ` · ${primaryItem.savedDesignId}` : ""}
              </strong>
            </div>
          </div>

          {items.length > 1 && (
            <div className="si-order-extra-items">
              {items.slice(1).map((item, idx) => (
                <div key={`${order.orderId}-extra-${idx}`} className="si-order-extra-row">
                  <span>
                    + {item.productName} ({item.sport || "Sportswear"}) · Size {item.size || "M"} ×{" "}
                    {item.quantity || 1}
                    {item.name ? ` · ${item.name}` : ""}
                    {item.number ? ` #${item.number}` : ""}
                  </span>
                  <span className="tabular-nums">
                    {formatINR((item.unitPrice || 0) * (item.quantity || 1))}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Price & Payment Strip */}
          <div className="si-order-price-strip">
            <div className="si-order-price-items tabular-nums">
              <span>Apparel {formatINR(breakdown.baseSubtotal)}</span>
              {breakdown.customizationCharges > 0 && (
                <span>Customization {formatINR(breakdown.customizationCharges)}</span>
              )}
              <span>
                Delivery {breakdown.shipping === 0 ? "FREE" : formatINR(breakdown.shipping)}
              </span>
              {breakdown.discount > 0 && <span>Discount -{formatINR(breakdown.discount)}</span>}
            </div>
            <div className="si-order-payment-summary">
              <span>
                {payInfo.methodLabel} · <strong>{payInfo.paymentStatus}</strong>
              </span>
            </div>
          </div>

          {order.customer?.city && (
            <div className="si-order-delivery-note">
              <MapPin size={14} aria-hidden="true" />
              <span>
                Delivering to {order.customer.fullName}, {order.customer.city},{" "}
                {order.customer.state} – {order.customer.pincode}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons Row */}
      <div className="si-order-card-actions">
        <Link to={`/orders/${order.orderId}`} className="si-btn si-btn-primary si-btn-sm">
          <Eye size={14} />
          View Details
        </Link>

        <button
          type="button"
          className="si-btn si-btn-outline si-btn-sm"
          onClick={handleToggleTracking}
          aria-expanded={trackingOpen}
        >
          {trackingOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {trackingOpen ? "Hide Tracking" : "Track Order"}
        </button>

        <button
          type="button"
          className="si-btn si-btn-outline si-btn-sm"
          onClick={() => onShareImage(order)}
          disabled={isSharing}
        >
          <Share2 size={14} />
          {isSharing ? "Creating PNG..." : "Share Order Image"}
        </button>

        <button
          type="button"
          className="si-btn si-btn-outline si-btn-sm"
          onClick={() => onDownloadPdf(order)}
          disabled={isPdfLoading}
        >
          <FileDown size={14} />
          {isPdfLoading ? "Generating PDF..." : "Download Order Proof"}
        </button>

        <button
          type="button"
          className="si-btn si-btn-outline si-btn-sm"
          onClick={() => onReorder(order)}
          disabled={isReordering}
        >
          <RotateCcw size={14} />
          {isReordering ? "Checking Stock..." : "Reorder"}
        </button>

        <Link
          to={`/contact?orderId=${encodeURIComponent(order.orderId)}`}
          className="si-btn si-btn-ghost si-btn-sm"
        >
          <HelpCircle size={14} />
          Contact Support
        </Link>

        {onWriteReview && statusKey !== "cancelled" && primaryItem.catalogProductId && (
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={() =>
              onWriteReview({
                productId: primaryItem.catalogProductId,
                sportSlug: primaryItem.sportSlug || "cricket"
              })
            }
          >
            <Star size={14} />
            Write Review
          </button>
        )}

        {isCancellable && (
          <button
            type="button"
            className="si-btn si-btn-danger-outline si-btn-sm"
            onClick={() => onRequestCancel(order)}
          >
            <XCircle size={14} />
            Cancel Order
          </button>
        )}
      </div>

      {/* Expandable 9-Stage Tracking Drawer */}
      {trackingOpen && (
        <div className="si-order-tracking-drawer">
          {trackingLoading && !trackingHistory ? (
            <div className="si-order-tracking-loading">Loading latest production stages...</div>
          ) : (
            <OrderTrackingTimeline order={order} statusHistory={trackingHistory} compact />
          )}
        </div>
      )}
    </article>
  );
}
