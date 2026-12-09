import test from "node:test";
import assert from "node:assert/strict";
import {
  computeSummaryFromReviews,
  filterAndSortReviews,
  getFitFeedbackLabel,
  isValidReviewPhotoDataUrl,
  validateReviewDraft
} from "../utils/reviewLogic";

test("computeSummaryFromReviews returns zeroed honest summary when no reviews exist", () => {
  const summary = computeSummaryFromReviews([]);
  assert.equal(summary.averageRating, 0);
  assert.equal(summary.totalCount, 0);
  assert.equal(summary.verifiedCount, 0);
  assert.deepEqual(summary.breakdown, { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
});

test("computeSummaryFromReviews computes exact average, breakdown, and verified count", () => {
  const summary = computeSummaryFromReviews([
    {
      id: "1",
      authorName: "Aarav",
      productId: "cricket-match-jersey",
      productName: "Cricket Jersey",
      sportSlug: "cricket",
      sportName: "Cricket",
      rating: 5,
      title: "Match ready",
      comment: "Crisp sublimation and breathable weave.",
      verifiedPurchase: true,
      helpfulCount: 3,
      createdAt: "2026-10-01T10:00:00.000Z"
    },
    {
      id: "2",
      authorName: "Diya",
      productId: "cricket-polo-jersey",
      productName: "Cricket Polo",
      sportSlug: "cricket",
      sportName: "Cricket",
      rating: 4,
      title: "Solid collar",
      comment: "Clean stitching across shoulders.",
      verifiedPurchase: false,
      helpfulCount: 1,
      createdAt: "2026-10-02T10:00:00.000Z"
    }
  ]);
  assert.equal(summary.totalCount, 2);
  assert.equal(summary.verifiedCount, 1);
  assert.equal(summary.averageRating, 4.5);
  assert.equal(summary.breakdown[5], 1);
  assert.equal(summary.breakdown[4], 1);
});

test("validateReviewDraft enforces headline, comment, rating bounds, and image MIME safety", () => {
  const validPng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ";
  assert.equal(isValidReviewPhotoDataUrl(validPng), true);
  assert.equal(isValidReviewPhotoDataUrl("data:image/svg+xml;base64,PHN2Zz4="), false);

  const bad = validateReviewDraft({
    productId: "",
    rating: 6,
    title: "Ok",
    comment: "Short",
    photos: ["data:image/svg+xml;base64,PHN2Zz4="]
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.length >= 4);

  const good = validateReviewDraft({
    productId: "kabaddi-match-vest",
    rating: 5,
    title: "Built for intense mat raids",
    comment: "Stretch fabric held up cleanly through three inter-college rounds.",
    photos: [validPng]
  });
  assert.equal(good.valid, true);
  assert.equal(good.errors.length, 0);
});

test("filterAndSortReviews filters verified, sport, star rating and sorts by helpfulness", () => {
  const sample = [
    {
      id: "r1",
      authorName: "Rohan",
      productId: "p1",
      productName: "Kabaddi Vest",
      sportSlug: "kabaddi",
      sportName: "Kabaddi",
      rating: 4,
      title: "Good",
      comment: "Comfortable fit on the mat.",
      verifiedPurchase: false,
      helpfulCount: 1,
      createdAt: "2026-10-01T10:00:00.000Z"
    },
    {
      id: "r2",
      authorName: "Kavya",
      productId: "p2",
      productName: "Tennis Dress",
      sportSlug: "tennis",
      sportName: "Tennis",
      rating: 5,
      title: "Lightweight court dress",
      comment: "Great movement across baseline sprints.",
      verifiedPurchase: true,
      helpfulCount: 9,
      createdAt: "2026-10-03T10:00:00.000Z"
    }
  ];

  const verified = filterAndSortReviews(sample, { verifiedOnly: true });
  assert.equal(verified.length, 1);
  assert.equal(verified[0].id, "r2");

  const helpful = filterAndSortReviews(sample, { sort: "helpful" });
  assert.equal(helpful[0].id, "r2");

  assert.equal(getFitFeedbackLabel("true_to_size"), "True to Size");
});
