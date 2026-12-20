import { Star, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";

export function RatingSummary({
  summary = { averageRating: 0, totalCount: 0, verifiedCount: 0, breakdown: {} },
  selectedRating = null,
  onSelectRating = null
}) {
  const { t } = useTranslation();
  const total = summary.totalCount || 0;
  const avg = summary.averageRating || 0;
  const verified = summary.verifiedCount || 0;
  const breakdown = summary.breakdown || {};

  return (
    <div className="si-card si-rating-summary-card">
      <div className="si-rating-score-row">
        <div className="si-rating-big tabular-nums">
          {total > 0 ? avg.toFixed(1) : "—"}
        </div>
        <div className="si-rating-meta">
          <div className="si-stars-row" aria-label={`${avg} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={16}
                fill={total > 0 && star <= Math.round(avg) ? "currentColor" : "none"}
              />
            ))}
          </div>
          <span>{t("reviews.totalReviews", { count: total })}</span>
          {verified > 0 && (
            <span className="si-verified-badge" style={{ width: "fit-content" }}>
              <ShieldCheck size={12} />
              {t("reviews.verifiedTotal", { count: verified })}
            </span>
          )}
        </div>
      </div>

      <div className="si-breakdown-list">
        {[5, 4, 3, 2, 1].map((stars) => {
          const count = breakdown[stars] || 0;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const isActive = Number(selectedRating) === stars;
          return (
            <button
              key={stars}
              type="button"
              className={`si-breakdown-btn ${isActive ? "active" : ""}`}
              onClick={() =>
                onSelectRating && onSelectRating(isActive ? null : stars)
              }
              disabled={!onSelectRating}
            >
              <span className="tabular-nums">{t("reviews.starsLabel", { stars })}</span>
              <div className="si-breakdown-bar">
                <div className="si-breakdown-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="tabular-nums" style={{ textAlign: "right" }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
