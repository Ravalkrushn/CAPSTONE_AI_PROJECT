import api from './api.js'

export const userService = {
  // Existing profile & settings methods
  getProfile: () => api.get('/users/profile'),
  updateProfile: (payload) => api.put('/users/profile', payload),
  getSettings: () => api.get('/users/settings'),
  updateSettings: (payload) => api.put('/users/settings', payload),
  changePassword: (payload) => api.post('/users/change-password', payload),
  deactivateAccount: (payload) => api.post('/users/deactivate', payload),

  // Admin CRUD methods
  getAllUsers: (params = {}) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  createUser: (payload) => api.post('/users', payload),
  updateUserRole: (id, payload) => api.put(`/users/${id}/role`, typeof payload === 'string' ? { role: payload } : payload),
  updateUserStatus: (id, status) => api.put(`/users/${id}/status`, typeof status === 'string' ? { status } : status),
  updateUser: (id, payload) => api.put(`/users/${id}`, payload),
  deleteUser: (id) => api.delete(`/users/${id}`),
}

export const getProfile = userService.getProfile
export const updateProfile = userService.updateProfile
export const getSettings = userService.getSettings
export const updateSettings = userService.updateSettings
export const changePassword = userService.changePassword
export const deactivateAccount = userService.deactivateAccount

export const getAllUsers = userService.getAllUsers
export const getUserById = userService.getUserById
export const createUser = userService.createUser
export const updateUserRole = userService.updateUserRole
export const updateUserStatus = userService.updateUserStatus
export const updateUser = userService.updateUser
export const deleteUser = userService.deleteUser

export default userService
