import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Eye, Package, RefreshCw, Search } from "lucide-react";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import { useAdminData } from "../context/AdminDataContext";
import { BACKEND_LIVE_ORDER_STATUSES, buildOrdersCsv } from "../utils/adminLogic";
import { downloadDataUrl } from "../../Customizer/services/designExportService";

export function AdminOrdersPage() {
  const { orders, loading, error, updatingOrderId, refreshDashboard, updateOrderStatus } =
    useAdminData();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus = statusFilter === "All" || order.status === statusFilter;
      const matchesSearch =
        `${order.orderId} ${order.customerName} ${order.customerEmail} ${order.customer?.city || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  const handleExportCsv = () => {
    const csv = buildOrdersCsv(filteredOrders);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    downloadDataUrl(url, `sportify-india-orders-${new Date().toISOString().slice(0, 10)}.csv`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">Order Management</span>
          <h1>Customer Orders ({filteredOrders.length})</h1>
          <p>
            Live MySQL orders from <code>/api/admin/dashboard</code>. Status changes update via{" "}
            <code>PATCH /api/admin/orders/:orderId/status</code>.
          </p>
        </div>
        <div className="si-admin-row-actions">
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={handleExportCsv}
            disabled={filteredOrders.length === 0}
          >
            <Download size={15} />
            Export CSV
          </button>
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={() => refreshDashboard()}
            disabled={loading || updatingOrderId !== null}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="si-form-error">{error}</div>}

      <section className="si-card si-admin-panel">
        <div className="si-admin-orders-head">
          <h2>
            <Package size={18} />
            Order Queue
          </h2>
          <div className="si-admin-controls">
            <div className="si-input-icon">
              <Search size={14} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Order ID, customer, city..."
              />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              {BACKEND_LIVE_ORDER_STATUSES.map((st) => (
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
                <th>Items &amp; Customization</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Backend Status</th>
                <th>Inspect</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.orderId}>
                  <td className="si-mono">
                    <Link to={`/admin/orders/${encodeURIComponent(order.orderId)}`}>
                      {order.orderId}
                    </Link>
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
                        {item.productName} ({item.size || "M"}) × {item.quantity}
                        {item.name ? ` · ${item.name}` : ""}
                        {item.number ? ` #${item.number}` : ""}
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
                      disabled={updatingOrderId !== null}
                      onChange={(e) => updateOrderStatus(order.orderId, e.target.value)}
                    >
                      {BACKEND_LIVE_ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <Link
                      to={`/admin/orders/${encodeURIComponent(order.orderId)}`}
                      className="si-btn si-btn-outline si-btn-sm"
                    >
                      <Eye size={13} />
                      View
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="si-admin-empty">
                    No orders match your search or status filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
