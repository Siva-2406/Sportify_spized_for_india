import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  EyeOff,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  XCircle
} from "lucide-react";
import { adminApi } from "../../../services";
import { useToast } from "../../../hooks";
import { ALL_SPORTS } from "../../Sports";
import { formatDateIN } from "../../../utils/formatters";
import { ReviewImageLightbox } from "../../Reviews";

export function AdminReviewsPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [reviews, setReviews] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    hidden: 0,
    rejected: 0,
    flagged: 0
  });
  const [moderationLogs, setModerationLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const [statusFilter, setStatusFilter] = useState("all");
  const [sportFilter, setSportFilter] = useState("all");
  const [reportedOnly, setReportedOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [noteByReview, setNoteByReview] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [lightbox, setLightbox] = useState({ url: "", alt: "" });

  const loadAdminReviews = useCallback(
    async (signal) => {
      setLoading(true);
      setError("");
      try {
        const data = await adminApi.getReviews(
          {
            status: statusFilter !== "all" ? statusFilter : "all",
            sportSlug: sportFilter !== "all" ? sportFilter : "",
            q: search.trim(),
            reportedOnly,
            limit: 50
          },
          signal
        );
        if (!signal?.aborted) {
          setReviews(data?.reviews || []);
          setCounts(
            data?.counts || {
              total: 0,
              approved: 0,
              pending: 0,
              hidden: 0,
              rejected: 0,
              flagged: 0
            }
          );
          setModerationLogs(data?.moderationLogs || []);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to fetch reviews for moderation.");
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [statusFilter, sportFilter, search, reportedOnly]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadAdminReviews(controller.signal);
    return () => controller.abort();
  }, [loadAdminReviews]);

  const visibleReviews = useMemo(() => {
    if (!reportedOnly) return reviews;
    return reviews.filter((r) => (r.reportCount || 0) > 0);
  }, [reviews, reportedOnly]);

  const handleStatusChange = async (reviewId, nextStatus) => {
    setBusyId(reviewId);
    try {
      const note = (noteByReview[reviewId] || "").trim();
      await adminApi.updateReviewStatus(reviewId, nextStatus, note);
      showToast(`Review status updated to "${nextStatus}".`, "success");
      await loadAdminReviews();
    } catch (err) {
      showToast(err.message || "Failed to update review status.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    setBusyId(reviewId);
    try {
      await adminApi.deleteReview(reviewId);
      setConfirmDeleteId(null);
      showToast("Review permanently deleted.", "info");
      await loadAdminReviews();
    } catch (err) {
      showToast(err.message || "Failed to delete review.", "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">{t("admin.reviews")}</span>
          <h1>{t("admin.reviewsPageTitle")}</h1>
          <p>Manage customer reviews, verified purchase flags and reported reviews.</p>
        </div>
        <div className="si-admin-row-actions">
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={() => loadAdminReviews()}
            disabled={loading || busyId !== null}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="si-form-error">{error}</div>}

      <div className="si-admin-kpis" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))" }}>
        <div className="si-card si-admin-kpi">
          <MessageSquare size={18} />
          <span>Total Reviews</span>
          <strong className="tabular-nums">{counts.total}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <CheckCircle2 size={18} style={{ color: "var(--tricolour-green)" }} />
          <span>{t("admin.statusApproved")}</span>
          <strong className="tabular-nums">{counts.approved}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <Clock size={18} style={{ color: "var(--status-warning)" }} />
          <span>{t("admin.statusPending", { defaultValue: "Pending" })}</span>
          <strong className="tabular-nums">{counts.pending}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <AlertTriangle size={18} style={{ color: "var(--status-warning)" }} />
          <span>Reported Reviews</span>
          <strong className="tabular-nums">{counts.flagged}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <EyeOff size={18} />
          <span>{t("admin.statusHidden")}</span>
          <strong className="tabular-nums">{counts.hidden}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <XCircle size={18} />
          <span>{t("admin.statusRejected")}</span>
          <strong className="tabular-nums">{counts.rejected}</strong>
        </div>
      </div>

      <section className="si-card si-admin-panel">
        <div className="si-admin-orders-head">
          <h2>
            <MessageSquare size={18} />
            Review Queue ({visibleReviews.length})
          </h2>
          <div className="si-admin-controls">
            <div className="si-input-icon">
              <Search size={14} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Author, product, headline..."
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by moderation status"
            >
              <option value="all">{t("admin.statusAll")}</option>
              <option value="approved">{t("admin.statusApproved")}</option>
              <option value="pending">{t("admin.statusPending")}</option>
              <option value="hidden">{t("admin.statusHidden")}</option>
              <option value="rejected">{t("admin.statusRejected")}</option>
            </select>
            <select
              value={sportFilter}
              onChange={(e) => setSportFilter(e.target.value)}
              aria-label="Filter by sport"
            >
              <option value="all">{t("reviews.allSports")}</option>
              {ALL_SPORTS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={reportedOnly}
                onChange={(e) => setReportedOnly(e.target.checked)}
              />
              <span>{t("admin.reportedOnly")}</span>
            </label>
          </div>
        </div>

        {confirmDeleteId && (
          <div
            className="si-admin-info-box"
            role="alert"
            style={{
              marginBottom: 14,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10
            }}
          >
            <span>Permanently delete review {confirmDeleteId}? This cannot be undone.</span>
            <div className="si-admin-row-actions">
              <button
                type="button"
                className="si-btn si-btn-primary si-btn-sm"
                disabled={busyId !== null}
                onClick={() => handleDeleteReview(confirmDeleteId)}
              >
                {t("admin.deletePermanent")}
              </button>
              <button
                type="button"
                className="si-btn si-btn-outline si-btn-sm"
                onClick={() => setConfirmDeleteId(null)}
              >
                {t("common.cancel")}
              </button>
            </div>
          </div>
        )}

        <div className="si-table-wrap">
          <table className="si-admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Sport &amp; Product</th>
                <th>Rating &amp; Review</th>
                <th>Status &amp; Flags</th>
                <th>Moderation Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading && visibleReviews.map((rev) => (
                <tr key={rev.id}>
                  <td>
                    <strong>{rev.authorName}</strong>
                    <small>{formatDateIN(rev.createdAt)}</small>
                    {rev.verifiedPurchase && (
                      <span
                        className="si-admin-status-text"
                        style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 4 }}
                      >
                        <ShieldCheck size={12} />
                        {t("reviews.verifiedPurchase")}
                      </span>
                    )}
                  </td>
                  <td>
                    <strong>{rev.productName}</strong>
                    <small>{rev.sportName}</small>
                  </td>
                  <td style={{ maxWidth: 360 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 3, color: "var(--tricolour-saffron)", marginBottom: 4 }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={13}
                          fill={star <= rev.rating ? "currentColor" : "none"}
                        />
                      ))}
                    </div>
                    <strong>{rev.title}</strong>
                    <p style={{ margin: "4px 0 6px", fontSize: 12, color: "var(--ink-secondary)" }}>
                      {rev.comment}
                    </p>
                    {Array.isArray(rev.photos) && rev.photos.length > 0 && (
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                        {rev.photos.map((photoUrl, idx) => (
                          <button
                            key={`${rev.id}-thumb-${idx}`}
                            type="button"
                            onClick={() => setLightbox({ url: photoUrl, alt: `${rev.productName} photo ${idx + 1}` })}
                            style={{
                              width: 44,
                              height: 44,
                              padding: 0,
                              borderRadius: 4,
                              border: "1px solid var(--border-strong)",
                              overflow: "hidden",
                              cursor: "pointer"
                            }}
                          >
                            <img
                              src={photoUrl}
                              alt={`Review attachment ${idx + 1}`}
                              style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </td>
                  <td>
                    <span
                      className={`si-admin-status-text ${
                        rev.status === "approved"
                          ? ""
                          : rev.status === "pending"
                            ? "warning"
                            : "muted"
                      }`}
                      style={{ textTransform: "uppercase" }}
                    >
                      {rev.status || "approved"}
                    </span>
                    {(rev.reportCount || 0) > 0 && (
                      <small style={{ color: "var(--status-error)", fontWeight: 700, marginTop: 4 }}>
                        {t("admin.reportsCount", { count: rev.reportCount })}
                      </small>
                    )}
                  </td>
                  <td>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 220 }}>
                      <input
                        type="text"
                        className="si-admin-note-input"
                        placeholder="Optional moderation note..."
                        maxLength={255}
                        value={noteByReview[rev.id] || ""}
                        onChange={(e) =>
                          setNoteByReview((prev) => ({ ...prev, [rev.id]: e.target.value }))
                        }
                      />
                      <div className="si-admin-row-actions">
                        {rev.status !== "approved" && (
                          <button
                            type="button"
                            className="si-btn si-btn-green si-btn-sm"
                            disabled={busyId !== null}
                            onClick={() => handleStatusChange(rev.id, "approved")}
                          >
                            {t("admin.approve")}
                          </button>
                        )}
                        {rev.status !== "hidden" && (
                          <button
                            type="button"
                            className="si-btn si-btn-outline si-btn-sm"
                            disabled={busyId !== null}
                            onClick={() => handleStatusChange(rev.id, "hidden")}
                          >
                            {t("admin.hide")}
                          </button>
                        )}
                        {rev.status !== "rejected" && (
                          <button
                            type="button"
                            className="si-btn si-btn-outline si-btn-sm"
                            disabled={busyId !== null}
                            onClick={() => handleStatusChange(rev.id, "rejected")}
                          >
                            {t("admin.reject")}
                          </button>
                        )}
                        <button
                          type="button"
                          className="si-btn si-btn-outline si-btn-sm"
                          disabled={busyId !== null}
                          onClick={() => setConfirmDeleteId(rev.id)}
                          aria-label={`Delete review ${rev.id}`}
                        >
                          <Trash2 size={13} />
                          {t("admin.deletePermanent")}
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
              {loading && (
                <tr><td colSpan={5} className="si-admin-empty">Loading reviews...</td></tr>
              )}
              {!loading && visibleReviews.length === 0 && (
                <tr>
                  <td colSpan={5} className="si-admin-empty">
                    No customer reviews match the active moderation filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="si-card si-admin-panel">
        <div className="si-admin-panel-head">
          <div>
            <h2>{t("admin.auditTrail")}</h2>
            <p>Recent admin status updates and moderation actions.</p>
          </div>
        </div>
        {moderationLogs.length === 0 ? (
          <p className="si-admin-empty" style={{ padding: 16 }}>
            No moderation events logged yet.
          </p>
        ) : (
          <div className="si-admin-mini-list">
            {moderationLogs.slice(0, 15).map((log) => (
              <div key={log.id} className="si-admin-mini-row">
                <div>
                  <strong>
                    {log.adminName || "Admin"} · {(log.action || log.newStatus || "updated").toUpperCase()}
                  </strong>
                  <small>
                    Review {log.reviewId} · {log.previousStatus || "—"} → {log.newStatus || "deleted"}
                    {log.note ? ` · "${log.note}"` : ""}
                  </small>
                </div>
                <small>{formatDateIN(log.createdAt)}</small>
              </div>
            ))}
          </div>
        )}
      </section>

      <ReviewImageLightbox
        imageUrl={lightbox.url}
        altText={lightbox.alt}
        onClose={() => setLightbox({ url: "", alt: "" })}
      />
    </div>
  );
}