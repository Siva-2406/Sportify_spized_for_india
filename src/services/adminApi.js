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
  }
};
