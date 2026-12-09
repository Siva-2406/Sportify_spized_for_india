import { adminApi, apiRequest } from "../../../services";

/**
 * Centralized frontend Admin Portal service wrapper.
 * Uses existing live Express/MySQL endpoints wherever available and returns
 * explicit contract-pending metadata when optional future backend endpoints return 404.
 */
async function tryOptionalEndpoint(path, options) {
  try {
    const data = await apiRequest(path, options);
    return { supported: true, data };
  } catch (err) {
    if (err.status === 404 || err.status === 501) {
      return {
        supported: false,
        message: `Backend endpoint ${options?.method || "GET"} ${path} is not implemented yet. Local UI state updated for preview only.`
      };
    }
    throw err;
  }
}

export const adminPortalService = {
  getDashboard(signal) {
    return adminApi.getDashboard(signal);
  },

  updateOrderStatus(orderId, status) {
    return adminApi.updateOrderStatus(orderId, status);
  },

  registerAdmin({ name, email, password, inviteCode, requestedRole }) {
    return tryOptionalEndpoint("/api/admin/auth/register", {
      method: "POST",
      body: { name, email, password, inviteCode, requestedRole }
    });
  },

  requestPasswordReset({ email, portal = "customer" }) {
    return tryOptionalEndpoint("/api/auth/forgot-password", {
      method: "POST",
      body: { email, portal }
    });
  },

  fetchUsers(signal) {
    return tryOptionalEndpoint("/api/admin/users", { method: "GET", signal });
  },

  toggleUserStatus(userId, nextStatus) {
    return tryOptionalEndpoint(`/api/admin/users/${encodeURIComponent(userId)}/status`, {
      method: "PATCH",
      body: { status: nextStatus }
    });
  },

  upsertProduct(product) {
    return tryOptionalEndpoint("/api/admin/products", {
      method: "POST",
      body: product
    });
  },

  updateSportConfig(slug, payload) {
    return tryOptionalEndpoint(`/api/admin/sports/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      body: payload
    });
  },

  reviewDesignSubmission(designId, decision, notes) {
    return tryOptionalEndpoint(`/api/admin/designs/${encodeURIComponent(designId)}/review`, {
      method: "PATCH",
      body: { decision, notes }
    });
  }
};
