import { apiRequest } from "./apiClient";

export const portalsApi = {
  // Production portal
  getProductionJobs(status = "") {
    const qs = status ? `?status=${encodeURIComponent(status)}` : "";
    return apiRequest(`/api/production/jobs${qs}`);
  },
  createProductionJob(payload) {
    return apiRequest("/api/production/jobs", { method: "POST", body: payload });
  },
  updateProductionJobStatus(id, payload) {
    return apiRequest(`/api/production/jobs/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: payload
    });
  },

  // Support portal
  getTickets(status = "") {
    const qs = status ? `?status=${encodeURIComponent(status)}` : "";
    return apiRequest(`/api/support/tickets${qs}`);
  },
  getTicketDetail(id) {
    return apiRequest(`/api/support/tickets/${encodeURIComponent(id)}`);
  },
  createTicket(payload) {
    return apiRequest("/api/support/tickets", { method: "POST", body: payload });
  },
  replyToTicket(id, payload) {
    return apiRequest(`/api/support/tickets/${encodeURIComponent(id)}/messages`, {
      method: "POST",
      body: payload
    });
  },
  updateTicketStatus(id, payload) {
    return apiRequest(`/api/support/tickets/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: payload
    });
  },

  // Team / Club portal
  getTeams() {
    return apiRequest("/api/team/teams");
  },
  createTeam(payload) {
    return apiRequest("/api/team/teams", { method: "POST", body: payload });
  },
  getTeamRoster(teamId) {
    return apiRequest(`/api/team/teams/${encodeURIComponent(teamId)}/roster`);
  },
  addRosterMember(teamId, payload) {
    return apiRequest(`/api/team/teams/${encodeURIComponent(teamId)}/roster`, {
      method: "POST",
      body: payload
    });
  },
  deleteRosterMember(teamId, memberId) {
    return apiRequest(
      `/api/team/teams/${encodeURIComponent(teamId)}/roster/${encodeURIComponent(memberId)}`,
      { method: "DELETE" }
    );
  },
  requestQuotation(teamId, payload) {
    return apiRequest(`/api/team/teams/${encodeURIComponent(teamId)}/quotations`, {
      method: "POST",
      body: payload
    });
  }
};
