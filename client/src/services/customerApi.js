import { apiRequest } from "./apiClient";

export const customerApi = {
  getProfile(signal) {
    return apiRequest("/api/customer/profile", { signal });
  },

  updateProfile(payload) {
    return apiRequest("/api/customer/profile", {
      method: "PATCH",
      body: payload
    });
  },

  getAddresses(signal) {
    return apiRequest("/api/customer/addresses", { signal });
  },

  createAddress(payload) {
    return apiRequest("/api/customer/addresses", {
      method: "POST",
      body: payload
    });
  },

  updateAddress(id, payload) {
    return apiRequest(`/api/customer/addresses/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: payload
    });
  },

  setDefaultAddress(id) {
    return apiRequest(`/api/customer/addresses/${encodeURIComponent(id)}/default`, {
      method: "PATCH"
    });
  },

  deleteAddress(id) {
    return apiRequest(`/api/customer/addresses/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
  },

  getStatesAndDistricts(signal) {
    return apiRequest("/api/locations/states-districts", { signal });
  },

  saveThemePreference({ selectedTheme, appearanceMode }) {
    return apiRequest("/api/customer/theme", {
      method: "PATCH",
      body: { selectedTheme, appearanceMode }
    });
  }
};
