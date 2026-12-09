import { apiRequest } from "./apiClient";

export const adminApi = {
  getDashboard(signal) {
    return apiRequest("/api/admin/dashboard", { signal });
  },

  updateOrderStatus(orderId, status) {
    return apiRequest(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
      method: "PATCH",
      body: { status }
    });
  },

  getReviews(params = {}, signal) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        search.set(key, String(value));
      }
    });
    const qs = search.toString();
    return apiRequest(`/api/admin/reviews${qs ? `?${qs}` : ""}`, { signal });
  },

  updateReviewStatus(reviewId, status, note = "") {
    return apiRequest(`/api/admin/reviews/${encodeURIComponent(reviewId)}/status`, {
      method: "PATCH",
      body: { status, note }
    });
  },

  deleteReview(reviewId) {
    return apiRequest(`/api/admin/reviews/${encodeURIComponent(reviewId)}`, {
      method: "DELETE"
    });
  }
};
