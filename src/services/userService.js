import api from './api.js'

export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (payload) => api.put('/users/profile', payload),
  getSettings: () => api.get('/users/settings'),
  updateSettings: (payload) => api.put('/users/settings', payload),
  changePassword: (payload) => api.post('/users/change-password', payload),
  deactivateAccount: (payload) => api.post('/users/deactivate', payload),
}

export default userService
