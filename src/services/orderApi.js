import { apiRequest } from "./apiClient";

export const orderApi = {
  getMyOrders(signal) {
    return apiRequest("/api/orders", { signal });
  },

  placeOrder(payload) {
    return apiRequest("/api/orders", {
      method: "POST",
      body: payload
    });
  }
};
