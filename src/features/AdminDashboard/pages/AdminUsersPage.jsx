import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Eye, Search, UserCheck, UserX } from "lucide-react";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import { useAdminData } from "../context/AdminDataContext";
import { buildCustomersCsv } from "../utils/adminLogic";
import { downloadDataUrl } from "../../Customizer/services/designExportService";

export function AdminUsersPage() {
  const { customers, toggleCustomerStatus } = useAdminData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      const matchStatus = statusFilter === "All" || c.status === statusFilter;
      const matchSearch = `${c.name} ${c.email} ${c.city} ${c.state}`
        .toLowerCase()
        .includes(search.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [customers, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleExportCsv = () => {
    const csv = buildCustomersCsv(filtered);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    downloadDataUrl(url, `sportify-india-customers-${new Date().toISOString().slice(0, 10)}.csv`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">Customer Directory</span>
          <h1>Registered Customers ({filtered.length})</h1>
          <p>
            Compiled from live placed orders via <code>/api/admin/dashboard</code>. Passwords and
            security credentials are never exposed.
          </p>
        </div>
        <button
          type="button"
          className="si-btn si-btn-outline si-btn-sm"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
        >
          <Download size={15} />
          Export Safe CSV
        </button>
      </div>

      <div className="si-admin-info-box">
        <strong>Backend Scope Note:</strong> Customers with placed orders appear automatically from
        MySQL. Full directory listing including zero-order accounts requires{" "}
        <code>GET /api/admin/users</code> &amp; <code>PATCH /api/admin/users/:id/status</code>.
      </div>

      <section className="si-card si-admin-panel">
        <div className="si-admin-controls" style={{ marginBottom: 16 }}>
          <div className="si-input-icon" style={{ flex: 1, minWidth: 220 }}>
            <Search size={15} />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, city, or state..."
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="si-table-wrap">
          <table className="si-admin-table tabular-nums">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Location</th>
                <th>Orders</th>
                <th>Total Spend</th>
                <th>Last Activity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((customer) => (
                <tr key={customer.id}>
                  <td>
                    <strong>{customer.name}</strong>
                    <small>{customer.email}</small>
                    <small>{customer.phone}</small>
                  </td>
                  <td>
                    {customer.city}, {customer.state}
                  </td>
                  <td>{customer.ordersCount}</td>
                  <td>
                    <strong>{formatINR(customer.totalSpend)}</strong>
                  </td>
                  <td>{customer.lastOrderDate ? formatDateIN(customer.lastOrderDate) : "—"}</td>
                  <td>
                    <span
                      className={`si-admin-status-text ${
                        customer.status === "Inactive" ? "muted" : ""
                      }`}
                    >
                      {customer.status}
                    </span>
                  </td>
                  <td>
                    <div className="si-admin-row-actions">
                      <Link
                        to={`/admin/users/${encodeURIComponent(customer.id)}`}
                        className="si-btn si-btn-outline si-btn-sm"
                      >
                        <Eye size={13} />
                        Details
                      </Link>
                      <button
                        type="button"
                        className="si-btn si-btn-ghost si-btn-sm"
                        onClick={() => toggleCustomerStatus(customer.id, customer.status)}
                        title={
                          customer.status === "Active"
                            ? "Deactivate customer (preview)"
                            : "Activate customer (preview)"
                        }
                      >
                        {customer.status === "Active" ? (
                          <UserX size={14} />
                        ) : (
                          <UserCheck size={14} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paged.length === 0 && (
                <tr>
                  <td colSpan={7} className="si-admin-empty">
                    No customer records match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="si-admin-pagination">
            <button
              type="button"
              className="si-btn si-btn-outline si-btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <span className="tabular-nums">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              className="si-btn si-btn-outline si-btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
