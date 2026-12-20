import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MessageSquarePlus } from "lucide-react";

import { reviewApi } from "../../../services";
import { useAuth, useToast, useCatalogue } from "../../../hooks";
import { RatingSummary } from "../components/RatingSummary";
import { ReviewCard } from "../components/ReviewCard";
import { ReviewModalForm } from "../components/ReviewModalForm";
import { ReviewImageLightbox } from "../components/ReviewImageLightbox";
import "../styles/reviews.css";

export function ReviewsPage() {
  const { user } = useAuth();
  return <ReviewsPageContent key={user?.id ?? "guest"}  />;
}

function ReviewsPageContent() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { products, sports, ready } = useCatalogue();

    const activeSports = useMemo(
      () => sports.filter((sport) => sport.products.length > 0),
      [sports]
    );
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSportParam = searchParams.get("sport") || "all";

  const [sportSlug, setSportSlug] = useState(initialSportParam);
  const [productId, setProductId] = useState("all");
  const [selectedRating, setSelectedRating] = useState(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);

  const [reviews, setReviews] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [myLoading, setMyLoading] = useState(true);
  const [myError, setMyError] = useState("");
  const [revision, setRevision] = useState(0);
  const refreshReviews = () => setRevision((value) => value + 1);
  const customer = user?.role === "customer";

  useEffect(() => {
    if (!customer) return;
    const controller = new AbortController();
    setMyLoading(true);
    setMyError("");
    reviewApi.getMyReviews(undefined, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setMyReviews(data.reviews || []);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setMyError(err.message || "Unable to load your reviews.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setMyLoading(false);
      });
    return () => controller.abort();
  }, [customer, user?.id, revision]);
  const [summary, setSummary] = useState({
    averageRating: 0,
    totalCount: 0,
    verifiedCount: 0,
    breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [lightbox, setLightbox] = useState({ url: "", alt: "" });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    const paramSport = searchParams.get("sport") || "all";
    setSportSlug(paramSport);
    setProductId("all");
    setPage(1);
  }, [searchParams]);

  const productFilterOptions = useMemo(() => {
    if (sportSlug === "all") return products;

    return products.filter(
      (p) => p.sportSlug === sportSlug
    );
  }, [products, sportSlug]);
  useEffect(() => {
    if (!ready) return;

    if (
      sportSlug !== "all" &&
      !activeSports.some((sport) => sport.slug === sportSlug)
    ) {
      setSportSlug("all");
      setProductId("all");
      setPage(1);
      setSearchParams({}, { replace: true });
      return;
    }

    if (
      productId !== "all" &&
      !productFilterOptions.some((p) => p.id === productId)
    ) {
      setProductId("all");
      setPage(1);
    }
  }, [
    ready,
    sportSlug,
    productId,
    activeSports,
    productFilterOptions,
    setSearchParams
  ]);
  const fetchReviews = useCallback(
    async (signal) => {
      setLoading(true);
      setError("");
      try {
        const data = await reviewApi.getReviews(
          {
            sportSlug: sportSlug !== "all" ? sportSlug : "",
            productId: productId !== "all" ? productId : "",
            rating: selectedRating,
            verifiedOnly: verifiedOnly ? "true" : "",
            q: search.trim(),
            sort,
            page,
            limit: 12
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
          setPagination(data?.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 });
        }
      } catch (err) {
        if (!signal?.aborted && err.name !== "AbortError") {
          setError(err.message || "Unable to fetch reviews from backend.");
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [sportSlug, productId, selectedRating, verifiedOnly, search, sort, page]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchReviews(controller.signal);
    return () => controller.abort();
  }, [fetchReviews, revision]);

  const handleSportFilterChange = (nextSlug) => {
    setSportSlug(nextSlug);
    setProductId("all");
    setPage(1);
    if (nextSlug === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ sport: nextSlug });
    }
  };

  const handleOpenWrite = () => {
    if (!user) {
      showToast(t("reviews.loginToReview"), "info");
      navigate("/login");
      return;
    }
    if (!customer) {
      showToast("Customer access required.", "info");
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
      showToast("Review reported for admin moderation.", "success");
      return true;
    } catch (err) {
      showToast(err.message || "Could not submit report.", "error");
      return false;
    }
  };

  const handleConfirmDelete = async (reviewId) => {
    try {
      await reviewApi.deleteReview(reviewId);
      setConfirmDeleteId(null);
      showToast("Review deleted.", "info");
      refreshReviews();
    } catch (err) {
      showToast(err.message || "Could not delete review.", "error");
    }
  };

  return (
    <div className="si-reviews-page">
      <div className="si-container">
        <div className="si-reviews-head">
          <div>
            <span className="si-kicker">{t("reviews.pageKicker")}</span>
            <h1>{t("reviews.pageTitle")}</h1>
            <p>{t("reviews.pageSubtitle")}</p>
          </div>
          {(!user || customer) && (
            <button
              type="button"
              className="si-btn si-btn-primary"
              onClick={handleOpenWrite}
            >
              <MessageSquarePlus size={17} />
              {t("reviews.writeReviewBtn")}
            </button>
          )}
        </div>

        {error && <div className="si-form-error" style={{ marginBottom: 18 }}>{error}</div>}

      {confirmDeleteId && (
              <div
                className="si-card"
                role="alert"
                style={{
                  padding: 14,
                  marginBottom: 16,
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

      {customer && (
        <section className="si-card" style={{ padding: 18, marginBottom: 20 }}>
          <h2>My Reviews</h2>
          <p>Only you can see your private review status here.</p>
          {myLoading ? <p>Loading your reviews...</p> : myError ? (
            <div role="alert">{myError} <button type="button" onClick={refreshReviews}>Retry</button></div>
          ) : myReviews.length === 0 ? <p>No reviews submitted yet.</p> : (
            <div className="si-reviews-list">
              {myReviews.map((rev) => (
                <ReviewCard key={rev.id} review={rev}
                  onEdit={(item) => { setEditingReview(item); setModalOpen(true); }}
                  onDelete={(id) => setConfirmDeleteId(id)}
                  onOpenPhoto={(url, alt) => setLightbox({ url, alt })}
                />
              ))}
            </div>
          )}
        </section>
      )}

        <div className="si-reviews-layout">
          <RatingSummary
            summary={summary}
            selectedRating={selectedRating}
            onSelectRating={(next) => {
              setSelectedRating(next);
              setPage(1);
            }}
          />

          <div>
            <div className="si-card si-reviews-toolbar">
              <select
                value={sportSlug}
                onChange={(e) => handleSportFilterChange(e.target.value)}
                aria-label={t("reviews.filterSport")}
              >
                <option value="all">{t("reviews.allSports")}</option>
                {activeSports.map((sport) => (
                  <option key={sport.slug} value={sport.slug}>
                    {t(`sports.names.${sport.slug}`, { defaultValue: sport.name })}
                  </option>
                ))}
              </select>

              <select
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value);
                  setPage(1);
                }}
                aria-label={t("reviews.filterProduct")}
              >
                <option value="all">{t("reviews.allProducts")}</option>
                {productFilterOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedRating || ""}
                onChange={(e) => {
                  setSelectedRating(e.target.value ? Number(e.target.value) : null);
                  setPage(1);
                }}
                aria-label={t("reviews.filterRating")}
              >
                <option value="">{t("reviews.allRatings")}</option>
                {[5, 4, 3, 2, 1].map((s) => (
                  <option key={s} value={s}>
                    {t("reviews.starsOnly", { stars: s })}
                  </option>
                ))}
              </select>

              <input
                type="search"
                className="si-reviews-search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={t("reviews.searchPlaceholder")}
              />

              <label
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 13,
                  cursor: "pointer"
                }}
              >
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => {
                    setVerifiedOnly(e.target.checked);
                    setPage(1);
                  }}
                />
                <span>{t("reviews.verifiedOnly")}</span>
              </label>

              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                aria-label={t("reviews.sortLabel")}
              >
                <option value="recent">{t("reviews.sortRecent")}</option>
                <option value="highest">{t("reviews.sortHighest")}</option>
                <option value="lowest">{t("reviews.sortLowest")}</option>
                <option value="helpful">{t("reviews.sortHelpful")}</option>
              </select>
            </div>

            {loading ? (
              <div className="si-card" style={{ padding: 28, fontSize: 14, color: "var(--ink-muted)" }}>
                {t("common.loading")}
              </div>
            ) : reviews.length === 0 ? (
              <div className="si-card" style={{ padding: 36, textAlign: "center" }}>
                <strong style={{ display: "block", fontSize: 18, marginBottom: 8 }}>
                  {t("reviews.noReviewsTitle")}
                </strong>
                <p style={{ margin: "0 0 16px", fontSize: 14, color: "var(--ink-secondary)" }}>
                  {t("reviews.noReviewsDesc")}
                </p>
                {(!user || customer) && (
                  <button
                    type="button"
                    className="si-btn si-btn-primary"
                    onClick={handleOpenWrite}
                  >
                    {t("reviews.beFirstReview")}
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="si-reviews-list">
                  {reviews.map((rev) => (
                    <ReviewCard
                      key={rev.id}
                      review={rev}
                      onToggleHelpful={customer && !rev.isOwner ? handleToggleHelpful : undefined}
                      onReport={customer && !rev.isOwner ? handleReport : undefined}
                      onEdit={(item) => {
                        setEditingReview(item);
                        setModalOpen(true);
                      }}
                      onDelete={(id) => setConfirmDeleteId(id)}
                      onOpenPhoto={(url, alt) => setLightbox({ url, alt })}
                    />
                  ))}
                </div>

                {pagination.totalPages > 1 && (
                  <div className="si-admin-pagination" style={{ justifyContent: "center", marginTop: 24 }}>
                    <button
                      type="button"
                      className="si-btn si-btn-outline si-btn-sm"
                      disabled={pagination.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      {t("reviews.previousPage")}
                    </button>
                    <span className="tabular-nums">
                      {t("reviews.pageOf", {
                        page: pagination.page,
                        totalPages: pagination.totalPages
                      })}
                    </span>
                    <button
                      type="button"
                      className="si-btn si-btn-outline si-btn-sm"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    >
                      {t("reviews.nextPage")}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <ReviewModalForm
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingReview(null);
        }}
        onSaved={refreshReviews}
        initialSportSlug={sportSlug !== "all" ? sportSlug : "cricket"}
        initialProductId={productId !== "all" ? productId : ""}
        editingReview={editingReview}
      />

      <ReviewImageLightbox
        imageUrl={lightbox.url}
        altText={lightbox.alt}
        onClose={() => setLightbox({ url: "", alt: "" })}
      />
    </div>
  );
}