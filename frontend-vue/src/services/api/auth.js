import apiClient from '@/services/axios'

export default {
  login(credentials) {
    return apiClient.post('/login', credentials)
  },

  register(userData) {
    return apiClient.post('/register', userData)
  },

  logout() {
    return apiClient.post('/logout')
  },

  getCurrentUser() {
    // Backend doesn't have this endpoint yet, return mock for now
    return Promise.resolve({ data: null })
  },

  forgotPassword(email) {
    return apiClient.post('/forgot-password', { email })
  },

  resetPassword(data) {
    return apiClient.post('/reset-password', data)
  },

  changePassword(data) {
    // Backend doesn't have this endpoint yet
    return Promise.reject(new Error('Not implemented'))
  },
}


