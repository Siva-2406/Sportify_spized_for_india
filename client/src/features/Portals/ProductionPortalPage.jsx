import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ClipboardList, Factory, Palette, Plus, RefreshCw } from "lucide-react";
import { PortalFrame } from "./PortalFrame";
import { portalsApi } from "../../services";
import { useToast } from "../../hooks";
import { EmptyState, ErrorState, Spinner } from "../../components/ui";

const STATUS_LABELS = {
  pending_review: "Pending Review",
  approved: "Approved",
  rejected: "Rejected",
  in_production: "In Production",
  quality_check: "Quality Check",
  completed: "Completed",
  ready_for_dispatch: "Ready for Dispatch"
};

export function ProductionPortalPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState("queue");
  const [statusFilter, setStatusFilter] = useState("");
  const [data, setData] = useState({ jobs: [], designs: [], allowedTransitions: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [newJob, setNewJob] = useState({ title: "", orderId: "", sportSlug: "cricket", quantity: 10, priority: "normal" });

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await portalsApi.getProductionJobs(statusFilter);
      setData(res);
    } catch (err) {
      setError(err.message || "Could not load production queue.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleTransition = async (jobId, nextStatus) => {
    let rejectionReason = "";
    let qcNotes = "";
    if (nextStatus === "rejected") {
      rejectionReason = window.prompt("Enter rejection reason:")?.trim() || "";
      if (!rejectionReason) return;
    } else if (nextStatus === "quality_check" || nextStatus === "completed") {
      qcNotes = window.prompt("Optional QC notes (leave blank to skip):")?.trim() || "";
    }
    setBusyId(jobId);
    try {
      await portalsApi.updateProductionJobStatus(jobId, { status: nextStatus, rejectionReason, qcNotes });
      showToast(`Job moved to ${STATUS_LABELS[nextStatus] || nextStatus}.`, "success");
      await loadJobs();
    } catch (err) {
      showToast(err.message || "Status update failed.", "error");
    } finally {
      setBusyId("");
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      await portalsApi.createProductionJob({
        ...newJob,
        quantity: Number(newJob.quantity) || 1
      });
      showToast("Production job created.", "success");
      setNewJob({ title: "", orderId: "", sportSlug: "cricket", quantity: 10, priority: "normal" });
      setTab("queue");
      await loadJobs();
    } catch (err) {
      showToast(err.message || "Could not create job.", "error");
    }
  };

  const navItems = [
    { id: "queue", label: "Manufacturing Queue", icon: Factory },
    { id: "designs", label: "Design Reviews", icon: Palette },
    { id: "create", label: "Add Production Job", icon: Plus }
  ];

  return (
    <PortalFrame
      portalName="Production Portal"
      roleLabel="PRODUCTION"
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
    >
      {loading ? (
        <Spinner label="Loading production queue..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadJobs} />
      ) : tab === "create" ? (
        <form onSubmit={handleCreateJob} className="si-card" style={{ padding: 24, maxWidth: 520, display: "grid", gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Create Production Job</h2>
          <label className="si-field">
            <span className="si-field-label">Job Title *</span>
            <input className="si-input" required value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} placeholder="e.g. Chennai Knights Cricket Kits" />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label className="si-field">
              <span className="si-field-label">Order ID (optional)</span>
              <input className="si-input" value={newJob.orderId} onChange={(e) => setNewJob({ ...newJob, orderId: e.target.value })} placeholder="ORD-..." />
            </label>
            <label className="si-field">
              <span className="si-field-label">Sport</span>
              <input className="si-input" value={newJob.sportSlug} onChange={(e) => setNewJob({ ...newJob, sportSlug: e.target.value })} />
            </label>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label className="si-field">
              <span className="si-field-label">Quantity</span>
              <input className="si-input" type="number" min={1} max={10000} value={newJob.quantity} onChange={(e) => setNewJob({ ...newJob, quantity: e.target.value })} />
            </label>
            <label className="si-field">
              <span className="si-field-label">Priority</span>
              <select className="si-select" value={newJob.priority} onChange={(e) => setNewJob({ ...newJob, priority: e.target.value })}>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="rush">Rush</option>
              </select>
            </label>
          </div>
          <button type="submit" className="si-btn si-btn-primary">Create Job</button>
        </form>
      ) : tab === "designs" ? (
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Submitted Customer Designs ({data.designs?.length || 0})</h2>
            <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={loadJobs}>
              <RefreshCw size={14} aria-hidden="true" /> Refresh
            </button>
          </div>
          {!data.designs?.length ? (
            <EmptyState icon={Palette} title="No submitted designs" description="Customer designs submitted for review will appear here." />
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
              {data.designs.map((d) => (
                <article key={d.designId} className="si-card" style={{ padding: 16, display: "grid", gap: 8 }}>
                  {d.previewDataUrl ? (
                    <img src={d.previewDataUrl} alt={d.title} style={{ width: "100%", height: 160, objectFit: "contain", background: "var(--bg-subtle)", borderRadius: 8 }} />
                  ) : (
                    <div style={{ height: 160, background: "var(--bg-subtle)", borderRadius: 8, display: "grid", placeItems: "center", color: "var(--ink-muted)", fontSize: 13 }}>No preview image</div>
                  )}
                  <strong>{d.title}</strong>
                  <span style={{ fontSize: 12, color: "var(--ink-secondary)" }}>{d.authorName} • {d.productId}</span>
                  <span className="si-badge">{d.reviewStatus}</span>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <select className="si-select" style={{ maxWidth: 220 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter jobs by status">
              <option value="">All Statuses</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={loadJobs}>
              <RefreshCw size={14} aria-hidden="true" /> Refresh
            </button>
          </div>

          {!data.jobs?.length ? (
            <EmptyState
              icon={ClipboardList}
              title="No production jobs yet"
              description="Create a production job from an approved order or submitted design to begin tracking manufacturing stages."
              action={<button type="button" className="si-btn si-btn-primary si-btn-sm" onClick={() => setTab("create")}>Add Production Job</button>}
            />
          ) : (
            <div className="si-table-wrap">
              <table className="si-table">
                <thead>
                  <tr>
                    <th>Job</th>
                    <th>Order / Sport</th>
                    <th>Qty</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Next Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.jobs.map((job) => {
                    const nextOptions = data.allowedTransitions?.[job.status] || [];
                    return (
                      <tr key={job.id}>
                        <td>
                          <strong>{job.title}</strong>
                          {job.qcNotes && <div style={{ fontSize: 12, color: "var(--ink-secondary)" }}>QC: {job.qcNotes}</div>}
                          {job.rejectionReason && <div style={{ fontSize: 12, color: "var(--status-error)" }}>Rejected: {job.rejectionReason}</div>}
                        </td>
                        <td>{job.orderId || "—"}<br /><small>{job.sportSlug || "—"}</small></td>
                        <td>{job.quantity}</td>
                        <td><span className="si-badge">{job.priority}</span></td>
                        <td><span className="si-badge">{STATUS_LABELS[job.status] || job.status}</span></td>
                        <td>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                            {nextOptions.length === 0 ? (
                              <span style={{ fontSize: 12, color: "var(--ink-muted)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                                <CheckCircle2 size={14} /> Complete
                              </span>
                            ) : nextOptions.map((next) => (
                              <button
                                key={next}
                                type="button"
                                disabled={busyId === job.id}
                                className={next === "rejected" ? "si-btn si-btn-danger si-btn-sm" : "si-btn si-btn-primary si-btn-sm"}
                                onClick={() => handleTransition(job.id, next)}
                              >
                                {STATUS_LABELS[next] || next}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </PortalFrame>
  );
}
