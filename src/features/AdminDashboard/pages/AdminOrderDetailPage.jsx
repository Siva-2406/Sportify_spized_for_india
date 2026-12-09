import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, MapPin, Package, Palette } from "lucide-react";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import { useAdminData } from "../context/AdminDataContext";
import {
  BACKEND_LIVE_ORDER_STATUSES,
  EXTENDED_ORDER_WORKFLOW_STAGES,
  mapWorkflowStageToBackendStatus
} from "../utils/adminLogic";

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const decodedId = decodeURIComponent(id || "");
  const { orders, updatingOrderId, updateOrderStatus } = useAdminData();
  const [selectedStage, setSelectedStage] = useState("");

  const order = orders.find((o) => String(o.orderId) === decodedId);

  if (!order) {
    return (
      <div className="si-card si-admin-panel">
        <h1 style={{ margin: "0 0 8px" }}>Order Not Found</h1>
        <p style={{ color: "var(--ink-secondary)", marginBottom: 16 }}>
          No backend order record matched <code>{decodedId}</code>.
        </p>
        <Link to="/admin/orders" className="si-btn si-btn-primary si-btn-sm">
          ← Back to Orders
        </Link>
      </div>
    );
  }

  const activeBackendStatus = order.status || "Order Placed";

  const handleApplyWorkflowStage = async (stage) => {
    setSelectedStage(stage);
    const mapped = mapWorkflowStageToBackendStatus(stage);
    await updateOrderStatus(order.orderId, mapped);
  };

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <Link to="/admin/orders" className="cust-back-link" style={{ marginBottom: 8 }}>
            <ArrowLeft size={14} />
            Back to Order Queue
          </Link>
          <h1>Order #{order.orderId}</h1>
          <p>
            Placed on {formatDateIN(order.date)} · Backend Status:{" "}
            <strong>{activeBackendStatus}</strong>
          </p>
        </div>

        <div className="si-admin-row-actions">
          <select
            className="si-admin-select"
            value={activeBackendStatus}
            disabled={updatingOrderId !== null}
            onChange={(e) => updateOrderStatus(order.orderId, e.target.value)}
            aria-label="Update backend order status"
          >
            {BACKEND_LIVE_ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="si-card si-admin-panel">
        <h2 style={{ margin: "0 0 12px" }}>9-Stage Production Workflow</h2>
        <p style={{ margin: "0 0 16px", fontSize: 13, color: "var(--ink-secondary)" }}>
          Selecting an extended production milestone maps cleanly to the nearest backend-persisted
          status (<code>Confirmed</code> / <code>In Production</code> / <code>Shipped</code> /{" "}
          <code>Delivered</code>). Adding dedicated MySQL ENUM values is listed in Settings → API
          Contracts.
        </p>
        <div className="si-admin-timeline">
          {EXTENDED_ORDER_WORKFLOW_STAGES.map((stage) => {
            const mapped = mapWorkflowStageToBackendStatus(stage);
            const isCurrent =
              selectedStage === stage || (!selectedStage && mapped === activeBackendStatus);
            return (
              <button
                key={stage}
                type="button"
                className={`si-timeline-step ${isCurrent ? "active" : ""}`}
                disabled={updatingOrderId !== null}
                onClick={() => handleApplyWorkflowStage(stage)}
              >
                <CheckCircle2 size={14} />
                <span>{stage}</span>
                <small>→ {mapped}</small>
              </button>
            );
          })}
        </div>
      </section>

      <div className="si-admin-two-col">
        <section className="si-card si-admin-panel">
          <h2 style={{ margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
            <MapPin size={18} />
            Customer &amp; Delivery Address
          </h2>
          <dl className="si-admin-dl">
            <div>
              <dt>Recipient</dt>
              <dd>{order.customer?.fullName || order.customerName}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{order.customerEmail}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{order.customer?.phone ? `+91 ${order.customer.phone}` : "Not supplied"}</dd>
            </div>
            <div>
              <dt>Shipping Address</dt>
              <dd>
                {order.customer?.address || "—"}, {order.customer?.city || "—"},{" "}
                {order.customer?.state || "—"} – {order.customer?.pincode || "—"}
              </dd>
            </div>
            <div>
              <dt>Payment</dt>
              <dd>
                {order.paymentStatus || "Pending"} ({order.payment || "cod"})
              </dd>
            </div>
          </dl>
        </section>

        <section className="si-card si-admin-panel">
          <h2 style={{ margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
            <Package size={18} />
            Financial Summary
          </h2>
          <dl className="si-admin-dl tabular-nums">
            <div>
              <dt>Line Items</dt>
              <dd>{order.items?.length || 0}</dd>
            </div>
            <div>
              <dt>Subtotal</dt>
              <dd>{formatINR(order.subtotal ?? order.total)}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{formatINR(order.shipping ?? 0)}</dd>
            </div>
            <div>
              <dt>Order Total (INR)</dt>
              <dd>
                <strong>{formatINR(order.total)}</strong>
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="si-card si-admin-panel">
        <h2 style={{ margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <Palette size={18} />
          Item &amp; Customization Specifications
        </h2>
        <div className="si-admin-mini-list">
          {(order.items || []).map((item, idx) => (
            <div key={`${order.orderId}-item-${idx}`} className="si-admin-order-spec">
              <div>
                <strong>
                  {item.productName} · Size {item.size || "M"} × {item.quantity}
                </strong>
                <small>
                  Pattern: {item.pattern || item.patternId || "default"} · Fabric:{" "}
                  {item.fabric || "Standard"} · Player: {item.name || "—"} #{item.number || "—"}
                </small>
                {item.colours && (
                  <div className="si-swatch-strip">
                    {Object.entries(item.colours)
                      .slice(0, 5)
                      .map(([zone, hex]) => (
                        <span key={zone} className="si-swatch-chip">
                          <i style={{ backgroundColor: String(hex) }} />
                          {zone}: {String(hex)}
                        </span>
                      ))}
                  </div>
                )}
              </div>
              <strong className="tabular-nums">
                {formatINR((item.unitPrice || 0) * (item.quantity || 1))}
              </strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
