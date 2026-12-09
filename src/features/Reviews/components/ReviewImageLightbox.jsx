import { X } from "lucide-react";

export function ReviewImageLightbox({ imageUrl, altText, onClose }) {
  if (!imageUrl) return null;

  return (
    <div
      className="si-review-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={altText || "Customer photo"}
      onClick={onClose}
    >
      <div className="si-lightbox-card" onClick={(e) => e.stopPropagation()}>
        <div className="si-review-modal-head">
          <span style={{ fontSize: 13, fontWeight: 600 }}>{altText || "Customer Kit Photo"}</span>
          <button
            type="button"
            className="si-icon-btn"
            aria-label="Close photo preview"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>
        <img src={imageUrl} alt={altText || "Customer sportswear review"} />
      </div>
    </div>
  );
}
