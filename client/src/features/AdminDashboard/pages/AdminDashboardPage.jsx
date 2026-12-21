import { ThemeToggle } from "../../../components/ThemeToggle";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";
import { Link } from "react-router-dom";
import {
  Clock,
  Download,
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
import { exportOrdersCSV } from "../utils/exportOrders";
import { AdminOrderDetails } from "../components/AdminOrderDetails";
import { AdminCustomers } from "../components/AdminCustomers";
import { AdminProducts } from "../components/AdminProducts";
const AdminAnalytics = lazy(() =>
  import("../components/AdminAnalytics").then((module) => ({
    default: module.AdminAnalytics
  }))
);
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
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [activeTab, setActiveTab] = useState("orders");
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
    const query = search.trim().toLowerCase();

    const result = orders.filter((order) => {
      const matchesStatus =
        statusFilter === "All" ||
        order.status === statusFilter;

      const matchesPayment =
        paymentFilter === "All" ||
        order.paymentStatus === paymentFilter;

      const matchesSearch =
        `${order.orderId} ${order.customerName} ${order.customerEmail}`
          .toLowerCase()
          .includes(query);

      const orderDate = new Date(order.date);

      const dateKey = Number.isNaN(orderDate.getTime())
        ? ""
        : orderDate.toLocaleDateString("en-CA", {
            timeZone: "Asia/Kolkata"
          });

      const matchesDate =
        (!fromDate || (dateKey && dateKey >= fromDate)) &&
        (!toDate || (dateKey && dateKey <= toDate));

      return (
        matchesStatus &&
        matchesPayment &&
        matchesSearch &&
        matchesDate
      );
    });

    return result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return new Date(a.date) - new Date(b.date);

        case "highest":
          return Number(b.total) - Number(a.total);

        case "lowest":
          return Number(a.total) - Number(b.total);

        default:
          return new Date(b.date) - new Date(a.date);
      }
    });
  }, [
    orders,
    search,
    statusFilter,
    paymentFilter,
    fromDate,
    toDate,
    sortBy
  ]);

  const paymentStatuses = useMemo(
    () => [...new Set(orders.map((o) => o.paymentStatus).filter(Boolean))],
    [orders]
  );

  const selectedOrder =
    orders.find((o) => o.orderId === selectedOrderId) || null;

  if (authLoading) {
    return <div className="si-container si-orders-empty">Checking admin permissions...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="si-container si-orders-empty">
        <ShieldAlert size={40} style={{ color: "var(--status-error)", marginBottom: 12 }} />
        <h1>Admin Access Required</h1>
        <p>
          This page is restricted to DISEK – Spized for India administrator accounts (`role: "admin"`).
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
            <h1>DISEK – Spized for India Admin Dashboard</h1>
            <p>Live orders and customer metrics synced from `/api/admin/dashboard`.</p>
          </div>
          <div className="si-admin-header-actions">
            <ThemeToggle variant="segmented" />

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
        </div>
        <div className="si-admin-tabs">
          <button
            type="button"
            className={`si-admin-tab ${activeTab === "orders" ? "active" : ""}`}
            aria-pressed={activeTab === "orders"}
            onClick={() => setActiveTab("orders")}
          >
            Orders & Analytics
          </button>

          <button
            type="button"
            className={`si-admin-tab ${activeTab === "customers" ? "active" : ""}`}
            aria-pressed={activeTab === "customers"}
            onClick={() => setActiveTab("customers")}
          >
            Customer Management
          </button>

          <button
            type="button"
            className={`si-admin-tab ${activeTab === "products" ? "active" : ""}`}
            aria-pressed={activeTab === "products"}
            onClick={() => setActiveTab("products")}
          >
            Product Management
          </button>
        </div>

        {activeTab === "customers" && <AdminCustomers />}

        {activeTab === "products" && <AdminProducts />}

        {activeTab === "orders" && (
          <>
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
        {!loading && !error && (
          <Suspense
            fallback={
              <div className="si-card si-admin-empty">
                Loading analytics...
              </div>
            }
          >
            <AdminAnalytics orders={orders} />
          </Suspense>
        )}
        {selectedOrder && (
          <AdminOrderDetails
            order={selectedOrder}
            onClose={() => setSelectedOrderId(null)}
          />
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
                placeholder="Search orders or customers..."
                aria-label="Search orders"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Order status"
              >
                <option value="All">All Statuses</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                aria-label="Payment status"
              >
                <option value="All">All Payments</option>
                {paymentStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <label className="si-admin-date-filter">
                From
                <input
                  type="date"
                  value={fromDate}
                  max={toDate || undefined}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </label>

              <label className="si-admin-date-filter">
                To
                <input
                  type="date"
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </label>
                
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort orders"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Value</option>
                <option value="lowest">Lowest Value</option>
              </select>

              <button
                type="button"
                className="si-btn si-btn-outline si-btn-sm"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                  setPaymentFilter("All");
                  setFromDate("");
                  setToDate("");
                  setSortBy("newest");
                }}
              >
                Reset Filters
              </button>
              <button
                type="button"
                className="si-btn si-btn-primary si-btn-sm"
                disabled={loading || filteredOrders.length === 0}
                onClick={() => {
                  exportOrdersCSV(filteredOrders);
                  showToast("Order report exported", "success");
                }}
              >
                <Download size={16} />
                  Export CSV
              </button>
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
                    <td className="si-mono">
                      <div>{order.orderId}</div>

                      <button
                        type="button"
                        className="si-btn si-btn-outline si-btn-sm"
                        style={{ marginTop: 8 }}
                        onClick={() => setSelectedOrderId(order.orderId)}
                      >
                        View Details
                      </button>
                    </td>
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
        </>
        )}
      </div>
    </div>
  );
}