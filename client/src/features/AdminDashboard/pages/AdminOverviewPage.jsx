import { Link } from "react-router-dom";
import {
  Clock,
  IndianRupee,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users
} from "lucide-react";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import { useAdminData } from "../context/AdminDataContext";
import {
  DailyOrdersLineChart,
  MonthlyRevenueChart,
  StatusDistributionChart
} from "../components/AdminCharts";
import { useCatalogue } from "../../../hooks";
export function AdminOverviewPage() {
  const {
    stats,
    orders,
    analytics,
    loading,
    error,
    refreshDashboard
  } = useAdminData();
  const {
    products: managedProducts,
    sports: catalogueSports
  } = useCatalogue();

  const managedSports = catalogueSports.filter(
    (sport) => sport.products.length > 0
  );
  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">Executive Operations Overview</span>
          <h1>Dashboard Overview</h1>
          <p>
            Monitor live orders, customer activity, product availability
            and business performance from a centralized dashboard.
          </p>
        </div>
        <button
          type="button"
          className="si-btn si-btn-outline si-btn-sm"
          onClick={() => refreshDashboard()}
          disabled={loading}
        >
          <RefreshCw size={15} />
          {loading ? "Syncing..." : "Refresh Data"}
        </button>
      </div>

      {error && <div className="si-form-error">{error}</div>}

      <div className="si-admin-kpis tabular-nums">
        <div className="si-card si-admin-kpi">
          <ShoppingBag size={19} />
          <span>Total Orders (Backend)</span>
          <strong>{stats?.totalOrders ?? orders.length}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <IndianRupee size={19} />
          <span>Total Order Value</span>
          <strong>{formatINR(stats?.totalRevenue ?? 0)}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <Users size={19} />
          <span>Registered Customers (Backend)</span>
          <strong>{stats?.totalCustomers ?? 0}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <Clock size={19} />
          <span>Pending Orders</span>
          <strong>{stats?.pendingOrders ?? 0}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <TrendingUp size={19} />
          <span>Avg. Order Value</span>
          <strong>{formatINR(analytics.averageOrderValue)}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <ShoppingBag size={19} />
          <span>Active Catalogue Products</span>
          <strong>{managedProducts.length}</strong>
        </div>
      </div>

      <div className="si-admin-charts-grid">
        <section className="si-card si-admin-panel">
          <div className="si-admin-panel-head">
            <div>
              <h2>Monthly Order Value</h2>
              <p>Derived from live backend orders grouped by month</p>
            </div>
          </div>
          <MonthlyRevenueChart data={analytics.monthlyRevenue} />
        </section>

        <section className="si-card si-admin-panel">
          <div className="si-admin-panel-head">
            <div>
              <h2>Daily Order Volume</h2>
              <p>Recent order frequency across days</p>
            </div>
          </div>
          <DailyOrdersLineChart data={analytics.dailyOrders} />
        </section>

        <section className="si-card si-admin-panel">
          <div className="si-admin-panel-head">
            <div>
              <h2>Order Status Distribution</h2>
              <p>Breakdown across all order statuses</p>
            </div>
          </div>
          <StatusDistributionChart data={analytics.statusBreakdown} />
        </section>

        <section className="si-card si-admin-panel">
          <div className="si-admin-panel-head">
            <div>
              <h2>Top Sports by Order Value</h2>
              <p>
                {managedSports.length} active sports · {managedProducts.length} catalog SKUs
              </p>
            </div>
          </div>
          {analytics.sportBreakdown.length === 0 ? (
            <div className="si-chart-empty">
              Sport-wise order values will appear as orders arrive.
            </div>
          ) : (
            <div className="si-dist-list tabular-nums">
              {analytics.sportBreakdown.map((sp) => (
                <div key={sp.sport} className="si-dist-row">
                  <div className="si-dist-meta">
                    <span>
                      {sp.sport} ({sp.kits} kits)
                    </span>
                    <strong>{formatINR(sp.revenue)}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="si-admin-two-col">
        <section className="si-card si-admin-panel">
          <div className="si-admin-panel-head">
            <h2>Recent Orders ({orders.length})</h2>
            <Link to="/admin/orders" className="si-btn si-btn-outline si-btn-sm">
              Manage All Orders
            </Link>
          </div>
          <div className="si-table-wrap">
            <table className="si-admin-table tabular-nums">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.orderId}>
                    <td className="si-mono">
                      <Link to={`/admin/orders/${encodeURIComponent(order.orderId)}`}>
                        {order.orderId}
                      </Link>
                    </td>
                    <td>
                      <strong>{order.customerName}</strong>
                      <small>{formatDateIN(order.date)}</small>
                    </td>
                    <td>{formatINR(order.total)}</td>
                    <td>
                      <span className="si-admin-status-text">{order.status}</span>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={4} className="si-admin-empty">
                      No orders found yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="si-card si-admin-panel">
          <div className="si-admin-panel-head">
            <h2>Top Garments by Quantity</h2>
            <Link
              to="/admin/products"
              className="si-btn si-btn-outline si-btn-sm"
            >
              Manage Products
            </Link>
          </div>

          {analytics.garmentBreakdown.length === 0 ? (
            <div className="si-chart-empty">
              Garment statistics will appear as orders arrive.
            </div>
          ) : (
            <div className="si-dist-list tabular-nums">
              {analytics.garmentBreakdown.map((item) => (
                <div key={item.garment} className="si-dist-row">
                  <div className="si-dist-meta">
                    <span>
                      {String(item.garment)
                        .replace(/[-_]/g, " ")
                        .replace(/\b\w/g, (char) => char.toUpperCase())}
                    </span>
                  <strong>{item.count} units</strong>
                </div>

                <div className="si-dist-track">
                  <div
                    className="si-dist-fill"
                    style={{
                      width: `${
                        (item.count /
                          Math.max(
                            ...analytics.garmentBreakdown.map(
                              (g) => g.count
                            ),
                            1
                          )) * 100
                      }%`,
                      backgroundColor: "var(--tricolour-saffron)"
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      </div>
    </div>
  );
}
