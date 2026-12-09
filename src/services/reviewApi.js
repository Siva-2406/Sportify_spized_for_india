import { apiRequest } from "./apiClient";

export const reviewApi = {
  getReviews(params = {}, signal) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "" && value !== false) {
        search.set(key, String(value));
      }
    });
    const qs = search.toString();
    return apiRequest(`/api/reviews${qs ? `?${qs}` : ""}`, { signal });
  },

  getProductReviews(productId, params = {}, signal) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "" && value !== false) {
        search.set(key, String(value));
      }
    });
    const qs = search.toString();
    return apiRequest(
      `/api/products/${encodeURIComponent(productId)}/reviews${qs ? `?${qs}` : ""}`,
      { signal }
    );
  },

  getSportReviews(sportSlug, params = {}, signal) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "" && value !== false) {
        search.set(key, String(value));
      }
    });
    const qs = search.toString();
    return apiRequest(
      `/api/sports/${encodeURIComponent(sportSlug)}/reviews${qs ? `?${qs}` : ""}`,
      { signal }
    );
  },

  createReview(payload) {
    return apiRequest("/api/reviews", {
      method: "POST",
      body: payload
    });
  },

  updateReview(reviewId, payload) {
    return apiRequest(`/api/reviews/${encodeURIComponent(reviewId)}`, {
      method: "PUT",
      body: payload
    });
  },

  deleteReview(reviewId) {
    return apiRequest(`/api/reviews/${encodeURIComponent(reviewId)}`, {
      method: "DELETE"
    });
  },

  toggleHelpful(reviewId) {
    return apiRequest(`/api/reviews/${encodeURIComponent(reviewId)}/helpful`, {
      method: "POST"
    });
  },

  reportReview(reviewId, reason) {
    return apiRequest(`/api/reviews/${encodeURIComponent(reviewId)}/report`, {
      method: "POST",
      body: { reason }
    });
  }
};
