import { Link } from "react-router-dom";
import {
  Box,
  Package,
  RefreshCw,
  Check,
  XCircle
} from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { useAuth } from "../../../hooks";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import "../styles/orders.css";
const ORDER_STAGES = [
  "Order Placed",
  "Confirmed",
  "In Production",
  "Shipped",
  "Delivered"
];

function OrderTracking({ status }) {
  if (status === "Cancelled") {
    return (
      <div className="si-tracking-cancelled">
        <XCircle size={20} />
        <div>
          <strong>Order Cancelled</strong>
          <p>This order is no longer being processed.</p>
        </div>
      </div>
    );
  }

  const currentIndex = ORDER_STAGES.indexOf(status);

  if (currentIndex === -1) {
    return null;
  }

  return (
    <div className="si-order-tracking">
      <h4>Track Your Order</h4>

      <ol className="si-tracking-timeline">
        {ORDER_STAGES.map((stage, index) => {
          const completed =
            index < currentIndex || status === "Delivered";

          const active =
            index === currentIndex && !completed;

          return (
            <li
              key={stage}
              className={`si-tracking-step ${completed
                  ? "completed"
                  : active
                    ? "active"
                    : "upcoming"
                }`}
              aria-current={index === currentIndex ? "step" : undefined}
            >
              <div className="si-tracking-dot">
                {completed ? <Check size={16} /> : index + 1}
              </div>

              <span>{stage}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
export function OrderHistoryPage() {
  const { user, orders, ordersLoading, refreshOrders } = useAuth();

  if (!user) {
    return (
      <div className="si-container si-orders-empty">
        <h1>Sign In to View Orders</h1>
        <p>Sign in with your DISEK – Spized for India account to track your custom sportswear orders.</p>
        <Link to="/login?redirect=/orders" className="si-btn si-btn-primary">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="si-orders-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "My Orders" }]} />

        <div className="si-orders-head">
          <div>
            <span className="si-kicker">Order Tracking</span>
            <h1>My Orders ({orders.length})</h1>
          </div>
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={() => refreshOrders()}
            disabled={ordersLoading}
          >
            <RefreshCw size={14} />
            {ordersLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {ordersLoading && orders.length === 0 ? (
          <div className="si-card si-empty-box">Loading your orders...</div>
        ) : orders.length === 0 ? (
          <div className="si-card si-empty-box">
            <Package size={36} style={{ color: "var(--tricolour-saffron)", marginBottom: 10 }} />
            <h3>No orders yet</h3>
            <p>Customize a jersey in 3D and place your first order to track production here.</p>
            <Link to="/customize/cricket" className="si-btn si-btn-primary">
              <Box size={16} />
              Launch 3D Studio
            </Link>
          </div>
        ) : (
          <div className="si-orders-list">
            {orders.map((order) => (
              <article key={order.orderId} className="si-card si-order-card">
                <div className="si-order-top">
                  <div>
                    <span className="si-order-id">Order #{order.orderId}</span>
                    <small>{formatDateIN(order.date)}</small>
                  </div>
                  <div className="si-order-status-group">
                    <span className="si-status-label">{order.status || "Order Placed"}</span>
                    <strong className="tabular-nums">{formatINR(order.total)}</strong>
                  </div>
                </div>
                <OrderTracking status={order.status} />
                <div className="si-order-items">
                  {(order.items || []).map((item, idx) => (
                    <div key={`${order.orderId}-${idx}`} className="si-order-item-row">
                      <span>
                        <strong>{item.productName}</strong> · Size {item.size || "M"} × {item.quantity}
                        {item.name ? ` · ${item.name}` : ""}
                        {item.number ? ` #${item.number}` : ""}
                      </span>
                      <span className="tabular-nums">
                        {formatINR((item.unitPrice || 0) * (item.quantity || 1))}
                      </span>
                    </div>
                  ))}
                </div>

                {order.customer && (
                  <div className="si-order-foot">
                    <span>
                      Deliver to: {order.customer.fullName}, {order.customer.city},{" "}
                      {order.customer.state} – {order.customer.pincode}
                    </span>
                    <span>Payment: {order.paymentStatus || order.payment}</span>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
