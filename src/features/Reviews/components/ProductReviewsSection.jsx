import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, MessageSquarePlus } from "lucide-react";
import { reviewApi } from "../../../services";
import { useAuth, useToast } from "../../../hooks";
import { RatingSummary } from "./RatingSummary";
import { ReviewCard } from "./ReviewCard";
import { ReviewModalForm } from "./ReviewModalForm";
import { ReviewImageLightbox } from "./ReviewImageLightbox";
import "../styles/reviews.css";

export function ProductReviewsSection({ product }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    averageRating: 0,
    totalCount: 0,
    verifiedCount: 0,
    breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRating, setSelectedRating] = useState(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState("recent");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [lightbox, setLightbox] = useState({ url: "", alt: "" });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadProductReviews = useCallback(
    async (signal) => {
      if (!product?.id) return;
      setLoading(true);
      setError("");
      try {
        const data = await reviewApi.getProductReviews(
          product.id,
          {
            rating: selectedRating,
            verifiedOnly: verifiedOnly ? "true" : "",
            sort
          },
          signal
        );
        if (!signal?.aborted) {
          setReviews(data?.reviews || []);
          setSummary(
            data?.summary || {
              averageRating: 0,
              totalCount: 0,
              verifiedCount: 0,
              breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
            }
          );
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load customer reviews.");
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [product?.id, selectedRating, verifiedOnly, sort]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadProductReviews(controller.signal);
    return () => controller.abort();
  }, [loadProductReviews]);

  const handleOpenWrite = () => {
    if (!user) {
      showToast(t("reviews.loginToReview"), "info");
      navigate("/login");
      return;
    }
    setEditingReview(null);
    setModalOpen(true);
  };

  const handleToggleHelpful = async (reviewId) => {
    if (!user) {
      showToast(t("reviews.loginToReview"), "info");
      return;
    }
    try {
      const res = await reviewApi.toggleHelpful(reviewId);
      setReviews((prev) =>
        prev.map((item) =>
          item.id === reviewId
            ? {
                ...item,
                helpfulCount: res.helpfulCount,
                viewerHasVoted: res.viewerHasVoted
              }
            : item
        )
      );
    } catch (err) {
      showToast(err.message || "Could not update helpful vote.", "error");
    }
  };

  const handleReport = async (reviewId, reason) => {
    if (!user) {
      showToast(t("reviews.loginToReview"), "info");
      return;
    }
    try {
      await reviewApi.reportReview(reviewId, reason);
      showToast("Review flagged for admin moderation.", "success");
    } catch (err) {
      showToast(err.message || "Could not submit report.", "error");
    }
  };

  const handleConfirmDelete = async (reviewId) => {
    try {
      await reviewApi.deleteReview(reviewId);
      setConfirmDeleteId(null);
      showToast("Your review was deleted.", "info");
      loadProductReviews();
    } catch (err) {
      showToast(err.message || "Failed to delete review.", "error");
    }
  };

  return (
    <section className="si-pdp-reviews" aria-labelledby="pdp-reviews-heading">
      <div className="sport-section-head" style={{ marginBottom: 18 }}>
        <div>
          <span className="si-kicker">
            {t(`sports.names.${product.sportSlug}`, { defaultValue: product.sportName })}
          </span>
          <h2 id="pdp-reviews-heading" className="si-section-title">
            {t("reviews.pdpSectionTitle")}
          </h2>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="si-btn si-btn-primary si-btn-sm"
            onClick={handleOpenWrite}
          >
            <MessageSquarePlus size={15} />
            {t("reviews.writeReviewBtn")}
          </button>
          <Link
            to={`/reviews?sport=${product.sportSlug}`}
            className="si-btn si-btn-outline si-btn-sm"
          >
            {t("reviews.viewAllReviews")}
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {error && <div className="si-form-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="si-pdp-reviews-grid">
        <RatingSummary
          summary={summary}
          selectedRating={selectedRating}
          onSelectRating={setSelectedRating}
        />

        <div>
          <div className="si-card si-reviews-toolbar">
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
              />
              <span>{t("reviews.verifiedOnly")}</span>
            </label>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label={t("reviews.sortLabel")}
              style={{ marginLeft: "auto" }}
            >
              <option value="recent">{t("reviews.sortRecent")}</option>
              <option value="highest">{t("reviews.sortHighest")}</option>
              <option value="lowest">{t("reviews.sortLowest")}</option>
              <option value="helpful">{t("reviews.sortHelpful")}</option>
            </select>

            {selectedRating && (
              <button
                type="button"
                className="si-btn si-btn-outline si-btn-sm"
                onClick={() => setSelectedRating(null)}
              >
                {t("common.clear")} ({selectedRating}★)
              </button>
            )}
          </div>

          {confirmDeleteId && (
            <div
              className="si-card"
              role="alert"
              style={{
                padding: 14,
                marginBottom: 14,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
                borderColor: "var(--tricolour-saffron)"
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 600 }}>
                Delete this review permanently?
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="si-btn si-btn-primary si-btn-sm"
                  onClick={() => handleConfirmDelete(confirmDeleteId)}
                >
                  {t("common.delete")}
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

          {loading ? (
            <div className="si-card" style={{ padding: 24, fontSize: 13, color: "var(--ink-muted)" }}>
              {t("common.loading")}
            </div>
          ) : reviews.length === 0 ? (
            <div className="si-card" style={{ padding: 28, textAlign: "center" }}>
              <strong style={{ display: "block", fontSize: 16, marginBottom: 6 }}>
                {t("reviews.noReviewsTitle")}
              </strong>
              <p style={{ margin: "0 0 14px", fontSize: 13, color: "var(--ink-secondary)" }}>
                {t("reviews.noReviewsDesc")}
              </p>
              <button
                type="button"
                className="si-btn si-btn-primary si-btn-sm"
                onClick={handleOpenWrite}
              >
                {t("reviews.beFirstReview")}
              </button>
            </div>
          ) : (
            <div className="si-reviews-list">
              {reviews.map((rev) => (
                <ReviewCard
                  key={rev.id}
                  review={rev}
                  onToggleHelpful={handleToggleHelpful}
                  onReport={handleReport}
                  onEdit={(item) => {
                    setEditingReview(item);
                    setModalOpen(true);
                  }}
                  onDelete={(id) => setConfirmDeleteId(id)}
                  onOpenPhoto={(url, alt) => setLightbox({ url, alt })}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <ReviewModalForm
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingReview(null);
        }}
        onSaved={() => loadProductReviews()}
        initialProductId={product.id}
        initialSportSlug={product.sportSlug}
        editingReview={editingReview}
        lockProduct
      />

      <ReviewImageLightbox
        imageUrl={lightbox.url}
        altText={lightbox.alt}
        onClose={() => setLightbox({ url: "", alt: "" })}
      />
    </section>
  );
}
