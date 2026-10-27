import api from './api';

export const complaintService = {
  // Citizen endpoints
  createComplaint: (data) => api.post('/complaints', data),
  getMyComplaints: () => api.get('/complaints/my'),
  
  // Shared / Admin / Officer endpoints
  getAllComplaints: (params = {}) => api.get('/complaints', { params }),
  getComplaintById: (id) => api.get(`/complaints/${id}`),
  updateStatus: (id, status, note = '') => api.put(`/complaints/${id}/status`, { status, note }),
  assignComplaint: (id, data) => api.put(`/complaints/${id}/assign`, data),
  addRemark: (id, remark) => api.post(`/complaints/${id}/remarks`, { remark })
};

export default complaintService;
