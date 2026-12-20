import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Flag, Pencil, ShieldCheck, Star, ThumbsUp, Trash2 } from "lucide-react";
import { formatDateIN } from "../../../utils/formatters";
import { getFitFeedbackLabel } from "../utils/reviewLogic";

export function ReviewCard({
  review,
  onToggleHelpful,
  onReport,
  onEdit,
  onDelete,
  onOpenPhoto
}) {
  const { t } = useTranslation();
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("spam");
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);

  const fitLabel = getFitFeedbackLabel(review.fitFeedback);

  const handleSubmitReport = async (event) => {
    event.preventDefault();
    if (!onReport) return;
    setReporting(true);
    try {
      const combined = reportDetails.trim()
        ? `${reportReason}: ${reportDetails.trim()}`
        : reportReason;
      const success = await onReport(review.id, combined);
      if (!success) return;
      setReportOpen(false);
      setReportDetails("");
    } finally {
      setReporting(false);
    }
  };

  return (
    <article className="si-card si-review-card">
      <div className="si-review-card-top">
        <div>
          <div className="si-stars-row" aria-label={`${review.rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={15}
                fill={star <= review.rating ? "currentColor" : "none"}
              />
            ))}
          </div>
          <h3>{review.title}</h3>
        </div>

        <div className="si-review-badges">
          {review.isOwner && review.status && (
            <span className="si-fit-badge">
              Status: {review.status.charAt(0).toUpperCase() + review.status.slice(1)}
            </span>
          )}
          {review.verifiedPurchase && (
            <span className="si-verified-badge">
              <ShieldCheck size={12} />
              {t("reviews.verifiedPurchase")}
            </span>
          )}
          {fitLabel && <span className="si-fit-badge">{fitLabel}</span>}
          <Link to={`/products/${review.productId}`} className="si-fit-badge">
            {review.sportName} · {review.productName}
          </Link>
        </div>
      </div>

      <p className="si-review-comment">{review.comment}</p>

      {Array.isArray(review.photos) && review.photos.length > 0 && (
        <div className="si-review-photos">
          {review.photos.map((photoUrl, idx) => (
            <button
              key={`${review.id}-photo-${idx}`}
              type="button"
              className="si-review-photo-btn"
              onClick={() => onOpenPhoto && onOpenPhoto(photoUrl, `${review.productName} review photo ${idx + 1}`)}
              aria-label={`Open review photo ${idx + 1}`}
            >
              <img src={photoUrl} alt={`${review.productName} customer photo ${idx + 1}`} />
            </button>
          ))}
        </div>
      )}

      <div className="si-review-foot">
        <span>
          <strong>{review.authorName}</strong> · {formatDateIN(review.createdAt)}
        </span>

        <div className="si-review-actions">
          {onToggleHelpful && !review.isOwner && (
            <button
              type="button"
              className={`si-review-action-btn ${review.viewerHasVoted ? "active" : ""}`}
              onClick={() => onToggleHelpful(review.id)}
            >
              <ThumbsUp size={13} />
              {t("reviews.helpfulCount", { count: review.helpfulCount || 0 })}
            </button>
          )}

          {review.isOwner && onEdit && (
            <button
              type="button"
              className="si-review-action-btn"
              onClick={() => onEdit(review)}
            >
              <Pencil size={13} />
              Edit
            </button>
          )}

          {review.isOwner && onDelete && (
            <button
              type="button"
              className="si-review-action-btn"
              onClick={() => onDelete(review.id)}
            >
              <Trash2 size={13} />
              {t("common.delete")}
            </button>
          )}

          {onReport && !review.isOwner && (
            <button
              type="button"
              className="si-review-action-btn"
              onClick={() => setReportOpen((prev) => !prev)}
            >
              <Flag size={13} />
              {t("reviews.reportReview")}
            </button>
          )}
        </div>
      </div>

      {reportOpen && (
        <form className="si-review-report-box" onSubmit={handleSubmitReport}>
          <strong style={{ fontSize: 13 }}>{t("reviews.reportTitle")}</strong>
          <select value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
            <option value="spam">{t("reviews.reportReasonSpam")}</option>
            <option value="inappropriate">{t("reviews.reportReasonInappropriate")}</option>
            <option value="fake">{t("reviews.reportReasonFake")}</option>
            <option value="image">{t("reviews.reportReasonImage")}</option>
          </select>
          <input
            type="text"
            maxLength={140}
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder={t("reviews.reportDetails")}
          />
          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" className="si-btn si-btn-primary si-btn-sm" disabled={reporting}>
              {reporting ? t("common.submitting") : t("reviews.submitReport")}
            </button>
            <button
              type="button"
              className="si-btn si-btn-outline si-btn-sm"
              onClick={() => setReportOpen(false)}
            >
              {t("common.cancel")}
            </button>
          </div>
        </form>
      )}
    </article>
  );
}