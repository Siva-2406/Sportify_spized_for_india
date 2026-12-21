import { apiRequest } from "./apiClient";

export const subscriptionApi = {
  getPlan() {
    return apiRequest("/api/subscriptions/plan");
  },
  getMySubscription() {
    return apiRequest("/api/subscriptions/me");
  },
  createOrder(provider = "razorpay") {
    return apiRequest("/api/subscriptions/create-order", {
      method: "POST",
      body: { provider }
    });
  },
  verifyRazorpay(payload) {
    return apiRequest("/api/subscriptions/verify", {
      method: "POST",
      body: payload
    });
  },
  adminList(status = "") {
    const qs = status ? `?status=${encodeURIComponent(status)}` : "";
    return apiRequest(`/api/admin/subscriptions${qs}`);
  },
  adminUpdatePlan(payload) {
    return apiRequest("/api/admin/subscriptions/plan", {
      method: "PATCH",
      body: payload
    });
  }
};
