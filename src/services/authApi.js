import { apiRequest } from "./apiClient";

export const authApi = {
  getSession(signal) {
    return apiRequest("/api/auth/me", { signal });
  },

  login({ email, password }) {
    return apiRequest("/api/auth/login", {
      method: "POST",
      body: { email, password }
    });
  },

  register({ name, email, password }) {
    return apiRequest("/api/auth/register", {
      method: "POST",
      body: { name, email, password }
    });
  },

  logout() {
    return apiRequest("/api/auth/logout", {
      method: "POST"
    });
  }
};
