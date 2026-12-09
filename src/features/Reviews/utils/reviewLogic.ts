export type FitFeedback = "runs_small" | "true_to_size" | "runs_large";

export interface ReviewItem {
  id: string;
  userId?: number;
  authorName: string;
  productId: string;
  productName: string;
  sportSlug: string;
  sportName: string;
  rating: number;
  title: string;
  comment: string;
  fitFeedback?: FitFeedback | null;
  photos?: string[];
  verifiedPurchase: boolean;
  status?: "approved" | "pending" | "hidden" | "rejected";
  helpfulCount: number;
  viewerHasVoted?: boolean;
  isOwner?: boolean;
  reportCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ReviewSummary {
  averageRating: number;
  totalCount: number;
  verifiedCount: number;
  breakdown: Record<number, number>;
}

export const FIT_FEEDBACK_OPTIONS: { value: FitFeedback; label: string }[] = [
  { value: "runs_small", label: "Runs Small" },
  { value: "true_to_size", label: "True to Size" },
  { value: "runs_large", label: "Runs Large" }
];

export function getFitFeedbackLabel(value?: string | null): string {
  const found = FIT_FEEDBACK_OPTIONS.find((opt) => opt.value === value);
  return found ? found.label : "";
}

export function isValidReviewPhotoDataUrl(raw: unknown): boolean {
  if (typeof raw !== "string" || !raw) return false;
  if (raw.length > 650000) return false;
  return /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(raw);
}

export function validateReviewDraft(draft: {
  productId?: string;
  rating?: number;
  title?: string;
  comment?: string;
  photos?: string[];
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!draft.productId || !String(draft.productId).trim()) {
    errors.push("Select a sportswear product to review.");
  }

  const numRating = Number(draft.rating);
  if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
    errors.push("Choose a star rating between 1 and 5.");
  }

  const cleanTitle = String(draft.title || "").trim();
  if (cleanTitle.length < 3 || cleanTitle.length > 120) {
    errors.push("Headline must be between 3 and 120 characters.");
  }

  const cleanComment = String(draft.comment || "").trim();
  if (cleanComment.length < 10 || cleanComment.length > 1500) {
    errors.push("Review comment must be between 10 and 1500 characters.");
  }

  const photos = Array.isArray(draft.photos) ? draft.photos : [];
  if (photos.length > 3) {
    errors.push("Maximum 3 photos allowed per review.");
  }
  for (const photo of photos) {
    if (!isValidReviewPhotoDataUrl(photo)) {
      errors.push("All uploaded photos must be PNG, JPEG, or WebP images under 650 KB.");
      break;
    }
  }

  return { valid: errors.length === 0, errors };
}

export function computeSummaryFromReviews(reviews: ReviewItem[]): ReviewSummary {
  const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  let verifiedCount = 0;

  for (const r of reviews) {
    const rating = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
    breakdown[rating] = (breakdown[rating] || 0) + 1;
    sum += rating;
    if (r.verifiedPurchase) verifiedCount += 1;
  }

  const totalCount = reviews.length;
  const averageRating = totalCount > 0 ? Number((sum / totalCount).toFixed(2)) : 0;

  return {
    averageRating,
    totalCount,
    verifiedCount,
    breakdown
  };
}

export function filterAndSortReviews(
  reviews: ReviewItem[],
  opts: {
    sportSlug?: string;
    rating?: number | null;
    verifiedOnly?: boolean;
    query?: string;
    sort?: "recent" | "highest" | "lowest" | "helpful";
  } = {}
): ReviewItem[] {
  const q = String(opts.query || "").trim().toLowerCase();
  const filtered = reviews.filter((r) => {
    if (opts.sportSlug && opts.sportSlug !== "all" && r.sportSlug !== opts.sportSlug) {
      return false;
    }
    if (opts.rating && Number.isInteger(opts.rating) && r.rating !== opts.rating) {
      return false;
    }
    if (opts.verifiedOnly && !r.verifiedPurchase) {
      return false;
    }
    if (q) {
      const hay = `${r.title} ${r.comment} ${r.productName} ${r.sportName} ${r.authorName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (opts.sort === "highest") return b.rating - a.rating || b.createdAt.localeCompare(a.createdAt);
    if (opts.sort === "lowest") return a.rating - b.rating || b.createdAt.localeCompare(a.createdAt);
    if (opts.sort === "helpful") {
      return (b.helpfulCount || 0) - (a.helpfulCount || 0) || b.createdAt.localeCompare(a.createdAt);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}
