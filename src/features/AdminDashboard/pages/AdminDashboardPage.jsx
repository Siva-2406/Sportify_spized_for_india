import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Clock,
  IndianRupee,
  Package,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Users
} from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { useAuth, useToast } from "../../../hooks";
import { adminApi } from "../../../services";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import "../styles/admin.css";

const ORDER_STATUSES = [
  "Order Placed",
  "Confirmed",
  "In Production",
  "Shipped",
  "Delivered",
  "Cancelled"
];

export function AdminDashboardPage() {
  const { user, authLoading } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  const isAdmin = user?.role === "admin";

  const fetchDashboard = useCallback(async (signal) => {
    try {
      const data = await adminApi.getDashboard(signal);
      if (!signal?.aborted) {
        setStats(data.stats);
        setOrders(data.orders || []);
        setError("");
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Could not load admin dashboard.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return undefined;
    const controller = new AbortController();
    fetchDashboard(controller.signal);
    return () => controller.abort();
  }, [isAdmin, fetchDashboard]);

  const handleRefresh = async () => {
    setLoading(true);
    await fetchDashboard();
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      await adminApi.updateOrderStatus(orderId, nextStatus);
      showToast(`Order ${orderId} updated to ${nextStatus}`, "success");
      await fetchDashboard();
    } catch (err) {
      setError(err.message || "Could not update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus = statusFilter === "All" || order.status === statusFilter;
      const matchesSearch = `${order.orderId} ${order.customerName} ${order.customerEmail}`
        .toLowerCase()
        .includes(search.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  if (authLoading) {
    return <div className="si-container si-orders-empty">Checking admin permissions...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="si-container si-orders-empty">
        <ShieldAlert size={40} style={{ color: "var(--status-error)", marginBottom: 12 }} />
        <h1>Admin Access Required</h1>
        <p>
          This page is restricted to Sportify India administrator accounts (`role: "admin"`).
        </p>
        <div className="si-hero-actions" style={{ justifyContent: "center" }}>
          <Link to="/login?redirect=/admin" className="si-btn si-btn-primary">
            Sign In as Admin
          </Link>
          <Link to="/" className="si-btn si-btn-outline">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="si-admin-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "Admin Dashboard" }]} />

        <div className="si-admin-head">
          <div>
            <span className="si-kicker">Role-Protected Operations Console</span>
            <h1>Sportify India Admin Dashboard</h1>
            <p>Live orders and customer metrics synced from `/api/admin/dashboard`.</p>
          </div>
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={handleRefresh}
            disabled={loading || updatingId !== null}
          >
            <RefreshCw size={15} />
            {loading ? "Loading..." : "Refresh Data"}
          </button>
        </div>

        {error && <div className="si-form-error" style={{ marginBottom: 18 }}>{error}</div>}

        {stats && (
          <div className="si-admin-kpis tabular-nums">
            <div className="si-card si-admin-kpi">
              <ShoppingBag size={20} />
              <span>Total Orders</span>
              <strong>{stats.totalOrders ?? 0}</strong>
            </div>
            <div className="si-card si-admin-kpi">
              <Users size={20} />
              <span>Registered Customers</span>
              <strong>{stats.totalCustomers ?? 0}</strong>
            </div>
            <div className="si-card si-admin-kpi">
              <IndianRupee size={20} />
              <span>Total Order Value</span>
              <strong>{formatINR(stats.totalRevenue ?? 0)}</strong>
            </div>
            <div className="si-card si-admin-kpi">
              <Clock size={20} />
              <span>Pending Orders</span>
              <strong>{stats.pendingOrders ?? 0}</strong>
            </div>
          </div>
        )}

        <section className="si-card si-admin-orders">
          <div className="si-admin-orders-head">
            <h2>
              <Package size={18} />
              Order Management ({filteredOrders.length})
            </h2>
            <div className="si-admin-controls">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order ID, customer name, email..."
              />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="si-table-wrap">
            <table className="si-admin-table tabular-nums">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.orderId}>
                    <td className="si-mono">{order.orderId}</td>
                    <td>
                      <strong>{order.customerName}</strong>
                      <small>{order.customerEmail}</small>
                      {order.customer?.city && (
                        <small>
                          {order.customer.city}, {order.customer.state}
                        </small>
                      )}
                    </td>
                    <td>
                      {(order.items || []).map((item, idx) => (
                        <div key={`${order.orderId}-${idx}`}>
                          {item.productName} × {item.quantity}
                        </div>
                      ))}
                    </td>
                    <td>{formatDateIN(order.date)}</td>
                    <td>
                      <strong>{formatINR(order.total)}</strong>
                    </td>
                    <td>{order.paymentStatus}</td>
                    <td>
                      <select
                        value={order.status}
                        disabled={updatingId !== null}
                        onChange={(e) => handleStatusChange(order.orderId, e.target.value)}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="si-admin-empty">
                      No matching orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="si-card si-admin-roadmap">
          <h3>Backend Expansion Notes (Untouched Backend Boundary)</h3>
          <p>
            Current live backend endpoints cover Authentication, Customer Orders, and Admin Order
            Status updates. Future backend additions for Product Catalog CRUD, 15-Sport Template
            Management, Cloud Saved Designs, and Bulk Enquiry Persistence can plug directly into{" "}
            <code>src/services/</code> without restructuring the frontend.
          </p>
        </section>
      </div>
    </div>
  );
}
