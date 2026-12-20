import { apiRequest } from "./apiClient";

const BASE = "/api/admin/chat";

export const adminChatApi = {
  getStats(signal) {
    return apiRequest(`${BASE}/stats`, {
      signal
    });
  },

  updateSettings(enabled) {
    return apiRequest(`${BASE}/settings`, {
      method: "PATCH",
      body: { enabled }
    });
  },

  getChatKnowledge(signal) {
    return apiRequest(`${BASE}/knowledge`, {
      signal
    });
  },

  syncChatKnowledge() {
    return apiRequest(`${BASE}/knowledge/sync`, {
      method: "POST"
    });
  },

  toggleChatSource(sourceKey, enabled) {
    return apiRequest(
      `${BASE}/knowledge/sources/${encodeURIComponent(sourceKey)}`,
      {
        method: "PATCH",
        body: { enabled }
      }
    );
  },

  createChatFaq(data) {
    return apiRequest(`${BASE}/knowledge/faq`, {
      method: "POST",
      body: data
    });
  },

  updateChatFaq(id, data) {
    return apiRequest(
      `${BASE}/knowledge/faq/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: data
      }
    );
  },

  deleteChatFaq(id) {
    return apiRequest(
      `${BASE}/knowledge/faq/${encodeURIComponent(id)}`,
      {
        method: "DELETE"
      }
    );
  },

  uploadChatKnowledgeDoc(data) {
    return apiRequest(`${BASE}/knowledge/upload`, {
      method: "POST",
      body: data
    });
  },

  deleteChatKnowledgeDoc(id) {
    return apiRequest(
      `${BASE}/knowledge/documents/${encodeURIComponent(id)}`,
      {
        method: "DELETE"
      }
    );
  }
};