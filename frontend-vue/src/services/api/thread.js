import apiClient from '@/services/axios'

export default {
  getThreads(params) {
    return apiClient.get('/api/threads', { params })
      .then(response => {
        // Backend returns Page<Thread> directly for /api/threads
        // Check if it's a Page object or ApiResponse
        if (response.data.content !== undefined) {
          // It's a Page object
          return response
        }
        // Otherwise it's already the right format
        return response
      })
  },

  getThreadById(id) {
    return apiClient.get(`/api/threads/${id}`)
      .then(response => {
        // Backend returns { status, type, message, data: { thread } }
        if (response.data.status === 'ok' && response.data.data) {
          return { ...response, data: response.data.data.thread }
        }
        return response
      })
  },

  createThread(data) {
    return apiClient.post('/api/threads', data)
  },

  updateThread(id, data) {
    return apiClient.put(`/api/threads/${id}`, data)
  },

  deleteThread(id) {
    return apiClient.delete(`/api/threads/${id}`)
  },

  likeThread(id) {
    return apiClient.post(`/api/threads/${id}/like`)
  },

  unlikeThread(id) {
    return apiClient.delete(`/api/threads/${id}/like`)
  },
}


