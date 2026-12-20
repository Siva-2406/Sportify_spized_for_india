import { apiRequest } from "./apiClient";

export const orderApi = {
  getMyOrders(signal) {
    return apiRequest("/api/orders", { signal });
  },

  getOrderById(orderId, signal) {
    return apiRequest(`/api/orders/${encodeURIComponent(orderId)}`, { signal });
  },

  getOrderTracking(orderId, signal) {
    return apiRequest(`/api/orders/${encodeURIComponent(orderId)}/tracking`, {
      signal
    });
  },

  placeOrder(payload) {
    return apiRequest("/api/orders", {
      method: "POST",
      body: payload
    });
  },

  cancelOrder(orderId, reason) {
    return apiRequest(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: "POST",
      body: { reason }
    });
  },

  reorderItems(orderId) {
    return apiRequest(`/api/orders/${encodeURIComponent(orderId)}/reorder`, {
      method: "POST"
    });
  }
};
