import { useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { API_BASE, apiRequest } from "../../../services/apiClient";
import { useToast } from "../../../hooks";

function StateBanner({ loading, error, empty, emptyText }) {
  if (loading) return <div className="si-card" style={{ padding: 20 }}>Loading...</div>;
  if (error) return <div className="si-form-error" role="alert">{error}</div>;
  if (empty) return <div className="si-card" style={{ padding: 20, color: "var(--ink-secondary)" }}>{emptyText}</div>;
  return null;
}

export function AdminStaffPage() {
  const { showToast } = useToast();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", role: "production", password: "" });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/api/admin/staff");
      setStaff(res.staff || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/api/admin/staff", { method: "POST", body: form });
      showToast("Staff account created.", "success");
      setForm({ name: "", email: "", role: "production", password: "" });
      load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleToggle = async (member) => {
    try {
      await apiRequest(`/api/admin/staff/${member.id}`, {
        method: "PATCH",
        body: { isActive: !member.isActive }
      });
      showToast("Staff status updated.", "success");
      load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <h1 style={{ margin: 0 }}>Staff Management</h1>
      <form className="si-card" style={{ padding: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }} onSubmit={handleCreate}>
        <input className="si-input" placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="si-input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <select className="si-input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="admin">admin</option>
          <option value="production">production</option>
          <option value="team">team</option>
          <option value="support">support</option>
        </select>
        <input className="si-input" type="password" minLength={10} placeholder="Temp Password (10+ chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <button type="submit" className="si-btn si-btn-primary">Create Staff</button>
      </form>

      <StateBanner loading={loading} error={error} empty={!loading && !error && staff.length === 0} emptyText="No staff accounts found." />
      {!loading && !error && staff.length > 0 && (
        <div className="si-card" style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-hairline)" }}>
                <th style={{ padding: 12 }}>Name</th>
                <th style={{ padding: 12 }}>Email</th>
                <th style={{ padding: 12 }}>Role</th>
                <th style={{ padding: 12 }}>Provider</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((m) => (
                <tr key={m.id} style={{ borderBottom: "1px solid var(--border-hairline)" }}>
                  <td style={{ padding: 12 }}>{m.name}</td>
                  <td style={{ padding: 12 }}>{m.email}</td>
                  <td style={{ padding: 12 }}><code>{m.role}</code></td>
                  <td style={{ padding: 12 }}>{m.authProvider}</td>
                  <td style={{ padding: 12 }}>{m.isActive ? "Active" : "Inactive"}</td>
                  <td style={{ padding: 12 }}>
                    <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={() => handleToggle(m)}>
                      {m.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/api/admin/payments")
      .then((res) => setPayments(res.payments || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <h1 style={{ margin: 0 }}>Payments (Read-Only)</h1>
      <StateBanner loading={loading} error={error} empty={!loading && !error && payments.length === 0} emptyText="No payments recorded yet." />
      {!loading && !error && payments.length > 0 && (
        <div className="si-card" style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-hairline)" }}>
                <th style={{ padding: 12 }}>Order ID</th>
                <th style={{ padding: 12 }}>Provider</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12 }}>Amount</th>
                <th style={{ padding: 12 }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.orderId} style={{ borderBottom: "1px solid var(--border-hairline)" }}>
                  <td style={{ padding: 12 }}><code>{p.orderId}</code></td>
                  <td style={{ padding: 12 }}>{p.provider}</td>
                  <td style={{ padding: 12 }}>{p.status}</td>
                  <td style={{ padding: 12 }}>₹{Number(p.amount).toLocaleString("en-IN")}</td>
                  <td style={{ padding: 12 }}>{new Date(p.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminInventoryPage() {
  const { showToast } = useToast();
  const [variants, setVariants] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adj, setAdj] = useState({ productId: "", size: "M", delta: 10, reason: "" });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/api/admin/inventory");
      setVariants(res.variants || []);
      setHistory(res.history || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdjust = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/api/admin/inventory/adjust", {
        method: "POST",
        body: { ...adj, delta: Number(adj.delta) }
      });
      showToast("Stock adjusted.", "success");
      setAdj({ productId: "", size: "M", delta: 10, reason: "" });
      load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <h1 style={{ margin: 0 }}>Inventory Management</h1>
      <form className="si-card" style={{ padding: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }} onSubmit={handleAdjust}>
        <input className="si-input" placeholder="Product ID" value={adj.productId} onChange={(e) => setAdj({ ...adj, productId: e.target.value })} required />
        <input className="si-input" placeholder="Size (e.g. M)" value={adj.size} onChange={(e) => setAdj({ ...adj, size: e.target.value })} required />
        <input className="si-input" type="number" placeholder="Delta (+/-)" value={adj.delta} onChange={(e) => setAdj({ ...adj, delta: e.target.value })} required />
        <input className="si-input" placeholder="Reason" value={adj.reason} onChange={(e) => setAdj({ ...adj, reason: e.target.value })} required />
        <button type="submit" className="si-btn si-btn-primary">Adjust Stock</button>
      </form>

      <StateBanner loading={loading} error={error} empty={!loading && !error && variants.length === 0} emptyText="No stock variants recorded yet. Use the form above to initialize stock for a product size." />
      {!loading && !error && variants.length > 0 && (
        <div className="si-card" style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-hairline)" }}>
                <th style={{ padding: 12 }}>Product</th>
                <th style={{ padding: 12 }}>Size</th>
                <th style={{ padding: 12 }}>Stock</th>
                <th style={{ padding: 12 }}>Threshold</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((v) => (
                <tr key={v.id} style={{ borderBottom: "1px solid var(--border-hairline)" }}>
                  <td style={{ padding: 12 }}>{v.productName} (<code>{v.productId}</code>)</td>
                  <td style={{ padding: 12 }}>{v.size}</td>
                  <td style={{ padding: 12, fontWeight: 700, color: v.stockQty <= v.lowStockThreshold ? "var(--status-error)" : undefined }}>{v.stockQty}</td>
                  <td style={{ padding: 12 }}>{v.lowStockThreshold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {history.length > 0 && (
        <div className="si-card" style={{ padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Recent Adjustments</h3>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>
            {history.map((h) => (
              <li key={h.id}><code>{h.productId}</code> ({h.size}): {h.previousQty} → {h.newQty} ({h.delta > 0 ? `+${h.delta}` : h.delta}) — {h.reason}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function AdminReportsPage() {
  const [days, setDays] = useState(30);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    apiRequest(`/api/admin/reports/sales?days=${days}`)
      .then((res) => setRows(res.report || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [days]);

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <h1 style={{ margin: 0 }}>Sales Reports</h1>
        <div style={{ display: "flex", gap: 10 }}>
          <select className="si-input" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last 365 days</option>
          </select>
          <a className="si-btn si-btn-primary si-btn-sm" href={`${API_BASE}/api/admin/reports/sales?days=${days}&format=csv`} target="_blank" rel="noreferrer">
            <Download size={14} /> Export CSV
          </a>
        </div>
      </div>

      <StateBanner loading={loading} error={error} empty={!loading && !error && rows.length === 0} emptyText="No orders in the selected date range." />
      {!loading && !error && rows.length > 0 && (
        <div className="si-card" style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-hairline)" }}>
                <th style={{ padding: 12 }}>Date</th>
                <th style={{ padding: 12 }}>Orders</th>
                <th style={{ padding: 12 }}>Revenue (INR)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.date} style={{ borderBottom: "1px solid var(--border-hairline)" }}>
                  <td style={{ padding: 12 }}>{r.date}</td>
                  <td style={{ padding: 12 }}>{r.orderCount}</td>
                  <td style={{ padding: 12 }}>₹{Number(r.revenue).toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (q = search) => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest(`/api/admin/audit-logs?search=${encodeURIComponent(q)}`);
      setLogs(res.logs || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(""); }, []);

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <h1 style={{ margin: 0 }}>Audit Log</h1>
        <form onSubmit={(e) => { e.preventDefault(); load(search); }} style={{ display: "flex", gap: 8 }}>
          <input className="si-input" placeholder="Search email, action, entity..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="submit" className="si-btn si-btn-outline si-btn-sm"><RefreshCw size={14} /> Search</button>
        </form>
      </div>

      <StateBanner loading={loading} error={error} empty={!loading && !error && logs.length === 0} emptyText="No audit log entries recorded yet." />
      {!loading && !error && logs.length > 0 && (
        <div className="si-card" style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-hairline)" }}>
                <th style={{ padding: 10 }}>Time</th>
                <th style={{ padding: 10 }}>Actor</th>
                <th style={{ padding: 10 }}>Action</th>
                <th style={{ padding: 10 }}>Entity</th>
                <th style={{ padding: 10 }}>IP</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} style={{ borderBottom: "1px solid var(--border-hairline)" }}>
                  <td style={{ padding: 10 }}>{new Date(l.createdAt).toLocaleString()}</td>
                  <td style={{ padding: 10 }}>{l.actorEmail || "system"}</td>
                  <td style={{ padding: 10 }}><code>{l.action}</code></td>
                  <td style={{ padding: 10 }}>{l.entityType}:{l.entityId}</td>
                  <td style={{ padding: 10 }}>{l.ipAddress || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
