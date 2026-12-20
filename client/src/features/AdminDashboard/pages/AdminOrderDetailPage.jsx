
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { formatDateIN } from "../../../utils/formatters";
import { useAdminData } from "../context/AdminDataContext";
import { BACKEND_LIVE_ORDER_STATUSES } from "../utils/adminLogic";
import { AdminOrderDetails } from "../components/AdminOrderDetails";
import "../styles/admin.css";

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    orders,
    loading,
    error,
    refreshDashboard,
    updatingOrderId,
    updateOrderStatus
  } = useAdminData();

  const order = orders.find(
    (o) => String(o.orderId) === id
  );

  if (loading && !order) {
    return (
      <div className="si-card si-admin-panel">
        <h2>Loading order details...</h2>
        <p>Please wait while we fetch the order.</p>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="si-card si-admin-panel">
        <h2>Unable to load order</h2>
        <p>{error}</p>

        <button
          type="button"
          className="si-btn si-btn-primary"
          onClick={() => refreshDashboard()}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="si-card si-admin-panel">
        <h1>Order Not Found</h1>
        <p>No backend order record matched {id}.</p>

        <Link
          to="/admin/orders"
          className="si-btn si-btn-primary si-btn-sm"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  const activeBackendStatus =
    order.status || "Order Placed";

  const handleStatusChange = async (status) => {
    if (
      updatingOrderId !== null ||
      loading ||
      status === activeBackendStatus
    ) {
      return;
    }

    await updateOrderStatus(order.orderId, status);
  };

  return (
    <div className="si-admin-stack">

      {/* Page heading */}
      <div className="si-admin-page-head">
        <div>
          <Link
            to="/admin/orders"
            className="cust-back-link"
            style={{ marginBottom: 8 }}
          >
            <ArrowLeft size={14} />
            Back to Order Queue
          </Link>

          <h1>Order #{order.orderId}</h1>

          <p>
            Placed on {formatDateIN(order.date)}
            {" | Status: "}
            <strong>{activeBackendStatus}</strong>
          </p>
        </div>

        {/* Status dropdown */}
        <div className="si-admin-row-actions">
          <select
            className="si-admin-select"
            value={activeBackendStatus}
            disabled={updatingOrderId !== null || loading}
            onChange={(e) =>
              handleStatusChange(e.target.value)
            }
            aria-label="Update order status"
          >
            {BACKEND_LIVE_ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error feedback */}
      {error && (
        <div className="si-form-error">
          <p>{error}</p>
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            disabled={loading || updatingOrderId !== null}
            onClick={() => refreshDashboard()}
          >
            Refresh Order
          </button>
        </div>
      )}

      {/* Production workflow */}
      <section className="si-card si-admin-panel">
        <h2 style={{ margin: "0 0 12px" }}>
          Order Fulfilment Workflow
        </h2>

        <p
          style={{
            color: "var(--ink-secondary)",
            marginBottom: 16
          }}
        >
          Order statuses are saved directly to the database.
        </p>

        <div className="si-admin-timeline">
          {BACKEND_LIVE_ORDER_STATUSES.map((stage) => (
            <button
              key={stage}
              type="button"
              className={`si-timeline-step ${
                activeBackendStatus === stage
                  ? "active"
                  : ""
              }`}
              disabled={
                updatingOrderId !== null ||
                loading ||
                activeBackendStatus === stage
              }
              aria-pressed={activeBackendStatus === stage}
              onClick={() => handleStatusChange(stage)}
            >
              <CheckCircle2 size={14} />
              <span>{stage}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Customer details, customized jersey previews,
          team roster and financial summary */}
      <AdminOrderDetails
        order={order}
        onClose={() => navigate("/admin/orders")}
      />

    </div>
  );
}
