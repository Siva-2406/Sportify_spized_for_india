import { apiRequest } from "./apiClient";

const BASE = "/api/admin/notifications";

export const adminNotificationApi = {
  getNotifications(signal) {
    return apiRequest(BASE, { signal });
  },

  markRead(ids) {
    return apiRequest(`${BASE}/read`, {
      method: "PATCH",
      body: { ids }
    });
  },

  getPreferences(signal) {
    return apiRequest(`${BASE}/preferences`, {
      signal
    });
  },

  updatePreferences(preferences) {
    return apiRequest(`${BASE}/preferences`, {
      method: "PATCH",
      body: preferences
    });
  }
};