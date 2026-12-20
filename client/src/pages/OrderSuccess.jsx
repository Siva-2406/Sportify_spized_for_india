
import {
  CheckCircle,
  Package,
  ShoppingBag,
  ArrowRight
} from "lucide-react";

export default function OrderSuccess({
  order,
  onContinue,
  onViewOrders
}) {
  return (
    <section className="success-page">

      <div className="success-card">

        <div className="success-icon">
          <CheckCircle size={80} />
        </div>

        <span className="section-label">
          THANK YOU FOR SHOPPING
        </span>

        <h1>ORDER PLACED!</h1>

        <p className="success-message">
          Your customised jerseys have been
          successfully ordered.
        </p>

        <div className="success-details">

          <div className="summary-row">
            <span>Order ID</span>
            <strong>{order.orderId}</strong>
          </div>

          <div className="summary-row">
            <span>Customer</span>
            <strong>
              {order.customer.fullName}
            </strong>
          </div>

          <div className="summary-row">
            <span>Total Jerseys</span>
            <strong>
              {order.items.reduce(
                (sum, item) => sum + item.quantity,
                0
              )}
            </strong>
          </div>

          <div className="summary-row">
            <span>Payment Method</span>
            <strong>
              {order.payment === "cod"
                ? "Cash on Delivery"
                : "Demo Online Payment"}
            </strong>
          </div>

          <div className="summary-row">
            <span>Payment Status</span>
            <strong>{order.paymentStatus}</strong>
          </div>

          <div className="summary-row">
            <span>Order Status</span>
            <strong className="order-status">
              {order.status}
            </strong>
          </div>

          <div className="summary-row summary-total">
            <strong>Total Amount</strong>
            <strong>
              ₹{order.total.toLocaleString("en-IN")}
            </strong>
          </div>

        </div>

        <div className="success-notice">
          <Package size={22} />
          <p>
            This is a demo order.
            No actual payment or shipment
            will take place.
          </p>
        </div>

        <div className="success-actions">

          <button
            className="add-cart-btn"
            onClick={onViewOrders}
          >
            <Package size={20} />
            View My Orders
            <ArrowRight size={20} />
          </button>

          <button
            className="secondary-btn"
            onClick={onContinue}
          >
            <ShoppingBag size={20} />
            Continue Shopping
          </button>

        </div>

      </div>

    </section>
  );
}
