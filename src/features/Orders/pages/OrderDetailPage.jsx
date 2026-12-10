import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CreditCard,
  FileDown,
  HelpCircle,
  MapPin,
  Package,
  RotateCcw,
  Share2,
  Star,
  Truck,
  User as UserIcon,
  XCircle
} from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { GarmentIllustration2D } from "../../Customizer";
import { ReviewModalForm } from "../../Reviews";
import { getCustomerCategoryMeta } from "../../../constants/customerCategories";
import { useAuth } from "../../../hooks";
import { orderApi } from "../../../services";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import { CancelOrderModal } from "../components/CancelOrderModal";
import { OrderTrackingTimeline } from "../components/OrderTrackingTimeline";
import { useOrderActions } from "../hooks/useOrderActions";
import {
  canCancelCustomerOrder,
  extractOrderBreakdown,
  formatSafePaymentSummary,
  normalizeOrderFilterKey
} from "../utils/orderLogic";
import "../styles/orders.css";

function formatDateTimeIN(dateInput) {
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

export function OrderDetailPage() {
  const { orderId } = useParams();
  const { user, upsertOrder } = useAuth();

  const [order, setOrder] = useState(null);
  const [trackingHistory, setTrackingHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [itemSideMap, setItemSideMap] = useState({});
  const [reviewTarget, setReviewTarget] = useState(null);

  const {
    busyActionId,
    cancelTargetOrder,
    isCancelling,
    setCancelTargetOrder,
    handleShareImage,
    handleDownloadPdf,
    handleReorder,
    handleConfirmCancel
  } = useOrderActions((updated) => {
    setOrder(updated);
    if (Array.isArray(updated?.statusHistory)) {
      setTrackingHistory(updated.statusHistory);
    }
  });

  useEffect(() => {
    if (!user || !orderId) {
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setLoading(true);
    setErrorMsg("");

    Promise.all([
      orderApi.getOrderById(orderId, controller.signal),
      orderApi.getOrderTracking(orderId, controller.signal).catch(() => null)
    ])
      .then(([orderRes, trackingRes]) => {
        if (controller.signal.aborted) return;
        const fetchedOrder = orderRes?.order || null;
        setOrder(fetchedOrder);
        if (fetchedOrder) {
          upsertOrder(fetchedOrder);
        }
        const historyList = Array.isArray(trackingRes?.history)
          ? trackingRes.history
          : Array.isArray(fetchedOrder?.statusHistory)
            ? fetchedOrder.statusHistory
            : null;
        setTrackingHistory(historyList);
      })
      .catch((err) => {
        if (controller.signal.aborted || err.name === "AbortError") return;
        setErrorMsg(err?.message || "Unable to load this order.");
        setOrder(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [orderId, user, upsertOrder]);

  if (!user) {
    return (
      <div className="si-orders-page">
        <div className="si-container si-orders-empty">
          <div className="si-card si-orders-gate-card">
            <span className="si-kicker">Order Details</span>
            <h1>Sign In Required</h1>
            <p>Sign in with your customer account to view private order and tracking details.</p>
            <Link
              to={`/login?redirect=${encodeURIComponent(`/orders/${orderId || ""}`)}`}
              className="si-btn si-btn-primary"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="si-orders-page">
        <div className="si-container">
          <div className="si-orders-skeleton-list" style={{ paddingTop: 28 }}>
            <div className="si-card si-order-skeleton-card">
              <div className="si-skeleton-line w-40" />
              <div className="si-skeleton-block" />
              <div className="si-skeleton-line w-70" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <div className="si-orders-page">
        <div className="si-container si-orders-empty">
          <div className="si-card si-orders-gate-card">
            <span className="si-kicker">Order Lookup</span>
            <h1>Order Unavailable</h1>
            <p>{errorMsg || "This order could not be found or belongs to another account."}</p>
            <Link to="/orders" className="si-btn si-btn-primary">
              <ArrowLeft size={15} />
              Back to My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const breakdown = extractOrderBreakdown(order);
  const payInfo = formatSafePaymentSummary(order);
  const statusKey = normalizeOrderFilterKey(order.status);
  const items = Array.isArray(order.items) ? order.items : [];
  const isCancellable = canCancelCustomerOrder(order);

  return (
    <div className="si-orders-page">
      <div className="si-container">
        <Breadcrumbs
          items={[{ label: "My Orders", to: "/orders" }, { label: `#${order.orderId}` }]}
        />

        {/* Top Order Header & Actions */}
        <div className="si-order-detail-head">
          <div>
            <Link to="/orders" className="si-order-back-link">
              <ArrowLeft size={14} />
              Back to My Orders
            </Link>
            <div className="si-order-detail-title-row">
              <h1>Order #{order.orderId}</h1>
              <span className={`si-order-status-text is-${statusKey}`}>
                {order.status || "Order Placed"}
              </span>
            </div>
            <p className="si-orders-subtitle">
              Placed {formatDateTimeIN(order.date)}
              {order.orderReference ? ` · Reference ${order.orderReference}` : ""}
              {` · Total ${formatINR(breakdown.total)}`}
            </p>
          </div>

          <div className="si-order-detail-actions">
            <button
              type="button"
              className="si-btn si-btn-outline si-btn-sm"
              onClick={() => handleShareImage(order)}
              disabled={busyActionId === `share:${order.orderId}`}
            >
              <Share2 size={14} />
              {busyActionId === `share:${order.orderId}` ? "Creating PNG..." : "Share Order Image"}
            </button>

            <button
              type="button"
              className="si-btn si-btn-primary si-btn-sm"
              onClick={() => handleDownloadPdf(order)}
              disabled={busyActionId === `pdf:${order.orderId}`}
            >
              <FileDown size={14} />
              {busyActionId === `pdf:${order.orderId}`
                ? "Generating PDF..."
                : "Download Order Proof"}
            </button>

            <button
              type="button"
              className="si-btn si-btn-outline si-btn-sm"
              onClick={() => handleReorder(order)}
              disabled={busyActionId === `reorder:${order.orderId}`}
            >
              <RotateCcw size={14} />
              {busyActionId === `reorder:${order.orderId}` ? "Checking Stock..." : "Reorder"}
            </button>

            <Link
              to={`/contact?orderId=${encodeURIComponent(order.orderId)}`}
              className="si-btn si-btn-ghost si-btn-sm"
            >
              <HelpCircle size={14} />
              Contact Support
            </Link>

            {isCancellable && (
              <button
                type="button"
                className="si-btn si-btn-danger-outline si-btn-sm"
                onClick={() => setCancelTargetOrder(order)}
              >
                <XCircle size={14} />
                Cancel Order
              </button>
            )}
          </div>
        </div>

        {/* Visual 9-Stage Order Tracking Timeline */}
        <section className="si-card si-order-detail-section">
          <div className="si-order-section-title">
            <Truck size={18} aria-hidden="true" />
            <h2>Order Progress &amp; Production Timeline</h2>
          </div>
          <OrderTrackingTimeline order={order} statusHistory={trackingHistory} />
        </section>

        {/* Sections A, C, D, E in balanced grid */}
        <div className="si-order-detail-grid">
          {/* A. Order Information */}
          <section className="si-card si-order-detail-section">
            <div className="si-order-section-title">
              <Package size={18} aria-hidden="true" />
              <h2>A. Order Information</h2>
            </div>
            <dl className="si-order-dl">
              <div>
                <dt>Order ID</dt>
                <dd className="si-mono">{order.orderId}</dd>
              </div>
              <div>
                <dt>Order Reference</dt>
                <dd className="si-mono">{order.orderReference || order.orderId}</dd>
              </div>
              <div>
                <dt>Order Date &amp; Time</dt>
                <dd className="tabular-nums">{formatDateTimeIN(order.date)}</dd>
              </div>
              <div>
                <dt>Order Status</dt>
                <dd>
                  <span className={`si-order-status-text is-${statusKey}`}>
                    {order.status || "Order Placed"}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Last Updated</dt>
                <dd className="tabular-nums">{formatDateTimeIN(order.updatedAt || order.date)}</dd>
              </div>
            </dl>
          </section>

          {/* C. Customer Information */}
          <section className="si-card si-order-detail-section">
            <div className="si-order-section-title">
              <UserIcon size={18} aria-hidden="true" />
              <h2>C. Customer Information</h2>
            </div>
            <dl className="si-order-dl">
              <div>
                <dt>Customer Name</dt>
                <dd>{order.customer?.fullName || user.fullName || "—"}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{order.customer?.email || user.email || "—"}</dd>
              </div>
              <div>
                <dt>Mobile Number</dt>
                <dd className="tabular-nums">
                  {order.customer?.phone ? `+91 ${order.customer.phone}` : "Not provided"}
                </dd>
              </div>
              <div>
                <dt>Delivery Address</dt>
                <dd>{order.customer?.address || "Not provided"}</dd>
              </div>
              <div>
                <dt>City / State / PIN</dt>
                <dd>
                  {[order.customer?.city, order.customer?.state, order.customer?.pincode]
                    .filter(Boolean)
                    .join(", ") || "—"}
                </dd>
              </div>
            </dl>
          </section>

          {/* D. Payment Information */}
          <section className="si-card si-order-detail-section">
            <div className="si-order-section-title">
              <CreditCard size={18} aria-hidden="true" />
              <h2>D. Payment Information</h2>
            </div>
            <dl className="si-order-dl">
              <div>
                <dt>Payment Method</dt>
                <dd>{payInfo.methodLabel}</dd>
              </div>
              <div>
                <dt>Payment Status</dt>
                <dd>{payInfo.paymentStatus}</dd>
              </div>
              <div>
                <dt>Transaction Reference</dt>
                <dd className="si-mono">{payInfo.transactionId}</dd>
              </div>
              <div>
                <dt>Payment Date</dt>
                <dd className="tabular-nums">
                  {payInfo.paymentDate ? formatDateTimeIN(payInfo.paymentDate) : "Not recorded"}
                </dd>
              </div>
            </dl>

            <div className="si-order-breakdown-box tabular-nums">
              <div>
                <span>Apparel Subtotal</span>
                <strong>{formatINR(breakdown.baseSubtotal)}</strong>
              </div>
              <div>
                <span>Customization Charges</span>
                <strong>{formatINR(breakdown.customizationCharges)}</strong>
              </div>
              <div>
                <span>Discount</span>
                <strong>
                  {breakdown.discount > 0 ? `- ${formatINR(breakdown.discount)}` : "₹0"}
                </strong>
              </div>
              <div>
                <span>Delivery Charges</span>
                <strong>
                  {breakdown.shipping === 0 ? "FREE" : formatINR(breakdown.shipping)}
                </strong>
              </div>
              <div className="si-order-breakdown-total">
                <span>Final Amount</span>
                <strong>{formatINR(breakdown.total)}</strong>
              </div>
            </div>
          </section>

          {/* E. Delivery Information */}
          <section className="si-card si-order-detail-section">
            <div className="si-order-section-title">
              <MapPin size={18} aria-hidden="true" />
              <h2>E. Delivery Information</h2>
            </div>
            <dl className="si-order-dl">
              <div>
                <dt>Delivery Status</dt>
                <dd>{order.status || "Order Placed"}</dd>
              </div>
              <div>
                <dt>Courier Partner</dt>
                <dd>{order.courierPartner || "Assigned at dispatch"}</dd>
              </div>
              <div>
                <dt>Tracking Number</dt>
                <dd className="si-mono">{order.trackingNumber || "Pending dispatch"}</dd>
              </div>
              <div>
                <dt>Expected Delivery Date</dt>
                <dd className="tabular-nums">
                  {order.expectedDeliveryDate ? formatDateIN(order.expectedDeliveryDate) : "TBD"}
                </dd>
              </div>
              {order.cancellationReason && (
                <div>
                  <dt>Cancellation Reason</dt>
                  <dd>{order.cancellationReason}</dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        {/* B. Product Information (Full Width with Front & Back preview per item) */}
        <section className="si-card si-order-detail-section">
          <div className="si-order-section-title">
            <Package size={18} aria-hidden="true" />
            <h2>B. Product &amp; Customization Information ({items.length})</h2>
          </div>

          <div className="si-order-detail-items">
            {items.map((item, idx) => {
              const side = itemSideMap[idx] || "front";
              const imgUrl = side === "back" ? item.backPreviewDataUrl : item.previewDataUrl;
              const qty = Math.max(1, Number(item.quantity) || 1);
              const lineTotal = (Number(item.unitPrice) || 0) * qty;

              return (
                <div key={`${order.orderId}-detail-item-${idx}`} className="si-order-detail-item">
                  <div className="si-order-visual-col">
                    <div className="si-order-preview-box">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={`${item.productName} ${side} view`}
                          className="si-order-preview-img"
                        />
                      ) : (
                        <GarmentIllustration2D
                          garmentType={item.garmentType || "jersey"}
                          customerCategory={item.customerCategory || "men"}
                          colour={item.colour || "#06038D"}
                          secondary={item.secondary || "#FF671F"}
                          accent={item.accent || "#046A38"}
                          sleeveStyle={item.sleeveStyle || "half"}
                          collarStyle={item.collarStyle || "round"}
                          pattern={item.pattern || "diagonal"}
                          name={
                            side === "back"
                              ? item.name || item.teamName || ""
                              : item.teamName || item.name || ""
                          }
                          number={item.number || ""}
                          side={side}
                          size={156}
                        />
                      )}
                    </div>
                    <div className="si-order-side-switch" role="group" aria-label="Item preview side">
                      <button
                        type="button"
                        className={`si-order-side-btn ${side === "front" ? "active" : ""}`}
                        onClick={() => setItemSideMap((prev) => ({ ...prev, [idx]: "front" }))}
                      >
                        Front
                      </button>
                      <button
                        type="button"
                        className={`si-order-side-btn ${side === "back" ? "active" : ""}`}
                        onClick={() => setItemSideMap((prev) => ({ ...prev, [idx]: "back" }))}
                      >
                        Back
                      </button>
                    </div>
                  </div>

                  <div className="si-order-detail-item-specs">
                    <div className="si-order-item-headline">
                      <div>
                        <span className="si-order-sport-kicker">
                          {item.sport || "Sportswear"} · {item.garmentType || "jersey"}
                        </span>
                        <h3>{item.productName}</h3>
                      </div>
                      <div className="si-order-detail-item-price tabular-nums">
                        <strong>{formatINR(lineTotal)}</strong>
                        <small>
                          {formatINR(item.unitPrice || 0)} × {qty}
                        </small>
                      </div>
                    </div>

                    <div className="si-order-spec-grid">
                      <div>
                        <span>Category, Size &amp; Quantity</span>
                        <strong className="tabular-nums">
                          {getCustomerCategoryMeta(item.customerCategory || "men").label} ·{" "}
                          {item.size || "M"} × {qty}
                        </strong>
                      </div>
                      <div>
                        <span>Colour Palette</span>
                        <strong className="si-order-colour-inline">
                          <i style={{ backgroundColor: item.colour || "#06038D" }} />
                          {item.colour || "#06038D"}
                          {item.secondary ? ` / ${item.secondary}` : ""}
                        </strong>
                      </div>
                      <div>
                        <span>Design Pattern &amp; Fabric</span>
                        <strong>
                          {item.pattern || "Solid"} · {item.fabric || "Standard"}
                        </strong>
                      </div>
                      <div>
                        <span>Team / Club Name</span>
                        <strong>{item.teamName || item.clubName || "—"}</strong>
                      </div>
                      <div>
                        <span>Player Name &amp; Number</span>
                        <strong>
                          {item.name || "—"} {item.number ? `#${item.number}` : ""}
                        </strong>
                      </div>
                      <div>
                        <span>Logos &amp; Saved Design Ref</span>
                        <strong>
                          {item.logoCount ? `${item.logoCount} logo(s)` : "No logos"}
                          {item.savedDesignId ? ` · ${item.savedDesignId}` : ""}
                        </strong>
                      </div>
                    </div>

                    {statusKey !== "cancelled" && item.catalogProductId && (
                      <div className="si-order-item-review-bar">
                        <button
                          type="button"
                          className="si-btn si-btn-outline si-btn-sm"
                          onClick={() =>
                            setReviewTarget({
                              productId: item.catalogProductId,
                              sportSlug: item.sportSlug || "cricket"
                            })
                          }
                        >
                          <Star size={14} />
                          Write Verified Review
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <CancelOrderModal
        order={cancelTargetOrder}
        isSubmitting={isCancelling}
        onClose={() => setCancelTargetOrder(null)}
        onConfirm={handleConfirmCancel}
      />

      <ReviewModalForm
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        lockProduct
        initialProductId={reviewTarget?.productId || ""}
        initialSportSlug={reviewTarget?.sportSlug || "cricket"}
      />
    </div>
  );
}
