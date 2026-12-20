import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Mail, MapPin, Phone, ShoppingBag } from "lucide-react";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import { useAdminData } from "../context/AdminDataContext";

export function AdminUserDetailPage() {
  const { id } = useParams();
  const decodedId = decodeURIComponent(id || "");
  const { customers, toggleCustomerStatus } = useAdminData();

  const customer = customers.find((c) => c.id === decodedId || c.email === decodedId);

  if (!customer) {
    return (
      <div className="si-card si-admin-panel">
        <h1 style={{ margin: "0 0 8px" }}>Customer Not Found</h1>
        <p style={{ color: "var(--ink-secondary)", marginBottom: 16 }}>
          No customer record matched ID <code>{decodedId}</code>.
        </p>
        <Link to="/admin/users" className="si-btn si-btn-primary si-btn-sm">
          ← Back to Customers
        </Link>
      </div>
    );
  }

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <Link to="/admin/users" className="cust-back-link" style={{ marginBottom: 8 }}>
            <ArrowLeft size={14} />
            Back to Customer Directory
          </Link>
          <h1>{customer.name}</h1>
          <p>
            Customer ID: <code className="si-mono">{customer.id}</code> · Source:{" "}
            {customer.source}
          </p>
        </div>
        <button
          type="button"
          className="si-btn si-btn-outline si-btn-sm"
          onClick={() => toggleCustomerStatus(customer.id, customer.status)}
        >
          Status: {customer.status} (Toggle Preview)
        </button>
      </div>

      <div className="si-admin-kpis tabular-nums">
        <div className="si-card si-admin-kpi">
          <Mail size={18} />
          <span>Email</span>
          <strong style={{ fontSize: 18, fontFamily: "var(--font-body)" }}>{customer.email}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <Phone size={18} />
          <span>Contact</span>
          <strong style={{ fontSize: 18, fontFamily: "var(--font-body)" }}>{customer.phone}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <MapPin size={18} />
          <span>City &amp; State</span>
          <strong style={{ fontSize: 18, fontFamily: "var(--font-body)" }}>
            {customer.city}, {customer.state}
          </strong>
        </div>
        <div className="si-card si-admin-kpi">
          <ShoppingBag size={18} />
          <span>Lifetime Order Spend</span>
          <strong>{formatINR(customer.totalSpend)}</strong>
        </div>
      </div>

      <section className="si-card si-admin-panel">
        <h2 style={{ margin: "0 0 14px" }}>Order History ({customer.orders.length})</h2>
        <div className="si-table-wrap">
          <table className="si-admin-table tabular-nums">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {customer.orders.map((o) => (
                <tr key={o.orderId}>
                  <td className="si-mono">
                    <Link to={`/admin/orders/${encodeURIComponent(o.orderId)}`}>{o.orderId}</Link>
                  </td>
                  <td>{formatDateIN(o.date)}</td>
                  <td>{o.items?.length || 0} line items</td>
                  <td>{formatINR(o.total)}</td>
                  <td>{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
