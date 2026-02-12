import apiClient from '@/services/axios'

export default {
  getProfile() {
    return apiClient.get('/api/user/profile')
  },

  updateProfile(data) {
    return apiClient.put('/api/user/profile', data)
  },

  uploadAvatar(formData) {
    return apiClient.post('/api/user/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  deleteAvatar() {
    return apiClient.delete('/api/user/avatar')
  },
}


