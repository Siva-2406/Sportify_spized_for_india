import { useEffect, useMemo, useState } from "react";
import { Star, Upload, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ALL_CATALOG_PRODUCTS, ALL_SPORTS } from "../../Sports";
import { reviewApi } from "../../../services";
import { useToast } from "../../../hooks";
import {
  FIT_FEEDBACK_OPTIONS,
  isValidReviewPhotoDataUrl,
  validateReviewDraft
} from "../utils/reviewLogic";

const ALLOWED_IMAGE_MIME = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_RAW_PHOTO_BYTES = 480 * 1024; // keeps base64 safely under 650 KB limit

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export function ReviewModalForm({
  open,
  onClose,
  onSaved,
  initialProductId = "",
  initialSportSlug = "cricket",
  editingReview = null,
  lockProduct = false
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [sportSlug, setSportSlug] = useState(initialSportSlug || "cricket");
  const [productId, setProductId] = useState(initialProductId || "");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [fitFeedback, setFitFeedback] = useState("");
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const sportProducts = useMemo(
    () => ALL_CATALOG_PRODUCTS.filter((p) => p.sportSlug === sportSlug),
    [sportSlug]
  );

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editingReview) {
      setSportSlug(editingReview.sportSlug || "cricket");
      setProductId(editingReview.productId || "");
      setRating(editingReview.rating || 5);
      setTitle(editingReview.title || "");
      setComment(editingReview.comment || "");
      setFitFeedback(editingReview.fitFeedback || "");
      setPhotos(Array.isArray(editingReview.photos) ? editingReview.photos : []);
      return;
    }

    const nextSport = initialSportSlug && initialSportSlug !== "all" ? initialSportSlug : "cricket";
    setSportSlug(nextSport);
    const matching = ALL_CATALOG_PRODUCTS.filter((p) => p.sportSlug === nextSport);
    const preferred =
      initialProductId && ALL_CATALOG_PRODUCTS.some((p) => p.id === initialProductId)
        ? initialProductId
        : matching[0]?.id || ALL_CATALOG_PRODUCTS[0]?.id || "";
    setProductId(preferred);
    setRating(5);
    setTitle("");
    setComment("");
    setFitFeedback("");
    setPhotos([]);
  }, [open, editingReview, initialProductId, initialSportSlug]);

  if (!open) return null;

  const handleSportChange = (nextSlug) => {
    setSportSlug(nextSlug);
    const matching = ALL_CATALOG_PRODUCTS.filter((p) => p.sportSlug === nextSlug);
    setProductId(matching[0]?.id || "");
  };

  const handlePhotoUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    setError("");

    if (photos.length + files.length > 3) {
      setError("You can attach up to 3 kit photos per review.");
      return;
    }

    const added = [];
    for (const file of files) {
      if (!ALLOWED_IMAGE_MIME.has(file.type)) {
        setError(`"${file.name}" rejected. Only PNG, JPEG, or WebP images are allowed.`);
        return;
      }
      if (file.size > MAX_RAW_PHOTO_BYTES) {
        setError(`"${file.name}" exceeds 480 KB. Please choose a smaller photo.`);
        return;
      }
      try {
        const dataUrl = await readFileAsDataUrl(file);
        if (!isValidReviewPhotoDataUrl(dataUrl)) {
          setError(`"${file.name}" failed image validation.`);
          return;
        }
        added.push(dataUrl);
      } catch (err) {
        setError(err.message || "Could not process selected photo.");
        return;
      }
    }

    setPhotos((prev) => [...prev, ...added].slice(0, 3));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const check = validateReviewDraft({
      productId,
      rating,
      title,
      comment,
      photos
    });

    if (!check.valid) {
      setError(check.errors[0]);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        productId,
        rating,
        title: title.trim(),
        comment: comment.trim(),
        fitFeedback: fitFeedback || null,
        photos
      };

      const data = editingReview
        ? await reviewApi.updateReview(editingReview.id, payload)
        : await reviewApi.createReview(payload);

      showToast(
        editingReview
          ? "Review updated successfully."
          : "Thank you! Your review has been published.",
        "success"
      );
      if (onSaved) onSaved(data?.review || null);
      if (onClose) onClose();
    } catch (err) {
      setError(err.message || "Unable to publish review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="si-review-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={editingReview ? "Edit Customer Review" : t("reviews.modalTitle")}
      onClick={onClose}
    >
      <div className="si-review-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="si-review-modal-head">
          <h2>{editingReview ? "Edit Your Review" : t("reviews.modalTitle")}</h2>
          <button
            type="button"
            className="si-icon-btn"
            aria-label={t("common.close")}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <form className="si-review-form" onSubmit={handleSubmit}>
          {error && (
            <div className="si-form-error" role="alert">
              {error}
            </div>
          )}

          {!editingReview && !lockProduct && (
            <>
              <label>
                <span>{t("reviews.selectSport")}</span>
                <select
                  value={sportSlug}
                  onChange={(e) => handleSportChange(e.target.value)}
                >
                  {ALL_SPORTS.map((sport) => (
                    <option key={sport.slug} value={sport.slug}>
                      {t(`sports.names.${sport.slug}`, { defaultValue: sport.name })}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>{t("reviews.selectProduct")}</span>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                >
                  {sportProducts.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {prod.name} ({prod.garmentLabel})
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          <div>
            <span
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 600,
                color: "var(--ink-primary)",
                marginBottom: 6
              }}
            >
              {t("reviews.yourRating")}
            </span>
            <div className="si-star-picker" role="group" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`si-star-pick-btn ${rating >= star ? "active" : ""}`}
                  onClick={() => setRating(star)}
                  aria-label={`${star} stars`}
                  aria-pressed={rating === star}
                >
                  <Star size={18} fill={rating >= star ? "currentColor" : "none"} />
                </button>
              ))}
            </div>
          </div>

          <label>
            <span>Fit Feedback ({t("common.optional")})</span>
            <select value={fitFeedback} onChange={(e) => setFitFeedback(e.target.value)}>
              <option value="">Not specified</option>
              {FIT_FEEDBACK_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>{t("reviews.reviewTitleLabel")}</span>
            <input
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("reviews.reviewTitlePlaceholder")}
            />
          </label>

          <label>
            <span>{t("reviews.reviewDescLabel")}</span>
            <textarea
              required
              minLength={10}
              maxLength={1500}
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t("reviews.reviewDescPlaceholder")}
            />
          </label>

          <div>
            <span
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 600,
                color: "var(--ink-primary)",
                marginBottom: 6
              }}
            >
              {t("reviews.uploadPhotosLabel")}
            </span>
            <label
              className="si-btn si-btn-outline si-btn-sm"
              style={{
                display: "inline-flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                cursor: photos.length >= 3 ? "not-allowed" : "pointer"
              }}
            >
              <Upload size={14} />
              <span>Attach Photos ({photos.length}/3)</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                disabled={photos.length >= 3}
                onChange={handlePhotoUpload}
                style={{ display: "none" }}
              />
            </label>
            <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--ink-muted)" }}>
              {t("reviews.uploadPhotosHint")}
            </p>

            {photos.length > 0 && (
              <div className="si-review-photos" style={{ marginTop: 10 }}>
                {photos.map((url, idx) => (
                  <div key={`draft-photo-${idx}`} style={{ position: "relative" }}>
                    <div className="si-review-photo-btn">
                      <img src={url} alt={`Draft upload ${idx + 1}`} />
                    </div>
                    <button
                      type="button"
                      className="si-icon-btn"
                      aria-label={`Remove photo ${idx + 1}`}
                      onClick={() =>
                        setPhotos((prev) => prev.filter((_, i) => i !== idx))
                      }
                      style={{
                        position: "absolute",
                        top: -6,
                        right: -6,
                        width: 22,
                        height: 22,
                        background: "var(--bg-surface)",
                        border: "1px solid var(--border-strong)"
                      }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
            <button
              type="button"
              className="si-btn si-btn-outline"
              onClick={onClose}
              disabled={submitting}
            >
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              className="si-btn si-btn-primary"
              disabled={submitting}
            >
              {submitting
                ? t("common.submitting")
                : editingReview
                  ? t("common.save")
                  : t("reviews.submitReview")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
