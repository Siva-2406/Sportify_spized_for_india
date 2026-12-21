import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Package, ShoppingBag } from "lucide-react";
import { formatINR } from "../../../utils/formatters";
import "../styles/orders.css";

export function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;

  return (
    <div className="si-order-success-page">
      <div className="si-container">
        <div className="si-card si-success-card">
          <div className="tricolour-bar" style={{ borderRadius: 4, marginBottom: 24 }} />
          <CheckCircle2 size={48} className="si-success-icon" />
          <h1>Order Confirmed!</h1>
          <p>
            Thank you for ordering with DISEK – Spized for India. Your custom sportswear specifications have
            been recorded.
          </p>

          {order && (
            <div className="si-success-summary">
              <div>
                <span>Order ID</span>
                <strong>{order.orderId}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{order.status}</strong>
              </div>
              <div>
                <span>Total (INR)</span>
                <strong className="tabular-nums">{formatINR(order.total)}</strong>
              </div>
            </div>
          )}

          <div className="si-hero-actions" style={{ justifyContent: "center" }}>
            <Link to="/orders" className="si-btn si-btn-primary">
              <Package size={16} />
              View My Orders
            </Link>
            <Link to="/products" className="si-btn si-btn-outline">
              <ShoppingBag size={16} />
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
