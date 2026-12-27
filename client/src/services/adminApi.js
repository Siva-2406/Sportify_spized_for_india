import { apiRequest } from "./apiClient";

export const adminApi = {

  // Get reviews for admin moderation
  getReviews(filters = {}, signal) {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (
        value !== undefined &&
        value !== null &&
        value !== "" &&
        value !== false
      ) {
        params.set(key, String(value));
      }
    });

    return apiRequest(
      `/api/admin/reviews?${params.toString()}`,
      { signal }
    );
  },

  // Approve, hide or reject a review
  updateReviewStatus(reviewId, status, note = "") {
    return apiRequest(
      `/api/admin/reviews/${encodeURIComponent(reviewId)}/status`,
      {
        method: "PATCH",
        body: { status, note }
      }
    );
  },

  // Permanently delete a review
  deleteReview(reviewId) {
    return apiRequest(
      `/api/admin/reviews/${encodeURIComponent(reviewId)}`,
      {
        method: "DELETE"
      }
    );
  },


  getSports(signal) {
    return apiRequest("/api/admin/sports", { signal });
  },

  updateSport(slug, isActive) {
    return apiRequest(
      `/api/admin/sports/${encodeURIComponent(slug)}`,
      {
        method: "PATCH",
        body: { isActive }
      }
    );
  },
  getProducts(signal) {
    return apiRequest("/api/admin/products", { signal });
  },

  updateProduct(productId, data) {
    return apiRequest(
      `/api/admin/products/${encodeURIComponent(productId)}`,
     {
       method: "PATCH",
       body: data
      }
    );
  },
  getDashboard(signal) {
    return apiRequest("/api/admin/dashboard", { signal });
  },

  updateOrderStatus(orderId, status) {
    return apiRequest(
      `/api/admin/orders/${encodeURIComponent(orderId)}/status`,
      {
        method: "PATCH",
        body: { status }
      }
    );
  },

  getCustomers(search = "", page = 1, signal, filters = {}) {
    const params = new URLSearchParams({
      search,
      page: String(page)
    });
    if (filters?.state) params.set("state", filters.state);
    if (filters?.district) params.set("district", filters.district);

    return apiRequest(
      `/api/admin/customers?${params.toString()}`,
      { signal }
    );
  },

  getCustomerDetail(customerId, signal) {
    return apiRequest(
      `/api/admin/customers/${encodeURIComponent(customerId)}`,
      { signal }
    );
  },

  getCustomerOrders(customerId, signal) {
    return apiRequest(
      `/api/admin/customers/${encodeURIComponent(customerId)}/orders`,
      { signal }
    );
  }
};