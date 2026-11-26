import api from './api.js';

export const alertService = {
  getPublicAlerts: () => api.get('/alerts/public'),
  getAllAlerts: (params = {}) => api.get('/alerts', { params }),
  getAlertById: (id) => api.get(`/alerts/${id}`),
  createAlert: (payload) => api.post('/alerts', payload),
  updateAlertStatus: (id, status) => api.put(`/alerts/${id}/status`, typeof status === 'string' ? { status } : status),
  updateAlert: (id, payload) => api.put(`/alerts/${id}`, payload),
  deleteAlert: (id) => api.delete(`/alerts/${id}`)
};

export const getPublicAlerts = alertService.getPublicAlerts;
export const getAllAlerts = alertService.getAllAlerts;
export const getAlertById = alertService.getAlertById;
export const createAlert = alertService.createAlert;
export const updateAlertStatus = alertService.updateAlertStatus;
export const updateAlert = alertService.updateAlert;
export const deleteAlert = alertService.deleteAlert;

export default alertService;

