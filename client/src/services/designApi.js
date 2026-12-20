import { apiRequest } from './apiClient';

const path = id => `/api/designs/${encodeURIComponent(id)}`;
export const designApi = {
  list: () => apiRequest('/api/designs'),
  create: design => apiRequest('/api/designs', { method: 'POST', body: design }),
  update: (id, design) => apiRequest(path(id), { method: 'PUT', body: design }),
  remove: id => apiRequest(path(id), { method: 'DELETE' }),
  duplicate: id => apiRequest(`${path(id)}/duplicate`, { method: 'POST' }),
  submit: id => apiRequest(`${path(id)}/submit`, { method: 'POST' }),
  adminList: status => apiRequest('/api/admin/designs' + (status ? `?status=${encodeURIComponent(status)}` : '')),
  review: (id, status, notes = '', reviewVersion) => apiRequest(`/api/admin/designs/${encodeURIComponent(id)}/review`, { method: 'PATCH', body: { status, notes, reviewVersion } })
};
