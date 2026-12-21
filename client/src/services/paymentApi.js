import { apiRequest } from "./apiClient";

export const paymentApi = {
  getConfig(signal) {
    return apiRequest("/api/payments/config", { signal });
  },

  createOrder({ orderId, provider }) {
    return apiRequest("/api/payments/create-order", {
      method: "POST",
      body: { orderId, provider }
    });
  },

  verifyRazorpay({ orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
    return apiRequest("/api/payments/verify", {
      method: "POST",
      body: { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature }
    });
  }
};
