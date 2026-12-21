import { useCallback, useEffect, useState } from "react";
import { Crown, RefreshCw } from "lucide-react";
import { subscriptionApi } from "../../../services";
import { useToast } from "../../../hooks";
import { EmptyState, ErrorState, Spinner } from "../../../components/ui";

export function AdminSubscriptionsPage() {
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState("");
  const [data, setData] = useState({
    stats: { total: 0, active: 0, expired: 0, pending: 0, failed: 0, revenueInr: 0 },
    subscriptions: [],
    plan: { priceInr: 10, durationDays: 30, isActive: true }
  });
  const [planForm, setPlanForm] = useState({ priceInr: 10, durationDays: 30, isActive: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await subscriptionApi.adminList(statusFilter);
      setData(res);
      if (res.plan) {
        setPlanForm({
          priceInr: Number(res.plan.priceInr),
          durationDays: Number(res.plan.durationDays),
          isActive: Boolean(res.plan.isActive)
        });
      }
    } catch (err) {
      setError(err.message || "Unable to load subscriptions.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSavePlan = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await subscriptionApi.adminUpdatePlan({
        priceInr: Number(planForm.priceInr),
        durationDays: Number(planForm.durationDays),
        isActive: Boolean(planForm.isActive)
      });
      showToast("Team Pro plan updated.", "success");
      await load();
    } catch (err) {
      showToast(err.message || "Failed to update plan.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading subscriptions..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: 24, display: "flex", alignItems: "center", gap: 8 }}>
          <Crown size={22} style={{ color: "var(--tricolour-saffron)" }} aria-hidden="true" />
          Team Pro Subscriptions
        </h1>
        <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={load}>
          <RefreshCw size={14} aria-hidden="true" /> Refresh
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
        <div className="si-card" style={{ padding: 16 }}><small>Total</small><div style={{ fontSize: 24, fontWeight: 800 }}>{data.stats.total}</div></div>
        <div className="si-card" style={{ padding: 16 }}><small>Active</small><div style={{ fontSize: 24, fontWeight: 800, color: "var(--status-success)" }}>{data.stats.active}</div></div>
        <div className="si-card" style={{ padding: 16 }}><small>Expired</small><div style={{ fontSize: 24, fontWeight: 800 }}>{data.stats.expired}</div></div>
        <div className="si-card" style={{ padding: 16 }}><small>Pending</small><div style={{ fontSize: 24, fontWeight: 800 }}>{data.stats.pending}</div></div>
        <div className="si-card" style={{ padding: 16 }}><small>Revenue</small><div style={{ fontSize: 24, fontWeight: 800 }}>₹{data.stats.revenueInr}</div></div>
      </div>

      <form onSubmit={handleSavePlan} className="si-card" style={{ padding: 20, display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-end" }}>
        <label className="si-field" style={{ width: 150 }}>
          <span className="si-field-label">Price (INR)</span>
          <input className="si-input" type="number" min={1} max={100000} value={planForm.priceInr} onChange={(e) => setPlanForm({ ...planForm, priceInr: e.target.value })} />
        </label>
        <label className="si-field" style={{ width: 150 }}>
          <span className="si-field-label">Validity (Days)</span>
          <input className="si-input" type="number" min={1} max={365} value={planForm.durationDays} onChange={(e) => setPlanForm({ ...planForm, durationDays: e.target.value })} />
        </label>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 40, fontSize: 14 }}>
          <input type="checkbox" checked={planForm.isActive} onChange={(e) => setPlanForm({ ...planForm, isActive: e.target.checked })} />
          Offer Active
        </label>
        <button type="submit" className="si-btn si-btn-primary si-btn-sm" disabled={saving}>
          {saving ? "Saving..." : "Save Plan"}
        </button>
      </form>

      <div>
        <div style={{ marginBottom: 12 }}>
          <select className="si-select" style={{ maxWidth: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter subscriptions by status">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="expired">Expired</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {!data.subscriptions?.length ? (
          <EmptyState icon={Crown} title="No subscriptions yet" description="Verified Team Pro subscriptions will appear here." />
        ) : (
          <div className="si-table-wrap">
            <table className="si-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Expiry</th>
                  <th>Transaction ID</th>
                </tr>
              </thead>
              <tbody>
                {data.subscriptions.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.customerName || "Customer"}</strong><br /><small>{s.customerEmail}</small></td>
                    <td>₹{s.amountInr}</td>
                    <td><span className="si-badge">{s.status}</span></td>
                    <td>{s.expiryDate ? new Date(s.expiryDate).toLocaleDateString() : "—"}</td>
                    <td><code>{s.transactionId || "—"}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
