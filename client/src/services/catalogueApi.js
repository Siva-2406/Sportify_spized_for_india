import { apiRequest } from "./apiClient";

export const catalogueApi = {
  getProducts(signal) {
    return apiRequest("/api/products", {
      signal
    });
  }
};